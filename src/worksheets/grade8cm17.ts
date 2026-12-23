// Clubul matematicienilor VIII, part I, lesson III.05 (parallel lines, the angle of two lines in space), pp. 119–123;
// answers on pp. 228–229. Exersare = level 1, Consolidare = 2, Aprofundare = 3. "Șapte stele" (39–41) are skipped;
// proofs with concrete data are kept as computations. Figures only where the book has one (1, 3, 7, 14, 17, 18, 28, 38).
// Book errors: ex. 12d gives 120° (the angle of two lines is 60°); ex. 36 writes VB for a generator (there is no B);
// ex. 16b asks AN and CM, which are skew (AN and DM are meant);
// ex. 38d, ∠(EB, AD′) is arccos(1/4), not 60° (the form asks EB and A′D′).
import { box, BOX, tetra, TETRA } from '../models/data/shapes'
import type { P3 } from '../models/figure'
import { solidSketch, spaceSketch } from './figures'
import type { Made } from './generators'
import { frac, int, pick, shuffle, surd, type Rng } from './tex'
import type { Kind8 } from './alg8'

const lines = (...l: string[]) => l.join('\n\n')
const LET = 'abcdefgh'
const items = (l: string[]) => l.map((t, i) => `${LET[i]}) ${t}`)
const deg = (n: number) => `${n}^\\circ`
const cm = '\\text{ cm}'
const acute = (a: number) => Math.min(a, 180 - a)
const close = (a: number, b: number) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b))

// ---------- coordinates, for the checks ----------
type P = [number, number, number]
type Pts = Record<string, P>
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const times = (a: P, k: number): P => [a[0] * k, a[1] * k, a[2] * k]
const mid = (a: P, b: P): P => times(add(a, b), 0.5)
const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: P, b: P): P => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = (a: P) => Math.sqrt(dot(a, a))
const dist = (a: P, b: P) => len(sub(a, b))
/** The angle of the lines ab and cd, in degrees, from 0 to 90. */
const ang = (a: P, b: P, c: P, d: P) =>
  (Math.atan2(len(cross(sub(b, a), sub(d, c))), Math.abs(dot(sub(b, a), sub(d, c)))) * 180) / Math.PI
