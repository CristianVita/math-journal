// Clubul matematicienilor VIII, part II: lesson II.2 (regular prisms, pp. 83–86) and II.3 (the cuboid, pp. 87–90);
// answers on p. 143. Exersare = level 1, Consolidare = 2, Aprofundare = 3. Skipped: "șapte stele" (II.2 ex. 23–25,
// II.3 ex. 21–23). Figures only for II.2 ex. 1, 3 and 5, as in the book.
// Book errors: II.2 5a must be 432(2 + √3), 6a 192(4 + √3), 22c 2592√3; II.3 8c is 66 cm² (126 is the total area).
import { frac, int, pick, rightTriangle, root, rootParts, surd, gcd, type Rng } from './tex'
import type { Made } from './generators'
import { lines, type Kind8 } from './alg8'
import { solidSketch } from './figures'

// ---------- coordinates, for the checks ----------
type P = [number, number, number]
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
const up = (a: P, z: number): P => [a[0], a[1], a[2] + z]
const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: P, b: P): P => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = (a: P) => Math.sqrt(dot(a, a))
const dist = (a: P, b: P) => len(sub(a, b))
const normal = (a: P, b: P, c: P) => cross(sub(b, a), sub(c, a))
const toLine = (p: P, a: P, b: P) => len(cross(sub(p, a), sub(b, a))) / dist(a, b)
const toPlane = (p: P, a: P, b: P, c: P) => Math.abs(dot(sub(p, a), normal(a, b, c))) / len(normal(a, b, c))
const triArea = (a: P, b: P, c: P) => len(normal(a, b, c)) / 2
const deg = (cos: number) => (Math.acos(Math.min(1, Math.max(-1, cos))) * 180) / Math.PI
/** The angle of two lines. */
const lineAngle = (a: P, b: P, c: P, d: P) => deg(Math.abs(dot(sub(b, a), sub(d, c))) / (dist(a, b) * dist(c, d)))
/** The angle of the line ab with the base plane z = 0. */
const baseAngle = (a: P, b: P) => (Math.asin(Math.abs(b[2] - a[2]) / dist(a, b)) * 180) / Math.PI
/** The acute angle of two planes, each by three points. */
const planeAngle = (p: P[], q: P[]) => {
  const n = normal(p[0], p[1], p[2]), m = normal(q[0], q[1], q[2])
  return deg(Math.abs(dot(n, m)) / (len(n) * len(m)))
}
const close = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))
const all = (...l: [number, number][]) => l.every(([a, b]) => close(a, b))

/** The base of the regular prism with n sides, in the plane z = 0, with AB = l along the x axis (A, B in front). */
const basePts = (n: 3 | 4 | 6, l: number): P[] => {
  const out: P[] = [[0, 0, 0]]
  for (let i = 1; i < n; i++) {
    const t = ((i - 1) * 2 * Math.PI) / n
    const [x, y] = out[i - 1]
    out.push([x + l * Math.cos(t), y + l * Math.sin(t), 0])
  }
  return out
}
/** Area, perimeter, lateral area and volume, read from the points of the base. */
const measure = (b: P[], h: number) => {
  const area = Math.abs(b.reduce((s, p, i) => s + p[0] * b[(i + 1) % b.length][1] - p[1] * b[(i + 1) % b.length][0], 0)) / 2
  const per = b.reduce((s, p, i) => s + dist(p, b[(i + 1) % b.length]), 0)
  return { area, per, al: per * h, at: per * h + 2 * area, v: area * h }
}
/** The vertices of a box a × b × c: A, B, C, D, A', B', C', D'. */
const boxPts = (a: number, b: number, c: number): P[] => {
  const base: P[] = [[0, 0, 0], [a, 0, 0], [a, b, 0], [0, b, 0]]
  return [...base, ...base.map((p) => up(p, c))]
}

// ---------- writing ----------
const L = 'abcd'
const items = (...l: string[]) => l.map((t, i) => `${L[i]}) ${t}${i === l.length - 1 ? '.' : ';'}`)
const parts = (...l: string[]) => l.map((t, i) => `${L[i]}) ${t}`)
/** p·√r with its unit. */
const s3 = (p: number, q = 1) => surd(p, q, 3)
const cm = (t: string | number) => `${t}\\text{ cm}`
const cm2 = (t: string | number) => `${t}\\text{ cm}^2`
const cm3 = (t: string | number) => `${t}\\text{ cm}^3`
const dec = (x: number) => String(Math.round(x * 1000) / 1000).replace('.', '{,}')
/** m(n + k√r) with the common factor out. */
const factored = (n: number, k: number, r: number) => {
  const g = gcd(n, k)
  const inside = `${n / g} + ${k / g === 1 ? '' : k / g}\\sqrt{${r}}`
  return g === 1 ? inside : `${g}(${inside})`
}
const pairs = (x: [number, number], y: [number, number], ok: (x: number, y: number) => boolean) => {
  const out: [number, number][] = []
  for (let i = x[0]; i <= x[1]; i++) for (let j = y[0]; j <= y[1]; j++) if (ok(i, j)) out.push([i, j])
  return out
}
const square = (n: number) => Number.isInteger(Math.sqrt(n))

// ---------- figures ----------
const TRI = ['A', 'B', 'C']
const prismFig = (names: string[], l: number, h: number) => {
  const b = basePts(names.length as 3 | 4 | 6, l)
  const pts = Object.fromEntries([...names.map((n, i) => [n, b[i]]), ...names.map((n, i) => [`${n}'`, up(b[i], h)])])
  const sides = names.map((n, i) => {
    const m = names[(i + 1) % names.length]
    return `${n}-${m}-${m}'-${n}'`
  })
  return solidSketch(pts, [names.join('-'), names.map((n) => `${n}'`).join('-'), ...sides].join(' '), 140)
}

// =====================================================================================================
// II.2, Exersare
// =====================================================================================================

/** p. 83, ex. 1 */
export function cmTriPrismFig(rng: Rng): Made {
  const m = int(rng, 1, 8), h = int(rng, 4, 30)
  const a = 2 * m
  const [A, B, C] = basePts(3, m * 2 * Math.sqrt(3))
  return {
    text: lines(`O prismă triunghiulară regulată $ABCA'B'C'$ are $AB = ${s3(a)}$ cm și $AA' = ${h}$ cm, ca în figura alăturată. Calculați:`, ...items('aria laterală a prismei', 'volumul prismei', "$\\angle(AB, A'C')$")),
    solution: lines(...parts(
      `$A_l = 3 \\cdot AB \\cdot AA' = ${cm2(s3(3 * a * h))}$.`,
      `$A_b = \\frac{AB^2\\sqrt{3}}{4} = ${s3(3 * m * m)}$ cm², $V = A_b \\cdot AA' = ${cm3(s3(3 * m * m * h))}$.`,
      "$A'C' \\parallel AC$, deci $\\angle(AB, A'C') = \\angle(AB, AC) = 60^\\circ$.",
    )),
    fig: prismFig(TRI, a * Math.sqrt(3), h),
    verify: () => {
      const M = measure([A, B, C], h)
      return all([M.al, 3 * a * h * Math.sqrt(3)], [M.v, 3 * m * m * h * Math.sqrt(3)], [lineAngle(A, B, up(A, h), up(C, h)), 60])
    },
  }
}

/** p. 83, ex. 2 */
export function cmTriPrismRatio(rng: Rng): Made {
  const [p, q] = pick(rng, [[2, 3], [4, 3], [2, 5], [4, 5], [1, 2], [3, 2]])
  // the side is a whole even number
  const t = int(rng, 1, 8)
  const l = 2 * p * t, h = 2 * q * t
  return {
    text: lines(`O prismă triunghiulară regulată are $h = ${h}$ cm, iar $l = \\frac{${p}}{${q}}h$, unde $l$ este muchia bazei. Calculați:`, ...items('aria totală a prismei', 'volumul prismei', 'lungimea diagonalei unei fețe laterale')),
    solution: lines(`$l = \\frac{${p}}{${q}} \\cdot ${h} = ${l}$ cm, $A_b = \\frac{l^2\\sqrt{3}}{4} = ${s3(l * l, 4)}$ cm².`, ...parts(
      `$A_t = 3lh + 2A_b = ${3 * l * h} + ${s3(l * l, 2)} = ${cm2(factored(3 * l * h, l * l / 2, 3))}$.`,
      `$V = A_b \\cdot h = ${cm3(s3(l * l * h, 4))}$.`,
      `$d = \\sqrt{l^2 + h^2} = \\sqrt{${l * l} + ${h * h}} = ${cm(root(l * l + h * h))}$.`,
    )),
    noFig: true,
    verify: () => {
      const b = basePts(3, l), M = measure(b, h)
      return all([M.at, 3 * l * h + (l * l / 2) * Math.sqrt(3)], [M.v, (l * l * h / 4) * Math.sqrt(3)], [dist(b[0], up(b[1], h)), Math.sqrt(l * l + h * h)])
    },
  }
}

/** p. 84, ex. 3 */
export function cmSquarePrismAngle(rng: Rng): Made {
  const angle = pick(rng, [30, 45, 60])
  const k = int(rng, 1, 10)
  const l = angle === 30 ? 3 * k : int(rng, 2, 24)
  // h = l·√r/q
  const [p, q, r] = angle === 30 ? [k, 1, 6] : angle === 45 ? [l, 1, 2] : [l, 1, 6]
  const h = (p / q) * Math.sqrt(r), ht = surd(p, q, r)
  return {
    text: lines(`Prisma dreaptă $ABCDA'B'C'D'$, ca în figura alăturată, are baza pătratul $ABCD$, cu latura $AB = ${l}$ cm, iar $AA' = ${ht}$ cm. Calculați:`, ...items('aria laterală a prismei', 'volumul prismei', "$\\angle(BD', (ABC))$")),
    solution: lines(...parts(
      `$A_l = 4 \\cdot AB \\cdot AA' = ${cm2(surd(4 * l * p, q, r))}$.`,
      `$V = AB^2 \\cdot AA' = ${cm3(surd(l * l * p, q, r))}$.`,
      `$DD' \\perp (ABC)$, deci unghiul este $\\angle D'BD$, cu $\\operatorname{tg}(\\angle D'BD) = \\frac{DD'}{BD} = \\frac{${ht}}{${surd(l, 1, 2)}} = ${angle === 30 ? '\\frac{\\sqrt{3}}{3}' : angle === 45 ? '1' : '\\sqrt{3}'}$, adică $${angle}^\\circ$.`,
    )),
    fig: prismFig(['A', 'B', 'C', 'D'], l, h),
    verify: () => {
      const b = basePts(4, l), M = measure(b, h)
      return all([M.al, (4 * l * p / q) * Math.sqrt(r)], [M.v, (l * l * p / q) * Math.sqrt(r)], [baseAngle(b[1], up(b[3], h)), angle])
    },
  }
}

