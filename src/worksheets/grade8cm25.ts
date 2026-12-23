// Clubul matematicienilor VIII, part I, geometry: the evaluation tests (pp. 116, 137–138) and the portfolio sheets G1 and G2
// (pp. 117–118, 139–140). A test problem stays one form; a numbered item of a sheet is one form. Figures only where the book has one.
// Answers of the tests on pp. 228 and 233 (the sheets have none).
// Skipped: the pure proofs (Test 3, 2; Test 4, 2; sheet G2, 3).
// Book errors: p. 233, Test 1, 2c the ratio is 1/9, not 1/16; 2d MN = 2√2, not 3√2/2, so the product is 186624 = (12√3)^4,
// not 3^10. p. 116, Test 2, II c: the height of the prism is not given (the answer 27 cm takes it equal to AB).
import type { Made } from './generators'
import type { Kind8 } from './alg8'
import { plane, solid, type Fig, type P3, type Pt } from '../models/figure'
import { BOX, PRISM3, PYR4, TETRA, box, pyr4, tetra } from '../models/data/shapes'
import { roundSection } from './figures'
import { frac, int, pick, shuffle, surd, type Rng } from './tex'

const lines = (...l: string[]) => l.filter(Boolean).join('\n\n')
const close = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))
const cm = '\\text{ cm}'
const cm2 = '\\text{ cm}^2'
const ABC = 'abcde'
const items = (l: string[]) => l.map((t, i) => `${ABC[i]}) ${t}`)
/** k·√r + ... written for two terms. */
const plus = (a: string, b: string) => `${a} + ${b}`
const some = <T,>(rng: Rng, list: T[], n: number) => shuffle(rng, list).slice(0, n)

// ---------- coordinates, for the checks ----------
const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a: P3) => Math.sqrt(dot(a, a))
const dist = (a: P3, b: P3) => norm(sub(a, b))
const midp = (a: P3, b: P3): P3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
const normal = (a: P3, b: P3, c: P3) => cross(sub(b, a), sub(c, a))
const onPlane = (p: P3, a: P3, b: P3, c: P3) => Math.abs(dot(sub(p, a), normal(a, b, c))) < 1e-7 * Math.max(1, norm(normal(a, b, c)))
/** The line uv is parallel to the plane abc (not necessarily outside it). */
const parallelLP = (u: P3, v: P3, a: P3, b: P3, c: P3) => Math.abs(dot(sub(v, u), normal(a, b, c))) < 1e-7 * Math.max(1, norm(normal(a, b, c)))
const parallel = (a: P3, b: P3, c: P3, d: P3) => norm(cross(sub(b, a), sub(d, c))) < 1e-7 * Math.max(1, dist(a, b) * dist(c, d))
const lineAngle = (a: P3, b: P3, c: P3, d: P3) =>
  (Math.acos(Math.min(1, Math.abs(dot(sub(b, a), sub(d, c))) / (dist(a, b) * dist(c, d)))) * 180) / Math.PI
const triangle = (a: P3, b: P3, c: P3) => norm(normal(a, b, c)) / 2

// ================= Test, p. 116 =================

const TRIPLES = [['A', 'B', 'C'], ['M', 'N', 'P'], ['D', 'E', 'F'], ['R', 'S', 'T'], ['G', 'H', 'I'], ['K', 'L', 'M']]

/** p. 116, Testul 1, subiectul I: the triangular prism and its faces, edges and planes. */
export function cmEvalPrismElements(rng: Rng): Made {
  const names = pick(rng, TRIPLES)
  const up = names.map((n) => `${n}'`)
  const coords: Record<string, P3> = {}
  const base: [number, number][] = [[0, 9], [10, 9], [7, 0]]
  names.forEach((n, i) => { coords[n] = [base[i][0], base[i][1], 0]; coords[up[i]] = [base[i][0], base[i][1], 8] })
  const [i, j, k] = shuffle(rng, [0, 1, 2])
  // the lateral face on the edges i and j; the vertices outside it are those of the edge k
  const face = `${names[i]}${names[j]}${up[j]}`
  const [r, s, t] = shuffle(rng, [0, 1, 2])
  const top = rng() < 0.5
  const [near, far] = top ? [up, names] : [names, up]
  // the lateral face on the edges s and t meets the plane (r of the far base, s and t of the near base) in the near edge st
  const [f1, f2] = [`(${names[s]}${names[t]}${up[t]})`, `(${far[r]}${near[s]}${near[t]})`]
  const line = `${near[s]}${near[t]}`
  const faces = [names.join(''), up.join(''), ...[[0, 1], [1, 2], [2, 0]].map(([a, b]) => `${names[a]}${names[b]}${up[b]}${up[a]}`)]
  const fig = solid(coords, `${names.join('-')} ${up.join('-')} ${[[0, 1], [1, 2], [2, 0]].map(([a, b]) => `${names[a]}-${names[b]}-${up[b]}-${up[a]}`).join(' ')}`, 170)
  return {
    text: lines(`În figura alăturată este reprezentată prisma dreaptă $${names.join('')}${up.join('')}$.`, ...items([
      'Desenați și denumiți corpul din figură.',
      'Numiți toate fețele corpului.',
      `Numiți vârfurile care nu sunt situate în planul $(${face})$.`,
      'Precizați numărul total de muchii ale corpului.',
      `Determinați dreapta de intersecție a planelor $${f1}$ și $${f2}$.`,
    ])),
    solution: lines(...items([
      'Corpul este o prismă triunghiulară (bazele sunt triunghiuri).',
      `Bazele $${names.join('')}$ și $${up.join('')}$ și fețele laterale $${faces[2]}$, $${faces[3]}$, $${faces[4]}$: în total $5$ fețe.`,
      `Planul $(${face})$ conține fața laterală $${names[i]}${names[j]}${up[j]}${up[i]}$, deci rămân $${names[k]}$ și $${up[k]}$.`,
      'Sunt $3$ muchii în fiecare bază și $3$ muchii laterale: $9$ muchii.',
      `Ambele plane conțin punctele $${near[s]}$ și $${near[t]}$, deci se intersectează după dreapta $${line}$.`,
    ])),
    verify: () => {
      const inFace = Object.keys(coords).filter((n) => onPlane(coords[n], coords[names[i]], coords[names[j]], coords[up[j]]))
      const both = Object.keys(coords).filter((n) =>
        onPlane(coords[n], coords[names[s]], coords[names[t]], coords[up[t]]) && onPlane(coords[n], coords[far[r]], coords[near[s]], coords[near[t]]))
      return inFace.length === 4 && !inFace.includes(names[k]) && !inFace.includes(up[k]) && both.sort().join() === [near[s], near[t]].sort().join()
    },
    fig,
  }
}

const QUADS_N = [['A', 'B', 'C', 'D'], ['M', 'N', 'P', 'Q'], ['E', 'F', 'G', 'H'], ['R', 'S', 'T', 'U'], ['K', 'L', 'M', 'N']]

/** p. 116, Testul 1, subiectul al II-lea: the tetrahedron, its planes and non-coplanar edges. */
export function cmEvalTetraElements(rng: Rng): Made {
  const n = pick(rng, QUADS_N)
  const coords = tetra(10, n)
  const planes = [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]].map((f) => f.map((i) => n[i]))
  const pairs: [string, string][] = [[n[0] + n[1], n[2] + n[3]], [n[0] + n[2], n[1] + n[3]], [n[0] + n[3], n[1] + n[2]]]
  const edge = some(rng, [0, 1, 2, 3], 2).sort()
  const three = some(rng, [0, 1, 2, 3], 3).sort()
  const M: P3 = midp(coords[n[edge[0]]], coords[n[edge[1]]])
  const truth = edge.every((i) => three.includes(i))
  const [p, q, r] = three.map((i) => n[i])
  const e = edge.map((i) => n[i]).join('')
  const other = edge.find((i) => !three.includes(i))
  return {
    text: lines(`În figura alăturată este reprezentat un corp cu vârfurile $${n.join(', ')}$.`, ...items([
      'Desenați și denumiți corpul din figură.',
      'Numiți toate planele care mărginesc corpul.',
      'Numiți toate perechile de muchii necoplanare ale corpului.',
      `Precizați și justificați valoarea de adevăr a propoziției: „Dacă $M$ este un punct în interiorul muchiei $${e}$, atunci punctele $${p}, ${q}, ${r}$ și $M$ sunt coplanare.”`,
    ])),
    solution: lines(...items([
      'Corpul este un tetraedru (piramidă triunghiulară).',
      planes.map((f) => `$(${f.join('')})$`).join(', ') + '.',
      pairs.map(([x, y]) => `$${x}$ și $${y}$`).join('; ') + '.',
      truth
        ? `Adevărat: muchia $${e}$ este inclusă în planul $(${p}${q}${r})$, deci și $M$ aparține acestui plan.`
        : `Fals: vârful $${n[other!]}$ nu aparține planului $(${p}${q}${r})$, deci muchia $${e}$ are în acest plan doar un capăt, iar $M$ este în afara planului.`,
    ])),
    verify: () => onPlane(M, coords[p], coords[q], coords[r]) === truth &&
      pairs.every(([x, y]) => !onPlane(coords[y[1]], coords[x[0]], coords[x[1]], coords[y[0]])),
    fig: solid(coords, TETRA(n[0], n[1], n[2], n[3]), 170),
  }
}

