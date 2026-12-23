// Clubul matematicienilor VIII, part I, lessons III.13 (perpendicular planes) and III.14 (diagonal and axial sections),
// pp. 159–166; answers on pp. 239–242. Exersare = level 1, Consolidare = 2, Aprofundare = 3.
// Pure proofs and "șapte stele" are skipped; the proofs without data on the usual solids became true/false items.
// Book errors: III.13 ex. 15 gives AB = 8, AA' = 4, but the claim needs AD = 4 (AD is missing);
// III.14 ex. 14 is inconsistent (perimeter 40, area 40, h = r give r = 4, R = 6, so G = 2√5, not 10).
import { BOX, PYR4, TETRA, box, pyr4 } from '../models/data/shapes'
import type { Fig, P3 } from '../models/figure'
import { solidSketch } from './figures'
import { de, int, pick, root, shuffle, surd, type Rng } from './tex'
import type { Made } from './generators'
import { lines, near, show, type Kind8 } from './alg8'

const cm = '\\text{ cm}'
const cm2 = '\\text{ cm}^2'
const S2 = Math.SQRT2
const S3 = Math.sqrt(3)
const items = (l: string[]) => l.map((t, i) => `${'abcdefgh'[i]}) ${t}`)
/** k·x, with 1 left out before a letter or π */
const k1 = (n: number) => (n === 1 ? '' : String(n))

// ---------- coordinates, for the checks ----------
const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const plus = (a: P3, b: P3, k = 1): P3 => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]]
const mid = (a: P3, b: P3): P3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a: P3) => Math.sqrt(dot(a, a))
const dist = (a: P3, b: P3) => norm(sub(a, b))
const normal = (a: P3, b: P3, c: P3) => cross(sub(b, a), sub(c, a))
const toPlane = (p: P3, a: P3, b: P3, c: P3) => Math.abs(dot(sub(p, a), normal(a, b, c))) / norm(normal(a, b, c))
const perp = (u: P3, v: P3) => Math.abs(dot(u, v)) < 1e-9 * Math.max(1, norm(u) * norm(v))
const par = (u: P3, v: P3) => norm(cross(u, v)) < 1e-9 * Math.max(1, norm(u) * norm(v))
const triangle = (a: P3, b: P3, c: P3) => norm(normal(a, b, c)) / 2

// ---------- true or false on a solid ----------

/** A statement "x ⊥ (plane)": x a plane (three points) or a line (two), with the reason the book's theorems give. */
interface Claim { a: string[]; b: string[]; ok: boolean; why: string }
const C = (a: string, b: string, ok: boolean, why: string): Claim => ({ a: a.split(' '), b: b.split(' '), ok, why })
const tname = (p: string[]) => (p.length === 3 ? `(${p.join('')})` : p.join(''))
const holds = (p: Record<string, P3>, c: Claim) => {
  const n = normal(p[c.b[0]], p[c.b[1]], p[c.b[2]])
  return c.a.length === 2 ? par(sub(p[c.a[1]], p[c.a[0]]), n) : perp(normal(p[c.a[0]], p[c.a[1]], p[c.a[2]]), n)
}
/** Four statements out of the pool, at least one true and one false. */
function judge(rng: Rng, intro: string, p: Record<string, P3>, pool: Claim[], fig?: Fig): Made {
  let chosen: Claim[]
  do chosen = shuffle(rng, pool).slice(0, 4)
  while (chosen.every((c) => c.ok) || chosen.every((c) => !c.ok))
  return {
    text: lines(`${intro} Stabiliți valoarea de adevăr a fiecărei propoziții și justificați.`,
      ...items(chosen.map((c) => `$${tname(c.a)} \\perp ${tname(c.b)}$`))),
    solution: lines(...items(chosen.map((c) => `**${c.ok ? 'Adevărat' : 'Fals'}.** ${c.why}`))),
    ...(fig ? { fig } : { noFig: true }),
    verify: () => chosen.every((c) => holds(p, c) === c.ok),
  }
}

// ================= III.13 plane perpendiculare =================

/** p. 159, ex. 1 (with the figure of the cube) */
export function cmCubePlanes(rng: Rng): Made {
  const a = int(rng, 2, 15)
  const p = box(a, a, a)
  return judge(rng, `În figură este reprezentat cubul $ABCDA'B'C'D'$ cu muchia de ${a} cm.`, p, [
    C('A B', "B C C'", true, "$AB \\perp BC$ și $AB \\perp BB'$, deci $AB \\perp (BCC')$."),
    C('A B C', "B C C'", true, "$AB \\subset (ABC)$ și $AB \\perp (BCC')$."),
    C("A A'", 'A B C', true, "$AA' \\perp AB$ și $AA' \\perp AD$."),
    C("A C C'", 'A B C', true, "$AA' \\subset (ACC')$ și $AA' \\perp (ABC)$."),
    C("B D D'", "A C C'", true, "$BD \\perp AC$ și $BD \\perp AA'$, deci $BD \\perp (ACC')$, iar $BD \\subset (BDD')$."),
    C("A C C'", "B C C'", false, "Planele au în comun dreapta $CC'$, iar $AC \\perp CC'$ și $BC \\perp CC'$; unghiul lor este $\\sphericalangle ACB = 45^\\circ$."),
    C("A B C'", 'A B C', false, "Unghiul planelor este $\\sphericalangle C'BC = 45^\\circ$."),
    C('A C', "B C C'", false, "Unghiul dintre $AC$ și $BC$ este de $45^\\circ$, deci $AC$ nu este perpendiculară pe $(BCC')$."),
  ], solidSketch(p, BOX, 150))
}

/** p. 159, ex. 3 (with the figure of the tetrahedron) */
export function cmTrirectangular(rng: Rng): Made {
  const [a, b, c] = shuffle(rng, [3, 4, 5, 6, 7, 8, 9, 10, 12])
  const O: P3 = [0, 0, 0], A: P3 = [0, 0, a], B: P3 = [0, -b, 0], Cp: P3 = [c, 0, 0]
  const M = plus(B, sub(Cp, B), (b * b) / (b * b + c * c))
  const p = { O, A, B, C: Cp, M }
  // drawn with fixed proportions, as in the book
  const draw: Record<string, P3> = { O: [0, 0, 0], A: [0, 0, 100], B: [-35, -95, 0], C: [125, 0, 0] }
  draw.M = plus(draw.B, sub(draw.C, draw.B), 0.6)
  return judge(rng, `Tetraedrul $OABC$ din figură are $\\sphericalangle AOB = \\sphericalangle AOC = \\sphericalangle BOC = 90^\\circ$, $OA = ${a}${cm}$, $OB = ${b}${cm}$, $OC = ${c}${cm}$ și $OM \\perp BC$, $M \\in BC$.`, p, [
    C('O B C', 'O A C', true, "$OB \\perp OA$ și $OB \\perp OC$, deci $OB \\perp (OAC)$, iar $OB \\subset (OBC)$."),
    C('O B C', 'O A M', true, '$BC \\perp OM$ și $BC \\perp OA$, deci $BC \\perp (OAM)$, iar $BC \\subset (OBC)$.'),
    C('O A', 'O B C', true, '$OA \\perp OB$ și $OA \\perp OC$.'),
    C('A B C', 'O A M', true, '$BC \\perp (OAM)$ și $BC \\subset (ABC)$.'),
    C('O A B', 'O A C', true, '$OB \\perp (OAC)$ și $OB \\subset (OAB)$.'),
    C('A B C', 'O B C', false, 'Unghiul celor două plane este $\\sphericalangle AMO$, care este ascuțit.'),
    C('O A M', 'O A C', false, 'Planele au în comun dreapta $OA$; unghiul lor este $\\sphericalangle MOC$, care este ascuțit.'),
    C('O M', 'A B C', false, '$\\triangle AOM$ este dreptunghic în $O$, deci $\\sphericalangle OMA < 90^\\circ$: $OM$ nu este perpendiculară pe $AM$.'),
  ], solidSketch(draw, TETRA('O', 'A', 'B', 'C'), 170, { seg: 'O-M A-M', dot: 'M', l: { M: 's' } }))
}

/** p. 159, ex. 5 */
export function cmSquarePyramidPlanes(rng: Rng): Made {
  const l = int(rng, 4, 16), h = int(rng, 3, 20)
  const p = pyr4(l, h)
  p.M = mid(p.V, p.A)
  return judge(rng, `Fie piramida patrulateră regulată $VABCD$ cu $AB = ${l}${cm}$, înălțimea $VO = ${h}${cm}$ și $M$ mijlocul muchiei $VA$.`, p, [
    C('V A C', 'A B C', true, '$VO \\perp (ABC)$ și $VO \\subset (VAC)$.'),
    C('V A C', 'M B D', true, '$BD \\perp AC$ și $BD \\perp VO$, deci $BD \\perp (VAC)$, iar $BD \\subset (MBD)$.'),
    C('V B D', 'A B C', true, '$VO \\perp (ABC)$ și $VO \\subset (VBD)$.'),
    C('V B D', 'V A C', true, '$BD \\perp (VAC)$ și $BD \\subset (VBD)$.'),
    C('B D', 'V A C', true, '$BD \\perp AC$ și $BD \\perp VO$.'),
    C('V A B', 'A B C', false, 'Unghiul celor două plane este unghiul dintre apotema piramidei și apotema bazei, care este ascuțit.'),
    C('V A', 'A B C', false, 'Proiecția lui $VA$ pe bază este $AO \\neq 0$, deci $VA$ este oblică față de $(ABC)$.'),
    C('A C', 'V A B', false, 'Unghiul dintre $AC$ și $AB$ este de $45^\\circ$, deci $AC$ nu este perpendiculară pe $(VAB)$.'),
  ])
}