/** p. 84, ex. 4 */
export function cmSquarePrismFromVol(rng: Rng): Made {
  const l = int(rng, 2, 20), h = int(rng, 2, 30)
  const Ab = l * l, V = l * l * h
  return {
    text: lines(`Într-o prismă patrulateră regulată se cunosc $A_b = ${Ab}$ cm² și $V = ${V}$ cm³. Calculați:`, ...items('înălțimea prismei', 'lungimea laturii bazei prismei', 'aria totală a prismei')),
    solution: lines(...parts(
      `$h = \\frac{V}{A_b} = \\frac{${V}}{${Ab}} = ${cm(h)}$.`,
      `$l = \\sqrt{A_b} = \\sqrt{${Ab}} = ${cm(l)}$.`,
      `$A_t = 4lh + 2A_b = ${4 * l * h} + ${2 * Ab} = ${cm2(4 * l * h + 2 * Ab)}$.`,
    )),
    noFig: true,
    verify: () => {
      const M = measure(basePts(4, l), h)
      return all([M.area, Ab], [M.v, V], [M.at, 4 * l * h + 2 * Ab])
    },
  }
}

/** p. 84, ex. 5 */
export function cmHexPrismFig(rng: Rng): Made {
  const a = 2 * int(rng, 1, 15), tall = pick(rng, [false, true])
  const h = tall ? a * Math.sqrt(3) : a
  const NAMES = ['A', 'B', 'C', 'D', 'E', 'F']
  const given = tall ? `$AB = ${a}$ cm și $AA' = ${s3(a)}$ cm` : `$AB = AA' = ${a}$ cm`
  const at = tall ? s3(9 * a * a) : factored(6 * a * a, 3 * a * a, 3)
  const atV = tall ? 9 * a * a * Math.sqrt(3) : 6 * a * a + 3 * a * a * Math.sqrt(3)
  const v = tall ? frac(9 * a * a * a, 2) : s3(3 * a * a * a, 2)
  const vV = tall ? (9 * a * a * a) / 2 : (3 * a * a * a * Math.sqrt(3)) / 2
  const angle = tall ? 60 : 45
  return {
    text: lines(`Prisma hexagonală regulată $ABCDEFA'B'C'D'E'F'$, ca în figura alăturată, are ${given}. Calculați:`, ...items('aria totală a prismei', 'volumul prismei', "$\\angle((BCE), (BC'E'))$")),
    solution: lines(`$A_b = \\frac{3 \\cdot AB^2\\sqrt{3}}{2} = ${s3(3 * a * a, 2)}$ cm².`, ...parts(
      `$A_t = 6 \\cdot AB \\cdot AA' + 2A_b = ${cm2(at)}$.`,
      `$V = A_b \\cdot AA' = ${cm3(v)}$.`,
      `$(BCE)$ este planul bazei. Cele două plane se intersectează după paralela prin $B$ la $CE$; cum $BC \\perp CE$, $BC$ și $BC'$ sunt perpendiculare pe această dreaptă. Unghiul este $\\angle C'BC$, cu $\\operatorname{tg}(\\angle C'BC) = \\frac{CC'}{BC} = ${tall ? '\\sqrt{3}' : '1'}$, adică $${angle}^\\circ$.`,
    )),
    fig: prismFig(NAMES, a, h),
    verify: () => {
      const b = basePts(6, a), M = measure(b, h)
      return all([M.at, atV], [M.v, vV], [planeAngle([b[1], b[2], b[4]], [b[1], up(b[2], h), up(b[4], h)]), angle])
    },
  }
}

/** p. 84, ex. 6 */
export function cmHexPrismSection(rng: Rng): Made {
  const l = int(rng, 2, 30), s = 2 * l
  return {
    text: lines(`În prisma hexagonală regulată $ABCDEFA'B'C'D'E'F'$, secțiunea $ADD'A'$ este un pătrat cu latura de ${s} cm. Calculați:`, ...items('aria totală a prismei', 'volumul prismei', "$\\angle(AD', (ABC))$")),
    solution: lines(`$AD = 2 \\cdot AB$, deci $AB = ${l}$ cm, iar $AA' = ${s}$ cm. $A_b = \\frac{3 \\cdot AB^2\\sqrt{3}}{2} = ${s3(3 * l * l, 2)}$ cm².`, ...parts(
      `$A_t = 6 \\cdot ${l} \\cdot ${s} + 2A_b = ${cm2(factored(6 * l * s, 3 * l * l, 3))}$.`,
      `$V = A_b \\cdot AA' = ${cm3(s3(3 * l * l * l))}$.`,
      `$DD' \\perp (ABC)$ și $DD' = AD$, deci $\\angle(AD', (ABC)) = \\angle D'AD = 45^\\circ$.`,
    )),
    noFig: true,
    verify: () => {
      const b = basePts(6, l), M = measure(b, s)
      return all([dist(b[0], b[3]), s], [M.at, 6 * l * s + 3 * l * l * Math.sqrt(3)], [M.v, 3 * l ** 3 * Math.sqrt(3)], [baseAngle(b[0], up(b[3], s)), 45])
    },
  }
}

/** p. 84, ex. 7 */
export function cmSquarePrismDirect(rng: Rng): Made {
  const l = int(rng, 2, 30), h = int(rng, 2, 30)
  return {
    text: lines(`O prismă patrulateră regulată $ABCDA'B'C'D'$ are $l = ${l}$ cm și $h = ${h}$ cm. Calculați:`, ...items("$\\angle(AB, A'C')$", "aria totală a prismei $ABCDA'B'C'D'$", "volumul prismei $ABCDA'B'C'D'$")),
    solution: lines(...parts(
      "$A'C' \\parallel AC$, deci $\\angle(AB, A'C') = \\angle CAB = 45^\\circ$.",
      `$A_t = 4lh + 2l^2 = ${4 * l * h} + ${2 * l * l} = ${cm2(4 * l * h + 2 * l * l)}$.`,
      `$V = l^2 h = ${l * l} \\cdot ${h} = ${cm3(l * l * h)}$.`,
    )),
    noFig: true,
    verify: () => {
      const b = basePts(4, l), M = measure(b, h)
      return all([lineAngle(b[0], b[1], up(b[0], h), up(b[2], h)), 45], [M.at, 4 * l * h + 2 * l * l], [M.v, l * l * h])
    },
  }
}

/** p. 84, ex. 8 */
export function cmSquarePrismFace(rng: Rng): Made {
  const l = int(rng, 2, 25), h = int(rng, 2, 25)
  return {
    text: lines(`Prisma patrulateră regulată $ABCDA'B'C'D'$ are înălțimea $AA' = ${h}$ cm, iar aria feței $ABB'A'$ este de ${l * h} cm². Calculați:`, ...items("aria laterală a prismei $ABCDA'B'C'D'$", "lungimea unei muchii a bazei prismei $ABCDA'B'C'D'$", "volumul prismei $ABCDA'B'C'D'$")),
    solution: lines(...parts(
      `$A_l = 4 \\cdot ${l * h} = ${cm2(4 * l * h)}$.`,
      `$AB = \\frac{${l * h}}{${h}} = ${cm(l)}$.`,
      `$V = AB^2 \\cdot AA' = ${l * l} \\cdot ${h} = ${cm3(l * l * h)}$.`,
    )),
    noFig: true,
    verify: () => {
      const b = basePts(4, l), M = measure(b, h)
      return all([2 * triArea(b[0], b[1], up(b[1], h)), l * h], [M.al, 4 * l * h], [M.v, l * l * h])
    },
  }
}

/** p. 84, ex. 9 */
export function cmTriPrismFromBase(rng: Rng): Made {
  const k = int(rng, 1, 15), l = 2 * k, h = int(rng, 2, 20)
  return {
    text: lines(`O prismă triunghiulară regulată are $A_b = ${s3(k * k)}$ cm² și $h = ${h}$ cm. Calculați:`, ...items('volumul prismei', 'lungimea muchiei bazei prismei', 'aria laterală a prismei')),
    solution: lines(...parts(
      `$V = A_b \\cdot h = ${cm3(s3(k * k * h))}$.`,
      `$\\frac{l^2\\sqrt{3}}{4} = ${s3(k * k)}$, deci $l^2 = ${l * l}$ și $l = ${cm(l)}$.`,
      `$A_l = 3lh = ${cm2(3 * l * h)}$.`,
    )),
    noFig: true,
    verify: () => {
      const M = measure(basePts(3, l), h)
      return all([M.area, k * k * Math.sqrt(3)], [M.v, k * k * h * Math.sqrt(3)], [M.al, 3 * l * h])
    },
  }
}

