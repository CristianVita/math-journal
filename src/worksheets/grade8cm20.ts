// Clubul matematicienilor VIII, part I, lessons III.10–III.12 (heights of the pyramid and cone, of the prism and
// cylinder, of the frustum), pp. 146–154; answers on pp. 235–238. Exersare = level 1, Consolidare = 2, Aprofundare = 3.
// Skipped: general proofs (III.10 ex. 1, 7, 10, 15, 16, 19; III.12 ex. 12) and "șapte stele" (III.10 ex. 22–23,
// III.11 ex. 18–19, III.12 ex. 19–20). Figures only where the book has one (III.11 ex. 2, III.12 ex. 1).
// Book errors: III.12 ex. 5b gives 13/3 cm, the right answer is √89 cm; III.12 ex. 13 writes the product of the radii
// in cm instead of cm²; the answer to III.10 ex. 21b leaves out the radius (3√3/4 cm).
import type { Kind8 } from './alg8'
import type { Made } from './generators'
import { solidSketch } from './figures'
import { mid3, type P3 } from '../models/figure'
import { PRISM3, TETRA, prism3, tetra } from '../models/data/shapes'
import { de, frac, int, pick, rootParts, surd, type Rng } from './tex'

const lines = (...l: string[]) => l.join('\n\n')
/** √n / d, simplified. */
const sq = (n: number, d = 1) => {
  const [k, m] = rootParts(n)
  return surd(k, d, m)
}
/** A coefficient before π. */
const pi = (v: string) => (v === '1' ? '\\pi' : `${v}\\pi`)
/** A decimal number with a comma, at most two decimals. */
const dec = (x: number) => String(Math.round(x * 100) / 100).replace('.', '{,}')
const TRIPLES: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [15, 8, 17], [12, 16, 20], [16, 12, 20], [7, 24, 25], [24, 7, 25], [10, 24, 26]]

// ---------- coordinates, for the checks ----------
const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a: P3) => Math.sqrt(dot(a, a))
const dist = (a: P3, b: P3) => norm(sub(a, b))
/** The point at the fraction t of the way from a to b. */
const at = (a: P3, b: P3, t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const normal = (a: P3, b: P3, c: P3) => cross(sub(b, a), sub(c, a))
const toLine = (p: P3, a: P3, b: P3) => norm(cross(sub(p, a), sub(b, a))) / dist(a, b)
const toPlane = (p: P3, a: P3, b: P3, c: P3) => Math.abs(dot(sub(p, a), normal(a, b, c))) / norm(normal(a, b, c))
/** The foot of the perpendicular from p on the line ab. */
const footOn = (p: P3, a: P3, b: P3) => at(a, b, dot(sub(p, a), sub(b, a)) / dot(sub(b, a), sub(b, a)))
const degrees = (u: P3, v: P3) => (Math.acos(Math.max(-1, Math.min(1, dot(u, v) / (norm(u) * norm(v))))) * 180) / Math.PI
const close = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))
const all = (...p: [number, number][]) => p.every(([a, b]) => close(a, b))
const S2 = Math.SQRT2, S3 = Math.sqrt(3), S6 = Math.sqrt(6)

/** A regular tetrahedron of edge a: base B, C, D and apex A above the centre. */
function regularTetra(a: number) {
  const B: P3 = [0, 0, 0], C: P3 = [a, 0, 0], D: P3 = [a / 2, (a * S3) / 2, 0]
  const O: P3 = [a / 2, (a * S3) / 6, 0]
  const A: P3 = [O[0], O[1], Math.sqrt(a * a - dist(O, B) ** 2)]
  return { A, B, C, D, O }
}

// =============== III.10, the height of the pyramid and of the cone ===============

/** p. 146, ex. 2 */
function hpTetraApothem(rng: Rng): Made {
  const m = int(rng, 2, 14), a = 2 * m * S3
  return {
    text: lines(`Tetraedrul regulat $ABCD$ are $AB = ${2 * m}\\sqrt{3}$ cm. Calculați:`, 'a) lungimea apotemei tetraedrului;', 'b) lungimea înălțimii tetraedrului.'),
    solution: lines(`a) Apotema este înălțimea unei fețe (triunghi echilateral): $\\frac{${2 * m}\\sqrt{3} \\cdot \\sqrt{3}}{2} = ${3 * m}$ cm.`, `b) Piciorul înălțimii este centrul $O$ al bazei; distanța de la $O$ la o latură a bazei este o treime din înălțimea bazei, deci $OM = ${m}$ cm. Atunci $h = \\sqrt{${3 * m}^2 - ${m}^2} = ${surd(2 * m, 1, 2)}$ cm.`),
    noFig: true,
    verify: () => {
      const t = regularTetra(a)
      return all([toLine(t.A, t.C, t.D), 3 * m], [toPlane(t.A, t.B, t.C, t.D), 2 * m * S2], [dist(t.A, t.D), a])
    },
  }
}

/** p. 147, ex. 3 */
function hpTetraParts(rng: Rng): Made {
  const m = int(rng, 2, 18), a = 2 * m
  return {
    text: lines(`Fie $ABCD$ un tetraedru regulat cu $AB = ${a}$ cm și înălțimea $AO$, iar $M$ mijlocul muchiei $CD$.`, 'a) Calculați $BM$.', 'b) Calculați raza cercului circumscris triunghiului $BCD$.', 'c) Arătați că triunghiul $AMB$ este isoscel.', 'd) Calculați $AO$.', 'e) Aflați distanța de la $M$ la $AB$.'),
    solution: lines(
      `a) $BM$ este înălțimea triunghiului echilateral $BCD$: $BM = ${surd(m, 1, 3)}$ cm.`,
      `b) $R = BO = \\frac{2}{3} BM = ${surd(2 * m, 3, 3)}$ cm.`,
      `c) $AM$ este înălțimea triunghiului echilateral $ACD$, deci $AM = BM = ${surd(m, 1, 3)}$ cm, iar $\\triangle AMB$ este isoscel.`,
      `d) În $\\triangle AOB$: $AO = \\sqrt{AB^2 - BO^2} = ${surd(2 * m, 3, 6)}$ cm.`,
      `e) Fie $N$ mijlocul lui $AB$; în triunghiul isoscel $AMB$, $MN \\perp AB$ și $MN = \\sqrt{BM^2 - BN^2} = ${surd(m, 1, 2)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const t = regularTetra(a), M = mid3(t.C, t.D)
      return all([dist(t.B, M), m * S3], [dist(t.O, t.B), (2 * m * S3) / 3], [dist(t.A, M), dist(t.B, M)], [dist(t.A, t.O), (2 * m * S6) / 3], [toLine(M, t.A, t.B), m * S2])
    },
  }
}

/** p. 147, ex. 4 */
function hpAllEdges(rng: Rng): Made {
  const m = int(rng, 2, 20), a = 2 * m
  return {
    text: lines(`Piramida regulată $VABCD$ are vârful în $V$, iar fiecare muchie are lungimea de ${a} cm. Calculați:`, 'a) lungimea apotemei bazei;', 'b) lungimea apotemei piramidei;', 'c) lungimea înălțimii piramidei.'),
    solution: lines(
      `a) Baza este pătrat, deci $a_b = \\frac{AB}{2} = ${m}$ cm.`,
      `b) Fețele sunt triunghiuri echilaterale, deci $a_p = \\frac{${a}\\sqrt{3}}{2} = ${surd(m, 1, 3)}$ cm.`,
      `c) $h = \\sqrt{a_p^2 - a_b^2} = ${surd(m, 1, 2)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A: P3 = [0, 0, 0], B: P3 = [a, 0, 0], C: P3 = [a, a, 0], O: P3 = [m, m, 0]
      const V: P3 = [m, m, Math.sqrt(a * a - dist(O, A) ** 2)]
      return all([toLine(O, A, B), m], [toLine(V, B, C), m * S3], [dist(V, O), m * S2], [dist(V, C), a])
    },
  }
}

/** p. 147, ex. 5 */
function hpConeArea(rng: Rng): Made {
  const [x, y, z] = pick(rng, [[3, 4, 5], [4, 3, 5], [7, 24, 25]])
  const k = int(rng, 1, z === 5 ? 8 : 3), R = x * k, h = y * k, g = z * k
  const angle = (360 * x) / z
  return {
    text: lines(`Un con circular drept are aria bazei de $${R * R}\\pi$ cm² și înălțimea de ${h} cm. Aflați:`, 'a) lungimea generatoarei conului;', 'b) măsura unghiului desfășurării laterale a conului.'),
    solution: lines(
      `a) $\\pi R^2 = ${R * R}\\pi$, deci $R = ${R}$ cm; $G = \\sqrt{R^2 + h^2} = \\sqrt{${R * R} + ${h * h}} = ${g}$ cm.`,
      `b) $u = \\frac{R}{G} \\cdot 360^\\circ = \\frac{${R}}{${g}} \\cdot 360^\\circ = ${dec(angle)}^\\circ$.`,
    ),
    noFig: true,
    verify: () => all([dist([R, 0, 0], [0, 0, h]), g], [(angle / 360) * 2 * Math.PI * g, 2 * Math.PI * R]),
  }
}

/** p. 147, ex. 6 */
function hpConeAngle(rng: Rng): Made {
  const R = int(rng, 2, 25)
  const base = rng() < 0.5
  const given = base ? 'unghiul dintre o generatoare și planul bazei este de $60^\\circ$' : 'unghiul dintre înălțime și o generatoare este de $30^\\circ$'
  return {
    text: lines(`Un con circular drept are raza bazei de ${R} cm, iar ${given}. Aflați:`, 'a) lungimea generatoarei conului;', 'b) lungimea înălțimii conului;', 'c) măsura unghiului desfășurării laterale a conului.'),
    solution: lines(
      'Fie $VO$ înălțimea și $VA$ o generatoare. În triunghiul dreptunghic $VOA$ avem $\\angle AVO = 30^\\circ$.',
      `a) $G = VA = 2 \\cdot OA = ${2 * R}$ cm.`,
      `b) $h = \\sqrt{G^2 - R^2} = ${surd(R, 1, 3)}$ cm.`,
      `c) $u = \\frac{R}{G} \\cdot 360^\\circ = 180^\\circ$.`,
    ),
    noFig: true,
    verify: () => {
      const V: P3 = [0, 0, R * S3], A: P3 = [R, 0, 0], O: P3 = [0, 0, 0]
      return all([degrees(sub(A, V), sub(O, V)), 30], [dist(V, A), 2 * R], [(2 * Math.PI * R) / dist(V, A), Math.PI])
    },
  }
}

