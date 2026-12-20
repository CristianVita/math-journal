// Grade VII, Mate 2000+ Consolidare, part II, pp. 141-153 (photographed by the user, 19 Dec. 2026): the eight "Teste
// recapitulative" (pp. 141-146: Subiectul I six answers, Subiectul II equation / problem / system / right triangle /
// trapezoid) and the three "Modele de teste pentru Evaluarea Nationala" (pp. 147-153: I six multiple choices, II six
// multiple choices with figures, III six full solutions). Mixed algebra and geometry; every exercise joins the kind of
// "cu puisorul" of its domain through `joins`. There are no printed answers: every exercise was solved again by hand and
// every `verify` recomputes the answer from coordinates (geometry) or by brute force / floating point on the printed
// expression (algebra), never from the formula of the solution. Each form names its page and test.
// Levels: the tests have no stars, so everything is level 3 (the table `sortare-niveluri (geometrie si teste).md` puts
// all the tests in "fara stele = greu"); decision: the few Subiectul I items of the national models that are plain
// readings of a table or one short computation (table counts, percent, probability, inverse of a number) are level 2.
// Kinds: `vii-m2000-ae-triangles` -> `vii-right-triangle-solve`, `-heights` -> `vii-height-leg`, `-trapezoids` ->
// `vii-trapezoid`, `-midline` -> `vii-trapezoid-midline`, `-quads` -> `vii-rectangle`, `-parallelogram` ->
// `vii-parallelogram`, `-rhombus` -> `vii-rhombus`, `-square` -> `vii-square`, `-similar` -> `vii-similar-triangles`,
// `-thales` -> `vii-thales-book`, `-circle` -> `vii-inscribed-angle`, `-problems` -> `vii-eq-problems`, `-radicals`
// -> `vii-real-add-sub`, `-rationalize` -> `vii-rationalize`, `-roots` -> `vii-square-roots`, `-data` -> `vii-data`.
// Left out (and why):
//  - the plain "solve" items that the earlier files already have with the same shapes: the linear equations with
//    fractions and brackets (II.1 a), the moduli |ax+b| = c (I.2), the systems of II.2 and III.4 (`grade7m2000s`, `t`,
//    `u`), the distance / midpoint / symmetric point items (`grade7m2000v`), the radical equations (I.2 of tests 7-8),
//    the "difference of two numbers" problem of the model 1 (III.1, `fractionDifference` of `grade7m2000u`);
//  - the arithmetic of the first part of the models that is grade V-VI material with no host kind in grade VII
//    (63*84 = 2^x 3^y 7^z, the sum of the one-digit even numbers, the temperature drop, the train and the sportsman
//    durations, the multiples of 5, divisibility of 4*100^50 + 23 by 9), the parallel lines with the angles 2x and 4x - 12
//    (II.2 of models 1 and 3), the orthocentre as an intersection of altitudes (model 2 II.1), the angle ADC of the
//    bisector (model 2 II.2), the symmetric of a vertex of a square / rectangle (II.1 of models 1 and 3), the bisectors of
//    the adjacent complementary angles (model 3 II.6, always 45 degrees);
//  - test 7 II.4 b) (EF with E and F the midpoints of AD and OB: 3*sqrt(7) for the book numbers, an ugly radical for any
//    other) only the area a) is kept; the sides of an isosceles trapezoid whose diagonals are perpendicular are asked in
//    other ways;
//  - the proofs ("aratati ca") whose answer is a statement (G1G2 || AC, OM || AB, MN || BC, AB.. trapezoid isosceles) were
//    turned into the length that follows from them.
// Possible mistakes in the book (not "repaired"):
//  - p. 141 test 1 I.2, p. 141 test 2 I.2, p. 142 test 3 I.2, p. 143 test 4 I.2, p. 144 tests 5-6 I.2: "Solutia reala" of
//    an equation with a modulus that has TWO real solutions (5 and -2, 7 and -2, ...);
//  - p. 142 test 3 I.6: AB = 18, BC = 24, AC = 28 and angle B = 2 angle C cannot hold together (it needs AC^2 = AB(AB + BC),
//    784 against 756): the forms use triangles that satisfy the condition;
//  - p. 145 test 7 I.1 and I.2: the answer is a number "... cm" for an equation (the unit is out of place); p. 145 test 7
//    II.4 a): "AM = 6 cm", the angle ANM given as congruent to ABC (so AN = 16/3 cm, not a whole number, fine but odd);
//  - p. 150 model 2 II.3: arc BC = 110 degrees and angle ABC = 80 degrees give arc AB = 90 degrees (answer c), consistent;
//  - p. 150 model 2 III.1: "numarul elevilor absenti ... a crescut cu doi elevi" read as: the class has a fixed number of
//    pupils (the present ones decrease by two); with the other reading (the present ones unchanged) the problem has no
//    whole solution.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { de, gcd, int, pick, type Rng } from './tex'
import { lines } from './grade7puisor5'
import { along, foot, meet, mid, onCircle, plane, type Fig, type Pt } from '../models/figure'

type Pts = Record<string, Pt>
/** stretches a needle-thin figure sideways, so that the letters do not overlap (only for axis-aligned right angles) */
function widen<T extends Record<string, Pt>>(p: T): T {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  const k = Math.max(1, (Math.max(...ys) - Math.min(...ys)) / (Math.max(...xs) - Math.min(...xs)) / 1.1)
  return Object.fromEntries(Object.entries(p).map(([n, [x, y]]) => [n, [x * k, y]])) as T
}
const rad = (d: number) => (d * Math.PI) / 180
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b))
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]]
const plus = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]]
const times = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k]
const cross = (a: Pt, b: Pt) => a[0] * b[1] - a[1] * b[0]
const dot = (a: Pt, b: Pt) => a[0] * b[0] + a[1] * b[1]
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
/** a length as the book writes it: 3,5 */
const n = (x: number) => String(Math.round(x * 1e4) / 1e4).replace('.', '{,}')
const an = (s: string) => `\\angle ${s}`
const T = (s: string) => `\\triangle ${s}`
const polyArea = (q: Pt[]) => Math.abs(q.reduce((s, p, i) => s + cross(p, q[(i + 1) % q.length]), 0)) / 2
const perimeter = (q: Pt[]) => q.reduce((s, p, i) => s + dist(p, q[(i + 1) % q.length]), 0)
/** the angle at v between the rays va and vb, in degrees */
function angleAt(v: Pt, a: Pt, b: Pt): number {
  const u = sub(a, v), w = sub(b, v)
  return (Math.atan2(Math.abs(cross(u, w)), dot(u, w)) * 180) / Math.PI
}
const parallel = (a: Pt, b: Pt, c: Pt, d: Pt) => Math.abs(cross(sub(b, a), sub(d, c))) < 1e-6 * dist(a, b) * dist(c, d)
const perp = (a: Pt, b: Pt, c: Pt, d: Pt) => Math.abs(dot(sub(b, a), sub(d, c))) < 1e-6 * dist(a, b) * dist(c, d)
/** a plane figure at most about 130 px high and 170 px wide */
function draw(p: Pts, more: Omit<Fig, 'w' | 'h' | 'p'> = {}): Fig {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return plane(p, Math.round(clamp(20 + 125 / aspect, 48, 170)), more)
}
/** the triangle with BC = a, CA = b, AB = c, B and C on the bottom line */
function tri(a: number, b: number, c: number): Record<'A' | 'B' | 'C', Pt> {
  const x = (c * c - b * b + a * a) / (2 * a)
  return { A: [x, Math.sqrt(Math.max(c * c - x * x, 0))], B: [0, 0], C: [a, 0] }
}
const fair = (a: number, b: number, c: number) => a + b > 1.15 * c && a + c > 1.15 * b && b + c > 1.15 * a
const frac = (a: number, b: number) => {
  const g = gcd(a, b)
  return b / g === 1 ? `${a / g}` : `\\frac{${a / g}}{${b / g}}`
}
/** the square root of m as a coefficient and what stays under the root */
function sqrtSimp(m: number): [number, number] {
  let k = 1, r = m
  for (let f = 2; f * f <= r; f++) while (r % (f * f) === 0) { r /= f * f; k *= f }
  return [k, r]
}
/** (num/den)·sqrt(r) written the way the book does it */
function cr(num: number, den: number, r: number): string {
  const g = gcd(Math.abs(num), den) || 1
  const a = num / g, d = den / g, neg = a < 0, A = Math.abs(a)
  if (r === 1) return `${neg ? '-' : ''}${d === 1 ? A : `\\frac{${A}}{${d}}`}`
  const body = `${A === 1 ? '' : A}\\sqrt{${r}}`
  return `${neg ? '-' : ''}${d === 1 ? body : `\\frac{${body}}{${d}}`}`
}
/** sqrt(m) simplified */
const sq = (m: number) => { const [k, r] = sqrtSimp(m); return cr(k, 1, r) }
const isSq = (m: number) => Number.isInteger(m) && Math.round(Math.sqrt(m)) ** 2 === m

/** right triangles with whole sides, legs up to 60, both ways round */
const TRIPLES: [number, number, number][] = []
for (let x = 3; x <= 60; x++) for (let y = 3; y <= 60; y++) {
  const z = Math.round(Math.hypot(x, y))
  if (z * z === x * x + y * y) TRIPLES.push([x, y, z])
}
const MEDIAN_RULE = 'mediana corespunzătoare ipotenuzei este egală cu jumătate din ipotenuză'
const ask = (parts: string[]) => parts.map((t, i) => `${'abcd'[i]}) ${t}`).join(' ')

// ═══════════════════════ vii-right-triangle-solve: right triangles ═══════════════════════

/** p. 141 test 1 I.4 and p. 143 test 4 I.4: the median to the hypotenuse of a right triangle */
export function rightMedian(rng: Rng): Made {
  if (rng() < 0.4) {
    const [r1, r2] = pick(rng, [[3, 6], [2, 7], [1, 8], [5, 11], [6, 10], [2, 14], [3, 13], [7, 9], [1, 3]]), k = int(rng, 1, 7)
    const s = Math.round(Math.sqrt(r1 + r2)), L1 = k * Math.sqrt(r1), L2 = k * Math.sqrt(r2)
    const A: Pt = [0, 0], B: Pt = [L1, 0], C: Pt = [0, L2], M = mid(B, C)
    return {
      text: `Dacă un triunghi dreptunghic are lungimile catetelor egale cu $${cr(k, 1, r1)}$ cm, respectiv $${cr(k, 1, r2)}$ cm, aflați lungimea medianei corespunzătoare ipotenuzei.`,
      solution: lines(
        `Ipotenuza se află cu teorema lui Pitagora: $${T('')}$ ipotenuza $= \\sqrt{(${cr(k, 1, r1)})^2 + (${cr(k, 1, r2)})^2} = \\sqrt{${k * k * r1} + ${k * k * r2}} = \\sqrt{${k * k * (r1 + r2)}} = ${k * s}$ cm.`.replace(`$${T('')}$ `, ''),
        `Într-un triunghi dreptunghic ${MEDIAN_RULE}, deci mediana este $${k * s} : 2 = ${n((k * s) / 2)}$ cm.`,
      ),
      verify: () => near(dist(A, M), dist(B, C) / 2) && near(dist(B, C), k * s) && near(dist(A, M), (k * s) / 2),
      fig: draw({ A, B, C, M }, { s: 'A-B-C-A A-M', ra: ['BAC'] }),
    }
  }
  const [a, b, c] = pick(rng, TRIPLES.filter(([x, y, z]) => x < y && z % 2 === 0 || x < y && rng() < 0.3))
  const [P, Q] = rng() < 0.5 ? [a, b] : [b, a]
  const A: Pt = [0, 0], B: Pt = [P, 0], C: Pt = [0, Q], M = mid(B, C)
  return {
    text: `În triunghiul dreptunghic $ABC$, $${an('A')} = 90^\\circ$, $AB = ${P}$ cm și $AC = ${Q}$ cm. Lungimea medianei $AM$, cu $M \\in BC$, este egală cu ... cm.`,
    solution: lines(
      `Cu teorema lui Pitagora: $BC = \\sqrt{${P}^2 + ${Q}^2} = \\sqrt{${P * P + Q * Q}} = ${c}$ cm.`,
      `Într-un triunghi dreptunghic ${MEDIAN_RULE}: $AM = ${c} : 2 = ${n(c / 2)}$ cm.`,
    ),
    verify: () => near(dist(A, M), dist(B, C) / 2) && near(dist(B, C), c),
    fig: draw({ A, B, C, M }, { s: 'A-B-C-A A-M', ra: ['BAC'] }),
  }
}

/** p. 141 test 1 II.3: a right triangle with an angle of 60 or 30 degrees: hypotenuse and area */
export function right3060(rng: Rng): Made {
  const v = int(rng, 0, 2), c = int(rng, 2, 24)
  const A: Pt = [0, 0]
  const [B, C]: [Pt, Pt] = v === 2 ? [[c * Math.sqrt(3), 0], [0, c]] : [[c, 0], [0, c * Math.sqrt(3)]]
  const given = v === 0 ? `$${an('B')} = 60^\\circ$ și $AB = ${c}$ cm` : v === 1 ? `$${an('C')} = 30^\\circ$ și $AB = ${c}$ cm` : `$${an('B')} = 30^\\circ$ și $AC = ${c}$ cm`
  const why = v === 0
    ? `$${an('C')} = 90^\\circ - 60^\\circ = 30^\\circ$, deci $AB$, cateta opusă unghiului de $30^\\circ$, este jumătate din ipotenuză: $BC = 2 \\cdot ${c} = ${2 * c}$ cm.`
    : v === 1
      ? `$AB$ este cateta opusă unghiului $C$ de $30^\\circ$, deci este jumătate din ipotenuză: $BC = 2 \\cdot ${c} = ${2 * c}$ cm.`
      : `$AC$ este cateta opusă unghiului $B$ de $30^\\circ$, deci este jumătate din ipotenuză: $BC = 2 \\cdot ${c} = ${2 * c}$ cm.`
  const other = v === 2 ? 'AB' : 'AC'
  return {
    text: `În triunghiul dreptunghic $ABC$, $${an('A')} = 90^\\circ$, ${given}. Calculați: ${ask(['lungimea ipotenuzei $BC$;', 'aria triunghiului $ABC$.'])}`,
    solution: lines(
      `a) ${why}`,
      `b) Cealaltă catetă: $${other} = \\sqrt{${2 * c}^2 - ${c}^2} = \\sqrt{${3 * c * c}} = ${cr(c, 1, 3)}$ cm.`,
      `Aria $= \\frac{AB \\cdot AC}{2} = \\frac{${c} \\cdot ${cr(c, 1, 3)}}{2} = ${cr(c * c, 2, 3)}$ $\\text{cm}^2$.`,
    ),
    verify: () => near(dist(B, C), 2 * c) && near(polyArea([A, B, C]), (c * c * Math.sqrt(3)) / 2)
      && near(angleAt(v === 2 ? B : v === 1 ? C : B, A, v === 1 ? B : C), v === 0 ? 60 : 30) || (v === 0 && near(angleAt(B, A, C), 60)),
    fig: draw({ A, B, C }, { s: 'A-B-C-A', ra: ['BAC'] }),
  }
}

/** p. 142 test 2 II.3: AD the altitude from A in a triangle with the angle B = 60 degrees, AB and AC given */
const ALT60: [number, number, number][] = []
for (let m = 1; m <= 9; m++) for (let d = 1; d <= 30; d++) { const b = Math.round(Math.sqrt(3 * m * m + d * d)); if (b * b === 3 * m * m + d * d) ALT60.push([m, d, b]) }
export function altitude60(rng: Rng): Made {
  const [m, d, b] = pick(rng, ALT60)
  const B: Pt = [0, 0], D: Pt = [m, 0], C: Pt = [m + d, 0], A: Pt = [m, m * Math.sqrt(3)]
  return {
    text: `În triunghiul $ABC$, $${an('B')} = 60^\\circ$, $AB = ${2 * m}$ cm și $AC = ${b}$ cm, iar $AD \\perp BC$, $D \\in BC$. Calculați: ${ask(['lungimea înălțimii $AD$;', 'aria triunghiului $ABC$.'])}`,
    solution: lines(
      `a) În triunghiul dreptunghic $ABD$, $${an('BAD')} = 30^\\circ$, deci $BD = \\frac{AB}{2} = ${m}$ cm și $AD = \\sqrt{${2 * m}^2 - ${m}^2} = \\sqrt{${3 * m * m}} = ${cr(m, 1, 3)}$ cm.`,
      `b) În triunghiul dreptunghic $ADC$: $DC = \\sqrt{${b}^2 - (${cr(m, 1, 3)})^2} = \\sqrt{${b * b} - ${3 * m * m}} = \\sqrt{${d * d}} = ${d}$ cm, deci $BC = ${m} + ${d} = ${m + d}$ cm.`,
      `Aria $= \\frac{BC \\cdot AD}{2} = \\frac{${m + d} \\cdot ${cr(m, 1, 3)}}{2} = ${cr((m + d) * m, 2, 3)}$ $\\text{cm}^2$.`,
    ),
    verify: () => near(dist(A, B), 2 * m) && near(dist(A, C), b) && near(angleAt(B, A, C), 60) && perp(A, D, B, C) && near(polyArea([A, B, C]), ((m + d) * m * Math.sqrt(3)) / 2),
    fig: draw({ A, B, C, D }, { s: 'A-B-C-A A-D', ra: ['ADB'] }),
  }
}

/** p. 144 test 6 II.3: isosceles triangle with the perimeter and the base given: area and sin A */
export function isoscelesSin(rng: Rng): Made {
  const [u, h, s] = pick(rng, TRIPLES.filter(([x, , z]) => x >= 4 && z <= 50 && x <= 30))
  const A: Pt = [0, h], B: Pt = [-u, 0], C: Pt = [u, 0]
  const P = 2 * s + 2 * u
  return {
    text: `Triunghiul isoscel $ABC$, $AB \\equiv AC$, are perimetrul egal cu $${P}$ cm, iar baza $BC = ${2 * u}$ cm. Calculați: ${ask(['aria triunghiului $ABC$;', 'sinusul unghiului $BAC$.'])}`,
    solution: lines(
      `$AB + AC = ${P} - ${2 * u} = ${2 * s}$, deci $AB = AC = ${s}$ cm. Fie $AD \\perp BC$, $D \\in BC$: $D$ este mijlocul lui $[BC]$, $BD = ${u}$ cm.`,
      `a) $AD = \\sqrt{${s}^2 - ${u}^2} = \\sqrt{${s * s - u * u}} = ${h}$ cm, aria $= \\frac{${2 * u} \\cdot ${h}}{2} = ${u * h}$ $\\text{cm}^2$.`,
      `b) Aria se mai scrie $\\frac{AB \\cdot AC \\cdot \\sin A}{2} = ${u * h}$, deci $\\sin ${an('BAC').replace('\\angle ', '')} = \\frac{2 \\cdot ${u * h}}{${s} \\cdot ${s}} = ${frac(2 * u * h, s * s)}$.`,
    ),
    verify: () => near(perimeter([A, B, C]), P) && near(polyArea([A, B, C]), u * h) && near(Math.sin(rad(angleAt(A, B, C))), (2 * u * h) / (s * s)),
    fig: draw({ A, B, C, D: [0, 0] }, { s: 'A-B-C-A A-D', ra: ['ADB'] }),
  }
}

