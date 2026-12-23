// Clubul matematicienilor VIII, part I, lesson III.17 (dihedral angle, angle of two planes), pp. 179–183; answers on pp. 247–248.
// Exersare = level 1, Consolidare = 2, Aprofundare = 3. Skipped: ex. 10 (a general proof) and "șapte stele" (33–35).
// Figures only where the book has one (ex. 1, 2, 4, 6, 17). Book errors: ex. 15, area of A'B'C' cannot be 3√3 (smaller
// than its projection ABC = 6), 4√3 is meant; ex. 17 c answers 120°, but the angle of two planes is at most 90° (60°);
// ex. 27 c answers 50 cm², the right value is 25 cm²; ex. 32 a has a second solution (AA' = 4√3/3) without AA' > R.
import type { Made } from './generators'
import type { Kind8 } from './alg8'
import { plane, type P3 } from '../models/figure'
import { BOX, PYR4, box } from '../models/data/shapes'
import { solidSketch } from './figures'
import { frac, gcd, int, pick, rootParts, shuffle, surd, type Rng } from './tex'

const lines = (...l: string[]) => l.filter(Boolean).join('\n\n')
const ABC = 'abcdefgh'
const items = (l: string[]) => l.map((t, i) => `${ABC[i]}) ${t}`)
const close = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))
/** (p/q)·√r with r not necessarily square-free. */
const rt = (p: number, q: number, r = 1) => {
  const [k, m] = rootParts(r)
  return surd(p * k, q, m)
}
/** p/(q·√r), with the root taken out of the denominator. */
const inv = (p: number, q: number, r: number) => {
  const [k, m] = rootParts(r)
  return surd(p, q * k * m, m)
}
const cm = (t: string) => `$${t}$ cm`
const ang = (a: string, b: string) => `\\angle((${a}), (${b}))`
const TG: Record<number, string> = { 30: '\\frac{\\sqrt{3}}{3}', 45: '1', 60: '\\sqrt{3}' }
const DEGS = [30, 45, 60] as const
const rad = (d: number) => (d * Math.PI) / 180
const tg = (d: number) => Math.tan(rad(d))

// ---------- coordinates, for the checks ----------
const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const add = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const times = (a: P3, k: number): P3 => [a[0] * k, a[1] * k, a[2] * k]
const mid = (a: P3, b: P3): P3 => times(add(a, b), 0.5)
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = (a: P3) => Math.sqrt(dot(a, a))
const dist = (a: P3, b: P3) => len(sub(a, b))
const normal = (a: P3, b: P3, c: P3) => cross(sub(b, a), sub(c, a))
const area = (a: P3, b: P3, c: P3) => len(normal(a, b, c)) / 2
const toPlane = (p: P3, a: P3, b: P3, c: P3) => Math.abs(dot(sub(p, a), normal(a, b, c))) / len(normal(a, b, c))
const toLine = (p: P3, a: P3, b: P3) => len(cross(sub(p, a), sub(b, a))) / dist(a, b)
type Tri = [P3, P3, P3]
/** The cosine of the angle (at most 90°) of the planes through two triples of points. */
const cosPP = (s: Tri, t: Tri) => {
  const [n, m] = [normal(...s), normal(...t)]
  return Math.abs(dot(n, m)) / (len(n) * len(m))
}
const degPP = (s: Tri, t: Tri) => (Math.acos(Math.min(1, cosPP(s, t))) * 180) / Math.PI
/** A point of the circle of radius r in the plane z = h. */
const on = (r: number, deg: number, h = 0): P3 => [r * Math.cos(rad(deg)), r * Math.sin(rad(deg)), h]

/** The corners of the box, by name. */
const corners = (x: number, y: number, z: number) => box(x, y, z)

// ================= Exersare =================

/** p. 180, ex. 1 */
function cube(rng: Rng): Made {
  const a = int(rng, 3, 25)
  const [t1, t2, t3, foot, edge] = pick(rng, [
    ["A'", 'B', 'C', 'A', 'BC'], ["C'", 'A', 'B', 'C', 'AB'], ["B'", 'C', 'D', 'B', 'CD'], ["D'", 'A', 'B', 'D', 'AB'],
  ])
  // the vertex of the edge at whose end the plane angle is measured
  const at = t1 === "A'" ? 'B' : t1 === "C'" ? 'B' : t1 === "B'" ? 'C' : 'A'
  const plan = `${t1}${t2}${t3}`
  const u = `${t1}${at}`
  const v = `${at}${foot}`
  return {
    text: lines(`Se consideră cubul $ABCDA'B'C'D'$ cu muchia de ${cm(String(a))}.`, ...items([
      `Arătați că $${u} \\perp ${edge}$.`,
      `Arătați că $${ang(plan, 'ABC')} = \\angle ${t1}${at}${foot}$.`,
      `Determinați $${ang(plan, 'ABC')}$.`,
    ])),
    solution: lines(
      `a) Muchia $${edge}$ este perpendiculară pe fața care conține dreptele $${v}$ și $${t1}${foot}$, deci $${edge} \\perp ${u}$.`,
      `b) $(${plan}) \\cap (ABC) = ${edge}$, $${u} \\perp ${edge}$ în $(${plan})$ și $${v} \\perp ${edge}$ în $(ABC)$, deci unghiul plan al diedrului este $\\angle ${t1}${at}${foot}$.`,
      `c) Triunghiul $${t1}${foot}${at}$ este dreptunghic isoscel ($${t1}${foot} = ${v} = ${a}$ cm), deci $${ang(plan, 'ABC')} = 45^\\circ$.`,
    ),
    fig: solidSketch(corners(1, 1, 1), BOX, 160),
    verify: () => {
      const p = corners(a, a, a)
      const e = sub(p[edge[1]], p[edge[0]])
      return dot(sub(p[t1], p[at]), e) === 0 && close(degPP([p[t1], p[t2], p[t3]], [p.A, p.B, p.C]), 45) && close(dist(p[t1], p[foot]), dist(p[at], p[foot]))
    },
  }
}

/** p. 180, ex. 2 */
function cuboid(rng: Rng): Made {
  const k = int(rng, 2, 12)
  // alpha = angle A'BA, beta = angle A'DA; x = AB, y = AD, z = AA' as [coefficient, radicand]
  type L = [number, number]
  const [alpha, beta, x, y, z] = pick(rng, [
    [30, 60, [3, 1], [1, 1], [1, 3]], [60, 30, [1, 1], [3, 1], [1, 3]], [45, 30, [1, 3], [3, 1], [1, 3]],
    [30, 45, [3, 1], [1, 3], [1, 3]], [45, 60, [1, 3], [1, 1], [1, 3]], [60, 45, [1, 1], [1, 3], [1, 3]],
  ] as [number, number, L, L, L][])
  const tex = (l: L) => rt(l[0] * k, 1, l[1])
  const num = (l: L) => l[0] * k * Math.sqrt(l[1])
  return {
    text: lines(`Paralelipipedul dreptunghic $ABCDA'B'C'D'$ are $AB = ${tex(x)}$ cm, $AD = ${tex(y)}$ cm și $AA' = ${tex(z)}$ cm.`, ...items([
      `Arătați că $A'B \\perp BC$.`,
      `Determinați $${ang("A'BC", 'ABC')}$.`,
      `Arătați că $A'D \\perp DC$.`,
      `Determinați $${ang("A'B'C", 'ABC')}$.`,
    ])),
    solution: lines(
      `a) $BC \\perp (ABB')$, iar $A'B \\subset (ABB')$, deci $A'B \\perp BC$.`,
      `b) Unghiul plan este $\\angle A'BA$: $\\operatorname{tg}(\\angle A'BA) = \\frac{AA'}{AB} = ${TG[alpha]}$, deci $${ang("A'BC", 'ABC')} = ${alpha}^\\circ$.`,
      `c) $DC \\perp (ADD')$, iar $A'D \\subset (ADD')$, deci $A'D \\perp DC$.`,
      `d) $(A'B'C) = (A'B'CD)$ taie baza după $DC$, deci unghiul plan este $\\angle A'DA$: $\\operatorname{tg}(\\angle A'DA) = \\frac{AA'}{AD} = ${TG[beta]}$, deci $${ang("A'B'C", 'ABC')} = ${beta}^\\circ$.`,
    ),
    fig: solidSketch(corners(num(x), num(y), num(z)), BOX, 190),
    verify: () => {
      const p = corners(num(x), num(y), num(z))
      const base: Tri = [p.A, p.B, p.C]
      return close(degPP([p["A'"], p.B, p.C], base), alpha) && close(degPP([p["A'"], p["B'"], p.C], base), beta)
        && close(dot(sub(p["A'"], p.B), sub(p.C, p.B)), 0) && close(dot(sub(p["A'"], p.D), sub(p.C, p.D)), 0)
    },
  }
}

