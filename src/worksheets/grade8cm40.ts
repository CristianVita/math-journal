// Clubul matematicienilor VIII, part II: the chapter tests and the portfolio sheets of geometry, G1 (pp. 79–82),
// G2 (pp. 94–96), G3 (pp. 106–108), G4 (pp. 124–126). A short sheet item is one form (level 1–2), a test problem stays
// whole with its questions (level 2–3). Tests compared with the answers (pp. 142–149); the sheets have none.
// No figure in the book for any of them.
// Book: p. 124, test 2, problem 2 a) asks for the generator of the frustum, but means the cone's (10 cm);
// p. 125, sheet G4, problem 2 b) has two solutions (R = 10, h = 10 or R = 5, h = 20): here the height is said to be
// smaller than the diameter.
import { frac, int, pick, root, rootParts, shuffle, surd, type Rng } from './tex'
import type { Made } from './generators'
import { lines, type Kind8 } from './alg8'

// ---------- writing ----------
const cm = '\\text{ cm}', cm2 = '\\text{ cm}^2', cm3 = '\\text{ cm}^3'
const L = (i: number) => 'abcdefgh'[i]
const stmt = (intro: string, ...q: string[]) => lines(intro, ...q.map((t, i) => `${L(i)}) ${t}`))
const sol = (...s: string[]) => lines(...s.map((t, i) => `**${L(i)})** ${t}`))
const made = (text: string, solution: string, verify: () => boolean): Made => ({ text, solution, verify, noFig: true })
/** k·√n simplified; (k/q)·√n when q is given. */
const s = (k: number, n: number, q = 1) => {
  const [a, m] = rootParts(n)
  return surd(k * a, q, m)
}
const pi = (p: number, q = 1) => (p === q ? '\\pi' : `${frac(p, q)}\\pi`)
const deg = (n: number) => `${n}^\\circ`
const ANG = '\\sphericalangle '

// ---------- coordinates, for the checks ----------
type P = [number, number, number]
const add = (a: P, b: P, k = 1): P => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]]
const sub = (a: P, b: P): P => add(a, b, -1)
const mid = (a: P, b: P): P => along(a, b, 0.5)
const along = (a: P, b: P, t: number): P => add(a, sub(b, a), t)
const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: P, b: P): P => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = (a: P) => Math.sqrt(dot(a, a))
const dist = (a: P, b: P) => len(sub(a, b))
const normal = (a: P, b: P, c: P) => cross(sub(b, a), sub(c, a))
const toLine = (p: P, a: P, b: P) => len(cross(sub(p, a), sub(b, a))) / dist(a, b)
const toPlane = (p: P, a: P, b: P, c: P) => Math.abs(dot(sub(p, a), normal(a, b, c))) / len(normal(a, b, c))
const onto = (p: P, a: P, b: P, c: P): P => {
  const n = normal(a, b, c)
  return add(p, n, -dot(sub(p, a), n) / dot(n, n))
}
const area = (a: P, b: P, c: P) => len(normal(a, b, c)) / 2
const acosDeg = (c: number) => (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI
const angV = (u: P, v: P) => acosDeg(dot(u, v) / (len(u) * len(v)))
/** The angle ABC, and the angle (at most 90°) of two lines, of a line and a plane, of two planes. */
const angle = (a: P, b: P, c: P) => angV(sub(a, b), sub(c, b))
const lines2 = (u: P, v: P) => acosDeg(Math.abs(dot(u, v)) / (len(u) * len(v)))
const linePlane = (u: P, n: P) => 90 - lines2(u, n)
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b))
const all = (...b: boolean[]) => b.every(Boolean)
/** The volume of a solid of revolution with the radius r(x), x from 0 to h (Simpson, exact for cones and frustums). */
const spin = (r: (x: number) => number, h: number, n = 400) => {
  let sum = 0
  for (let i = 0; i <= n; i++) sum += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * Math.PI * r((i * h) / n) ** 2
  return (sum * h) / (3 * n)
}
const ball = (R: number) => spin((x) => Math.sqrt(Math.max(0, R * R - (x - R) ** 2)), 2 * R)

/** Regular square pyramid: A, B, C, D, the apex, the centre of the base. */
const square = (a: number, h: number) => {
  const A: P = [0, 0, 0], B: P = [a, 0, 0], C: P = [a, a, 0], D: P = [0, a, 0], O: P = [a / 2, a / 2, 0], V: P = [a / 2, a / 2, h]
  return { A, B, C, D, O, V }
}
/** Regular triangular pyramid. */
const tri = (a: number, h: number) => {
  const A: P = [0, 0, 0], B: P = [a, 0, 0], C: P = [a / 2, (a * Math.sqrt(3)) / 2, 0]
  const O: P = [a / 2, (a * Math.sqrt(3)) / 6, 0], V: P = [O[0], O[1], h]
  return { A, B, C, O, V }
}
/** Cuboid ABCDA'B'C'D' with AB = x, BC = y, AA' = z. */
const box = (x: number, y: number, z: number) => {
  const A: P = [0, 0, 0], B: P = [x, 0, 0], C: P = [x, y, 0], D: P = [0, y, 0]
  const up = (p: P): P => [p[0], p[1], z]
  return { A, B, C, D, A1: up(A), B1: up(B), C1: up(C), D1: up(D) }
}

// ====================================================================================================
// G1: distances and angles
// ====================================================================================================

/** p. 79, test 1, 1 */
export function cmTestCubeAngles(rng: Rng): Made {
  const a = int(rng, 2, 16)
  const b = box(a, a, a), O = mid(b.A, b.C)
  return made(
    stmt(`Se consideră cubul $ABCDA'B'C'D'$ în care $AB = ${a}${cm}$.`,
      "Calculați lungimea segmentului $AB'$.", "Calculați lungimea diagonalei $AC'$.", "Arătați că $(ABC') \\perp (A'B'C)$.",
      `Determinați măsura unghiului $${ANG}(AB', (ABC))$.`, "Calculați cosinusul unghiului determinat de planele $(A'BD)$ și $(ABD)$."),
    sol(
      `$AB'$ este diagonala unei fețe: $AB' = ${s(a, 2)}${cm}$.`,
      `$AC' = AB\\sqrt{3} = ${s(a, 3)}${cm}$.`,
      "$BC' \\perp B'C$ (diagonalele pătratului $BCC'B'$) și $BC' \\perp A'B'$, deci $BC' \\perp (A'B'C)$. Cum $BC' \\subset (ABC')$, rezultă $(ABC') \\perp (A'B'C)$.",
      `Proiecția lui $AB'$ pe $(ABC)$ este $AB$, deci unghiul este $${ANG}B'AB = ${deg(45)}$.`,
      `Fie $O$ centrul bazei. $AO \\perp BD$ și $A'O \\perp BD$, deci unghiul planelor este $${ANG}A'OA$. $AO = ${s(a, 2, 2)}${cm}$, $A'O = ${s(a, 6, 2)}${cm}$, deci $\\cos(${ANG}A'OA) = \\frac{AO}{A'O} = \\frac{\\sqrt{3}}{3}$.`),
    () => all(near(dist(b.A, b.B1), a * Math.SQRT2), near(dist(b.A, b.C1), a * Math.sqrt(3)),
      near(dot(normal(b.A, b.B, b.C1), normal(b.A1, b.B1, b.C)), 0), near(linePlane(sub(b.B1, b.A), [0, 0, 1]), 45),
      near(dot(sub(b.B, b.D), sub(O, b.A1)), 0), near(Math.cos((lines2(normal(b.A1, b.B, b.D), [0, 0, 1]) * Math.PI) / 180), Math.sqrt(3) / 3)))
}

/** p. 79, test 1, 2 */
export function cmTestConeAxial(rng: Rng): Made {
  const R = int(rng, 2, 16), h = R * Math.sqrt(3)
  const O: P = [0, 0, 0], A: P = [-R, 0, 0], V: P = [0, 0, h]
  return made(
    stmt(`Triunghiul $VAB$ este o secțiune axială a unui con circular drept cu vârful $V$ și centrul bazei $O$. Se știe că $AB = ${2 * R}${cm}$ și $VO = ${s(R, 3)}${cm}$.`,
      'Calculați aria secțiunii axiale a conului.', 'Calculați lungimea generatoarei conului.',
      'Determinați măsura unghiului dintre o generatoare a conului și planul bazei.', 'Calculați distanța de la centrul bazei conului la o generatoare.'),
    sol(
      `$\\mathcal{A} = \\frac{AB \\cdot VO}{2} = ${s(R * R, 3)}${cm2}$.`,
      `$VA = \\sqrt{VO^2 + OA^2} = \\sqrt{${3 * R * R} + ${R * R}} = ${2 * R}${cm}$.`,
      `Unghiul este $${ANG}VAO$, cu $\\cos(${ANG}VAO) = \\frac{AO}{VA} = \\frac{1}{2}$, deci are $${deg(60)}$.`,
      `Distanța este înălțimea din $O$ în triunghiul dreptunghic $VOA$: $\\frac{VO \\cdot OA}{VA} = ${s(R, 3, 2)}${cm}$.`),
    () => all(near(area(V, A, [R, 0, 0]), R * R * Math.sqrt(3)), near(dist(V, A), 2 * R),
      near(linePlane(sub(V, A), [0, 0, 1]), 60), near(toLine(O, V, A), (R * Math.sqrt(3)) / 2)))
}