/** p. 147, ex. 8 */
function hpInnerTetra(rng: Rng): Made {
  const [s, h, ap] = pick(rng, TRIPLES), a = 2 * s
  return {
    text: lines(`Piramida patrulateră regulată $VABCD$ are $AB = ${a}$ cm și înălțimea $VO = ${h}$ cm. Calculați:`, 'a) apotema piramidei;', 'b) înălțimea din $D$ a tetraedrului $ADOV$;', 'c) înălțimea din $V$ a tetraedrului $ADOV$;', 'd) înălțimea din $O$ a tetraedrului $ADOV$.'),
    solution: lines(
      `a) $a_p = \\sqrt{VO^2 + OM^2} = \\sqrt{${h}^2 + ${s}^2} = ${ap}$ cm, unde $M$ este mijlocul lui $AD$.`,
      `b) $DO \\perp OA$ și $DO \\perp VO$, deci $DO \\perp (AOV)$; înălțimea din $D$ este $DO = ${surd(s, 1, 2)}$ cm.`,
      `c) $VO \\perp (ADO)$, deci înălțimea din $V$ este $VO = ${h}$ cm.`,
      `d) $AD \\perp (VOM)$; fie $ON \\perp VM$. Atunci $ON \\perp (VAD)$ și $ON = \\frac{VO \\cdot OM}{VM} = ${frac(h * s, ap)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A: P3 = [-s, -s, 0], D: P3 = [-s, s, 0], O: P3 = [0, 0, 0], V: P3 = [0, 0, h]
      return all([toLine(V, A, D), ap], [toPlane(D, A, O, V), s * S2], [toPlane(V, A, D, O), h], [toPlane(O, V, A, D), (h * s) / ap])
    },
  }
}

/** p. 147, ex. 9 */
function hpRightSection(rng: Rng): Made {
  const s = int(rng, 2, 24)
  return {
    text: lines(`Piramida patrulateră regulată $VABCD$ are $AB = ${surd(s, 1, 2)}$ cm și $\\angle AVC = \\angle BVD = 90^\\circ$. Calculați:`, 'a) apotema piramidei;', 'b) înălțimea piramidei.'),
    solution: lines(
      `a) $AC = AB\\sqrt{2} = ${2 * s}$ cm. În triunghiul dreptunghic isoscel $AVC$, $VA = \\frac{AC}{\\sqrt{2}} = ${surd(s, 1, 2)}$ cm, deci $\\triangle VAB$ este echilateral și $a_p = \\frac{VA\\sqrt{3}}{2} = ${surd(s, 2, 6)}$ cm.`,
      `b) $VO$ este mediana din unghiul drept: $VO = \\frac{AC}{2} = ${s}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A: P3 = [-s, 0, 0], B: P3 = [0, -s, 0], C: P3 = [s, 0, 0], V: P3 = [0, 0, s]
      return all([dist(A, B), s * S2], [degrees(sub(A, V), sub(C, V)), 90], [toLine(V, A, B), (s * S6) / 2], [toPlane(V, A, B, C), s])
    },
  }
}

/** p. 147, ex. 11 */
function hpOutsidePoint(rng: Rng): Made {
  const R = int(rng, 3, 15), l = R + int(rng, 1, 8), a = R * S3
  return {
    text: `Fie triunghiul echilateral $ABC$ cu $AB = ${surd(R, 1, 3)}$ cm și $V$ un punct exterior planului $(ABC)$ astfel încât $VA = VB = VC = ${l}$ cm. Calculați distanța de la punctul $V$ la planul $(ABC)$.`,
    solution: lines(
      `Proiecția $O$ a lui $V$ pe plan are $OA = OB = OC$, deci $O$ este centrul cercului circumscris: $OA = R = \\frac{AB\\sqrt{3}}{3} = ${R}$ cm.`,
      `$d(V, (ABC)) = VO = \\sqrt{VA^2 - OA^2} = \\sqrt{${l * l} - ${R * R}} = ${sq(l * l - R * R)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A: P3 = [0, 0, 0], B: P3 = [a, 0, 0], C: P3 = [a / 2, (a * S3) / 2, 0]
      const O: P3 = [a / 2, (a * S3) / 6, 0], V: P3 = [O[0], O[1], Math.sqrt(l * l - R * R)]
      return all([dist(V, A), l], [dist(V, B), l], [dist(V, C), l], [toPlane(V, A, B, C), Math.sqrt(l * l - R * R)])
    },
  }
}

/** p. 147, ex. 12 */
function hpHexagonal(rng: Rng): Made {
  const [s, h, l] = pick(rng, TRIPLES)
  return {
    text: `Piramida $VABCDEF$ are baza hexagonul regulat $ABCDEF$ și muchiile laterale congruente. Dacă $AB = ${s}$ cm și $VA = ${l}$ cm, calculați înălțimea piramidei.`,
    solution: lines(
      `Muchiile laterale fiind congruente, piciorul înălțimii este centrul $O$ al hexagonului, iar $OA = AB = ${s}$ cm.`,
      `$VO = \\sqrt{VA^2 - OA^2} = \\sqrt{${l * l} - ${s * s}} = ${h}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const P = (i: number): P3 => [s * Math.cos((i * Math.PI) / 3), s * Math.sin((i * Math.PI) / 3), 0]
      return all([dist(P(0), P(1)), s], ...[0, 1, 2, 3, 4, 5].map((i): [number, number] => [dist([0, 0, h], P(i)), l]))
    },
  }
}

/** p. 147, ex. 13 */
function hpConeUnfold(rng: Rng): Made {
  const [n, word, root] = pick(rng, [[2, 'o jumătate', 3], [3, 'o treime', 8], [4, 'un sfert', 15]] as const)
  const R = int(rng, 2, 20), G = n * R
  return {
    text: `Desfășurarea suprafeței laterale a unui con circular drept este ${word} dintr-un disc. Dacă raza bazei conului este de ${R} cm, aflați înălțimea acestuia.`,
    solution: lines(
      `Arcul sectorului este lungimea cercului bazei: $\\frac{1}{${n}} \\cdot 2\\pi G = 2\\pi R$, deci $G = ${n} \\cdot ${R} = ${G}$ cm.`,
      `$h = \\sqrt{G^2 - R^2} = \\sqrt{${G * G} - ${R * R}} = ${sq(root * R * R)}$ cm.`,
    ),
    noFig: true,
    verify: () => all([(2 * Math.PI * G) / n, 2 * Math.PI * R], [dist([R, 0, 0], [0, 0, R * Math.sqrt(root)]), G]),
  }
}