/** "A'B" into its two points. */
const two = (p: Pts, s: string): [P, P] => {
  const [a, b] = s.match(/[A-Z]'?/g)!
  return [p[a], p[b]]
}
const lineAngle = (p: Pts, u: string, v: string) => ang(...two(p, u), ...two(p, v))
type Rel = 'paralele' | 'concurente' | 'necoplanare'
const relation = (p: Pts, u: string, v: string): Rel => {
  const [a, b] = two(p, u), [c, d] = two(p, v)
  const n = cross(sub(b, a), sub(d, c))
  if (len(n) < 1e-9) return 'paralele'
  return Math.abs(dot(sub(c, a), n)) < 1e-9 ? 'concurente' : 'necoplanare'
}

const CUBE = box(1, 1, 1) as Pts
const hexPts = (s: number, h: number): Pts => {
  const r = Math.sqrt(3) / 2
  const base: [string, number, number][] = [['A', -1, 0], ['B', -0.5, -r], ['C', 0.5, -r], ['D', 1, 0], ['E', 0.5, r], ['F', -0.5, r]]
  return Object.fromEntries(base.flatMap(([n, x, y]) => [[n, [s * x, s * y, 0] as P], [`${n}'`, [s * x, s * y, h] as P]]))
}
const HEX = ['A', 'B', 'C', 'D', 'E', 'F']
const ring = (a: string[]) => a.join('-')
const HEX_FACES = `${ring(HEX)} ${ring(HEX.map((n) => `${n}'`))} ${HEX.map((n, i) => `${n}-${HEX[(i + 1) % 6]}-${HEX[(i + 1) % 6]}'-${n}'`).join(' ')}`
const tetraReg = (a: number): Pts => tetra(a, ['A', 'B', 'C', 'D']) as Pts

/** Pairs of lines with the angle and the reason: a random choice of them. */
type Ask = [string, string, number, string]
function askAngles(rng: Rng, intro: string, pool: Ask[], n: number, p: Pts): Made {
  const chosen = shuffle(rng, pool.map((_, i) => i)).slice(0, n).sort((a, b) => a - b).map((i) => pool[i])
  return {
    text: lines(intro, ...items(chosen.map(([u, v]) => `$${u}$ și $${v}$;`))),
    solution: lines(...items(chosen.map(([u, v, x, why]) => `${why}, deci $\\angle(${u}, ${v}) = ${deg(x)}$.`))),
    noFig: true,
    verify: () => chosen.every(([u, v, x]) => close(lineAngle(p, u, v), x)),
  }
}

/** Pairs of lines that are parallel, concurrent or not in one plane. */
type Pos = [string, string, Rel, string]
function askPositions(rng: Rng, intro: string, pool: Pos[], p: Pts): Omit<Made, 'fig' | 'noFig'> {
  const chosen = shuffle(rng, pool).slice(0, 6)
  return {
    text: lines(intro, ...items(chosen.map(([u, v]) => `$${u}$ și $${v}$;`))),
    solution: lines(...items(chosen.map(([u, v, r, why]) => `$${u}$ și $${v}$ sunt **${r}** (${why}).`))),
    verify: () => chosen.every(([u, v, r]) => relation(p, u, v) === r),
  }
}

// ================= Exersare =================

/** p. 119, ex. 1 */
export function cmLinesParallelograms(rng: Rng): Made {
  const p: Pts = { A: [0, 0, 0], B: [4, 0, 0], C: [5, 2, 0], D: [1, 2, 0], F: [1, -0.5, -2], E: [5, -0.5, -2] }
  const skew = 'sunt în plane diferite și nu au puncte comune'
  const pool: Pos[] = [
    ['AB', 'EF', 'paralele', 'laturi opuse în paralelogramul $ABEF$'],
    ['AF', 'BC', 'necoplanare', skew],
    ['AD', 'EF', 'necoplanare', skew],
    ['AD', 'BE', 'necoplanare', skew],
    ['CD', 'EF', 'paralele', 'ambele sunt paralele cu $AB$'],
    ['BC', 'BE', 'concurente', 'au în comun punctul $B$'],
    ['AD', 'BC', 'paralele', 'laturi opuse în paralelogramul $ABCD$'],
    ['AF', 'BE', 'paralele', 'laturi opuse în paralelogramul $ABEF$'],
    ['AD', 'AF', 'concurente', 'au în comun punctul $A$'],
    ['CD', 'BE', 'necoplanare', skew],
    ['AB', 'AF', 'concurente', 'au în comun punctul $A$'],
    ['BC', 'EF', 'necoplanare', skew],
  ]
  return {
    ...askPositions(rng, 'Paralelogramele $ABCD$ și $ABEF$ sunt în plane diferite. Precizați dacă dreptele următoare sunt paralele, concurente sau necoplanare:', pool, p),
    fig: spaceSketch(
      { A: [0, 0, 0], B: [4, 0, 0], C: [5.4, 0, 1.7], D: [1.4, 0, 1.7], F: [1, 0, -1.7], E: [5, 0, -1.7] },
      { s: 'A-B-C-D-A B-E-F-A', l: { A: 'w', B: 'e', C: 'e', D: 'w', E: 'e', F: 'w' } },
    ),
  }
}
/** p. 119, ex. 2 */
export function cmLinesTrueFalse(rng: Rng): Made {
  const [a, b, c, d] = pick(rng, [['A', 'B', 'C', 'D'], ['M', 'N', 'P', 'Q'], ['E', 'F', 'G', 'H'], ['K', 'L', 'M', 'N']])
  const skew: Pts = { x: [0, 0, 0], y: [1, 0, 0], z: [0, 0, 1], t: [0, 1, 1] }
  const rel = (u: string, v: string, p: Pts) => {
    const [i, j, k, l] = [...u, ...v]
    const n = cross(sub(p[j], p[i]), sub(p[l], p[k]))
    return len(n) < 1e-9 ? 'paralele' : Math.abs(dot(sub(p[k], p[i]), n)) < 1e-9 ? 'concurente' : 'necoplanare'
  }
  const flat: Pts = { x: [0, 0, 0], y: [2, 0, 0], z: [3, 1, 0], t: [0, 1, 0] }
  const pool: { s: string; v: boolean; why: string; check: () => boolean }[] = [
    { s: `Dacă punctele distincte $${a}, ${b}, ${c}, ${d}$ sunt astfel încât $${a}${b} \\parallel ${c}${d}$, atunci $${a}${c} \\parallel ${b}${d}$ sau $${a}${c} \\cap ${b}${d} \\ne \\emptyset$.`, v: true, why: 'cele două paralele determină un plan, iar în plan două drepte sunt paralele sau se intersectează', check: () => rel('xz', 'yt', flat) !== 'necoplanare' },
    { s: `Dacă dreptele $${a}${b}$ și $${c}${d}$ nu au niciun punct comun, atunci $${a}${b} \\parallel ${c}${d}$.`, v: false, why: 'ele pot fi necoplanare', check: () => rel('xy', 'zt', skew) === 'necoplanare' },
    { s: `În spațiu, dacă $d \\parallel g$ și $g \\parallel h$, unde $d, g, h$ sunt drepte distincte, atunci $d \\parallel h$.`, v: true, why: 'tranzitivitatea paralelismului', check: () => len(cross([2, 4, 6], [3, 6, 9])) === 0 },
    { s: `Dacă $${a}${b} \\perp ${c}${d}$, atunci dreptele $${a}${b}$ și $${c}${d}$ au un punct comun.`, v: false, why: 'dreptele perpendiculare pot fi necoplanare', check: () => rel('xy', 'zt', skew) === 'necoplanare' && close(ang(skew.x, skew.y, skew.z, skew.t), 90) },
    { s: `Dacă $${a}${b} \\parallel ${c}${d}$, atunci punctele $${a}, ${b}, ${c}, ${d}$ sunt coplanare.`, v: true, why: 'două drepte paralele determină un plan', check: () => Math.abs(dot(cross(sub(flat.y, flat.x), sub(flat.z, flat.x)), sub(flat.t, flat.x))) < 1e-9 },
    { s: `Dacă dreptele $${a}${b}$ și $${c}${d}$ sunt necoplanare, atunci și dreptele $${a}${c}$ și $${b}${d}$ sunt necoplanare.`, v: true, why: 'altfel cele patru puncte ar fi în același plan', check: () => rel('xz', 'yt', skew) === 'necoplanare' },
    { s: `Două drepte din spațiu, perpendiculare pe dreapta $${a}${b}$, sunt întotdeauna paralele.`, v: false, why: 'de exemplu, trei muchii ale unui cub care pornesc din același vârf sunt perpendiculare două câte două', check: () => close(ang(CUBE.A, CUBE.D, CUBE.A, CUBE["A'"]), 90) },
  ]
  const chosen = shuffle(rng, pool).slice(0, 3)
  return {
    text: lines('Precizați valoarea de adevăr a propozițiilor:', ...items(chosen.map((q) => `„${q.s}”`))),
    solution: lines(...items(chosen.map((q) => `**${q.v ? 'Adevărat' : 'Fals'}**: ${q.why}.`))),
    noFig: true,
    verify: () => chosen.every((q) => q.check()),
  }
}

/** p. 119, ex. 3 */
export function cmLinesCuboid(rng: Rng): Made {
  const p = box(3, 2, 4) as Pts
  const skew = 'nu sunt în același plan'
  const pool: Pos[] = [
    ['AD', "B'C'", 'paralele', 'ambele sunt paralele cu $BC$'],
    ['AD', "CC'", 'necoplanare', skew],
    ['AC', "A'C'", 'paralele', "$ACC'A'$ este dreptunghi"],
    ['BC', "A'C'", 'necoplanare', skew],
    ["AA'", "CC'", 'paralele', "$ACC'A'$ este dreptunghi"],
    ['AC', "B'D'", 'necoplanare', skew],
    ["AC'", "A'C", 'concurente', "diagonale ale dreptunghiului $ACC'A'$"],
    ["BA'", "CD'", 'paralele', "$A'BCD'$ este paralelogram"],
    ['AB', "B'C'", 'necoplanare', skew],
    ["AB'", "DC'", 'paralele', "$ADC'B'$ este paralelogram"],
    ["BD'", "DB'", 'concurente', "diagonale ale dreptunghiului $BDD'B'$"],
    ['AC', 'BD', 'concurente', 'diagonale ale bazei'],
  ]
  return {
    ...askPositions(rng, "În figură este paralelipipedul dreptunghic $ABCDA'B'C'D'$. Precizați dacă dreptele următoare sunt paralele, concurente sau necoplanare:", pool, p),
    fig: solidSketch(box(2.4, 1.8, 3.2), BOX, 150),
  }
}

/** p. 119, ex. 4 */
export function cmLinesHexEdges(rng: Rng): Made {
  const p = hexPts(1, 2)
  const families = [
    ['BC', "B'C'", 'EF', "E'F'"],
    ['AB', "A'B'", 'DE', "D'E'"],
    ['CD', "C'D'", 'AF', "A'F'"],
    ["AA'", "BB'", "CC'", "DD'", "EE'", "FF'"],
  ]
  const all = families.flat()
  const chosen = shuffle(rng, all).slice(0, 4)
  const answers = chosen.map((m) => families.find((f) => f.includes(m))!.filter((x) => x !== m).slice(0, 3))
  return {
    text: lines("Se consideră prisma hexagonală regulată $ABCDEFA'B'C'D'E'F'$. Precizați, pentru fiecare caz, câte trei muchii ale prismei paralele cu muchia:", ...items(chosen.map((m) => `$${m}$;`))),
    solution: lines('Într-un hexagon regulat laturile opuse sunt paralele, fețele laterale sunt dreptunghiuri, iar muchiile laterale sunt paralele între ele.', ...items(chosen.map((m, i) => `$${m} \\parallel ${answers[i].join(' \\parallel ')}$.`))),
    noFig: true,
    verify: () => chosen.every((m, i) => answers[i].length === 3 && answers[i].every((x) => relation(p, m, x) === 'paralele')),
  }
}

/** p. 120, ex. 5 */
export function cmLinesRays(rng: Rng): Made {
  const vals = shuffle(rng, [0, 180, 90, int(rng, 3, 17) * 5, int(rng, 19, 35) * 5, int(rng, 1, 2) * 30 + 7]).slice(0, 4)
  return {
    text: lines('Se consideră un unghi $xOy$ de măsură $\\alpha$ și două drepte $d$ și $g$ în spațiu, astfel încât $d \\parallel Ox$ și $g \\parallel Oy$. Aflați măsura unghiului dintre dreptele $d$ și $g$, dacă:', ...items(vals.map((v) => `$\\alpha = ${deg(v)}$;`))),
    solution: lines('$\\angle(d, g) = \\angle(Ox, Oy)$, iar unghiul a două drepte este cel mai mic dintre unghiurile formate: $\\alpha$ sau $180^\\circ - \\alpha$.', ...items(vals.map((v) => `$\\angle(d, g) = ${v > 90 ? `180^\\circ - ${deg(v)} = ` : ''}${deg(acute(v))}$.`))),
    noFig: true,
    verify: () => vals.every((v) => {
      const r = (v * Math.PI) / 180
      return close(ang([0, 0, 0], [1, 0, 0], [0, 0, 1], [Math.cos(r), Math.sin(r), 1]) + 1, acute(v) + 1)
    }),
  }
}

/** p. 120, ex. 6 */
export function cmLinesCubeAngles(rng: Rng): Made {
  const pool: Ask[] = [
    ['DC', 'CD', 0, 'este aceeași dreaptă'],
    ["AA'", "BB'", 0, 'dreptele sunt paralele'],
    ["AA'", "DD'", 0, 'dreptele sunt paralele'],
    ['AB', 'BC', 90, 'laturi alăturate ale pătratului $ABCD$'],
    ['AB', "A'D'", 90, "$A'D' \\parallel AD$, iar $AD \\perp AB$"],
    ["A'B", 'AB', 45, "diagonala și latura pătratului $ABB'A'$"],
    ['DC', "A'B", 45, '$DC \\parallel AB$'],
    ["BC'", "B'C", 90, "diagonalele pătratului $BCC'B'$"],
    ["BC'", "A'D", 90, "$A'D \\parallel B'C$, iar $B'C \\perp BC'$"],
    ["BC'", 'AD', 45, '$AD \\parallel BC$'],
  ]
  return askAngles(rng, "Desenați cubul $ABCDA'B'C'D'$. Determinați măsura unghiului dintre dreptele:", pool, 6, CUBE)
}

/** p. 120, ex. 7 */
export function cmLinesBoxEdges(rng: Rng): Made {
  const [a, b, c] = shuffle(rng, [3, 4, 5, 6, 7, 8, 9, 10, 12]).slice(0, 3)
  const p = box(a, b, c) as Pts
  const edge = pick(rng, ['AB', 'BC', "B'C'", "A'B'", "CC'", "DD'", 'CD', "C'D'"])
  const EDGES = ['AB', 'BC', 'CD', 'DA', "A'B'", "B'C'", "C'D'", "D'A'", "AA'", "BB'", "CC'", "DD'"]
  const l = dist(...two(p, edge))
  const perp = 4 * (a + b + c - l)
  return {
    text: lines(
      `O cutie are forma paralelipipedului dreptunghic $ABCDA'B'C'D'$ din figură, cu $AB = ${a}$ cm, $BC = ${b}$ cm și $AA' = ${c}$ cm. Privim muchia $${edge}$.`,
      ...items([
        `Precizați numărul muchiilor cutiei care sunt perpendiculare pe muchia $${edge}$.`,
        `Precizați numărul muchiilor care sunt paralele cu muchia $${edge}$.`,
        `Calculați suma lungimilor muchiilor de la punctul a).`,
      ]),
    ),
    solution: lines(...items([
      `Cele $12$ muchii sunt grupate în trei direcții, câte $4$. Perpendiculare pe $${edge}$ sunt muchiile din celelalte două direcții: $8$ muchii.`,
      `Paralele cu $${edge}$ sunt celelalte $3$ muchii din aceeași direcție.`,
      `$4 \\cdot (${[a, b, c].filter((x) => x !== l).join(' + ')}) = ${perp}${cm}$.`,
    ])),
    fig: solidSketch(box(3.4, 2.2, 2), BOX, 175),
    verify: () => {
      const others = EDGES.filter((e) => [...e.match(/[A-Z]'?/g)!].sort().join('') !== [...edge.match(/[A-Z]'?/g)!].sort().join(''))
      const right = others.filter((e) => close(lineAngle(p, edge, e), 90))
      const par = others.filter((e) => relation(p, edge, e) === 'paralele')
      return right.length === 8 && par.length === 3 && close(right.reduce((s, e) => s + dist(...two(p, e)), 0), perp)
    },
  }
}

/** p. 120, ex. 8 */
export function cmLinesCylinder(rng: Rng): Made {
  const R = int(rng, 2, 15), beta = pick(rng, [30, 45, 60])
  const bc = beta === 60 ? String(R) : beta === 45 ? surd(R, 1, 2) : surd(R, 1, 3)
  return {
    text: lines(
      `Segmentele $AA'$, $BB'$ și $CC'$ sunt generatoare ale unui cilindru circular drept, punctele $A, B, C$ aparțin unei baze de rază $${R}$ cm, $AB$ este diametru al acestei baze, iar $\\angle ABC = ${deg(beta)}$. Calculați:`,
      ...items([`lungimea segmentului $A'B'$;`, `măsura unghiului dintre dreptele $BC$ și $B'C'$;`, `măsura unghiului $A'B'C'$;`, `lungimea segmentului $B'C'$.`]),
    ),
    solution: lines(...items([
      `$ABB'A'$ este dreptunghi (generatoarele sunt paralele și egale), deci $A'B' = AB = ${2 * R}${cm}$.`,
      `$BCC'B'$ este paralelogram, deci $BC \\parallel B'C'$ și $\\angle(BC, B'C') = 0^\\circ$.`,
      `$AB \\parallel A'B'$ și $BC \\parallel B'C'$, deci $\\angle A'B'C' = \\angle ABC = ${deg(beta)}$.`,
      `$\\angle ACB = 90^\\circ$ (înscris în semicerc), deci $B'C' = BC = AB \\cdot \\cos ${deg(beta)} = ${bc}${cm}$.`,
    ])),
    noFig: true,
    verify: () => {
      const r = (beta * Math.PI) / 180, l = 2 * R * Math.cos(r)
      const A: P = [-R, 0, 0], B: P = [R, 0, 0], C: P = [R - l * Math.cos(r), l * Math.sin(r), 0]
      const up = (q: P): P => [q[0], q[1], 7]
      const value = beta === 60 ? R : R * Math.sqrt(beta === 45 ? 2 : 3)
      return close(len(C), R) && close(dist(up(A), up(B)), 2 * R) && close(dist(up(B), up(C)), value) && close(ang(up(B), up(A), up(B), up(C)), beta)
    },
  }
}

/** p. 120, ex. 9 */
export function cmLinesConeAngles(rng: Rng): Made {
  const k = int(rng, 1, 9)
  const c = pick(rng, [
    { R: String(k), g: String(2 * k), r: k, l: 2 * k, a: 30 },
    { R: String(k), g: surd(k, 1, 2), r: k, l: k * Math.SQRT2, a: 45 },
    { R: surd(k, 1, 3), g: String(2 * k), r: k * Math.sqrt(3), l: 2 * k, a: 60 },
  ])
  const sin = c.a === 30 ? '\\frac{1}{2}' : c.a === 45 ? '\\frac{\\sqrt{2}}{2}' : '\\frac{\\sqrt{3}}{2}'
  return {
    text: lines(
      `Discul de centru $O$ și rază $R = ${c.R}$ cm este baza unui con circular drept cu vârful $V$ și generatoarea de $${c.g}$ cm. Punctele $A, B, C$ sunt pe cercul bazei, iar $AB$ este diametru. Determinați măsurile unghiurilor dintre dreptele:`,
      ...items(['$VO$ și $AB$;', '$VA$ și $VO$;', '$VC$ și $VO$;', '$VA$ și $VB$.']),
    ),
    solution: lines(...items([
      `$VO$ este mediană în triunghiul isoscel $VAB$, deci și înălțime: $\\angle(VO, AB) = 90^\\circ$.`,
      `În triunghiul dreptunghic $VOA$: $\\sin(\\angle AVO) = \\frac{R}{VA} = ${sin}$, deci $\\angle(VA, VO) = ${deg(c.a)}$.`,
      `$\\Delta VOA \\equiv \\Delta VOC$, deci $\\angle(VC, VO) = ${deg(c.a)}$.`,
      `$\\angle AVB = 2 \\cdot ${deg(c.a)} = ${deg(2 * c.a)}$, deci $\\angle(VA, VB) = ${deg(acute(2 * c.a))}$.`,
    ])),
    noFig: true,
    verify: () => {
      const h = Math.sqrt(c.l * c.l - c.r * c.r)
      const V: P = [0, 0, h], O: P = [0, 0, 0], A: P = [-c.r, 0, 0], B: P = [c.r, 0, 0], C: P = [c.r * 0.6, c.r * 0.8, 0]
      return close(ang(V, O, A, B), 90) && close(ang(V, A, V, O), c.a) && close(ang(V, C, V, O), c.a) && close(ang(V, A, V, B), acute(2 * c.a))
    },
  }
}

// ================= Consolidare =================

/** p. 120, ex. 10 */
export function cmLinesSquareRhombus(rng: Rng): Made {
  const gamma = pick(rng, [100, 110, 120, 130, 60, 70])
  const beta = pick(rng, [50, 60, 70, 75, 80, 85, 95, 100].filter((b) => b > Math.abs(90 - gamma) + 4 && b < Math.min(90 + gamma, 270 - gamma) - 4))
  const s = int(rng, 2, 12)
  const g = (gamma * Math.PI) / 180, b = (beta * Math.PI) / 180
  // B is the origin of BA, BC, BM
  const B: P = [0, 0, 0], A: P = [1, 0, 0], C: P = [0, 1, 0]
  const mx = Math.cos(g), my = Math.cos(b)
  const M: P = [mx, my, Math.sqrt(1 - mx * mx - my * my)]
  const p: Pts = { A, B, C, D: add(A, C), M, N: add(A, M) }
  const asked: [string, string, number, string][] = [
    ['AC', 'BD', 90, 'diagonalele pătratului sunt perpendiculare'],
    ['AD', 'BM', acute(beta), `$AD \\parallel BC$, iar unghiul este $\\angle(BC, BM)$, cu $\\angle CBM = ${deg(beta)}$`],
    ['DC', 'MN', 0, '$DC \\parallel AB \\parallel MN$'],
    ['AC', 'MN', 45, '$MN \\parallel AB$, iar $\\angle CAB = 45^\\circ$'],
    ['CM', 'DN', 0, '$DC \\parallel MN$ și $DC = MN$, adică $DCMN$ este paralelogram și $CM \\parallel DN$'],
    ['DC', 'NA', acute(180 - gamma), `$DC \\parallel AB$, iar $\\angle NAB = 180^\\circ - \\angle ANM = ${deg(180 - gamma)}$`],
  ]
  return {
    text: lines(
      `Pătratul $ABCD$ cu latura de $${s}$ cm și rombul $ABMN$ sunt situate în plane diferite. Știind că $\\angle CBM = ${deg(beta)}$ și $\\angle ANM = ${deg(gamma)}$, calculați măsurile unghiurilor dintre dreptele:`,
      ...items(asked.map(([u, v]) => `$${u}$ și $${v}$;`)),
    ),
    solution: lines(...items(asked.map(([u, v, x, why]) => `${why}, deci $\\angle(${u}, ${v}) = ${deg(x)}$.`))),
    noFig: true,
    verify: () => close(ang(p.N, p.A, p.N, p.M), acute(gamma)) && asked.every(([u, v, x]) => close(lineAngle(p, u, v) + 1, x + 1)),
  }
}

/** p. 120, ex. 11 */
export function cmLinesSquareTrapezoid(rng: Rng): Made {
  const beta = int(rng, 8, 17) * 5, s = int(rng, 3, 15)
  const r = (beta * Math.PI) / 180, side = s / 4 / Math.cos(r)
  const h = side * Math.sin(r)
  const p: Pts = { A: [0, 0, 0], B: [s, 0, 0], C: [s, s, 0], D: [0, s, 0], E: [s - s / 4, 0, h], F: [s / 4, 0, h] }
  return {
    text: lines(
      `Se consideră pătratul $ABCD$ de latură $${s}$ cm și trapezul isoscel $ABEF$, cu baza mare $AB$, $E \\notin (ABC)$ și $\\angle ABE = ${deg(beta)}$. Determinați măsurile unghiurilor formate de dreptele:`,
      ...items(['$EF$ și $DC$;', '$AC$ și $EF$;', '$AF$ și $DC$;', '$AD$ și $EF$.']),
    ),
    solution: lines(...items([
      '$EF \\parallel AB \\parallel DC$, deci $\\angle(EF, DC) = 0^\\circ$.',
      '$EF \\parallel AB$, deci $\\angle(AC, EF) = \\angle CAB = 45^\\circ$.',
      `$DC \\parallel AB$, iar $\\angle FAB = \\angle ABE = ${deg(beta)}$, deci $\\angle(AF, DC) = ${deg(beta)}$.`,
      '$EF \\parallel AB$ și $AD \\perp AB$, deci $\\angle(AD, EF) = 90^\\circ$.',
    ])),
    noFig: true,
    verify: () => close(ang(p.E, p.F, p.D, p.C) + 1, 1) && close(lineAngle(p, 'AC', 'EF'), 45) && close(lineAngle(p, 'AF', 'DC'), beta) && close(lineAngle(p, 'AD', 'EF'), 90),
  }
}

/** p. 120, ex. 12 */
export function cmLinesRectTriangle(rng: Rng): Made {
  const s = int(rng, 2, 30)
  const p: Pts = {
    D: [0, 0, 0], C: [s * Math.SQRT2, 0, 0], B: [s * Math.SQRT2, s, 0], A: [0, s, 0],
    E: [(s * Math.SQRT2) / 2, s / 2, s / 2],
  }
  p.M = mid(p.B, p.C)
  return {
    text: lines(
      `Se consideră dreptunghiul $ABCD$ și triunghiul dreptunghic isoscel $DCE$, cu $\\angle E = 90^\\circ$ și $E \\notin (ABC)$. Dacă $DC = ${surd(s, 1, 2)}$ cm și $BC = BE = ${s}$ cm, precizați măsura unghiului dintre dreptele:`,
      ...items(['$ED$ și $AB$;', '$EB$ și $BC$;', '$EC$ și $AD$;', '$ED$ și $EB$;', '$AD$ și $EM$, unde $M$ este mijlocul segmentului $BC$.']),
    ),
    solution: lines(
      `Din $DC^2 = DE^2 + EC^2$ rezultă $DE = EC = ${s}${cm}$, deci triunghiul $EBC$ este echilateral.`,
      ...items([
        '$AB \\parallel DC$, deci $\\angle(ED, AB) = \\angle EDC = 45^\\circ$.',
        '$\\angle(EB, BC) = \\angle EBC = 60^\\circ$.',
        '$AD \\parallel BC$, deci $\\angle(EC, AD) = \\angle ECB = 60^\\circ$.',
        `$BD = ${surd(s, 1, 3)}${cm}$; în triunghiul $EDB$ avem $ED = EB = ${s}${cm}$, deci $\\angle DEB = 120^\\circ$, iar $\\angle(ED, EB) = 180^\\circ - 120^\\circ = 60^\\circ$.`,
        '$EM$ este mediană în triunghiul echilateral $EBC$, deci $EM \\perp BC \\parallel AD$: $\\angle(AD, EM) = 90^\\circ$.',
      ]),
    ),
    noFig: true,
    verify: () => close(dist(p.E, p.B), s) && close(dist(p.E, p.C), s) && close(dist(p.E, p.D), s)
      && ([['ED', 'AB', 45], ['EB', 'BC', 60], ['EC', 'AD', 60], ['ED', 'EB', 60], ['AD', 'EM', 90]] as [string, string, number][]).every(([u, v, x]) => close(lineAngle(p, u, v), x)),
  }
}

/** p. 120, ex. 13 */
export function cmLinesTrapMid(rng: Rng): Made {
  const a = 2 * int(rng, 3, 15)
  let b = 2 * int(rng, 1, 14)
  if (b === a) b = a + 2
  const p: Pts = { A: [0, 0, 0], B: [a, 0, 0], D: [2, 5, 0], C: [a + 2, 5, 0], N: [(a - b) / 2, -1, 4], M: [(a + b) / 2, -1, 4] }
  p.P = mid(p.D, p.N)
  p.Q = mid(p.C, p.M)
  const pq = (a + b) / 2
  return {
    text: lines(
      `Paralelogramul $ABCD$ și trapezul $ABMN$, cu bazele $AB$ și $MN$, sunt în plane diferite. Se știe că $AB = ${a}$ cm și $MN = ${b}$ cm, iar $P$ și $Q$ sunt mijloacele segmentelor $DN$, respectiv $CM$.`,
      ...items(['Arătați că $MN \\parallel CD$.', 'Calculați $PQ$.', 'Aflați măsura unghiului dintre dreptele $PQ$ și $AB$.']),
    ),
    solution: lines(...items([
      '$MN \\parallel AB$ (bazele trapezului) și $AB \\parallel CD$, deci $MN \\parallel CD$.',
      `$MNDC$ este trapez cu bazele $CD = ${a}${cm}$ și $MN = ${b}${cm}$, iar $PQ$ este linie mijlocie: $PQ = \\frac{CD + MN}{2} = ${pq}${cm}$.`,
      '$PQ \\parallel CD \\parallel AB$, deci $\\angle(PQ, AB) = 0^\\circ$.',
    ])),
    noFig: true,
    verify: () => relation(p, 'MN', 'CD') === 'paralele' && close(dist(p.P, p.Q), pq) && relation(p, 'PQ', 'AB') === 'paralele' && close(dist(p.M, p.N), b),
  }
}

/** p. 120, ex. 14 */
export function cmLinesSquareEF(rng: Rng): Made {
  const x = int(rng, 10, 16) * 5, d = int(rng, 4, 20)
  const r = (x * Math.PI) / 180, s = d, ae = 2 * s * Math.cos(r)
  const A: P = [0, 0, 0], B: P = [s, 0, 0], C: P = [s, s, 0], D: P = [0, s, 0]
  const E: P = [ae * Math.cos(r), ae * Math.sin(r) * 0.6, -ae * Math.sin(r) * 0.8]
  const F = sub(add(A, C), E)
  return {
    text: lines(
      `În figură, $ABCD$ este pătrat cu centrul $O$, iar punctele $E$ și $F$ sunt de o parte și de alta a planului $(ABC)$, astfel încât $O$ este mijlocul segmentului $EF$. Știind că $\\angle BAE = ${deg(x)}$ și $BE = ${d}$ cm, aflați:`,
      ...items(['poziția dreptelor $AE$ și $CF$;', 'măsura unghiului $DCF$;', 'lungimea segmentului $DF$;', 'măsura unghiului dintre dreptele $AB$ și $CF$.']),
    ),
    solution: lines(...items([
      '$O$ este mijlocul segmentelor $AC$ și $EF$, deci $AECF$ este paralelogram: $AE \\parallel CF$.',
      `Semidreptele $CD$ și $CF$ sunt paralele cu semidreptele $AB$, respectiv $AE$, și de sens opus acestora, deci $\\angle DCF = \\angle BAE = ${deg(x)}$.`,
      `$O$ este mijlocul segmentelor $BD$ și $EF$, deci $BEDF$ este paralelogram: $DF = BE = ${d}${cm}$.`,
      `$CF \\parallel AE$, deci $\\angle(AB, CF) = \\angle(AB, AE) = ${deg(x)}$.`,
    ])),
    fig: spaceSketch(
      { A: [0, 0, 0], B: [4, 0, 0], C: [4, 4, 0], D: [0, 4, 0], O: [2, 2, 0], E: [3.4, 1.4, -2.4], F: [0.6, 2.6, 2.4] },
      { s: 'A-B-C-F-A A-E-C E-B', d: 'A-D-C A-C D-F F-E D-E D-B', dot: 'O', l: { A: 'w', B: 'se', C: 'e', D: 'nw', E: 's', F: 'n', O: 'e' } },
    ),
    verify: () => close(dist(B, E), d) && close(len(cross(sub(E, A), sub(F, C))), 0) && close(dist(D, F), d)
      && close(ang(C, D, C, F), x) && close(ang(A, B, C, F), x),
  }
}

/** p. 121, ex. 15 */
export function cmLinesPyramidMQ(rng: Rng): Made {
  const t = int(rng, 4, 9), q = int(rng, 2, 6)
  const l = t * q, a = t * int(rng, 2, q) // AB is at most VA, so the pyramid exists
  const [m, n] = shuffle(rng, Array.from({ length: t - 1 }, (_, k) => q * (k + 1)))
  const mq = (a * (l - m)) / l, np = (a * (l - n)) / l
  const V: P = [a / 2, a / 2, Math.sqrt(l * l - (a * a) / 2)], A: P = [0, 0, 0], B: P = [a, 0, 0], C: P = [a, a, 0], D: P = [0, a, 0]
  const on = (X: P, k: number) => add(X, times(sub(V, X), k / l))
  const M = on(A, m), N = on(B, n), Pp = on(C, n), Q = on(D, m)
  return {
    text: lines(
      `Pe muchiile laterale $VA, VB, VC, VD$ ale piramidei patrulatere regulate $VABCD$, cu $AB = ${a}$ cm și $VA = ${l}$ cm, se consideră punctele $M, N, P, Q$, astfel încât $AM = DQ = ${m}$ cm și $BN = CP = ${n}$ cm.`,
      ...items(['Calculați $MQ$ și $NP$.', 'Precizați poziția dreptelor $MQ$ și $NP$.', 'Ce fel de patrulater este $MNPQ$ și ce poziție au dreptele $MN$ și $PQ$?']),
    ),
    solution: lines(...items([
      `$\\frac{VM}{VA} = \\frac{VQ}{VD}$, deci $MQ \\parallel AD$ și $MQ = AD \\cdot \\frac{VM}{VA} = ${a} \\cdot ${frac(l - m, l)} = ${frac(a * (l - m), l)}${cm}$. Analog, $NP \\parallel BC$ și $NP = ${a} \\cdot ${frac(l - n, l)} = ${frac(a * (l - n), l)}${cm}$.`,
      '$MQ \\parallel AD \\parallel BC \\parallel NP$, deci $MQ \\parallel NP$.',
      '$MQ \\parallel NP$ și $MQ \\ne NP$, deci $MNPQ$ este trapez, iar dreptele $MN$ și $PQ$ sunt concurente.',
    ])),
    noFig: true,
    verify: () => {
      const p: Pts = { M, N, P: Pp, Q }
      return close(dist(A, V), l) && close(dist(M, Q), mq) && close(dist(N, Pp), np) && relation(p, 'MQ', 'NP') === 'paralele' && relation(p, 'MN', 'PQ') === 'concurente'
    },
  }
}

/** p. 121, ex. 16 */
export function cmLinesPyramidOM(rng: Rng): Made {
  const a = 2 * int(rng, 2, 15), l = Math.ceil(a / Math.SQRT2) + int(rng, 1, 12)
  const h = Math.sqrt(l * l - (a * a) / 2)
  const p: Pts = { V: [a / 2, a / 2, h], A: [0, 0, 0], B: [a, 0, 0], C: [a, a, 0], D: [0, a, 0], O: [a / 2, a / 2, 0] }
  p.M = mid(p.V, p.B)
  p.N = mid(p.V, p.C)
  return {
    text: lines(
      `Fie $VABCD$ o piramidă patrulateră regulată cu $AB = ${a}$ cm și $VA = ${l}$ cm. Notăm cu $O$ centrul bazei și cu $M$, $N$ mijloacele muchiilor $VB$, respectiv $VC$.`,
      ...items(['Calculați $MN$ și precizați poziția dreptelor $MN$ și $AD$.', 'Calculați $OM$ și precizați poziția dreptelor $OM$ și $VD$.', 'Precizați poziția dreptelor $AN$ și $DM$.', 'Precizați poziția dreptelor $OM$ și $VA$.']),
    ),
    solution: lines(...items([
      `$MN$ este linie mijlocie în triunghiul $VBC$: $MN = \\frac{BC}{2} = ${a / 2}${cm}$ și $MN \\parallel BC \\parallel AD$.`,
      `$OM$ este linie mijlocie în triunghiul $VBD$: $OM = \\frac{VD}{2} = ${frac(l, 2)}${cm}$ și $OM \\parallel VD$.`,
      '$MN \\parallel AD$ și $MN \\ne AD$, deci $ADNM$ este trapez, iar diagonalele lui, $AN$ și $DM$, sunt concurente.',
      '$OM \\subset (VBD)$, iar $A \\notin (VBD)$, deci dreptele $OM$ și $VA$ sunt necoplanare.',
    ])),
    noFig: true,
    verify: () => close(dist(p.M, p.N), a / 2) && relation(p, 'MN', 'AD') === 'paralele' && close(dist(p.O, p.M), l / 2)
      && relation(p, 'OM', 'VD') === 'paralele' && relation(p, 'AN', 'DM') === 'concurente' && relation(p, 'OM', 'VA') === 'necoplanare',
  }
}

/** p. 121, ex. 17 */
export function cmLinesCubeDiagonals(rng: Rng): Made {
  const l = int(rng, 2, 40)
  const p: Pts = box(l, l, l) as Pts
  p["O'"] = mid(p["A'"], p["C'"])
  return {
    text: lines(
      `Se consideră cubul $ABCDA'B'C'D'$ cu muchia de $${l}$ cm.`,
      ...items([`Calculați perimetrul triunghiului $A'BC'$.`, `Determinați măsura unghiului dintre dreptele $A'B$ și $BC'$.`, `Determinați măsura unghiului dintre dreptele $A'B$ și $AD'$.`, `Determinați măsura unghiului dintre dreptele $D'C$ și $BO'$, unde $O'$ este mijlocul segmentului $A'C'$.`]),
    ),
    solution: lines(...items([
      `Laturile sunt diagonale de fețe: $A'B = BC' = A'C' = ${surd(l, 1, 2)}${cm}$, deci perimetrul este $${surd(3 * l, 1, 2)}${cm}$.`,
      `Triunghiul $A'BC'$ este echilateral, deci $\\angle(A'B, BC') = 60^\\circ$.`,
      `$AD' \\parallel BC'$, deci $\\angle(A'B, AD') = \\angle(A'B, BC') = 60^\\circ$.`,
      `$D'C \\parallel A'B$, iar $BO'$ este mediană (și bisectoare) în triunghiul echilateral $A'BC'$, deci $\\angle(D'C, BO') = \\angle A'BO' = 30^\\circ$.`,
    ])),
    fig: solidSketch(box(1, 1, 1), BOX, 155, { seg: "A'-B B-C' A'-C'" }),
    verify: () => close(dist(p["A'"], p.B) + dist(p.B, p["C'"]) + dist(p["C'"], p["A'"]), 3 * l * Math.SQRT2)
      && close(lineAngle(p, "A'B", "BC'"), 60) && close(lineAngle(p, "A'B", "AD'"), 60) && close(lineAngle(p, "D'C", "BO'"), 30),
  }
}

/** p. 121, ex. 18 */
export function cmLinesTetraMid(rng: Rng): Made {
  const a = 2 * int(rng, 3, 20), b = 2 * int(rng, 3, 20)
  // AC = a along x, BD = b in a parallel plane, turned: the four points are not in one plane
  const h = Math.max(a, b)
  const p: Pts = { A: [-a / 2, 0, h], C: [a / 2, 0, h], B: [-b * 0.3, -b * 0.4, 0], D: [b * 0.3, b * 0.4, 0] }
  p.M = mid(p.A, p.B)
  p.N = mid(p.B, p.C)
  p.P = mid(p.C, p.D)
  p.R = mid(p.D, p.A)
  const sh = tetra(1, ['B', 'C', 'D', 'A']) as Pts
  const figPts = { ...sh, M: mid(sh.A, sh.B), N: mid(sh.B, sh.C), P: mid(sh.C, sh.D), R: mid(sh.D, sh.A) }
  return {
    text: lines(
      `În tetraedrul $ABCD$ din figură, $M, N, P, R$ sunt mijloacele muchiilor $AB, BC, CD$, respectiv $DA$, iar $AC = ${a}$ cm și $BD = ${b}$ cm.`,
      ...items(['Arătați că dreptele $MN$ și $PR$ sunt coplanare.', 'Ce fel de patrulater este $MNPR$?', 'Calculați perimetrul patrulaterului $MNPR$.']),
    ),
    solution: lines(...items([
      '$MN$ și $PR$ sunt linii mijlocii în triunghiurile $ABC$ și $ADC$, deci $MN \\parallel AC \\parallel PR$: sunt paralele, deci coplanare.',
      'La fel, $MR \\parallel BD \\parallel NP$. Laturile opuse sunt paralele, deci $MNPR$ este paralelogram.',
      `$MN = PR = \\frac{AC}{2} = ${a / 2}${cm}$ și $MR = NP = \\frac{BD}{2} = ${b / 2}${cm}$, deci perimetrul este $AC + BD = ${a + b}${cm}$.`,
    ])),
    fig: solidSketch(figPts as Record<string, P3>, TETRA('A', 'B', 'C', 'D'), 165, { seg: 'M-N N-P P-R R-M' }),
    verify: () => relation(p, 'MN', 'PR') === 'paralele' && relation(p, 'MR', 'NP') === 'paralele' && close(dist(p.A, p.C), a) && close(dist(p.B, p.D), b)
      && close(dist(p.M, p.N) + dist(p.N, p.P) + dist(p.P, p.R) + dist(p.R, p.M), a + b),
  }
}

const TRIPLES: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25], [10, 24, 26], [20, 21, 29], [18, 24, 30], [16, 30, 34], [21, 28, 35], [12, 35, 37]]