/** A right circular cone with the apex V and the base diameter ends a, b. */
function coneFig(a: string, b: string): Fig {
  const p: Record<string, Pt> = { [a]: [-5, 0], [b]: [5, 0], O: [0, 0], V: [0, 10] }
  const f = plane(p, 150, { s: `${a}-V-${b}`, d: `${a}-${b} V-O`, dot: 'O', l: { O: 'nw', V: 'n', [a]: 'w', [b]: 'e' } })
  const rx = (f.p[b][0] - f.p[a][0]) / 2
  const ry = rx * 0.22
  return { ...f, h: Math.ceil(f.h + ry), e: [{ at: 'O', rx, ry, back: true }] }
}

/** p. 116, Testul 2, subiectul I: true or false about the cone. */
export function cmEvalConeStatements(rng: Rng): Made {
  const [a, b] = pick(rng, [['A', 'D'], ['A', 'B'], ['M', 'N'], ['B', 'C'], ['E', 'F'], ['P', 'Q']])
  const r = int(rng, 3, 9), h = r + int(rng, 2, 9)
  const V: P3 = [0, 0, h], O: P3 = [0, 0, 0]
  const on = (deg: number): P3 => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180), 0]
  const A = on(200), D = on(340), g = dist(V, A)
  const angleAt = (x: P3) => (Math.acos(dot(sub(V, x), sub(O, x)) / (dist(x, V) * dist(x, O))) * 180) / Math.PI
  const pool: { s: string; t: boolean; why: string; ok: () => boolean }[] = [
    { s: `Dacă $V${a}$ și $V${b}$ sunt două generatoare ale corpului, iar $O$ este centrul bazei, atunci $\\sphericalangle V${a}O = \\sphericalangle V${b}O$.`, t: true,
      why: `triunghiurile dreptunghice $V${a}O$ și $V${b}O$ sunt congruente (catetele sunt egale).`, ok: () => close(angleAt(A), angleAt(D)) },
    { s: 'Există două generatoare ale corpului care sunt necoplanare.', t: false,
      why: 'toate generatoarele trec prin $V$, deci oricare două sunt concurente, adică coplanare.', ok: () => [20, 75, 130, 340].some((d) => !onPlane(V, V, A, on(d))) },
    { s: 'Desfășurarea suprafeței laterale a corpului este discul $\\mathcal{D}(V, g)$.', t: false,
      why: 'este un sector de cerc; pentru discul întreg ar trebui ca $2\\pi R = 2\\pi g$, dar $R < g$.', ok: () => close(2 * Math.PI * r, 2 * Math.PI * g) },
    { s: 'Desfășurarea suprafeței laterale a corpului este un sector de cerc cu raza egală cu generatoarea.', t: true,
      why: 'punctele cercului de la bază sunt toate la distanța $g$ de $V$, iar $2\\pi R < 2\\pi g$.', ok: () => close(dist(V, on(75)), g) && r < g },
    { s: `Triunghiul $V${a}${b}$ este isoscel.`, t: true,
      why: `$V${a} = V${b} = g$.`, ok: () => close(dist(V, A), dist(V, D)) },
    { s: `Lungimea segmentului $VO$ este egală cu lungimea generatoarei $V${a}$.`, t: false,
      why: `$V${a}$ este ipotenuza triunghiului dreptunghic $V${a}O$, deci $V${a} > VO$.`, ok: () => close(dist(V, O), g) },
    { s: 'Toate generatoarele corpului sunt congruente.', t: true,
      why: 'fiecare este ipotenuză într-un triunghi dreptunghic cu catetele $VO$ și raza bazei.', ok: () => [0, 33, 100, 250].every((d) => close(dist(V, on(d)), g)) },
    { s: 'Secțiunea axială a corpului este întotdeauna un triunghi echilateral.', t: false,
      why: 'este un triunghi isoscel; este echilateral numai dacă $g = 2R$.', ok: () => close(2 * r, g) },
  ]
  const chosen = some(rng, pool, 3)
  return {
    text: lines('În figura alăturată este reprezentat un con circular drept cu vârful $V$.', ...items([
      'Desenați și denumiți corpul din figură.',
      ...chosen.map((c) => `Precizați și justificați valoarea de adevăr a propoziției: „${c.s}”`),
    ])),
    solution: lines(...items([
      'Corpul este un con circular drept.',
      ...chosen.map((c) => `${c.t ? 'Adevărat' : 'Fals'}: ${c.why}`),
    ])),
    verify: () => chosen.every((c) => c.ok() === c.t),
    fig: coneFig(a, b),
  }
}

/** The net of a triangular prism: the rectangle ACFH in the middle, triangles below AC and above HF. */
function netFig(a: number, h: number): Fig {
  const y = (a * Math.sqrt(3)) / 2
  const p: Record<string, Pt> = {
    J: [0, 0], A: [a, 0], C: [2 * a, 0], D: [3 * a, 0], I: [0, h], H: [a, h], F: [2 * a, h], E: [3 * a, h], B: [1.5 * a, -y], G: [1.5 * a, h + y],
  }
  return plane(p, 190, {
    s: 'J-A-C-D-E-F-H-I-J A-H C-F A-B-C H-G-F',
    l: { J: 'sw', A: 'sw', C: 'se', D: 'se', I: 'nw', H: 'nw', F: 'ne', E: 'ne', B: 's', G: 'n' },
  })
}

/** p. 116, Testul 2, subiectul al II-lea: folding the net of a prism. */
export function cmEvalNetPrism(rng: Rng): Made {
  const a = int(rng, 2, 9)
  let h = int(rng, 3, 14)
  if (h === a) h = a + 2
  // the fold: the base ABC stays, the rectangle rises over AC to the top HFG
  const y = (a * Math.sqrt(3)) / 2
  const A: P3 = [0, 0, 0], C: P3 = [a, 0, 0], B: P3 = [a / 2, y, 0], H: P3 = [0, 0, h], G: P3 = [a / 2, y, h]
  const ask = shuffle(rng, ['C', 'A'])[0]
  const [far, end] = ask === 'C' ? ['J', C] : ['D', A]
  return {
    text: lines(
      'În figura alăturată toate punctele sunt coplanare, $ABC$ și $FGH$ sunt triunghiuri echilaterale congruente, iar $ACFH$, $CDEF$ și $AHIJ$ sunt dreptunghiuri congruente. Se știe că ' + `$AB = ${a}$ cm și $AH = ${h}$ cm.`,
      ...items([
        'Denumiți corpul care se obține îndoind figura după laturile dreptunghiului $ACFH$.',
        'Numiți punctele din figură care vor coincide după îndoire.',
        'Calculați suma lungimilor tuturor muchiilor corpului obținut.',
        `Precizați distanța dintre punctele $${ask}$ și $${far}$, după îndoire.`,
        'Precizați poziția dreptelor $GH$ și $AB$, după îndoire.',
      ])),
    solution: lines(...items([
      'O prismă triunghiulară regulată (baze triunghiuri echilaterale, fețe laterale dreptunghiuri).',
      'Coincid punctele $B$, $J$ și $D$, respectiv punctele $G$, $I$ și $E$.',
      `Sunt $6$ muchii ale bazelor și $3$ muchii laterale: $6 \\cdot ${a} + 3 \\cdot ${h} = ${6 * a + 3 * h}${cm}$.`,
      `$${far}$ ajunge în $B$, deci $${ask}${far} = ${ask}B = ${a}${cm}$.`,
      '$GH$ ajunge muchie a bazei de sus, deasupra muchiei $AB$: $GH \\parallel AB$.',
    ])),
    verify: () => close(dist(end, B), a) && parallel(G, H, A, B) && close(3 * dist(A, B) + 3 * dist(G, H) + 3 * dist(A, H), 6 * a + 3 * h),
    fig: netFig(a, h),
  }
}