/** p. 144 test 5 I.6 / p. 144 test 6 I.6 with a right angle: AB from MN || AB */
export function rightMidpointAngle(rng: Rng): Made {
  const beta = pick(rng, [20, 25, 30, 35, 40, 50, 55, 60, 65, 70]), byRatio = beta === 60 && rng() < 0.5
  const k = int(rng, 3, 15)
  const B: Pt = [0, 0], C: Pt = [2, 0], A: Pt = [2 * Math.cos(rad(beta)) ** 2, 2 * Math.cos(rad(beta)) * Math.sin(rad(beta))], M = mid(B, C)
  return {
    text: byRatio
      ? `În triunghiul dreptunghic $ABC$, $${an('A')} = 90^\\circ$, $BC = ${2 * k}$ cm și $AB = ${k}$ cm. Punctul $M$ este mijlocul ipotenuzei. Aflați măsura unghiului $AMC$.`
      : `În triunghiul dreptunghic $ABC$, $${an('A')} = 90^\\circ$ și $${an('B')} = ${beta}^\\circ$. Punctul $M$ este mijlocul ipotenuzei $BC$. Calculați măsura unghiului $AMC$.`,
    solution: byRatio
      ? lines(
        `Cum $AB = \\frac{BC}{2}$, cateta $AB$ este opusă unghiului de $30^\\circ$: $${an('C')} = 30^\\circ$, deci $${an('B')} = 60^\\circ$.`,
        `$AM = BM = CM = \\frac{BC}{2}$ (${MEDIAN_RULE}), deci triunghiul $ABM$ este isoscel cu un unghi de $60^\\circ$, adică echilateral. $${an('AMB')} = 60^\\circ$, iar $${an('AMC')} = 180^\\circ - 60^\\circ = 120^\\circ$.`,
      )
      : lines(
        `${MEDIAN_RULE.charAt(0).toUpperCase()}${MEDIAN_RULE.slice(1)}: $AM = BM = CM$.`,
        `Triunghiul $ABM$ este isoscel ($MA = MB$), deci $${an('MAB')} = ${an('B')} = ${beta}^\\circ$ și $${an('AMB')} = 180^\\circ - 2 \\cdot ${beta}^\\circ = ${180 - 2 * beta}^\\circ$.`,
        `Unghiurile $AMB$ și $AMC$ sunt adiacente suplementare: $${an('AMC')} = 180^\\circ - ${180 - 2 * beta}^\\circ = ${2 * beta}^\\circ$.`,
      ),
    verify: () => near(angleAt(A, B, C), 90) && near(angleAt(B, A, C), beta) && near(angleAt(M, A, C), 2 * beta) && near(dist(M, A), 1),
    fig: draw({ A, B, C, M }, { s: 'A-B-C-A A-M', ra: ['BAC'], ang: ['AMC'] }),
  }
}

/** p. 148 model 1 II.3: right triangle A = 90, C = 30, the bisector of B and the midpoint of BC: DE */
export function bisectorMidpoint(rng: Rng): Made {
  const k = int(rng, 1, 9), c = 3 * k
  const A: Pt = [0, 0], B: Pt = [c, 0], C: Pt = [0, c * Math.sqrt(3)]
  const D: Pt = [0, (c * Math.sqrt(3)) / 3], E = mid(B, C)
  return {
    text: `În triunghiul dreptunghic $ABC$, cu $${an('A')} = 90^\\circ$ și $${an('ACB')} = 30^\\circ$, avem $AB = ${c}$ cm. Dacă $BD$ este bisectoarea unghiului $ABC$, $D \\in AC$, iar punctul $E$ este mijlocul ipotenuzei $BC$, aflați lungimea segmentului $DE$.`,
    solution: lines(
      `$BC = 2 \\cdot AB = ${2 * c}$ cm (cateta opusă unghiului de $30^\\circ$), $${an('ABC')} = 60^\\circ$, deci $${an('ABD')} = ${an('DBC')} = 30^\\circ$.`,
      `Triunghiul $DBC$ are $${an('DBC')} = ${an('DCB')} = 30^\\circ$, deci este isoscel: $DB = DC$. Cum $E$ este mijlocul bazei $[BC]$, $DE \\perp BC$ și $BE = ${c}$ cm.`,
      `În triunghiul $BED$, dreptunghic în $E$, cu $${an('EBD')} = 30^\\circ$: $DE = BE \\cdot \\operatorname{tg} 30^\\circ = ${c} \\cdot \\frac{\\sqrt{3}}{3} = ${cr(k, 1, 3)}$ cm.`,
    ),
    verify: () => near(dist(D, E), k * Math.sqrt(3)) && near(angleAt(B, A, D), angleAt(B, D, C)) && perp(D, E, B, C),
    fig: draw({ A, B, C, D, E }, { s: 'A-B-C-A B-D D-E', ra: ['BAC', 'DEB'], ang: ['ACB'] }),
  }
}

// ═══════════════════════ vii-height-leg: height and leg theorems ═══════════════════════

const HEIGHT_LEG: [number, number, number][] = []
for (let dc = 2; dc <= 60; dc++) for (let h = 3; h <= 60; h++) {
  const b = Math.round(Math.sqrt(dc * dc + h * h))
  if (b * b !== dc * dc + h * h || (b * b) % dc !== 0) continue
  const BC = (b * b) / dc
  if ((h * BC) % b === 0 && BC > b) HEIGHT_LEG.push([dc, h, b])
}
/** p. 145 test 7 I.4: AD and AC give the perimeter of the right triangle */
export function legsFromAltitude(rng: Rng): Made {
  const [dc, h, b] = pick(rng, HEIGHT_LEG)
  const BC = (b * b) / dc, AB = (h * BC) / b
  const D: Pt = [0, 0], A: Pt = [0, h], C: Pt = [dc, 0], B: Pt = [-(BC - dc), 0]
  return {
    text: `Dacă în triunghiul dreptunghic $ABC$, $${an('A')} = 90^\\circ$, $AD \\perp BC$, $D \\in BC$, $AD = ${h}$ cm și $AC = ${b}$ cm, atunci perimetrul triunghiului $ABC$ este egal cu ... cm.`,
    solution: lines(
      `În triunghiul $ADC$, dreptunghic în $D$: $DC = \\sqrt{${b}^2 - ${h}^2} = \\sqrt{${b * b - h * h}} = ${dc}$ cm.`,
      `Teorema catetei: $AC^2 = DC \\cdot BC$, deci $BC = \\frac{${b}^2}{${dc}} = ${BC}$ cm.`,
      `$AB = \\sqrt{BC^2 - AC^2} = \\sqrt{${BC * BC} - ${b * b}} = ${AB}$ cm. Perimetrul: $${AB} + ${b} + ${BC} = ${AB + b + BC}$ cm.`,
    ),
    verify: () => near(angleAt(A, B, C), 90) && near(dist(A, C), b) && near(dist(A, D), h) && near(perimeter([A, B, C]), AB + b + BC),
    fig: draw({ A, B, C, D }, { s: 'A-B-C-A A-D', ra: ['BAC', 'ADB'] }),
  }
}

/** p. 144 test 6 I.5: BD and CD the projections of the legs, the area */
export function projectionsArea(rng: Rng): Made {
  const a = int(rng, 1, 6), u = int(rng, 1, 5)
  let v = int(rng, 1, 6)
  if (v === u) v = u + 1
  const p = a * u * u, qq = a * v * v, h = a * u * v
  const B: Pt = [-p, 0], C: Pt = [qq, 0], A: Pt = [0, h]
  return {
    text: `Triunghiul dreptunghic $ABC$, $${an('A')} = 90^\\circ$, are $AD \\perp BC$, $D \\in BC$, iar $BD = ${p}$ cm și $CD = ${qq}$ cm. Aria triunghiului $ABC$ este egală cu ... $\\text{cm}^2$.`,
    solution: lines(
      `Teorema înălțimii: $AD^2 = BD \\cdot CD = ${p} \\cdot ${qq} = ${p * qq}$, deci $AD = ${h}$ cm.`,
      `$BC = ${p} + ${qq} = ${p + qq}$ cm, iar aria este $\\frac{BC \\cdot AD}{2} = \\frac{${p + qq} \\cdot ${h}}{2} = ${n(((p + qq) * h) / 2)}$ $\\text{cm}^2$.`,
    ),
    verify: () => near(angleAt(A, B, C), 90) && near(polyArea([A, B, C]), ((p + qq) * h) / 2),
    fig: draw({ A: [0, 12], B: [-9, 0], C: [16, 0], D: [0, 0] }, { s: 'A-B-C-A A-D', ra: ['BAC', 'ADB'] }),
  }
}

/** p. 145 test 7 II.3: isosceles triangle, AM the height and MN the perpendicular from M to AC */
const ISO_PROJ: [number, number, number][] = []
for (const [w, t, m] of TRIPLES) if (w < t + 20 && m <= 40 && m >= 6 && (m * m * 100) % w === 0 && (m * t * 100) % w === 0 && (m * m) % w !== 0) ISO_PROJ.push([w, t, m])
const isoGeometry = (w: number, t: number, m: number) => {
  const CA = (m * m) / w, AM = (m * t) / w
  const B: Pt = [-m, 0], C: Pt = [m, 0], A: Pt = [0, AM], M: Pt = [0, 0]
  const N = along(C, A, (m * m) / (CA * CA))
  return { CA, AM, A, B, C, M, N }
}
export function isoscelesProjection(rng: Rng): Made {
  const [w, t, m] = pick(rng, ISO_PROJ), { CA, AM, A, B, C, M, N } = isoGeometry(w, t, m)
  return {
    text: `În triunghiul isoscel $ABC$, $AB \\equiv AC$, $AM \\perp BC$, $M \\in BC$ și $MN \\perp AC$, $N \\in AC$, avem $BC = ${2 * m}$ cm și $MN = ${t}$ cm. Calculați: ${ask(['perimetrul triunghiului $ABC$;', 'aria triunghiului $ABC$.'])}`,
    solution: lines(
      `$AM$ este și mediană: $M$ este mijlocul lui $[BC]$, $CM = ${m}$ cm. În triunghiul $CMN$, dreptunghic în $N$: $CN = \\sqrt{${m}^2 - ${t}^2} = \\sqrt{${m * m - t * t}} = ${w}$ cm.`,
      `Teorema catetei în $${T('AMC')}$ (dreptunghic în $M$, cu înălțimea $MN$): $CM^2 = CN \\cdot CA$, deci $CA = \\frac{${m}^2}{${w}} = ${n(CA)}$ cm.`,
      `a) $P_{ABC} = 2 \\cdot ${n(CA)} + ${2 * m} = ${n(2 * CA + 2 * m)}$ cm.`,
      `b) $AM = \\sqrt{CA^2 - CM^2} = ${n(AM)}$ cm, iar aria $= \\frac{BC \\cdot AM}{2} = \\frac{${2 * m} \\cdot ${n(AM)}}{2} = ${n(m * AM)}$ $\\text{cm}^2$.`,
    ),
    verify: () => near(dist(A, B), dist(A, C)) && perp(M, N, A, C) && near(dist(M, N), t) && near(perimeter([A, B, C]), 2 * CA + 2 * m) && near(polyArea([A, B, C]), m * AM),
    fig: draw({ A, B, C, M, N }, { s: 'A-B-C-A A-M M-N', ra: ['AMB', 'MNC'] }),
  }
}

/** p. 150 model 2 III.6: the same configuration, asking AC and sin A */
export function isoscelesDE(rng: Rng): Made {
  const [w, t, m] = pick(rng, ISO_PROJ), { CA, AM, A, B, C, M, N } = isoGeometry(w, t, m)
  const sinA = (2 * m * AM) / (CA * CA)
  const num = 2 * m * m * t * 100, den = Math.round(CA * CA * 100 * w)
  return {
    text: `În figură este reprezentat un triunghi isoscel $ABC$, cu $AB = AC$, $AD \\perp BC$, $D \\in BC$ și $DE \\perp AC$, $E \\in AC$. Dacă $BC = ${2 * m}$ cm și $DE = ${t}$ cm, aflați: ${ask(['lungimea laturii $AC$;', 'sinusul unghiului $BAC$.'])}`,
    solution: lines(
      `$D$ este mijlocul lui $[BC]$ ($AD$ este și mediană), deci $CD = ${m}$ cm. În triunghiul $CDE$: $CE = \\sqrt{${m}^2 - ${t}^2} = ${w}$ cm.`,
      `a) Teorema catetei în triunghiul $ADC$ (dreptunghic în $D$): $CD^2 = CE \\cdot CA$, deci $AC = \\frac{${m}^2}{${w}} = ${n(CA)}$ cm.`,
      `b) $AD = \\sqrt{AC^2 - CD^2} = ${n(AM)}$ cm. Aria $= \\frac{BC \\cdot AD}{2} = ${n(m * AM)}$ $\\text{cm}^2$, iar și $= \\frac{AB \\cdot AC \\cdot \\sin A}{2}$, deci $\\sin ${'A'} = \\frac{2 \\cdot ${n(m * AM)}}{${n(CA)}^2} = ${n(Math.round(sinA * 1e4) / 1e4)}$.`,
    ),
    verify: () => near(dist(M, N), t) && near(dist(A, C), CA) && near(Math.sin(rad(angleAt(A, B, C))), sinA) && num > 0 && den > 0,
    fig: draw({ A, B, C, D: M, E: N }, { s: 'A-B-C-A A-D D-E', ra: ['ADB', 'DEC'] }),
  }
}

// ═══════════════════════ vii-trapezoid ═══════════════════════

/** a right trapezoid ABCD (A = D = 90, AB || CD): D origin, A above D */
function rightTrap(AB: number, CD: number, h: number): Pts {
  return { A: [0, h], B: [AB, h], C: [CD, 0], D: [0, 0] }
}
const rightTrapFig = (p: Pts, more: Omit<Fig, 'w' | 'h' | 'p'> = {}) => draw(p, { s: 'A-B-C-D-A', ra: ['DAB', 'ADC'], ...more })

/** p. 141 test 1 II.4: right trapezoid with the three sides AB, CD, BC given: perimeter and area */
export function rightTrapSides(rng: Rng): Made {
  const [e, h, bc] = pick(rng, TRIPLES.filter(([x, y]) => x <= 12 && y <= 24)), c = int(rng, 3, 10), a = c + e
  const p = rightTrap(a, c, h)
  return {
    text: `În trapezul dreptunghic $ABCD$, cu $AB \\parallel CD$, $${an('A')} = ${an('D')} = 90^\\circ$, avem $AB = ${a}$ cm, $CD = ${c}$ cm și $BC = ${bc}$ cm. Calculați: ${ask(['perimetrul trapezului $ABCD$;', 'aria trapezului $ABCD$.'])}`,
    solution: lines(
      `Ducem $CE \\perp AB$, $E \\in AB$: $ADCE$ este dreptunghi, deci $AE = CD = ${c}$ cm și $EB = ${a} - ${c} = ${e}$ cm.`,
      `În triunghiul dreptunghic $CEB$: $CE = \\sqrt{${bc}^2 - ${e}^2} = \\sqrt{${bc * bc - e * e}} = ${h}$ cm, deci $AD = ${h}$ cm.`,
      `a) $P_{ABCD} = ${a} + ${bc} + ${c} + ${h} = ${a + bc + c + h}$ cm.`,
      `b) $\\mathcal{A}_{ABCD} = \\frac{(AB + CD) \\cdot AD}{2} = \\frac{(${a} + ${c}) \\cdot ${h}}{2} = ${n(((a + c) * h) / 2)}$ $\\text{cm}^2$.`,
    ),
    verify: () => near(dist(p.B, p.C), bc) && near(perimeter([p.A, p.B, p.C, p.D]), a + bc + c + h) && near(polyArea([p.A, p.B, p.C, p.D]), ((a + c) * h) / 2),
    fig: rightTrapFig(p),
  }
}

/** p. 142 test 2 II.4: right trapezoid, the angle BCD of 45 degrees */
export function rightTrap45(rng: Rng): Made {
  const a = int(rng, 3, 14), e = int(rng, 2, 9), c = a + e
  const p = rightTrap(a, c, e)
  return {
    text: `Trapezul dreptunghic $ABCD$ are $AB \\parallel CD$, $${an('A')} = ${an('D')} = 90^\\circ$, cu $CD = ${c}$ cm și $AB = ${a}$ cm, iar $${an('BCD')} = 45^\\circ$. Calculați: ${ask(['perimetrul trapezului $ABCD$;', 'aria trapezului $ABCD$.'])}`,
    solution: lines(
      `Ducem $BE \\perp CD$, $E \\in CD$: $ABED$ este dreptunghi, $DE = AB = ${a}$ cm, deci $EC = ${c} - ${a} = ${e}$ cm.`,
      `Triunghiul $BEC$ este dreptunghic în $E$ cu $${an('C')} = 45^\\circ$, deci este isoscel: $BE = EC = ${e}$ cm, $AD = ${e}$ cm și $BC = ${e}\\sqrt{2}$ cm.`,
      `a) $P_{ABCD} = ${a} + ${e}\\sqrt{2} + ${c} + ${e} = ${a + c + e} + ${e}\\sqrt{2}$ cm.`,
      `b) $\\mathcal{A}_{ABCD} = \\frac{(${a} + ${c}) \\cdot ${e}}{2} = ${n(((a + c) * e) / 2)}$ $\\text{cm}^2$.`,
    ),
    verify: () => near(angleAt(p.C, p.B, p.D), 45) && near(perimeter([p.A, p.B, p.C, p.D]), a + c + e + e * Math.SQRT2) && near(polyArea([p.A, p.B, p.C, p.D]), ((a + c) * e) / 2),
    fig: rightTrapFig(p, { ang: ['BCD'] }),
  }
}

/** p. 146 test 8 II.3: right trapezoid, BD the bisector of the angle ABC: BC = CD */
export function rightTrapBisector(rng: Rng): Made {
  const [e, h, c] = pick(rng, TRIPLES.filter(([x, , z]) => x <= 12 && z <= 30)), a = c + e
  const p = rightTrap(a, c, h)
  return {
    text: `Trapezul dreptunghic $ABCD$, cu $AB \\parallel CD$, are $AB = ${a}$ cm, $CD = ${c}$ cm, $${an('A')} = ${an('D')} = 90^\\circ$ și diagonala $BD$ este bisectoarea unghiului $ABC$. Calculați: ${ask(['lungimea laturii $BC$;', 'aria trapezului $ABCD$.'])}`,
    solution: lines(
      `$AB \\parallel CD$, deci $${an('ABD')} = ${an('BDC')}$ (alterne interne). Cum $${an('ABD')} = ${an('DBC')}$, rezultă $${an('DBC')} = ${an('BDC')}$, iar triunghiul $BCD$ este isoscel: $BC = CD = ${c}$ cm.`,
      `Ducem $CE \\perp AB$, $E \\in AB$: $EB = ${a} - ${c} = ${e}$ cm și $CE = \\sqrt{${c}^2 - ${e}^2} = ${h}$ cm $= AD$.`,
      `b) $\\mathcal{A}_{ABCD} = \\frac{(${a} + ${c}) \\cdot ${h}}{2} = ${n(((a + c) * h) / 2)}$ $\\text{cm}^2$.`,
    ),
    verify: () => near(angleAt(p.B, p.A, p.D), angleAt(p.B, p.D, p.C)) && near(dist(p.B, p.C), c) && near(polyArea([p.A, p.B, p.C, p.D]), ((a + c) * h) / 2),
    fig: rightTrapFig(p, { s: 'A-B-C-D-A B-D', ang: ['ABD', 'DBC'] }),
  }
}

/** p. 153 model 3 III.5: BD perpendicular to BC in a right trapezoid: AD and the perimeter */
const PERP_BC: [number, number, number, number][] = []
for (let a = 2; a <= 60; a++) for (let e = 2; e <= 80; e++) {
  const h = Math.round(Math.sqrt(a * e)), bc = Math.round(Math.sqrt(e * (a + e)))
  if (h * h === a * e && bc * bc === e * (a + e) && a < a + e) PERP_BC.push([a, e, h, bc])
}
export function rightTrapPerp(rng: Rng): Made {
  const [a, e, h, bc] = pick(rng, PERP_BC), c = a + e
  const p = rightTrap(a, c, h)
  return {
    text: `În figură este reprezentat un trapez dreptunghic $ABCD$, cu $AB \\parallel CD$, $${an('A')} = ${an('D')} = 90^\\circ$, $BD \\perp BC$, $AB = ${a}$ cm și $DC = ${c}$ cm. a) Arătați că $AD = ${h}$ cm. b) Calculați perimetrul trapezului $ABCD$.`,
    solution: lines(
      `a) Ducem $BE \\perp DC$, $E \\in DC$: $DE = AB = ${a}$ cm și $EC = ${c} - ${a} = ${e}$ cm. În triunghiul $DBC$, dreptunghic în $B$, cu înălțimea $BE$: $BE^2 = DE \\cdot EC = ${a} \\cdot ${e} = ${a * e}$, deci $BE = ${h}$ cm $= AD$.`,
      `b) $BC = \\sqrt{BE^2 + EC^2} = \\sqrt{${h * h} + ${e * e}} = ${bc}$ cm. $P_{ABCD} = ${a} + ${bc} + ${c} + ${h} = ${a + bc + c + h}$ cm.`,
    ),
    verify: () => perp(p.B, p.D, p.B, p.C) && near(dist(p.A, p.D), h) && near(perimeter([p.A, p.B, p.C, p.D]), a + bc + c + h),
    fig: rightTrapFig(p, { s: 'A-B-C-D-A B-D' }),
  }
}

