// Clubul matematicienilor VIII, part I: evaluation tests and portfolio sheets G3–G5 (pp. 155–158, 175–178, 189–192).
// A short sheet item is one form (level 1–2), a test problem stays whole with a)–f) (level 2–3). Tests compared with
// the answers on pp. 239, 246–247, 250 (the sheets have none). Where a test only asks for proofs, concrete lengths
// were added. Book errors: p. 175, test 2, 1b answers 2√6 (correct 4√15/5); p. 176, test 3, 1e answers 2 (correct √3).
import { int, pick, rootParts, shuffle, surd, frac, type Rng } from './tex'
import type { Made } from './generators'
import { lines, type Kind8 } from './alg8'
import type { P3 } from '../models/figure'
import { BOX, box, prism3, PRISM3 } from '../models/data/shapes'
import { roundSection, solidSketch, spaceSketch } from './figures'

// ---------- coordinates, for the checks ----------
type P = [number, number, number]
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const add = (a: P, b: P, k = 1): P => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]]
const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: P, b: P): P => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = (a: P) => Math.sqrt(dot(a, a))
const dist = (a: P, b: P) => len(sub(a, b))
const normal = (a: P, b: P, c: P) => cross(sub(b, a), sub(c, a))
const toLine = (p: P, a: P, b: P) => len(cross(sub(p, a), sub(b, a))) / dist(a, b)
const toPlane = (p: P, a: P, b: P, c: P) => Math.abs(dot(sub(p, a), normal(a, b, c))) / len(normal(a, b, c))
/** The foot of the perpendicular from p to the plane abc. */
const proj = (p: P, a: P, b: P, c: P): P => {
  const n = normal(a, b, c)
  return add(p, n, -dot(sub(p, a), n) / dot(n, n))
}
/** The foot of the perpendicular from p to the line ab. */
const foot = (p: P, a: P, b: P): P => add(a, sub(b, a), dot(sub(p, a), sub(b, a)) / dot(sub(b, a), sub(b, a)))
const cosPP = (a1: P, b1: P, c1: P, a2: P, b2: P, c2: P) => {
  const [n1, n2] = [normal(a1, b1, c1), normal(a2, b2, c2)]
  return Math.abs(dot(n1, n2)) / (len(n1) * len(n2))
}
const sinLP = (p: P, q: P, a: P, b: P, c: P) => Math.abs(dot(sub(q, p), normal(a, b, c))) / (dist(p, q) * len(normal(a, b, c)))
const cosLP = (p: P, q: P, a: P, b: P, c: P) => Math.sqrt(Math.max(0, 1 - sinLP(p, q, a, b, c) ** 2))
const area = (a: P, b: P, c: P) => len(normal(a, b, c)) / 2
const perp = (a: P, b: P, c: P, d: P) => Math.abs(dot(sub(b, a), sub(d, c))) < 1e-7 * (1 + dist(a, b) * dist(c, d))
/** The line ab is perpendicular to the plane cde. */
const perpPlane = (a: P, b: P, c: P, d: P, e: P) => perp(a, b, c, d) && perp(a, b, c, e)
const near = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))
const all = (...c: boolean[]) => c.every(Boolean)

// ---------- writing ----------
/** √(p/q) · k/l, simplified. */
const rt = (p: number, q = 1, k = 1, l = 1) => {
  const [c, r] = rootParts(p * q)
  return surd(c * k, q * l, r)
}
const cm = '\\text{ cm}'
const cm2 = '\\text{ cm}^2'
const L = (i: number) => 'abcdef'[i]
const parts = (...p: string[]) => p.map((t, i) => `${L(i)}) ${t}`)
const stmt = (head: string, ...p: string[]) => lines(head, ...parts(...p))
const sol = (...p: string[]) => lines(...parts(...p))
const HALF = (v: number) => `${v % 2 ? frac(v, 2) : v / 2}`

// ================= pp. 155–156: perpendicular lines and planes, heights =================

/** p. 155, test 1, 1 */
export function cmPrismPerpendiculars(rng: Rng): Made {
  const [t, h, m] = pick(rng, [[1, 1, 2], [3, 3, 6], [2, 2, 4], [4, 1, 7], [5, 5, 10], [6, 6, 12], [11, 11, 22], [13, 13, 26], [4, 11, 13], [13, 22, 0]].filter((r) => r[2] > 0))
  const a = 2 * t, A: P = [t, 0, 0], B: P = [2 * t, t * Math.sqrt(3), 0], C: P = [0, t * Math.sqrt(3), 0]
  const up = (p: P): P => [p[0], p[1], h]
  const M = mid(B, C)
  const p = prism3(a, h)
  return {
    text: stmt(`În prisma dreaptă $ABCA'B'C'$ din figură, baza $ABC$ este triunghi echilateral, $AB = ${a}${cm}$, $AA' = ${h}${cm}$ și $M$ este mijlocul muchiei $BC$.`,
      "Demonstrați că $AA' \\perp (ABC)$.", 'Arătați că $AM \\perp BC$.', "Arătați că $AM \\perp B'C$.", "Arătați că $BC \\perp A'M$.", "Calculați $AM$ și $A'M$."),
    solution: sol(
      "Prisma este dreaptă, deci $AA' \\perp AB$ și $AA' \\perp AC$. Rezultă $AA' \\perp (ABC)$.",
      'Triunghiul $ABC$ este echilateral, deci mediana $AM$ este și înălțime.',
      "$AM \\perp BC$ și $AM \\perp BB'$ (deoarece $BB' \\parallel AA'$), deci $AM \\perp (BCC')$. Cum $B'C \\subset (BCC')$, rezultă $AM \\perp B'C$.",
      "$BC \\perp AM$ și $BC \\perp AA'$, deci $BC \\perp (AA'M)$. Cum $A'M \\subset (AA'M)$, rezultă $BC \\perp A'M$.",
      `$AM = ${rt(3, 1, t)}${cm}$, iar în triunghiul dreptunghic $A'AM$: $A'M = \\sqrt{AA'^2 + AM^2} = ${m}${cm}$.`),
    fig: solidSketch({ A: p.B, B: p.C, C: p.A, "A'": p["B'"], "B'": p["C'"], "C'": p["A'"], M: [(p.C[0] + p.A[0]) / 2, (p.C[1] + p.A[1]) / 2, 0] }, PRISM3, 130, { seg: "A-M A'-M B'-C" }),
    verify: () => all(perpPlane(A, up(A), A, B, C), perp(A, M, B, C), perp(A, M, up(B), C), perp(B, C, up(A), M),
      near(dist(A, M), t * Math.sqrt(3)), near(dist(up(A), M), m)),
  }
}

/** p. 155, test 1, 2 */
export function cmFrustumPerpendiculars(rng: Rng): Made {
  const k = int(rng, 1, 15), a = 4 * k
  const s2 = Math.SQRT2
  const V: P = [0, 0, 2 * k * s2]
  const A: P = [-2 * k, -2 * k, 0], B: P = [2 * k, -2 * k, 0], C: P = [2 * k, 2 * k, 0], D: P = [-2 * k, 2 * k, 0], O: P = [0, 0, 0]
  const [A1, B1, C1, D1] = [A, B, C, D].map((p) => mid(V, p))
  const draw: Record<string, P3> = { A: [0, 0, 0], B: [10, 0, 0], C: [10, 10, 0], D: [0, 10, 0], V: [5, 5, 11], O: [5, 5, 0] }
  for (const n of ['A', 'B', 'C', 'D']) draw[n + "'"] = [(draw[n][0] + 5) / 2, (draw[n][1] + 5) / 2, 5.5]
  draw["O'"] = [5, 5, 5.5]
  return {
    text: stmt(`În figură este un trunchi de piramidă patrulateră regulată $ABCDA'B'C'D'$ care provine din piramida $VABCD$ cu fețele laterale triunghiuri echilaterale, $AB = ${a}${cm}$ și $A'$ mijlocul muchiei $VA$. Punctele $O$ și $O'$ sunt centrele bazelor. Arătați că:`,
      '$VO \\perp AB$;', "$VO \\perp B'C'$;", "$BD \\perp CC'$;", "$VA \\perp (A'DB)$;", "$VD \\perp OD'$.", "Calculați apoi $VO$ și $OD'$."),
    solution: sol(
      '$VO \\perp (ABC)$ (înălțimea), iar $AB \\subset (ABC)$.',
      "$(A'B'C') \\parallel (ABC)$, deci $VO \\perp (A'B'C')$ și $VO \\perp B'C'$.",
      "$BD \\perp AC$ și $BD \\perp VO$, deci $BD \\perp (VAC)$, iar $CC' \\subset (VAC)$.",
      "$VAB$ și $VAD$ sunt echilaterale, iar $A'$ este mijlocul lui $VA$, deci $BA' \\perp VA$ și $DA' \\perp VA$. Rezultă $VA \\perp (A'DB)$.",
      `$VB^2 + VD^2 = 2 \\cdot ${a}^2 = BD^2$, deci $VD \\perp VB$. $OD'$ este linie mijlocie în $\\triangle VBD$, deci $OD' \\parallel VB$ și $OD' \\perp VD$.`,
      `$VO = \\sqrt{VA^2 - AO^2} = ${rt(2, 1, 2 * k)}${cm}$, iar $OD' = \\dfrac{VB}{2} = ${2 * k}${cm}$.`),
    fig: solidSketch(draw, "A-B-C-D A'-B'-C'-D' A-B-B'-A' B-C-C'-B' C-D-D'-C' D-A-A'-D'", 150, { seg: "V-A' V-B' V-C' V-D'", dot: "O O'" }),
    verify: () => all(near(dist(V, A), a), perp(V, O, A, B), perp(V, O, B1, C1), perp(B, D, C, C1), perpPlane(V, A, A1, D, B),
      perp(V, D, O, D1), near(dist(V, O), 2 * k * s2), near(dist(O, D1), 2 * k), C1[2] === D1[2]),
  }
}

/** p. 155, test 2, 1 */
export function cmCuboidDiagonals(rng: Rng): Made {
  const [x, y, z, f] = pick(rng, [[3, 4, 12, 13], [4, 3, 12, 13], [12, 4, 3, 13], [8, 6, 24, 26], [12, 9, 8, 17], [15, 12, 16, 25], [24, 8, 6, 26], [120, 40, 30, 130], [12, 16, 21, 29], [20, 12, 9, 25], [24, 12, 16, 0], [36, 9, 12, 39], [60, 20, 15, 65], [48, 16, 12, 52]].filter((r) => r[3] > 0))
  const bc1 = Math.sqrt(y * y + z * z)
  const p = box(x, y, z) as Record<string, P>
  return {
    text: stmt(`În figură este un paralelipiped dreptunghic $ABCDA'B'C'D'$ cu $AB = ${x}${cm}$, $BC = ${y}${cm}$ și $CC' = ${z}${cm}$.`,
      "Demonstrați că $AB \\perp (BCC')$.", "Arătați că $AB \\perp BC'$.", "Calculați $BC'$.", "Calculați $AC'$."),
    solution: sol(
      "$AB \\perp BC$ și $AB \\perp BB'$ (fețele sunt dreptunghiuri), deci $AB \\perp (BCC')$.",
      "$BC' \\subset (BCC')$ și $AB \\perp (BCC')$, deci $AB \\perp BC'$.",
      `$BC' = \\sqrt{BC^2 + CC'^2} = \\sqrt{${y * y} + ${z * z}} = ${rt(y * y + z * z)}${cm}$.`,
      `$AC' = \\sqrt{AB^2 + BC'^2} = \\sqrt{${x * x} + ${y * y + z * z}} = ${f}${cm}$.`),
    fig: solidSketch(box(14, 8, 6), BOX, 170),
    verify: () => all(perpPlane(p.A, p.B, p.B, p.C, p["B'"]), perp(p.A, p.B, p.B, p["C'"]), near(dist(p.B, p["C'"]), bc1), near(dist(p.A, p["C'"]), f)),
  }
}

/** p. 155, test 2, 2 */
export function cmConeFrustumPerpendiculars(rng: Rng): Made {
  const R = int(rng, 2, 12) * 2, r = R / 2, h = int(rng, 3, 12)
  const th = 1.1
  const O: P = [0, 0, 0], A: P = [-R, 0, 0], B: P = [R, 0, 0], C: P = [R * Math.cos(th), R * Math.sin(th), 0]
  const O1: P = [0, 0, h], A1: P = [-r, 0, h], C1: P = [r * Math.cos(th), r * Math.sin(th), h]
  const M: P = [0, R, 0], V: P = [0, 0, R]
  return {
    text: stmt(`În figură este un trunchi de con circular drept care provine din conul de vârf $V$. $AA'$ și $BB'$ sunt generatoare ale trunchiului, $AB$ fiind un diametru al bazei mari, cu $AB = ${2 * R}${cm}$, iar $CC'$ este altă generatoare, cu $C$ pe baza mare. $O$ și $O'$ sunt centrele bazelor.`,
      "Arătați că $OO' \\perp AB$.", 'Demonstrați că $VO \\perp AC$.', "Demonstrați că $A'C' \\perp BC$.", 'Arătați că $OC \\perp AV$ dacă și numai dacă $C$ este mijlocul arcului $AB$.', "Arătați că, dacă $VA \\perp VB$, atunci $\\angle CVO = 45^\\circ$, și calculați în acest caz $VA$."),
    solution: sol(
      "$OO' \\perp (ABC)$, iar $AB \\subset (ABC)$.",
      '$VO \\perp (ABC)$, iar $AC \\subset (ABC)$.',
      "$\\angle ACB = 90^\\circ$ (unghi înscris în semicerc), deci $AC \\perp BC$. Cum $A'C' \\parallel AC$, rezultă $A'C' \\perp BC$.",
      'Avem $OC \\perp VO$. Dacă $OC \\perp AV$, atunci $OC \\perp (VAO)$, deci $OC \\perp AB$ și $C$ este mijlocul arcului. Invers, $OC \\perp AB$ și $OC \\perp VO$ dau $OC \\perp (VAB)$, deci $OC \\perp AV$.',
      `$\\triangle VAB$ este dreptunghic isoscel, deci $VO = AO = R = ${R}${cm}$. Cum $OC = R = VO$ și $\\angle VOC = 90^\\circ$, obținem $\\angle CVO = 45^\\circ$. Apoi $VA = ${rt(2, 1, R)}${cm}$.`),
    fig: roundSection(10, 5, 9, 'cut'),
    verify: () => all(perp(O, O1, A, B), perp(V, O, A, C), perp(A1, C1, B, C), perp(O, M, A, V), !perp(O, C, A, V),
      perp(V, A, V, B), near(Math.acos(dot(sub(C, V), sub(O, V)) / (dist(C, V) * dist(O, V))), Math.PI / 4), near(dist(V, A), R * Math.SQRT2)),
  }
}