/** p. 84, ex. 10 */
export function cmTriPrismFromTotal(rng: Rng): Made {
  const k = int(rng, 1, 10), l = 2 * k, t = int(rng, 1, 12)
  // h = t√3
  const At = 2 * k * k + 6 * k * t
  return {
    text: lines(`O prismă triunghiulară regulată are $l = ${l}$ cm și $A_t = ${s3(At)}$ cm². Calculați:`, ...items('aria bazei prismei', 'aria laterală a prismei', 'volumul prismei')),
    solution: lines(...parts(
      `$A_b = \\frac{l^2\\sqrt{3}}{4} = ${cm2(s3(k * k))}$.`,
      `$A_l = A_t - 2A_b = ${cm2(s3(6 * k * t))}$.`,
      `$h = \\frac{A_l}{3l} = ${cm(s3(t))}$, deci $V = A_b \\cdot h = ${cm3(3 * k * k * t)}$.`,
    )),
    noFig: true,
    verify: () => {
      const M = measure(basePts(3, l), t * Math.sqrt(3))
      return all([M.at, At * Math.sqrt(3)], [M.area, k * k * Math.sqrt(3)], [M.al, 6 * k * t * Math.sqrt(3)], [M.v, 3 * k * k * t])
    },
  }
}

/** p. 85, ex. 11 */
export function cmHexPrismFromVol(rng: Rng): Made {
  const k = int(rng, 1, 10), l = 2 * k, h = int(rng, 2, 20)
  const V = 6 * k * k * h
  const [other, ang] = pick(rng, [["E'F'", 60], ["F'A'", 60], ["D'E'", 0], ["C'D'", 60], ["B'C'", 60]] as const)
  const why: Record<string, string> = {
    "E'F'": "$E'F' \\parallel EF$, iar dreptele $AB$ și $EF$ formează un unghi de $60^\\circ$",
    "F'A'": "$F'A' \\parallel FA$, iar $\\angle FAB = 120^\\circ$",
    "D'E'": "$D'E' \\parallel DE \\parallel AB$",
    "C'D'": "$C'D' \\parallel CD$, iar dreptele $AB$ și $CD$ formează un unghi de $60^\\circ$",
    "B'C'": "$B'C' \\parallel BC$, iar $\\angle ABC = 120^\\circ$",
  }
  const idx: Record<string, [number, number]> = { "E'F'": [4, 5], "F'A'": [5, 0], "D'E'": [3, 4], "C'D'": [2, 3], "B'C'": [1, 2] }
  return {
    text: lines(`Se consideră prisma hexagonală regulată $ABCDEFA'B'C'D'E'F'$, în care $V = ${s3(V)}$ cm³, iar $l = ${l}$ cm. Calculați:`, ...items(`măsura unghiului $\\angle(AB, ${other})$`, "aria bazei prismei $ABCDEFA'B'C'D'E'F'$", "înălțimea prismei $ABCDEFA'B'C'D'E'F'$")),
    solution: lines(...parts(
      `${why[other]}, deci unghiul are $${ang}^\\circ$.`,
      `$A_b = \\frac{3l^2\\sqrt{3}}{2} = ${cm2(s3(6 * k * k))}$.`,
      `$h = \\frac{V}{A_b} = ${cm(h)}$.`,
    )),
    noFig: true,
    verify: () => {
      const b = basePts(6, l), M = measure(b, h), [i, j] = idx[other]
      return all([M.v, V * Math.sqrt(3)], [M.area, 6 * k * k * Math.sqrt(3)]) && Math.abs(lineAngle(b[0], b[1], up(b[i], h), up(b[j], h)) - ang) < 1e-5
    },
  }
}

// =====================================================================================================
// II.2, Consolidare
// =====================================================================================================

/** [D'M, h, n]: MD = √(h² + D'M²) and MA = √((n·D'M)² + MD²) are both whole. */
const DM = (() => {
  const out: [number, number, number][] = []
  for (let n = 2; n <= 4; n++) for (let x = 1; x <= 40; x++) for (let h = 1; h <= 80; h++) {
    if (square(x * x + h * h) && square((n * x) ** 2 + x * x + h * h)) out.push([x, h, n])
  }
  return out
})()

/** p. 85, ex. 12 */
export function cmSquarePrismPoint(rng: Rng): Made {
  const [x, h, n] = pick(rng, DM)
  const l = n * x, md = Math.round(Math.hypot(x, h)), ma = Math.round(Math.hypot(l, md))
  return {
    text: lines(`$ABCDA'B'C'D'$ este o prismă patrulateră regulată, cu $l = AB = ${l}$ cm și $MA = ${ma}$ cm, unde $M \\in (D'C')$ și $${n} \\cdot D'M = D'C'$. Calculați:`, ...items('lungimea segmentului $MD$', "înălțimea prismei $ABCDA'B'C'D'$", "volumul prismei $ABCDA'B'C'D'$")),
    solution: lines(...parts(
      `$AD \\perp (DCC')$, deci $AD \\perp MD$: $MD = \\sqrt{MA^2 - AD^2} = \\sqrt{${ma * ma} - ${l * l}} = ${cm(md)}$.`,
      `$D'M = \\frac{${l}}{${n}} = ${x}$ cm, deci $h = DD' = \\sqrt{MD^2 - D'M^2} = \\sqrt{${md * md} - ${x * x}} = ${cm(h)}$.`,
      `$V = AB^2 \\cdot h = ${l * l} \\cdot ${h} = ${cm3(l * l * h)}$.`,
    )),
    noFig: true,
    verify: () => {
      const b = basePts(4, l), D1 = up(b[3], h), C1 = up(b[2], h)
      const M: P = [D1[0] + (C1[0] - D1[0]) / n, D1[1] + (C1[1] - D1[1]) / n, h]
      return all([dist(M, b[0]), ma], [dist(M, b[3]), md], [measure(b, h).v, l * l * h])
    },
  }
}

/** [k, h]: the side is 3k and h makes a right triangle with it. */
const R13 = pairs([1, 20], [1, 90], (k, h) => square(9 * k * k + h * h))

/** p. 85, ex. 13 */
export function cmTriPrismRadius(rng: Rng): Made {
  const [k, h] = pick(rng, R13)
  const l = 3 * k, d = Math.round(Math.hypot(l, h))
  const sin = s3(l, 2 * d)
  return {
    text: lines(`Prisma triunghiulară regulată $ABCA'B'C'$ are raza cercului circumscris bazei egală cu $${s3(k)}$ cm și aria laterală egală cu ${3 * l * h} cm². Calculați:`, ...items('lungimea segmentului $AB$', "volumul prismei $ABCA'B'C'$", "$\\sin \\angle(B'C, (ABB'))$")),
    solution: lines(...parts(
      `$R = \\frac{AB\\sqrt{3}}{3}$, deci $AB = R\\sqrt{3} = ${cm(l)}$.`,
      `$h = \\frac{A_l}{3 \\cdot AB} = ${h}$ cm, $V = \\frac{AB^2\\sqrt{3}}{4} \\cdot h = ${cm3(s3(l * l * h, 4))}$.`,
      `Fie $P$ mijlocul lui $AB$: $CP \\perp (ABB')$, deci proiecția lui $B'C$ este $B'P$, iar $\\sin \\angle CB'P = \\frac{CP}{B'C}$. $CP = ${s3(l, 2)}$ cm, $B'C = \\sqrt{${l * l} + ${h * h}} = ${d}$ cm, deci sinusul este $${sin}$.`,
    )),
    noFig: true,
    verify: () => {
      const [A, B, C] = basePts(3, l), B1 = up(B, h)
      const G: P = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, 0]
      const M = measure([A, B, C], h)
      return all([dist(G, A), k * Math.sqrt(3)], [M.al, 3 * l * h], [M.v, (l * l * h / 4) * Math.sqrt(3)], [toPlane(C, A, B, B1) / dist(B1, C), (l / (2 * d)) * Math.sqrt(3)])
    },
  }
}

/** p. 85, ex. 14 */
export function cmHexToTri(rng: Rng): Made {
  const l = int(rng, 1, 30), h = int(rng, 2, 40)
  return {
    text: lines(`Se consideră prisma hexagonală regulată $ABCDEFA'B'C'D'E'F'$, cu $AB = ${l}$ cm și $AA' = ${h}$ cm.`, ...items("Arătați că prisma $ACEA'C'E'$ este regulată", "Calculați raportul dintre volumul prismei $ABCDEFA'B'C'D'E'F'$ și volumul prismei $ACEA'C'E'$", "Calculați raportul dintre aria laterală a prismei $ABCDEFA'B'C'D'E'F'$ și aria laterală a prismei $ACEA'C'E'$")),
    solution: lines(...parts(
      `Triunghiurile $ABC$, $CDE$, $EFA$ sunt congruente (L.U.L.), deci $AC = CE = EA = ${s3(l)}$ cm: bazele sunt triunghiuri echilaterale, iar muchiile laterale sunt perpendiculare pe baze.`,
      `$V_6 = \\frac{3 \\cdot ${l * l}\\sqrt{3}}{2} \\cdot ${h} = ${s3(3 * l * l * h, 2)}$, $V_3 = \\frac{(${s3(l)})^2\\sqrt{3}}{4} \\cdot ${h} = ${s3(3 * l * l * h, 4)}$, deci $\\frac{V_6}{V_3} = 2$.`,
      `$\\frac{6 \\cdot ${l} \\cdot ${h}}{3 \\cdot ${s3(l)} \\cdot ${h}} = \\frac{2}{\\sqrt{3}} = \\frac{2\\sqrt{3}}{3}$.`,
    )),
    noFig: true,
    verify: () => {
      const b = basePts(6, l), t = [b[0], b[2], b[4]]
      const six = measure(b, h), three = measure(t, h)
      return all([dist(t[0], t[1]), dist(t[1], t[2])], [dist(t[0], t[1]), dist(t[0], t[2])], [six.v / three.v, 2], [six.al / three.al, 2 / Math.sqrt(3)])
    },
  }
}

/** [a, h, d] with d² = a² + h². */
const TRIPLES = (() => {
  const out: [number, number, number][] = []
  for (let a = 2; a <= 48; a++) for (let h = 2; h <= 60; h++) if (square(a * a + h * h)) out.push([a, h, Math.round(Math.hypot(a, h))])
  return out
})()

