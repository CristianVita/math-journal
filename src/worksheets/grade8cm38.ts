// Clubul matematicienilor VIII, part II: lesson II.6 (frustum of a regular pyramid), pp. 102–105, and II.7 (right
// circular cylinder), pp. 109–112; answers on pp. 145–146. Exersare = level 1, Consolidare = 2, Aprofundare = 3.
// No problem here has a figure in the book (II.7 ex. 6 has a table, given as Markdown).
// Skipped: "șapte stele" (II.6 24–28, II.7 30–34). Same as older forms: II.6 17 (hexPyrMidCut), II.7 8 (cylinderFromV),
// 11 (cylinderSquareSection), 23 (cylinderVAl). II.6 19 is the form of ex. 7.
// Book: II.6 21 b) prints the volume of the frustum (9750) instead of the pyramid's (10125); II.7 22 has impossible
// data (mean of R and g 10 with total area 1200π gives R = 30, g = −10).
import { frac, int, pick, root, rootParts, surd, type Rng } from './tex'
import type { Made } from './generators'
import { lines, show, type Kind8 } from './alg8'

// ---------- numbers ----------
interface Val { t: string; v: number }
/** c·√rad / den, simplified. */
const R = (c: number, rad = 1, den = 1): Val => {
  const [k, m] = rootParts(rad)
  return { t: surd(c * k, den, m), v: (c * Math.sqrt(rad)) / den }
}
const rv = (n: number): Val => R(1, n)
const close = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))
const neat = (n: number, max = 15) => n > 0 && rootParts(n)[1] <= max
const L_ = 'abcdefgh'
const items = (l: string[]) => l.map((t, i) => `${L_[i]}) ${t}${i === l.length - 1 ? '.' : ';'}`)
/** A coefficient times π: π, 12π, \frac{3}{2}\pi, 5\sqrt{3}\pi. */
const piT = (c: string) => (c === '1' ? '\\pi' : `${c}\\pi`)
const pi = (n: number, q = 1) => piT(frac(n, q))
/** [leg, leg, hypotenuse], in both orders of the legs. */
const TRIPLES: [number, number, number][] = []
for (let a = 1; a <= 40; a++) for (let b = 1; b <= 40; b++) {
  const c = Math.sqrt(a * a + b * b)
  if (Number.isInteger(c)) TRIPLES.push([a, b, c])
}
/** All the tuples in the ranges that pass the test. */
const tuples = (ranges: [number, number][], ok: (v: number[]) => boolean) => {
  let out: number[][] = [[]]
  for (const [lo, hi] of ranges) out = out.flatMap((t) => Array.from({ length: hi - lo + 1 }, (_, i) => [...t, lo + i]))
  return out.filter(ok)
}

// ---------- the frustum in coordinates, for the checks ----------
type P = [number, number, number]
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: P, b: P): P => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = (a: P) => Math.sqrt(dot(a, a))
const dist = (a: P, b: P) => len(sub(a, b))
const tri = (a: P, b: P, c: P) => len(cross(sub(b, a), sub(c, a))) / 2
const tetra = (o: P, a: P, b: P, c: P) => Math.abs(dot(sub(a, o), cross(sub(b, o), sub(c, o)))) / 6
/** The regular frustum with n sides, bases of sides L and l, height h: everything measured on its vertices. */
function body(n: number, L: number, l: number, h: number) {
  const ring = (side: number, z: number): P[] => {
    const r = side / (2 * Math.sin(Math.PI / n))
    return Array.from({ length: n }, (_, i) => [r * Math.cos((2 * Math.PI * i) / n), r * Math.sin((2 * Math.PI * i) / n), z])
  }
  const a = ring(L, 0), b = ring(l, h)
  const next = (i: number) => (i + 1) % n
  const area = (p: P[]) => p.reduce((s, _, i) => s + tri([0, 0, p[0][2]], p[i], p[next(i)]), 0)
  const o: P = [0, 0, h / 2], down: P = [0, 0, 0], up: P = [0, 0, h]
  let V = 0, Al = 0
  for (let i = 0; i < n; i++) {
    const j = next(i)
    Al += tri(a[i], a[j], b[j]) + tri(a[i], b[j], b[i])
    V += tetra(o, a[i], a[j], b[j]) + tetra(o, a[i], b[j], b[i]) + tetra(o, down, a[i], a[j]) + tetra(o, up, b[i], b[j])
  }
  // the edge AA' goes on up to the axis, at the apex of the pyramid
  const apex: P = [0, 0, (h * a[0][0]) / (a[0][0] - b[0][0])]
  const Vp = a.reduce((s, _, i) => s + tetra(down, a[i], a[next(i)], apex), 0)
  const AlP = a.reduce((s, _, i) => s + tri(apex, a[i], a[next(i)]), 0)
  const mA = mid(a[0], a[1]), mB = mid(b[0], b[1])
  const deg = (run: number) => (Math.atan2(h, run) * 180) / Math.PI
  return {
    V, Al, Vp, AlP, AB: area(a), Ab: area(b), at: dist(mA, mB), m: dist(a[0], b[0]),
    face: deg(Math.hypot(mA[0], mA[1]) - Math.hypot(mB[0], mB[1])), edge: deg(a[0][0] - b[0][0]),
    diag: dist(a[0], b[Math.floor(n / 2)]), apB: Math.hypot(mA[0], mA[1]), apb: Math.hypot(mB[0], mB[1]), rb: b[0][0],
  }
}
const all = (pairs: [number, number][]) => pairs.every(([a, b]) => close(a, b))
const S3 = Math.sqrt(3)

// ---------- II.6, Exersare ----------

/** p. 103, ex. 1 */
export function cmFrustumQuadAt(rng: Rng): Made {
  const [d, h, at] = pick(rng, TRIPLES)
  const l = int(rng, 2, 30), L = l + 2 * d
  const Al = 2 * (L + l) * at, V = R(h * (L * L + l * l + L * l), 1, 3), m = rv(h * h + 2 * d * d)
  return {
    text: lines(`Într-un trunchi de piramidă patrulateră regulată se cunosc $L = ${L}$ cm, $l = ${l}$ cm și apotema $a_t = ${at}$ cm. Calculați:`, ...items(['aria laterală', 'înălțimea', 'volumul', 'muchia laterală'])),
    solution: lines(
      `a) $\\mathcal{A}_l = \\frac{(P_B + P_b) \\cdot a_t}{2} = \\frac{(${4 * L} + ${4 * l}) \\cdot ${at}}{2} = ${Al}$ cm².`,
      `b) $h^2 = a_t^2 - (a_B - a_b)^2 = ${at * at} - ${d * d} = ${h * h}$, deci $h = ${h}$ cm.`,
      `c) $V = \\frac{h}{3}\\left(\\mathcal{A}_B + \\mathcal{A}_b + \\sqrt{\\mathcal{A}_B \\cdot \\mathcal{A}_b}\\right) = \\frac{${h}}{3}(${L * L} + ${l * l} + ${L * l}) = ${V.t}$ cm³.`,
      `d) Diferența razelor cercurilor circumscrise bazelor este $${surd(d, 1, 2)}$ cm, deci $m = \\sqrt{${h * h} + ${2 * d * d}} = ${m.t}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const b = body(4, L, l, h)
      return all([[b.at, at], [b.Al, Al], [b.V, V.v], [b.m, m.v]])
    },
  }
}

const TRI_H = tuples([[1, 8], [1, 8], [2, 20]], ([q, d, h]) => q <= 8 && neat(h * h + d * d) && neat(h * h + 4 * d * d, 60))

/** p. 103, ex. 2 */
export function cmFrustumTriH(rng: Rng): Made {
  const [q, d, h] = pick(rng, TRI_H), p = q + d
  const L = R(2 * p, 3), l = R(2 * q, 3)
  const V = R(h * (p * p + q * q + p * q), 3), at = rv(h * h + d * d), Al = R(3 * (p + q), 3 * (h * h + d * d)), m = rv(h * h + 4 * d * d)
  return {
    text: lines(`Un trunchi de piramidă triunghiulară regulată are $L = ${L.t}$ cm, $l = ${l.t}$ cm și $h = ${h}$ cm. Calculați:`, ...items(['volumul', 'apotema trunchiului', 'aria laterală', 'muchia laterală'])),
    solution: lines(
      `a) $\\mathcal{A}_B = \\frac{L^2\\sqrt{3}}{4} = ${surd(3 * p * p, 1, 3)}$ cm², $\\mathcal{A}_b = ${surd(3 * q * q, 1, 3)}$ cm², deci $V = \\frac{h}{3}\\left(\\mathcal{A}_B + \\mathcal{A}_b + \\sqrt{\\mathcal{A}_B \\cdot \\mathcal{A}_b}\\right) = ${V.t}$ cm³.`,
      `b) $a_B = \\frac{L\\sqrt{3}}{6} = ${p}$ cm, $a_b = ${q}$ cm, deci $a_t = \\sqrt{h^2 + (a_B - a_b)^2} = \\sqrt{${h * h} + ${d * d}} = ${at.t}$ cm.`,
      `c) $\\mathcal{A}_l = \\frac{(3L + 3l) \\cdot a_t}{2} = ${Al.t}$ cm².`,
      `d) Razele cercurilor circumscrise bazelor sunt $${2 * p}$ cm și $${2 * q}$ cm, deci $m = \\sqrt{${h * h} + ${4 * d * d}} = ${m.t}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const b = body(3, L.v, l.v, h)
      return all([[b.V, V.v], [b.at, at.v], [b.Al, Al.v], [b.m, m.v]])
    },
  }
}