/** p. 156, test 3, 1 */
export function cmFillHeights(rng: Rng): Made {
  const pyr = pick(rng, ['VABC', 'VABCD', 'SABC', 'SABCD', 'VMNP', 'VMNPQ'])
  const prism = pick(rng, ["ABCA'B'C'", "ABCDA'B'C'D'", "MNPM'N'P'", "DEFD'E'F'"])
  const items = shuffle(rng, [
    [`Înălțimea unei piramide $${pyr}$ este …`, 'segmentul perpendicular dus din vârful piramidei pe planul bazei (lungimea lui este distanța de la vârf la planul bazei).'],
    ['Înălțimea unui cilindru circular drept este …', 'segmentul care unește centrele bazelor (are aceeași lungime cu generatoarea).'],
    [`Muchiile laterale ale unei prisme regulate $${prism}$ sunt …`, 'paralele, congruente și perpendiculare pe planele bazelor.'],
    ['Înălțimea unui trunchi de con circular drept este …', 'segmentul care unește centrele bazelor (distanța dintre planele bazelor).'],
  ])
  const p = prism3(4, 7) as Record<string, P>
  return {
    text: stmt('Completați spațiile punctate astfel încât să obțineți enunțuri corecte:', ...items.map((i) => i[0])),
    solution: sol(...items.map((i) => i[1])),
    noFig: true,
    verify: () => all(near(dist(p.A, p["A'"]), dist(p.C, p["C'"])), perpPlane(p.B, p["B'"], p.A, p.B, p.C), toPlane([0, 0, 5], p.A, p.B, p.C) === 5),
  }
}

/** p. 156, test 3, 2 */
export function cmCornerTetrahedron(rng: Rng): Made {
  const a = pick(rng, [6, 12, 18, 24, 30, 4, 8, 10, 2, 16])
  const e = a / Math.SQRT2
  const D: P = [0, 0, 0], A: P = [e, 0, 0], B: P = [0, e, 0], C: P = [0, 0, e]
  return {
    text: stmt(`Fie tetraedrul $ABCD$ în care fața $ABC$ este triunghi echilateral, iar fețele $DAB$, $DBC$ și $DCA$ sunt triunghiuri isoscele, dreptunghice în $D$. Se știe că $AB = ${a}${cm}$.`,
      'Arătați că $AD \\perp (BCD)$.', 'Arătați că $BC \\perp AD$.', 'Calculați $d(C, (ABD))$.', 'Calculați $d(D, AB)$.', 'Calculați $d(D, (ABC))$.'),
    solution: sol(
      '$AD \\perp DB$ și $AD \\perp DC$, deci $AD \\perp (BCD)$.',
      '$BC \\subset (BCD)$, deci $AD \\perp BC$.',
      `La fel, $CD \\perp (ABD)$, deci $d(C, (ABD)) = CD = \\dfrac{AB}{\\sqrt{2}} = ${rt(2, 1, a, 2)}${cm}$.`,
      `$d(D, AB)$ este mediana din $D$ în triunghiul dreptunghic isoscel $DAB$: $\\dfrac{AB}{2} = ${HALF(a)}${cm}$.`,
      `$ABC$ este echilateral, iar $DA = DB = DC$, deci piciorul perpendicularei din $D$ este centrul $G$ al triunghiului, cu $AG = ${rt(3, 1, a, 3)}${cm}$. Atunci $DG = \\sqrt{AD^2 - AG^2} = ${rt(6, 1, a, 6)}${cm}$.`),
    noFig: true,
    verify: () => all(near(dist(A, B), a), perpPlane(A, D, B, C, D), perp(B, C, A, D), near(toPlane(C, A, B, D), (a * Math.SQRT2) / 2),
      near(toLine(D, A, B), a / 2), near(toPlane(D, A, B, C), (a * Math.sqrt(6)) / 6)),
  }
}

/** p. 156, test 4, 1 */
export function cmFrustumLengths(rng: Rng): Made {
  const [x, h, ap] = pick(rng, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [12, 5, 13]])
  const l = 2 * int(rng, 1, 8), big = l + 2 * x
  const s = big / 2, t = l / 2
  const A: P = [-s, -s, 0], A1: P = [-t, -t, h]
  const edge2 = h * h + 2 * x * x
  return {
    text: stmt(`Fie $ABCDA'B'C'D'$ un trunchi de piramidă patrulateră regulată cu $AB = ${big}${cm}$, $A'B' = ${l}${cm}$ și înălțimea $OO' = ${h}${cm}$. Calculați:`,
      'apotemele bazelor trunchiului de piramidă;', 'apotema trunchiului de piramidă;', 'înălțimea piramidei din care provine trunchiul;', 'lungimea unei muchii laterale a trunchiului.'),
    solution: sol(
      `Apotema bazei mari este $\\dfrac{${big}}{2} = ${s}${cm}$, iar a bazei mici $\\dfrac{${l}}{2} = ${t}${cm}$.`,
      `$a_t = \\sqrt{h^2 + (${s} - ${t})^2} = \\sqrt{${h * h} + ${x * x}} = ${ap}${cm}$.`,
      `Din asemănare, $\\dfrac{H - ${h}}{H} = \\dfrac{${l}}{${big}}$, deci $H = ${frac(h * big, big - l)}${cm}$.`,
      `$m = \\sqrt{h^2 + \\left(\\dfrac{(${big} - ${l})\\sqrt{2}}{2}\\right)^2} = \\sqrt{${h * h} + ${2 * x * x}} = ${rt(edge2)}${cm}$.`),
    noFig: true,
    verify: () => all(near(Math.hypot(h, s - t), ap), near(dist(A, A1), Math.sqrt(edge2)), near(A[0] + (A1[0] - A[0]) * ((h * big) / (big - l) / h), 0)),
  }
}

/** p. 156, test 4, 2 */
export function cmSquarePerpendiculars(rng: Rng): Made {
  let a = 0, b = 0, c = 0, e = 0
  do { [a, b, c, e] = [2 * int(rng, 1, 6), 2 * int(rng, 1, 6), 2 * int(rng, 3, 8), 2 * int(rng, 3, 8)] } while (a + c === b + e)
  const side = 8
  const A: P = [0, 0, 0], B: P = [side, 0, 0], C: P = [side, side, 0], D: P = [0, side, 0]
  const A1 = add(A, [0, 0, a]), B1 = add(B, [0, 0, b]), C1 = add(C, [0, 0, c]), D1 = add(D, [0, 0, e])
  const O = mid(A, C), O1 = mid(A1, C1), O2 = mid(B1, D1)
  const h1 = (a + c) / 2, h2 = (b + e) / 2
  return {
    text: stmt(`Prin vârfurile pătratului $ABCD$ se construiesc dreptele paralele $AA'$, $BB'$, $CC'$, $DD'$, cu $AA' \\perp (ABC)$, $AA' = ${a}${cm}$, $BB' = ${b}${cm}$, $CC' = ${c}${cm}$, $DD' = ${e}${cm}$ (de aceeași parte a planului). Fie $\\{O\\} = AC \\cap BD$, iar $O'$ și $O''$ mijloacele segmentelor $A'C'$ și $B'D'$.`,
      "Demonstrați că $BD \\perp A'C'$.", "Arătați că $OO' \\perp (ABC)$.", "Arătați că $OO'' \\perp (ABC)$.", "Demonstrați că punctele $O$, $O'$, $O''$ sunt coliniare.", "Calculați $O'O''$."),
    solution: sol(
      "$BD \\perp AC$ și $BD \\perp AA'$, deci $BD \\perp (ACC')$, iar $A'C' \\subset (ACC')$.",
      "$OO'$ este linie mijlocie în trapezul $ACC'A'$, deci $OO' \\parallel AA'$. Cum $AA' \\perp (ABC)$, rezultă $OO' \\perp (ABC)$.",
      "La fel, $OO''$ este linie mijlocie în trapezul $BDD'B'$, deci $OO'' \\perp (ABC)$.",
      "Prin $O$ trece o singură perpendiculară pe planul $(ABC)$, deci $O$, $O'$, $O''$ sunt coliniare.",
      `$OO' = \\dfrac{${a} + ${c}}{2} = ${h1}${cm}$, $OO'' = \\dfrac{${b} + ${e}}{2} = ${h2}${cm}$, deci $O'O'' = ${Math.abs(h1 - h2)}${cm}$.`),
    noFig: true,
    verify: () => all(perp(B, D, A1, C1), perpPlane(O, O1, A, B, C), perpPlane(O, O2, A, B, C), len(cross(sub(O1, O), sub(O2, O))) < 1e-9, near(dist(O1, O2), Math.abs(h1 - h2))),
  }
}

// ================= pp. 157–158: sheet G3 =================

const pyramidNames = ['VABC', 'VABCD', 'SABC', 'SABCD', 'VMNP', 'VMNPQ', 'PABC', 'TABCD']
const cuboidNames = ["ABCDA'B'C'D'", "MNPQM'N'P'Q'", "EFGHE'F'G'H'", "PQRSP'Q'R'S'", "ABCDEFGH", "KLMNK'L'M'N'", "STUVS'T'U'V'"]

/** A fill-in item: the statement with "…" and the word that completes it. */
const fill = (text: string, answer: string, check: () => boolean): Made => ({
  text: `Completați spațiul liber pentru a obține un enunț corect.\n\n${text}`,
  solution: `Răspuns: ${answer}.`, noFig: true, verify: check,
})

/** p. 157, G3, 1a */
export function cmG3Height(rng: Rng): Made {
  const n = pick(rng, pyramidNames), h = int(rng, 2, 30)
  return fill(`Distanța de la vârful piramidei $${n}$ la planul bazei (aici $${h}${cm}$) se numește … piramidei.`, 'înălțimea',
    () => toPlane([1, 2, h], [0, 0, 0], [5, 0, 0], [0, 4, 0]) === h)
}

/** p. 157, G3, 1b */
export function cmG3CuboidEdges(rng: Rng): Made {
  const n = pick(rng, cuboidNames)
  const p = box(3, 4, 5) as Record<string, P>
  return fill(`Muchiile laterale ale paralelipipedului dreptunghic $${n}$ sunt … pe bazele acestuia.`, 'perpendiculare',
    () => perpPlane(p.A, p["A'"], p.A, p.B, p.C))
}

/** p. 157, G3, 1c */
export function cmG3PrismHeight(rng: Rng): Made {
  const n = pick(rng, ["ABCA'B'C'", "ABCDA'B'C'D'", "MNPM'N'P'", "DEFD'E'F'", "ABCDEFA'B'C'D'E'F'", "MNPQM'N'P'Q'", "PQRP'Q'R'"])
  return fill(`Înălțimea prismei $${n}$ este … dintre planele bazelor.`, 'distanța', () => near(toPlane([1, 1, 6], [0, 0, 0], [1, 0, 0], [0, 1, 0]), 6))
}

/** p. 157, G3, 1d */
export function cmG3Generators(rng: Rng): Made {
  const g = int(rng, 3, 30), R = int(rng, 2, 15)
  return fill(`Generatoarele unui cilindru circular drept cu raza de $${R}${cm}$ și generatoarea de $${g}${cm}$ sunt … ale acestuia.`, 'înălțimi',
    () => near(dist([R, 0, 0], [R, 0, g]), dist([0, 0, 0], [0, 0, g])))
}

/** p. 157, G3, 1e */
export function cmG3CentresSegment(rng: Rng): Made {
  const R = int(rng, 4, 20), r = int(rng, 1, 3), h = int(rng, 2, 25)
  return fill(`Segmentul cu capetele în centrele bazelor unui trunchi de con circular drept cu razele de $${R}${cm}$ și $${r}${cm}$ este … acestuia. Aici el are $${h}${cm}$.`, 'înălțimea',
    () => near(toPlane([0, 0, h], [R, 0, 0], [0, R, 0], [-R, 0, 0]), h))
}

/** A true or false item. */
const truth = (text: string, yes: boolean, why: string, check: () => boolean): Made => ({
  text: `Stabiliți dacă enunțul este adevărat (A) sau fals (F).\n\n${text}`,
  solution: `${yes ? 'A (adevărat)' : 'F (fals)'}. ${why}`, noFig: true, verify: check,
})
const X: P = [1, 0, 0], Y: P = [0, 1, 0], Zp: P = [0, 0, 1], O0: P = [0, 0, 0]