/** p. 79, test 2, 1 */
export function cmTestPyramidProjections(rng: Rng): Made {
  const m = int(rng, 2, 12), a = 2 * m, h = m * Math.SQRT2
  const { A, B, C, D, O, V } = square(a, h)
  const foot = along(V, C, dot(sub(O, V), sub(C, V)) / dot(sub(C, V), sub(C, V)))
  const Q = mid(V, A)
  return made(
    stmt(`Se consideră piramida patrulateră regulată $SABCD$ în care $AB = ${a}${cm}$, înălțimea $SO = ${s(m, 2)}${cm}$, iar $P$ este proiecția punctului $O$ pe dreapta $SC$.`,
      'Determinați măsura unghiului format de dreapta $SC$ cu planul $(ABC)$.', 'Arătați că $SA \\parallel (PBD)$.',
      'Arătați că $(QBD) \\perp (PBD)$, unde $Q$ este mijlocul segmentului $SA$.',
      'Calculați aria proiecției triunghiului $QBD$ pe planul $(AOD)$.', 'Calculați aria proiecției triunghiului $AOD$ pe planul $(QBD)$.'),
    sol(
      `$OC = \\frac{AC}{2} = ${s(m, 2)}${cm} = SO$, deci $${ANG}(SC, (ABC)) = ${ANG}SCO = ${deg(45)}$.`,
      'Triunghiul $SOC$ este isoscel, deci $P$ este mijlocul lui $SC$. $PO$ este linie mijlocie în $SAC$, deci $PO \\parallel SA$. Cum $PO \\subset (PBD)$, rezultă $SA \\parallel (PBD)$.',
      `$PO \\perp BD$ și $QO \\perp BD$, deci unghiul planelor este $${ANG}QOP$. $SPOQ$ este pătrat ($SA \\perp SC$, $SA = SC$), deci $${ANG}QOP = ${deg(90)}$.`,
      `Proiecția lui $Q$ pe bază este mijlocul $R$ al lui $AO$, deci proiecția este triunghiul $RBD$: $\\mathcal{A} = \\frac{BD \\cdot RO}{2} = ${m * m}${cm2}$.`,
      `$AQ \\perp (QBD)$, deci proiecția triunghiului $AOD$ este triunghiul $QOD$: $\\mathcal{A} = \\frac{QO \\cdot OD}{2} = ${s(m * m, 2, 2)}${cm2}$.`),
    () => {
      const base = (p: P) => onto(p, A, B, C), q = (p: P) => onto(p, Q, B, D)
      return all(near(dot(sub(foot, O), sub(C, V)), 0), near(linePlane(sub(C, V), [0, 0, 1]), 45),
        near(dot(sub(A, V), normal(foot, B, D)), 0), toPlane(A, foot, B, D) > 0.1,
        near(dot(normal(Q, B, D), normal(foot, B, D)), 0),
        near(area(base(Q), base(B), base(D)), m * m), near(area(q(A), q(O), q(D)), (m * m * Math.SQRT2) / 2))
    })
}

/** p. 79, test 2, 2 */
export function cmTestCylinderSquare(rng: Rng): Made {
  const R = int(rng, 2, 18)
  const h = R * Math.SQRT2
  const M: P = [R, 0, 0], N: P = [-R / 2, (R * Math.sqrt(3)) / 2, 0]
  const Pt: P = [-R, 0, h]
  const Q = add(M, sub(Pt, N))
  return made(
    stmt(`Un cilindru circular drept are ca baze discurile de centre $O$ și $O'$ și rază $R$. Punctele $M$ și $N$ sunt pe cercul bazei de centru $O$, iar $P$ și $Q$ pe cercul bazei de centru $O'$, astfel încât $MNPQ$ este pătrat. Se știe că $R = ${R}${cm}$ și $MN = ${s(R, 3)}${cm}$.`,
      "Dacă $(MNP) \\parallel OO'$, calculați înălțimea cilindrului.", "Dacă $(MNP) \\cap OO' = \\{V\\}$, arătați că $V$ este mijlocul segmentului $OO'$.",
      "În situația de la punctul b), calculați înălțimea cilindrului.", `În condițiile de la punctul c), calculați $${ANG}(MN, (OMP))$.`),
    sol(
      `Planul pătratului este paralel cu axa, deci $NP$ este generatoare: $h = NP = MN = ${s(R, 3)}${cm}$.`,
      "Fie $P'$ proiecția lui $P$ pe baza de centru $O$. Din $MN \\perp NP$ rezultă $MN \\perp NP'$, deci $MP'$ este diametru, cu mijlocul $O$. Cum $OV \\parallel PP'$, $OV$ este linie mijlocie în $PMP'$, deci $OV = \\frac{PP'}{2} = \\frac{OO'}{2}$.",
      `$NP' = \\sqrt{MP'^2 - MN^2} = \\sqrt{${4 * R * R} - ${3 * R * R}} = ${R}${cm}$ și $PP' = \\sqrt{NP^2 - NP'^2} = ${s(R, 2)}${cm}$.`,
      `Proiecția lui $N$ pe $(OMP)$ este la distanța $d(N, OM) = ${s(R, 3, 2)}${cm}$, deci $\\sin u = \\frac{${s(R, 3, 2)}}{${s(R, 3)}} = \\frac{1}{2}$ și $u = ${deg(30)}$.`),
    () => all(near(dist(M, N), R * Math.sqrt(3)), near(dist(N, Pt), R * Math.sqrt(3)), near(dot(sub(M, N), sub(Pt, N)), 0),
      near(Math.hypot(Q[0], Q[1]), R), near(Q[2], h), near(mid(M, Pt)[2], h / 2), near(Math.hypot(mid(M, Pt)[0], mid(M, Pt)[1]), 0),
      near(linePlane(sub(N, M), normal([0, 0, 0], M, Pt)), 30)))
}

/** p. 80, test 3, 1 */
export function cmTestPrismDistance(rng: Rng): Made {
  const h = 2 * int(rng, 1, 12), a = h * Math.sqrt(3)
  const b = box(a, a, h)
  return made(
    stmt(`Se consideră prisma patrulateră regulată $ABCDA'B'C'D'$ în care $AB = ${s(h, 3)}${cm}$ și $AA' = ${h}${cm}$.`,
      "Calculați lungimea segmentului $AB'$.", "Demonstrați că $(ACC') \\perp (BDD')$.", "Arătați că $C'B \\perp AB$.",
      `Determinați măsura $${ANG}((ABC'), (ABC))$.`, "Calculați $d(C, (ABC'))$."),
    sol(
      `$AB' = \\sqrt{AB^2 + BB'^2} = \\sqrt{${3 * h * h} + ${h * h}} = ${2 * h}${cm}$.`,
      "$AC \\perp BD$ și $AC \\perp DD'$, deci $AC \\perp (BDD')$; cum $AC \\subset (ACC')$, planele sunt perpendiculare.",
      "$C'C \\perp (ABC)$ și $CB \\perp AB$, deci, din teorema celor trei perpendiculare, $C'B \\perp AB$.",
      `Unghiul este $${ANG}C'BC$, cu $\\operatorname{tg}(${ANG}C'BC) = \\frac{CC'}{BC} = \\frac{\\sqrt{3}}{3}$, deci are $${deg(30)}$.`,
      `Distanța este înălțimea din $C$ în triunghiul dreptunghic $BCC'$: $d = BC \\cdot \\sin ${deg(30)} = ${s(h / 2, 3)}${cm}$.`),
    () => all(near(dist(b.A, b.B1), 2 * h), near(dot(normal(b.A, b.C, b.C1), normal(b.B, b.D, b.D1)), 0),
      near(dot(sub(b.C1, b.B), sub(b.B, b.A)), 0), near(lines2(normal(b.A, b.B, b.C1), [0, 0, 1]), 30),
      near(toPlane(b.C, b.A, b.B, b.C1), (h * Math.sqrt(3)) / 2)))
}

/** p. 80, test 3, 2 */
export function cmTestFrustumAxial(rng: Rng): Made {
  const k = int(rng, 1, 15), d = 4 * k, R = 2 * k, r = k, h = k * Math.sqrt(7)
  const O: P = [0, 0, 0], A: P = [-R, 0, 0], B: P = [R, 0, 0], A1: P = [-r, 0, h], B1: P = [r, 0, h]
  return made(
    stmt(`Trapezul isoscel $ABB'A'$, cu $AB \\parallel A'B'$, este o secțiune axială a unui trunchi de con circular drept cu bazele de centre $O$, $O'$ și raze $R$, $r$. Se știe că $AB' = AB = 2 \\cdot A'B' = ${d}${cm}$.`,
      "Arătați că patrulaterul $AOB'A'$ este paralelogram.", "Demonstrați că triunghiul $B'OB$ este isoscel.",
      'Calculați înălțimea trunchiului de con.', 'Arătați că $g^2 = 4Rr$, unde $g$ este generatoarea trunchiului.'),
    sol(
      `$AO = \\frac{AB}{2} = ${R}${cm} = A'B'$ și $AO \\parallel A'B'$, deci $AOB'A'$ este paralelogram.`,
      "Din a), $B'O = A'A$. Trapezul este isoscel, deci $A'A = B'B$. Rezultă $B'O = B'B$.",
      `Fie $B'P \\perp AB$. $AP = AB - \\frac{AB - A'B'}{2} = ${3 * k}${cm}$, deci $B'P = \\sqrt{AB'^2 - AP^2} = \\sqrt{${d * d} - ${9 * k * k}} = ${s(k, 7)}${cm}$.`,
      `$g^2 = BP^2 + B'P^2 = ${k * k} + ${7 * k * k} = ${8 * k * k}$ și $4Rr = 4 \\cdot ${R} \\cdot ${r} = ${8 * k * k}$.`),
    () => all(near(dist(A, B1), d), near(dist(sub(B1, A1), sub(O, A)), 0), near(dist(B1, O), dist(B1, B)),
      near(B1[2], h), near(dist(B, B1) ** 2, 4 * R * r)))
}