/** p. 103, ex. 3 */
export function cmFrustumHexM(rng: Rng): Made {
  const [x, h, m] = pick(rng, TRIPLES)
  const l = int(rng, 2, 24), L = l + x
  const AB = R(3 * L * L, 3, 2), Ab = R(3 * l * l, 3, 2), V = R(h * (L * L + l * l + L * l), 3, 2)
  return {
    text: lines(`Un trunchi de piramidă hexagonală regulată are $L = ${L}$ cm, muchia laterală $m = ${m}$ cm și $h = ${h}$ cm. Calculați:`, ...items(['aria bazei mari', 'latura bazei mici $l$', 'aria bazei mici', 'volumul'])),
    solution: lines(
      `a) $\\mathcal{A}_B = \\frac{3L^2\\sqrt{3}}{2} = ${AB.t}$ cm².`,
      `b) La hexagonul regulat raza cercului circumscris este egală cu latura, deci $(L - l)^2 = m^2 - h^2 = ${m * m} - ${h * h} = ${x * x}$ și $l = ${L} - ${x} = ${l}$ cm.`,
      `c) $\\mathcal{A}_b = \\frac{3l^2\\sqrt{3}}{2} = ${Ab.t}$ cm².`,
      `d) $V = \\frac{h}{3}\\left(\\mathcal{A}_B + \\mathcal{A}_b + \\sqrt{\\mathcal{A}_B \\cdot \\mathcal{A}_b}\\right) = ${V.t}$ cm³.`,
    ),
    noFig: true,
    verify: () => {
      const b = body(6, L, l, h)
      return all([[b.m, m], [b.AB, AB.v], [b.Ab, Ab.v], [b.V, V.v]])
    },
  }
}

/** p. 103, ex. 4 */
export function cmFrustumQuadH(rng: Rng): Made {
  const [d, h, at] = pick(rng, TRIPLES)
  const l = int(rng, 2, 30), L = l + 2 * d
  const V = R(h * (L * L + l * l + L * l), 1, 3), Al = 2 * (L + l) * at, At = Al + L * L + l * l
  return {
    text: lines(`Un trunchi de piramidă patrulateră regulată are $L = ${L}$ cm, $l = ${l}$ cm și $h = ${h}$ cm. Calculați:`, ...items(['volumul', 'apotema trunchiului', 'aria laterală', 'aria totală'])),
    solution: lines(
      `a) $V = \\frac{h}{3}(L^2 + l^2 + L \\cdot l) = \\frac{${h}}{3}(${L * L} + ${l * l} + ${L * l}) = ${V.t}$ cm³.`,
      `b) $a_t = \\sqrt{h^2 + (a_B - a_b)^2} = \\sqrt{${h * h} + ${d * d}} = ${at}$ cm.`,
      `c) $\\mathcal{A}_l = \\frac{(4L + 4l) \\cdot a_t}{2} = ${Al}$ cm².`,
      `d) $\\mathcal{A}_t = \\mathcal{A}_l + \\mathcal{A}_B + \\mathcal{A}_b = ${Al} + ${L * L} + ${l * l} = ${At}$ cm².`,
    ),
    noFig: true,
    verify: () => {
      const b = body(4, L, l, h)
      return all([[b.V, V.v], [b.at, at], [b.Al, Al], [b.Al + b.AB + b.Ab, At]])
    },
  }
}

const TRI_AT = tuples([[2, 10], [1, 8], [2, 20]], ([q, d, h]) => q <= 10 && neat(h * h + d * d, 30))

/** p. 103, ex. 5 */
export function cmFrustumTriAt(rng: Rng): Made {
  const [q, d, h] = pick(rng, TRI_AT), p = q + d
  const L = R(2 * p, 3), at = rv(h * h + d * d)
  const AB = R(3 * p * p, 3), Ab = R(3 * q * q, 3), V = R(h * (p * p + q * q + p * q), 3)
  return {
    text: lines(`Un trunchi de piramidă triunghiulară regulată are $L = ${L.t}$ cm, $h = ${h}$ cm și $a_t = ${at.t}$ cm. Calculați:`, ...items(['aria bazei mari', 'apotema bazei mici', 'aria bazei mici', 'volumul'])),
    solution: lines(
      `a) $\\mathcal{A}_B = \\frac{L^2\\sqrt{3}}{4} = ${AB.t}$ cm².`,
      `b) $a_B = \\frac{L\\sqrt{3}}{6} = ${p}$ cm și $(a_B - a_b)^2 = a_t^2 - h^2 = ${d * d}$, deci $a_b = ${p} - ${d} = ${q}$ cm.`,
      `c) $l = 2\\sqrt{3} \\cdot a_b = ${surd(2 * q, 1, 3)}$ cm, deci $\\mathcal{A}_b = ${Ab.t}$ cm².`,
      `d) $V = \\frac{h}{3}\\left(\\mathcal{A}_B + \\mathcal{A}_b + \\sqrt{\\mathcal{A}_B \\cdot \\mathcal{A}_b}\\right) = ${V.t}$ cm³.`,
    ),
    noFig: true,
    verify: () => {
      const b = body(3, L.v, 2 * q * S3, h)
      return all([[b.at, at.v], [b.AB, AB.v], [b.apb, q], [b.Ab, Ab.v], [b.V, V.v]])
    },
  }
}

/** [angle, coefficient and radical of h, the same for a_t], both for half of the difference of the sides equal to 1. */
const HEX_ANGLE: [number, number, number, number, number][] = [[30, 1, 1, 2, 1], [45, 1, 3, 1, 6], [60, 3, 1, 2, 3]]

/** p. 103, ex. 6 */
export function cmFrustumHexAngle(rng: Rng): Made {
  const [deg, hc, hr, ac, ar] = pick(rng, HEX_ANGLE)
  const k = int(rng, 1, 8), l = int(rng, 1, 20), L = l + 2 * k
  const h = R(hc * k, hr), at = R(ac * k, ar), S = L * L + l * l + L * l
  const V = R(hc * k * S, 3 * hr, 2), Al = R(3 * (L + l) * ac * k, ar)
  return {
    text: lines(`Un trunchi de piramidă hexagonală regulată $ABCDEFA'B'C'D'E'F'$ are $L = AB = ${L}$ cm, $l = A'B' = ${l}$ cm și $h = ${h.t}$ cm. Calculați:`, ...items(['volumul', 'apotema trunchiului', 'aria laterală', "$\\angle((ABB'), (ABC))$"])),
    solution: lines(
      `a) $V = \\frac{h\\sqrt{3}}{2}(L^2 + l^2 + L \\cdot l) = ${V.t}$ cm³.`,
      `b) $a_B - a_b = \\frac{(L - l)\\sqrt{3}}{2} = ${surd(k, 1, 3)}$ cm, deci $a_t = \\sqrt{h^2 + (a_B - a_b)^2} = ${at.t}$ cm.`,
      `c) $\\mathcal{A}_l = \\frac{(6L + 6l) \\cdot a_t}{2} = ${Al.t}$ cm².`,
      `d) Unghiul este cel dintre apotema trunchiului și apotema bazei mari: $\\operatorname{tg} u = \\frac{h}{a_B - a_b}$, deci $u = ${deg}^\\circ$.`,
    ),
    noFig: true,
    verify: () => {
      const b = body(6, L, l, h.v)
      return all([[b.V, V.v], [b.at, at.v], [b.Al, Al.v], [b.face, deg]])
    },
  }
}

const DIAG = tuples([[2, 12], [1, 11], [1, 15], [1, 3]], ([a, b, c, r]) => b < a && (r === 1 || c <= 8) && r !== 0 && neat(c * c * r + (a - b) * (a - b), 60) && neat(2 * (a + b) * (a + b) + c * c * r, 250))

/** p. 103, ex. 7 and p. 104, ex. 19 */
export function cmFrustumQuadDiag(rng: Rng): Made {
  const [a, b, c, r] = pick(rng, DIAG)
  const L = 2 * a, l = 2 * b, h = R(c, r), h2 = c * c * r, S = L * L + l * l + L * l
  const d = rv(2 * (a + b) * (a + b) + h2), at = rv(h2 + (a - b) * (a - b))
  const V = R(c * S, r, 3), Al = R(2 * (L + l), h2 + (a - b) * (a - b))
  return {
    text: lines(`Un trunchi de piramidă patrulateră regulată $ABCDA'B'C'D'$ are $L = AB = ${L}$ cm, $l = A'B' = ${l}$ cm și diagonala $AC' = ${d.t}$ cm. Calculați:`, ...items(['înălțimea', 'volumul', 'apotema trunchiului', 'aria laterală'])),
    solution: lines(
      `a) În trapezul isoscel $ACC'A'$, proiecția lui $AC'$ pe $AC$ are lungimea $\\frac{AC + A'C'}{2} = ${surd(a + b, 1, 2)}$ cm, deci $h = \\sqrt{AC'^2 - ${2 * (a + b) * (a + b)}} = ${h.t}$ cm.`,
      `b) $V = \\frac{h}{3}(L^2 + l^2 + L \\cdot l) = ${V.t}$ cm³.`,
      `c) $a_t = \\sqrt{h^2 + (a_B - a_b)^2} = \\sqrt{${h2} + ${(a - b) * (a - b)}} = ${at.t}$ cm.`,
      `d) $\\mathcal{A}_l = \\frac{(4L + 4l) \\cdot a_t}{2} = ${Al.t}$ cm².`,
    ),
    noFig: true,
    verify: () => {
      const s = body(4, L, l, h.v)
      return all([[s.diag, d.v], [s.V, V.v], [s.at, at.v], [s.Al, Al.v]])
    },
  }
}

const APOTHEMS = tuples([[1, 8], [1, 4], [1, 12]], ([, d, h]) => neat(h * h + 3 * d * d, 50))

/** p. 103, ex. 8 */
export function cmFrustumTriApothems(rng: Rng): Made {
  const [q, d, h] = pick(rng, APOTHEMS), p = q + d
  const L = 6 * p, l = 6 * q, t2 = h * h + 3 * d * d
  const at = rv(t2), Al = R(9 * (p + q), t2), V = R(3 * h * (p * p + q * q + p * q), 3)
  return {
    text: lines(`Un trunchi de piramidă triunghiulară regulată $ABCA'B'C'$ are $a_b = ${surd(q, 1, 3)}$ cm, $a_B = ${surd(p, 1, 3)}$ cm și $a_t = ${at.t}$ cm. Calculați:`, ...items(['latura bazei mici $l$', 'latura bazei mari $L$', 'aria laterală', 'volumul'])),
    solution: lines(
      `a) La triunghiul echilateral $a = \\frac{l\\sqrt{3}}{6}$, deci $l = 2\\sqrt{3} \\cdot a_b = ${l}$ cm.`,
      `b) $L = 2\\sqrt{3} \\cdot a_B = ${L}$ cm.`,
      `c) $\\mathcal{A}_l = \\frac{(3L + 3l) \\cdot a_t}{2} = ${Al.t}$ cm².`,
      `d) $h = \\sqrt{a_t^2 - (a_B - a_b)^2} = \\sqrt{${t2} - ${3 * d * d}} = ${h}$ cm, deci $V = \\frac{h\\sqrt{3}}{12}(L^2 + l^2 + L \\cdot l) = ${V.t}$ cm³.`,
    ),
    noFig: true,
    verify: () => {
      const s = body(3, L, l, h)
      return all([[s.apb, q * S3], [s.apB, p * S3], [s.at, at.v], [s.Al, Al.v], [s.V, V.v]])
    },
  }
}

