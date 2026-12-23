// Clubul matematicienilor VIII, part I, lessons III.2 (the pyramid) and III.3 (the right prism), pp. 104–112; answers on
// pp. 226–227. Exersare = level 1, Consolidare = 2, Aprofundare = 3; "șapte stele" and pure proofs or drawings are skipped.
// Book errors: p. 106, ex. 16: with ∡VBC = 30° the pyramid is flat (V falls in the plane of the base), so the angle is
// 45°, 60° or 75° here; p. 227, III.3 ex. 23 b: the shortest lateral path is 30√2 cm, not 10√26 cm; ex. 26 a of III.2:
// the area of VBC is in m², not cm².
import type { Made } from './generators'
import type { Kind8 } from './alg8'
import { plane, type Fig, type Pt } from '../models/figure'
import { BOX, box, pyr4 } from '../models/data/shapes'
import { solidSketch } from './figures'
import { de, frac, int, pick, rightTriangle, root, rootParts, shuffle, surd, type Rng } from './tex'

const lines = (...l: string[]) => l.filter(Boolean).join('\n\n')
const show = (tex: string) => `$$${tex}$$`
const near = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))
const L = (i: number) => 'abcdefghij'[i]
const items = (l: string[]) => l.map((t, i) => `${L(i)}) ${t}`)
/** √n·k/d, simplified. */
const times = (k: number, n: number, d = 1) => {
  const [a, m] = rootParts(n)
  return surd(k * a, d, m)
}

// ---------- coordinates ----------
type P = [number, number, number]
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: P, b: P): P => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = (a: P) => Math.sqrt(dot(a, a))
const dist = (a: P, b: P) => len(sub(a, b))
const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
const toLine = (p: P, a: P, b: P) => len(cross(sub(p, a), sub(b, a))) / dist(a, b)
const coplanar = (a: P, b: P, c: P, d: P) => Math.abs(dot(sub(d, a), cross(sub(b, a), sub(c, a)))) < 1e-7
const zeroish = (a: P) => len(a) < 1e-7

/** A regular n-gon of circumradius r at height z, the first side in front (A front-left, B front-right). */
const polygon = (n: number, r: number, z = 0): P[] => Array.from({ length: n }, (_, i) => {
  const t = (1.5 * Math.PI) - Math.PI / n + (2 * Math.PI * i) / n
  return [r * Math.cos(t), r * Math.sin(t), z]
})
interface Body { pts: P[]; edges: [number, number][]; faces: number[][] }
const pyramidBody = (n: number, r = 1, h = 1.7): Body => ({
  pts: [...polygon(n, r), [0, 0, h]],
  edges: [...Array.from({ length: n }, (_, i) => [i, (i + 1) % n] as [number, number]), ...Array.from({ length: n }, (_, i) => [i, n] as [number, number])],
  faces: [Array.from({ length: n }, (_, i) => i), ...Array.from({ length: n }, (_, i) => [i, (i + 1) % n, n])],
})
const prismBody = (n: number, r = 1, h = 1.5): Body => ({
  pts: [...polygon(n, r), ...polygon(n, r, h)],
  edges: [
    ...Array.from({ length: n }, (_, i) => [i, (i + 1) % n] as [number, number]),
    ...Array.from({ length: n }, (_, i) => [n + i, n + ((i + 1) % n)] as [number, number]),
    ...Array.from({ length: n }, (_, i) => [i, n + i] as [number, number]),
  ],
  faces: [Array.from({ length: n }, (_, i) => i), Array.from({ length: n }, (_, i) => n + i), ...Array.from({ length: n }, (_, i) => [i, (i + 1) % n, n + ((i + 1) % n), n + i])],
})
/** Pairs of edges that lie in no common plane. */
const skewPairs = (b: Body) => {
  let n = 0
  b.edges.forEach(([a, c], i) => b.edges.slice(i + 1).forEach(([d, e]) => { if (!coplanar(b.pts[a], b.pts[c], b.pts[d], b.pts[e])) n++ }))
  return n
}
/** The different planes through three of the vertices. */
const planesOf = (pts: P[]) => {
  const found = new Set<string>()
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) for (let k = j + 1; k < pts.length; k++) {
    if (zeroish(cross(sub(pts[j], pts[i]), sub(pts[k], pts[i])))) continue
    found.add(pts.map((p, t) => (coplanar(pts[i], pts[j], pts[k], p) ? t : '')).join(','))
  }
  return found.size
}

// ---------- names ----------
const APEX = ['V', 'S', 'T', 'P']
const BASES: Record<number, string[][]> = {
  3: [['A', 'B', 'C'], ['M', 'N', 'P'], ['D', 'E', 'F'], ['E', 'F', 'G'], ['L', 'M', 'N'], ['Q', 'R', 'S']],
  4: [['A', 'B', 'C', 'D'], ['M', 'N', 'P', 'Q'], ['E', 'F', 'G', 'H'], ['I', 'J', 'K', 'L'], ['K', 'L', 'M', 'N']],
  5: [['A', 'B', 'C', 'D', 'E'], ['M', 'N', 'P', 'Q', 'R'], ['F', 'G', 'H', 'I', 'J'], ['K', 'L', 'M', 'N', 'O']],
  6: [['A', 'B', 'C', 'D', 'E', 'F'], ['G', 'H', 'I', 'J', 'K', 'L'], ['K', 'L', 'M', 'N', 'O', 'P'], ['M', 'N', 'O', 'P', 'Q', 'R']],
}
const naming = (rng: Rng, n: number) => {
  const base = pick(rng, BASES[n])
  return { base, V: pick(rng, APEX.filter((v) => !base.includes(v))) }
}
const PYR_NAME: Record<number, string> = { 3: 'triunghiulară', 4: 'patrulateră', 5: 'pentagonală', 6: 'hexagonală', 7: 'heptagonală', 8: 'octogonală', 9: 'eneagonală', 10: 'decagonală' }
/** "o piramidă pentagonală", but "unei piramide pentagonale". */
const pyrPlural = (n: number) => PYR_NAME[n].replace(/ă$/, 'e')
const POLY_NAME: Record<number, string> = { 3: 'triunghi', 4: 'patrulater', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octogon', 9: 'eneagon', 10: 'decagon' }

// ---------- drawings ----------
const pyramidFig = (base: string[], V: string): Fig => {
  const n = base.length
  const pts = n === 4 ? Object.values(pyr4(10, 13)).slice(0, 5) : [...polygon(n, 6), [n === 3 ? 0 : 0.6, 0, 12] as P]
  const p = Object.fromEntries([...base, V].map((name, i) => [name, pts[i]]))
  const faces = [base.join('-'), ...base.map((a, i) => `${a}-${base[(i + 1) % n]}-${V}`)].join(' ')
  return solidSketch(p, faces, 160)
}
const prismFig = (base: string[], h: number, square = false): Fig => {
  const n = base.length
  const top = base.map((a) => `${a}'`)
  const lo = square ? Object.values(box(10, 10, h)).slice(0, 4) : polygon(n, 6)
  const p = Object.fromEntries([...base, ...top].map((name, i) => [name, i < n ? lo[i] : [lo[i - n][0], lo[i - n][1], h] as P]))
  const faces = [base.join('-'), top.join('-'), ...base.map((a, i) => `${a}-${base[(i + 1) % n]}-${top[(i + 1) % n]}-${top[i]}`)].join(' ')
  return solidSketch(p, faces, n === 3 ? 130 : 150)
}

// ---------- nets ----------
type Poly = Pt[]
const H = Math.sqrt(3) / 2
const sq = (x: number, y: number): Poly => [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]]
/** The square built on the side ab, away from the point c. */
const squareOn = (a: Pt, b: Pt, c: Pt): Poly => {
  let n: Pt = [-(b[1] - a[1]), b[0] - a[0]]
  const l = Math.hypot(...n), s = Math.hypot(b[0] - a[0], b[1] - a[1])
  n = [(n[0] / l) * s, (n[1] / l) * s]
  if ((c[0] - a[0]) * n[0] + (c[1] - a[1]) * n[1] > 0) n = [-n[0], -n[1]]
  return [a, b, [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]]
}
/** The equilateral triangle built on the side ab, away from the point c. */
const triOn = (a: Pt, b: Pt, c: Pt): Poly => {
  const q = squareOn(a, b, c)
  return [a, b, [(a[0] + b[0]) / 2 + (q[3][0] - a[0]) * H, (a[1] + b[1]) / 2 + (q[3][1] - a[1]) * H]]
}
const centre = (p: Poly): Pt => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]
/** Several nets drawn one beside another, each point unnamed; `labels` puts a), b), c) under them. */
function netFig(nets: Poly[][], width: number, labels = false): Fig {
  const points: Record<string, Pt> = {}
  const chains: string[] = []
  const hidden: Record<string, ''> = {}
  const texts: { at: Pt; s: string }[] = []
  let x = 0, n = 0
  nets.forEach((net, i) => {
    const all = net.flat()
    const x0 = Math.min(...all.map((q) => q[0])), x1 = Math.max(...all.map((q) => q[0])), y0 = Math.min(...all.map((q) => q[1]))
    for (const poly of net) {
      const names = poly.map((q) => {
        const name = `n${n++}`
        points[name] = [q[0] - x0 + x, q[1] - y0]
        hidden[name] = ''
        return name
      })
      chains.push([...names, names[0]].join('-'))
    }
    if (labels) texts.push({ at: [x + (x1 - x0) / 2, -0.55], s: `${L(i)})` })
    x += x1 - x0 + 0.8
  })
  if (labels) { points.low = [0, -0.75]; hidden.low = '' }
  return plane(points, width, { s: chains.join(' '), l: hidden, t: texts })
}
/** Folds a net of squares and equilateral triangles of side 1 into a triangular prism and says whether it closes. */
function foldsToPrism(net: Poly[]): boolean {
  if (net.filter((p) => p.length === 4).length !== 3 || net.length !== 5) return false
  const same = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6
  type Move = (q: P) => P
  const moves: (Move | undefined)[] = [(q) => q]
  const queue = [0]
  while (queue.length) {
    const i = queue.shift()!
    net.forEach((child, j) => {
      if (moves[j]) return
      const shared = net[i].filter((a) => child.some((b) => same(a, b)))
      if (shared.length !== 2) return
      let [p, q] = shared
      const c = centre(net[i])
      if ((q[0] - p[0]) * (c[1] - p[1]) - (q[1] - p[1]) * (c[0] - p[0]) < 0) [p, q] = [q, p]
      const fold = net[i].length === 4 && child.length === 4 ? (-2 * Math.PI) / 3 : -Math.PI / 2
      const u: P = [q[0] - p[0], q[1] - p[1], 0]
      const l = len(u)
      const k: P = [u[0] / l, u[1] / l, 0]
      const origin: P = [p[0], p[1], 0]
      const parent = moves[i]!
      moves[j] = (x) => {
        const v = sub(x, origin)
        const w = cross(k, v)
        const d = dot(k, v) * (1 - Math.cos(fold))
        return parent([0, 1, 2].map((t) => origin[t] + v[t] * Math.cos(fold) + w[t] * Math.sin(fold) + k[t] * d) as P)
      }
      queue.push(j)
    })
  }
  if (net.some((_, i) => !moves[i])) return false
  const key = (q: P) => q.map((v) => Math.round(v * 1000) || 0).join(',')
  const folded = net.map((p, i) => p.map((q) => moves[i]!([q[0], q[1], 0])))
  const verts = new Set(folded.flat().map(key))
  const middles = new Set(folded.map((f) => key([0, 1, 2].map((t) => f.reduce((s, q) => s + q[t], 0) / f.length) as P)))
  return verts.size === 6 && middles.size === 5
}

// ====================================================================================================
// III.2 and III.3: elements, nets, shortest paths
// ====================================================================================================

/** III.2 p. 104, ex. 1 */
function cmPyrDrawing(rng: Rng): Made {
  const n = pick(rng, [3, 4, 5, 6])
  const { base, V } = naming(rng, n)
  const b = pyramidBody(n)
  const name = n === 3 ? 'piramidă triunghiulară (tetraedru)' : `piramidă ${PYR_NAME[n]}`
  return {
    text: `Desenul reprezintă corpul $${V}${base.join('')}$. Precizați denumirea corpului, numărul de vârfuri, de muchii și de fețe.`,
    solution: lines(`Baza este un ${POLY_NAME[n]}, iar toate celelalte fețe sunt triunghiuri cu vârful comun $${V}$: corpul este o **${name}**.`, `Are ${n + 1} vârfuri, ${2 * n} muchii (${n} ale bazei și ${n} laterale) și ${n + 1} fețe.`),
    fig: pyramidFig(base, V),
    verify: () => b.pts.length === n + 1 && b.edges.length === 2 * n && b.faces.length === n + 1,
  }
}