/** p. 180, ex. 3 */
function squarePrism(rng: Rng): Made {
  const k = int(rng, 2, 15), deg = pick(rng, DEGS)
  // AA' / AB = tg(deg)
  const [side, h] = deg === 30 ? [rt(k, 1, 3), String(k)] : deg === 60 ? [String(k), rt(k, 1, 3)] : [rt(k, 1, 3), rt(k, 1, 3)]
  const x = deg === 60 ? k : k * Math.sqrt(3), z = deg === 30 ? k : k * Math.sqrt(3)
  const [plan, edge, first, foot, top] = pick(rng, [
    ["AB'D", 'AD', "AB'", 'AB', "B'"], ["B'CD", 'CD', "B'C", 'BC', "B'"], ["C'AB", 'AB', "C'B", 'BC', "C'"], ["A'BC", 'BC', "A'B", 'AB', "A'"],
  ])
  const at = first.replace(top, '')
  const low = foot.replace(at, '')
  return {
    text: lines(`Se dă prisma patrulateră regulată $ABCDA'B'C'D'$, cu $AB = ${side}$ cm și $AA' = ${h}$ cm.`, ...items([
      `Arătați că $${first} \\perp ${edge}$.`,
      `Determinați $${ang(plan, 'ABC')}$.`,
    ])),
    solution: lines(
      `a) $${edge} \\perp ${foot}$ (baza este pătrat) și $${edge} \\perp ${top}${low}$ (muchia laterală este perpendiculară pe bază), deci $${edge} \\perp (${top}${foot})$, de unde $${first} \\perp ${edge}$.`,
      `b) Unghiul plan al diedrului este $\\angle ${top}${at}${low}$: $\\operatorname{tg}(\\angle ${top}${at}${low}) = \\frac{${top}${low}}{${foot}} = ${TG[deg]}$, deci $${ang(plan, 'ABC')} = ${deg}^\\circ$.`,
    ),
    noFig: true,
    verify: () => {
      const p = corners(x, x, z)
      const [t1, t2, t3] = plan.match(/[A-D]'?/g)!
      return close(degPP([p[t1], p[t2], p[t3]], [p.A, p.B, p.C]), deg) && close(dot(sub(p[top], p[at]), sub(p[edge[1]], p[edge[0]])), 0)
    },
  }
}

const TRI_PRISM = "A-B-C A'-B'-C' A-B-B'-A' B-C-C'-B' C-A-A'-C'"
const triPrism = (a: number, h: number): Record<string, P3> => {
  const b = (a * Math.sqrt(3)) / 2
  return { A: [0, b, 0], B: [a / 2, 0, 0], C: [a, b, 0], "A'": [0, b, h], "B'": [a / 2, 0, h], "C'": [a, b, h] }
}

/** p. 180, ex. 4 */
function triPrismAngles(rng: Rng): Made {
  const k = int(rng, 2, 14), deg = pick(rng, DEGS)
  const side = 2 * k
  const [hTex, h] = deg === 30 ? [String(k), k] : deg === 45 ? [rt(k, 1, 3), k * Math.sqrt(3)] : [String(3 * k), 3 * k]
  const dTex = deg === 30 ? String(2 * k) : deg === 45 ? rt(k, 1, 6) : rt(2 * k, 1, 3)
  const dNum = Math.sqrt(h * h + 3 * k * k)
  return {
    text: lines(`Se consideră prisma triunghiulară regulată $ABCA'B'C'$ cu $AB = ${side}$ cm și $AA' = ${hTex}$ cm. Punctul $M$ este mijlocul muchiei $BC$. Calculați:`, ...items([
      `$${ang("ABB'", "BCC'")}$;`,
      `$d(A', BC)$;`,
      `$${ang("A'BC", 'ABC')}$.`,
    ])),
    solution: lines(
      `a) $BB'$ este muchia diedrului, iar $AB \\perp BB'$ și $BC \\perp BB'$, deci unghiul plan este $\\angle ABC = 60^\\circ$.`,
      `b) $AM = \\frac{AB\\sqrt{3}}{2} = ${rt(k, 1, 3)}$ cm și $AM \\perp BC$; din $A'A \\perp (ABC)$ rezultă $A'M \\perp BC$, deci $d(A', BC) = A'M = \\sqrt{AA'^2 + AM^2} = ${dTex}$ cm.`,
      `c) Unghiul plan este $\\angle A'MA$: $\\operatorname{tg}(\\angle A'MA) = \\frac{AA'}{AM} = ${TG[deg]}$, deci $${ang("A'BC", 'ABC')} = ${deg}^\\circ$.`,
    ),
    fig: solidSketch(triPrism(1, Math.max(0.45, Math.min(0.9, h / side))), TRI_PRISM, 180),
    verify: () => {
      const p = triPrism(side, h)
      return close(degPP([p.A, p.B, p["B'"]], [p.B, p.C, p["C'"]]), 60) && close(toLine(p["A'"], p.B, p.C), dNum) && close(degPP([p["A'"], p.B, p.C], [p.A, p.B, p.C]), deg)
    },
  }
}

/** p. 180, ex. 5 */
function triPrismHeight(rng: Rng): Made {
  const k = int(rng, 2, 14), deg = pick(rng, DEGS)
  const side = rt(2 * k, 1, 3)
  const hTex = deg === 30 ? rt(k, 1, 3) : deg === 45 ? String(3 * k) : rt(3 * k, 1, 3)
  const cmTex = deg === 30 ? rt(2 * k, 1, 3) : deg === 45 ? rt(3 * k, 1, 2) : String(6 * k)
  const areaTex = deg === 30 ? String(6 * k * k) : deg === 45 ? rt(3 * k * k, 1, 6) : rt(6 * k * k, 1, 3)
  const a = 2 * k * Math.sqrt(3), h = 3 * k * tg(deg)
  return {
    text: lines(`Prisma triunghiulară regulată $ABCA'B'C'$ are $AB = ${side}$ cm, iar măsura unghiului diedru format de planul $(C'AB)$ cu planul $(ABC)$ este de $${deg}^\\circ$. Calculați:`, ...items([
      `înălțimea prismei;`,
      `aria triunghiului $C'AB$.`,
    ])),
    solution: lines(
      `a) Fie $M$ mijlocul lui $AB$: $CM = \\frac{AB\\sqrt{3}}{2} = ${3 * k}$ cm, $CM \\perp AB$ și $C'M \\perp AB$, deci $\\angle C'MC = ${deg}^\\circ$. Atunci $CC' = CM \\cdot \\operatorname{tg} ${deg}^\\circ = ${hTex}$ cm.`,
      `b) $C'M = \\frac{CM}{\\cos ${deg}^\\circ} = ${cmTex}$ cm, deci $A_{C'AB} = \\frac{AB \\cdot C'M}{2} = ${areaTex}$ cm².`,
    ),
    noFig: true,
    verify: () => {
      const p = triPrism(a, h)
      const exact = deg === 30 ? 6 * k * k : deg === 45 ? 3 * k * k * Math.sqrt(6) : 6 * k * k * Math.sqrt(3)
      return close(degPP([p["C'"], p.A, p.B], [p.A, p.B, p.C]), deg) && close(area(p["C'"], p.A, p.B), exact)
    },
  }
}

const squarePyramid = (a: number, h: number): Record<string, P3> => ({
  A: [0, 0, 0], B: [a, 0, 0], C: [a, a, 0], D: [0, a, 0], V: [a / 2, a / 2, h], O: [a / 2, a / 2, 0], M: [a / 2, 0, 0],
})

/** p. 180, ex. 6 */
function pyramidFace(rng: Rng): Made {
  const k = int(rng, 2, 15), deg = pick(rng, DEGS)
  // cos(VMO) = OM / VM, with OM = BC / 2
  const [bc, vm, om] = deg === 60 ? [String(2 * k), String(2 * k), String(k)]
    : deg === 45 ? [String(2 * k), rt(k, 1, 2), String(k)]
    : [rt(2 * k, 1, 3), String(2 * k), rt(k, 1, 3)]
  const a = deg === 30 ? 2 * k * Math.sqrt(3) : 2 * k
  const vmNum = deg === 60 ? 2 * k : deg === 45 ? k * Math.sqrt(2) : 2 * k
  const cos = deg === 60 ? '\\frac{1}{2}' : deg === 45 ? '\\frac{\\sqrt{2}}{2}' : '\\frac{\\sqrt{3}}{2}'
  const hNum = Math.sqrt(vmNum * vmNum - (a * a) / 4)
  const same = bc === vm
  return {
    text: lines(`Piramida patrulateră regulată $VABCD$ are înălțimea $VO$, iar punctul $M$ este mijlocul muchiei $AB$. Se știe că ${same ? `$BC = VM = ${bc}$ cm` : `$BC = ${bc}$ cm și $VM = ${vm}$ cm`}.`, ...items([
      `Arătați că $OM \\perp AB$.`,
      `Arătați că $VM \\perp AB$.`,
      `Determinați $${ang('VAB', 'ABC')}$.`,
    ])),
    solution: lines(
      `a) Triunghiul $AOB$ este isoscel ($OA = OB$), iar $OM$ este mediană, deci și înălțime: $OM \\perp AB$.`,
      `b) Triunghiul $VAB$ este isoscel ($VA = VB$), deci mediana $VM$ este și înălțime: $VM \\perp AB$.`,
      `c) Unghiul plan este $\\angle VMO$: $OM = \\frac{BC}{2} = ${om}$ cm, $\\cos(\\angle VMO) = \\frac{OM}{VM} = ${cos}$, deci $${ang('VAB', 'ABC')} = ${deg}^\\circ$.`,
    ),
    fig: solidSketch(squarePyramid(1, 0.95), PYR4, 180, { seg: 'V-O V-M O-M', dot: 'O M', l: { M: 's', O: 'w' } }),
    verify: () => {
      const p = squarePyramid(a, hNum)
      return close(dist(p.V, p.M), vmNum) && close(dot(sub(p.M, p.O), sub(p.B, p.A)), 0) && close(dot(sub(p.V, p.M), sub(p.B, p.A)), 0) && close(degPP([p.V, p.A, p.B], [p.A, p.B, p.C]), deg)
    },
  }
}

/** p. 180, ex. 7 */
function triPyramidFace(rng: Rng): Made {
  const k = int(rng, 2, 15), deg = pick(rng, DEGS)
  // base apothem m, height m·tg(deg)
  const unit = deg === 30 ? rt(k, 1, 3) : String(k)
  const m = deg === 30 ? k * Math.sqrt(3) : k
  const side = deg === 30 ? String(6 * k) : rt(2 * k, 1, 3)
  const hTex = deg === 60 ? rt(k, 1, 3) : String(k)
  const h = m * tg(deg)
  return {
    text: lines(`Se consideră piramida triunghiulară regulată $VABC$ cu înălțimea $VO = ${hTex}$ cm și $AB = ${side}$ cm.`, ...items([
      'Calculați lungimea apotemei bazei.',
      'Determinați măsura unghiului format de o față laterală a piramidei cu planul bazei.',
    ])),
    solution: lines(
      `a) Apotema bazei este $OM = \\frac{AB\\sqrt{3}}{6} = ${unit}$ cm ($M$ mijlocul lui $BC$).`,
      `b) $OM \\perp BC$ și $VM \\perp BC$, deci unghiul plan este $\\angle VMO$: $\\operatorname{tg}(\\angle VMO) = \\frac{VO}{OM} = ${TG[deg]}$, deci unghiul are $${deg}^\\circ$.`,
    ),
    noFig: true,
    verify: () => {
      const a = 2 * m * Math.sqrt(3), R = 2 * m
      const [A, B, C] = [on(R, 90), on(R, 210), on(R, 330)]
      return close(dist(A, B), a) && close(toLine([0, 0, 0], B, C), m) && close(degPP([[0, 0, h], B, C], [A, B, C]), deg)
    },
  }
}

const frustum4 = (L: number, l: number, h: number) => {
  const s = (a: number, z: number): P3[] => [[-a / 2, -a / 2, z], [a / 2, -a / 2, z], [a / 2, a / 2, z], [-a / 2, a / 2, z]]
  return { down: s(L, 0), up: s(l, h) }
}

/** p. 180, ex. 8 */
function frustum(rng: Rng): Made {
  const t = int(rng, 1, 9), l = int(rng, 2, 14), deg = pick(rng, DEGS)
  // half the difference of the sides is d
  const d = deg === 30 ? 3 * t : 2 * t
  const L = l + 2 * d
  const hTex = deg === 30 ? rt(t, 1, 3) : deg === 45 ? String(d) : rt(d, 1, 3)
  const apTex = deg === 30 ? rt(2 * t, 1, 3) : deg === 45 ? rt(d, 1, 2) : String(2 * d)
  const h = d * tg(deg)
  return {
    text: lines(`Un trunchi de piramidă patrulateră regulată $ABCDA'B'C'D'$ are înălțimea de $${hTex}$ cm, $AB = ${L}$ cm și $A'B' = ${l}$ cm. Calculați:`, ...items([
      'lungimea apotemei trunchiului de piramidă;',
      `$${ang("ABB'", 'ABC')}$.`,
    ])),
    solution: lines(
      `a) Fie $O, O'$ centrele bazelor și $M, M'$ mijloacele muchiilor $AB, A'B'$. În trapezul dreptunghic $OMM'O'$, $OM - O'M' = \\frac{AB - A'B'}{2} = ${d}$ cm, deci $MM' = \\sqrt{OO'^2 + ${d}^2} = ${apTex}$ cm.`,
      `b) $OM \\perp AB$ și $M'M \\perp AB$, deci unghiul plan este $\\angle M'MO$: $\\operatorname{tg}(\\angle M'MO) = \\frac{OO'}{OM - O'M'} = ${TG[deg]}$, deci $${ang("ABB'", 'ABC')} = ${deg}^\\circ$.`,
    ),
    noFig: true,
    verify: () => {
      const { down, up } = frustum4(L, l, h)
      const ap = deg === 30 ? 2 * t * Math.sqrt(3) : deg === 45 ? d * Math.sqrt(2) : 2 * d
      return close(dist(mid(down[0], down[1]), mid(up[0], up[1])), ap) && close(degPP([down[0], down[1], up[1]], [down[0], down[1], down[2]]), deg)
    },
  }
}

/** p. 180, ex. 9 */
function projectionAngle(rng: Rng): Made {
  const k = int(rng, 3, 40), deg = pick(rng, DEGS)
  const S = deg === 60 ? String(2 * k + 1) : deg === 45 ? rt(k, 1, 2) : String(2 * k)
  const P = deg === 60 ? `${k}{,}5` : deg === 45 ? String(k) : rt(k, 1, 3)
  const s = deg === 60 ? 2 * k + 1 : deg === 45 ? k * Math.sqrt(2) : 2 * k
  const p = deg === 60 ? k + 0.5 : deg === 45 ? k : k * Math.sqrt(3)
  const cos = deg === 60 ? '\\frac{1}{2}' : deg === 45 ? '\\frac{\\sqrt{2}}{2}' : '\\frac{\\sqrt{3}}{2}'
  return {
    text: `Patrulaterul $ABCD$, cu aria de $${S}$ cm², se proiectează pe planul $\\alpha$ după un patrulater $A'B'C'D'$, cu aria de $${P}$ cm². Determinați măsura unghiului dintre planele celor două patrulatere.`,
    solution: lines(`Aria proiecției este $A_{A'B'C'D'} = A_{ABCD} \\cdot \\cos u$.`, `$\\cos u = \\frac{A_{A'B'C'D'}}{A_{ABCD}} = ${cos}$, deci $u = ${deg}^\\circ$.`),
    noFig: true,
    verify: () => {
      // a rectangle of area s tilted by deg, projected on z = 0
      const q: P3[] = [[0, 0, 0], [s, 0, 0], [s, Math.cos(rad(deg)), Math.sin(rad(deg))]]
      return close(area(q[0], q[1], q[2]) * 2, s) && close(area(...(q.map((x) => [x[0], x[1], 0]) as Tri)) * 2, p)
    },
  }
}

/** p. 181, ex. 11 */
function greatPyramid(rng: Rng): Made {
  const a = 2 * int(rng, 40, 130), h = int(rng, 30, 160)
  const half = a / 2
  return {
    text: `O piramidă are ca bază un pătrat cu latura de $${a}$ m, iar înălțimea ei cade în centrul bazei și are $${h}$ m. Calculați tangenta unghiului făcut de planul uneia dintre fețele laterale cu planul bazei.`,
    solution: lines(
      `Fie $VO$ înălțimea, $M$ mijlocul unei laturi a bazei. $OM \\perp$ latură și $VM \\perp$ latură, deci unghiul plan este $\\angle VMO$, cu $OM = \\frac{${a}}{2} = ${half}$ m.`,
      `$\\operatorname{tg}(\\angle VMO) = \\frac{VO}{OM} = \\frac{${h}}{${half}}${gcd(h, half) > 1 ? ` = ${frac(h, half)}` : ''}$.`,
    ),
    noFig: true,
    verify: () => {
      const p = squarePyramid(a, h)
      return close(Math.tan(Math.acos(cosPP([p.V, p.A, p.B], [p.A, p.B, p.C]))), h / half)
    },
  }
}

// ================= Consolidare =================

/** p. 181, ex. 12 */
function regularPyramidDistance(rng: Rng): Made {
  const k = int(rng, 2, 15), deg = pick(rng, DEGS)
  const side = rt(2 * k, 1, 3)
  const distTex = deg === 30 ? frac(k, 2) : deg === 45 ? rt(k, 2, 2) : rt(k, 2, 3)
  const tgTex = deg === 30 ? '\\frac{\\sqrt{3}}{6}' : deg === 45 ? '\\frac{1}{2}' : '\\frac{\\sqrt{3}}{2}'
  const distNum = k * Math.sin(rad(deg))
  return {
    text: lines(`Piramida triunghiulară regulată $ABCD$, cu baza $ABC$, are $AB = ${side}$ cm, iar unghiul diedru format de planele $(DBC)$ și $(ABC)$ are măsura de $${deg}^\\circ$. Calculați:`, ...items([
      'distanța de la centrul bazei la o față laterală;',
      'tangenta unghiului format de o muchie laterală cu planul bazei.',
    ])),
    solution: lines(
      `Fie $O$ centrul bazei și $M$ mijlocul lui $BC$. $OM = \\frac{AB\\sqrt{3}}{6} = ${k}$ cm, $AO = 2 \\cdot OM = ${2 * k}$ cm și $\\angle DMO = ${deg}^\\circ$.`,
      `a) Distanța de la $O$ la $(DBC)$ este înălțimea $OT$ din $O$ în triunghiul $DOM$: $OT = OM \\cdot \\sin ${deg}^\\circ = ${distTex}$ cm.`,
      `b) $DO = OM \\cdot \\operatorname{tg} ${deg}^\\circ$, iar $\\operatorname{tg}(\\angle DAO) = \\frac{DO}{AO} = \\frac{\\operatorname{tg} ${deg}^\\circ}{2} = ${tgTex}$.`,
    ),
    noFig: true,
    verify: () => {
      const [A, B, C] = [on(2 * k, 90), on(2 * k, 210), on(2 * k, 330)]
      const D: P3 = [0, 0, k * tg(deg)]
      return close(dist(A, B), 2 * k * Math.sqrt(3)) && close(degPP([D, B, C], [A, B, C]), deg) && close(toPlane([0, 0, 0], D, B, C), distNum) && close(D[2] / dist(A, [0, 0, 0]), tg(deg) / 2)
    },
  }
}

/** p. 181, ex. 13 */
function rightTriangleProjection(rng: Rng): Made {
  const b = int(rng, 2, 16), c = int(rng, 3, 17)
  const s = b * c
  const order = shuffle(rng, [60, 30, 45])
  const proj = (d: number) => (d === 60 ? frac(s, 4) : d === 30 ? rt(s, 4, 3) : rt(s, 4, 2))
  return {
    text: lines(`Un triunghi dreptunghic $ABC$ are catetele $AB = ${b}$ cm și $AC = ${c}$ cm. Triunghiul $ABC$ se proiectează pe planul $\\alpha$ după triunghiul $A'B'C'$. Calculați:`, ...items([
      'aria triunghiului $ABC$;',
      `aria triunghiului $A'B'C'$, în fiecare dintre cazurile: ${order.map((d, i) => `${['i', 'ii', 'iii'][i]}) $\\angle((ABC), \\alpha) = ${d}^\\circ$`).join('; ')}.`,
    ])),
    solution: lines(
      `a) $A_{ABC} = \\frac{AB \\cdot AC}{2} = ${frac(s, 2)}$ cm².`,
      `b) $A_{A'B'C'} = A_{ABC} \\cdot \\cos u$. ${order.map((d, i) => `${['i', 'ii', 'iii'][i]}) $${proj(d)}$ cm²`).join('; ')}.`,
    ),
    noFig: true,
    verify: () => order.every((d) => {
      const got = area([0, 0, 0], [b * Math.cos(rad(d)), 0, 0], [0, c, 0])
      const want = d === 60 ? s / 4 : d === 30 ? (s * Math.sqrt(3)) / 4 : (s * Math.sqrt(2)) / 4
      return close(got, want)
    }),
  }
}