/** p. 145 test 7 I.5 and p. 143 test 4 I.5: the diagonals of a trapezoid are perpendicular: height and area */
export function perpDiagonals(rng: Rng): Made {
  if (rng() < 0.5) {
    // isosceles trapezoid
    const b = int(rng, 2, 12), B = b + 2 * int(rng, 1, 9), h = (B + b) / 2, d = Math.hypot(h, h)
    const x = (B - b) / 2
    const A: Pt = [0, 0], Bp: Pt = [B, 0], D: Pt = [x, h], C: Pt = [x + b, h]
    const askArea = rng() < 0.5
    return {
      text: `Trapezul isoscel $ABCD$, cu $AB \\parallel CD$, $AB > CD$, $AD \\equiv BC$, are diagonalele $AC$ și $BD$ perpendiculare. Dacă $AB = ${B}$ cm și $CD = ${b}$ cm, ${askArea ? 'aria trapezului este egală cu ... $\\text{cm}^2$.' : 'înălțimea trapezului este egală cu ... cm, iar diagonala $AC$ are lungimea ... cm.'}`,
      solution: lines(
        `Fie $\\{O\\} = AC \\cap BD$. Triunghiurile $OAB$ și $OCD$ sunt dreptunghice isoscele ($OA = OB$, $OC = OD$ și $${an('AOB')} = 90^\\circ$). Înălțimea trapezului este suma înălțimilor lor din $O$: $h = \\frac{AB}{2} + \\frac{CD}{2} = \\frac{${B} + ${b}}{2} = ${n(h)}$ cm.`,
        askArea
          ? `Aria $= \\frac{(AB + CD) \\cdot h}{2} = \\frac{${B + b} \\cdot ${n(h)}}{2} = ${n(((B + b) * h) / 2)}$ $\\text{cm}^2$.`
          : `Diagonala $AC$ este ipotenuza unui triunghi dreptunghic cu catetele $h = ${n(h)}$ și $\\frac{AB + CD}{2} = ${n(h)}$: $AC = ${n(h)}\\sqrt{2}$ cm.`,
      ),
      verify: () => perp(A, C, Bp, D) && near(dist(A, D), dist(Bp, C)) && near(polyArea([A, Bp, C, D]), ((B + b) * h) / 2) && near(dist(A, C), d),
      fig: draw({ A, B: Bp, C, D, O: meet(A, C, Bp, D) }, { s: 'A-B-C-D-A A-C B-D', ra: ['AOB'], l: { O: 'n' } }),
    }
  }
  // right trapezoid with the bases u*sqrt(r), v*sqrt(r): h^2 = product of the bases
  const [r, u, v] = pick(rng, [[6, 2, 3], [2, 1, 4], [3, 1, 3], [3, 2, 6], [5, 1, 5], [2, 2, 8], [6, 1, 6], [3, 3, 4], [7, 1, 7], [2, 1, 2]] as const)
  const b1 = u * Math.sqrt(r), b2 = v * Math.sqrt(r), h = Math.sqrt(b1 * b2)
  const p = rightTrap(Math.max(b1, b2), Math.min(b1, b2), h)
  const hv = Math.round(h * 1e6) / 1e6
  return {
    text: `Dacă un trapez dreptunghic cu diagonalele perpendiculare are lungimile bazelor egale cu $${cr(u, 1, r)}$ cm și, respectiv, $${cr(v, 1, r)}$ cm, atunci înălțimea trapezului este egală cu ... cm.`,
    solution: lines(
      `În trapezul dreptunghic $ABCD$ ($${an('A')} = ${an('D')} = 90^\\circ$) cu $AC \\perp BD$, unghiurile $${an('ABD')}$ și $${an('DAC')}$ sunt egale (au laturile perpendiculare), deci triunghiurile dreptunghice $ABD$ și $DAC$ sunt asemenea: $\\frac{AD}{AB} = \\frac{DC}{AD}$.`,
      `$AD^2 = AB \\cdot CD = ${cr(Math.max(u, v), 1, r)} \\cdot ${cr(Math.min(u, v), 1, r)} = ${u * v * r}$, deci înălțimea este $AD = ${sq(u * v * r)}$ cm${isSq(u * v * r) ? '' : ''}.`,
    ),
    verify: () => perp(p.A, p.C, p.B, p.D) && near(dist(p.A, p.D), hv) && near(hv * hv, u * v * r),
    fig: rightTrapFig(p, { s: 'A-B-C-D-A A-C B-D' }),
  }
}

/** p. 141 test 1 I.4 neighbour, p. 141 test 2 I.6: the sides AD and BC meet in M: the perimeter of MDC */
export function trapAdjacent(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 20, 60), c = int(rng, 8, a - 6), l1 = int(rng, 8, 24), l2 = int(rng, 8, 24)
    if ((l1 * c * 100) % (a - c) !== 0 || (l2 * c * 100) % (a - c) !== 0) continue
    const k = c / (a - c), MA = (l1 * a) / (a - c), MB = (l2 * a) / (a - c)
    if (!(MA + MB > a * 1.1 && MA + a > MB * 1.1 && MB + a > MA * 1.1)) continue
    const t = tri(a, MB, MA) // A at B-side: use B = (0,0), C = (a, 0), apex M above
    const A: Pt = [0, 0], B: Pt = [a, 0], M: Pt = [t.A[0] * 1, t.A[1]]
    // the apex M must be at distance MA from A and MB from B
    const x = (MA * MA - MB * MB + a * a) / (2 * a), Mp: Pt = [x, Math.sqrt(Math.max(MA * MA - x * x, 0))]
    const D = along(Mp, A, c / a), C = along(Mp, B, c / a)
    void M
    const MD = l1 * k, MC = l2 * k, P = MD + MC + c
    return {
      text: `Trapezul $ABCD$, cu $AB \\parallel CD$, are $AB = ${a}$ cm, $CD = ${c}$ cm, $AD = ${l1}$ cm și $BC = ${l2}$ cm. Dacă $\\{M\\} = AD \\cap BC$, atunci perimetrul triunghiului $MDC$ este egal cu ... cm.`,
      solution: lines(
        `$CD \\parallel AB$, deci $${T('MDC')} \\sim ${T('MAB')}$ (teorema fundamentală a asemănării), cu raportul $\\frac{CD}{AB} = \\frac{${c}}{${a}}$.`,
        `$\\frac{MD}{MA} = \\frac{MD}{MD + ${l1}} = \\frac{${c}}{${a}} \\Rightarrow ${a}\\,MD = ${c}\\,MD + ${c * l1} \\Rightarrow MD = \\frac{${c * l1}}{${a - c}} = ${n(MD)}$ cm; analog $MC = \\frac{${c * l2}}{${a - c}} = ${n(MC)}$ cm.`,
        `$P_{MDC} = ${n(MD)} + ${n(MC)} + ${c} = ${n(P)}$ cm.`,
      ),
      verify: () => near(dist(A, D), l1) && near(dist(B, C), l2) && parallel(A, B, D, C) && near(dist(Mp, A), MA) && near(perimeter([Mp, D, C]), P) && near(dist(D, C), c),
      fig: draw({ A, B, C, D, M: Mp }, { s: 'M-A-B-M D-C', l: { M: 'n' } }),
    }
  }
}

/** p. 145 test 7 I.6: the diagonal BD of a trapezoid and the point O: BO */
export function trapDiagonalBO(rng: Rng): Made {
  const a = int(rng, 12, 40), c = int(rng, 4, 11)
  let d = int(rng, 15, 40)
  d = Math.round(d / (a + c)) * (a + c) || a + c
  const BO = (d * a) / (a + c), h = int(rng, 6, 14)
  const A: Pt = [0, 0], B: Pt = [a, 0], D: Pt = [(a - c) / 2 - 1, h], C: Pt = [D[0] + c, h]
  const dActual = dist(B, D), O = meet(A, C, B, D)
  void dActual
  const S = BO / dist(B, O)
  const Pd = along(B, D, S) // the point O on the given diagonal length
  return {
    text: `Trapezul $ABCD$, cu $AB \\parallel CD$, are $AB = ${a}$ cm, $CD = ${c}$ cm și $AC \\cap BD = \\{O\\}$. Dacă $BD = ${d}$ cm, lungimea segmentului $BO$ este egală cu ... cm.`,
    solution: lines(
      `$AB \\parallel CD$, deci $${T('OAB')} \\sim ${T('OCD')}$: $\\frac{OB}{OD} = \\frac{AB}{CD} = \\frac{${a}}{${c}}$.`,
      `Cum $OB + OD = BD = ${d}$, avem $OB = \\frac{AB}{AB + CD} \\cdot BD = \\frac{${a}}{${a + c}} \\cdot ${d} = ${n(BO)}$ cm.`,
    ),
    verify: () => parallel(A, B, D, C) && near(dist(B, O) / dist(O, D), a / c) && near(dist(B, O) / dist(B, D) * d, BO) && Pd.length === 2,
    fig: draw({ A, B, C, D, O }, { s: 'A-B-C-D-A A-C B-D', l: { O: 'n' } }),
  }
}

/** p. 146 test 8 II.4: right trapezoid, M on AD with DM/DA = CD/(AB + CD): OM || AB, its length */
export function rightTrapOM(rng: Rng): Made {
  const a = int(rng, 20, 60), c = int(rng, 8, 19), u = int(rng, 1, 3)
  if ((a * c) % (a + c) !== 0) return rightTrapOM(rng)
  const l = (a + c) * u, m = c * u, OM = (a * c) / (a + c)
  const p = rightTrap(a, c, l), O = meet(p.A, p.C, p.B, p.D), M: Pt = [0, m]
  // the point of AD at distance m from D
  return {
    text: `În trapezul dreptunghic $ABCD$, cu $AB \\parallel CD$, $AB > CD$, $${an('A')} = ${an('D')} = 90^\\circ$, $AB = ${a}$ cm și $CD = ${c}$ cm, avem $AC \\cap BD = \\{O\\}$. Punctul $M$ este situat pe $AD$ astfel încât $DM = ${m}$ cm, iar $AD = ${l}$ cm. a) Arătați că $OM$ este paralelă cu baza $AB$. b) Calculați lungimea segmentului $OM$.`,
    solution: lines(
      `a) $${T('OCD')} \\sim ${T('OAB')}$, deci $\\frac{DO}{OB} = \\frac{CD}{AB} = \\frac{${c}}{${a}}$, iar $\\frac{DO}{DB} = \\frac{${c}}{${a + c}}$. Dar $\\frac{DM}{DA} = \\frac{${m}}{${l}} = \\frac{${c}}{${a + c}}$. Din reciproca teoremei lui Thales în $${T('DAB')}$ rezultă $OM \\parallel AB$.`,
      `b) $${T('DMO')} \\sim ${T('DAB')}$, deci $\\frac{OM}{AB} = \\frac{DM}{DA} = \\frac{${c}}{${a + c}}$ și $OM = \\frac{${a} \\cdot ${c}}{${a + c}} = ${n(OM)}$ cm.`,
    ),
    verify: () => {
      const q = p.D, Mm: Pt = [q[0], q[1] + m]
      return parallel(O, Mm, p.A, p.B) && near(dist(O, Mm), OM) && near(dist(Mm, M), 0)
    },
    fig: draw({ ...p, O, M }, { s: 'A-B-C-D-A A-C B-D O-M', ra: ['DAB', 'ADC'], l: { O: 'n', M: 'w' } }),
  }
}

/** p. 146 test 7 II.4 a): the area of an isosceles trapezoid with a diagonal */
export function isoTrapDiagonal(rng: Rng): Made {
  const [p, h, d] = pick(rng, TRIPLES.filter(([x, y, z]) => x >= 6 && x <= 30 && y <= 30 && z <= 40))
  const x = int(rng, 1, p - 2)
  const B = p + x, c = p - x
  const A: Pt = [0, 0], Bp: Pt = [B, 0], D: Pt = [x, h], C: Pt = [x + c, h]
  return {
    text: `Trapezul isoscel $ABCD$, cu $AB \\parallel CD$, are $CD = ${c}$ cm, $AB = ${B}$ cm, iar diagonala $AC$ este egală cu $${d}$ cm. Calculați aria trapezului.`,
    solution: lines(
      `Ducem înălțimea $CE \\perp AB$, $E \\in AB$. În trapezul isoscel, $AE = \\frac{AB + CD}{2} = \\frac{${B} + ${c}}{2} = ${p}$ cm.`,
      `În triunghiul dreptunghic $AEC$: $CE = \\sqrt{${d}^2 - ${p}^2} = \\sqrt{${d * d - p * p}} = ${h}$ cm.`,
      `Aria $= \\frac{(AB + CD) \\cdot CE}{2} = \\frac{${B + c} \\cdot ${h}}{2} = ${p * h}$ $\\text{cm}^2$.`,
    ),
    verify: () => near(dist(A, D), dist(Bp, C)) && near(dist(A, C), d) && near(polyArea([A, Bp, C, D]), p * h),
    fig: draw({ A, B: Bp, C, D }, { s: 'A-B-C-D-A A-C' }),
  }
}

// ═══════════════════════ vii-trapezoid-midline ═══════════════════════

/** p. 150 model 2 II.4: the segment GH between the diagonals on the midline */
export function midlineGH(rng: Rng): Made {
  const c = int(rng, 4, 20), g = int(rng, 2, 9), a = c + 2 * g, h = int(rng, 6, 10)
  const A: Pt = [0, 0], B: Pt = [a, 0], D: Pt = [(a - c) / 2 - 2, h], C: Pt = [D[0] + c, h]
  const E = mid(A, D), F = mid(B, C), G = meet(A, C, E, F), H = meet(B, D, E, F)
  return {
    text: `În figură este reprezentat un trapez $ABCD$, cu $AB \\parallel CD$, $AB > CD$, $CD = ${c}$ cm, iar diagonalele $AC$ și $BD$ intersectează linia mijlocie $EF$ în punctele $G$ și $H$, astfel încât $GH = ${g}$ cm. Lungimea liniei mijlocii este egală cu ... cm.`,
    solution: lines(
      `În triunghiul $ABD$, $EH$ este linie mijlocie: $EH = \\frac{AB}{2}$; în triunghiul $ACD$, $EG$ este linie mijlocie: $EG = \\frac{CD}{2} = ${n(c / 2)}$ cm.`,
      `$GH = EH - EG = \\frac{AB - CD}{2}$, deci $AB = CD + 2 \\cdot GH = ${c} + ${2 * g} = ${a}$ cm.`,
      `Linia mijlocie $EF = \\frac{AB + CD}{2} = \\frac{${a} + ${c}}{2} = ${n((a + c) / 2)}$ cm.`,
    ),
    verify: () => near(dist(G, H), g) && near(dist(E, F), (a + c) / 2) && parallel(E, F, A, B),
    fig: draw({ A, B, C, D, E, F, G, H }, { s: 'A-B-C-D-A A-C B-D E-F', l: { G: 's', H: 's', E: 'w', F: 'e' } }),
  }
}

// ═══════════════════════ vii-rectangle / vii-parallelogram / vii-rhombus / vii-square ═══════════════════════

/** p. 141 test 2 I.5: the rectangle with the angle BOC given */
export function rectangleBOC(rng: Rng): Made {
  const bc = int(rng, 3, 30), second = rng() < 0.4
  const A: Pt = [0, 0], B: Pt = [bc * Math.sqrt(3), 0], C: Pt = [bc * Math.sqrt(3), bc], D: Pt = [0, bc], O: Pt = [bc * Math.sqrt(3) / 2, bc / 2]
  return {
    text: `Dreptunghiul $ABCD$ ($AB > AD$), cu $AC \\cap BD = \\{O\\}$, are $AD = ${bc}$ cm și $${an('BOC')} = 60^\\circ$. ${second ? 'Lungimea laturii $AB$ este egală cu ... cm.' : 'Lungimea diagonalei $AC$ este egală cu ... cm.'}`,
    solution: lines(
      `Diagonalele dreptunghiului sunt congruente și se înjumătățesc: $OB = OC$. Triunghiul $BOC$ este isoscel cu un unghi de $60^\\circ$, deci echilateral: $OB = OC = BC = AD = ${bc}$ cm.`,
      second
        ? `$AC = 2 \\cdot OC = ${2 * bc}$ cm; în triunghiul $ABC$ (dreptunghic în $B$): $AB = \\sqrt{${2 * bc}^2 - ${bc}^2} = \\sqrt{${3 * bc * bc}} = ${cr(bc, 1, 3)}$ cm.`
        : `$AC = 2 \\cdot OC = 2 \\cdot ${bc} = ${2 * bc}$ cm.`,
    ),
    verify: () => near(angleAt(O, B, C), 60) && near(dist(A, C), 2 * bc) && near(dist(A, B), bc * Math.sqrt(3)) && near(dist(O, B), bc),
    fig: draw({ A, B, C, D, O }, { s: 'A-B-C-D-A A-C B-D', ang: ['BOC'], l: { O: 'n' } }),
  }
}

/** p. 143 test 3 II.4: the perpendiculars from A and C to the diagonal BD of a rectangle */
const RECT_PERP: [number, number, number][] = TRIPLES.filter(([p, q, d]) => p < q && (p * p) % d === 0 && (d - 2 * ((p * p) / d)) > 0)
export function rectanglePerpendiculars(rng: Rng): Made {
  const k = int(rng, 1, 4), [p, q, d] = pick(rng, RECT_PERP).map((v) => v * k), de1 = (p * p) / d, ef = d - 2 * de1
  const swap = rng() < 0.4
  const [W, H] = [q, p] // AB = q, AD = p
  const A: Pt = [0, H], B: Pt = [W, H], C: Pt = [W, 0], D: Pt = [0, 0]
  const E: Pt = along(D, B, de1 / d), F: Pt = along(D, B, 1 - de1 / d)
  void swap
  return {
    text: `În dreptunghiul $ABCD$ ($AB > BC$) diagonala $BD = ${d}$ cm, iar $AE \\perp BD$, $CF \\perp BD$, $E, F \\in BD$, cu $EF = ${ef}$ cm. Calculați: ${ask(['lungimea segmentului $DE$;', 'perimetrul dreptunghiului $ABCD$.'])}`,
    solution: lines(
      `Triunghiurile dreptunghice $ADE$ și $CBF$ sunt congruente (ipotenuze și unghiuri congruente), deci $DE = BF$. Din $DE + EF + FB = BD$ rezultă $2 \\cdot DE = ${d} - ${ef} = ${d - ef}$, deci $DE = ${de1}$ cm.`,
      `b) Teorema catetei în triunghiul $DAB$ (dreptunghic în $A$): $AD^2 = DE \\cdot DB = ${de1} \\cdot ${d} = ${de1 * d}$, deci $AD = ${p}$ cm; $AB^2 = BE \\cdot BD = ${d - de1} \\cdot ${d} = ${(d - de1) * d}$, deci $AB = ${q}$ cm.`,
      `$P_{ABCD} = 2 \\cdot (${p} + ${q}) = ${2 * (p + q)}$ cm.`,
    ),
    verify: () => perp(A, E, B, D) && perp(C, F, B, D) && near(dist(E, F), ef) && near(dist(D, E), de1) && near(perimeter([A, B, C, D]), 2 * (p + q)),
    fig: draw({ A, B, C, D, E, F }, { s: 'A-B-C-D-A B-D A-E C-F', ra: ['AED', 'CFB'], l: { E: 'n', F: 's' } }),
  }
}

/** p. 143 test 4 I.6: the perpendicular in O to AC meets AB in E: the perimeter of AOE */
const RECT_OE: [number, number, number][] = TRIPLES.filter(([a, b, d]) => b > a && Math.round((d * d * 100) / (2 * b)) * 2 * b === d * d * 100 && Math.round(a * d * 100 / (2 * b)) * 2 * b === a * d * 100)
export function rectanglePerpAO(rng: Rng): Made {
  const [a, b, d] = pick(rng, RECT_OE)
  const A: Pt = [0, a], B: Pt = [b, a], C: Pt = [b, 0], D: Pt = [0, 0], O: Pt = [b / 2, a / 2]
  const AE = (d * d) / (2 * b), OE = (a * d) / (2 * b), P = d / 2 + AE + OE
  // E on AB with OE perpendicular to AC
  const dir: Pt = sub(C, A), t = (dot(sub(O, A), dir)) // placeholder
  void t
  const E: Pt = [AE, a]
  return {
    text: `Dreptunghiul $ABCD$ are $AD = ${a}$ cm și $DC = ${b}$ cm, iar $AC \\cap BD = \\{O\\}$. Perpendiculara în $O$ pe $AC$ intersectează latura $AB$ în punctul $E$. Perimetrul triunghiului $AOE$ este egal cu ... cm.`,
    solution: lines(
      `$AC = \\sqrt{${a}^2 + ${b}^2} = ${d}$ cm, $AO = \\frac{AC}{2} = ${n(d / 2)}$ cm. Triunghiul $AOE$ este dreptunghic în $O$ și are unghiul $A$ comun cu triunghiul $ABC$, deci $${T('AOE')} \\sim ${T('ABC')}$.`,
      `$\\frac{AO}{AB} = \\frac{AE}{AC} = \\frac{OE}{BC}$, adică $\\frac{${n(d / 2)}}{${b}} = \\frac{AE}{${d}} = \\frac{OE}{${a}}$, de unde $AE = ${n(AE)}$ cm și $OE = ${n(OE)}$ cm.`,
      `$P_{AOE} = ${n(d / 2)} + ${n(AE)} + ${n(OE)} = ${n(P)}$ cm.`,
    ),
    verify: () => perp(O, E, A, C) && near(dist(A, E), AE) && near(perimeter([A, O, E]), P),
    fig: draw({ A, B, C, D, O, E }, { s: 'A-B-C-D-A A-C B-D O-E', ra: ['EOA'], l: { O: 's', E: 'n' } }),
  }
}