/** III.2 p. 105, ex. 2 */
function cmPyrElements(rng: Rng): Made {
  const n = pick(rng, [3, 4])
  const { base, V } = naming(rng, n)
  const b = pyramidBody(n)
  const sides = base.map((a, i) => `${a}${base[(i + 1) % n]}`)
  const lat = base.map((a) => V + a)
  const skew = n * (n - 2)
  const planes = 1 + (n * (n - 1)) / 2
  const skewList = base.flatMap((a, i) => base.filter((_, j) => j !== i && j !== (i + 1) % n).map((c) => `$(${a}${base[(i + 1) % n]}, ${V}${c})$`))
  const planeList = [`(${base.slice(0, 3).join('')})`, ...base.flatMap((a, i) => base.slice(i + 1).map((c) => `(${V}${a}${c})`))]
  const questions: [string, string][] = shuffle(rng, [
    ['laturile bazei;', `laturile bazei: $${sides.join(', ')}$;`],
    ['muchiile laterale;', `muchiile laterale: $${lat.join(', ')}$;`],
    ['trei muchii concurente;', `trei muchii concurente, de exemplu $${lat.slice(0, 3).join(', ')}$ (în $${V}$);`],
  ] as [string, string][]).slice(0, 2)
  questions.push(
    ['toate perechile de muchii necoplanare;', `${skew} perechi de muchii necoplanare: ${skewList.join(', ')};`],
    ['toate planele diferite determinate de câte trei vârfuri ale piramidei.', `${planes} plane: $${planeList.join(', ')}$.`],
  )
  return {
    text: lines(`Fie piramida ${PYR_NAME[n]} $${V}${base.join('')}$ din figură. Numiți:`, ...items(questions.map((t) => t[0]))),
    solution: lines(...items(questions.map((t) => t[1]))),
    fig: pyramidFig(base, V),
    verify: () => skewPairs(b) === skew && skewList.length === skew && planesOf(b.pts) === planes && planeList.length === planes,
  }
}

/** III.2 p. 105, ex. 3 */
function cmPyrManyElements(rng: Rng): Made {
  const n = pick(rng, [5, 6])
  const { base, V } = naming(rng, n)
  const b = pyramidBody(n)
  const skew = n * (n - 2)
  return {
    text: lines(`Desenul reprezintă o piramidă ${PYR_NAME[n]} $${V}${base.join('')}$.`, ...items([
      'Dați exemplu de un vârf comun pentru exact trei muchii.',
      `Dați exemplu de muchie și de față a piramidei în care această muchie nu este inclusă.`,
      'Câte perechi de muchii necoplanare are piramida?',
      'Câte plane diferite determină vârfurile piramidei?',
    ])),
    solution: lines(...items([
      `Orice vârf al bazei, de exemplu $${base[0]}$: muchiile $${base[0]}${base[1]}$, $${base[0]}${base[n - 1]}$ și $${V}${base[0]}$.`,
      `De exemplu muchia $${V}${base[0]}$ și fața $(${base.join('')})$.`,
      `Perechile necoplanare sunt formate dintr-o muchie a bazei și o muchie laterală care nu pornește din capetele ei: $${n} \\cdot ${n - 2} = ${skew}$.`,
      `Planul bazei și câte un plan prin $${V}$ și două vârfuri ale bazei: $1 + ${(n * (n - 1)) / 2} = ${1 + (n * (n - 1)) / 2}$ plane.`,
    ])),
    fig: pyramidFig(base, V),
    verify: () => b.edges.filter((e) => e.includes(0)).length === 3 && skewPairs(b) === skew && planesOf(b.pts) === 1 + (n * (n - 1)) / 2,
  }
}

/** III.2 p. 105, ex. 4 */
function cmPyrNaming(rng: Rng): Made {
  const [m, n] = shuffle(rng, [4, 5, 6, 7, 8, 9, 10]).slice(0, 2)
  const one = (k: number) => `Un poligon cu ${k} laturi se numește ${POLY_NAME[k]}. O piramidă cu baza ${POLY_NAME[k]} se numește ......, are ...... fețe și ...... muchii.`
  const answer = (k: number) => `piramidă ${PYR_NAME[k]}, cu ${k + 1} fețe și ${2 * k} muchii.`
  return {
    text: lines('Completați enunțurile:', ...items([one(m), one(n)])),
    solution: lines(...items([answer(m), answer(n)])),
    noFig: true,
    verify: () => [m, n].every((k) => pyramidBody(k).faces.length === k + 1 && pyramidBody(k).edges.length === 2 * k),
  }
}

/** III.2 p. 105, ex. 5 */
function cmPyrTrueFalse(rng: Rng): Made {
  const all = Array.from({ length: 6 }, (_, i) => i + 3)
  const tri = pyramidBody(3), quad = pyramidBody(4)
  const isosceles = (pts: P[]) => {
    const v = pts[pts.length - 1]
    return pts.slice(0, -1).every((a, i, b) => {
      const c = b[(i + 1) % b.length]
      return near(dist(v, a), dist(v, c)) || near(dist(v, a), dist(a, c)) || near(dist(v, c), dist(a, c))
    })
  }
  const oblique: P[] = [[0, 0, 0], [7, 0, 0], [6, 5, 0], [0.5, 0.5, 9]]
  const bank: [string, boolean, string, () => boolean][] = [
    ['O piramidă triunghiulară are 3 muchii.', false, 'are 6 muchii', () => tri.edges.length === 3],
    ['O piramidă patrulateră are 5 fețe.', true, 'baza și 4 fețe laterale', () => quad.faces.length === 5],
    ['O piramidă triunghiulară are 3 fețe laterale.', true, 'câte una pentru fiecare latură a bazei', () => tri.faces.length - 1 === 3],
    ['Orice tetraedru are numărul de vârfuri egal cu numărul de fețe.', true, '4 vârfuri și 4 fețe', () => tri.pts.length === tri.faces.length],
    ['Fețele laterale ale oricărei piramide sunt triunghiuri isoscele.', false, 'doar dacă muchiile laterale sunt egale (de exemplu, la piramida regulată)', () => isosceles(oblique)],
    ['Orice două muchii laterale ale unei piramide sunt coplanare.', true, 'au în comun vârful piramidei', () => all.every((n) => { const b = pyramidBody(n); return b.pts.slice(0, n).every((a) => b.pts.slice(0, n).every((c) => coplanar(b.pts[n], a, b.pts[n], c))) })],
    ['Dacă două muchii ale unei piramide sunt coplanare, atunci ele sunt muchii laterale.', false, 'și două muchii ale bazei sunt coplanare', () => quad.edges.every(([a, b], i) => quad.edges.every(([c, d], j) => i === j || !coplanar(quad.pts[a], quad.pts[b], quad.pts[c], quad.pts[d]) || (b === 4 && d === 4)))],
    ['În orice piramidă există cel puțin trei muchii situate în același plan.', true, 'muchiile bazei', () => all.every((n) => pyramidBody(n).edges.filter(([a, b]) => a < n && b < n).length >= 3)],
    ['Orice piramidă are cel puțin două muchii necoplanare.', true, 'o muchie a bazei și o muchie laterală care nu pornește din capetele ei', () => all.every((n) => skewPairs(pyramidBody(n)) > 0)],
    ['Numărul tuturor muchiilor unei piramide este un număr par.', true, 'este de două ori numărul laturilor bazei', () => all.every((n) => pyramidBody(n).edges.length % 2 === 0)],
    ['O piramidă hexagonală are 7 fețe.', true, 'baza și 6 fețe laterale', () => pyramidBody(6).faces.length === 7],
    ['O piramidă pentagonală are 6 muchii.', false, 'are 10 muchii', () => pyramidBody(5).edges.length === 6],
  ]
  const chosen = shuffle(rng, bank).slice(0, 4)
  return {
    text: lines('Stabiliți valoarea de adevăr a următoarelor propoziții:', ...items(chosen.map((s) => s[0]))),
    solution: lines(...items(chosen.map((s) => `**${s[1] ? 'A' : 'F'}**: ${s[2]}.`))),
    noFig: true,
    verify: () => chosen.every((s) => s[3]() === s[1]),
  }
}

/** The net of a pyramid with all edges equal: the base and a triangle on each side. */
function pyramidNet(n: 3 | 4): Poly[] {
  const base: Poly = n === 4 ? sq(0, 0) : [[0, 0], [1, 0], [0.5, H]]
  const c = centre(base)
  return [base, ...base.map((a, i) => triOn(a, base[(i + 1) % n], c))]
}

/** III.2 p. 105, ex. 6 */
function cmPyrNetSquare(rng: Rng): Made {
  const a = int(rng, 3, 24)
  const [p, q, r, s, ...rest] = pick(rng, ['ABCDEFGH', 'MNPQRSTU', 'ABCDMNPQ', 'EFGHIJKL', 'ABCDPQRS']).split('')
  const b = pyramidBody(4)
  const points: Record<string, Pt> = {
    [p]: [0, 0], [q]: [1, 0], [r]: [1, 1], [s]: [0, 1],
    [rest[0]]: [0.5, -H], [rest[1]]: [1 + H, 0.5], [rest[2]]: [0.5, 1 + H], [rest[3]]: [-H, 0.5],
  }
  const chain = `${p}-${q}-${r}-${s}-${p} ${p}-${rest[0]}-${q}-${rest[1]}-${r}-${rest[2]}-${s}-${rest[3]}-${p}`
  return {
    text: lines(`Figura este formată din pătratul $${p}${q}${r}${s}$, cu latura de ${a} cm, și triunghiurile echilaterale $${p}${q}${rest[0]}$, $${q}${r}${rest[1]}$, $${r}${s}${rest[2]}$ și $${s}${p}${rest[3]}$. Se îndoaie după laturile pătratului până când punctele $${rest.join('$, $')}$ se suprapun.`, ...items([
      'Denumiți corpul obținut.', 'Câte perechi de muchii necoplanare are?', 'Calculați suma lungimilor tuturor muchiilor lui.',
    ])),
    solution: lines(...items([
      'Se obține o piramidă patrulateră regulată cu toate muchiile egale.',
      'Fiecare muchie a bazei este necoplanară cu cele 2 muchii laterale care nu pornesc din capetele ei: $4 \\cdot 2 = 8$ perechi.',
      `$8 \\cdot ${a} = ${8 * a}$ cm.`,
    ])),
    fig: plane(points, 150, { s: chain }),
    verify: () => skewPairs(b) === 8 && b.edges.length * a === 8 * a,
  }
}

/** III.2 p. 105, ex. 7 */
function cmTourist(rng: Rng): Made {
  const n = pick(rng, [3, 4, 5, 6, 7, 8])
  const what = pick(rng, ['O clădire înaltă', 'Un turn de sticlă', 'Un monument', 'Un pavilion', 'O construcție dintr-un parc'])
  const max = Math.ceil(n / 2)
  const verts = polygon(n, 1)
  const list = Array.from({ length: max }, (_, i) => i + 1)
  return {
    text: `${what} are forma unei piramide ${pyrPlural(n)} regulate. Un turist se plimbă în jur, privind de la sol. Câte fețe laterale poate vedea, în funcție de locul din care privește?`,
    solution: lines('Se vede fața corespunzătoare unei laturi a bazei dacă turistul se află de cealaltă parte a dreptei acelei laturi față de centrul bazei.', `În funcție de locul din care privește, turistul poate vedea ${list.slice(0, -1).map((v) => `$${v}$`).join(', ')} sau $${max}$ fețe laterale (cel mult ${max}).`),
    noFig: true,
    verify: () => {
      const seen = new Set<number>()
      for (let k = 0; k < 720; k++) for (const R of [1.02, 1.3, 2, 5, 40]) {
        const t = (k * Math.PI) / 360
        const x: Pt = [R * Math.cos(t), R * Math.sin(t)]
        const count = verts.filter((a, i) => {
          const b = verts[(i + 1) % n]
          return (b[0] - a[0]) * (x[1] - a[1]) - (b[1] - a[1]) * (x[0] - a[0]) < -1e-9
        }).length
        if (count) seen.add(count)
      }
      return seen.size === max && list.every((c) => seen.has(c))
    },
  }
}