/** p. 85, ex. 15 */
export function cmSquarePrismToCO(rng: Rng): Made {
  const [a, h, d] = pick(rng, TRIPLES)
  // AB = a√2, OC = a
  const dt = dec(Math.round((a * h * 1000) / d) / 1000)
  const value = (a * h * 1000) % d === 0 ? dt : frac(a * h, d)
  return {
    text: lines(`Prisma patrulateră regulată $ABCDA'B'C'D'$ are $AB = ${surd(a, 1, 2)}$ cm și $AA' = ${h}$ cm. Calculați:`, ...items("aria laterală a prismei $ABCDA'B'C'D'$", "volumul prismei $ABCDA'B'C'D'$", "distanța de la vârful $A$ la dreapta $C'O$, unde $\\{O\\} = AC \\cap BD$")),
    solution: lines(...parts(
      `$A_l = 4 \\cdot AB \\cdot AA' = ${cm2(surd(4 * a * h, 1, 2))}$.`,
      `$V = AB^2 \\cdot AA' = ${cm3(2 * a * a * h)}$.`,
      `$AC = ${2 * a}$, $AO = OC = ${a}$ cm, $C'O = \\sqrt{OC^2 + CC'^2} = ${d}$ cm. Aria triunghiului $AOC'$ este $\\frac{AO \\cdot CC'}{2} = \\frac{C'O \\cdot d(A, C'O)}{2}$, deci $d(A, C'O) = \\frac{${a} \\cdot ${h}}{${d}} = ${cm(value)}$.`,
    )),
    noFig: true,
    verify: () => {
      const b = basePts(4, a * Math.SQRT2), M = measure(b, h)
      return all([M.al, 4 * a * h * Math.SQRT2], [M.v, 2 * a * a * h], [toLine(b[0], up(b[2], h), mid(b[0], b[2])), (a * h) / d])
    },
  }
}

/** p. 85, ex. 16 */
export function cmTriPrismCos(rng: Rng): Made {
  const k = int(rng, 1, 9), h = int(rng, 1, 20)
  const l = 2 * k, V = k * k * h
  // cos = k√3 / √(h² + 3k²)
  const D = h * h + 3 * k * k
  const [s, m] = rootParts(3 * D)
  const cos = surd(k * s, D, m)
  return {
    text: lines(`O prismă triunghiulară regulată $ABCA'B'C'$ are $l = ${l}$ cm și volumul $V = ${s3(V)}$ cm³. Calculați:`, ...items('aria bazei prismei', 'înălțimea prismei', "$\\cos \\angle((AB'C'), (ABC))$")),
    solution: lines(...parts(
      `$A_b = \\frac{l^2\\sqrt{3}}{4} = ${cm2(s3(k * k))}$.`,
      `$h = \\frac{V}{A_b} = ${cm(h)}$.`,
      `$(AB'C')$ face cu $(ABC)$ același unghi ca și cu $(A'B'C')$. Fie $M$ mijlocul lui $B'C'$: $A'M \\perp B'C'$ și $AM \\perp B'C'$, deci unghiul este $\\angle AMA'$. $A'M = ${s3(k)}$, $AM = \\sqrt{A'M^2 + h^2} = ${root(D)}$, deci $\\cos = \\frac{A'M}{AM} = ${cos}$.`,
    )),
    noFig: true,
    verify: () => {
      const [A, B, C] = basePts(3, l), M = measure([A, B, C], h)
      return all([M.area, k * k * Math.sqrt(3)], [M.v, V * Math.sqrt(3)], [Math.cos((planeAngle([A, up(B, h), up(C, h)], [A, B, C]) * Math.PI) / 180), (k * Math.sqrt(3)) / Math.sqrt(D)])
    },
  }
}

/** [l4, h4, h6] with l6 = 4·l4·h4 / (6·h6) whole. */
const SAME_AL = (() => {
  const out: [number, number, number, number][] = []
  for (let l = 3; l <= 24; l++) for (let h = 2; h <= 20; h++) for (let k = 2; k <= 20; k++) {
    if ((4 * l * h) % (6 * k) === 0 && h !== k && (4 * l * h) / (6 * k) >= 2) out.push([l, h, k, (4 * l * h) / (6 * k)])
  }
  return out
})()

/** p. 85, ex. 17 */
export function cmTwoPrismsLateral(rng: Rng): Made {
  const [l, h, k, m] = pick(rng, SAME_AL)
  const V4 = l * l * h
  // V6 = (3√3/2)·m²·k
  const ratio = s3(3 * m * m * k, 2 * V4)
  return {
    text: lines(`O prismă patrulateră regulată, cu muchia bazei $l_4 = ${l}$ cm și înălțimea $h_4 = ${h}$ cm, are aria laterală egală cu aria laterală a unei prisme hexagonale regulate cu înălțimea $h_6 = ${k}$ cm. Calculați:`, ...items('volumul prismei patrulatere', 'lungimea $l_6$ a muchiei bazei prismei hexagonale', 'valoarea raportului dintre volumul prismei hexagonale și volumul prismei patrulatere')),
    solution: lines(...parts(
      `$V_4 = l_4^2 \\cdot h_4 = ${cm3(V4)}$.`,
      `$A_l = 4 \\cdot ${l} \\cdot ${h} = ${4 * l * h}$, deci $6 \\cdot l_6 \\cdot ${k} = ${4 * l * h}$ și $l_6 = ${cm(m)}$.`,
      `$V_6 = \\frac{3l_6^2\\sqrt{3}}{2} \\cdot h_6 = ${s3(3 * m * m * k, 2)}$ cm³, deci $\\frac{V_6}{V_4} = ${ratio}$.`,
    )),
    noFig: true,
    verify: () => {
      const four = measure(basePts(4, l), h), six = measure(basePts(6, m), k)
      return all([four.al, six.al], [four.v, V4], [six.v / four.v, ((3 * m * m * k) / (2 * V4)) * Math.sqrt(3)])
    },
  }
}

/** p. 86, ex. 18 */
export function cmEqualPrisms(rng: Rng): Made {
  const a = int(rng, 1, 15), b = int(rng, 1, 12)
  const h6 = 3 * b, l3 = 3 * a, h3 = 2 * b
  return {
    text: lines(`O prismă hexagonală regulată are $l_6 = ${a}$ cm și $h_6 = ${h6}$ cm, iar o prismă triunghiulară regulată are $l_3 = ${l3}$ cm și $h_3 = ${h3}$ cm. Arătați că:`, ...items('cele două prisme au ariile laterale egale', 'cele două prisme au volumele egale')),
    solution: lines(...parts(
      `$6 \\cdot ${a} \\cdot ${h6} = ${6 * a * h6}$ cm², iar $3 \\cdot ${l3} \\cdot ${h3} = ${3 * l3 * h3}$ cm².`,
      `$V_6 = \\frac{3 \\cdot ${a * a}\\sqrt{3}}{2} \\cdot ${h6} = ${s3(3 * a * a * h6, 2)}$ cm³, iar $V_3 = \\frac{${l3 * l3}\\sqrt{3}}{4} \\cdot ${h3} = ${s3(l3 * l3 * h3, 4)}$ cm³.`,
    )),
    noFig: true,
    verify: () => {
      const six = measure(basePts(6, a), h6), three = measure(basePts(3, l3), h3)
      return all([six.al, three.al], [six.v, three.v])
    },
  }
}

// =====================================================================================================
// II.2, Aprofundare
// =====================================================================================================

/** [n, m]: AB = n·a, AA' = 2m·a, so AM = m·a; the distance nm/√(2m² + n²) stays small under the root. */
const NM = pairs([1, 12], [1, 12], (n, m) => rootParts(2 * m * m + n * n)[1] <= 6)

/** p. 86, ex. 19 */
export function cmSquarePrismLetters(rng: Rng): Made {
  const [n, m] = pick(rng, NM)
  const at = 2 * n * n + 8 * n * m, v = 2 * n * n * m
  const [s, r] = rootParts(2 * m * m + n * n)
  // d = n·m / (s√r)
  const d = surd(n * m, s * r, r)
  const co = (t: string) => (t === '1' ? '' : t)
  return {
    text: lines(`În prisma patrulateră regulată $ABCDA'B'C'D'$ se dau $AB = ${co(String(n))}a$ și $AA' = ${2 * m}a$. Exprimați în funcție de $a$:`, ...items("aria totală a prismei $ABCDA'B'C'D'$", "volumul prismei $ABCDA'B'C'D'$", "distanța $d(A, (MBD))$, unde $M$ este mijlocul muchiei $AA'$")),
    solution: lines(...parts(
      `$A_t = 4 \\cdot AB \\cdot AA' + 2AB^2 = ${at}a^2$.`,
      `$V = AB^2 \\cdot AA' = ${v}a^3$.`,
      `$AM = ${co(String(m))}a$, iar $AB$, $AD$, $AM$ sunt perpendiculare două câte două, deci $\\frac{1}{d^2} = \\frac{1}{AB^2} + \\frac{1}{AD^2} + \\frac{1}{AM^2}$. Rezultă $d(A, (MBD)) = ${co(d)}a$.`,
    )),
    noFig: true,
    verify: () => {
      const b = basePts(4, n), M = measure(b, 2 * m)
      return all([M.at, at], [M.v, v], [toPlane(b[0], [0, 0, m], b[1], b[3]), (n * m) / (s * Math.sqrt(r))])
    },
  }
}