const TRIPLES: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]]

/** p. 181, ex. 14 */
function sideParallelProjection(rng: Rng): Made {
  for (;;) {
    const [x, y, z] = pick(rng, TRIPLES.slice(0, 4))
    const k = int(rng, 1, 4)
    const [a, b, c] = rng() < 0.5 ? [x * k, y * k, z * k] : [y * k, x * k, z * k]
    const d = int(rng, 1, b - 1)
    if ((a * d) % 2 !== 0 || gcd(d, b) === 1) continue
    return {
      text: lines(`Triunghiul $ABC$, cu $AB = ${a}$ cm, $AC = ${c}$ cm și $BC = ${b}$ cm, are latura $AB$ paralelă cu planul $\\alpha$. Triunghiul se proiectează pe planul $\\alpha$ după triunghiul $A'B'C'$, cu $B'C' = ${d}$ cm. Calculați:`, ...items([
        `aria triunghiului $A'B'C'$;`,
        'cosinusul unghiului diedru format de planul $(ABC)$ cu planul $\\alpha$.',
      ])),
      solution: lines(
        `a) $AB^2 + BC^2 = AC^2$, deci $\\angle ABC = 90^\\circ$. Din $AB \\parallel \\alpha$ rezultă $A'B' = AB = ${a}$ cm, $A'B' \\parallel AB$; cum $AB \\perp BC$ și $AB \\perp BB'$, $AB \\perp (BCC')$, deci $A'B' \\perp B'C'$. Atunci $A_{A'B'C'} = \\frac{${a} \\cdot ${d}}{2} = ${(a * d) / 2}$ cm².`,
        `b) $\\cos u = \\frac{A_{A'B'C'}}{A_{ABC}} = \\frac{${(a * d) / 2}}{${(a * b) / 2}} = ${frac(d, b)}$.`,
      ),
      noFig: true,
      verify: () => {
        const up = Math.sqrt(b * b - d * d)
        const [B, A, C]: Tri = [[0, 0, 1], [a, 0, 1], [0, d, 1 + up]]
        const flat = (q: P3): P3 => [q[0], q[1], 0]
        return close(dist(A, C), c) && close(dist(B, C), b) && close(area(flat(A), flat(B), flat(C)), (a * d) / 2) && close(cosPP([A, B, C], [flat(A), flat(B), flat(C)]), d / b)
      },
    }
  }
}