/** III.3 p. 109, ex. 1 */
function cmPrismDrawing(rng: Rng): Made {
  const kind = pick(rng, ['cube', 'box', 'prism3', 'square', 'tetra', 'prism6'] as const)
  const n = kind === 'prism3' || kind === 'tetra' ? 3 : kind === 'prism6' ? 6 : 4
  const { base, V } = naming(rng, n)
  const top = base.map((a) => `${a}'`)
  const name = kind === 'tetra' ? `${V}${base.join('')}` : `${base.join('')}${top.join('')}`
  const info = {
    cube: ['un **cub**', 8, 12, 6], box: ['un **paralelipiped dreptunghic**', 8, 12, 6], prism3: ['o **prismă triunghiulară dreaptă**', 6, 9, 5],
    square: ['o **prismă patrulateră regulată**', 8, 12, 6], tetra: ['o **piramidă triunghiulară** (tetraedru)', 4, 6, 4], prism6: ['o **prismă hexagonală dreaptă**', 12, 18, 8],
  }[kind] as [string, number, number, number]
  const fig = kind === 'tetra' ? pyramidFig(base, V)
    : kind === 'cube' ? prismFig(base, 10, true)
      : kind === 'square' ? prismFig(base, 16, true)
        : kind === 'box' ? solidSketch(Object.fromEntries(Object.values(box(16, 8, 9)).map((q, i) => [i < 4 ? base[i] : top[i - 4], q])), BOX.replace(/[A-D]'?/g, (m) => (m.endsWith("'") ? top : base)['ABCD'.indexOf(m[0])]), 170)
          : prismFig(base, n === 3 ? 11 : 10)
  const body = kind === 'tetra' ? pyramidBody(3) : prismBody(n)
  return {
    text: `Desenul reprezintă corpul $${name}$. Precizați denumirea corpului și numărul lui de vârfuri, de muchii și de fețe.${kind === 'cube' ? ' (Toate muchiile sunt egale.)' : kind === 'square' ? ' (Baza este pătrat, iar înălțimea este mai mare decât latura bazei.)' : kind === 'box' ? ' (Fețele sunt dreptunghiuri, dimensiunile fiind diferite.)' : ''}`,
    solution: `Corpul este ${info[0]}: are ${info[1]} vârfuri, ${info[2]} muchii și ${info[3]} fețe.`,
    fig,
    verify: () => body.pts.length === info[1] && body.edges.length === info[2] && body.faces.length === info[3],
  }
}

/** III.3 p. 109, ex. 2 */
function cmNetName(rng: Rng): Made {
  const kind = pick(rng, ['pyramid', 'cube', 'prism'] as const)
  const a = int(rng, 2, 20)
  const cube: Poly[] = [sq(0, 1), sq(1, 1), sq(2, 1), sq(3, 1), sq(1, 0), sq(1, 2)]
  const prism: Poly[] = [sq(0, 0), sq(1, 0), sq(2, 0), triOn([1, 1], [2, 1], [1.5, 0]), triOn([1, 0], [2, 0], [1.5, 1])]
  const net = kind === 'pyramid' ? pyramidNet(4) : kind === 'cube' ? cube : prism
  const name = { pyramid: 'o **piramidă patrulateră regulată**', cube: 'un **cub**', prism: 'o **prismă triunghiulară regulată**' }[kind]
  const body = kind === 'pyramid' ? pyramidBody(4) : kind === 'cube' ? prismBody(4) : prismBody(3)
  const count = body.edges.length
  const ask = pick(rng, ['suma lungimilor tuturor muchiilor corpului', 'numărul de muchii ale corpului și suma lungimilor lor'])
  return {
    text: `Desenul reprezintă desfășurarea unui corp geometric. Toate segmentele din desen au lungimea de ${a} cm. Scrieți denumirea corpului și aflați ${ask}.`,
    solution: `Corpul este ${name}, cu ${de(count)} muchii egale. Suma lungimilor muchiilor: $${count} \\cdot ${a} = ${count * a}$ cm.`,
    fig: netFig([net], kind === 'cube' ? 190 : 150),
    verify: () => net.length === body.faces.length && (kind !== 'prism' || foldsToPrism(net)),
  }
}

/** III.3 p. 109, ex. 4, 5 */
function cmMinimum(rng: Rng): Made {
  const all: [string, string, number, (b: Body) => number, (n: number) => Body][] = []
  for (const [noun, make] of [['o piramidă', pyramidBody], ['o prismă', prismBody]] as const) {
    const b = make(3)
    all.push(
      [noun, 'muchii', b.edges.length, (x) => x.edges.length, make],
      [noun, 'fețe', b.faces.length, (x) => x.faces.length, make],
      [noun, 'vârfuri', b.pts.length, (x) => x.pts.length, make],
    )
  }
  const chosen = shuffle(rng, all).slice(0, 2)
  return {
    text: lines('Indicați numărul minim de:', ...items(chosen.map((c) => `${c[1]} pe care le poate avea ${c[0]};`))),
    solution: lines('Numărul este minim când baza este un triunghi.', ...items(chosen.map((c) => `${c[2]} ${c[1]};`))),
    noFig: true,
    verify: () => chosen.every((c) => Math.min(...[3, 4, 5, 6, 7].map((n) => c[3](c[4](n)))) === c[2]),
  }
}

/** III.3 p. 109, ex. 6 */
function cmPrismParts(rng: Rng): Made {
  const all = pick(rng, ['ABCDEFGH', 'MNPQRSTU', 'ABCDMNPQ', 'EFGHIJKL', 'IJKLMNPQ', 'ABCDPRST']).split('')
  const [lo, hi] = [all.slice(0, 4), all.slice(4)]
  const face = (i: number) => `(${lo[i]}${lo[(i + 1) % 4]}${hi[(i + 1) % 4]}${hi[i]})`
  const i = int(rng, 0, 3), j = (i + 1) % 4
  const b = prismBody(4)
  return {
    text: lines(`Prisma patrulateră regulată $${all.join('')}$ are bazele $${lo.join('')}$ și $${hi.join('')}$. Indicați:`, ...items([
      `toate fețele laterale alăturate feței $${face(i)}$;`,
      `fața laterală opusă feței $${face(j)}$;`,
      `toate muchiile paralele cu $${lo[i]}${lo[j]}$;`,
      `cele trei muchii concurente în $${hi[i]}$.`,
    ])),
    solution: lines(...items([
      `$${face((i + 3) % 4)}$ și $${face(j)}$;`,
      `$${face((j + 2) % 4)}$;`,
      `$${lo[(i + 2) % 4]}${lo[(i + 3) % 4]}$, $${hi[i]}${hi[j]}$, $${hi[(i + 2) % 4]}${hi[(i + 3) % 4]}$;`,
      `$${hi[i]}${lo[i]}$, $${hi[i]}${hi[j]}$, $${hi[i]}${hi[(i + 3) % 4]}$.`,
    ])),
    noFig: true,
    verify: () => {
      const dir = sub(b.pts[j], b.pts[i])
      return b.edges.filter(([p, q]) => zeroish(cross(sub(b.pts[q], b.pts[p]), dir))).length === 4 && b.edges.filter((e) => e.includes(4 + i)).length === 3
    },
  }
}

/** III.2 p. 106, ex. 10, 11 */
function cmPyrCounts(rng: Rng): Made {
  const m = pick(rng, [5, 7, 8, 9, 10]), n = pick(rng, [3, 4, 5, 6, 8, 10]), v = int(rng, 6, 30)
  return {
    text: lines('Determinați:', ...items([
      `numărul muchiilor laterale ale unei piramide ${pyrPlural(m)};`,
      `numărul tuturor muchiilor unei piramide ${pyrPlural(n)};`,
      `numărul muchiilor bazei unei piramide care are ${de(v)} vârfuri.`,
    ])),
    solution: lines(...items([
      `câte una din fiecare vârf al bazei: ${m};`,
      `$${n} + ${n} = ${2 * n}$;`,
      `un vârf este vârful piramidei, deci baza are $${v} - 1 = ${v - 1}$ vârfuri și tot atâtea muchii.`,
    ])),
    noFig: true,
    verify: () => pyramidBody(m).edges.filter((e) => e[1] === m).length === m && pyramidBody(n).edges.length === 2 * n && pyramidBody(v - 1).pts.length === v,
  }
}

/** III.2 p. 106, ex. 9 */
function cmTetraSkew(rng: Rng): Made {
  const { base: [a, b, c], V } = naming(rng, 3)
  const body = pyramidBody(3)
  const x = int(rng, 3, 15)
  return {
    text: lines(`Fie piramida triunghiulară regulată $${V}${a}${b}${c}$, cu muchia bazei de ${x} cm și muchia laterală de ${x + int(rng, 1, 5)} cm.`, ...items([
      'Scrieți toate perechile de muchii necoplanare.',
      'Câte muchii congruente cu muchia bazei $' + a + b + '$ are piramida, în afară de ea?',
    ])),
    solution: lines(...items([
      `$(${V}${a}, ${b}${c})$, $(${V}${b}, ${a}${c})$, $(${V}${c}, ${a}${b})$.`,
      `Muchiile bazei sunt egale, iar cele laterale au altă lungime: 2 muchii, $${b}${c}$ și $${c}${a}$.`,
    ])),
    noFig: true,
    verify: () => skewPairs(body) === 3 && body.edges.filter(([p, q]) => near(dist(body.pts[p], body.pts[q]), dist(body.pts[0], body.pts[1]))).length === 3,
  }
}

/** III.3 p. 110, ex. 9 */
function cmCubeLines(rng: Rng): Made {
  const names = ['A', 'B', 'C', 'D', "A'", "B'", "C'", "D'"]
  const pts = Object.values(box(1, 1, 1))
  const all: [number, number][] = []
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) all.push([i, j])
  const [i, j] = pick(rng, all)
  const d = sub(pts[j], pts[i])
  const kind = dot(d, d) - 1 // 0 an edge, 1 a face diagonal, 2 a space diagonal
  const answer = [[3, 12, 12], [1, 13, 13], [0, 15, 12]][kind]
  const word = ['muchie', 'diagonală a unei fețe', 'diagonală a cubului'][kind]
  const name = names[i] + names[j]
  return {
    text: lines(`Fie cubul $ABCDA'B'C'D'$. Oricare două vârfuri determină o dreaptă. Câte dintre celelalte drepte astfel obținute sunt, față de dreapta $${name}$:`, ...items(['paralele;', 'concurente;', 'necoplanare?'])),
    solution: lines(`Sunt $28$ de drepte, deci $27$ în afară de $${name}$; $${name}$ este o ${word}.`, ...items([
      `paralele: ${answer[0]};`,
      `concurente: ${answer[1]} (cele 12 drepte care trec prin $${names[i]}$ sau $${names[j]}$${kind === 1 ? ' și cealaltă diagonală a feței' : kind === 2 ? ' și celelalte trei diagonale ale cubului' : ''});`,
      `necoplanare: $27 - ${answer[0]} - ${answer[1]} = ${answer[2]}$.`,
    ])),
    noFig: true,
    verify: () => {
      let par = 0, meet = 0, skew = 0
      for (const [p, q] of all) {
        if (p === i && q === j) continue
        const e = sub(pts[q], pts[p])
        if (zeroish(cross(d, e))) par++
        else if (coplanar(pts[i], pts[j], pts[p], pts[q])) meet++
        else skew++
      }
      return par === answer[0] && meet === answer[1] && skew === answer[2]
    },
  }
}

/** III.3 p. 110, ex. 16 */
function cmSameVertices(rng: Rng): Made {
  const v = pick(rng, [8, 10, 12, 14, 16, 18, 20]), k = v / 2
  const e = pick(rng, ['vârfuri', 'fețe'])
  if (e === 'fețe') {
    const f = int(rng, 5, 12)
    return {
      text: `Dați exemplu de o prismă și de o piramidă care au câte ${f} fețe. Câte muchii are fiecare?`,
      solution: `Prisma cu $${f} - 2 = ${f - 2}$ fețe laterale are baza cu ${f - 2} laturi și $3 \\cdot ${f - 2} = ${3 * (f - 2)}$ muchii. Piramida cu $${f} - 1 = ${f - 1}$ fețe laterale are baza cu ${f - 1} laturi și $2 \\cdot ${f - 1} = ${2 * (f - 1)}$ muchii.`,
      noFig: true,
      verify: () => prismBody(f - 2).faces.length === f && prismBody(f - 2).edges.length === 3 * (f - 2) && pyramidBody(f - 1).faces.length === f && pyramidBody(f - 1).edges.length === 2 * (f - 1),
    }
  }
  return {
    text: `Dați exemplu de o prismă și de o piramidă care au câte ${de(v)} vârfuri. Câte muchii are fiecare?`,
    solution: `Prisma are ${v} : 2 = ${k} vârfuri în fiecare bază și $3 \\cdot ${k} = ${3 * k}$ muchii. Piramida are $${v} - 1 = ${v - 1}$ vârfuri în bază și $2 \\cdot ${v - 1} = ${2 * (v - 1)}$ muchii.`,
    noFig: true,
    verify: () => prismBody(k).pts.length === v && prismBody(k).edges.length === 3 * k && pyramidBody(v - 1).pts.length === v && pyramidBody(v - 1).edges.length === 2 * (v - 1),
  }
}

/** III.3 p. 110, ex. 17 */
function cmWhichNet(rng: Rng): Made {
  const strip = [sq(0, 0), sq(0, 1), sq(0, 2)]
  const left = (k: number) => triOn([0, k], [0, k + 1], [0.5, k + 0.5])
  const right = (k: number) => triOn([1, k], [1, k + 1], [0.5, k + 0.5])
  const [r, s] = shuffle(rng, [0, 1, 2])
  const bent = (up: boolean): Poly[] => {
    const t = right(0)
    return [sq(0, 0), sq(0, 1), left(0), t, squareOn(t[up ? 1 : 0], t[2], t[up ? 0 : 1])]
  }
  const good: Poly[][] = [[...strip, left(r), right(s)], [...strip, left(s), right(r)], bent(false)]
  const bad: Poly[][] = [bent(true), [...strip, right(r), right(s)], [...strip, left(r), left(s)]]
  const howMany = pick(rng, [1, 2, 2])
  const chosen = shuffle(rng, [...shuffle(rng, good).slice(0, howMany), ...shuffle(rng, bad).slice(0, 3 - howMany)])
  const flags = chosen.map((net) => good.includes(net))
  const yes = flags.map((f, i) => (f ? `${L(i)})` : '')).filter(Boolean)
  const a = int(rng, 2, 12)
  return {
    text: `Care dintre figurile a), b), c) reprezintă desfășurarea unei prisme triunghiulare? Patrulaterele sunt pătrate cu latura de ${a} cm, iar triunghiurile sunt echilaterale. Calculați apoi suma lungimilor muchiilor prismei.`,
    solution: lines(`O desfășurare bună are 3 fețe laterale și 2 baze care, prin îndoire, închid prisma fără ca două fețe să se suprapună.`, `Reprezintă desfășurarea unei prisme: ${yes.join(' și ')}. Prisma are 9 muchii egale: $9 \\cdot ${a} = ${9 * a}$ cm.`),
    fig: netFig(chosen, 330, true),
    verify: () => chosen.every((net, i) => foldsToPrism(net) === flags[i]) && prismBody(3).edges.length === 9,
  }
}

/** III.2 p. 106, ex. 17 */
function cmTetraPath(rng: Rng): Made {
  const k = int(rng, 2, 15), m = pick(rng, [1, 2, 3])
  const a = surd(k, 1, m)
  const value = k * Math.sqrt(m)
  const [p, q, r, s] = pick(rng, ['ABCD', 'MNPQ', 'EFGH', 'VABC', 'SMNP']).split('')
  return {
    text: `Fie tetraedrul regulat $${p}${q}${r}${s}$, cu muchia de $${a}$ cm. Calculați lungimea celui mai scurt drum pe suprafața tetraedrului, de la $${q}$ la $${s}$, care intersectează muchia $${p}${r}$.`,
    solution: lines(`Desfășurăm în plan fețele $${p}${q}${r}$ și $${p}${r}${s}$: se obține un romb cu unghiurile de $60^\\circ$ și $120^\\circ$, iar drumul cel mai scurt este segmentul $${q}${s}$.`, `$${q}${s}$ este de două ori înălțimea unui triunghi echilateral cu latura $${a}$:`, show(`${q}${s} = 2 \\cdot \\frac{${a} \\cdot \\sqrt{3}}{2} = ${times(k, 3 * m)} \\text{ cm}`)),
    noFig: true,
    verify: () => near(dist([value / 2, (value * Math.sqrt(3)) / 2, 0], [value / 2, (-value * Math.sqrt(3)) / 2, 0]), value * Math.sqrt(3)),
  }
}

/** III.3 p. 111, ex. 21 */
function cmAnts(rng: Rng): Made {
  const a = int(rng, 2, 30)
  const c = box(a, a, a)
  const p: Record<string, P> = { A: c.A, B: c.B, C: c.C, D: c.D, E: c["A'"], F: c["B'"], G: c["C'"], H: c["D'"] }
  const routes: [string, string, number][] = [['AEHGC', `4 \\cdot ${a} = ${4 * a}`, 4 * a], ['AHC', `2 \\cdot ${a}\\sqrt{2} = ${2 * a}\\sqrt{2}`, 2 * a * Math.SQRT2], ['AHGC', `${a}\\sqrt{2} + 2 \\cdot ${a} = ${2 * a} + ${a}\\sqrt{2}`, a * Math.SQRT2 + 2 * a]]
  const order = shuffle(rng, [0, 1, 2])
  const words = ['o furnică', 'a doua furnică', 'a treia furnică']
  return {
    text: `Cubul $ABCDEFGH$ (bază $ABCD$, muchii laterale $AE$, $BF$, $CG$, $DH$) are muchia de ${a} cm. Trei furnici pleacă din $A$ spre $C$: ${order.map((i, k) => `${words[k]} pe traseul $${routes[i][0]}$`).join(', ')}. Mergând cu aceeași viteză, care ajunge prima și care a doua?`,
    solution: lines(...routes.map((r) => `$${r[0]}$: $${r[1]}$ cm;`), `Cum $${2 * a}\\sqrt{2} < ${2 * a} + ${a}\\sqrt{2} < ${4 * a}$, prima ajunge furnica de pe traseul $AHC$, a doua cea de pe $AHGC$.`),
    noFig: true,
    verify: () => {
      const lengths = routes.map(([r]) => r.split('').slice(1).reduce((s, n, i) => s + dist(p[r[i]], p[n]), 0))
      return lengths.every((l, i) => near(l, routes[i][2])) && lengths[1] < lengths[2] && lengths[2] < lengths[0]
    },
  }
}

/** III.3 p. 111, ex. 22 */
function cmClimber(rng: Rng): Made {
  const a = int(rng, 2, 9), b = int(rng, 2, 9), h = int(rng, 2, 9)
  const P2 = 2 * (a + b), s = P2 * P2 + h * h
  const path = times(1, s), pq = times(b, s, P2)
  return {
    text: lines(`Un bloc de piatră are forma unei prisme drepte $ABCDA'B'C'D'$ cu baza dreptunghi, $AB = ${a}$ m, $BC = ${b}$ m și $AA' = ${h}$ m. Un alpinist urcă din $A$ în $A'$, traversând fiecare față laterală a blocului.`, ...items([
      'Care este lungimea minimă a traseului?',
      "Traseul minim taie muchiile $BB'$ și $CC'$ în $P$ și $Q$. Calculați $PQ$.",
    ])),
    solution: lines('Desfășurăm suprafața laterală: un dreptunghi cu lungimea egală cu perimetrul bazei.', ...items([
      `Drumul cel mai scurt este diagonala dreptunghiului de dimensiuni ${P2} m și ${h} m: $\\sqrt{${P2}^2 + ${h}^2} = ${path}$ m.`,
      `Pe fața $BCC'B'$, $PQ$ este partea din diagonală corespunzătoare lui $BC$: $PQ = \\frac{${b}}{${P2}} \\cdot ${path} = ${pq}$ m.`,
    ])),
    noFig: true,
    verify: () => {
      const at = (x: number): Pt => [x, (h * x) / P2]
      const P1 = at(a), Q = at(a + b)
      const value = Math.hypot(Q[0] - P1[0], Q[1] - P1[1])
      // in space the same two points
      const onB: P = [a, 0, P1[1]], onC: P = [a, b, Q[1]]
      return near(dist(onB, onC), value) && near(value, (b * Math.sqrt(s)) / P2)
    },
  }
}

/** III.3 p. 111, ex. 23 */
function cmSheetBox(rng: Rng): Made {
  const Lx = pick(rng, [70, 80, 90, 100, 110, 120]), W = Lx - pick(rng, [10, 20, 30])
  const x = int(rng, 2, 9)
  const x1 = pick(rng, [10, 15, 20, 25, 30].filter((v) => 2 * v < W))
  const x2 = pick(rng, [5, 8, 10, 12, 15, 18, 20].filter((v) => 4 * v * v < 0.3 * Lx * W && 2 * v < W))
  const u = Lx - 2 * x1, v = W - 2 * x1
  const s = (u + v) ** 2 + x1 ** 2
  const waste = 4 * x2 * x2
  const d = 0.22 * Lx
  const points: Record<string, Pt> = {
    a: [0, 0], b: [Lx, 0], c: [Lx, W], e: [0, W], z: [1.28 * Lx, 0],
    f: [0, d], g: [Lx, d], h: [0, W - d], i: [Lx, W - d],
    j: [d, 0], k: [d, W], m: [Lx - d, 0], n: [Lx - d, W],
    A: [d, d], B: [Lx - d, d], C: [Lx - d, W - d], D: [d, W - d],
  }
  const fig = plane(points, 230, {
    s: 'a-b-c-e-a f-g h-i j-k m-n',
    hatch: ['a-j-A-f', 'm-b-g-B', 'C-i-c-n', 'h-D-k-e'],
    l: { a: '', b: '', c: '', e: '', f: '', g: '', h: '', i: '', j: '', k: '', m: '', n: '', z: '', A: 'ne', B: 'nw', C: 'sw', D: 'se' },
    t: [{ at: [Lx / 2, -0.09 * Lx], s: `${Lx} cm` }, { at: [Lx + 0.14 * Lx, W / 2], s: `${W} cm` }, { at: [d / 2, d / 2 - 0.02 * Lx], s: 'x' }],
  })
  return {
    text: lines(`Dintr-o foaie de tablă dreptunghiulară cu lungimea de ${Lx} cm și lățimea de ${W} cm se decupează din colțuri patru pătrate de latură $x$ (porțiunea hașurată) și se obține desfășurarea unei cutii fără capac, $ABCDA'B'C'D'$, cu baza $ABCD$.`, ...items([
      `Determinați $x$, știind că aria decupată este de ${4 * x * x} cm².`,
      `Pentru $x = ${x1}$ cm, aflați lungimea celui mai scurt drum pe suprafața laterală a cutiei, din $A$ în $C'$.`,
      `Pentru $x = ${x2}$ cm, arătați că se pierde mai puțin de $30\\%$ din suprafața foii.`,
    ])),
    solution: lines(...items([
      `$4x^2 = ${4 * x * x}$, deci $x^2 = ${x * x}$ și $x = ${x}$ cm.`,
      `Cutia are $AB = ${u}$ cm, $BC = ${v}$ cm și înălțimea ${x1} cm. Desfășurând două fețe laterale alăturate: $AC' = \\sqrt{(${u} + ${v})^2 + ${x1}^2} = ${times(1, s)}$ cm.`,
      `Se pierd $4 \\cdot ${x2}^2 = ${waste}$ cm², iar $30\\%$ din $${Lx} \\cdot ${W} = ${Lx * W}$ cm² înseamnă $${(3 * Lx * W) / 10}$ cm². Cum $${waste} < ${(3 * Lx * W) / 10}$, concluzia este adevărată.`,
    ])),
    fig,
    verify: () => {
      // the shortest way over two neighbouring side walls, over BB' or over DD'
      const best = (first: number, second: number) => {
        let min = Infinity
        for (let t = 0; t <= x1; t += x1 / 2000) min = Math.min(min, Math.hypot(first, t) + Math.hypot(second, x1 - t))
        return min
      }
      return Math.abs(Math.min(best(u, v), best(v, u)) - Math.sqrt(s)) < 1e-4 && waste / (Lx * W) < 0.3
    },
  }
}

/** III.2 p. 106, ex. 19 */
function cmHexPath(rng: Rng): Made {
  const k = int(rng, 2, 12), m = pick(rng, [1, 2, 3, 6])
  const va = surd(k, 1, m), ae = times(k, 2 * m)
  const value = k * Math.sqrt(m)
  const given = rng() < 0.6
  const V = pick(rng, ['V', 'S', 'P', 'T'])
  const [A, E, F] = ['A', 'E', 'F']
  const what = `drumul cel mai scurt pe suprafața laterală dintre $${A}$ și $${E}$ care intersectează muchia $${V}${F}$`
  return {
    text: `Piramida hexagonală regulată $${V}ABCDEF$, cu vârful $${V}$, are $\\angle ${A}${V}B = 45^\\circ$. ` + (given
      ? `Dacă ${what} are lungimea de $${ae}$ cm, calculați lungimea muchiei $${V}${A}$.`
      : `Dacă muchia $${V}${A}$ are $${va}$ cm, calculați lungimea pentru ${what}.`),
    solution: lines(`Desfășurăm fețele $${V}${A}${F}$ și $${V}${F}${E}$: $\\angle ${A}${V}${E} = 45^\\circ + 45^\\circ = 90^\\circ$, deci drumul este ipotenuza triunghiului dreptunghic isoscel $${A}${V}${E}$: $${A}${E} = ${V}${A} \\cdot \\sqrt{2}$.`,
      given ? `$${V}${A} = \\frac{${ae}}{\\sqrt{2}} = ${va}$ cm.` : `$${A}${E} = ${va} \\cdot \\sqrt{2} = ${ae}$ cm.`),
    noFig: true,
    verify: () => {
      const q = Math.PI / 4
      return near(Math.hypot(value * Math.cos(2 * q) - value, value * Math.sin(2 * q)), value * Math.sqrt(2)) && 6 * q < 2 * Math.PI
    },
  }
}

/** III.2 p. 106–107, ex. 20 */
function cmQuadPaths(rng: Rng): Made {
  const k = int(rng, 2, 15), m = pick(rng, [1, 2, 3])
  const va = surd(k, 1, m), value = k * Math.sqrt(m)
  const { base: [A, B, C, D], V } = naming(rng, 4)
  return {
    text: lines(`Piramida patrulateră $${V}${A}${B}${C}${D}$ are toate muchiile laterale de $${va}$ cm și $\\angle ${A}${V}${B} = \\angle ${B}${V}${C} = \\angle ${C}${V}${D} = \\angle ${D}${V}${A} = 30^\\circ$. Calculați lungimea celui mai scurt drum pe suprafața laterală:`, ...items([
      `de la $${B}$ la $${D}$, intersectând muchia $${V}${C}$;`,
      `de la $${A}$ la $${D}$, intersectând muchiile $${V}${B}$ și $${V}${C}$.`,
    ])),
    solution: lines(...items([
      `Desfășurând două fețe, $\\angle ${B}${V}${D} = 60^\\circ$, deci $\\triangle ${B}${V}${D}$ este echilateral: $${B}${D} = ${va}$ cm.`,
      `Desfășurând trei fețe, $\\angle ${A}${V}${D} = 90^\\circ$, deci $${A}${D} = ${va} \\cdot \\sqrt{2} = ${times(k, 2 * m)}$ cm.`,
    ])),
    noFig: true,
    verify: () => {
      const at = (deg: number): Pt => [value * Math.cos((deg * Math.PI) / 180), value * Math.sin((deg * Math.PI) / 180)]
      const d = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
      return near(d(at(30), at(90)), value) && near(d(at(0), at(90)), value * Math.SQRT2)
    },
  }
}

/** III.2 p. 107, ex. 21 */
function cmHexArea(rng: Rng): Made {
  const k = int(rng, 2, 20)
  const va = 2 * k, path = `${va}\\sqrt{2}`, area = 6 * k * k
  const { V, base } = naming(rng, 6)
  const [A, B, C, D] = base
  return {
    text: `Piramida hexagonală $${V}${base.join('')}$ are toate muchiile laterale congruente, fețele laterale congruente și $\\angle ${A}${V}${B} = 30^\\circ$. Drumul cel mai scurt pe suprafața laterală dintre $${A}$ și $${D}$, care intersectează muchiile $${V}${B}$ și $${V}${C}$, are $${path}$ cm. Calculați aria suprafeței laterale.`,
    solution: lines(`Desfășurăm fețele $${V}${A}${B}$, $${V}${B}${C}$, $${V}${C}${D}$: $\\angle ${A}${V}${D} = 90^\\circ$, deci $${A}${D} = ${V}${A} \\cdot \\sqrt{2}$ și $${V}${A} = ${va}$ cm.`,
      `În $\\triangle ${V}${A}${B}$, înălțimea din $${B}$ este cateta opusă unghiului de $30^\\circ$ într-un triunghi dreptunghic cu ipotenuza $${V}${B}$, deci este $\\frac{${va}}{2} = ${k}$ cm; aria unei fețe este $\\frac{${va} \\cdot ${k}}{2} = ${k * k}$ cm².`,
      show(`\\mathcal{A}_l = 6 \\cdot ${k * k} = ${area} \\text{ cm}^2`)),
    noFig: true,
    verify: () => {
      // six isosceles triangles with the apex angle 30°, as a pyramid over a regular hexagon
      const side = 2 * va * Math.sin(Math.PI / 12)
      const h = Math.sqrt(va * va - side * side)
      const hex = polygon(6, side)
      const apex: P = [0, 0, h]
      const face = len(cross(sub(hex[0], apex), sub(hex[1], apex))) / 2
      const turn = (Math.acos(dot(sub(hex[0], apex), sub(hex[1], apex)) / (va * va)) * 180) / Math.PI
      return near(turn, 30) && near(6 * face, area)
    },
  }
}

/** III.2 p. 107, ex. 24 */
function cmPyrInN(rng: Rng): Made {
  const n = int(rng, 3, 30)
  const b = pyramidBody(n)
  return {
    text: lines(`Fie $n$ numărul de vârfuri ale bazei unei piramide. Exprimați în funcție de $n$, apoi calculați pentru $n = ${n}$:`, ...items([
      'numărul de muchii laterale ale piramidei;', 'numărul total de vârfuri;', 'numărul total de muchii.',
    ])),
    solution: lines(...items([`$n$, adică $${n}$;`, `$n + 1 = ${n + 1}$;`, `$2n = ${2 * n}$.`])),
    noFig: true,
    verify: () => b.edges.filter((e) => e[1] === n).length === n && b.pts.length === n + 1 && b.edges.length === 2 * n,
  }
}

/** III.3 p. 111, ex. 24 */
function cmDoublePyramid(rng: Rng): Made {
  const n = int(rng, 3, 10)
  const ask = pick(rng, [false, true])
  const b = pyramidBody(n)
  const edges = 3 * n, faces = 2 * n
  return {
    text: lines(`Două piramide ${pyrPlural(n)} au baza comună, iar vârfurile lor sunt de o parte și de alta a planului bazei. Indicați:`, ...items([
      'numărul de muchii ale poliedrului obținut;', 'numărul de fețe ale poliedrului obținut;', ...(ask ? ['numărul de vârfuri ale poliedrului obținut.'] : []),
    ])),
    solution: lines('Baza comună nu mai este față a poliedrului.', ...items([
      `$${n} + ${n} + ${n} = ${edges}$ muchii (ale bazei și cele laterale);`, `$${n} + ${n} = ${faces}$ fețe;`, ...(ask ? [`$${n} + 2 = ${n + 2}$ vârfuri.`] : []),
    ])),
    noFig: true,
    verify: () => b.edges.length + n === edges && 2 * (b.faces.length - 1) === faces && faces + (n + 2) === edges + 2,
  }
}

/** III.3 p. 111–112, ex. 27 */
function cmPrismEuler(rng: Rng): Made {
  const k = int(rng, 3, 30)
  const b = prismBody(k)
  return {
    text: lines(`O bază a unei prisme are $n = ${k}$${de(k).endsWith(' de') ? ' de' : ''} muchii.`, ...items([
      'Aflați numărul de vârfuri ale prismei.', 'Aflați numărul total de fețe.', 'Aflați numărul total de muchii.',
      'Verificați egalitatea $f + v = m + 2$, unde $v$, $f$, $m$ sunt numerele de vârfuri, fețe și muchii.',
    ])),
    solution: lines(...items([
      `$v = 2n = ${2 * k}$;`, `$f = n + 2 = ${k + 2}$;`, `$m = 3n = ${3 * k}$;`, `$${k + 2} + ${2 * k} = ${3 * k + 2} = ${3 * k} + 2$.`,
    ])),
    noFig: true,
    verify: () => b.pts.length === 2 * k && b.faces.length === k + 2 && b.edges.length === 3 * k,
  }
}

/** III.3 p. 112, ex. 28 */
function cmPrismTrueFalse(rng: Rng): Made {
  const ns = Array.from({ length: 10 }, (_, i) => i + 3)
  const bodies = ns.flatMap((n) => [prismBody(n), pyramidBody(n)])
  const fixes = <T,>(list: T[], key: (t: T) => number, value: (t: T) => number) => list.every((a) => list.every((b) => key(a) !== key(b) || value(a) === value(b)))
  const bank: [string, boolean, string, () => boolean][] = [
    ['Numărul total de muchii al unei prisme se divide cu 3.', true, 'este $3n$', () => ns.every((n) => prismBody(n).edges.length % 3 === 0)],
    ['Două prisme cu același număr de vârfuri au același număr de fețe.', true, '$v = 2n$ îl fixează pe $n$, iar $f = n + 2$', () => fixes(ns.map((n) => prismBody(n)), (b) => b.pts.length, (b) => b.faces.length)],
    ['Două piramide cu același număr de fețe au același număr de muchii.', true, '$f = n + 1$ îl fixează pe $n$, iar $m = 2n$', () => fixes(ns.map((n) => pyramidBody(n)), (b) => b.faces.length, (b) => b.edges.length)],
    ['Două poliedre cu același număr de fețe au același număr de muchii.', false, 'cubul și piramida pentagonală au câte 6 fețe, dar 12, respectiv 10 muchii', () => fixes(bodies, (b) => b.faces.length, (b) => b.edges.length)],
    ['Numărul de vârfuri al unei prisme este par.', true, 'este $2n$', () => ns.every((n) => prismBody(n).pts.length % 2 === 0)],
    ['Numărul de vârfuri al unei piramide este par.', false, 'este $n + 1$, deci piramida patrulateră are 5 vârfuri', () => ns.every((n) => pyramidBody(n).pts.length % 2 === 0)],
    ['Două poliedre cu același număr de vârfuri au același număr de fețe.', false, 'prisma triunghiulară și piramida pentagonală au câte 6 vârfuri, dar 5, respectiv 6 fețe', () => fixes(bodies, (b) => b.pts.length, (b) => b.faces.length)],
    ['Numărul de fețe al unei prisme este mai mic decât numărul de vârfuri.', true, '$n + 2 < 2n$ pentru orice $n \\ge 3$', () => ns.every((n) => prismBody(n).faces.length < prismBody(n).pts.length)],
  ]
  const chosen = shuffle(rng, bank).slice(0, 4)
  return {
    text: lines('Stabiliți valoarea de adevăr a următoarelor propoziții:', ...items(chosen.map((s) => s[0]))),
    solution: lines(...items(chosen.map((s) => `**${s[1] ? 'A' : 'F'}**: ${s[2]}.`))),
    noFig: true,
    verify: () => chosen.every((s) => s[3]() === s[1]),
  }
}

// ====================================================================================================
// pyramids
// ====================================================================================================

/** III.2 p. 106, ex. 12 */
function cmRegularTetra(rng: Rng): Made {
  const a = int(rng, 3, 30)
  const { base: [p, q, r], V } = naming(rng, 3)
  const t = Object.values(box(1, 1, 1))
  const corners: P[] = [t[0], t[2], t[5], t[7]].map((v) => v.map((c) => (c * a) / Math.SQRT2) as P)
  return {
    text: lines(`Un tetraedru regulat $${V}${p}${q}${r}$ are muchia de ${a} cm.`, ...items(['Aflați suma lungimilor tuturor muchiilor.', 'Calculați suma ariilor tuturor fețelor.'])),
    solution: lines(...items([
      `$6 \\cdot ${a} = ${6 * a}$ cm.`,
      `Fețele sunt 4 triunghiuri echilaterale: $4 \\cdot \\frac{${a}^2\\sqrt{3}}{4} = ${a * a}\\sqrt{3}$ cm².`,
    ])),
    noFig: true,
    verify: () => {
      let sum = 0
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) sum += dist(corners[i], corners[j])
      const area = [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]].reduce((s, [i, j, k]) => s + len(cross(sub(corners[j], corners[i]), sub(corners[k], corners[i]))) / 2, 0)
      return near(sum, 6 * a) && near(area, a * a * Math.sqrt(3))
    },
  }
}