/** p. 121, ex. 19 */
export function cmLinesPerpMid(rng: Rng): Made {
  const square = rng() < 0.35
  const [x, y, z] = pick(rng, TRIPLES)
  const k = int(rng, 4, 40)
  const [a, b] = square ? [2 * k, 2 * k] : rng() < 0.5 ? [2 * x, 2 * y] : [2 * y, 2 * x]
  const mp = square ? surd(k, 1, 2) : String(z)
  const p: Pts = { A: [0, 0, 0], C: [a, 0, 0], B: [a / 3, -b / 2, 5], D: [a / 3, b / 2, 5] }
  p.M = mid(p.A, p.D)
  p.N = mid(p.A, p.B)
  p.P = mid(p.B, p.C)
  p.Q = mid(p.C, p.D)
  return {
    text: lines(
      `În tetraedrul $ABCD$ notăm cu $M, N, P, Q$ mijloacele muchiilor $AD, AB, BC$, respectiv $CD$. Se știe că $\\angle(AC, BD) = 90^\\circ$, $AC = ${a}$ cm și $BD = ${b}$ cm.`,
      ...items(['Aflați măsura unghiului $MNP$.', `Ce fel de patrulater este $MNPQ$?`, 'Calculați aria lui $MNPQ$ și lungimea diagonalei $MP$.']),
    ),
    solution: lines(...items([
      '$MN \\parallel BD$ și $NP \\parallel AC$ (linii mijlocii), deci $\\angle MNP = \\angle(BD, AC) = 90^\\circ$.',
      `$MNPQ$ este paralelogram cu un unghi drept, cu $MN = \\frac{BD}{2} = ${b / 2}${cm}$ și $NP = \\frac{AC}{2} = ${a / 2}${cm}$, deci este ${square ? '**pătrat**' : '**dreptunghi**'}.`,
      `$\\mathcal{A} = MN \\cdot NP = ${b / 2} \\cdot ${a / 2} = ${(a * b) / 4}${cm}^2$, iar $MP = \\sqrt{MN^2 + NP^2} = ${mp}${cm}$.`,
    ])),
    noFig: true,
    verify: () => close(lineAngle(p, 'AC', 'BD'), 90) && close(lineAngle(p, 'MN', 'NP'), 90) && close(dist(p.M, p.N), b / 2) && close(dist(p.N, p.P), a / 2)
      && relation(p, 'MN', 'PQ') === 'paralele' && close(dist(p.M, p.P), square ? k * Math.SQRT2 : z),
  }
}