/** p. 147, ex. 14 */
function hpConeThreePerp(rng: Rng): Made {
  const m = int(rng, 2, 20), a = 3 * m
  return {
    text: `Un con circular drept de vârf $V$ are generatoarele $VA$, $VB$ și $VC$ perpendiculare două câte două. Dacă $VA = ${a}$ cm, determinați raza cercului bazei și înălțimea conului.`,
    solution: lines(
      `Triunghiurile $VAB$, $VBC$, $VCA$ sunt dreptunghice isoscele, deci $\\triangle ABC$ este echilateral cu $AB = ${surd(a, 1, 2)}$ cm.`,
      `$R = \\frac{AB\\sqrt{3}}{3} = ${surd(m, 1, 6)}$ cm.`,
      `$h = \\sqrt{VA^2 - R^2} = ${surd(m, 1, 3)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      // the three generators on the axes, V at the origin
      const A: P3 = [a, 0, 0], B: P3 = [0, a, 0], C: P3 = [0, 0, a], O: P3 = [a / 3, a / 3, a / 3]
      return all([dist(O, A), m * S6], [dist(O, B), dist(O, C)], [toPlane([0, 0, 0], A, B, C), m * S3])
    },
  }
}

/** p. 148, ex. 17 d */
function hpTrirectangular(rng: Rng): Made {
  // AB, AC, the height AM of the right angle in ABC, and AD with a whole DM
  const [b, c, am, ad, dm] = pick(rng, [[15, 20, 12, 9, 15], [20, 15, 12, 9, 15], [30, 40, 24, 18, 30], [15, 20, 12, 16, 20], [15, 20, 12, 5, 13], [20, 15, 12, 35, 37], [30, 40, 24, 7, 25], [30, 40, 24, 10, 26], [30, 40, 24, 32, 40], [60, 80, 48, 36, 60], [60, 80, 48, 20, 52]])
  const k = pick(rng, [1, 2, 3])
  const [x, y, z] = [b * k, c * k, ad * k]
  const bc = 5 * k * (Math.min(b, c) / 3)
  return {
    text: `Se consideră tetraedrul $ABCD$ cu $AB \\perp AC$, $AC \\perp AD$, $AD \\perp AB$, $AB = ${x}$ cm, $AC = ${y}$ cm și $AD = ${z}$ cm. Calculați lungimea înălțimii $AP$ a tetraedrului, corespunzătoare feței $(BCD)$.`,
    solution: lines(
      `Fie $AM \\perp BC$, $M \\in BC$: $BC = ${bc}$ cm și $AM = \\frac{AB \\cdot AC}{BC} = ${am * k}$ cm.`,
      `$AD \\perp (ABC)$, deci $DM = \\sqrt{AD^2 + AM^2} = ${dm * k}$ cm.`,
      `$AP \\perp DM$ este înălțimea căutată: $AP = \\frac{AD \\cdot AM}{DM} = ${frac(ad * am * k, dm)}$ cm.`,
    ),
    noFig: true,
    verify: () => all([toPlane([0, 0, 0], [x, 0, 0], [0, y, 0], [0, 0, z]), (ad * am * k) / dm], [dist([x, 0, 0], [0, y, 0]), bc]),
  }
}

/** p. 148, ex. 18 c */
function hpCubePlanes(rng: Rng): Made {
  const a = int(rng, 2, 30)
  return {
    text: `Fie cubul $ABCDA'B'C'D'$ cu $AB = ${a}$ cm. Calculați distanța dintre planele paralele $(A'BD)$ și $(CB'D')$.`,
    solution: lines(
      `Diagonala $AC'$ este perpendiculară pe cele două plane și le înțeapă în centrele de greutate $G_1$, $G_2$ ale triunghiurilor $A'BD$, $CB'D'$, care o împart în trei părți egale.`,
      `$d = G_1G_2 = \\frac{AC'}{3} = ${surd(a, 3, 3)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A1: P3 = [0, 0, a], B: P3 = [a, 0, 0], D: P3 = [0, a, 0]
      return all([toPlane([a, a, 0], A1, B, D), (a * S3) / 3], [toPlane([a, 0, a], A1, B, D), (a * S3) / 3])
    },
  }
}

/** p. 148, ex. 20 */
function hpTetraCone(rng: Rng): Made {
  const m = int(rng, 1, 60), a = 6 * m
  return {
    text: lines(`Fie tetraedrul regulat $ABCD$ cu $AB = ${a}$ cm, $O$ centrul feței $BCD$ și conul circular drept cu vârful în $A$, cu înălțimea $AO$ și cu raza bazei egală cu raza cercului înscris în triunghiul $BCD$. Calculați:`, 'a) înălțimea tetraedrului;', 'b) unghiul desfășurării plane a suprafeței laterale a conului;', 'c) cosinusul celui mai mare unghi format de două generatoare ale conului.'),
    solution: lines(
      `a) $BO = \\frac{AB\\sqrt{3}}{3}$, deci $AO = \\sqrt{AB^2 - BO^2} = ${surd(2 * m, 1, 6)}$ cm.`,
      `b) Raza este $r = \\frac{AB\\sqrt{3}}{6} = ${surd(m, 1, 3)}$ cm, iar generatoarea $G = \\sqrt{AO^2 + r^2} = ${surd(3 * m, 1, 3)}$ cm. Unghiul desfășurării: $\\frac{r}{G} \\cdot 360^\\circ = 120^\\circ$.`,
      `c) Unghiul cel mai mare $u$ este între generatoare diametral opuse (secțiunea axială): $(2r)^2 = 2G^2 - 2G^2 \\cos u$, de unde $\\cos u = 1 - \\frac{2r^2}{G^2} = \\frac{7}{9}$.`,
    ),
    noFig: true,
    verify: () => {
      const t = regularTetra(a), r = toLine(t.O, t.B, t.C), g = Math.hypot(dist(t.A, t.O), r)
      const P: P3 = [t.O[0] - r, t.O[1], 0], Q: P3 = [t.O[0] + r, t.O[1], 0]
      return all([dist(t.A, t.O), 2 * m * S6], [(r / g) * 360, 120], [Math.cos((degrees(sub(P, t.A), sub(Q, t.A)) * Math.PI) / 180), 7 / 9])
    },
  }
}

/** p. 148, ex. 21 b */
function hpConeFeet(rng: Rng): Made {
  const deg = pick(rng, [30, 45, 60] as const), g = 2 * int(rng, 2, 20)
  const given = { 30: [frac(g, 2), surd(g, 2, 3), frac(g, 4), surd(g, 8, 3), frac(g, 8)], 45: [surd(g, 2, 2), surd(g, 2, 2), frac(g, 2), surd(g, 4, 2), surd(g, 4, 2)], 60: [surd(g, 2, 3), frac(g, 2), frac(3 * g, 4), frac(3 * g, 8), surd(3 * g, 8, 3)] }[deg]
  const [vo, R, vm, r1, h1] = given
  return {
    text: lines(`Fie un con circular drept cu vârful în $V$ și baza de centru $O$, iar $A$, $B$, $C$ puncte pe cercul bazei. Perpendicularele din $O$ pe generatoarele $VA$, $VB$, $VC$ le intersectează în $M$, $N$, $P$. Se știe că $VA = ${g}$ cm și $\\angle VAO = ${deg}^\\circ$.`, 'Aflați raza bazei și înălțimea conului mic format prin secționarea conului inițial cu planul $(MNP)$.'),
    solution: lines(
      `În $\\triangle VOA$: $VO = ${vo}$ cm și $OA = ${R}$ cm.`,
      `$OM \\perp VA$, deci $VM = \\frac{VO^2}{VA} = ${vm}$ cm.`,
      `Planul $(MNP)$ este paralel cu baza, iar conul mic are generatoarea $VM$: raza $r = VM \\cos ${deg}^\\circ = ${r1}$ cm, înălțimea $VO' = VM \\sin ${deg}^\\circ = ${h1}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const rad = (deg * Math.PI) / 180
      const V: P3 = [0, 0, g * Math.sin(rad)], A: P3 = [g * Math.cos(rad), 0, 0]
      const M = footOn([0, 0, 0], V, A)
      const s = Math.sin(rad), c = Math.cos(rad)
      return all([M[0], g * s * s * c], [V[2] - M[2], g * s * s * s])
    },
  }
}

// =============== III.11, the height of the prism and of the cylinder ===============

/** p. 149, ex. 1 c */
function hrCubeFaces(rng: Rng): Made {
  const a = int(rng, 2, 30)
  return {
    text: `Fie cubul $ABCDA'B'C'D'$ cu diagonala $A'C = ${surd(a, 1, 3)}$ cm. Calculați distanța dintre două fețe opuse ale cubului.`,
    solution: lines(
      `Diagonala cubului de muchie $\\ell$ este $\\ell\\sqrt{3}$, deci $\\ell = ${a}$ cm.`,
      `Muchia $DC$ este perpendiculară pe fețele $(ADD')$ și $(BCC')$, deci distanța dintre ele este $DC = ${a}$ cm.`,
    ),
    noFig: true,
    verify: () => all([dist([0, 0, a], [a, a, 0]), a * S3], [toPlane([a, a, a], [0, 0, 0], [0, 1, 0], [0, 0, 1]), a]),
  }
}

/** p. 149, ex. 2 (with the figure of the prism) */
function hrPrismEdges(rng: Rng): Made {
  const m = int(rng, 1, 7), a = 2 * m, h = int(rng, 2, 16), sum = 6 * a + 3 * h
  const p = prism3(10, Math.min(16, Math.max(7, (10 * h) / a)))
  return {
    text: `Suma lungimilor tuturor muchiilor prismei triunghiulare regulate $ABCA'B'C'$ din figură este de ${sum} cm. Dacă aria unei baze este de $${surd(m * m, 1, 3)}$ cm², aflați lungimea înălțimii prismei.`,
    solution: lines(
      `$\\frac{AB^2\\sqrt{3}}{4} = ${surd(m * m, 1, 3)}$, deci $AB = ${a}$ cm.`,
      `Prisma are $6$ muchii ale bazelor și $3$ muchii laterale egale cu înălțimea: $6 \\cdot ${a} + 3h = ${sum}$, de unde $h = ${h}$ cm.`,
    ),
    fig: solidSketch(p, PRISM3, 150),
    verify: () => {
      const q = prism3(a, h)
      const edges = ['AB', 'BC', 'CA'].flatMap(([x, y]) => [dist(q[x], q[y]), dist(q[`${x}'`], q[`${y}'`]), dist(q[x], q[`${x}'`])])
      return all([edges.reduce((s, e) => s + e, 0), sum], [norm(normal(q.A, q.B, q.C)) / 2, m * m * S3])
    },
  }
}

/** p. 149, ex. 3 */
function hrBoxRatio(rng: Rng): Made {
  const [x, y, z] = pick(rng, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]])
  const k = int(rng, 1, 6), sum = 4 * k * (x + y + z)
  return {
    text: `$ABCDA'B'C'D'$ este un paralelipiped dreptunghic în care muchiile care pleacă din vârful $A$ sunt proporționale cu ${x}, ${y} și ${z}, iar diagonala sa are $${surd(z * k, 1, 2)}$ cm. Calculați suma lungimilor tuturor muchiilor paralelipipedului.`,
    solution: lines(
      `Fie muchiile $${x}k$, $${y}k$, $${z}k$. Atunci $d^2 = ${x * x}k^2 + ${y * y}k^2 + ${z * z}k^2 = ${2 * z * z}k^2$.`,
      `$d = ${surd(z, 1, 2)} \\cdot k = ${surd(z * k, 1, 2)}$, deci $k = ${k}$.`,
      `Suma muchiilor: $4 \\cdot (${x * k} + ${y * k} + ${z * k}) = ${sum}$ cm.`,
    ),
    noFig: true,
    verify: () => all([dist([0, 0, 0], [x * k, y * k, z * k]), z * k * S2], [4 * (x * k + y * k + z * k), sum]),
  }
}

/** p. 149, ex. 4 */
function hrCubeTetra(rng: Rng): Made {
  const a = int(rng, 2, 24)
  return {
    text: lines(`Considerăm cubul $ABCDA'B'C'D'$ cu diagonala de $\\sqrt{${3 * a * a}}$ cm.`, 'a) Aflați latura cubului.', "b) Arătați că $AB'CD'$ este un tetraedru regulat și calculați înălțimea acestuia."),
    solution: lines(
      `a) $\\ell\\sqrt{3} = \\sqrt{${3 * a * a}}$, deci $\\ell = ${a}$ cm.`,
      `b) Toate muchiile lui $AB'CD'$ sunt diagonale de fețe, egale cu $${surd(a, 1, 2)}$ cm, deci tetraedrul este regulat. Înălțimea: $h = \\frac{m\\sqrt{6}}{3} = ${surd(2 * a, 3, 3)}$ cm, unde $m = ${surd(a, 1, 2)}$.`,
    ),
    noFig: true,
    verify: () => {
      const A: P3 = [0, 0, 0], B1: P3 = [a, 0, a], C: P3 = [a, a, 0], D1: P3 = [0, a, a]
      const e = [dist(A, B1), dist(A, C), dist(A, D1), dist(B1, C), dist(B1, D1), dist(C, D1)]
      return e.every((x) => close(x, a * S2)) && all([toPlane(A, B1, C, D1), (2 * a * S3) / 3], [dist(A, [a, a, a]), Math.sqrt(3 * a * a)])
    },
  }
}