/** III.2 p. 106, ex. 13 */
function cmMidlines(rng: Rng): Made {
  const k = int(rng, 2, 30), a = 2 * k
  const { base: [p, q, r] } = naming(rng, 3)
  const A: P = [0, 0, 0], B: P = [a, 0, 0], C: P = [a / 2, a * H, 0]
  return {
    text: `Un triunghi echilateral $${p}${q}${r}$ are latura de ${a} cm. Se îndoaie după liniile mijlocii până se obține o piramidă. Ce piramidă se obține și cât este suma lungimilor tuturor muchiilor ei?`,
    solution: lines(`Liniile mijlocii împart triunghiul în 4 triunghiuri echilaterale cu latura de ${k} cm, care devin fețele unui **tetraedru regulat**.`, `Suma muchiilor: $6 \\cdot ${k} = ${6 * k}$ cm.`),
    noFig: true,
    verify: () => {
      const m = [mid(A, B), mid(B, C), mid(C, A)]
      return [dist(m[0], m[1]), dist(m[1], m[2]), dist(m[2], m[0]), dist(A, m[0]), dist(A, m[2])].every((d) => near(d, k))
    },
  }
}

/** III.2 p. 106, ex. 14 */
function cmAllEdges(rng: Rng): Made {
  const a = int(rng, 2, 25)
  const { base, V } = naming(rng, 4)
  const b = pyr4(a, a / Math.SQRT2)
  return {
    text: `Piramida patrulateră regulată $${V}${base.join('')}$ are toate muchiile egale. Suma lungimilor tuturor muchiilor este ${8 * a} cm. Calculați aria bazei.`,
    solution: lines(`Piramida are 8 muchii, deci o muchie are $${8 * a} : 8 = ${a}$ cm.`, show(`\\mathcal{A}_b = ${a}^2 = ${a * a} \\text{ cm}^2`)),
    noFig: true,
    verify: () => near(dist(b.V, b.A), a) && near(4 * dist(b.A, b.B) + 4 * dist(b.V, b.A), 8 * a) && near(dist(b.A, b.B) ** 2, a * a),
  }
}