/** p. 103, ex. 9 */
export function cmFrustumHexApex(rng: Rng): Made {
  const [x, h, m] = pick(rng, TRIPLES)
  const l = x * int(rng, 1, 3), L = l + x
  const V = R(h * (L * L + l * l + L * l), 3, 2), H = frac(h * L, x), Vp = R(h * L * L * L, 3, 2 * x)
  return {
    text: lines(`Un trunchi de piramidă hexagonală regulată $ABCDEFA'B'C'D'E'F'$ are $L = AB = ${L}$ cm, $l = A'B' = ${l}$ cm și $m = AA' = ${m}$ cm. Calculați:`, ...items(['înălțimea', 'volumul', 'volumul $V_P$ al piramidei din care provine trunchiul'])),
    solution: lines(
      `a) $h = \\sqrt{m^2 - (L - l)^2} = \\sqrt{${m * m} - ${x * x}} = ${h}$ cm.`,
      `b) $V = \\frac{h\\sqrt{3}}{2}(L^2 + l^2 + L \\cdot l) = ${V.t}$ cm³.`,
      `c) Din asemănare, $\\frac{H - h}{H} = \\frac{l}{L}$, deci înălțimea piramidei este $H = ${H}$ cm și $V_P = \\frac{1}{3} \\cdot \\frac{3L^2\\sqrt{3}}{2} \\cdot H = ${Vp.t}$ cm³.`,
    ),
    noFig: true,
    verify: () => {
      const s = body(6, L, l, h)
      return all([[s.m, m], [s.V, V.v], [s.Vp, Vp.v]])
    },
  }
}

/** p. 103, ex. 10 */
export function cmFrustumQuadEdge60(rng: Rng): Made {
  const k = int(rng, 1, 8), t = int(rng, 1, 24), s = t + 2 * k
  const L = R(s, 6), l = R(t, 6), h = 6 * k, at = R(k, 42), Al = R(12 * k * (s + t), 7), V = 12 * k * (s * s + s * t + t * t)
  return {
    text: lines(`Un trunchi de piramidă patrulateră regulată are $L = ${L.t}$ cm, $l = ${l.t}$ cm, iar muchia laterală formează cu planul bazei un unghi de $60^\\circ$. Calculați:`, ...items(['înălțimea', 'apotema trunchiului', 'aria laterală', 'volumul'])),
    solution: lines(
      `a) Diferența razelor cercurilor circumscrise bazelor este $\\frac{(L - l)\\sqrt{2}}{2} = ${surd(2 * k, 1, 3)}$ cm, deci $h = ${surd(2 * k, 1, 3)} \\cdot \\operatorname{tg} 60^\\circ = ${h}$ cm.`,
      `b) $a_B - a_b = \\frac{L - l}{2} = ${surd(k, 1, 6)}$ cm, deci $a_t = \\sqrt{${h * h} + ${6 * k * k}} = ${at.t}$ cm.`,
      `c) $\\mathcal{A}_l = \\frac{(4L + 4l) \\cdot a_t}{2} = ${Al.t}$ cm².`,
      `d) $V = \\frac{h}{3}(L^2 + l^2 + L \\cdot l) = ${V}$ cm³.`,
    ),
    noFig: true,
    verify: () => {
      const b = body(4, L.v, l.v, h)
      return all([[b.edge, 60], [b.at, at.v], [b.Al, Al.v], [b.V, V]])
    },
  }
}

/** p. 103, ex. 11 */
export function cmFrustumTriFace(rng: Rng): Made {
  const [deg, hc, hr, ac, ar] = pick(rng, HEX_ANGLE)
  const k = int(rng, 1, 6), l = int(rng, 2, 20), L = l + 6 * k
  const h = R(hc * k, hr), at = R(ac * k, ar), S = L * L + l * l + L * l
  const V = R(hc * k * S, 3 * hr, 12), Al = R(3 * (L + l) * ac * k, ar, 2)
  return {
    text: lines(`Un trunchi de piramidă triunghiulară regulată $ABCA'B'C'$ are $AB = L = ${L}$ cm, $A'B' = ${l}$ cm și $h = ${h.t}$ cm. Calculați:`, ...items(['volumul', 'apotema trunchiului', 'aria laterală', "$\\angle((ABB'), (ABC))$"])),
    solution: lines(
      `a) $V = \\frac{h\\sqrt{3}}{12}(L^2 + l^2 + L \\cdot l) = ${V.t}$ cm³.`,
      `b) $a_B - a_b = \\frac{(L - l)\\sqrt{3}}{6} = ${surd(k, 1, 3)}$ cm, deci $a_t = \\sqrt{h^2 + (a_B - a_b)^2} = ${at.t}$ cm.`,
      `c) $\\mathcal{A}_l = \\frac{(3L + 3l) \\cdot a_t}{2} = ${Al.t}$ cm².`,
      `d) $\\operatorname{tg} u = \\frac{h}{a_B - a_b}$, deci $u = ${deg}^\\circ$.`,
    ),
    noFig: true,
    verify: () => {
      const b = body(3, L, l, h.v)
      return all([[b.V, V.v], [b.at, at.v], [b.Al, Al.v], [b.face, deg]])
    },
  }
}

// ---------- II.6, Consolidare ----------

/** p. 103, ex. 12 */
export function cmFrustumFromAreas(rng: Rng): Made {
  const [d, h, at] = pick(rng, TRIPLES)
  const l = int(rng, 2, 30), L = l + 2 * d
  const Al = 2 * (L + l) * at, At = Al + L * L + l * l, V = R(h * (L * L + l * l + L * l), 1, 3)
  return {
    text: lines(`Un trunchi de piramidă patrulateră regulată are $\\mathcal{A}_B = ${L * L}$ cm², $\\mathcal{A}_b = ${l * l}$ cm² și $\\mathcal{A}_l = ${Al}$ cm². Calculați:`, ...items(['aria totală', 'apotema trunchiului', 'înălțimea', 'volumul'])),
    solution: lines(
      `a) $\\mathcal{A}_t = \\mathcal{A}_l + \\mathcal{A}_B + \\mathcal{A}_b = ${At}$ cm².`,
      `b) $L = ${L}$ cm, $l = ${l}$ cm și din $${Al} = \\frac{(${4 * L} + ${4 * l}) \\cdot a_t}{2}$ rezultă $a_t = ${at}$ cm.`,
      `c) $h = \\sqrt{a_t^2 - (a_B - a_b)^2} = \\sqrt{${at * at} - ${d * d}} = ${h}$ cm.`,
      `d) $V = \\frac{h}{3}\\left(\\mathcal{A}_B + \\mathcal{A}_b + \\sqrt{\\mathcal{A}_B \\cdot \\mathcal{A}_b}\\right) = ${V.t}$ cm³.`,
    ),
    noFig: true,
    verify: () => {
      const b = body(4, L, l, h)
      return all([[b.AB, L * L], [b.Ab, l * l], [b.Al, Al], [b.Al + b.AB + b.Ab, At], [b.at, at], [b.V, V.v]])
    },
  }
}

/** [angle, h for a − b = 1: coefficient, radical, denominator, the same for a_t] */
const EDGE: [number, number, number, number, number, number, number][] = [[30, 2, 3, 3, 1, 21, 3], [45, 2, 1, 1, 1, 5, 1], [60, 2, 3, 1, 1, 13, 1]]

/** p. 104, ex. 13 */
export function cmFrustumTriFromV(rng: Rng): Made {
  const [deg, hc, hr, hq, ac, ar, aq] = pick(rng, EDGE)
  const b = int(rng, 1, 8), d = int(rng, 1, 6) * (deg === 30 ? 3 : 1), a = b + d
  const h = R(hc * d, hr, hq), at = R(ac * d, ar, aq), S = a * a + b * b + a * b
  const V = R(hc * d * S, 3 * hr, hq), Al = R(3 * (a + b) * ac * d, 3 * ar, aq)
  const L = R(2 * a, 3), l = R(2 * b, 3)
  return {
    text: lines(`Un trunchi de piramidă triunghiulară regulată $ABCA'B'C'$ are $V = ${V.t}$ cm³, $L = ${L.t}$ cm și $l = ${l.t}$ cm. Calculați:`, ...items(['înălțimea', 'apotema trunchiului', 'aria laterală', "$\\angle(AA', (ABC))$"])),
    solution: lines(
      `a) $\\mathcal{A}_B = ${surd(3 * a * a, 1, 3)}$ cm², $\\mathcal{A}_b = ${surd(3 * b * b, 1, 3)}$ cm², iar din $V = \\frac{h}{3}\\left(\\mathcal{A}_B + \\mathcal{A}_b + \\sqrt{\\mathcal{A}_B \\cdot \\mathcal{A}_b}\\right)$ rezultă $h = ${h.t}$ cm.`,
      `b) $a_B = ${a}$ cm, $a_b = ${b}$ cm, deci $a_t = \\sqrt{h^2 + (a_B - a_b)^2} = ${at.t}$ cm.`,
      `c) $\\mathcal{A}_l = \\frac{(3L + 3l) \\cdot a_t}{2} = ${Al.t}$ cm².`,
      `d) Diferența razelor cercurilor circumscrise bazelor este $${2 * a} - ${2 * b} = ${2 * d}$ cm, deci $\\operatorname{tg} u = \\frac{h}{${2 * d}}$ și $u = ${deg}^\\circ$.`,
    ),
    noFig: true,
    verify: () => {
      const s = body(3, L.v, l.v, h.v)
      return all([[s.V, V.v], [s.at, at.v], [s.Al, Al.v], [s.edge, deg]])
    },
  }
}