/** p. 80, test 4, 1 (the book's angle is 45°; 30° and 60° too) */
export function cmTestTriPyramidDistances(rng: Rng): Made {
  const k = int(rng, 1, 8), u = pick(rng, [30, 45, 60]), a = 6 * k
  const h = u === 30 ? k : u === 45 ? k * Math.sqrt(3) : 3 * k
  const H = u === 30 ? String(k) : u === 45 ? s(k, 3) : String(3 * k)
  const { A, B, C, O, V } = tri(a, h)
  const dO = u === 30 ? s(k, 3, 2) : u === 45 ? s(k, 6, 2) : frac(3 * k, 2)
  const dA = u === 30 ? s(3 * k, 3, 2) : u === 45 ? s(3 * k, 6, 2) : frac(9 * k, 2)
  const sn = u === 30 ? 0.5 : u === 45 ? Math.SQRT1_2 : Math.sqrt(3) / 2
  return made(
    stmt(`Se consideră piramida triunghiulară regulată $SABC$ în care $AB = ${a}${cm}$ și înălțimea $SO = ${H}${cm}$.`,
      'Arătați că $BC \\perp SA$.', 'Calculați $d(O, BC)$.', 'Determinați măsura unghiului dintre planele $(ABC)$ și $(SBC)$.',
      'Calculați $d(O, (SBC))$.', 'Calculați $d(A, (SBC))$.'),
    sol(
      'Fie $M$ mijlocul lui $BC$. $BC \\perp AO$ și $BC \\perp SO$, deci $BC \\perp (SAO)$. Cum $SA \\subset (SAO)$, rezultă $BC \\perp SA$.',
      `$d(O, BC) = OM = \\frac{AB\\sqrt{3}}{6} = ${s(k, 3)}${cm}$.`,
      `Unghiul este $${ANG}SMO$, cu $\\operatorname{tg}(${ANG}SMO) = \\frac{SO}{OM} = ${u === 30 ? '\\frac{\\sqrt{3}}{3}' : u === 45 ? '1' : '\\sqrt{3}'}$, deci are $${deg(u)}$.`,
      `$d(O, (SBC))$ este înălțimea din $O$ în triunghiul dreptunghic $SOM$: $OM \\cdot \\sin ${deg(u)} = ${dO}${cm}$.`,
      `$AM = 3 \\cdot OM$, deci $d(A, (SBC)) = 3 \\cdot d(O, (SBC)) = ${dA}${cm}$.`),
    () => all(near(dot(sub(C, B), sub(A, V)), 0), near(toLine(O, B, C), k * Math.sqrt(3)),
      near(lines2(normal(V, B, C), [0, 0, 1]), u), near(toPlane(O, V, B, C), k * Math.sqrt(3) * sn),
      near(toPlane(A, V, B, C), 3 * k * Math.sqrt(3) * sn)))
}

/** p. 80, test 4, 2 */
export function cmTestCuboidAngles(rng: Rng): Made {
  const a = int(rng, 2, 18)
  const b = box(a * Math.SQRT2, a, a)
  return made(
    stmt(`Se consideră paralelipipedul dreptunghic $ABCDA'B'C'D'$ în care $AB = ${s(a, 2)}${cm}$, $AD = ${a}${cm}$ și $AC' = ${2 * a}${cm}$. Calculați:`,
      "lungimea segmentului $BC'$;", `măsura $${ANG}(AC', (BCC'))$;`, `măsura $${ANG}(AC', BD')$;`, `măsura $${ANG}(AC', BC)$.`),
    sol(
      `$CC' = \\sqrt{AC'^2 - AB^2 - AD^2} = ${a}${cm}$, deci $BC' = \\sqrt{BC^2 + CC'^2} = ${s(a, 2)}${cm}$.`,
      `$AB \\perp (BCC')$, deci unghiul este $${ANG}AC'B$. $AB = BC'$, deci are $${deg(45)}$.`,
      `$ABC'D'$ este dreptunghi cu $AB = BC'$, adică pătrat. Diagonalele lui sunt perpendiculare: $${deg(90)}$.`,
      `$BC \\parallel AD$, deci unghiul este $${ANG}C'AD$, cu $\\cos(${ANG}C'AD) = \\frac{AD}{AC'} = \\frac{1}{2}$: $${deg(60)}$.`),
    () => all(near(dist(b.A, b.C1), 2 * a), near(dist(b.B, b.C1), a * Math.SQRT2),
      near(linePlane(sub(b.C1, b.A), [1, 0, 0]), 45), near(lines2(sub(b.C1, b.A), sub(b.D1, b.B)), 90),
      near(lines2(sub(b.C1, b.A), sub(b.C, b.B)), 60)))
}

// ---------- sheet G1 ----------
/** Cube ABCDEFGH. */
const CUBE: Record<string, P> = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1] }
const choices = (rng: Rng, options: string[]) => {
  const o = shuffle(rng, options)
  return { list: o.map((t, i) => `**${'ABCD'[i]}.** $${t}$`).join(' $\\quad$ '), of: (t: string) => 'ABCD'[o.indexOf(t)] }
}
const cubeIntro = (a: number) => `Se consideră cubul $ABCDEFGH$ în care $AB = ${a}${cm}$. Alegeți varianta corectă.`

/** p. 81, G1, 1a */
export function cmSheetCubeFaceDiagonal(rng: Rng): Made {
  const a = int(rng, 4, 22)
  const right = `${s(a, 2)}${cm}`
  const c = choices(rng, [right, `${2 * a}${cm}`, `\\sqrt{${2 * a}}${cm}`, `${a}${cm}`])
  const [X, Y] = pick(rng, [['A', 'C'], ['B', 'D'], ['A', 'F'], ['B', 'G']])
  return made(
    lines(cubeIntro(a), `Distanța dintre punctele $${X}$ și $${Y}$ este egală cu …`, c.list),
    lines(`$${X}${Y}$ este diagonala unei fețe: $${X}${Y} = ${a === 1 ? '' : a}\\sqrt{2}${cm}$.`, `Răspuns corect: **${c.of(right)}**.`),
    () => near(dist(CUBE[X], CUBE[Y]) * a, a * Math.SQRT2))
}

/** p. 81, G1, 1b */
export function cmSheetCubeDiagonal(rng: Rng): Made {
  const a = int(rng, 4, 22)
  const right = `${s(a, 3)}${cm}`
  const c = choices(rng, [right, `${3 * a}${cm}`, `\\sqrt{${3 * a}}${cm}`, `${s(a, 2)}${cm}`])
  const [X, Y] = pick(rng, [['A', 'G'], ['B', 'H'], ['C', 'E'], ['D', 'F']])
  return made(
    lines(cubeIntro(a), `Distanța dintre punctele $${X}$ și $${Y}$ este egală cu …`, c.list),
    lines(`$${X}${Y}$ este diagonală a cubului: $${X}${Y} = ${a}\\sqrt{3}${cm}$.`, `Răspuns corect: **${c.of(right)}**.`),
    () => near(dist(CUBE[X], CUBE[Y]) * a, a * Math.sqrt(3)))
}

/** p. 81, G1, 1c */
export function cmSheetCubeAngle(rng: Rng): Made {
  const a = int(rng, 2, 20)
  const [name, u, why] = pick(rng, [
    ['ABG', 90, '$AB \\perp (BCG)$ și $BG \\subset (BCG)$.'],
    ['ADG', 90, '$AD \\perp (DCG)$ și $DG \\subset (DCG)$.'],
    ['CBG', 45, '$BG$ este diagonală a pătratului $BCGF$.'],
    ['BCF', 45, '$CF$ este diagonală a pătratului $BCGF$.'],
    ['BGE', 60, 'Laturile triunghiului $BGE$ sunt diagonale ale fețelor, deci este echilateral.'],
    ['ACF', 60, 'Laturile triunghiului $ACF$ sunt diagonale ale fețelor, deci este echilateral.'],
  ] as const)
  const c = choices(rng, [deg(60), deg(45), deg(135), deg(90)])
  return made(
    lines(cubeIntro(a), `Măsura unghiului $${ANG}${name}$ este egală cu …`, c.list),
    lines(why, `$${ANG}${name} = ${deg(u)}$. Răspuns corect: **${c.of(deg(u))}**.`),
    () => near(angle(CUBE[name[0]], CUBE[name[1]], CUBE[name[2]]), u))
}

/** p. 81, G1, 1d */
export function cmSheetCubeLines(rng: Rng): Made {
  const a = int(rng, 2, 20)
  const [x, y, u, why] = pick(rng, [
    ['BG', 'DE', 90, '$BG \\parallel AH$, iar $AH \\perp DE$ (diagonalele pătratului $ADHE$).'],
    ['BG', 'AC', 60, '$BG \\parallel AH$, iar triunghiul $ACH$ este echilateral.'],
    ['BG', 'EG', 60, 'Triunghiul $BEG$ este echilateral.'],
    ['BG', 'AD', 45, '$AD \\parallel BC$, iar $BG$ este diagonală a pătratului $BCGF$.'],
    ['AC', 'FH', 90, '$FH \\parallel BD$ și $BD \\perp AC$.'],
    ['AC', 'EF', 45, '$EF \\parallel AB$, iar $AC$ este diagonală a pătratului $ABCD$.'],
  ] as const)
  const c = choices(rng, [deg(90), deg(30), deg(60), deg(45)])
  return made(
    lines(cubeIntro(a), `Măsura unghiului dintre dreptele $${x}$ și $${y}$ este egală cu …`, c.list),
    lines(why, `Unghiul are $${deg(u)}$. Răspuns corect: **${c.of(deg(u))}**.`),
    () => near(lines2(sub(CUBE[x[1]], CUBE[x[0]]), sub(CUBE[y[1]], CUBE[y[0]])), u))
}

const TRIPLES: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25], [15, 20, 25]]

/** p. 81, G1, 2 */
export function cmSheetPyramidFaceArea(rng: Rng): Made {
  const [x, y, z] = pick(rng, TRIPLES), a = 2 * x, S = x * z
  const { A, B, D, O, V } = square(a, y)
  return made(
    stmt(`În piramida patrulateră regulată $VABCD$ se cunosc $AB = ${a}${cm}$ și $\\mathcal{A}_{VAB} = ${S}${cm2}$. Calculați:`,
      'distanța de la vârful $V$ la planul bazei $ABCD$;', `tangenta unghiului $${ANG}VBD$.`),
    sol(
      `Apotema piramidei este $VM = \\frac{2 \\cdot \\mathcal{A}_{VAB}}{AB} = ${z}${cm}$, iar $VO = \\sqrt{VM^2 - OM^2} = \\sqrt{${z * z} - ${x * x}} = ${y}${cm}$.`,
      `$OB = \\frac{BD}{2} = ${s(x, 2)}${cm}$, deci $\\operatorname{tg}(${ANG}VBD) = \\frac{VO}{OB} = ${s(y, 2, 2 * x)}$.`),
    () => all(near(area(V, A, B), S), near(V[2], y), near(Math.tan((angle(V, B, D) * Math.PI) / 180), y / dist(O, B))))
}