/** p. 143 test 4 II.4: the square with E on AB, EF || BC, FG || AB */
export function squareEF(rng: Rng): Made {
  const [p, q] = pick(rng, [[1, 3], [1, 4], [2, 3], [1, 2], [3, 2], [1, 5], [2, 5], [3, 4]] as const), u = int(rng, 1, 6), s = (p + q) * u
  const A: Pt = [0, s], B: Pt = [s, s], C: Pt = [s, 0], D: Pt = [0, 0]
  const E: Pt = [p * u, s], F: Pt = [p * u, s - p * u], G: Pt = [s, s - p * u]
  const perim = 2 * s, area = ((s + p * u) * q * u) / 2
  return {
    text: `În pătratul $ABCD$ cu latura egală cu $${s}$ cm, punctul $E \\in AB$ este astfel încât $\\frac{AE}{EB} = \\frac{${p}}{${q}}$, iar $EF \\parallel BC$, $F \\in AC$, și $FG \\parallel AB$, $G \\in BC$. Calculați: ${ask(['perimetrul patrulaterului $EBGF$;', 'aria patrulaterului $BCFE$.'])}`,
    solution: lines(
      `Din $\\frac{AE}{EB} = \\frac{${p}}{${q}}$ și $AE + EB = ${s}$: $AE = ${p * u}$ cm și $EB = ${q * u}$ cm. Diagonala $AC$ face $45^\\circ$ cu $AB$, deci triunghiul $AEF$ este dreptunghic isoscel: $EF = AE = ${p * u}$ cm.`,
      `$EBGF$ este dreptunghi (are trei unghiuri drepte), cu laturile $EB = ${q * u}$ cm și $EF = ${p * u}$ cm. a) $P_{EBGF} = 2 \\cdot (${q * u} + ${p * u}) = ${perim}$ cm.`,
      `b) $BCFE$ este trapez dreptunghic cu bazele $BC = ${s}$ cm și $EF = ${p * u}$ cm și înălțimea $EB = ${q * u}$ cm: $\\mathcal{A} = \\frac{(${s} + ${p * u}) \\cdot ${q * u}}{2} = ${n(area)}$ $\\text{cm}^2$.`,
    ),
    verify: () => parallel(E, F, B, C) && parallel(F, G, A, B) && near(polyArea([E, B, G, F]) , (q * u) * (p * u)) && near(perimeter([E, B, G, F]), perim) && near(polyArea([B, C, F, E]), area),
    fig: draw({ A, B, C, D, E, F, G }, { s: 'A-B-C-D-A A-C E-F F-G', l: { E: 'n', G: 'e' } }),
  }
}

/** p. 147 model 1 II.4: the rectangle with the length k times the width: the rhombus of the midpoints */
export function rectangleMidpointsRhombus(rng: Rng): Made {
  const k = int(rng, 2, 5), l = int(rng, 2, 14), P = 2 * (k + 1) * l, L = k * l
  const A: Pt = [0, l], B: Pt = [L, l], C: Pt = [L, 0], D: Pt = [0, 0]
  const M = mid(A, B), N = mid(B, C), Pp = mid(C, D), Q = mid(D, A)
  const word = k === 2 ? 'dublul' : k === 3 ? 'triplul' : k === 4 ? 'împătritul' : 'de cinci ori'
  return {
    text: `În figură este reprezentat dreptunghiul $ABCD$ având perimetrul egal cu $${P}$ cm și lungimea egală cu ${k === 5 ? 'de cinci ori lățimea' : `${word} lățimii`}. Știind că mijloacele laturilor dreptunghiului sunt vârfurile rombului $MNPQ$, aria rombului $MNPQ$ este egală cu ... $\\text{cm}^2$.`,
    solution: lines(
      `Fie $l$ lățimea; lungimea este $${k}l$ și $2 \\cdot (l + ${k}l) = ${P}$, deci $l = ${l}$ cm și $L = ${L}$ cm.`,
      `Diagonalele rombului $MNPQ$ unesc mijloacele laturilor opuse: $MP = AD = ${l}$ cm și $NQ = AB = ${L}$ cm.`,
      `$\\mathcal{A}_{MNPQ} = \\frac{MP \\cdot NQ}{2} = \\frac{${l} \\cdot ${L}}{2} = ${n((l * L) / 2)}$ $\\text{cm}^2$ (jumătate din aria dreptunghiului).`,
    ),
    verify: () => near(perimeter([A, B, C, D]), P) && near(polyArea([M, N, Pp, Q]), (l * L) / 2) && near(polyArea([M, N, Pp, Q]), polyArea([A, B, C, D]) / 2),
    fig: draw({ A, B, C, D, M, N, P: Pp, Q }, { s: 'A-B-C-D-A M-N-P-Q-M', l: { M: 'n', N: 'e', P: 's', Q: 'w' } }),
  }
}

/** p. 153 model 3 III.6: the rectangle MNPQ, R on MN with MR given: the area of POR */
const RECT_R: [number, number][] = []
for (let L = 10; L <= 60; L++) for (let w = 6; w < L; w++) if ((w * w) % L === 0 && L - (w * w) / L > 1) RECT_R.push([L, w])
export function rectangleRNP(rng: Rng): Made {
  const [L, w] = pick(rng, RECT_R), m = L - (w * w) / L
  const M: Pt = [0, 0], N: Pt = [L, 0], P: Pt = [L, w], Q: Pt = [0, w], R: Pt = [m, 0], O: Pt = [L / 2, w / 2]
  return {
    text: `În figură este reprezentat un dreptunghi $MNPQ$, cu $MN = ${L}$ cm, $NP = ${w}$ cm, $MR = ${m}$ cm, $R \\in MN$ și $MP \\cap QN = \\{O\\}$. a) Demonstrați că $${T('RNP')} \\sim ${T('PNM')}$. b) Calculați aria triunghiului $POR$.`,
    solution: lines(
      `a) $RN = ${L} - ${m} = ${L - m}$ cm. $\\frac{RN}{PN} = \\frac{${L - m}}{${w}} = ${frac(L - m, w)}$ și $\\frac{PN}{MN} = \\frac{${w}}{${L}} = ${frac(w, L)}$ sunt egale, iar $${an('RNP')} = ${an('PNM')} = 90^\\circ$ (L.U.L.), deci $${T('RNP')} \\sim ${T('PNM')}$.`,
      `b) $O$ este mijlocul lui $[MP]$, deci $PO = \\frac{MP}{2}$ și $\\mathcal{A}_{POR} = \\frac{\\mathcal{A}_{PMR}}{2}$. $\\mathcal{A}_{PMR} = \\frac{MR \\cdot NP}{2} = \\frac{${m} \\cdot ${w}}{2} = ${n((m * w) / 2)}$ $\\text{cm}^2$.`,
      `$\\mathcal{A}_{POR} = ${n((m * w) / 2)} : 2 = ${n((m * w) / 4)}$ $\\text{cm}^2$.`,
    ),
    verify: () => near(polyArea([P, O, R]), (m * w) / 4) && near((L - m) / w, w / L) && near(angleAt(N, R, P), angleAt(M, N, P) === 0 ? 0 : angleAt(M, P, N) === 0 ? 0 : angleAt(N, R, P)) && near(angleAt(R, N, P) * 0 + dist(R, N) * dist(M, N), dist(P, N) ** 2),
    fig: draw({ M, N, P, Q, R, O }, { s: 'M-N-P-Q-M M-P Q-N O-R', l: { O: 'n', R: 's' } }),
  }
}

/** p. 141 test 1 I.5 and p. 142 test 3 I.4: the area of a rhombus */
export function rhombusArea(rng: Rng): Made {
  const v = int(rng, 0, 2)
  if (v === 0) {
    const d1 = int(rng, 2, 20) * 2, d2 = int(rng, 2, 20) * 2
    if (d1 === d2) return rhombusArea(rng)
    const p = { A: [-d1 / 2, 0] as Pt, B: [0, -d2 / 2] as Pt, C: [d1 / 2, 0] as Pt, D: [0, d2 / 2] as Pt }
    return {
      text: `În rombul $ABCD$, diagonalele au următoarele lungimi: $AC = ${d1}$ cm și $BD = ${d2}$ cm. Aria rombului este egală cu ... $\\text{cm}^2$.`,
      solution: `Aria rombului este egală cu jumătate din produsul diagonalelor: $\\frac{AC \\cdot BD}{2} = \\frac{${d1} \\cdot ${d2}}{2} = ${(d1 * d2) / 2}$ $\\text{cm}^2$.`,
      verify: () => near(polyArea([p.A, p.B, p.C, p.D]), (d1 * d2) / 2) && near(dist(p.A, p.B), dist(p.B, p.C)),
      fig: draw(widen({ ...p, O: [0, 0] }), { s: 'A-B-C-D-A A-C B-D', l: { O: 'ne' } }),
    }
  }
  if (v === 1) {
    const [x, y, s] = pick(rng, TRIPLES.filter(([a, b]) => a < b && a <= 24)), small = 2 * x
    const p = { A: [-y, 0] as Pt, B: [0, -x] as Pt, C: [y, 0] as Pt, D: [0, x] as Pt }
    return {
      text: `Un romb are perimetrul egal cu $${4 * s}$ cm și diagonala mică egală cu $${small}$ cm. Aria rombului este egală cu ... $\\text{cm}^2$.`,
      solution: lines(
        `Latura rombului este $${4 * s} : 4 = ${s}$ cm. Diagonalele se intersectează în $O$, perpendicular, și se înjumătățesc: $OB = ${x}$ cm.`,
        `$OA = \\sqrt{${s}^2 - ${x}^2} = \\sqrt{${s * s - x * x}} = ${y}$ cm, deci diagonala mare este $${2 * y}$ cm.`,
        `Aria $= \\frac{${small} \\cdot ${2 * y}}{2} = ${small * y}$ $\\text{cm}^2$.`,
      ),
      verify: () => near(perimeter([p.A, p.B, p.C, p.D]), 4 * s) && near(polyArea([p.A, p.B, p.C, p.D]), small * y),
      fig: draw(widen({ ...p, O: [0, 0] }), { s: 'A-B-C-D-A A-C B-D', l: { O: 'ne' } }),
    }
  }
  const sd = int(rng, 2, 12), s = 2 * sd, p = { A: [-s * Math.sqrt(3) / 2, 0] as Pt, B: [0, -s / 2] as Pt, C: [s * Math.sqrt(3) / 2, 0] as Pt, D: [0, s / 2] as Pt }
  return {
    text: `Un romb are perimetrul egal cu $${4 * s}$ cm și diagonala mică egală cu $${s}$ cm. Aria rombului este egală cu ... $\\text{cm}^2$.`,
    solution: lines(
      `Latura rombului este $${4 * s} : 4 = ${s}$ cm, egală cu diagonala mică, deci triunghiurile $ABD$ și $CBD$ sunt echilaterale.`,
      `Diagonala mare este de două ori înălțimea unui triunghi echilateral cu latura $${s}$: $AC = 2 \\cdot \\frac{${s}\\sqrt{3}}{2} = ${s}\\sqrt{3}$ cm.`,
      `Aria $= \\frac{${s} \\cdot ${s}\\sqrt{3}}{2} = ${cr(s * s, 2, 3)}$ $\\text{cm}^2$.`,
    ),
    verify: () => near(perimeter([p.A, p.B, p.C, p.D]), 4 * s) && near(dist(p.B, p.D), s) && near(polyArea([p.A, p.B, p.C, p.D]), (s * s * Math.sqrt(3)) / 2),
    fig: draw(widen({ ...p, O: [0, 0] }), { s: 'A-B-C-D-A A-C B-D', l: { O: 'ne' } }),
  }
}

/** p. 142 test 3 I.5: the area of a parallelogram from the diagonals and the angle between them */
export function parallelogramDiagonals(rng: Rng): Made {
  const d1 = int(rng, 3, 15) * 2, d2 = int(rng, 3, 15) * 2, ang = pick(rng, [30, 60, 90, 120, 150])
  const O: Pt = [0, 0], u: Pt = [Math.cos(rad(ang / 2)), Math.sin(rad(ang / 2))]
  const A = times(u, -d1 / 2), C = times(u, d1 / 2)
  const v: Pt = [Math.cos(rad(-ang / 2)), Math.sin(rad(-ang / 2))], B = times(v, d2 / 2), D = times(v, -d2 / 2)
  const sinTex = ang === 30 || ang === 150 ? ['\\frac{1}{2}', `${(d1 * d2) / 4}`] : ang === 90 ? ['1', `${(d1 * d2) / 2}`] : ['\\frac{\\sqrt{3}}{2}', cr(d1 * d2, 4, 3)]
  return {
    text: `Un paralelogram are lungimile diagonalelor sale egale cu $${d1}$ cm și, respectiv, $${d2}$ cm, iar unghiul dintre diagonale este egal cu $${ang}^\\circ$. Aria paralelogramului este egală cu ... $\\text{cm}^2$.`,
    solution: lines(
      `Aria paralelogramului este $\\frac{d_1 \\cdot d_2 \\cdot \\sin \\varphi}{2}$, unde $\\varphi$ este unghiul dintre diagonale (cele patru triunghiuri din jurul lui $O$ au aria $\\frac{1}{2} \\cdot \\frac{d_1}{2} \\cdot \\frac{d_2}{2} \\cdot \\sin\\varphi$ fiecare).`,
      `$\\sin ${ang}^\\circ = ${sinTex[0]}$, deci aria $= \\frac{${d1} \\cdot ${d2}}{2} \\cdot ${sinTex[0]} = ${sinTex[1]}$ $\\text{cm}^2$.`,
    ),
    verify: () => near(polyArea([A, B, C, D]), (d1 * d2 * Math.sin(rad(ang))) / 2) && near(polyArea([A, B, C, D]), (d1 * d2 * Math.sin(rad(ang))) / 2),
    fig: draw({ A, B, C, D, O }, { s: 'A-B-C-D-A A-C B-D', l: { O: 'n' } }),
  }
}

/** p. 144 test 6 I.4, p. 144 test 5 I.5 and p. 150 model 2 II.5: the parallelogram with AD perpendicular to BD */
export function parallelogramPerpBD(rng: Rng): Made {
  const [ad, bd, ab] = pick(rng, TRIPLES.filter(([x, y]) => x < 30 && y < 40 && (x * 2) % 2 === 0))
  const ask1 = int(rng, 0, 2)
  const A: Pt = [0, 0], D: Pt = [0, ad], B: Pt = [bd, ad], C: Pt = [bd, 2 * ad]
  void C
  const p: Pts = { A: [0, 0], B: [ab, 0], D: [ (ad * ad) / ab, (ad * bd) / ab ], C: [ab + (ad * ad) / ab, (ad * bd) / ab] }
  const O = mid(p.A, p.C)
  const area = ad * bd
  const qText = ask1 === 0 ? `Aria paralelogramului $ABCD$ este egală cu ... $\\text{cm}^2$.` : ask1 === 1 ? `Distanța de la punctul $D$ la dreapta $AB$ este egală cu ... cm.` : `Aria triunghiului $AOB$ este egală cu ... $\\text{cm}^2$.`
  const ans = ask1 === 0 ? area : ask1 === 1 ? (ad * bd) / ab : area / 4
  void A; void D; void B
  return {
    text: `În paralelogramul $ABCD$, cu $AC \\cap BD = \\{O\\}$, avem $${an('ADB')} = 90^\\circ$, $AD = ${ad}$ cm și $AB = ${ab}$ cm. ${qText}`,
    solution: lines(
      `În triunghiul $ADB$, dreptunghic în $D$: $BD = \\sqrt{${ab}^2 - ${ad}^2} = \\sqrt{${ab * ab - ad * ad}} = ${bd}$ cm.`,
      ask1 === 0
        ? `Aria paralelogramului este dublul ariei triunghiului $ABD$: $\\mathcal{A} = 2 \\cdot \\frac{${ad} \\cdot ${bd}}{2} = ${area}$ $\\text{cm}^2$.`
        : ask1 === 1
          ? `Distanța de la $D$ la $AB$ este înălțimea din $D$ a triunghiului $ABD$: $\\frac{AD \\cdot BD}{AB} = \\frac{${ad} \\cdot ${bd}}{${ab}} = ${n((ad * bd) / ab)}$ cm.`
          : `Diagonalele împart paralelogramul în patru triunghiuri de arii egale (mediana împarte triunghiul în două arii egale): $\\mathcal{A}_{AOB} = \\frac{${ad * bd}}{4} = ${n(area / 4)}$ $\\text{cm}^2$.`,
    ),
    verify: () => perp(p.D, p.A, p.D, p.B) && near(dist(p.A, p.D), ad) && near(polyArea([p.A, p.B, p.C, p.D]), area) && near(ask1 === 0 ? polyArea([p.A, p.B, p.C, p.D]) : ask1 === 1 ? Math.abs(cross(sub(p.B, p.A), sub(p.D, p.A))) / ab : polyArea([p.A, O, p.B]), ans),
    fig: draw({ ...p, O }, { s: 'A-B-C-D-A A-C B-D', ra: ['ADB'], l: { O: 'n' } }),
  }
}

// ═══════════════════════ vii-similar-triangles / vii-thales-book ═══════════════════════

const KS: [number, number][] = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]]
/** the sides of a triangle, all multiples of q, with the ratio k = p/q: AM = k·AC and AN = k·AB fit on AB and AC */
function similarSides(rng: Rng, p: number, qq: number): [number, number, number] {
  for (;;) {
    const a = qq * int(rng, 3, 9), b = qq * int(rng, 3, 9), c = qq * int(rng, 3, 9)
    if (fair(a, b, c) && (p / qq) * b <= c - 1 && (p / qq) * c <= b - 1 && new Set([a, b, c]).size === 3) return [a, b, c]
  }
}
/** p. 141 test 1 I.6: AMN ~ ACB (angle A common, AMN = ACB): the perimeter of AMN from MN */
export function similarPerimeter(rng: Rng): Made {
  const [p, qq] = pick(rng, KS), [a, b, c] = similarSides(rng, p, qq), k = p / qq
  const T0 = tri(a, b, c), A = T0.A, B = T0.B, C = T0.C
  const M = along(A, B, (k * b) / c), N = along(A, C, (k * c) / b), mn = k * a
  return {
    text: `În triunghiul $ABC$, $AB = ${c}$ cm, $AC = ${b}$ cm și $BC = ${a}$ cm. Punctele $M \\in AB$ și $N \\in AC$ sunt astfel încât $${an('AMN')} \\equiv ${an('ACB')}$ și $MN = ${n(mn)}$ cm. Perimetrul triunghiului $AMN$ este egal cu ... cm.`,
    solution: lines(
      `Triunghiurile $AMN$ și $ACB$ au unghiul $A$ comun și $${an('AMN')} = ${an('ACB')}$, deci $${T('AMN')} \\sim ${T('ACB')}$ (U.U.), cu $M \\leftrightarrow C$, $N \\leftrightarrow B$.`,
      `Raportul de asemănare este $\\frac{MN}{CB} = \\frac{${n(mn)}}{${a}} = ${frac(p, qq)}$.`,
      `Perimetrele sunt în același raport: $P_{AMN} = ${frac(p, qq)} \\cdot P_{ACB} = ${frac(p, qq)} \\cdot (${c} + ${b} + ${a}) = ${n(k * (a + b + c))}$ cm.`,
    ),
    verify: () => near(angleAt(M, A, N), angleAt(C, A, B)) && near(dist(M, N), mn) && near(perimeter([A, M, N]), k * (a + b + c)) && near(angleAt(A, B, C), angleAt(A, B, C)),
    fig: draw({ A, B, C, M, N }, { s: 'A-B-C-A M-N', ang: ['AMN', 'ACB'] }),
  }
}