/** p. 159, ex. 4 */
export function cmTriPyramidPlanes(rng: Rng): Made {
  const l = int(rng, 4, 16), h = int(rng, 3, 20)
  const A: P3 = [0, 0, 0], B: P3 = [l, 0, 0], Cp: P3 = [l / 2, (l * S3) / 2, 0], O: P3 = [l / 2, (l * S3) / 6, 0]
  const p = { A, B, C: Cp, O, V: plus(O, [0, 0, h]), M: mid(A, B) }
  return judge(rng, `Fie piramida triunghiulară regulată $VABC$ cu $AB = ${l}${cm}$, înălțimea $VO = ${h}${cm}$ și $M$ mijlocul muchiei $AB$.`, p, [
    C('V M C', 'A B C', true, '$VO \\perp (ABC)$ și $VO \\subset (VMC)$.'),
    C('V M C', 'V A B', true, '$AB \\perp MC$ și $AB \\perp VM$, deci $AB \\perp (VMC)$, iar $AB \\subset (VAB)$.'),
    C('A B', 'V M C', true, '$AB \\perp MC$ (mediană în triunghiul echilateral) și $AB \\perp VM$.'),
    C('V O C', 'A B C', true, '$VO \\perp (ABC)$ și $VO \\subset (VOC)$.'),
    C('V O M', 'V A B', true, '$AB \\perp (VOM)$ și $AB \\subset (VAB)$.'),
    C('V A B', 'A B C', false, 'Unghiul celor două plane este $\\sphericalangle VMO$, care este ascuțit.'),
    C('V C', 'A B C', false, 'Proiecția lui $VC$ pe bază este $OC \\neq 0$, deci $VC$ este oblică față de $(ABC)$.'),
    C('V A C', 'A B C', false, 'Unghiul celor două plane este unghiul dintre apotema feței $VAC$ și apotema bazei, care este ascuțit.'),
  ])
}

/** p. 160, ex. 7 */
export function cmHexPrismPlanes(rng: Rng): Made {
  const l = int(rng, 2, 12), h = int(rng, 3, 20)
  const p: Record<string, P3> = {}
  'ABCDEF'.split('').forEach((n, i) => {
    const t = ((240 + 60 * i) * Math.PI) / 180
    p[n] = [l * Math.cos(t), l * Math.sin(t), 0]
    p[`${n}'`] = [l * Math.cos(t), l * Math.sin(t), h]
  })
  return judge(rng, `Fie prisma hexagonală regulată $ABCDEFA'B'C'D'E'F'$ cu $AB = ${l}${cm}$ și $AA' = ${h}${cm}$.`, p, [
    C("A E E'", "A' B' C'", true, "$EE' \\perp (A'B'C')$ și $EE' \\subset (AEE')$."),
    C("A B B'", "B D D'", true, "$AB \\perp BD$ și $AB \\perp BB'$, deci $AB \\perp (BDD')$, iar $AB \\subset (ABB')$."),
    C('A B', "B D D'", true, "$\\sphericalangle ABD = 90^\\circ$ ($AD$ este diametru) și $AB \\perp BB'$."),
    C("A D D'", 'A B C', true, "$DD' \\perp (ABC)$ și $DD' \\subset (ADD')$."),
    C("B F F'", "A D D'", true, "$BF \\perp AD$ și $BF \\perp DD'$, deci $BF \\perp (ADD')$."),
    C("A B B'", "B C C'", false, "Unghiul planelor este suplementul lui $\\sphericalangle ABC = 120^\\circ$, adică $60^\\circ$."),
    C("A D D'", "A B B'", false, "Planele au în comun dreapta $AA'$; unghiul lor este $\\sphericalangle BAD = 60^\\circ$."),
    C("A C C'", "B D D'", false, "Ambele plane sunt perpendiculare pe bază, deci unghiul lor este cel dintre $AC$ și $BD$, de $60^\\circ$."),
  ])
}

/** p. 160, ex. 8 (with the figure of the frustum) */
export function cmFrustumPlanes(rng: Rng): Made {
  const a = 2 * int(rng, 5, 12), b = 2 * int(rng, 2, 4), h = int(rng, 3, 15)
  const tri = (l: number, z: number): P3[] => [150, 270, 30].map((g) => {
    const t = (g * Math.PI) / 180
    return [(l / S3) * Math.cos(t), (l / S3) * Math.sin(t), z] as P3
  })
  const [A, B, Cp] = tri(a, 0), [A1, B1, C1] = tri(b, h)
  const p: Record<string, P3> = { A, B, C: Cp, "A'": A1, "B'": B1, "C'": C1, O: [0, 0, 0], "O'": [0, 0, h], M: mid(B, Cp), "M'": mid(B1, C1) }
  const [d0, d1, d2] = tri(130, 0), [u0, u1, u2] = tri(65, 75)
  const draw: Record<string, P3> = { A: d0, B: d1, C: d2, "A'": u0, "B'": u1, "C'": u2, O: [0, 0, 0], "O'": [0, 0, 75] }
  const faces = "A-B-C A'-B'-C' A-B-B'-A' B-C-C'-B' C-A-A'-C'"
  return judge(rng, `În figură este reprezentat trunchiul de piramidă triunghiulară regulată $ABCA'B'C'$ cu $AB = ${a}${cm}$, $A'B' = ${b}${cm}$ și înălțimea de ${h} cm; $O$ și $O'$ sunt centrele bazelor, iar $M$ și $M'$ mijloacele muchiilor $BC$ și $B'C'$.`, p, [
    C("O A A'", 'A B C', true, "$OO' \\perp (ABC)$ și $OO' \\subset (OAA')$."),
    C("B C C'", "O M M'", true, "$BC \\perp OM$ și $BC \\perp MM'$, deci $BC \\perp (OMM')$, iar $BC \\subset (BCC')$."),
    C("B C C'", "M A O'", true, "$BC \\perp (MAO')$ și $BC \\subset (BCC')$."),
    C("O B' C'", "A M M'", true, "$B'C' \\perp (AMM')$ și $B'C' \\subset (OB'C')$."),
    C('B C', "A M M'", true, "$BC \\perp AM$ și $BC \\perp MM'$."),
    C("B C C'", 'A B C', false, "Unghiul celor două plane este $\\sphericalangle M'MO$, care este ascuțit."),
    C("A A'", 'A B C', false, "Muchia laterală este oblică față de bază: proiecția ei pe $(ABC)$ este pe $AO$, de lungime nenulă."),
    C("A B B'", "B C C'", false, `Planele $(ABB')$ și $(BCC')$ ar fi perpendiculare doar dacă înălțimea ar fi $\\frac{AB - A'B'}{\\sqrt{6}} = \\frac{${a - b}}{\\sqrt{6}}$ cm, dar ea este de ${h} cm.`),
  ], solidSketch(draw, faces, 170, { dot: "O O'", l: { O: 'e', "O'": 'e', "B'": 's' } }))
}

/** p. 160, ex. 10 */
export function cmPlaneStatements(rng: Rng): Made {
  const x: P3 = [1, 0, 0], y: P3 = [0, 1, 0], z: P3 = [0, 0, 1], slant: P3 = [0, 1, 1]
  const nBase = z
  const pool: { s: string; ok: boolean; why: string; check: () => boolean }[] = [
    { s: 'Dacă două plane sunt perpendiculare, atunci orice dreaptă conținută într-unul dintre ele este perpendiculară pe celălalt plan.', ok: false,
      why: 'Contraexemplu: dreapta de intersecție a planelor este inclusă în ambele.', check: () => par(x, nBase) },
    { s: 'Dacă $\\alpha \\cap \\beta = d$, iar $\\alpha$ conține o dreaptă perpendiculară pe $d$, atunci $\\alpha \\perp \\beta$.', ok: false,
      why: 'Orice plan care trece prin $d$ conține o perpendiculară pe $d$, chiar dacă face cu $\\beta$ un unghi de $45^\\circ$.', check: () => !perp(x, slant) || par(slant, nBase) },
    { s: 'Două plane diferite, perpendiculare pe un al treilea plan, sunt paralele între ele.', ok: false,
      why: 'Contraexemplu: două fețe laterale alăturate ale unui cub sunt perpendiculare pe bază, dar se intersectează.', check: () => par(y, x) },
    { s: 'Dacă $\\alpha \\perp \\beta$ și $\\gamma \\parallel \\alpha$, atunci $\\gamma \\perp \\beta$.', ok: true,
      why: 'O perpendiculară din $\\alpha$ pe $\\beta$ are o paralelă în $\\gamma$, perpendiculară pe $\\beta$.', check: () => perp(y, nBase) },
    { s: 'Dacă o dreaptă $d$ este perpendiculară pe planul $\\alpha$, atunci orice plan care conține dreapta $d$ este perpendicular pe $\\alpha$.', ok: true,
      why: 'Este chiar condiția de perpendicularitate a două plane.', check: () => [x, y, slant].every((u) => perp(cross(z, u), nBase)) },
    { s: 'Dacă $\\alpha \\perp \\beta$, $\\alpha \\cap \\beta = g$, $d \\subset \\alpha$ și $d \\perp g$, atunci $d \\perp \\beta$.', ok: true,
      why: 'Este teorema despre perpendiculara pe dreapta de intersecție.', check: () => perp(z, x) && par(z, nBase) },
    { s: 'Dacă $\\alpha \\cap \\beta = d$, $\\alpha \\perp \\gamma$ și $\\beta \\perp \\gamma$, atunci $d \\perp \\gamma$.', ok: true,
      why: 'Dreapta de intersecție a două plane perpendiculare pe $\\gamma$ este perpendiculară pe $\\gamma$.', check: () => par(cross(x, y), nBase) },
    { s: 'Dacă $\\alpha \\perp \\beta$ și $d \\parallel \\alpha$, atunci $d \\perp \\beta$.', ok: false,
      why: 'Contraexemplu: o paralelă $d$ la dreapta de intersecție a planelor, exterioară ambelor plane, este paralelă cu $\\alpha$, dar și cu $\\beta$, deci nu este perpendiculară pe $\\beta$.', check: () => par(x, nBase) },
    { s: 'Prin o dreaptă oblică față de planul $\\alpha$ trec o infinitate de plane perpendiculare pe $\\alpha$.', ok: false,
      why: 'Există un singur astfel de plan: cel determinat de dreaptă și de proiecția ei pe $\\alpha$.', check: () => perp(cross(slant, x), nBase) },
  ]
  let chosen: typeof pool
  do chosen = shuffle(rng, pool).slice(0, 4)
  while (chosen.every((c) => c.ok) || chosen.every((c) => !c.ok))
  return {
    text: lines('Precizați și justificați valoarea de adevăr a următoarelor propoziții.', ...items(chosen.map((c) => c.s))),
    solution: lines(...items(chosen.map((c) => `**${c.ok ? 'Adevărat' : 'Fals'}.** ${c.why}`))),
    noFig: true,
    verify: () => chosen.every((c) => c.check() === c.ok),
  }
}