/** p. 82, G1, 3 */
export function cmSheetCuboidSquareSection(rng: Rng): Made {
  const [x, y, c] = pick(rng, TRIPLES)
  const b = box(x, y, c)
  const n = c ** 4 + x * x * y * y
  return made(
    stmt(`Se consideră paralelipipedul dreptunghic $ABCDA'B'C'D'$ în care $AB = ${x}${cm}$, $BC = ${y}${cm}$ și $CC' = ${c}${cm}$.`,
      "Arătați că $AC' \\perp A'C$.", "Calculați $d(A', BD)$."),
    sol(
      `$AC = \\sqrt{AB^2 + BC^2} = ${c}${cm} = CC'$, deci dreptunghiul $ACC'A'$ este pătrat, iar diagonalele lui sunt perpendiculare.`,
      `Fie $AE \\perp BD$: $AE = \\frac{AB \\cdot AD}{BD} = ${frac(x * y, c)}${cm}$. Din teorema celor trei perpendiculare, $A'E \\perp BD$, deci $d(A', BD) = A'E = \\sqrt{AA'^2 + AE^2} = ${s(1, n, c)}${cm}$.`),
    () => all(near(dot(sub(b.C1, b.A), sub(b.C, b.A1)), 0), near(toLine(b.A1, b.B, b.D), Math.sqrt(n) / c)))
}

// ====================================================================================================
// G2: prisms, cuboid, cube
// ====================================================================================================

/** p. 94, test 1, 1 */
export function cmTestTriPrismAreas(rng: Rng): Made {
  const m = int(rng, 2, 14), a = 2 * m, h = m * Math.sqrt(3)
  const { A, B, C } = tri(a, 0)
  const C1: P = [C[0], C[1], h]
  return made(
    stmt(`O prismă triunghiulară regulată $ABCA'B'C'$ are aria totală egală cu $${s(8 * m * m, 3)}${cm2}$ și aria laterală egală cu $${s(6 * m * m, 3)}${cm2}$. Calculați:`,
      'aria bazei $ABC$;', 'lungimea muchiei bazei;', 'înălțimea prismei;', 'volumul prismei;', `măsura $${ANG}((ABC), (ABC'))$.`),
    sol(
      `$\\mathcal{A}_b = \\frac{\\mathcal{A}_t - \\mathcal{A}_l}{2} = ${s(m * m, 3)}${cm2}$.`,
      `$\\frac{AB^2\\sqrt{3}}{4} = ${s(m * m, 3)}$, deci $AB = ${a}${cm}$.`,
      `$h = \\frac{\\mathcal{A}_l}{3 \\cdot AB} = ${s(m, 3)}${cm}$.`,
      `$V = \\mathcal{A}_b \\cdot h = ${3 * m ** 3}${cm3}$.`,
      `Fie $M$ mijlocul lui $AB$: $CM \\perp AB$ și $C'M \\perp AB$. $CM = ${s(m, 3)}${cm} = CC'$, deci $${ANG}C'MC = ${deg(45)}$.`),
    () => all(near(area(A, B, C), m * m * Math.sqrt(3)), near(3 * a * h, 6 * m * m * Math.sqrt(3)),
      near(2 * area(A, B, C) + 3 * a * h, 8 * m * m * Math.sqrt(3)), near(area(A, B, C) * h, 3 * m ** 3),
      near(lines2(normal(A, B, C1), [0, 0, 1]), 45)))
}

/** p. 94, test 1, 2 */
export function cmTestCubeTotalArea(rng: Rng): Made {
  const a = int(rng, 2, 20)
  const t = Math.floor(10 * a * Math.sqrt(3)) / 10
  const T = t.toFixed(1).replace('.', '{,}')
  const b = box(a, a, a)
  return made(
    stmt(`Aria totală a unui cub este egală cu $${6 * a * a}${cm2}$. Calculați:`,
      'aria unei fețe;', 'lungimea muchiei;', 'volumul cubului.', `Fie $P$ un punct oarecare din interiorul cubului. Arătați că suma distanțelor de la $P$ la două vârfuri opuse ale cubului este mai mare decât $${T}${cm}$.`),
    sol(
      `$\\mathcal{A} = ${6 * a * a} : 6 = ${a * a}${cm2}$.`,
      `$l = \\sqrt{${a * a}} = ${a}${cm}$.`,
      `$V = l^3 = ${a ** 3}${cm3}$.`,
      `Din inegalitatea triunghiului, $PA + PC' \\geq AC' = ${s(a, 3)}${cm}$, iar $${s(a, 3)} > ${T}$.`),
    () => {
      const inside = [[0.5, 0.5, 0.5], [0.1, 0.7, 0.3], [0.9, 0.2, 0.6], [0.33, 0.33, 0.33]]
      return all(near(6 * area(b.A, b.B, b.C) * 2, 6 * a * a), inside.every(([x, y, z]) => {
        const p: P = [a * x, a * y, a * z]
        return dist(p, b.A) + dist(p, b.C1) > t
      }))
    })
}

/** p. 94, test 2, 1 */
export function cmTestBoxCubes(rng: Rng): Made {
  const a = int(rng, 2, 18)
  const b = box(a, a * Math.SQRT2, a * Math.sqrt(3))
  return made(
    stmt(`O cutie are formă de paralelipiped dreptunghic $ABCDA'B'C'D'$, cu $AB = ${a}${cm}$, $BC = ${s(a, 2)}${cm}$ și $CC' = ${s(a, 3)}${cm}$.`,
      'Calculați volumul cutiei.', "Calculați lungimea segmentului $AC'$.", "Arătați că patrulaterul $ACC'A'$ este pătrat.",
      `Determinați măsura $${ANG}((ABC), (ADC'))$.`, 'Arătați că interiorul cutiei nu poate fi umplut complet cu cuburi egale.'),
    sol(
      `$V = AB \\cdot BC \\cdot CC' = ${s(a ** 3, 6)}${cm3}$.`,
      `$AC' = \\sqrt{${a * a} + ${2 * a * a} + ${3 * a * a}} = ${s(a, 6)}${cm}$.`,
      `$AC = \\sqrt{AB^2 + BC^2} = ${s(a, 3)}${cm} = CC'$, deci dreptunghiul $ACC'A'$ este pătrat.`,
      `$(ADC')$ este planul $(ADC'B')$. $AB \\perp AD$ și $AB' \\perp AD$, deci unghiul este $${ANG}B'AB$, cu $\\operatorname{tg}(${ANG}B'AB) = \\frac{BB'}{AB} = \\sqrt{3}$: $${deg(60)}$.`,
      "Dacă muchia unui cub este $l$, trebuie ca $\\frac{AB}{l} = n$ și $\\frac{CC'}{l} = m$ să fie numere naturale nenule. Atunci $\\frac{m}{n} = \\sqrt{3}$, imposibil, deoarece $\\sqrt{3}$ este irațional."),
    () => all(near(a * a * Math.SQRT2 * a * Math.sqrt(3), a ** 3 * Math.sqrt(6)), near(dist(b.A, b.C1), a * Math.sqrt(6)),
      near(dist(b.A, b.C), dist(b.C, b.C1)), near(lines2(normal(b.A, b.D, b.C1), [0, 0, 1]), 60), toPlane(b.B1, b.A, b.D, b.C1) < 1e-9))
}

/** p. 94, test 2, 2 */
export function cmTestPrismHexagon(rng: Rng): Made {
  const m = int(rng, 1, 7), h = int(rng, 2, 12), a = 2 * m * Math.sqrt(3)
  const { A, B, C } = tri(a, 0)
  const hex = [along(A, B, 1 / 3), along(A, B, 2 / 3), along(B, C, 1 / 3), along(B, C, 2 / 3), along(C, A, 1 / 3), along(C, A, 2 / 3)]
  return made(
    stmt(`O prismă triunghiulară regulată $ABCA'B'C'$ are muchia bazei $AB = ${s(2 * m, 3)}${cm}$ și volumul egal cu $${s(3 * m * m * h, 3)}${cm3}$. Punctele $M$, $N$, $P$, $Q$, $R$, $S$ sunt situate pe muchiile $AB$, $BC$ și $CA$ astfel încât $AM = MN = NB$, $BP = PQ = QC$ și $CR = RS = SA$.`,
      'Calculați aria bazei prismei.', 'Calculați înălțimea prismei.', 'Arătați că $MNPQRS$ este hexagon regulat.',
      "Calculați raportul dintre volumul prismei $ABCA'B'C'$ și volumul prismei cu baza $MNPQRS$ și înălțimea $AA'$."),
    sol(
      `$\\mathcal{A}_b = \\frac{AB^2\\sqrt{3}}{4} = ${s(3 * m * m, 3)}${cm2}$.`,
      `$AA' = \\frac{V}{\\mathcal{A}_b} = ${h}${cm}$.`,
      'Triunghiurile tăiate în colțuri ($AMS$, $BPN$, $CRQ$) sunt echilaterale cu latura $\\frac{AB}{3}$. Deci toate laturile hexagonului sunt $\\frac{AB}{3}$, iar toate unghiurile au $120^\\circ$.',
      `Aria hexagonului este aria triunghiului minus trei triunghiuri cu latura de trei ori mai mică: $\\frac{6}{9} \\mathcal{A}_b$. Înălțimile sunt egale, deci raportul volumelor este $\\frac{3}{2}$.`),
    () => {
      const sides = hex.map((p, i) => dist(p, hex[(i + 1) % 6]))
      const angles = hex.map((p, i) => angle(hex[(i + 5) % 6], p, hex[(i + 1) % 6]))
      const six = [1, 2, 3, 4].reduce((t, i) => t + area(hex[0], hex[i], hex[i + 1]), 0)
      return all(near(area(A, B, C), 3 * m * m * Math.sqrt(3)), near(area(A, B, C) * h, 3 * m * m * h * Math.sqrt(3)),
        sides.every((v) => near(v, a / 3)), angles.every((v) => near(v, 120)), near(area(A, B, C) / six, 1.5))
    })
}

// ---------- sheet G2 ----------
/** p. 95, G2, 1a */
export function cmSheetPrismLateral(rng: Rng): Made {
  const a = int(rng, 2, 15), h = int(rng, 3, 20)
  const { A, B, C } = tri(a, 0)
  return made(
    `O prismă triunghiulară regulată are latura bazei de $${a}${cm}$ și înălțimea de $${h}${cm}$. Completați: aria laterală a prismei este egală cu … $${cm2}$.`,
    `$\\mathcal{A}_l = P_b \\cdot h = 3 \\cdot ${a} \\cdot ${h} = ${3 * a * h}${cm2}$.`,
    () => near((dist(A, B) + dist(B, C) + dist(C, A)) * h, 3 * a * h))
}