/** p. 181, ex. 15 (with the area of A'B'C' corrected: it must be larger than that of ABC) */
function raisedTriangle(rng: Rng): Made {
  for (;;) {
    const [x, y, z] = pick(rng, TRIPLES.slice(0, 4))
    const k = int(rng, 1, 3), deg = pick(rng, DEGS)
    const [b, c, a] = [x * k, y * k, z * k]
    const S = (b * c) / 2
    if (!Number.isInteger(S)) continue
    const big = deg === 30 ? rt(2 * S, 3, 3) : deg === 45 ? rt(S, 1, 2) : String(2 * S)
    const cos = deg === 30 ? '\\frac{\\sqrt{3}}{2}' : deg === 45 ? '\\frac{\\sqrt{2}}{2}' : '\\frac{1}{2}'
    return {
      text: lines(`În triunghiul $ABC$ se cunosc $AB = ${b}$ cm, $AC = ${c}$ cm și $BC = ${a}$ cm. În vârfurile triunghiului, de aceeași parte a planului $(ABC)$, se ridică perpendicularele $AA'$, $BB'$ și $CC'$. Se știe că triunghiul $A'B'C'$ are aria egală cu $${big}$ cm².`, ...items([
        'Aflați aria triunghiului $ABC$.',
        `Determinați măsura unghiului diedru format de planele $(ABC)$ și $(A'B'C')$.`,
      ])),
      solution: lines(
        `a) $AB^2 + AC^2 = BC^2$, deci $\\angle A = 90^\\circ$ și $A_{ABC} = \\frac{AB \\cdot AC}{2} = ${S}$ cm².`,
        `b) $ABC$ este proiecția lui $A'B'C'$ pe planul $(ABC)$, deci $\\cos u = \\frac{A_{ABC}}{A_{A'B'C'}} = ${cos}$, de unde $u = ${deg}^\\circ$.`,
      ),
      noFig: true,
      verify: () => {
        const up = (px: number, py: number): P3 => [px, py, 1 + px * tg(deg)]
        const s = S / Math.cos(rad(deg))
        const want = deg === 30 ? (2 * S * Math.sqrt(3)) / 3 : deg === 45 ? S * Math.sqrt(2) : 2 * S
        return close(area(up(0, 0), up(b, 0), up(0, c)), s) && close(s, want) && close(degPP([up(0, 0), up(b, 0), up(0, c)], [[0, 0, 0], [b, 0, 0], [0, c, 0]]), deg) && close(Math.hypot(b, c), a)
      },
    }
  }
}

/** p. 181, ex. 16 */
function isoscelesProjection(rng: Rng): Made {
  for (;;) {
    const [x, y, z] = pick(rng, TRIPLES.slice(0, 4))
    const k = int(rng, 1, 3)
    const [m, h, l] = rng() < 0.5 ? [x * k, y * k, z * k] : [y * k, x * k, z * k]
    const S = m * h
    const [p, q] = pick(rng, [[1, 2], [3, 4], [2, 3], [1, 3], [3, 5], [4, 5], [1, 4], [5, 8]])
    if ((S * p) % q !== 0) continue
    const P = (S * p) / q
    return {
      text: lines(`Triunghiul $ABC$ are $AB = BC = ${l}$ cm și $AC = ${2 * m}$ cm. Proiecția triunghiului $ABC$ pe planul $\\alpha$ este triunghiul $A'B'C'$, a cărui arie este de $${P}$ cm².`, ...items([
        'Calculați aria triunghiului $ABC$.',
        'Determinați cosinusul unghiului diedru format de planul $(ABC)$ cu planul $\\alpha$.',
      ])),
      solution: lines(
        `a) Înălțimea din $B$ cade în mijlocul lui $AC$: $h = \\sqrt{${l}^2 - ${m}^2} = ${h}$ cm, deci $A_{ABC} = \\frac{${2 * m} \\cdot ${h}}{2} = ${S}$ cm².`,
        `b) $\\cos u = \\frac{A_{A'B'C'}}{A_{ABC}} = \\frac{${P}}{${S}} = ${frac(p, q)}$.`,
      ),
      noFig: true,
      verify: () => {
        const c = P / S, s = Math.sqrt(1 - c * c)
        const [A, B, C]: Tri = [[-m, 0, 0], [0, h * c, h * s], [m, 0, 0]]
        const flat = (v: P3): P3 => [v[0], v[1], 0]
        return close(dist(A, B), l) && close(area(A, B, C), S) && close(area(flat(A), flat(B), flat(C)), P) && close(cosPP([A, B, C], [flat(A), flat(B), flat(C)]), c)
      },
    }
  }
}

const twoSquares = () => plane({ A: [0, 0], B: [90, 0], C: [140, 45], D: [50, 45], N: [50, -24], M: [140, -24] }, 180, { s: 'A-B-C-D-A A-N-M-B', l: { B: 'e' } })

/** p. 181, ex. 17 */
function hingedSquares(rng: Rng): Made {
  const k = int(rng, 1, 14), phi = pick(rng, [120, 60, 90])
  // AD = k·√r; DN from the triangle ADN with angle DAN = phi
  const r = pick(rng, [1, 2, 3])
  const side = rt(k, 1, r)
  const dnTex = phi === 120 ? rt(k, 1, 3 * r) : phi === 60 ? side : rt(k, 1, 2 * r)
  const inner = (180 - phi) / 2
  const planes = Math.min(phi, 180 - phi)
  const how = phi === 120 ? `$\\cos(\\angle DAN) = \\frac{2 \\cdot AD^2 - DN^2}{2 \\cdot AD^2} = -\\frac{1}{2}$, deci $\\angle DAN = 120^\\circ$`
    : phi === 60 ? `triunghiul $ADN$ este echilateral, deci $\\angle DAN = 60^\\circ$`
    : `$AD^2 + AN^2 = DN^2$, deci $\\angle DAN = 90^\\circ$`
  return {
    text: lines(`Pătratele $ABCD$ și $ABMN$ sunt situate în plane diferite. Se știe că $AD = ${side}$ cm și $DN = ${dnTex}$ cm.`, ...items([
      `Arătați că $${ang('DNM', 'AMN')} = \\angle AND$.`,
      `Determinați $${ang('DNM', 'AMN')}$.`,
      `Determinați $${ang('DAB', 'AMN')}$.`,
    ])),
    solution: lines(
      `a) $MN \\parallel AB$, iar $AB \\perp AD$ și $AB \\perp AN$, deci $MN \\perp (ADN)$. Rezultă $MN \\perp DN$ și $MN \\perp AN$, iar $(DNM) \\cap (AMN) = MN$, deci unghiul plan este $\\angle AND$.`,
      `b) $AN = AD = ${side}$ cm; ${how}. Triunghiul $ADN$ este isoscel, deci $\\angle AND = ${inner}^\\circ$.`,
      `c) $(DAB) \\cap (AMN) = AB$, $AD \\perp AB$, $AN \\perp AB$, iar unghiul a două plane este cel mult $90^\\circ$: $${ang('DAB', 'AMN')} = ${planes}^\\circ$.`,
    ),
    fig: twoSquares(),
    verify: () => {
      const a = k * Math.sqrt(r)
      const A: P3 = [0, 0, 0], B: P3 = [a, 0, 0], D: P3 = [0, a, 0]
      const N: P3 = [0, a * Math.cos(rad(phi)), a * Math.sin(rad(phi))], M = add(N, B)
      const dn = phi === 120 ? a * Math.sqrt(3) : phi === 60 ? a : a * Math.sqrt(2)
      return close(dist(D, N), dn) && close(degPP([D, N, M], [A, M, N]), inner) && close(degPP([D, A, B], [A, M, N]), planes)
    },
  }
}

/** p. 181, ex. 18 */
function perpendicularTriangles(rng: Rng): Made {
  const k = int(rng, 1, 14), deg = pick(rng, DEGS)
  const a = 4 * k
  const dm = deg === 60 ? String(3 * k) : deg === 45 ? rt(k, 1, 3) : String(k)
  const dmNum = deg === 60 ? 3 * k : deg === 45 ? k * Math.sqrt(3) : k
  const n = deg === 60 ? 21 : deg === 45 ? 15 : 13
  return {
    text: lines(`Triunghiul echilateral $ABC$ și triunghiul isoscel $ACD$, cu $AD = CD$, sunt situate în plane perpendiculare, iar punctul $M$ este mijlocul segmentului $AC$. Știind că $AB = ${a}$ cm și $BD = ${rt(k, 1, n)}$ cm, calculați:`, ...items([
      '$d(D, (ABC))$;',
      `$${ang('ABD', 'ABC')}$.`,
    ])),
    solution: lines(
      `a) $DM \\perp AC$ și $(ACD) \\perp (ABC)$, deci $DM \\perp (ABC)$. $BM = \\frac{AB\\sqrt{3}}{2} = ${rt(2 * k, 1, 3)}$ cm, iar $DM = \\sqrt{BD^2 - BM^2} = ${dm}$ cm.`,
      `b) Fie $N$ proiecția lui $M$ pe $AB$. Atunci $MN = AM \\cdot \\sin 60^\\circ = ${rt(k, 1, 3)}$ cm și $DN \\perp AB$, deci $\\operatorname{tg}(\\angle DNM) = \\frac{DM}{MN} = ${TG[deg]}$, adică $${ang('ABD', 'ABC')} = ${deg}^\\circ$.`,
    ),
    noFig: true,
    verify: () => {
      const A: P3 = [-2 * k, 0, 0], C: P3 = [2 * k, 0, 0], B: P3 = [0, 2 * k * Math.sqrt(3), 0], D: P3 = [0, 0, dmNum]
      return close(dist(B, D), k * Math.sqrt(n)) && close(dist(A, B), a) && close(dist(A, D), dist(C, D)) && close(toPlane(D, A, B, C), dmNum) && close(degPP([A, B, D], [A, B, C]), deg)
    },
  }
}