/** p. 121, ex. 20 */
export function cmLinesRegularTetra(rng: Rng): Made {
  const a = 2 * int(rng, 2, 40)
  const p = tetraReg(a)
  p.M = mid(p.A, p.B)
  p.N = mid(p.B, p.C)
  p.P = mid(p.C, p.D)
  p.Q = mid(p.D, p.A)
  return {
    text: lines(
      `În tetraedrul regulat $ABCD$ cu muchia de $${a}$ cm, $M, N, P, Q$ sunt mijloacele muchiilor $AB, BC, CD$, respectiv $DA$.`,
      ...items(['Calculați măsura unghiului dintre dreptele $MN$ și $AD$.', 'Ce fel de patrulater este $MNPQ$?', 'Calculați aria lui $MNPQ$ și lungimea segmentului $MP$.']),
    ),
    solution: lines(...items([
      '$MN \\parallel AC$, deci $\\angle(MN, AD) = \\angle(AC, AD) = 60^\\circ$.',
      `$MNPQ$ este paralelogram cu $MN = NP = \\frac{AC}{2} = ${a / 2}${cm}$. Cum $MP = NQ$ (mediane în triunghiuri congruente), este **pătrat**.`,
      `$\\mathcal{A} = MN^2 = ${(a * a) / 4}${cm}^2$, iar $MP = MN\\sqrt{2} = ${surd(a / 2, 1, 2)}${cm}$.`,
    ])),
    noFig: true,
    verify: () => close(lineAngle(p, 'MN', 'AD'), 60) && close(dist(p.M, p.N), a / 2) && close(dist(p.N, p.P), a / 2) && close(lineAngle(p, 'MN', 'NP'), 90)
      && close(dist(p.M, p.P), (a / 2) * Math.SQRT2),
  }
}

