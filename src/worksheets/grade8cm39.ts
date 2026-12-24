// Clubul matematicienilor VIII, part II, lessons II.8 (the cone, pp. 113–115), II.9 (the frustum of a cone,
// pp. 117–120) and II.10 (the sphere, pp. 121–123); answers on pp. 146–148. Exersare = level 1, Consolidare = 2,
// Aprofundare = 3. Skipped: "șapte stele" (II.8 ex. 23–26, II.9 ex. 22–26, II.10 ex. 17–19).
import { de, frac, gcd, int, pick, reduce, rightTriangle, rootParts, type Rng } from './tex'
import type { Made } from './generators'
import { lines, type Kind8 } from './alg8'
import type { Fig } from '../models/figure'

type Pt = [number, number]

// ---------- numbers ----------
interface Val { t: string; v: number }
/** (p/q)·√n, with π when `pi` is set; n need not be square free. */
function num(p: number, q = 1, n = 1, pi = false): Val {
  const [k, m] = rootParts(n)
  const [a, b] = reduce(p * k, q)
  const v = ((a / b) * Math.sqrt(m)) * (pi ? Math.PI : 1)
  if (a === 0) return { t: '0', v: 0 }
  const tail = (m > 1 ? `\\sqrt{${m}}` : '') + (pi ? '\\pi' : '')
  const top = tail ? (Math.abs(a) === 1 ? '' : String(Math.abs(a))) + tail : String(Math.abs(a))
  return { t: (a < 0 ? '-' : '') + (b === 1 ? top : `\\frac{${top}}{${b}}`), v }
}
const pi = (p: number, q = 1, n = 1) => num(p, q, n, true)
const cm = (x: Val | number) => `${typeof x === 'number' ? x : x.t}\\text{ cm}`
const cm2 = (x: Val | number) => `${cm(x)}^2`
const cm3 = (x: Val | number) => `${cm(x)}^3`
const L = 'abcdef'
const items = (l: string[]) => l.map((t, i) => `${L[i]}) ${i === l.length - 1 ? t.replace(/;$/, '.') : t}`)

// ---------- independent checks: the solids as stacks of discs ----------
const close = (a: number, b: number) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b))
/** Simpson's rule, exact for the quadratics that the sections of these solids are. */
const simpson = (f: (x: number) => number, a: number, b: number, n = 200) => {
  const h = (b - a) / n
  let s = f(a) + f(b)
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2)
  return (s * h) / 3
}
/** Volume of the frustum with radii R (below) and r (above); r = 0 is the cone. */
const vol = (R: number, r: number, h: number) => simpson((z) => Math.PI * (R + ((r - R) * z) / h) ** 2, 0, h)
/** Lateral area of the same: circles of the sections along the generatrix. */
const lat = (R: number, r: number, h: number) => {
  const g = Math.hypot(R - r, h)
  return simpson((t) => 2 * Math.PI * (R + ((r - R) * t) / g), 0, g)
}
const sphereVol = (R: number) => simpson((z) => Math.PI * (R * R - z * z), -R, R)
const sphereArea = (R: number) => simpson((t) => 2 * Math.PI * R * Math.cos(t) * R, -Math.PI / 2, Math.PI / 2)
const disc = (r: number) => Math.PI * r * r
const all = (...pairs: [number, number][]) => pairs.every(([a, b]) => close(a, b))

// ---------- figures ----------
const fx = (n: number) => Math.round(n * 10) / 10
const at = (c: Pt, r: number, deg: number): Pt => [c[0] + r * Math.cos((deg * Math.PI) / 180), c[1] - r * Math.sin((deg * Math.PI) / 180)]
const xy = (p: Pt) => `${fx(p[0])} ${fx(p[1])}`
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))

/** A cone with its vertex up; `k` puts a section parallel to the base at the fraction k of the height from V. */
function coneFig(ratio: number, k?: number, names: [string, string, string] = ['A1', 'B1', 'O1']): Fig {
  const rx = 62, ry = 13, m = 14, h = rx * clamp(ratio, 0.9, 2)
  const base = m + h, cx = m + rx
  const p: Record<string, Pt> = { V: [cx, m], O: [cx, base], A: [m, base], B: [m + 2 * rx, base] }
  const fig: Fig = { w: 2 * cx, h: Math.ceil(base + ry + m), p, l: { V: 'n', O: 's', A: 'w', B: 'e' }, s: 'A-V-B', d: 'A-B V-O', dot: 'O', e: [{ at: 'O', rx, ry, back: true }] }
  if (k !== undefined) {
    const [a, b, o] = names
    const y = m + h * k
    p[a] = [cx - rx * k, y]
    p[b] = [cx + rx * k, y]
    p[o] = [cx, y]
    fig.l = { ...fig.l, [a]: 'w', [b]: 'e', [o]: 'nw' }
    fig.d = `A-B V-O ${a}-${b}`
    fig.dot = `O ${o}`
    fig.e!.push({ at: o, rx: rx * k, ry: ry * k, back: true })
  }
  return fig
}

/** A frustum of a cone with radii in the ratio k; `foot` drops the perpendicular B'P and marks the angle at B. */
function frustumFig(k: number, ratio: number, foot = false): Fig {
  const rx = 76, ry = 15, m = 16, h = rx * clamp(ratio, 0.7, 1.4)
  const q = clamp(k, 0.25, 0.75)
  const top = m + ry * q, base = top + h, cx = m + rx
  const p: Record<string, Pt> = {
    O: [cx, base], A: [m, base], B: [m + 2 * rx, base], "O'": [cx, top], "A'": [cx - rx * q, top], "B'": [cx + rx * q, top],
  }
  if (foot) p.P = [cx + rx * q, base]
  return {
    w: 2 * cx, h: Math.ceil(base + ry + m), p,
    l: { O: 's', "O'": 'n', A: 'w', B: 'e', "A'": 'w', "B'": 'e', P: 's' },
    s: "A-A' B-B' A'-B'", d: foot ? "A-B O-O' B'-P" : "A-B O-O'", dot: foot ? "O O' P" : "O O'",
    ang: foot ? ["PBB'"] : undefined,
    e: [{ at: 'O', rx, ry, back: true }, { at: "O'", rx: rx * q, ry: ry * q }],
  }
}

/** A glass in the shape of a cone, the vertex down, on its foot. */
function glassFig(): Fig {
  const rx = 30, ry = 8, m = 12, h = 105
  const cx = m + rx, top = m + ry
  return {
    w: 2 * cx, h: top + h + 40 + m,
    p: { V: [cx, top + h], A: [m, top], B: [m + 2 * rx, top], O: [cx, top], S: [cx, top + h + 40], C: [cx - 18, top + h + 40], D: [cx + 18, top + h + 40] },
    l: { V: '', A: '', B: '', O: '', S: '', C: '', D: '' },
    s: 'A-V-B V-S C-D', e: [{ at: 'O', rx, ry }],
  }
}

/** The lateral surface of a cone unrolled, as in the book. */
function developmentFig(): Fig {
  const g = 92, V: Pt = [102, 102]
  const B = at(V, g, -58), A = at(V, g, -122), E = at(V, g, 150), O: Pt = [V[0], B[1]]
  return {
    w: 204, h: Math.ceil(B[1] + 26),
    p: { V, A, B, O },
    l: { V: 'w', A: 'w', B: 'e', O: 's' },
    s: 'V-A V-B', d: 'A-B V-O', dot: 'O', e: [{ at: 'O', rx: B[0] - V[0], ry: 11, back: true }],
    path: [
      { d: `M${xy(V)} L${xy(E)} A${g} ${g} 0 1 1 ${xy(B)} Z`, fill: 'none' },
      { d: `M${xy(at(V, 13, 150))} A13 13 0 1 1 ${xy(at(V, 13, -58))}` },
    ],
    t: [{ at: [V[0] + 24, V[1] - 10], s: 'u°', size: 13 }],
  }
}

/** A portion of a circular ring with the centre V and the angle u. */
function ringSectorFig(u: number): Fig {
  const R = 120, r = 60, m = 16
  const left = Math.max(0, -R * Math.cos((u * Math.PI) / 180))
  const V: Pt = [m + left, m + R]
  const A = at(V, R, u), B = at(V, R, 0), A1 = at(V, r, u), B1 = at(V, r, 0)
  return {
    w: Math.ceil(V[0] + R + m), h: Math.ceil(V[1] + 24),
    p: { V, A, B, "A'": A1, "B'": B1 },
    l: { V: 's', A: u > 90 ? 'w' : 'nw', B: 's', "A'": 'w', "B'": 's' },
    s: 'A-V-B', ra: u === 90 ? ['AVB'] : undefined, dot: "A' B'",
    path: [
      { d: `M${xy(A)} A${R} ${R} 0 0 1 ${xy(B)}`, fill: 'none' },
      { d: `M${xy(A1)} A${r} ${r} 0 0 1 ${xy(B1)}`, fill: 'none' },
    ],
  }
}

/** A sphere cut by a plane perpendicular to the radius OA at M. */
function sphereSectionFig(k: number): Fig {
  const R = 74, m = 16, d = R * clamp(k, 0.4, 0.75), r = Math.sqrt(R * R - d * d)
  const O: Pt = [m + R, m + R], M: Pt = [O[0], O[1] - d]
  return {
    w: 2 * (m + R), h: 2 * (m + R),
    p: { O, M, A: [O[0], m], B: [O[0] + r, M[1]], C: [O[0] - r, M[1]] },
    l: { O: 'w', M: 'sw', A: 'n', B: 'e', C: '' },
    c: [{ at: 'O', r: R }], e: [{ at: 'M', rx: r, ry: 12, back: true }],
    d: 'O-A O-B C-B', ra: ['OMB'], dot: 'O M',
  }
}

/** An orange: the outer sphere, the core dashed. */
function orangeFig(k: number): Fig {
  const R = 74, m = 16, r = R * clamp(k, 0.65, 0.82)
  const O: Pt = [m + R, m + R]
  return {
    w: 2 * (m + R), h: 2 * (m + R),
    p: { O, A: [m, O[1]], B: [m + 2 * R, O[1]], P: at(O, r, 45) },
    l: { O: 's', A: 'w', B: '', P: 'e' },
    c: [{ at: 'O', r: R }, { at: 'O', r, dashed: true }], e: [{ at: 'O', rx: R, ry: 14, back: true }],
    d: 'A-B O-P', dot: 'O P',
  }
}

// ================= II.8: the cone =================

/** A cone with whole R, h, g. */
const triple = (rng: Rng, max = 60) => rightTriangle(rng, max)

/** p. 113, ex. 1 */
export function cmConeFromRH(rng: Rng): Made {
  const [R, h, g] = triple(rng)
  const V = pi(R * R * h, 3), A = pi(R * g)
  return {
    text: lines(`Într-un con circular drept se cunosc $R = ${R}$ cm și $h = ${h}$ cm. Calculați:`, ...items(['$V$;', '$g$;', '$\\mathcal{A}_l$.'])),
    solution: lines(`a) $V = \\frac{\\pi R^2 h}{3} = ${cm3(V)}$.`, `b) $g = \\sqrt{R^2 + h^2} = \\sqrt{${R * R} + ${h * h}} = ${cm(g)}$.`, `c) $\\mathcal{A}_l = \\pi R g = ${cm2(A)}$.`),
    noFig: true,
    verify: () => all([V.v, vol(R, 0, h)], [g, Math.hypot(R, h)], [A.v, lat(R, 0, h)]),
  }
}

/** p. 113, ex. 2 */
export function cmConeFromGR(rng: Rng): Made {
  const [R, h, g] = triple(rng)
  const V = pi(R * R * h, 3), A = pi(R * g)
  return {
    text: lines(`Într-un con circular drept se cunosc $g = ${g}$ cm și $R = ${R}$ cm. Calculați:`, ...items(['$\\mathcal{A}_l$;', '$h$;', '$V$.'])),
    solution: lines(`a) $\\mathcal{A}_l = \\pi R g = ${cm2(A)}$.`, `b) $h = \\sqrt{g^2 - R^2} = \\sqrt{${g * g} - ${R * R}} = ${cm(h)}$.`, `c) $V = \\frac{\\pi R^2 h}{3} = ${cm3(V)}$.`),
    noFig: true,
    verify: () => all([g * g, R * R + h * h], [A.v, lat(R, 0, h)], [V.v, vol(R, 0, h)]),
  }
}