/** p. 182, ex. 19 */
function equilateralProjection(rng: Rng): Made {
  const cases = [60, 30, 45].map((d) => {
    const k = int(rng, 1, 6)
    const root3 = rng() < 0.5
    // AB = 4k or 4k·√3
    const l2 = (root3 ? 48 : 16) * k * k
    const side = root3 ? rt(4 * k, 1, 3) : String(4 * k)
    const q = l2 / 8
    // area of the projection: l²·√3·cos(d) / 4
    const [coef, r] = d === 60 ? [q, 3] : d === 30 ? [(3 * l2) / 8, 1] : [q, 6]
    return { d, l2, side, coef, r }
  })
  return {
    text: lines(`Triunghiul echilateral $ABC$ se proiectează pe planul $\\alpha$ după triunghiul $A'B'C'$. Calculați $AB$ în fiecare dintre cazurile:`, ...items(cases.map((c) =>
      `$\\angle((ABC), \\alpha) = ${c.d}^\\circ$ și $A_{A'B'C'} = ${rt(c.coef, 1, c.r)}$ cm²`).map((t, i) => t + (i < 2 ? ';' : '.')))),
    solution: lines(`$A_{ABC} = \\frac{A_{A'B'C'}}{\\cos u}$ și $A_{ABC} = \\frac{AB^2\\sqrt{3}}{4}$.`, ...items(cases.map((c) => {
      const S = rt(c.l2, 4, 3)
      return `$A_{ABC} = ${S}$ cm², deci $AB^2 = ${c.l2}$ și $AB = ${c.side}$ cm.`
    }))),
    noFig: true,
    verify: () => cases.every((c) => {
      const l = Math.sqrt(c.l2)
      const flat = area([0, 0, 0], [l, 0, 0], [l / 2, ((l * Math.sqrt(3)) / 2) * Math.cos(rad(c.d)), 0])
      return close(flat, c.coef * Math.sqrt(c.r))
    }),
  }
}

/** p. 182, ex. 20 */
function rectangleSquare(rng: Rng): Made {
  const [x, y, z] = pick(rng, TRIPLES.slice(0, 4))
  const k = int(rng, 1, 5)
  const [p, q, r] = rng() < 0.5 ? [x * k, y * k, z * k] : [y * k, x * k, z * k]
  // ABCD with AB = p, BC = q and the square ABEF with BE = p
  const h = (p * q) / r
  const de2 = r * r * p * p + p * p * q * q
  const [rk, m] = rootParts(r * r + q * q)
  const eac = surd(p * rk, r, m)
  const cosA = surd(q, rk * m, m)
  return {
    text: lines(`Dreptunghiul $ABCD$ și pătratul $ABEF$ sunt situate în plane perpendiculare. Se știe că $AB = ${p}$ cm și $BC = ${q}$ cm.`, ...items([
      'Arătați că $AF \\perp (BCD)$.',
      'Calculați $d(E, AC)$.',
      `Calculați $\\cos(${ang('ACE', 'ABC')})$.`,
      `Calculați $\\cos(${ang('DCE', 'ABC')})$.`,
    ])),
    solution: lines(
      `a) $(ABEF) \\perp (BCD)$, intersecția lor este $AB$, iar $AF \\perp AB$ în $(ABEF)$, deci $AF \\perp (BCD)$.`,
      `b) $BE \\perp (ABC)$. Fie $BT \\perp AC$: $AC = ${r}$ cm, $BT = \\frac{AB \\cdot BC}{AC} = ${frac(p * q, r)}$ cm. Atunci $ET \\perp AC$ și $d(E, AC) = ET = \\sqrt{BE^2 + BT^2} = ${eac}$ cm.`,
      `c) Unghiul plan este $\\angle ETB$: $\\cos(\\angle ETB) = \\frac{BT}{ET} = ${cosA}$.`,
      `d) $DC \\perp (BCE)$, deci unghiul plan este $\\angle ECB$: $CE = \\sqrt{BC^2 + BE^2} = ${rt(1, 1, q * q + p * p)}$ cm, $\\cos(\\angle ECB) = \\frac{BC}{CE} = ${inv(q, 1, q * q + p * p)}$.`,
    ),
    noFig: true,
    verify: () => {
      const A: P3 = [0, 0, 0], B: P3 = [p, 0, 0], C: P3 = [p, q, 0], D: P3 = [0, q, 0], E: P3 = [p, 0, p]
      return close(toLine(E, A, C), Math.sqrt(de2) / r) && close(cosPP([A, C, E], [A, B, C]), h / (Math.sqrt(de2) / r)) && close(cosPP([D, C, E], [A, B, C]), q / Math.hypot(p, q))
    },
  }
}

/** p. 182, ex. 21 */
function foldedRectangle(rng: Rng): Made {
  const [x, y, z] = pick(rng, TRIPLES.slice(0, 3))
  const k = int(rng, 1, 6)
  const [p, q, r] = [Math.max(x, y) * k, Math.min(x, y) * k, z * k]
  const diff = p * p - q * q
  const n4 = p ** 4 + q ** 4
  const den2 = diff * diff + p * p * q * q
  const [dk, dm] = rootParts(den2)
  return {
    text: lines(`Dreptunghiul $ABCD$, în care $AB = ${p}$ cm și $BC = ${q}$ cm, se îndoaie după diagonala $AC$ până când planele $(ABC)$ și $(ACD)$ devin perpendiculare. Fie $M$ proiecția lui $B$ pe $AC$. Pentru tetraedrul $ABCD$ obținut, calculați:`, ...items([
      'distanța de la punctul $B$ la planul $(ACD)$;',
      'lungimea muchiei $BD$;',
      `$\\cos(${ang('MBD', 'ABC')})$.`,
    ])),
    solution: lines(
      `a) $AC = ${r}$ cm, $BM = \\frac{AB \\cdot BC}{AC} = ${frac(p * q, r)}$ cm; $BM \\perp AC$ și $(ABC) \\perp (ACD)$, deci $BM \\perp (ACD)$: $d(B, (ACD)) = ${frac(p * q, r)}$ cm.`,
      `b) Fie $N$ proiecția lui $D$ pe $AC$: $DN = BM$, $AM = \\frac{AB^2}{AC} = ${frac(p * p, r)}$ cm, $AN = \\frac{AD^2}{AC} = ${frac(q * q, r)}$ cm, $MN = ${frac(diff, r)}$ cm. $DN \\perp (ABC)$, deci $BD = \\sqrt{BM^2 + MN^2 + DN^2} = ${rt(1, r, n4)}$ cm.`,
      `c) $(MBD) \\cap (ABC) = MB$, $AC \\perp MB$ și $MD \\perp MB$ (teorema celor trei perpendiculare), deci unghiul plan este $\\angle DMN$: $\\cos(\\angle DMN) = \\frac{MN}{MD} = ${surd(diff, dk * dm, dm)}$.`,
    ),
    noFig: true,
    verify: () => {
      const A: P3 = [0, 0, 0], C: P3 = [r, 0, 0]
      const B: P3 = [(p * p) / r, (p * q) / r, 0]
      const M: P3 = [(p * p) / r, 0, 0]
      const D: P3 = [(q * q) / r, 0, (p * q) / r]
      return close(dist(A, B), p) && close(dist(C, B), q) && close(dist(C, D), p) && close(toPlane(B, A, C, D), (p * q) / r)
        && close(dist(B, D), Math.sqrt(n4) / r) && close(cosPP([M, B, D], [A, B, C]), diff / Math.sqrt(den2))
    },
  }
}

/** p. 182, ex. 22 */
function foldedHexagon(rng: Rng): Made {
  const a = int(rng, 2, 40)
  return {
    text: lines(`Hexagonul regulat $ABCDEF$, cu centrul $O$ și $AB = ${a}$ cm, se îndoaie după diagonala $AD$ până când patrulaterul $BCEF$ devine pătrat. Calculați:`, ...items([
      'măsura unghiului $EDC$, după îndoire;',
      'cosinusul unghiului diedru determinat de planele $(BCE)$ și $(ABC)$, după îndoire;',
      'cosinusul unghiului diedru determinat de planele $(BCE)$ și $(ADE)$, după îndoire.',
    ])),
    solution: lines(
      `a) $BCEF$ pătrat, deci $CE = BC = ${a}$ cm. Cum $DC = DE = ${a}$ cm, triunghiul $EDC$ este echilateral: $\\angle EDC = 60^\\circ$.`,
      `b) Distanțele de la $C$ și de la $E$ la $AD$ sunt $${rt(a, 2, 3)}$ cm, iar $CE = ${a}$ cm. Unghiul $u$ dintre cele două jumătăți are $\\cos u = 1 - \\frac{CE^2}{2 \\cdot CT^2} = \\frac{1}{3}$ ($T$ piciorul perpendicularei din $C$ pe $AD$). Prin simetrie, $(BCE)$ este perpendicular pe planul bisector al diedrului, deci unghiul cu $(ABC)$ este $90^\\circ - \\frac{u}{2}$, iar cosinusul lui este $\\sin\\frac{u}{2} = \\sqrt{\\frac{1 - \\cos u}{2}} = \\frac{\\sqrt{3}}{3}$.`,
      `c) La fel, prin simetrie, $\\cos(${ang('BCE', 'ADE')}) = \\frac{\\sqrt{3}}{3}$.`,
    ),
    noFig: true,
    verify: () => {
      const h = (a * Math.sqrt(3)) / 2, c = 1 / 3, half = Math.acos(c) / 2
      const up: P3 = [0, h * Math.cos(half), h * Math.sin(half)], down: P3 = [0, h * Math.cos(half), -h * Math.sin(half)]
      const x = (t: number): P3 => [t, 0, 0]
      const A = x(-a), D = x(a), B = add(x(-a / 2), up), C = add(x(a / 2), up), E = add(x(a / 2), down), F = add(x(-a / 2), down)
      return close(dist(B, F), a) && close(dist(C, E), a) && close(dist(D, C), a) && close(dist(E, C), dist(E, D))
        && close(cosPP([B, C, E], [A, B, C]), Math.sqrt(3) / 3) && close(cosPP([B, C, E], [A, D, E]), Math.sqrt(3) / 3)
    },
  }
}