/** p. 150, ex. 5 */
function hrCylinderGen(rng: Rng): Made {
  const R = int(rng, 2, 16), k = pick(rng, [2, 3])
  const hRoot = k * k - 1
  const h = sq(hRoot * R * R)
  const [c, m] = rootParts(hRoot * R * R)
  return {
    text: lines(`Fie $\\mathcal{D}(O, ${R}\\text{ cm})$ o bază a unui cilindru circular drept și $AA'$ o generatoare, cu $A \\in \\mathcal{C}(O, ${R}\\text{ cm})$, iar $A'O = ${k} \\cdot AO$. Aflați:`, 'a) lungimea înălțimii cilindrului;', 'b) aria desfășurării plane a suprafeței sale laterale.'),
    solution: lines(
      `a) $AO = ${R}$ cm și $A'O = ${k * R}$ cm. Cum $AA' \\perp AO$: $h = AA' = \\sqrt{A'O^2 - AO^2} = ${h}$ cm.`,
      `b) $A_l = 2\\pi R h = 2\\pi \\cdot ${R} \\cdot ${h} = ${pi(surd(2 * R * c, 1, m))}$ cm².`,
    ),
    noFig: true,
    verify: () => all([dist([0, 0, 0], [R, 0, Math.sqrt(hRoot) * R]), k * R], [2 * Math.PI * R * Math.sqrt((k * R) ** 2 - R * R), 2 * R * c * Math.sqrt(m) * Math.PI]),
  }
}

/** p. 150, ex. 6 */
function hrCylinderMid(rng: Rng): Made {
  const [R, half] = pick(rng, [[5, 6], [3, 2], [6, 4], [8, 3], [9, 6], [12, 8], [15, 4], [7, 12], [24, 5], [16, 6], [10, 12], [21, 10], [35, 6]])
  const h = 2 * half, d = Math.hypot(R, h), bq2 = R * R + half * half
  return {
    text: `Un cilindru circular drept are bazele $\\mathcal{D}(O, R)$ și $\\mathcal{D}(O', R)$. Fie $Q$ mijlocul segmentului $OO'$ și punctele $A, B \\in \\mathcal{C}(O, R)$. Dacă $AO' = ${d}$ cm și $BQ = ${sq(bq2)}$ cm, aflați raza bazelor și înălțimea cilindrului.`,
    solution: lines(
      `În triunghiurile dreptunghice $AOO'$ și $BOQ$: $R^2 + h^2 = ${d * d}$ și $R^2 + \\frac{h^2}{4} = ${bq2}$.`,
      `Scădem: $\\frac{3h^2}{4} = ${d * d - bq2}$, deci $h = ${h}$ cm, apoi $R = ${R}$ cm.`,
    ),
    noFig: true,
    verify: () => all([dist([R, 0, 0], [0, 0, h]), d], [dist([0, R, 0], [0, 0, h / 2]), Math.sqrt(bq2)]),
  }
}

/** p. 150, ex. 7 */
function hrCubeCentres(rng: Rng): Made {
  const m = int(rng, 1, 30), a = m * S2
  return {
    text: lines(`Fie cubul $ABCDA'B'C'D'$. Dacă $O$ și $Q$ sunt centrele fețelor $ABB'A'$ și $BB'C'C$, iar $OQ = ${m}$ cm, aflați:`, 'a) suma lungimilor muchiilor cubului;', 'b) lungimea diagonalei cubului.'),
    solution: lines(
      `$OQ$ este linie mijlocie în $\\triangle AB'C$, deci $AC = 2 \\cdot OQ = ${2 * m}$ cm și $AB = \\frac{AC}{\\sqrt{2}} = ${surd(m, 1, 2)}$ cm.`,
      `a) Suma muchiilor: $12 \\cdot AB = ${surd(12 * m, 1, 2)}$ cm.`,
      `b) Diagonala: $AB\\sqrt{3} = ${surd(m, 1, 6)}$ cm.`,
    ),
    noFig: true,
    verify: () => all([dist([a / 2, 0, a / 2], [a, a / 2, a / 2]), m], [12 * a, 12 * m * S2], [dist([0, 0, 0], [a, a, a]), m * S6]),
  }
}

/** p. 150, ex. 8 */
function hrRhombusPrism(rng: Rng): Made {
  const [m, t, e] = pick(rng, TRIPLES)
  return {
    text: `$ABCDA'B'C'D'$ este o prismă dreaptă ale cărei baze sunt romburi, cu $AC = ${surd(2 * m, 1, 3)}$ cm și $BD = ${2 * m}$ cm. $E$ este mijlocul segmentului $OO'$ ($O$ și $O'$ fiind intersecțiile diagonalelor bazelor), $M$ este mijlocul lui $BC$ și $ME = ${e}$ cm. Calculați înălțimea prismei.`,
    solution: lines(
      `$OB = ${m}$ cm, $OC = ${surd(m, 1, 3)}$ cm, deci $BC = \\sqrt{OB^2 + OC^2} = ${2 * m}$ cm.`,
      `$OM$ este mediana din unghiul drept al triunghiului $BOC$: $OM = \\frac{BC}{2} = ${m}$ cm.`,
      `$OE \\perp (ABC)$, deci $OE = \\sqrt{ME^2 - OM^2} = ${t}$ cm și $OO' = 2 \\cdot OE = ${2 * t}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const B: P3 = [m, 0, 0], C: P3 = [0, m * S3, 0]
      return all([dist(mid3(B, C), [0, 0, t]), e], [dist(B, C), 2 * m])
    },
  }
}

/** p. 150, ex. 9 */
function hrBoxPrisms(rng: Rng): Made {
  const a = int(rng, 3, 12), b = int(rng, 2, 10), c = int(rng, 2, 12), d2 = a * a + b * b + c * c
  return {
    text: lines(`Paralelipipedul dreptunghic $ABCDA'B'C'D'$ are $AB = ${a}$ cm, $BC = ${b}$ cm și $AC' = ${sq(d2)}$ cm.`, 'a) Calculați lungimea înălțimii paralelipipedului.', "b) Arătați că $ABC'D'$ este dreptunghi și calculați-i aria.", "c) Determinați lungimea înălțimii prismei drepte $AA'D'BB'C'$.", "d) Determinați lungimea înălțimii prismei drepte $ABA'DCD'$."),
    solution: lines(
      `a) $AC'^2 = AB^2 + BC^2 + AA'^2$, deci $AA' = \\sqrt{${d2} - ${a * a} - ${b * b}} = ${c}$ cm.`,
      `b) $AB \\parallel C'D'$ și $AB = C'D'$, iar $AB \\perp (BCC')$, deci $AB \\perp BC'$. Aria: $AB \\cdot BC' = ${surd(a * rootParts(b * b + c * c)[0], 1, rootParts(b * b + c * c)[1])}$ cm².`,
      `c) Bazele sunt $AA'D'$ și $BB'C'$, deci înălțimea este $AB = ${a}$ cm.`,
      `d) Bazele sunt $ABA'$ și $DCD'$, deci înălțimea este $BC = ${b}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A: P3 = [0, 0, 0], B: P3 = [a, 0, 0], D1: P3 = [0, b, c], C1: P3 = [a, b, c]
      return all([dist(A, C1), Math.sqrt(d2)], [dot(sub(B, A), sub(C1, B)), 0], [dist(B, C1), dist(A, D1)], [norm(cross(sub(B, A), sub(D1, A))), a * Math.sqrt(b * b + c * c)], [toPlane(B, A, [0, 0, c], D1), a], [toPlane([0, b, 0], A, B, [0, 0, c]), b])
    },
  }
}

/** p. 150, ex. 10 */
function hrCubeThales(rng: Rng): Made {
  const m = int(rng, 1, 20), d = 2 * m, a = m * S6
  return {
    text: `Fie cubul $ABCDA'B'C'D'$ și punctele $M \\in BC'$, $N \\in BD$, astfel încât $\\frac{DN}{NB} = \\frac{BM}{MC'} = 2$. Dacă $MN = ${d}$ cm, aflați lungimea muchiei cubului.`,
    solution: lines(
      `Fie $\\{O\\} = AC \\cap BD$. Avem $\\frac{BN}{BO} = \\frac{BM}{BC'} = \\frac{2}{3}$, deci $MN \\parallel OC'$ și $OC' = \\frac{3}{2} MN = ${3 * m}$ cm.`,
      `Cu muchia $\\ell$: $OC'^2 = OC^2 + CC'^2 = \\frac{\\ell^2}{2} + \\ell^2 = \\frac{3\\ell^2}{2}$, deci $\\ell = ${surd(m, 1, 6)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const B: P3 = [a, 0, 0], D: P3 = [0, a, 0], C1: P3 = [a, a, a]
      return close(dist(at(D, B, 2 / 3), at(B, C1, 2 / 3)), d)
    },
  }
}

/** p. 150, ex. 11 */
function hrCylinderRight(rng: Rng): Made {
  const R = int(rng, 2, 25)
  return {
    text: lines(`Cilindrul circular drept cu bazele $\\mathcal{D}(O, R)$ și $\\mathcal{D}(O', R)$ are generatoarea $AA'$, cu $A \\in \\mathcal{C}(O, R)$. Se știe că $Q$ este mijlocul lui $OO'$, $\\angle AQA' = 90^\\circ$, iar $B \\in \\mathcal{C}(O, R)$ și $BO' = ${surd(R, 1, 5)}$ cm. Aflați:`, 'a) lungimea înălțimii cilindrului;', 'b) aria unei baze a cilindrului.'),
    solution: lines(
      `a) $QA = QA'$ și $\\angle AQA' = 90^\\circ$, deci $\\angle OQA = 45^\\circ$, $OQ = OA = R$ și $h = 2R$. În $\\triangle BOO'$: $BO'^2 = R^2 + (2R)^2 = 5R^2$, deci $R = ${R}$ cm și $h = ${2 * R}$ cm.`,
      `b) $A_b = \\pi R^2 = ${R * R}\\pi$ cm².`,
    ),
    noFig: true,
    verify: () => {
      const Q: P3 = [0, 0, R], A: P3 = [R, 0, 0], A1: P3 = [R, 0, 2 * R]
      return all([degrees(sub(A, Q), sub(A1, Q)), 90], [dist([0, R, 0], [0, 0, 2 * R]), R * Math.sqrt(5)])
    },
  }
}