/** p. 86, ex. 20 */
export function cmTriPrismTwoAreas(rng: Rng): Made {
  const k = int(rng, 1, 9), l = 2 * k, h = int(rng, 2, 20)
  const Al = 3 * l * h, two = 2 * k * k
  const g = gcd(Al, two)
  return {
    text: lines(`Prisma triunghiulară regulată $ABCA'B'C'$ are $A_l = ${Al}$ cm², iar $A_t = ${g}(${Al / g} + ${two / g === 1 ? '' : two / g}\\sqrt{3})$ cm². Calculați:`, ...items("aria unei baze a prismei $ABCA'B'C'$", "lungimea unei muchii a bazei prismei $ABCA'B'C'$", "volumul prismei $ABCA'B'C'$")),
    solution: lines(...parts(
      `$2A_b = A_t - A_l = ${s3(two)}$, deci $A_b = ${cm2(s3(k * k))}$.`,
      `$\\frac{l^2\\sqrt{3}}{4} = ${s3(k * k)}$, deci $l = ${cm(l)}$.`,
      `$h = \\frac{A_l}{3l} = ${h}$ cm, deci $V = A_b \\cdot h = ${cm3(s3(k * k * h))}$.`,
    )),
    noFig: true,
    verify: () => {
      const M = measure(basePts(3, l), h)
      return all([M.al, Al], [M.at, Al + two * Math.sqrt(3)], [M.area, k * k * Math.sqrt(3)], [M.v, k * k * h * Math.sqrt(3)])
    },
  }
}

/** p. 86, ex. 21 */
export function cmTriPrismSqrtTwo(rng: Rng): Made {
  const t = int(rng, 1, 25), l = 2 * t
  const g = gcd(12 * t * t, 2 * t * t)
  const at = `${g}(${2 * t * t / g === 1 ? '' : (2 * t * t) / g}\\sqrt{3} + ${(12 * t * t) / g}\\sqrt{2})a^2`
  const k = (n: number) => (n === 1 ? '' : String(n))
  return {
    text: lines(`Considerăm prisma triunghiulară regulată $ABCA'B'C'$, în care $AB = ${l}a$ și $CC' = ${surd(l, 1, 2)}a$, iar punctul $M$ este mijlocul muchiei $AA'$. Calculați:`, ...items('aria totală și volumul prismei', 'aria triunghiului $MBC$', '$\\cos \\angle((MBC), (ABC))$', "$\\angle(A'B, AC')$")),
    solution: lines(...parts(
      `$A_l = 3 \\cdot AB \\cdot CC' = ${surd(12 * t * t, 1, 2)}a^2$, $A_b = ${k(t * t) ? s3(t * t) : '\\sqrt{3}'}a^2$, deci $A_t = ${at}$ și $V = A_b \\cdot CC' = ${surd(2 * t * t * t, 1, 6)}a^3$.`,
      `Fie $N$ mijlocul lui $BC$: $AN = ${s3(t)}a$, $AM = ${surd(t, 1, 2)}a$, $MN = \\sqrt{AM^2 + AN^2} = ${surd(t, 1, 5)}a$ și $A_{MBC} = \\frac{BC \\cdot MN}{2} = ${surd(t * t, 1, 5)}a^2$.`,
      `$AN \\perp BC$ și $MN \\perp BC$, deci $\\cos \\angle MNA = \\frac{AN}{MN} = \\frac{\\sqrt{15}}{5}$.`,
      `Fie $D'$ astfel încât $AC'D'B$ să fie paralelogram, deci $BD' \\parallel AC'$. Atunci $BD' = AC' = ${surd(2 * t, 1, 3)}a$, $A'B = ${surd(2 * t, 1, 3)}a$, iar $A'D' = AB\\sqrt{3} = ${surd(2 * t, 1, 3)}a$ (diagonala rombului $A'B'D'C'$): triunghiul $A'BD'$ este echilateral, deci unghiul are $60^\\circ$.`,
    )),
    noFig: true,
    verify: () => {
      const h = l * Math.SQRT2
      const [A, B, C] = basePts(3, l), M = measure([A, B, C], h)
      const Mid = up(A, h / 2)
      return all(
        [M.at, 2 * t * t * Math.sqrt(3) + 12 * t * t * Math.SQRT2],
        [M.v, 2 * t * t * t * Math.sqrt(6)],
        [triArea(Mid, B, C), t * t * Math.sqrt(5)],
        [Math.cos((planeAngle([Mid, B, C], [A, B, C]) * Math.PI) / 180), Math.sqrt(15) / 5],
        [lineAngle(up(A, h), B, A, up(C, h)), 60],
      )
    },
  }
}

/** p. 86, ex. 22 */
export function cmHexPrismE(rng: Rng): Made {
  const m = int(rng, 1, 14), angle = pick(rng, [30, 45, 60])
  // AB = m, AE = m√3, E'A = D
  const [hp, hr] = angle === 30 ? [m, 1] : angle === 45 ? [m, 3] : [3 * m, 1]
  const [dp, dr] = angle === 30 ? [2 * m, 1] : angle === 45 ? [m, 6] : [2 * m, 3]
  const h = hp * Math.sqrt(hr)
  const alT = surd(6 * m * hp, 1, hr)
  const [vs, vr] = rootParts(3 * hr)
  const vT = surd(3 * m * m * hp * vs, 2, vr)
  return {
    text: lines(`Se consideră o prismă hexagonală regulată $ABCDEFA'B'C'D'E'F'$, în care $\\angle(AE', (ABC)) = ${angle}^\\circ$ și $d(E', AB) = ${surd(dp, 1, dr)}$ cm. Calculați:`, ...items("lungimea înălțimii prismei $ABCDEFA'B'C'D'E'F'$", "aria laterală a prismei $ABCDEFA'B'C'D'E'F'$", 'volumul prismei')),
    solution: lines(`$AE \\perp AB$ și $EE' \\perp (ABC)$, deci $E'A \\perp AB$: $E'A = d(E', AB) = ${surd(dp, 1, dr)}$ cm, iar $\\angle E'AE = ${angle}^\\circ$.`, ...parts(
      `$h = EE' = E'A \\cdot \\sin ${angle}^\\circ = ${cm(surd(hp, 1, hr))}$.`,
      `$AE = E'A \\cdot \\cos ${angle}^\\circ = ${s3(m)}$ cm și $AE = AB\\sqrt{3}$, deci $AB = ${m}$ cm și $A_l = 6 \\cdot AB \\cdot h = ${cm2(alT)}$.`,
      `$V = \\frac{3 \\cdot AB^2\\sqrt{3}}{2} \\cdot h = ${cm3(vT)}$.`,
    )),
    noFig: true,
    verify: () => {
      const b = basePts(6, m), E1 = up(b[4], h), M = measure(b, h)
      return all([toLine(E1, b[0], b[1]), dp * Math.sqrt(dr)], [baseAngle(b[0], E1), angle], [M.al, 6 * m * h], [M.v, (3 * m * m * Math.sqrt(3) * h) / 2])
    },
  }
}

// =====================================================================================================
// II.3, Exersare
// =====================================================================================================

/** Three dimensions with a whole diagonal. */
const QUADS = (() => {
  const out: [number, number, number, number][] = []
  for (let a = 1; a <= 30; a++) for (let b = a; b <= 30; b++) for (let c = b; c <= 40; c++) {
    const d2 = a * a + b * b + c * c
    if (square(d2)) out.push([a, b, c, Math.round(Math.sqrt(d2))])
  }
  return out
})()

const boxArea = (a: number, b: number, c: number) => 2 * (a * b + b * c + c * a)
/** The volume and total area of a box, read from its points. */
const boxMeasure = (a: number, b: number, c: number) => {
  const p = boxPts(a, b, c)
  const face = (i: number, j: number, k: number) => 2 * triArea(p[i], p[j], p[k])
  const base = face(0, 1, 2), side = 2 * (face(0, 1, 5) + face(1, 2, 6))
  return { p, base, al: side, at: side + 2 * base, v: base * dist(p[0], p[4]), d: dist(p[0], p[6]) }
}

/** p. 87, ex. 1 */
export function cmBoxDims(rng: Rng): Made {
  const [x, y, z, d] = pick(rng, QUADS)
  const [a, b, c] = rng() < 0.5 ? [x, y, z] : [y, x, z]
  return {
    text: lines(`Se consideră paralelipipedul dreptunghic cu dimensiunile $a = ${a}$ cm, $b = ${b}$ cm și $c = ${c}$ cm. Calculați:`, ...items('volumul paralelipipedului', 'aria totală a paralelipipedului', 'lungimea diagonalei paralelipipedului')),
    solution: lines(...parts(
      `$V = abc = ${cm3(a * b * c)}$.`,
      `$A_t = 2(ab + bc + ca) = 2(${a * b} + ${b * c} + ${c * a}) = ${cm2(boxArea(a, b, c))}$.`,
      `$d = \\sqrt{a^2 + b^2 + c^2} = \\sqrt{${a * a + b * b + c * c}} = ${cm(d)}$.`,
    )),
    noFig: true,
    verify: () => {
      const M = boxMeasure(a, b, c)
      return all([M.v, a * b * c], [M.at, boxArea(a, b, c)], [M.d, d])
    },
  }
}

/** p. 87, ex. 2 */
export function cmBoxBase(rng: Rng): Made {
  const a = int(rng, 3, 25), b = int(rng, 2, a - 1), c = int(rng, 3, 40)
  return {
    text: lines(`Un paralelipiped dreptunghic are dimensiunile bazei de ${a} cm și ${b} cm, iar înălțimea de ${c} cm. Calculați:`, ...items('perimetrul bazei', 'volumul paralelipipedului', 'aria laterală a paralelipipedului')),
    solution: lines(...parts(
      `$P_b = 2(${a} + ${b}) = ${cm(2 * (a + b))}$.`,
      `$V = ${a} \\cdot ${b} \\cdot ${c} = ${cm3(a * b * c)}$.`,
      `$A_l = P_b \\cdot h = ${2 * (a + b)} \\cdot ${c} = ${cm2(2 * (a + b) * c)}$.`,
    )),
    noFig: true,
    verify: () => {
      const M = boxMeasure(a, b, c)
      return all([M.v, a * b * c], [M.al, 2 * (a + b) * c], [dist(M.p[0], M.p[1]) * 2 + dist(M.p[1], M.p[2]) * 2, 2 * (a + b)])
    },
  }
}