/** p. 95, G2, 1b */
export function cmSheetBoxVolume(rng: Rng): Made {
  const a = int(rng, 2, 12), b = int(rng, 2, 12), c = int(rng, 2, 12)
  const p = box(a, b, c)
  return made(
    `Completați: volumul paralelipipedului dreptunghic cu dimensiunile de $${a}${cm}$, $${b}${cm}$ și respectiv $${c}${cm}$ este egal cu … $${cm3}$.`,
    `$V = ${a} \\cdot ${b} \\cdot ${c} = ${a * b * c}${cm3}$.`,
    () => near(Math.abs(dot(cross(sub(p.B, p.A), sub(p.D, p.A)), sub(p.A1, p.A))), a * b * c))
}

/** p. 95, G2, 1c */
export function cmSheetCubeArea(rng: Rng): Made {
  const a = int(rng, 2, 25)
  const p = box(a, a, a)
  return made(
    `Completați: aria totală a cubului cu muchia de $${a}${cm}$ este egală cu … $${cm2}$.`,
    `$\\mathcal{A}_t = 6 \\cdot ${a}^2 = ${6 * a * a}${cm2}$.`,
    () => near(4 * (area(p.A, p.B, p.C) + area(p.A, p.B, p.B1) + area(p.B, p.C, p.C1)), 6 * a * a))
}

/** p. 95, G2, 2 */
export function cmSheetCuboidTriPrism(rng: Rng): Made {
  const [x, d] = pick(rng, [[2, 6], [3, 9], [4, 12], [5, 15], [6, 18], [7, 21], [8, 24], [3, 10], [6, 20], [4, 10], [8, 17], [12, 25], [5, 26]])
  const hh = d * d - 4 * x * x, h = Math.sqrt(hh)
  const b = box(x * Math.sqrt(3), x, h), O = mid(b.A, b.C), O1 = mid(b.A1, b.C1)
  const [k, m] = rootParts(3 * hh)
  return made(
    stmt(`Paralelipipedul dreptunghic $ABCDA'B'C'D'$ are $AD = ${x}${cm}$, $AC = ${2 * x}${cm}$ și diagonala $AC' = ${d}${cm}$.`,
      'Calculați lungimea segmentului $AB$.', "Calculați înălțimea $AA'$.",
      "Dacă $\\{O\\} = AC \\cap BD$ și $\\{O'\\} = A'C' \\cap B'D'$, arătați că $OBCO'B'C'$ este o prismă triunghiulară regulată.",
      "Calculați volumul prismei $OBCO'B'C'$."),
    sol(
      `$AB = \\sqrt{AC^2 - AD^2} = \\sqrt{${4 * x * x} - ${x * x}} = ${s(x, 3)}${cm}$.`,
      `$AA' = \\sqrt{AC'^2 - AC^2} = \\sqrt{${d * d} - ${4 * x * x}} = ${root(hh)}${cm}$.`,
      `$OB = OC = \\frac{AC}{2} = ${x}${cm} = BC$, deci $OBC$ este echilateral. Muchiile $OO'$, $BB'$, $CC'$ sunt perpendiculare pe bază, deci prisma este regulată.`,
      `$V = \\frac{BC^2\\sqrt{3}}{4} \\cdot AA' = ${surd(x * x * k, 4, m)}${cm3}$.`),
    () => all(near(dist(b.A, b.C), 2 * x), near(dist(b.A, b.C1), d), near(dist(O, b.B), x), near(dist(O, b.C), x), near(dist(b.B, b.C), x),
      near(dot(sub(O1, O), sub(b.B, O)), 0), near(area(O, b.B, b.C) * h, (x * x * k * Math.sqrt(m)) / 4)))
}

/** p. 96, G2, 3 */
export function cmSheetUnitCubes(rng: Rng): Made {
  const n = pick(rng, [30, 42, 66, 70, 78, 102, 105, 110, 130, 154, 165, 182, 195, 231, 255, 273, 385, 429])
  const ways: [number, number, number][] = []
  for (let a = 1; a ** 3 <= n; a++) for (let b = a; a * b * b <= n; b++) if (n % (a * b) === 0 && n / (a * b) >= b) ways.push([a, b, n / (a * b)])
  const tot = ([a, b, c]: number[]) => 2 * (a * b + b * c + c * a)
  const best = ways.reduce((u, v) => (tot(v) < tot(u) ? v : u))
  return made(
    stmt(`Avem la dispoziție $${n}$ cuburi identice cu muchia de $1${cm}$. Folosind toate cuburile, construim prin alipire un paralelipiped dreptunghic.`,
      'Calculați volumul unui astfel de paralelipiped.', 'Calculați aria laterală a prismei patrulatere regulate pe care o putem construi.',
      'Determinați dimensiunile paralelipipedului cu aria totală minimă pe care îl putem construi.'),
    sol(
      `$V = ${n}${cm3}$.`,
      `$a^2 \\cdot h = ${n}$, iar $${n}$ nu se divide cu niciun pătrat perfect mai mare ca $1$, deci $a = 1${cm}$ și $h = ${n}${cm}$: $\\mathcal{A}_l = 4 \\cdot a \\cdot h = ${4 * n}${cm2}$.`,
      `Scriem $${n}$ ca produs de trei numere naturale și comparăm ariile totale: ${ways.map((w) => `$${w.join(' \\times ')}$: $${tot(w)}${cm2}$`).join('; ')}. Aria minimă se obține pentru $${best.join(' \\times ')}$ (în cm).`),
    () => {
      let min = Infinity, dims = '', squares: number[] = []
      for (let x = 1; x <= n; x++) for (let y = 1; x * y <= n; y++) {
        if (n % (x * y)) continue
        const z = n / (x * y)
        if (x === y) squares.push(4 * x * z)
        if (tot([x, y, z]) < min) [min, dims] = [tot([x, y, z]), [x, y, z].sort((a, b) => a - b).join()]
      }
      return squares.length === 1 && squares[0] === 4 * n && dims === best.join()
    })
}

// ====================================================================================================
// G3: regular pyramids and their frustums
// ====================================================================================================

/** p. 106, test 1, 1 */
export function cmTestPyramidFaceHalf(rng: Rng): Made {
  const even = rng() < 0.5, k = int(rng, 1, 9)
  const k2 = even ? 2 * k : k + 1
  const l2 = even ? k2 * k2 : 2 * k2 * k2
  const l = Math.sqrt(l2), h = (l * Math.sqrt(3)) / 2
  const side = even ? String(k2) : s(k2, 2)
  const height = even ? s(k2, 3, 2) : s(k2, 6, 2)
  const vol = even ? s(k2 ** 3, 3, 6) : s(k2 ** 3, 6, 3)
  const { A, B, O, V } = square(l, h)
  return made(
    stmt(`Se consideră piramida patrulateră regulată $VABCD$ în care aria bazei $ABCD$ este egală cu $${l2}${cm2}$, iar aria unei fețe laterale este egală cu $${frac(l2, 2)}${cm2}$. Calculați:`,
      'aria laterală a piramidei;', 'lungimea muchiei $AB$;', 'lungimea apotemei piramidei;', 'volumul piramidei;', `măsura $${ANG}((VAB), (ABC))$.`),
    sol(
      `$\\mathcal{A}_l = 4 \\cdot ${frac(l2, 2)} = ${2 * l2}${cm2}$.`,
      `$AB = \\sqrt{${l2}} = ${side}${cm}$.`,
      `$VM = \\frac{2 \\cdot \\mathcal{A}_{VAB}}{AB} = ${side}${cm}$, unde $M$ este mijlocul lui $AB$.`,
      `$VO = \\sqrt{VM^2 - OM^2} = ${height}${cm}$, deci $V = \\frac{AB^2 \\cdot VO}{3} = ${vol}${cm3}$.`,
      `Unghiul este $${ANG}VMO$, cu $\\cos(${ANG}VMO) = \\frac{OM}{VM} = \\frac{1}{2}$: $${deg(60)}$.`),
    () => all(near(area(V, A, B), l2 / 2), near(toLine(V, A, B), l), near(dist(V, O), h), near(lines2(normal(V, A, B), [0, 0, 1]), 60),
      near((l2 * h) / 3, even ? (k2 ** 3 * Math.sqrt(3)) / 6 : (k2 ** 3 * Math.sqrt(6)) / 3)))
}

/** p. 106, test 1, 2 */
export function cmTestCornerPyramid(rng: Rng): Made {
  const a = 2 * int(rng, 2, 15)
  const V: P = [0, 0, 0], A: P = [a, 0, 0], B: P = [0, a, 0], C: P = [0, 0, a]
  const M = mid(A, B), N = mid(B, C), Q = mid(C, A)
  return made(
    stmt(`Se consideră piramida triunghiulară regulată $VABC$, cu baza $ABC$, în care $VA \\perp VB$. Punctele $M$, $N$, $P$ sunt mijloacele muchiilor $AB$, $BC$, respectiv $CA$. Se știe că $VA = ${a}${cm}$.`,
      'Arătați că $VA \\perp (VBC)$.', 'Calculați aria laterală a piramidei $VABC$.', 'Arătați că piramida $VMNP$ este tetraedru regulat.', 'Calculați volumul tetraedrului $VMNP$.'),
    sol(
      'Fețele laterale sunt congruente, deci $VA \\perp VB$ implică $VA \\perp VC$. Rezultă $VA \\perp (VBC)$.',
      `$\\mathcal{A}_l = 3 \\cdot \\frac{${a} \\cdot ${a}}{2} = ${(3 * a * a) / 2}${cm2}$.`,
      `$VM = VN = VP = \\frac{AB}{2}$ (mediane în triunghiuri dreptunghice), iar $MN = NP = PM = \\frac{AB}{2}$ (linii mijlocii). Toate muchiile au $${s(a, 2, 2)}${cm}$.`,
      `$V = \\frac{l^3\\sqrt{2}}{12} = ${frac(a ** 3, 24)}${cm3}$.`),
    () => {
      const e = [dist(V, M), dist(V, N), dist(V, Q), dist(M, N), dist(N, Q), dist(Q, M)]
      return all(near(dot(A, B), 0), near(dot(A, C), 0), near(3 * area(V, A, B), (3 * a * a) / 2),
        e.every((v) => near(v, a / Math.SQRT2)), near(Math.abs(dot(M, cross(N, Q))) / 6, a ** 3 / 24))
    })
}