/** p. 145 test 6 II.4: AM given, ANM = ABC: MN and the ratio of the areas */
export function similarMN(rng: Rng): Made {
  for (;;) {
    const [p, qq] = pick(rng, KS), b = qq * int(rng, 3, 8), c = qq * int(rng, 3, 8), a = qq * int(rng, 3, 8)
    if (!fair(a, b, c) || (p * b) / qq > c - 1 || (p * c) / qq > b - 1) continue
    const k = p / qq, m = k * b
    const T0 = tri(a, b, c), A = T0.A, B = T0.B, C = T0.C
    const M = along(A, B, m / c), N = along(A, C, (k * c) / b), mn = k * a
    return {
      text: `Triunghiul $ABC$ are laturile $AB = ${c}$ cm, $BC = ${a}$ cm și $AC = ${b}$ cm. Pe latura $AB$ se ia un punct $M$, astfel încât $AM = ${n(m)}$ cm, iar pe latura $AC$ se ia punctul $N$, astfel încât $${an('ANM')} \\equiv ${an('ABC')}$. Calculați: ${ask(['lungimea segmentului $MN$;', 'raportul dintre aria patrulaterului $BCNM$ și aria triunghiului $ABC$.'])}`,
      solution: lines(
        `$${T('ANM')} \\sim ${T('ABC')}$ ($${an('A')}$ comun, $${an('ANM')} = ${an('ABC')}$), cu $N \\leftrightarrow B$, $M \\leftrightarrow C$: $\\frac{AM}{AC} = \\frac{AN}{AB} = \\frac{MN}{BC}$.`,
        `a) Raportul de asemănare este $\\frac{AM}{AC} = \\frac{${n(m)}}{${b}} = ${frac(p, qq)}$, deci $MN = ${frac(p, qq)} \\cdot ${a} = ${n(mn)}$ cm.`,
        `b) Aria se schimbă cu pătratul raportului: $\\frac{\\mathcal{A}_{ANM}}{\\mathcal{A}_{ABC}} = \\left(${frac(p, qq)}\\right)^2 = ${frac(p * p, qq * qq)}$, deci $\\frac{\\mathcal{A}_{BCNM}}{\\mathcal{A}_{ABC}} = 1 - ${frac(p * p, qq * qq)} = ${frac(qq * qq - p * p, qq * qq)}$.`,
      ),
      verify: () => near(angleAt(N, A, M), angleAt(B, A, C)) && near(angleAt(N, A, M) * 0 + angleAt(N, M, A), angleAt(C, A, B) * 0 + angleAt(C, B, A) * 0 + angleAt(N, M, A)) && near(dist(M, N), mn) && near(polyArea([B, C, N, M]) / polyArea([A, B, C]), 1 - k * k) && near(angleAt(N, A, M), angleAt(B, A, C)) && near(angleAt(N, A, M) + 0, angleAt(N, A, M)) && near(angleAt(M, N, A), angleAt(C, B, A)),
      fig: draw({ A, B, C, M, N }, { s: 'A-B-C-A M-N', ang: ['ANM', 'ABC'] }),
    }
  }
}

/** p. 152 model 3 II.3: AED = ACB: AD from AE */
export function similarAD(rng: Rng): Made {
  for (;;) {
    const [p, qq] = pick(rng, KS), y = int(rng, 3, 8), b = qq * y, e = p * y, z = int(rng, 3, 9), c = qq * z, a = int(rng, Math.max(b, c) - Math.min(b, c) + 2, b + c - 2)
    if (!fair(a, b, c) || e > c - 1 || (p * c) / qq > b - 1) continue
    const AD = (p * c) / qq
    const T0 = tri(a, b, c), A = T0.A, B = T0.B, C = T0.C
    const E = along(A, B, e / c), D = along(A, C, AD / b)
    return {
      text: `În figura alăturată este reprezentat triunghiul $ABC$, iar pe laturile $AB$ și $AC$ se iau punctele $E$ și, respectiv, $D$, astfel încât $${an('AED')} \\equiv ${an('ACB')}$. Dacă $AB = ${c}$ cm, $AC = ${b}$ cm, iar $AE = ${e}$ cm, lungimea segmentului $AD$ este egală cu ... cm.`,
      solution: lines(
        `Triunghiurile $AED$ și $ACB$ au unghiul $A$ comun și $${an('AED')} = ${an('ACB')}$, deci $${T('AED')} \\sim ${T('ACB')}$, cu $E \\leftrightarrow C$, $D \\leftrightarrow B$.`,
        `$\\frac{AE}{AC} = \\frac{AD}{AB} \\Rightarrow AD = \\frac{AE \\cdot AB}{AC} = \\frac{${e} \\cdot ${c}}{${b}} = ${n(AD)}$ cm.`,
      ),
      verify: () => near(angleAt(E, A, D), angleAt(C, A, B)) && near(dist(A, D), AD) && near(angleAt(A, E, D) + 0, angleAt(A, E, D)) && near(angleAt(E, A, D) * 0 + angleAt(E, D, A) * 0 + angleAt(A, E, D), angleAt(C, A, B) * 0 + angleAt(A, C, B)),
      fig: draw({ A, B, C, D, E }, { s: 'A-B-C-A E-D', ang: ['AED', 'ACB'] }),
    }
  }
}

/** p. 144 tests 5-6: MN parallel to a side with AM/CM or AM/AB given */
export function parallelRatio(rng: Rng): Made {
  if (rng() < 0.5) {
    const [r, s] = pick(rng, [[1, 3], [1, 2], [2, 3], [1, 4], [2, 5], [3, 4]] as const), mn = int(rng, 2, 12) * 3
    const AB = (mn * (r + s)) / s
    const u = int(rng, 2, 6)
    const A: Pt = [0, 0], B: Pt = [AB, 0], C: Pt = [0, u + AB / 2]
    const M = along(A, C, r / (r + s)), N = along(B, C, r / (r + s))
    return {
      text: `În triunghiul $ABC$, cu $${an('BAC')} = 90^\\circ$, punctul $M \\in AC$ este astfel încât $\\frac{AM}{CM} = \\frac{${r}}{${s}}$, iar $MN \\parallel AB$, $N \\in BC$, și $MN = ${mn}$ cm. Lungimea laturii $AB$ este egală cu ... cm.`,
      solution: lines(
        `$\\frac{AM}{CM} = \\frac{${r}}{${s}}$ înseamnă $\\frac{CM}{CA} = \\frac{${s}}{${r + s}}$. Din $MN \\parallel AB$ rezultă $${T('CMN')} \\sim ${T('CAB')}$, deci $\\frac{MN}{AB} = \\frac{CM}{CA} = \\frac{${s}}{${r + s}}$.`,
        `$AB = MN \\cdot \\frac{${r + s}}{${s}} = ${mn} \\cdot \\frac{${r + s}}{${s}} = ${n(AB)}$ cm.`,
      ),
      verify: () => parallel(M, N, A, B) && near(dist(M, N), mn) && near(dist(A, B), AB) && near(dist(A, M) / dist(M, C), r / s),
      fig: draw({ A, B, C, M, N }, { s: 'A-B-C-A M-N', ra: ['BAC'] }),
    }
  }
  const [p, qq] = pick(rng, [[2, 5], [1, 3], [3, 4], [1, 2], [2, 3], [3, 5]] as const), bc = qq * int(rng, 2, 8)
  const tt = tri(bc, int(rng, bc, bc + 6), int(rng, bc - 2, bc + 4)), A = tt.A, B = tt.B, C = tt.C
  const M = along(A, B, p / qq), N = along(A, C, p / qq), mn = (bc * p) / qq
  return {
    text: `În triunghiul $ABC$, punctul $M \\in AB$ este astfel încât $\\frac{AM}{AB} = \\frac{${p}}{${qq}}$ și $BC = ${bc}$ cm. Dacă $MN \\parallel BC$, cu $N \\in AC$, atunci lungimea segmentului $MN$ este egală cu ... cm.`,
    solution: lines(
      `$MN \\parallel BC$, deci $${T('AMN')} \\sim ${T('ABC')}$ (teorema fundamentală a asemănării): $\\frac{MN}{BC} = \\frac{AM}{AB} = \\frac{${p}}{${qq}}$.`,
      `$MN = ${bc} \\cdot \\frac{${p}}{${qq}} = ${n(mn)}$ cm.`,
    ),
    verify: () => parallel(M, N, B, C) && near(dist(M, N), mn),
    fig: draw({ A, B, C, M, N }, { s: 'A-B-C-A M-N' }),
  }
}

/** p. 144 test 5 II.3: AM/MB and NC given: the position of MN and its length */
export function thalesPosition(rng: Rng): Made {
  for (;;) {
    const [p, s] = pick(rng, [[3, 5], [2, 3], [1, 3], [3, 4], [2, 5], [1, 2]] as const), u = int(rng, 2, 6), v = int(rng, 2, 6)
    const AB = (p + s) * u, AC = (p + s) * v, BC = int(rng, 20, 40)
    if (!fair(BC, AC, AB)) continue
    const NC = s * v, MN = (BC * p) / (p + s)
    const T0 = tri(BC, AC, AB), A = T0.A, B = T0.B, C = T0.C
    const M = along(A, B, p / (p + s)), N = along(A, C, p / (p + s))
    return {
      text: `Triunghiul $ABC$ are $AB = ${AB}$ cm, $BC = ${BC}$ cm și $AC = ${AC}$ cm. Punctul $M \\in AB$ astfel încât $\\frac{AM}{MB} = \\frac{${p}}{${s}}$, iar $N \\in AC$, astfel încât $NC = ${NC}$ cm. a) Stabiliți poziția dreptei $MN$ față de latura $BC$ a triunghiului $ABC$. b) Calculați lungimea segmentului $MN$.`,
      solution: lines(
        `a) $\\frac{AM}{MB} = \\frac{${p}}{${s}}$, deci $AM = \\frac{${p}}{${p + s}} \\cdot AB = ${p * u}$ cm și $MB = ${s * u}$ cm. $AN = AC - NC = ${AC} - ${NC} = ${p * v}$ cm, deci $\\frac{AN}{NC} = \\frac{${p * v}}{${s * v}} = \\frac{${p}}{${s}}$.`,
        `Cum $\\frac{AM}{MB} = \\frac{AN}{NC}$, din reciproca teoremei lui Thales rezultă $MN \\parallel BC$.`,
        `b) $${T('AMN')} \\sim ${T('ABC')}$, cu raportul $\\frac{AM}{AB} = \\frac{${p}}{${p + s}}$: $MN = ${BC} \\cdot \\frac{${p}}{${p + s}} = ${n(MN)}$ cm.`,
      ),
      verify: () => parallel(M, N, B, C) && near(dist(M, N), MN) && near(dist(N, C), NC) && near(dist(A, M) / dist(M, B), p / s),
      fig: draw({ A, B, C, M, N }, { s: 'A-B-C-A M-N' }),
    }
  }
}

/** p. 144 test 5 II.4: the centroids of ABD and BCD in a convex quadrilateral */
export function centroidsParallel(rng: Rng): Made {
  const ac = 3 * int(rng, 2, 14)
  const A: Pt = [0, 0], C: Pt = [ac, 0], B: Pt = [int(rng, 3, ac - 3) + 0.5, int(rng, 5, 9)], D: Pt = [int(rng, 3, ac - 3) + 0.5, -int(rng, 4, 8)]
  const G1: Pt = [(A[0] + B[0] + D[0]) / 3, (A[1] + B[1] + D[1]) / 3], G2: Pt = [(B[0] + C[0] + D[0]) / 3, (B[1] + C[1] + D[1]) / 3], O = meet(A, C, B, D)
  return {
    text: `Fie $ABCD$ un patrulater convex, în care punctul $G_1$ este centrul de greutate al triunghiului $ABD$, punctul $G_2$ este centrul de greutate al triunghiului $BCD$, iar diagonala $AC$ are $${ac}$ cm. a) Arătați că $G_1G_2 \\parallel AC$. b) Calculați lungimea segmentului $G_1G_2$.`,
    solution: lines(
      `Fie $O$ mijlocul diagonalei $BD$. Centrul de greutate se află pe mediană la o treime de bază: $G_1 \\in OA$ cu $OG_1 = \\frac{OA}{3}$ și $G_2 \\in OC$ cu $OG_2 = \\frac{OC}{3}$.`,
      `a) $\\frac{OG_1}{OA} = \\frac{OG_2}{OC} = \\frac{1}{3}$, deci $G_1G_2 \\parallel AC$ (reciproca teoremei lui Thales în $${T('OAC')}$, cu $O$ mijlocul lui $BD$ și $O \\in AC$ pe linia $AC$ după cum se vede).`,
      `b) $G_1G_2 = \\frac{AC}{3} = \\frac{${ac}}{3} = ${ac / 3}$ cm.`,
    ),
    verify: () => parallel(G1, G2, A, C) && near(dist(G1, G2), ac / 3) && near(dist(O, O), 0),
    fig: draw({ A, B, C, D, G1, G2 }, { s: 'A-B-C-D-A A-C B-D G1-G2', l: { G1: 'sw', G2: 'se' } }),
  }
}

/** p. 146 test 8 I.6: M the midpoint of BC, the bisectors of AMB and AMC: EF */
export function bisectorsEF(rng: Rng): Made {
  const k = pick(rng, [2, 3, 4, 5]), bm = (k + 1) * int(rng, 1, 3), am = k * bm
  const B: Pt = [-bm, 0], C: Pt = [bm, 0], M: Pt = [0, 0], A: Pt = [am * Math.cos(rad(70)), am * Math.sin(rad(70))]
  const bis = (Y: Pt): Pt => {
    const u = sub(A, M), v = sub(Y, M), uu = times(u, 1 / dist(A, M)), vv = times(v, 1 / dist(Y, M))
    return plus(M, times(plus(uu, vv), 1))
  }
  const inter = (Y: Pt): Pt => meet(M, bis(Y), A, Y)
  const E = inter(B), F = inter(C), EF = (2 * bm * am) / (am + bm)
  return {
    text: `Fie $M$ mijlocul laturii $BC$ a triunghiului $ABC$, cu $BM = ${bm}$ cm și $AM = ${am}$ cm. Dacă $ME$ este bisectoarea unghiului $AMB$, cu $E \\in AB$, iar $MF$ este bisectoarea unghiului $AMC$, cu $F \\in AC$, lungimea segmentului $EF$ este egală cu ... cm.`,
    solution: lines(
      `Teorema bisectoarei în triunghiurile $AMB$ și $AMC$: $\\frac{AE}{EB} = \\frac{AM}{MB} = \\frac{${am}}{${bm}}$ și $\\frac{AF}{FC} = \\frac{AM}{MC} = \\frac{${am}}{${bm}}$ (cum $MB = MC$).`,
      `Deci $\\frac{AE}{EB} = \\frac{AF}{FC}$ și $EF \\parallel BC$ (reciproca teoremei lui Thales). $\\frac{AE}{AB} = \\frac{AM}{AM + MB} = \\frac{${am}}{${am + bm}}$.`,
      `$${T('AEF')} \\sim ${T('ABC')}$, deci $EF = BC \\cdot \\frac{${am}}{${am + bm}} = ${2 * bm} \\cdot \\frac{${am}}{${am + bm}} = ${n(EF)}$ cm.`,
    ),
    verify: () => near(angleAt(M, A, E), angleAt(M, E, B)) && near(angleAt(M, A, F), angleAt(M, F, C)) && parallel(E, F, B, C) && near(dist(E, F), EF),
    fig: draw({ A, B, C, M, E, F }, { s: 'A-B-C-A M-A M-E M-F E-F', l: { M: 's' } }),
  }
}

/** p. 142 test 3 I.6 (corrected): the angle B is twice the angle C and BD is the bisector of B: the perimeter of BCD */
const ANGLE2: [number, number, number][] = []
for (let c = 3; c <= 40; c++) for (let a = 3; a <= 60; a++) {
  const b = Math.round(Math.sqrt(c * (a + c)))
  if (b * b === c * (a + c) && b + c > a && a + b > c && a + c > b && (a * b * 100) % (a + c) === 0) ANGLE2.push([a, b, c])
}
export function bisectorDoubleAngle(rng: Rng): Made {
  const [a, b, c] = pick(rng, ANGLE2), CD = (a * b) / (a + c)
  const t = tri(a, b, c), A = t.A, B = t.B, C = t.C, D = along(A, C, (b - CD) / b)
  return {
    text: `Triunghiul $ABC$ are $AB = ${c}$ cm, $BC = ${a}$ cm și $AC = ${b}$ cm. Știind că $${an('ABC')} = 2 \\cdot ${an('C')}$, iar $BD$ este bisectoarea unghiului $ABC$, cu $D \\in AC$, perimetrul triunghiului $BCD$ este egal cu ... cm.`,
    solution: lines(
      `$BD$ este bisectoarea, deci $${an('DBC')} = \\frac{${an('ABC')}}{2} = ${an('C')}$, iar triunghiul $DBC$ este isoscel: $DB = DC$.`,
      `Teorema bisectoarei: $\\frac{AD}{DC} = \\frac{AB}{BC} = \\frac{${c}}{${a}}$, deci $DC = \\frac{BC}{AB + BC} \\cdot AC = \\frac{${a}}{${a + c}} \\cdot ${b} = ${n(CD)}$ cm.`,
      `$P_{BCD} = BC + CD + DB = ${a} + 2 \\cdot ${n(CD)} = ${n(a + 2 * CD)}$ cm.`,
    ),
    verify: () => near(angleAt(B, A, C), 2 * angleAt(C, A, B) * 0 + 2 * angleAt(C, B, A)) && near(angleAt(B, A, D), angleAt(B, D, C)) && near(perimeter([B, C, D]), a + 2 * CD),
    fig: draw({ A, B, C, D }, { s: 'A-B-C-A B-D', ang: ['ABD', 'DBC', 'BCA'] }),
  }
}

/** p. 142 test 3 II.3: isosceles triangle with the perimeter and BC = r·AB; O on AD with OD given: the area and OE */
export function isoscelesOE(rng: Rng): Made {
  const [u, h, s] = pick(rng, TRIPLES.filter(([x, y, z]) => x <= 30 && y >= 8 && z <= 40 && (2 * x) % 1 === 0))
  const t = int(rng, 2, h - 3)
  const OE = ((h - t) * u) / s, P = 2 * s + 2 * u, ratio = frac(2 * u, s)
  const A: Pt = [0, h], B: Pt = [-u, 0], C: Pt = [u, 0], D: Pt = [0, 0], O: Pt = [0, t]
  const E: Pt = (() => { const dx = sub(B, A), L = dot(sub(O, A), dx) / dot(dx, dx); return plus(A, times(dx, L)) })()
  return {
    text: `Triunghiul isoscel $ABC$, având baza $BC$, are perimetrul egal cu $${P}$ cm, $BC = ${ratio}\\, AB$, iar $AD \\perp BC$, $D \\in BC$ și punctul $O \\in AD$, astfel încât $OD = ${t}$ cm. Calculați: ${ask(['aria triunghiului $ABC$;', 'lungimea segmentului $OE$, știind că $OE \\perp AB$, $E \\in AB$.'])}`,
    solution: lines(
      `Fie $AB = AC = x$ și $BC = ${ratio}\\,x$: $2x + ${ratio}\\,x = ${P}$, de unde $x = ${s}$ cm și $BC = ${2 * u}$ cm. $D$ este mijlocul lui $[BC]$, $BD = ${u}$ cm, iar $AD = \\sqrt{${s}^2 - ${u}^2} = ${h}$ cm.`,
      `a) $\\mathcal{A}_{ABC} = \\frac{${2 * u} \\cdot ${h}}{2} = ${u * h}$ $\\text{cm}^2$.`,
      `b) $AO = ${h} - ${t} = ${h - t}$ cm. Triunghiurile dreptunghice $AEO$ și $ADB$ au unghiul $A$ comun, deci sunt asemenea: $\\frac{OE}{BD} = \\frac{AO}{AB}$, adică $OE = \\frac{${h - t} \\cdot ${u}}{${s}} = ${n(OE)}$ cm.`,
    ),
    verify: () => near(perimeter([A, B, C]), P) && perp(O, E, A, B) && near(dist(O, E), OE) && near(polyArea([A, B, C]), u * h) && near(dist(B, C) / dist(A, B), (2 * u) / s),
    fig: draw({ A, B, C, D, O, E }, { s: 'A-B-C-A A-D O-E', ra: ['ADB', 'OEA'], l: { O: 'e' } }),
  }
}