/** p. 121, ex. 21 */
export function cmLinesBoxMidlines(rng: Rng): Made {
  const [x, y, z] = pick(rng, TRIPLES)
  const [a, b] = rng() < 0.5 ? [x, y] : [y, x]
  const c = int(rng, 2, 30)
  const p: Pts = { A: [0, 0, 0], B: [a, 0, 0], C: [a, b, 0], D: [0, b, 0], E: [0, 0, c], F: [a, 0, c], G: [a, b, c], H: [0, b, c] }
  p.M = mid(p.E, p.B)
  p.N = mid(p.E, p.D)
  p.P = mid(p.F, p.C)
  p.Q = mid(p.C, p.H)
  return {
    text: lines(
      `Desenați paralelipipedul dreptunghic $ABCDEFGH$, cu $AB = ${a}$ cm, $AD = ${b}$ cm și $AE = ${c}$ cm, și notați cu $M, N, P, Q$ mijloacele segmentelor $EB, ED, FC$, respectiv $CH$.`,
      ...items(['Demonstrați că $MN \\parallel PQ$.', 'Calculați lungimile segmentelor $MN$ și $PQ$.']),
    ),
    solution: lines(...items([
      '$MN$ este linie mijlocie în triunghiul $EBD$, iar $PQ$ în triunghiul $CFH$: $MN \\parallel BD$ și $PQ \\parallel FH$. Cum $BD \\parallel FH$, rezultă $MN \\parallel PQ$.',
      `$BD = \\sqrt{${a}^2 + ${b}^2} = ${z}${cm}$, deci $MN = PQ = \\frac{BD}{2} = ${frac(z, 2)}${cm}$.`,
    ])),
    noFig: true,
    verify: () => relation(p, 'MN', 'PQ') === 'paralele' && close(dist(p.M, p.N), z / 2) && close(dist(p.P, p.Q), z / 2),
  }
}

/** p. 121, ex. 22 */
export function cmLinesFourParallels(rng: Rng): Made {
  const am = int(rng, 1, 9), cp = int(rng, am + 2, 20), bn = int(rng, 1, am + cp - 1)
  const dq = am + cp - bn
  const oo = frac(am + cp, 2)
  const p: Pts = { A: [0, 0, 0], B: [6, 0, 0], C: [8, 4, 0], D: [2, 4, 0], M: [0, 0, am], N: [6, 0, bn], P: [8, 4, cp], Q: [2, 4, dq], O: [4, 2, 0] }
  p["O'"] = mid(p.M, p.P)
  p.S = mid(p.N, p.Q)
  return {
    text: lines(
      `Prin vârfurile paralelogramului $ABCD$ trec dreptele $a, b, c, d$, paralele între ele și nesituate în planul $(ABC)$. Punctele $M, N, P, Q$ sunt pe $a, b, c, d$, de aceeași parte a planului, cu $AM = ${am}$ cm, $BN = ${bn}$ cm, $CP = ${cp}$ cm și $DQ = ${dq}$ cm. Fie $O$ centrul paralelogramului, iar $O'$ și $O''$ mijloacele segmentelor $MP$ și $NQ$.`,
      ...items(["Calculați $OO'$ și $OO''$.", "Arătați că $O' = O''$.", 'Ce fel de patrulater este $MNPQ$?']),
    ),
    solution: lines(...items([
      `$OO'$ este linie mijlocie în trapezul $ACPM$: $OO' \\parallel AM$ și $OO' = \\frac{AM + CP}{2} = ${oo}${cm}$. Analog, $OO'' \\parallel BN$ și $OO'' = \\frac{BN + DQ}{2} = ${frac(bn + dq, 2)}${cm}$.`,
      "$AM \\parallel BN$, deci $OO'$ și $OO''$ sunt aceeași dreaptă, iar $OO' = OO''$ de aceeași parte a planului: $O' = O''$.",
      "$MP$ și $NQ$ au același mijloc, deci $M, N, P, Q$ sunt coplanare și $MNPQ$ este **paralelogram**.",
    ])),
    noFig: true,
    verify: () => close(dist(p.O, p["O'"]), (am + cp) / 2) && close(dist(p["O'"], p.S), 0) && relation(p, 'MN', 'PQ') === 'paralele' && relation(p, 'MQ', 'NP') === 'paralele',
  }
}