/** p. 106, test 2, 1 */
export function cmTestPyramidFrustum(rng: Rng): Made {
  const m = int(rng, 2, 15), a = 2 * m, h = m * Math.SQRT2
  const { A, B, C, D, O, V } = square(a, h)
  const O1 = mid(V, O)
  return made(
    stmt(`Se consideră piramida patrulateră regulată $SABCD$ în care $AB = ${a}${cm}$ și înălțimea $SO = ${s(m, 2)}${cm}$.`,
      'Calculați volumul piramidei.', 'Determinați muchia tetraedrului regulat care are aria totală egală cu aria laterală a piramidei.',
      `Determinați măsura $${ANG}(SA, (ABC))$.`, "Piramida se secționează cu un plan paralel cu baza, care conține mijlocul $O'$ al segmentului $SO$. Calculați volumul trunchiului de piramidă obținut.",
      "În condițiile de la punctul d), calculați raportul dintre volumul trunchiului și volumul piramidei $O'ABCD$."),
    sol(
      `$V = \\frac{AB^2 \\cdot SO}{3} = ${s(4 * m ** 3, 2, 3)}${cm3}$.`,
      `Apotema piramidei este $\\sqrt{SO^2 + ${m * m}} = ${s(m, 3)}${cm}$, deci $\\mathcal{A}_l = ${s(4 * m * m, 3)}${cm2}$. Din $x^2\\sqrt{3} = ${s(4 * m * m, 3)}$ rezultă $x = ${a}${cm}$.`,
      `$OA = ${s(m, 2)}${cm} = SO$, deci $${ANG}SAO = ${deg(45)}$.`,
      `Piramida mică are volumul $\\frac{1}{8}$ din $V$, deci $V_{tr} = \\frac{7}{8} V = ${s(7 * m ** 3, 2, 6)}${cm3}$.`,
      "$V_{O'ABCD} = \\frac{1}{2} V$ (înălțimea este jumătate), deci raportul este $\\frac{7}{8} : \\frac{1}{2} = \\frac{7}{4}$."),
    () => {
      const full = (a * a * h) / 3, small = ((a / 2) ** 2 * (h / 2)) / 3
      return all(near(full, (4 * m ** 3 * Math.SQRT2) / 3), near(a * a * Math.sqrt(3), 4 * area(V, A, B)),
        near(linePlane(sub(A, V), [0, 0, 1]), 45), near(full - small, (7 * m ** 3 * Math.SQRT2) / 6),
        near((full - small) / ((area(A, B, C) + area(A, C, D)) * dist(O, O1) / 3), 7 / 4))
    })
}

/** p. 106, test 2, 2 (60° as in the book, and 30°) */
export function cmTestTriPyramidFindEdge(rng: Rng): Made {
  const k = int(rng, 1, 8), u = pick(rng, [60, 30]), l = 6 * k
  const h = u === 60 ? 3 * k : k
  const Al = u === 60 ? s(18 * k * k, 3) : String(18 * k * k)
  const S2 = u === 60 ? 36 * k ** 4 : 12 * k ** 4
  const { A, B, C, V } = tri(l, h)
  return made(
    stmt(`O piramidă triunghiulară regulată are aria laterală egală cu $${Al}${cm2}$ și înălțimea de $${h}${cm}$.`,
      `Arătați că muchia bazei are $${l}${cm}$.`, 'Calculați volumul piramidei.', 'Determinați măsura unghiului format de planul unei fețe laterale cu planul bazei.'),
    sol(
      `Fie $r$ apotema bazei: $l = 2\\sqrt{3} \\cdot r$, iar apotema piramidei este $\\sqrt{${h * h} + r^2}$. Din $\\mathcal{A}_l = 3\\sqrt{3} \\cdot r \\cdot \\sqrt{${h * h} + r^2}$ rezultă $r^4 + ${h * h}r^2 - ${S2} = 0$, cu soluția convenabilă $r^2 = ${3 * k * k}$. Deci $r = ${s(k, 3)}${cm}$ și $l = ${l}${cm}$.`,
      `$V = \\frac{1}{3} \\cdot \\frac{${l}^2\\sqrt{3}}{4} \\cdot ${h} = ${s((u === 60 ? 9 : 3) * k ** 3, 3)}${cm3}$.`,
      `$\\operatorname{tg} u = \\frac{${h}}{r} = ${u === 60 ? '\\sqrt{3}' : '\\frac{\\sqrt{3}}{3}'}$, deci $u = ${deg(u)}$.`),
    () => all(near(3 * area(V, A, B), u === 60 ? 18 * k * k * Math.sqrt(3) : 18 * k * k),
      near((area(A, B, C) * h) / 3, (u === 60 ? 9 : 3) * k ** 3 * Math.sqrt(3)), near(lines2(normal(V, A, B), [0, 0, 1]), u)))
}

// ---------- sheet G3 ----------
/** p. 107, G3, 1a */
export function cmSheetPyramidVolume(rng: Rng): Made {
  const Ab = pick(rng, [25, 36, 49, 64, 81, 100, 121, 144, 169, 196]), h = 3 * int(rng, 1, 5)
  const a = Math.sqrt((4 * Ab) / Math.sqrt(3))
  const { A, B, C, V } = tri(a, h)
  return made(
    `Într-o piramidă triunghiulară regulată, aria bazei este $${Ab}${cm2}$, iar înălțimea este $${h}${cm}$. Completați: volumul piramidei este egal cu … $${cm3}$.`,
    `$V = \\frac{\\mathcal{A}_b \\cdot h}{3} = \\frac{${Ab} \\cdot ${h}}{3} = ${(Ab * h) / 3}${cm3}$.`,
    () => near(Math.abs(dot(sub(V, A), cross(sub(B, A), sub(C, A)))) / 6, (Ab * h) / 3))
}

/** p. 107, G3, 1b */
export function cmSheetFrustumLateral(rng: Rng): Made {
  const l = int(rng, 2, 12), Lg = l + 2 * int(rng, 1, 4), at = (Lg - l) / 2 + int(rng, 1, 8)
  const h = Math.sqrt(at * at - ((Lg - l) / 2) ** 2)
  const A: P = [0, 0, 0], B: P = [Lg, 0, 0], A1: P = [(Lg - l) / 2, (Lg - l) / 2, h], B1: P = [(Lg + l) / 2, (Lg - l) / 2, h]
  return made(
    `Un trunchi de piramidă patrulateră regulată are muchia bazei mari $L = ${Lg}${cm}$, muchia bazei mici $l = ${l}${cm}$ și apotema $a_t = ${at}${cm}$. Completați: aria laterală a trunchiului este egală cu … $${cm2}$.`,
    `$\\mathcal{A}_l = \\frac{(P_B + P_b) \\cdot a_t}{2} = \\frac{(${4 * Lg} + ${4 * l}) \\cdot ${at}}{2} = ${2 * (Lg + l) * at}${cm2}$.`,
    () => near(4 * (area(A, B, B1) + area(A, B1, A1)), 2 * (Lg + l) * at))
}

/** p. 107, G3, 1c */
export function cmSheetHexPyramidMidSection(rng: Rng): Made {
  const t = 10 * int(rng, 2, 30), V = 8 * t
  return made(
    `O piramidă hexagonală regulată are volumul $V = ${V}${cm3}$. Se secționează piramida cu un plan paralel cu baza, care conține mijlocul înălțimii. Completați: volumul trunchiului de piramidă rezultat este egal cu … $${cm3}$.`,
    `Piramida mică este asemenea cu cea inițială, cu raportul $\\frac{1}{2}$, deci are volumul $\\frac{${V}}{8} = ${t}${cm3}$. $V_{tr} = ${V} - ${t} = ${7 * t}${cm3}$.`,
    () => {
      const l = 4, h = (3 * V) / ((3 * Math.sqrt(3) * l * l) / 2)
      const hex = (x: number) => (3 * Math.sqrt(3) * (l * (1 - x / h)) ** 2) / 2
      return near(((h / 2) * (hex(0) + 4 * hex(h / 4) + hex(h / 2))) / 6, 7 * t)
    })
}

/** p. 107, G3, 1d */
export function cmSheetPyramidAreaRatio(rng: Rng): Made {
  const [name, n] = pick(rng, [['triunghiulară', 3], ['patrulateră', 4], ['hexagonală', 6]] as const)
  const [ratio, u, cos] = pick(rng, [['2', 60, '\\frac{1}{2}'], ['\\sqrt{2}', 45, '\\frac{\\sqrt{2}}{2}'], ['\\frac{2\\sqrt{3}}{3}', 30, '\\frac{\\sqrt{3}}{2}']] as const)
  const l = 6, r = l / (2 * Math.tan(Math.PI / n)), h = r * Math.tan((u * Math.PI) / 180)
  const corner = (i: number): P => [(l / (2 * Math.sin(Math.PI / n))) * Math.cos((2 * Math.PI * i) / n), (l / (2 * Math.sin(Math.PI / n))) * Math.sin((2 * Math.PI * i) / n), 0]
  return made(
    `Într-o piramidă ${name} regulată, raportul dintre aria laterală și aria bazei este egal cu $${ratio}$. Completați: unghiul format de o față laterală cu planul bazei are măsura de …$^\\circ$.`,
    lines('Baza este proiecția suprafeței laterale: $\\mathcal{A}_b = \\mathcal{A}_l \\cdot \\cos u$ (apotema bazei supra apotema piramidei).', `$\\cos u = \\frac{\\mathcal{A}_b}{\\mathcal{A}_l} = ${cos}$, deci $u = ${deg(u)}$.`),
    () => {
      const want = u === 60 ? 2 : u === 45 ? Math.SQRT2 : 2 / Math.sqrt(3)
      let side = 0, base = 0
      for (let i = 0; i < n; i++) {
        side += area([0, 0, h], corner(i), corner(i + 1))
        base += area([0, 0, 0], corner(i), corner(i + 1))
      }
      return near(side / base, want) && near(lines2(normal([0, 0, h], corner(0), corner(1)), [0, 0, 1]), u)
    })
}