/** p. 157, G3, 2a, with its correct form as a variant */
export function cmG3OneLine(rng: Rng): Made {
  const d0 = pick(rng, ['d', 'a', 'h', 'm']), e = pick(rng, ['g', 'b', 'c']), al = pick(rng, ['\\alpha', '\\beta'])
  const yes = rng() < 0.4
  return truth(yes
    ? `Dacă dreapta $${d0}$ este perpendiculară pe două drepte concurente din planul $${al}$, atunci $${d0} \\perp ${al}$.`
    : `Dacă dreapta $${d0}$ este perpendiculară pe o dreaptă $${e}$ din planul $${al}$, atunci $${d0} \\perp ${al}$.`,
    yes, yes ? 'Este criteriul de perpendicularitate a unei drepte pe un plan.' : `Sunt necesare două drepte concurente din plan; de exemplu, $${d0}$ poate fi chiar în plan.`,
    () => (yes ? perpPlane(O0, Zp, O0, X, Y) : perp(O0, Y, O0, X) && !perpPlane(O0, Y, O0, X, Y)))
}

/** p. 157, G3, 2b */
export function cmG3TwoLines(rng: Rng): Made {
  const [a, b] = shuffle(rng, ['a', 'b', 'c', 'd', 'm', 'n']).slice(0, 2), al = pick(rng, ['\\alpha', '\\beta', '\\gamma'])
  const yes = rng() < 0.6
  return truth(yes
    ? `Dacă dreptele $${a}$ și $${b}$ sunt perpendiculare pe același plan $${al}$, atunci $${a} \\parallel ${b}$.`
    : `Dacă dreptele $${a}$ și $${b}$ sunt perpendiculare pe aceeași dreaptă, atunci $${a} \\parallel ${b}$.`,
    yes, yes ? 'Două drepte perpendiculare pe același plan sunt paralele.' : 'În spațiu ele pot fi concurente sau necoplanare (de exemplu, muchiile dintr-un vârf al cubului).',
    () => (yes ? len(cross(sub(add(X, Zp), X), sub(add(Y, Zp), Y))) === 0 : perp(O0, X, O0, Zp) && perp(O0, Y, O0, Zp) && len(cross(X, Y)) > 0))
}

/** p. 157, G3, 2c */
export function cmG3Infinity(rng: Rng): Made {
  const d0 = pick(rng, ['d', 'a', 'g', 'h']), al = pick(rng, ['\\alpha', '\\beta', '\\gamma'])
  const yes = rng() < 0.4
  return truth(yes
    ? `Dacă dreapta $${d0}$ este perpendiculară pe toate dreptele din planul $${al}$, atunci $${d0} \\perp ${al}$.`
    : `Dacă dreapta $${d0}$ este perpendiculară pe o infinitate de drepte din planul $${al}$, atunci $${d0} \\perp ${al}$.`,
    yes, yes ? 'Atunci ea este perpendiculară și pe două drepte concurente din plan.' : 'Toate acele drepte pot fi paralele între ele, iar atunci condiția nu ajunge.',
    () => (yes ? perpPlane(O0, Zp, O0, X, Y) : [1, 2, 3].every((k) => perp(O0, Y, [0, k, 0], [1, k, 0])) && !perpPlane(O0, Y, O0, X, Y)))
}

/** p. 157, G3, 2d */
export function cmG3Collinear(rng: Rng): Made {
  const a = 2 * int(rng, 3, 9), b = 2 * int(rng, 1, 2), h = int(rng, 3, 15)
  const yes = rng() < 0.7
  return truth(yes
    ? `Centrele bazelor unui trunchi de piramidă patrulateră regulată (laturile bazelor $${a}${cm}$ și $${b}${cm}$, înălțimea $${h}${cm}$) și vârful piramidei din care provine sunt puncte coliniare.`
    : `Muchiile laterale ale unui trunchi de piramidă regulată (laturile bazelor $${a}${cm}$ și $${b}${cm}$, înălțimea $${h}${cm}$) sunt paralele.`,
    yes, yes ? 'Toate se află pe dreapta perpendiculară pe planul bazei dusă prin centrul ei.' : 'Prelungirile lor se intersectează în vârful piramidei.',
    () => {
      const H = (h * a) / (a - b)
      const V: P = [0, 0, H]
      const A: P = [a / 2, a / 2, 0], A1: P = [b / 2, b / 2, h]
      return len(cross(sub(V, A), sub(A1, A))) < 1e-7 && (yes ? len(cross(V, [0, 0, h])) === 0 : len(cross(sub(A1, A), sub([-b / 2, b / 2, h], [-a / 2, a / 2, 0]))) > 0)
    })
}

/** A multiple choice item: the first option listed is the right one, they are shuffled. */
function choice(rng: Rng, text: string, right: string, wrong: string[], why: string, check: () => boolean): Made {
  const opts = shuffle(rng, [right, ...wrong])
  const letters = 'ABCD'
  return {
    text: lines('Încercuiți răspunsul corect.', text, opts.map((o, i) => `${letters[i]}) ${o}`).join(' $\\quad$ ')),
    solution: `${letters[opts.indexOf(right)]}) ${right}. ${why}`, noFig: true, verify: () => opts.indexOf(right) >= 0 && check(),
  }
}

/** p. 157, G3, 3a */
export function cmG3LinesThrough(rng: Rng): Made {
  const al = pick(rng, ['\\alpha', '\\beta', '\\gamma']), P0 = pick(rng, ['P', 'M', 'A', 'T'])
  const where = pick(rng, ['exterior planului', 'din planul'])
  return choice(rng, `Numărul dreptelor care trec printr-un punct $${P0}$ ${where} $${al}$ și sunt perpendiculare pe acest plan este:`,
    '1', ['2', '3', 'o infinitate'], 'Printr-un punct trece o singură perpendiculară pe un plan.', () => near(toPlane([2, 3, 4], O0, X, Y), 4))
}

/** p. 157, G3, 3b */
export function cmG3PlanesThrough(rng: Rng): Made {
  const d0 = pick(rng, ['d', 'a', 'g', 'h', 'm']), P0 = pick(rng, ['P', 'M', 'A', 'T'])
  const where = pick(rng, ['exterior dreptei', 'de pe dreapta'])
  return choice(rng, `Numărul planelor care trec printr-un punct $${P0}$ ${where} $${d0}$ și sunt perpendiculare pe dreapta $${d0}$ este:`,
    '1', ['2', '3', 'o infinitate'], 'Există un singur astfel de plan.', () => near(dot(sub([3, 4, 5], [0, 0, 5]), Zp), 0))
}

/** p. 157, G3, 3c */
export function cmG3CubeDiagonal(rng: Rng): Made {
  const l = int(rng, 2, 30)
  return choice(rng, `Diagonala unui cub cu muchia de $${l}${cm}$ este egală cu:`, `$${l}\\sqrt{3}${cm}$`,
    [`$${l}${cm}$`, `$${l}\\sqrt{2}${cm}$`, `$${2 * l}${cm}$`], '$d = \\sqrt{3l^2} = l\\sqrt{3}$.', () => near(dist(O0, [l, l, l]), l * Math.sqrt(3)))
}

/** p. 157, G3, 3d */
export function cmG3FrustumEdges(rng: Rng): Made {
  const kind = pick(rng, ['triunghiulară', 'patrulateră', 'hexagonală'])
  const a = 2 * int(rng, 4, 10), b = int(rng, 2, 6)
  return choice(rng, `Muchiile laterale ale unui trunchi de piramidă ${kind} regulată cu laturile bazelor de $${a}${cm}$ și $${b}${cm}$ sunt:`,
    'situate pe drepte concurente', ['coplanare', 'paralele', 'de lungimi diferite'], 'Prelungite, se întâlnesc în vârful piramidei din care provine trunchiul; au aceeași lungime.',
    () => {
      const A: P = [a, 0, 0], A1: P = [b, 0, 5], B: P = [0, a, 0], B1: P = [0, b, 5], V: P = [0, 0, (5 * a) / (a - b)]
      return len(cross(sub(V, A), sub(A1, A))) < 1e-7 && len(cross(sub(V, B), sub(B1, B))) < 1e-7 && near(dist(A, A1), dist(B, B1))
    })
}

/** p. 158, G3, 4 */
export function cmG3Cube(rng: Rng): Made {
  const a = int(rng, 2, 24)
  const p = box(a, a, a) as Record<string, P>
  return {
    text: stmt(`Desenați un cub $ABCDA'B'C'D'$ cu $AB = ${a}${cm}$.`, "Arătați că $CD \\perp (ADD')$.", 'Calculați $AC$.', "Calculați $BD'$.", "Calculați $d(A', (BCC'))$.", "Calculați $d(A, (BDD'))$.", "Calculați $d(C', (A'BD))$."),
    solution: sol(
      "$CD \\perp AD$ și $CD \\perp DD'$, deci $CD \\perp (ADD')$.",
      `$AC = ${rt(2, 1, a)}${cm}$.`,
      `$BD' = ${rt(3, 1, a)}${cm}$.`,
      `$A'B' \\perp (BCC')$, deci $d(A', (BCC')) = A'B' = ${a}${cm}$.`,
      `$AC \\perp BD$ și $AC \\perp BB'$, deci $d(A, (BDD')) = \\dfrac{AC}{2} = ${rt(2, 1, a, 2)}${cm}$.`,
      `$AC' \\perp (A'BD)$ și îl intersectează într-un punct aflat la o treime din $AC'$ față de $A$. Deci $d(C', (A'BD)) = \\dfrac{2}{3}AC' = ${rt(3, 1, 2 * a, 3)}${cm}$.`),
    noFig: true,
    verify: () => all(perpPlane(p.C, p.D, p.A, p.D, p["D'"]), near(dist(p.A, p.C), a * Math.SQRT2), near(dist(p.B, p["D'"]), a * Math.sqrt(3)),
      near(toPlane(p["A'"], p.B, p.C, p["C'"]), a), near(toPlane(p.A, p.B, p.D, p["D'"]), a / Math.SQRT2), near(toPlane(p["C'"], p["A'"], p.B, p.D), (2 * a) / Math.sqrt(3))),
  }
}

// ================= pp. 175–176: projections, angle of a line and a plane =================

/** p. 175, test 1, 1 */
export function cmCuboidProjections(rng: Rng): Made {
  const h = 2 * int(rng, 1, 9), root3 = rng() < 0.65
  const k2 = root3 ? 3 : 1
  const s = h * Math.sqrt(k2), side = root3 ? rt(3, 1, h) : String(h)
  const p = box(s, s, h) as Record<string, P>
  const O = mid(p.A, p.C), E = mid(p.B, p.C)
  const ang = root3 ? 30 : 45
  const cos2: [number, number] = [4 + k2, 4 + 2 * k2]
  return {
    text: stmt(`În figură este un paralelipiped dreptunghic $ABCDA'B'C'D'$, în care $\\{O\\} = AC \\cap BD$, $AA' = ${h}${cm}$ și $AB = BC = ${side}${cm}$.`,
      "Demonstrați că $A'B \\perp BC$.", "Precizați $\\text{pr}_{(ABC)} A'B$.", "Determinați $\\angle(A'B, (ABC))$.", "Calculați lungimea proiecției segmentului $A'O$ pe planul $(BCC')$.", "Calculați $\\cos(\\angle(A'O, (BCC')))$."),
    solution: sol(
      "$BC \\perp AB$ și $BC \\perp BB'$, deci $BC \\perp (ABB')$. Cum $A'B \\subset (ABB')$, rezultă $A'B \\perp BC$.",
      "$A'$ se proiectează în $A$, iar $B$ rămâne pe loc: $\\text{pr}_{(ABC)} A'B = AB$.",
      `Unghiul este $\\angle A'BA$, cu $\\operatorname{tg} = \\dfrac{AA'}{AB} = ${root3 ? rt(3, 1, 1, 3) : '1'}$, deci $${ang}^\\circ$.`,
      `$A'$ se proiectează în $B'$, iar $O$ în mijlocul $E$ al lui $BC$, deci proiecția este $B'E = \\sqrt{BB'^2 + BE^2} = ${rt(h * h * (4 + k2), 4)}${cm}$.`,
      `$A'O^2 = AA'^2 + AO^2 = ${frac(h * h * (2 + k2), 2)}$, deci $\\cos = \\dfrac{B'E}{A'O} = ${rt(cos2[0], cos2[1])}$.`),
    fig: solidSketch(box(14, 10, 8), BOX, 170),
    verify: () => all(perp(p["A'"], p.B, p.B, p.C), near(dist(proj(p["A'"], p.A, p.B, p.C), p.A), 0),
      near(sinLP(p["A'"], p.B, p.A, p.B, p.C), Math.sin((ang * Math.PI) / 180)),
      near(dist(proj(p["A'"], p.B, p.C, p["C'"]), proj(O, p.B, p.C, p["C'"])), dist(p["B'"], E)), near(dist(p["B'"], E), Math.sqrt((h * h * (4 + k2)) / 4)),
      near(cosLP(p["A'"], O, p.B, p.C, p["C'"]), Math.sqrt(cos2[0] / cos2[1]))),
  }
}