/** III.2 p. 106, ex. 15 */
function cmAllEdgesArea(rng: Rng): Made {
  const a = int(rng, 2, 24)
  const { base, V } = naming(rng, 4)
  const b = pyr4(a, a / Math.SQRT2)
  const [A, B, C, D] = base
  return {
    text: lines(`$${V}${base.join('')}$ este o piramidă patrulateră regulată cu toate muchiile de ${a} cm.`, ...items([
      'Aflați suma lungimilor tuturor muchiilor.', 'Calculați suma ariilor tuturor fețelor.', `Arătați că $\\triangle ${V}${B}${D} \\equiv \\triangle ${B}${A}${C}$.`,
    ])),
    solution: lines(...items([
      `$8 \\cdot ${a} = ${8 * a}$ cm.`,
      `$${a}^2 + 4 \\cdot \\frac{${a}^2\\sqrt{3}}{4} = ${a * a} + ${a * a}\\sqrt{3} = ${a * a}(1 + \\sqrt{3})$ cm².`,
      `$${V}${B} = ${B}${A} = ${a}$, $${V}${D} = ${B}${C} = ${a}$, iar $${B}${D} = ${A}${C}$ (diagonalele pătratului), deci triunghiurile sunt congruente (L.L.L.).`,
    ])),
    noFig: true,
    verify: () => {
      const face = len(cross(sub(b.A, b.V), sub(b.B, b.V))) / 2
      return near(4 * face + a * a, a * a * (1 + Math.sqrt(3))) && near(dist(b.V, b.B), dist(b.B, b.A)) && near(dist(b.V, b.D), dist(b.B, b.C)) && near(dist(b.B, b.D), dist(b.A, b.C))
    },
  }
}