/** p. 107, G3, 2 */
export function cmSheetPyramidTetrahedron(rng: Rng): Made {
  const a = int(rng, 2, 25)
  const { A, B, V } = square(a, a / Math.SQRT2)
  return made(
    stmt(`O piramidă patrulateră regulată are muchia bazei egală cu muchia unui tetraedru regulat, de $${a}${cm}$, iar aria laterală a piramidei este egală cu aria totală a tetraedrului.`,
      'Arătați că toate muchiile piramidei au aceeași lungime.', 'Determinați măsura unghiului dintre o muchie laterală și planul bazei piramidei.'),
    sol(
      `Aria totală a tetraedrului este $${a}^2\\sqrt{3}$, deci o față laterală a piramidei are aria $\\frac{${a * a}\\sqrt{3}}{4}$, iar apotema piramidei este $${s(a, 3, 2)}${cm}$. Muchia laterală: $\\sqrt{\\left(${s(a, 3, 2)}\\right)^2 + ${a % 2 ? `\\left(${frac(a, 2)}\\right)^2` : `${a / 2}^2`}} = ${a}${cm}$.`,
      `Raza cercului circumscris bazei este $${s(a, 2, 2)}${cm}$, deci $\\cos u = \\frac{${s(a, 2, 2)}}{${a}} = \\frac{\\sqrt{2}}{2}$ și $u = ${deg(45)}$.`),
    () => all(near(4 * area(V, A, B), a * a * Math.sqrt(3)), near(dist(V, A), a), near(linePlane(sub(V, A), [0, 0, 1]), 45)))
}

/** p. 108, G3, 3 (with a smallest allowed length k, and 24 edges too) */
export function cmSheetThreePyramidEdges(rng: Rng): Made {
  const total = pick(rng, [24, 26]), k = int(rng, 1, 9)
  const [m, n, p] = total === 24 ? [3, 4, 5] : [3, 4, 6]
  const sum = total === 24 ? 24 * k : 26 * k + 6
  const why = total === 24
    ? `În toate cele trei baze, raza cercului circumscris este mai mică decât latura, deci toate muchiile pot avea $${k}${cm}$: suma minimă este $${total} \\cdot ${k} = ${sum}${cm}$.`
    : `O muchie laterală este mai lungă decât raza cercului circumscris bazei. Pentru $3$ și $4$ laturi, toate muchiile pot avea $${k}${cm}$. La hexagon raza este egală cu latura, deci muchiile laterale au cel puțin $${k + 1}${cm}$. Suma minimă: $6 \\cdot ${k} + 8 \\cdot ${k} + 6 \\cdot ${k} + 6 \\cdot ${k + 1} = ${sum}${cm}$.`
  return made(
    stmt(`Trei piramide regulate au ca baze poligoane cu câte $m$, $n$, respectiv $p$ laturi, unde $m < n < p$. Numărul total de muchii ale celor trei piramide este $${total}$.`,
      `Arătați că $m = ${m}$, $n = ${n}$ și $p = ${p}$.`,
      `Lungimile tuturor celor $${total}$ de muchii, exprimate în centimetri, sunt numere naturale ${k === 1 ? 'nenule' : `mai mari sau egale cu $${k}$`}. Determinați suma minimă a lungimilor lor.`),
    sol(
      `O piramidă cu baza de $m$ laturi are $2m$ muchii, deci $m + n + p = ${total / 2}$. Cum $m \\geq 3$, $n \\geq m + 1$ și $p \\geq n + 1$, singura soluție este $m = ${m}$, $n = ${n}$, $p = ${p}$.`,
      why),
    () => {
      const found: number[][] = []
      for (let x = 3; x < total; x++) for (let y = x + 1; y < total; y++) for (let z = y + 1; z < total; z++) if (2 * (x + y + z) === total) found.push([x, y, z])
      const least = (sides: number) => {
        let best = Infinity
        for (let base = k; base <= k + 3; base++) for (let lat = k; lat <= 2 * k + 5; lat++)
          if (lat > base / (2 * Math.sin(Math.PI / sides)) + 1e-9) best = Math.min(best, sides * (base + lat))
        return best
      }
      return found.length === 1 && found[0].join() === [m, n, p].join() && least(m) + least(n) + least(p) === sum
    })
}

// ====================================================================================================
// G4: round bodies
// ====================================================================================================

/** p. 124, test 1, 1 */
export function cmTestSphereCylinder(rng: Rng): Made {
  const R = 3 * int(rng, 1, 14)
  return made(
    stmt(`O sferă $S(O, R)$ și un cilindru circular drept au razele de aceeași lungime $R$, iar aria totală a cilindrului este egală cu aria sferei. Dacă $R = ${R}${cm}$, calculați:`,
      'volumul $V$ al sferei;', 'lungimea generatoarei cilindrului;', 'raportul dintre volumul cilindrului și volumul sferei;',
      'aria $\\mathcal{A}$ a secțiunii axiale a cilindrului;', 'raportul dintre $\\mathcal{A}$ și aria discului de rază $R$.'),
    sol(
      `$V = \\frac{4\\pi R^3}{3} = ${pi(4 * R ** 3, 3)}${cm3}$.`,
      `$2\\pi R(G + R) = 4\\pi R^2$, deci $G = R = ${R}${cm}$.`,
      `$\\frac{\\pi R^3}{\\frac{4\\pi R^3}{3}} = \\frac{3}{4}$.`,
      `$\\mathcal{A} = 2R \\cdot G = ${2 * R * R}${cm2}$.`,
      `$\\frac{${2 * R * R}}{${pi(R * R)}} = \\frac{2}{\\pi}$.`),
    () => all(Math.abs(ball(R) / Math.PI - (4 * R ** 3) / 3) < 1e-3 * R ** 3,
      near(2 * Math.PI * R * (R + R), 4 * Math.PI * R * R), near(spin(() => R, R) / ((4 * Math.PI * R ** 3) / 3), 0.75),
      near((2 * R * R) / (Math.PI * R * R), 2 / Math.PI)))
}

/** p. 124, test 1, 2 */
export function cmTestCylinderConeFrustum(rng: Rng): Made {
  const R = int(rng, 2, 20), k = pick(rng, [2, 3]), q = k * k + k + 1
  const h = (3 * R) / q, whole = Math.floor((3 * R) / q), rest = (3 * R) % q
  const H = rest === 0 ? String(whole) : whole === 0 ? frac(3 * R, q) : `${whole}${frac(rest, q)}`
  return made(
    stmt(`Un cilindru circular drept are înălțimea și raza bazei de lungime $R$. Pentru $R = ${R}${cm}$, calculați:`,
      'volumul $V$ al cilindrului;', 'înălțimea conului circular drept cu raza bazei $R$ și volumul $V$;',
      `raza bazei mari a trunchiului de con circular drept cu raza bazei mici $R$, volumul $V$ și înălțimea de $${H}${cm}$.`),
    sol(
      `$V = \\pi R^2 \\cdot R = ${pi(R ** 3)}${cm3}$.`,
      `$\\frac{\\pi \\cdot ${R * R} \\cdot h}{3} = ${pi(R ** 3)}$, deci $h = ${3 * R}${cm}$.`,
      `$\\frac{\\pi \\cdot ${frac(3 * R, q)}}{3} \\left(x^2 + ${R}x + ${R * R}\\right) = ${pi(R ** 3)}$, adică $x^2 + ${R}x - ${(q - 1) * R * R} = 0$. Soluția pozitivă este $x = ${k * R}${cm}$.`),
    () => {
      const V = spin(() => R, R)
      return all(near(V, Math.PI * R ** 3), near(spin((x) => R * (1 - x / (3 * R)), 3 * R), V), near(spin((x) => k * R - ((k - 1) * R * x) / h, h), V))
    })
}

/** p. 124, test 2, 1 */
export function cmTestFrustumGolden(rng: Rng): Made {
  const a = int(rng, 2, 30), r = (a * (Math.sqrt(5) - 1)) / 2
  const r2 = a % 2 ? `\\frac{${a}\\left(\\sqrt{5} - 1\\right)}{2}` : a === 2 ? '\\sqrt{5} - 1' : `${a / 2}\\left(\\sqrt{5} - 1\\right)`
  return made(
    stmt(`Un trunchi de con circular drept are bazele $D(O_1, R_1)$ și $D(O_2, R_2)$. Se știe că $R_1 = ${a}${cm}$, $O_1O_2 = ${2 * a}${cm}$, iar volumul trunchiului este egal cu $\\frac{4\\pi R_1^3}{3}$.`,
      'Calculați volumul trunchiului de con.', 'Dacă $S$ este mijlocul segmentului $O_1O_2$, calculați volumul $V_1$ al conului cu baza $D(O_1, R_1)$ și vârful $S$.',
      'Arătați că $R_1 > R_2$.', `Arătați că $R_2$ este soluție a ecuației $x^2 + ${a}x - ${a * a} = 0$.`,
      'Calculați $E = \\frac{V_1}{V_2} - \\frac{3 + \\sqrt{5}}{2}$, unde $V_2$ este volumul conului cu baza $D(O_2, R_2)$ și vârful $S$.'),
    sol(
      `$V = ${pi(4 * a ** 3, 3)}${cm3}$.`,
      `$V_1 = \\frac{\\pi \\cdot ${a}^2 \\cdot ${a}}{3} = ${pi(a ** 3, 3)}${cm3}$.`,
      `Dacă $R_2 \\geq R_1$, atunci $V \\geq \\pi \\cdot R_1^2 \\cdot O_1O_2 = ${pi(2 * a ** 3)} > ${pi(4 * a ** 3, 3)}$, imposibil. Deci $R_1 > R_2$.`,
      `$\\frac{\\pi \\cdot ${2 * a}}{3}\\left(${a * a} + ${a}R_2 + R_2^2\\right) = ${pi(4 * a ** 3, 3)}$, deci $R_2^2 + ${a}R_2 - ${a * a} = 0$.`,
      `$R_2 = ${r2}${cm}$, iar $\\frac{V_1}{V_2} = \\frac{R_1^2}{R_2^2} = \\frac{3 + \\sqrt{5}}{2}$. Deci $E = 0$.`),
    () => {
      const V = spin((x) => a + ((r - a) * x) / (2 * a), 2 * a), V1 = spin((x) => a * (1 - x / a), a), V2 = spin((x) => r * (1 - x / a), a)
      return all(near(V, (4 * Math.PI * a ** 3) / 3), near(V1, (Math.PI * a ** 3) / 3), r < a, near(r * r + a * r, a * a), near(V1 / V2, (3 + Math.sqrt(5)) / 2))
    })
}