/** p. 121, ex. 23 */
export function cmLinesPyramidAllEqual(rng: Rng): Made {
  const a = int(rng, 2, 30)
  const h = a / Math.SQRT2
  const p: Pts = { V: [a / 2, a / 2, h], A: [0, 0, 0], B: [a, 0, 0], C: [a, a, 0], D: [0, a, 0] }
  const pool: Ask[] = [
    ['VA', 'VB', 60, 'triunghiul $VAB$ este echilateral'],
    ['VA', 'BC', 60, '$BC \\parallel AD$, iar triunghiul $VAD$ este echilateral'],
    ['VD', 'VB', 90, `$BD = ${surd(a, 1, 2)}${cm}$ și $VB^2 + VD^2 = BD^2$`],
    ['VA', 'CD', 60, '$CD \\parallel AB$, iar triunghiul $VAB$ este echilateral'],
    ['VA', 'AC', 45, `$VA = VC = ${a}${cm}$ și $AC = ${surd(a, 1, 2)}${cm}$, adică triunghiul $VAC$ este dreptunghic isoscel`],
  ]
  return askAngles(rng, `Piramida patrulateră regulată $VABCD$, cu baza $ABCD$, are $AB = VA = ${a}$ cm. Determinați măsura unghiului format de dreptele:`, pool, 3, p)
}

/** p. 121, ex. 24 */
export function cmLinesCentroids(rng: Rng): Made {
  const a = int(rng, 2, 60)
  const p: Pts = { A: [0, 0, 0], C: [a, 0, 0], B: [a / 3, a, 0], D: [a / 2, a / 3, a] }
  const g1 = times(add(add(p.A, p.B), p.D), 1 / 3), g2 = times(add(add(p.B, p.C), p.D), 1 / 3)
  return {
    text: `Fie $G_1$ și $G_2$ centrele de greutate ale fețelor $ABD$, respectiv $BCD$ ale tetraedrului $ABCD$, cu $AC = ${a}$ cm. Arătați că $G_1G_2 \\parallel AC$ și calculați $G_1G_2$.`,
    solution: lines(
      'Fie $M$ mijlocul lui $BD$. Atunci $G_1 \\in AM$, $G_2 \\in CM$ și $\\frac{MG_1}{MA} = \\frac{MG_2}{MC} = \\frac{1}{3}$.',
      `Deci $\\Delta MG_1G_2 \\sim \\Delta MAC$, $G_1G_2 \\parallel AC$ și $G_1G_2 = \\frac{AC}{3} = ${frac(a, 3)}${cm}$.`,
    ),
    noFig: true,
    verify: () => len(cross(sub(g2, g1), sub(p.C, p.A))) < 1e-9 && close(dist(g1, g2), a / 3),
  }
}

/** p. 122, ex. 25 */
export function cmLinesTriPrism(rng: Rng): Made {
  const l = int(rng, 2, 30), h = int(rng, 2, 30)
  const r = (l * Math.sqrt(3)) / 2
  const p: Pts = { A: [0, 0, 0], B: [l / 2, r, 0], C: [l, 0, 0], "A'": [0, 0, h], "B'": [l / 2, r, h], "C'": [l, 0, h] }
  p.M = mid(p.A, p.C)
  p.N = mid(p["B'"], p["C'"])
  const pool: Ask[] = [
    ['AC', "A'C'", 0, 'dreptele sunt paralele'],
    ["BB'", 'AC', 90, "$BB' \\parallel AA'$, iar $AA' \\perp AC$"],
    ['BM', "A'C'", 90, "$A'C' \\parallel AC$, iar $BM$ este mediană și înălțime în triunghiul echilateral $ABC$"],
    ['BC', "A'C'", 60, "$A'C' \\parallel AC$, iar triunghiul $ABC$ este echilateral"],
    ['BM', "B'C'", 30, "$B'C' \\parallel BC$, iar $BM$ este bisectoarea unghiului $ABC$"],
    ['BM', "A'N", 60, "$A'N$ este paralelă cu mediana din $A$ a triunghiului $ABC$, iar două mediane formează un unghi de $60^\\circ$"],
    ['AB', "B'C'", 60, "$B'C' \\parallel BC$, iar triunghiul $ABC$ este echilateral"],
    ["AA'", "B'C'", 90, "$AA' \\parallel BB'$, iar $BB' \\perp B'C'$"],
  ]
  return askAngles(rng, `Se consideră prisma triunghiulară regulată $ABCA'B'C'$, cu $AB = ${l}$ cm și $AA' = ${h}$ cm. Fie $M$ și $N$ mijloacele muchiilor $AC$, respectiv $B'C'$. Precizați măsura unghiului format de dreptele:`, pool, 5, p)
}

/** p. 122, ex. 26 */
export function cmLinesCubeCentre(rng: Rng): Made {
  const l = int(rng, 2, 30)
  const p: Pts = { A: [0, 0, 0], B: [l, 0, 0], C: [l, l, 0], D: [0, l, 0], E: [0, 0, l], F: [l, 0, l], G: [l, l, l], H: [0, l, l], O: [l / 2, l / 2, 0] }
  const pool: Ask[] = [
    ['BD', 'EG', 90, '$EG \\parallel AC$, iar $AC \\perp BD$'],
    ['OF', 'EG', 90, '$EG \\parallel AC$, iar $FO$ este mediană și înălțime în triunghiul echilateral $ACF$'],
    ['DG', 'OF', 30, '$DG \\parallel AF$, iar $FO$ este bisectoare în triunghiul echilateral $ACF$'],
    ['AF', 'OF', 30, '$FO$ este bisectoare în triunghiul echilateral $ACF$'],
    ['AF', 'CF', 60, 'triunghiul $ACF$ este echilateral'],
    ['BD', 'FH', 0, 'dreptele sunt paralele'],
    ['AF', 'DG', 0, 'dreptele sunt paralele'],
    ['AC', 'FH', 90, '$FH \\parallel BD$, iar $BD \\perp AC$'],
  ]
  return askAngles(rng, `Fie cubul $ABCDEFGH$ cu muchia de $${l}$ cm și $O$ centrul feței $ABCD$. Calculați măsurile unghiurilor formate de dreptele:`, pool, 4, p)
}

/** AB, BC, AC, AA′, AC′ all whole. */
const BOXES: [number, number, number, number, number][] = []
for (const [a, b, d] of TRIPLES) for (let c = 2; c <= 120; c++) {
  const e = Math.sqrt(d * d + c * c)
  if (Number.isInteger(e)) BOXES.push([a, b, d, c, e], [b, a, d, c, e])
}

/** p. 122, ex. 27 */
export function cmLinesBoxCos(rng: Rng): Made {
  const [a, b, ac, c, d] = pick(rng, BOXES)
  const p = box(a, b, c) as Pts
  p.O = mid(p.A, p.C)
  p["O'"] = mid(p["A'"], p["C'"])
  return {
    text: lines(
      `În paralelipipedul dreptunghic $ABCDA'B'C'D'$, $O$ și $O'$ sunt centrele fețelor $ABCD$ și $A'B'C'D'$. Se știe că $AB = ${a}$ cm, $BC = ${b}$ cm și $CC' = ${c}$ cm.`,
      ...items(["Demonstrați că $OO' \\parallel AA'$.", "Determinați măsura unghiului dintre dreptele $BB'$ și $AC$.", "Aflați cosinusul unghiului format de dreptele $DD'$ și $AC'$.", "Determinați sinusul unghiului format de dreptele $BC$ și $A'C'$."]),
    ),
    solution: lines(...items([
      "$OO'$ este linie mijlocie în dreptunghiul $ACC'A'$, deci $OO' \\parallel AA'$.",
      "$BB' \\parallel OO'$ și $OO' \\perp AC$, deci $\\angle(BB', AC) = 90^\\circ$.",
      `$DD' \\parallel CC'$, deci $\\cos \\angle(DD', AC') = \\cos \\angle CC'A = \\frac{CC'}{AC'} = ${frac(c, d)}$, unde $AC' = ${d}${cm}$.`,
      `$A'C' \\parallel AC$, deci $\\sin \\angle(BC, A'C') = \\sin \\angle ACB = \\frac{AB}{AC} = ${frac(a, ac)}$, unde $AC = ${ac}${cm}$.`,
    ])),
    noFig: true,
    verify: () => relation(p, "OO'", "AA'") === 'paralele' && close(lineAngle(p, "BB'", 'AC'), 90)
      && close(Math.cos((lineAngle(p, "DD'", "AC'") * Math.PI) / 180), c / d) && close(Math.sin((lineAngle(p, 'BC', "A'C'") * Math.PI) / 180), a / ac),
  }
}

/** p. 122, ex. 28 */
export function cmLinesTrapPlane(rng: Rng): Made {
  const q = int(rng, 2, 6), pp = int(rng, 1, q - 1), k = int(rng, 1, 5)
  const ab = q * k + q, cd = pp * (k + 1), ad = (q - pp) * int(rng, 1, 6)
  const am = (ad * ab) / (ab - cd)
  const A: P = [0, 0, 0], B: P = [0, 0, ab], D: P = [ad, 0, 0], C: P = [ad, 0, cd]
  const M = add(B, times(sub(C, B), ab / (ab - cd)))
  const fig = spaceSketch(
    { A: [0, 0, 0], B: [0, 0, 2.6], D: [1.8, 0, 0], C: [1.8, 0, 1.73], M: [5.4, 0, 0], P: [-1.6, -1.6, 0], Q: [5.6, -1.6, 0], R: [6.6, 1.6, 0], S: [-0.6, 1.6, 0] },
    { s: 'A-B-M-A D-C P-Q-R-S-P', ra: ['BAD'], l: { A: 'sw', B: 'nw', C: 'n', D: 's', M: 's', P: '', Q: '', R: '', S: '' } },
  )
  fig.t = [{ at: [fig.p.P[0] + 20, fig.p.P[1] - 4], s: 'α', italic: true, size: 14 }]
  return {
    text: `Trapezul $ABCD$, cu $AB \\parallel CD$, are latura $AD$ inclusă în planul $\\alpha$, iar vârfurile $B$ și $C$ în afara planului $\\alpha$. Notăm cu $M$ punctul de intersecție a dreptei $BC$ cu planul $\\alpha$. Dacă $AD = ${ad}$ cm, $AB = ${ab}$ cm și $CD = ${cd}$ cm, calculați $AM$.`,
    solution: lines(
      'Planul trapezului taie planul $\\alpha$ după dreapta $AD$, deci $M \\in AD$.',
      `$DC \\parallel AB$, deci $\\Delta MDC \\sim \\Delta MAB$: $\\frac{MD}{MA} = \\frac{DC}{AB} = ${frac(cd, ab)}$.`,
      `Cu $MD = MA - ${ad}$ obținem $AM = \\frac{AD \\cdot AB}{AB - CD} = ${frac(ad * ab, ab - cd)}${cm}$.`,
    ),
    fig,
    verify: () => close(M[2], 0) && close(M[1], 0) && close(dist(A, M), am) && close(dist(A, D), ad) && close(dist(C, D), cd),
  }
}