/** III.2 p. 106, ex. 16 */
function cmFaceAngle(rng: Rng): Made {
  const k = int(rng, 2, 12), a = 2 * k
  const deg = pick(rng, [45, 60, 75])
  const { base: [A, B, C], V } = naming(rng, 3)
  const [result, height] = deg === 45 ? [`${k * k}`, `${k}`] : deg === 60 ? [`${k * k}\\sqrt{3}`, `${k}\\sqrt{3}`] : [`${k * k}(2 + \\sqrt{3})`, `${k}(2 + \\sqrt{3})`]
  const tg = deg === 45 ? '1' : deg === 60 ? '\\sqrt{3}' : '2 + \\sqrt{3}'
  return {
    text: `Aria bazei unei piramide triunghiulare regulate $${V}${A}${B}${C}$ este $${k * k}\\sqrt{3}$ cm². Dacă $\\angle ${V}${B}${C} = ${deg}^\\circ$, calculați aria triunghiului $${V}${B}${C}$.`,
    solution: lines(`Din $\\frac{${B}${C}^2\\sqrt{3}}{4} = ${k * k}\\sqrt{3}$ rezultă $${B}${C} = ${a}$ cm.`,
      `$\\triangle ${V}${B}${C}$ este isoscel, deci înălțimea din $${V}$ cade în mijlocul $M$ al lui $${B}${C}$: $${V}M = ${B}M \\cdot \\operatorname{tg} ${deg}^\\circ = ${k} \\cdot ${deg === 75 ? `(${tg})` : tg} = ${height}$ cm.`,
      show(`\\mathcal{A}_{${V}${B}${C}} = \\frac{${a} \\cdot ${height}}{2} = ${result} \\text{ cm}^2`)),
    noFig: true,
    verify: () => {
      const h = k * Math.tan((deg * Math.PI) / 180)
      // the apex over the centre of the base, at the distance h from the middle of each side
      const inradius = (a * Math.sqrt(3)) / 6
      const z = Math.sqrt(h * h - inradius * inradius)
      const Bp: P = [-k, -inradius, 0], Cp: P = [k, -inradius, 0], Vp: P = [0, 0, z]
      const area = len(cross(sub(Bp, Vp), sub(Cp, Vp))) / 2
      const value = k * k * (deg === 45 ? 1 : deg === 60 ? Math.sqrt(3) : 2 + Math.sqrt(3))
      return z > 0 && near(area, value) && near((a * a * Math.sqrt(3)) / 4, k * k * Math.sqrt(3))
    },
  }
}

/** III.3 p. 110, ex. 11 */
function cmPyrAndCube(rng: Rng): Made {
  const a = 2 * int(rng, 1, 15)
  const { base, V } = naming(rng, 4)
  const b = pyr4(a, a / Math.SQRT2)
  const h = `${a / 2}\\sqrt{3}`
  return {
    text: lines(`În piramida patrulateră regulată $${V}${base.join('')}$, toate muchiile au lungimea de ${a} cm. Aflați:`, ...items([
      'suma perimetrelor fețelor laterale;',
      'suma ariilor tuturor fețelor unui cub cu muchia egală cu înălțimea uneia dintre fețele laterale ale piramidei.',
    ])),
    solution: lines(...items([
      `$4 \\cdot 3 \\cdot ${a} = ${12 * a}$ cm.`,
      `Fețele laterale sunt triunghiuri echilaterale, cu înălțimea $\\frac{${a}\\sqrt{3}}{2} = ${h}$ cm. Aria totală a cubului: $6 \\cdot (${h})^2 = ${(9 * a * a) / 2}$ cm².`,
    ])),
    noFig: true,
    verify: () => near(6 * toLine(b.V, b.A, b.B) ** 2, (9 * a * a) / 2) && near(4 * (dist(b.V, b.A) + dist(b.V, b.B) + dist(b.A, b.B)), 12 * a),
  }
}

/** III.2 p. 106, ex. 18 */
function cmRectangleBase(rng: Rng): Made {
  const k = int(rng, 2, 12), m = pick(rng, [1, 2, 3, 5])
  const va = surd(k, 1, m), sum = 2 * k * k * m
  const { base: [A, B, C, D], V } = naming(rng, 4)
  return {
    text: `Piramida patrulateră $${V}${A}${B}${C}${D}$ are baza paralelogram, muchiile laterale congruente, $${V}${A} \\perp ${V}${C}$ și $${V}${B} \\perp ${V}${D}$. Dacă $${V}${A} = ${va}$ cm, calculați $${A}${B}^2 + ${B}${C}^2$.`,
    solution: lines(`$\\triangle ${A}${V}${C} \\equiv \\triangle ${B}${V}${D}$ (dreptunghice, cu catetele egale), deci $${A}${C} = ${B}${D}$ și paralelogramul este un dreptunghi.`,
      show(`${A}${B}^2 + ${B}${C}^2 = ${A}${C}^2 = ${V}${A}^2 + ${V}${C}^2 = 2 \\cdot (${va})^2 = ${sum}`)),
    noFig: true,
    verify: () => {
      const l = k * Math.sqrt(m), r = l / Math.SQRT2
      const Vp: P = [0, 0, r]
      const at = (t: number): P => [r * Math.cos(t), r * Math.sin(t), 0]
      const [Ap, Bp, Cp, Dp] = [at(0), at(0.9), at(Math.PI), at(Math.PI + 0.9)]
      return near(dist(Vp, Ap), l) && near(dot(sub(Ap, Vp), sub(Cp, Vp)), 0) && near(dot(sub(Bp, Vp), sub(Dp, Vp)), 0) && near(dist(Ap, Bp) ** 2 + dist(Bp, Cp) ** 2, sum)
    },
  }
}

/** III.2 p. 107, ex. 22 */
function cmHexTetra(rng: Rng): Made {
  const t = int(rng, 1, 20), l = 3 * t
  const V = pick(rng, ['V', 'S', 'P'])
  const hex = polygon(6, t * Math.sqrt(3))
  const apex: P = [0, 0, Math.sqrt(l * l - 3 * t * t)]
  return {
    text: `Fie piramida hexagonală regulată $${V}ABCDEF$, cu vârful $${V}$. Dacă tetraedrul $${V}BDF$ este regulat și $${V}A = ${l}$ cm, calculați suma lungimilor tuturor muchiilor piramidei $${V}ABCDEF$.`,
    solution: lines(`$${V}BDF$ regulat, deci $BD = ${V}B = ${l}$ cm. În hexagonul regulat, $BD = AB \\cdot \\sqrt{3}$, deci $AB = \\frac{${l}}{\\sqrt{3}} = ${surd(t, 1, 3)}$ cm.`,
      show(`6 \\cdot ${l} + 6 \\cdot ${surd(t, 1, 3)} = ${6 * l} + ${6 * t}\\sqrt{3} = ${6 * t}(3 + \\sqrt{3}) \\text{ cm}`)),
    noFig: true,
    verify: () => near(dist(hex[1], hex[3]), l) && near(dist(apex, hex[0]), l) && near(6 * dist(hex[0], hex[1]) + 6 * dist(apex, hex[0]), 6 * t * (3 + Math.sqrt(3))),
  }
}