/** p. 160, ex. 11 */
export function cmCubePlanesMore(rng: Rng): Made {
  const a = int(rng, 2, 15)
  const p = box(a, a, a)
  p.M = mid(p.B, p["B'"])
  return judge(rng, `Fie cubul $ABCDA'B'C'D'$ cu muchia de ${a} cm și $M$ mijlocul muchiei $BB'$.`, p, [
    C("A B' D'", "A C C'", true, "$B'D' \\perp (ACC')$ și $B'D' \\subset (AB'D')$."),
    C("C' B D", "A C C'", true, "$BD \\perp (ACC')$ și $BD \\subset (C'BD)$."),
    C("M C' D'", "A D D'", true, "$C'D' \\perp (ADD')$ și $C'D' \\subset (MC'D')$."),
    C('M A C', "B D D'", true, "$AC \\perp (BDD')$ și $AC \\subset (MAC)$."),
    C("A' B C", "A B' C'", true, "$A'B \\perp AB'$ (diagonalele feței) și $A'B \\perp B'C'$, deci $A'B \\perp (AB'C')$, iar $A'B \\subset (A'BC)$."),
    C("A B' D'", 'A B C', false, "Planul $(AB'D')$ face cu planul bazei un unghi al cărui cosinus este $\\frac{\\sqrt{3}}{3}$."),
    C("C' B D", 'A B C', false, "Unghiul lor este $\\sphericalangle C'OC$, cu $O$ centrul bazei, care este ascuțit."),
    C('M A C', 'A B C', false, "Unghiul lor este $\\sphericalangle MOB$, cu $O$ centrul bazei, care este ascuțit."),
  ])
}

/** p. 160, ex. 15 (AD is missing in the book; here it is given) */
export function cmCuboidMidPlanes(rng: Rng): Made {
  const t = int(rng, 2, 9), h = int(rng, 2, 14)
  const yes = rng() < 0.6
  const d = yes ? t : t + pick(rng, [1, 2, 3, 4])
  const a = 2 * t
  const p = box(a, d, h)
  const M = mid(p.A, p.B)
  const s = d * d + t * t
  return {
    text: `Fie paralelipipedul dreptunghic $ABCDA'B'C'D'$ cu $AB = ${a}${cm}$, $AD = ${d}${cm}$ și $AA' = ${h}${cm}$, iar $M$ și $M'$ mijloacele muchiilor $AB$, respectiv $A'B'$. Stabiliți dacă planele $(DMM')$ și $(CMM')$ sunt perpendiculare.`,
    solution: lines(
      "$MM' \\parallel AA'$, deci $MM' \\perp (ABC)$. Planele au în comun dreapta $MM'$, iar $DM \\perp MM'$ și $CM \\perp MM'$: unghiul lor este $\\sphericalangle DMC$.",
      show(`DM^2 = CM^2 = AD^2 + AM^2 = ${d * d} + ${t * t} = ${s}, \\quad DC^2 = ${a * a}`),
      yes
        ? `$DM^2 + CM^2 = ${2 * s} = DC^2$, deci $\\sphericalangle DMC = 90^\\circ$: **planele sunt perpendiculare**.`
        : `$DM^2 + CM^2 = ${2 * s} \\neq ${a * a}$, deci $\\sphericalangle DMC \\neq 90^\\circ$: **planele nu sunt perpendiculare**.`,
    ),
    noFig: true,
    verify: () => perp(normal(p.D, M, plus(M, [0, 0, h])), normal(p.C, M, plus(M, [0, 0, h]))) === yes,
  }
}

/** p. 160, ex. 16 */
export function cmFoldedEquilateral(rng: Rng): Made {
  const a = 2 * int(rng, 1, 24)
  const h = (a * S3) / 2
  const A: P3 = [-a / 2, 0, 0], Cp: P3 = [a / 2, 0, 0], B: P3 = [0, h, 0], D: P3 = [0, 0, h]
  const M: P3 = [0, 0, 0], N = mid(B, D)
  return {
    text: `Tetraedrul $ABCD$ are fețele $ABC$ și $ACD$ triunghiuri echilaterale, $AB = ${a}${cm}$ și $(ABC) \\perp (ACD)$. Se consideră $M \\in AC$, cu $BM \\perp AC$, și $N \\in BD$, cu $AN \\perp BD$. Arătați că $MN \\perp AC$ și $MN \\perp BD$, apoi calculați $BD$ și $MN$.`,
    solution: lines(
      "$M$ este mijlocul lui $AC$, deci și $DM \\perp AC$. Atunci $AC \\perp (BMD)$, de unde $AC \\perp MN$.",
      "$\\triangle ABD$ este isoscel ($AB = AD$), deci $N$ este mijlocul lui $BD$. $\\triangle BMD$ este isoscel ($BM = DM$), deci $MN \\perp BD$.",
      "Din $(ABC) \\perp (ACD)$ și $BM \\perp AC$ rezultă $BM \\perp (ACD)$, deci $\\sphericalangle BMD = 90^\\circ$.",
      show(`BM = DM = ${surd(a / 2, 1, 3)}${cm}, \\quad BD = BM\\sqrt{2} = ${surd(a / 2, 1, 6)}${cm}`),
      show(`MN = \\frac{BD}{2} = ${surd(a / 2, 2, 6)}${cm}`),
    ),
    noFig: true,
    verify: () => near(dist(A, B), a) && near(dist(A, D), a) && near(dist(B, Cp), a) && near(dist(D, Cp), a)
      && perp(sub(N, M), sub(Cp, A)) && perp(sub(N, M), sub(D, B)) && near(dist(B, D), (a / 2) * Math.sqrt(6)) && near(dist(M, N), (a / 4) * Math.sqrt(6)),
  }
}

/** p. 161, ex. 19 */
export function cmPrismMidpoints(rng: Rng): Made {
  const t = int(rng, 1, 24)
  const a = 2 * t * S3, h = 6 * t
  const A: P3 = [0, 0, 0], B: P3 = [3 * t, t * S3, 0], Cp: P3 = [3 * t, -t * S3, 0]
  const up = (q: P3) => plus(q, [0, 0, h])
  const M = mid(A, up(A)), N = mid(B, Cp), P = mid(up(B), up(Cp))
  return {
    text: `Fie prisma triunghiulară regulată $ABCA'B'C'$ cu $AB = ${surd(2 * t, 1, 3)}${cm}$ și $AA' = ${h}${cm}$, iar $M$, $N$ și $P$ mijloacele muchiilor $AA'$, $BC$, respectiv $B'C'$. Calculați $MN$ și $MP$, apoi arătați că $(MBC) \\perp (MB'C')$.`,
    solution: lines(
      `$AN$ este înălțime în triunghiul echilateral: $AN = \\frac{AB\\sqrt{3}}{2} = ${3 * t}${cm}$, iar $AM = ${3 * t}${cm}$.`,
      show(`MN = \\sqrt{AM^2 + AN^2} = ${surd(3 * t, 1, 2)}${cm}, \\quad MP = ${surd(3 * t, 1, 2)}${cm}`),
      `$BC \\perp (AA'N)$, deci $MN \\perp BC$ și $MP \\perp BC$. Dreapta de intersecție a planelor $(MBC)$ și $(MB'C')$ trece prin $M$ și este paralelă cu $BC$, deci unghiul planelor este $\\sphericalangle NMP$.`,
      show(`MN^2 + MP^2 = ${18 * t * t} + ${18 * t * t} = ${36 * t * t} = NP^2`),
      'Deci $\\sphericalangle NMP = 90^\\circ$ și $(MBC) \\perp (MB\'C\')$.',
    ),
    noFig: true,
    verify: () => near(dist(A, B), a) && near(dist(B, Cp), a) && near(dist(M, N), 3 * t * S2) && near(dist(M, P), 3 * t * S2)
      && perp(normal(M, B, Cp), normal(M, up(B), up(Cp))),
  }
}