/** p. 175, test 1, 2 */
export function cmPyramidApothem(rng: Rng): Made {
  const t = int(rng, 1, 12), kind = pick(rng, [0, 0, 1, 2])
  // h = t·m with m² = 3, 1, 1/3
  const [m2n, m2d] = [[3, 1], [1, 1], [1, 3]][kind]
  const h = t * Math.sqrt(m2n / m2d), ang = [60, 45, 30][kind]
  const hTex = rt(t * t * m2n, m2d)
  const S: P = [0, 0, h], O: P = [0, 0, 0], A: P = [-t, -t, 0], B: P = [t, -t, 0], C: P = [t, t, 0], M: P = [t, 0, 0]
  const ap = Math.sqrt(t * t + h * h)
  // d(O, face) = h·t/apothem, SH = h²/apothem
  const dO: [number, number] = [t * t * m2n, m2n + m2d], SH: [number, number] = [t * t * m2n * m2n, (m2n + m2d) * m2d]
  return {
    text: stmt(`Se consideră piramida patrulateră regulată $SABCD$, în care $AB = ${2 * t}${cm}$ și înălțimea $SO = ${hTex}${cm}$.`,
      'Calculați lungimea apotemei piramidei.', 'Aflați măsura unghiului format de apotema piramidei cu planul bazei.', 'Calculați distanța de la punctul $O$ la planul $(SBC)$.', 'Calculați lungimea proiecției segmentului $SO$ pe planul $(SBC)$.'),
    solution: sol(
      `Fie $M$ mijlocul lui $BC$: $SM = \\sqrt{SO^2 + OM^2} = ${rt(t * t * (m2n + m2d), m2d)}${cm}$.`,
      `Proiecția lui $SM$ pe bază este $OM$, iar $\\operatorname{tg} \\angle SMO = \\dfrac{SO}{OM} = ${rt(m2n, m2d)}$, deci unghiul este de $${ang}^\\circ$.`,
      `Fie $H = \\text{pr}_{SM} O$. Cum $BC \\perp (SOM)$, rezultă $OH \\perp (SBC)$: $OH = \\dfrac{SO \\cdot OM}{SM} = ${rt(...dO)}${cm}$.`,
      `Proiecția este $SH = \\dfrac{SO^2}{SM} = ${rt(...SH)}${cm}$.`),
    noFig: true,
    verify: () => all(near(toPlane(O, S, B, C), Math.sqrt(dO[0] / dO[1])), near(dist(S, proj(O, S, B, C)), Math.sqrt(SH[0] / SH[1])),
      near(dist(S, M), ap), near(sinLP(S, M, A, B, C), Math.sin((ang * Math.PI) / 180))),
  }
}

/** p. 175, test 2, 1 */
export function cmTriPyramidAngle(rng: Rng): Made {
  const k = int(rng, 1, 8), ang = pick(rng, [45, 45, 30, 60])
  const a = 6 * k
  // h² = a²·qn/qd
  const [qn, qd] = ang === 30 ? [1, 9] : ang === 45 ? [1, 3] : [1, 1]
  const h = a * Math.sqrt(qn / qd), R = a / Math.sqrt(3), r = R / 2
  const O: P = [0, 0, 0], V: P = [0, 0, h]
  const at = (deg: number): P => [R * Math.cos((deg * Math.PI) / 180), R * Math.sin((deg * Math.PI) / 180), 0]
  const A = at(210), B = at(330), C = at(90)
  // VM² = a²(q + 1/12)
  const vmn = 12 * qn + qd, vmd = 12 * qd
  const vo: [number, number] = [a * a * qn, qd]
  const dist2: [number, number] = [a * a * qn, 12 * qn + qd]
  const cos2: [number, number] = [qn * vmd, qd * vmn]
  const pr2: [number, number] = [a * a * qn * qn * vmd, qd * qd * vmn]
  return {
    text: stmt(`Piramida triunghiulară regulată $VABC$ are $AB = ${a}${cm}$. Muchia $VB$ formează cu planul bazei un unghi de $${ang}^\\circ$, iar $O$ este centrul bazei. Calculați:`,
      'lungimea înălțimii $VO$;', 'distanța de la centrul bazei la o față laterală;', 'lungimea proiecției segmentului $VB$ pe planul $(ABC)$;', '$\\cos(\\angle(VO, (VAC)))$;', 'lungimea proiecției segmentului $VO$ pe planul $(VAC)$.'),
    solution: sol(
      `$OB = R = ${rt(3, 1, a, 3)}${cm}$ și $VO = OB \\cdot \\operatorname{tg} ${ang}^\\circ = ${rt(...vo)}${cm}$.`,
      `Fie $M$ mijlocul lui $AC$: $OM = ${rt(3, 1, a, 6)}${cm}$, $VM = ${rt(a * a * vmn, vmd)}${cm}$. Cu $P = \\text{pr}_{VM} O$ avem $OP = \\dfrac{VO \\cdot OM}{VM} = ${rt(...dist2)}${cm}$ (la fel pentru orice față).`,
      `Proiecția este $OB = ${rt(3, 1, a, 3)}${cm}$.`,
      `Proiecția lui $VO$ pe $(VAC)$ este pe $VM$, deci unghiul este $\\angle OVM$: $\\cos = \\dfrac{VO}{VM} = ${rt(...cos2)}$.`,
      `Proiecția este $VP = \\dfrac{VO^2}{VM} = ${rt(...pr2)}${cm}$.`),
    noFig: true,
    verify: () => all(near(dist(A, B), a), near(sinLP(V, B, A, B, C), Math.sin((ang * Math.PI) / 180)), near(h, Math.sqrt(vo[0] / vo[1])),
      near(toPlane(O, V, A, C), Math.sqrt(dist2[0] / dist2[1])), near(dist(O, B), R), near(r, a * Math.sqrt(3) / 6),
      near(cosLP(V, O, V, A, C), Math.sqrt(cos2[0] / cos2[1])), near(dist(V, proj(O, V, A, C)), Math.sqrt(pr2[0] / pr2[1]))),
  }
}

/** p. 175, test 2, 2 */
export function cmRhombusProjections(rng: Rng): Made {
  const [u, v, s] = pick(rng, [[8, 6, 10], [6, 8, 10], [4, 3, 5], [3, 4, 5], [12, 5, 13], [5, 12, 13], [12, 9, 15], [16, 12, 20], [15, 8, 17]])
  const [m, mo] = pick(rng, u === 8 ? [[6, 10], [15, 17]] : u === 6 ? [[8, 10]] : u === 4 ? [[3, 5]] : u === 3 ? [[4, 5]] : u === 12 ? [[5, 13], [9, 15], [16, 20]] : u === 5 ? [[12, 13]] : u === 16 ? [[12, 20]] : [[8, 17], [20, 25]])
  const O: P = [0, 0, 0], A: P = [-u, 0, 0], C: P = [u, 0, 0], B: P = [0, v, 0], D: P = [0, -v, 0], M: P = [u, 0, m]
  return {
    text: stmt(`Rombul $ABCD$ are $AB = ${s}${cm}$ și $BD = ${2 * v}${cm}$. În punctul $C$ se ridică perpendiculara $CM$ pe planul rombului, $CM = ${m}${cm}$. Calculați:`,
      '$\\angle(BD, (MAC))$;', 'aria triunghiului $MBD$;', 'lungimea proiecției segmentului $MC$ pe planul $(BMD)$;', '$\\operatorname{tg}(\\angle(AC, (MBD)))$.'),
    solution: sol(
      '$BD \\perp AC$ și $BD \\perp CM$, deci $BD \\perp (MAC)$: unghiul are $90^\\circ$.',
      `Fie $O$ centrul: $AO = OC = \\sqrt{${s}^2 - ${v}^2} = ${u}${cm}$ și $MO = \\sqrt{OC^2 + CM^2} = ${mo}${cm}$, $MO \\perp BD$. $\\mathcal{A}_{MBD} = \\dfrac{${2 * v} \\cdot ${mo}}{2} = ${v * mo}${cm2}$.`,
      `Cu $H = \\text{pr}_{MO} C$ avem $CH \\perp (MBD)$, deci proiecția este $MH = \\dfrac{MC^2}{MO} = ${frac(m * m, mo)}${cm}$.`,
      `Proiecția dreptei $AC$ pe $(MBD)$ este $MO$, deci unghiul este $\\angle MOC$: $\\operatorname{tg} = \\dfrac{CM}{OC} = ${frac(m, u)}$.`),
    noFig: true,
    verify: () => all(near(dist(A, B), s), perpPlane(B, D, A, C, M), near(area(M, B, D), v * mo), near(dist(M, proj(C, M, B, D)), (m * m) / mo),
      near(dist(O, M), mo), near(sinLP(A, C, M, B, D) / cosLP(A, C, M, B, D), m / u)),
  }
}

/** p. 176, test 3, 1 */
export function cmPrismProjections(rng: Rng): Made {
  const a = 4 * int(rng, 1, 9), kind = pick(rng, [0, 0, 1, 2])
  const ang = [60, 45, 30][kind]
  // h = a·t with t² = 3, 1, 1/3; AB'² = a²(1 + t²)
  const [tn, td] = [[3, 1], [1, 1], [1, 3]][kind]
  const h = a * Math.sqrt(tn / td)
  const diag: [number, number] = [a * a * (tn + td), td]
  const A: P = [0, 0, 0], B: P = [a, 0, 0], C: P = [a / 2, (a * Math.sqrt(3)) / 2, 0]
  const up = (p: P): P => [p[0], p[1], h]
  const pr: [number, number] = [a * a * tn * tn, (tn + td) * td]
  return {
    text: stmt(`În figură este o prismă triunghiulară regulată $ABCA'B'C'$, în care $AB = ${a}${cm}$ și $AB' = ${rt(...diag)}${cm}$.`,
      "Precizați $\\text{pr}_{(ABC)} B'$.", "Precizați $\\text{pr}_{(ABC)} AB'$.", "Determinați $\\angle(AB', (ABC))$.", "Calculați lungimea proiecției segmentului $BB'$ pe dreapta $AB'$.", "Calculați distanța de la centrul feței $ABB'A'$ la planul $(BCC')$."),
    solution: sol(
      "$BB' \\perp (ABC)$, deci $\\text{pr}_{(ABC)} B' = B$.",
      "$\\text{pr}_{(ABC)} AB' = AB$.",
      `Unghiul este $\\angle B'AB$, cu $\\cos = \\dfrac{AB}{AB'} = ${rt(a * a * td, diag[0])}$, deci $${ang}^\\circ$.`,
      `$BB' = \\sqrt{AB'^2 - AB^2} = ${rt(a * a * tn, td)}${cm}$. Cu $H = \\text{pr}_{AB'} B$, proiecția este $B'H = \\dfrac{BB'^2}{AB'} = ${rt(...pr)}${cm}$.`,
      `Centrul $Q$ al feței este mijlocul lui $AB'$, deci $d(Q, (BCC')) = \\dfrac{d(A, (BCC'))}{2} = ${rt(3, 1, a, 4)}${cm}$.`),
    fig: solidSketch({ A: [0, 0, 0], B: [10, 0, 0], C: [5, 8.66, 0], "A'": [0, 0, 10], "B'": [10, 0, 10], "C'": [5, 8.66, 10] }, PRISM3, 130),
    verify: () => all(near(dist(proj(up(B), A, B, C), B), 0), near(dist(A, up(B)), Math.sqrt(diag[0] / diag[1])), near(sinLP(A, up(B), A, B, C), Math.sin((ang * Math.PI) / 180)),
      near(dist(up(B), foot(B, A, up(B))), Math.sqrt(pr[0] / pr[1])), near(toPlane(mid(A, up(B)), B, C, up(B)), (a * Math.sqrt(3)) / 4)),
  }
}

/** p. 176, test 3, 2 */
export function cmCylinderProjections(rng: Rng): Made {
  const R = 2 * int(rng, 1, 8), ang = pick(rng, [60, 60, 45, 30])
  const [hn, hd] = ang === 60 ? [12, 1] : ang === 45 ? [4, 1] : [4, 3]
  const h = R * Math.sqrt(hn / hd)
  const c = R / Math.SQRT2
  const A: P = [-c, -c, 0], B: P = [c, -c, 0], C: P = [c, c, 0], D: P = [-c, c, 0], M: P = [0, -R, 0]
  const up = (p: P): P => [p[0], p[1], h]
  const cos2: [number, number] = [2 * hd, 2 * hd + hn]
  const an: [number, number] = [R * R * (2 * hn + hd), 2 * hd]
  return {
    text: stmt(`$AA'$, $BB'$, $CC'$, $DD'$ sunt generatoare ale unui cilindru circular drept, $ABCD$ este pătrat înscris în cercul de rază $${R}${cm}$ al unei baze, iar $M$ este mijlocul arcului mic $AB$. Unghiul dintre $AC'$ și planul $(ABC)$ este de $${ang}^\\circ$.`,
      "Arătați că planele $(ABB')$ și $(BCC')$ sunt perpendiculare.", "Aflați $\\cos(\\angle(A'B, (ABC)))$.", "Aflați lungimea proiecției segmentului $CM$ pe planul $(ABB')$.", "Aflați lungimea proiecției segmentului $D'M$ pe planul $(ABB')$."),
    solution: sol(
      "$BC \\perp AB$ și $BC \\perp BB'$, deci $BC \\perp (ABB')$. Cum $BC \\subset (BCC')$, planele sunt perpendiculare.",
      `$AC = ${2 * R}${cm}$, deci $CC' = AC \\cdot \\operatorname{tg} ${ang}^\\circ = ${rt(R * R * hn, hd)}${cm}$, iar $AB = ${rt(2, 1, R)}${cm}$. $\\cos \\angle A'BA = \\dfrac{AB}{A'B} = ${rt(...cos2)}$.`,
      `$C$ se proiectează în $B$, iar $M$ în mijlocul $N$ al lui $AB$: proiecția este $BN = \\dfrac{AB}{2} = ${rt(2, 1, R, 2)}${cm}$.`,
      `$D'$ se proiectează în $A'$, deci proiecția este $A'N = \\sqrt{AA'^2 + AN^2} = ${rt(...an)}${cm}$.`),
    noFig: true,
    verify: () => all(near(sinLP(A, up(C), A, B, C), Math.sin((ang * Math.PI) / 180)), near(cosPP(A, B, up(B), B, C, up(C)), 0),
      near(cosLP(up(A), B, A, B, C), Math.sqrt(cos2[0] / cos2[1])),
      near(dist(proj(C, A, B, up(B)), proj(M, A, B, up(B))), c), near(dist(proj(up(D), A, B, up(B)), proj(M, A, B, up(B))), Math.sqrt(an[0] / an[1]))),
  }
}

