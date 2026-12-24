// Clubul matematicienilor VIII, part II, lesson II.1 (distances and angles on and inside solids), pp. 74–78;
// answers on pp. 141–142. Exersare = level 1, Consolidare = 2, Aprofundare = 3. Skipped: "șapte stele" (32, 33).
// Figures only where the book has one (10, 11, 31).
import { int, pick, rightTriangle, rootParts, surd } from './tex'
import type { Rng } from './tex'
import type { Made } from './generators'
import { lines, type Kind8 } from './alg8'
import { spaceSketch } from './figures'
import type { Fig } from '../models/figure'

// ---------- coordinates, for the checks ----------
type P = [number, number, number]
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: P, b: P): P => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = (a: P) => Math.sqrt(dot(a, a))
const dist = (a: P, b: P) => len(sub(a, b))
const normal = (a: P, b: P, c: P) => cross(sub(b, a), sub(c, a))
const toLine = (p: P, a: P, b: P) => len(cross(sub(p, a), sub(b, a))) / dist(a, b)
const toPlane = (p: P, [a, b, c]: P[]) => Math.abs(dot(sub(p, a), normal(a, b, c))) / len(normal(a, b, c))
const area = (a: P, b: P, c: P) => len(normal(a, b, c)) / 2
const deg = (cos: number) => (Math.acos(Math.min(1, Math.max(-1, cos))) * 180) / Math.PI
/** The angle of two lines, in degrees. */
const lineLine = (u: P, v: P) => (Math.atan2(len(cross(u, v)), Math.abs(dot(u, v))) * 180) / Math.PI
/** The angle APB. */
const at = (a: P, p: P, b: P) => deg(dot(sub(a, p), sub(b, p)) / (dist(a, p) * dist(b, p)))
const linePlane = (u: P, [a, b, c]: P[]) => 90 - lineLine(u, normal(a, b, c))
const planes = (p: P[], q: P[]) => lineLine(normal(p[0], p[1], p[2]), normal(q[0], q[1], q[2]))
const close = (a: number, b: number) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b))
const S3 = Math.sqrt(3)
/** Regular polygon with n sides of length a, centred at the origin, at height z. */
const polygon = (n: number, a: number, z = 0): P[] =>
  Array.from({ length: n }, (_, i) => {
    const r = a / (2 * Math.sin(Math.PI / n)), t = (2 * Math.PI * i) / n
    return [r * Math.cos(t), r * Math.sin(t), z]
  })
/** The box: 0–3 the base (A, B, C, D), 4–7 above them. */
const box = (x: number, y: number, z: number): P[] =>
  [[0, 0, 0], [x, 0, 0], [x, y, 0], [0, y, 0], [0, 0, z], [x, 0, z], [x, y, z], [0, y, z]]

// ---------- numbers ----------
/** √(p/q) simplified. */
const rq = (p: number, q = 1) => {
  const [k, m] = rootParts(p * q)
  return surd(k, q, m)
}
/** p/q·√r, with r any positive whole number. */
const sq = (p: number, q: number, r: number) => {
  const [k, m] = rootParts(r)
  return surd(p * k, q, m)
}
const L = 'abcde'
const items = (l: string[]) => l.map((t, i) => `${L[i]}) ${t}`)
const ask = (intro: string, l: string[]) => lines(intro, ...items(l))
const made = (text: string, solution: string, verify: () => boolean, fig?: Fig): Made =>
  fig ? { text, solution, verify, fig } : { text, solution, verify, noFig: true }

// ---------- Exersare ----------

/** p. 74, ex. 1 */
export function cmDiagonals(rng: Rng): Made {
  const [x, y, d] = pick(rng, [[6, 8, 10], [3, 4, 5], [5, 12, 13], [9, 12, 15], [8, 15, 17]] as const)
  // half the time a height that gives a whole diagonal, when the base diagonal allows one
  const whole = ([[10, 24], [5, 12], [15, 8], [15, 20]] as const).find(([base]) => base === d)
  const h = whole && rng() < 0.5 ? whole[1] : int(rng, 2, 30)
  const k = int(rng, 2, 9), ph = int(rng, 2, 20), c = int(rng, 2, 20)
  const d1 = rq(x * x + y * y + h * h), d2 = rq(4 * k * k + ph * ph)
  return made(
    ask('Calculați lungimea diagonalei pentru:', [
      `un paralelipiped dreptunghic cu dimensiunile $L = ${x}$ cm, $l = ${y}$ cm și $h = ${h}$ cm;`,
      `o prismă patrulateră regulată cu muchia bazei egală cu $${surd(k, 1, 2)}$ cm și înălțimea egală cu $${ph}$ cm;`,
      `un cub cu aria unei fețe egală cu $${c * c}$ cm².`,
    ]),
    lines(
      `a) $d = \\sqrt{L^2 + l^2 + h^2} = \\sqrt{${x * x} + ${y * y} + ${h * h}} = ${d1}$ cm.`,
      `b) $d = \\sqrt{2 \\cdot \\left(${surd(k, 1, 2)}\\right)^2 + ${ph}^2} = \\sqrt{${4 * k * k} + ${ph * ph}} = ${d2}$ cm.`,
      `c) Muchia cubului este $\\sqrt{${c * c}} = ${c}$ cm, deci $d = ${surd(c, 1, 3)}$ cm.`,
    ),
    () => close(len([x, y, h]), Math.sqrt(x * x + y * y + h * h)) && close(len([k * Math.SQRT2, k * Math.SQRT2, ph]) ** 2, 4 * k * k + ph * ph) && close(len([c, c, c]), c * S3),
  )
}

/** p. 74, ex. 2 */
export function cmTriPrismSection(rng: Rng): Made {
  const k = int(rng, 1, 25), a = 2 * k
  const [angle, h2, h] = pick(rng, [[45, 3 * k * k, surd(k, 1, 3)], [60, 9 * k * k, String(3 * k)], [30, k * k, String(k)]] as const)
  const side = rq(a * a + h2), [s, m] = rootParts(a * a + h2), dd = rq(3 * k * k + h2)
  const per = m === 1 ? String(a + 2 * s) : `${a} + ${surd(2 * s, 1, m)}`
  return made(
    ask(`O prismă triunghiulară regulată $ABCA'B'C'$ are muchia bazei egală cu $${a}$ cm și înălțimea egală cu $${h}$ cm. Calculați:`, [
      "perimetrul triunghiului $AB'C'$;", "distanța de la punctul $A$ la dreapta $B'C'$;", "măsura unghiului dintre planele $(ABC)$ și $(AB'C')$.",
    ]),
    lines(
      `a) $AB' = AC' = \\sqrt{${a * a} + ${h2}} = ${side}$ cm, $B'C' = ${a}$ cm, deci perimetrul este $${per}$ cm.`,
      `b) Fie $M'$ mijlocul lui $B'C'$. Triunghiul $AB'C'$ este isoscel, deci $AM' \\perp B'C'$: $d(A, B'C') = AM' = \\sqrt{${a * a + h2} - ${k * k}} = ${dd}$ cm.`,
      `c) Planele au în comun dreapta prin $A$ paralelă cu $BC$. Fie $M$ mijlocul lui $BC$: $AM \\perp BC$, $AM' \\perp B'C'$, deci unghiul este $\\angle M'AM$. $AM = ${surd(k, 1, 3)}$ cm, $MM' = ${h}$ cm, $\\operatorname{tg} \\angle M'AM = \\frac{MM'}{AM}$, deci $\\angle M'AM = ${angle}^\\circ$.`,
    ),
    () => {
      const hh = Math.sqrt(h2), A: P = [0, k * S3, 0], B: P = [-k, 0, 0], C: P = [k, 0, 0], B1: P = [-k, 0, hh], C1: P = [k, 0, hh]
      return close(dist(A, B1) + dist(B1, C1) + dist(C1, A), a + 2 * s * Math.sqrt(m)) && close(toLine(A, B1, C1), Math.sqrt(3 * k * k + h2)) && close(planes([A, B, C], [A, B1, C1]), angle)
    },
  )
}

/** p. 74, ex. 3 */
export function cmHexPrismSquares(rng: Rng): Made {
  const a = int(rng, 1, 60)
  return made(
    ask(`O prismă hexagonală regulată $ABCDEFA'B'C'D'E'F'$ are fețele laterale pătrate cu latura de $${a}$ cm. Calculați:`, ["$d(A, D)$;", "$d(A, B')$;", "$\\angle(AC', (ABC))$."]),
    lines(
      `a) $AD$ este diametrul cercului circumscris bazei: $AD = 2 \\cdot AB = ${2 * a}$ cm.`,
      `b) $AB'$ este diagonala pătratului $ABB'A'$: $AB' = ${surd(a, 1, 2)}$ cm.`,
      `c) $CC' \\perp (ABC)$, deci unghiul este $\\angle C'AC$. $AC = ${surd(a, 1, 3)}$ cm, $CC' = ${a}$ cm, $\\operatorname{tg} \\angle C'AC = \\frac{\\sqrt{3}}{3}$, deci $\\angle(AC', (ABC)) = 30^\\circ$.`,
    ),
    () => {
      const p = polygon(6, a), q = polygon(6, a, a)
      return close(dist(p[0], p[3]), 2 * a) && close(dist(p[0], q[1]), a * Math.SQRT2) && close(linePlane(sub(q[2], p[0]), p), 30)
    },
  )
}