/** p. 161, ex. 20 */
export function cmFoldedSquare(rng: Rng): Made {
  const a = int(rng, 2, 40)
  const half = (a * S2) / 2
  const A: P3 = [-half, 0, 0], Cp: P3 = [half, 0, 0], B: P3 = [0, half, 0], D: P3 = [0, 0, half]
  return {
    text: lines(`Pătratul $ABCD$, de centru $O$, cu $AB = ${a}${cm}$, se îndoaie după diagonala $AC$ până când planele $(ABC)$ și $(ACD)$ devin perpendiculare. După îndoire:`,
      ...items(['calculați lungimea segmentului $BD$;', 'determinați măsura unghiului $BAD$;', 'calculați distanța de la punctul $B$ la planul $(ACD)$.'])),
    solution: lines(
      `a) $OD \\perp AC$ și $(ACD) \\perp (ABC)$, deci $OD \\perp (ABC)$ și $\\sphericalangle BOD = 90^\\circ$. Cum $OB = OD = ${surd(a, 2, 2)}${cm}$, obținem $BD = OB\\sqrt{2} = ${a}${cm}$.`,
      `b) $AB = AD = BD = ${a}${cm}$, deci $\\triangle ABD$ este echilateral și $\\sphericalangle BAD = 60^\\circ$.`,
      `c) $BO \\perp AC$ și $BO \\perp OD$, deci $BO \\perp (ACD)$ și $d(B, (ACD)) = BO = ${surd(a, 2, 2)}${cm}$.`,
    ),
    noFig: true,
    verify: () => near(dist(A, B), a) && near(dist(A, D), a) && near(dist(Cp, D), a) && near(dist(B, D), a) && near(toPlane(B, A, Cp, D), half),
  }
}

/** p. 161, ex. 22 (with the figure of the monument) */
export function cmMonument(rng: Rng): Made {
  const a = 2 * int(rng, 2, 25)
  const h = a / S2
  const p = pyr4(a, h)
  const M = mid(p.V, p.C), N = mid(p.V, p.A)
  const low = Math.floor(2 * a * S3)
  const draw = pyr4(120, 115)
  draw.M = mid(draw.V, draw.C)
  draw.N = mid(draw.V, draw.A)
  return {
    text: lines(`Un monument are forma unei piramide patrulatere regulate $VABCD$ cu toate muchiile de ${a} m. Pe fețele laterale se fixează o panglică de lungime minimă, care pleacă din $B$, trece prin $M \\in CV$, prin $D$ și prin $N \\in AV$ și revine în $B$.`,
      ...items([`Calculați lungimea panglicii și arătați că este mai mare de ${low} m.`, 'Arătați că $(BMD) \\perp (BCV)$.', 'Arătați că $(BMD) \\perp (BND)$.'])),
    solution: lines(
      `a) Fețele laterale sunt triunghiuri echilaterale. Desfășurând două fețe alăturate, drumul minim de la $B$ la $D$ este segmentul drept, de $2 \\cdot \\frac{${a}\\sqrt{3}}{2} = ${surd(a, 1, 3)}$ m, și trece prin mijlocul muchiei comune. Lungimea panglicii: $2 \\cdot ${surd(a, 1, 3)} = ${surd(2 * a, 1, 3)}$ m, iar $(${surd(2 * a, 1, 3)})^2 = ${12 * a * a} > ${low}^2 = ${low * low}$.`,
      'b) $M$ și $N$ sunt mijloacele muchiilor $CV$ și $AV$, deci $BM \\perp CV$ și $DM \\perp CV$. Atunci $CV \\perp (BMD)$ și, cum $CV \\subset (BCV)$, rezultă $(BMD) \\perp (BCV)$.',
      `c) În $\\triangle OMN$, cu $O$ centrul bazei: $OM = \\frac{VC}{2} = ${a / 2}$ m, $ON = ${a / 2}$ m, $MN = \\frac{AC}{2} = ${surd(a / 2, 1, 2)}$ m, deci $\\sphericalangle MON = 90^\\circ$. Cum $OM \\perp ON$ și $OM \\perp BD$, avem $OM \\perp (BND)$, deci $(BMD) \\perp (BND)$.`,
    ),
    fig: solidSketch(draw, PYR4, 160, { seg: 'B-N N-D D-M M-B B-D', dot: 'M N', l: { M: 'e', N: 'w', O: '' } }),
    verify: () => near(dist(p.V, p.A), a) && near(dist(p.B, M) + dist(M, p.D) + dist(p.D, N) + dist(N, p.B), 2 * a * S3) && 2 * a * S3 > low
      && perp(normal(p.B, M, p.D), normal(p.B, p.C, p.V)) && perp(normal(p.B, M, p.D), normal(p.B, N, p.D)),
  }
}

/** p. 161, ex. 24 */
export function cmSymmetricPoint(rng: Rng): Made {
  const a = int(rng, 2, 45)
  const p = pyr4(a, a / S2)
  const M = plus(p.B, sub(p.B, p.A))
  return {
    text: `Piramida patrulateră regulată $VABCD$ are toate muchiile de ${a} cm, iar $M$ este simetricul punctului $A$ față de $B$. Calculați $VM$ și $MC$, apoi arătați că $VA \\perp (VMC)$.`,
    solution: lines(
      `$B$ este mijlocul lui $AM$ și $VB = ${a}${cm} = \\frac{AM}{2}$, deci în $\\triangle AVM$ mediana este jumătate din latura $AM$: $\\sphericalangle AVM = 90^\\circ$.`,
      show(`VM = \\sqrt{AM^2 - VA^2} = \\sqrt{${4 * a * a} - ${a * a}} = ${surd(a, 1, 3)}${cm}`),
      `În $\\triangle ACM$ mediana $CB = ${a}${cm} = \\frac{AM}{2}$, deci $MC \\perp AC$ și`,
      show(`MC = \\sqrt{AM^2 - AC^2} = \\sqrt{${4 * a * a} - ${2 * a * a}} = ${surd(a, 1, 2)}${cm}`),
      '$MC \\perp AC$ și $MC \\perp VO$, deci $MC \\perp (VAC)$, adică $MC \\perp VA$. Cum $VA \\perp VM$, rezultă $VA \\perp (VMC)$.',
    ),
    noFig: true,
    verify: () => near(dist(p.V, M), a * S3) && near(dist(M, p.C), a * S2) && par(sub(p.A, p.V), normal(p.V, M, p.C)),
  }
}

/** p. 162, ex. 25 */
export function cmPrismFaceCentres(rng: Rng): Made {
  const t = int(rng, 1, 24)
  const a = 2 * t, h = t * Math.sqrt(6)
  const p = box(a, a, h)
  const M = mid(p.A, p["B'"]), N = mid(p.B, p["C'"]), O = mid(p["A'"], p["C'"])
  return {
    text: lines(`Fie prisma patrulateră regulată $ABCDA'B'C'D'$ cu $AB = ${a}${cm}$ și $AA' = ${surd(t, 1, 6)}${cm}$. Notăm cu $M$ și $N$ centrele fețelor $ABB'A'$ și $BCC'B'$, iar cu $O'$ centrul bazei $A'B'C'D'$.`,
      ...items(["Arătați că $BNO'M$ este romb și calculați-i perimetrul.", "Arătați că triunghiul $BO'D$ este echilateral.", 'Arătați că $(MNB) \\perp (MND)$.'])),
    solution: lines(
      `a) $O'M$, $O'N$ sunt linii mijlocii în $\\triangle A'BC'$, deci $O'M = BN = \\frac{BC'}{2}$ și $O'N = BM = \\frac{BA'}{2}$. Cum $BA' = BC' = ${surd(t, 1, 10)}${cm}$, patrulaterul este romb cu perimetrul $4 \\cdot ${surd(t, 2, 10)} = ${surd(2 * t, 1, 10)}${cm}$.`,
      `b) $O'B = \\sqrt{O'B'^2 + BB'^2} = \\sqrt{${2 * t * t} + ${6 * t * t}} = ${surd(2 * t, 1, 2)}${cm}$, $O'D = O'B$ și $BD = ${surd(2 * t, 1, 2)}${cm}$.`,
      "c) Fie $P$ centrul rombului, adică mijlocul lui $BO'$ și al lui $MN$. $DP$ este mediană în triunghiul echilateral $BO'D$, deci $DP \\perp BP$, iar $BP \\perp MN$ (diagonalele rombului). Deci $BP \\perp (MND)$ și $(MNB) \\perp (MND)$.",
    ),
    noFig: true,
    verify: () => [dist(p.B, N), dist(N, O), dist(O, M), dist(M, p.B)].every((x) => near(x, (t * Math.sqrt(10)) / 2))
      && near(dist(p.B, O), a * S2) && near(dist(p.D, O), a * S2) && perp(normal(M, N, p.B), normal(M, N, p.D)),
  }
}

/** p. 162, ex. 26 */
export function cmCylinderPlanes(rng: Rng): Made {
  const r = int(rng, 2, 45)
  const A: P3 = [-r, 0, 0], B: P3 = [r, 0, 0], Cp: P3 = [0, r, 0], D: P3 = [0, -r, 0]
  const up = (q: P3) => plus(q, [0, 0, r])
  return {
    text: `Fie $AA'$, $BB'$, $CC'$ și $DD'$ generatoare ale unui cilindru circular drept, astfel încât $AB$ este diametru al bazei de centru $O$, iar $B$ este mijlocul arcului $CD$. Dacă $AA' = R = ${r}${cm}$, determinați distanța de la $B$ la $CD$ astfel încât planele $(AC'D')$ și $(BC'D')$ să fie perpendiculare.`,
    solution: lines(
      "$B$ este mijlocul arcului $CD$, deci $AB \\perp CD$. Fie $M$ intersecția lui $AB$ cu $CD$ și $M'$ proiecția ei pe cealaltă bază, mijlocul lui $C'D'$.",
      "$AC' = AD'$ și $BC' = BD'$, deci $AM' \\perp C'D'$ și $BM' \\perp C'D'$: unghiul planelor este $\\sphericalangle AM'B$, care trebuie să fie de $90^\\circ$.",
      `În triunghiul dreptunghic $AM'B$ mediana din $M'$ este $M'O = \\frac{AB}{2} = ${r}${cm}$. Cum $MM' = ${r}${cm}$, avem $M = O$.`,
      `Distanța de la $B$ la $CD$ este $BO = ${r}${cm}$.`,
    ),
    noFig: true,
    verify: () => perp(normal(A, up(Cp), up(D)), normal(B, up(Cp), up(D))) && near(dist(B, mid(Cp, D)), r),
  }
}