/** p. 88, ex. 3–5 */
export function cmBoxAreas(rng: Rng): Made {
  const a = int(rng, 2, 14), b = int(rng, 2, 14), c = int(rng, 1, 15)
  const Ab = a * b, Al = 2 * (a + b) * c, At = Al + 2 * Ab
  const kind = int(rng, 0, 2)
  const t = [
    { given: `aria bazei $A_b = ${Ab}$ cm² și aria laterală $A_l = ${Al}$ cm²`, ask: 'aria totală $A_t$', work: `A_t = A_l + 2A_b = ${Al} + ${2 * Ab} = ${cm2(At)}` },
    { given: `aria bazei $A_b = ${Ab}$ cm² și aria totală $A_t = ${At}$ cm²`, ask: 'aria laterală $A_l$', work: `A_l = A_t - 2A_b = ${At} - ${2 * Ab} = ${cm2(Al)}` },
    { given: `aria laterală $A_l = ${Al}$ cm² și aria totală $A_t = ${At}$ cm²`, ask: 'aria bazei $A_b$', work: `A_b = \\frac{A_t - A_l}{2} = \\frac{${At} - ${Al}}{2} = ${cm2(Ab)}` },
  ][kind]
  return {
    text: `Un paralelipiped dreptunghic are ${t.given}. Calculați ${t.ask} a paralelipipedului.`,
    solution: `$${t.work}$.`,
    noFig: true,
    verify: () => {
      const M = boxMeasure(a, b, c)
      return all([M.base, Ab], [M.al, Al], [M.at, At])
    },
  }
}

const PROP = QUADS.filter(([a, b, c, d]) => a < b && b < c && gcd(gcd(a, b), c) === 1 && d <= 40)

/** p. 88, ex. 6 */
export function cmBoxLetters(rng: Rng): Made {
  const [p, q, r, d] = pick(rng, PROP)
  const k = int(rng, 1, 3)
  const [a, b, c] = [r * k, q * k, p * k]
  return {
    text: lines(`Un paralelipiped dreptunghic are dimensiunile egale cu $${a}a$, $${b}a$ și $${c}a$. Calculați:`, ...items('volumul paralelipipedului', 'aria totală a paralelipipedului', 'lungimea diagonalei paralelipipedului')),
    solution: lines(...parts(
      `$V = ${a}a \\cdot ${b}a \\cdot ${c}a = ${a * b * c}a^3$.`,
      `$A_t = 2(${a * b} + ${b * c} + ${c * a})a^2 = ${boxArea(a, b, c)}a^2$.`,
      `$d = \\sqrt{(${a * a} + ${b * b} + ${c * c})a^2} = ${d * k}a$.`,
    )),
    noFig: true,
    verify: () => {
      const M = boxMeasure(a, b, c)
      return all([M.v, a * b * c], [M.at, boxArea(a, b, c)], [M.d, d * k])
    },
  }
}

const BOX_NAME = "$ABCDA'B'C'D'$"

/** p. 88, ex. 7 */
export function cmBoxFromVolume(rng: Rng): Made {
  const a = int(rng, 2, 15), b = int(rng, 2, 15), c = int(rng, 2, 25)
  return {
    text: lines(`Un paralelipiped dreptunghic ${BOX_NAME} are $AB = ${a}$ cm, $BC = ${b}$ cm și volumul $V = ${a * b * c}$ cm³. Calculați:`, ...items('aria bazei $ABCD$', "lungimea înălțimii $AA'$", 'aria totală a paralelipipedului')),
    solution: lines(...parts(
      `$A_b = AB \\cdot BC = ${cm2(a * b)}$.`,
      `$AA' = \\frac{V}{A_b} = \\frac{${a * b * c}}{${a * b}} = ${cm(c)}$.`,
      `$A_t = 2(${a * b} + ${b * c} + ${c * a}) = ${cm2(boxArea(a, b, c))}$.`,
    )),
    noFig: true,
    verify: () => {
      const M = boxMeasure(a, b, c)
      return all([M.base, a * b], [M.v, a * b * c], [M.at, boxArea(a, b, c)])
    },
  }
}

/** p. 88, ex. 8 */
export function cmBoxFindSide(rng: Rng): Made {
  const a = int(rng, 2, 15), b = int(rng, 2, 15), c = int(rng, 2, 20)
  return {
    text: lines(`Un paralelipiped dreptunghic ${BOX_NAME} are $AB = ${a}$ cm, $BB' = ${c}$ cm și volumul $V = ${a * b * c}$ cm³. Calculați:`, ...items('lungimea segmentului $BC$', 'perimetrul bazei $ABCD$', 'aria laterală a paralelipipedului')),
    solution: lines(...parts(
      `$BC = \\frac{V}{AB \\cdot BB'} = \\frac{${a * b * c}}{${a * c}} = ${cm(b)}$.`,
      `$P_b = 2(${a} + ${b}) = ${cm(2 * (a + b))}$.`,
      `$A_l = P_b \\cdot BB' = ${2 * (a + b)} \\cdot ${c} = ${cm2(2 * (a + b) * c)}$.`,
    )),
    noFig: true,
    verify: () => {
      const M = boxMeasure(a, b, c)
      return all([M.v, a * b * c], [M.al, 2 * (a + b) * c])
    },
  }
}

/** p. 88, ex. 9 */
export function cmBoxLateralTotal(rng: Rng): Made {
  const a = int(rng, 3, 16), b = int(rng, 2, 16), c = int(rng, 1, 12)
  // the height need not be whole: Al is chosen on its own
  const Al = 2 * int(rng, 10, 100) + 2 * c
  const At = Al + 2 * a * b
  const h = frac(Al, 2 * (a + b))
  const V = frac(a * b * Al, 2 * (a + b))
  return {
    text: lines(`Un paralelipiped dreptunghic ${BOX_NAME}, cu baza $ABCD$, are $A_l = ${Al}$ cm², $A_t = ${At}$ cm² și $AB = ${a}$ cm. Calculați:`, ...items('aria bazei paralelipipedului', 'lungimea segmentului $BC$', 'înălțimea paralelipipedului', 'volumul paralelipipedului')),
    solution: lines(...parts(
      `$A_b = \\frac{A_t - A_l}{2} = ${cm2(a * b)}$.`,
      `$BC = \\frac{A_b}{AB} = ${cm(b)}$.`,
      `$h = \\frac{A_l}{2(AB + BC)} = \\frac{${Al}}{${2 * (a + b)}} = ${cm(h)}$.`,
      `$V = A_b \\cdot h = ${cm3(V)}$.`,
    )),
    noFig: true,
    verify: () => {
      const M = boxMeasure(a, b, Al / (2 * (a + b)))
      return all([M.base, a * b], [M.al, Al], [M.at, At], [M.v, (a * b * Al) / (2 * (a + b))])
    },
  }
}

/** p. 88, ex. 10 */
export function cmBoxTotalSides(rng: Rng): Made {
  const a = int(rng, 3, 16), b = int(rng, 2, 14), c = int(rng, 2, 20)
  const At = boxArea(a, b, c), Al = 2 * (a + b) * c
  return {
    text: lines(`Un paralelipiped dreptunghic ${BOX_NAME}, cu baza $ABCD$, are $A_t = ${At}$ cm², $BC = ${b}$ cm și $AB = ${a}$ cm. Calculați:`, ...items('aria bazei paralelipipedului', 'aria laterală a paralelipipedului', 'înălțimea paralelipipedului', 'volumul paralelipipedului')),
    solution: lines(...parts(
      `$A_b = ${a} \\cdot ${b} = ${cm2(a * b)}$.`,
      `$A_l = A_t - 2A_b = ${At} - ${2 * a * b} = ${cm2(Al)}$.`,
      `$h = \\frac{A_l}{2(AB + BC)} = \\frac{${Al}}{${2 * (a + b)}} = ${cm(c)}$.`,
      `$V = A_b \\cdot h = ${cm3(a * b * c)}$.`,
    )),
    noFig: true,
    verify: () => {
      const M = boxMeasure(a, b, c)
      return all([M.at, At], [M.al, Al], [M.v, a * b * c])
    },
  }
}

/** p. 88, ex. 11 */
export function cmBoxPerimeter(rng: Rng): Made {
  const a = int(rng, 3, 25), b = int(rng, 2, 20), c = int(rng, 2, 25)
  const P = 2 * (a + b)
  return {
    text: lines(`Un paralelipiped dreptunghic ${BOX_NAME}, cu baza $ABCD$, are perimetrul bazei $P_b = ${P}$ cm, $BC = ${b}$ cm și $AA' = ${c}$ cm. Calculați:`, ...items('aria laterală a paralelipipedului', 'lungimea segmentului $AB$', 'aria totală a paralelipipedului', 'volumul paralelipipedului')),
    solution: lines(...parts(
      `$A_l = P_b \\cdot AA' = ${P} \\cdot ${c} = ${cm2(P * c)}$.`,
      `$AB = \\frac{P_b}{2} - BC = ${P / 2} - ${b} = ${cm(a)}$.`,
      `$A_t = A_l + 2 \\cdot AB \\cdot BC = ${P * c} + ${2 * a * b} = ${cm2(P * c + 2 * a * b)}$.`,
      `$V = AB \\cdot BC \\cdot AA' = ${cm3(a * b * c)}$.`,
    )),
    noFig: true,
    verify: () => {
      const M = boxMeasure(a, b, c)
      return all([M.al, P * c], [M.at, P * c + 2 * a * b], [M.v, a * b * c])
    },
  }
}