const RATIOS: [number, number][] = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]]

/** p. 104, ex. 14 */
export function cmFrustumHexRatio(rng: Rng): Made {
  const [p, q] = pick(rng, RATIOS), t = int(rng, 1, 6)
  const l = p * t, L = q * t, x = L - l
  const c = Math.floor(x / 2) + int(rng, 1, 8), at = R(c, 3), Al = R(3 * (L + l) * c, 3)
  const ratio = frac(q ** 3 - p ** 3, q ** 3)
  return {
    text: lines(`Un trunchi de piramidă hexagonală regulată are $L = ${L}$ cm, $\\mathcal{A}_l = ${Al.t}$ cm² și $a_t = ${at.t}$ cm. Calculați:`, ...items(['latura bazei mici $l$', 'raportul $\\frac{V}{V_P}$, unde $V_P$ este volumul piramidei din care provine trunchiul'])),
    solution: lines(
      `a) $\\mathcal{A}_l = \\frac{(6L + 6l) \\cdot a_t}{2}$, deci $L + l = ${L + l}$ și $l = ${l}$ cm.`,
      `b) Piramida mică este asemenea cu cea mare, cu raportul $k = \\frac{l}{L} = ${frac(p, q)}$, deci $\\frac{V}{V_P} = 1 - k^3 = ${ratio}$.`,
    ),
    noFig: true,
    verify: () => {
      const h = Math.sqrt(3 * c * c - (3 * x * x) / 4)
      const b = body(6, L, l, h)
      return all([[b.at, at.v], [b.Al, Al.v], [b.V / b.Vp, (q ** 3 - p ** 3) / q ** 3]])
    },
  }
}

/** p. 104, ex. 15 */
export function cmFrustumQuadPyramidArea(rng: Rng): Made {
  const [p, q] = pick(rng, RATIOS), t = int(rng, 1, 8)
  const l = p * t, L = q * t, x = L - l
  const at = Math.floor(x / 2) + int(rng, 1, 10), Al = 2 * (L + l) * at
  const AlP = R(Al * q * q, 1, q * q - p * p)
  return {
    text: lines(`Un trunchi de piramidă patrulateră regulată provine din piramida $\\mathcal{P}$ și are $\\mathcal{A}_l = ${Al}$ cm², $L = ${L}$ cm și $l = ${l}$ cm. Calculați:`, ...items(['apotema trunchiului', 'aria laterală $\\mathcal{A}_{l_P}$ a piramidei din care provine trunchiul'])),
    solution: lines(
      `a) $${Al} = \\frac{(${4 * L} + ${4 * l}) \\cdot a_t}{2}$, deci $a_t = ${at}$ cm.`,
      `b) Raportul de asemănare al piramidelor este $k = \\frac{l}{L} = ${frac(p, q)}$, deci $\\mathcal{A}_l = (1 - k^2) \\cdot \\mathcal{A}_{l_P}$ și $\\mathcal{A}_{l_P} = ${AlP.t}$ cm².`,
    ),
    noFig: true,
    verify: () => {
      const b = body(4, L, l, Math.sqrt(at * at - (x * x) / 4))
      return all([[b.Al, Al], [b.at, at], [b.AlP, AlP.v]])
    },
  }
}

/** p. 104, ex. 16 */
export function cmFrustumTriAreaRatio(rng: Rng): Made {
  const [p, q] = pick(rng, RATIOS), t = 2 * int(rng, 1, 6)
  const l = p * t, L = q * t, x = L - l
  const c = Math.floor(x / 6) + int(rng, 1, 8), at = R(c, 3), Al = R(3 * (L + l) * c, 3, 2)
  const ratio = frac(q * q - p * p, q * q)
  return {
    text: lines(`Un trunchi de piramidă triunghiulară regulată are $L = ${L}$ cm, $\\mathcal{A}_l = ${Al.t}$ cm² și $a_t = ${at.t}$ cm. Calculați:`, ...items(['latura bazei mici $l$', 'raportul $\\frac{\\mathcal{A}_l}{\\mathcal{A}_{l_P}}$, unde $\\mathcal{A}_{l_P}$ este aria laterală a piramidei din care provine trunchiul'])),
    solution: lines(
      `a) $\\mathcal{A}_l = \\frac{(3L + 3l) \\cdot a_t}{2}$, deci $L + l = ${L + l}$ și $l = ${l}$ cm.`,
      `b) $k = \\frac{l}{L} = ${frac(p, q)}$, iar $\\frac{\\mathcal{A}_l}{\\mathcal{A}_{l_P}} = 1 - k^2 = ${ratio}$.`,
    ),
    noFig: true,
    verify: () => {
      const b = body(3, L, l, Math.sqrt(3 * c * c - (x * x) / 12))
      return all([[b.at, at.v], [b.Al, Al.v], [b.Al / b.AlP, (q * q - p * p) / (q * q)]])
    },
  }
}

// ---------- II.6, Aprofundare ----------

const EDGE_SUM = tuples([[1, 10], [3, 25], [1, 8]], ([e, m]) => m > 2 * e && neat(m * m - 3 * e * e, 10) && neat(3 * (m * m - 4 * e * e), 120))

/** p. 104, ex. 18 */
export function cmFrustumTriEdgeSum(rng: Rng): Made {
  const [e, m, Q] = pick(rng, EDGE_SUM), P_ = Q + 2 * e
  const h2 = m * m - 4 * e * e, t2 = m * m - 3 * e * e
  const L = R(P_, 3), l = R(Q, 3), at = rv(t2), Al = R(3 * (P_ + Q), 3 * t2, 2), V = R(P_ * P_ + Q * Q + P_ * Q, 3 * h2, 4)
  return {
    text: lines(`Trunchiul de piramidă triunghiulară regulată $ABCA'B'C'$ are $L = ${L.t}$ cm, $l = ${l.t}$ cm, iar suma tuturor muchiilor laterale este de ${3 * m} cm. Calculați:`, ...items(["$AA'$", 'apotema trunchiului', 'aria laterală', 'volumul'])),
    solution: lines(
      `a) Muchiile laterale sunt congruente, deci $AA' = ${3 * m} : 3 = ${m}$ cm.`,
      `b) În trapezul isoscel $ABB'A'$, $a_t = \\sqrt{m^2 - \\left(\\frac{L - l}{2}\\right)^2} = \\sqrt{${m * m} - ${3 * e * e}} = ${at.t}$ cm.`,
      `c) $\\mathcal{A}_l = \\frac{(3L + 3l) \\cdot a_t}{2} = ${Al.t}$ cm².`,
      `d) Razele cercurilor circumscrise bazelor sunt $${P_}$ cm și $${Q}$ cm, deci $h = \\sqrt{${m * m} - ${4 * e * e}} = ${root(h2)}$ cm și $V = \\frac{h\\sqrt{3}}{12}(L^2 + l^2 + L \\cdot l) = ${V.t}$ cm³.`,
    ),
    noFig: true,
    verify: () => {
      const b = body(3, L.v, l.v, Math.sqrt(h2))
      return all([[3 * b.m, 3 * m], [b.at, at.v], [b.Al, Al.v], [b.V, V.v]])
    },
  }
}

const CIRCUM = tuples([[1, 8], [1, 4], [2, 20]], ([, k, m]) => m * m > 12 * k * k && neat(m * m - 12 * k * k, 30) && neat(m * m - 9 * k * k, 30))

/** p. 104, ex. 20 */
export function cmFrustumTriCircum(rng: Rng): Made {
  const [q, k, m] = pick(rng, CIRCUM), d = 2 * k, p = q + d
  const L = 3 * p, l = 3 * q, h2 = m * m - 3 * d * d, t2 = h2 + 3 * k * k
  const h = rv(h2), at = rv(t2), Al = R(9 * (p + q), t2, 2), V = R(3 * (p * p + q * q + p * q), 3 * h2, 4)
  return {
    text: lines(`Un trunchi de piramidă triunghiulară regulată are $L = ${L}$ cm, raza cercului circumscris bazei mici $R_b = ${surd(q, 1, 3)}$ cm și muchia laterală $m = ${m}$ cm. Calculați:`, ...items(['latura bazei mici $l$', 'înălțimea', 'aria laterală', 'volumul'])),
    solution: lines(
      `a) La triunghiul echilateral $R = \\frac{l\\sqrt{3}}{3}$, deci $l = R_b\\sqrt{3} = ${l}$ cm.`,
      `b) $R_B = ${surd(p, 1, 3)}$ cm, deci $h = \\sqrt{m^2 - (R_B - R_b)^2} = \\sqrt{${m * m} - ${3 * d * d}} = ${h.t}$ cm.`,
      `c) $a_B - a_b = \\frac{(L - l)\\sqrt{3}}{6} = ${surd(k, 1, 3)}$ cm, $a_t = \\sqrt{${h2} + ${3 * k * k}} = ${at.t}$ cm, deci $\\mathcal{A}_l = \\frac{(3L + 3l) \\cdot a_t}{2} = ${Al.t}$ cm².`,
      `d) $V = \\frac{h\\sqrt{3}}{12}(L^2 + l^2 + L \\cdot l) = ${V.t}$ cm³.`,
    ),
    noFig: true,
    verify: () => {
      const b = body(3, L, l, h.v)
      return all([[b.rb, q * S3], [b.m, m], [b.at, at.v], [b.Al, Al.v], [b.V, V.v]])
    },
  }
}