/** p. 113, ex. 3 */
export function cmConeFromGH(rng: Rng): Made {
  const [R, h, g] = triple(rng)
  const V = pi(R * R * h, 3), A = pi(R * g)
  return {
    text: lines(`Într-un con circular drept se cunosc $g = ${g}$ cm și $h = ${h}$ cm. Calculați:`, ...items(['$R$;', '$\\mathcal{A}_l$;', '$V$.'])),
    solution: lines(`a) $R = \\sqrt{g^2 - h^2} = \\sqrt{${g * g} - ${h * h}} = ${cm(R)}$.`, `b) $\\mathcal{A}_l = \\pi R g = ${cm2(A)}$.`, `c) $V = \\frac{\\pi R^2 h}{3} = ${cm3(V)}$.`),
    noFig: true,
    verify: () => all([g, Math.hypot(R, h)], [A.v, lat(R, 0, h)], [V.v, vol(R, 0, h)]),
  }
}

/** p. 113, ex. 4 */
export function cmConeFromRAl(rng: Rng): Made {
  const [R, h, g] = triple(rng)
  const A = pi(R * g), T = pi(R * (R + g))
  return {
    text: lines(`Într-un con circular drept se cunosc $R = ${R}$ cm și $\\mathcal{A}_l = ${A.t}$ cm$^2$. Calculați:`, ...items(['$\\mathcal{A}_t$;', '$g$;', '$h$.'])),
    solution: lines(`a) $\\mathcal{A}_t = \\mathcal{A}_l + \\pi R^2 = ${A.t} + ${pi(R * R).t} = ${cm2(T)}$.`, `b) $\\pi R g = ${A.t}$, deci $g = ${cm(g)}$.`, `c) $h = \\sqrt{g^2 - R^2} = ${cm(h)}$.`),
    noFig: true,
    verify: () => all([A.v, lat(R, 0, h)], [T.v, lat(R, 0, h) + disc(R)], [g, Math.hypot(R, h)]),
  }
}

/** p. 113, ex. 5 */
export function cmConeFromVH(rng: Rng): Made {
  const [R, h, g] = triple(rng)
  const V = pi(R * R * h, 3), T = pi(R * (R + g))
  return {
    text: lines(`Într-un con circular drept se cunosc $V = ${V.t}$ cm$^3$ și $h = ${h}$ cm. Calculați:`, ...items(['$R$;', '$g$;', '$\\mathcal{A}_t$.'])),
    solution: lines(`a) $\\frac{\\pi R^2 \\cdot ${h}}{3} = ${V.t}$, deci $R^2 = ${R * R}$ și $R = ${cm(R)}$.`, `b) $g = \\sqrt{R^2 + h^2} = ${cm(g)}$.`, `c) $\\mathcal{A}_t = \\pi R (g + R) = ${cm2(T)}$.`),
    noFig: true,
    verify: () => all([V.v, vol(R, 0, h)], [g, Math.hypot(R, h)], [T.v, lat(R, 0, h) + disc(R)]),
  }
}

/** p. 114, ex. 6 */
export function cmConeFromVAb(rng: Rng): Made {
  const [R, h, g] = triple(rng)
  const V = pi(R * R * h, 3), B = pi(R * R)
  return {
    text: lines(`Într-un con circular drept se cunosc $V = ${V.t}$ cm$^3$ și $\\mathcal{A}_B = ${B.t}$ cm$^2$. Calculați:`, ...items(['$h$;', '$R$;', '$g$.'])),
    solution: lines(`a) $V = \\frac{\\mathcal{A}_B \\cdot h}{3}$, deci $h = \\frac{3V}{\\mathcal{A}_B} = ${cm(h)}$.`, `b) $\\pi R^2 = ${B.t}$, deci $R = ${cm(R)}$.`, `c) $g = \\sqrt{R^2 + h^2} = ${cm(g)}$.`),
    noFig: true,
    verify: () => all([V.v, vol(R, 0, h)], [B.v, disc(R)], [g, Math.hypot(R, h)]),
  }
}

/** p. 114, ex. 7 */
export function cmConeBookTable(rng: Rng): Made {
  const rows: [number, number, number][] = []
  while (rows.length < 3) {
    const t = triple(rng, 40)
    if ((t[0] * t[0] * t[1]) % 3 === 0 && !rows.some((u) => u[2] === t[2])) rows.push(t)
  }
  const [a, b, c] = rows
  const full = ([R, h, g]: [number, number, number]) => [String(R), String(h), String(g), `$${pi(R * R).t}$`, `$${pi(R * g).t}$`, `$${pi(R * (R + g)).t}$`, `$${pi(R * R * h, 3).t}$`]
  const head = ['$R$ (cm)', '$h$ (cm)', '$g$ (cm)', '$\\mathcal{A}_B$ (cm$^2$)', '$\\mathcal{A}_l$ (cm$^2$)', '$\\mathcal{A}_t$ (cm$^2$)', '$V$ (cm$^3$)']
  const table = (body: string[][]) => [['', ...head], ['', ...head].map(() => '---'), ...body].map((r) => `| ${r.join(' | ')} |`).join('\n')
  const given = [[0, 6], [2, 4], [4, 5]]
  const blank = rows.map((r, i) => [`${L[i]})`, ...full(r).map((v, j) => (given[i].includes(j) ? v : ''))])
  return {
    text: lines('Completați tabelul următor, notațiile fiind cele uzuale pentru un con circular drept.', table(blank)),
    solution: lines(
      `a) Din $V = \\frac{\\pi R^2 h}{3}$ rezultă $h = ${a[1]}$, apoi $g = \\sqrt{R^2 + h^2} = ${a[2]}$.`,
      `b) $R = \\frac{\\mathcal{A}_l}{\\pi g} = ${b[0]}$ și $h = \\sqrt{g^2 - R^2} = ${b[1]}$.`,
      `c) $\\mathcal{A}_B = \\mathcal{A}_t - \\mathcal{A}_l = ${pi(c[0] * c[0]).t}$, deci $R = ${c[0]}$, $g = ${c[2]}$, $h = ${c[1]}$.`,
      table(rows.map((r, i) => [`${L[i]})`, ...full(r)])),
    ),
    noFig: true,
    verify: () => rows.every(([R, h, g]) => close(g, Math.hypot(R, h)) && close(pi(R * R * h, 3).v, vol(R, 0, h)) && close(pi(R * g).v, lat(R, 0, h))),
  }
}

/** p. 114, ex. 8 */
export function cmConeSumRG(rng: Rng): Made {
  const [R, h, g] = triple(rng)
  const s = R + g, T = pi(R * s), V = pi(R * R * h, 3)
  return {
    text: lines(`Într-un con circular drept se știe că $R + g = ${s}$ cm și $\\mathcal{A}_t = ${T.t}$ cm$^2$. Calculați:`, ...items(['$g$;', '$h$;', '$V$.'])),
    solution: lines(`a) $\\mathcal{A}_t = \\pi R (R + g)$, deci $\\pi R \\cdot ${s} = ${T.t}$, $R = ${cm(R)}$ și $g = ${s} - ${R} = ${cm(g)}$.`, `b) $h = \\sqrt{g^2 - R^2} = ${cm(h)}$.`, `c) $V = \\frac{\\pi R^2 h}{3} = ${cm3(V)}$.`),
    noFig: true,
    verify: () => all([T.v, lat(R, 0, h) + disc(R)], [R + Math.hypot(R, h), s], [V.v, vol(R, 0, h)]),
  }
}

/** p. 114, ex. 9 */
export function cmConeAxialArea(rng: Rng): Made {
  const [R, h, g] = triple(rng)
  const S = R * h, V = pi(R * R * h, 3)
  return {
    text: `Aria secțiunii axiale a unui con circular drept este de $${S}$ cm$^2$. Știind că înălțimea conului este de $${h}$ cm, calculați generatoarea și volumul conului.`,
    solution: lines(`Secțiunea axială este un triunghi isoscel cu baza $2R$ și înălțimea $h$, deci $\\frac{2R \\cdot ${h}}{2} = ${S}$ și $R = ${cm(R)}$.`, `$g = \\sqrt{R^2 + h^2} = ${cm(g)}$ și $V = \\frac{\\pi R^2 h}{3} = ${cm3(V)}$.`),
    noFig: true,
    verify: () => all([(2 * R * h) / 2, S], [g, Math.hypot(R, h)], [V.v, vol(R, 0, h)]),
  }
}

/** p. 114, ex. 10 */
export function cmConeGenAngle(rng: Rng): Made {
  const R = int(rng, 2, 30), a = pick(rng, [60, 30, 45])
  const g = a === 60 ? num(2 * R) : a === 45 ? num(R, 1, 2) : num(2 * R, 3, 3)
  const h = a === 60 ? num(R, 1, 3) : a === 45 ? num(R) : num(R, 3, 3)
  const V = a === 60 ? pi(R ** 3, 3, 3) : a === 45 ? pi(R ** 3, 3) : pi(R ** 3, 9, 3)
  return {
    text: lines(`Unghiul format de generatoarea unui con circular drept cu planul bazei are măsura de $${a}^\\circ$. Dacă $R = ${R}$ cm, calculați:`, ...items(['$g$;', '$h$;', '$V$.'])),
    solution: lines(`Unghiul dintre generatoarea $VA$ și planul bazei este $\\sphericalangle VAO = ${a}^\\circ$.`, `a) $g = \\frac{R}{\\cos ${a}^\\circ} = ${cm(g)}$.`, `b) $h = R \\cdot \\operatorname{tg} ${a}^\\circ = ${cm(h)}$.`, `c) $V = \\frac{\\pi R^2 h}{3} = ${cm3(V)}$.`),
    noFig: true,
    verify: () => {
      const H = R * Math.tan((a * Math.PI) / 180)
      return all([h.v, H], [g.v, Math.hypot(R, H)], [V.v, vol(R, 0, H)])
    },
  }
}

/** p. 114, ex. 11 */
export function cmConeRightAxial(rng: Rng): Made {
  const R = int(rng, 2, 40)
  const V = pi(R ** 3, 3), A = pi(R * R, 1, 2)
  return {
    text: lines(`Secțiunea axială a unui con circular drept este un triunghi dreptunghic. Dacă $R = ${R}$ cm, calculați:`, ...items(['$h$;', '$V$;', '$\\mathcal{A}_l$.'])),
    solution: lines(`a) Triunghiul $VAB$ este dreptunghic isoscel în $V$, iar $VO$ este mediana ipotenuzei: $h = \\frac{AB}{2} = R = ${cm(R)}$.`, `b) $V = \\frac{\\pi R^2 h}{3} = ${cm3(V)}$.`, `c) $g = ${num(R, 1, 2).t}$ cm, deci $\\mathcal{A}_l = \\pi R g = ${cm2(A)}$.`),
    noFig: true,
    verify: () => {
      // VA ⟂ VB with A(−R, 0), B(R, 0), V(0, h) means h = R
      return all([(-R) * R + (-R) * -R, 0], [V.v, vol(R, 0, R)], [A.v, lat(R, 0, R)])
    },
  }
}

/** p. 114, ex. 12 */
export function cmConeEquilateralAxial(rng: Rng): Made {
  const l = 2 * int(rng, 2, 40), R = l / 2
  const h = num(R, 1, 3)
  return {
    text: lines(`Secțiunea axială a unui con circular drept este un triunghi echilateral cu latura de $${l}$ cm. Calculați:`, ...items(['$R$;', '$h$;', 'măsura $u^\\circ$ a unghiului sectorului de cerc obținut prin desfășurarea suprafeței laterale.'])),
    solution: lines(`a) $2R = ${l}$, deci $R = ${cm(R)}$.`, `b) $h$ este înălțimea triunghiului echilateral: $h = \\frac{${l}\\sqrt{3}}{2} = ${cm(h)}$.`, `c) $u^\\circ = 360^\\circ \\cdot \\frac{R}{g} = 360^\\circ \\cdot \\frac{${R}}{${l}} = 180^\\circ$.`),
    noFig: true,
    // the arc of the sector is the circle of the base
    verify: () => all([h.v, Math.sqrt(l * l - R * R)], [(180 / 360) * 2 * Math.PI * l, 2 * Math.PI * R]),
  }
}