/** p. 122, ex. 29 */
export function cmLinesCylinderSquare(rng: Rng): Made {
  const R = int(rng, 2, 40)
  const h = 2 * R
  const p: Pts = { A: [R, 0, 0], B: [0, R, 0], C: [-R, 0, 0], D: [0, -R, 0], "A'": [R, 0, h], "B'": [0, R, h], "C'": [-R, 0, h], "D'": [0, -R, h] }
  return {
    text: lines(
      `$AA', BB', CC', DD'$ sunt generatoare ale unui cilindru circular drept cu raza bazei de $${R}$ cm, $A, B, C, D$ sunt pe cercul unei baze astfel încât $ABCD$ este pătrat, iar $ACC'A'$ este tot pătrat.`,
      ...items(["Calculați ariile pătratelor $ABCD$ și $ACC'A'$ și arătați că $\\mathcal{A}_{ACC'A'} = 2 \\cdot \\mathcal{A}_{ABCD}$.", "Aflați măsura unghiului dintre dreptele $A'D'$ și $BC$.", "Aflați măsura unghiului dintre dreptele $C'D'$ și $AC$.", "Aflați măsura unghiului dintre dreptele $B'D'$ și $AC$."]),
    ),
    solution: lines(...items([
      `$AC = 2R = ${2 * R}${cm}$, deci $AB = ${surd(R, 1, 2)}${cm}$, $\\mathcal{A}_{ABCD} = ${2 * R * R}${cm}^2$ și $\\mathcal{A}_{ACC'A'} = AC^2 = ${4 * R * R}${cm}^2$, adică dublul.`,
      "$A'D' \\parallel AD \\parallel BC$, deci $\\angle(A'D', BC) = 0^\\circ$.",
      "$C'D' \\parallel CD$, deci $\\angle(C'D', AC) = \\angle ACD = 45^\\circ$.",
      "$B'D' \\parallel BD$, iar diagonalele pătratului sunt perpendiculare: $\\angle(B'D', AC) = 90^\\circ$.",
    ])),
    noFig: true,
    verify: () => close(dist(p.A, p.B) ** 2, 2 * R * R) && close(dist(p.A, p.C), dist(p.A, p["A'"])) && close(lineAngle(p, "A'D'", 'BC') + 1, 1)
      && close(lineAngle(p, "C'D'", 'AC'), 45) && close(lineAngle(p, "B'D'", 'AC'), 90),
  }
}

/** p. 122, ex. 30 */
export function cmLinesConeDiameters(rng: Rng): Made {
  const k = int(rng, 1, 25)
  // either R = k√2, g = 2k, or R = k, g = k√2
  const whole = rng() < 0.5
  const r = whole ? k : k * Math.SQRT2
  const R = whole ? String(k) : surd(k, 1, 2)
  const g = whole ? surd(k, 1, 2) : String(2 * k)
  const p: Pts = { V: [0, 0, r], O: [0, 0, 0], A: [r, 0, 0], B: [-r, 0, 0], C: [0, r, 0], D: [0, -r, 0] }
  return {
    text: lines(
      `Se consideră un con circular drept cu vârful în $V$ și generatoarea de $${g}$ cm. Pe cercul bazei, de rază $${R}$ cm, se aleg punctele $A, B, C, D$, astfel încât $AB$ și $CD$ sunt diametre perpendiculare. Calculați măsurile unghiurilor formate de dreptele:`,
      ...items(['$VA$ și $VO$;', '$VA$ și $VB$;', '$VB$ și $BD$;', '$VA$ și $BC$.']),
    ),
    solution: lines(...items([
      `$VO = \\sqrt{g^2 - R^2} = ${R}${cm}$, deci triunghiul $VOA$ este dreptunghic isoscel: $\\angle(VA, VO) = 45^\\circ$.`,
      '$\\angle AVB = 2 \\cdot 45^\\circ = 90^\\circ$, deci $\\angle(VA, VB) = 90^\\circ$.',
      `$BD = ${g}${cm} = VB = VD$, deci triunghiul $VBD$ este echilateral: $\\angle(VB, BD) = 60^\\circ$.`,
      '$ACBD$ este pătrat, deci $BC \\parallel AD$, iar triunghiul $VAD$ este echilateral: $\\angle(VA, BC) = 60^\\circ$.',
    ])),
    noFig: true,
    verify: () => close(dist(p.V, p.A), r * Math.SQRT2) && ([['VA', 'VO', 45], ['VA', 'VB', 90], ['VB', 'BD', 60], ['VA', 'BC', 60]] as [string, string, number][]).every(([u, v, x]) => close(lineAngle(p, u, v), x)),
  }
}

/** p. 122, ex. 31 */
export function cmLinesConeEquilateral(rng: Rng): Made {
  const t = int(rng, 1, 30)
  const R = 2 * t * Math.sqrt(3), g = 3 * t * Math.SQRT2
  const h = Math.sqrt(g * g - R * R)
  const at = (deg_: number): P => [R * Math.cos((deg_ * Math.PI) / 180), R * Math.sin((deg_ * Math.PI) / 180), 0]
  const V: P = [0, 0, h], A = at(0), B = at(120), C = at(240)
  return {
    text: `Se consideră un con circular drept cu vârful în $V$, raza bazei $R = ${surd(2 * t, 1, 3)}$ cm și generatoarea $g = ${surd(3 * t, 1, 2)}$ cm. Punctele $A, B, C$ sunt pe cercul bazei, astfel încât triunghiul $ABC$ este echilateral. Arătați că dreptele $VA, VB, VC$ sunt perpendiculare două câte două.`,
    solution: lines(
      `Latura triunghiului echilateral înscris este $AB = R\\sqrt{3} = ${6 * t}${cm}$.`,
      `$VA^2 + VB^2 = ${18 * t * t} + ${18 * t * t} = ${36 * t * t} = AB^2$, deci din reciproca teoremei lui Pitagora $VA \\perp VB$.`,
      'Analog, $VB \\perp VC$ și $VC \\perp VA$.',
    ),
    noFig: true,
    verify: () => close(dist(A, B), 6 * t) && close(ang(V, A, V, B), 90) && close(ang(V, B, V, C), 90) && close(ang(V, C, V, A), 90),
  }
}

// ================= Aprofundare =================

/** p. 122, ex. 32 */
export function cmLinesCentroidAngles(rng: Rng): Made {
  const x = int(rng, 5, 22) * 5, l = 3 * int(rng, 1, 15)
  // the three lateral edges, with the angle x between any two
  const c = Math.cos((x * Math.PI) / 180)
  const rr = l * Math.sqrt((2 * (1 - c)) / 3), h = Math.sqrt(l * l - rr * rr)
  const at = (d: number): P => [rr * Math.cos((d * Math.PI) / 180), rr * Math.sin((d * Math.PI) / 180), 0]
  const V: P = [0, 0, h], A = at(0), B = at(120), C = at(240)
  const g = (a: P, b: P, d: P) => times(add(add(a, b), d), 1 / 3)
  const G1 = g(A, B, C), G2 = g(V, A, B), G3 = g(V, B, C)
  return {
    text: lines(
      `Fie piramida triunghiulară regulată $VABC$, cu baza $ABC$, $VA = ${l}$ cm și $\\angle AVB = ${deg(x)}$, și fie $G_1, G_2, G_3$ centrele de greutate ale fețelor $(ABC)$, $(VAB)$ și $(VBC)$.`,
      ...items(['Calculați măsurile unghiurilor $\\angle(VA, G_1G_2)$ și $\\angle(VC, G_1G_3)$.', 'Calculați lungimile segmentelor $G_1G_2$ și $G_1G_3$.']),
    ),
    solution: lines(...items([
      `Din Thales, $G_1G_2 \\parallel VC$ și $G_1G_3 \\parallel VA$, deci $\\angle(VA, G_1G_2) = \\angle(VA, VC) = ${deg(acute(x))}$ și $\\angle(VC, G_1G_3) = \\angle(VC, VA) = ${deg(acute(x))}$.`,
      `$G_1G_2 = \\frac{VC}{3}$ și $G_1G_3 = \\frac{VA}{3}$, deci $G_1G_2 = G_1G_3 = ${l / 3}${cm}$.`,
    ])),
    noFig: true,
    verify: () => close(ang(V, A, V, B), acute(x)) && close(ang(V, A, G1, G2), acute(x)) && close(ang(V, C, G1, G3), acute(x)) && close(dist(G1, G2), l / 3) && close(dist(G1, G3), l / 3),
  }
}

/** p. 122, ex. 33 */
export function cmLinesTetraBimedian(rng: Rng): Made {
  const a = 2 * int(rng, 2, 40)
  const p = tetraReg(a)
  p.M = mid(p.A, p.B)
  p.N = mid(p.C, p.D)
  const area = surd((a * a) / 4, 1, 2)
  return {
    text: lines(
      `Se consideră tetraedrul regulat $ABCD$, cu $AB = ${a}$ cm. Notăm cu $M$ mijlocul muchiei $AB$ și cu $N$ mijlocul muchiei $CD$. Calculați:`,
      ...items(['$\\cos \\widehat{MCD}$;', '$\\angle(MN, CD)$;', 'aria triunghiului $MDC$;', '$\\angle(MN, AB)$;', '$\\angle(MN, BC)$.']),
    ),
    solution: lines(...items([
      `$MC = MD = ${surd(a / 2, 1, 3)}${cm}$ și $CN = ${a / 2}${cm}$, deci $\\cos \\widehat{MCD} = \\frac{CN}{CM} = \\frac{\\sqrt{3}}{3}$.`,
      '$MN$ este mediană în triunghiul isoscel $MCD$, deci $MN \\perp CD$: $90^\\circ$.',
      `$MN = \\sqrt{MC^2 - CN^2} = ${surd(a / 2, 1, 2)}${cm}$, deci $\\mathcal{A} = \\frac{CD \\cdot MN}{2} = ${area}${cm}^2$.`,
      'În triunghiul isoscel $NAB$, $NM$ este mediană, deci $MN \\perp AB$: $90^\\circ$.',
      'Fie $P$ mijlocul lui $BD$. $NP \\parallel BC$, deci $\\angle(MN, BC) = \\angle MNP$. Cum $MP = PN$ și $MN^2 = MP^2 + PN^2$, obținem $45^\\circ$.',
    ])),
    noFig: true,
    verify: () => close(Math.cos((ang(p.C, p.M, p.C, p.D) * Math.PI) / 180), Math.sqrt(3) / 3) && close(lineAngle(p, 'MN', 'CD'), 90)
      && close(len(cross(sub(p.D, p.M), sub(p.C, p.M))) / 2, (a * a * Math.SQRT2) / 4) && close(lineAngle(p, 'MN', 'AB'), 90) && close(lineAngle(p, 'MN', 'BC'), 45),
  }
}