/** p. 104, ex. 21 */
export function cmFrustumQuadPerp(rng: Rng): Made {
  const n = pick(rng, [2, 3, 4]), h = int(rng, 3, 40)
  const area = R(h * h * (n + 1), n, n), Vp = R(2 * h * h * h * n * n, 1, 3 * (n - 1))
  return {
    text: lines(
      `Se consideră trunchiul de piramidă patrulateră regulată $ABCDA'B'C'D'$ care provine din piramida $\\mathcal{P}$. Fie $AC \\cap BD = \\{O\\}$ și $A'C' \\cap B'D' = \\{O'\\}$. Știind că $OO' = ${h}$ cm, raportul dintre lungimea diagonalei bazei mici și lungimea diagonalei bazei mari este $${frac(1, n)}$, iar $OC' \\perp O'C$, calculați:`,
      ...items(["aria trapezului $ACC'A'$", 'volumul piramidei din care provine trunchiul']),
    ),
    solution: lines(
      `Notăm $OC = x$, deci $O'C' = \\frac{x}{${n}}$. Din $OC' \\perp O'C$ rezultă $\\operatorname{tg}(\\angle O'OC') = \\operatorname{tg}(\\angle OCO')$, adică $\\frac{O'C'}{h} = \\frac{h}{x}$, deci $x^2 = ${n}h^2$ și $x = ${root(n * h * h)}$ cm.`,
      `a) $\\mathcal{A}_{ACC'A'} = \\frac{(AC + A'C') \\cdot h}{2} = \\left(x + \\frac{x}{${n}}\\right) \\cdot h = ${area.t}$ cm².`,
      `b) $L = x\\sqrt{2}$, iar înălțimea piramidei este $H = h \\cdot \\frac{${n}}{${n - 1}} = ${frac(h * n, n - 1)}$ cm, deci $V_P = \\frac{L^2 \\cdot H}{3} = ${Vp.t}$ cm³.`,
    ),
    noFig: true,
    verify: () => {
      const x = h * Math.sqrt(n), y = x / n
      const O: P = [0, 0, 0], C: P = [x, 0, 0], O1: P = [0, 0, h], C1: P = [y, 0, h]
      const b = body(4, x * Math.SQRT2, y * Math.SQRT2, h)
      return Math.abs(dot(sub(C1, O), sub(C, O1))) < 1e-7 * h * h && all([[tri(O, C, C1) * 2 + tri(O, C1, O1) * 2, area.v], [b.Vp, Vp.v]])
    },
  }
}

const FROM_V = tuples([[1, 12], [1, 8], [1, 8], [1, 3]], ([, d, c, r]) => neat(c * c * r + d * d, 30))

/** p. 104, ex. 22 */
export function cmFrustumQuadFromV(rng: Rng): Made {
  const [b0, d, c, r] = pick(rng, FROM_V)
  const l = 2 * b0, L = l + 2 * d, S = L * L + l * l + L * l, h = R(c, r), t2 = c * c * r + d * d
  const V = R(c * S, r, 3), at = rv(t2), Al = R(2 * (L + l), t2), Vp = R(c * L * L * L, r, 6 * d)
  return {
    text: lines(`Un trunchi de piramidă patrulateră regulată provine din piramida $\\mathcal{P}$ și are $V = ${V.t}$ cm³, $l = ${l}$ cm și $h = ${h.t}$ cm. Calculați:`, ...items(['latura bazei mari $L$', 'apotema trunchiului', 'aria laterală', 'volumul piramidei $\\mathcal{P}$'])),
    solution: lines(
      `a) Din $V = \\frac{h}{3}(L^2 + l^2 + L \\cdot l)$ rezultă $L^2 + ${l}L + ${l * l} = ${S}$, adică $L^2 + ${l}L - ${S - l * l} = 0$; soluția pozitivă este $L = ${L}$ cm.`,
      `b) $a_t = \\sqrt{h^2 + (a_B - a_b)^2} = \\sqrt{${c * c * r} + ${d * d}} = ${at.t}$ cm.`,
      `c) $\\mathcal{A}_l = \\frac{(4L + 4l) \\cdot a_t}{2} = ${Al.t}$ cm².`,
      `d) Înălțimea piramidei este $H = \\frac{h \\cdot L}{L - l} = ${surd(c * L, 2 * d, r)}$ cm, deci $V_P = \\frac{L^2 \\cdot H}{3} = ${Vp.t}$ cm³.`,
    ),
    noFig: true,
    verify: () => {
      const s = body(4, L, l, h.v)
      return all([[s.V, V.v], [s.at, at.v], [s.Al, Al.v], [s.Vp, Vp.v]])
    },
  }
}

const EDGE_AT = tuples([[1, 6], [2, 30], [2, 24]], ([k, at]) => at * at > 3 * k * k && neat(at * at - 3 * k * k) && neat(at * at + 9 * k * k, 30))

/** p. 105, ex. 23 */
export function cmFrustumTriFromEdge(rng: Rng): Made {
  const [k, t, l0] = pick(rng, EDGE_AT)
  const g = 3 * k, l = l0, L = l + 2 * g, h2 = t * t - 3 * k * k, m = rv(t * t + g * g), h = rv(h2)
  const Al = R(3 * (L + l) * t, 1, 2), V = R(L * L + l * l + L * l, 3 * h2, 12)
  return {
    text: lines(`Trunchiul de piramidă triunghiulară regulată $ABCA'B'C'$ are $L = ${L}$ cm, $m = AA' = ${m.t}$ cm și $a_t = ${t}$ cm. Calculați:`, ...items(['latura bazei mici $l$', 'înălțimea', 'aria laterală', 'volumul'])),
    solution: lines(
      `a) În trapezul isoscel $ABB'A'$: $\\left(\\frac{L - l}{2}\\right)^2 = m^2 - a_t^2 = ${g * g}$, deci $\\frac{L - l}{2} = ${g}$ și $l = ${l}$ cm.`,
      `b) $a_B - a_b = \\frac{(L - l)\\sqrt{3}}{6} = ${surd(k, 1, 3)}$ cm, deci $h = \\sqrt{a_t^2 - (a_B - a_b)^2} = \\sqrt{${t * t} - ${3 * k * k}} = ${h.t}$ cm.`,
      `c) $\\mathcal{A}_l = \\frac{(3L + 3l) \\cdot a_t}{2} = ${Al.t}$ cm².`,
      `d) $V = \\frac{h\\sqrt{3}}{12}(L^2 + l^2 + L \\cdot l) = ${V.t}$ cm³.`,
    ),
    noFig: true,
    verify: () => {
      const b = body(3, L, l, h.v)
      return all([[b.m, m.v], [b.at, t], [b.Al, Al.v], [b.V, V.v]])
    },
  }
}

// ---------- II.7: the cylinder ----------
/** Every pair of whole R and h up to n that fits the data; the checks ask for exactly one. */
const solve = (ok: (r: number, h: number) => boolean, n = 120) => {
  const out: [number, number][] = []
  for (let r = 1; r <= n; r++) for (let h = 1; h <= n; h++) if (ok(r, h)) out.push([r, h])
  return out
}
const only = (sols: [number, number][], r: number, h: number) => sols.length === 1 && sols[0][0] === r && sols[0][1] === h
/** A diagonal of the axial section, measured between two opposite points of the two circles. */
const diag = (r: number, h: number) => dist([-r, 0, 0], [r, 0, h])
const cylV = (r: number, h: number) => r * r * h
const cylAl = (r: number, h: number) => 2 * r * h
const cylAt = (r: number, h: number) => 2 * r * h + 2 * r * r

/** p. 109, ex. 1 */
export function cmCylBasic(rng: Rng): Made {
  const r = int(rng, 2, 15), h = int(rng, 2, 25), d = rv(4 * r * r + h * h)
  return {
    text: lines(`Un cilindru circular drept are raza bazei $R = ${r}$ cm și înălțimea $h = ${h}$ cm. Calculați:`, ...items(['aria laterală', 'aria totală', 'volumul', 'diagonala $d$ a secțiunii axiale'])),
    solution: lines(
      `a) $\\mathcal{A}_l = 2\\pi RG = ${pi(2 * r * h)}$ cm².`,
      `b) $\\mathcal{A}_t = 2\\pi R(R + G) = ${pi(2 * r * (r + h))}$ cm².`,
      `c) $V = \\pi R^2 h = ${pi(r * r * h)}$ cm³.`,
      `d) Secțiunea axială este un dreptunghi cu laturile $${2 * r}$ cm și $${h}$ cm, deci $d = \\sqrt{${4 * r * r} + ${h * h}} = ${d.t}$ cm.`,
    ),
    noFig: true,
    verify: () => close(diag(r, h), d.v) && cylAt(r, h) === 2 * r * (r + h),
  }
}

/** p. 109, ex. 2 */
export function cmCylFromDiameter(rng: Rng): Made {
  const r = int(rng, 2, 25), h = int(rng, 2, 30)
  return {
    text: lines(`Un cilindru circular drept are înălțimea $h = ${h}$ cm și diametrul bazei de ${2 * r} cm. Calculați:`, ...items(['raza bazei', 'lungimea cercului de bază', 'aria laterală', 'volumul'])),
    solution: lines(
      `a) $R = ${2 * r} : 2 = ${r}$ cm.`,
      `b) $L = 2\\pi R = ${pi(2 * r)}$ cm.`,
      `c) $\\mathcal{A}_l = 2\\pi Rh = ${pi(2 * r * h)}$ cm².`,
      `d) $V = \\pi R^2 h = ${pi(r * r * h)}$ cm³.`,
    ),
    noFig: true,
    verify: () => only(solve((x, y) => 2 * x === 2 * r && y === h), r, h) && cylAl(r, h) === 2 * r * h && cylV(r, h) === r * r * h,
  }
}

/** p. 109, ex. 3 */
export function cmCylUnits(rng: Rng): Made {
  const r = int(rng, 1, 9), h = int(rng, 1, 15)
  return {
    text: lines(`Raza bazei unui cilindru circular drept este de ${10 * r} cm, iar înălțimea, de ${h} dm. Calculați:`, ...items(['aria totală a cilindrului, în dm²', 'volumul cilindrului, în dm³'])),
    solution: lines(
      `$R = ${10 * r}$ cm $= ${r}$ dm.`,
      `a) $\\mathcal{A}_t = 2\\pi R(R + h) = ${pi(2 * r * (r + h))}$ dm².`,
      `b) $V = \\pi R^2 h = ${pi(r * r * h)}$ dm³.`,
    ),
    noFig: true,
    verify: () => close(cylAt(10 * r, 10 * h) / 100, 2 * r * (r + h)) && close(cylV(10 * r, 10 * h) / 1000, r * r * h),
  }
}