/** p. 74, ex. 4 */
export function cmSquarePyramidAngles(rng: Rng): Made {
  const k = int(rng, 1, 25)
  // [OM, VO, VO², angle (VO, (VBC)), angle of the opposite faces]
  const [m, h, h2, vo, two] = pick(rng, [
    [k, String(k), k * k, 45, 90],
    [k, surd(k, 1, 3), 3 * k * k, 30, 60],
    [3 * k, surd(k, 1, 3), 3 * k * k, 60, 60],
  ] as const)
  return made(
    ask(`Piramida patrulateră regulată $VABCD$ are înălțimea $VO = ${h}$ cm și latura bazei $AB = ${2 * m}$ cm. Calculați:`, ['$d(O, BC)$;', '$\\angle(VO, (VBC))$;', '$\\angle((VAD), (VBC))$.']),
    lines(
      `a) Fie $M$ mijlocul lui $BC$: $OM \\perp BC$, deci $d(O, BC) = OM = \\frac{AB}{2} = ${m}$ cm.`,
      `b) $BC \\perp (VOM)$, deci proiecția lui $VO$ pe $(VBC)$ este pe $VM$ și unghiul este $\\angle OVM$: $\\operatorname{tg} \\angle OVM = \\frac{OM}{VO}$, deci $\\angle OVM = ${vo}^\\circ$.`,
      `c) Planele au în comun paralela prin $V$ la $BC$. Cu $N$ mijlocul lui $AD$, unghiul dintre drepte este cel dintre $VM$ și $VN$: $\\angle MVN = 2 \\cdot ${vo}^\\circ = ${2 * vo}^\\circ$${2 * vo > 90 ? `, deci unghiul planelor este $180^\\circ - ${2 * vo}^\\circ = ${two}^\\circ$` : ''}.`,
    ),
    () => {
      const A: P = [-m, -m, 0], B: P = [m, -m, 0], C: P = [m, m, 0], D: P = [-m, m, 0], V: P = [0, 0, Math.sqrt(h2)]
      return close(toLine([0, 0, 0], B, C), m) && close(linePlane(V, [V, B, C]), vo) && close(planes([V, A, D], [V, B, C]), two)
    },
  )
}

/** p. 74, ex. 5 */
export function cmTriPyramidRadius(rng: Rng): Made {
  const angle = pick(rng, [45, 60, 30] as const)
  const k = int(rng, 1, 15), r = angle === 30 ? pick(rng, [3, 6, 15]) : pick(rng, [1, 2, 3, 6])
  const R2 = k * k * r
  const va2 = angle === 45 ? 2 * R2 : angle === 60 ? 4 * R2 : (4 * R2) / 3
  const vo2 = angle === 45 ? R2 : angle === 60 ? 3 * R2 : R2 / 3
  const n = angle === 45 ? 5 : angle === 60 ? 13 : 7
  // d² = R²·c / n, with c = 3 at 60° and 1 otherwise
  const d = rq(R2 * (angle === 60 ? 3 : 1), n)
  return made(
    ask(`În piramida triunghiulară regulată $VABC$ se cunosc $AB = ${rq(3 * R2)}$ cm și $VA = ${rq(va2)}$ cm. Calculați:`, [
      'lungimea razei cercului circumscris bazei $ABC$;', 'măsura unghiului format de muchia $VA$ cu planul $(ABC)$;', '$d(O, (VBC))$, unde $O$ este centrul bazei $ABC$.',
    ]),
    lines(
      `a) $R = \\frac{AB\\sqrt{3}}{3} = ${rq(R2)}$ cm.`,
      `b) Unghiul este $\\angle VAO$: $\\cos \\angle VAO = \\frac{AO}{VA}$, deci $\\angle VAO = ${angle}^\\circ$.`,
      `c) $VO = \\sqrt{VA^2 - AO^2} = ${rq(vo2)}$ cm. Fie $M$ mijlocul lui $BC$: $OM = \\frac{R}{2} = ${rq(R2, 4)}$ cm. Distanța este înălțimea din $O$ a triunghiului $VOM$: $d = \\frac{VO \\cdot OM}{VM} = ${d}$ cm.`,
    ),
    () => {
      const [A, B, C] = polygon(3, Math.sqrt(3 * R2)), V: P = [0, 0, Math.sqrt(vo2)]
      return close(len(A), Math.sqrt(R2)) && close(dist(V, A), Math.sqrt(va2)) && close(linePlane(sub(V, A), [A, B, C]), angle) && close(toPlane([0, 0, 0], [V, B, C]), Math.sqrt((R2 * (angle === 60 ? 3 : 1)) / n))
    },
  )
}

/** p. 75, ex. 6 */
export function cmTetrahedronMidHeight(rng: Rng): Made {
  const a = int(rng, 2, 80)
  return made(
    ask(`$VO$ este înălțimea tetraedrului regulat $VABC$, în care suma lungimilor tuturor muchiilor este egală cu $${6 * a}$ cm. Calculați:`, [
      'lungimea unei muchii a tetraedrului $VABC$;', 'lungimea înălțimii $VO$ a tetraedrului;', '$\\angle AMB$, unde $M$ este mijlocul înălțimii $VO$.',
    ]),
    lines(
      `a) Tetraedrul are $6$ muchii egale: $AB = ${6 * a} : 6 = ${a}$ cm.`,
      `b) $AO = \\frac{AB\\sqrt{3}}{3} = ${surd(a, 3, 3)}$ cm și $VO = \\sqrt{VA^2 - AO^2} = ${sq(a, 3, 6)}$ cm.`,
      `c) $AM^2 = AO^2 + OM^2 = \\frac{${a * a}}{3} + \\frac{${a * a}}{6} = \\frac{${a * a}}{2}$, iar $BM = AM$. Cum $AM^2 + BM^2 = AB^2$, triunghiul $AMB$ este dreptunghic: $\\angle AMB = 90^\\circ$.`,
    ),
    () => {
      const [A, B, C] = polygon(3, a), h = (a * Math.sqrt(6)) / 3, V: P = [0, 0, h], M: P = [0, 0, h / 2]
      return close(dist(V, A), a) && close(dist(V, C), a) && close(at(A, M, B), 90)
    },
  )
}

/** p. 75, ex. 7 */
export function cmHexPyramidAngle(rng: Rng): Made {
  const k = int(rng, 1, 20)
  // [AB, AB², VO, VO², angle AVD]
  const [ab, a2, h, h2, avd] = pick(rng, [
    [surd(k, 1, 3), 3 * k * k, String(k), k * k, 120],
    [String(2 * k), 4 * k * k, String(2 * k), 4 * k * k, 90],
    [String(2 * k), 4 * k * k, surd(2 * k, 1, 3), 12 * k * k, 60],
  ] as const)
  const va = rq(a2 + h2)
  // the area: AC/2 · VM, AC² = 3a², VM² = h² + a²/4
  const s = rq(3 * a2 * (4 * h2 + a2), 16)
  return made(
    ask(`O piramidă hexagonală regulată $VABCDEF$ are înălțimea $VO = ${h}$ cm și $AB = ${ab}$ cm. Calculați:`, [
      'lungimea unei muchii laterale a piramidei;', 'aria triunghiului $VAC$;', '$\\angle(VA, VD)$.',
    ]),
    lines(
      `a) $OA = AB$, deci $VA = \\sqrt{VO^2 + OA^2} = \\sqrt{${h2} + ${a2}} = ${va}$ cm.`,
      `b) $AC = AB\\sqrt{3} = ${rq(3 * a2)}$ cm. Fie $M$ mijlocul lui $AC$: $OM = \\frac{AB}{2}$ și $VM = \\sqrt{VO^2 + OM^2} = ${rq(4 * h2 + a2, 4)}$ cm, deci $\\mathcal{A}_{VAC} = \\frac{AC \\cdot VM}{2} = ${s}$ cm².`,
      `c) În triunghiul isoscel $VAD$, cu $AD = 2 \\cdot AB = ${rq(4 * a2)}$ cm și $VA = VD = ${va}$ cm, ${avd === 60 ? 'toate laturile sunt egale' : avd === 90 ? '$VA^2 + VD^2 = AD^2$' : '$VO = \\frac{VA}{2}$, deci $\\angle AVO = 60^\\circ$'}, de unde $\\angle AVD = ${avd}^\\circ$${avd > 90 ? `, deci $\\angle(VA, VD) = ${180 - avd}^\\circ$` : ''}.`,
    ),
    () => {
      const p = polygon(6, Math.sqrt(a2)), V: P = [0, 0, Math.sqrt(h2)]
      return close(dist(V, p[0]), Math.sqrt(a2 + h2)) && close(area(V, p[0], p[2]), Math.sqrt((3 * a2 * (4 * h2 + a2)) / 16)) && close(at(p[0], V, p[3]), avd)
    },
  )
}