// ================= Test, p. 137 =================

/** p. 137, Testul 1, 1: midpoints in a regular triangular prism and a plane parallel to a lateral face. */
export function cmEvalPrismMidlines(rng: Rng): Made {
  const a = 2 * int(rng, 2, 10), h = int(rng, 3, 15)
  const names = ['A', 'B', 'C']
  const x = int(rng, 0, 2)
  const X = names[x], [Y, Z] = names.filter((n) => n !== X)
  const y = (a * Math.sqrt(3)) / 2
  const at: Record<string, P3> = { A: [a / 2, 0, 0], B: [a, y, 0], C: [0, y, 0] }
  for (const n of names) at[`${n}'`] = [at[n][0], at[n][1], h]
  const M = midp(at[X], at[Y]), N = midp(at[X], at[Z]), P = midp(at[`${X}'`], at[`${Z}'`]), Q = midp(at[`${X}'`], at[`${Y}'`])
  const face = `(${Y}${Z}${Z}')`
  return {
    text: lines(
      `În figura alăturată este reprezentată o prismă dreaptă $ABCA'B'C'$ cu baza $ABC$ triunghi echilateral, $AB = ${a}$ cm și $AA' = ${h}$ cm. Fie $M$, $N$ și $P$ mijloacele muchiilor $${X}${Y}$, $${X}${Z}$ și $${X}'${Z}'$.`,
      ...items([
        "Demonstrați că $(A'B'C') \\parallel (ABC)$.",
        `Arătați că $NP \\parallel ${face}$.`,
        `Arătați că $MN \\parallel ${face}$ și că $(MNP) \\parallel ${face}$.`,
        `Determinați poziția punctului $Q$ pe muchia $${X}'${Y}'$ astfel încât $Q$ să fie coplanar cu $M$, $N$ și $P$.`,
        'Calculați aria patrulaterului $MNPQ$.',
      ])),
    solution: lines(...items([
      "$A'B' \\parallel AB$ și $A'C' \\parallel AC$ (fețe dreptunghiuri), drepte concurente în fiecare plan, deci planele sunt paralele.",
      `$N$ și $P$ sunt mijloacele laturilor opuse ale dreptunghiului $${X}${Z}${Z}'${X}'$, deci $NP \\parallel ${Z}${Z}' \\subset ${face}$.`,
      `$MN$ este linie mijlocie în triunghiul $${X}${Y}${Z}$: $MN \\parallel ${Y}${Z}$. Dreptele concurente $MN$ și $NP$ sunt paralele cu planul ${'$'}${face}$, deci $(MNP) \\parallel ${face}$.`,
      `$(MNP)$ taie baza de sus după o dreaptă paralelă cu $MN$, dusă prin $P$: $PQ \\parallel ${Y}'${Z}'$, deci $Q$ este mijlocul muchiei $${X}'${Y}'$.`,
      `$MNPQ$ este dreptunghi: $MN = ${a / 2}${cm}$, $NP = ${h}${cm}$, deci $\\mathcal{A} = ${a / 2} \\cdot ${h} = ${(a / 2) * h}${cm2}$.`,
    ])),
    verify: () => onPlane(Q, M, N, P) && parallelLP(N, P, at[Y], at[Z], at[`${Z}'`]) && parallelLP(M, N, at[Y], at[Z], at[`${Z}'`]) &&
      close(triangle(M, N, P) + triangle(M, P, Q), (a / 2) * h),
    fig: solid({ ...at }, PRISM3, 160),
  }
}

/** p. 137, Testul 1, 2: the centroids of the lateral faces of a square pyramid with all edges equal. */
export function cmEvalCentroids(rng: Rng): Made {
  const k = int(rng, 1, 9), l = 6 * k
  const at = pyr4(l, l / Math.SQRT2)
  const g = (p: string, q: string): P3 => [0, 1, 2].map((i) => (at.V[i] + at[p][i] + at[q][i]) / 3) as P3
  const M = g('A', 'B'), N = g('B', 'C'), P = g('C', 'D'), Q = g('D', 'A')
  const [E, F, G, H] = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']].map(([p, q]) => midp(at[p], at[q]))
  const sum = plus(surd(20 * k, 1, 2), surd(4 * k, 1, 3))
  const ring = (p: P3[]) => p.reduce((s, q, i) => s + dist(q, p[(i + 1) % 4]), 0)
  const { O: _o, ...verts } = at
  return {
    text: lines(
      'Figura alăturată reprezintă o piramidă patrulateră regulată $VABCD$ cu fețele laterale triunghiuri echilaterale. Notăm cu $M$, $N$, $P$ și $Q$ centrele de greutate ale triunghiurilor $VAB$, $VBC$, $VCD$ și $VDA$.',
      ...items([
        'Demonstrați că $MN \\parallel AC$.',
        'Arătați că $(MNP) \\parallel (ABC)$.',
        'Calculați $\\frac{\\mathcal{A}_{MNP}}{\\mathcal{A}_{ABCD}}$.',
        `Dacă $E$, $F$, $G$ și $H$ sunt mijloacele muchiilor $AB$, $BC$, $CD$ și $DA$, iar $VA = ${l}$ cm, calculați suma lungimilor tuturor muchiilor trunchiului de piramidă $EFGHMNPQ$.`,
      ])),
    solution: lines(...items([
      '$M \\in VE$ și $N \\in VF$, cu $\\frac{VM}{VE} = \\frac{VN}{VF} = \\frac{2}{3}$, deci $MN \\parallel EF$. Cum $EF$ este linie mijlocie, $EF \\parallel AC$, rezultă $MN \\parallel AC$.',
      'La fel, $NP \\parallel BD$. Dreptele concurente $MN$ și $NP$ sunt paralele cu planul bazei, deci $(MNP) \\parallel (ABC)$.',
      '$MN = \\frac{2}{3} EF = \\frac{AC}{3} = \\frac{AB\\sqrt{2}}{3}$, iar $MNPQ$ este pătrat. $\\mathcal{A}_{MNP} = \\frac{MN^2}{2} = \\frac{AB^2}{9}$, deci raportul este $\\frac{1}{9}$.',
      `$EF = ${surd(3 * k, 1, 2)}${cm}$, $MN = ${surd(2 * k, 1, 2)}${cm}$, $EM = \\frac{VE}{3} = ${surd(k, 1, 3)}${cm}$. Suma este $4(EF + MN + EM) = ${sum}${cm}$.`,
    ])),
    verify: () => parallel(M, N, at.A, at.C) && close(M[2], N[2]) && close(N[2], P[2]) && close(triangle(M, N, P) / (l * l), 1 / 9) &&
      close(ring([E, F, G, H]) + ring([M, N, P, Q]) + dist(E, M) + dist(F, N) + dist(G, P) + dist(H, Q), 20 * k * Math.SQRT2 + 4 * k * Math.sqrt(3)),
    fig: solid(verts, PYR4, 170),
  }
}

/** Cuboids whose diagonals AC and B'O come out whole: [AB, BC, AA', B'O]. */
const CENTROID_BOXES: [number, number, number, number][] = []
for (let a = 6; a <= 48; a++) for (let b = 6; b < a; b++) {
  const d = Math.sqrt(a * a + b * b)
  if (!Number.isInteger(d) || d % 2) continue
  for (let c = 4; c <= 45; c++) {
    const m = Math.sqrt(c * c + (d / 2) ** 2)
    if (Number.isInteger(m)) CENTROID_BOXES.push([a, b, c, m])
  }
}