/** p. 150, ex. 12 b */
function hrCylinderThales(rng: Rng): Made {
  const s = int(rng, 2, 30)
  return {
    text: `Fie $AA'$ și $BB'$ două generatoare ale unui cilindru circular drept, astfel încât $AB$ este diametru al unei baze, și $C$ un punct pe această bază, diferit de $A$ și $B$. Dacă $AC = BC = ${s}$ cm și $\\angle BA'C = 30^\\circ$, calculați lungimea înălțimii cilindrului.`,
    solution: lines(
      `$BC \\perp AC$ (unghi înscris în semicerc) și $BC \\perp AA'$, deci $BC \\perp (ACA')$, adică $\\angle BCA' = 90^\\circ$.`,
      `În $\\triangle BCA'$, $\\angle BA'C = 30^\\circ$, deci $A'B = 2 \\cdot BC = ${2 * s}$ cm. În $\\triangle ABC$: $AB = ${surd(s, 1, 2)}$ cm.`,
      `$AA' = \\sqrt{A'B^2 - AB^2} = ${surd(s, 1, 2)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const C: P3 = [0, 0, 0], A: P3 = [s, 0, 0], B: P3 = [0, s, 0], A1: P3 = [s, 0, s * S2]
      return all([degrees(sub(B, A1), sub(C, A1)), 30], [degrees(sub(B, C), sub(A1, C)), 90], [dist(A, B), s * S2])
    },
  }
}

/** p. 150, ex. 13 */
function hrCylinderPyramid(rng: Rng): Made {
  const m = int(rng, 1, 5), n = int(rng, 2, 9), l2 = 16 * m * m + 3 * n * n
  return {
    text: `Punctele $A$, $B$, $C$ sunt pe cercul bazei de jos a unui cilindru circular drept, $AB$ este diametru, iar $\\angle ABC = 30^\\circ$. Punctul $A'$ este pe cercul bazei de sus, astfel încât $AA'$ este generatoare. Dacă $A'B = ${sq(l2)}$ cm, iar înălțimea din $C$ a piramidei $CABA'$ este de $${surd(m, 1, 3)}$ cm, aflați înălțimea cilindrului.`,
    solution: lines(
      `Fie $CD \\perp AB$. Cum $CD \\perp AA'$, avem $CD \\perp (ABA')$, deci $CD = ${surd(m, 1, 3)}$ cm este înălțimea din $C$.`,
      `În $\\triangle BCD$: $BC = 2 \\cdot CD = ${surd(2 * m, 1, 3)}$ cm. Cum $\\angle ACB = 90^\\circ$ și $\\angle ABC = 30^\\circ$: $AB = ${4 * m}$ cm.`,
      `$AA' = \\sqrt{A'B^2 - AB^2} = \\sqrt{${l2} - ${16 * m * m}} = ${surd(n, 1, 3)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      // AB on the x axis, centre at the origin, C on the circle with the arc AC of 60 degrees
      const A: P3 = [-2 * m, 0, 0], B: P3 = [2 * m, 0, 0], C: P3 = [-m, m * S3, 0], A1: P3 = [-2 * m, 0, n * S3]
      return all([degrees(sub(A, B), sub(C, B)), 30], [toPlane(C, A, B, A1), m * S3], [dist(A1, B), Math.sqrt(l2)], [norm(C), 2 * m])
    },
  }
}

/** p. 150, ex. 14 */
function hrCylinderDiameter(rng: Rng): Made {
  const k = 2 * int(rng, 2, 18), deg = pick(rng, [30, 60] as const)
  const half = k / 2
  const h = deg === 30 ? String(half) : surd(half, 1, 3)
  const ac = deg === 30 ? surd(half, 1, 3) : String(half)
  const R = surd(half, 2, deg === 30 ? 6 : 2)
  const R2: [number, number] = deg === 30 ? [3 * half * half, 2] : [half * half, 2]
  return {
    text: lines(`Fie cilindrul circular drept cu bazele $\\mathcal{D}(O, R)$ și $\\mathcal{D}(O', R)$, $AA'$ și $BB'$ generatoare, astfel încât $AB$ este diametru al cercului $\\mathcal{C}(O, R)$, și $C$ pe $\\mathcal{C}(O, R)$ cu $\\angle ABC = 45^\\circ$. Dacă $\\angle ACA' = ${deg}^\\circ$ și $A'C = ${k}$ cm, calculați:`, 'a) înălțimea cilindrului;', 'b) aria unei baze a cilindrului.'),
    solution: lines(
      `a) $AA' \\perp AC$, deci în $\\triangle A'AC$: $h = AA' = A'C \\cdot \\sin ${deg}^\\circ = ${h}$ cm și $AC = ${ac}$ cm.`,
      `b) $\\angle ACB = 90^\\circ$ și $\\angle ABC = 45^\\circ$, deci $AC = BC = R\\sqrt{2}$, $R = ${R}$ cm.`,
      `$A_b = \\pi R^2 = ${pi(frac(R2[0], R2[1]))}$ cm².`,
    ),
    noFig: true,
    verify: () => {
      const r = Math.sqrt(R2[0] / R2[1]), rad = (deg * Math.PI) / 180
      const A: P3 = [-r, 0, 0], B: P3 = [r, 0, 0], C: P3 = [0, r, 0], A1: P3 = [-r, 0, k * Math.sin(rad)]
      return all([dist(A1, C), k], [degrees(sub(A, C), sub(A1, C)), deg], [degrees(sub(A, B), sub(C, B)), 45])
    },
  }
}

/** p. 151, ex. 15 a */
function hrSquareGenerators(rng: Rng): Made {
  const [a, b, d] = pick(rng, TRIPLES)
  return {
    text: lines(`Fie $AA'$, $BB'$, $CC'$ generatoare ale unui cilindru circular drept, cu $A, B, C \\in \\mathcal{C}(O, R)$, $AC = ${d}$ cm diametru, iar $ABB'A'$ pătrat cu latura de ${a} cm.`, "a) Calculați măsura unghiului dintre dreptele $A'B'$ și $BC$.", 'b) Aflați lungimea coardei $BC$ și înălțimea cilindrului.'),
    solution: lines(
      `a) $A'B' \\parallel AB$, deci $\\angle(A'B', BC) = \\angle(AB, BC) = \\angle ABC = 90^\\circ$ (unghi înscris în semicerc).`,
      `b) $BC = \\sqrt{AC^2 - AB^2} = ${b}$ cm, iar $h = BB' = AB = ${a}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const r = d / 2, x = (a * a) / d - r
      const A: P3 = [-r, 0, 0], B: P3 = [x, Math.sqrt(r * r - x * x), 0], C: P3 = [r, 0, 0]
      return all([dist(A, B), a], [dist(B, C), b], [degrees(sub(B, A), sub(C, B)), 90])
    },
  }
}

/** p. 151, ex. 16 */
function hrMidPrism(rng: Rng): Made {
  const m = int(rng, 2, 9), a = 2 * m, c = int(rng, 4, 16)
  return {
    text: lines(`Fie prisma patrulateră regulată $ABCDEFGH$ cu $AB = ${a}$ cm și înălțimea $AE = ${c}$ cm, iar $M$, $N$, $P$, $Q$, $R$, $S$, $T$, $U$ mijloacele muchiilor $AB$, $BC$, $CD$, $DA$, $EF$, $FG$, $GH$, $HE$. Prisma $MNPQRSTU$ este prismă patrulateră regulată.`, 'a) Aflați distanța dintre planele $(MRU)$ și $(NST)$.', 'b) Aflați distanța dintre punctele $A$ și $T$.'),
    solution: lines(
      `a) $(MRU)$ și $(NST)$ sunt două fețe laterale opuse ale prismei $MNPQRSTU$, deci distanța este $MN = ${surd(m, 1, 2)}$ cm.`,
      `b) $TP \\perp (ABC)$, $AP^2 = AD^2 + DP^2 = ${a * a + m * m}$, deci $AT = \\sqrt{AP^2 + PT^2} = ${sq(a * a + m * m + c * c)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const M: P3 = [m, 0, 0], Q: P3 = [0, m, 0], N: P3 = [a, m, 0], R: P3 = [m, 0, c]
      return all([toPlane(N, M, R, Q), m * S2], [dist([0, 0, 0], [m, a, c]), Math.sqrt(a * a + m * m + c * c)])
    },
  }
}

/** p. 151, ex. 17 b */
function hrPrismCentroid(rng: Rng): Made {
  const t = int(rng, 1, 30), h = 3 * t
  return {
    text: `$ABCA'B'C'$ este o prismă triunghiulară regulată, $O$ și $O'$ sunt centrele bazelor, iar $P$ și $Q$ sunt intersecțiile dreptei $OO'$ cu planele $(A'BC)$ și $(AB'C')$. Dacă $PQ = ${t}$ cm, iar $ABB'A'$ este pătrat, aflați aria triunghiului $A'BC$.`,
    solution: lines(
      "Fie $M$ mijlocul lui $BC$. $P \\in A'M$, iar din $\\triangle POM \\sim \\triangle PA'O'$ rezultă $OP = \\frac{1}{3} OO'$; analog $O'Q = \\frac{1}{3} OO'$.",
      `Deci $PQ = \\frac{1}{3} OO'$, $OO' = ${h}$ cm și $AB = AA' = ${h}$ cm.`,
      `$A'M = \\sqrt{AA'^2 + AM^2} = ${surd(h, 2, 7)}$ cm, deci $A_{A'BC} = \\frac{BC \\cdot A'M}{2} = ${surd(h * h, 4, 7)}$ cm².`,
    ),
    noFig: true,
    verify: () => {
      const q = prism3(h, h)
      const [ox, oy] = [(q.A[0] + q.B[0] + q.C[0]) / 3, (q.A[1] + q.B[1] + q.C[1]) / 3]
      /** where the vertical through the centre meets a plane */
      const height = (a: P3, b: P3, c: P3) => {
        const n = normal(a, b, c)
        return a[2] - (n[0] * (ox - a[0]) + n[1] * (oy - a[1])) / n[2]
      }
      return all([height(q["B'"], q["C'"], q.A) - height(q["A'"], q.B, q.C), t], [norm(normal(q["A'"], q.B, q.C)) / 2, (h * h * Math.sqrt(7)) / 4])
    },
  }
}