/** p. 176, test 4, 1 */
export function cmPrismPrecise(rng: Rng): Made {
  const a = 2 * int(rng, 1, 12), h = int(rng, 2, 25)
  const A: P = [0, 0, 0], B: P = [a, 0, 0], C: P = [a / 2, (a * Math.sqrt(3)) / 2, 0]
  const up = (p: P): P => [p[0], p[1], h]
  const E = mid(B, C)
  return {
    text: stmt(`Notăm cu $E$ mijlocul muchiei $BC$ a prismei triunghiulare regulate $ABCA'B'C'$, cu $AB = ${a}${cm}$ și $AA' = ${h}${cm}$. Precizați:`,
      "proiecția pe planul $(ABC)$ a segmentului $A'C$;", "distanța de la vârful $A$ la planul $(BCC')$;", "unghiul dintre dreapta $AC$ și planul $(BCC')$;", "proiecția pe planul $(BCC')$ a segmentului $AC'$."),
    solution: sol(
      `Este $AC$, de lungime $${a}${cm}$.`,
      `$AE \\perp BC$ și $AE \\perp BB'$, deci $d(A, (BCC')) = AE = ${rt(3, 1, a, 2)}${cm}$.`,
      '$E = \\text{pr}_{(BCC\')} A$, deci unghiul este $\\angle ACE = 60^\\circ$.',
      `Este $EC'$, de lungime $\\sqrt{EC^2 + CC'^2} = ${rt((a * a) / 4 + h * h)}${cm}$.`),
    noFig: true,
    verify: () => all(near(dist(proj(up(A), A, B, C), proj(C, A, B, C)), a), near(toPlane(A, B, C, up(C)), dist(A, E)),
      near(sinLP(C, A, B, C, up(C)), Math.sqrt(3) / 2), near(dist(proj(A, B, C, up(C)), up(C)), Math.sqrt((a * a) / 4 + h * h))),
  }
}

/** p. 176, test 4, 2 */
export function cmFrustumAngles(rng: Rng): Made {
  const k = int(rng, 1, 15), big = 4 * k, e = 2 * k, small = 2 * k, h = k * Math.SQRT2
  const A: P = [0, 0, 0], B: P = [big, 0, 0], C: P = [big, big, 0], D: P = [0, big, 0]
  const A1: P = [k, k, h], B1: P = [k + small, k, h], C1: P = [k + small, k + small, h], D1: P = [k, k + small, h]
  const O = mid(A, C), M = mid(A1, D)
  return {
    text: stmt(`$ABCDA'B'C'D'$ este un trunchi de piramidă patrulateră regulată, cu $AB = 2AA' = ${big}${cm}$ și $\\angle BAA' = 60^\\circ$. $O$ este centrul bazei $ABCD$, iar $M$ este mijlocul segmentului $A'D$. Calculați:`,
      "$\\angle(AA', (ABC))$;", 'aria secțiunii diagonale $ACC\'A\'$ a trunchiului;', "$\\cos(\\angle(BD', (ABC)))$;", "lungimea proiecției pe planul $(ABC)$ a segmentului $A'B$;", "$\\cos(\\angle(OM, (A'B'C')))$."),
    solution: sol(
      `$AA' = ${e}${cm}$, iar proiecția lui $AA'$ pe $AB$ are $AA' \\cos 60^\\circ = ${k}${cm}$, deci $A'B' = ${big} - ${2 * k} = ${small}${cm}$. Proiecția lui $A'$ pe bază este pe $AC$, la $${rt(2, 1, k)}${cm}$ de $A$, deci $\\cos = \\dfrac{\\sqrt{2}}{2}$: unghiul are $45^\\circ$.`,
      `$h = ${rt(2, 1, k)}${cm}$, $AC = ${rt(2, 1, big)}${cm}$, $A'C' = ${rt(2, 1, small)}${cm}$: $\\mathcal{A} = \\dfrac{(AC + A'C') \\cdot h}{2} = ${6 * k * k}${cm2}$.`,
      `$D'$ se proiectează pe $BD$ în $E$, cu $BE = ${rt(2, 1, 3 * k)}${cm}$, iar $BD' = \\sqrt{BE^2 + h^2} = ${rt(5, 1, 2 * k)}${cm}$. $\\cos = \\dfrac{BE}{BD'} = ${rt(10, 1, 3, 10)}$.`,
      `$A'$ se proiectează în $F \\in AC$, aflat la $${k}${cm}$ de $AB$ și de $AD$, deci $FB = \\sqrt{${3 * k}^2 + ${k}^2} = ${rt(10, 1, k)}${cm}$.`,
      `$OM \\parallel A'B$ (linie mijlocie în triunghiul $A'BD$) și $(A'B'C') \\parallel (ABC)$, deci $\\cos = \\dfrac{FB}{A'B} = \\dfrac{${rt(10, 1, k)}}{${rt(12, 1, k)}} = ${rt(30, 1, 1, 6)}$.`),
    noFig: true,
    verify: () => all(near(dist(A, A1), e), near(dot(sub(A1, A), [1, 0, 0]) / dist(A, A1), 0.5), near(sinLP(A, A1, A, B, C), Math.SQRT1_2),
      near(area(A, C, C1) + area(A, C1, A1), 6 * k * k), near(cosLP(B, D1, A, B, C), (3 * Math.sqrt(10)) / 10),
      near(dist(proj(A1, A, B, C), B), k * Math.sqrt(10)), near(cosLP(O, M, A1, B1, C1), Math.sqrt(30) / 6), near(dist(C, D), big)),
  }
}

// ================= pp. 177–178: sheet G4 =================

/** p. 177, G4, 1a */
export function cmG4AngleDef(rng: Rng): Made {
  const d0 = pick(rng, ['d', 'a', 'g', 'h', 'AB', 'MN']), al = pick(rng, ['\\alpha', '\\beta', '\\gamma'])
  return fill(`Unghiul dintre dreapta $${d0}$ și planul $${al}$ este unghiul dintre $${d0}$ și … ei pe planul $${al}$.`, 'proiecția', () => near(sinLP(O0, [3, 0, 4], O0, X, Y), 0.8))
}

/** p. 177, G4, 1b */
export function cmG4ApexProjection(rng: Rng): Made {
  const n = pick(rng, pyramidNames)
  return fill(`Proiecția vârfului piramidei regulate $${n}$ pe planul bazei este … bazei.`, 'centrul', () => {
    const V: P = [1, 1, 5]
    return near(dist(V, [0, 0, 0]), dist(V, [2, 2, 0])) && near(proj(V, O0, X, Y)[0], 1)
  })
}

/** p. 177, G4, 1c */
export function cmG4PlanesPerp(rng: Rng): Made {
  const [al, be] = shuffle(rng, ['\\alpha', '\\beta', '\\gamma', '\\delta']).slice(0, 2), d0 = pick(rng, ['d', 'a', 'g'])
  return fill(`Dacă o dreaptă $${d0}$ din planul $${al}$ este perpendiculară pe planul $${be}$, atunci planele $${al}$ și $${be}$ sunt …`, 'perpendiculare', () => cosPP(O0, X, Zp, O0, X, Y) === 0)
}

/** p. 177, G4, 1d */
export function cmG4LineProjection(rng: Rng): Made {
  const d0 = pick(rng, ['d', 'a', 'g', 'h', 'AB', 'MN']), al = pick(rng, ['\\alpha', '\\beta', '\\gamma'])
  return fill(`Proiecția dreptei $${d0}$ pe planul $${al}$ poate fi o … sau un …`, 'dreaptă sau un punct', () => near(dist(proj([1, 1, 0], O0, X, Y), proj([1, 1, 7], O0, X, Y)), 0))
}

/** p. 177, G4, 1e */
export function cmG4ParallelSegment(rng: Rng): Made {
  const n = pick(rng, ['AB', 'MN', 'CD', 'PQ']), l = int(rng, 2, 20), al = pick(rng, ['\\alpha', '\\beta'])
  return fill(`Proiecția segmentului $${n}$, cu $${n} = ${l}${cm}$, pe un plan $${al}$ cu care este paralel este un segment … și … cu cel inițial.`, `paralel și congruent (are tot $${l}${cm}$)`,
    () => near(dist(proj([0, 0, 3], O0, X, Y), proj([l, 0, 3], O0, X, Y)), l))
}

/** p. 177, G4, 2a */
export function cmG4PlaneContaining(rng: Rng): Made {
  const d0 = pick(rng, ['d', 'a', 'g', 'h', 'm']), al = pick(rng, ['\\alpha', '\\beta', '\\gamma'])
  const yes = rng() < 0.65
  return truth(yes
    ? `Dacă dreapta $${d0}$ este perpendiculară pe planul $${al}$, atunci orice plan care conține pe $${d0}$ este perpendicular pe $${al}$.`
    : `Dacă dreapta $${d0}$ este paralelă cu planul $${al}$, atunci orice plan care conține pe $${d0}$ este paralel cu $${al}$.`,
    yes, yes ? 'Este criteriul de perpendicularitate a planelor.' : 'Un plan care conține dreapta poate tăia planul dat.',
    () => (yes ? cosPP(O0, Zp, [1, 1, 0], O0, X, Y) === 0 : cosPP(Zp, add(Zp, X), [0, 1, 0], O0, X, Y) < 0.99))
}

/** p. 177, G4, 2b */
export function cmG4Transitive(rng: Rng): Made {
  const [a, b, c] = shuffle(rng, ['\\alpha', '\\beta', '\\gamma', '\\delta'])
  return truth(`Dacă $${a} \\perp ${b}$ și $${b} \\perp ${c}$, atunci $${a} \\perp ${c}$.`, false, 'Contraexemplu: pe un cub, două fețe opuse sunt ambele perpendiculare pe o a treia, dar între ele sunt paralele.',
    () => cosPP(O0, X, Y, O0, X, Zp) === 0 && cosPP(O0, X, Zp, Y, add(Y, X), add(Y, Zp)) === 1)
}

/** p. 177, G4, 2c, with its correct form as a variant */
export function cmG4Congruent(rng: Rng): Made {
  const n = pick(rng, ['AB', 'MN', 'CD', 'PQ']), l = 2 * int(rng, 2, 12)
  const yes = rng() < 0.35
  return truth(yes
    ? `Proiecția segmentului $${n} = ${l}${cm}$ pe un plan paralel cu el are lungimea de $${l}${cm}$.`
    : `Proiecția segmentului $${n} = ${l}${cm}$ pe orice plan este un segment congruent cu el.`,
    yes, yes ? 'Segmentul și proiecția sunt laturi opuse ale unui dreptunghi.' : 'Dacă segmentul face cu planul un unghi $u$, proiecția are lungimea $AB \\cos u$, deci poate fi mai scurtă.',
    () => (yes ? near(dist(proj([0, 0, 2], O0, X, Y), proj([l, 0, 2], O0, X, Y)), l) : dist(proj(O0, O0, X, Y), proj([l / 2, 0, l], O0, X, Y)) < l))
}

/** p. 177, G4, 2d */
export function cmG4AxialSections(rng: Rng): Made {
  const R = int(rng, 5, 15), r = int(rng, 1, 4), h = int(rng, 2, 20)
  return truth(`Secțiunile axiale ale unui trunchi de con circular drept cu razele de $${R}${cm}$ și $${r}${cm}$ și înălțimea de $${h}${cm}$ sunt trapeze isoscele congruente.`,
    true, `Fiecare are bazele de $${2 * R}${cm}$ și $${2 * r}${cm}$, înălțimea $${h}${cm}$ și laturile neparalele egale cu generatoarea.`,
    () => [0, 1, 2].every((i) => near(dist([R * Math.cos(i), R * Math.sin(i), 0], [r * Math.cos(i), r * Math.sin(i), h]), Math.hypot(R - r, h))))
}

/** p. 177, G4, 3 */
export function cmG4Tetrahedron(rng: Rng): Made {
  const a = int(rng, 2, 30)
  const at = (deg: number): P => [(a / Math.sqrt(3)) * Math.cos((deg * Math.PI) / 180), (a / Math.sqrt(3)) * Math.sin((deg * Math.PI) / 180), 0]
  const B = at(0), C = at(120), D = at(240), A: P = [0, 0, a * Math.sqrt(2 / 3)]
  return {
    text: stmt(`Fie $ABCD$ un tetraedru regulat cu muchia de $${a}${cm}$.`, 'Determinați distanța de la punctul $A$ la planul $(BCD)$.', 'Determinați tangenta unghiului format de dreapta $AB$ cu planul $(BCD)$.'),
    solution: sol(
      `Proiecția lui $A$ este centrul $G$ al bazei, cu $BG = ${rt(3, 1, a, 3)}${cm}$, deci $AG = \\sqrt{AB^2 - BG^2} = ${rt(6, 1, a, 3)}${cm}$.`,
      'Unghiul este $\\angle ABG$: $\\operatorname{tg} = \\dfrac{AG}{BG} = \\sqrt{2}$.'),
    noFig: true,
    verify: () => all(near(dist(A, B), a), near(dist(C, D), a), near(toPlane(A, B, C, D), (a * Math.sqrt(6)) / 3), near(sinLP(A, B, B, C, D) / cosLP(A, B, B, C, D), Math.SQRT2)),
  }
}