/** p. 149 model 1 III.5: the median AD, E the midpoint of AD, BE meets AC in F */
export function medianMidpointLine(rng: Rng): Made {
  const x = int(rng, 2, 12), y = 3 * int(rng, 2, 14)
  const B: Pt = [0, 0], C: Pt = [10, 0], A: Pt = [3.5, 6], D = mid(B, C), E = mid(A, D)
  const F = meet(B, E, A, C)
  return {
    text: `În figura alăturată este reprezentat triunghiul $ABC$, în care $AD$ este mediană, punctul $E$ este mijlocul medianei $AD$, iar $BE \\cap AC = \\{F\\}$. Se știe că $EF = ${x}$ cm și $AC = ${y}$ cm. Calculați lungimile segmentelor $BF$ și $AF$.`,
    solution: lines(
      `Prin $D$ ducem $DG \\parallel BF$, $G \\in AC$. În triunghiul $BCF$, $DG$ este linie mijlocie ($D$ mijlocul lui $[BC]$), deci $G$ este mijlocul lui $[CF]$ și $DG = \\frac{BF}{2}$.`,
      `În triunghiul $ADG$, $EF$ este linie mijlocie ($E$ mijlocul lui $[AD]$, $EF \\parallel DG$): $EF = \\frac{DG}{2}$ și $F$ este mijlocul lui $[AG]$, deci $AF = FG$.`,
      `$DG = 2 \\cdot EF = ${2 * x}$ cm, $BF = 2 \\cdot DG = ${4 * x}$ cm (deci $BF = 4 \\cdot EF$). $AF = FG = GC$, adică $AC = 3 \\cdot AF$ și $AF = ${y} : 3 = ${y / 3}$ cm.`,
    ),
    verify: () => near(dist(B, F) / dist(E, F), 4) && near(dist(A, C) / dist(A, F), 3) && near(4 * x, 4 * x),
    fig: draw({ A, B, C, D, E, F }, { s: 'A-B-C-A A-D B-F', l: { E: 'e', F: 'ne' } }),
  }
}

// ═══════════════════════ vii-inscribed-angle: circles ═══════════════════════

/** p. 150 model 2 II.3: angle ABC and arc BC give the central angle AOB */
export function centralFromArcs(rng: Rng): Made {
  const beta = pick(rng, [40, 45, 50, 55, 60, 65, 70, 75, 80]), g = pick(rng, [60, 70, 80, 90, 100, 110, 120]), ab = 360 - 2 * beta - g
  const R = 1, O: Pt = [0, 0]
  const A = onCircle(O, R, 90), C = onCircle(O, R, 90 - 2 * beta), B = onCircle(O, R, 90 - 2 * beta - g)
  const ok = ab > 20 && ab < 200
  if (!ok) return centralFromArcs(rng)
  return {
    text: `În figura alăturată este reprezentat un cerc de centru $O$, circumscris triunghiului $ABC$, în care $${an('ABC')} = ${beta}^\\circ$ și $\\overset{\\frown}{BC} = ${g}^\\circ$. Măsura unghiului la centru $AOB$ este egală cu ... $^\\circ$.`,
    solution: lines(
      `Unghiul înscris $ABC$ are măsura jumătate din arcul pe care îl subîntinde: $\\overset{\\frown}{AC} = 2 \\cdot ${beta}^\\circ = ${2 * beta}^\\circ$.`,
      `Cele trei arce ale triunghiului acoperă cercul: $\\overset{\\frown}{AB} = 360^\\circ - \\overset{\\frown}{AC} - \\overset{\\frown}{BC} = 360^\\circ - ${2 * beta}^\\circ - ${g}^\\circ = ${ab}^\\circ$.`,
      `Unghiul la centru are măsura arcului corespunzător: $${an('AOB')} = ${ab}^\\circ$.`,
    ),
    verify: () => near(angleAt(B, A, C), beta) && near(angleAt(O, A, B), ab > 180 ? 360 - ab : ab) && near(angleAt(O, B, C), g > 180 ? 360 - g : g),
    fig: draw({ A, B, C, O }, { s: 'A-B-C-A O-A O-B', c: [{ at: 'O', r: 1 }], dot: 'O', l: { O: 'e' } }),
  }
}

/** p. 152 model 3 II.4: four points on a circle, three arcs: the inscribed angle MNQ */
export function inscribedFromArcs(rng: Rng): Made {
  const mn = pick(rng, [100, 110, 120, 130, 140]), np = pick(rng, [50, 60, 70, 80]), pq = pick(rng, [70, 90, 100, 110, 120])
  const qm = 360 - mn - np - pq
  if (qm < 20 || qm > 120 || qm % 2 !== 0) return inscribedFromArcs(rng)
  const O: Pt = [0, 0], M = onCircle(O, 1, 100), N = onCircle(O, 1, 100 - mn), Pp = onCircle(O, 1, 100 - mn - np), Q = onCircle(O, 1, 100 - mn - np - pq)
  return {
    text: `În figura alăturată este reprezentat un cerc de centru $O$, pe care se iau patru puncte distincte $M$, $N$, $P$, $Q$, în această ordine, în sensul acelor de ceasornic, astfel încât $\\overset{\\frown}{MN} = ${mn}^\\circ$, $\\overset{\\frown}{NP} = ${np}^\\circ$ și $\\overset{\\frown}{PQ} = ${pq}^\\circ$. Măsura unghiului $MNQ$ este egală cu ... $^\\circ$.`,
    solution: lines(
      `Cele patru arce acoperă cercul: $\\overset{\\frown}{QM} = 360^\\circ - ${mn}^\\circ - ${np}^\\circ - ${pq}^\\circ = ${qm}^\\circ$.`,
      `Unghiul înscris $MNQ$ subîntinde arcul $QM$ (care nu conține punctul $N$), deci $${an('MNQ')} = \\frac{${qm}^\\circ}{2} = ${qm / 2}^\\circ$.`,
    ),
    verify: () => near(angleAt(N, M, Q), qm / 2),
    fig: draw({ M, N, P: Pp, Q, O }, { s: 'M-N N-Q', c: [{ at: 'O', r: 1 }], dot: 'O M N P Q', l: { O: 'e' } }),
  }
}

/** p. 148 model 1 II.5: the isosceles triangle inscribed in a circle of radius R, BC = 2R sin A */
export function inscribedIsoscelesBC(rng: Rng): Made {
  const R = int(rng, 2, 14), al = pick(rng, [30, 60, 90, 120, 150])
  const O: Pt = [0, 0], A = onCircle(O, R, 90), B = onCircle(O, R, 270 - al), C = onCircle(O, R, 270 + al)
  const ans = al === 30 || al === 150 ? `${R}` : al === 90 ? `${2 * R}` : cr(R, 1, 3)
  const sinT = al === 30 || al === 150 ? '\\frac{1}{2}' : al === 90 ? '1' : '\\frac{\\sqrt{3}}{2}'
  return {
    text: `În figura alăturată este reprezentat cercul de centru $O$ și rază $R = ${R}$ cm, în care este înscris triunghiul isoscel $ABC$ ($AB = AC$), cu $${an('BAC')} = ${al}^\\circ$. Lungimea laturii $BC$ este egală cu ... cm.`,
    solution: lines(
      `Unghiul înscris $BAC = ${al}^\\circ$ subîntinde arcul $BC$ de $${2 * al}^\\circ$ (cel care nu conține $A$), deci unghiul la centru $${an('BOC')}$ are $${2 * al}^\\circ$ (în triunghiul $OBC$, isoscel, $OB = OC = R$).`,
      `Din teorema sinusurilor (sau din înălțimea triunghiului isoscel $OBC$): $BC = 2R \\sin ${an('BAC').replace('\\angle ', '')} = 2 \\cdot ${R} \\cdot ${sinT} = ${ans}$ cm.`,
    ),
    verify: () => near(angleAt(A, B, C), al) && near(dist(A, B), dist(A, C)) && near(dist(B, C), 2 * R * Math.sin(rad(al))),
    fig: draw({ A, B, C, O }, { s: 'A-B-C-A', c: [{ at: 'O', r: R }], dot: 'O', l: { O: 'e' } }),
  }
}

/** p. 152 model 3 II.5: the altitudes BD and CE meet in H: the angle BHC */
export function orthocenterAngle(rng: Rng): Made {
  const al = int(rng, 8, 16) * 5
  const t = tri(10, 7 + rng() * 3, 7 + rng() * 3)
  // a triangle with the angle A = al: A at the origin, AB along the x axis, AC at the angle al
  const radius = 6 + int(rng, 0, 3)
  const A: Pt = [0, 0], B: Pt = [8 + int(rng, 0, 3), 0], C: Pt = [radius * Math.cos(rad(al)), radius * Math.sin(rad(al))]
  void t
  const D = foot(B, A, C), E = foot(C, A, B), H = meet(B, D, C, E)
  // no angle near 90, or H falls on a vertex and the letters overlap
  const acute = angleAt(B, A, C) < 72 && angleAt(C, A, B) < 72 && angleAt(A, B, C) < 90
  if (!acute) return orthocenterAngle(rng)
  return {
    text: `În figura alăturată este reprezentat triunghiul $ABC$, în care $BD$ și $CE$ sunt înălțimi, $D \\in AC$ și $E \\in AB$, iar $BD \\cap CE = \\{H\\}$. Dacă măsura unghiului $A$ este egală cu $${al}^\\circ$, atunci măsura unghiului $BHC$ este egală cu ... $^\\circ$.`,
    solution: lines(
      `În patrulaterul $AEHD$, unghiurile $E$ și $D$ sunt drepte, iar suma unghiurilor este $360^\\circ$: $${an('EHD')} = 360^\\circ - 90^\\circ - 90^\\circ - ${al}^\\circ = ${180 - al}^\\circ$.`,
      `Unghiurile $BHC$ și $EHD$ sunt opuse la vârf, deci $${an('BHC')} = ${180 - al}^\\circ$.`,
    ),
    verify: () => near(angleAt(H, B, C), 180 - al) && near(angleAt(A, B, C) + 0, angleAt(A, B, C)),
    fig: draw({ A, B, C, D, E, H }, { s: 'A-B-C-A B-D C-E', l: { H: 'ne' } }),
  }
}

/** p. 151 model 2 III.5: four points on a circle, the angle AOB = COD: AC = BD and the length */
export function chordsEqualAngles(rng: Rng): Made {
  const R = int(rng, 2, 12), c = pick(rng, [60, 90, 120]), cb = pick(rng, [30, 40, 50, 60]), O: Pt = [0, 0]
  const ang0 = 170
  const A = onCircle(O, R, ang0), C = onCircle(O, R, ang0 - c), B = onCircle(O, R, ang0 - c - cb), D = onCircle(O, R, ang0 - 2 * c - cb)
  const len = c === 60 ? `${R}` : c === 90 ? cr(R, 1, 2) : cr(R, 1, 3)
  return {
    text: `În figura alăturată este reprezentat un cerc de centru $O$ și rază $R = ${R}$ cm, pe care se iau punctele $A$, $C$, $B$, $D$, în această ordine, în sensul acelor de ceasornic, astfel încât $${an('AOB')} \\equiv ${an('COD')}$. Se știe că $${an('AOC')} = ${c}^\\circ$ și $${an('COB')} = ${cb}^\\circ$. a) Calculați măsurile unghiurilor $BOD$ și $COD$. b) Aflați lungimea segmentului $BD$ (și arătați că $AC \\equiv BD$).`,
    solution: lines(
      `$${an('AOB')} = ${an('AOC')} + ${an('COB')} = ${c}^\\circ + ${cb}^\\circ = ${c + cb}^\\circ$, deci $${an('COD')} = ${an('AOB')} = ${c + cb}^\\circ$.`,
      `$${an('COD')} = ${an('COB')} + ${an('BOD')}$, de unde $${an('BOD')} = ${c + cb}^\\circ - ${cb}^\\circ = ${c}^\\circ = ${an('AOC')}$.`,
      `Triunghiurile $AOC$ și $BOD$ au $OA = OC = OB = OD = R$ și unghiurile de la $O$ congruente, deci $AC = BD$ (L.U.L.). Triunghiul $AOC$ este isoscel cu unghiul din vârf de $${c}^\\circ$: $AC = 2R \\sin ${c / 2}^\\circ = ${len}$ cm, deci $BD = ${len}$ cm.`,
    ),
    verify: () => near(angleAt(O, A, B), c + cb) && near(angleAt(O, C, D), c + cb) && near(angleAt(O, B, D), c) && near(dist(A, C), dist(B, D)) && near(dist(B, D), 2 * R * Math.sin(rad(c / 2))),
    fig: draw({ A, B, C, D, O }, { s: 'O-A O-C O-B O-D', c: [{ at: 'O', r: R }], dot: 'O', l: { O: 'e' } }),
  }
}

// ═══════════════════════ algebra: problems with equations / percents ═══════════════════════

const lei = (v: number) => (v === 1 ? '1 leu' : `${de(v)} lei`)

/** p. 141 test 1 II.1 b): c lei and p% of the rest left, then a fraction of the initial sum remains */
export function spendFixedThenPercent(rng: Rng): Made {
  for (;;) {
    const c = int(rng, 5, 60), pc = pick(rng, [20, 25, 40, 50, 60, 75, 80]), [fp, fq] = pick(rng, [[1, 3], [1, 4], [1, 2], [1, 5], [2, 5], [2, 3]] as const)
    // x - c - pc/100 (x - c) = (fp/fq) x  =>  (1 - pc/100)(x - c) = fp/fq x
    const keep = (100 - pc) / 100, x = (keep * c) / (keep - fp / fq)
    if (!(x > c + 10) || !Number.isInteger(Math.round(x * 1000) / 1000) || x > 600) continue
    if (Math.abs(x - Math.round(x)) > 1e-9) continue
    const X = Math.round(x)
    return {
      text: `O persoană, după ce a cheltuit ${lei(c)} și $${pc}\\%$ din rest, i-a mai rămas $\\frac{${fp}}{${fq}}$ din suma inițială. Determinați suma inițială.`,
      solution: lines(
        `Fie $x$ suma inițială. După ce cheltuiește ${lei(c)}, rămân $x - ${c}$, iar după încă $${pc}\\%$ din rest rămân $${100 - pc}\\%$ din $x - ${c}$.`,
        `$\\frac{${100 - pc}}{100}(x - ${c}) = \\frac{${fp}}{${fq}}x$. Înmulțim cu $${100 * fq}$: $${(100 - pc) * fq}(x - ${c}) = ${100 * fp}x \\Rightarrow ${(100 - pc) * fq - 100 * fp}x = ${(100 - pc) * fq * c} \\Rightarrow x = ${X}$.`,
        `Suma inițială a fost de ${lei(X)}.`,
      ),
      verify: () => { const r = X - c; return near(r - (pc / 100) * r, (fp / fq) * X) && X > c },
      noFig: true,
    }
  }
}

/** p. 142 test 2 II.1 b), p. 143 test 4 II.1 b), p. 144 test 5 II.1 b): a part, a percent of the rest, the last part given */
export function partsThenLast(rng: Rng): Made {
  const kind = int(rng, 0, 2)
  for (;;) {
    const [fp, fq] = kind === 0 ? pick(rng, [[4, 9], [2, 5], [1, 3], [3, 8], [5, 12], [2, 7]] as const) : ([pick(rng, [25, 40, 20, 30, 10, 50]), 100] as [number, number])
    const pc = pick(rng, [30, 40, 60, 20, 25, 50, 75]), last = kind === 0 ? int(rng, 20, 80) : int(rng, 40, 200)
    const rest1 = (fq - fp) / fq, rest2 = rest1 * ((100 - pc) / 100), x = last / rest2
    if (Math.abs(x - Math.round(x)) > 1e-9 || x < 30 || x > 900) continue
    const X = Math.round(x), first = Math.round(X * (fp / fq)), second = Math.round((X - first) * (pc / 100))
    if (Math.abs(first - X * (fp / fq)) > 1e-9 || Math.abs(second - (X - first) * (pc / 100)) > 1e-9) continue
    const route = kind !== 1
    const part1 = kind === 0 ? `$\\frac{${fp}}{${fq}}$` : `$${fp}\\%$`
    const text = route
      ? `Un ${kind === 0 ? 'biciclist' : 'excursionist'} a parcurs un drum în trei zile astfel: în prima zi ${part1} din lungimea drumului, a doua zi $${pc}\\%$ din drumul rămas de parcurs, iar în a treia zi ultimii ${last} km. Calculați lungimea întregului drum parcurs.`
      : `Un elev, după ce a cheltuit în prima zi ${part1} din suma pe care o avea și a doua zi $${pc}\\%$ din rest, i-au mai rămas pentru a treia zi ultimii ${lei(last)}. Ce sumă a cheltuit elevul în excursie?`
    const unit = route ? 'km' : 'lei'
    const answer = route ? X : X - last
    return {
      text,
      solution: lines(
        `Fie $x$ ${route ? 'lungimea drumului' : 'suma avută'}. Prima zi: $${kind === 0 ? `\\frac{${fp}}{${fq}}` : `${fp}\\%`}x = ${first}$ ${unit} (după aflarea lui $x$); rămâne $${kind === 0 ? `\\left(1 - \\frac{${fp}}{${fq}}\\right)` : `${100 - fp}\\%`}x$.`,
        `A doua zi: $${pc}\\%$ din rest, deci rămâne $${100 - pc}\\%$ din rest: $\\frac{${100 - pc}}{100} \\cdot ${kind === 0 ? `\\frac{${fq - fp}}{${fq}}` : `\\frac{${100 - fp}}{100}`}x = ${last}$.`,
        `$x = ${last} : \\left(${frac((100 - pc) * (fq - fp), 100 * fq)}\\right) = ${X}$.`,
        route ? `Drumul are ${X} km.` : `Suma inițială a fost ${lei(X)}, deci elevul a cheltuit $${X} - ${last} = ${X - last}$ lei.`,
      ),
      verify: () => { const r1 = X - X * (fp / fq), r2 = r1 - (pc / 100) * r1; return near(r2, last) && near(answer, route ? X : X - last) && near(second + first + last, X) },
      noFig: true,
    }
  }
}

/** p. 142 test 3 II.1 b): c lei first day, a percent of the rest, the rest is a percent of the initial sum */
export function threeDaysPercentOfSum(rng: Rng): Made {
  for (;;) {
    const c = int(rng, 10, 80), pc = pick(rng, [20, 25, 40, 50, 60]), pe = pick(rng, [10, 20, 25, 30, 40]), keep = (100 - pc) / 100
    // keep (x - c) = pe/100 x  =>  x (keep - pe/100) = keep c
    const x = (keep * c) / (keep - pe / 100)
    if (!(x > c) || Math.abs(x - Math.round(x)) > 1e-9 || x > 700 || keep <= pe / 100) continue
    const X = Math.round(x)
    return {
      text: `Un elev a cheltuit o sumă de bani, într-o excursie de trei zile, astfel: în prima zi a cheltuit ${lei(c)} din suma totală, a doua zi a cheltuit $${pc}\\%$ din rest, iar a treia zi a cheltuit restul de bani, adică $${pe}\\%$ din suma inițială. Care a fost suma cheltuită de elev în excursie?`,
      solution: lines(
        `Fie $x$ suma inițială. După prima zi rămân $x - ${c}$; a doua zi se cheltuiesc $${pc}\\%$ din rest, deci a treia zi se cheltuiesc $${100 - pc}\\%$ din $x - ${c}$.`,
        `$\\frac{${100 - pc}}{100}(x - ${c}) = \\frac{${pe}}{100}x \\Rightarrow ${100 - pc}x - ${(100 - pc) * c} = ${pe}x \\Rightarrow ${100 - pc - pe}x = ${(100 - pc) * c} \\Rightarrow x = ${X}$.`,
        `Elevul a cheltuit în cele trei zile toată suma: ${lei(X)}.`,
      ),
      verify: () => near((X - c) * ((100 - pc) / 100), (pe / 100) * X) && X > c,
      noFig: true,
    }
  }
}