/** [R, h, g] with 360·R/g whole. */
function wholeAngle(rng: Rng): [number, number, number] {
  for (;;) {
    const t = triple(rng, 100)
    if ((360 * t[0]) % t[2] === 0) return t
  }
}

/** p. 114, ex. 13 */
export function cmConeSectorAngles(rng: Rng): Made {
  const a = wholeAngle(rng), b = wholeAngle(rng), c = wholeAngle(rng)
  const u = [a, b, c].map(([R, , g]) => (360 * R) / g)
  return {
    text: lines('Calculați măsura unghiului la centru al unui sector circular, $u^\\circ$, care reprezintă desfășurarea suprafeței laterale a unui con circular drept în următoarele cazuri:', ...items([`$R = ${a[0]}$ cm, $g = ${a[2]}$ cm;`, `$R = ${b[0]}$ cm, $h = ${b[1]}$ cm;`, `$g = ${c[2]}$ cm, $h = ${c[1]}$ cm.`])),
    solution: lines(
      'Lungimea arcului este lungimea cercului bazei, deci $u^\\circ = 360^\\circ \\cdot \\frac{R}{g}$.',
      `a) $u^\\circ = 360^\\circ \\cdot \\frac{${a[0]}}{${a[2]}} = ${u[0]}^\\circ$.`,
      `b) $g = \\sqrt{R^2 + h^2} = ${b[2]}$ cm, deci $u^\\circ = 360^\\circ \\cdot \\frac{${b[0]}}{${b[2]}} = ${u[1]}^\\circ$.`,
      `c) $R = \\sqrt{g^2 - h^2} = ${c[0]}$ cm, deci $u^\\circ = 360^\\circ \\cdot \\frac{${c[0]}}{${c[2]}} = ${u[2]}^\\circ$.`,
    ),
    noFig: true,
    verify: () => [a, b, c].every(([R, h], i) => close((u[i] / 360) * 2 * Math.PI * Math.hypot(R, h), 2 * Math.PI * R)),
  }
}

/** p. 114, ex. 14 */
export function cmConeDevelopmentArea(rng: Rng): Made {
  const R = 6 * int(rng, 1, 8)
  const us: number[] = []
  while (us.length < 2) {
    const u = pick(rng, [90, 120, 135, 144, 150, 180, 216, 225, 240, 270, 288, 300])
    if (!us.includes(u) && (360 * R) % u === 0) us.push(u)
  }
  us.sort((x, y) => x - y)
  const g = us.map((u) => (360 * R) / u)
  return {
    text: lines(`În figura alăturată este reprezentată desfășurarea suprafeței laterale a unui con circular drept. Sectorul de cerc are măsura unghiului la centru egală cu $u^\\circ$. Știind că $R = ${R}$ cm, calculați $\\mathcal{A}_l$ în următoarele situații:`, ...items([`$u^\\circ = ${us[0]}^\\circ$;`, `$u^\\circ = ${us[1]}^\\circ$.`])),
    solution: lines('Din $u^\\circ = 360^\\circ \\cdot \\frac{R}{g}$ se obține $g$, apoi $\\mathcal{A}_l = \\pi R g$.', ...items(us.map((_, i) => `$g = ${cm(g[i])}$, $\\mathcal{A}_l = ${cm2(pi(R * g[i]))}$;`))),
    fig: developmentFig(),
    // the area of the sector of radius g
    verify: () => us.every((u, i) => close((u / 360) * Math.PI * g[i] ** 2, pi(R * g[i]).v)),
  }
}

/** p. 114, ex. 15 */
export function cmConeAngleSine(rng: Rng): Made {
  let R = 1, g = 2
  do { g = int(rng, 4, 60); R = int(rng, 1, g - 1) } while ((360 * R) % g !== 0 || g % 2 !== 0 && rng() < 0.5)
  const u = (360 * R) / g
  return {
    text: lines(`O secțiune axială a unui con circular drept este triunghiul isoscel $VAB$, în care $VA = VB = g = ${g}$ cm, $AB = 2R = ${2 * R}$ cm, iar $O$ este mijlocul segmentului $AB$.`, ...items(['Calculați $u^\\circ$, măsura unghiului sectorului de cerc obținut prin desfășurarea suprafeței laterale.', 'Arătați că $\\sin(\\sphericalangle BVO) = \\frac{u}{360}$.'])),
    solution: lines(`a) $R = ${cm(R)}$, deci $u^\\circ = 360^\\circ \\cdot \\frac{R}{g} = 360^\\circ \\cdot \\frac{${R}}{${g}} = ${u}^\\circ$.`, `b) În triunghiul dreptunghic $VOB$: $\\sin(\\sphericalangle BVO) = \\frac{OB}{VB} = ${frac(R, g)}$, iar $\\frac{u}{360} = \\frac{${u}}{360} = ${frac(u, 360)}$.`),
    noFig: true,
    verify: () => close(Math.sin(Math.atan2(R, Math.sqrt(g * g - R * R))), u / 360) && close((u / 360) * 2 * Math.PI * g, 2 * Math.PI * R),
  }
}

/** p. 114, ex. 16 */
export function cmConeObtuse(rng: Rng): Made {
  const g = 2 * int(rng, 2, 30)
  const S = num(g * g, 4, 3), R = num(g, 2, 3), V = pi(g ** 3, 8)
  return {
    text: lines(`Secțiunea axială a unui con circular drept este un triunghi $VAB$, în care unul dintre unghiuri are $120^\\circ$, iar $VA = g = ${g}$ cm.`, ...items(['Calculați aria triunghiului $VAB$.', 'Arătați că $\\pi R \\cdot \\mathcal{A}_{VAB} = 3V$.'])),
    solution: lines(`a) Triunghiul este isoscel, deci unghiul de $120^\\circ$ este $\\sphericalangle AVB$. $\\mathcal{A}_{VAB} = \\frac{g^2 \\sin 120^\\circ}{2} = ${cm2(S)}$.`, `b) $\\sphericalangle AVO = 60^\\circ$, deci $h = \\frac{g}{2} = ${cm(g / 2)}$ și $R = ${cm(R)}$. $V = \\frac{\\pi R^2 h}{3} = ${cm3(V)}$, iar $\\pi R \\cdot \\mathcal{A}_{VAB} = \\pi \\cdot ${R.t} \\cdot ${S.t} = ${pi(3 * g ** 3, 8).t} = 3V$.`),
    noFig: true,
    verify: () => {
      const h = g * Math.cos(Math.PI / 3), r = g * Math.sin(Math.PI / 3)
      return all([S.v, (2 * r * h) / 2], [R.v, r], [V.v, vol(r, 0, h)], [Math.PI * R.v * S.v, 3 * vol(r, 0, h)])
    },
  }
}

/** p. 115, ex. 17 */
export function cmConeSectionRatios(rng: Rng): Made {
  let R = 0, h = 0, g = 0, n = 3, k = 2
  do {
    ;[R, h, g] = triple(rng, 90)
    n = pick(rng, [2, 3, 3, 4, 5])
    k = int(rng, 1, n - 1)
  } while (h % n !== 0 || gcd(k, n) !== 1)
  const h1 = (h / n) * k, V = pi(R * R * h, 3)
  return {
    text: lines(`Figura alăturată reprezintă un con circular drept care are raza bazei $R = OA$, $h = VO = ${h}$ cm și $g = VA = ${g}$ cm. Se secționează conul cu un plan paralel cu baza, care intersectează suprafața laterală a conului după cercul $C(O_1, R_1)$. Dacă $h_1 = VO_1 = ${h1}$ cm, calculați:`, ...items(['$V$;', 'raportul $\\frac{\\mathcal{A}_{C(O_1, R_1)}}{\\mathcal{A}_{C(O, R)}}$;', 'raportul $\\frac{V_1}{V}$, unde $V$ este volumul conului inițial, iar $V_1$ este volumul conului cu baza $C(O_1, R_1)$ și înălțimea $VO_1$.'])),
    solution: lines(`a) $R = \\sqrt{g^2 - h^2} = ${cm(R)}$ și $V = \\frac{\\pi R^2 h}{3} = ${cm3(V)}$.`, `b) Conul mic este asemenea cu cel mare, raportul fiind $\\frac{h_1}{h} = ${frac(h1, h)}$. Raportul ariilor este $\\left(${frac(h1, h)}\\right)^2 = ${frac(k * k, n * n)}$.`, `c) $\\frac{V_1}{V} = \\left(${frac(h1, h)}\\right)^3 = ${frac(k ** 3, n ** 3)}$.`),
    fig: coneFig(h / R, k / n),
    verify: () => {
      const r = (R * h1) / h
      return all([g, Math.hypot(R, h)], [V.v, vol(R, 0, h)], [disc(r) / disc(R), (k * k) / (n * n)], [vol(r, 0, h1) / vol(R, 0, h), k ** 3 / n ** 3])
    },
  }
}

/** p. 115, ex. 18 */
export function cmChampagne(rng: Rng): Made {
  const full = 8 * int(rng, 8, 40), bottle = pick(rng, [75, 75, 150, 100])
  const part = full / 8, n = Math.floor((bottle * 10) / part)
  return {
    text: `Un pahar de șampanie are forma unui con circular drept (cu vârful în jos) și capacitatea de $${full}$ ml. La o recepție, oaspeții au fost serviți cu câte un pahar în care s-a turnat șampanie până la jumătatea înălțimii conului. Care a fost numărul maxim de participanți, dacă a fost suficientă o sticlă de șampanie cu capacitatea de $${bottle}$ cl?`,
    solution: lines(`Șampania formează un con asemenea cu paharul, raportul de asemănare fiind $\\frac{1}{2}$, deci volumul ei este $\\left(\\frac{1}{2}\\right)^3 \\cdot ${full} = ${part}$ ml.`, `Sticla conține $${bottle}$ cl $= ${bottle * 10}$ ml, deci au fost cel mult ${de(n)} participanți.`),
    fig: glassFig(),
    verify: () => close(vol(0.5, 0, 0.5) / vol(1, 0, 1), part / full) && n * part <= bottle * 10 && (n + 1) * part > bottle * 10,
  }
}

/** p. 115, ex. 19 */
export function cmConeInverse(rng: Rng): Made {
  const c = pick(rng, [
    { a: '0{,}(3)', b: '0{,}2', va: 1 / 3, vb: 0.2, R: 3, g: 5, h: 4 },
    { a: '0{,}25', b: '0{,}2', va: 0.25, vb: 0.2, R: 4, g: 5, h: 3 },
    { a: '0{,}1(6)', b: '0{,}1', va: 1 / 6, vb: 0.1, R: 6, g: 10, h: 8 },
    { a: '0{,}2', b: '0{,}(076923)', va: 0.2, vb: 1 / 13, R: 5, g: 13, h: 12 },
  ])
  const k = int(rng, 2, 6), R = c.R * k, g = c.g * k, h = c.h * k
  const r = int(rng, 1, R - 1), x = (h * r) / R
  const T = pi(R * (R + g)), V = pi(R * R * h, 3)
  return {
    text: lines(`Lungimile razei și generatoarei unui con circular drept sunt invers proporționale cu numerele $${c.a}$ și $${c.b}$, iar înălțimea conului are $${h}$ cm. Calculați:`, ...items(['$\\mathcal{A}_t$;', '$V$;', `la ce distanță de vârful conului trebuie făcută o secțiune paralelă cu baza, astfel încât lungimea cercului de secțiune să fie egală cu $${pi(2 * r).t}$ cm.`])),
    solution: lines(`$R \\cdot ${c.a} = g \\cdot ${c.b}$, deci $\\frac{R}{g} = ${frac(c.R, c.g)}$. Luând $R = ${c.R}k$ și $g = ${c.g}k$, din $g^2 = R^2 + h^2$ rezultă $h = ${c.h}k = ${h}$, deci $k = ${k}$, $R = ${cm(R)}$, $g = ${cm(g)}$.`, `a) $\\mathcal{A}_t = \\pi R (R + g) = ${cm2(T)}$.`, `b) $V = \\frac{\\pi R^2 h}{3} = ${cm3(V)}$.`, `c) $2\\pi r = ${pi(2 * r).t}$, deci $r = ${r}$ cm, iar din asemănare $\\frac{d}{h} = \\frac{r}{R}$, deci $d = ${cm(num(h * r, R))}$.`),
    noFig: true,
    verify: () => all([R * c.va, g * c.vb], [g, Math.hypot(R, h)], [T.v, lat(R, 0, h) + disc(R)], [V.v, vol(R, 0, h)], [2 * Math.PI * R * (x / h), 2 * Math.PI * r]),
  }
}