/** The natural (generator, big radius) of a frustum with small radius r and lateral area π·r·g. */
const frustumPairs = (r: number, g: number) => {
  const out: [number, number][] = []
  for (let d = 2 * r + 1; d <= r * g; d++) if ((r * g) % d === 0 && (r * g) / d > d - 2 * r) out.push([(r * g) / d, d - r])
  return out
}
const CONES: [number, number, number][] = []
for (let r = 3; r <= 40; r++) for (let h = 3; h <= 60; h++) {
  const g = Math.hypot(r, h)
  if (Number.isInteger(g) && frustumPairs(r, g).length === 1) CONES.push([r, h, g])
}

/** p. 124, test 2, 2 */
export function cmTestConeAsFrustum(rng: Rng): Made {
  const [r, h, g] = pick(rng, CONES)
  const [[gt, big]] = frustumPairs(r, g)
  return made(
    stmt(`Un con circular drept are raza bazei $${r}${cm}$ și înălțimea $${h}${cm}$. Aria laterală a conului este egală cu aria laterală a unui trunchi de con circular drept cu raza bazei mici de $${r}${cm}$.`,
      'Calculați lungimea generatoarei conului.', 'Calculați aria laterală a trunchiului de con.',
      'Determinați generatoarea și raza bazei mari ale trunchiului, știind că se exprimă (în cm) prin numere naturale.'),
    sol(
      `$G = \\sqrt{${r}^2 + ${h}^2} = ${g}${cm}$.`,
      `Este egală cu aria laterală a conului: $\\pi \\cdot ${r} \\cdot ${g} = ${pi(r * g)}${cm2}$.`,
      `$\\pi g(R + ${r}) = ${pi(r * g)}$, deci $g(R + ${r}) = ${r * g}$, cu $R > ${r}$ și $g > R - ${r}$. Dintre divizorii lui $${r * g}$ convine doar $g = ${gt}${cm}$, $R = ${big}${cm}$.`),
    () => {
      let count = 0
      for (let a = 1; a <= r * g; a++) for (let R = r + 1; R <= r * g; R++) if (a * (R + r) === r * g && a > R - r) count += a === gt && R === big ? 1 : 100
      return count === 1 && near(g, Math.hypot(r, h))
    })
}

// ---------- sheet G4 ----------
/** p. 125, G4, 1a */
export function cmSheetCylinderVolume(rng: Rng): Made {
  const r = int(rng, 2, 12), h = int(rng, 2, 15)
  return made(
    `Un cilindru circular drept are aria unei baze $\\mathcal{A}_B = ${pi(r * r)}${cm2}$ și înălțimea $h = ${h}${cm}$. Completați: volumul cilindrului este egal cu … $${cm3}$.`,
    `$V = \\mathcal{A}_B \\cdot h = ${pi(r * r)} \\cdot ${h} = ${pi(r * r * h)}${cm3}$.`,
    () => near(spin(() => r, h), r * r * h * Math.PI))
}

/** p. 125, G4, 1b */
export function cmSheetConeLateral(rng: Rng): Made {
  const r = int(rng, 2, 12), g = r + int(rng, 1, 12)
  return made(
    `Într-un con circular drept, lungimea cercului de bază este $${pi(2 * r)}${cm}$, iar generatoarea are $${g}${cm}$. Completați: aria laterală a conului este egală cu … $${cm2}$.`,
    `$2\\pi R = ${pi(2 * r)}$, deci $R = ${r}${cm}$. $\\mathcal{A}_l = \\pi R G = ${pi(r * g)}${cm2}$.`,
    () => near((2 * Math.PI * r * g) / 2, r * g * Math.PI))
}

/** p. 125, G4, 1c */
export function cmSheetSphereDisc(rng: Rng): Made {
  const R = int(rng, 2, 25)
  return made(
    `O sferă $S(O, R)$ are aria egală cu $${pi(4 * R * R)}${cm2}$. Completați: aria discului $D(O, R)$ este egală cu … $${cm2}$.`,
    `Aria sferei este $4\\pi R^2$, adică de $4$ ori aria discului: $\\pi R^2 = ${pi(4 * R * R)} : 4 = ${pi(R * R)}${cm2}$.`,
    () => Math.abs(ball(R) - (4 * Math.PI * R ** 3) / 3) < 1e-3 * R ** 3 && near((3 * ((4 * Math.PI * R ** 3) / 3)) / R, 4 * Math.PI * R * R))
}

/** p. 125, G4, 1d */
export function cmSheetFrustumVolume(rng: Rng): Made {
  let R = 0, r = 0, h = 0
  do {
    r = int(rng, 2, 10)
    R = r + int(rng, 1, 6)
    h = int(rng, 3, 12)
  } while ((h * (R * R + r * r + R * r)) % 3)
  const v = (h * (R * R + r * r + R * r)) / 3
  return made(
    `Un trunchi de con circular drept are $R = ${R}${cm}$, $r = ${r}${cm}$ și $h = ${h}${cm}$. Completați: volumul trunchiului de con este egal cu … $${cm3}$.`,
    `$V = \\frac{\\pi h}{3}\\left(R^2 + r^2 + Rr\\right) = \\frac{\\pi \\cdot ${h}}{3}\\left(${R * R} + ${r * r} + ${R * r}\\right) = ${pi(v)}${cm3}$.`,
    () => near(spin((x) => R + ((r - R) * x) / h, h), v * Math.PI))
}

/** p. 125, G4, 2 */
export function cmSheetCylinderAxial(rng: Rng): Made {
  const r = int(rng, 3, 15), h = int(rng, 2, 2 * r - 1), D = 2 * r, S = D * h, d2 = D * D + h * h
  return made(
    stmt(`Dreptunghiul $ABB'A'$ este o secțiune axială a unui cilindru circular drept, $O$ și $O'$ fiind mijloacele segmentelor $AB$ și $A'B'$. Aria dreptunghiului este $${S}${cm2}$, iar înălțimea cilindrului este mai mică decât diametrul bazei.`,
      'Calculați aria laterală a cilindrului.', `Dacă $AB' = ${root(d2)}${cm}$, calculați volumul cilindrului.`),
    sol(
      `$2R \\cdot h = ${S}$, deci $\\mathcal{A}_l = 2\\pi R h = ${pi(S)}${cm2}$.`,
      `Din $(2R)^2 + h^2 = ${d2}$ și $2R \\cdot h = ${S}$ rezultă $2R + h = ${D + h}$ și $2R - h = ${D - h}$. Deci $R = ${r}${cm}$, $h = ${h}${cm}$ și $V = ${pi(r * r * h)}${cm3}$.`),
    () => all(D > h, near(D * h, S), near(Math.hypot(D, h) ** 2, d2), near((D + h) ** 2, d2 + 2 * S), near((D - h) ** 2, d2 - 2 * S), near(spin(() => r, h), r * r * h * Math.PI)))
}

/** p. 126, G4, 3 */
export function cmSheetSphereConeSector(rng: Rng): Made {
  const R = int(rng, 2, 30)
  return made(
    stmt(`Se consideră o sferă $S(O, R)$, cu $R = ${R}${cm}$.`,
      'Calculați volumul sferei.', 'Un con circular drept are raza bazei egală cu $R$ și aria laterală egală cu aria sferei. Determinați măsura unghiului la centru al sectorului de cerc obținut prin desfășurarea suprafeței laterale a conului.'),
    sol(
      `$V = \\frac{4\\pi R^3}{3} = ${pi(4 * R ** 3, 3)}${cm3}$.`,
      `$\\pi R G = 4\\pi R^2$, deci $G = 4R = ${4 * R}${cm}$. Din $\\frac{u}{360} = \\frac{R}{G} = \\frac{1}{4}$ rezultă $u = ${deg(90)}$.`),
    () => all(Math.abs(ball(R) - (4 * Math.PI * R ** 3) / 3) < 1e-3 * R ** 3, near((90 / 360) * Math.PI * (4 * R) ** 2, 4 * Math.PI * R * R), near((90 / 360) * 2 * Math.PI * 4 * R, 2 * Math.PI * R)))
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm40-space', label: '', topic: 'Geometrie', joins: 'viii-space',
    forms: { 1: [cmSheetCubeAngle, cmSheetCubeLines], 2: [], 3: [] },
  },
  {
    id: 'viii-cm40-dihedral', label: '', topic: 'Geometrie', joins: 'viii-dihedral',
    forms: { 1: [], 2: [cmTestCubeAngles], 3: [] },
  },
  {
    id: 'viii-cm40-prisms', label: '', topic: 'Geometrie', joins: 'viii-prisms',
    forms: { 1: [cmSheetPrismLateral], 2: [cmTestPrismDistance, cmTestTriPrismAreas], 3: [cmTestPrismHexagon] },
  },
  {
    id: 'viii-cm40-cuboid', label: '', topic: 'Geometrie', joins: 'viii-cuboid',
    forms: {
      1: [cmSheetCubeFaceDiagonal, cmSheetCubeDiagonal, cmSheetBoxVolume, cmSheetCubeArea],
      2: [cmTestCuboidAngles, cmSheetCuboidSquareSection, cmTestCubeTotalArea, cmSheetCuboidTriPrism],
      3: [cmTestBoxCubes, cmSheetUnitCubes],
    },
  },
  {
    id: 'viii-cm40-pyramids', label: '', topic: 'Geometrie', joins: 'viii-pyramids',
    forms: {
      1: [cmSheetPyramidVolume],
      2: [cmTestTriPyramidDistances, cmSheetPyramidFaceArea, cmTestPyramidFaceHalf, cmSheetPyramidAreaRatio, cmSheetPyramidTetrahedron],
      3: [cmTestPyramidProjections, cmTestCornerPyramid, cmTestTriPyramidFindEdge, cmSheetThreePyramidEdges],
    },
  },
  {
    id: 'viii-cm40-frustums', label: '', topic: 'Geometrie', joins: 'viii-frustums',
    forms: {
      1: [cmSheetFrustumLateral, cmSheetHexPyramidMidSection, cmSheetSphereDisc, cmSheetFrustumVolume],
      2: [cmTestSphereCylinder, cmSheetSphereConeSector],
      3: [cmTestFrustumAxial, cmTestPyramidFrustum, cmTestFrustumGolden, cmTestConeAsFrustum],
    },
  },
  {
    id: 'viii-cm40-round', label: '', topic: 'Geometrie', joins: 'viii-round',
    forms: {
      1: [cmSheetCylinderVolume, cmSheetConeLateral],
      2: [cmTestConeAxial, cmSheetCylinderAxial],
      3: [cmTestCylinderSquare, cmTestCylinderConeFrustum],
    },
  },
]