type Claim = { t: string; ok: boolean; why: string; check: () => boolean }
const n3 = (a: number, b: number, c: number): P3 => [a, b, c]
const angleN = (a: P3, b: P3) => (Math.acos(Math.min(1, Math.abs(dot(a, b)) / (len(a) * len(b)))) * 180) / Math.PI
/** Normals of the planes used by the checks below. */
const SAMPLES: P3[] = [n3(1, 2, 3), n3(-2, 1, 5), n3(3, -1, 1), n3(0, 0, 1), n3(1, 0, 0), n3(2, 2, -1)]
const tilted = (deg: number): Tri => [[0, 0, 0], [4, 0, 0], [1, 3 * Math.cos(rad(deg)), 3 * Math.sin(rad(deg))]]
const flatTri = (t: Tri) => t.map((v) => [v[0], v[1], 0]) as Tri
const CLAIMS: Claim[] = [
  { t: `Dacă $\\alpha \\cap \\beta = a$, $\\gamma \\cap \\delta = b$, $\\alpha \\parallel \\gamma$ și $\\beta \\parallel \\delta$, atunci $\\angle(\\alpha, \\beta) = \\angle(\\gamma, \\delta)$.`, ok: true,
    why: 'Planele paralele au aceeași înclinare față de orice plan.', check: () => SAMPLES.every((a) => SAMPLES.every((b) => close(angleN(a, b), angleN(times(a, 2), times(b, -3))))) },
  { t: 'Dacă $\\alpha \\parallel \\beta$, atunci $\\angle(\\alpha, \\gamma) = \\angle(\\beta, \\gamma)$, oricare ar fi planul $\\gamma$.', ok: true,
    why: 'Planele paralele formează unghiuri congruente cu al treilea plan.', check: () => SAMPLES.every((a) => SAMPLES.every((g) => close(angleN(a, g), angleN(times(a, -4), g)))) },
  { t: 'Dacă proiecția triunghiului $ABC$ pe planul $\\alpha$ este un segment, atunci $(ABC) \\perp \\alpha$.', ok: true,
    why: 'Aria proiecției este $0$, deci $\\cos u = 0$ și $u = 90^\\circ$.', check: () => close(area(...flatTri(tilted(90))), 0) && !close(area(...flatTri(tilted(60))), 0) },
  { t: 'Dacă triunghiul $ABC$ are aceeași arie ca și proiecția sa pe planul $\\alpha$, atunci $(ABC) \\parallel \\alpha$.', ok: false,
    why: 'Se poate ca triunghiul să fie inclus în $\\alpha$.', check: () => close(area(...tilted(0)), area(...flatTri(tilted(0)))) && tilted(0).every((v) => v[2] === 0) },
  { t: 'Dacă unghiurile diedre formate de planele concurente $\\alpha$ și $\\beta$ au aceeași măsură, atunci $\\alpha \\perp \\beta$.', ok: true,
    why: 'Două unghiuri diedre alăturate au suma $180^\\circ$, deci dacă sunt egale au câte $90^\\circ$.', check: () => [30, 45, 60, 90].every((d) => (d === 180 - d) === (d === 90)) },
  { t: 'Dacă $\\alpha \\perp \\gamma$ și $\\beta \\perp \\gamma$, atunci $\\alpha \\parallel \\beta$.', ok: false,
    why: 'Exemplu: două fețe vecine ale unui cub sunt perpendiculare pe bază, dar nu sunt paralele.', check: () => dot(n3(1, 0, 0), n3(0, 0, 1)) === 0 && dot(n3(0, 1, 0), n3(0, 0, 1)) === 0 && len(cross(n3(1, 0, 0), n3(0, 1, 0))) > 0 },
  { t: 'Unghiul a două plane poate avea măsura de $120^\\circ$.', ok: false,
    why: 'Unghiul a două plane are cel mult $90^\\circ$.', check: () => SAMPLES.every((a) => SAMPLES.every((b) => angleN(a, b) <= 90 + 1e-9)) },
  { t: 'Dacă $\\alpha \\parallel \\beta$, atunci $\\angle(\\alpha, \\beta) = 0^\\circ$.', ok: true,
    why: 'Prin definiție, unghiul planelor paralele este $0^\\circ$.', check: () => SAMPLES.every((a) => angleN(a, times(a, 5)) < 1e-5) },
  { t: 'Dacă un triunghi este inclus într-un plan paralel cu $\\alpha$, atunci proiecția lui pe $\\alpha$ are aceeași arie.', ok: true,
    why: 'Unghiul dintre plane este $0^\\circ$, deci $\\cos u = 1$.', check: () => close(area([0, 0, 5], [4, 0, 5], [1, 3, 5]), area([0, 0, 0], [4, 0, 0], [1, 3, 0])) },
  { t: 'Aria proiecției unui poligon pe un plan poate fi mai mare decât aria poligonului.', ok: false,
    why: '$A_{proiectie} = A \\cdot \\cos u$ și $\\cos u \\le 1$.', check: () => [0, 30, 60, 89].every((d) => area(...flatTri(tilted(d))) <= area(...tilted(d)) + 1e-9) },
]

/** p. 182, ex. 23 */
function trueFalse(rng: Rng): Made {
  const chosen = shuffle(rng, CLAIMS).slice(0, 5)
  return {
    text: lines('Precizați și justificați valoarea de adevăr a propozițiilor:', ...items(chosen.map((c) => c.t))),
    solution: lines(...items(chosen.map((c) => `${c.ok ? 'Adevărat' : 'Fals'}. ${c.why}`))),
    noFig: true,
    verify: () => chosen.every((c) => c.check()),
  }
}

/** p. 182, ex. 24 */
function coneSquare(rng: Rng): Made {
  const a = 2 * int(rng, 1, 15), deg = pick(rng, DEGS)
  const cosTex = deg === 45 ? '\\frac{\\sqrt{3}}{3}' : deg === 60 ? '\\frac{\\sqrt{7}}{7}' : '\\frac{\\sqrt{15}}{5}'
  const cos = deg === 45 ? 1 / Math.sqrt(3) : deg === 60 ? 1 / Math.sqrt(7) : Math.sqrt(3 / 5)
  const R = (a * Math.SQRT2) / 2
  const h = R * tg(deg)
  const hTex = deg === 45 ? rt(a, 2, 2) : deg === 60 ? rt(a, 2, 6) : rt(a, 6, 6)
  return {
    text: lines(`Fie un con circular drept cu vârful în $V$ și punctele $A, B, C, D$ pe cercul bazei acestuia, astfel încât $ABCD$ este pătrat. Dacă $AB = ${a}$ cm și $\\angle VAC = ${deg}^\\circ$, calculați:`, ...items([
      `$${ang('VBD', 'ABC')}$;`,
      `$${ang('VBD', 'VAC')}$;`,
      `$\\cos(${ang('VAB', 'ABC')})$.`,
    ])),
    solution: lines(
      `Fie $O$ centrul bazei: $AC = ${rt(a, 1, 2)}$ cm, $AO = ${rt(a, 2, 2)}$ cm și $VO = AO \\cdot \\operatorname{tg} ${deg}^\\circ = ${hTex}$ cm.`,
      `a) $(VBD)$ conține $VO \\perp (ABC)$, deci $${ang('VBD', 'ABC')} = 90^\\circ$.`,
      `b) $(VBD) \\cap (VAC) = VO$, iar $BO \\perp VO$, $AO \\perp VO$ și $AO \\perp BO$, deci $${ang('VBD', 'VAC')} = 90^\\circ$.`,
      `c) Fie $M$ mijlocul lui $AB$: $OM = ${a / 2}$ cm, $VM = \\sqrt{VO^2 + OM^2} = ${deg === 45 ? rt(a, 2, 3) : deg === 60 ? rt(a, 2, 7) : rt(a, 6, 15)}$ cm și $\\cos(\\angle VMO) = \\frac{OM}{VM} = ${cosTex}$.`,
    ),
    noFig: true,
    verify: () => {
      const [A, B, C, D] = [on(R, 0), on(R, 90), on(R, 180), on(R, 270)]
      const V: P3 = [0, 0, h]
      return close(dist(A, B), a) && close(degPP([V, B, D], [A, B, C]), 90) && close(degPP([V, B, D], [V, A, C]), 90) && close(cosPP([V, A, B], [A, B, C]), cos)
    },
  }
}

/** p. 182, ex. 25 */
function coneDiameters(rng: Rng): Made {
  const R = int(rng, 2, 24), deg = pick(rng, DEGS)
  const cosTex = deg === 60 ? '\\frac{\\sqrt{7}}{7}' : deg === 45 ? '\\frac{\\sqrt{3}}{3}' : '\\frac{\\sqrt{15}}{5}'
  const cos = deg === 60 ? 1 / Math.sqrt(7) : deg === 45 ? 1 / Math.sqrt(3) : Math.sqrt(3 / 5)
  const hTex = deg === 60 ? rt(R, 1, 3) : deg === 45 ? String(R) : rt(R, 3, 3)
  return {
    text: lines(`Punctele $A, B, C, D$ sunt pe cercul de centru $O$ și rază $${R}$ cm al bazei unui con circular drept de vârf $V$, astfel încât $ACBD$ este pătrat și $\\angle(VA, (ABC)) = ${deg}^\\circ$, iar $M$ este mijlocul generatoarei $VA$. Determinați:`, ...items([
      `$\\cos(${ang('VBC', 'ABC')})$;`,
      `$${ang('CDM', 'VAB')}$;`,
      `$${ang('CDM', 'ABC')}$.`,
    ])),
    solution: lines(
      `$VO = R \\cdot \\operatorname{tg} ${deg}^\\circ = ${hTex}$ cm.`,
      `a) Fie $N$ mijlocul lui $BC$: $ON = ${rt(R, 2, 2)}$ cm, $VN = \\sqrt{VO^2 + ON^2} = ${deg === 45 ? rt(R, 2, 6) : deg === 60 ? rt(R, 2, 14) : rt(R, 6, 30)}$ cm și $\\cos(\\angle VNO) = \\frac{ON}{VN} = ${cosTex}$.`,
      `b) $CD \\perp AB$ și $CD \\perp VO$, deci $CD \\perp (VAB)$, iar $CD \\subset (CDM)$: unghiul este $90^\\circ$.`,
      `c) $(CDM) \\cap (ABC) = CD$, $OA \\perp CD$ și $OM \\perp CD$, deci unghiul plan este $\\angle MOA$. $OM$ este mediană în triunghiul dreptunghic $VOA$, deci $OM = MA$ și $\\angle MOA = \\angle VAO = ${deg}^\\circ$.`,
    ),
    noFig: true,
    verify: () => {
      const A = on(R, 0), C = on(R, 90), B = on(R, 180), D = on(R, 270)
      const V: P3 = [0, 0, R * tg(deg)], M = mid(V, A)
      return close(cosPP([V, B, C], [A, B, C]), cos) && close(degPP([C, D, M], [V, A, B]), 90) && close(degPP([C, D, M], [A, B, C]), deg)
    },
  }
}