/** p. 115, ex. 20 */
export function cmConeThird(rng: Rng): Made {
  let R = 0, h = 0, g = 0, n = 3
  do {
    ;[R, h, g] = triple(rng, 100)
    n = pick(rng, [2, 3, 3, 4])
  } while (h % n !== 0 || R <= h / n)
  const d = R - h / n, V = pi(R * R * h, 3), S = R * h
  const word = n === 2 ? 'jumătate' : n === 3 ? 'o treime' : 'un sfert'
  return {
    text: lines(`Generatoarea unui con circular drept are lungimea de $${g}$ cm. Știind că raza conului are lungimea cu $${d}$ cm mai mare decât ${word} din înălțimea conului, calculați:`, ...items(['$h$;', '$V$;', 'aria secțiunii axiale.'])),
    solution: lines(`a) Fie $h = ${n}x$. Atunci $R = x + ${d}$ și $(x + ${d})^2 + (${n}x)^2 = ${g}^2$. Soluția pozitivă este $x = ${h / n}$, deci $h = ${cm(h)}$ și $R = ${cm(R)}$.`, `b) $V = \\frac{\\pi R^2 h}{3} = ${cm3(V)}$.`, `c) $\\mathcal{A} = \\frac{2R \\cdot h}{2} = ${cm2(S)}$.`),
    noFig: true,
    verify: () => {
      let lo = 0, hi = g
      for (let i = 0; i < 80; i++) {
        const x = (lo + hi) / 2
        if ((x + d) ** 2 + (n * x) ** 2 < g * g) lo = x
        else hi = x
      }
      return all([n * lo, h], [V.v, vol(lo + d, 0, n * lo)], [S, (lo + d) * n * lo])
    },
  }
}

/** p. 115, ex. 21 */
export function cmConeCylinder(rng: Rng): Made {
  let R1 = 12, R2 = 6, h2 = 12
  do { R1 = int(rng, 2, 24); R2 = int(rng, 2, 15); h2 = int(rng, 2, 24) } while (R1 === R2 || (3 * R2 * R2 * h2) % (R1 * R1) !== 0)
  const h1 = (3 * R2 * R2 * h2) / (R1 * R1)
  return {
    text: lines('Un con circular drept are raza bazei $R_1$ și înălțimea $h_1$, iar un cilindru circular drept are raza bazei $R_2$ și înălțimea $h_2$. Se știe că cele două corpuri au volume egale.', ...items([`Dacă $R_1 = ${R1}$ cm, $R_2 = ${R2}$ cm și $h_2 = ${h2}$ cm, calculați $h_1$.`, 'Dacă $\\frac{R_1}{R_2} = k > 0$, determinați, în funcție de $k$, valoarea raportului $\\frac{h_1}{h_2}$.'])),
    solution: lines(`Din $\\frac{\\pi R_1^2 h_1}{3} = \\pi R_2^2 h_2$ rezultă $h_1 = \\frac{3 R_2^2 h_2}{R_1^2}$.`, `a) $h_1 = \\frac{3 \\cdot ${R2 * R2} \\cdot ${h2}}{${R1 * R1}} = ${cm(h1)}$.`, 'b) $\\frac{h_1}{h_2} = 3 \\cdot \\left(\\frac{R_2}{R_1}\\right)^2 = \\frac{3}{k^2}$.'),
    noFig: true,
    verify: () => close(vol(R1, 0, h1), vol(R2, R2, h2)) && close(h1 / h2, 3 / (R1 / R2) ** 2),
  }
}

/** p. 115, ex. 22 */
export function cmConeUnknown(rng: Rng): Made {
  for (;;) {
    const [R, h, g] = triple(rng, 60)
    const x = int(rng, 1, 9)
    const a = R + x, b = h - x, c = g - x
    if (b <= 0 || c <= 0) continue
    // x² + 2(b − a − c)x + a² + b² − c² = 0; the other root must give no cone
    const other = 2 * (a + c - b) - x
    if (other !== x && a - other > 0 && b + other > 0 && c + other > 0) continue
    return {
      text: `Un con circular drept are $R = ${a} - x$, $h = ${b} + x$ și $g = ${c} + x$ (în centimetri), unde $x \\in \\mathbb{R}$. Calculați $x$.`,
      solution: lines(`Din $g^2 = R^2 + h^2$: $(${c} + x)^2 = (${a} - x)^2 + (${b} + x)^2$, adică $x^2 ${2 * (b - a - c) < 0 ? '-' : '+'} ${Math.abs(2 * (b - a - c))}x ${a * a + b * b - c * c < 0 ? '-' : '+'} ${Math.abs(a * a + b * b - c * c)} = 0$.`, `Soluțiile sunt $x = ${x}$ și $x = ${other}$. ${other === x ? '' : `Pentru $x = ${other}$ una dintre lungimi nu este pozitivă, `}deci $x = ${x}$.`),
      noFig: true,
      verify: () => {
        const good: number[] = []
        for (let t = -500; t <= 500; t++) if (a - t > 0 && b + t > 0 && c + t > 0 && (c + t) ** 2 === (a - t) ** 2 + (b + t) ** 2) good.push(t)
        return good.length === 1 && good[0] === x
      },
    }
  }
}

// ================= II.9: the frustum of a cone =================

/** [R, r, h, g] whole. */
function frustum(rng: Rng, max = 50): [number, number, number, number] {
  const [d, h, g] = rightTriangle(rng, max)
  const r = int(rng, 1, 15)
  return [r + d, r, h, g]
}
const quad = (R: number, r: number) => R * R + r * r + R * r
const volT = (R: number, r: number, h: number) => pi(h * quad(R, r), 3)

/** p. 118, ex. 1 */
export function cmFrFromHRr(rng: Rng): Made {
  const [R, r, h, g] = frustum(rng)
  const V = volT(R, r, h), A = pi(g * (R + r))
  return {
    text: lines(`Un trunchi de con circular drept are $h = ${h}$ cm, $R = ${R}$ cm și $r = ${r}$ cm. Calculați:`, ...items(['$V$;', '$g$;', '$\\mathcal{A}_l$.'])),
    solution: lines(`a) $V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr) = ${cm3(V)}$.`, `b) $g = \\sqrt{(R - r)^2 + h^2} = ${cm(g)}$.`, `c) $\\mathcal{A}_l = \\pi g (R + r) = ${cm2(A)}$.`),
    noFig: true,
    verify: () => all([V.v, vol(R, r, h)], [g, Math.hypot(R - r, h)], [A.v, lat(R, r, h)]),
  }
}

/** p. 118, ex. 2 */
export function cmFrFromRGr(rng: Rng): Made {
  const [R, r, h, g] = frustum(rng)
  const V = volT(R, r, h), A = pi(g * (R + r))
  return {
    text: lines(`Un trunchi de con circular drept are $R = ${R}$ cm, $g = ${g}$ cm și $r = ${r}$ cm. Calculați:`, ...items(['$\\mathcal{A}_l$;', '$h$;', '$V$.'])),
    solution: lines(`a) $\\mathcal{A}_l = \\pi g (R + r) = ${cm2(A)}$.`, `b) $h = \\sqrt{g^2 - (R - r)^2} = ${cm(h)}$.`, `c) $V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr) = ${cm3(V)}$.`),
    noFig: true,
    verify: () => all([g, Math.hypot(R - r, h)], [A.v, lat(R, r, h)], [V.v, vol(R, r, h)]),
  }
}

/** p. 118, ex. 3 */
export function cmFrFromHGr(rng: Rng): Made {
  const [R, r, h, g] = frustum(rng)
  const V = volT(R, r, h), A = pi(g * (R + r))
  return {
    text: lines(`Un trunchi de con circular drept are $h = ${h}$ cm, $g = ${g}$ cm și $r = ${r}$ cm. Calculați:`, ...items(['$R$;', '$\\mathcal{A}_l$;', '$V$.'])),
    solution: lines(`a) $R - r = \\sqrt{g^2 - h^2} = ${R - r}$, deci $R = ${cm(R)}$.`, `b) $\\mathcal{A}_l = \\pi g (R + r) = ${cm2(A)}$.`, `c) $V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr) = ${cm3(V)}$.`),
    noFig: true,
    verify: () => all([g, Math.hypot(R - r, h)], [A.v, lat(R, r, h)], [V.v, vol(R, r, h)]),
  }
}

/** p. 118, ex. 4 */
export function cmFrFromRHG(rng: Rng): Made {
  const [R, r, h, g] = frustum(rng)
  const V = volT(R, r, h), A = pi(g * (R + r))
  return {
    text: lines(`Un trunchi de con circular drept are $R = ${R}$ cm, $h = ${h}$ cm și $g = ${g}$ cm. Calculați:`, ...items(['$r$;', '$\\mathcal{A}_l$;', '$V$.'])),
    solution: lines(`a) $R - r = \\sqrt{g^2 - h^2} = ${R - r}$, deci $r = ${cm(r)}$.`, `b) $\\mathcal{A}_l = \\pi g (R + r) = ${cm2(A)}$.`, `c) $V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr) = ${cm3(V)}$.`),
    noFig: true,
    verify: () => all([R - Math.sqrt(g * g - h * h), r], [A.v, lat(R, r, h)], [V.v, vol(R, r, h)]),
  }
}

/** p. 118, ex. 5 */
export function cmFrTotal(rng: Rng): Made {
  const [R, r, h, g] = frustum(rng, 90)
  const V = volT(R, r, h), T = pi(g * (R + r) + R * R + r * r)
  return {
    text: lines(`Un trunchi de con circular drept are $h = ${h}$ cm, $g = ${g}$ cm și $r = ${r}$ cm. Calculați:`, ...items(['$R$;', '$V$;', '$\\mathcal{A}_t$.'])),
    solution: lines(`a) $R = r + \\sqrt{g^2 - h^2} = ${r} + ${R - r} = ${cm(R)}$.`, `b) $V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr) = ${cm3(V)}$.`, `c) $\\mathcal{A}_t = \\pi g (R + r) + \\pi R^2 + \\pi r^2 = ${cm2(T)}$.`),
    noFig: true,
    verify: () => all([r + Math.sqrt(g * g - h * h), R], [V.v, vol(R, r, h)], [T.v, lat(R, r, h) + disc(R) + disc(r)]),
  }
}

/** p. 118, ex. 6 */
export function cmFrRoots(rng: Rng): Made {
  const r = int(rng, 1, 12), d = int(rng, 1, 8)
  const m = pick(rng, [2, 3, 5, 6, 7].filter((x) => rootParts(d * d + x)[0] === 1))
  const R = r + d, G = d * d + m
  const A = pi(R + r, 1, G), V = pi(quad(R, r), 3, m)
  return {
    text: lines(`Un trunchi de con circular drept are $r = ${r}$ cm, $g = \\sqrt{${G}}$ cm și $h = \\sqrt{${m}}$ cm. Calculați:`, ...items(['$R$;', '$\\mathcal{A}_l$;', '$V$.'])),
    solution: lines(`a) $R - r = \\sqrt{g^2 - h^2} = \\sqrt{${G} - ${m}} = ${d}$, deci $R = ${cm(R)}$.`, `b) $\\mathcal{A}_l = \\pi g (R + r) = ${cm2(A)}$.`, `c) $V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr) = ${cm3(V)}$.`),
    noFig: true,
    verify: () => all([Math.hypot(R - r, Math.sqrt(m)), Math.sqrt(G)], [A.v, lat(R, r, Math.sqrt(m))], [V.v, vol(R, r, Math.sqrt(m))]),
  }
}