// ================= III.14 secțiuni diagonale și axiale =================

/** p. 164, ex. 1 */
export function cmCubeAxial(rng: Rng): Made {
  const a = int(rng, 2, 60)
  const p = box(a, a, a)
  // planes through the centre that hold an axis of symmetry (through the centres of two opposite faces) and an edge
  const centre: P3 = [a / 2, a / 2, a / 2]
  const count = () => {
    const names = ['A', 'B', 'C', 'D', "A'", "B'", "C'", "D'"]
    const found: P3[] = []
    for (const u of names) for (const v of names) {
      if (u >= v || !near(dist(p[u], p[v]), a)) continue
      const n = normal(centre, p[u], p[v])
      // the plane holds an axis when it is parallel to one of the edge directions
      if (([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as P3[]).some((e) => perp(n, e)) && !found.some((m) => par(m, n))) found.push(n)
    }
    return found.length
  }
  return {
    text: `Un cub are muchia de ${a} cm. Determinați numărul secțiunilor axiale ale cubului care conțin cel puțin o muchie a acestuia și calculați aria uneia dintre ele.`,
    solution: lines(
      "O secțiune axială care conține o muchie conține și muchia opusă ei față de centru: este o secțiune diagonală, dreptunghi de tipul $ACC'A'$.",
      'Cele 12 muchii formează 6 astfel de perechi, deci sunt **6 secțiuni**.',
      show(`\\mathcal{A} = ${a} \\cdot ${surd(a, 1, 2)} = ${surd(a * a, 1, 2)}${cm2}`),
    ),
    noFig: true,
    verify: () => count() === 6 && near(2 * triangle(p.A, p.C, p["C'"]), a * a * S2),
  }
}

/** p. 164, ex. 2 */
export function cmSquareSection(rng: Rng): Made {
  const a = int(rng, 2, 60)
  const p = box(a, a, a * S2)
  return {
    text: lines(`Secțiunea diagonală $ACC'A'$ a prismei patrulatere regulate $ABCDA'B'C'D'$ este un pătrat cu latura de $${surd(a, 1, 2)}${cm}$. Calculați:`,
      ...items(["$AC'$;", '$AB$;', 'aria unei fețe laterale.'])),
    solution: lines(
      `a) $AC'$ este diagonala pătratului: $AC' = ${surd(a, 1, 2)} \\cdot \\sqrt{2} = ${2 * a}${cm}$.`,
      `b) $AC = AB\\sqrt{2} = ${surd(a, 1, 2)}$, deci $AB = ${a}${cm}$.`,
      `c) $\\mathcal{A}_{ABB'A'} = AB \\cdot AA' = ${a} \\cdot ${surd(a, 1, 2)} = ${surd(a * a, 1, 2)}${cm2}$.`,
    ),
    noFig: true,
    verify: () => near(dist(p.A, p.C), dist(p.A, p["A'"])) && near(dist(p.A, p["C'"]), 2 * a) && near(2 * triangle(p.A, p.B, p["B'"]), a * a * S2),
  }
}

/** p. 164, ex. 3 */
export function cmCuboidSections(rng: Rng): Made {
  const a = int(rng, 2, 9), b = int(rng, 2, 9), c = int(rng, 5, 24)
  const p = box(a, b, c)
  const two = (u: string, v: string, w: string) => 2 * triangle(p[u], p[v], p[w])
  const times = (k: number, n: number) => frsurd(k, 1, n)
  return {
    text: lines(`Fie paralelipipedul dreptunghic $ABCDA'B'C'D'$ cu $AB = ${a}${cm}$, $BC = ${b}${cm}$ și $BB' = ${c}${cm}$. Calculați ariile patrulaterelor:`,
      ...items(["$ACC'A'$;", "$ABC'D'$;", "$ADC'B'$."])),
    solution: lines(
      'Toate trei sunt dreptunghiuri.',
      `a) $AC = ${root(a * a + b * b)}${cm}$, deci $\\mathcal{A} = AC \\cdot AA' = ${times(c, a * a + b * b)}${cm2}$.`,
      `b) $BC' = ${root(b * b + c * c)}${cm}$, deci $\\mathcal{A} = AB \\cdot BC' = ${times(a, b * b + c * c)}${cm2}$.`,
      `c) $AB' = ${root(a * a + c * c)}${cm}$, deci $\\mathcal{A} = AD \\cdot AB' = ${times(b, a * a + c * c)}${cm2}$.`,
    ),
    noFig: true,
    verify: () => near(two('A', 'C', "C'"), c * Math.hypot(a, b)) && near(two('A', 'B', "C'"), a * Math.hypot(b, c)) && near(two('A', 'D', "C'"), b * Math.hypot(a, c)),
  }
}

/** p. 164, ex. 4 */
export function cmEqualPyramid(rng: Rng): Made {
  const t = int(rng, 1, 30)
  const a = 2 * t, S = 2 * t * t
  const p = pyr4(a, t * S2)
  return {
    text: `Piramida patrulateră regulată $VABCD$ are toate muchiile egale, iar o secțiune diagonală a ei are aria de $${S}${cm2}$. Aflați lungimea muchiei bazei și înălțimea piramidei.`,
    solution: lines(
      '$\\triangle VAC \\equiv \\triangle BAC$ (L.L.L.), deci $\\triangle VAC$ este dreptunghic isoscel.',
      show(`\\mathcal{A}_{VAC} = \\frac{AB^2}{2} = ${S} \\Rightarrow AB = ${a}${cm}`),
      show(`VO = \\frac{AC}{2} = ${surd(t, 1, 2)}${cm}`),
    ),
    noFig: true,
    verify: () => near(dist(p.V, p.A), a) && near(triangle(p.V, p.A, p.C), S) && near(dist(p.V, p.O), t * S2),
  }
}

/** p. 164, ex. 5 */
export function cmConeEquilateral(rng: Rng): Made {
  const r = int(rng, 1, 30)
  const A: P3 = [-r, 0, 0], B: P3 = [r, 0, 0], V: P3 = [0, 0, r * S3]
  return {
    text: `Secțiunea axială a unui con circular drept este un triunghi echilateral cu latura de ${2 * r} cm. Aflați raza, înălțimea și aria secțiunii axiale a conului.`,
    solution: lines(
      `$R = \\frac{AB}{2} = ${r}${cm}$, iar $G = ${2 * r}${cm}$.`,
      show(`h = \\frac{${2 * r}\\sqrt{3}}{2} = ${surd(r, 1, 3)}${cm}, \\quad \\mathcal{A} = R \\cdot h = ${surd(r * r, 1, 3)}${cm2}`),
    ),
    noFig: true,
    verify: () => near(dist(A, V), 2 * r) && near(dist(B, V), 2 * r) && near(triangle(A, B, V), r * r * S3),
  }
}

const TRIPLES: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25], [20, 21, 29], [10, 24, 26], [15, 20, 25], [18, 24, 30], [16, 30, 34], [9, 40, 41], [12, 35, 37]]

/** p. 164, ex. 6 */
export function cmCylinderDiagonal(rng: Rng): Made {
  const [x, y, d] = pick(rng, TRIPLES)
  // the diameter is the even leg
  const [dia, h] = x % 2 === 0 && (y % 2 !== 0 || rng() < 0.5) ? [x, y] : [y, x]
  const r = dia / 2
  return {
    text: `O secțiune axială a unui cilindru circular drept este un dreptunghi cu diagonala de ${d} cm. Dacă aria bazei este de $${k1(r * r)}\\pi${cm2}$, aflați înălțimea cilindrului.`,
    solution: lines(
      `Din $\\pi R^2 = ${k1(r * r)}\\pi$ rezultă $R = ${r}${cm}$, deci diametrul este de ${dia} cm.`,
      show(`h = \\sqrt{${d}^2 - ${dia}^2} = ${h}${cm}`),
    ),
    noFig: true,
    verify: () => near(dist([-r, 0, 0], [r, 0, h]), d),
  }
}

/** p. 164, ex. 7 */
export function cmCubesInBox(rng: Rng): Made {
  const e = pick(rng, [2, 3, 4, 5, 6, 8]) // the cube's edge, in dm
  const n = [int(rng, 2, 6), int(rng, 2, 6), int(rng, 1, 4)]
  const sides = n.map((k) => k * e + (rng() < 0.4 ? int(rng, 1, e - 1) : 0)) // dm
  const dec = (x: number) => String(Math.round(x * 1000) / 1000).replace('.', '{,}')
  const [x, y, z] = sides
  const count = sides.reduce((s, v) => s * Math.floor(v / e), 1)
  return {
    text: `Care este numărul maxim de cuburi cu muchia de $${dec(e / 10)}$ m care încap într-o cutie în formă de paralelipiped dreptunghic cu dimensiunile de $${dec(x / 100)}$ dam, $${y * 10}$ cm și $${z}$ dm? Cuburile se așază cu fețele paralele cu ale cutiei.`,
    solution: lines(
      `Transformăm în decimetri: muchia cubului ${e} dm, cutia ${x} dm, ${y} dm, ${z} dm.`,
      `Pe cele trei direcții încap ${sides.map((v) => Math.floor(v / e)).join(', ')} cuburi.`,
      show(sides.map((v) => Math.floor(v / e)).join(' \\cdot ') + ` = ${count}`),
      `**Încap ${de(count)} cuburi.**`,
    ),
    noFig: true,
    verify: () => {
      let k = 0
      for (let i = 0; i + e <= x; i += e) for (let j = 0; j + e <= y; j += e) for (let l = 0; l + e <= z; l += e) k++
      return k === count
    },
  }
}