/** p. 109, ex. 4 and p. 110, ex. 5 */
export function cmCylRelation(rng: Rng): Made {
  const k = int(rng, 2, 5), a = int(rng, 1, 8)
  const flat = rng() < 0.5
  const r = flat ? k * a : a, h = flat ? a : k * a
  return {
    text: lines(`Un cilindru circular drept are ${flat ? `$R = ${k}g = ${r}$` : `$h = ${k}R = ${h}$`} cm. Calculați:`, ...items(['volumul', 'aria laterală a cilindrului', 'aria secțiunii axiale'])),
    solution: lines(
      flat ? `Din $R = ${r}$ cm rezultă $g = h = R : ${k} = ${h}$ cm.` : `Din $h = ${h}$ cm rezultă $R = h : ${k} = ${r}$ cm.`,
      `a) $V = \\pi R^2 h = ${pi(r * r * h)}$ cm³.`,
      `b) $\\mathcal{A}_l = 2\\pi Rh = ${pi(2 * r * h)}$ cm².`,
      `c) Secțiunea axială este un dreptunghi cu laturile $2R$ și $h$: $\\mathcal{A} = ${2 * r} \\cdot ${h} = ${2 * r * h}$ cm².`,
    ),
    noFig: true,
    verify: () => only(solve((x, y) => (flat ? x === r && k * y === x : y === h && y === k * x)), r, h),
  }
}

/** Cylinders with a whole diagonal of the axial section: [R, h, d]. */
const AXIAL = TRIPLES.filter(([x]) => x % 2 === 0).map(([x, h, d]) => [x / 2, h, d] as [number, number, number])

/** p. 110, ex. 6 */
export function cmCylTable(rng: Rng): Made {
  const rows: [number, number, number][] = []
  while (rows.length < 4) {
    const row = pick(rng, AXIAL)
    if (!rows.includes(row)) rows.push(row)
  }
  const cells = ([r, h, d]: [number, number, number]) =>
    [`$${r}$`, `$${h}$`, `$${pi(r * r)}$`, `$${pi(2 * r * h)}$`, `$${pi(2 * r * (r + h))}$`, `$${pi(r * r * h)}$`, `$${d}$`]
  const given = [[0, 6], [1, 5], [3, 4], [2, 5]]
  const head = '| | $R$ | $h$ | $\\mathcal{A}_B$ | $\\mathcal{A}_l$ | $\\mathcal{A}_t$ | $V$ | $d$ |\n|---|---|---|---|---|---|---|---|'
  const table = (full: boolean) => [head, ...rows.map((row, i) => `| ${L_[i]}) | ${cells(row).map((c, j) => (full || given[i].includes(j) ? c : ' ')).join(' | ')} |`)].join('\n')
  const [a, b, c, d] = rows
  return {
    text: lines('Completați tabelul următor, în care $R$, $h$, $\\mathcal{A}_B$, $\\mathcal{A}_l$, $\\mathcal{A}_t$, $V$ și $d$ sunt raza bazei, înălțimea, aria bazei, aria laterală, aria totală, volumul și diagonala secțiunii axiale ale unui cilindru circular drept (în cm, cm², cm³).', table(false)),
    solution: lines(
      `a) $h = \\sqrt{d^2 - 4R^2} = \\sqrt{${a[2] * a[2]} - ${4 * a[0] * a[0]}} = ${a[1]}$.`,
      `b) $R^2 = \\frac{V}{\\pi h} = ${b[0] * b[0]}$, deci $R = ${b[0]}$.`,
      `c) $\\mathcal{A}_B = \\frac{\\mathcal{A}_t - \\mathcal{A}_l}{2} = ${pi(c[0] * c[0])}$, deci $R = ${c[0]}$ și $h = \\frac{\\mathcal{A}_l}{2\\pi R} = ${c[1]}$.`,
      `d) $R^2 = \\frac{\\mathcal{A}_B}{\\pi} = ${d[0] * d[0]}$, deci $R = ${d[0]}$ și $h = \\frac{V}{\\mathcal{A}_B} = ${d[1]}$.`,
      table(true),
    ),
    noFig: true,
    verify: () =>
      rows.every(([r, h, dg]) => close(diag(r, h), dg)) &&
      only(solve((x, y) => x === a[0] && 4 * x * x + y * y === a[2] * a[2]), a[0], a[1]) &&
      only(solve((x, y) => y === b[1] && cylV(x, y) === cylV(b[0], b[1])), b[0], b[1]) &&
      only(solve((x, y) => cylAl(x, y) === cylAl(c[0], c[1]) && cylAt(x, y) === cylAt(c[0], c[1])), c[0], c[1]) &&
      only(solve((x, y) => x * x === d[0] * d[0] && cylV(x, y) === cylV(d[0], d[1])), d[0], d[1]),
  }
}

/** p. 110, ex. 7 */
export function cmCylFromBase(rng: Rng): Made {
  const r = int(rng, 2, 20), h = int(rng, 2, 30)
  return {
    text: lines(`Aria bazei unui cilindru circular drept este egală cu $${pi(r * r)}$ cm², iar generatoarea cilindrului este egală cu ${h} cm. Calculați:`, ...items(['raza bazei', 'aria laterală', 'volumul'])),
    solution: lines(
      `a) $\\pi R^2 = ${pi(r * r)}$, deci $R = ${r}$ cm.`,
      `b) $\\mathcal{A}_l = 2\\pi RG = ${pi(2 * r * h)}$ cm².`,
      `c) $V = \\mathcal{A}_B \\cdot G = ${pi(r * r * h)}$ cm³.`,
    ),
    noFig: true,
    verify: () => only(solve((x, y) => x * x === r * r && y === h), r, h) && cylV(r, h) === r * r * h,
  }
}

/** p. 110, ex. 9 */
export function cmCylSectionG(rng: Rng): Made {
  const r = int(rng, 1, 20), h = int(rng, 2, 30), S = 2 * r * h
  return {
    text: lines(`Un cilindru circular drept are generatoarea $g = ${h}$ cm, iar aria secțiunii axiale egală cu ${S} cm². Calculați:`, ...items(['raza bazei', 'aria laterală', 'volumul'])),
    solution: lines(
      `a) Secțiunea axială este un dreptunghi cu laturile $2R$ și $g$: $2R \\cdot ${h} = ${S}$, deci $R = ${r}$ cm.`,
      `b) $\\mathcal{A}_l = 2\\pi Rg = ${pi(S)}$ cm².`,
      `c) $V = \\pi R^2 g = ${pi(r * r * h)}$ cm³.`,
    ),
    noFig: true,
    verify: () => only(solve((x, y) => y === h && 2 * x * y === S), r, h) && cylAl(r, h) === S,
  }
}

/** p. 110, ex. 10 */
export function cmCylSquareArea(rng: Rng): Made {
  const r = int(rng, 1, 40), s = 4 * r * r
  return {
    text: lines(`Un cilindru circular drept are ca secțiune axială un pătrat cu aria de ${s} cm². Calculați:`, ...items(['raza bazei', 'aria laterală', 'volumul'])),
    solution: lines(
      `a) Latura pătratului este $\\sqrt{${s}} = ${2 * r}$ cm, deci $2R = g = ${2 * r}$ cm și $R = ${r}$ cm.`,
      `b) $\\mathcal{A}_l = 2\\pi Rg = ${pi(4 * r * r)}$ cm².`,
      `c) $V = \\pi R^2 g = ${pi(2 * r * r * r)}$ cm³.`,
    ),
    noFig: true,
    verify: () => only(solve((x, y) => 2 * x === y && 2 * x * y === s), r, 2 * r),
  }
}

const EQUAL_DISC = tuples([[1, 20], [1, 60]], ([r, h]) => Number.isInteger(Math.sqrt(2 * r * (r + h))))

/** p. 110, ex. 12 */
export function cmCylEqualDisc(rng: Rng): Made {
  const [r, h] = pick(rng, EQUAL_DISC), x = Math.sqrt(2 * r * (r + h))
  return {
    text: `Un cilindru circular drept are raza bazei de ${r} cm și înălțimea de ${h} cm. Calculați lungimea razei cercului al cărui disc are aria egală cu aria totală a cilindrului.`,
    solution: lines(`$\\mathcal{A}_t = 2\\pi R(R + h) = ${pi(2 * r * (r + h))}$ cm².`, `Din $\\pi x^2 = ${pi(2 * r * (r + h))}$ rezultă $x = ${x}$ cm.`),
    noFig: true,
    verify: () => x * x === cylAt(r, h),
  }
}

/** p. 110, ex. 13 */
export function cmCylConsecutive(rng: Rng): Made {
  const r = int(rng, 2, 40), k = pick(rng, [1, 1, 2, 3]), h = r + k, s = r + h
  const rel = k === 1 ? 'prin două numere naturale consecutive' : `prin două numere naturale a căror diferență este ${k}`
  return {
    text: lines(`Lungimile razei și generatoarei unui cilindru circular drept sunt exprimate, în centimetri, ${rel}, $R < g$, iar $R + g = ${s}$ cm. Calculați:`, ...items(['raza bazei', 'aria laterală', 'volumul'])),
    solution: lines(
      `a) Din $g = R + ${k}$ și $R + g = ${s}$ rezultă $R = ${r}$ cm și $g = ${h}$ cm.`,
      `b) $\\mathcal{A}_l = 2\\pi Rg = ${pi(2 * r * h)}$ cm².`,
      `c) $V = \\pi R^2 g = ${pi(r * r * h)}$ cm³.`,
    ),
    noFig: true,
    verify: () => only(solve((x, y) => y - x === k && x + y === s), r, h),
  }
}

/** p. 110, ex. 14 */
export function cmCylDifference(rng: Rng): Made {
  const r = int(rng, 2, 20), h = int(rng, 2, 25), diff = 2 * r * r, d = rv(4 * r * r + h * h)
  return {
    text: lines(`Diferența dintre aria totală și aria laterală a unui cilindru circular drept este de $${pi(diff)}$ cm², iar înălțimea cilindrului este de ${h} cm. Calculați:`, ...items(['aria bazei', 'raza bazei', 'volumul', 'lungimea diagonalei secțiunii axiale'])),
    solution: lines(
      `a) $\\mathcal{A}_t - \\mathcal{A}_l = 2\\mathcal{A}_B$, deci $\\mathcal{A}_B = ${pi(r * r)}$ cm².`,
      `b) $\\pi R^2 = ${pi(r * r)}$, deci $R = ${r}$ cm.`,
      `c) $V = \\mathcal{A}_B \\cdot h = ${pi(r * r * h)}$ cm³.`,
      `d) $d = \\sqrt{(2R)^2 + h^2} = \\sqrt{${4 * r * r} + ${h * h}} = ${d.t}$ cm.`,
    ),
    noFig: true,
    verify: () => only(solve((x, y) => y === h && cylAt(x, y) - cylAl(x, y) === diff), r, h) && close(diag(r, h), d.v),
  }
}