/** p. 118, ex. 7 */
export function cmBucket(rng: Rng): Made {
  const r = pick(rng, [8, 9, 10, 12, 15]), R = r + pick(rng, [3, 5, 6, 8, 10]), h = 3 * int(rng, 5, 14)
  const c = (h / 3) * quad(R, r) // V = cπ cm³
  const litres = (c * Math.PI) / 1000
  let l = Math.round(litres) + pick(rng, [-4, -3, -2, 2, 3, 4])
  if (l < 1) l = Math.floor(litres) + 2
  const yes = litres >= l
  return {
    text: `O găleată are forma unui trunchi de con circular drept, cu $R = ${R}$ cm, $r = ${r}$ cm și $h = ${h}$ cm. Încap $${l}$ litri de apă în găleată? Justificați răspunsul.`,
    solution: lines(`$V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr) = ${c}\\pi$ cm$^3$ $= ${frac(c, 1000)}\\pi$ dm$^3$.`, `Cum $\\pi ${yes ? '> 3{,}14' : '< 3{,}15'}$, volumul este ${yes ? 'mai mare' : 'mai mic'} decât $${l}$ dm$^3$. **${yes ? 'Da' : 'Nu'}**, ${yes ? 'încap' : 'nu încap'} $${l}$ litri.`),
    noFig: true,
    verify: () => close(vol(R, r, h), c * Math.PI) && (yes ? c * 3.14 > l * 1000 : c * 3.15 < l * 1000),
  }
}

/** p. 118, ex. 8 */
export function cmFrTable(rng: Rng): Made {
  const one = () => {
    for (;;) {
      const t = frustum(rng, 30)
      if ((t[2] * quad(t[0], t[1])) % 3 === 0) return t
    }
  }
  const rows = [one(), one(), one()]
  const head = ['$R$ (cm)', '$r$ (cm)', '$g$ (cm)', '$h$ (cm)', '$\\mathcal{A}_l$ (cm$^2$)', '$\\mathcal{A}_t$ (cm$^2$)', '$V$ (cm$^3$)']
  const full = ([R, r, h, g]: number[]) => [String(R), String(r), String(g), String(h), `$${pi(g * (R + r)).t}$`, `$${pi(g * (R + r) + R * R + r * r).t}$`, `$${volT(R, r, h).t}$`]
  const table = (body: string[][]) => [['', ...head], ['', ...head].map(() => '---'), ...body].map((x) => `| ${x.join(' | ')} |`).join('\n')
  const given = [[0, 1, 6], [0, 1, 5], [0, 2, 4]]
  const [a, b, c] = rows
  return {
    text: lines('Completați tabelul următor, notațiile fiind cele uzuale pentru un trunchi de con circular drept.', table(rows.map((t, i) => [`${L[i]})`, ...full(t).map((v, j) => (given[i].includes(j) ? v : ''))]))),
    solution: lines(
      `a) Din $V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr)$ rezultă $h = ${a[2]}$, apoi $g = \\sqrt{(R - r)^2 + h^2} = ${a[3]}$.`,
      `b) $\\mathcal{A}_l = \\mathcal{A}_t - \\pi R^2 - \\pi r^2 = ${pi(b[3] * (b[0] + b[1])).t}$, deci $g = ${b[3]}$ și $h = ${b[2]}$.`,
      `c) $R + r = \\frac{\\mathcal{A}_l}{\\pi g} = ${c[0] + c[1]}$, deci $r = ${c[1]}$ și $h = ${c[2]}$.`,
      table(rows.map((t, i) => [`${L[i]})`, ...full(t)])),
    ),
    noFig: true,
    verify: () => rows.every(([R, r, h, g]) => all([g, Math.hypot(R - r, h)], [pi(g * (R + r)).v, lat(R, r, h)], [volT(R, r, h).v, vol(R, r, h)])),
  }
}

/** p. 118, ex. 9 */
export function cmFrSumDiff(rng: Rng): Made {
  const [R, r, h, g] = frustum(rng)
  const V = volT(R, r, h), A = pi(g * (R + r))
  return {
    text: lines(`Într-un trunchi de con circular drept avem $R + r = ${R + r}$ cm, $R - r = ${R - r}$ cm și $h = ${h}$ cm. Calculați:`, ...items(['$R$;', '$\\mathcal{A}_l$;', '$V$.'])),
    solution: lines(`a) $2R = ${R + r} + ${R - r}$, deci $R = ${cm(R)}$ și $r = ${cm(r)}$.`, `b) $g = \\sqrt{(R - r)^2 + h^2} = ${cm(g)}$, iar $\\mathcal{A}_l = \\pi g (R + r) = ${cm2(A)}$.`, `c) $V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr) = ${cm3(V)}$.`),
    noFig: true,
    verify: () => all([g, Math.hypot(R - r, h)], [A.v, lat(R, r, h)], [V.v, vol(R, r, h)]),
  }
}

/** p. 118, ex. 10 */
export function cmFrSumG(rng: Rng): Made {
  const [R, r, h, g] = frustum(rng)
  const V = volT(R, r, h), A = pi(g * (R + r))
  return {
    text: lines(`Într-un trunchi de con circular drept avem $R + r = ${R + r}$ cm, $g = ${g}$ cm și $h = ${h}$ cm. Calculați:`, ...items(['$R - r$;', '$\\mathcal{A}_l$;', '$V$.'])),
    solution: lines(`a) $R - r = \\sqrt{g^2 - h^2} = ${cm(R - r)}$.`, `b) $\\mathcal{A}_l = \\pi g (R + r) = ${cm2(A)}$.`, `c) $R = ${cm(R)}$, $r = ${cm(r)}$, $V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr) = ${cm3(V)}$.`),
    noFig: true,
    verify: () => all([Math.sqrt(g * g - h * h), R - r], [A.v, lat(R, r, h)], [V.v, vol(R, r, h)]),
  }
}

/** p. 118, ex. 11 */
export function cmFr60(rng: Rng): Made {
  const r = int(rng, 2, 20), g = 2 * int(rng, 2, 20), R = r + g / 2
  const h = num(g, 2, 3), V = pi(g * quad(R, r), 6, 3)
  return {
    text: lines(`Trunchiul de con circular drept din figura alăturată are $r = O'B' = ${r}$ cm și $g = BB' = ${g}$ cm. Se știe că generatoarea formează cu planul bazei mari un unghi cu măsura de $60^\\circ$. Calculați:`, ...items(['$h$;', '$R$;', '$V$.'])),
    solution: lines(`Fie $B'P \\perp OB$. În triunghiul dreptunghic $B'PB$, cu $\\sphericalangle B'BP = 60^\\circ$:`, `a) $h = B'P = g \\sin 60^\\circ = ${cm(h)}$.`, `b) $PB = g \\cos 60^\\circ = ${cm(g / 2)}$, deci $R = r + PB = ${cm(R)}$.`, `c) $V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr) = ${cm3(V)}$.`),
    fig: frustumFig(r / R, h.v / R, true),
    verify: () => {
      const H = g * Math.sin(Math.PI / 3)
      return all([h.v, H], [R, r + g * Math.cos(Math.PI / 3)], [V.v, vol(R, r, H)])
    },
  }
}

/** [R − r, h, g] small, to be multiplied. */
const PRIM: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10], [8, 15, 17], [7, 24, 25], [9, 12, 15], [12, 5, 13], [15, 8, 17]]

/** p. 119, ex. 12 */
export function cmFrGSum(rng: Rng): Made {
  const k = int(rng, 1, 3)
  const [d, h, g] = pick(rng, PRIM).map((x) => x * k)
  const R = (g + d) / 2, r = (g - d) / 2
  const S = g * h, V = pi(h * (3 * g * g + d * d), 12)
  return {
    text: lines(`Un trunchi de con circular drept are $\\mathcal{A}_l = ${pi(g * g).t}$ cm$^2$, $g = R + r$, iar $h = ${h}$ cm. Calculați:`, ...items(['aria secțiunii axiale a trunchiului;', 'volumul trunchiului;', 'sinusul unghiului format de o generatoare a trunchiului cu planul bazei mari.'])),
    solution: lines(`$\\mathcal{A}_l = \\pi g (R + r) = \\pi g^2$, deci $g = ${cm(g)}$ și $R + r = ${cm(g)}$.`, `a) $\\mathcal{A} = \\frac{(2R + 2r) \\cdot h}{2} = (R + r) \\cdot h = ${cm2(S)}$.`, `b) $R - r = \\sqrt{g^2 - h^2} = ${d}$, deci $R = ${cm(num(g + d, 2))}$, $r = ${cm(num(g - d, 2))}$ și $V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr) = ${cm3(V)}$.`, `c) $\\sin u = \\frac{h}{g} = ${frac(h, g)}$.`),
    fig: frustumFig(r / R, h / R),
    verify: () => all([lat(R, r, h), Math.PI * g * g], [Math.hypot(R - r, h), g], [S, ((2 * R + 2 * r) / 2) * h], [V.v, vol(R, r, h)], [Math.sin(Math.atan2(h, R - r)), h / g]),
  }
}

/** p. 119, ex. 13 */
export function cmFrMultiple(rng: Rng): Made {
  const n = pick(rng, [2, 3, 3, 4]), m = int(rng, 2, 8), s = int(rng, 1, 4), t = pick(rng, [1, 2, 3, 5])
  const r = num(s, 1, t), R = num(n * s, 1, t), S = (n + 1) * m * s * s * t
  const V = pi(m * (n * n + n + 1) * s ** 3 * t, 3, t), H = num(m * n * s, n - 1, t)
  return {
    text: lines(`Într-un trunchi de con circular drept avem $R = ${n}r$ și $h = ${m}r$. Dacă aria secțiunii axiale a trunchiului este egală cu $${S}$ cm$^2$, calculați:`, ...items(['$R$;', '$V$;', 'înălțimea conului din care provine trunchiul.'])),
    solution: lines(`a) Aria secțiunii axiale este $(R + r) \\cdot h = ${(n + 1) * m}r^2 = ${S}$, deci $r^2 = ${s * s * t}$, $r = ${cm(r)}$ și $R = ${cm(R)}$.`, `b) $h = ${m}r = ${cm(num(m * s, 1, t))}$, $V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr) = ${cm3(V)}$.`, `c) Din asemănare, $\\frac{H - h}{H} = \\frac{r}{R}$, deci $H = \\frac{h \\cdot R}{R - r} = ${cm(H)}$.`),
    noFig: true,
    verify: () => {
      const rr = s * Math.sqrt(t), RR = n * rr, h = m * rr
      return all([r.v, rr], [R.v, RR], [(RR + rr) * h, S], [V.v, vol(RR, rr, h)], [(H.v - h) / H.v, rr / RR])
    },
  }
}

/** p. 119, ex. 14 */
export function cmFrGEqualsR(rng: Rng): Made {
  let d = 0, h = 0, R = 0
  do { ;[d, h, R] = rightTriangle(rng, 60) } while (R <= d)
  const r = R - d, mr = num(R + r, 2)
  return {
    text: lines(`Un trunchi de con circular drept are $g = R = ${R}$ cm și $h = ${h}$ cm. Calculați:`, ...items(['distanța de la centrul bazei mari la o generatoare a trunchiului;', 'sinusul unghiului format de generatoarea trunchiului cu planul bazei mari;', 'aria secțiunii determinate în trunchiul de con de un plan paralel cu bazele acestuia, egal depărtat de baze.'])),
    solution: lines(`$R - r = \\sqrt{g^2 - h^2} = ${d}$, deci $r = ${cm(r)}$.`, `a) În secțiunea axială $ABB'A'$, triunghiul $OBB'$ are $BO = BB' = ${R}$ cm, deci înălțimile duse din $O$ și din $B'$ sunt egale: distanța de la $O$ la dreapta $BB'$ este egală cu distanța de la $B'$ la $OB$, adică $${cm(h)}$.`, `b) $\\sin u = \\frac{h}{g} = ${frac(h, R)}$.`, `c) Raza secțiunii este $\\frac{R + r}{2} = ${cm(mr)}$, deci aria este $${cm2(pi((R + r) * (R + r), 4))}$.`),
    noFig: true,
    verify: () => {
      // the line through B(R, 0) and B'(r, h), and its distance from O
      const dist = Math.abs(R * h) / Math.hypot(r - R, h)
      return all([Math.hypot(R - r, h), R], [dist, h], [pi((R + r) * (R + r), 4).v, disc((R + r) / 2)])
    },
  }
}