// =============== III.12, the height of the frustum ===============

/** p. 152, ex. 1 (with the figure of the tetrahedron) */
function htTetraCut(rng: Rng): Made {
  const a = 2 * int(rng, 2, 24)
  const p: Record<string, P3> = tetra(10, ['A', 'B', 'C', 'D'])
  for (const n of ['A', 'B', 'C']) p[`${n}'`] = mid3(p[n], p.D)
  return {
    text: lines(`Tetraedrul regulat $ABCD$ din figură are $AB = ${a}$ cm și este secționat cu un plan paralel cu planul $(ABC)$, care trece prin mijlocul $A'$ al muchiei $DA$, determinând secțiunea $A'B'C'$. Calculați:`, "a) lungimea segmentului $AA'$;", 'b) înălțimea tetraedrului $ABCD$;', "c) înălțimea trunchiului de piramidă $ABCA'B'C'$."),
    solution: lines(
      `a) $AA' = \\frac{DA}{2} = ${a / 2}$ cm.`,
      `b) $h = \\frac{AB\\sqrt{6}}{3} = ${surd(a, 3, 6)}$ cm.`,
      `c) Piramida mică are înălțimea jumătate din $h$, deci înălțimea trunchiului este $\\frac{h}{2} = ${surd(a, 6, 6)}$ cm.`,
    ),
    fig: solidSketch(p, TETRA('A', 'B', 'C', 'D'), 170, { seg: "A'-B' B'-C' C'-A'", l: { "A'": '', "B'": 'e', "C'": 'e' } }),
    verify: () => {
      const t = regularTetra(a)
      const [A1, B1, C1] = [t.B, t.C, t.D].map((x) => mid3(x, t.A))
      return all([dist(t.B, A1), a / 2], [toPlane(t.A, t.B, t.C, t.D), (a * S6) / 3], [toPlane(t.B, A1, B1, C1), (a * S6) / 6])
    },
  }
}

/** p. 152, ex. 2 */
function htConeGen(rng: Rng): Made {
  const [d, h, g] = pick(rng, TRIPLES), r = int(rng, 2, 9), R = r + d
  return {
    text: `Un trunchi de con circular drept are înălțimea de ${h} cm și razele bazelor de ${R} cm, respectiv ${r} cm. Aflați lungimea unei generatoare a trunchiului de con.`,
    solution: `$G^2 = h^2 + (R - r)^2 = ${h}^2 + ${d}^2 = ${g * g}$, deci $G = ${g}$ cm.`,
    noFig: true,
    verify: () => close(dist([R, 0, 0], [r, 0, h]), g),
  }
}

/** p. 153, ex. 3 */
function htSquareApothem(rng: Rng): Made {
  const q = int(rng, 1, 8), d = int(rng, 1, 9), h = int(rng, 2, 12), p = q + d, a2 = h * h + d * d
  return {
    text: lines(`Un trunchi de piramidă patrulateră regulată are înălțimea de ${h} cm și muchiile bazelor de ${2 * p} cm, respectiv ${2 * q} cm.`, 'a) Aflați lungimile apotemelor bazelor trunchiului de piramidă.', 'b) Aflați lungimea apotemei trunchiului de piramidă.'),
    solution: lines(
      `a) Apotema unui pătrat este jumătate din latură: $a_B = ${p}$ cm, $a_b = ${q}$ cm.`,
      `b) $a_t = \\sqrt{h^2 + (a_B - a_b)^2} = \\sqrt{${h * h} + ${d * d}} = ${sq(a2)}$ cm.`,
    ),
    noFig: true,
    verify: () => close(dist([p, 0, 0], [q, 0, h]), Math.sqrt(a2)),
  }
}

/** p. 153, ex. 4 */
function htSixty(rng: Rng): Made {
  const b = int(rng, 2, 30), a = 2 * b
  return {
    text: lines(`Trunchiul de piramidă regulată $ABCA'B'C'$ provine din piramida $VABC$ și are $AB = 2 \\cdot AA' = ${a}$ cm și $\\angle BAA' = 60^\\circ$.`, 'a) Arătați că triunghiul $VAB$ este echilateral.', 'b) Determinați lungimea înălțimii piramidei $VABC$.', 'c) Determinați lungimea înălțimii trunchiului de piramidă.'),
    solution: lines(
      `a) $\\angle VAB = \\angle BAA' = 60^\\circ$ și $VA = VB$, deci $\\triangle VAB$ este echilateral.`,
      `b) $VABC$ are toate muchiile de ${a} cm: $VO = \\frac{AB\\sqrt{6}}{3} = ${surd(a, 3, 6)}$ cm.`,
      `c) $VA' = VA - AA' = ${b}$ cm, deci $\\frac{VA'}{VA} = \\frac{1}{2}$ și înălțimea trunchiului este $\\frac{VO}{2} = ${surd(a, 6, 6)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const t = regularTetra(a), A1 = at(t.B, t.A, 0.5)
      return all([dist(t.B, A1), b], [degrees(sub(t.C, t.B), sub(A1, t.B)), 60], [toPlane(t.A, t.B, t.C, t.D), (a * S6) / 3], [A1[2], (a * S6) / 6])
    },
  }
}

/** p. 153, ex. 5 */
function htPyramidCut(rng: Rng): Made {
  const n = pick(rng, [3, 4, 5]), v = int(rng, 2, 5), p = int(rng, 2, 7)
  const h = n * v, s = n * p, H = h - v, d = s - p, four = 4 * H * H + d * d
  return {
    text: lines(`Pe înălțimea $VO$ a piramidei patrulatere regulate $VABCD$ se consideră punctul $S$. Planul prin $S$ paralel cu baza taie muchiile $VA$, $VB$, $VC$, $VD$ în $A'$, $B'$, $C'$, $D'$. Știind că $AB = ${s}$ cm, $VO = ${h}$ cm și $VS = ${v}$ cm, calculați:`, "a) lungimea muchiei $A'B'$;", "b) lungimea apotemei trunchiului de piramidă $ABCDA'B'C'D'$."),
    solution: lines(
      `a) $\\frac{A'B'}{AB} = \\frac{VS}{VO} = \\frac{1}{${n}}$, deci $A'B' = ${p}$ cm.`,
      `b) Înălțimea trunchiului este $SO = ${H}$ cm, iar diferența apotemelor bazelor $\\frac{${s} - ${p}}{2} = ${frac(d, 2)}$ cm.`,
      `$a_t = \\sqrt{${H}^2 + ${d % 2 ? `\\left(${frac(d, 2)}\\right)` : d / 2}^2} = ${sq(four, 2)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A: P3 = [s / 2, -s / 2, 0], B: P3 = [s / 2, s / 2, 0], V: P3 = [0, 0, h]
      const [A1, B1] = [at(V, A, v / h), at(V, B, v / h)]
      return all([dist(A1, B1), p], [toLine(mid3(A1, B1), A, B), Math.sqrt(four) / 2])
    },
  }
}