/** p. 137, Testul 2, 1: parallel planes in a cuboid and the centroid of AB'C. */
export function cmEvalCuboidCentroid(rng: Rng): Made {
  const [p, q, c, m] = pick(rng, CENTROID_BOXES)
  const [a, b] = rng() < 0.5 ? [p, q] : [q, p]
  const at = box(a, b, c)
  const O = midp(at.A, at.C), O1 = midp(at["A'"], at["C'"])
  // G on B'O and on BD', two thirds of the way from B'
  const G: P3 = [0, 1, 2].map((i) => at["B'"][i] + (2 / 3) * (O[i] - at["B'"][i])) as P3
  return {
    text: lines(
      `În figura alăturată este reprezentat un paralelipiped dreptunghic $ABCDA'B'C'D'$ cu $AB = ${a}$ cm, $BC = ${b}$ cm și $AA' = ${c}$ cm. Punctele $O$ și $O'$ sunt centrele bazelor $ABCD$, respectiv $A'B'C'D'$.`,
      ...items([
        "Demonstrați că $A'C' \\parallel (AB'C)$.",
        "Demonstrați că $(A'C'D) \\parallel (AB'C)$.",
        "Arătați că $O'D \\parallel B'O$.",
        "Dacă $B'O \\cap BD' = \\{G\\}$, calculați $\\frac{B'G}{GO}$ și lungimea segmentului $B'G$.",
        "Arătați că punctul $G$ este centrul de greutate al triunghiului $AB'C$.",
      ])),
    solution: lines(...items([
      "$AA'C'C$ este dreptunghi, deci $A'C' \\parallel AC \\subset (AB'C)$.",
      "$A'C' \\parallel AC$ și $A'D \\parallel B'C$: două drepte concurente dintr-un plan sunt paralele cu celălalt plan, deci planele sunt paralele.",
      "$OD \\parallel O'B'$ și $OD = O'B'$, deci $ODO'B'$ este paralelogram și $O'D \\parallel B'O$.",
      `În planul $(BDD')$, triunghiurile $BGO$ și $D'GB'$ sunt asemenea: $\\frac{B'G}{GO} = \\frac{B'D'}{BO} = 2$. Cum $BO = \\frac{BD}{2} = ${frac(Math.round(Math.sqrt(a * a + b * b)), 2)}${cm}$, avem $B'O = \\sqrt{BB'^2 + BO^2} = ${m}${cm}$, deci $B'G = \\frac{2}{3} \\cdot ${m} = ${frac(2 * m, 3)}${cm}$.`,
      "$B'O$ este mediană în triunghiul $AB'C$ (căci $O$ este mijlocul lui $AC$), iar $B'G = \\frac{2}{3} B'O$, deci $G$ este centrul de greutate.",
    ])),
    verify: () => parallel(O1, at.D, at["B'"], O) && parallelLP(at["A'"], at.D, at.A, at["B'"], at.C) &&
      norm(cross(sub(G, at.B), sub(at["D'"], at.B))) < 1e-6 * a * b * c && close(dist(at["B'"], G), (2 * m) / 3) && close(dist(at["B'"], G), 2 * dist(G, O)),
    fig: solid(at, BOX, 150),
  }
}

/** Cone radius and generatrix with a whole angle of the net: [R, G]. */
const NETS: [number, number][] = []
for (let R = 2; R <= 24; R++) for (let G = R + 2; G <= 40; G += 1) if ((360 * R) % G === 0 && G % 2 === 0 && R % 2 === 0 && G <= 5 * R) NETS.push([R, G])

/** p. 137, Testul 2, 2: a truncated cone cut through the middle of the generatrix. */
export function cmEvalConeFrustum(rng: Rng): Made {
  const [R, G] = pick(rng, NETS)
  const H = Math.sqrt(G * G - R * R)
  const angle = (360 * R) / G
  const A: P3 = [-R, 0, 0], B: P3 = [R, 0, 0], V: P3 = [0, 0, H]
  const A1 = midp(V, A), B1 = midp(V, B)
  return {
    text: lines(
      `În figura alăturată este reprezentat un trunchi de con circular drept care provine din conul circular drept de vârf $V$. Raza bazei conului este $R = ${R}$ cm, $VA = ${G}$ cm, iar planul bazei mici a trunchiului trece prin mijlocul unei generatoare a conului.`,
      ...items([
        'Aflați lungimea generatoarei trunchiului de con.',
        'Aflați lungimea razei bazei mici a trunchiului de con.',
        "Demonstrați că $A'B' \\parallel AB$.",
        'Determinați măsura unghiului desfășurării laterale a conului din care provine trunchiul.',
      ])),
    solution: lines(...items([
      `$A'$ este mijlocul lui $VA$, deci $g = AA' = \\frac{VA}{2} = ${G / 2}${cm}$.`,
      `Secțiunea este paralelă cu baza, deci $\\frac{r}{R} = \\frac{VA'}{VA} = \\frac{1}{2}$ și $r = ${R / 2}${cm}$.`,
      "$A'B'$ este linie mijlocie în triunghiul $VAB$, deci $A'B' \\parallel AB$.",
      `$\\alpha = \\frac{360^\\circ \\cdot R}{G} = \\frac{360^\\circ \\cdot ${R}}{${G}} = ${angle}^\\circ$.`,
    ])),
    verify: () => close(dist(A, A1), G / 2) && close(dist(A1, B1) / 2, R / 2) && parallel(A1, B1, A, B) &&
      // the arc of the net is the circle of the base
      close((angle / 360) * 2 * Math.PI * dist(V, A), 2 * Math.PI * R),
    fig: roundSection(R, R / 2, H / 2, 'cut'),
  }
}

// ================= Test, p. 138 =================

/** The number of vertices, edges and faces of a solid with n-gon bases, counted from its faces. */
function counts(kind: 'prism' | 'pyramid' | 'trunk', n: number) {
  const low = Array.from({ length: n }, (_, i) => `a${i}`), high = Array.from({ length: n }, (_, i) => `b${i}`)
  const next = (i: number) => (i + 1) % n
  const faces: string[][] = kind === 'pyramid'
    ? [low, ...low.map((v, i) => [v, low[next(i)], 'v'])]
    : [low, high, ...low.map((v, i) => [v, low[next(i)], high[next(i)], high[i]])]
  const vertices = new Set(faces.flat()).size
  const edges = new Set(faces.flatMap((f) => f.map((v, i) => [v, f[(i + 1) % f.length]].sort().join('-')))).size
  return { vertices, edges, faces: faces.length, lateral: faces.length - (kind === 'pyramid' ? 1 : 2), sideEdges: n }
}

const BASE_ADJ: Record<number, string> = { 3: 'triunghiulară', 4: 'patrulateră', 5: 'pentagonală', 6: 'hexagonală', 8: 'octogonală' }
const GEN_ADJ: Record<number, string> = { 3: 'triunghiulare', 4: 'patrulatere', 5: 'pentagonale', 6: 'hexagonale', 8: 'octogonale' }

interface Count { q: string; ans: number; check: () => boolean }
function countQuestion(rng: Rng): Count {
  const kind = pick(rng, ['prism', 'pyramid', 'trunk'] as const)
  const n = pick(rng, [3, 4, 5, 6, 8])
  const what = pick(rng, ['vertices', 'edges', 'faces', 'lateral', 'sideEdges'] as const)
  const solidName = kind === 'prism' ? `unei prisme ${GEN_ADJ[n]}` : kind === 'pyramid' ? `unei piramide ${GEN_ADJ[n]}` : `unui trunchi de piramidă ${BASE_ADJ[n]}`
  const label = {
    vertices: 'Numărul tuturor vârfurilor', edges: 'Numărul tuturor muchiilor', faces: 'Numărul tuturor fețelor',
    lateral: 'Numărul fețelor laterale ale', sideEdges: 'Numărul muchiilor laterale ale',
  }[what]
  const value = { vertices: kind === 'pyramid' ? n + 1 : 2 * n, edges: kind === 'pyramid' ? 2 * n : 3 * n, faces: kind === 'pyramid' ? n + 1 : n + 2, lateral: n, sideEdges: n }[what]
  return { q: `${label} ${solidName}`, ans: value, check: () => counts(kind, n)[what] === value }
}
function countQuestions(rng: Rng, n: number): Count[] {
  const out: Count[] = []
  while (out.length < n) {
    const c = countQuestion(rng)
    if (!out.some((o) => o.q === c.q)) out.push(c)
  }
  return out
}