/** III.2 p. 107, ex. 23 */
function cmHexApothem(rng: Rng): Made {
  const k = int(rng, 1, 20), a = 2 * k
  const V = pick(rng, ['V', 'S', 'P'])
  const va = `${a}\\sqrt{3}`, h = times(k, 11)
  const hex = polygon(6, a)
  const apex: P = [0, 0, Math.sqrt(2) * a]
  return {
    text: `Fie piramida hexagonală regulată $${V}ABCDEF$, cu vârful $${V}$. Dacă tetraedrul $${V}EAC$ este regulat și $AB = ${a}$ cm, calculați lungimea înălțimii din $${V}$ a unei fețe laterale a piramidei $${V}ABCDEF$.`,
    solution: lines(`În hexagonul regulat, $AC = AB \\cdot \\sqrt{3} = ${va}$ cm; tetraedrul fiind regulat, $${V}A = AC = ${va}$ cm.`,
      `Fie $M$ mijlocul lui $AB$. Atunci $${V}M \\perp AB$ și:`,
      show(`${V}M = \\sqrt{(${va})^2 - ${k}^2} = \\sqrt{${11 * k * k}} = ${h} \\text{ cm}`)),
    noFig: true,
    verify: () => near(dist(apex, hex[0]), dist(hex[0], hex[2])) && near(toLine(apex, hex[0], hex[1]), k * Math.sqrt(11)),
  }
}

/** III.2 p. 107, ex. 25 */
function cmMinOnEdge(rng: Rng): Made {
  let p = 0, q = 0, r = 0
  do [p, q, r] = rightTriangle(rng, 60)
  while (p >= q)
  const a = 2 * p
  const { base: [A, B, C], V } = naming(rng, 3)
  const cm = frac(2 * p * q, r), sum = frac(4 * p * q, r)
  // A, B, C around the centre, the apex above it
  const radius = a / Math.sqrt(3)
  const pts: P[] = [90, 210, 330].map((t) => [radius * Math.cos((t * Math.PI) / 180), radius * Math.sin((t * Math.PI) / 180), 0])
  const apex: P = [0, 0, Math.sqrt(r * r - radius * radius)]
  return {
    text: lines(`Piramida triunghiulară regulată $${V}${A}${B}${C}$ are $${A}${B} = ${a}$ cm și $${V}${A} = ${r}$ cm. Pe muchia $${V}${A}$ se consideră punctul $M$ pentru care suma $M${B} + M${C}$ este minimă.`, ...items([
      `Arătați că $${C}M \\perp ${V}${A}$.`, `Calculați valoarea minimă a sumei $M${B} + M${C}$.`,
    ])),
    solution: lines(...items([
      `$\\triangle ${A}M${B} \\equiv \\triangle ${A}M${C}$ (L.U.L.), deci $M${B} + M${C} = 2 \\cdot M${C}$. Aceasta este minimă când $M${C}$ este minim, adică atunci când $${C}M \\perp ${V}${A}$.`,
      `În $\\triangle ${V}${A}${C}$, isoscel, înălțimea din $${V}$ este $\\sqrt{${r}^2 - ${p}^2} = ${q}$ cm. Din două forme ale ariei, $${C}M = \\frac{${a} \\cdot ${q}}{${r}} = ${cm}$ cm, deci $M${B} + M${C} = ${sum}$ cm.`,
    ])),
    noFig: true,
    verify: () => {
      const d = toLine(pts[2], apex, pts[0])
      const t = dot(sub(pts[2], pts[0]), sub(apex, pts[0])) / (r * r)
      const M = pts[0].map((c, i) => c + t * (apex[i] - c)) as P
      return t > 0 && t < 1 && near(d, (2 * p * q) / r) && near(dist(M, pts[1]) + dist(M, pts[2]), (4 * p * q) / r)
    },
  }
}

/** III.2 p. 107, ex. 26 */
function cmGlassPyramid(rng: Rng): Made {
  const [x, y] = pick(rng, [[3, 5], [3, 4], [1, 2], [5, 12], [2, 3], [3, 7]])
  const k = x === 1 ? int(rng, 6, 20) : x === 2 ? int(rng, 4, 10) : int(rng, 2, x === 5 ? 4 : 7)
  const p = x * k, q = y * k, a = 2 * p, s = p * p + q * q
  const price = int(rng, 2, 6)
  const area = p * q
  const [rk, rm] = rootParts(s)
  const vb = surd(rk, 1, rm), ribbon = surd(4 * p * q * rk, s, rm)
  const b = pyr4(a, Math.sqrt(q * q - p * p))
  return {
    text: lines(`În figură este schematizată o piramidă patrulateră regulată din sticlă, cu $AB = ${a}$ m și $VB = ${vb}$ m.`, ...items([
      `Geamul exterior $VBC$ este spălat de un alpinist utilitar, plătit cu ${price} euro pentru fiecare metru pătrat. Cât costă operația?`,
      'O panglică pleacă din $A$ și ajunge în $C$, pe drumul cel mai scurt de pe suprafața laterală. Ce lungime are panglica?',
    ])),
    solution: lines(...items([
      `Fie $M$ mijlocul lui $BC$: $VM = \\sqrt{VB^2 - BM^2} = \\sqrt{${s} - ${p * p}} = ${q}$ m. $\\mathcal{A}_{VBC} = \\frac{${a} \\cdot ${q}}{2} = ${area}$ m², deci costul este $${area} \\cdot ${price} = ${area * price}$ euro.`,
      `Desfășurăm fețele $VAB$ și $VBC$. Panglica este $AC$, perpendiculară pe $VB$ și înjumătățită de ea. Din aria lui $VAB$: $d(A, VB) = \\frac{2 \\cdot ${area}}{${vb}}$, deci $AC = 2 \\cdot d(A, VB) = ${ribbon}$ m.`,
    ])),
    fig: pyramidFig(['A', 'B', 'C', 'D'], 'V'),
    verify: () => {
      const face = len(cross(sub(b.B, b.V), sub(b.C, b.V))) / 2
      return near(dist(b.V, b.B), Math.sqrt(s)) && near(face, area) && near(2 * toLine(b.A, b.V, b.B), (4 * p * q) / Math.sqrt(s))
    },
  }
}

// ====================================================================================================
// regular prisms
// ====================================================================================================

/** III.3 p. 110, ex. 10 */
function cmTriPrismEdges(rng: Rng): Made {
  const a = int(rng, 2, 30)
  const b = prismBody(3, a / Math.sqrt(3), a)
  return {
    text: `O prismă triunghiulară regulată are toate muchiile egale și aria laterală de ${3 * a * a} cm². Aflați suma lungimilor tuturor muchiilor prismei.`,
    solution: lines(`Fețele laterale sunt 3 pătrate cu latura $a$: $3a^2 = ${3 * a * a}$, deci $a = ${a}$ cm.`, `Prisma are 9 muchii: $9 \\cdot ${a} = ${9 * a}$ cm.`),
    noFig: true,
    verify: () => near(b.edges.reduce((s, [i, j]) => s + dist(b.pts[i], b.pts[j]), 0), 9 * a) && near(b.faces.slice(2).reduce((s, f) => s + dist(b.pts[f[0]], b.pts[f[1]]) * dist(b.pts[f[1]], b.pts[f[2]]), 0), 3 * a * a),
  }
}

/** III.3 p. 110, ex. 12 */
function cmSquarePrismDiagonal(rng: Rng): Made {
  const a = int(rng, 2, 15), h = int(rng, 1, 20)
  const b = box(a, a, h)
  const s = 2 * a * a + h * h
  return {
    text: `Prisma patrulateră regulată $ABCDA'B'C'D'$ are $AB = ${a}$ cm și $AA' = ${h}$ cm. Calculați lungimea diagonalei $AC'$.`,
    solution: lines(`$AC^2 = 2 \\cdot ${a}^2 = ${2 * a * a}$, iar $\\triangle ACC'$ este dreptunghic în $C$:`, show(`AC' = \\sqrt{AC^2 + CC'^2} = \\sqrt{${2 * a * a} + ${h * h}} = ${root(s)} \\text{ cm}`)),
    noFig: true,
    verify: () => near(dist(b.A, b["C'"]) ** 2, s),
  }
}

/** III.3 p. 110, ex. 19 */
function cmHexPrism(rng: Rng): Made {
  const a = 2 * int(rng, 1, 15)
  const b = prismBody(6, a, a)
  const lat = 6 * a * a, base = (3 * a * a) / 2
  return {
    text: lines(`O prismă hexagonală regulată are toate muchiile de ${a} cm.`, ...items(['Calculați suma ariilor tuturor fețelor laterale.', 'Calculați aria unei baze.'])),
    solution: lines(...items([
      `Fețele laterale sunt 6 pătrate: $6 \\cdot ${a}^2 = ${lat}$ cm².`,
      `Baza este formată din 6 triunghiuri echilaterale: $6 \\cdot \\frac{${a}^2\\sqrt{3}}{4} = ${base}\\sqrt{3}$ cm².`,
    ])),
    noFig: true,
    verify: () => {
      const O: P = [0, 0, 0]
      const area = b.pts.slice(0, 6).reduce((s, q, i) => s + len(cross(sub(q, O), sub(b.pts[(i + 1) % 6], O))) / 2, 0)
      return near(area, base * Math.sqrt(3)) && near(6 * dist(b.pts[0], b.pts[1]) * dist(b.pts[0], b.pts[6]), lat)
    },
  }
}

// ====================================================================================================
// cuboid and cube
// ====================================================================================================

/** III.3 p. 109, ex. 7 */
function cmStaples(rng: Rng): Made {
  const s = pick(rng, [2, 4, 5, 10])
  const dims = shuffle(rng, [2, 4, 5, 6, 8, 10, 12].filter((d) => (10 * d) % s === 0)).slice(0, 3).sort((a, b) => a - b)
  const parts = dims.map((d) => (10 * d) / s)
  const total = 8 + 4 * parts.reduce((t, p) => t + p - 1, 0)
  return {
    text: `Pentru o cutie în formă de paralelipiped dreptunghic cu dimensiunile ${dims[0]} dm, ${dims[1]} dm și ${dims[2]} dm, muchiile se capsează din ${s} cm în ${s} cm, inclusiv în cele 8 colțuri. Câte capse sunt necesare?`,
    solution: lines(`Muchiile au ${dims.map((d) => `${10 * d} cm`).join(', ')}, deci sunt împărțite în ${parts.join(', ')} părți.`,
      `Pe fiecare muchie, în afara colțurilor, sunt ${parts.map((p) => p - 1).join(', ')} capse, câte 4 muchii din fiecare fel. Cu cele 8 colțuri:`,
      show(`8 + 4 \\cdot (${parts.map((p) => p - 1).join(' + ')}) = ${total}`)),
    noFig: true,
    verify: () => {
      const [x, y, z] = parts
      let n = 0
      for (let i = 0; i <= x; i++) for (let j = 0; j <= y; j++) for (let k = 0; k <= z; k++) {
        if ([i === 0 || i === x, j === 0 || j === y, k === 0 || k === z].filter(Boolean).length >= 2) n++
      }
      return n === total
    },
  }
}

/** III.3 p. 109, ex. 8 */
function cmCubeEdges(rng: Rng): Made {
  const a = int(rng, 2, 40)
  const what = pick(rng, ['edge', 'area', 'volume'] as const)
  const ask = { edge: 'lungimea unei muchii a cubului', area: 'aria totală a cubului', volume: 'volumul cubului' }[what]
  const tail = what === 'area' ? ` Aria totală: $6 \\cdot ${a}^2 = ${6 * a * a}$ cm².` : what === 'volume' ? ` Volumul: $${a}^3 = ${a ** 3}$ cm³.` : ''
  const b = prismBody(4, a / Math.SQRT2, a)
  return {
    text: `Suma lungimilor tuturor muchiilor unui cub este de ${12 * a} cm. Aflați ${ask}.`,
    solution: `Cubul are 12 muchii egale: $${12 * a} : 12 = ${a}$ cm.${tail}`,
    noFig: true,
    verify: () => near(b.edges.reduce((s, [i, j]) => s + dist(b.pts[i], b.pts[j]), 0), 12 * a),
  }
}

/** III.3 p. 110, ex. 13 */
function cmProportionalBox(rng: Rng): Made {
  const [p, q, r] = shuffle(rng, pick(rng, [[4, 3, 6], [2, 3, 6], [1, 2, 2], [3, 4, 12], [1, 2, 3], [2, 3, 4], [3, 4, 5]]))
  const k = int(rng, 2, 9)
  const s = p * p + q * q + r * r
  const [dk, dm] = rootParts(s * k * k)
  const d = surd(dk, 1, dm)
  return {
    text: `Determinați dimensiunile unui paralelipiped dreptunghic, știind că ele sunt proporționale cu numerele ${p}, ${q}, respectiv ${r}, iar diagonala are lungimea de $${d}$ cm.`,
    solution: lines(`Dimensiunile sunt $${p === 1 ? '' : p}x$, $${q === 1 ? '' : q}x$, $${r === 1 ? '' : r}x$. Din $d^2 = L^2 + l^2 + h^2$: $(${p === 1 ? '' : p}x)^2 + (${q === 1 ? '' : q}x)^2 + (${r === 1 ? '' : r}x)^2 = (${d})^2$, adică $${s}x^2 = ${s * k * k}$, deci $x = ${k}$.`, `Dimensiunile: ${p * k} cm, ${q * k} cm, ${r * k} cm.`),
    noFig: true,
    verify: () => {
      const b = box(p * k, q * k, r * k)
      return near(dist(b.A, b["C'"]), dk * Math.sqrt(dm))
    },
  }
}