/** p. 88, ex. 12 */
export function cmBoxFaceDiagonal(rng: Rng): Made {
  const [a, h, f] = pick(rng, TRIPLES.filter(([x, y]) => x <= 40 && y <= 40))
  const b = int(rng, 2, 15)
  const d2 = a * a + b * b + h * h
  return {
    text: lines(`În paralelipipedul dreptunghic ${BOX_NAME}, cu baza $ABCD$, se cunosc $A'B = ${f}$ cm, $AA' = ${h}$ cm și $V = ${a * b * h}$ cm³. Calculați:`, ...items('lungimea segmentului $AB$', 'lungimea segmentului $AD$', 'aria laterală a paralelipipedului', 'lungimea diagonalei paralelipipedului')),
    solution: lines(...parts(
      `$AB = \\sqrt{A'B^2 - AA'^2} = \\sqrt{${f * f} - ${h * h}} = ${cm(a)}$.`,
      `$AD = \\frac{V}{AB \\cdot AA'} = \\frac{${a * b * h}}{${a * h}} = ${cm(b)}$.`,
      `$A_l = 2(AB + AD) \\cdot AA' = ${cm2(2 * (a + b) * h)}$.`,
      `$d = \\sqrt{${a * a} + ${b * b} + ${h * h}} = ${cm(root(d2))}$.`,
    )),
    noFig: true,
    verify: () => {
      const M = boxMeasure(a, b, h)
      return all([dist(M.p[4], M.p[1]), f], [M.v, a * b * h], [M.al, 2 * (a + b) * h], [M.d, Math.sqrt(d2)])
    },
  }
}

// =====================================================================================================
// II.3, Consolidare
// =====================================================================================================

/** Two right triangles with the same leg h. */
const SHARED = (() => {
  const out: [number, number, number, number, number][] = []
  for (const [a, h, x] of TRIPLES) for (const [b, k, y] of TRIPLES) if (h === k && a !== b && a <= 40 && b <= 40 && h <= 40) out.push([a, b, h, x, y])
  return out
})()

/** p. 89, ex. 13 */
export function cmBoxTwoDiagonals(rng: Rng): Made {
  const [a, b, h, x, y] = pick(rng, SHARED)
  const V = a * b * h
  return {
    text: lines(`În paralelipipedul dreptunghic ${BOX_NAME}, cu baza $ABCD$, se cunosc $A'B = ${x}$ cm, $AA' = ${h}$ cm și $A'D = ${y}$ cm. Calculați:`, ...items('lungimea segmentului $AB$', 'lungimea segmentului $AD$', 'aria totală a paralelipipedului', 'volumul paralelipipedului, în litri')),
    solution: lines(...parts(
      `$AB = \\sqrt{${x * x} - ${h * h}} = ${cm(a)}$.`,
      `$AD = \\sqrt{${y * y} - ${h * h}} = ${cm(b)}$.`,
      `$A_t = 2(${a * b} + ${b * h} + ${h * a}) = ${cm2(boxArea(a, b, h))}$.`,
      `$V = ${cm3(V)} = ${dec(V / 1000)}\\text{ l}$.`,
    )),
    noFig: true,
    verify: () => {
      const M = boxMeasure(a, b, h)
      return all([dist(M.p[4], M.p[1]), x], [dist(M.p[4], M.p[3]), y], [M.at, boxArea(a, b, h)], [M.v, V])
    },
  }
}

const EQUAL_DIAG = TRIPLES.filter(([a, b, c]) => a <= 30 && b <= 30 && c <= 40)

/** p. 89, ex. 14 */
export function cmBoxThreeDiagonals(rng: Rng): Made {
  const [a, b, h] = pick(rng, EQUAL_DIAG)
  const x = a * a + h * h, y = b * b + h * h, z = a * a + b * b + h * h
  return {
    text: lines(`În paralelipipedul dreptunghic ${BOX_NAME}, cu baza $ABCD$, se cunosc $A'B = ${root(x)}$ cm, $A'C = ${root(z)}$ cm și $A'D = ${root(y)}$ cm. Calculați:`, ...items('lungimea segmentului $AB$', 'lungimea segmentului $AD$', 'înălțimea paralelipipedului', "măsura unghiului $\\angle(A'C, (ABC))$")),
    solution: lines(`$AB^2 + h^2 = ${x}$, $AD^2 + h^2 = ${y}$ și $AB^2 + AD^2 + h^2 = ${z}$.`, ...parts(
      `$AB^2 = ${z} - ${y} = ${a * a}$, deci $AB = ${cm(a)}$.`,
      `$AD^2 = ${z} - ${x} = ${b * b}$, deci $AD = ${cm(b)}$.`,
      `$h^2 = ${x} - ${a * a} = ${h * h}$, deci $h = ${cm(h)}$.`,
      `$AC = \\sqrt{${a * a} + ${b * b}} = ${h}$ cm $= AA'$, deci $\\angle(A'C, (ABC)) = \\angle A'CA = 45^\\circ$.`,
    )),
    noFig: true,
    verify: () => {
      const M = boxMeasure(a, b, h)
      return all([dist(M.p[4], M.p[1]), Math.sqrt(x)], [dist(M.p[4], M.p[3]), Math.sqrt(y)], [dist(M.p[4], M.p[2]), Math.sqrt(z)], [baseAngle(M.p[4], M.p[2]), 45])
    },
  }
}

/** [u, v (the ratio), t, h, d]: AB = u·t, BC = v·t and the diagonal d is whole. */
const RATIO_DIAG = (() => {
  const out: [number, number, number, number, number][] = []
  for (const [u, v] of [[5, 6], [2, 3], [3, 4], [3, 5], [4, 5], [1, 2], [5, 8], [4, 7]]) {
    for (let t = 2; t <= 8; t++) for (let h = 2; h <= 60; h++) {
      const d2 = t * t * (u * u + v * v) + h * h
      if (square(d2)) out.push([u, v, t, h, Math.round(Math.sqrt(d2))])
    }
  }
  return out
})()

/** p. 89, ex. 15 */
export function cmBoxProportionalBase(rng: Rng): Made {
  const [u, v, t, h, d] = pick(rng, RATIO_DIAG)
  const a = u * t, b = v * t
  // written as in the book: 2,5 and 3 for 5 : 6
  const [p, q] = u === 5 && v === 6 ? ['2{,}5', '3'] : [String(u), String(v)]
  const k = frac(t, u === 5 && v === 6 ? 1 / 2 : 1)
  const ac2 = a * a + b * b
  return {
    text: lines(`În paralelipipedul dreptunghic ${BOX_NAME}, $A'C = ${d}$ cm, aria bazei $ABCD$ este de ${a * b} cm², iar lungimile segmentelor $AB$ și $BC$ sunt direct proporționale cu numerele $${p}$ și $${q}$. Calculați:`, ...items('lungimile segmentelor $AB$ și $BC$', 'partea întreagă a lungimii segmentului $AC$, exprimată în cm', 'volumul paralelipipedului')),
    solution: lines(...parts(
      `$AB = ${p === '1' ? '' : p}k$ și $BC = ${q}k$; din $AB \\cdot BC = ${a * b}$ rezultă $k = ${k}$, deci $AB = ${a}$ cm și $BC = ${b}$ cm.`,
      `$AC = \\sqrt{${a * a} + ${b * b}} = ${root(ac2)}$, iar $${Math.floor(Math.sqrt(ac2))}^2 \\le ${ac2} < ${Math.floor(Math.sqrt(ac2)) + 1}^2$, deci partea întreagă este $${Math.floor(Math.sqrt(ac2))}$.`,
      `$AA' = \\sqrt{A'C^2 - AC^2} = \\sqrt{${d * d} - ${ac2}} = ${h}$ cm, deci $V = ${a * b} \\cdot ${h} = ${cm3(a * b * h)}$.`,
    )),
    noFig: true,
    verify: () => {
      const M = boxMeasure(a, b, h)
      return all([dist(M.p[4], M.p[2]), d], [M.base, a * b], [a * v, b * u], [M.v, a * b * h]) && Math.floor(dist(M.p[0], M.p[2])) === Math.floor(Math.sqrt(ac2))
    },
  }
}

/** [p, q, r, k]: length, width, height proportional to p, q, r, and the litres come out with at most one decimal. */
const TANKS = (() => {
  const out: [number, number, number, number][] = []
  for (const [p, q, r] of [[5, 2, 3], [4, 2, 3], [3, 2, 1], [5, 3, 4], [5, 2, 4], [6, 3, 4], [4, 3, 2], [7, 3, 4], [6, 2, 3], [8, 3, 5]]) {
    for (const k of [5, 10, 15, 20]) {
      const cm3s = p * q * r * k ** 3
      if (cm3s % 100 === 0 && cm3s <= 700000) out.push([p, q, r, k])
    }
  }
  return out
})()

/** p. 89, ex. 16 */
export function cmAquarium(rng: Rng): Made {
  const [p, q, r, k] = pick(rng, TANKS)
  const [fn, fd] = pick(rng, [[4, 5], [3, 5], [2, 5], [1, 2], [3, 4], [7, 10]])
  const L1 = p * k, W = q * k, H = r * k
  const litres = (L1 * W * H) / 1000
  const water = (H * fn) / fd
  const whole = Math.floor(litres)
  const unit = Number.isInteger(litres) && (whole % 100 >= 20 || (whole % 100 === 0 && whole > 0)) ? 'de litri' : 'litri'
  return {
    text: lines(`Un acvariu are forma unui paralelipiped dreptunghic. Lungimea, lățimea și înălțimea acvariului sunt direct proporționale cu numerele ${p}, ${q} și ${r}, iar capacitatea totală a acvariului este de $${dec(litres)}$ ${unit}.`, ...items('Calculați (în cm) dimensiunile acvariului', `Dacă volumul de apă din acvariu reprezintă $\\frac{${fn}}{${fd}}$ din capacitatea totală, determinați adâncimea apei din acvariu (în cm)`)),
    solution: lines(...parts(
      `Dimensiunile sunt $${p}k$, $${q}k$, $${r}k$, deci $${p * q * r}k^3 = ${L1 * W * H}$ cm³, de unde $k^3 = ${k ** 3}$ și $k = ${k}$. Dimensiunile: ${L1} cm, ${W} cm, ${H} cm.`,
      `Apa are aceeași bază, deci adâncimea este $\\frac{${fn}}{${fd}} \\cdot ${H} = ${cm(dec(water))}$.`,
    )),
    noFig: true,
    verify: () => {
      const M = boxMeasure(L1, W, H)
      return all([M.v / 1000, litres], [L1 * W * water, (M.v * fn) / fd], [L1 * q, W * p], [W * r, H * q])
    },
  }
}