/** p. 164, ex. 8 */
export function cmPaintCubelets(rng: Rng): Made {
  const n = int(rng, 2, 6), m = int(rng, 1, 12)
  const times = ['', '', 'două', 'trei', 'patru', 'cinci', 'șase'][n]
  return {
    text: `Pentru vopsirea unui cub sunt necesare ${m === 1 ? 'un kilogram' : `${m} kilograme`} de vopsea. După ce a fost vopsit, cubul se taie în cubulețe cu muchia de ${times} ori mai mică decât muchia cubului inițial. Câte kilograme de vopsea mai sunt necesare pentru a vopsi părțile rămase nevopsite?`,
    solution: lines(
      `Fie $a$ muchia cubului. Se obțin $${n}^3 = ${n ** 3}$ cubulețe cu muchia $\\frac{a}{${n}}$, cu aria totală $${n ** 3} \\cdot 6 \\cdot \\frac{a^2}{${n * n}} = ${6 * n}a^2$.`,
      `Era vopsită aria $6a^2$, deci rămâne $${6 * n}a^2 - 6a^2 = ${6 * (n - 1)}a^2$, adică de ${n - 1 === 1 ? 'o dată' : `${n - 1} ori`} aria inițială.`,
      `**Mai sunt necesare ${n === 2 ? (m === 1 ? 'un kilogram' : `${m} kg`) : `${(n - 1) * m} kg`} de vopsea.**`,
    ),
    noFig: true,
    verify: () => {
      // count the faces of the small cubes that lie inside the big one
      let inner = 0
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
        for (const c of [i, j, k]) inner += (c > 0 ? 1 : 0) + (c < n - 1 ? 1 : 0)
      }
      return near((inner / (6 * n * n)) * m, (n - 1) * m)
    },
  }
}

/** p. 164, ex. 10 */
export function cmParallelPlanes(rng: Rng): Made {
  const a = int(rng, 2, 60)
  const p = box(a, a, a)
  const G = plus(p.B, sub(p["D'"], p.B), 1 / 3)
  return {
    text: lines(`Fie cubul $ABCDA'B'C'D'$ cu muchia de ${a} cm și $G$ intersecția dreptei $BD'$ cu planul $(AB'C)$.`,
      ...items(["Arătați că $G$ este centrul de greutate al triunghiului $AB'C$.", "Arătați că $(AB'C) \\parallel (A'C'D)$.", "Calculați distanța dintre planele $(AB'C)$ și $(A'C'D)$."])),
    solution: lines(
      "a) Cu $O$ centrul feței $ABCD$, $G = BD' \\cap B'O$. Din $\\triangle GOB \\sim \\triangle GB'D'$ rezultă $\\frac{GB'}{GO} = \\frac{B'D'}{OB} = 2$, iar $B'O$ este mediană în $\\triangle AB'C$.",
      "b) $AC \\parallel A'C'$ și $AB' \\parallel DC'$, deci planele sunt paralele.",
      `c) $BD'$ este perpendiculară pe ambele plane, $BG = \\frac{BD'}{3}$ și la fel pentru celălalt plan, deci distanța este $\\frac{BD'}{3} = \\frac{${a}\\sqrt{3}}{3} = ${surd(a, 3, 3)}${cm}$.`,
    ),
    noFig: true,
    verify: () => near(dist(G, [(p.A[0] + p["B'"][0] + p.C[0]) / 3, (p.A[1] + p["B'"][1] + p.C[1]) / 3, (p.A[2] + p["B'"][2] + p.C[2]) / 3]), 0)
      && par(normal(p.A, p["B'"], p.C), normal(p["A'"], p["C'"], p.D)) && near(toPlane(p.D, p.A, p["B'"], p.C), (a * S3) / 3),
  }
}

/** p. 165, ex. 11 */
export function cmHexDiagonalSections(rng: Rng): Made {
  const a = int(rng, 2, 16)
  const h = rng() < 0.4 ? a : int(rng, 2, 20)
  const v = 'ABCDEF'.split('').map((_, i) => [a * Math.cos((i * Math.PI) / 3), a * Math.sin((i * Math.PI) / 3), 0] as P3)
  const kinds = () => {
    const found: number[] = []
    for (let i = 0; i < 6; i++) for (let j = i + 2; j < 6; j++) {
      if (j - i === 5) continue
      const d = dist(v[i], v[j])
      if (!found.some((f) => near(f, d))) found.push(d)
    }
    return found.sort((x, y) => x - y)
  }
  return {
    text: lines(`Prisma hexagonală regulată $ABCDEFA'B'C'D'E'F'$ are $AB = ${a}${cm}$ și $AA' = ${h}${cm}$.`,
      ...items(['Determinați numărul de secțiuni diagonale neechivalente ale prismei.', 'Calculați ariile secțiunilor diagonale ale prismei.'])),
    solution: lines(
      `a) Diagonalele hexagonului au două lungimi: $AC = ${surd(a, 1, 3)}${cm}$ și $AD = ${2 * a}${cm}$. Sunt **2** tipuri de secțiuni diagonale.`,
      `b) $\\mathcal{A}_{ACC'A'} = AC \\cdot AA' = ${surd(a * h, 1, 3)}${cm2}$, $\\mathcal{A}_{ADD'A'} = AD \\cdot AA' = ${2 * a * h}${cm2}$.`,
    ),
    noFig: true,
    verify: () => kinds().length === 2 && near(kinds()[0] * h, a * h * S3) && near(kinds()[1] * h, 2 * a * h),
  }
}

/** p. 165, ex. 12 */
export function cmPyramidAxial(rng: Rng): Made {
  let a: number, m: number, c: number, S: number
  do {
    a = 2 * int(rng, 3, 10)
    m = int(rng, 1, a / 2 - 1)
    c = pick(rng, [1, 2, 3, 4]) / 4
    S = (c * (a * a + (a - 2 * m) ** 2)) / 2
  } while (!Number.isInteger(S))
  const g = a - 2 * m
  const s = a * a + g * g
  const h = c * Math.sqrt(s)
  const p = pyr4(a, h)
  // AD from A = (0,0) to D = (0,a); BC from B = (a,0) to C = (a,a)
  const M: P3 = [0, m, 0], N: P3 = [a, a - m, 0]
  const q = Math.round(c * 4)
  const hTex = frsurd(q, 4, s)
  return {
    text: lines(`Fie piramida patrulateră regulată $VABCD$ cu $AB = ${a}${cm}$, iar $M$ și $N$ pe muchiile $AD$, respectiv $BC$, astfel încât $AM = CN = ${m}${cm}$. Notăm cu $O$ centrul bazei.`,
      ...items(['Arătați că punctele $M$, $O$ și $N$ sunt coliniare.', `Dacă aria secțiunii $VMN$ este egală cu $${S}${cm2}$, aflați înălțimea și apotema piramidei.`])),
    solution: lines(
      'a) Fie $Q = MN \\cap AC$. $\\triangle AQM \\equiv \\triangle CQN$ (U.L.U.), deci $AQ = QC$, adică $Q = O$.',
      `b) Fie $P \\in AD$ cu $PN \\parallel CD$: $PN = ${a}${cm}$, $PM = ${g}${cm}$, deci $MN = ${root(s)}${cm}$.`,
      show(`\\mathcal{A}_{VMN} = \\frac{MN \\cdot VO}{2} = ${S} \\Rightarrow VO = ${hTex}${cm}`),
      show(`a_p = \\sqrt{VO^2 + \\left(\\frac{AB}{2}\\right)^2} = ${rootRatio(q * q * s + 4 * a * a, 4)}${cm}`),
    ),
    noFig: true,
    verify: () => par(sub(p.O, M), sub(N, M)) && near(triangle(p.V, M, N), S) && near(Math.hypot(h, a / 2), Math.sqrt(q * q * s + 4 * a * a) / 4)
      && near(dist(p.V, mid(p.A, p.B)), Math.hypot(h, a / 2)),
  }
}
/** (p/q)·√s, with the square factors of s taken out. */
function frsurd(p: number, q: number, s: number): string {
  let k = 1, r = s
  for (let f = 2; f * f <= r; f++) while (r % (f * f) === 0) { r /= f * f; k *= f }
  return surd(p * k, q, r)
}
/** √n / q */
function rootRatio(n: number, q: number): string {
  return frsurd(1, q, n)
}

/** p. 165, ex. 13 */
export function cmPrismSquareSection(rng: Rng): Made {
  const a = int(rng, 3, 20)
  let m: number
  do m = int(rng, 1, a - 1)
  while (2 * m === a)
  const g = a - 2 * m
  const s = a * a + g * g
  const h = Math.sqrt(s)
  const p = box(a, a, h)
  const M: P3 = [0, m, 0], N: P3 = [a, a - m, 0]
  const M1 = plus(M, [0, 0, h])
  return {
    text: lines(`Fie prisma patrulateră regulată $ABCDA'B'C'D'$ cu $AB = ${a}${cm}$ și punctele $M$, $N$, $M'$, $N'$ pe muchiile $AD$, $BC$, $A'D'$ și $B'C'$, astfel încât $AM = CN = ${m}${cm}$ și $B'N' = D'M' = ${a - m}${cm}$.`,
      ...items(["Arătați că $MNN'M'$ este dreptunghi.", "Dacă $MNN'M'$ este pătrat, determinați lungimea muchiei $AA'$."])),
    solution: lines(
      `a) $A'M' = ${a} - ${a - m} = ${m}${cm} = AM$ și $B'N' = BN = ${a - m}${cm}$, deci $MM' \\parallel AA' \\parallel NN'$ și $MNN'M'$ este paralelogram. Cum $MM' \\perp (ABC)$, avem $MM' \\perp MN$: este dreptunghi.`,
      `b) $MN = \\sqrt{${a}^2 + ${Math.abs(g)}^2} = ${root(s)}${cm}$, iar $AA' = MM' = MN = ${root(s)}${cm}$.`,
    ),
    noFig: true,
    verify: () => perp(sub(M1, M), sub(N, M)) && near(dist(M, N), dist(M, M1)) && near(dist(p.B, N), a - m) && near(dist(p["D'"], M1), a - m),
  }
}