/** p. 138, Testul 3, 1: fill in the number of vertices, edges, faces. */
export function cmEvalFill(rng: Rng): Made {
  const list = countQuestions(rng, 4)
  return {
    text: lines('Completați spațiile libere pentru a obține enunțuri corecte.', ...items(list.map((c) => `${c.q} este ....... .`))),
    solution: lines(...items(list.map((c) => `$${c.ans}$`))),
    verify: () => list.every((c) => c.check()),
    noFig: true,
  }
}

/** p. 138, Testul 4, 1: the same, as multiple choice. */
export function cmEvalChoice(rng: Rng): Made {
  const list = countQuestions(rng, 4).map((c) => {
    const others = some(rng, [3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 18, 24].filter((v) => v !== c.ans), 4)
    const options = shuffle(rng, [c.ans, ...others])
    return { ...c, options, right: 'ABCDE'[options.indexOf(c.ans)] }
  })
  return {
    text: lines('Încercuiți singurul răspuns corect.', ...items(list.map((c) => `${c.q} este: ${c.options.map((o, i) => `${'ABCDE'[i]}) $${o}$`).join('; ')}.`))),
    solution: lines(...items(list.map((c) => `${c.right}) $${c.ans}$`))),
    verify: () => list.every((c) => c.check() && c.options.filter((o) => o === c.ans).length === 1),
    noFig: true,
  }
}

/** Trunks with whole VA = l·a/(a − b): [a, b, l, VA]. */
const TRUNKS: [number, number, number, number][] = []
for (let a = 4; a <= 24; a++) for (let b = 2; b <= a - 2; b += 1) for (let l = 2; l <= 18; l++) {
  const v = (l * a) / (a - b)
  // the lateral edge is long enough for the pyramid to stand: VA > a/√3
  if (Number.isInteger(v) && v <= 40 && v * v * 3 > a * a * 1.2) TRUNKS.push([a, b, l, v])
}

/** A regular triangular trunk with the bases a and b and the lateral edge l, in coordinates, with the apex. */
function trunk(a: number, b: number, l: number) {
  const R = a / Math.sqrt(3), r = b / Math.sqrt(3)
  const h = Math.sqrt(l * l - (R - r) ** 2)
  const at = (rad: number, z: number) => [90, 210, 330].map((d) => [rad * Math.cos((d * Math.PI) / 180), rad * Math.sin((d * Math.PI) / 180), z] as P3)
  const low = at(R, 0), high = at(r, h)
  const V: P3 = [0, 0, (h * R) / (R - r)]
  return { low, high, V }
}

/** p. 138, Testul 3, 3: the sum of the edges of a trunk and the lateral edge of its pyramid. */
export function cmEvalTrunkEdges(rng: Rng): Made {
  const [a, b, l, v] = pick(rng, TRUNKS)
  const t = trunk(a, b, l)
  return {
    text: lines(
      `Un trunchi de piramidă triunghiulară $ABCA'B'C'$ are fețele laterale trapeze isoscele congruente, $AB = ${a}$ cm și $A'B' = ${b}$ cm, iar $AA' = ${l}$ cm.`,
      ...items(['Calculați suma lungimilor muchiilor trunchiului de piramidă.', 'Calculați lungimea muchiei laterale a piramidei din care provine trunchiul.'])),
    solution: lines(
      `a) $3 \\cdot ${a} + 3 \\cdot ${b} + 3 \\cdot ${l} = ${3 * (a + b + l)}${cm}$`,
      `b) $\\frac{VA'}{VA} = \\frac{A'B'}{AB}$, deci $\\frac{VA - ${l}}{VA} = ${frac(b, a)}$, de unde $VA = ${v}${cm}$.`),
    verify: () => close(dist(t.low[0], t.high[0]), l) && close(dist(t.V, t.low[0]), v) && close(3 * (dist(t.low[0], t.low[1]) + dist(t.high[0], t.high[1]) + l), 3 * (a + b + l)),
    noFig: true,
  }
}

/** p. 138, Testul 4, 3: perimeter, area of the small base, edge of the big pyramid. */
export function cmEvalTrunkRegular(rng: Rng): Made {
  const [a, b, l, v] = pick(rng, TRUNKS)
  const t = trunk(a, b, l)
  return {
    text: lines(
      `În trunchiul de piramidă triunghiulară regulată $ABCA'B'C'$ se cunosc $AB = ${a}$ cm, $A'B' = ${b}$ cm și $AA' = ${l}$ cm. Calculați:`,
      ...items(['perimetrul bazei mari;', 'aria bazei mici;', 'lungimea muchiei $VA$, unde $V$ este vârful piramidei din care provine trunchiul.'])),
    solution: lines(
      `a) $\\mathcal{P}_{ABC} = 3 \\cdot ${a} = ${3 * a}${cm}$`,
      `b) $\\mathcal{A}_{A'B'C'} = \\frac{A'B'^2 \\sqrt{3}}{4} = ${surd(b * b, 4, 3)}${cm2}$`,
      `c) $\\frac{VA - AA'}{VA} = \\frac{A'B'}{AB}$, deci $VA = \\frac{AB \\cdot AA'}{AB - A'B'} = \\frac{${a} \\cdot ${l}}{${a} - ${b}} = ${v}${cm}$`),
    verify: () => close(triangle(t.high[0], t.high[1], t.high[2]), (b * b * Math.sqrt(3)) / 4) && close(dist(t.V, t.low[1]), v),
    noFig: true,
  }
}

/** Half side s, apothem m, lateral edge e: right triangles with even hypotenuse, legs in either order. */
const HALVES: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [10, 24, 26], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [15, 20, 25], [20, 21, 29]]
  .flatMap(([x, y, z]) => (z % 2 ? [[2 * x, 2 * y, 2 * z], [2 * y, 2 * x, 2 * z]] : [[x, y, z], [y, x, z]]))
  // the lateral edge longer than the half diagonal, so that the pyramid stands
  .filter(([s, , e]) => e * e > 2 * s * s * 1.1) as [number, number, number][]

/** p. 138, Testul 3, 4: midpoints in a regular square pyramid. */
export function cmEvalPyramidMidlines(rng: Rng): Made {
  const [s, m, e] = pick(rng, HALVES)
  const a = 2 * s
  const at = pyr4(a, Math.sqrt(e * e - 2 * s * s))
  const M = midp(at.A, at.B), N = midp(at.V, at.B), P = midp(at.B, at.C)
  const truth = rng() < 0.6
  const [x, y] = truth ? ['A', 'C'] : ['B', 'D']
  return {
    text: lines(
      `Fie piramida patrulateră regulată $VABCD$ cu $AB = ${a}$ cm și $VA = ${e}$ cm. Notăm cu $M$, $N$ și $P$ mijloacele muchiilor $AB$, $VB$, respectiv $BC$.`,
      ...items([
        'Calculați aria triunghiului $VAB$.',
        `Este adevărată afirmația „$(V${x}${y}) \\parallel (MNP)$”? Justificați.`,
        'Calculați perimetrul triunghiului $MNP$.',
      ])),
    solution: lines(
      `a) Apotema: $VM = \\sqrt{VA^2 - AM^2} = \\sqrt{${e}^2 - ${s}^2} = ${m}${cm}$, deci $\\mathcal{A}_{VAB} = \\frac{AB \\cdot VM}{2} = ${s * m}${cm2}$.`,
      truth
        ? 'b) Da: $MN \\parallel VA$ și $MP \\parallel AC$ (linii mijlocii), deci $(MNP) \\parallel (VAC)$.'
        : 'b) Nu: $MN \\parallel VA$, $MP \\parallel AC$, deci $(MNP) \\parallel (VAC)$, iar planele $(VAC)$ și $(VBD)$ se intersectează.',
      `c) $MN = NP = \\frac{VA}{2} = ${e / 2}${cm}$, $MP = \\frac{AC}{2} = ${surd(s, 1, 2)}${cm}$, deci $\\mathcal{P}_{MNP} = ${plus(String(e), surd(s, 1, 2))}${cm}$.`),
    verify: () => close(triangle(at.V, at.A, at.B), s * m) && close(dist(M, N) + dist(N, P) + dist(P, M), e + s * Math.SQRT2) &&
      (parallelLP(M, N, at.V, at[x], at[y]) && parallelLP(M, P, at.V, at[x], at[y])) === truth,
    noFig: true,
  }
}