/** p. 119, ex. 15 */
export function cmFrRatioArea(rng: Rng): Made {
  const [p, q] = pick(rng, [[2, 5], [1, 2], [1, 3], [2, 3], [3, 4], [1, 4], [3, 5], [3, 7], [4, 7], [1, 5]])
  let d = 0, h = 0, g = 0
  do { ;[d, h, g] = rightTriangle(rng, 65) } while (d % (q - p) !== 0)
  const k = d / (q - p), r = p * k, R = q * k
  const V = volT(R, r, h), A = pi(g * (R + r))
  return {
    text: lines(`Un trunchi de con circular drept are $g = ${g}$ cm, $\\mathcal{A}_l = ${A.t}$ cm$^2$, iar $\\frac{r}{R} = ${frac(p, q)}$. Calculați:`, ...items(['$R + r$;', '$h$;', '$V$.'])),
    solution: lines(`a) $\\pi g (R + r) = ${A.t}$, deci $R + r = ${cm(R + r)}$.`, `b) $r = ${p}k$, $R = ${q}k$, $${p + q}k = ${R + r}$, deci $k = ${k}$, $r = ${cm(r)}$, $R = ${cm(R)}$ și $h = \\sqrt{g^2 - (R - r)^2} = ${cm(h)}$.`, `c) $V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr) = ${cm3(V)}$.`),
    noFig: true,
    verify: () => all([A.v, lat(R, r, h)], [r / R, p / q], [Math.hypot(R - r, h), g], [V.v, vol(R, r, h)]),
  }
}

/** p. 119, ex. 16 */
export function cmFrChain(rng: Rng): Made {
  const [d0, h0, g0] = pick(rng, PRIM.slice(0, 7))
  const c = int(rng, 2, 9), k = int(rng, 1, 4)
  const h = h0 * k, g = g0 * k, r = c * k, R = r + d0 * k
  const A = pi(g * (R + r)), T = pi(g * (R + r) + R * R + r * r), V = volT(R, r, h)
  return {
    text: lines(`Într-un trunchi de con circular drept se știe că $\\frac{h}{${h0}} = \\frac{g}{${g0}} = \\frac{r}{${c}}$, iar $\\mathcal{A}_l = ${A.t}$ cm$^2$. Calculați:`, ...items(['$R$;', '$\\mathcal{A}_t$;', '$V$.'])),
    solution: lines(`a) $h = ${h0}k$, $g = ${g0}k$, $r = ${c}k$ și $R - r = \\sqrt{g^2 - h^2} = ${d0}k$, deci $R = ${c + d0}k$. $\\mathcal{A}_l = \\pi g (R + r) = ${g0 * (2 * c + d0)}\\pi k^2 = ${A.t}$, deci $k = ${k}$ și $R = ${cm(R)}$.`, `b) $\\mathcal{A}_t = \\mathcal{A}_l + \\pi R^2 + \\pi r^2 = ${cm2(T)}$.`, `c) $V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr) = ${cm3(V)}$.`),
    noFig: true,
    verify: () => all([Math.hypot(R - r, h), g], [A.v, lat(R, r, h)], [T.v, lat(R, r, h) + disc(R) + disc(r)], [V.v, vol(R, r, h)], [h / h0, r / c]),
  }
}

/** p. 119, ex. 17 */
export function cmFrDirect(rng: Rng): Made {
  let a = 2, b = 5, c = 3, k = 2
  do { a = int(rng, 1, 5); b = a + int(rng, 1, 6); c = int(rng, 2, 8); k = int(rng, 1, 4) } while (gcd(gcd(a, b), c) !== 1)
  const r = a * k, R = b * k, h = c * k, s = (b - a) ** 2 + c * c
  const V = volT(R, r, h), g = num(k, 1, s), A = pi(k * (R + r), 1, s), H = num(c * k * b, b - a)
  return {
    text: lines(`Lungimile razei mici, razei mari și înălțimii unui trunchi de con circular drept sunt direct proporționale cu numerele naturale $${a}$, $${b}$ și respectiv $${c}$. Dacă $V = ${V.t}$ cm$^3$, calculați:`, ...items(['$R$;', '$\\mathcal{A}_l$;', 'înălțimea conului din care provine trunchiul.'])),
    solution: lines(`a) $r = ${a === 1 ? '' : a}k$, $R = ${b}k$, $h = ${c}k$. $V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr) = ${pi(c * quad(b, a), 3).t} \\cdot k^3$, deci $k^3 = ${k ** 3}$, $k = ${k}$, $R = ${cm(R)}$, $r = ${cm(r)}$, $h = ${cm(h)}$.`, `b) $g = \\sqrt{(R - r)^2 + h^2} = ${cm(g)}$ și $\\mathcal{A}_l = \\pi g (R + r) = ${cm2(A)}$.`, `c) $H = \\frac{h \\cdot R}{R - r} = ${cm(H)}$.`),
    noFig: true,
    verify: () => all([V.v, vol(R, r, h)], [g.v, Math.hypot(R - r, h)], [A.v, lat(R, r, h)], [(H.v - h) / H.v, r / R]),
  }
}

/** p. 119, ex. 18 */
export function cmConeMidCut(rng: Rng): Made {
  const k = int(rng, 1, 3)
  const [a, b, c] = pick(rng, PRIM).map((x) => 2 * k * x)
  const R = a, H = b, r = R / 2, h = H / 2, g = c / 2
  const A = pi(g * (R + r)), V = volT(R, r, h)
  return {
    text: lines(`Un con circular drept are raza bazei $R = ${R}$ cm și înălțimea $H = ${H}$ cm. Se secționează conul cu un plan paralel cu baza, care conține mijlocul înălțimii, și se obține un trunchi de con circular drept. Calculați:`, ...items(['aria laterală a trunchiului de con obținut;', 'volumul trunchiului de con obținut.'])),
    solution: lines(`Secțiunea are raza $r = \\frac{R}{2} = ${cm(r)}$, iar trunchiul are înălțimea $h = \\frac{H}{2} = ${cm(h)}$ și $g = \\sqrt{(R - r)^2 + h^2} = ${cm(g)}$.`, `a) $\\mathcal{A}_l = \\pi g (R + r) = ${cm2(A)}$.`, `b) $V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr) = ${cm3(V)}$.`),
    noFig: true,
    verify: () => all([g, Math.hypot(R - r, h)], [A.v, lat(R, 0, H) - lat(r, 0, H - h)], [V.v, vol(R, 0, H) - vol(r, 0, H - h)]),
  }
}

/** p. 119, ex. 19 */
export function cmConeCutArea(rng: Rng): Made {
  let a = 3, H = 4, G = 5, q = 3, p = 2, k = 1
  do {
    ;[a, H, G] = pick(rng, PRIM)
    q = pick(rng, [2, 3, 4]); p = int(rng, 1, q - 1); k = int(rng, 1, 3)
  } while (gcd(p, q) !== 1)
  const R = a * q * k, r = a * p * k, height = H * q * k, h = H * (q - p) * k, g = G * (q - p) * k
  const A = pi(g * (R + r)), V = volT(R, r, h)
  return {
    text: lines(`Un con circular drept cu raza bazei $R = ${R}$ cm și înălțimea $H = ${height}$ cm se secționează cu un plan paralel cu planul bazei, astfel încât aria cercului de secțiune să fie $${pi(r * r).t}$ cm$^2$. Pentru trunchiul de con obținut, calculați:`, ...items(['aria laterală;', 'volumul.'])),
    solution: lines(`$\\pi r^2 = ${pi(r * r).t}$, deci $r = ${cm(r)}$. Din asemănare, $\\frac{H - h}{H} = \\frac{r}{R} = ${frac(p, q)}$, deci $h = ${cm(h)}$, iar $g = \\sqrt{(R - r)^2 + h^2} = ${cm(g)}$.`, `a) $\\mathcal{A}_l = \\pi g (R + r) = ${cm2(A)}$.`, `b) $V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr) = ${cm3(V)}$.`),
    noFig: true,
    verify: () => all([g, Math.hypot(R - r, h)], [A.v, lat(R, 0, height) - lat(r, 0, height - h)], [V.v, vol(R, 0, height) - vol(r, 0, height - h)]),
  }
}

/** p. 119, ex. 20 */
export function cmConeCutFraction(rng: Rng): Made {
  let a = 3, H = 4, G = 5, q = 3, p = 2, k = 1
  do {
    ;[a, H, G] = pick(rng, PRIM)
    q = pick(rng, [2, 3, 3, 4]); p = int(rng, 1, q - 1); k = int(rng, 1, 4)
  } while (gcd(p, q) !== 1 || (360 * a) % G !== 0)
  const R = a * q * k, height = H * q * k, gen = G * q * k
  const r = a * p * k, h = H * (q - p) * k, g = G * (q - p) * k, u = (360 * a) / G
  const A = pi(g * (R + r)), V = volT(R, r, h)
  return {
    text: lines(`Un con circular drept are înălțimea $VO = H = ${height}$ cm și generatoarea $VA = G = ${gen}$ cm. Se secționează conul cu un plan paralel cu planul bazei, la $${frac(p, q)}$ din înălțime față de vârf, ca în figura alăturată. Calculați:`, ...items(['aria laterală a trunchiului de con obținut;', 'volumul trunchiului de con obținut;', 'măsura unghiului la centru corespunzător sectorului după care se desfășoară suprafața laterală a conului.'])),
    solution: lines(`$R = \\sqrt{G^2 - H^2} = ${cm(R)}$. Secțiunea are raza $r = ${frac(p, q)} \\cdot R = ${cm(r)}$; trunchiul are $h = ${cm(h)}$ și $g = ${cm(g)}$.`, `a) $\\mathcal{A}_l = \\pi g (R + r) = ${cm2(A)}$.`, `b) $V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr) = ${cm3(V)}$.`, `c) $u^\\circ = 360^\\circ \\cdot \\frac{R}{G} = ${u}^\\circ$.`),
    fig: coneFig(height / R, p / q, ["A'", "B'", "O'"]),
    verify: () => all([gen, Math.hypot(R, height)], [A.v, lat(R, 0, height) - lat(r, 0, height - h)], [V.v, vol(R, 0, height) - vol(r, 0, height - h)], [(u / 360) * gen, R]),
  }
}

/** p. 120, ex. 21 */
export function cmRingToFrustum(rng: Rng): Made {
  const u = pick(rng, [90, 90, 180, 120])
  const n = u === 90 ? 4 : u === 180 ? 2 : 3
  const small = n * int(rng, 1, 6), big = small + n * int(rng, 1, 6)
  const R = big / n, r = small / n, g = big - small, d = R - r
  // h = d·√(n² − 1)
  const s = n * n - 1
  const h = num(d, 1, s), H = num(R, 1, s), V = pi(d * quad(R, r), 3, s), sin = num(1, n, s)
  return {
    text: lines(`În figura alăturată este reprezentată o porțiune din suprafața unei coroane circulare, în care $VB = ${big}$ cm și $VB' = ${small}$ cm, iar $m(\\widehat{AVB}) = ${u}^\\circ$. Se înfășoară coroana până devine suprafața laterală a unui trunchi de con circular drept. Pentru trunchiul de con format, calculați:`, ...items(['lungimea generatoarei trunchiului;', 'volumul trunchiului;', 'înălțimea conului din care provine trunchiul;', 'sinusul unghiului format de generatoarea trunchiului cu planul bazei mari.'])),
    solution: lines(`a) $g = BB' = VB - VB' = ${cm(g)}$.`, `b) Arcele devin cercurile bazelor: $2\\pi R = \\frac{${u}}{360} \\cdot 2\\pi \\cdot ${big}$, deci $R = ${cm(R)}$ și analog $r = ${cm(r)}$. $h = \\sqrt{g^2 - (R - r)^2} = ${cm(h)}$, $V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr) = ${cm3(V)}$.`, `c) $H = \\sqrt{VB^2 - R^2} = ${cm(H)}$.`, `d) $\\sin x = \\frac{h}{g} = ${sin.t}$.`),
    fig: ringSectorFig(u),
    verify: () => {
      const hh = Math.sqrt(g * g - d * d)
      return all([2 * Math.PI * R, (u / 360) * 2 * Math.PI * big], [2 * Math.PI * r, (u / 360) * 2 * Math.PI * small], [h.v, hh], [V.v, vol(R, r, hh)], [H.v, Math.sqrt(big * big - R * R)], [sin.v, hh / g])
    },
  }
}