/** p. 178, G4, 4 */
export function cmG4ConeFrustum(rng: Rng): Made {
  const R = 2 * int(rng, 1, 12), r = R / 2, h = (R * Math.sqrt(3)) / 2
  const at = (rad: number, deg: number, z: number): P => [rad * Math.cos((deg * Math.PI) / 180), rad * Math.sin((deg * Math.PI) / 180), z]
  const O: P = [0, 0, 0], O1: P = [0, 0, h]
  const A = at(R, 180, 0), B = at(R, 270, 0), C = at(R, 0, 0), D = at(R, 90, 0)
  const A1 = at(r, 180, h), B1 = at(r, 270, h), C1 = at(r, 0, h), D1 = at(r, 90, h)
  const down = (p: P) => proj(p, A, B, C)
  return {
    text: stmt(`Desenați un trunchi de con circular drept cu generatoarele $AA'$, $BB'$, $CC'$, $DD'$, astfel încât $ABCD$ este pătrat înscris în cercul de rază $${R}${cm}$ al bazei mari. Se știe că $AC = 2AA'$ și $\\angle(AA', (ABC)) = 60^\\circ$.`,
      "Arătați că $(ACC') \\perp (BDD')$.", "Calculați $\\text{pr}_{(ABC)} AA'$.", "Calculați aria proiecției triunghiului $A'B'C'$ pe planul $(ABC)$.", "Calculați aria proiecției triunghiului $A'BD$ pe planul $(ABC)$.", "Calculați $\\operatorname{tg}(\\angle(AD', (ABC)))$.", "Calculați $\\cos(\\angle(AD', (ACC')))$."),
    solution: sol(
      "$BD \\perp AC$ și $BD \\perp OO'$, deci $BD \\perp (ACC')$, iar $BD \\subset (BDD')$.",
      `$AA' = \\dfrac{AC}{2} = ${R}${cm}$, deci proiecția are $AA' \\cos 60^\\circ = ${r}${cm}$. Atunci raza mică este $${r}${cm}$ și $h = ${rt(3, 1, R, 2)}${cm}$.`,
      `Proiecția este un triunghi dreptunghic isoscel înscris în cercul de rază $${r}${cm}$: aria este $${r}^2 = ${r * r}${cm2}$.`,
      `$A'$ se proiectează în $E$ pe $OA$, cu $OE = ${r}${cm}$: $\\mathcal{A}_{EBD} = \\dfrac{BD \\cdot OE}{2} = ${R * r}${cm2}$.`,
      `$D'$ se proiectează în $F$ pe $OD$, $OF = ${r}${cm}$, $AF = ${rt(5, 1, R, 2)}${cm}$: $\\operatorname{tg} = \\dfrac{D'F}{AF} = ${rt(15, 1, 1, 5)}$.`,
      `$d(D', (ACC')) = ${r}${cm}$ și $AD' = ${rt(2, 1, R)}${cm}$, deci $\\sin = ${rt(2, 1, 1, 4)}$ și $\\cos = ${rt(14, 1, 1, 4)}$.`),
    noFig: true,
    verify: () => all(near(dist(A, A1), R), near(sinLP(A, A1, A, B, C), Math.sqrt(3) / 2), near(cosPP(A, C, O1, B, D, O1), 0), near(dist(A, down(A1)), r),
      near(area(down(A1), down(B1), down(C1)), r * r), near(area(down(A1), B, D), R * r), near(sinLP(A, D1, A, B, C) / cosLP(A, D1, A, B, C), Math.sqrt(15) / 5),
      near(cosLP(A, D1, A, C, C1), Math.sqrt(14) / 4), near(dist(O, D), R)),
  }
}

// ================= pp. 189–190: dihedral angles =================

/** p. 189, test 1, 1 */
export function cmCubeDihedral(rng: Rng): Made {
  const a = int(rng, 2, 30)
  const p = box(a, a, a) as Record<string, P>
  const O = mid(p.B, p["C'"])
  return {
    text: stmt(`În figură este un cub $ABCDA'B'C'D'$ cu $AB = ${a}${cm}$. Punctul $O$ este centrul feței $BCC'B'$.`,
      "Demonstrați că $OD \\perp BC'$.", "Precizați $\\angle((ABC'), (ABC))$.", "Determinați $\\operatorname{tg}(\\angle((BC'D), (A'B'C')))$.", "Calculați $\\cos(\\angle((BC'D), (CDD')))$."),
    solution: sol(
      "$DC \\perp (BCC')$ și $OC \\perp BC'$ (diagonalele pătratului), deci, din T3P, $OD \\perp BC'$.",
      "Muchia comună este $AB$, iar $BC \\perp AB$ și $BC' \\perp AB$: unghiul este $\\angle CBC' = 45^\\circ$.",
      `$(A'B'C') \\parallel (ABC)$. Fie $E$ mijlocul lui $BD$: $C'E \\perp BD$, $CE \\perp BD$, deci $\\operatorname{tg} \\angle C'EC = \\dfrac{CC'}{CE} = \\sqrt{2}$.`,
      `Proiecția triunghiului $BC'D$ pe $(CDD')$ este $CC'D$: $\\cos = \\dfrac{\\mathcal{A}_{CC'D}}{\\mathcal{A}_{BC'D}} = ${rt(3, 1, 1, 3)}$.`),
    fig: solidSketch(box(10, 10, 10), BOX, 150),
    verify: () => all(perp(O, p.D, p.B, p["C'"]), near(cosPP(p.A, p.B, p["C'"], p.A, p.B, p.C), Math.SQRT1_2),
      near(cosPP(p.B, p["C'"], p.D, p["A'"], p["B'"], p["C'"]), 1 / Math.sqrt(3)), near(cosPP(p.B, p["C'"], p.D, p.C, p.D, p["D'"]), 1 / Math.sqrt(3))),
  }
}

/** p. 189, test 1, 2 */
export function cmCylinderDihedral(rng: Rng): Made {
  const s = 2 * int(rng, 1, 9), [mn, md] = pick(rng, [[1, 1], [1, 1], [1, 2], [2, 1], [3, 2]])
  const h = (s * mn) / md
  const F: P = [0, 0, 0], A: P = [(s * Math.sqrt(3)) / 2, 0, 0], D: P = [-s / (2 * Math.sqrt(3)), 0, 0], B: P = [0, s / 2, 0], C: P = [0, -s / 2, 0]
  const up = (p: P): P => [p[0], p[1], h]
  const O: P = mid(A, D)
  const N = foot(up(B), up(A), B), M = foot(A, up(B), D)
  const m = mn / md
  // sin² of the angle between (A'BC) and (D'BC): 64m² / ((3 + 4m²)(1 + 12m²))
  const sn = 64 * mn * mn * md * md, sd = (3 * md * md + 4 * mn * mn) * (md * md + 12 * mn * mn)
  return {
    text: stmt(`Triunghiul echilateral $ABC$ este înscris în cercul de centru $O$ al unei baze a unui cilindru circular drept, iar $D$ este punctul diametral opus lui $A$. $AA'$, $BB'$, $CC'$, $DD'$ sunt generatoare, iar $M \\in B'D$ și $N \\in A'B$ astfel încât $AM \\perp B'D$ și $B'N \\perp A'B$. Se știe că $AB = ${s}${cm}$ și $OO' = ${h}${cm}$.`,
      "Arătați că $BM \\perp B'D$.", "Arătați că $D'N \\perp A'B$.", "Calculați $\\operatorname{tg}(\\angle((O'BD), (ABC)))$.", "Calculați $\\sin(\\angle((ABA'), (ACA')))$.", "Calculați $\\sin(\\angle((A'BC), (D'BC)))$."),
    solution: sol(
      "$\\angle ABD = 90^\\circ$ și $AB \\perp BB'$, deci $AB \\perp (BDD')$ și $AB \\perp B'D$. Cu $AM \\perp B'D$: $B'D \\perp (ABM)$, deci $BM \\perp B'D$.",
      "$B'D' \\perp A'B'$ și $B'D' \\perp BB'$, deci $B'D' \\perp (ABB')$ și $B'D' \\perp A'B$. Cu $B'N \\perp A'B$: $A'B \\perp (B'D'N)$, deci $D'N \\perp A'B$.",
      `Fie $E$ mijlocul lui $BD$: $OE \\perp BD$, $OE = \\dfrac{AB}{2} = ${s / 2}${cm}$, deci $\\operatorname{tg} = \\dfrac{OO'}{OE} = ${frac(2 * h, s)}$.`,
      `Muchia comună este $AA'$, iar unghiul plan este $\\angle BAC = 60^\\circ$: $\\sin = ${rt(3, 1, 1, 2)}$.`,
      `Fie $F$ mijlocul lui $BC$: $A'F \\perp BC$ și $D'F \\perp BC$, cu $AF = ${rt(3, 1, s, 2)}${cm}$, $FD = ${rt(3, 1, s, 6)}${cm}$, $A'F = ${rt(4 * h * h + 3 * s * s, 4)}${cm}$, $D'F = ${rt(12 * h * h + s * s, 12)}${cm}$. Din aria triunghiului $A'FD'$, care este $\\dfrac{AD \\cdot OO'}{2}$, cu $AD = ${rt(3, 1, 2 * s, 3)}${cm}$, rezultă $\\sin \\angle A'FD' = \\dfrac{AD \\cdot OO'}{A'F \\cdot D'F} = ${rt(sn, sd)}$.`),
    noFig: true,
    verify: () => all(near(dist(A, B), s), near(dist(O, B), dist(O, A)), perp(B, M, up(B), D), perp(up(D), N, up(A), B), perp(up(B), N, up(A), B),
      near(Math.sqrt(1 / cosPP(up(O), B, D, A, B, C) ** 2 - 1), (2 * h) / s), near(cosPP(A, B, up(A), A, C, up(A)), 0.5),
      near(Math.sqrt(1 - cosPP(up(A), B, C, up(D), B, C) ** 2), Math.sqrt(sn / sd)), near(h / s, m), near(dist(F, B), s / 2)),
  }
}

/** p. 189, test 2, 1 */
export function cmPyramidDihedral(rng: Rng): Made {
  const a = 2 * int(rng, 1, 15)
  const A: P = [-a / 2, -a / 2, 0], B: P = [a / 2, -a / 2, 0], C: P = [a / 2, a / 2, 0], D: P = [-a / 2, a / 2, 0]
  const O: P = [0, 0, 0], S: P = [0, 0, a / Math.SQRT2]
  const M = foot(O, S, D), N = mid(S, B), Pt0 = foot(O, M, C)
  const draw: Record<string, P3> = { A: [0, 0, 0], B: [10, 0, 0], C: [10, 10, 0], D: [0, 10, 0], S: [5, 5, 9], O: [5, 5, 0] }
  draw.M = [(draw.S[0] + 0) / 2, (draw.S[1] + 10) / 2, 4.5]
  draw.N = [7.5, 2.5, 4.5]
  draw.P = [(2 * draw.M[0] + 10) / 3, (2 * draw.M[1] + 10) / 3, (2 * draw.M[2]) / 3]
  return {
    text: stmt(`Piramida patrulateră regulată $SABCD$ din figură are $AB = ${a}${cm}$ și $SO = ${rt(2, 1, a, 2)}${cm}$. Fie $M = \\text{pr}_{SD} O$, $P = \\text{pr}_{MC} O$ și $N$ mijlocul muchiei $SB$.`,
      'Calculați $\\angle((AMC), (ANC))$.', 'Arătați că $ON \\perp (AMC)$.', 'Arătați că $NP \\perp MC$.', 'Calculați aria proiecției triunghiului $AMC$ pe planul $(ABC)$.', 'Calculați $\\cos(\\angle((ABM), (SAC)))$.'),
    solution: sol(
      "$SO = OD$, deci $M$ este mijlocul lui $SD$. $OM \\perp AC$ și $ON \\perp AC$, iar $\\angle SON = \\angle SOM = 45^\\circ$, deci unghiul este $\\angle MON = 90^\\circ$.",
      '$ON \\perp OM$ și $ON \\perp AC$, deci $ON \\perp (AMC)$.',
      '$ON \\perp (AMC)$ și $OP \\perp MC$, deci, din T3P, $NP \\perp MC$.',
      `$M$ se proiectează în mijlocul lui $OD$: $\\mathcal{A} = \\dfrac{AC \\cdot \\frac{OD}{2}}{2} = ${(a * a) / 4}${cm2}$.`,
      `Fie $Q$ mijlocul lui $SO$. Proiecția triunghiului $ABM$ pe $(SAC)$ are vârful $B$ în $O$ și $M$ în $Q$, adică este $AOQ$: $\\cos = \\dfrac{\\mathcal{A}_{AOQ}}{\\mathcal{A}_{ABM}} = ${rt(11, 1, 1, 11)}$.`),
    fig: solidSketch(draw, 'A-B-C-D A-B-S B-C-S C-D-S D-A-S', 160, { seg: 'S-O O-M O-N O-P A-M M-C A-C B-D N-P', dot: 'O M N P' }),
    verify: () => all(near(dist(S, A), a), near(dot(sub(M, mid(A, C)), sub(N, mid(A, C))), 0), perpPlane(O, N, A, M, C), perp(N, Pt0, M, C),
      near(area(A, proj(M, A, B, C), C), (a * a) / 4), near(cosPP(A, B, M, S, A, C), 1 / Math.sqrt(11))),
  }
}