/** p. 110, ex. 15 */
export function cmCylRootHeight(rng: Rng): Made {
  const r = int(rng, 2, 25), k = pick(rng, [2, 3, 5]), c = pick(rng, [1, 1, 2])
  const g = R(c * r, k), Al = piT(surd(2 * c * r * r, 1, k)), V = piT(surd(c * r * r * r, 1, k)), d = rv(4 * r * r + c * c * r * r * k)
  return {
    text: lines(`Un cilindru circular drept are aria laterală de $${Al}$ cm², iar aria totală este cu $${pi(2 * r * r)}$ cm² mai mare decât aria laterală. Calculați:`, ...items(['aria bazei', 'raza bazei', 'volumul', 'lungimea diagonalei secțiunii axiale'])),
    solution: lines(
      `a) $2\\mathcal{A}_B = \\mathcal{A}_t - \\mathcal{A}_l = ${pi(2 * r * r)}$, deci $\\mathcal{A}_B = ${pi(r * r)}$ cm².`,
      `b) $\\pi R^2 = ${pi(r * r)}$, deci $R = ${r}$ cm.`,
      `c) $g = \\frac{\\mathcal{A}_l}{2\\pi R} = ${g.t}$ cm, deci $V = \\mathcal{A}_B \\cdot g = ${V}$ cm³.`,
      `d) $d = \\sqrt{(2R)^2 + g^2} = ${d.t}$ cm.`,
    ),
    noFig: true,
    verify: () => close(cylAl(r, g.v), 2 * c * r * r * Math.sqrt(k)) && close(cylAt(r, g.v) - cylAl(r, g.v), 2 * r * r) && close(cylV(r, g.v), c * r * r * r * Math.sqrt(k)) && close(diag(r, g.v), d.v),
  }
}

/** p. 111, ex. 16 */
export function cmCylAreaPart(rng: Rng): Made {
  const k = pick(rng, [1, 2, 3, 4]), r = int(rng, 2, 25), h = k * r
  const part = ['jumătate din', 'două treimi din', 'trei pătrimi din', 'patru cincimi din'][k - 1]
  return {
    text: lines(`Aria laterală a unui cilindru circular drept este ${part} aria sa totală, iar diametrul bazei este de ${2 * r} cm. Calculați:`, ...items(['raza bazei', 'înălțimea', 'volumul'])),
    solution: lines(
      `a) $R = ${2 * r} : 2 = ${r}$ cm.`,
      `b) $\\frac{\\mathcal{A}_l}{\\mathcal{A}_t} = \\frac{2\\pi Rh}{2\\pi R(R + h)} = \\frac{h}{R + h} = ${frac(k, k + 1)}$, deci $h = ${k === 1 ? 'R' : `${k}R`} = ${h}$ cm.`,
      `c) $V = \\pi R^2 h = ${pi(r * r * h)}$ cm³.`,
    ),
    noFig: true,
    verify: () => only(solve((x, y) => 2 * x === 2 * r && (k + 1) * cylAl(x, y) === k * cylAt(x, y)), r, h),
  }
}

/** p. 111, ex. 17 and ex. 22 */
export function cmCylSum(rng: Rng): Made {
  const r = int(rng, 2, 30), h = int(rng, 2, 30), s = r + h
  const mean = s % 2 === 0 && rng() < 0.6
  const At = 2 * r * s
  return {
    text: lines(
      mean
        ? `Media aritmetică a lungimilor razei și generatoarei unui cilindru circular drept este egală cu ${s / 2} cm. Știind că aria totală a cilindrului este $${pi(At)}$ cm², calculați:`
        : `Aria totală a unui cilindru circular drept este de $${pi(At)}$ cm². Dacă $R + g = ${s}$ cm, calculați:`,
      ...items(['raza bazei', 'aria laterală', 'volumul']),
    ),
    solution: lines(
      mean ? `$\\frac{R + g}{2} = ${s / 2}$, deci $R + g = ${s}$ cm.` : '',
      `a) $\\mathcal{A}_t = 2\\pi R(R + g)$, deci $R = \\frac{${pi(At)}}{2\\pi \\cdot ${s}} = ${r}$ cm.`,
      `b) $g = ${s} - ${r} = ${h}$ cm, $\\mathcal{A}_l = 2\\pi Rg = ${pi(2 * r * h)}$ cm².`,
      `c) $V = \\pi R^2 g = ${pi(r * r * h)}$ cm³.`,
    ),
    noFig: true,
    verify: () => only(solve((x, y) => x + y === s && cylAt(x, y) === At), r, h),
  }
}

/** p. 111, ex. 18 */
export function cmCylSectionBase(rng: Rng): Made {
  const r = int(rng, 2, 20), h = int(rng, 2, 30), S = 2 * r * h
  return {
    text: lines(`Aria secțiunii axiale într-un cilindru circular drept este de ${S} cm², iar aria bazei, de $${pi(r * r)}$ cm². Calculați:`, ...items(['raza bazei', 'aria laterală', 'volumul'])),
    solution: lines(
      `a) $\\pi R^2 = ${pi(r * r)}$, deci $R = ${r}$ cm.`,
      `b) Secțiunea axială are aria $2R \\cdot g = ${S}$, deci $\\mathcal{A}_l = 2\\pi Rg = ${pi(S)}$ cm².`,
      `c) $g = ${S} : ${2 * r} = ${h}$ cm, deci $V = \\pi R^2 g = ${pi(r * r * h)}$ cm³.`,
    ),
    noFig: true,
    verify: () => only(solve((x, y) => x * x === r * r && 2 * x * y === S), r, h),
  }
}

/** p. 111, ex. 19 */
export function cmCylRatio(rng: Rng): Made {
  const [p, q] = pick(rng, [[2, 3], [1, 2], [2, 1], [3, 4], [3, 8], [4, 3], [1, 3], [3, 2]])
  const k = int(rng, 2, 9), r = p * k, h = q * k, d = rv(4 * r * r + h * h)
  return {
    text: lines(`Aria laterală a unui cilindru circular drept este egală cu $${pi(2 * r * h)}$ cm². Știind că lungimile razei și generatoarei sunt direct proporționale cu numerele ${p} și, respectiv, ${q}, calculați:`, ...items(['raza bazei', 'volumul', 'diagonala $d$ a secțiunii axiale'])),
    solution: lines(
      `a) $\\frac{R}{${p}} = \\frac{g}{${q}} = x$, deci $2\\pi \\cdot ${p === 1 ? '' : p}x \\cdot ${q === 1 ? '' : q}x = ${pi(2 * r * h)}$, de unde $x^2 = ${k * k}$ și $x = ${k}$. Atunci $R = ${r}$ cm și $g = ${h}$ cm.`,
      `b) $V = \\pi R^2 g = ${pi(r * r * h)}$ cm³.`,
      `c) $d = \\sqrt{(2R)^2 + g^2} = \\sqrt{${4 * r * r} + ${h * h}} = ${d.t}$ cm.`,
    ),
    noFig: true,
    verify: () => only(solve((x, y) => x * q === y * p && cylAl(x, y) === 2 * r * h), r, h) && close(diag(r, h), d.v),
  }
}

/** p. 111, ex. 20 */
export function cmCylDiagAngles(rng: Rng): Made {
  const k = int(rng, 1, 25), d = 4 * k
  // h = d·sin u, R = d·cos u / 2
  const v30 = piT(surd(6 * k * k * k, 1, 1)), v45 = piT(surd(4 * k * k * k, 1, 2)), v60 = piT(surd(2 * k * k * k, 1, 3))
  const rows: [number, string, string, string, number][] = [
    [30, `${2 * k}`, surd(k, 1, 3), v30, 6 * k ** 3],
    [45, surd(2 * k, 1, 2), surd(k, 1, 2), v45, 4 * k ** 3 * Math.SQRT2],
    [60, surd(2 * k, 1, 3), `${k}`, v60, 2 * k ** 3 * S3],
  ]
  return {
    text: lines(`Calculați volumul cilindrului circular drept în care diagonala secțiunii axiale este de ${d} cm și formează cu planul bazei cilindrului un unghi de:`, ...items(['$30^\\circ$', '$45^\\circ$', '$60^\\circ$'])),
    solution: lines(
      'Proiecția diagonalei pe planul bazei este diametrul: $h = d \\cdot \\sin u$ și $2R = d \\cdot \\cos u$.',
      ...items(rows.map(([, h, r, v]) => `$h = ${h}$ cm, $R = ${r}$ cm, $V = ${v}$ cm³`)),
    ),
    noFig: true,
    verify: () => rows.every(([u, , , , v]) => {
      const h = d * Math.sin((u * Math.PI) / 180), r = (d * Math.cos((u * Math.PI) / 180)) / 2
      return close(diag(r, h), d) && close(cylV(r, h), v)
    }),
  }
}

/** p. 111, ex. 21 */
export function cmCylSameNumber(rng: Rng): Made {
  const k = pick(rng, [1, 1, 2, 3]), h = int(rng, 2, 40), r = 2 * k, d = rv(4 * r * r + h * h)
  const rel = k === 1 ? 'Aria laterală (în m²) și volumul (în m³) unui cilindru circular drept se exprimă prin același număr.' : `Volumul (în m³) unui cilindru circular drept se exprimă printr-un număr de ${k} ori mai mare decât aria laterală (în m²).`
  return {
    text: lines(`${rel} Dacă $h = ${h}$ m, calculați:`, ...items(['raza bazei', 'aria totală', 'diagonala $d$ a secțiunii axiale'])),
    solution: lines(
      `a) $\\pi R^2 h = ${k === 1 ? '' : `${k} \\cdot `}2\\pi Rh$, deci $R = ${r}$ m.`,
      `b) $\\mathcal{A}_t = 2\\pi R(R + h) = ${pi(2 * r * (r + h))}$ m².`,
      `c) $d = \\sqrt{(2R)^2 + h^2} = \\sqrt{${4 * r * r} + ${h * h}} = ${d.t}$ m.`,
    ),
    noFig: true,
    verify: () => only(solve((x, y) => y === h && cylV(x, y) === k * cylAl(x, y)), r, h) && close(diag(r, h), d.v),
  }
}