/** p. 138, Testul 4, 4: the square inscribed in the base of a cylinder, moved along the generators. */
export function cmEvalCylinderSquare(rng: Rng): Made {
  const R = int(rng, 2, 15), H = int(rng, 3, 20)
  const at: Record<string, P3> = { A: [R, 0, 0], B: [0, R, 0], C: [-R, 0, 0], D: [0, -R, 0] }
  for (const n of ['A', 'B', 'C', 'D']) at[`${n}'`] = [at[n][0], at[n][1], H]
  const pool: [string, string, string, string, number][] = [
    ['A', 'B', "A'", "D'", 90], ['A', 'B', "B'", "C'", 90], ['A', 'B', "C'", "D'", 0], ['A', 'D', "B'", "C'", 0],
  ]
  const diag: [string, string, string, string, number][] = [
    ['A', 'C', "A'", "D'", 45], ['A', 'C', "A'", "B'", 45], ['B', 'D', "A'", "D'", 45], ['A', 'C', "B'", "D'", 90], ['B', 'D', "A'", "C'", 90], ['A', 'C', "A'", "C'", 0],
  ]
  const one = pick(rng, pool), two = pick(rng, diag)
  const ask = ([a, b, c, d]: [string, string, string, string, number]) => `$\\sphericalangle(${a}${b}, ${c}${d})$.`
  return {
    text: lines(
      `Generatoarele $AA'$, $BB'$, $CC'$, $DD'$ ale unui cilindru circular drept sunt astfel încât $ABCD$ este un pătrat înscris în baza $\\mathcal{D}(O, R)$ a cilindrului, cu $R = ${R}$ cm și $AA' = ${H}$ cm.`,
      ...items(["Arătați că $A'B'C'D'$ este pătrat și calculați $A'B'$.", `Calculați ${ask(one)}`, `Calculați ${ask(two)}`])),
    solution: lines(
      `a) $AA' \\parallel BB'$ și $AA' = BB'$, deci $ABB'A'$ este paralelogram și $A'B' \\parallel AB$, $A'B' = AB$ (analog pentru celelalte laturi). Deci $A'B'C'D'$ este pătrat, cu $A'B' = R\\sqrt{2} = ${surd(R, 1, 2)}${cm}$.`,
      `b) $${one[2]}${one[3]}$ este paralelă cu $${one[2][0]}${one[3][0]}$, deci unghiul cerut este cel dintre $${one[0]}${one[1]}$ și $${one[2][0]}${one[3][0]}$: $${one[4]}^\\circ$.`,
      `c) $${two[2]}${two[3]}$ este paralelă cu $${two[2][0]}${two[3][0]}$, deci unghiul cerut este cel dintre $${two[0]}${two[1]}$ și $${two[2][0]}${two[3][0]}$: $${two[4]}^\\circ$.`),
    verify: () => close(dist(at["A'"], at["B'"]), R * Math.SQRT2) && [one, two].every(([a, b, c, d, v]) => Math.abs(lineAngle(at[a], at[b], at[c], at[d]) - v) < 1e-4),
    noFig: true,
  }
}

// ================= Fișa G1, pp. 117–118 =================

interface Blank { s: string; ans: string; ok: () => boolean }
const fillForm = (list: Blank[]): Made => ({
  text: lines('Completați spațiile libere pentru a obține enunțuri corecte.', ...items(list.map((b) => b.s))),
  solution: lines(...items(list.map((b) => b.ans))),
  verify: () => list.every((b) => b.ok()),
  noFig: true,
})

const P0: P3 = [0, 0, 0], P1: P3 = [4, 0, 0], P2: P3 = [1, 3, 0], P4: P3 = [1, 1, 5]

/** p. 117, 1: fill in (points, pyramid, prism, cone). */
export function cmSheetFillOne(rng: Rng): Made {
  const n = pick(rng, [3, 4, 5, 6, 8]), k = pick(rng, [3, 4, 5, 6, 8])
  const polygon: Record<number, string> = { 3: 'triunghi', 4: 'patrulater', 5: 'pentagon', 6: 'hexagon', 8: 'octogon' }
  const pool: Blank[] = [
    { s: 'Patru puncte nesituate în același plan se numesc puncte ....... .', ans: 'necoplanare', ok: () => !onPlane(P4, P0, P1, P2) },
    { s: `Piramida ${BASE_ADJ[n]} are ....... fețe.`, ans: `$${n + 1}$`, ok: () => counts('pyramid', n).faces === n + 1 },
    { s: `O prismă dreaptă cu baza ${polygon[k]} se numește prismă ....... .`, ans: BASE_ADJ[k], ok: () => counts('prism', k).lateral === k },
    { s: 'Baza unui con circular drept este un ....... .', ans: 'disc', ok: () => true },
    { s: 'Trei puncte necoliniare determină un singur ....... .', ans: 'plan', ok: () => norm(normal(P0, P1, P2)) > 0 },
    { s: 'Două drepte care nu sunt conținute în același plan se numesc drepte ....... .', ans: 'necoplanare', ok: () => !onPlane(P4, P0, P1, P2) },
    { s: `Tetraedrul are ....... muchii.`, ans: '$6$', ok: () => counts('pyramid', 3).edges === 6 },
    { s: 'Fețele laterale ale unei prisme drepte sunt ....... .', ans: 'dreptunghiuri', ok: () => dot(sub(P1, P0), [0, 0, 5]) === 0 },
  ]
  return fillForm(some(rng, pool, 4))
}

interface Claim { s: string; t: boolean; ok: () => boolean }
const truthForm = (list: Claim[]): Made => ({
  text: lines('Pentru fiecare dintre enunțurile următoare, încercuiți litera A dacă enunțul este adevărat sau litera F în caz contrar.', ...items(list.map((c) => `${c.s} (A / F)`))),
  solution: lines(...items(list.map((c) => (c.t ? 'A' : 'F')))),
  verify: () => list.every((c) => c.ok() === c.t),
  noFig: true,
})

/** points on a circle of radius 3, at height z */
const rim = (deg: number, z: number, r = 3): P3 => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180), z]

/** p. 117, 2: true or false (points, cylinder, cuboid). */
export function cmSheetTruthOne(rng: Rng): Made {
  const collinear = (a: P3, b: P3, c: P3) => norm(normal(a, b, c)) < 1e-9
  const cube = box(3, 4, 5)
  const tet = tetra(6, ['a', 'b', 'c', 'd'])
  const rightAt = (a: string, b: string, c: string) => close(dot(sub(cube[a], cube[b]), sub(cube[c], cube[b])), 0)
  const pool: Claim[] = [
    { s: 'Trei puncte necoliniare determină un plan.', t: true, ok: () => norm(normal(P0, P1, P2)) > 0 },
    { s: 'Oricare două puncte sunt coliniare.', t: true, ok: () => collinear(P0, P4, P4) },
    { s: 'Oricare trei puncte sunt coliniare.', t: false, ok: () => collinear(P0, P1, P2) },
    { s: 'Oricare patru puncte sunt coplanare.', t: false, ok: () => onPlane(P4, P0, P1, P2) },
    { s: 'Oricare trei puncte sunt coplanare.', t: true, ok: () => onPlane(P4, P0, P1, P4) },
    { s: 'Oricare două generatoare ale unui cilindru circular drept sunt paralele.', t: true, ok: () => parallel(rim(10, 0), rim(10, 5), rim(130, 0), rim(130, 5)) },
    { s: 'Oricare două generatoare ale unui con circular drept sunt paralele.', t: false, ok: () => parallel(rim(10, 0), [0, 0, 5], rim(130, 0), [0, 0, 5]) },
    { s: 'Toate fețele unui paralelipiped dreptunghic sunt dreptunghiuri.', t: true, ok: () => rightAt('A', 'B', 'C') && rightAt('A', 'B', "B'") && rightAt('C', 'B', "B'") },
    { s: 'Toate fețele unui paralelipiped dreptunghic sunt pătrate.', t: false, ok: () => close(dist(cube.A, cube.B), dist(cube.B, cube.C)) },
    { s: 'Toate fețele unui tetraedru regulat sunt triunghiuri echilaterale.', t: true, ok: () => ['ab', 'ac', 'ad', 'bc', 'bd', 'cd'].every(([p, q]) => close(dist(tet[p], tet[q]), 6)) },
    { s: 'O dreaptă și un punct care nu îi aparține determină un plan.', t: true, ok: () => !collinear(P0, P1, P4) },
    { s: 'Două drepte paralele distincte determină un plan.', t: true, ok: () => onPlane([5, 3, 0], P0, P1, P2) },
  ]
  return truthForm(some(rng, pool, 4))
}