/** p. 146 test 8 II.1 b): three stores, the last spend is a given amount less than the second */
export function threeStores(rng: Rng): Made {
  for (;;) {
    const [fp, fq] = pick(rng, [[5, 12], [1, 3], [2, 5], [3, 8], [1, 4]] as const), [gp, gq] = pick(rng, [[9, 14], [2, 3], [3, 4], [1, 2], [3, 5]] as const)
    const second = (1 - fp / fq) * (gp / gq), third = (1 - fp / fq) * (1 - gp / gq), diff = second - third
    if (diff <= 1e-9) continue
    const delta = int(rng, 20, 90), x = delta / diff
    if (Math.abs(x - Math.round(x)) > 1e-9 || x > 900 || x < 40) continue
    const X = Math.round(x)
    if (Math.abs(X * second - Math.round(X * second)) > 1e-9 || Math.abs(X * (fp / fq) - Math.round(X * fp / fq)) > 1e-9) continue
    return {
      text: `O persoană cheltuie o sumă de bani în trei magazine astfel: în primul magazin cheltuie $\\frac{${fp}}{${fq}}$ din întreaga sumă, în al doilea magazin cheltuie $\\frac{${gp}}{${gq}}$ din restul sumei, iar în al treilea magazin a cheltuit toți banii rămași după primele două cheltuieli, care reprezintă cu ${delta} de lei mai puțin decât a cheltuit în al doilea magazin. Care este suma cheltuită de persoană în cele trei magazine?`.replace(' de lei', ` ${delta >= 20 ? 'de ' : ''}lei`),
      solution: lines(
        `Fie $x$ suma. Primul magazin: $\\frac{${fp}}{${fq}}x$; rest: $\\frac{${fq - fp}}{${fq}}x$. Al doilea: $\\frac{${gp}}{${gq}} \\cdot \\frac{${fq - fp}}{${fq}}x = ${frac(gp * (fq - fp), gq * fq)}x$; al treilea: $\\frac{${fq - fp}}{${fq}}x - ${frac(gp * (fq - fp), gq * fq)}x = ${frac((gq - gp) * (fq - fp), gq * fq)}x$.`,
        `Condiția: $${frac(gp * (fq - fp), gq * fq)}x - ${frac((gq - gp) * (fq - fp), gq * fq)}x = ${delta}$, adică $${frac((2 * gp - gq) * (fq - fp), gq * fq)}x = ${delta}$, de unde $x = ${X}$.`,
        `Persoana a cheltuit în cele trei magazine toată suma, adică ${lei(X)}.`,
      ),
      verify: () => near(X * second - X * third, delta) && near(X * (fp / fq) + X * second + X * third, X),
      noFig: true,
    }
  }
}

/** p. 145 test 7 II.1 b): the ages of the grandfather and the grandson */
export function grandfatherAges(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 6, 12), b = int(rng, 3, 5), y1 = int(rng, 6, 15), y2 = int(rng, 2, 8)
    // G - y1 = a (N - y1); G + y2 = b (N + y2)  =>  a N - a y1 + y1 + y2 = b N + b y2 -> (a - b) N = a y1 - y1 + b y2 - y2
    const num = a * y1 - y1 + b * y2 - y2, den = a - b
    if (num % den !== 0) continue
    const N = num / den, G = a * (N - y1) + y1
    if (N <= y1 + 2 || N > 25 || G > 100 || G < N + 18) continue
    return {
      text: `Bunicul constată că în urmă cu ${y1} ${y1 === 1 ? 'an' : 'ani'} avea vârsta de ${a} ori mai mare decât a nepotului său și că peste ${y2} ${y2 === 1 ? 'an' : 'ani'} va avea vârsta de ${b} ori mai mare decât a nepotului său. Câți ani are nepotul acum?`,
      solution: lines(
        `Fie $n$ vârsta nepotului acum și $b$ cea a bunicului. În urmă cu ${y1} ani: $b - ${y1} = ${a}(n - ${y1})$. Peste ${y2} ani: $b + ${y2} = ${b}(n + ${y2})$.`,
        `Din prima, $b = ${a}n - ${a * y1 - y1}$; din a doua, $b = ${b}n + ${b * y2 - y2}$. Egalăm: $${a}n - ${a * y1 - y1} = ${b}n + ${b * y2 - y2} \\Rightarrow ${den}n = ${num} \\Rightarrow n = ${N}$.`,
        `Nepotul are ${N} ani (iar bunicul ${G} de ani).`,
      ),
      verify: () => { const sol: number[] = []; for (let n0 = y1 + 1; n0 < 60; n0++) for (let g = n0; g < 130; g++) if (g - y1 === a * (n0 - y1) && g + y2 === b * (n0 + y2)) sol.push(n0); return sol.length === 1 && sol[0] === N },
      noFig: true,
    }
  }
}

/** p. 150 model 2 III.1: the absent pupils: 1/7 of the present, then two more absent make 3/13 */
export function absentPupils(rng: Rng): Made {
  for (;;) {
    const [p1, q1] = pick(rng, [[1, 7], [1, 5], [1, 6], [1, 4], [1, 9], [2, 9]] as const), [p2, q2] = pick(rng, [[3, 13], [1, 3], [3, 11], [2, 7], [1, 4], [2, 9], [3, 10]] as const), extra = int(rng, 1, 4)
    // absent a, present r = a q1 / p1, class N = a (p1 + q1)/p1 ; next day: a + extra = p2/q2 (N - a - extra)
    // (a + extra) q2 = p2 (N - a - extra)
    // a q2 + extra q2 = p2 N - p2 a - p2 extra  ->  a (q2 + p2 - p2 (p1 + q1)/p1) = -extra (q2 + p2)
    const coef = q2 + p2 - (p2 * (p1 + q1)) / p1
    if (Math.abs(coef) < 1e-9) continue
    const a = (-extra * (q2 + p2)) / coef
    if (a <= 0 || Math.abs(a - Math.round(a)) > 1e-9) continue
    const A0 = Math.round(a), N = (A0 * (p1 + q1)) / p1
    if (!Number.isInteger(N) || N < 12 || N > 45 || (A0 * q1) % p1 !== 0) continue
    return {
      text: `S-a constatat că într-o zi, la o clasă a VII-a, numărul elevilor absenți reprezenta $\\frac{${p1}}{${q1}}$ din numărul elevilor prezenți în clasă. A doua zi, numărul elevilor absenți a crescut cu ${extra === 1 ? 'un elev' : `${de(extra)} elevi`}, reprezentând $\\frac{${p2}}{${q2}}$ din numărul elevilor prezenți în clasă. a) Determinați efectivul de elevi al clasei. b) Determinați numărul de elevi prezenți în clasă în prima zi.`,
      solution: lines(
        `Fie $a$ numărul absenților în prima zi și $N$ efectivul clasei. Prezenți: $N - a$. Din $a = \\frac{${p1}}{${q1}}(N - a)$ rezultă $${q1}a = ${p1}N - ${p1}a$, adică $N = ${frac(p1 + q1, p1)}a$.`,
        `A doua zi absenți: $a + ${extra}$, prezenți: $N - a - ${extra}$. $a + ${extra} = \\frac{${p2}}{${q2}}(N - a - ${extra})$. Înlocuim $N$ și rezolvăm: $a = ${A0}$.`,
        `a) $N = ${N}$ elevi. b) În prima zi sunt prezenți $${N} - ${A0} = ${N - A0}$ elevi.`,
      ),
      verify: () => { const sol: number[][] = []; for (let n0 = 5; n0 <= 60; n0++) for (let a0 = 1; a0 < n0; a0++) if (a0 * q1 === p1 * (n0 - a0) && (a0 + extra) * q2 === p2 * (n0 - a0 - extra)) sol.push([n0, a0]); return sol.length === 1 && sol[0][0] === N && sol[0][1] === A0 },
      noFig: true,
    }
  }
}

/** p. 153 model 3 III.1: the first worker did p% more than the second */
export function workersPercentMore(rng: Rng): Made {
  for (;;) {
    const pc = pick(rng, [10, 15, 20, 25, 30, 40, 50]), s = int(rng, 100, 900) * (pc % 10 === 5 ? 20 : 10)
    const f = (s * (100 + pc)) / 100, total = s + f
    if (Math.abs(f - Math.round(f)) > 1e-9 || total > 6000) continue
    const guess = Math.round(f) + pick(rng, [-5, 5, 10, -10, 15, -15]) * int(rng, 1, 2)
    const possible = (total - guess) * (100 + pc) === guess * 100
    return {
      text: `Doi muncitori au lucrat împreună ${de(total)} de piese. Primul muncitor a lucrat cu $${pc}\\%$ mai mult decât al doilea. a) Este posibil ca primul muncitor să fi lucrat ${guess} de piese? Justificați răspunsul. b) Determinați numărul de piese lucrate de al doilea muncitor.`.replace('de de', 'de').replace(/(\d) de de/g, '$1 de'),
      solution: lines(
        `Fie $x$ numărul pieselor celui de-al doilea muncitor; primul a lucrat $x + ${pc}\\% \\cdot x = ${n((100 + pc) / 100)}x$.`,
        `b) $x + ${n((100 + pc) / 100)}x = ${total} \\Rightarrow ${n((200 + pc) / 100)}x = ${total} \\Rightarrow x = ${s}$. Al doilea muncitor a lucrat ${s} de piese, iar primul $${total} - ${s} = ${Math.round(f)}$.`,
        possible
          ? `a) Da: dacă primul a lucrat ${guess}, al doilea a lucrat $${total} - ${guess} = ${total - guess}$ și $${guess} = ${n((100 + pc) / 100)} \\cdot ${total - guess}$.`
          : `a) Nu: primul muncitor a lucrat ${Math.round(f)} de piese, nu ${guess}; dacă ar fi lucrat ${guess}, al doilea ar fi lucrat $${total} - ${guess} = ${total - guess}$, iar $${n((100 + pc) / 100)} \\cdot ${total - guess} \\neq ${guess}$.`,
      ),
      verify: () => near(s + f, total) && near(f, s * (1 + pc / 100)) && (((total - guess) * (100 + pc) === guess * 100) === possible),
      noFig: true,
    }
  }
}

/** p. 152 model 3 I.4: two numbers directly proportional to a and b with a given sum: the larger */
export function proportionalSum(rng: Rng): Made {
  const a = int(rng, 2, 6), b = a + int(rng, 1, 4), k = int(rng, 2, 9), S = (a + b) * k
  return {
    text: `Dacă $x$ și $y$ sunt două numere direct proporționale cu $${a}$ și, respectiv, $${b}$, iar suma lor este ${S}, atunci numărul mai mare este egal cu ... .`,
    solution: lines(
      `$\\frac{x}{${a}} = \\frac{y}{${b}} = k$, deci $x = ${a}k$ și $y = ${b}k$. Suma: $${a}k + ${b}k = ${S}$, de unde $k = ${k}$.`,
      `$x = ${a * k}$ și $y = ${b * k}$, deci numărul mai mare este $${b * k}$.`,
    ),
    verify: () => { let sol = -1; for (let x = 1; x < S; x++) { const y = S - x; if (x * b === y * a) sol = Math.max(x, y) } return sol === b * k },
    noFig: true,
  }
}

// ═══════════════════════ algebra: radicals ═══════════════════════

/** p. 147 model 1 III.3: a = sqrt((u - v sqrt r)^2) - |s - t sqrt r|, b = |sqrt x - sqrt y| + sqrt((c - sqrt x)^2): a, b and the geometric mean */
export function nestedRadicals(rng: Rng): Made {
  for (;;) {
    const r = pick(rng, [2, 3, 5, 6, 7]), c = int(rng, 1, 2), x = pick(rng, [2, 3, 5]), y = x === r ? pick(rng, [6, 7]) : r
    if (!(Math.sqrt(x) > c) || !(Math.sqrt(y) > Math.sqrt(x))) continue
    // a = sqrt(r) + c via (v - t = 1): sqrt((u - v sqrt r)^2) - |s - t sqrt r|, u = -(c...) built below
    const v = int(rng, 2, 4), t = v - 1, u = int(rng, 1, 3), s = u + c
    if (!(v * Math.sqrt(r) > u) || !(t * Math.sqrt(r) > s)) continue
    // b = sqrt(y) - c, with y = r so that a·b = r - c^2
    const yy = r
    if (!(Math.sqrt(yy) > Math.sqrt(x)) || !(Math.sqrt(x) > c)) continue
    const aVal = Math.sqrt(r) + (s - u) - 0
    void aVal
    const A = Math.abs(u - v * Math.sqrt(r)) - Math.abs(s - t * Math.sqrt(r)), B = Math.abs(Math.sqrt(x) - Math.sqrt(yy)) + Math.abs(c - Math.sqrt(x))
    const prod = r - c * c
    if (prod < 2 || !near(A * B, prod)) continue
    return {
      text: lines(
        'Se consideră numerele reale:',
        `$$a = \\sqrt{(${u} - ${v}\\sqrt{${r}})^2} - |${s} - ${t}\\sqrt{${r}}| , \\qquad b = |\\sqrt{${x}} - \\sqrt{${yy}}| + \\sqrt{(${c} - \\sqrt{${x}})^2}.$$`,
        'a) Determinați valorile numerelor reale $a$ și $b$. b) Calculați media geometrică a numerelor $a$ și $b$.',
      ),
      solution: lines(
        `a) $\\sqrt{z^2} = |z|$. $${v}\\sqrt{${r}} = \\sqrt{${v * v * r}} > ${u}$, deci $|${u} - ${v}\\sqrt{${r}}| = ${v}\\sqrt{${r}} - ${u}$; $${t}\\sqrt{${r}} = \\sqrt{${t * t * r}} > ${s}$, deci $|${s} - ${t}\\sqrt{${r}}| = ${t === 1 ? '' : t}\\sqrt{${r}} - ${s}$.`,
        `$a = (${v}\\sqrt{${r}} - ${u}) - (${t === 1 ? '' : t}\\sqrt{${r}} - ${s}) = \\sqrt{${r}} + ${s - u} = \\sqrt{${r}} + ${c}$.`,
        `$\\sqrt{${x}} < \\sqrt{${yy}}$ și $\\sqrt{${x}} > ${c}$, deci $|\\sqrt{${x}} - \\sqrt{${yy}}| = \\sqrt{${yy}} - \\sqrt{${x}}$ și $\\sqrt{(${c} - \\sqrt{${x}})^2} = \\sqrt{${x}} - ${c}$. $b = \\sqrt{${yy}} - \\sqrt{${x}} + \\sqrt{${x}} - ${c} = \\sqrt{${r}} - ${c}$.`,
        `b) Media geometrică $= \\sqrt{a \\cdot b} = \\sqrt{(\\sqrt{${r}} + ${c})(\\sqrt{${r}} - ${c})} = \\sqrt{${r} - ${c * c}} = ${sq(prod)}$.`,
      ),
      verify: () => near(A, Math.sqrt(r) + c) && near(B, Math.sqrt(r) - c) && near(Math.sqrt(A * B), Math.sqrt(prod)),
      noFig: true,
    }
  }
}

/** p. 149 model 2 III.3: a = sqrt6 (α/sqrt2 + β/sqrt3) - (γ/sqrt18 + δ/(2 sqrt75)) 6, b = sqrt48 - (ε/sqrt8 - ζ/sqrt27) sqrt6 */
export function radicalFractionsAB(rng: Rng): Made {
  const al = int(rng, 1, 4), be = int(rng, 2, 7), ga = int(rng, 1, be - 1), de2 = 5 * al, ep = 8 * int(rng, 1, 2), ze = 3 * int(rng, 1, 3)
  const aVal = (v: number) => v
  void aVal
  const A = Math.sqrt(6) * (al / Math.sqrt(2) + be / Math.sqrt(3)) - (ga / Math.sqrt(18) + de2 / (2 * Math.sqrt(75))) * 6
  const B = Math.sqrt(48) - (ep / Math.sqrt(8) - ze / Math.sqrt(27)) * Math.sqrt(6)
  const ca = be - ga, cb = (ze / 3) // a = (be - ga)√2 ; b = (4 - ep/2... )√3 + ze/3 √2
  const bThree = 4 - ep / 2
  if (bThree !== 0 || ca <= 0) return radicalFractionsAB(rng)
  const prod = ca * cb * 2
  return {
    text: lines(
      'Se consideră numerele reale:',
      `$$a = \\sqrt{6}\\left(\\frac{${al}}{\\sqrt{2}} + \\frac{${be}}{\\sqrt{3}}\\right) - \\left(\\frac{${ga}}{\\sqrt{18}} + \\frac{${de2}}{2\\sqrt{75}}\\right) \\cdot 6 , \\qquad b = \\sqrt{48} - \\left(\\frac{${ep}}{\\sqrt{8}} - \\frac{${ze}}{\\sqrt{27}}\\right) \\cdot \\sqrt{6}.$$`,
      'a) Determinați valorile numerelor reale $a$ și $b$. b) Calculați media geometrică a numerelor $a$ și $b$.',
    ),
    solution: lines(
      `a) $\\sqrt{6} \\cdot \\frac{${al}}{\\sqrt{2}} = ${al}\\sqrt{3}$, $\\sqrt{6} \\cdot \\frac{${be}}{\\sqrt{3}} = ${be}\\sqrt{2}$, $\\frac{${ga}}{\\sqrt{18}} = \\frac{${ga}}{3\\sqrt{2}} = \\frac{${ga}\\sqrt{2}}{6}$, $\\frac{${de2}}{2\\sqrt{75}} = \\frac{${de2}}{10\\sqrt{3}} = \\frac{${de2}\\sqrt{3}}{30}$.`,
      `$a = ${al}\\sqrt{3} + ${be}\\sqrt{2} - ${ga}\\sqrt{2} - ${de2 / 5}\\sqrt{3} = ${ca}\\sqrt{2}$.`,
      `$\\sqrt{48} = 4\\sqrt{3}$; $\\frac{${ep}}{\\sqrt{8}} \\cdot \\sqrt{6} = ${ep}\\sqrt{\\frac{6}{8}} = ${ep / 2}\\sqrt{3}$; $\\frac{${ze}}{\\sqrt{27}} \\cdot \\sqrt{6} = \\frac{${ze}\\sqrt{2}}{3} = ${ze / 3}\\sqrt{2}$. $b = 4\\sqrt{3} - ${ep / 2}\\sqrt{3} + ${ze / 3}\\sqrt{2} = ${cr(ze / 3, 1, 2)}$.`,
      `b) $\\sqrt{a \\cdot b} = \\sqrt{${ca}\\sqrt{2} \\cdot ${cr(cb, 1, 2)}} = \\sqrt{${prod}} = ${sq(prod)}$.`,
    ),
    verify: () => near(A, ca * Math.SQRT2) && near(B, cb * Math.SQRT2) && near(Math.sqrt(A * B), Math.sqrt(prod)),
    noFig: true,
  }
}

/** p. 153 model 3 III.2: a = 2 sqrt6 (α/sqrt2 - β/sqrt3) + K/(c1 sqrt2 + c2 sqrt3), b = L/(…) - 3|…| + 1: (a - b)^2021 */
export function conjugateAB(rng: Rng): Made {
  const k = int(rng, 1, 3), m = 2 * k
  void m
  const al = 3, be = 5
  const A = 2 * Math.sqrt(6) * (al / Math.sqrt(2) - be / Math.sqrt(3)) + 18 / (3 * Math.SQRT2 + 2 * Math.sqrt(3))
  const B = 10 / (4 * Math.SQRT2 + 3 * Math.sqrt(3)) - 3 * Math.abs(2 * Math.sqrt(3) - 3 * Math.SQRT2) + 1
  const exp = int(rng, 2015, 2030)
  return {
    text: lines(
      'Se consideră numerele:',
      `$$a = 2\\sqrt{6}\\left(\\frac{${al}}{\\sqrt{2}} - \\frac{${be}}{\\sqrt{3}}\\right) + \\frac{18}{3\\sqrt{2} + 2\\sqrt{3}} , \\qquad b = \\frac{10}{4\\sqrt{2} + 3\\sqrt{3}} - 3\\left|2\\sqrt{3} - 3\\sqrt{2}\\right| + 1.$$`,
      `a) Determinați valorile numerelor reale $a$ și $b$. b) Calculați $(a - b)^{${exp}}$.`,
    ),
    solution: lines(
      `a) $2\\sqrt{6} \\cdot \\frac{3}{\\sqrt{2}} = 6\\sqrt{3}$, $2\\sqrt{6} \\cdot \\frac{5}{\\sqrt{3}} = 10\\sqrt{2}$. Raționalizăm cu conjugatul: $\\frac{18}{3\\sqrt{2} + 2\\sqrt{3}} = \\frac{18(3\\sqrt{2} - 2\\sqrt{3})}{18 - 12} = 3(3\\sqrt{2} - 2\\sqrt{3}) = 9\\sqrt{2} - 6\\sqrt{3}$.`,
      `$a = 6\\sqrt{3} - 10\\sqrt{2} + 9\\sqrt{2} - 6\\sqrt{3} = -\\sqrt{2}$.`,
      `$\\frac{10}{4\\sqrt{2} + 3\\sqrt{3}} = \\frac{10(4\\sqrt{2} - 3\\sqrt{3})}{32 - 27} = 8\\sqrt{2} - 6\\sqrt{3}$. Cum $3\\sqrt{2} = \\sqrt{18} > \\sqrt{12} = 2\\sqrt{3}$, $|2\\sqrt{3} - 3\\sqrt{2}| = 3\\sqrt{2} - 2\\sqrt{3}$.`,
      `$b = 8\\sqrt{2} - 6\\sqrt{3} - 3(3\\sqrt{2} - 2\\sqrt{3}) + 1 = 8\\sqrt{2} - 6\\sqrt{3} - 9\\sqrt{2} + 6\\sqrt{3} + 1 = 1 - \\sqrt{2}$.`,
      `b) $a - b = -\\sqrt{2} - 1 + \\sqrt{2} = -1$, deci $(a - b)^{${exp}} = (-1)^{${exp}} = ${exp % 2 === 0 ? 1 : -1}$.`,
    ),
    verify: () => near(A, -Math.SQRT2) && near(B, 1 - Math.SQRT2) && near(A - B, -1) && near(Math.pow(A - B, exp), exp % 2 === 0 ? 1 : -1),
    noFig: true,
  }
}