/** p. 111, ex. 24 */
export function cmCylRatioPerimeter(rng: Rng): Made {
  // A_t / A_l = 1 + 1/n, so g = nR
  const [n, ratio] = pick(rng, [[2, '1{,}5'], [3, '1{,}(3)'], [4, '1{,}25'], [5, '1{,}2'], [6, '1{,}1(6)'], [9, '1{,}(1)'], [10, '1{,}1']] as [number, string][])
  const r = int(rng, 1, 12), h = n * r, per = 2 * (2 * r + h)
  return {
    text: lines(`Valoarea raportului dintre aria totală și aria laterală ale unui cilindru circular drept este egală cu $${ratio}$, iar perimetrul secțiunii axiale a cilindrului este egal cu ${per} cm. Calculați:`, ...items(['raza bazei', 'aria laterală', 'volumul'])),
    solution: lines(
      `a) $\\frac{\\mathcal{A}_t}{\\mathcal{A}_l} = \\frac{R + g}{g} = ${frac(n + 1, n)}$, deci $g = ${n}R$. Perimetrul este $2(2R + g) = ${per}$, deci $${2 * (n + 2)}R = ${per}$ și $R = ${r}$ cm.`,
      `b) $g = ${h}$ cm, $\\mathcal{A}_l = 2\\pi Rg = ${pi(2 * r * h)}$ cm².`,
      `c) $V = \\pi R^2 g = ${pi(r * r * h)}$ cm³.`,
    ),
    noFig: true,
    verify: () => only(solve((x, y) => n * cylAt(x, y) === (n + 1) * cylAl(x, y) && 4 * x + 2 * y === per, 200), r, h),
  }
}

const POUR = tuples([[4, 30], [4, 30], [5, 40]], ([r1, r2, h1]) => r1 !== r2 && Number.isInteger((r1 * r1 * h1 * 4) / (r2 * r2)) && r1 * r1 * h1 <= r2 * r2 * 80)

/** p. 111, ex. 25 */
export function cmCylPour(rng: Rng): Made {
  const [r1, r2, h1] = pick(rng, POUR)
  const x = (r1 * r1 * h1) / (r2 * r2), h2 = Math.ceil(x / 5) * 5 + 5
  const dec = (v: number) => String(v).replace('.', '{,}')
  return {
    text: `(Fizică) Un vas plin cu apă, având formă de cilindru circular drept, în care $R_1 = ${r1}$ cm și $h_1 = ${h1}$ cm, se golește într-un alt vas în formă de cilindru circular drept, în care $R_2 = ${r2}$ cm și $h_2 = ${h2}$ cm. Până la ce înălțime se ridică apa în al doilea vas?`,
    solution: lines(`Volumul apei este $V = \\pi R_1^2 h_1 = ${pi(r1 * r1 * h1)}$ cm³.`, `Din $\\pi R_2^2 h = V$ rezultă $h = \\frac{${r1 * r1 * h1}}{${r2 * r2}} = ${dec(x)}$ cm.`),
    noFig: true,
    verify: () => close(cylV(r2, x), cylV(r1, h1)) && x < h2,
  }
}

/** p. 111, ex. 26 */
export function cmCylPumpkin(rng: Rng): Made {
  const r = 7 * int(rng, 1, 6), h = int(rng, 2, 40), V = (22 * r * r * h) / 7
  return {
    text: `(Fizică) Calculați volumul unui dovleac știind că, dacă îl scufundăm complet în apa dintr-un butoi în formă de cilindru circular drept cu $R = ${r}$ cm, nivelul apei din butoi crește cu ${h} cm. (Considerați $\\pi = \\frac{22}{7}$.)`,
    solution: lines('Volumul dovleacului este egal cu volumul cilindrului de apă cu care crește nivelul:', show(`V = \\pi R^2 h = \\frac{22}{7} \\cdot ${r * r} \\cdot ${h} = ${V}\\text{ cm}^3`)),
    noFig: true,
    verify: () => Number.isInteger(V) && V * 7 === 22 * cylV(r, h),
  }
}

/** p. 111, ex. 27 */
export function cmCylTaller(rng: Rng): Made {
  const r = int(rng, 2, 20), h = int(rng, 2, 25), x = int(rng, 2, 10)
  return {
    text: `Volumul unui cilindru circular drept este de $${pi(r * r * h)}$ cm³. Dacă se mărește înălțimea cu ${x} cm, atunci volumul crește cu $${pi(r * r * x)}$ cm³. Calculați aria laterală a cilindrului inițial.`,
    solution: lines(
      `Creșterea volumului este $\\pi R^2 \\cdot ${x} = ${pi(r * r * x)}$, deci $R^2 = ${r * r}$ și $R = ${r}$ cm.`,
      `Din $\\pi \\cdot ${r * r} \\cdot h = ${pi(r * r * h)}$ rezultă $h = ${h}$ cm, deci $\\mathcal{A}_l = 2\\pi Rh = ${pi(2 * r * h)}$ cm².`,
    ),
    noFig: true,
    verify: () => only(solve((a, b) => cylV(a, b) === r * r * h && cylV(a, b + x) - cylV(a, b) === r * r * x), r, h),
  }
}

/** p. 111, ex. 28 */
export function cmCylWider(rng: Rng): Made {
  const r = int(rng, 2, 20), h = int(rng, 2, 25), x = int(rng, 2, 8)
  return {
    text: `Calculați volumul cilindrului circular drept despre care se știe că are aria laterală egală cu $${pi(2 * r * h)}$ cm² și că, dacă i s-ar mări raza cu ${x} cm, atunci aria laterală s-ar mări cu $${pi(2 * x * h)}$ cm². (Înălțimea cilindrului rămâne nemodificată.)`,
    solution: lines(
      `Creșterea ariei laterale este $2\\pi \\cdot ${x} \\cdot h = ${pi(2 * x * h)}$, deci $h = ${h}$ cm.`,
      `Din $2\\pi R \\cdot ${h} = ${pi(2 * r * h)}$ rezultă $R = ${r}$ cm, deci $V = \\pi R^2 h = ${pi(r * r * h)}$ cm³.`,
    ),
    noFig: true,
    verify: () => only(solve((a, b) => cylAl(a, b) === 2 * r * h && cylAl(a + x, b) - cylAl(a, b) === 2 * x * h), r, h),
  }
}

/** p. 112, ex. 29 */
export function cmCylRectangle(rng: Rng): Made {
  const [p, q] = pick(rng, [[4, 8], [1, 3], [2, 3], [3, 4], [3, 5], [1, 2], [4, 5]])
  const k = int(rng, 1, 10), a = 2 * p * k, b = 2 * q * k, per = 2 * (a + b)
  // the longer side as the circle of the base gives the bigger volume
  const V = frac(b * b * a, 4), other = frac(a * a * b, 4)
  return {
    text: `Perimetrul unui dreptunghi este de ${per} cm, iar dimensiunile sale sunt direct proporționale cu numerele ${p} și ${q}. Acest dreptunghi reprezintă desfășurarea în plan a suprafeței laterale a unui cilindru circular drept. Determinați volumul maxim posibil al acestui cilindru.`,
    solution: lines(
      `Semiperimetrul este ${a + b} cm, deci dimensiunile sunt ${a} cm și ${b} cm.`,
      `Dacă lungimea cercului de bază este ${b} cm și $h = ${a}$ cm, atunci $R = \\frac{${b / 2}}{\\pi}$ și $V = \\pi R^2 h = \\frac{${V}}{\\pi}$ cm³.`,
      `În celălalt caz ($2\\pi R = ${a}$, $h = ${b}$) obținem $V = \\frac{${other}}{\\pi}$ cm³, mai mic. Deci volumul maxim este $\\frac{${V}}{\\pi}$ cm³.`,
    ),
    noFig: true,
    verify: () => {
      const vol = (c: number, h: number) => Math.PI * (c / (2 * Math.PI)) ** 2 * h
      return a * q === b * p && 2 * (a + b) === per && close(Math.max(vol(a, b), vol(b, a)), (b * b * a) / 4 / Math.PI)
    },
  }
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm38-frustums', label: '', topic: 'Geometrie', joins: 'viii-frustums',
    forms: {
      1: [cmFrustumQuadAt, cmFrustumTriH, cmFrustumHexM, cmFrustumQuadH, cmFrustumTriAt, cmFrustumHexAngle, cmFrustumQuadDiag, cmFrustumTriApothems, cmFrustumHexApex, cmFrustumQuadEdge60, cmFrustumTriFace],
      2: [cmFrustumFromAreas, cmFrustumTriFromV, cmFrustumHexRatio, cmFrustumQuadPyramidArea, cmFrustumTriAreaRatio],
      3: [cmFrustumTriEdgeSum, cmFrustumTriCircum, cmFrustumQuadPerp, cmFrustumQuadFromV, cmFrustumTriFromEdge],
    },
  },
  {
    id: 'viii-cm38-cylinder', label: '', topic: 'Geometrie', joins: 'viii-round',
    forms: {
      1: [cmCylBasic, cmCylFromDiameter, cmCylUnits, cmCylRelation, cmCylTable, cmCylFromBase, cmCylSectionG, cmCylSquareArea, cmCylEqualDisc],
      2: [cmCylConsecutive, cmCylDifference, cmCylRootHeight, cmCylAreaPart, cmCylSum, cmCylSectionBase, cmCylRatio],
      3: [cmCylDiagAngles, cmCylSameNumber, cmCylRatioPerimeter, cmCylPour, cmCylPumpkin, cmCylTaller, cmCylWider, cmCylRectangle],
    },
  },
]