/** p. 117, 3: multiple choice (points, tetrahedron, plane, cone). */
export function cmSheetChoiceOne(rng: Rng): Made {
  const n = pick(rng, [3, 4, 5, 6])
  const lines3 = new Set(['ab', 'ac', 'bc']).size
  interface Q { s: string; options: string[]; right: number; ok: () => boolean }
  const num = (s: string, ans: number, others: number[], ok: () => boolean): Q => {
    const options = shuffle(rng, [ans, ...others]).map((v) => `$${v}$`)
    return { s, options, right: options.indexOf(`$${ans}$`), ok }
  }
  const words = (s: string, ans: string, others: string[], ok: () => boolean): Q => {
    const options = shuffle(rng, [ans, ...others])
    return { s, options, right: options.indexOf(ans), ok }
  }
  const pool: Q[] = [
    num('Numărul dreptelor determinate de trei puncte necoliniare este:', 3, [1, 2, 4], () => lines3 === 3),
    num('Numărul fețelor unui tetraedru este:', 4, [1, 2, 3], () => counts('pyramid', 3).faces === 4),
    num(`Numărul muchiilor unei piramide ${GEN_ADJ[n]} este:`, 2 * n, [n, n + 1, 3 * n], () => counts('pyramid', n).edges === 2 * n),
    words('Un plan este unic determinat de:', 'două drepte paralele distincte', ['o dreaptă', 'două puncte', 'patru puncte coliniare'], () => onPlane([5, 3, 0], P0, P1, P2)),
    words('Un plan este unic determinat de:', 'două drepte concurente', ['o dreaptă', 'două puncte', 'trei puncte coliniare'], () => norm(normal(P0, P1, P2)) > 0),
    words('Două generatoare oarecare ale unui con circular drept sunt:', 'concurente', ['paralele', 'necoplanare', 'de lungimi diferite'],
      () => close(dist([0, 0, 5], rim(20, 0)), dist([0, 0, 5], rim(200, 0)))),
    words('Două generatoare oarecare ale unui cilindru circular drept sunt:', 'paralele', ['concurente', 'necoplanare', 'de lungimi diferite'],
      () => parallel(rim(20, 0), rim(20, 4), rim(200, 0), rim(200, 4))),
  ]
  const list: Q[] = []
  for (const q of shuffle(rng, pool)) if (list.length < 4 && !list.some((o) => o.s === q.s)) list.push(q)
  return {
    text: lines('Încercuiți continuarea corectă a fiecărui enunț (o singură variantă este corectă).', ...items(list.map((q) => `${q.s} ${q.options.map((o, i) => `${'ABCD'[i]}) ${o}`).join('; ')}.`))),
    solution: lines(...items(list.map((q) => `${'ABCD'[q.right]}) ${q.options[q.right]}`))),
    verify: () => list.every((q) => q.ok() && q.right >= 0),
    noFig: true,
  }
}

/** p. 118, 4: a pyramid, its lateral faces and its net. */
export function cmSheetPyramidNet(rng: Rng): Made {
  const n = pick(rng, [3, 4, 5, 6])
  const v = pick(rng, ['V', 'S', 'P'])
  const base = pick(rng, ['ABCDEF', 'MNQRST', 'EFGHIJ']).slice(0, n).split('')
  const faces = base.map((p, i) => `${v}${p}${base[(i + 1) % n]}`)
  const polygon = ['triunghi', 'patrulater', 'pentagon', 'hexagon'][n - 3]
  return {
    text: lines(`Desenați o piramidă ${BASE_ADJ[n]} $${v}${base.join('')}$ cu baza $${base.join('')}$.`, ...items([
      'Numiți fețele laterale ale piramidei.',
      `Reprezentați o desfășurare plană a piramidei $${v}${base.join('')}$.`,
      'Precizați numărul de muchii ale piramidei.',
    ])),
    solution: lines(
      `a) ${faces.map((f) => `$${f}$`).join(', ')}.`,
      `b) De exemplu: ${polygon}ul $${base.join('')}$ și, pe fiecare latură a lui, câte un triunghi în exterior (${n} triunghiuri, vârful $${v}$ apare de ${n} ori).`,
      `c) $${2 * n}$ muchii: $${n}$ ale bazei și $${n}$ laterale.`),
    verify: () => counts('pyramid', n).edges === 2 * n && counts('pyramid', n).lateral === faces.length && new Set(faces).size === n,
    noFig: true,
  }
}

/** Side and height with h = (p/q)·side whole: [side, p, q]. */
const RATIOS: [number, number, number][] = []
for (const [p, q] of [[3, 4], [1, 2], [3, 2], [2, 3], [5, 4], [5, 6], [4, 3]]) for (let a = 4; a <= 24; a += 2) if ((a * p) % q === 0) RATIOS.push([a, p, q])

/** p. 118, 5: the regular triangular prism and the cylinder around it. */
export function cmSheetPrismCylinder(rng: Rng): Made {
  const [a, p, q] = pick(rng, RATIOS)
  const h = (a * p) / q
  const y = (a * Math.sqrt(3)) / 2
  const A: P3 = [0, 0, 0], B: P3 = [a, 0, 0], C: P3 = [a / 2, y, 0], A1: P3 = [0, 0, h], B1: P3 = [a, 0, h], C1: P3 = [a / 2, y, h]
  const O: P3 = [a / 2, y / 3, 0]
  const lat = 3 * a * h
  return {
    text: lines(
      `Desenați o prismă triunghiulară $ABCA'B'C'$ cu baza $ABC$ triunghi echilateral și fețele laterale dreptunghiuri. Se știe că $AB = ${a}$ cm și $AA' = ${frac(p, q)} AB$.`,
      ...items([
        'Calculați aria bazei $ABC$.',
        'Calculați suma ariilor tuturor fețelor prismei.',
        'Dați două exemple de perechi de muchii necoplanare ale prismei.',
        "Un cilindru circular drept are generatoarea egală cu $AA'$, iar punctele $A$, $B$, $C$ se află pe cercul uneia dintre bazele sale. Calculați aria bazei cilindrului.",
      ])),
    solution: lines(
      `a) $\\mathcal{A} = \\frac{AB^2\\sqrt{3}}{4} = ${surd(a * a, 4, 3)}${cm2}$`,
      `b) $AA' = ${frac(p, q)} \\cdot ${a} = ${h}${cm}$. Suma este $2 \\cdot ${surd(a * a, 4, 3)} + 3 \\cdot ${a} \\cdot ${h} = ${plus(surd(a * a, 2, 3), String(lat))}${cm2}$.`,
      "c) De exemplu $AB$ și $CC'$; $BC$ și $AA'$.",
      `d) Raza este raza cercului circumscris triunghiului $ABC$: $R = \\frac{AB\\sqrt{3}}{3} = ${surd(a, 3, 3)}${cm}$, deci $\\mathcal{A} = \\pi R^2 = ${frac(a * a, 3)}\\pi${cm2}$.`),
    verify: () => close(2 * triangle(A, B, C) + 3 * dist(A, B) * dist(A, A1), (a * a * Math.sqrt(3)) / 2 + lat) &&
      !onPlane(C1, A, B, C) && !onPlane(A1, B, C, B1) && close(dist(O, A), dist(O, C)) && close(dist(O, A) ** 2, (a * a) / 3) && close(dist(B1, C1), a),
    noFig: true,
  }
}

// ================= Fișa G2, pp. 139–140 =================