/** p. 182, ex. 26 */
function cylinderTriangle(rng: Rng): Made {
  const R = 2 * int(rng, 1, 15), deg = pick(rng, DEGS)
  const tgLine = deg === 30 ? '\\frac{1}{2}' : deg === 45 ? '\\frac{\\sqrt{3}}{2}' : '\\frac{3}{2}'
  const cosTex = deg === 30 ? '\\frac{\\sqrt{3}}{2}' : deg === 45 ? '\\frac{\\sqrt{2}}{2}' : '\\frac{1}{2}'
  const hTex = deg === 30 ? rt(R, 2, 3) : deg === 45 ? frac(3 * R, 2) : rt(3 * R, 2, 3)
  const h = 1.5 * R * tg(deg)
  return {
    text: lines(`Punctele $A, B, C$ sunt pe cercul de centru $O$ și rază $${R}$ cm al uneia dintre bazele unui cilindru circular drept, astfel încât triunghiul $ABC$ este echilateral. Dacă $AA'$, $BB'$ și $CC'$ sunt generatoare ale cilindrului și $${ang("A'BC", 'ABC')} = ${deg}^\\circ$, determinați:`, ...items([
      `$${ang("ABB'", "BCC'")}$;`,
      `$\\operatorname{tg}(\\angle(A'B, (ABC)))$;`,
      `$\\cos(\\angle((ABC'), (ABC)))$.`,
    ])),
    solution: lines(
      `$AB = R\\sqrt{3} = ${rt(R, 1, 3)}$ cm; fie $M$ mijlocul lui $BC$: $AM = \\frac{3R}{2} = ${frac(3 * R, 2)}$ cm și $\\angle A'MA = ${deg}^\\circ$, deci $AA' = AM \\cdot \\operatorname{tg} ${deg}^\\circ = ${hTex}$ cm.`,
      `a) $BB'$ este muchia diedrului, $AB \\perp BB'$, $BC \\perp BB'$, deci unghiul este $\\angle ABC = 60^\\circ$.`,
      `b) $\\angle(A'B, (ABC)) = \\angle A'BA$, $\\operatorname{tg}(\\angle A'BA) = \\frac{AA'}{AB} = ${tgLine}$.`,
      `c) $CN \\perp AB$, cu $CN = AM = ${frac(3 * R, 2)}$ cm și $CC' = AA'$, deci $\\angle C'NC = ${deg}^\\circ$ și $\\cos(${ang("ABC'", 'ABC')}) = ${cosTex}$.`,
    ),
    noFig: true,
    verify: () => {
      const A = on(R, 90), B = on(R, 210), C = on(R, 330)
      const top = (p: P3) => add(p, [0, 0, h])
      return close(degPP([top(A), B, C], [A, B, C]), deg) && close(degPP([A, B, top(B)], [B, C, top(C)]), 60)
        && close(h / dist(A, B), deg === 30 ? 0.5 : deg === 45 ? Math.sqrt(3) / 2 : 1.5) && close(cosPP([A, B, top(C)], [A, B, C]), Math.cos(rad(deg)))
    },
  }
}

/** p. 182, ex. 27 */
function cylinderSquare(rng: Rng): Made {
  const k = int(rng, 1, 20), deg = pick(rng, [60, 30])
  const d = 4 * k
  const Rtex = deg === 60 ? String(2 * k) : rt(2 * k, 1, 3)
  const htex = deg === 60 ? rt(2 * k, 1, 3) : String(2 * k)
  const areaTex = deg === 60 ? String((d * d) / 4) : rt((d * d) / 4, 1, 3)
  const R = d * Math.cos(rad(deg)), h = d * Math.sin(rad(deg))
  return {
    text: lines(`$ABCD$ este un pătrat înscris în cercul de centru $O$ și rază $R$ al uneia dintre bazele unui cilindru circular drept, iar $AA'$, $BB'$, $CC'$ și $DD'$ sunt generatoare ale acestuia, cu $OA' = ${d}$ cm și $${ang("A'BD", 'ABC')} = ${deg}^\\circ$. Aflați:`, ...items([
      '$R$;',
      `$AA'$;`,
      `aria proiecției triunghiului $BC'D$ pe planul $(A'BD)$.`,
    ])),
    solution: lines(
      `$AC \\perp BD$, iar $A'O \\perp BD$, deci $\\angle A'OA = ${deg}^\\circ$.`,
      `a) $R = OA = OA' \\cdot \\cos ${deg}^\\circ = ${Rtex}$ cm.`,
      `b) $AA' = OA' \\cdot \\sin ${deg}^\\circ = ${htex}$ cm.`,
      `c) $OC' = OA' = ${d}$ cm, deci $A_{BC'D} = \\frac{BD \\cdot OC'}{2} = \\frac{${deg === 60 ? d : rt(d, 1, 3)} \\cdot ${d}}{2}$ cm². Cum $\\angle A'OC' = ${180 - 2 * deg}^\\circ$, unghiul dintre planele $(BC'D)$ și $(A'BD)$ este de $60^\\circ$, deci aria proiecției este $${areaTex}$ cm².`,
    ),
    noFig: true,
    verify: () => {
      const A = on(R, 0), B = on(R, 90), C = on(R, 180), D = on(R, 270)
      const Ap = add(A, [0, 0, h]), Cp = add(C, [0, 0, h])
      const want = deg === 60 ? (d * d) / 4 : ((d * d) / 4) * Math.sqrt(3)
      return close(len(Ap), d) && close(degPP([Ap, B, D], [A, B, C]), deg) && close(area(B, Cp, D) * cosPP([B, Cp, D], [Ap, B, D]), want)
    },
  }
}

// ================= Aprofundare =================

/** p. 183, ex. 28 */
function centreRaised(rng: Rng): Made {
  const k = int(rng, 1, 20), deg = pick(rng, DEGS)
  // half side m, height m·tg(deg)
  const m = deg === 30 ? k * Math.sqrt(3) : k
  const side = deg === 30 ? rt(2 * k, 1, 3) : String(2 * k)
  const vo = deg === 60 ? rt(k, 1, 3) : String(k)
  const half = deg === 30 ? rt(k, 1, 3) : String(k)
  const between = Math.min(180 - 2 * deg, 2 * deg)
  return {
    text: lines(`În centrul $O$ al pătratului $ABCD$ se ridică perpendiculara $OV$ pe planul pătratului. Știind că $AB = ${side}$ cm și $VO = ${vo}$ cm, calculați măsura unghiului diedru format de planele:`, ...items([
      '$(VBC)$ și $(ABC)$;', '$(VBC)$ și $(VAD)$.',
    ])),
    solution: lines(
      `a) Fie $M$ mijlocul lui $BC$: $OM = ${half}$ cm, $OM \\perp BC$, $VM \\perp BC$, deci $\\operatorname{tg}(\\angle VMO) = \\frac{VO}{OM} = ${TG[deg]}$ și unghiul este de $${deg}^\\circ$.`,
      `b) Planele se intersectează după o paralelă la $BC$ prin $V$. Fie $N$ mijlocul lui $AD$: $VM$ și $VN$ sunt perpendiculare pe ea, iar $\\angle MVN = 180^\\circ - 2 \\cdot ${deg}^\\circ = ${180 - 2 * deg}^\\circ$${180 - 2 * deg > 90 ? `. Unghiul planelor este suplementul, $${between}^\\circ$` : `, deci unghiul planelor este $${between}^\\circ$`}.`,
    ),
    noFig: true,
    verify: () => {
      const p = squarePyramid(2 * m, m * tg(deg))
      return close(degPP([p.V, p.B, p.C], [p.A, p.B, p.C]), deg) && close(degPP([p.V, p.B, p.C], [p.V, p.A, p.D]), between)
    },
  }
}

/** p. 183, ex. 29 */
function equationHeight(rng: Rng): Made {
  const n = int(rng, 2, 30), deg = pick(rng, DEGS)
  // h = (n/2)·tg(deg)
  const eq = deg === 45 ? `4x^2 - ${4 * n}x + ${n * n} = 0`
    : deg === 60 ? `4x^2 - ${rt(4 * n, 1, 3)}x + ${3 * n * n} = 0`
    : `12x^2 - ${rt(4 * n, 1, 3)}x + ${n * n} = 0`
  const sq = deg === 45 ? `(2x - ${n})^2 = 0` : deg === 60 ? `(2x - ${rt(n, 1, 3)})^2 = 0` : `(${rt(2, 1, 3)}x - ${n})^2 = 0`
  const h = deg === 45 ? frac(n, 2) : deg === 60 ? rt(n, 2, 3) : rt(n, 6, 3)
  return {
    text: `În punctul $O$ de intersecție a diagonalelor pătratului $ABCD$ de latură $${n}$ cm se ridică perpendiculara $OM$ pe planul $(ABC)$, cu $OM = h$. Determinați măsura unghiului diedru al planelor $(MBC)$ și $(ABD)$, știind că $h$ este soluția ecuației $${eq}$ (în cm).`,
    solution: lines(
      `Ecuația se scrie $${sq}$, deci $h = ${h}$.`,
      `Fie $T$ mijlocul lui $BC$: $OT = ${frac(n, 2)}$ cm, $OT \\perp BC$ și $MT \\perp BC$, iar $(ABD) = (ABC)$.`,
      `$\\operatorname{tg}(\\angle MTO) = \\frac{OM}{OT} = ${TG[deg]}$, deci unghiul este de $${deg}^\\circ$.`,
    ),
    noFig: true,
    verify: () => {
      const root = (n / 2) * tg(deg)
      const value = deg === 45 ? 4 * root * root - 4 * n * root + n * n
        : deg === 60 ? 4 * root * root - 4 * n * Math.sqrt(3) * root + 3 * n * n
        : 12 * root * root - 4 * n * Math.sqrt(3) * root + n * n
      const p = squarePyramid(n, root)
      return Math.abs(value) < 1e-6 && close(degPP([p.V, p.B, p.C], [p.A, p.B, p.D]), deg)
    },
  }
}