/** p. 75, ex. 8 */
export function cmSquareFrustum(rng: Rng): Made {
  const q = int(rng, 1, 12), m = int(rng, 2, 8), ap = m + int(rng, 1, 8), p = q + m
  const h2 = ap * ap - m * m, s = sq(p + q, 1, 2 * h2)
  return made(
    ask(`În trunchiul de piramidă patrulateră regulată $ABCDA'B'C'D'$ se cunosc: $AB = ${2 * p}$ cm, $A'B' = ${2 * q}$ cm și apotema trunchiului de $${ap}$ cm. Calculați:`, [
      'muchia laterală a trunchiului;', 'înălțimea trunchiului;', "aria secțiunii $ACC'A'$.",
    ]),
    lines(
      `a) În fața laterală (trapez isoscel), jumătatea diferenței bazelor este $${m}$ cm: $AA' = \\sqrt{${ap * ap} + ${m * m}} = ${rq(ap * ap + m * m)}$ cm.`,
      `b) În trapezul $OMM'O'$, $OM - O'M' = ${p} - ${q} = ${m}$ cm, deci $h = \\sqrt{${ap * ap} - ${m * m}} = ${rq(h2)}$ cm.`,
      `c) $ACC'A'$ este trapez isoscel cu bazele $AC = ${surd(2 * p, 1, 2)}$ cm, $A'C' = ${surd(2 * q, 1, 2)}$ cm și înălțimea $h$: $\\mathcal{A} = \\frac{(AC + A'C') \\cdot h}{2} = ${s}$ cm².`,
    ),
    () => {
      const h = Math.sqrt(h2), A: P = [-p, -p, 0], C: P = [p, p, 0], A1: P = [-q, -q, h], C1: P = [q, q, h]
      return close(dist([p, 0, 0], [q, 0, h]), ap) && close(dist(A, A1), Math.sqrt(ap * ap + m * m)) && close(area(A, C, C1) + area(A, C1, A1), (p + q) * Math.sqrt(2 * h2))
    },
  )
}

/** p. 75, ex. 9 */
export function cmTriFrustum(rng: Rng): Made {
  const k = int(rng, 1, 10), n = int(rng, 1, 8), big = 3 * (n + k), small = 3 * n
  // R − r = k√3; [AA', h, angle A'AO]
  const [edge, e2, h, h2, ang] = pick(rng, [
    [String(2 * k), 4 * k * k, String(k), k * k, 30],
    [surd(2 * k, 1, 3), 12 * k * k, String(3 * k), 9 * k * k, 60],
    [surd(k, 1, 6), 6 * k * k, surd(k, 1, 3), 3 * k * k, 45],
  ] as const)
  const R = surd(n + k, 1, 3)
  const d = ang === 30 ? surd(n + k, 2, 3) : ang === 60 ? sq(3 * (n + k), 2, 1) : surd(n + k, 2, 6)
  return made(
    ask(`Trunchiul de piramidă triunghiulară regulată $ABCA'B'C'$ are $AB = ${big}$ cm, $A'B' = ${small}$ cm și $AA' = ${edge}$ cm. Calculați:`, [
      'înălțimea trunchiului de piramidă;', "măsura unghiului dintre dreptele $AB$ și $A'C'$;", "distanța de la punctul $O$ la dreapta $AA'$, unde $O$ este centrul bazei $ABC$.",
    ]),
    lines(
      `a) $AO = ${R}$ cm și $A'O' = ${surd(n, 1, 3)}$ cm, deci $h = \\sqrt{AA'^2 - (AO - A'O')^2} = \\sqrt{${e2} - ${3 * k * k}} = ${h}$ cm.`,
      "b) $A'C' \\parallel AC$, deci $\\angle(AB, A'C') = \\angle(AB, AC) = 60^\\circ$.",
      `c) În trapezul $AOO'A'$, $\\cos \\angle A'AO = \\frac{AO - A'O'}{AA'}$, deci $\\angle A'AO = ${ang}^\\circ$ și $d(O, AA') = AO \\cdot \\sin ${ang}^\\circ = ${d}$ cm.`,
    ),
    () => {
      const low = polygon(3, big), up = polygon(3, small, Math.sqrt(h2))
      return close(dist(low[0], up[0]), Math.sqrt(e2)) && close(lineLine(sub(low[1], low[0]), sub(up[2], up[0])), 60) && close(toLine([0, 0, 0], low[0], up[0]), (n + k) * S3 * Math.sin((ang * Math.PI) / 180))
    },
  )
}

const cylinderFig = (ratio: number): Fig => {
  const w = 170, rx = 55, ry = 12, top = 30, high = Math.round(Math.min(130, Math.max(55, 2 * rx * ratio))), cx = 85, low = top + high
  return {
    w, h: low + ry + 14,
    p: { "A'": [cx - rx, top], "B'": [cx + rx, top], "O'": [cx, top], A: [cx - rx, low], B: [cx + rx, low], O: [cx, low] },
    l: { "A'": 'w', "B'": 'e', "O'": 'n', A: 'w', B: 'e', O: 's' },
    e: [{ at: "O'", rx, ry }, { at: 'O', rx, ry, back: true }],
    s: "A-A' B-B' A'-B'", d: "A-B O-O'", dot: "O O'",
  }
}

/** p. 75, ex. 10 */
export function cmCylinderSection(rng: Rng): Made {
  const k = int(rng, 1, 15), angle = pick(rng, [60, 90, 120] as const)
  // H = 4R/√3, 4R, 4R√3
  const R = angle === 60 ? 3 * k : k
  const H = angle === 60 ? surd(4 * k, 1, 3) : angle === 90 ? String(4 * k) : surd(4 * k, 1, 3)
  const Hv = angle === 60 ? 4 * k * S3 : angle === 90 ? 4 * k : 4 * k * S3
  const H2 = Math.round(Hv * Hv), am2 = 4 * R * R + H2 / 4
  return made(
    ask(`Dreptunghiul $ABB'A'$ este secțiune axială a unui cilindru circular drept. Punctele $O$ și $O'$ sunt centrele celor două baze (vezi figura alăturată). Dacă $OB = ${R}$ cm și $AA' = ${H}$ cm, calculați:`, [
      "aria dreptunghiului $ABB'A'$;", 'lungimea diagonalei secțiunii axiale;', "$\\angle AMA'$, unde $M$ este mijlocul generatoarei $BB'$.",
    ]),
    lines(
      `a) $AB = 2 \\cdot OB = ${2 * R}$ cm, deci $\\mathcal{A} = AB \\cdot AA' = ${angle === 90 ? 2 * R * 4 * k : surd(2 * R * 4 * k, 1, 3)}$ cm².`,
      `b) $AB' = \\sqrt{AB^2 + AA'^2} = \\sqrt{${4 * R * R} + ${H2}} = ${rq(4 * R * R + H2)}$ cm.`,
      `c) $AM = A'M = \\sqrt{AB^2 + \\left(\\frac{AA'}{2}\\right)^2} = ${rq(am2)}$ cm. ${angle === 60 ? "Cum $AA' = AM = A'M$, triunghiul $AMA'$ este echilateral" : angle === 90 ? "Cum $AM^2 + A'M^2 = AA'^2$, triunghiul $AMA'$ este dreptunghic în $M$" : "Fie $N$ mijlocul lui $AA'$: $\\sin \\angle AMN = \\frac{AN}{AM} = \\frac{\\sqrt{3}}{2}$, adică $\\angle AMN = 60^\\circ$"}, deci $\\angle AMA' = ${angle}^\\circ$.`,
    ),
    () => {
      const A: P = [-R, 0, 0], B: P = [R, 0, 0], A1: P = [-R, 0, Hv], B1: P = [R, 0, Hv], M = mid(B, B1)
      return close(area(A, B, B1) + area(A, B1, A1), 2 * R * Hv) && close(dist(A, B1), Math.sqrt(4 * R * R + H2)) && close(at(A, M, A1), angle)
    },
    cylinderFig(Hv / (2 * R)),
  )
}

const coneFig = (ratio: number): Fig => {
  const rx = 55, ry = 12, top = 16, high = Math.round(Math.min(130, Math.max(50, rx * ratio))), cx = 85, low = top + high
  return {
    w: 170, h: low + ry + 14,
    p: { V: [cx, top], A: [cx - rx, low], B: [cx + rx, low], O: [cx, low] },
    l: { V: 'n', A: 'w', B: 'e', O: 's' },
    e: [{ at: 'O', rx, ry, back: true }],
    s: 'V-A V-B', d: 'A-B V-O', dot: 'O',
  }
}