/** p. 165, ex. 14 (with consistent data) */
export function cmFrustumConeSection(rng: Rng): Made {
  const [x, y, z] = pick(rng, TRIPLES)
  const [h, d] = rng() < 0.5 ? [x, y] : [y, x]
  const r = h, R = r + d
  const P = 2 * (R + r + z), S = (R + r) * h
  return {
    text: `Secțiunea axială a unui trunchi de con circular drept are perimetrul de ${P} cm și aria de $${S}${cm2}$. Dacă înălțimea trunchiului este egală cu raza bazei mici, iar generatoarea are ${z} cm, aflați razele bazelor.`,
    solution: lines(
      'Secțiunea axială este un trapez isoscel cu bazele $2R$ și $2r$ și laturile neparalele $G$.',
      show(`2R + 2r + 2 \\cdot ${z} = ${P} \\Rightarrow R + r = ${R + r}`),
      show(`\\mathcal{A} = (R + r) \\cdot h = ${S} \\Rightarrow h = ${h}${cm}, \\text{ deci } r = ${r}${cm}`),
      show(`R = ${R + r} - ${r} = ${R}${cm}`),
    ),
    noFig: true,
    verify: () => near(dist([R, 0, 0], [r, 0, h]), z) && near(2 * R + 2 * r + 2 * z, P) && near(triangle([-R, 0, 0], [R, 0, 0], [r, 0, h]) + triangle([-R, 0, 0], [r, 0, h], [-r, 0, h]), S),
  }
}

/** p. 165, ex. 15 */
export function cmPerpendicularSections(rng: Rng): Made {
  const [x, y, z] = pick(rng, TRIPLES)
  // t = OM = half of AD, vm the slant height of VAD
  const t = rng() < 0.5 ? x : y
  const simple = rng() < 0.6
  const vm = simple ? z : t + int(rng, 1, 9)
  const h2 = vm * vm - t * t
  const h = Math.sqrt(h2)
  const R = t * S2
  const A: P3 = [R, 0, 0], D: P3 = [0, R, 0], V: P3 = [0, 0, h]
  return {
    text: `În conul circular drept cu vârful $V$, cu baza de centru $O$ și rază $${surd(t, 1, 2)}${cm}$, secțiunile axiale $VAB$ și $VCD$ sunt în plane perpendiculare. Dacă aria triunghiului $VAD$ este de $${t * vm}${cm2}$, aflați înălțimea conului.`,
    solution: lines(
      `$\\triangle AOD$ este dreptunghic isoscel: $AD = R\\sqrt{2} = ${2 * t}${cm}$. Fie $M$ mijlocul lui $AD$: $OM = ${t}${cm}$.`,
      show(`\\mathcal{A}_{VAD} = \\frac{AD \\cdot VM}{2} = ${t * vm} \\Rightarrow VM = ${vm}${cm}`),
      show(`VO = \\sqrt{VM^2 - OM^2} = \\sqrt{${vm * vm} - ${t * t}} = ${root(h2)}${cm}`),
    ),
    noFig: true,
    verify: () => near(dist(A, D), 2 * t) && near(triangle(V, A, D), t * vm) && near(dist(V, [0, 0, 0]), h),
  }
}

/** p. 165, ex. 16 */
export function cmConeChordSection(rng: Rng): Made {
  const t = int(rng, 1, 9), m = pick(rng, [1, 2, 3, 5, 6, 7])
  const R = t * Math.sqrt(m)
  const rTex = surd(t, 1, m)
  const S = t * t * m
  const h = R * S3
  const half = (R * S3) / 2
  const V: P3 = [0, 0, h], Cp: P3 = [half, -R / 2, 0], D: P3 = [half, R / 2, 0]
  return {
    text: lines(`Secțiunea axială a unui con circular drept este un triunghi echilateral cu aria de $${surd(S, 1, 3)}${cm2}$. Aflați:`,
      ...items(['raza și înălțimea conului;', 'aria secțiunii determinate în con de un plan care conține vârful conului și o coardă a bazei de lungime egală cu raza.'])),
    solution: lines(
      `a) $\\frac{(2R)^2 \\sqrt{3}}{4} = R^2\\sqrt{3} = ${surd(S, 1, 3)}$, deci $R = ${rTex}${cm}$ și $h = R\\sqrt{3} = ${frsurd(t, 1, 3 * m)}${cm}$.`,
      `b) Fie coarda $CD = R$ și $M$ mijlocul ei: $OM = \\frac{R\\sqrt{3}}{2}$, iar $VM = \\sqrt{VO^2 + OM^2} = \\frac{R\\sqrt{15}}{2}$.`,
      show(`\\mathcal{A}_{VCD} = \\frac{CD \\cdot VM}{2} = \\frac{R^2\\sqrt{15}}{4} = ${surd(S, 4, 15)}${cm2}`),
    ),
    noFig: true,
    verify: () => near(dist(Cp, D), R) && near(dist(Cp, [0, 0, 0]), R) && near(triangle([-R, 0, 0], [R, 0, 0], V), S * S3) && near(triangle(V, Cp, D), (S * Math.sqrt(15)) / 4),
  }
}

/** p. 165, ex. 17 */
export function cmCylinderRegularPrism(rng: Rng): Made {
  const t = int(rng, 2, 24), k = pick(rng, [2, 3])
  const S = 2 * k * t * t
  const h = k === 2 ? t * Math.sqrt(6) : 4 * t
  const hTex = k === 2 ? surd(t, 1, 6) : String(4 * t)
  const A: P3 = [t, 0, 0], B: P3 = [0, t, 0], Cp: P3 = [-t, 0, 0], D: P3 = [0, -t, 0]
  const up = (q: P3) => plus(q, [0, 0, h])
  return {
    text: lines(`Se consideră un cilindru circular drept cu generatoarele $AA'$, $BB'$, $CC'$ și $DD'$, astfel încât $A$, $B$, $C$, $D$ sunt pe cercul bazei, de centru $O$ și rază ${t} cm, iar $ACC'A'$ și $BDD'B'$ sunt secțiuni axiale aflate în plane perpendiculare.`,
      ...items(["Arătați că $ABCDA'B'C'D'$ este o prismă regulată.", "Arătați că $BC \\perp (AA'B)$.", `Dacă aria patrulaterului $A'BCD'$ este de $${S}${cm2}$, determinați înălțimea cilindrului.`])),
    solution: lines(
      "a) $AC$ și $BD$ sunt diametre perpendiculare, deci $ABCD$ este pătrat, iar generatoarele sunt perpendiculare pe bază: prisma este patrulateră regulată.",
      "b) $BC \\perp AB$ și $BC \\perp AA'$, deci $BC \\perp (AA'B)$.",
      `c) $BC = ${surd(t, 1, 2)}${cm}$ și $A'BCD'$ este dreptunghi, deci $A'B = \\frac{${S}}{${surd(t, 1, 2)}} = ${surd(k * t, 1, 2)}${cm}$.`,
      show(`h = \\sqrt{A'B^2 - AB^2} = \\sqrt{${2 * k * k * t * t} - ${2 * t * t}} = ${hTex}${cm}`),
    ),
    noFig: true,
    verify: () => perp(sub(Cp, B), sub(A, B)) && near(triangle(up(A), B, Cp) + triangle(up(A), Cp, up(D)), S) && perp(sub(up(D), up(A)), sub(B, up(A))),
  }
}

/** p. 165, ex. 18 */
export function cmConeCentroid(rng: Rng): Made {
  const [x, y, z] = pick(rng, TRIPLES)
  const [r, h] = rng() < 0.5 ? [x, y] : [y, x]
  const angle = 1.1
  const V: P3 = [0, 0, h], Cp: P3 = [r * Math.cos(angle), r * Math.sin(angle), 0], D: P3 = [-Cp[0], -Cp[1], 0]
  const G: P3 = [0, 0, h / 3]
  const M = mid(V, D)
  return {
    text: lines(`Fie $AB$ un diametru al bazei unui con circular drept cu vârful $V$, centrul bazei $O$ și raza de ${r} cm. Punctul $G$ de pe $VO$ verifică $VG = 2 \\cdot GO$, $C$ este un punct al cercului bazei, diferit de $A$ și $B$, iar $M$ este al doilea punct în care dreapta $GC$ intersectează suprafața laterală a conului. Dacă aria secțiunii axiale este de $${r * h}${cm2}$, calculați:`,
      ...items(['lungimea generatoarei conului;', 'lungimea segmentului $VM$.'])),
    solution: lines(
      `a) $\\mathcal{A} = R \\cdot h = ${r * h}$, deci $h = ${h}${cm}$ și $G = \\sqrt{${r * r} + ${h * h}} = ${z}${cm}$.`,
      'b) Fie $CD$ diametru. $VO$ este mediană în $\\triangle VCD$ și $VG = 2GO$, deci $G$ este centrul de greutate. Atunci $CG$ este mediană, iar $M$ este mijlocul lui $VD$.',
      show(`VM = \\frac{VD}{2} = ${z % 2 === 0 ? z / 2 : `\\frac{${z}}{2}`}${cm}`),
    ),
    noFig: true,
    verify: () => par(sub(M, Cp), sub(G, Cp)) && near(dist(V, M), z / 2) && near(triangle([-r, 0, 0], [r, 0, 0], V), r * h),
  }
}