/** p. 123, ex. 34 */
export function cmLinesPointOverSquare(rng: Rng): Made {
  const a = int(rng, 2, 60)
  const h = a / Math.SQRT2
  const p: Pts = { E: [a / 2, a / 2, h], A: [0, 0, 0], B: [a, 0, 0], C: [a, a, 0], D: [0, a, 0] }
  p.O = mid(p.B, p.D)
  p.M = mid(p.E, p.C)
  return {
    text: `Se consideră punctul $E$ exterior planului pătratului $ABCD$, astfel încât $EA = EB = EC = ED = AB = ${a}$ cm. Calculați măsura unghiului format de dreptele $EA$ și $BD$, apoi lungimea segmentului $MO$, unde $O$ este centrul pătratului și $M$ mijlocul lui $EC$.`,
    solution: lines(
      `$MO$ este linie mijlocie în triunghiul $AEC$: $MO \\parallel EA$ și $MO = \\frac{EA}{2} = ${frac(a, 2)}${cm}$.`,
      '$\\angle(EA, BD) = \\angle(MO, BD)$. Triunghiurile $EBC$ și $EDC$ sunt echilaterale, deci $BM = DM$, iar $MO$ este mediană în triunghiul isoscel $MBD$, deci $MO \\perp BD$.',
      'Prin urmare $\\angle(EA, BD) = 90^\\circ$.',
    ),
    noFig: true,
    verify: () => close(dist(p.E, p.C), a) && close(lineAngle(p, 'EA', 'BD'), 90) && close(dist(p.M, p.O), a / 2),
  }
}

/** p. 123, ex. 35 */
export function cmLinesConeArcs(rng: Rng): Made {
  const a = 6 * int(rng, 1, 30)
  const R = a / Math.sqrt(3), g = a / Math.SQRT2
  const h = Math.sqrt(g * g - R * R)
  const at = (d: number): P => [R * Math.cos((d * Math.PI) / 180), R * Math.sin((d * Math.PI) / 180), 0]
  const V: P = [0, 0, h], A = at(0), D = at(60), B = at(120), E = at(180), C = at(240)
  return {
    text: lines(
      `Se consideră conul circular drept cu vârful $V$ și baza de centru $O$, cu generatoarele $VA, VB, VC$ perpendiculare două câte două și $VA = ${surd(a / 2, 1, 2)}$ cm. Notăm cu $D$ și $E$ mijloacele arcelor mici $AB$, respectiv $BC$.`,
      ...items(['Arătați că triunghiul $ABC$ este echilateral și calculați $AB$ și raza bazei.', 'Arătați că $\\angle(VA, CE) = \\angle(VE, AD)$ și calculați cosinusul acestui unghi.']),
    ),
    solution: lines(...items([
      `$\\Delta AVB \\equiv \\Delta BVC \\equiv \\Delta CVA$, deci $AB = BC = CA = VA\\sqrt{2} = ${a}${cm}$, iar $R = \\frac{AB}{\\sqrt{3}} = ${surd(a / 3, 1, 3)}${cm}$.`,
      `Arcele $AD, DB, BE, EC$ au $60^\\circ$, deci $AD = CE = R$ și $CE \\parallel AD$. Atunci $\\angle(VA, CE) = \\angle VAD$ și $\\angle(VE, AD) = \\angle VEC$, iar $\\Delta VAD \\equiv \\Delta VEC$. Cosinusul este $\\frac{AD}{2 \\cdot VA} = \\frac{\\sqrt{6}}{6}$.`,
    ])),
    noFig: true,
    verify: () => close(dist(A, B), a) && close(ang(V, A, V, B), 90) && close(ang(V, A, C, E), ang(V, E, A, D)) && close(Math.cos((ang(V, A, C, E) * Math.PI) / 180), Math.sqrt(6) / 6),
  }
}

/** p. 123, ex. 36 */
export function cmLinesConeFour(rng: Rng): Made {
  const g = 2 * int(rng, 1, 40)
  const R = g / 2, h = (g * Math.sqrt(3)) / 2
  const V: P = [0, 0, h], M: P = [R, 0, 0], N: P = [0, R, 0], Pp: P = [-R, 0, 0], Q: P = [0, -R, 0]
  return {
    text: lines(
      `În conul circular drept cu centrul bazei $O$, $VM, VN, VP, VQ$ sunt generatoare astfel încât $\\angle MVN = \\angle NVP = \\angle PVQ = \\angle QVM$. Dacă triunghiul $VNQ$ este echilateral și $VM = ${g}$ cm, determinați:`,
      ...items(['aria patrulaterului $MNPQ$;', 'măsura unghiului la centru al desfășurării conului.']),
    ),
    solution: lines(...items([
      `Triunghiurile $VMN, VNP, VPQ, VQM$ sunt congruente, deci $MNPQ$ este pătrat. $NQ = VN = ${g}${cm}$ este diametru, deci $\\mathcal{A} = \\frac{NQ^2}{2} = ${(g * g) / 2}${cm}^2$.`,
      `$R = ${R}${cm}$, $g = ${g}${cm}$, deci $u = \\frac{R}{g} \\cdot 360^\\circ = 180^\\circ$.`,
    ])),
    noFig: true,
    verify: () => close(dist(V, N), g) && close(dist(N, Q), g) && close(dist(V, M), g) && close(dist(M, N) * dist(N, Pp), (g * g) / 2) && close(ang(M, N, N, Pp), 90),
  }
}

/** p. 123, ex. 37 */
export function cmLinesPyramidReflected(rng: Rng): Made {
  const [x, y, z] = pick(rng, TRIPLES.flatMap(([a, b, c]) => [[a, b, c], [b, a, c]]).filter(([a, b]) => a > b && (a - b) % 2 === 0))
  const s = x, k = (x - y) / 2, l = Math.ceil(s / Math.SQRT2) + int(rng, 1, 15)
  const h = Math.sqrt(l * l - (s * s) / 2)
  const p: Pts = { V: [s / 2, s / 2, h], A: [0, 0, 0], B: [s, 0, 0], C: [s, s, 0], D: [0, s, 0], O: [s / 2, s / 2, 0], M: [k, 0, 0], N: [s - k, s, 0], R: [s / 2, s / 2, -h] }
  return {
    text: lines(
      `Se consideră piramida patrulateră regulată $VABCD$, cu $AB = ${s}$ cm, $VA = ${l}$ cm și $O$ centrul bazei. Punctele $M$ și $N$ sunt pe muchiile $AB$, respectiv $CD$, cu $AM = CN = ${k}$ cm, iar $R$ este astfel încât $O$ să fie mijlocul segmentului $VR$.`,
      ...items(['Arătați că punctele $M, N, O$ sunt coliniare și calculați $MN$.', 'Calculați $RC$ și $RD$.', 'Precizați poziția dreptelor $VM$ și $RN$.']),
    ),
    solution: lines(...items([
      `$\\Delta OAM \\equiv \\Delta OCN$, deci $\\angle AOM = \\angle CON$: $M, O, N$ sunt coliniare. Proiectând, $MN^2 = AB^2 + (CD - 2CN)^2 = ${s}^2 + ${y}^2$, deci $MN = ${z}${cm}$.`,
      `$VARC$ și $VBRD$ sunt paralelograme (diagonalele se înjumătățesc), deci $RC = VA = ${l}${cm}$ și $RD = VB = ${l}${cm}$.`,
      '$O$ este mijlocul segmentelor $VR$ și $MN$, deci $VMRN$ este paralelogram: $VM \\parallel RN$.',
    ])),
    noFig: true,
    verify: () => len(cross(sub(p.N, p.M), sub(p.O, p.M))) < 1e-9 && close(dist(p.M, p.N), z) && close(dist(p.R, p.C), l) && close(dist(p.R, p.D), l) && relation(p, 'VM', 'RN') === 'paralele',
  }
}

/** p. 123, ex. 38 */
export function cmLinesHexPrism(rng: Rng): Made {
  const s = int(rng, 1, 30)
  const p = hexPts(s, 2 * s * Math.sqrt(3))
  const asked: [string, string, number, string][] = [
    ['AD', "A'B'", 60, "$A'B' \\parallel AB$, iar $\\angle DAB = 60^\\circ$"],
    ['ED', "BB'", 90, "$BB' \\parallel EE'$, iar $EE' \\perp ED$"],
    ['AC', "C'D'", 90, "$C'D' \\parallel CD$, iar $\\angle ACD = 90^\\circ$"],
    ['EB', "A'D'", 60, "$A'D' \\parallel AD$, iar diagonalele mari ale hexagonului formează un unghi de $60^\\circ$"],
    ["AD'", 'AD', 60, `$\\operatorname{tg} \\angle D'AD = \\frac{DD'}{AD} = \\sqrt{3}$`],
  ]
  return {
    text: lines(
      `În figură avem prisma hexagonală regulată $ABCDEFA'B'C'D'E'F'$, în care $AD = ${2 * s}$ cm și $AA' = ${surd(2 * s, 1, 3)}$ cm. Determinați măsurile unghiurilor formate de dreptele:`,
      ...items(asked.map(([u, v]) => `$${u}$ și $${v}$;`)),
    ),
    solution: lines(...items(asked.map(([u, v, x, why]) => `${why}, deci $\\angle(${u}, ${v}) = ${deg(x)}$.`))),
    fig: solidSketch(hexPts(1.4, 1.8) as Record<string, P3>, HEX_FACES, 185),
    verify: () => close(dist(p.A, p["A'"]), 2 * s * Math.sqrt(3)) && asked.every(([u, v, x]) => close(lineAngle(p, u, v), x)),
  }
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm-parallel-lines',
    label: 'Drepte paralele, unghiul a două drepte',
    topic: 'Geometrie',
    forms: {
      1: [cmLinesParallelograms, cmLinesTrueFalse, cmLinesCuboid, cmLinesHexEdges, cmLinesRays, cmLinesCubeAngles, cmLinesBoxEdges, cmLinesCylinder, cmLinesConeAngles],
      2: [cmLinesSquareRhombus, cmLinesSquareTrapezoid, cmLinesRectTriangle, cmLinesTrapMid, cmLinesSquareEF, cmLinesPyramidMQ, cmLinesPyramidOM, cmLinesCubeDiagonals, cmLinesTetraMid, cmLinesPerpMid, cmLinesRegularTetra, cmLinesBoxMidlines, cmLinesFourParallels, cmLinesPyramidAllEqual, cmLinesCentroids, cmLinesTriPrism, cmLinesCubeCentre, cmLinesBoxCos, cmLinesTrapPlane, cmLinesCylinderSquare, cmLinesConeDiameters, cmLinesConeEquilateral],
      3: [cmLinesCentroidAngles, cmLinesTetraBimedian, cmLinesPointOverSquare, cmLinesConeArcs, cmLinesConeFour, cmLinesPyramidReflected, cmLinesHexPrism],
    },
  },
]