/** p. 75, ex. 11 */
export function cmConeSection(rng: Rng): Made {
  const [R, h, g] = rightTriangle(rng, 90)
  const num = (p: number, q: number) => {
    const v = p / q
    return Number.isInteger(v * 100) ? String(v).replace('.', '{,}') : surd(p, q, 1)
  }
  return made(
    ask(`Una dintre secțiunile axiale ale unui con circular drept cu vârful $V$ este triunghiul $VAB$, iar $O$ este centrul bazei conului (vezi figura alăturată). Se știe că $OB = R = ${R}$ cm și $VB = g = ${g}$ cm.`, [
      'Calculați aria triunghiului $VAB$.', 'Calculați $d(A, VB)$.', 'Arătați că $\\angle BVO = \\angle AMO$, unde $M \\in VB$, $AM \\perp VB$.',
    ]),
    lines(
      `a) $VO = \\sqrt{${g * g} - ${R * R}} = ${h}$ cm, deci $\\mathcal{A}_{VAB} = \\frac{AB \\cdot VO}{2} = \\frac{${2 * R} \\cdot ${h}}{2} = ${R * h}$ cm².`,
      `b) $d(A, VB) = AM = \\frac{2 \\cdot \\mathcal{A}_{VAB}}{VB} = ${num(2 * R * h, g)}$ cm.`,
      'c) În triunghiul $AMB$, dreptunghic în $M$, $MO$ este mediana din unghiul drept, deci $MO = OA$ și $\\angle AMO = \\angle MAO = 90^\\circ - \\angle ABM$. În triunghiul $VOB$, $\\angle BVO = 90^\\circ - \\angle VBO$. Rezultă $\\angle BVO = \\angle AMO$.',
    ),
    () => {
      const O: P = [0, 0, 0], A: P = [-R, 0, 0], B: P = [R, 0, 0], V: P = [0, 0, h]
      const t = dot(sub(A, B), sub(V, B)) / dot(sub(V, B), sub(V, B))
      const M: P = [B[0] + (V[0] - B[0]) * t, 0, t * h]
      return close(dist(V, B), g) && close(area(V, A, B), R * h) && close(toLine(A, V, B), (2 * R * h) / g) && close(at(B, V, O), at(A, M, O))
    },
    coneFig(h / R),
  )
}

/** p. 75, ex. 12 */
export function cmConeFrustum(rng: Rng): Made {
  const g = int(rng, 2, 90)
  return made(
    ask(`O secțiune axială a unui trunchi de con circular drept este trapezul isoscel $ABB'A'$, în care $AB = 2 \\cdot AA' = ${2 * g}$ cm, iar $AB' \\perp BB'$.`, [
      "Arătați că patrulaterul $AOB'A'$ este romb, unde $O$ este mijlocul segmentului $AB$.", "Calculați perimetrul trapezului $ABB'A'$.", 'Calculați înălțimea conului din care provine trunchiul.',
    ]),
    lines(
      `a) $AA' = BB' = ${g}$ cm. În triunghiul $AB'B$, dreptunghic în $B'$, $BB' = \\frac{AB}{2}$, deci $\\angle BAB' = 30^\\circ$ și $\\angle ABB' = 60^\\circ$. Atunci triunghiul $OBB'$ este echilateral, $OB' = ${g}$ cm, iar $A'B' = AB - BB' = ${g}$ cm (proiecțiile laturilor neparalele). Deci $AO = OB' = B'A' = A'A$: patrulaterul este romb.`,
      `b) $P = AB + 3 \\cdot AA' = ${2 * g} + ${3 * g} = ${5 * g}$ cm.`,
      `c) Prelungirile lui $AA'$ și $BB'$ formează un triunghi echilateral de latură $AB = ${2 * g}$ cm, deci înălțimea conului este $${surd(g, 1, 3)}$ cm.`,
    ),
    () => {
      const h = (g * S3) / 2, A: P = [-g, 0, 0], B: P = [g, 0, 0], A1: P = [-g / 2, h, 0], B1: P = [g / 2, h, 0], O: P = [0, 0, 0]
      return close(dist(A, A1), g) && close(dot(sub(B1, A), sub(B1, B)), 0) && [dist(A, O), dist(O, B1), dist(B1, A1)].every((x) => close(x, g)) && close(dist(A, B) + dist(B, B1) + dist(B1, A1) + dist(A1, A), 5 * g) && close(2 * h, g * S3)
    },
  )
}

// ---------- Consolidare ----------

/** p. 76, ex. 13 */
export function cmBoxThirty(rng: Rng): Made {
  const c = int(rng, 2, 80)
  return made(
    ask(`Se consideră paralelipipedul dreptunghic $ABCDA'B'C'D'$, în care $AA' = ${c}$ cm, $AC = ${surd(c, 1, 3)}$ cm și $\\angle(AC, (ABB')) = 30^\\circ$.`, [
      "Determinați $\\angle(AA', BC)$.", "Calculați $\\angle(AC', (ABC))$.", "Arătați că $d(C, AC') = d(C, (ABB'))$.",
    ]),
    lines(
      "a) $AA' \\perp (ABC)$ și $BC \\subset (ABC)$, deci $\\angle(AA', BC) = 90^\\circ$.",
      `b) Unghiul este $\\angle C'AC$: $\\operatorname{tg} \\angle C'AC = \\frac{CC'}{AC} = \\frac{\\sqrt{3}}{3}$, deci $30^\\circ$.`,
      `c) $AC' = ${2 * c}$ cm și $d(C, AC') = \\frac{AC \\cdot CC'}{AC'} = ${surd(c, 2, 3)}$ cm. Cum $CB \\perp (ABB')$, $\\angle CAB = 30^\\circ$ și $d(C, (ABB')) = CB = \\frac{AC}{2} = ${surd(c, 2, 3)}$ cm. Deci cele două distanțe sunt egale.`,
    ),
    () => {
      const p = box((3 * c) / 2, (c * S3) / 2, c), [A, B, C, , A1, B1, C1] = p
      return close(dist(A, C), c * S3) && close(linePlane(sub(C, A), [A, B, B1]), 30) && close(lineLine(sub(A1, A), sub(C, B)), 90) && close(linePlane(sub(C1, A), [A, B, C]), 30) && close(toLine(C, A, C1), toPlane(C, [A, B, B1]))
    },
  )
}

/** p. 76, ex. 14 */
export function cmPrismParallelPlanes(rng: Rng): Made {
  const a = int(rng, 2, 80)
  return made(
    ask(`Prisma patrulateră regulată $ABCDA'B'C'D'$ are $AB = ${a}$ cm și $AA' = ${surd(a, 2, 2)}$ cm. Arătați că:`, [
      "$(B'AC) \\parallel (DA'C')$;", `$d(B, (DA'C')) = BO' = ${a}$ cm, unde $O'$ este centrul bazei $A'B'C'D'$;`, `$d(O, (A'C'D)) = ${surd(a, 2, 1)}$ cm, unde $O$ este centrul bazei $ABCD$.`,
    ]),
    lines(
      "a) $AC \\parallel A'C'$ și $AB' \\parallel DC'$, iar $AC$ și $AB'$ sunt concurente, deci $(B'AC) \\parallel (DA'C')$.",
      `b) $BO = ${surd(a, 2, 2)}$ cm $= OO'$, deci triunghiul $BOO'$ este dreptunghic isoscel și $BO' = ${a}$ cm. La fel, $DO' = ${a}$ cm și $BD = ${surd(a, 1, 2)}$ cm, deci $BO' \\perp DO'$. Cum $A'C' \\perp (BDD')$, avem și $BO' \\perp A'C'$, deci $BO' \\perp (DA'C')$ și $d(B, (DA'C')) = BO'$.`,
      `c) $O$ este mijlocul lui $BD$, iar $D$ este în planul $(A'C'D)$, deci $d(O, (A'C'D)) = \\frac{d(B, (A'C'D))}{2} = ${surd(a, 2, 1)}$ cm.`,
    ),
    () => {
      const [A, B, C, D, A1, B1, C1, D1] = box(a, a, a / Math.SQRT2), O1 = mid(A1, C1), pl = [D, A1, C1]
      return close(planes([B1, A, C], pl), 0) && toPlane(A, pl) > 0.1 && close(toPlane(B, pl), a) && close(dist(B, O1), a) && close(dist(O1, mid(B1, D1)), 0) && close(toPlane(mid(A, C), pl), a / 2)
    },
  )
}

/** p. 76, ex. 15 */
export function cmCubeTriangle(rng: Rng): Made {
  const a = int(rng, 2, 90)
  return made(
    ask(`Cubul $ABCDA'B'C'D'$ are muchia de $${a}$ cm.`, ["Calculați $d(A', BD)$.", "Arătați că $d(A, (A'BD)) = \\frac{1}{3} \\cdot AC'$.", "Arătați că $AC' \\perp (A'BD)$."]),
    lines(
      `a) Fie $O$ centrul feței $ABCD$. $A'B = A'D$, deci $A'O \\perp BD$: $d(A', BD) = A'O = \\sqrt{${a * a} + \\frac{${a * a}}{2}} = ${surd(a, 2, 6)}$ cm.`,
      `b) $BD \\perp (AA'O)$, deci distanța este înălțimea din $A$ a triunghiului $A'AO$: $\\frac{AA' \\cdot AO}{A'O} = ${surd(a, 3, 3)}$ cm, iar $AC' = ${surd(a, 1, 3)}$ cm. Deci $d(A, (A'BD)) = \\frac{AC'}{3}$.`,
      "c) $BD \\perp AC$ și $BD \\perp CC'$, deci $BD \\perp AC'$. La fel, $A'B \\perp AB'$ și $A'B \\perp B'C'$, deci $A'B \\perp AC'$. Rezultă $AC' \\perp (A'BD)$.",
    ),
    () => {
      const [A, B, , D, A1, , C1] = box(a, a, a)
      return close(toLine(A1, B, D), (a * Math.sqrt(6)) / 2) && close(toPlane(A, [A1, B, D]), dist(A, C1) / 3) && close(linePlane(sub(C1, A), [A1, B, D]), 90)
    },
  )
}