/** p. 153, ex. 6 */
function htConeCut(rng: Rng): Made {
  const [R, H, g] = pick(rng, [...TRIPLES, [5, 0, 10], [3, 0, 6], [4, 0, 8], [6, 0, 12]] as [number, number, number][])
  const h2 = g * g - R * R
  const k = int(rng, 1, 4)
  const [c, m] = rootParts(h2)
  const hCone = H ? String(H) : surd(c, 1, m)
  return {
    text: `Prin punctul $M$ de pe generatoarea $VA$ a unui con circular drept se construiește un plan $\\alpha$ paralel cu planul bazei. Dacă $VA = ${g}$ cm, $\\frac{VM}{MA} = ${frac(1, k)}$, iar raza bazei conului este de ${R} cm, determinați înălțimea trunchiului de con obținut prin secționarea conului cu planul $\\alpha$.`,
    solution: lines(
      `Înălțimea conului: $VO = \\sqrt{VA^2 - R^2} = ${hCone}$ cm.`,
      `$\\frac{VM}{VA} = \\frac{1}{${k + 1}}$, deci înălțimea conului mic este $\\frac{VO}{${k + 1}}$.`,
      `Înălțimea trunchiului: $${frac(k, k + 1)} \\cdot VO = ${surd(k * c, k + 1, m)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const V: P3 = [0, 0, Math.sqrt(h2)], A: P3 = [R, 0, 0], M = at(V, A, 1 / (k + 1))
      return all([dist(V, A), g], [dist(V, M) / dist(M, A), 1 / k], [M[2], (k * c * Math.sqrt(m)) / (k + 1)])
    },
  }
}

/** p. 153, ex. 7 */
function htSquareFromApothem(rng: Rng): Made {
  const q = int(rng, 2, 8), d = int(rng, 1, 5), t = d + int(rng, 1, 7), p = q + d
  const h2 = t * t - d * d, [c, m] = rootParts(h2)
  return {
    text: `Un trunchi de piramidă patrulateră regulată are laturile bazelor de ${2 * p} cm și ${2 * q} cm, iar apotema trunchiului este de ${t} cm. Determinați lungimea înălțimii piramidei din care provine trunchiul.`,
    solution: lines(
      `Apotemele bazelor sunt ${p} cm și ${q} cm, deci $h_t = \\sqrt{a_t^2 - (a_B - a_b)^2} = \\sqrt{${t * t} - ${d * d}} = ${surd(c, 1, m)}$ cm.`,
      `Piramida mică și cea mare sunt asemenea: $\\frac{h_p - h_t}{h_p} = \\frac{${2 * q}}{${2 * p}}$, deci $h_p = h_t \\cdot ${frac(p, d)} = ${surd(c * p, d, m)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const h = Math.sqrt(h2), A: P3 = [p, 0, 0], A1: P3 = [q, 0, h]
      // the lateral line meets the axis in the apex
      const apex = at(A, A1, p / d)
      return all([dist(A, A1), t], [apex[0], 0], [apex[2], (c * p * Math.sqrt(m)) / d])
    },
  }
}

/** p. 153, ex. 8 */
function htPyramidPoints(rng: Rng): Made {
  const k = int(rng, 1, 16), a = 3 * k
  return {
    text: lines(`Piramida patrulateră regulată $VABCD$ are toate muchiile de ${a} cm, iar punctele $M$, $N$, $P$ se află pe muchiile $VA$, $VB$, $VC$, astfel încât $VM = 2 \\cdot AM$, $VB = 3 \\cdot BN$, $3 \\cdot VP = 2 \\cdot VC$ și $\\{Q\\} = (MNP) \\cap VD$.`, 'a) Arătați că $(MNP) \\parallel (ABC)$.', 'b) Calculați aria patrulaterului $MNPQ$.', 'c) Determinați înălțimea piramidei $VABCD$.', 'd) Determinați înălțimea trunchiului de piramidă $ABCDMNPQ$.'),
    solution: lines(
      `a) $\\frac{VM}{VA} = \\frac{VN}{VB} = \\frac{VP}{VC} = \\frac{2}{3}$, deci $MN \\parallel AB$ și $NP \\parallel BC$, de unde $(MNP) \\parallel (ABC)$.`,
      `b) $MNPQ$ este pătrat cu latura $\\frac{2}{3} \\cdot ${a} = ${2 * k}$ cm, deci are aria $${4 * k * k}$ cm².`,
      `c) $AC = ${surd(a, 1, 2)}$ cm și $VA^2 + VC^2 = AC^2$, deci $VO = \\frac{AC}{2} = ${surd(a, 2, 2)}$ cm.`,
      `d) $h_t = \\frac{1}{3} VO = ${surd(k, 2, 2)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const r = (a * S2) / 2, A: P3 = [r, 0, 0], B: P3 = [0, r, 0], C: P3 = [-r, 0, 0], V: P3 = [0, 0, Math.sqrt(a * a - r * r)]
      const [M, N, P] = [at(V, A, 2 / 3), at(V, B, 2 / 3), at(V, C, 2 / 3)]
      return all([dist(A, B), a], [dist(M, N) ** 2, 4 * k * k], [dist(N, P), dist(M, N)], [V[2], (a * S2) / 2], [M[2], (k * S2) / 2])
    },
  }
}

/** p. 153, ex. 9 */
function htTriangular(rng: Rng): Made {
  const q = int(rng, 1, 3), d = int(rng, 1, 4), p = q + d, h = d * int(rng, 2, 6)
  const a2 = h * h + 3 * d * d, hp = (h * p) / d
  return {
    text: lines(`Un trunchi de piramidă triunghiulară regulată are înălțimea de ${h} cm, latura bazei mari de ${6 * p} cm și latura bazei mici de ${6 * q} cm. Calculați:`, 'a) înălțimea piramidei din care provine trunchiul;', 'b) lungimea apotemei trunchiului de piramidă.'),
    solution: lines(
      `a) $\\frac{h_p - ${h}}{h_p} = \\frac{${6 * q}}{${6 * p}}$, deci $h_p = ${frac(h * p, d)}$ cm.`,
      `b) $a_B = \\frac{${6 * p}\\sqrt{3}}{6} = ${surd(p, 1, 3)}$ cm, $a_b = ${surd(q, 1, 3)}$ cm, deci $a_t = \\sqrt{h^2 + (a_B - a_b)^2} = \\sqrt{${a2}} = ${sq(a2)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      // the apothems lie in one half plane through the axis
      const M: P3 = [p * S3, 0, 0], M1: P3 = [q * S3, 0, h], apex = at(M, M1, p / d)
      return all([apex[0], 0], [apex[2], hp], [dist(M, M1), Math.sqrt(a2)], [toLine([0, 0, 0], [-p * S3, 3 * p, 0], [p * S3, 3 * p, 0]), 3 * p])
    },
  }
}

/** p. 153, ex. 10 */
function htLateralEdge(rng: Rng): Made {
  const h = int(rng, 2, 12), d = int(rng, 1, 9), t2 = h * h + d * d, e2 = h * h + 2 * d * d
  return {
    text: `Un trunchi de piramidă patrulateră regulată $ABCDA'B'C'D'$ are înălțimea $h = ${h}$ cm și apotema $a_t = ${sq(t2)}$ cm. Arătați că $AA'^2 = 2a_t^2 - h^2$ și calculați muchia laterală $AA'$.`,
    solution: lines(
      `Fie $d = a_B - a_b$. Atunci $a_t^2 = h^2 + d^2$, iar distanța de la $A$ la proiecția lui $A'$ pe planul bazei este $d\\sqrt{2}$, deci $AA'^2 = h^2 + 2d^2 = h^2 + 2(a_t^2 - h^2) = 2a_t^2 - h^2$.`,
      `$AA'^2 = 2 \\cdot ${t2} - ${h * h} = ${e2}$, deci $AA' = ${sq(e2)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const q = 3, p = q + d
      return all([dist([p, p, 0], [q, q, h]), Math.sqrt(e2)], [dist([p, 0, 0], [q, 0, h]), Math.sqrt(t2)])
    },
  }
}

/** p. 153, ex. 11 */
function htConeSector(rng: Rng): Made {
  const [n, word, root] = pick(rng, [[2, 'o jumătate', 3], [3, 'o treime', 8], [4, 'un sfert', 15]] as const)
  const [j, part] = pick(rng, [[2, 'o jumătate'], [3, 'o treime'], [4, 'un sfert']] as const)
  const m = int(rng, 2, 9), G = n * m * j
  const R = m * j, [c, r] = rootParts(root * R * R)
  return {
    text: `Desfășurarea suprafeței laterale a unui con circular drept este ${word} dintr-un disc cu raza de ${G} cm. Conul se secționează cu un plan paralel cu baza, astfel încât înălțimea conului mic format este egală cu ${part} din înălțimea conului inițial. Aflați înălțimea trunchiului de con obținut.`,
    solution: lines(
      `$G = ${G}$ cm și $2\\pi R = \\frac{2\\pi G}{${n}}$, deci $R = ${R}$ cm.`,
      `Înălțimea conului: $H = \\sqrt{G^2 - R^2} = ${surd(c, 1, r)}$ cm.`,
      `Înălțimea trunchiului: $H - \\frac{H}{${j}} = ${frac(j - 1, j)} \\cdot H = ${surd(c * (j - 1), j, r)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const H = c * Math.sqrt(r), V: P3 = [0, 0, H], A: P3 = [R, 0, 0]
      return all([dist(V, A), G], [(2 * Math.PI * G) / n, 2 * Math.PI * R], [at(V, A, 1 / j)[2], (c * Math.sqrt(r) * (j - 1)) / j])
    },
  }
}

/** p. 154, ex. 13 */
function htConeProduct(rng: Rng): Made {
  const [k, word] = pick(rng, [[3, 'o treime'], [4, 'un sfert'], [9, 'o noime']] as const)
  const s = pick(rng, [1, 4, 9, 16, 25, 3, 12, 27]), P = k * s, r = Math.sqrt(s)
  const [c, m] = rootParts(s)
  return {
    text: `Fie un trunchi de con circular drept cu generatoarea egală cu suma razelor bazelor, produsul razelor bazelor de $${P}$ cm² și raza mică egală cu ${word} din raza mare. Aflați generatoarea, înălțimea și razele trunchiului de con.`,
    solution: lines(
      `$R = ${k}r$ și $R \\cdot r = ${P}$, deci $${k}r^2 = ${P}$, $r = ${surd(c, 1, m)}$ cm și $R = ${surd(k * c, 1, m)}$ cm.`,
      `$G = R + r = ${surd((k + 1) * c, 1, m)}$ cm.`,
      `$h^2 = G^2 - (R - r)^2 = (R + r)^2 - (R - r)^2 = 4Rr = ${4 * P}$, deci $h = ${sq(4 * P)}$ cm.`,
    ),
    noFig: true,
    verify: () => all([dist([k * r, 0, 0], [r, 0, Math.sqrt(4 * P)]), k * r + r], [k * r * r, P]),
  }
}

/** p. 154, ex. 14 */
function htCircumradius(rng: Rng): Made {
  const [d, h, l] = pick(rng, TRIPLES.filter(([d]) => d % 2 === 0))
  const R = d + int(rng, 1, 14), a2 = h * h + (d * d) / 4
  return {
    text: lines(`Fie trunchiul de piramidă triunghiulară regulată $ABCA'B'C'$ cu $AA' = ${l}$ cm, raza cercului circumscris bazei mari de ${R} cm și apotema trunchiului de $${sq(a2)}$ cm. Calculați:`, 'a) înălțimea trunchiului;', 'b) înălțimea piramidei din care provine trunchiul.'),
    solution: lines(
      `a) Fie $d = R - r$ diferența razelor cercurilor circumscrise bazelor. Atunci $h^2 + d^2 = AA'^2 = ${l * l}$ și $h^2 + \\frac{d^2}{4} = a_t^2 = ${a2}$.`,
      `Scădem: $\\frac{3d^2}{4} = ${l * l - a2}$, deci $d = ${d}$ cm și $h = ${h}$ cm.`,
      `b) $\\frac{h_p - h}{h_p} = \\frac{r}{R} = \\frac{${R - d}}{${R}}$, deci $h_p = \\frac{h \\cdot R}{d} = ${frac(h * R, d)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const corner = (r: number, i: number, z: number): P3 => [r * Math.cos((i * 2 * Math.PI) / 3), r * Math.sin((i * 2 * Math.PI) / 3), z]
      const [A, B, A1, B1] = [corner(R, 0, 0), corner(R, 1, 0), corner(R - d, 0, h), corner(R - d, 1, h)]
      return all([dist(A, A1), l], [dist(mid3(A, B), mid3(A1, B1)), Math.sqrt(a2)], [at(A, A1, R / d)[2], (h * R) / d])
    },
  }
}

/** p. 154, ex. 15 */
function htMidSection(rng: Rng): Made {
  const r = int(rng, 2, 9), R = r + 2 * int(rng, 1, 7), h = int(rng, 4, 24), mean = (R + r) / 2
  return {
    text: `Un trunchi de con circular drept are razele bazelor de ${R} cm și ${r} cm și înălțimea $OO' = ${h}$ cm. Un plan paralel cu bazele îl secționează după un disc de rază ${mean} cm. La ce distanță de baza mare se află planul? Unde se află centrul secțiunii pe $OO'$?`,
    solution: lines(
      `Fie $AA'$ o generatoare și $O''A''$ raza secțiunii. $OAA'O'$ este trapez, iar $O''A'' = ${mean} = \\frac{${R} + ${r}}{2}$ este paralelă cu bazele lui.`,
      `Deci $O''A''$ este linia mijlocie a trapezului: $O''$ este mijlocul lui $OO'$, iar distanța la baza mare este $\\frac{${h}}{2} = ${frac(h, 2)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const M = at([R, 0, 0], [r, 0, h], (R - mean) / (R - r))
      return all([M[0], mean], [M[2], h / 2])
    },
  }
}

/** p. 154, ex. 16 */
function htRhombus(rng: Rng): Made {
  const n = pick(rng, [2, 3, 4]), f = n * pick(rng, [1, 2, 3])
  const p = 4 * f, q = 3 * f, s = 5 * f
  const p1 = (p * (n - 1)) / n, q1 = (q * (n - 1)) / n, dp = p - p1, dq = q - q1
  const e = dp + int(rng, 1, 8), h2 = e * e - dp * dp, [c, m] = rootParts(h2)
  return {
    text: lines(`Considerăm trunchiul de piramidă $ABCDA'B'C'D'$ cu bazele romburi, a cărui înălțime unește centrele bazelor. Se știe că $AB = ${s}$ cm, $BD = ${2 * q}$ cm, $B'D' = ${2 * q1}$ cm, iar înălțimea trunchiului este de $${surd(c, 1, m)}$ cm. Aflați:`, 'a) lungimile muchiilor laterale ale trunchiului;', 'b) lungimea înălțimii piramidei din care provine trunchiul.'),
    solution: lines(
      `a) $OB = ${q}$ cm și $OA = \\sqrt{AB^2 - OB^2} = ${p}$ cm. Raportul de asemănare al bazelor este $\\frac{B'D'}{BD} = ${frac(q1, q)}$, deci $O'A' = ${p1}$ cm și $O'B' = ${q1}$ cm.`,
      `$AA' = CC' = \\sqrt{h^2 + (OA - O'A')^2} = \\sqrt{${h2} + ${dp * dp}} = ${e}$ cm.`,
      `$BB' = DD' = \\sqrt{h^2 + (OB - O'B')^2} = \\sqrt{${h2} + ${dq * dq}} = ${sq(h2 + dq * dq)}$ cm.`,
      `b) $h_p = \\frac{h}{1 - ${frac(q1, q)}} = ${surd(c * n, 1, m)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const h = c * Math.sqrt(m), A: P3 = [p, 0, 0], B: P3 = [0, q, 0], A1: P3 = [p1, 0, h], B1: P3 = [0, q1, h]
      return all([dist(A, B), s], [dist(A, A1), e], [dist(B, B1), Math.sqrt(h2 + dq * dq)], [at(A, A1, n)[0], 0], [at(B, B1, n)[2], n * h])
    },
  }
}