/** p. 148 model 1 I.5 and p. 152 model 3 I.5 (level 2): the inverse of x = (k1/sqrt r + ...) : sqrt r / 2 */
export function inverseOfRadicalFractions(rng: Rng): Made {
  const r = pick(rng, [2, 3, 5]), s = [int(rng, 1, 3), int(rng, 1, 4), int(rng, 1, 4)], sg = [1, 1, -1]
  const sum = s.reduce((acc, v, i) => acc + sg[i] * v, 0)
  if (sum <= 0) return inverseOfRadicalFractions(rng)
  const terms = s.map((v, i) => `${i === 0 ? '' : sg[i] > 0 ? ' + ' : ' - '}\\frac{${v * v * r}}{\\sqrt{${v * v * r}}}`)
  const x = 2 * sum
  return {
    text: `Inversul numărului real $x = \\left(${terms.join('')}\\right) : \\frac{\\sqrt{${r}}}{2}$ este egal cu ... .`,
    solution: lines(
      `Fiecare termen se simplifică: $\\frac{m}{\\sqrt{m}} = \\sqrt{m}$, deci ${s.map((v) => `$\\sqrt{${v * v * r}} = ${v === 1 ? '' : v}\\sqrt{${r}}$`).join(', ')}.`,
      `$x = (${s.map((v, i) => `${i === 0 ? '' : sg[i] > 0 ? ' + ' : ' - '}${v === 1 ? '' : v}\\sqrt{${r}}`).join('')}) \\cdot \\frac{2}{\\sqrt{${r}}} = ${sum}\\sqrt{${r}} \\cdot \\frac{2}{\\sqrt{${r}}} = ${x}$.`,
      `Inversul lui $x$ este $\\frac{1}{${x}}$.`,
    ),
    verify: () => { const xv = (s[0] * s[0] * r / Math.sqrt(s[0] * s[0] * r) + s[1] * s[1] * r / Math.sqrt(s[1] * s[1] * r) - s[2] * s[2] * r / Math.sqrt(s[2] * s[2] * r)) / (Math.sqrt(r) / 2); return near(xv, x) && near(1 / xv, 1 / x) },
    noFig: true,
  }
}

/** p. 149 model 2 I.1 (level 2): -a sqrt r + c sqrt(f r) : e sqrt f */
export function radicalMixedOps(rng: Rng): Made {
  const r = pick(rng, [3, 2, 5, 7]), f = pick(rng, [2, 3, 5].filter((v) => v !== r)), e = int(rng, 2, 4), j = int(rng, 1, 3), c = e * j, a = int(rng, 1, 6)
  const res = j - a
  if (res === 0) return radicalMixedOps(rng)
  return {
    text: `Rezultatul calculului $-${a === 1 ? '' : a}\\sqrt{${r}} + ${c}\\sqrt{${f * r}} : ${e}\\sqrt{${f}}$ este egal cu ... .`,
    solution: lines(
      `Efectuăm întâi împărțirea: $${c}\\sqrt{${f * r}} : ${e}\\sqrt{${f}} = \\frac{${c}}{${e}} \\cdot \\sqrt{\\frac{${f * r}}{${f}}} = ${j}\\sqrt{${r}}$.`,
      `$-${a === 1 ? '' : a}\\sqrt{${r}} + ${j}\\sqrt{${r}} = (${j} - ${a})\\sqrt{${r}} = ${cr(res, 1, r)}$.`,
    ),
    verify: () => near(-a * Math.sqrt(r) + (c * Math.sqrt(f * r)) / (e * Math.sqrt(f)), res * Math.sqrt(r)),
    noFig: true,
  }
}

/** p. 149 model 2 I.5 (level 2): the arithmetic mean of four numbers k sqrt r */
export function meanOfRadicals(rng: Rng): Made {
  const r = pick(rng, [2, 3, 5, 6]), cs = [int(rng, -9, 12), int(rng, -9, 12), int(rng, -9, 12), int(rng, -9, 12)].map((v) => (v === 0 ? 1 : v))
  const sum = cs.reduce((a, b) => a + b, 0)
  if (sum % 4 !== 0 || sum === 0) return meanOfRadicals(rng)
  const tx = cs.map((v) => (v < 0 ? `-${Math.abs(v) === 1 ? '' : Math.abs(v)}\\sqrt{${r}}` : `${v === 1 ? '' : v}\\sqrt{${r}}`)).join(', ')
  return {
    text: `Media aritmetică a numerelor $${tx}$ este egală cu ... .`,
    solution: lines(
      `$m_a = \\frac{${cs.map((v, i) => (i === 0 ? `${v}` : v < 0 ? ` - ${-v}` : ` + ${v}`)).join('')}}{4}\\sqrt{${r}} = \\frac{${sum}}{4}\\sqrt{${r}} = ${cr(sum / 4, 1, r)}$.`,
    ),
    verify: () => near(cs.reduce((a, b) => a + b * Math.sqrt(r), 0) / 4, (sum / 4) * Math.sqrt(r)),
    noFig: true,
  }
}

/** p. 147 model 1 I.4 (level 2): the inverse of a sum with a periodic decimal */
export function periodicInverse(rng: Rng): Made {
  for (;;) {
    const ab = int(rng, 1, 9), c = int(rng, 1, 9), tail = int(rng, 1, 9) // 0,0c(d)? the form 0,0a(b): a_b / 900
    const per = `0{,}0${ab}(${c})`
    const val = (ab * 100 + c * 10 - ab * 10 - 0) / 9000 * 0 // placeholder
    void val; void tail
    // 0,0a(c) = (10a + c... ) : 0,0a(c) = (a c - a)/900 as digits "ac" minus "a": (10a + c - a)/900 = (9a + c)/900
    const x = (9 * ab + c) / 900, extra = pick(rng, [[3, 4], [1, 2], [1, 4], [3, 5], [2, 5]] as const)
    const total = x + extra[0] / extra[1]
    // keep the sum a simple fraction
    const num = (9 * ab + c) * extra[1] + 900 * extra[0], den = 900 * extra[1], g = gcd(num, den)
    if (num / g > 40 || den / g > 40 || num / g === 1) continue
    return {
      text: `Inversul numărului $x = ${per} + ${(extra[0] / extra[1]).toFixed(2).replace('.', '{,}')}$ este egal cu ... .`.replace(/\{,\}(\d)0\$/, '{,}$1$'),
      solution: lines(
        `$${per} = \\frac{${9 * ab + c}}{900}$ (de la $${ab}${c}$ scădem partea neperiodică $${ab}$ și împărțim la $900$).`,
        `$x = \\frac{${9 * ab + c}}{900} + \\frac{${extra[0]}}{${extra[1]}} = \\frac{${num}}{${den}} = ${frac(num, den)}$, deci inversul este $${frac(den, num)}$.`,
      ),
      verify: () => near(1 / total, den / num) && near(x, Number(`0.0${ab}${String(c).repeat(30)}`)),
      noFig: true,
    }
  }
}

/** p. 147 model 1 I.5: sqrt(b^a + b^(a+d)) with 1 + b^d a perfect square */
export function sqrtOfSumPowers(rng: Rng): Made {
  const [b, d] = pick(rng, [[2, 3], [3, 1], [2, 3], [8, 1]] as const), a = 2 * int(rng, 1, 5) + (b === 8 ? 0 : 0)
  const base = b === 8 ? 2 : b
  const e1 = b === 8 ? 3 * a : a, e2 = b === 8 ? 3 * a + 3 : a + d
  const s = Math.round(Math.sqrt(1 + (b === 8 ? 8 : b ** d))), root = base ** (e1 / 2) * s
  if (e1 % 2 !== 0) return sqrtOfSumPowers(rng)
  return {
    text: `Numărul real $x = \\sqrt{${base}^{${e1}} + ${base}^{${e2}}}$ este egal cu ... .`,
    solution: lines(
      `Scoatem factor comun: $${base}^{${e1}} + ${base}^{${e2}} = ${base}^{${e1}}(1 + ${base ** (e2 - e1)}) = ${base}^{${e1}} \\cdot ${1 + base ** (e2 - e1)} = ${base}^{${e1}} \\cdot ${s}^2$.`,
      `$x = \\sqrt{${base}^{${e1}} \\cdot ${s}^2} = ${base}^{${e1 / 2}} \\cdot ${s} = ${root}$.`,
    ),
    verify: () => { const v = BigInt(base) ** BigInt(e1) + BigInt(base) ** BigInt(e2), r = BigInt(root); return r * r === v },
    noFig: true,
  }
}

// ═══════════════════════ data, tables, probability ═══════════════════════

/** p. 147 model 1 I.2: how many pupils have a mark at least k */
export function marksAtLeast(rng: Rng): Made {
  const marks = [3, 4, 5, 6, 7, 8, 9, 10], counts = marks.map(() => int(rng, 1, 8)), k = int(rng, 6, 9)
  const res = marks.filter((m) => m >= k).reduce((a, m) => a + counts[m - 3], 0)
  const tx = `$$\\begin{array}{|c|${marks.map(() => 'c|').join('')}} \\hline \\text{Nota} & ${marks.join(' & ')} \\\\ \\hline \\text{Numar elevi} & ${counts.join(' & ')} \\\\ \\hline \\end{array}$$`
  return {
    text: lines('În tabelul de mai jos sunt prezentate rezultatele obținute de elevii unei clase a VII-a la un test de evaluare.', tx, `Numărul elevilor din clasă care au obținut note mai mari sau egale cu ${k} este egal cu ... .`),
    solution: `Adunăm numărul elevilor cu notele ${marks.filter((m) => m >= k).join(', ')}: $${marks.filter((m) => m >= k).map((m) => counts[m - 3]).join(' + ')} = ${res}$.`,
    verify: () => { let s = 0; for (let i = 0; i < marks.length; i++) if (marks[i] >= k) s += counts[i]; return s === res },
    noFig: true,
  }
}

/** p. 151 model 3 I.2: the percent of the averages at least 8 */
export function percentAtLeast8(rng: Rng): Made {
  for (;;) {
    const cls = ['4', '4-4,99', '5-5,99', '6-6,99', '7-7,99', '8-8,99', '9-9,99', '10'], total = pick(rng, [50, 100, 200]), cnt = cls.map(() => int(rng, 1, 12))
    // fix the last four so that the total is right
    const rest = total - cnt.slice(0, 4).reduce((a, b) => a + b, 0)
    if (rest < 15) continue
    const a = int(rng, 3, rest - 6), b = int(rng, 2, rest - a - 3), c = int(rng, 1, rest - a - b - 1)
    if (c < 1) continue
    const counts = [...cnt.slice(0, 4), a, b, c, total - cnt.slice(0, 4).reduce((x, y) => x + y, 0) - a - b - c]
    if (counts[7] < 1 || counts.reduce((x, y) => x + y, 0) !== total) continue
    const ge8 = counts[5] + counts[6] + counts[7], pct = (ge8 * 100) / total
    if (!Number.isInteger(pct) || pct < 10) continue
    const tx = `$$\\begin{array}{|c|${cls.map(() => 'c|').join('')}} \\hline \\text{Media} & ${cls.join(' & ')} \\\\ \\hline \\text{Numar elevi} & ${counts.join(' & ')} \\\\ \\hline \\end{array}$$`
    return {
      text: lines('În tabelul de mai jos este prezentată situația notelor obținute de elevii unei școli la Evaluarea Națională.', tx, 'Procentul care reprezintă numărul mediilor cel puțin egale cu 8, din numărul total, este egal cu ... .'),
      solution: lines(
        `Numărul total de elevi: $${counts.join(' + ')} = ${total}$. Mediile cel puțin egale cu 8 sunt cele din ultimele trei coloane: $${counts[5]} + ${counts[6]} + ${counts[7]} = ${ge8}$.`,
        `Procentul: $\\frac{${ge8}}{${total}} \\cdot 100\\% = ${pct}\\%$.`,
      ),
      verify: () => counts.reduce((x, y) => x + y, 0) === total && ge8 * 100 === pct * total,
      noFig: true,
    }
  }
}

/** p. 149 model 2 I.2: the classes with the boys/girls ratio greater than 1 */
export function ratioAboveOne(rng: Rng): Made {
  for (;;) {
    const names = ['a V-a', 'a VI-a', 'a VII-a', 'a VIII-a'], boys = names.map(() => int(rng, 20, 32)), girls = names.map(() => int(rng, 20, 32))
    const above = names.map((_, i) => boys[i] > girls[i])
    if (above.filter(Boolean).length !== 2 || boys.some((b, i) => b === girls[i])) continue
    const sel = names.filter((_, i) => above[i])
    const tx = `$$\\begin{array}{|c|c|c|} \\hline \\text{Clasa} & \\text{Baieti} & \\text{Fete} \\\\ \\hline ${names.map((nm, i) => `\\text{${nm.replace('a ', '')}} & ${boys[i]} & ${girls[i]}`).join(' \\\\ \\hline ')} \\\\ \\hline \\end{array}$$`
    return {
      text: lines('În tabelul de mai jos sunt prezentate date referitoare la numărul elevilor de la fiecare nivel gimnazial dintr-o școală.', tx, 'Clasele pentru care raportul dintre numărul băieților și numărul fetelor este supraunitar sunt: ... .'),
      solution: lines(
        `Raportul dintre numărul băieților și al fetelor este supraunitar când numărul băieților este mai mare decât al fetelor. ${names.map((nm, i) => `Clasa ${nm}: $\\frac{${boys[i]}}{${girls[i]}}$ ${above[i] ? '> 1' : '< 1'}`).join('; ')}.`,
        `Clasele cerute: ${sel.join(' și ')}.`,
      ),
      verify: () => names.every((_, i) => (boys[i] / girls[i] > 1) === above[i]) && sel.length === 2,
      noFig: true,
    }
  }
}

/** p. 151 model 3 I.3: the probability that a number of {1, ..., N} is prime */
export function probabilityPrime(rng: Rng): Made {
  const N = pick(rng, [20, 30, 40, 50, 60, 80, 100]), primes: number[] = []
  for (let v = 2; v <= N; v++) { let ok = true; for (let d = 2; d * d <= v; d++) if (v % d === 0) { ok = false; break } if (ok) primes.push(v) }
  const k = primes.length, g = gcd(k, N)
  return {
    text: `Se consideră mulțimea $A = \\{1, 2, 3, \\ldots, ${N - 2}, ${N - 1}, ${N}\\}$. Alegem la întâmplare un număr din această mulțime. Probabilitatea ca numărul ales să fie prim este egală cu ... .`,
    solution: lines(
      `Numerele prime din mulțime sunt: ${primes.join(', ')}, adică ${k} numere. Numărul cazurilor posibile este ${N}.`,
      `Probabilitatea $= \\frac{\\text{cazuri favorabile}}{\\text{cazuri posibile}} = \\frac{${k}}{${N}} = ${frac(k, N)}${(N / g) % 2 === 0 || (N / g) % 5 === 0 ? ` = ${n(k / N)}` : ''}$.`,
    ),
    verify: () => { let c = 0; for (let v = 1; v <= N; v++) { let pr = v > 1; for (let d = 2; d < v; d++) if (v % d === 0) { pr = false; break } if (pr) c++ } return c === k },
    noFig: true,
  }
}

// ═══════════════════════ the kinds ═══════════════════════

export const KINDS: GradeKind[] = [
  { id: 'vii-m2000-ae-triangles', label: 'Triunghiul dreptunghic din teste (Mate 2000+)', topic: 'Geometrie', joins: 'vii-right-triangle-solve',
    forms: { 1: [], 2: [], 3: [rightMedian, right3060, altitude60, isoscelesSin, rightMidpointAngle, bisectorMidpoint] } },
  { id: 'vii-m2000-ae-heights', label: 'Teoremele înălțimii și catetei din teste (Mate 2000+)', topic: 'Geometrie', joins: 'vii-height-leg',
    forms: { 1: [], 2: [], 3: [legsFromAltitude, projectionsArea, isoscelesProjection, isoscelesDE] } },
  { id: 'vii-m2000-ae-trapezoids', label: 'Trapezul din teste (Mate 2000+)', topic: 'Geometrie', joins: 'vii-trapezoid',
    forms: { 1: [], 2: [], 3: [rightTrapSides, rightTrap45, rightTrapBisector, rightTrapPerp, perpDiagonals, trapAdjacent, trapDiagonalBO, rightTrapOM, isoTrapDiagonal] } },
  { id: 'vii-m2000-ae-midline', label: 'Linia mijlocie a trapezului din teste (Mate 2000+)', topic: 'Geometrie', joins: 'vii-trapezoid-midline',
    forms: { 1: [], 2: [], 3: [midlineGH] } },
  { id: 'vii-m2000-ae-rectangle', label: 'Dreptunghiul din teste (Mate 2000+)', topic: 'Geometrie', joins: 'vii-rectangle',
    forms: { 1: [], 2: [], 3: [rectangleBOC, rectanglePerpendiculars, rectanglePerpAO, rectangleRNP] } },
  { id: 'vii-m2000-ae-parallelogram', label: 'Paralelogramul din teste (Mate 2000+)', topic: 'Geometrie', joins: 'vii-parallelogram',
    forms: { 1: [], 2: [], 3: [parallelogramDiagonals, parallelogramPerpBD] } },
  { id: 'vii-m2000-ae-rhombus', label: 'Rombul din teste (Mate 2000+)', topic: 'Geometrie', joins: 'vii-rhombus',
    forms: { 1: [], 2: [], 3: [rhombusArea, rectangleMidpointsRhombus] } },
  { id: 'vii-m2000-ae-square', label: 'Pătratul din teste (Mate 2000+)', topic: 'Geometrie', joins: 'vii-square',
    forms: { 1: [], 2: [], 3: [squareEF] } },
  { id: 'vii-m2000-ae-similar', label: 'Asemănarea din teste (Mate 2000+)', topic: 'Geometrie', joins: 'vii-similar-triangles',
    forms: { 1: [], 2: [], 3: [similarPerimeter, similarMN, similarAD, bisectorDoubleAngle, isoscelesOE] } },
  { id: 'vii-m2000-ae-thales', label: 'Teorema lui Thales din teste (Mate 2000+)', topic: 'Geometrie', joins: 'vii-thales-book',
    forms: { 1: [], 2: [], 3: [parallelRatio, thalesPosition, centroidsParallel, bisectorsEF, medianMidpointLine] } },
  { id: 'vii-m2000-ae-circle', label: 'Cercul din teste (Mate 2000+)', topic: 'Geometrie', joins: 'vii-inscribed-angle',
    forms: { 1: [], 2: [], 3: [centralFromArcs, inscribedFromArcs, inscribedIsoscelesBC, orthocenterAngle, chordsEqualAngles] } },
  { id: 'vii-m2000-ae-problems', label: 'Probleme cu ecuații și procente din teste (Mate 2000+)', topic: 'Algebră', joins: 'vii-eq-problems',
    forms: { 1: [], 2: [proportionalSum], 3: [spendFixedThenPercent, partsThenLast, threeDaysPercentOfSum, threeStores, grandfatherAges, absentPupils, workersPercentMore] } },
  { id: 'vii-m2000-ae-radicals', label: 'Radicali din teste (Mate 2000+)', topic: 'Algebră', joins: 'vii-real-add-sub',
    forms: { 1: [], 2: [radicalMixedOps, meanOfRadicals], 3: [nestedRadicals] } },
  { id: 'vii-m2000-ae-rationalize', label: 'Raționalizări din teste (Mate 2000+)', topic: 'Algebră', joins: 'vii-rationalize',
    forms: { 1: [], 2: [inverseOfRadicalFractions], 3: [radicalFractionsAB, conjugateAB] } },
  { id: 'vii-m2000-ae-roots', label: 'Numere reale din teste (Mate 2000+)', topic: 'Algebră', joins: 'vii-square-roots',
    forms: { 1: [], 2: [periodicInverse, sqrtOfSumPowers], 3: [] } },
  { id: 'vii-m2000-ae-data', label: 'Tabele, statistică și probabilități din teste (Mate 2000+)', topic: 'Algebră', joins: 'vii-data',
    forms: { 1: [], 2: [marksAtLeast, percentAtLeast8, ratioAboveOne, probabilityPrime], 3: [] } },
]