/** p. 139, 1: fill in (planes, trunks). */
export function cmSheetFillTwo(rng: Rng): Made {
  const n = pick(rng, [3, 4, 5, 6, 8])
  const up: P3 = [1, 0, 4], up2: P3 = [5, 0, 4]
  const pool: Blank[] = [
    { s: 'Două plane distincte care au o dreaptă comună se numesc plane ....... .', ans: 'secante', ok: () => !parallelLP(P0, P2, P0, P1, P4) },
    { s: 'Două plane care nu au niciun punct comun se numesc plane ....... .', ans: 'paralele', ok: () => parallelLP(up, up2, P0, P1, P2) },
    { s: `Bazele unui trunchi de piramidă ${BASE_ADJ[n]} se află în plane ....... .`, ans: 'paralele', ok: () => counts('trunk', n).faces === n + 2 },
    { s: 'Prin secționarea unui con circular drept cu un plan paralel cu baza se obțin un ....... și un ....... .', ans: 'con (mai mic) și trunchi de con', ok: () => true },
    { s: `Prin secționarea unei piramide ${GEN_ADJ[n]} cu un plan paralel cu baza se obțin o ....... și un ....... .`, ans: 'piramidă (mai mică) și trunchi de piramidă', ok: () => true },
    { s: `Fețele laterale ale unui trunchi de piramidă ${BASE_ADJ[n]} sunt ....... .`, ans: 'trapeze', ok: () => parallel(P0, P1, up, up2) },
    { s: 'Dacă o dreaptă nu are niciun punct comun cu un plan, ea este ....... cu planul.', ans: 'paralelă', ok: () => parallelLP(up, up2, P0, P1, P2) && !onPlane(up, P0, P1, P2) },
  ]
  return fillForm(some(rng, pool, 4))
}

/** p. 139, 2: true or false (parallel planes, trunks). */
export function cmSheetTruthTwo(rng: Rng): Made {
  // a square trunk with the bases 6 and 2, height 4
  const low: P3[] = [[0, 0, 0], [6, 0, 0], [6, 6, 0], [0, 6, 0]]
  const high: P3[] = [[2, 2, 4], [4, 2, 4], [4, 4, 4], [2, 4, 4]]
  const apex: P3 = [3, 3, 6]
  const through = (i: number, p: P3) => norm(normal(low[i], high[i], p)) < 1e-9
  const pool: Claim[] = [
    { s: 'Dacă două plane sunt paralele, atunci orice dreaptă conținută într-unul dintre plane este paralelă cu celălalt plan.', t: true,
      ok: () => high.every((p) => parallelLP(high[0], p, low[0], low[1], low[2]) && !onPlane(p, low[0], low[1], low[2])) },
    { s: 'O prismă dreaptă care are baza un poligon regulat se numește tetraedru regulat.', t: false, ok: () => counts('prism', 3).faces === 4 },
    { s: 'Muchiile laterale ale unui trunchi de piramidă sunt concurente (prelungite).', t: true, ok: () => [0, 1, 2, 3].every((i) => through(i, apex)) },
    { s: 'Muchiile laterale ale unui trunchi de piramidă sunt paralele.', t: false, ok: () => parallel(low[0], high[0], low[1], high[1]) },
    { s: 'Generatoarele unui trunchi de con circular drept sunt congruente.', t: true, ok: () => close(dist(rim(10, 0, 5), rim(10, 4, 2)), dist(rim(200, 0, 5), rim(200, 4, 2))) },
    { s: 'Bazele unui trunchi de con circular drept sunt discuri cu raze egale.', t: false, ok: () => close(dist(rim(0, 0, 5), [0, 0, 0]), dist(rim(0, 4, 2), [0, 0, 4])) },
    { s: 'Dacă două drepte sunt paralele cu același plan, atunci ele sunt paralele între ele.', t: false, ok: () => parallel(high[0], high[1], high[0], high[3]) },
    { s: 'Dacă o dreaptă este paralelă cu o dreaptă dintr-un plan și nu este conținută în plan, atunci este paralelă cu planul.', t: true,
      ok: () => parallel(low[0], low[1], high[0], high[1]) && parallelLP(high[0], high[1], low[0], low[1], low[2]) },
    { s: 'Două plane paralele cu un al treilea plan sunt paralele între ele.', t: true, ok: () => parallelLP([0, 0, 2], [1, 3, 2], [0, 0, 7], [2, 0, 7], [0, 5, 7]) },
  ]
  return truthForm(some(rng, pool, 4))
}

/** p. 140, 4: the square on the base of the cone and the trunk it cuts. */
export function cmSheetConeSquare(rng: Rng): Made {
  const k = int(rng, 1, 4), t = int(rng, 2, 9), m = int(rng, 1, t - 1)
  const R = (k + 1) * m, r = k * m, VA = (k + 1) * t, VA1 = k * t
  const H = Math.sqrt(VA * VA - R * R)
  const V: P3 = [0, 0, H]
  const low = [0, 90, 180, 270].map((d) => rim(d, 0, R))
  const high = low.map((p) => [0, 1, 2].map((i) => p[i] + (V[i] - p[i]) / (k + 1)) as P3)
  const rel = `VA' = ${k === 1 ? '' : k}AA' = ${VA1}`
  return {
    text: lines(
      `Desenați un trunchi de con circular drept provenit din conul circular drept de vârf $V$. Segmentele $VA$, $VB$, $VC$, $VD$ sunt generatoare ale conului astfel încât $ABCD$ este pătrat, iar $A'$, $B'$, $C'$, $D'$ sunt intersecțiile lor cu baza mică a trunchiului. Raza bazei conului este $R = ${R}$ cm, iar $${rel}$ cm.`,
      ...items([
        'Calculați aria bazei conului.',
        'Determinați raza bazei mici a trunchiului de con.',
        "Arătați că $A'B' \\parallel AB$.",
        "Arătați că $ABCDA'B'C'D'$ este un trunchi de piramidă regulată.",
      ])),
    solution: lines(
      `a) $\\mathcal{A} = \\pi R^2 = ${R * R}\\pi${cm2}$`,
      `b) $AA' = ${t}${cm}$, deci $VA = ${VA1} + ${t} = ${VA}${cm}$ și $\\frac{r}{R} = \\frac{VA'}{VA} = ${frac(k, k + 1)}$, de unde $r = ${r}${cm}$.`,
      "c) Planul bazei mici este paralel cu planul bazei mari, iar $(VAB)$ le taie după drepte paralele: $A'B' \\parallel AB$.",
      "d) $VABCD$ este piramidă patrulateră regulată (baza pătrat, muchiile laterale egale cu generatoarea), iar $A'B'C'D'$ se află într-un plan paralel cu baza: $ABCDA'B'C'D'$ este trunchi de piramidă regulată."),
    verify: () => close(dist(high[0], V), VA1) && close(dist(high[0], low[0]), t) && close(dist(high[0], [0, 0, high[0][2]]), r) &&
      parallel(high[0], high[1], low[0], low[1]) && close(dist(low[0], low[1]), dist(low[1], low[2])) && close(dist(V, low[0]), dist(V, low[1])),
    noFig: true,
  }
}

const kind = (id: string, joins: string, forms: Partial<Kind8['forms']>): Kind8 =>
  ({ id: `viii-cm25-${id}`, label: '', topic: 'Geometrie', joins, forms: { 1: [], 2: [], 3: [], ...forms } })

export const KINDS: Kind8[] = [
  kind('points', 'viii-cm-points', { 1: [cmSheetFillOne, cmSheetTruthOne, cmSheetChoiceOne], 2: [cmEvalPrismElements, cmEvalTetraElements] }),
  kind('round', 'viii-round', { 2: [cmEvalConeStatements] }),
  kind('elements', 'viii-elements', { 1: [cmSheetPyramidNet], 2: [cmEvalNetPrism, cmEvalFill, cmEvalChoice] }),
  kind('prisms', 'viii-prisms', { 2: [cmSheetPrismCylinder] }),
  kind('parallel-lines', 'viii-cm-parallel-lines', { 2: [cmEvalCylinderSquare] }),
  kind('parallel-planes', 'viii-cm-parallel-planes', { 1: [cmSheetFillTwo, cmSheetTruthTwo], 2: [cmEvalPrismMidlines], 3: [cmEvalCentroids, cmEvalCuboidCentroid, cmEvalPyramidMidlines] }),
  kind('parallel-sections', 'viii-cm-parallel-sections', { 2: [cmEvalConeFrustum, cmEvalTrunkEdges, cmEvalTrunkRegular, cmSheetConeSquare] }),
]