/** p. 76, ex. 16 */
export function cmTriPrismMid(rng: Rng): Made {
  const a = 2 * int(rng, 1, 30)
  const [rel, H, Hv, ang] = pick(rng, [
    ["\\frac{1}{2} \\cdot AA'", surd(a, 1, 3), a * S3, 45],
    ["\\frac{\\sqrt{3}}{2} \\cdot AA'", String(a), a, 30],
    ["\\frac{\\sqrt{3}}{6} \\cdot AA'", String(3 * a), 3 * a, 60],
  ] as const)
  return made(
    ask(`Prisma triunghiulară regulată $ABCA'B'C'$ are $AB = ${a}$ cm, iar $M$ este mijlocul muchiei laterale $BB'$. Se știe că $d(M, (ACC')) = ${rel}$.`, [
      "Arătați că triunghiul $MAC'$ este isoscel.", "Calculați $AA'$.", 'Determinați $\\angle(MN, (ABC))$, unde $N$ este mijlocul muchiei $AC$.',
    ]),
    lines(
      "a) Triunghiurile $ABM$ și $C'B'M$ sunt dreptunghice, cu $AB = C'B'$ și $BM = B'M$, deci sunt congruente și $MA = MC'$.",
      `b) $BB' \\parallel (ACC')$, deci $d(M, (ACC')) = BN = ${surd(a, 2, 3)}$ cm. Din $BN = ${rel}$ rezultă $AA' = ${H}$ cm.`,
      `c) $MB \\perp (ABC)$, deci unghiul este $\\angle MNB$: $\\operatorname{tg} \\angle MNB = \\frac{BM}{BN}$, deci $\\angle(MN, (ABC)) = ${ang}^\\circ$.`,
    ),
    () => {
      const A: P = [-a / 2, 0, 0], C: P = [a / 2, 0, 0], B: P = [0, (a * S3) / 2, 0], M: P = [B[0], B[1], Hv / 2], C1: P = [C[0], C[1], Hv], N = mid(A, C)
      const k = ang === 45 ? 1 / 2 : ang === 30 ? S3 / 2 : S3 / 6
      return close(toPlane(M, [A, C, C1]), k * Hv) && close(dist(M, A), dist(M, C1)) && close(linePlane(sub(N, M), [A, B, C]), ang)
    },
  )
}

/** p. 76, ex. 17 */
export function cmHexPrismAngles(rng: Rng): Made {
  const a = int(rng, 2, 60), tall = rng() < 0.6
  const H = tall ? surd(a, 1, 3) : String(a), Hv = tall ? a * S3 : a
  const [one, two] = tall ? [60, 45] : [45, 30]
  return made(
    ask(`Se consideră prisma hexagonală regulată $ABCDEFA'B'C'D'E'F'$, în care $AB = ${a}$ cm și $AA' = ${H}$ cm. Calculați:`, ["$\\angle(A'B, (ABC))$;", "$d(AA', CD)$;", "$\\angle((A'CD), (ABC))$."]),
    lines(
      `a) Unghiul este $\\angle A'BA$: $\\operatorname{tg} \\angle A'BA = \\frac{AA'}{AB}$, deci $${one}^\\circ$.`,
      `b) $AC \\perp CD$ și $AC \\perp AA'$, deci $AC$ este perpendiculara comună: $d(AA', CD) = AC = ${surd(a, 1, 3)}$ cm.`,
      `c) $(A'CD) \\cap (ABC) = CD$, $AC \\perp CD$ și, din teorema celor trei perpendiculare, $A'C \\perp CD$. Unghiul este $\\angle A'CA$: $\\operatorname{tg} \\angle A'CA = \\frac{AA'}{AC}$, deci $${two}^\\circ$.`,
    ),
    () => {
      const p = polygon(6, a), q = polygon(6, a, Hv), u = sub(p[3], p[2]), n = cross([0, 0, 1], u)
      return close(linePlane(sub(q[0], p[1]), p), one) && close(Math.abs(dot(sub(p[2], p[0]), n)) / len(n), a * S3) && close(planes([q[0], p[2], p[3]], p), two)
    },
  )
}

/** p. 76, ex. 18 */
export function cmAllEdgesPyramid(rng: Rng): Made {
  const a = int(rng, 2, 90)
  return made(
    ask(`Piramida patrulateră regulată $VABCD$ are toate muchiile cu lungimea de $${a}$ cm. Calculați:`, [
      'măsura unghiului format de muchia $VA$ cu planul bazei $(ABC)$;', 'valoarea sinusului unghiului format de planele a două fețe laterale opuse;',
      'distanța dintre planele $(OPQ)$ și $(VBC)$, unde $O$, $P$, $Q$ sunt mijloacele segmentelor $AC$, $VA$, respectiv $VD$.',
    ]),
    lines(
      `a) $VA = VC = ${a}$ cm și $AC = ${surd(a, 1, 2)}$ cm, deci triunghiul $VAC$ este dreptunghic isoscel și $\\angle(VA, (ABC)) = \\angle VAC = 45^\\circ$.`,
      `b) Fie $M$ și $N$ mijloacele lui $BC$ și $AD$: unghiul planelor $(VBC)$ și $(VAD)$ este $\\angle MVN$, cu $VM = VN = ${surd(a, 2, 3)}$ cm și $MN = ${a}$ cm. Din aria triunghiului $VMN$, $\\sin \\angle MVN = \\frac{MN \\cdot VO}{VM \\cdot VN} = \\frac{2\\sqrt{2}}{3}$.`,
      `c) $OP \\parallel VC$ și $PQ \\parallel BC$, deci $(OPQ) \\parallel (VBC)$. Distanța este $d(O, (VBC)) = \\frac{VO \\cdot OM}{VM} = ${surd(a, 6, 6)}$ cm.`,
    ),
    () => {
      const s = a / 2, A: P = [-s, -s, 0], B: P = [s, -s, 0], C: P = [s, s, 0], D: P = [-s, s, 0], V: P = [0, 0, a / Math.SQRT2], O = mid(A, C), Pm = mid(V, A), Q = mid(V, D)
      return close(dist(V, A), a) && close(linePlane(sub(V, A), [A, B, C]), 45) && close(Math.sin((planes([V, A, D], [V, B, C]) * Math.PI) / 180), (2 * Math.SQRT2) / 3) &&
        close(planes([O, Pm, Q], [V, B, C]), 0) && close(toPlane(O, [V, B, C]), (a * Math.sqrt(6)) / 6)
    },
  )
}

/** p. 76, ex. 19 */
export function cmTriPyramidHeight(rng: Rng): Made {
  const k = int(rng, 1, 25), a = 6 * k
  // AO = 2k√3; [VO, VO², angle]
  const [h, h2, ang] = pick(rng, [[String(a), 36 * k * k, 60], [surd(2 * k, 1, 3), 12 * k * k, 45], [String(2 * k), 4 * k * k, 30]] as const)
  const d = ang === 60 ? String(a / 2) : ang === 45 ? surd(k, 1, 6) : surd(k, 1, 3)
  return made(
    ask(`Fie $VABC$ o piramidă triunghiulară regulată, în care $AB = ${a}$ cm și $VO = ${h}$ cm, unde $O$ este centrul bazei $ABC$.`, [
      'Calculați lungimea apotemei piramidei.', 'Determinați $\\angle(VA, (ABC))$.', 'Calculați $d(O, VA)$.',
    ]),
    lines(
      `a) $OM = \\frac{AB\\sqrt{3}}{6} = ${surd(k, 1, 3)}$ cm, iar apotema este $VM = \\sqrt{VO^2 + OM^2} = \\sqrt{${h2} + ${3 * k * k}} = ${rq(h2 + 3 * k * k)}$ cm.`,
      `b) $AO = ${surd(2 * k, 1, 3)}$ cm, $\\operatorname{tg} \\angle VAO = \\frac{VO}{AO}$, deci $\\angle(VA, (ABC)) = ${ang}^\\circ$.`,
      `c) $d(O, VA) = AO \\cdot \\sin ${ang}^\\circ = ${d}$ cm.`,
    ),
    () => {
      const [A, B, C] = polygon(3, a), V: P = [0, 0, Math.sqrt(h2)]
      return close(toLine(V, B, C), Math.sqrt(h2 + 3 * k * k)) && close(linePlane(sub(V, A), [A, B, C]), ang) && close(toLine([0, 0, 0], V, A), ang === 60 ? a / 2 : ang === 45 ? k * Math.sqrt(6) : k * S3)
    },
  )
}

/** p. 76, ex. 20 */
export function cmHexPyramidTetra(rng: Rng): Made {
  const a = int(rng, 2, 90)
  return made(
    ask(`Se consideră piramida hexagonală regulată $VABCDEF$, în care $AB = ${a}$ cm și înălțimea $VO = ${surd(a, 1, 2)}$ cm.`, [
      'Arătați că tetraedrul $VACE$ este regulat.', 'Calculați distanța de la punctul $O$ la planul $(VAB)$.', 'Calculați distanța de la punctul $E$ la planul $(VAB)$.',
    ]),
    lines(
      `a) $AC = CE = EA = ${surd(a, 1, 3)}$ cm și $VA = VC = VE = \\sqrt{${2 * a * a} + ${a * a}} = ${surd(a, 1, 3)}$ cm, deci toate muchiile sunt egale.`,
      `b) Fie $M$ mijlocul lui $AB$: $OM = ${surd(a, 2, 3)}$ cm, $VM = ${surd(a, 2, 11)}$ cm și $d(O, (VAB)) = \\frac{VO \\cdot OM}{VM} = ${surd(a, 11, 66)}$ cm.`,
      `c) $AE \\perp AB$, deci distanța de la $E$ la $AB$ este $EA = ${surd(a, 1, 3)} = 2 \\cdot OM$ cm. Cum $OE$ prelungită trece prin $B$ și $EB = 2 \\cdot OB$, rezultă $d(E, (VAB)) = 2 \\cdot d(O, (VAB)) = ${surd(2 * a, 11, 66)}$ cm.`,
    ),
    () => {
      const p = polygon(6, a), V: P = [0, 0, a * Math.SQRT2], d = (a * Math.sqrt(66)) / 11
      return [dist(V, p[0]), dist(V, p[2]), dist(V, p[4]), dist(p[0], p[2]), dist(p[2], p[4]), dist(p[4], p[0])].every((x) => close(x, a * S3)) &&
        close(toPlane([0, 0, 0], [V, p[0], p[1]]), d) && close(toPlane(p[4], [V, p[0], p[1]]), 2 * d)
    },
  )
}