/** III.3 p. 110, ex. 14 */
function cmBoxDiagonals(rng: Rng): Made {
  const [x, y, z] = rightTriangle(rng, 40)
  const h = int(rng, 2, 15)
  const ad = root(y * y + h * h), total = x * x + y * y + h * h
  const b = box(x, y, h)
  return {
    text: lines(`Paralelipipedul dreptunghic $ABCDA'B'C'D'$ are $AB = ${x}$ cm, $AC = ${z}$ cm și $AD' = ${ad}$ cm. Calculați:`, ...items([
      'perimetrul dreptunghiului $ABCD$;', "aria dreptunghiului $ADD'A'$;", 'lungimea diagonalei paralelipipedului.',
    ])),
    solution: lines(...items([
      `$BC = \\sqrt{${z}^2 - ${x}^2} = ${y}$ cm, deci perimetrul este $2 \\cdot (${x} + ${y}) = ${2 * (x + y)}$ cm.`,
      `$DD' = \\sqrt{AD'^2 - AD^2} = \\sqrt{${y * y + h * h} - ${y * y}} = ${h}$ cm, deci aria este $${y} \\cdot ${h} = ${y * h}$ cm².`,
      `$AC' = \\sqrt{AC^2 + CC'^2} = \\sqrt{${z * z} + ${h * h}} = ${root(total)}$ cm.`,
    ])),
    noFig: true,
    verify: () => near(dist(b.A, b.C), z) && near(dist(b.A, b["D'"]) ** 2, y * y + h * h) && near(dist(b.A, b["C'"]) ** 2, total),
  }
}

/** III.3 p. 110, ex. 15 */
function cmFaceDiagonals(rng: Rng): Made {
  const x = int(rng, 2, 12), y = int(rng, 2, 12), z = int(rng, 2, 12)
  const b = box(x, y, z)
  return {
    text: `Paralelipipedul dreptunghic $ABCDA'B'C'D'$ are $AC = ${root(x * x + y * y)}$ cm, $BC' = ${root(y * y + z * z)}$ cm și $AB' = ${root(x * x + z * z)}$ cm. Aflați dimensiunile paralelipipedului.`,
    solution: lines(`Cu $AB = a$, $BC = b$, $BB' = c$, din triunghiurile $ABC$, $BCC'$ și $ABB'$:`, show(`a^2 + b^2 = ${x * x + y * y},\\quad b^2 + c^2 = ${y * y + z * z},\\quad a^2 + c^2 = ${x * x + z * z}`),
      `Adunând: $a^2 + b^2 + c^2 = ${x * x + y * y + z * z}$. Scăzând pe rând fiecare egalitate: $c^2 = ${z * z}$, $a^2 = ${x * x}$, $b^2 = ${y * y}$.`, `$AB = ${x}$ cm, $BC = ${y}$ cm, $AA' = ${z}$ cm.`),
    noFig: true,
    verify: () => near(dist(b.A, b.C) ** 2, x * x + y * y) && near(dist(b.B, b["C'"]) ** 2, y * y + z * z) && near(dist(b.A, b["B'"]) ** 2, x * x + z * z),
  }
}

/** III.3 p. 111, ex. 20 */
function cmPencil(rng: Rng): Made {
  const a = int(rng, 3, 20)
  const fits = rng() < 0.5
  const limit = a * Math.sqrt(3)
  const p = fits ? int(rng, Math.floor(a * Math.SQRT2) + 1, Math.floor(limit)) : int(rng, Math.ceil(limit), Math.ceil(limit) + 3)
  const thing = pick(rng, ['un creion ascuțit la ambele capete', 'un ac de tricotat', 'un bețișor subțire'])
  const b = box(a, a, a)
  return {
    text: `Se poate introduce în întregime ${thing}, lung de ${p} cm, într-o cutie în formă de cub cu muchia de ${a} cm? (Grosimea se neglijează.)`,
    solution: lines(`Cel mai lung segment din cub este diagonala lui: $d = ${a}\\sqrt{3}$ cm.`, `$(${a}\\sqrt{3})^2 = ${3 * a * a}$ și $${p}^2 = ${p * p}$, deci $${p} ${p * p < 3 * a * a ? '<' : '>'} ${a}\\sqrt{3}$: **${p * p < 3 * a * a ? 'da, se poate' : 'nu se poate'}**.`),
    noFig: true,
    verify: () => (p < dist(b.A, b["C'"])) === p * p < 3 * a * a,
  }
}

/** III.3 p. 111, ex. 25 */
function cmPainted(rng: Rng): Made {
  const n = int(rng, 3, 12), side = pick(rng, [1, 2, 3])
  const colour = pick(rng, ['verde', 'roșu', 'albastru', 'galben'])
  const c = [(n - 2) ** 3, 6 * (n - 2) ** 2, 12 * (n - 2), 8]
  return {
    text: lines(`Un cub de lemn cu muchia de ${n * side} cm este vopsit pe dinafară în ${colour} și apoi tăiat în cubulețe cu muchia de ${side} cm. Câte cubulețe:`, ...items([
      'se obțin în total?', 'au exact o față vopsită?', 'au exact două fețe vopsite?', 'au exact trei fețe vopsite?', 'nu au nicio față vopsită?',
    ])),
    solution: lines(`Pe o muchie încap $${n * side} : ${side} = ${n}$ cubulețe.`, ...items([
      `$${n}^3 = ${n ** 3}$;`, `cele din interiorul fețelor: $6 \\cdot ${n - 2}^2 = ${c[1]}$;`, `cele de pe muchii, fără colțuri: $12 \\cdot ${n - 2} = ${c[2]}$;`, 'cele din colțuri: $8$;', `cele din interior: $${n - 2}^3 = ${c[0]}$.`,
    ])),
    noFig: true,
    verify: () => {
      const got = [0, 0, 0, 0]
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
        got[[i, j, k].reduce((s, v) => s + (v === 0 ? 1 : 0) + (v === n - 1 ? 1 : 0), 0)]++
      }
      return got.every((v, i) => v === c[i])
    },
  }
}

/** III.3 p. 111, ex. 26 */
function cmCubeCentre(rng: Rng): Made {
  const a = int(rng, 3, 30)
  const b = box(10, 10, 10)
  const O: P = [5, 5, 5]
  return {
    text: lines("În cubul $ABCDA'B'C'D'$ din figură, $O$ este intersecția diagonalelor $AC'$ și $BD'$.", ...items([
      "Arătați că prin $O$ trec și diagonalele $CA'$ și $DB'$.", `Dacă $AB = ${a}$ cm, calculați volumul piramidei $OABCD$.`,
    ])),
    solution: lines(...items([
      "$ACC'A'$ este dreptunghi, deci diagonala $CA'$ trece prin mijlocul lui $AC'$, adică prin $O$. La fel, $BDD'B'$ este dreptunghi, deci $DB'$ trece prin mijlocul lui $BD'$.",
      `Cubul se compune din 6 piramide cu vârful în $O$ și bazele fețele cubului, toate congruente: $V = \\frac{${a}^3}{6} = ${frac(a ** 3, 6)}$ cm³.`,
    ])),
    fig: solidSketch(Object.fromEntries(Object.entries({ ...b, O }).map(([n, [x, y, z]]) => [n, [x - 0.2 * y, y, z] as P])), BOX, 170, { seg: "A-C' B-D' C-A' D-B'", l: { O: 'e' } }),
    verify: () => {
      const c = box(a, a, a)
      const centre = mid(c.A, c["C'"])
      return near(dist(centre, mid(c.C, c["A'"])), 0) && near(dist(centre, mid(c.D, c["B'"])), 0) && near((a * a * centre[2]) / 3, a ** 3 / 6)
    },
  }
}

/** III.3 p. 112, ex. 29 */
function cmFaceCentres(rng: Rng): Made {
  const k = int(rng, 1, 25), a = 2 * k
  const b = box(a, a, a)
  const O = mid(b.A, b.C), Q = mid(b.B, b["C'"]), M = mid(b.A, b.D)
  return {
    text: lines(`În cubul $ABCDA'B'C'D'$, $O$ și $Q$ sunt centrele fețelor $ABCD$, respectiv $BCC'B'$, iar $OQ = ${surd(k, 1, 2)}$ cm.`, ...items([
      "Arătați că triunghiul $AB'C$ este echilateral.", 'Arătați că $MQ \\perp AD$, unde $M$ este mijlocul muchiei $AD$.', 'Calculați perimetrul triunghiului $AQM$.',
    ])),
    solution: lines(...items([
      "$AB'$, $B'C$ și $AC$ sunt diagonale ale unor fețe ale cubului, deci sunt egale.",
      "$AQ$ și $DQ$ sunt mediane (înălțimi) în triunghiuri echilaterale egale, deci $AQ = DQ$. Atunci $QM$ este mediană în triunghiul isoscel $AQD$, deci $MQ \\perp AD$.",
      `$OQ$ este linie mijlocie în $\\triangle AB'C$, deci $AB' = ${surd(a, 1, 2)}$ și $AB = ${a}$ cm. $AQ = ${surd(k, 1, 6)}$, $AM = ${k}$, $MQ = \\sqrt{AQ^2 - AM^2} = ${surd(k, 1, 5)}$. Perimetrul: $${k === 1 ? '1 + \\sqrt{5} + \\sqrt{6}' : `${k}(1 + \\sqrt{5} + \\sqrt{6})`}$ cm.`,
    ])),
    noFig: true,
    verify: () => near(dist(O, Q), k * Math.SQRT2) && near(dot(sub(Q, M), sub(b.D, b.A)), 0) && near(dist(b.A, Q) + dist(Q, M) + dist(M, b.A), k * (1 + Math.sqrt(5) + Math.sqrt(6)))
      && near(dist(b.A, b["B'"]), dist(b["B'"], b.C)) && near(dist(b.A, b.C), dist(b.A, b["B'"])),
  }
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm15-elements', label: '', topic: 'Geometrie', joins: 'viii-elements',
    forms: {
      1: [cmPyrDrawing, cmPyrElements, cmPyrManyElements, cmPyrNaming, cmPyrTrueFalse, cmPyrNetSquare, cmTourist, cmPrismDrawing, cmNetName, cmMinimum, cmPrismParts],
      2: [cmPyrCounts, cmTetraSkew, cmCubeLines, cmSameVertices, cmWhichNet, cmTetraPath, cmAnts, cmClimber, cmSheetBox],
      3: [cmHexPath, cmQuadPaths, cmHexArea, cmPyrInN, cmDoublePyramid, cmPrismEuler, cmPrismTrueFalse],
    },
  },
  {
    id: 'viii-cm15-pyramids', label: '', topic: 'Geometrie', joins: 'viii-pyramids',
    forms: {
      1: [],
      2: [cmRegularTetra, cmMidlines, cmAllEdges, cmAllEdgesArea, cmFaceAngle, cmPyrAndCube],
      3: [cmRectangleBase, cmHexTetra, cmHexApothem, cmMinOnEdge, cmGlassPyramid],
    },
  },
  {
    id: 'viii-cm15-prisms', label: '', topic: 'Geometrie', joins: 'viii-prisms',
    forms: { 1: [], 2: [cmTriPrismEdges, cmSquarePrismDiagonal, cmHexPrism], 3: [] },
  },
  {
    id: 'viii-cm15-cuboid', label: '', topic: 'Geometrie', joins: 'viii-cuboid',
    forms: {
      1: [cmStaples, cmCubeEdges],
      2: [cmProportionalBox, cmBoxDiagonals, cmFaceDiagonals, cmPencil],
      3: [cmPainted, cmCubeCentre, cmFaceCentres],
    },
  },
]