// ================= II.10: the sphere =================

/** p. 121, ex. 1 */
export function cmSphereTable(rng: Rng): Made {
  const rs: number[] = []
  while (rs.length < 4) {
    const r = int(rng, 1, 18)
    if (!rs.includes(r)) rs.push(r)
  }
  const head = ['$R$ (cm)', '$\\mathcal{A}_{C(O, R)}$ (cm$^2$)', '$\\mathcal{A}_{S(O, R)}$ (cm$^2$)', '$V_{S(O, R)}$ (cm$^3$)']
  const full = (R: number) => [String(R), `$${pi(R * R).t}$`, `$${pi(4 * R * R).t}$`, `$${pi(4 * R ** 3, 3).t}$`]
  const table = (body: string[][]) => [['', ...head], ['', ...head].map(() => '---'), ...body].map((x) => `| ${x.join(' | ')} |`).join('\n')
  return {
    text: lines('Se consideră sfera $S(O, R)$. Completați tabelul de mai jos, în care $C(O, R)$ este un cerc mare al sferei.', table(rs.map((R, i) => [`${L[i]})`, ...full(R).map((v, j) => (i === j ? v : ''))]))),
    solution: lines('Se folosesc $\\mathcal{A}_{C} = \\pi R^2$, $\\mathcal{A}_{S} = 4\\pi R^2$ și $V = \\frac{4\\pi R^3}{3}$; întâi se află $R$.', table(rs.map((R, i) => [`${L[i]})`, ...full(R)]))),
    noFig: true,
    verify: () => rs.every((R) => all([pi(4 * R * R).v, sphereArea(R)], [pi(4 * R ** 3, 3).v, sphereVol(R)], [pi(R * R).v, disc(R)])),
  }
}

/** p. 122, ex. 2 */
export function cmOrange(rng: Rng): Made {
  const R = int(rng, 3, 9), t = R > 5 ? pick(rng, [1, 2]) : 1, r = R - t
  const A = pi(4 * R * R), V = pi(4 * r ** 3, 3), W = pi(4 * (R ** 3 - r ** 3), 3)
  return {
    text: lines(`O portocală de formă sferică are raza $OA = ${R}$ cm. Coaja are grosimea de $${t}$ cm, ca în figura alăturată. Calculați:`, ...items(['aria portocalei;', 'volumul miezului;', 'volumul cojii.'])),
    solution: lines(`a) $\\mathcal{A} = 4\\pi R^2 = ${cm2(A)}$.`, `b) Miezul are raza $r = ${R} - ${t} = ${cm(r)}$, deci $V = \\frac{4\\pi r^3}{3} = ${cm3(V)}$.`, `c) $V_{coaj\\breve{a}} = \\frac{4\\pi R^3}{3} - \\frac{4\\pi r^3}{3} = ${cm3(W)}$.`),
    fig: orangeFig(r / R),
    verify: () => all([A.v, sphereArea(R)], [V.v, sphereVol(r)], [W.v, sphereVol(R) - sphereVol(r)]),
  }
}

/** p. 122, ex. 3 */
export function cmMeltedSpheres(rng: Rng): Made {
  const k = int(rng, 2, 12), d = k * int(rng, 1, 6)
  return {
    text: `O sferă de oțel cu diametrul de $${d}$ cm se topește și se toarnă în sfere cu diametrul de $${k}$ ori mai mic. Câte sfere mici se vor obține?`,
    solution: lines(`Diametrul unei sfere mici este $${d} : ${k} = ${cm(d / k)}$. Sferele sunt asemenea, cu raportul de asemănare $${k}$, deci raportul volumelor este $${k}^3 = ${k ** 3}$.`, `Se obțin ${de(k ** 3)} sfere.`),
    noFig: true,
    verify: () => close(sphereVol(d / 2) / sphereVol(d / k / 2), k ** 3),
  }
}

/** p. 122, ex. 4 */
export function cmThreeSpheres(rng: Rng): Made {
  const x = int(rng, 1, 15)
  const v = [1, 2, 3].map((m) => pi(4 * (m * x) ** 3, 3))
  return {
    text: `Lungimile razelor a trei sfere sunt egale cu $${x}$ cm, $${2 * x}$ cm și $${3 * x}$ cm. Arătați că volumul sferei mai mari este de $3$ ori mai mare decât suma volumelor celorlalte două sfere.`,
    solution: lines(`$V_1 = ${cm3(v[0])}$, $V_2 = ${cm3(v[1])}$, $V_3 = ${cm3(v[2])}$.`, `$V_1 + V_2 = ${cm3(pi(12 * x ** 3))}$ și $3 \\cdot ${pi(12 * x ** 3).t} = ${v[2].t} = V_3$.`),
    noFig: true,
    verify: () => close(sphereVol(3 * x), 3 * (sphereVol(x) + sphereVol(2 * x))) && v.every((y, i) => close(y.v, sphereVol((i + 1) * x))),
  }
}

/** p. 122, ex. 5 */
export function cmConsecutiveSpheres(rng: Rng): Made {
  const n = 2 * int(rng, 1, 12) + 1, r = (n * n - 1) / 2
  return {
    text: `Două sfere au lungimile razelor exprimate în centimetri prin două numere naturale consecutive. Diferența ariilor celor două sfere este egală cu aria unei sfere care are lungimea razei egală cu $${n}$ cm. Determinați lungimile razelor celor două sfere.`,
    solution: lines(`Fie razele $r$ și $r + 1$. Atunci $4\\pi (r + 1)^2 - 4\\pi r^2 = 4\\pi \\cdot ${n * n}$, adică $2r + 1 = ${n * n}$.`, `Rezultă $r = ${r}$: razele sunt de $${cm(r)}$ și $${cm(r + 1)}$.`),
    noFig: true,
    verify: () => close(sphereArea(r + 1) - sphereArea(r), sphereArea(n)),
  }
}

/** p. 122, ex. 6 */
export function cmTankWagons(rng: Rng): Made {
  let R = 6, r = 2, h = 8
  do { R = int(rng, 3, 12); r = int(rng, 1, 4); h = int(rng, 3, 16) } while ((4 * R ** 3) % (3 * r * r * h) !== 0 || (4 * R ** 3) / (3 * r * r * h) < 2)
  const n = (4 * R ** 3) / (3 * r * r * h)
  return {
    text: `La o rafinărie, un rezervor în formă de sferă, a cărei rază este de $${R}$ m, este umplut cu petrol adus în vagoane identice, în formă de cilindru cu raza bazei de $${r}$ m și înălțimea de $${h}$ m. Câte vagoane sunt necesare pentru a umple rezervorul?`,
    solution: lines(`$V_{sfer\\breve{a}} = \\frac{4\\pi \\cdot ${R}^3}{3} = ${pi(4 * R ** 3, 3).t}$ m$^3$, $V_{vagon} = \\pi \\cdot ${r}^2 \\cdot ${h} = ${pi(r * r * h).t}$ m$^3$.`, `Sunt necesare $${pi(4 * R ** 3, 3).t} : ${pi(r * r * h).t} = ${n}$, deci ${de(n)} vagoane.`),
    noFig: true,
    verify: () => close(n * vol(r, r, h), sphereVol(R)),
  }
}

/** p. 122, ex. 7 */
export function cmSphereCylinderArea(rng: Rng): Made {
  let r = 20, g = 5
  do { r = int(rng, 2, 40); g = int(rng, 1, 30) } while ((r * g) % 2 !== 0 || rootParts((r * g) / 2)[1] > 15)
  const s = (r * g) / 2 // R²
  const A = pi(4 * s), R = num(1, 1, s), ratio = num(4 * s, 3 * r * r * g, s)
  return {
    text: lines(`Aria unei sfere $S(O, R)$ este egală cu aria laterală a unui cilindru circular drept care are lungimea razei bazei de $${r}$ cm și lungimea generatoarei de $${g}$ cm. Calculați:`, ...items(['$\\mathcal{A}_{S(O, R)}$;', '$R$;', 'raportul $\\frac{V_{S(O, R)}}{V_{cilindru}}$.'])),
    solution: lines(`a) $\\mathcal{A}_{S(O, R)} = 2\\pi \\cdot ${r} \\cdot ${g} = ${cm2(A)}$.`, `b) $4\\pi R^2 = ${A.t}$, deci $R^2 = ${s}$ și $R = ${cm(R)}$.`, `c) $V_S = \\frac{4\\pi R^3}{3} = ${pi(4 * s, 3, s).t}$, $V_{cilindru} = ${pi(r * r * g).t}$, iar raportul este $${ratio.t}$.`),
    noFig: true,
    verify: () => all([A.v, lat(r, r, g)], [sphereArea(R.v), lat(r, r, g)], [ratio.v, sphereVol(R.v) / vol(r, r, g)]),
  }
}

/** p. 122, ex. 8 */
export function cmSphereCylinderVolume(rng: Rng): Made {
  let R = 9, r = 6, h = 27
  do { R = 3 * int(rng, 1, 7); r = int(rng, 2, 18); h = (4 * R ** 3) / (3 * r * r) } while (!Number.isInteger(h) || h > 80)
  const V = pi(r * r * h), num1 = 2 * r * (r + h), den = 4 * R * R
  return {
    text: lines(`O sferă $S(O, R)$ are volumul egal cu volumul unui cilindru circular drept care are lungimea razei bazei de $${r}$ cm și înălțimea de $${h}$ cm. Calculați:`, ...items(['$V_{cilindru}$;', '$R$;', 'raportul $\\frac{\\mathcal{A}_{t \\, cilindru}}{\\mathcal{A}_{S(O, R)}}$.'])),
    solution: lines(`a) $V_{cilindru} = \\pi \\cdot ${r}^2 \\cdot ${h} = ${cm3(V)}$.`, `b) $\\frac{4\\pi R^3}{3} = ${V.t}$, deci $R^3 = ${R ** 3}$ și $R = ${cm(R)}$.`, `c) $\\mathcal{A}_t = 2\\pi \\cdot ${r} \\cdot (${r} + ${h}) = ${pi(num1).t}$, $\\mathcal{A}_S = ${pi(den).t}$, iar raportul este $${frac(num1, den)}$.`),
    noFig: true,
    verify: () => all([V.v, vol(r, r, h)], [sphereVol(R), vol(r, r, h)], [num1 / den, (lat(r, r, h) + 2 * disc(r)) / sphereArea(R)]),
  }
}

/** p. 122, ex. 9 */
export function cmTankDrain(rng: Rng): Made {
  let R = 3, d = 10, v = 4, t = 3600
  do {
    R = int(rng, 1, 6); d = pick(rng, [4, 5, 8, 10, 20]); v = int(rng, 1, 10)
    t = (4 * R ** 3 * 40000) / (3 * d * d * v)
  } while (!Number.isInteger(t) || t % 60 !== 0 || t > 36000)
  const hours = Math.floor(t / 3600), min = (t % 3600) / 60
  const words = [hours ? (hours === 1 ? 'o oră' : `${hours} ore`) : '', min ? (min === 1 ? 'un minut' : `${de(min)} minute`) : ''].filter(Boolean).join(' și ')
  const area = frac(d * d, 40000), flow = frac(d * d * v, 40000)
  return {
    text: `Un rezervor de formă sferică are raza de $${R}$ m și este plin cu apă. Acesta este golit printr-o conductă cu diametrul de $${d}$ cm, prin care apa curge cu viteza de $${v}$ m/s. În cât timp se golește rezervorul?`,
    solution: lines(`Volumul rezervorului este $V = \\frac{4\\pi \\cdot ${R}^3}{3} = ${pi(4 * R ** 3, 3).t}$ m$^3$.`, `Secțiunea conductei are aria $\\pi \\cdot ${frac(d, 200)} \\cdot ${frac(d, 200)} = \\pi \\cdot ${area}$ m$^2$, deci într-o secundă curg $\\pi \\cdot ${flow}$ m$^3$ de apă.`, `$t = ${pi(4 * R ** 3, 3).t} : \\left(\\pi \\cdot ${flow}\\right) = ${t}$ s, adică ${words}.`),
    noFig: true,
    verify: () => close(vol(d / 200, d / 200, v * t), sphereVol(R)),
  }
}