/** p. 77, ex. 21 */
export function cmTetrahedronMidSide(rng: Rng): Made {
  const a = int(rng, 2, 90)
  return made(
    ask(`$VO$ este înălțimea tetraedrului regulat $VABC$, cu suma lungimilor tuturor muchiilor egală cu $${6 * a}$ cm. Calculați:`, [
      'lungimea înălțimii tetraedrului;', '$\\angle(AB, CV)$;', 'distanța de la punctul $M$ la planul $(VAB)$, unde $M$ este mijlocul muchiei $BC$.',
    ]),
    lines(
      `a) Muchia este $${6 * a} : 6 = ${a}$ cm, iar $VO = \\frac{AB\\sqrt{6}}{3} = ${sq(a, 3, 6)}$ cm.`,
      'b) Fie $N$ mijlocul lui $AB$: $AB \\perp CN$ și $AB \\perp VN$, deci $AB \\perp (VNC)$, de unde $\\angle(AB, CV) = 90^\\circ$.',
      `c) $M$ este mijlocul lui $BC$, iar $B \\in (VAB)$, deci $d(M, (VAB)) = \\frac{d(C, (VAB))}{2} = \\frac{VO}{2} = ${sq(a, 6, 6)}$ cm.`,
    ),
    () => {
      const [A, B, C] = polygon(3, a), h = (a * Math.sqrt(6)) / 3, V: P = [0, 0, h]
      return close(dist(V, B), a) && close(lineLine(sub(B, A), sub(V, C)), 90) && close(toPlane(mid(B, C), [V, A, B]), h / 2)
    },
  )
}

/** p. 77, ex. 22 */
export function cmFrustumPerpDiagonals(rng: Rng): Made {
  const k = int(rng, 2, 60)
  return made(
    ask(`Trunchiul de piramidă patrulateră regulată $ABCDA'B'C'D'$ are $A'C \\perp AC'$, $\\angle AC'C = 60^\\circ$ și $A'B' = ${surd(k, 1, 2)}$ cm. Calculați:`, [
      'lungimea muchiei laterale a trunchiului;', '$AB$;', 'înălțimea trunchiului.',
    ]),
    lines(
      `a) $ACC'A'$ este trapez isoscel cu $A'C' = ${2 * k}$ cm. Fie $\\{P\\} = AC' \\cap A'C$. Triunghiul $PA'C'$ este dreptunghic isoscel, deci $PC' = ${surd(k, 1, 2)}$ cm. În triunghiul $PCC'$, dreptunghic în $P$, $\\angle PC'C = 60^\\circ$: $CC' = 2 \\cdot PC' = ${surd(2 * k, 1, 2)}$ cm.`,
      `b) $PC = ${surd(k, 1, 6)}$ cm, deci $AC = PC \\cdot \\sqrt{2} = ${surd(2 * k, 1, 3)}$ cm și $AB = ${surd(k, 1, 6)}$ cm.`,
      `c) Într-un trapez isoscel cu diagonale perpendiculare, înălțimea este semisuma bazelor: $h = \\frac{AC + A'C'}{2} = ${k} + ${surd(k, 1, 3)}$ cm.`,
    ),
    () => {
      const big = k * S3, h = k + big, A: P = [-big, 0, 0], C: P = [big, 0, 0], A1: P = [-k, 0, h], C1: P = [k, 0, h]
      // the diagonals AC, BD of the bases are the square's side times √2
      return close(dot(sub(C, A1), sub(C1, A)), 0) && close(at(A, C1, C), 60) && close(dist(C, C1), 2 * k * Math.SQRT2) && close((2 * big) / Math.SQRT2, k * Math.sqrt(6)) && close((2 * k) / Math.SQRT2, k * Math.SQRT2)
    },
  )
}

/** p. 77, ex. 23 */
export function cmFrustumParent(rng: Rng): Made {
  const k = int(rng, 1, 25), s = 3 * k
  // AB = 2s; [AA', AA'², h, h value, angle]
  const [e, e2, h, hv, ang] = pick(rng, [
    [surd(2 * k, 1, 3), 12 * k * k, String(3 * k), 3 * k, 60],
    [surd(k, 1, 6), 6 * k * k, surd(k, 1, 3), k * S3, 45],
    [String(2 * k), 4 * k * k, String(k), k, 30],
  ] as const)
  return made(
    ask(`Un trunchi de piramidă triunghiulară regulată $ABCA'B'C'$ are $AB = ${2 * s}$ cm, $A'B' = ${s}$ cm și $AA' = ${e}$ cm.`, [
      "Arătați că $AA' \\perp BC$.", 'Calculați lungimea înălțimii $VO$ a piramidei din care provine trunchiul.', "Calculați $\\angle(A'O, (ABC))$.",
    ]),
    lines(
      "a) Fie $M$ mijlocul lui $BC$: $BC \\perp AM$ și $BC \\perp VO$, deci $BC \\perp (VAM)$. Cum $AA' \\subset (VAM)$, avem $AA' \\perp BC$.",
      `b) $AO = ${surd(2 * k, 1, 3)}$ cm, $A'O' = ${surd(k, 1, 3)}$ cm, deci $OO' = \\sqrt{${e2} - ${3 * k * k}} = ${h}$ cm. Cum $\\frac{A'B'}{AB} = \\frac{1}{2}$, avem $VO = 2 \\cdot OO' = ${ang === 45 ? surd(2 * k, 1, 3) : 2 * hv}$ cm.`,
      `c) Fie $P$ proiecția lui $A'$ pe $(ABC)$: $P \\in AO$, $OP = A'O' = ${surd(k, 1, 3)}$ cm, $A'P = ${h}$ cm. $\\operatorname{tg} \\angle A'OP = \\frac{A'P}{OP}$, deci $\\angle(A'O, (ABC)) = ${ang}^\\circ$.`,
    ),
    () => {
      const [A, B, C] = polygon(3, 2 * s), [A1] = polygon(3, s, hv), t = 1 / (1 - hv / (2 * hv))
      const V: P = [0, 0, t * hv]
      return close(dist(A, A1), Math.sqrt(e2)) && close(dot(sub(A1, A), sub(C, B)), 0) && close(len(cross(sub(V, A), sub(A1, A))), 0) && close(V[2], 2 * hv) && close(linePlane(A1, [A, B, C]), ang)
    },
  )
}

/** p. 77, ex. 24 */
export function cmCylinderChord(rng: Rng): Made {
  const R = 2 * int(rng, 1, 60)
  return made(
    ask(`Dreptunghiul $ABB'A'$ este secțiune axială a unui cilindru circular drept, cu bazele $D(O, OB)$, respectiv $D(O', O'B')$, iar $M$ este mijlocul razei $OB$. Se știe că $AB = ${2 * R}$ cm, iar $AO' \\perp O'M$.`, [
      "Calculați înălțimea $OO'$ a cilindrului.", "Perpendiculara prin punctul $M$ pe dreapta $AB$, conținută în planul discului $D(O, OB)$, intersectează cercul $C(O, OB)$ în punctele $C$ și $D$. Calculați $d(A, (O'DC))$.", "Arătați că piramida $O'ACD$ este regulată.",
    ]),
    lines(
      `a) Triunghiul $AO'M$ este dreptunghic în $O'$, iar $O'O$ este înălțimea: $OO'^2 = AO \\cdot OM = ${R} \\cdot ${R / 2} = ${(R * R) / 2}$, deci $OO' = ${surd(R, 2, 2)}$ cm.`,
      `b) $CD \\perp AB$ și $CD \\perp OO'$, deci $CD \\perp (ABB')$, de unde $CD \\perp AO'$. Cum $AO' \\perp O'M$, rezultă $AO' \\perp (O'DC)$, deci $d(A, (O'DC)) = AO' = ${surd(R, 2, 6)}$ cm.`,
      `c) $OM = \\frac{R}{2}$, deci triunghiul $ACD$ este echilateral, cu latura $${surd(R, 1, 3)}$ cm și centrul $O$. Cum $O'O \\perp (ACD)$, piramida $O'ACD$ este regulată.`,
    ),
    () => {
      const H = R / Math.SQRT2, A: P = [-R, 0, 0], M: P = [R / 2, 0, 0], C: P = [R / 2, (R * S3) / 2, 0], D: P = [R / 2, (-R * S3) / 2, 0], Q: P = [0, 0, H]
      return close(len(C), R) && close(dot(sub(A, Q), sub(M, Q)), 0) && close(toPlane(A, [Q, D, C]), (R * Math.sqrt(6)) / 2) && close(dist(A, C), dist(C, D)) && close(dist(A, D), dist(C, D)) && close(dist(Q, A), dist(Q, C))
    },
  )
}