/** p. 183, ex. 30 */
function equidistantPoint(rng: Rng): Made {
  for (;;) {
    const [x, y, z] = pick(rng, TRIPLES.slice(0, 4))
    const k = 2 * int(rng, 1, 4)
    const [p, q, r] = rng() < 0.5 ? [x * k, y * k, z * k] : [y * k, x * k, z * k]
    const half = r / 2
    const l = int(rng, half + 1, half + 20)
    if (l > 100) continue
    const so2 = l * l - half * half
    const sm2 = so2 + (p * p) / 4
    const [sk, sm] = rootParts(sm2)
    const cosTex = surd(p, 2 * sk * sm, sm)
    return {
      text: lines(`Punctul $S$ este exterior planului dreptunghiului $ABCD$ astfel încât $SA = SB = SC = SD = ${l}$ cm. Știind că $AB = ${p}$ cm și $BC = ${q}$ cm, calculați:`, ...items([
        'distanța de la punctul $S$ la planul $(ABC)$;',
        `cosinusul unghiului diedru format de planele $(SBC)$ și $(ABC)$.`,
      ])),
      solution: lines(
        `a) Proiecția lui $S$ pe plan este centrul $O$ al dreptunghiului (este egal depărtat de vârfuri). $AC = ${r}$ cm, $AO = ${half}$ cm, deci $SO = \\sqrt{${l}^2 - ${half}^2} = ${rt(1, 1, so2)}$ cm.`,
        `b) Fie $M$ mijlocul lui $BC$: $OM = \\frac{AB}{2} = ${p / 2}$ cm, $SM = ${rt(1, 1, sm2)}$ cm, deci $\\cos(\\angle SMO) = \\frac{OM}{SM} = ${cosTex}$.`,
      ),
      noFig: true,
      verify: () => {
        const h = Math.sqrt(so2)
        const A: P3 = [-p / 2, -q / 2, 0], B: P3 = [p / 2, -q / 2, 0], C: P3 = [p / 2, q / 2, 0], D: P3 = [-p / 2, q / 2, 0], S: P3 = [0, 0, h]
        return [A, B, C, D].every((v) => close(dist(S, v), l)) && close(toPlane(S, A, B, C), h) && close(cosPP([S, B, C], [A, B, C]), p / 2 / Math.sqrt(sm2))
      },
    }
  }
}

/** p. 183, ex. 31 */
function squareRaisedFour(rng: Rng): Made {
  const m = int(rng, 2, 30), t = pick(rng, [2, 3])
  const side = 2 * m
  const os = rt(m, 1, t)
  const sin1 = t === 2 ? '\\frac{2\\sqrt{2}}{3}' : '\\frac{\\sqrt{15}}{4}'
  const cos1 = t === 2 ? '\\frac{1}{3}' : '\\frac{1}{4}'
  const cos2 = t === 2 ? '\\frac{1}{3}' : '\\frac{1}{2}'
  const d = t === 2 ? rt(m, 3, 6) : rt(m, 2, 3)
  const proj = t === 2 ? rt(m * m, 3, 3) : frac(m * m, 2)
  const sm = rt(m, 1, t + 1)
  return {
    text: lines(`În centrul $O$ al pătratului $ABCD$ se ridică perpendiculara $OS$ pe planul acestuia. Se știe că $AB = ${side}$ cm și $OS = ${os}$ cm. Calculați:`, ...items([
      'sinusul unghiului diedru format de planele $(SAB)$ și $(SAD)$;',
      'cosinusul unghiului diedru format de planele $(SAB)$ și $(SDC)$;',
      'distanța de la punctul $O$ la planul $(SBC)$;',
      'aria proiecției triunghiului $AOB$ pe planul $(SAB)$.',
    ])),
    solution: lines(
      `Fie $M$ mijlocul lui $AB$: $SM = \\sqrt{OS^2 + OM^2} = ${sm}$ cm.`,
      `a) Muchia este $SA$. Perpendicularele din $B$ și $D$ pe $SA$ au același picior $T$, iar $BD = ${rt(side, 1, 2)}$ cm. Cum $SA = ${rt(m, 1, t + 2)}$ cm și $BT = \\frac{AB \\cdot SM}{SA} = ${rt(2 * m, t + 2, (t + 1) * (t + 2))}$ cm, cu teorema cosinusului în $BTD$ se obține $\\cos = -${cos1}$, iar unghiul planelor are $\\sin = ${sin1}$.`,
      `b) Planele se intersectează după o paralelă la $AB$ prin $S$; fie $N$ mijlocul lui $CD$: unghiul este $\\angle MSN$, cu $SM = SN = ${sm}$ cm și $MN = ${side}$ cm, deci $\\cos = ${cos2}$.`,
      `c) $d(O, (SBC)) = \\frac{OM \\cdot OS}{SM} = ${d}$ cm.`,
      `d) $\\cos(${ang('AOB', 'SAB')}) = \\frac{OM}{SM}$ și $A_{AOB} = ${m * m}$ cm², deci aria proiecției este $${proj}$ cm².`,
    ),
    noFig: true,
    verify: () => {
      const p = squarePyramid(side, m * Math.sqrt(t))
      const s1 = t === 2 ? (2 * Math.SQRT2) / 3 : Math.sqrt(15) / 4
      const dWant = t === 2 ? (m * Math.sqrt(6)) / 3 : (m * Math.sqrt(3)) / 2
      const pWant = t === 2 ? (m * m * Math.sqrt(3)) / 3 : (m * m) / 2
      return close(Math.sin(Math.acos(cosPP([p.V, p.A, p.B], [p.V, p.A, p.D]))), s1) && close(cosPP([p.V, p.A, p.B], [p.V, p.D, p.C]), t === 2 ? 1 / 3 : 1 / 2)
        && close(toPlane(p.O, p.V, p.B, p.C), dWant) && close(area(p.A, p.O, p.B) * cosPP([p.A, p.O, p.B], [p.V, p.A, p.B]), pWant)
    },
  }
}

/** p. 183, ex. 32 */
function cylinderTwoPlanes(rng: Rng): Made {
  const R = 2 * int(rng, 1, 18), deg = pick(rng, [60, 90])
  const h = deg === 60 ? R * Math.sqrt(3) : R
  const hTex = deg === 60 ? rt(R, 1, 3) : String(R)
  const dTex = deg === 60 ? rt(R, 2, 3) : rt(R, 2, 2)
  const dNum = deg === 60 ? (R * Math.sqrt(3)) / 2 : (R * Math.SQRT2) / 2
  return {
    text: lines(`Fie generatoarele $AA'$, $BB'$, $CC'$ și $DD'$ ale unui cilindru circular drept, astfel încât $ABCD$ este un pătrat înscris în cercul de centru $O$ și rază $${R}$ cm al uneia dintre bazele cilindrului, iar $${ang("A'BD", "C'BD")} = ${deg}^\\circ$${deg === 60 ? ` și $AA' > ${R}$ cm` : ''}. Fie $O'$ centrul celeilalte baze.`, ...items([
      `Calculați $AA'$.`,
      `Arătați că $(A'BD) \\parallel (CB'D')$.`,
      `Calculați $d((A'BD), (CB'D'))$.`,
    ])),
    solution: lines(
      `a) $BD \\perp AC$ și $BD \\perp AA'$, deci unghiul plan al planelor $(A'BD)$ și $(C'BD)$ este format de $OA'$ și $OC'$, iar $OA' = OC'$. ${deg === 60 ? `Din $AA' > R$ rezultă $\\angle A'OC' = 60^\\circ$, deci $\\operatorname{tg}(\\angle AA'O) = \\frac{AO}{AA'} = \\operatorname{tg}30^\\circ$` : `$\\angle A'OC' = 90^\\circ$, deci triunghiul $AOA'$ este isoscel`} și $AA' = ${hTex}$ cm.`,
      `b) $A'BCD'$ este paralelogram, deci $A'B \\parallel D'C$; cum $BD \\parallel B'D'$, planele $(A'BD)$ și $(CB'D')$ au două perechi de drepte concurente paralele, deci sunt paralele.`,
      `c) Distanța este cea de la $O'$ la dreapta $A'O$ (în planul $(ACC')$): $d = \\frac{A'O' \\cdot OO'}{A'O} = ${dTex}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A = on(R, 0), B = on(R, 90), C = on(R, 180), D = on(R, 270)
      const top = (p: P3) => add(p, [0, 0, h])
      return close(degPP([top(A), B, D], [top(C), B, D]), deg) && close(cosPP([top(A), B, D], [C, top(B), top(D)]), 1)
        && close(toPlane(C, top(A), B, D), dNum) && close(toPlane(top(B), top(A), B, D), dNum)
    },
  }
}

export const KINDS: Kind8[] = [{
  id: 'viii-cm-diedral', label: 'Unghi diedru. Unghiul a două plane', topic: 'Geometrie', forms: {
    1: [cube, cuboid, squarePrism, triPrismAngles, triPrismHeight, pyramidFace, triPyramidFace, frustum, projectionAngle, greatPyramid],
    2: [regularPyramidDistance, rightTriangleProjection, sideParallelProjection, raisedTriangle, isoscelesProjection, hingedSquares, perpendicularTriangles, equilateralProjection,
      rectangleSquare, foldedRectangle, foldedHexagon, trueFalse, coneSquare, coneDiameters, cylinderTriangle, cylinderSquare],
    3: [centreRaised, equationHeight, equidistantPoint, squareRaisedFour, cylinderTwoPlanes],
  },
}]