/** p. 89, ex. 17 */
export function cmBoxIsRegular(rng: Rng): Made {
  const a = int(rng, 1, 40)
  const h = 2 * a
  return {
    text: lines(`Paralelipipedul dreptunghic ${BOX_NAME} are baza $ABCD$ cu $AB = ${surd(a, 1, 2)}$ cm, $AA' = ${h}$ cm și $\\angle(A'C, (ABC)) = 45^\\circ$.`, ...items("Arătați că $ABCDA'B'C'D'$ este prismă patrulateră regulată", "Calculați aria totală a paralelipipedului $ABCDA'B'C'D'$")),
    solution: lines(...parts(
      `$\\angle A'CA = 45^\\circ$, deci $AC = AA' = ${h}$ cm. $BC = \\sqrt{AC^2 - AB^2} = \\sqrt{${h * h} - ${2 * a * a}} = ${surd(a, 1, 2)}$ cm $= AB$, deci baza este pătrat, iar prisma este regulată.`,
      `$A_t = 2AB^2 + 4 \\cdot AB \\cdot AA' = ${4 * a * a} + ${surd(8 * a * a, 1, 2)} = ${cm2(factored(4 * a * a, 8 * a * a, 2))}$.`,
    )),
    noFig: true,
    verify: () => {
      const s = a * Math.SQRT2, M = boxMeasure(s, s, h)
      return all([baseAngle(M.p[4], M.p[2]), 45], [M.at, 4 * a * a + 8 * a * a * Math.SQRT2])
    },
  }
}

// =====================================================================================================
// II.3, Aprofundare
// =====================================================================================================

/** p. 89, ex. 18 */
export function cmBoxAngle45(rng: Rng): Made {
  const [x, y, d] = rightTriangle(rng, 60)
  return {
    text: lines(`Paralelipipedul dreptunghic ${BOX_NAME} are baza $ABCD$, cu $AB = ${x}$ cm, $BC = ${y}$ cm și $V = ${x * y * d}$ cm³.`, ...items("Calculați înălțimea paralelipipedului $ABCDA'B'C'D'$", "Calculați lungimea diagonalei paralelipipedului $ABCDA'B'C'D'$", "Determinați măsura unghiului $\\angle(A'C, (ABC))$")),
    solution: lines(...parts(
      `$h = \\frac{V}{AB \\cdot BC} = \\frac{${x * y * d}}{${x * y}} = ${cm(d)}$.`,
      `$AC = \\sqrt{${x * x} + ${y * y}} = ${d}$ cm, iar diagonala este $A'C = \\sqrt{AC^2 + h^2} = ${cm(surd(d, 1, 2))}$.`,
      "$AA' = AC$, deci $\\angle(A'C, (ABC)) = \\angle A'CA = 45^\\circ$.",
    )),
    noFig: true,
    verify: () => {
      const M = boxMeasure(x, y, d)
      return all([M.v, x * y * d], [M.d, d * Math.SQRT2], [baseAngle(M.p[4], M.p[2]), 45])
    },
  }
}

/** p. 89, ex. 19 */
export function cmBoxSquareFace(rng: Rng): Made {
  const m = int(rng, 1, 30), angle = pick(rng, [30, 60])
  const s = 2 * m
  // BC' = s; at 30°: CC' = m, BC = m√3; at 60°: CC' = m√3, BC = m
  const h = angle === 30 ? m : m * Math.sqrt(3)
  const bc = angle === 30 ? m * Math.sqrt(3) : m
  const ht = angle === 30 ? String(m) : s3(m)
  const bct = angle === 30 ? s3(m) : String(m)
  const al = angle === 30 ? factored(2 * m * m, 2 * m * m, 3) : factored(6 * m * m, 2 * m * m, 3)
  const alV = angle === 30 ? 2 * m * m * (1 + Math.sqrt(3)) : 6 * m * m + 2 * m * m * Math.sqrt(3)
  const v = angle === 30 ? s3(m ** 3) : String(3 * m ** 3)
  const vV = angle === 30 ? m ** 3 * Math.sqrt(3) : 3 * m ** 3
  const r = angle === 30 ? 14 : 10
  return {
    text: lines(`În paralelipipedul dreptunghic ${BOX_NAME}, cu baza $ABCD$, se știe că $BC' = ${s}$ cm, $\\angle CBC' = ${angle}^\\circ$, iar fața $ABB'A'$ este pătrat. Calculați:`, ...items("înălțimea paralelipipedului $ABCDA'B'C'D'$", "aria laterală a paralelipipedului $ABCDA'B'C'D'$", "volumul paralelipipedului $ABCDA'B'C'D'$", "$d(B, DC')$")),
    solution: lines(...parts(
      `$h = CC' = BC' \\cdot \\sin ${angle}^\\circ = ${cm(ht)}$.`,
      `$BC = BC' \\cdot \\cos ${angle}^\\circ = ${bct}$ cm, $AB = AA' = ${ht}$ cm, deci $A_l = 2(AB + BC) \\cdot h = ${cm2(al)}$.`,
      `$V = AB \\cdot BC \\cdot h = ${cm3(v)}$.`,
      `$BD = \\sqrt{AB^2 + BC^2} = ${s}$ cm $= BC'$, iar $DC' = ${angle === 30 ? surd(m, 1, 2) : surd(m, 1, 6)}$ cm. Înălțimea din $B$ a triunghiului isoscel $BDC'$ cade în mijlocul lui $DC'$: $d(B, DC') = \\sqrt{BD^2 - \\left(\\frac{DC'}{2}\\right)^2} = ${cm(surd(m, 2, r))}$.`,
    )),
    noFig: true,
    verify: () => {
      const M = boxMeasure(h, bc, h), [, B, C, D, , , C1] = M.p
      return all([dist(B, C1), s], [(Math.atan2(dist(C, C1), dist(B, C)) * 180) / Math.PI, angle], [M.al, alV], [M.v, vV], [toLine(B, D, C1), (m * Math.sqrt(r)) / 2])
    },
  }
}

/** p. 90, ex. 20 */
export function cmBoxDouble(rng: Rng): Made {
  const angle = pick(rng, [30, 45, 60])
  // BC = m (a multiple of 3 at 30°), AB = 2m, AC = m√5
  const m = angle === 30 ? 3 * int(rng, 1, 8) : int(rng, 1, 24)
  const [hp, hr] = angle === 30 ? [m / 3, 15] : angle === 45 ? [m, 5] : [m, 15]
  const [dp, dr] = angle === 30 ? [(2 * m) / 3, 15] : angle === 45 ? [m, 10] : [2 * m, 5]
  const h = hp * Math.sqrt(hr)
  return {
    text: lines(`În paralelipipedul dreptunghic ${BOX_NAME} se știe că $AB = 2 \\cdot BC$, iar $\\angle(AC', (ABC)) = ${angle}^\\circ$. Dacă $D'B = ${surd(dp, 1, dr)}$ cm, calculați:`, ...items('volumul paralelipipedului', "măsura $\\angle((MCC'), (MDD'))$, unde $M$ este mijlocul muchiei $AB$")),
    solution: lines(...parts(
      `Diagonalele sunt egale: $AC' = D'B = ${surd(dp, 1, dr)}$ cm și $\\angle C'AC = ${angle}^\\circ$, deci $AC = AC' \\cdot \\cos ${angle}^\\circ = ${surd(m, 1, 5)}$ cm, $CC' = AC' \\cdot \\sin ${angle}^\\circ = ${surd(hp, 1, hr)}$ cm. $AC = BC\\sqrt{5}$, deci $BC = ${m}$ cm, $AB = ${2 * m}$ cm și $V = ${cm3(surd(2 * m * m * hp, 1, hr))}$.`,
      `Planele se intersectează după paralela prin $M$ la $CC'$, perpendiculară pe $(ABC)$, deci unghiul lor este $\\angle CMD$. $MC = MD = ${surd(m, 1, 2)}$ cm și $CD = ${2 * m}$ cm, deci $MC^2 + MD^2 = CD^2$: unghiul este de $90^\\circ$.`,
    )),
    noFig: true,
    verify: () => {
      const M = boxMeasure(2 * m, m, h), [A, B, C, D, , , C1, D1] = M.p
      const N = mid(A, B)
      return all([dist(B, D1), dp * Math.sqrt(dr)], [baseAngle(A, C1), angle], [M.v, 2 * m * m * h], [planeAngle([N, C, C1], [N, D, D1]), 90])
    },
  }
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm36-prisms', label: '', topic: 'Geometrie', joins: 'viii-prisms',
    forms: {
      1: [cmTriPrismFig, cmTriPrismRatio, cmSquarePrismAngle, cmSquarePrismFromVol, cmHexPrismFig, cmHexPrismSection, cmSquarePrismDirect, cmSquarePrismFace, cmTriPrismFromBase, cmTriPrismFromTotal, cmHexPrismFromVol],
      2: [cmSquarePrismPoint, cmTriPrismRadius, cmHexToTri, cmSquarePrismToCO, cmTriPrismCos, cmTwoPrismsLateral, cmEqualPrisms],
      3: [cmSquarePrismLetters, cmTriPrismTwoAreas, cmTriPrismSqrtTwo, cmHexPrismE],
    },
  },
  {
    id: 'viii-cm36-cuboid', label: '', topic: 'Geometrie', joins: 'viii-cuboid',
    forms: {
      1: [cmBoxDims, cmBoxBase, cmBoxAreas, cmBoxLetters, cmBoxFromVolume, cmBoxFindSide, cmBoxLateralTotal, cmBoxTotalSides, cmBoxPerimeter, cmBoxFaceDiagonal],
      2: [cmBoxTwoDiagonals, cmBoxThreeDiagonals, cmBoxProportionalBase, cmAquarium, cmBoxIsRegular],
      3: [cmBoxAngle45, cmBoxSquareFace, cmBoxDouble],
    },
  },
]