// ---------- Aprofundare ----------

/** p. 77, ex. 25 */
export function cmPrismSixty(rng: Rng): Made {
  const a = int(rng, 2, 90)
  return made(
    ask(`În prisma patrulateră regulată $ABCDA'B'C'D'$ se cunosc $AB = ${a}$ cm și $\\angle(AC', BC) = 60^\\circ$. Calculați:`, ['lungimea diagonalei prismei;', 'înălțimea prismei;', "$\\angle(AC', (ABC))$."]),
    lines(
      `a) $BC \\parallel AD$, deci $\\angle C'AD = 60^\\circ$. $AD \\perp (DCC')$, deci triunghiul $ADC'$ este dreptunghic în $D$, cu $\\angle AC'D = 30^\\circ$: $AC' = 2 \\cdot AD = ${2 * a}$ cm.`,
      `b) $AA'^2 = AC'^2 - AC^2 = ${4 * a * a} - ${2 * a * a} = ${2 * a * a}$, deci $AA' = ${surd(a, 1, 2)}$ cm.`,
      `c) Unghiul este $\\angle C'AC$, iar $CC' = AC = ${surd(a, 1, 2)}$ cm, deci $\\angle(AC', (ABC)) = 45^\\circ$.`,
    ),
    () => {
      const [A, B, C, , , , C1] = box(a, a, a * Math.SQRT2)
      return close(lineLine(sub(C1, A), sub(C, B)), 60) && close(dist(A, C1), 2 * a) && close(linePlane(sub(C1, A), [A, B, C]), 45)
    },
  )
}

/** [AB, BC, AA', A'C] with a whole diagonal. */
const BOXES: [number, number, number, number][] = []
for (let a = 2; a <= 24; a++) for (let b = 2; b <= 24; b++) for (let c = 2; c <= 24; c++) {
  const d = Math.sqrt(a * a + b * b + c * c)
  if (Number.isInteger(d)) BOXES.push([a, b, c, d])
}

/** p. 77, ex. 26 */
export function cmBoxProjections(rng: Rng): Made {
  const [a, b, c, d] = pick(rng, BOXES)
  const ac2 = a * a + b * b
  return made(
    ask("Se consideră paralelipipedul dreptunghic $ABCDA'B'C'D'$. Punctele $M$, $N$ și $P$ sunt proiecțiile punctului $A$ pe dreptele $A'B$, $A'C$, respectiv $A'D$.", [
      "Arătați că $AM \\perp A'C$.", 'Demonstrați că punctele $A$, $M$, $N$ și $P$ sunt coplanare.', `Dacă $AB = ${a}$ cm, $BC = ${b}$ cm și $AA' = ${c}$ cm, calculați $d(C, (MNP))$.`,
    ]),
    lines(
      "a) $BC \\perp (ABB')$, deci $BC \\perp AM$. Cum $AM \\perp A'B$, rezultă $AM \\perp (A'BC)$, deci $AM \\perp A'C$.",
      "b) $AM$, $AP$ (analog) și $AN$ sunt perpendiculare pe $A'C$ în $A$, deci sunt în planul prin $A$ perpendicular pe $A'C$.",
      `c) $(MNP)$ este perpendicular pe $A'C$ în $N$, deci $d(C, (MNP)) = CN$. În triunghiul $A'AC$, dreptunghic în $A$: $AC^2 = ${ac2}$, $A'C = ${d}$ cm și $CN = \\frac{AC^2}{A'C} = ${surd(ac2, d, 1)}$ cm.`,
    ),
    () => {
      const [A, B, C, D, A1] = box(a, b, c)
      const foot = (p: P, q: P): P => {
        const u = sub(q, p), t = dot(sub(A, p), u) / dot(u, u)
        return [p[0] + u[0] * t, p[1] + u[1] * t, p[2] + u[2] * t]
      }
      const M = foot(A1, B), N = foot(A1, C), Pp = foot(A1, D)
      return close(toPlane(A, [M, N, Pp]), 0) && close(dot(sub(M, A), sub(C, A1)), 0) && close(toPlane(C, [M, N, Pp]), ac2 / d)
    },
  )
}

/** p. 77, ex. 27 */
export function cmCubeThirds(rng: Rng): Made {
  const a = int(rng, 2, 90)
  return made(
    ask(`Fie cubul $ABCDA'B'C'D'$, în care $AC' = ${surd(a, 1, 3)}$ cm și $BM \\perp AC'$, $M \\in AC'$.`, [
      "Calculați valoarea raportului $\\frac{AM}{MC'}$.", "Dacă $D'N \\perp AC'$, $N \\in AC'$, comparați lungimile segmentelor $AM$, $MN$ și $NC'$.", "Arătați că $(BMD) \\parallel (CND')$.",
    ]),
    lines(
      `a) Muchia cubului este $${a}$ cm. $AB \\perp (BCC')$, deci triunghiul $ABC'$ este dreptunghic în $B$: $AM = \\frac{AB^2}{AC'} = ${surd(a, 3, 3)}$ cm, $MC' = ${surd(2 * a, 3, 3)}$ cm, deci $\\frac{AM}{MC'} = \\frac{1}{2}$.`,
      `b) La fel, în triunghiul $AD'C'$, $C'N = \\frac{C'D'^2}{AC'} = ${surd(a, 3, 3)}$ cm, deci $AM = MN = NC' = ${surd(a, 3, 3)}$ cm.`,
      "c) Planele $(BMD)$ și $(CND')$ sunt planele $(A'BD)$ și $(CB'D')$ ($M$ și $N$ sunt centrele acestor triunghiuri echilaterale), ambele perpendiculare pe $AC'$, deci sunt paralele.",
    ),
    () => {
      const [A, B, C, D, , , C1, D1] = box(a, a, a)
      const foot = (p: P): P => {
        const t = dot(p, C1) / dot(C1, C1)
        return [C1[0] * t, C1[1] * t, C1[2] * t]
      }
      const M = foot(B), N = foot(D1)
      return close(dist(A, C1), a * S3) && close(dist(A, M) / dist(M, C1), 0.5) && close(dist(A, M), dist(M, N)) && close(dist(M, N), dist(N, C1)) && close(planes([B, M, D], [C, N, D1]), 0) && toPlane(C, [B, M, D]) > 0.1 &&
        close(linePlane(C1, [B, M, D]), 90)
    },
  )
}

/** [AM, AA', d(A', BC)] whole, with AM a multiple of 3. */
const DIST_PRISM: [number, number, number][] = []
for (let m = 3; m <= 60; m += 3) for (let h = 2; h <= 80; h++) {
  const d = Math.sqrt(m * m + h * h)
  if (Number.isInteger(d)) DIST_PRISM.push([m, h, d])
}

/** p. 77, ex. 28 */
export function cmPrismDistance(rng: Rng): Made {
  const [m, h, d] = pick(rng, DIST_PRISM)
  const k = m / 3, side = surd(2 * k, 1, 3)
  return made(
    ask(`Se consideră prisma triunghiulară regulată $ABCA'B'C'$, în care $A'C' = ${side}$ cm, iar distanța de la punctul $A'$ la dreapta $BC$ este egală cu $${d}$ cm. Calculați:`, [
      "aria triunghiului $A'BC$;", 'înălțimea prismei;', "aria proiecției triunghiului $A'AB$ pe planul $(BB'C')$.",
    ]),
    lines(
      `a) $\\mathcal{A}_{A'BC} = \\frac{BC \\cdot d(A', BC)}{2} = \\frac{${side} \\cdot ${d}}{2} = ${surd(k * d, 1, 3)}$ cm².`,
      `b) Fie $M$ mijlocul lui $BC$: $AM = ${m}$ cm și $A'M = ${d}$ cm, deci $AA' = \\sqrt{${d * d} - ${m * m}} = ${h}$ cm.`,
      `c) $A'$ și $A$ se proiectează în $N$ și $M$, mijloacele lui $B'C'$ și $BC$, iar $B$ rămâne pe loc. Triunghiul $NMB$ este dreptunghic în $M$: $\\mathcal{A} = \\frac{MB \\cdot MN}{2} = ${surd(k * h, 2, 3)}$ cm².`,
    ),
    () => {
      const s = 2 * k * S3, A: P = [0, m, 0], B: P = [-s / 2, 0, 0], C: P = [s / 2, 0, 0], A1: P = [0, m, h]
      const onFace = (p: P): P => [p[0], 0, p[2]]
      return close(dist(A, B), s) && close(toLine(A1, B, C), d) && close(area(A1, B, C), k * d * S3) && close(area(onFace(A1), onFace(A), B), (k * h * S3) / 2)
    },
  )
}