/** p. 122, ex. 10 */
export function cmSphereSameNumber(rng: Rng): Made {
  const k = int(rng, 1, 12), R = 3 * k
  const C = pi(R * R), V = pi(4 * R ** 3, 3)
  const relation = k === 1 ? 'Aria și volumul sferei $S(O, R)$ se exprimă (în cm$^2$, respectiv cm$^3$) prin același număr pozitiv.' : `Numărul care exprimă volumul sferei $S(O, R)$ (în cm$^3$) este de $${k}$ ori mai mare decât numărul care exprimă aria ei (în cm$^2$).`
  return {
    text: lines(`${relation} Calculați:`, ...items(['$R$;', '$\\mathcal{A}_{C(O, R)}$;', '$V$.'])),
    solution: lines(`a) $\\frac{4\\pi R^3}{3} = ${k === 1 ? '' : `${k} \\cdot `}4\\pi R^2$, deci $R = ${cm(R)}$.`, `b) $\\mathcal{A}_{C(O, R)} = \\pi R^2 = ${cm2(C)}$.`, `c) $V = \\frac{4\\pi R^3}{3} = ${cm3(V)}$.`),
    noFig: true,
    verify: () => all([sphereVol(R), k * sphereArea(R)], [C.v, disc(R)], [V.v, sphereVol(R)]),
  }
}

/** p. 122, ex. 11 */
export function cmSphereConeArea(rng: Rng): Made {
  let r = 5, g = 20
  do { r = int(rng, 2, 30); g = int(rng, r + 1, 80) } while ((r * g) % 4 !== 0 || rootParts((r * g) / 4)[1] > 7)
  const s = (r * g) / 4
  const A = pi(r * g), R = num(1, 1, s), V = pi(4 * s, 3, s)
  return {
    text: lines(`Aria sferei $S(O, R)$ este egală cu aria laterală a unui con circular drept care are generatoarea de lungime $${g}$ cm și raza bazei de lungime $${r}$ cm. Calculați:`, ...items(['$\\mathcal{A}_{l \\, con}$;', '$R$;', '$V_{sfer\\breve{a}}$.'])),
    solution: lines(`a) $\\mathcal{A}_{l \\, con} = \\pi \\cdot ${r} \\cdot ${g} = ${cm2(A)}$.`, `b) $4\\pi R^2 = ${A.t}$, deci $R = ${cm(R)}$.`, `c) $V_{sfer\\breve{a}} = \\frac{4\\pi R^3}{3} = ${cm3(V)}$.`),
    noFig: true,
    verify: () => {
      const h = Math.sqrt(g * g - r * r)
      return all([A.v, lat(r, 0, h)], [sphereArea(R.v), lat(r, 0, h)], [V.v, sphereVol(R.v)])
    },
  }
}

/** p. 122, ex. 12, with a length */
export function cmConeSphereProof(rng: Rng): Made {
  const l = int(rng, 2, 40)
  const h = num(l, 2, 3), A = pi(3 * l * l, 4)
  return {
    text: `Un con circular drept are secțiunea axială un triunghi echilateral cu latura de $${l}$ cm. Arătați că aria totală a conului este egală cu aria sferei care are diametrul egal cu înălțimea conului.`,
    solution: lines(`$R = ${cm(num(l, 2))}$ și $g = ${cm(l)}$, deci $\\mathcal{A}_t = \\pi R (R + g) = ${cm2(A)}$.`, `$h = ${cm(h)}$, iar sfera are raza $\\frac{h}{2}$, deci aria ei este $4\\pi \\left(\\frac{h}{2}\\right)^2 = \\pi h^2 = ${cm2(A)}$.`),
    noFig: true,
    verify: () => {
      const H = Math.sqrt(l * l - (l / 2) ** 2)
      return all([A.v, lat(l / 2, 0, H) + disc(l / 2)], [A.v, sphereArea(H / 2)], [h.v, H])
    },
  }
}

/** p. 123, ex. 13 */
export function cmSphereCapPlane(rng: Rng): Made {
  let R = 18, d = 12
  do { R = int(rng, 5, 30); d = int(rng, 1, R - 1) } while (rootParts(R * R - d * d)[1] > 15)
  const V = pi(4 * R ** 3, 3), r = num(1, 1, R * R - d * d)
  return {
    text: lines(`Se consideră sfera $S(O, R)$ și punctul $A \\in S(O, R)$. Punctul $M$ este situat în interiorul segmentului $OA$. Planul $\\alpha$, care conține punctul $M$ și este perpendicular pe dreapta $AO$, intersectează sfera după cercul $C(M, r)$, care conține punctul $B$, ca în figura alăturată. Dacă $R = ${R}$ cm și $AM = ${R - d}$ cm, calculați:`, ...items(['$V_{sfer\\breve{a}}$;', '$d(O, \\alpha)$;', '$r = MB$.'])),
    solution: lines(`a) $V = \\frac{4\\pi R^3}{3} = ${cm3(V)}$.`, `b) $d(O, \\alpha) = OM = OA - AM = ${R} - ${R - d} = ${cm(d)}$.`, `c) În triunghiul dreptunghic $OMB$: $r = \\sqrt{R^2 - OM^2} = \\sqrt{${R * R} - ${d * d}} = ${cm(r)}$.`),
    fig: sphereSectionFig(d / R),
    verify: () => all([V.v, sphereVol(R)], [Math.hypot(r.v, d), R]),
  }
}

/** p. 123, ex. 14 */
export function cmSphereDiscArea(rng: Rng): Made {
  const [a, b, R] = rightTriangle(rng, 55)
  return {
    text: lines(`O sferă $S(O, R)$ este secționată de planul $\\alpha$ după cercul $C(M, r)$. Știind că aria sferei este de $${pi(4 * R * R).t}$ cm$^2$, iar aria discului $D(M, r)$ este de $${pi(a * a).t}$ cm$^2$, calculați:`, ...items(['$R$;', '$r$;', '$d(O, \\alpha)$.'])),
    solution: lines(`a) $4\\pi R^2 = ${pi(4 * R * R).t}$, deci $R = ${cm(R)}$.`, `b) $\\pi r^2 = ${pi(a * a).t}$, deci $r = ${cm(a)}$.`, `c) $d(O, \\alpha) = OM = \\sqrt{R^2 - r^2} = ${cm(b)}$.`),
    noFig: true,
    verify: () => all([sphereArea(R), pi(4 * R * R).v], [disc(a), pi(a * a).v], [Math.hypot(a, b), R]),
  }
}

/** p. 123, ex. 15 */
export function cmSphereDiameterSplit(rng: Rng): Made {
  let a = 2, b = 8
  do { a = int(rng, 1, 20); b = int(rng, a + 1, 40) } while ((a + b) % 2 !== 0 || rootParts(a * b)[1] > 15)
  const R = (a + b) / 2, d = (b - a) / 2, r = num(1, 1, a * b), V = pi(4 * R ** 3, 3)
  return {
    text: lines(`Un plan $\\alpha$, perpendicular pe un diametru al unei sfere, împarte acest diametru în două segmente cu lungimile de $${a}$ cm și respectiv $${b}$ cm și intersectează sfera după un cerc cu raza $r$. Calculați:`, ...items(['$V_{sfer\\breve{a}}$;', '$d(O, \\alpha)$;', '$r$.'])),
    solution: lines(`a) $2R = ${a} + ${b}$, deci $R = ${cm(R)}$ și $V = \\frac{4\\pi R^3}{3} = ${cm3(V)}$.`, `b) $d(O, \\alpha) = R - ${a} = ${cm(d)}$.`, `c) $r = \\sqrt{R^2 - d^2} = \\sqrt{${R * R} - ${d * d}} = ${cm(r)}$.`),
    noFig: true,
    verify: () => all([V.v, sphereVol(R)], [R + d, b], [Math.hypot(r.v, d), R]),
  }
}

/** p. 123, ex. 16 */
export function cmSphereOrthocentre(rng: Rng): Made {
  let m = 12, k = 3
  do { m = int(rng, 2, 30); k = int(rng, 1, m - 1) } while (rootParts((2 * m + k) * k)[1] > 15)
  const R = m + k, r = num(1, 1, R * R - m * m), V = pi(4 * R ** 3, 3)
  return {
    text: lines(`Fie $OA$ o rază a unei sfere $S(O, R)$ și $M$ un punct pe această rază, astfel încât $OM = ${m}$ cm și $MA = ${k}$ cm. Planul $\\alpha$, perpendicular pe dreapta $AO$, conține punctul $M$ și intersectează sfera după cercul $C(M, r)$. Fie $P$ punctul diametral opus lui $A$ pe sfera $S(O, R)$ și $BC$ un diametru al cercului $C(M, r)$. Calculați:`, ...items(['$V_{sfer\\breve{a}}$;', '$r$;', '$OH$, unde $H$ este ortocentrul triunghiului $PBC$.'])),
    solution: lines(`a) $R = OM + MA = ${cm(R)}$, $V = \\frac{4\\pi R^3}{3} = ${cm3(V)}$.`, `b) $r = \\sqrt{R^2 - OM^2} = ${cm(r)}$.`, `c) $PM$ este înălțime în triunghiul $PBC$, deci $H \\in PM$. Cum $AP$ este diametru al cercului mare care trece prin $B$, $\\sphericalangle ABP = 90^\\circ$, deci $AB \\perp PB$; iar $CH \\perp PB$, deci $CH \\parallel AB$. Analog $BH \\parallel AC$, deci $H$ este simetricul lui $A$ față de $BC$: $MH = MA = ${k}$ cm și $OH = OM - MH = ${cm(m - k)}$.`),
    noFig: true,
    verify: () => {
      // P(−R, 0), B(m, r), C(m, −r): H(x, 0) with BH ⟂ PC
      const x = m - (r.v * r.v) / (m + R)
      return all([V.v, sphereVol(R)], [Math.hypot(r.v, m), R], [x, m - k])
    },
  }
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm39-round', label: '', topic: 'Geometrie', joins: 'viii-round',
    forms: {
      1: [cmConeFromRH, cmConeFromGR, cmConeFromGH, cmConeFromRAl, cmConeFromVH, cmConeFromVAb, cmConeBookTable, cmConeSumRG, cmConeAxialArea, cmConeGenAngle, cmConeRightAxial, cmConeEquilateralAxial],
      2: [cmConeSectorAngles, cmConeDevelopmentArea, cmConeAngleSine, cmConeObtuse, cmConeSectionRatios, cmChampagne],
      3: [cmConeInverse, cmConeThird, cmConeCylinder, cmConeUnknown],
    },
  },
  {
    id: 'viii-cm39-frustums', label: '', topic: 'Geometrie', joins: 'viii-frustums',
    forms: {
      1: [cmFrFromHRr, cmFrFromRGr, cmFrFromHGr, cmFrFromRHG, cmFrTotal, cmFrRoots, cmBucket, cmSphereTable, cmOrange, cmMeltedSpheres, cmThreeSpheres, cmConsecutiveSpheres, cmTankWagons],
      2: [cmFrTable, cmFrSumDiff, cmFrSumG, cmFr60, cmFrGSum, cmFrMultiple, cmFrGEqualsR, cmSphereCylinderArea, cmSphereCylinderVolume, cmTankDrain, cmSphereSameNumber, cmSphereConeArea, cmConeSphereProof],
      3: [cmFrRatioArea, cmFrChain, cmFrDirect, cmConeMidCut, cmConeCutArea, cmConeCutFraction, cmRingToFrustum, cmSphereCapPlane, cmSphereDiscArea, cmSphereDiameterSplit, cmSphereOrthocentre],
    },
  },
]