/** p. 165, ex. 19 */
export function cmGreenhouse(rng: Rng): Made {
  const a = 3 * int(rng, 2, 30)
  const p = box(a, a, a)
  const S = mid(p.A, p["C'"])
  const d = Math.floor((a / 3) * S3) + 1 // the first whole number above the small cube's diagonal
  return {
    text: lines(`O seră are forma unui cub $ABCDA'B'C'D'$ cu muchia de ${a} m. În punctul de intersecție a diagonalelor $AC'$ și $A'C$ se fixează o sursă de lumină, legată prin cabluri de cele patru colțuri ale tavanului.`,
      ...items(['Determinați lungimea totală a cablurilor.', `Arătați că, dacă în seră se află 28 de fluturi, există cel puțin doi fluturi la o distanță mai mică de ${d} m unul de altul.`])),
    solution: lines(
      `a) Sursa este centrul cubului, deci un cablu are jumătate din diagonala $${surd(a, 1, 3)}$ m. Lungimea totală: $4 \\cdot ${surd(a, 2, 3)} = ${surd(2 * a, 1, 3)}$ m.`,
      `b) Împărțim cubul în 27 de cuburi cu muchia de ${a / 3} m. Avem 28 de fluturi, deci doi sunt în același cub mic. Distanța dintre ei este cel mult diagonala lui, $${surd(a / 3, 1, 3)}$ m, iar $(${surd(a / 3, 1, 3)})^2 = ${3 * (a / 3) ** 2} < ${d}^2 = ${d * d}$.`,
    ),
    noFig: true,
    verify: () => near(dist(S, p["A'"]) + dist(S, p["B'"]) + dist(S, p["C'"]) + dist(S, p["D'"]), 2 * a * S3) && 28 > 3 ** 3 && (a / 3) * S3 < d,
  }
}

/** p. 166, ex. 21 */
export function cmFrustumSections(rng: Rng): Made {
  const h = int(rng, 1, 45)
  const b = int(rng, 1, 12)
  const a = b + 2 * h
  const p: Record<string, P3> = {
    A: [-a / 2, -a / 2, 0], B: [a / 2, -a / 2, 0], C: [a / 2, a / 2, 0], D: [-a / 2, a / 2, 0],
    "A'": [-b / 2, -b / 2, h], "B'": [b / 2, -b / 2, h], "C'": [b / 2, b / 2, h], "D'": [-b / 2, b / 2, h],
  }
  const trapez = (u: string, v: string) => triangle(p[u], p[v], p[`${v}'`]) + triangle(p[u], p[`${v}'`], p[`${u}'`])
  return {
    text: lines(`Fie trunchiul de piramidă patrulateră regulată $ABCDA'B'C'D'$ cu muchia laterală $AA' = ${surd(h, 1, 3)}${cm}$.`,
      ...items(['Arătați că secțiunile diagonale ale trunchiului sunt în plane perpendiculare.', 'Dacă aria unei secțiuni diagonale este egală cu aria unei fețe laterale, determinați înălțimea trunchiului.'])),
    solution: lines(
      "a) $AC \\perp BD$ și $AC \\perp OO'$ ($O$, $O'$ centrele bazelor), deci $AC \\perp (BDD')$ și $(ACC') \\perp (BDD')$.",
      `b) Cu $AB = a$, $A'B' = b$: $\\frac{(a + b)\\sqrt{2} \\cdot h}{2} = \\frac{(a + b) \\cdot a_t}{2}$, deci $a_t = h\\sqrt{2}$.`,
      "Din $a_t^2 = h^2 + \\left(\\frac{a - b}{2}\\right)^2$ rezultă $\\frac{a - b}{2} = h$.",
      show(`AA'^2 = a_t^2 + \\left(\\frac{a - b}{2}\\right)^2 = 3h^2 = ${3 * h * h} \\Rightarrow h = ${h}${cm}`),
    ),
    noFig: true,
    verify: () => near(dist(p.A, p["A'"]), h * S3) && near(trapez('A', 'C'), trapez('A', 'B')) && perp(normal(p.A, p.C, p["C'"]), normal(p.B, p.D, p["D'"])),
  }
}

/** p. 166, ex. 22 */
export function cmHexPyramidSections(rng: Rng): Made {
  const a = int(rng, 2, 50)
  const q = (i: number): P3 => [a * Math.cos((i * Math.PI) / 3), a * Math.sin((i * Math.PI) / 3), 0]
  const [A, B, D, F, V] = [q(0), q(1), q(3), q(5), [0, 0, a] as P3]
  return {
    text: lines(`Piramida hexagonală regulată $VABCDEF$ are $AB = ${a}${cm}$, iar triunghiul $VAD$ este dreptunghic.`,
      ...items(['Aflați înălțimea și muchia laterală a piramidei.', 'Determinați raportul ariilor secțiunilor diagonale $VBF$ și $VAD$ și arătați că ele sunt în plane perpendiculare.'])),
    solution: lines(
      `a) $\\triangle VAD$ este dreptunghic isoscel în $V$, deci $VO = \\frac{AD}{2} = ${a}${cm}$ și $VA = ${surd(a, 1, 2)}${cm}$.`,
      `b) $\\mathcal{A}_{VAD} = \\frac{AD \\cdot VO}{2} = ${a * a}${cm2}$. $BF = ${surd(a, 1, 3)}${cm}$ taie $AD$ la distanța $\\frac{${a}}{2}$ de $O$, deci $d(V, BF) = ${surd(a, 2, 5)}${cm}$ și $\\mathcal{A}_{VBF} = ${surd(a * a, 4, 15)}${cm2}$.`,
      show('\\frac{\\mathcal{A}_{VBF}}{\\mathcal{A}_{VAD}} = \\frac{\\sqrt{15}}{4}'),
      'Cum $BF \\perp AD$ și $BF \\perp VO$, avem $BF \\perp (VAD)$, deci $(VBF) \\perp (VAD)$.',
    ),
    noFig: true,
    verify: () => perp(sub(A, V), sub(D, V)) && near(triangle(V, B, F) / triangle(V, A, D), Math.sqrt(15) / 4) && perp(normal(V, B, F), normal(V, A, D)),
  }
}

/** p. 166, ex. 23 */
export function cmFrustumConeDistance(rng: Rng): Made {
  const [x, y, z] = pick(rng, TRIPLES.filter(([u, v]) => u % 2 === 0 || v % 2 === 0))
  // AC and BC are legs, AB = z the diameter; AB even so that R is whole
  const k = z % 2 === 0 ? 1 : 2
  const [ac, bc] = rng() < 0.5 ? [k * x, k * y] : [k * y, k * x]
  const R = (k * z) / 2
  const h = (R * S3) / 2
  const A: P3 = [-R, 0, 0], B: P3 = [R, 0, 0]
  const cx = (ac * ac) / (2 * R) - R, Cp: P3 = [cx, (ac * bc) / (2 * R), 0]
  const dir = sub(Cp, B)
  const D: P3 = [(dir[0] * R) / norm(dir), (dir[1] * R) / norm(dir), 0]
  const A1: P3 = [-R / 2, 0, h]
  return {
    text: lines(`Fie un trunchi de con circular drept cu centrele bazelor $O$ și $O'$. Pe cercul bazei mari, de rază ${R} cm, se iau punctele $A$, $B$, $C$, $D$, astfel încât $ABB'A'$ este secțiune axială, $AA' \\perp A'B$, $AA' = ${R}${cm}$, $BC = ${bc}${cm}$ și $OD \\parallel BC$ ($AA'$, $BB'$, $DD'$ sunt generatoare).`,
      ...items(['Calculați înălțimea trunchiului de con.', "Arătați că $AC \\perp (DOO')$ și aflați distanța de la $A$ la planul $(DOO')$."])),
    solution: lines(
      `a) În triunghiul dreptunghic $AA'B$, $AB = ${2 * R}${cm} = 2 \\cdot AA'$, deci $\\sphericalangle ABA' = 30^\\circ$ și $A'B = ${surd(R, 1, 3)}${cm}$. Înălțimea din $A'$: $OO' = \\frac{AA' \\cdot A'B}{AB} = ${surd(R, 2, 3)}${cm}$.`,
      `b) $AC \\perp BC$ ($AB$ diametru) și $OD \\parallel BC$, deci $AC \\perp OD$; cum $AC \\perp OO'$, rezultă $AC \\perp (DOO')$. Distanța este $\\frac{AC}{2}$, unde $AC = \\sqrt{${4 * R * R} - ${bc * bc}} = ${ac}${cm}$, deci $d = ${ac % 2 === 0 ? ac / 2 : `\\frac{${ac}}{2}`}${cm}$.`,
    ),
    noFig: true,
    verify: () => near(dist(B, Cp), bc) && perp(sub(A, A1), sub(B, A1)) && near(dist(A, A1), R) && near(toPlane(A, [0, 0, 0], D, [0, 0, h]), ac / 2),
  }
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm-perp-planes', label: 'Plane perpendiculare', topic: 'Geometrie',
    forms: {
      1: [cmCubePlanes, cmTrirectangular, cmSquarePyramidPlanes, cmTriPyramidPlanes, cmHexPrismPlanes, cmFrustumPlanes],
      2: [cmPlaneStatements, cmCubePlanesMore, cmCuboidMidPlanes, cmFoldedEquilateral, cmPrismMidpoints, cmFoldedSquare, cmMonument],
      3: [cmSymmetricPoint, cmPrismFaceCentres, cmCylinderPlanes],
    },
  },
  {
    id: 'viii-cm-sections', label: 'Secțiuni diagonale și axiale', topic: 'Geometrie',
    forms: {
      1: [cmCubeAxial, cmSquareSection, cmCuboidSections, cmEqualPyramid, cmConeEquilateral, cmCylinderDiagonal],
      2: [cmCubesInBox, cmPaintCubelets, cmParallelPlanes, cmHexDiagonalSections, cmPyramidAxial, cmPrismSquareSection, cmFrustumConeSection,
        cmPerpendicularSections, cmConeChordSection, cmCylinderRegularPrism, cmConeCentroid],
      3: [cmGreenhouse, cmFrustumSections, cmHexPyramidSections, cmFrustumConeDistance],
    },
  },
]