/** p. 78, ex. 29 */
export function cmFrustumFaceDist(rng: Rng): Made {
  const [h, diff, edge] = rightTriangle(rng, 40)
  const q = int(rng, 1, 15), p = q + diff
  const ap2x2 = 2 * h * h + diff * diff // twice the apothem squared
  const d = rq(p * p * h * h, ap2x2), dd = rq(4 * p * p * h * h, ap2x2)
  return made(
    ask(`Trunchiul de piramidă patrulateră regulată $ABCDA'B'C'D'$ are înălțimea de $${h}$ cm, $AB = ${surd(p, 1, 2)}$ cm și $A'B' = ${surd(q, 1, 2)}$ cm. Calculați:`, [
      'lungimea muchiei laterale a trunchiului;', "distanța de la punctul $O$, centrul bazei $ABCD$, la planul $(DCC')$;", "distanța de la punctul $A$ la planul $(DCC')$.",
    ]),
    lines(
      `a) $AO = ${p}$ cm și $A'O' = ${q}$ cm, deci $AA' = \\sqrt{${h * h} + ${diff * diff}} = ${edge}$ cm.`,
      `b) Fie $M$, $M'$ mijloacele lui $DC$ și $D'C'$: $OM = ${surd(p, 2, 2)}$ cm, $O'M' = ${surd(q, 2, 2)}$ cm, $MM' = \\sqrt{${h * h} + \\left(${surd(diff, 2, 2)}\\right)^2} = ${rq(ap2x2, 2)}$ cm. $d(O, (DCC'))$ este distanța de la $O$ la dreapta $MM'$: $\\frac{OM \\cdot h}{MM'} = ${d}$ cm.`,
      `c) $AD \\perp DC$ și $AD = 2 \\cdot OM$, iar $AC$ taie planul în $C$, cu $AC = 2 \\cdot OC$, deci $d(A, (DCC')) = 2 \\cdot d(O, (DCC')) = ${dd}$ cm.`,
    ),
    () => {
      const x = p / Math.SQRT2, y = q / Math.SQRT2
      const A: P = [-x, -x, 0], C: P = [x, x, 0], D: P = [-x, x, 0], C1: P = [y, y, h], v = (p * h) / Math.sqrt(ap2x2)
      return close(dist(C, C1), edge) && close(toPlane([0, 0, 0], [D, C, C1]), v) && close(toPlane(A, [D, C, C1]), 2 * v)
    },
  )
}

/** p. 78, ex. 30 */
export function cmFrustumPerpFace(rng: Rng): Made {
  const b = 2 * int(rng, 1, 20), a = b + 2 * int(rng, 1, 10)
  const ap = (a + b) / 2, h2x3 = 3 * ap * ap - ((a - b) / 2) ** 2 // three times h²
  return made(
    ask(`Trunchiul de piramidă triunghiulară regulată $ABCA'B'C'$ are $AB = ${a}$ cm, $A'B' = ${b}$ cm și $AB' \\perp A'B$. Calculați:`, [
      'lungimea apotemei trunchiului;', 'înălțimea trunchiului;', "cosinusul unghiului diedru format de planele $(ABC)$ și $(BCC')$.",
    ]),
    lines(
      `a) Fața laterală este un trapez isoscel cu diagonalele perpendiculare, deci înălțimea lui (apotema) este semisuma bazelor: $\\frac{${a} + ${b}}{2} = ${ap}$ cm.`,
      `b) Fie $M$, $M'$ mijloacele lui $BC$, $B'C'$: $OM - O'M' = \\frac{(AB - A'B')\\sqrt{3}}{6} = ${surd(a - b, 6, 3)}$ cm, deci $h = \\sqrt{${ap * ap} - \\left(${surd(a - b, 6, 3)}\\right)^2} = ${rq(h2x3, 3)}$ cm.`,
      `c) Unghiul diedru este $\\angle M'MO$: $\\cos \\angle M'MO = \\frac{OM - O'M'}{MM'} = ${surd(a - b, 6 * ap, 3)}$.`,
    ),
    () => {
      const h = Math.sqrt(h2x3 / 3), low = polygon(3, a), up = polygon(3, b, h)
      return close(dot(sub(up[1], low[0]), sub(low[1], up[0])), 0) && close(dist(mid(low[1], low[2]), mid(up[1], up[2])), ap) &&
        close(Math.cos((planes(low, [low[1], low[2], up[2]]) * Math.PI) / 180), ((a - b) * S3) / (6 * ap))
    },
  )
}

/** The two squares and the rods, with ABCD turned by `turn` quarters. */
const rodsFig = (rise: number, turn: number): Fig => {
  const corners: [number, number][] = [[-3, -3], [3, -3], [3, 3], [-3, 3]]
  const points: Record<string, P> = { O: [0, 0, 0], "O'": [0, 0, rise] }
  ;['A', 'B', 'C', 'D'].forEach((n, i) => {
    const [x, y] = corners[(i + turn) % 4], [u, v] = corners[i]
    points[n] = [x, y, 0]
    points[`${n}'`] = [u, v, rise]
  })
  const fig = spaceSketch(points, { s: "A-B-C-D-A A'-B'-C'-D'-A' A-A' B-B' C-C' D-D'", d: "O-O'", dot: "O O'" })
  return { ...fig, l: { ...fig.l, O: '', "O'": '' } }
}

/** p. 78, ex. 31 */
export function cmTwistedSquares(rng: Rng): Made {
  const s = int(rng, 2, 40), n = pick(rng, [3, 4, 5, 6])
  const rod = sq(s, 1, n), L2 = n * s * s
  return made(
    ask(`În figura 1, pătratul $ABCD$ este suspendat de pătratul $A'B'C'D'$ prin tijele $AA'$, $BB'$, $CC'$ și $DD'$, care sunt paralele, perpendiculare pe planele celor două pătrate și au lungimi egale. Articulațiile din punctele $A$, $B$, $C$, $D$, $A'$, $B'$, $C'$, $D'$ sunt mobile. Centrele celor două pătrate sunt situate pe o axă fixă. Presupunem că $AB = ${s}$ dm și $AA' = ${rod}$ dm, iar pătratul $A'B'C'D'$ are poziția fixată. Se rotește pătratul $ABCD$ cu $90^\\circ$ în jurul axei fixe (figura 2).`, [
      'Calculați distanța dintre planele celor două pătrate în poziția actualizată.',
      'Pornind de la poziția de la punctul a), pătratul $ABCD$ se rotește în jurul axei fixe, în același sens, cu $90^\\circ$. Calculați distanța dintre planele celor două pătrate în noua poziție. (Se consideră că tijele sunt rigide, iar diametrele lor sunt neglijabile.)',
      'Pornind de la poziția obținută la punctul b), se mai poate roti pătratul $ABCD$ în același sens?',
    ]),
    lines(
      `a) După rotire, $A$ ajunge sub $B'$, deci proiecția tijei $AA'$ pe planul de sus este $B'A' = ${s}$ dm: distanța este $\\sqrt{AA'^2 - ${s * s}} = \\sqrt{${L2} - ${s * s}} = ${rq(L2 - s * s)}$ dm.`,
      `b) După încă $90^\\circ$, $A$ ajunge sub $C'$, iar proiecția tijei este diagonala $A'C' = ${surd(s, 1, 2)}$ dm: distanța este $\\sqrt{${L2} - ${2 * s * s}} = ${rq(L2 - 2 * s * s)}$ dm.`,
      'c) Nu. În această poziție toate cele patru tije trec prin același punct de pe axă (se ating), deci, fiind rigide, nu mai pot trece unele de altele.',
    ),
    () => {
      const top = polygon(4, s), a90 = top[1], a180 = top[2]
      const h1 = Math.sqrt(L2 - dist(top[0], a90) ** 2), h2 = Math.sqrt(L2 - dist(top[0], a180) ** 2)
      // at 180° the rods AA' and CC' cross on the axis
      const m1 = mid([a180[0], a180[1], 0], [top[0][0], top[0][1], h2]), m2 = mid([top[0][0], top[0][1], 0], [a180[0], a180[1], h2])
      return close(h1, Math.sqrt(n - 1) * s) && close(h2, Math.sqrt(n - 2) * s) && close(dist(m1, m2), 0)
    },
    { ...rodsFig(6 * Math.sqrt(n), 0), detail: rodsFig(6 * Math.sqrt(n - 1), 1) } as Fig,
  )
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm35-space', label: '', topic: 'Geometrie', joins: 'viii-space',
    forms: {
      1: [cmDiagonals, cmTetrahedronMidHeight, cmHexPyramidAngle, cmSquareFrustum, cmTriFrustum, cmCylinderSection, cmConeSection, cmConeFrustum],
      2: [cmPrismParallelPlanes, cmCubeTriangle, cmHexPyramidTetra, cmTetrahedronMidSide, cmFrustumPerpDiagonals, cmCylinderChord],
      3: [cmBoxProjections, cmCubeThirds, cmPrismDistance, cmFrustumFaceDist, cmTwistedSquares],
    },
  },
  {
    id: 'viii-cm35-dihedral', label: '', topic: 'Geometrie', joins: 'viii-dihedral',
    forms: {
      1: [cmTriPrismSection, cmHexPrismSquares, cmSquarePyramidAngles, cmTriPyramidRadius],
      2: [cmBoxThirty, cmTriPrismMid, cmHexPrismAngles, cmAllEdgesPyramid, cmTriPyramidHeight, cmFrustumParent],
      3: [cmPrismSixty, cmFrustumPerpFace],
    },
  },
]