/** p. 154, ex. 17 */
function htTrafficCones(rng: Rng): Made {
  for (;;) {
    const t = pick(rng, [1, 2, 3]), L = pick(rng, [12, 15, 18, 20, 24, 25, 30, 36, 40]), N = int(rng, 8, 30)
    const side = (S2 * t) / 10, reach = N * (side + 1)
    if (Math.abs(reach - L) < 0.4 || Math.abs(reach - L) > 6) continue
    const enough = reach >= L
    const R = 5 * t, r = t, h = 20 * t, g = `${4 * t}\\sqrt{26}`
    return {
      text: `Pe o porțiune de ${de(L)} metri de șosea se fac reparații. Zona se marchează cu jaloane în formă de trunchi de con, montate pe o bază pătrată. Înălțimea trunchiului și diagonala pătratului bazei jalonului sunt egale, de patru ori mai mari decât raza bazei mari, care este de cinci ori raza bazei mici. Generatoarea trunchiului este de $${g}$ cm. Jaloanele se așază cu o latură a bazei paralelă cu axa drumului, primul la începutul porțiunii, cu cel mult 1 m între bazele vecine, iar după ultimul pot rămâne cel mult 1 m. Sunt suficiente ${de(N)} jaloane?`,
      solution: lines(
        `Cu raza mică $r$: $R = 5r$, $h = 4R = 20r$. Din $G^2 = h^2 + (R - r)^2 = 400r^2 + 16r^2$ rezultă $G = 4r\\sqrt{26}$, deci $r = ${r}$ cm, $R = ${R}$ cm, $h = ${h}$ cm.`,
        `Latura bazei pătrate este $\\frac{h}{\\sqrt{2}} = ${surd(10 * t, 1, 2)}$ cm $\\approx ${dec(side)}$ m.`,
        `Cu distanțe de 1 m, ${de(N)} jaloane (cu tot cu cel mult 1 m rămas la capăt) acoperă cel mult $${N} \\cdot ${surd(t, 10, 2)} + ${N - 1} + 1 \\approx ${dec(reach)}$ m.`,
        enough ? `Cum $${dec(reach)} \\geq ${L}$, jaloanele sunt suficiente.` : `Cum $${dec(reach)} < ${L}$, jaloanele nu sunt suficiente.`,
      ),
      noFig: true,
      verify: () => {
        const G = dist([R, 0, 0], [r, 0, h]), a = dist([h / 2, 0, 0], [0, h / 2, 0]) / 100
        return all([G, 4 * t * Math.sqrt(26)], [a, side]) && enough === (N * a + (N - 1) + 1 >= L)
      },
    }
  }
}

/** p. 154, ex. 18 */
function htProjection(rng: Rng): Made {
  const m = int(rng, 2, 15)
  const [p, q] = pick(rng, [[1, 2], [1, 3], [2, 3]])
  const a = 2 * m * q, half = m * q
  return {
    text: lines(`Fie trunchiul de piramidă patrulateră regulată $ABCDA'B'C'D'$ cu $AB = ${a}$ cm și $A'B' = ${2 * m * p}$ cm. $O$, $O'$ sunt centrele bazelor, $M$, $M'$ mijloacele muchiilor $AB$, $A'B'$, iar $N \\in CM$ astfel încât $ON \\perp CM$. Calculați:`, "a) $d(M, (OO'N))$;", "b) $d(M', (OO'N))$."),
    solution: lines(
      `a) $OO' \\perp (ABC)$, deci $OO' \\perp MN$; cum $MN \\perp ON$, avem $MN \\perp (OO'N)$ și distanța este $MN$.`,
      `$CM = \\sqrt{BC^2 + BM^2} = ${surd(half, 1, 5)}$ cm. În $\\triangle OCM$, cu $OM = ${half}$ cm: $ON = \\frac{OM \\cdot MB}{CM} = ${surd(half, 5, 5)}$ cm, deci $MN = \\sqrt{OM^2 - ON^2} = ${surd(2 * half, 5, 5)}$ cm.`,
      `b) $M'$ se proiectează analog, iar triunghiurile $M'O'N'$ și $MON$ sunt asemenea, cu raportul $\\frac{A'B'}{AB} = ${frac(p, q)}$: distanța este $${surd(2 * half * p, 5 * q, 5)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const O: P3 = [0, 0, 0], M: P3 = [0, -half, 0], C: P3 = [half, half, 0], N = footOn(O, C, M)
      const M1: P3 = [0, (-half * p) / q, 7], top: P3 = [0, 0, 7]
      return all([toPlane(M, O, top, N), (2 * half * Math.sqrt(5)) / 5], [toPlane(M1, O, top, N), (2 * half * p * Math.sqrt(5)) / (5 * q)])
    },
  }
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm-height-pyramid', label: 'Înălțimea piramidei și a conului', topic: 'Geometrie',
    forms: {
      1: [hpTetraApothem, hpTetraParts, hpAllEdges, hpConeArea, hpConeAngle],
      2: [hpInnerTetra, hpRightSection, hpOutsidePoint, hpHexagonal, hpConeUnfold, hpConeThreePerp, hpTrirectangular, hpCubePlanes],
      3: [hpTetraCone, hpConeFeet],
    },
  },
  {
    id: 'viii-cm-height-prism', label: 'Înălțimea prismei și a cilindrului', topic: 'Geometrie',
    forms: {
      1: [hrCubeFaces, hrPrismEdges, hrBoxRatio, hrCubeTetra, hrCylinderGen, hrCylinderMid],
      2: [hrCubeCentres, hrRhombusPrism, hrBoxPrisms, hrCubeThales, hrCylinderRight, hrCylinderThales, hrCylinderPyramid, hrCylinderDiameter],
      3: [hrSquareGenerators, hrMidPrism, hrPrismCentroid],
    },
  },
  {
    id: 'viii-cm-height-frustum', label: 'Înălțimea trunchiului', topic: 'Geometrie',
    forms: {
      1: [htTetraCut, htConeGen, htSquareApothem, htSixty, htPyramidCut, htConeCut],
      2: [htSquareFromApothem, htPyramidPoints, htTriangular, htLateralEdge, htConeSector, htConeProduct, htCircumradius],
      3: [htMidSection, htRhombus, htTrafficCones, htProjection],
    },
  },
]