/** p. 189, test 2, 2 */
export function cmConeFrustumDihedral(rng: Rng): Made {
  const R = 4 * int(rng, 1, 5), r = R / 2, t = int(rng, 1, 4)
  const h = (t * R * Math.sqrt(3)) / 4
  const at = (rad: number, deg: number, z: number): P => [rad * Math.cos((deg * Math.PI) / 180), rad * Math.sin((deg * Math.PI) / 180), z]
  const O: P = [0, 0, 0], O1: P = [0, 0, h]
  const A = at(R, 180, 0), B = at(R, 120, 0), C = at(R, 60, 0), D = at(R, 0, 0)
  const B1 = at(r, 120, h), C1 = at(r, 60, h), D1 = at(r, 0, h)
  const M = add(A, sub(C, A), dot(cross(sub(O, A), sub(B, O)), cross(sub(C, A), sub(B, O))) / dot(cross(sub(C, A), sub(B, O)), cross(sub(C, A), sub(B, O))))
  return {
    text: stmt(`Un trunchi de con circular drept are bazele de centre $O$ și $O'$, cu razele de $${R}${cm}$ și $${r}${cm}$, și generatoarele $AA'$, $BB'$, $CC'$, $DD'$, astfel încât $ABCD$ este un trapez înscris în cercul mare, cu $AB = BC = CD$, $AD$ diametru, $\\{M\\} = AC \\cap OB$ și $OO' = ${rt(3, 1, t * R, 4)}${cm}$.`,
      "Arătați că $O'M \\perp AC$.", "Arătați că $B'C \\perp O'B'$.", "Calculați $\\operatorname{tg}(\\angle((CDD'), (ABC)))$.", "Calculați $\\cos(\\angle((BCC'), (ADD')))$."),
    solution: sol(
      "$B$ este mijlocul arcului $AC$, deci $OM \\perp AC$. Cum $O'O \\perp (ABC)$, din T3P rezultă $O'M \\perp AC$.",
      `$\\angle AOB = 60^\\circ$, deci $OM = \\dfrac{R}{2} = ${r}${cm}$, adică $M$ este proiecția lui $B'$. Cum $MC \\perp OB$ și $B'M \\perp OB$, rezultă $OB \\perp (B'MC)$, deci $O'B' \\perp B'C$ ($O'B' \\parallel OB$).`,
      `Fie $E$, $E'$ mijloacele lui $CD$, $C'D'$: $OE = ${rt(3, 1, R, 2)}${cm}$, $O'E' = ${rt(3, 1, r, 2)}${cm}$, deci $\\operatorname{tg} = \\dfrac{OO'}{OE - O'E'} = ${t}$.`,
      `$(ADD')$ este planul vertical prin $AD$, iar $BC \\parallel AD$. Unghiul plan are $\\cos = \\dfrac{h}{\\sqrt{h^2 + (OE - O'E')^2}} = ${rt(t * t, t * t + 1)}$.`),
    noFig: true,
    verify: () => all(near(dist(A, B), R), near(dist(C, D), R), perp(O1, M, A, C), perp(B1, C, O1, B1), near(dist(O, M), r),
      near(Math.sqrt(1 / cosPP(C, D, D1, A, B, C) ** 2 - 1), t), near(cosPP(B, C, C1, A, D, D1), t / Math.sqrt(t * t + 1)), near(dist(B1, C1), r)),
  }
}

/** p. 190, test 3, 1 */
export function cmPrismDihedral(rng: Rng): Made {
  const a = 4 * int(rng, 1, 6), [mn, md] = pick(rng, [[1, 1], [1, 1], [1, 2], [3, 2], [2, 3]])
  const g = (a * Math.sqrt(3)) / 2, h = (g * mn) / md
  const A: P = [0, 0, 0], B: P = [a / 2, -g, 0], C: P = [a, 0, 0]
  const up = (p: P): P => [p[0], p[1], h]
  const M = mid(B, up(B)), N = mid(C, up(C)), Q = mid(A, up(A))
  const hTex = rt(3 * mn * mn * a * a, 4 * md * md)
  const c2: [number, number] = [md * md, md * md + mn * mn]
  const cn = 4 * md * md - mn * mn, cd = 4 * md * md + mn * mn
  // area = a²√3(4 − m²) / (8√(4 + m²)), with m = mn/md
  const area2: [number, number] = [3 * a * a * a * a * cn * cn, 64 * md * md * cd]
  return {
    text: stmt(`În figură este o prismă triunghiulară regulată $ABCA'B'C'$ cu $AB = ${a}${cm}$ și $AA' = ${hTex}${cm}$. Punctele $M$, $N$ și $P$ sunt mijloacele muchiilor $BB'$, $CC'$ și $AA'$. Calculați:`,
      "$\\cos(\\angle((A'BC), (ABC)))$;", "aria proiecției triunghiului $A'BC$ pe planul $(ABC)$;", "$\\cos(\\angle((A'MN), (AMN)))$;", "$\\cos(\\angle((PBC), (PB'C')))$;", "aria proiecției triunghiului $AMN$ pe planul $(A'MN)$."),
    solution: sol(
      `Fie $E$ mijlocul lui $BC$: $AE = ${rt(3, 1, a, 2)}${cm}$, iar unghiul este $\\angle A'EA$: $\\cos = \\dfrac{AE}{A'E} = ${rt(...c2)}$.`,
      `Proiecția este triunghiul $ABC$: $\\mathcal{A} = ${rt(3, 1, a * a, 4)}${cm2}$.`,
      `Fie $T$ mijlocul lui $MN$: $AT = A'T = ${rt(3 * a * a * cd, 16 * md * md)}${cm}$, iar unghiul este $\\angle ATA'$. Înălțimea din $A$ pe $A'T$ este $\\dfrac{AA' \\cdot AE}{A'T}$, deci $\\sin = \\dfrac{AA' \\cdot AE}{AT^2} = ${frac(4 * mn * md, cd)}$ și $\\cos = \\sqrt{1 - \\sin^2} = ${frac(cn, cd)}$.`,
      `$(PBC) \\parallel (A'MN)$ și $(PB'C') \\parallel (AMN)$, deci unghiul este același: $\\cos = ${frac(cn, cd)}$.`,
      `$\\mathcal{A}_{AMN} = \\dfrac{MN \\cdot AT}{2}$, iar proiecția are aria $\\mathcal{A}_{AMN} \\cdot ${frac(cn, cd)} = ${rt(...area2)}${cm2}$.`),
    fig: solidSketch(prism3(10, 9), PRISM3, 140),
    verify: () => all(near(cosPP(up(A), B, C, A, B, C), Math.sqrt(c2[0] / c2[1])), near(area(proj(up(A), A, B, C), B, C), (a * a * Math.sqrt(3)) / 4),
      near(cosPP(up(A), M, N, A, M, N), cn / cd), near(cosPP(Q, B, C, Q, up(B), up(C)), cn / cd),
      near(area(proj(A, up(A), M, N), M, N), Math.sqrt(area2[0] / area2[1]))),
  }
}

/** p. 190, test 3, 2 */
export function cmRhombusDihedral(rng: Rng): Made {
  const a = 4 * int(rng, 1, 8), kind = pick(rng, [0, 0, 1, 2])
  const [un, ud] = [[1, 1], [3, 1], [1, 3]][kind]
  const m = (a / 2) * Math.sqrt(un / ud), ang = [45, 60, 30][kind]
  const g = (a * Math.sqrt(3)) / 2
  const O: P = [0, 0, 0], B: P = [a / 2, 0, 0], D: P = [-a / 2, 0, 0], A: P = [0, g, 0], C: P = [0, -g, 0], M: P = [-a / 2, 0, m]
  // the area a²√3/4 times the cosine of the angle
  const area2: [number, number] = [3 * a * a * a * a * ud, 16 * (ud + un)]
  const sin2: [number, number] = [3 * (4 * ud + un), 4 * (3 * ud + un)]
  return {
    text: stmt(`$ABCD$ este un romb cu centrul în $O$, iar $MD \\perp (ABC)$. Se știe că $AB = BD = ${a}${cm}$ și $MD = ${rt(a * a * un, 4 * ud)}${cm}$.`,
      'Arătați că $OM \\perp AC$.', 'Aflați $\\angle((AMC), (ABC))$.', 'Aflați aria proiecției triunghiului $ABC$ pe planul $(AMC)$.', 'Calculați $\\sin(\\angle((ABM), (BDM)))$.'),
    solution: sol(
      '$MD \\perp (ABC)$ și $DO \\perp AC$, deci, din T3P, $MO \\perp AC$.',
      `Unghiul plan este $\\angle MOD$, cu $\\operatorname{tg} = \\dfrac{MD}{OD} = ${rt(un, ud)}$, deci $${ang}^\\circ$.`,
      `$\\mathcal{A}_{ABC} = ${rt(3, 1, a * a, 4)}${cm2}$, iar proiecția are aria $\\mathcal{A}_{ABC} \\cdot \\cos ${ang}^\\circ = ${rt(...area2)}${cm2}$.`,
      `$AO \\perp (BDM)$, iar cu $N = \\text{pr}_{BM} A$ avem $\\angle ANO$, unghiul plan: $\\sin = \\dfrac{AO}{AN} = ${rt(...sin2)}$.`),
    noFig: true,
    verify: () => all(near(dist(A, B), a), perp(O, M, A, C), near(cosPP(A, M, C, A, B, C), Math.cos((ang * Math.PI) / 180)),
      near(area(proj(A, A, M, C), proj(B, A, M, C), proj(C, A, M, C)), Math.sqrt(area2[0] / area2[1])),
      near(Math.sqrt(1 - cosPP(A, B, M, B, D, M) ** 2), Math.sqrt(sin2[0] / sin2[1])), near(toPlane(A, B, D, M), dist(A, O))),
  }
}

/** p. 190, test 4, 1 */
export function cmConeThreeGenerators(rng: Rng): Made {
  const g = int(rng, 2, 40)
  const V: P = [0, 0, 0], A: P = [g, 0, 0], B: P = [0, g, 0], C: P = [0, 0, g]
  const O: P = [g / 3, g / 3, g / 3], N = mid(A, B)
  // drawing: the base circle of radius 10 in space
  const at = (deg: number, z = 0): P3 => [10 * Math.cos((deg * Math.PI) / 180), 10 * Math.sin((deg * Math.PI) / 180), z]
  const fig = spaceSketch({ A: at(180), B: at(300), C: at(60), M: at(240), N: [-2.5, -4.33, 0], O: [0, 0, 0], V: [0, 0, 16] }, {
    s: 'V-A V-B', d: 'V-C A-B C-M A-M M-B V-O V-N', dot: 'O N', l: { V: 'n', M: 's' },
  }, [0, 0.35])
  const rx = 10 * ((fig.p.O[0] - fig.p.A[0]) / 10)
  fig.e = [{ at: 'O', rx, ry: rx * 0.35, back: true }]
  fig.h = Math.ceil(fig.h + rx * 0.35)
  return {
    text: stmt(`În figură este un con circular drept de vârf $V$, în care $VA$, $VB$, $VC$ sunt generatoare de $${g}${cm}$, perpendiculare două câte două. $M$ este mijlocul arcului mic $AB$, iar $\\{N\\} = CM \\cap AB$.`,
      'Arătați că $VN \\perp CV$ și $VN \\perp AB$.', 'Calculați $\\cos(\\angle((VAB), (ABC)))$.', 'Aflați $\\angle((VOM), (VBN))$.', 'Aflați $\\angle((VMC), (VBC))$.'),
    solution: sol(
      '$VC \\perp (VAB)$, deci $VC \\perp VN$. $CM$ este diametru, iar $N$ este mijlocul lui $AB$ și $VA = VB$, deci $VN \\perp AB$.',
      `$ABC$ este echilateral cu latura $${rt(2, 1, g)}${cm}$, iar unghiul este $\\angle VNO$: $\\cos = \\dfrac{ON}{VN} = ${rt(3, 1, 1, 3)}$.`,
      '$(VOM)$ este planul $(VCM)$, $(VBN)$ este $(VAB)$. $AB \\perp (VCM)$, deci planele sunt perpendiculare: $90^\\circ$.',
      'Muchia comună este $VC$, iar $VN \\perp VC$ și $VB \\perp VC$: unghiul este $\\angle NVB = 45^\\circ$.'),
    fig,
    verify: () => all(perp(V, N, V, C), perp(V, N, A, B), near(cosPP(V, A, B, A, B, C), 1 / Math.sqrt(3)), near(cosPP(V, C, N, V, A, B), 0),
      near(cosPP(V, C, N, V, B, C), Math.SQRT1_2), near(dist(O, A), dist(O, C))),
  }
}

/** p. 190, test 4, 2 */
export function cmHexagonDihedral(rng: Rng): Made {
  const s = 2 * int(rng, 1, 12), kind = pick(rng, [0, 0, 1, 2])
  const [un, ud] = [[1, 1], [3, 1], [1, 3]][kind]
  const m = s * Math.sqrt(un / ud)
  const at = (deg: number): P => [s * Math.cos((deg * Math.PI) / 180), s * Math.sin((deg * Math.PI) / 180), 0]
  const [A, B, C, D, E, F] = [180, 240, 300, 0, 60, 120].map(at)
  const M: P = [A[0], A[1], m]
  const c1: [number, number] = [ud, 4 * un + ud], c2: [number, number] = [3 * ud, 4 * un + 3 * ud]
  return {
    text: stmt(`$ABCDEF$ este un hexagon regulat de centru $O$, iar $AM \\perp (ABC)$. Se știe că $AB = ${s}${cm}$ și $AM = ${rt(s * s * un, ud)}${cm}$.`,
      'Arătați că $MF \\perp FD$.', 'Calculați $\\cos(\\angle((MBF), (ABC)))$.', 'Calculați $\\cos(\\angle((MCF), (ABC)))$.', 'Calculați $\\operatorname{tg}(\\angle((MDF), (ABC)))$.', 'Calculați $\\cos(\\angle((MAE), (MAC)))$.'),
    solution: sol(
      '$AD$ este diametru, deci $AF \\perp FD$. Cum $MA \\perp (ABC)$, din T3P, $MF \\perp FD$.',
      `$d(A, BF) = \\dfrac{AB}{2} = ${s / 2}${cm}$: $\\cos = ${rt(...c1)}$.`,
      `$d(A, CF) = ${rt(3, 1, s, 2)}${cm}$ (înălțimea trapezului): $\\cos = ${rt(...c2)}$.`,
      `$AF \\perp DF$, deci $d(A, DF) = AF = ${s}${cm}$ și $\\operatorname{tg} = \\dfrac{AM}{AF} = ${rt(un, ud)}$.`,
      'Muchia comună este $AM$, iar unghiul plan este $\\angle CAE = 60^\\circ$: $\\cos = \\dfrac{1}{2}$.'),
    noFig: true,
    verify: () => all(perp(M, F, F, D), near(cosPP(M, B, F, A, B, C), Math.sqrt(c1[0] / c1[1])), near(cosPP(M, C, F, A, B, C), Math.sqrt(c2[0] / c2[1])),
      near(Math.sqrt(1 / cosPP(M, D, F, A, B, C) ** 2 - 1), Math.sqrt(un / ud)), near(cosPP(M, A, E, M, A, C), 0.5)),
  }
}

// ================= pp. 191–192: sheet G5 =================

/** A cube of edge a named ABCDEFGH (E above A), with O the centre of ABCD. */
const cubeE = (a: number): Record<string, P> => ({
  A: [0, 0, 0], B: [a, 0, 0], C: [a, a, 0], D: [0, a, 0], E: [0, 0, a], F: [a, 0, a], G: [a, a, a], H: [0, a, a], O: [a / 2, a / 2, 0],
})
const g5head = (a: number) => `Se consideră cubul $ABCDEFGH$ cu muchia de $${a}${cm}$ și centrul $O$ al feței $ABCD$ (muchiile laterale sunt $AE$, $BF$, $CG$, $DH$).`
/** Planes given by three vertex letters each, checked by the angle between them. */
function planeItem(rng: Rng, pairs: [string, string][], deg: number, wrong: string[], why: string): Made {
  const a = int(rng, 2, 20), [x, y] = pick(rng, pairs), q = cubeE(a)
  const pl = (n: string) => [q[n[0]], q[n[1]], q[n[2]]] as const
  return choice(rng, `${g5head(a)} Unghiul dintre planele $(${x})$ și $(${y})$ (unghiul plan al diedrului) are măsura de:`,
    `$${deg}^\\circ$`, wrong, why, () => near(cosPP(...pl(x), ...pl(y)), Math.cos((deg * Math.PI) / 180)))
}

/** p. 191, G5, 1a */
export function cmG5Parallel(rng: Rng): Made {
  return planeItem(rng, [['ABC', 'EGH'], ['ABD', 'EFG'], ['ABF', 'DCG'], ['ADE', 'BCG']], 0, ['$45^\\circ$', '$15^\\circ$', '$90^\\circ$'], 'Sunt plane paralele (fețe opuse ale cubului).')
}

/** p. 191, G5, 1b */
export function cmG5Diagonal(rng: Rng): Made {
  const a = int(rng, 2, 20), [x, y] = pick(rng, [['AGC', 'HFD'], ['ACE', 'BDH'], ['ACG', 'BFH'], ['AEG', 'BDF']]), q = cubeE(a)
  return choice(rng, `${g5head(a)} Planele $(${x})$ și $(${y})$ sunt:`, 'perpendiculare', ['paralele', 'identice'],
    'Sunt cele două plane diagonale $(ACGE)$ și $(BDHF)$: $BD \\perp AC$ și $BD \\perp AE$.',
    () => cosPP(q[x[0]], q[x[1]], q[x[2]], q[y[0]], q[y[1]], q[y[2]]) < 1e-9)
}

/** p. 191, G5, 1c */
export function cmG5Slant(rng: Rng): Made {
  return planeItem(rng, [['GFA', 'BCD'], ['ADG', 'ABC'], ['ABG', 'ACD'], ['BCH', 'ABD']], 45, ['$30^\\circ$', '$60^\\circ$', '$90^\\circ$'], 'Planul diagonal taie două fețe după diagonale și face cu baza un unghi de $45^\\circ$.')
}

/** p. 191, G5, 1d */
export function cmG5Vertical(rng: Rng): Made {
  return planeItem(rng, [['GEC', 'BAD'], ['ACG', 'ABD'], ['BDH', 'ABC'], ['EGA', 'BCD']], 90, ['$15^\\circ$', '$45^\\circ$', '$0^\\circ$'], 'Planul conține o muchie laterală, perpendiculară pe bază.')
}

/** p. 191, G5, 1e */
export function cmG5Lines(rng: Rng): Made {
  const a = int(rng, 2, 20), q = cubeE(a)
  const [l1, l2] = pick(rng, [['EC', 'OG'], ['CE', 'GO']])
  return choice(rng, `${g5head(a)} Dreptele $${l1}$ și $${l2}$ sunt:`, 'perpendiculare', ['paralele', 'necoplanare'],
    `Amândouă sunt în dreptunghiul $ACGE$, cu $AC = ${rt(2, 1, a)}${cm}$ și $AE = ${a}${cm}$; $\\operatorname{tg} \\angle ACE = \\operatorname{tg} \\angle CGO = ${rt(2, 1, 1, 2)}$, deci dreptele formează un unghi de $90^\\circ$.`,
    () => perp(q.E, q.C, q.O, q.G) && toPlane(q.O, q.E, q.C, q.G) < 1e-9)
}

/** p. 191, G5, 2 */
export function cmG5Pyramid(rng: Rng): Made {
  // [VA, AB/2, apothem]
  const [l, x, ap] = pick(rng, [[10, 6, 8], [5, 3, 4], [13, 5, 12], [13, 12, 5], [17, 8, 15], [25, 7, 24], [25, 15, 20], [15, 9, 12], [20, 12, 16], [26, 10, 24], [29, 20, 21], [17, 15, 8]].filter((t) => t[2] * t[2] * 3 > t[1] * t[1]))
  const a = 2 * x
  const R = a / Math.sqrt(3), h = Math.sqrt(l * l - R * R)
  const at = (deg: number): P => [R * Math.cos((deg * Math.PI) / 180), R * Math.sin((deg * Math.PI) / 180), 0]
  const A = at(90), B = at(210), C = at(330), V: P = [0, 0, h]
  const Mp = proj(A, V, B, C)
  const sin: [number, number] = [3 * ap * ap - x * x, 3 * ap * ap]
  const cosL = [2 * ap * ap - l * l, 2 * ap * ap]
  return {
    text: stmt(`Fie $VABC$ o piramidă triunghiulară regulată de vârf $V$, cu $VA = ${l}${cm}$ și $AB = ${a}${cm}$.`,
      'Determinați sinusul unghiului plan al diedrului format de planele $(VBC)$ și $(ABC)$.',
      'Determinați o funcție trigonometrică a unghiului plan al diedrului format de două fețe laterale.',
      'Dacă $M$ este proiecția punctului $A$ pe planul $(VBC)$, arătați că $VM \\perp BC$.'),
    solution: sol(
      `Fie $N$ mijlocul lui $BC$: $VN = \\sqrt{VA^2 - BN^2} = ${ap}${cm}$, $VO = \\sqrt{VA^2 - AO^2} = ${rt(3 * l * l - a * a, 3)}${cm}$, deci $\\sin = \\dfrac{VO}{VN} = ${rt(...sin)}$.`,
      `Fie $H$ piciorul perpendicularei din $B$ pe $VA$: $BH = \\dfrac{AB \\cdot ${ap}}{VA} = ${frac(a * ap, l)}${cm}$, la fel $CH$. $\\cos \\angle BHC = \\dfrac{2BH^2 - BC^2}{2BH^2} = ${frac(cosL[0], cosL[1])}$.`,
      '$BC \\perp AN$ și $BC \\perp VN$, deci $BC \\perp (VAN)$. Perpendiculara $AM$ pe $(VBC)$ are piciorul pe $VN$, deci $VM \\perp BC$.'),
    noFig: true,
    verify: () => {
      const H = foot(B, V, A)
      return all(near(dist(V, A), l), near(dist(A, B), a), near(Math.sqrt(1 - cosPP(V, B, C, A, B, C) ** 2), Math.sqrt(sin[0] / sin[1])),
        near(dot(sub(B, H), sub(C, H)) / (dist(B, H) * dist(C, H)), cosL[0] / cosL[1]), perp(V, Mp, B, C))
    },
  }
}

/** p. 192, G5, 3 */
export function cmG5Prism(rng: Rng): Made {
  // [AB, AD, BD]
  const [a, h, bd] = pick(rng, [[16, 12, 20], [12, 16, 20], [8, 6, 10], [6, 8, 10], [24, 10, 26], [10, 24, 26], [12, 5, 13], [12, 9, 15], [24, 18, 30], [30, 16, 34], [4, 3, 5]])
  const A: P = [0, 0, 0], B: P = [a, 0, 0], C: P = [a / 2, (a * Math.sqrt(3)) / 2, 0]
  const up = (p: P): P => [p[0], p[1], h]
  const D = up(A), E = up(B), F = up(C)
  const c2: [number, number] = [3 * a * a, 4 * h * h + 3 * a * a]
  const ar: [number, number] = [3 * a * a * a * a * c2[0], 16 * c2[1]]
  return {
    text: stmt(`Fie prisma triunghiulară regulată $ABCDEF$ (bazele $ABC$ și $DEF$, muchiile laterale $AD$, $BE$, $CF$), cu $AB = ${a}${cm}$ și $BD = ${bd}${cm}$.`,
      'Găsiți două perechi de plane perpendiculare.', 'Determinați cosinusul unghiului plan al diedrului format de planele $(ABC)$ și $(DBC)$.',
      'Determinați cosinusul unghiului plan al diedrului format de planele $(ABE)$ și $(DFC)$.', 'Calculați aria proiecției triunghiului $DEF$ pe planul $(BCD)$.'),
    solution: sol(
      'De exemplu, $(ABE) \\perp (ABC)$ și $(BCF) \\perp (DEF)$ (fețele laterale sunt perpendiculare pe baze).',
      `$AD = \\sqrt{BD^2 - AB^2} = ${h}${cm}$. Cu $N$ mijlocul lui $BC$: $AN = ${rt(3, 1, a, 2)}${cm}$, $DN = ${rt(4 * h * h + 3 * a * a, 4)}${cm}$, deci $\\cos = \\dfrac{AN}{DN} = ${rt(...c2)}$.`,
      'Planele sunt fețele $ABED$ și $ACFD$, cu muchia $AD$: unghiul plan este $\\angle BAC = 60^\\circ$, deci $\\cos = \\dfrac{1}{2}$.',
      `$(DEF) \\parallel (ABC)$, deci aria este $\\mathcal{A}_{DEF} \\cdot \\cos \\angle((ABC), (DBC)) = ${rt(...ar)}${cm2}$.`),
    noFig: true,
    verify: () => all(near(dist(B, D), bd), near(cosPP(A, B, E, A, B, C), 0), near(cosPP(B, C, F, D, E, F), 0), near(cosPP(A, B, C, D, B, C), Math.sqrt(c2[0] / c2[1])),
      near(cosPP(A, B, E, D, F, C), 0.5), near(area(proj(D, B, C, D), proj(E, B, C, D), proj(F, B, C, D)), Math.sqrt(ar[0] / ar[1]))),
  }
}

const k = (id: string, joins: string, l1: Kind8['forms'][1], l2: Kind8['forms'][1], l3: Kind8['forms'][1]): Kind8 => ({
  id: `viii-cm26-${id}`, label: '', topic: 'Geometrie', joins, forms: { 1: l1, 2: l2, 3: l3 },
})

export const KINDS: Kind8[] = [
  k('perp', 'viii-cm-perp-line',
    [cmG3OneLine, cmG3TwoLines, cmG3Infinity, cmG3LinesThrough, cmG3PlanesThrough],
    [cmPrismPerpendiculars, cmFrustumPerpendiculars, cmCuboidDiagonals, cmConeFrustumPerpendiculars, cmSquarePerpendiculars, cmG3Cube],
    [cmCornerTetrahedron]),
  k('hpyr', 'viii-cm-height-pyramid', [cmG3Height, cmFillHeights], [], []),
  k('hprism', 'viii-cm-height-prism', [cmG3CuboidEdges, cmG3PrismHeight, cmG3Generators, cmG3CubeDiagonal], [], []),
  k('hfrustum', 'viii-cm-height-frustum', [cmG3CentresSegment, cmG3Collinear, cmG3FrustumEdges], [cmFrustumLengths], []),
  k('planes', 'viii-cm-perp-planes', [cmG4PlanesPerp, cmG4PlaneContaining, cmG4Transitive], [], []),
  k('sections', 'viii-cm-sections', [cmG4AxialSections], [], []),
  k('proj', 'viii-cm-projections',
    [cmG4ApexProjection, cmG4LineProjection, cmG4ParallelSegment, cmG4Congruent],
    [cmCuboidProjections, cmPrismProjections, cmRhombusProjections, cmPrismPrecise],
    [cmCylinderProjections, cmG4ConeFrustum]),
  k('angle', 'viii-cm-line-angle', [cmG4AngleDef], [cmPyramidApothem, cmG4Tetrahedron], [cmTriPyramidAngle, cmFrustumAngles]),
  k('diedral', 'viii-cm-diedral',
    [cmG5Parallel, cmG5Diagonal, cmG5Slant, cmG5Vertical, cmG5Lines],
    [cmCubeDihedral, cmG5Prism],
    [cmCylinderDihedral, cmPyramidDihedral, cmPrismDihedral, cmG5Pyramid]),
  k('threeperp', 'viii-cm-three-perp', [], [cmRhombusDihedral, cmHexagonDihedral], [cmConeFrustumDihedral, cmConeThreeGenerators]),
]
