// Grade VIII geometry in space, fifth batch (28 November 2026): the lessons of chapter 5 of the workbook "cu puișorul"
// that the earlier batches had left without forms: 5.1 (points, lines, planes, pp. 56–57), 5.5 (relative positions of
// two lines, p. 62), 5.6 (the angle of two lines, pp. 63–64), 5.7 (a line parallel to a plane, pp. 64–65) and 5.8
// (parallel planes, pp. 65–66). Levels after the stars of the book. Own numbers and wording, worked solutions in
// Romanian; where there is something to compute, `verify` rebuilds the figure in coordinates.
import type { Made } from './generators'
import type { Form, Kind8 } from './alg8'
import { de, frac, gcd, int, pick, rightTriangle, rootParts, shuffle, surd, type Rng } from './tex'
import { solidSketch, spaceSketch } from './figures'
import { TETRA } from '../models/data/shapes'

const lines = (...l: (string | false)[]) => l.filter(Boolean).join('\n\n')
const show = (tex: string) => `$$${tex}$$`
const ABC = 'abcdefghij'
/** "a) …; b) …" */
const listed = (items: string[]) => items.map((t, i) => `${ABC[i]}) ${t}`).join('; ')
/** One paragraph for each answer. */
const answers = (items: string[]) => items.map((t, i) => `${ABC[i]}) ${t}`).join('\n\n')
const quote = (t: string) => `„${t}”`
/** √(n/d) simplified. */
const sqrtQ = (n: number, d = 1) => {
  const [k, m] = rootParts(n * d)
  return surd(k, d, m)
}
const angleOf = (a: string, b: string) => `m(\\angle(${a}, ${b}))`
/** The acute angle of two lines that make the angle d with each other, said as in class. */
const acute = (d: number) => (d <= 90 ? `$${d}^\\circ$` : `$180^\\circ - ${d}^\\circ = ${180 - d}^\\circ$`)

// ---------- coordinates, for the checks ----------
type P = [number, number, number]
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const mul = (a: P, k: number): P => [a[0] * k, a[1] * k, a[2] * k]
const mid = (a: P, b: P): P => mul(add(a, b), 0.5)
const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: P, b: P): P => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = (a: P) => Math.sqrt(dot(a, a))
const dist = (a: P, b: P) => len(sub(a, b))
const EPS = 1e-7
const parallel = (u: P, v: P) => len(cross(u, v)) < EPS * len(u) * len(v)
const coplanar = (a: P, b: P, c: P, d: P) =>
  Math.abs(dot(cross(sub(b, a), sub(c, a)), sub(d, a))) < EPS * Math.max(1, len(sub(b, a)) * len(sub(c, a)) * len(sub(d, a)))
/** The angle of two lines, in degrees, from 0 to 90. */
const lineAngle = (u: P, v: P) => (Math.atan2(len(cross(u, v)), Math.abs(dot(u, v))) * 180) / Math.PI
const rad = (d: number) => (d * Math.PI) / 180
const close = (a: number, b: number) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b))
type LP = 'in' | 'par' | 'sec'
/** A line AB and the plane PQR: included, parallel or secant. */
const linePlane = (a: P, b: P, p: P, q: P, r: P): LP => {
  const n = cross(sub(q, p), sub(r, p))
  if (Math.abs(dot(sub(b, a), n)) > EPS * len(sub(b, a)) * len(n)) return 'sec'
  return Math.abs(dot(sub(a, p), n)) < EPS * Math.max(1, len(sub(a, p))) * len(n) ? 'in' : 'par'
}
const planes = (a: P[], b: P[]): 'par' | 'sec' => (parallel(cross(sub(a[1], a[0]), sub(a[2], a[0])), cross(sub(b[1], b[0]), sub(b[2], b[0]))) ? 'par' : 'sec')
const pairsOf = <T,>(l: T[]) => l.flatMap((a, i) => l.slice(i + 1).map((b): [T, T] => [a, b]))
type Rel = 'par' | 'conc' | 'skew'
const relOf = (a: P, b: P, c: P, d: P): Rel => (!coplanar(a, b, c, d) ? 'skew' : parallel(sub(b, a), sub(d, c)) ? 'par' : 'conc')
const REL_WORD: Record<Rel, string> = { par: 'paralele', conc: 'concurente', skew: 'necoplanare' }

// ---------- figures (the ones read from the statement draw only one of two figures in different planes) ----------
/** A tetrahedron as drawn in the book: left, front, right on the base, the fourth vertex on top. */
const TET: P[] = [[0, 0.55, 0], [0.55, 0, 0], [1.15, 0.6, 0], [0.55, 0.4, 0.95]]
/** Names to points; `top` is the name drawn on top, the others go left, front, right. */
const tetPts = (names: string[], top: string): Record<string, P> => {
  const base = names.filter((n) => n !== top)
  return { [base[0]]: TET[0], [base[1]]: TET[1], [base[2]]: TET[2], [top]: TET[3] }
}
const tetFaces = (names: string[]) => TETRA(names[0], names[1], names[2], names[3])

// ================= 5.1: points, lines, planes =================

const AXIOMS: [string, boolean, string][] = [
  ['prin două puncte distincte trece o singură dreaptă', true, 'este axioma dreptei'],
  ['prin oricare două puncte distincte trec o infinitate de drepte', false, 'prin două puncte distincte trece o singură dreaptă'],
  ['printr-un punct trece o singură dreaptă', false, 'printr-un punct trec o infinitate de drepte'],
  ['trei puncte coliniare determină un plan', false, 'prin trei puncte coliniare trec o infinitate de plane: toate planele care conțin dreapta lor'],
  ['trei puncte necoliniare determină un plan', true, 'este axioma planului'],
  ['oricare patru puncte distincte determină un plan', false, 'patru puncte pot fi necoplanare, de exemplu vârfurile unui tetraedru'],
  ['printr-un punct exterior unei drepte trece o singură paralelă la ea', true, 'este axioma paralelelor'],
  ['există patru puncte necoplanare', true, 'de exemplu, vârfurile unui tetraedru'],
  ['există trei puncte necoplanare', false, 'prin oricare trei puncte trece cel puțin un plan, deci sunt coplanare'],
  ['dacă trei puncte sunt coplanare, atunci ele sunt coliniare', false, 'vârfurile unui triunghi sunt coplanare, dar nu sunt coliniare'],
  ['o dreaptă și un punct exterior ei determină un plan', true, 'punctul și două puncte ale dreptei sunt necoliniare și determină un plan'],
  ['două drepte concurente determină un plan', true, 'punctul comun și câte un alt punct de pe fiecare dreaptă sunt necoliniare'],
  ['două drepte paralele distincte determină un plan', true, 'prin definiție, dreptele paralele sunt coplanare, iar planul lor este unic'],
  ['două drepte care nu au puncte comune sunt paralele', false, "pot fi necoplanare, de exemplu muchiile $AB$ și $CC'$ ale cubului $ABCDA'B'C'D'$"],
  ['dacă două puncte ale unei drepte aparțin unui plan, atunci dreapta este inclusă în plan', true, 'este o proprietate de bază a planului'],
  ['două plane distincte care au un punct comun au în comun o dreaptă', true, 'intersecția a două plane secante este o dreaptă'],
  ['o dreaptă și un punct determină întotdeauna un plan', false, 'dacă punctul se află pe dreaptă, prin ele trec o infinitate de plane'],
  ['două plane distincte pot avea în comun un singur punct', false, 'dacă au un punct comun, au în comun o întreagă dreaptă'],
]

/** True or false: the axioms of points, lines and planes. (5.1, 1) */
export function axiomsTruth(rng: Rng): Made {
  for (;;) {
    const items = shuffle(rng, AXIOMS).slice(0, int(rng, 5, 7))
    const t = items.filter((i) => i[1]).length
    if (t === 0 || t === items.length) continue
    return {
      text: `Precizați valoarea de adevăr a propozițiilor: ${listed(items.map((i) => quote(i[0])))}.`,
      solution: answers(items.map(([, v, why]) => `${v ? 'Adevărat' : 'Fals'}: ${why}.`)),
    }
  }
}

const TRIOS = [['A', 'B', 'C'], ['M', 'N', 'P'], ['E', 'F', 'G'], ['R', 'S', 'T'], ['X', 'Y', 'Z']]

/** Two points of a triangle in a plane, one outside: the intersections with the plane. (5.1, 7–8) */
export function planeIntersections(rng: Rng): Made {
  const [x, y, z] = shuffle(rng, pick(rng, TRIOS))
  const pl = pick(rng, ['\\alpha', '\\beta', '\\pi'])
  const w = pick(rng, ['D', 'Q', 'H', 'K', 'L'])
  const withW = rng() < 0.5
  const meets = (o: string, i: string): [string, string] =>
    [`${o}${i} \\cap ${pl}`, `$${o}${i} \\cap ${pl} = \\{${i}\\}$: $${i} \\in ${pl}$, iar $${o} \\notin ${pl}$, deci dreapta nu este inclusă în plan și îl intersectează doar în $${i}$.`]
  const inside = (i: string, j: string): [string, string] =>
    [`${i}${j} \\cap ${pl}`, `$${i}${j} \\cap ${pl} = ${i}${j}$: două puncte ale dreptei sunt în plan, deci dreapta este inclusă în plan.`]
  const cut = (pts: string, i: string, j: string): [string, string] =>
    [`${pl} \\cap (${pts})`, `$${pl} \\cap (${pts}) = ${i}${j}$: planele sunt distincte ($${x} \\notin ${pl}$) și au în comun punctele $${i}$ și $${j}$, deci se intersectează după dreapta $${i}${j}$.`]
  const pool = [meets(x, y), meets(x, z), inside(y, z), cut(x + y + z, y, z)]
  if (withW) pool.push(meets(x, w), cut(x + y + w, y, w), cut(x + z + w, z, w))
  const items = shuffle(rng, pool).slice(0, 4)
  return {
    text: `Punctele $${y}$ și $${z}$ aparțin planului $${pl}$, iar $${x} \\notin ${pl}$.${withW ? ` Punctul $${w} \\in ${pl}$ nu se află pe dreapta $${y}${z}$.` : ''} Aflați: ${listed(items.map((i) => `$${i[0]}$`))}.`,
    solution: answers(items.map((i) => i[1])),
  }
}

/** n points, any four of them non-coplanar: the lines and planes they determine, or n from one of them. (5.1, 4 and 6) */
export function pointsCount(rng: Rng): Made {
  const n = int(rng, 4, 9)
  const L = (n * (n - 1)) / 2
  const T = (n * (n - 1) * (n - 2)) / 6
  const v = int(rng, 0, 2)
  const whyL = `Oricare două puncte determină o dreaptă, iar trei dintre ele nu pot fi coliniare (altfel, împreună cu oricare al patrulea punct, ar fi coplanare). Deci două perechi diferite dau drepte diferite: $\\frac{n(n-1)}{2}$ drepte.`
  const whyT = `Oricare trei puncte sunt necoliniare, deci determină un plan; două triplete diferite dau plane diferite (altfel patru dintre puncte ar fi coplanare): $\\frac{n(n-1)(n-2)}{6}$ plane.`
  const lineCount = `$\\frac{${n} \\cdot ${n - 1}}{2} = ${L}$ drepte`
  const planeCount = `$\\frac{${n} \\cdot ${n - 1} \\cdot ${n - 2}}{6} = ${T}$ plane`
  if (v === 0) return {
    text: `Se consideră ${n} puncte, oricare patru dintre ele necoplanare. a) Câte drepte determină? b) Câte plane determină? c) Pot fi coliniare trei dintre ele?`,
    solution: lines(`a) ${whyL} Pentru $n = ${n}$: ${lineCount}.`, `b) ${whyT} Pentru $n = ${n}$: ${planeCount}.`, 'c) Nu: trei puncte coliniare și oricare al patrulea punct ar fi coplanare.'),
    verify: () => L === pairsOf(Array.from({ length: n }, (_, i) => i)).length,
  }
  if (v === 1) return {
    text: `Mai multe puncte, oricare patru dintre ele necoplanare, determină ${de(L)} drepte. Câte puncte sunt și câte plane determină ele?`,
    solution: lines(whyL, `Deci $\\frac{n(n-1)}{2} = ${L}$, adică $n(n-1) = ${2 * L} = ${n} \\cdot ${n - 1}$, de unde $n = ${n}$ puncte.`, `${whyT} Pentru $n = ${n}$: ${planeCount}.`),
    verify: () => n * (n - 1) === 2 * L,
  }
  return {
    text: `Mai multe puncte, oricare patru dintre ele necoplanare, determină ${de(T)} plane. Câte puncte sunt și câte drepte determină ele?`,
    solution: lines(whyT, `Deci $n(n-1)(n-2) = ${6 * T} = ${n} \\cdot ${n - 1} \\cdot ${n - 2}$, de unde $n = ${n}$ puncte (produsul a trei numere consecutive crește cu $n$).`, `${whyL} Pentru $n = ${n}$: ${lineCount}.`),
    verify: () => n * (n - 1) * (n - 2) === 6 * T,
  }
}

/** A square BCDE and a point A equally far from its vertices: areas, four coplanar midpoints, a perimeter. (5.1, 10) */
export function squareApexMidpoints(rng: Rng): Made {
  let [u, h, e] = rightTriangle(rng, 26)
  if (h < u) [u, h] = [h, u]
  const s = 2 * u
  const [k, m] = rootParts(2 * (h * h - u * u))
  const p: Record<string, P> = { B: [0, 0, 0], C: [s, 0, 0], D: [s, s, 0], E: [0, s, 0] }
  p.A = [u, u, Math.sqrt(e * e - 2 * u * u)]
  const Ms = [mid(p.A, p.B), mid(p.A, p.D), mid(p.C, p.D), mid(p.B, p.C)]
  return {
    text: `Fie pătratul $BCDE$ cu $BC = ${s}$ cm și punctul $A \\notin (BCDE)$ astfel încât $AB = AC = AD = AE = ${e}$ cm. Fie $M$, $N$, $P$ și $Q$ mijloacele segmentelor $AB$, $AD$, $CD$, respectiv $BC$. a) Calculați ariile triunghiurilor $ABC$ și $AEC$. b) Demonstrați că punctele $M$, $N$, $P$ și $Q$ sunt coplanare. c) Calculați perimetrul patrulaterului $MNPQ$.`,
    solution: lines(
      `a) Triunghiul $ABC$ este isoscel, iar mediana $AQ$ este și înălțime: $AQ = \\sqrt{${e * e} - ${u * u}} = ${h}$ cm, deci $\\mathcal{A}_{ABC} = \\frac{${s} \\cdot ${h}}{2} = ${u * h}$ cm².`,
      `$EC$ este diagonala pătratului: $EC = ${surd(s, 1, 2)}$ cm. Fie $O$ centrul pătratului; în triunghiul isoscel $AEC$, $AO \\perp EC$ și $AO = \\sqrt{AE^2 - OE^2} = \\sqrt{${e * e} - ${2 * u * u}} = ${sqrtQ(h * h - u * u)}$ cm, deci $\\mathcal{A}_{AEC} = \\frac{EC \\cdot AO}{2} = ${surd(u * k, 1, m)}$ cm².`,
      `b) $MQ$ este linie mijlocie în triunghiul $ABC$, iar $NP$ în triunghiul $ACD$, deci $MQ \\parallel AC$ și $NP \\parallel AC$. Atunci $MQ \\parallel NP$, iar două drepte paralele determină un plan: $M$, $N$, $P$, $Q$ sunt coplanare.`,
      `c) $MQ = NP = \\frac{AC}{2} = ${frac(e, 2)}$ cm, iar $MN$ și $QP$ sunt linii mijlocii în triunghiurile $ABD$ și $CBD$: $MN = QP = \\frac{BD}{2} = ${surd(u, 1, 2)}$ cm. Perimetrul este $${e} + ${surd(s, 1, 2)}$ cm.`,
    ),
    fig: (() => {
      const q: Record<string, P> = { B: [0, 0, 0], C: [1, 0, 0], D: [1, 1, 0], E: [0, 1, 0], A: [0.5, 0.5, 0.9] }
      Object.assign(q, { M: mid(q.A, q.B), N: mid(q.A, q.D), P: mid(q.C, q.D), Q: mid(q.B, q.C) })
      return solidSketch(q, 'B-C-D-E A-B-C A-C-D A-D-E A-E-B', 170, { seg: 'M-N N-P P-Q Q-M', dot: 'M N P Q' })
    })(),
    verify: () => close(dist(p.A, p.C), e) && close(dist(p.A, p.E), e) && coplanar(Ms[0], Ms[1], Ms[2], Ms[3]) &&
      close(dist(Ms[0], Ms[1]) + dist(Ms[1], Ms[2]) + dist(Ms[2], Ms[3]) + dist(Ms[3], Ms[0]), e + s * Math.SQRT2) &&
      close((Math.sqrt(2) * s * Math.sqrt(e * e - 2 * u * u)) / 2, u * k * Math.sqrt(m)),
  }
}

/** x for which three points are collinear (they determine no plane), or the x for which they determine a plane. (5.1, 12–13) */
export function collinearX(rng: Rng): Made {
  if (rng() < 0.5) {
    const m = int(rng, 2, 3), k = int(rng, 1, 5), x = int(rng, k + 1, k + 9)
    const a = (m - 1) * x + k
    return {
      text: `Se dau punctele $A$, $B$, $C$, în această ordine, astfel încât $AB = ${a}$ cm, $BC = (x - ${k})$ cm și $AC = (${m}x)$ cm (cu $x > ${k}$). Determinați $x$ pentru care punctele nu determină un plan.`,
      solution: lines(
        'Trei puncte nu determină un plan doar dacă sunt coliniare. Fiind în ordinea $A$, $B$, $C$, punctul $B$ se află între $A$ și $C$, deci $AB + BC = AC$:',
        show(`${a} + x - ${k} = ${m}x \\Rightarrow ${m === 2 ? 'x' : `${m - 1}x`} = ${a - k} \\Rightarrow x = ${x}`),
        `Verificare: $AB = ${a}$ cm, $BC = ${x - k}$ cm, $AC = ${m * x}$ cm, iar $${a} + ${x - k} = ${m * x}$.`,
      ),
      verify: () => a + x - k === m * x && x > k,
    }
  }
  const a = int(rng, 3, 15), b = int(rng, 3, 15), k = int(rng, 1, 6)
  if (a === b) return collinearX(rng)
  const lo = k + Math.abs(a - b), hi = k + a + b
  return {
    text: `Se dau punctele $A$, $B$, $C$ astfel încât $AB = ${a}$ cm, $BC = ${b}$ cm și $AC = (x - ${k})$ cm (cu $x > ${k}$). Determinați $x$ pentru care punctele $A$, $B$, $C$ determină un plan.`,
    solution: lines(
      'Trei puncte determină un plan dacă și numai dacă nu sunt coliniare, adică sunt vârfurile unui triunghi. Atunci fiecare latură este mai mică decât suma celorlalte două și mai mare decât diferența lor:',
      show(`${Math.max(a, b)} - ${Math.min(a, b)} < x - ${k} < ${a} + ${b} \\Rightarrow ${lo} < x < ${hi}`),
      `Pentru $x - ${k} = ${Math.abs(a - b)}$ sau $x - ${k} = ${a + b}$ punctele ar fi coliniare. Deci $x \\in (${lo}, ${hi})$.`,
    ),
    verify: () => lo < hi && lo > k,
  }
}

/** A regular tetrahedron, E on AD and F on AC with AF = 2·AE: EF meets the plane BCD on CD, EF ⊥ AD, MC. (5.1, 11) */
export function tetraLineThroughPlane(rng: Rng): Made {
  const a = int(rng, 5, 24), k = int(rng, 1, Math.floor((a - 1) / 2))
  const T: Record<string, P> = { A: [0, 0, 0], C: [a, 0, 0], D: [a / 2, (a * Math.sqrt(3)) / 2, 0] }
  T.B = [a / 2, (a * Math.sqrt(3)) / 6, a * Math.sqrt(2 / 3)]
  const E = add(T.A, mul(sub(T.D, T.A), k / a)), F = add(T.A, mul(sub(T.C, T.A), (2 * k) / a))
  // EF meets the line CD: E + t(F − E) = C + s(D − C), in the plane z = 0
  const [u, v, w] = [sub(F, E), sub(T.D, T.C), sub(T.C, E)]
  const t = (w[0] * v[1] - w[1] * v[0]) / (u[0] * v[1] - u[1] * v[0])
  const M = add(E, mul(u, t))
  return {
    text: `Fie tetraedrul regulat $ABCD$ cu muchia de ${de(a)} cm, punctul $E \\in AD$ cu $AE = ${k}$ cm și punctul $F \\in AC$ cu $AF = ${2 * k}$ cm, iar $EF \\cap (BDC) = \\{M\\}$. a) Calculați aria triunghiului $ACD$. b) Arătați că punctele $C$, $D$ și $M$ sunt coliniare. c) Demonstrați că $EF \\perp AD$. d) Calculați lungimea segmentului $MC$.`,
    solution: lines(
      `a) Fața $ACD$ este un triunghi echilateral: $\\mathcal{A}_{ACD} = \\frac{\\ell^2\\sqrt{3}}{4} = ${surd(a * a, 4, 3)}$ cm².`,
      'b) $M \\in EF$, iar $EF \\subset (ACD)$, deci $M \\in (ACD)$. Totodată $M \\in (BCD)$. Planele $(ACD)$ și $(BCD)$ sunt distincte și se intersectează după dreapta $CD$, deci $M \\in CD$: punctele $C$, $D$, $M$ sunt coliniare.',
      `c) Fie $T$ mijlocul lui $AF$: $AT = TF = ${k}$ cm $= AE$. Triunghiul $AET$ are $AE = AT$ și $m(\\angle EAT) = 60^\\circ$, deci este echilateral: $ET = ${k}$ cm. În triunghiul $AEF$, mediana $ET$ este jumătate din latura $AF$, deci triunghiul este dreptunghic în $E$: $EF \\perp AD$.`,
      `d) Paralela prin $C$ la $AD$ taie $EF$ în $S$. Triunghiurile $FCS$ și $FAE$ sunt asemenea, deci $\\frac{CS}{AE} = \\frac{CF}{AF}$, adică $CS = \\frac{${k} \\cdot ${a - 2 * k}}{${2 * k}} = ${frac(a - 2 * k, 2)}$ cm. Triunghiurile $MCS$ și $MDE$ sunt asemenea ($CS \\parallel DE$), cu $DE = ${a - k}$ cm și $MD = MC + ${a}$:`,
      show(`\\frac{MC}{MC + ${a}} = \\frac{${frac(a - 2 * k, 2)}}{${a - k}} \\Rightarrow ${2 * (a - k)} \\cdot MC = ${a - 2 * k} \\cdot MC + ${a * (a - 2 * k)} \\Rightarrow MC = ${a - 2 * k}\\text{ cm}`),
    ),
    fig: (() => {
      const q = tetPts(['A', 'B', 'C', 'D'], 'A')
      q.E = add(q.A, mul(sub(q.D, q.A), k / a))
      q.F = add(q.A, mul(sub(q.C, q.A), (2 * k) / a))
      q.M = add(q.D, mul(sub(q.C, q.D), (2 * a - 2 * k) / a))
      return solidSketch(q, tetFaces(['A', 'B', 'C', 'D']), 170, { seg: 'E-M C-M', dot: 'E F M' })
    })(),
    verify: () => Math.abs(dot(sub(F, E), sub(T.D, T.A))) < 1e-6 && close(dist(M, T.C), a - 2 * k) && close(dist(M, T.D), 2 * a - 2 * k) && close(dist(T.B, T.D), a),
  }
}

// ================= 5.5: two lines in space =================

const SIX_FIGS = [
  { set: 'ABCD', gen: 'paralelogramului $ABCD$', plane: '(ABC)' },
  { set: 'ABEF', gen: 'pătratului $ABEF$', plane: '(ABE)' },
  { set: 'DCEF', gen: 'paralelogramului $DCEF$ ($DC \\parallel AB \\parallel FE$ și $DC = AB = FE$)', plane: '(DCE)' },
]
/** The parallelogram ABCD and the square ABEF in different planes. */
const sixPoints = (side: number, d: [number, number], t: number): Record<string, P> => {
  const A: P = [0, 0, 0], B: P = [side, 0, 0], D: P = [d[0], d[1], 0]
  const F: P = [0, side * Math.cos(rad(t)), side * Math.sin(rad(t))]
  return { A, B, C: add(B, D), D, E: add(B, F), F }
}
const SIX_A = sixPoints(4, [1, 3], 70)
const SIX_B = sixPoints(3, [-2, 2], 115)
const sixRel = (p: Record<string, P>, l: string, m: string) => relOf(p[l[0]], p[l[1]], p[m[0]], p[m[1]])
const sixWhy = (l: string, m: string, rel: Rel): string => {
  const all = l + m
  const fig = SIX_FIGS.find((f) => [...all].every((c) => f.set.includes(c)))
  if (rel === 'par') return `$${l}$ și $${m}$ sunt laturi opuse ale ${fig!.gen}`
  if (rel === 'conc') {
    const c = [...l].find((x) => m.includes(x))
    return c ? `au punctul comun $${c}$` : `sunt diagonalele ${fig!.gen}`
  }
  for (const [u, v] of [[l, m], [m, l]]) for (const f of SIX_FIGS) {
    const inside = [...v].filter((c) => f.set.includes(c))
    if ([...u].every((c) => f.set.includes(c)) && inside.length === 1 && !u.includes(inside[0]))
      return `$${u} \\subset ${f.plane}$, iar $${v}$ intersectează planul $${f.plane}$ doar în punctul $${inside[0]}$, care nu se află pe $${u}$`
  }
  return `punctele $${[...all].join('$, $')}$ nu sunt coplanare`
}

/** A parallelogram and a square with a common side, in different planes: true or false on points and lines. (5.5, 1) */
export function twoPlanesTruth(rng: Rng): Made {
  const NAMES = [...'ABCDEF']
  const line = () => shuffle(rng, NAMES).slice(0, 2).join('')
  type Item = { tex: string; truth: boolean; why: string; judge: () => boolean }
  const attempt = (kind: string): Item | null => {
    if (kind === 'on') {
      const [X, l] = [pick(rng, NAMES), line()]
      const on = l.includes(X), say = rng() < 0.5
      return {
        tex: say ? `Punctul $${X}$ se află pe dreapta $${l}$` : `Punctul $${X}$ nu aparține dreptei $${l}$`,
        truth: say === on,
        why: on ? `$${X}$ este un capăt al segmentului $${l}$` : `punctele $${X}$, $${l[0]}$, $${l[1]}$ nu sunt coliniare`,
        judge: () => true,
      }
    }
    if (kind === 'in') {
      const f = pick(rng, SIX_FIGS.slice(0, 2))
      const pl = `(${shuffle(rng, [...f.set]).slice(0, 3).join('')})`
      const [U, V] = shuffle(rng, NAMES).slice(0, 2)
      const out = [U, V].find((c) => !f.set.includes(c))
      return {
        tex: `Punctele $${U}$ și $${V}$ aparțin planului $${pl}$`,
        truth: !out,
        why: out ? `$${out} \\notin ${pl}$, altfel paralelogramul $ABCD$ și pătratul $ABEF$ ar fi în același plan` : `ambele sunt vârfuri ale ${f.gen}, care se află în planul $${pl}$`,
        judge: () => true,
      }
    }
    const [l, m] = [line(), line()]
    if (l === m || l === m[1] + m[0]) return null
    const rel = sixRel(SIX_A, l, m)
    const truth = { par: rel === 'par', conc: rel === 'conc', copl: rel !== 'skew', skew: rel === 'skew' }[kind as 'par'] ?? false
    const tex = {
      par: `Dreptele $${l}$ și $${m}$ sunt paralele`,
      conc: `Dreapta $${l}$ este concurentă cu dreapta $${m}$`,
      copl: `Dreptele $${l}$ și $${m}$ sunt coplanare`,
      skew: `Dreptele $${l}$ și $${m}$ sunt necoplanare`,
    }[kind as 'par']
    return { tex, truth, why: `dreptele sunt ${REL_WORD[rel]} (${sixWhy(l, m, rel)})`, judge: () => sixRel(SIX_B, l, m) === rel }
  }
  const kinds = shuffle(rng, ['on', 'in', 'par', 'conc', 'copl', 'skew', pick(rng, ['par', 'conc', 'skew'])]).slice(0, 6)
  const items = kinds.map((k) => {
    const want = rng() < 0.5
    for (let t = 0; ; t++) {
      const r = attempt(k)
      if (r && (r.truth === want || t > 300)) return r
    }
  })
  return {
    text: `Paralelogramul $ABCD$ și pătratul $ABEF$ sunt situate în plane diferite. Stabiliți valoarea de adevăr a propozițiilor: ${listed(items.map((i) => quote(i.tex)))}.`,
    solution: answers(items.map((i) => `${i.truth ? 'Adevărat' : 'Fals'}: ${i.why}.`)),
    fig: spaceSketch(SIX_A, { s: 'A-B-C-D-A A-F-E-B' }),
    verify: () => items.every((i) => i.judge()),
  }
}

// ---------- the cube ABCDA'B'C'D' (or ABCDEFGH) ----------
const CUBE: P[] = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]
const PRIMED = ['A', 'B', 'C', 'D', "A'", "B'", "C'", "D'"]
const EIGHT = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
type Seg = [number, number]
const CSEGS = pairsOf([0, 1, 2, 3, 4, 5, 6, 7]) as Seg[]
const vAt = (p: P) => CUBE.findIndex((c) => c[0] === p[0] && c[1] === p[1] && c[2] === p[2])
const sq = (i: number, j: number) => dot(sub(CUBE[j], CUBE[i]), sub(CUBE[j], CUBE[i]))
const FACE4 = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]]
const DIAG4 = [[0, 2, 6, 4], [1, 3, 7, 5], [0, 1, 6, 7], [3, 2, 5, 4], [0, 3, 6, 5], [1, 2, 7, 4]]
const PLANES4 = [...FACE4, ...DIAG4]
const isFace = (q: number[]) => FACE4.some((f) => q.every((i) => f.includes(i)))
const quadName = (n: string[], q: number[]) => q.map((i) => n[i]).join('')
const segName = (n: string[], s: Seg) => n[s[0]] + n[s[1]]
const cubeRel = (pts: P[], a: Seg, b: Seg) => relOf(pts[a[0]], pts[a[1]], pts[b[0]], pts[b[1]])
const boxPts = (x: number, y: number, z: number): P[] => CUBE.map((c) => [c[0] * x, c[1] * y, c[2] * z])
const turn = (rng: Rng, s: Seg): Seg => (rng() < 0.5 ? s : [s[1], s[0]])

/** Why two edges or diagonals of the cube are parallel, concurrent or skew. */
function cubeWhy(n: string[], a: Seg, b: Seg, rel: Rel): string {
  const s = (x: Seg) => segName(n, x)
  if (rel === 'par') {
    const q = vAt(add(CUBE[b[0]], sub(CUBE[a[1]], CUBE[a[0]]))) === b[1] ? [a[0], a[1], b[1], b[0]] : [a[0], a[1], b[0], b[1]]
    return `patrulaterul $${quadName(n, q)}$ este ${isFace(q) ? 'pătrat' : 'dreptunghi'}, deci $${s(a)} \\parallel ${s(b)}$`
  }
  if (rel === 'conc') {
    const c = a.find((i) => b.includes(i))
    if (c !== undefined) return `au punctul comun $${n[c]}$`
    const q = [a[0], b[0], a[1], b[1]]
    return `sunt diagonalele ${isFace(q) ? 'pătratului' : 'dreptunghiului'} $${quadName(n, q)}$`
  }
  for (const [u, v] of [[a, b], [b, a]] as [Seg, Seg][]) for (const pl of PLANES4) {
    const inside = v.filter((i) => pl.includes(i))
    if (u.every((i) => pl.includes(i)) && inside.length === 1)
      return `$${s(u)} \\subset (${quadName(n, pl.slice(0, 3))})$, iar $${s(v)}$ intersectează acest plan doar în punctul $${n[inside[0]]}$, care nu se află pe $${s(u)}$`
  }
  return `punctele $${n[a[0]]}$, $${n[a[1]]}$, $${n[b[0]]}$, $${n[b[1]]}$ nu sunt coplanare`
}

const CUBE_PAIRS = pairsOf(CSEGS) as [Seg, Seg][]
const BY_REL: Record<Rel, [Seg, Seg][]> = { par: [], conc: [], skew: [] }
for (const p of CUBE_PAIRS) BY_REL[cubeRel(CUBE, p[0], p[1])].push(p)

/** The relative position of pairs of edges and diagonals of a cube. (5.5, 3) */
export function cubeRelPositions(rng: Rng): Made {
  const rels = shuffle(rng, [...shuffle(rng, ['par', 'conc', 'skew'] as Rel[]), ...Array.from({ length: int(rng, 3, 5) }, () => pick(rng, ['par', 'conc', 'skew'] as Rel[]))])
  const used = new Set<string>()
  const items = rels.map((r) => {
    for (;;) {
      const [a, b] = pick(rng, BY_REL[r])
      const k = `${a}|${b}`
      if (used.has(k)) continue
      used.add(k)
      return rng() < 0.5 ? { a: turn(rng, a), b: turn(rng, b), r } : { a: turn(rng, b), b: turn(rng, a), r }
    }
  })
  return {
    text: `Fie cubul $ABCDA'B'C'D'$. Precizați poziția relativă a dreptelor: ${listed(items.map((i) => `$${segName(PRIMED, i.a)}$ și $${segName(PRIMED, i.b)}$`))}.`,
    solution: answers(items.map((i) => `${REL_WORD[i.r][0].toUpperCase()}${REL_WORD[i.r].slice(1)}: ${cubeWhy(PRIMED, i.a, i.b, i.r)}.`)),
    // the positions do not change on a cuboid
    verify: () => items.every((i) => cubeRel(boxPts(2, 3, 5), i.a, i.b) === i.r),
  }
}

/** A tetrahedron SABC and the midpoints of SA, AB, BC, SC: a parallelogram, and its perimeter. (5.5, 5) */
export function tetraMidParallelogram(rng: Rng): Made {
  const [X, Y, Z, W] = pick(rng, [['S', 'A', 'B', 'C'], ['V', 'A', 'B', 'C'], ['D', 'A', 'B', 'C'], ['A', 'B', 'C', 'D']])
  const b = int(rng, 4, 30)
  const c = rng() < 0.25 ? b : int(rng, 4, 30)
  const p: Record<string, P> = { [X]: [0, 0, 0], [Z]: [b, 0, 0], [Y]: [1, 2, 1] }
  p[W] = add(p[Y], mul([0.3, 0.5, 0.8], c / len([0.3, 0.5, 0.8])))
  const M = mid(p[X], p[Y]), N = mid(p[Y], p[Z]), Pm = mid(p[Z], p[W]), Q = mid(p[X], p[W])
  return {
    text: `Fie tetraedrul $${X}${Y}${Z}${W}$ și punctele $M$, $N$, $P$, $Q$, mijloacele muchiilor $[${X}${Y}]$, $[${Y}${Z}]$, $[${Z}${W}]$, respectiv $[${X}${W}]$. a) Stabiliți poziția relativă a dreptelor $MN$ și $QP$. b) Ce fel de patrulater este $MNPQ$? c) Stabiliți poziția relativă a dreptelor $MP$ și $QN$. d) Dacă $${X}${Z} = ${b}$ cm și $${Y}${W} = ${c}$ cm, calculați perimetrul patrulaterului $MNPQ$.`,
    solution: lines(
      `a) $MN$ este linie mijlocie în triunghiul $${X}${Y}${Z}$, iar $QP$ în triunghiul $${X}${W}${Z}$, deci $MN \\parallel ${X}${Z}$ și $QP \\parallel ${X}${Z}$. Dreptele $MN$ și $QP$ sunt paralele.`,
      `b) În plus, $MN = QP = \\frac{${X}${Z}}{2}$, deci $MNPQ$ este paralelogram.${b === c ? ` Cum $${X}${Z} = ${Y}${W}$, laturile vecine $MN = \\frac{${X}${Z}}{2}$ și $NP = \\frac{${Y}${W}}{2}$ sunt egale, deci $MNPQ$ este romb.` : ''}`,
      'c) $MP$ și $QN$ sunt diagonalele paralelogramului $MNPQ$, deci sunt concurente (în mijlocul lor).',
      `d) $MN = QP = \\frac{${X}${Z}}{2} = ${frac(b, 2)}$ cm, iar $NP = MQ = \\frac{${Y}${W}}{2} = ${frac(c, 2)}$ cm (linii mijlocii în triunghiurile $${Y}${Z}${W}$ și $${X}${Y}${W}$). Perimetrul este $${X}${Z} + ${Y}${W} = ${b + c}$ cm.`,
    ),
    fig: (() => {
      const q = tetPts([X, Y, Z, W], X)
      Object.assign(q, { M: mid(q[X], q[Y]), N: mid(q[Y], q[Z]), P: mid(q[Z], q[W]), Q: mid(q[X], q[W]) })
      return solidSketch(q, tetFaces([X, Y, Z, W]), 170, { seg: 'M-N-P-Q-M M-P N-Q', dot: 'M N P Q' })
    })(),
    verify: () => close(dist(M, N) + dist(N, Pm) + dist(Pm, Q) + dist(Q, M), b + c) && relOf(M, N, Q, Pm) === 'par' && relOf(M, Pm, Q, N) === 'conc',
  }
}

/** A regular triangular prism and the midpoints of AC and BC: four coplanar points, a perimeter. (5.5, 4) */
export function prismMidCoplanar(rng: Rng): Made {
  const [u, h, e] = rightTriangle(rng, 40)
  const a = 2 * u
  const A: P = [0, 0, 0], B: P = [a, 0, 0], C: P = [u, u * Math.sqrt(3), 0]
  const up = (p: P): P => [p[0], p[1], h]
  const M = mid(A, C), N = mid(B, C)
  return {
    text: `În prisma triunghiulară regulată $ABCA'B'C'$, $M$ este mijlocul lui $AC$, iar $N$ este mijlocul lui $BC$. a) Arătați că punctele $M$, $N$, $A'$ și $B'$ sunt coplanare. b) Dacă $BC = ${a}$ cm și $AA' = ${h}$ cm, calculați perimetrul patrulaterului $A'B'NM$.`,
    solution: lines(
      "a) $MN$ este linie mijlocie în triunghiul $ABC$, deci $MN \\parallel AB$. Fața $ABB'A'$ este dreptunghi, deci $AB \\parallel A'B'$. Atunci $MN \\parallel A'B'$, iar două drepte paralele determină un plan: punctele $M$, $N$, $A'$, $B'$ sunt coplanare.",
      `b) $A'B' = ${a}$ cm, $MN = \\frac{AB}{2} = ${u}$ cm. Muchia $AA'$ este perpendiculară pe planul bazei, deci triunghiul $A'AM$ este dreptunghic în $A$:`,
      show(`A'M = \\sqrt{AA'^2 + AM^2} = \\sqrt{${h * h} + ${u * u}} = ${e}\\text{ cm}`),
      `La fel, $B'N = ${e}$ cm. Perimetrul este $${a} + ${u} + 2 \\cdot ${e} = ${a + u + 2 * e}$ cm.`,
    ),
    verify: () => coplanar(M, N, up(A), up(B)) && close(dist(up(A), M), e) && close(dist(up(B), N), e) && close(dist(M, N), u),
  }
}

// ================= 5.6: the angle of two lines =================

type Tri = { P: number; Q: number; R: number; move?: { seg: Seg; quad: number[] } }
/** The angle of two lines of the cube as an angle QPR of a triangle with vertices in the cube. */
function cubeTri(a: Seg, b: Seg): Tri | null {
  const c = a.find((i) => b.includes(i))
  if (c !== undefined) return { P: c, Q: a[0] === c ? a[1] : a[0], R: b[0] === c ? b[1] : b[0] }
  for (const [u, v] of [[a, b], [b, a]] as [Seg, Seg][]) {
    const d = sub(CUBE[v[1]], CUBE[v[0]])
    for (const p of u) for (const sgn of [1, -1]) {
      const r = vAt(add(CUBE[p], mul(d, sgn)))
      if (r < 0) continue
      return { P: p, Q: u[0] === p ? u[1] : u[0], R: r, move: { seg: v, quad: sgn === 1 ? [v[0], v[1], r, p] : [v[1], v[0], r, p] } }
    }
  }
  return null
}
const ell = (n: number) => (n === 1 ? '\\ell' : `\\ell\\sqrt{${n}}`)
const NICE = [0, 45, 60, 90]
type Ask = 'm' | 'tg' | 'sin'
type CubeAngle = { q: string; text: string; check: () => boolean; nice: boolean }

/** One angle of two lines of the cube: the question, the worked answer and its check in coordinates. */
function cubeAngle(n: string[], a: Seg, b: Seg, ask: Ask): CubeAngle {
  const s = (x: Seg) => segName(n, x)
  const real = lineAngle(sub(CUBE[a[1]], CUBE[a[0]]), sub(CUBE[b[1]], CUBE[b[0]]))
  const nice = NICE.some((d) => Math.abs(real - d) < 1e-6)
  if (!nice && ask === 'm') ask = 'tg'
  if (nice) ask = 'm'
  const head = ask === 'm' ? angleOf(s(a), s(b)) : ask === 'tg' ? `\\operatorname{tg}(\\angle(${s(a)}, ${s(b)}))` : `\\sin(\\angle(${s(a)}, ${s(b)}))`
  if (cubeRel(CUBE, a, b) === 'par') return { q: head, text: `$${head} = 0^\\circ$: ${cubeWhy(n, a, b, 'par')}.`, check: () => real < 1e-6, nice }
  const t = cubeTri(a, b)!
  const [P, Q, R] = [n[t.P], n[t.Q], n[t.R]]
  const [p2, q2, r2] = [sq(t.P, t.Q), sq(t.P, t.R), sq(t.Q, t.R)]
  const intro = t.move
    ? `$${s(t.move.seg)} \\parallel ${P}${R}$ (patrulaterul $${quadName(n, t.move.quad)}$ este ${isFace(t.move.quad) ? 'pătrat' : 'dreptunghi'}), deci unghiul dreptelor este $\\angle ${Q}${P}${R}$.`
    : `Dreptele au punctul comun $${P}$, deci unghiul lor este $\\angle ${Q}${P}${R}$.`
  const sides = `În triunghiul $${Q}${P}${R}$: $${P}${Q} = ${ell(p2)}$, $${P}${R} = ${ell(q2)}$, $${Q}${R} = ${ell(r2)}$ ($\\ell$ fiind muchia cubului)`
  let end: string, value: number
  if (p2 === q2 && q2 === r2) [end, value] = ['triunghiul este echilateral, deci unghiul are $60^\\circ$', 60]
  else if (r2 === p2 + q2) [end, value] = [`$${P}${Q}^2 + ${P}${R}^2 = ${Q}${R}^2$, deci triunghiul este dreptunghic în $${P}$ (reciproca teoremei lui Pitagora) și unghiul are $90^\\circ$`, 90]
  else {
    const atQ = q2 === p2 + r2
    const [X, adj, adjName, hyp, hypName] = atQ ? [Q, p2, P + Q, q2, P + R] : [R, q2, P + R, p2, P + Q]
    const right = `triunghiul este dreptunghic în $${X}$ ($${adjName}^2 + ${Q}${R}^2 = ${hypName}^2$)`
    if (adj === r2) [end, value] = [`${right} și isoscel, deci unghiul are $45^\\circ$`, 45]
    else if (ask === 'sin') [end, value] = [`${right}, deci $\\sin(\\angle ${Q}${P}${R}) = \\frac{${Q}${R}}{${hypName}} = \\frac{${ell(r2)}}{${ell(hyp)}} = ${sqrtQ(r2, hyp)}$`, Math.sqrt(r2 / hyp)]
    else [end, value] = [`${right}, deci $\\operatorname{tg}(\\angle ${Q}${P}${R}) = \\frac{${Q}${R}}{${adjName}} = \\frac{${ell(r2)}}{${ell(adj)}} = ${sqrtQ(r2, adj)}$`, Math.sqrt(r2 / adj)]
  }
  return {
    q: head,
    text: `${intro} ${sides}: ${end}.`,
    check: () => (ask === 'm' ? close(real, value) : ask === 'tg' ? close(Math.tan(rad(real)), value) : close(Math.sin(rad(real)), value)),
    nice,
  }
}
const EASY_PAIRS = CUBE_PAIRS.filter(([a, b]) => sq(...a) <= 2 && sq(...b) <= 2 && (cubeRel(CUBE, a, b) === 'par' || cubeTri(a, b)))
const HARD_PAIRS = CUBE_PAIRS.filter(([a, b]) => (sq(...a) === 3) !== (sq(...b) === 3) && cubeTri(a, b))

/** The angle of edges and diagonals of faces of a cube: 0°, 45°, 60°, 90°. (5.6, 1) */
export function cubeAnglesEasy(rng: Rng): Made {
  const pairs = shuffle(rng, EASY_PAIRS).slice(0, int(rng, 4, 6)).map(([a, b]) => (rng() < 0.5 ? [turn(rng, a), turn(rng, b)] : [turn(rng, b), turn(rng, a)]))
  const items = pairs.map(([a, b]) => cubeAngle(PRIMED, a, b, 'm'))
  return {
    text: `Fie cubul $ABCDA'B'C'D'$. Determinați măsura unghiului format de dreptele: ${listed(pairs.map(([a, b]) => `$${segName(PRIMED, a)}$ și $${segName(PRIMED, b)}$`))}.`,
    solution: answers(items.map((i) => i.text)),
    verify: () => items.every((i) => i.check() && i.nice),
  }
}

/** Angles with the diagonals of a cube: the measure, or the tangent or sine when it is not a usual angle. (5.6, 12, 15) */
export function cubeAnglesHard(rng: Rng): Made {
  const eight = rng() < 0.6
  const n = eight ? EIGHT : PRIMED
  const pairs = [...shuffle(rng, HARD_PAIRS).slice(0, int(rng, 2, 3)), ...shuffle(rng, EASY_PAIRS).slice(0, 1)]
    .map(([a, b]) => (rng() < 0.5 ? [turn(rng, a), turn(rng, b)] : [turn(rng, b), turn(rng, a)]))
  const items = shuffle(rng, pairs).map(([a, b]) => cubeAngle(n, a, b, rng() < 0.5 ? 'tg' : 'sin'))
  return {
    text: `Fie cubul $${n.join('')}$${eight ? ' (baza $ABCD$, iar $E$, $F$, $G$, $H$ deasupra vârfurilor $A$, $B$, $C$, respectiv $D$)' : ''}. Determinați: ${listed(items.map((i) => `$${i.q}$`))}.`,
    solution: answers(items.map((i) => i.text)),
    verify: () => items.every((i) => i.check()),
  }
}

/** A regular tetrahedron and the midpoints of three of its edges: angles of 0°, 60°, 90°. (5.6, 3; 5.5, 8) */
export function tetraMidAngles(rng: Rng): Made {
  const L = pick(rng, [['A', 'B', 'C', 'D'], ['V', 'A', 'B', 'C'], ['S', 'A', 'B', 'C']])
  const mids = pick(rng, [['M', 'N', 'P'], ['E', 'F', 'G'], ['X', 'Y', 'Z']])
  const V: P[] = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]
  const EDGES = pairsOf([0, 1, 2, 3]) as Seg[]
  const chosen = shuffle(rng, EDGES).slice(0, 3).map((e) => turn(rng, e))
  const e = (s: Seg) => L[s[0]] + L[s[1]]
  const opposite = (s: Seg): Seg => [0, 1, 2, 3].filter((i) => !s.includes(i)) as Seg
  const edgeEdge = (x: Seg, y: Seg) => (x.some((i) => y.includes(i)) ? (x[0] + x[1] === y[0] + y[1] && x.every((i) => y.includes(i)) ? 0 : 60) : 90)
  type Item = { q: string; deg: number; why: string; u: P; v: P }
  const pool: Item[] = []
  for (const [i, j] of pairsOf([0, 1, 2])) {
    const [x, y] = [chosen[i], chosen[j]]
    const [m1, m2] = [mids[i], mids[j]]
    const u = sub(mid(V[y[0]], V[y[1]]), mid(V[x[0]], V[x[1]]))
    const c = x.find((k) => y.includes(k))
    for (const ed of EDGES) {
      const v = sub(V[ed[1]], V[ed[0]])
      if (c !== undefined) {
        const base: Seg = [x[0] === c ? x[1] : x[0], y[0] === c ? y[1] : y[0]]
        const d = edgeEdge(base, ed)
        pool.push({
          q: angleOf(m1 + m2, e(ed)), deg: d, u, v,
          why: `$${m1}${m2}$ este linie mijlocie în triunghiul $${L[c]}${L[base[0]]}${L[base[1]]}$, deci $${m1}${m2} \\parallel ${L[base[0]]}${L[base[1]]}$ și unghiul este cel al dreptelor $${L[base[0]]}${L[base[1]]}$ și $${e(ed)}$: ${d === 0 ? 'aceeași dreaptă, $0^\\circ$' : d === 60 ? 'muchii cu un vârf comun, $60^\\circ$' : 'muchii opuse, $90^\\circ$'}`,
        })
      } else if (x.every((k) => ed.includes(k)) || y.every((k) => ed.includes(k))) {
        const [own, other] = x.every((k) => ed.includes(k)) ? [x, y] : [y, x]
        const mo = own === x ? m1 : m2
        pool.push({
          q: angleOf(m1 + m2, e(ed)), deg: 90, u, v,
          why: `$${m1}$ și $${m2}$ sunt mijloacele muchiilor opuse $${e(x)}$ și $${e(y)}$. $${L[other[0]]}${mo} = ${L[other[1]]}${mo}$ (înălțimi în fețe echilaterale congruente), deci în triunghiul isoscel $${L[other[0]]}${mo}${L[other[1]]}$ mediana $${m1}${m2}$ este și înălțime: $${m1}${m2} \\perp ${e(other)}$. La fel, $${m1}${m2} \\perp ${e(own)}$: unghiul are $90^\\circ$`,
        })
      }
    }
  }
  for (const [x, y] of pairsOf(EDGES)) {
    const d = edgeEdge(x, y)
    pool.push({ q: angleOf(e(x), e(y)), deg: d, u: sub(V[x[1]], V[x[0]]), v: sub(V[y[1]], V[y[0]]), why: d === 60 ? 'muchii cu un vârf comun, laturi ale unei fețe echilaterale: $60^\\circ$' : 'muchii opuse: $90^\\circ$' })
  }
  const withMid = pool.filter((p) => mids.some((m) => p.q.includes(m)))
  const items = shuffle(rng, [...shuffle(rng, withMid).slice(0, int(rng, 2, 3)), ...shuffle(rng, pool.filter((p) => !withMid.includes(p))).slice(0, 1)])
  const o = opposite([0, 1])
  return {
    text: `Fie tetraedrul regulat $${L.join('')}$ și punctele $${mids[0]}$, $${mids[1]}$, $${mids[2]}$, mijloacele muchiilor $[${e(chosen[0])}]$, $[${e(chosen[1])}]$, respectiv $[${e(chosen[2])}]$. Determinați: ${listed(items.map((i) => `$${i.q}$`))}.`,
    solution: lines(
      `Fețele tetraedrului regulat sunt triunghiuri echilaterale, deci două muchii cu un vârf comun formează un unghi de $60^\\circ$. Două muchii opuse sunt perpendiculare: de exemplu, dacă $T$ este mijlocul lui $${L[0]}${L[1]}$, medianele $${L[o[0]]}T$ și $${L[o[1]]}T$ sunt și înălțimi, deci $${L[0]}${L[1]} \\perp (${L[o[0]]}T${L[o[1]]})$ și $${L[0]}${L[1]} \\perp ${L[o[0]]}${L[o[1]]}$.`,
      answers(items.map((i) => `$${i.q} = ${i.deg}^\\circ$: ${i.why}.`)),
    ),
    fig: (() => {
      const q = tetPts(L, L[0] === 'A' ? 'D' : L[0])
      chosen.forEach((s, i) => (q[mids[i]] = mid(q[L[s[0]]], q[L[s[1]]])))
      const segs = pairsOf([0, 1, 2]).map(([i, j]) => mids[i] + mids[j]).filter((s) => items.some((it) => it.q.includes(`(${s},`)))
      return solidSketch(q, tetFaces(L), 170, { seg: segs.map((s) => `${s[0]}-${s[1]}`).join(' '), dot: mids.join(' ') })
    })(),
    verify: () => items.every((i) => close(lineAngle(i.u, i.v), i.deg)),
  }
}

/** A square ABCD and a trapezoid ABEF with ∠FAB = 90° in different planes: five angles of lines. (5.6, 4) */
export function squareTrapezoidAngles(rng: Rng): Made {
  const al = pick(rng, [40, 50, 70, 80, 100, 110, 120, 130, 135, 140, 145, 150, 160])
  const be = pick(rng, [30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80])
  const p: Record<string, P> = { A: [0, 0, 0], B: [4, 0, 0], C: [4, 4, 0], D: [0, 4, 0], F: [0, 2.5 * Math.cos(rad(al)), 2.5 * Math.sin(rad(al))] }
  p.E = add(p.F, [4 - 2.5 / Math.tan(rad(be)), 0, 0])
  const all = [
    { q: angleOf('EB', 'DC'), deg: be, why: `$DC \\parallel AB$, deci unghiul este $\\angle(EB, AB) = ${be}^\\circ$`, l: 'EBDC' },
    { q: angleOf('DC', 'EF'), deg: 0, why: '$DC \\parallel AB$ și $AB \\parallel EF$, deci $DC \\parallel EF$: $0^\\circ$', l: 'DCEF' },
    { q: angleOf('BC', 'EF'), deg: 90, why: '$EF \\parallel AB$, deci unghiul este $\\angle(BC, AB) = 90^\\circ$', l: 'BCEF' },
    { q: angleOf('AF', 'DC'), deg: 90, why: '$DC \\parallel AB$, deci unghiul este $\\angle(AF, AB) = 90^\\circ$', l: 'AFDC' },
    { q: angleOf('AF', 'BC'), deg: al <= 90 ? al : 180 - al, why: `$BC \\parallel AD$, deci unghiul este cel al dreptelor $AF$ și $AD$: ${acute(al)}`, l: 'AFBC' },
  ]
  const items = shuffle(rng, all).slice(0, int(rng, 4, 5))
  return {
    text: `Pătratul $ABCD$ și trapezul $ABEF$ ($AB \\parallel EF$), cu $m(\\angle FAB) = 90^\\circ$, sunt situate în plane diferite. Dacă $m(\\angle DAF) = ${al}^\\circ$ și $${angleOf('EB', 'AB')} = ${be}^\\circ$, determinați: ${listed(items.map((i) => `$${i.q}$`))}.`,
    solution: answers(items.map((i) => `$${i.q} = ${i.deg}^\\circ$: ${i.why}.`)),
    // a sketch: an obtuse angle DAF drawn to scale would lay the trapezoid over the square
    fig: spaceSketch({ A: [0, 0, 0], B: [4, 0, 0], C: [4, 3, 0], D: [0, 3, 0], F: [0, 0.8, 2.4], E: [2.8, 0.8, 2.4] }, { s: 'A-B-C-D-A A-F-E-B' }),
    verify: () => items.every((i) => close(lineAngle(sub(p[i.l[1]], p[i.l[0]]), sub(p[i.l[3]], p[i.l[2]])), i.deg)) && close(lineAngle(sub(p.B, p.E), sub(p.B, p.A)), be),
  }
}

/** An isosceles triangle ABC and a square EBCD out of its plane: angles through BC. (5.6, 6) */
export function isoscelesSquareAngles(rng: Rng): Made {
  const x = 2 * int(rng, 10, 80)
  const base = (180 - x) / 2
  const t = rad(int(rng, 30, 150))
  const p: Record<string, P> = { B: [-1, 0, 0], C: [1, 0, 0], A: [0, 1 / Math.tan(rad(x / 2)), 0] }
  const up: P = [0, 2 * Math.cos(t), 2 * Math.sin(t)]
  p.E = add(p.B, up)
  p.D = add(p.C, up)
  p.M = mid(p.A, p.B)
  p.N = mid(p.A, p.C)
  const all = [
    { q: angleOf('AB', 'ED'), deg: base, why: `$ED \\parallel BC$ (laturi opuse în pătratul $EBCD$), deci unghiul este $\\angle ABC = \\frac{180^\\circ - ${x}^\\circ}{2} = ${base}^\\circ$`, l: 'ABED' },
    { q: angleOf('AC', 'ED'), deg: base, why: `$ED \\parallel BC$, deci unghiul este $\\angle ACB = \\frac{180^\\circ - ${x}^\\circ}{2} = ${base}^\\circ$`, l: 'ACED' },
    { q: angleOf('MN', 'DC'), deg: 90, why: '$MN$ este linie mijlocie în triunghiul $ABC$, deci $MN \\parallel BC$, iar $DC \\perp BC$: $90^\\circ$', l: 'MNDC' },
    { q: angleOf('MN', 'EC'), deg: 45, why: '$MN \\parallel BC$, iar diagonala $EC$ a pătratului face cu latura $BC$ un unghi de $45^\\circ$', l: 'MNEC' },
    { q: angleOf('MN', 'EB'), deg: 90, why: '$MN \\parallel BC$ și $EB \\perp BC$: $90^\\circ$', l: 'MNEB' },
    { q: angleOf('MN', 'ED'), deg: 0, why: '$MN \\parallel BC$ și $BC \\parallel ED$, deci $MN \\parallel ED$: $0^\\circ$', l: 'MNED' },
  ]
  const items = [all[int(rng, 0, 1)], ...shuffle(rng, all.slice(2)).slice(0, int(rng, 2, 3))]
  return {
    text: `Fie triunghiul $ABC$ cu $[AB] \\equiv [AC]$ și $m(\\angle A) = ${x}^\\circ$, iar $EBCD$ un pătrat astfel încât $E \\notin (ABC)$. Punctele $M$ și $N$ sunt mijloacele laturilor $[AB]$, respectiv $[AC]$. Determinați: ${listed(items.map((i) => `$${i.q}$`))}.`,
    solution: answers(items.map((i) => `$${i.q} = ${i.deg}^\\circ$: ${i.why}.`)),
    fig: spaceSketch(p, { s: 'A-B-C-A B-E-D-C M-N', dot: 'M N' }),
    verify: () => items.every((i) => close(lineAngle(sub(p[i.l[1]], p[i.l[0]]), sub(p[i.l[3]], p[i.l[2]])), i.deg)),
  }
}

const SPECIAL: Record<number, { tg: string; h: (u: number) => string; k: number }> = {
  30: { tg: '\\frac{\\sqrt{3}}{3}', h: (u) => surd(u, 1, 3), k: Math.sqrt(3) },
  45: { tg: '1', h: (u) => String(u), k: 1 },
  60: { tg: '\\sqrt{3}', h: (u) => surd(u, 3, 3), k: 1 / Math.sqrt(3) },
}

/** A regular triangular prism and the midpoints of AC, A'C', BC: angles with the lateral edges. (5.6, 7) */
export function prismMidAngles(rng: Rng): Made {
  const u = int(rng, 2, 15), t = pick(rng, [30, 45, 60])
  const h = u * SPECIAL[t].k, a = 2 * u
  const A: P = [0, 0, 0], B: P = [a, 0, 0], C: P = [u, u * Math.sqrt(3), 0], up = (p: P): P => [p[0], p[1], h]
  const M = mid(A, C), N = mid(up(A), up(C)), Pp = mid(B, C)
  const c = rng() < 0.5
  return {
    text: `În prisma triunghiulară regulată $ABCA'B'C'$, punctele $M$, $N$ și $P$ sunt mijloacele segmentelor $AC$, $A'C'$, respectiv $BC$. Știind că $AA' = ${SPECIAL[t].h(u)}$ cm și $AB = ${a}$ cm, calculați: a) $${angleOf('MN', "BB'")}$; b) $${angleOf("AA'", 'NP')}$${c ? `; c) $${angleOf('MP', "A'B'")}$` : ''}.`,
    solution: lines(
      "a) $M$ și $N$ sunt mijloacele laturilor opuse $AC$ și $A'C'$ ale dreptunghiului $ACC'A'$, deci $MN \\parallel AA' \\parallel BB'$: unghiul are $0^\\circ$.",
      `b) Cum $AA' \\parallel MN$, unghiul cerut este $\\angle MNP$. $MN \\perp (ABC)$ (este paralelă cu $AA'$), deci $MN \\perp MP$, iar $MP$ este linie mijlocie în triunghiul $ABC$: $MP = \\frac{AB}{2} = ${u}$ cm. În triunghiul $NMP$, dreptunghic în $M$:`,
      show(`\\operatorname{tg}(\\angle MNP) = \\frac{MP}{MN} = \\frac{${u}}{${SPECIAL[t].h(u)}} = ${SPECIAL[t].tg} \\Rightarrow m(\\angle MNP) = ${t}^\\circ`),
      c && "c) $MP \\parallel AB$ (linie mijlocie) și $AB \\parallel A'B'$, deci $MP \\parallel A'B'$: unghiul are $0^\\circ$.",
    ),
    verify: () => close(lineAngle(sub(N, M), [0, 0, 1]), 0) && close(lineAngle([0, 0, 1], sub(Pp, N)), t) && close(lineAngle(sub(Pp, M), sub(B, A)), 0),
  }
}

/** A regular quadrilateral prism with AA' = AB·√k: OQ ∥ DC', the angle of the diagonals of a lateral face, a sine. (5.6, 8) */
export function squarePrismAngles(rng: Rng): Made {
  const a = int(rng, 2, 15)
  const [kn, kd] = pick(rng, [[1, 1], [3, 1], [1, 3]] as [number, number][])
  const hTex = kn === kd ? String(a) : kn === 3 ? surd(a, 1, 3) : surd(a, 3, 3)
  const h = a * Math.sqrt(kn / kd)
  const pts = CUBE.map((c): P => [c[0] * a, c[1] * a, c[2] * h])
  const [A, B, C, D, , B1, C1] = pts
  const O = mid(A, C), Q = mid(B, C1)
  const d = (180 / Math.PI) * 2 * Math.atan(a / h)
  const diag = d > 90 ? 180 - d : d
  const cb = [a * a * (kd + kn), kd] as const // C'B² = a²(1 + k)
  const ct = [a * a * (kd + 2 * kn), 2 * kd] as const // C'T² = C'B² − a²/2
  const [sinTex, want] = ({ '1,1': ['\\frac{\\sqrt{3}}{2}', Math.sqrt(3) / 2], '3,1': ['\\frac{\\sqrt{7}}{4}', Math.sqrt(7) / 4], '1,3': ['\\frac{\\sqrt{15}}{4}', Math.sqrt(15) / 4] } as Record<string, [string, number]>)[`${kn},${kd}`]
  const b =
    kn === kd ? "$AA' = AB$, deci $ABB'A'$ este pătrat, iar diagonalele lui sunt perpendiculare: unghiul are $90^\\circ$."
      : kn === 3 ? `$AB' = \\sqrt{AB^2 + BB'^2} = \\sqrt{${a * a} + ${3 * a * a}} = ${2 * a}$ cm, deci $IA = IB = ${a}$ cm $= AB$: triunghiul $AIB$ este echilateral, iar unghiul are $60^\\circ$.`
        : `$AB' = \\sqrt{AB^2 + BB'^2} = \\sqrt{${a * a} + ${frac(a * a, 3)}} = ${surd(2 * a, 3, 3)}$ cm, deci $IA = IA' = ${surd(a, 3, 3)}$ cm $= AA'$: triunghiul $AIA'$ este echilateral, iar unghiul are $60^\\circ$.`
  return {
    text: `În prisma patrulateră regulată $ABCDA'B'C'D'$, $AB = ${a}$ cm și $AA' = ${hTex}$ cm; $O$ este centrul bazei $ABCD$, iar $Q$ este centrul feței $BCC'B'$. a) Aflați $${angleOf('OQ', "DC'")}$. b) Calculați $${angleOf('OQ', "A'B")}$. c) Calculați $\\sin(\\angle(C'D, C'B))$.`,
    solution: lines(
      "a) $O$ este mijlocul lui $BD$, iar $Q$ al lui $BC'$, deci $OQ$ este linie mijlocie în triunghiul $BDC'$: $OQ \\parallel DC'$, iar unghiul are $0^\\circ$.",
      `b) $DC' \\parallel AB'$ ($ADC'B'$ este dreptunghi), deci $OQ \\parallel AB'$, iar unghiul cerut este cel al diagonalelor $AB'$ și $A'B$ ale dreptunghiului $ABB'A'$. Fie $I$ punctul lor de intersecție. ${b}`,
      `c) Fie $T$ mijlocul lui $BD$. $C'B = C'D = \\sqrt{${a * a} + ${frac(a * a * kn, kd)}} = ${sqrtQ(...cb)}$ cm, $BD = ${surd(a, 1, 2)}$ cm, iar în triunghiul isoscel $BC'D$, $C'T \\perp BD$ și $C'T = \\sqrt{C'B^2 - BT^2} = ${sqrtQ(...ct)}$ cm. Din aria triunghiului, $BD \\cdot C'T = C'B \\cdot C'D \\cdot \\sin(\\angle BC'D)$:`,
      show(`\\sin(\\angle BC'D) = \\frac{BD \\cdot C'T}{C'B^2} = \\frac{${surd(a, 1, 2)} \\cdot ${sqrtQ(...ct)}}{${frac(...cb)}} = ${sinTex}`),
    ),
    verify: () => {
      const s = Math.sin(rad(lineAngle(sub(D, C1), sub(B, C1))))
      return close(lineAngle(sub(Q, O), sub(C1, D)), 0) && close(lineAngle(sub(Q, O), sub(B, pts[4])), diag) && close(diag, kn === kd ? 90 : 60) &&
        close(s, want) && close(dist(B, C1) ** 2, cb[0] / cb[1]) && close(dist(C1, mid(B, D)) ** 2, ct[0] / ct[1]) && close(dist(B1, B), h)
    },
  }
}

/** A right hexagonal prism: angles of edges and long diagonals of the bases, 0°, 60°, 90°. (5.6, 9) */
export function hexPrismAngles(rng: Rng): Made {
  const N = [...'ABCDEF']
  const pt = (i: number, top: boolean): P => [Math.cos(rad(60 * i)), Math.sin(rad(60 * i)), top ? 1.7 : 0]
  type L = { name: string; u: P; kind: 'base' | 'side'; low: string; cls: number }
  const pool: L[] = []
  for (const top of [false, true]) {
    for (const [i, j] of [...[0, 1, 2, 3, 4, 5].map((i) => [i, (i + 1) % 6]), [0, 3], [1, 4], [2, 5]]) {
      const [x, y] = rng() < 0.5 ? [i, j] : [j, i]
      const u = sub(pt(y, top), pt(x, top))
      const cls = Math.round((((Math.atan2(u[1], u[0]) * 180) / Math.PI + 360) % 180) / 60) % 3
      const pr = top ? "'" : ''
      pool.push({ name: N[x] + pr + N[y] + pr, u, kind: 'base', low: N[x] + N[y], cls })
    }
  }
  for (let i = 0; i < 6; i++) pool.push({ name: `${N[i]}${N[i]}'`, u: [0, 0, 1], kind: 'side', low: '', cls: -1 })
  const items: { q: string; deg: number; why: string; ok: () => boolean }[] = []
  const seen = new Set<string>()
  while (items.length < 5) {
    const [x, y] = shuffle(rng, pool).slice(0, 2)
    if (!/'/.test(x.name + y.name) || seen.has(x.name + y.name) || x.kind === 'side' && y.kind === 'side') continue
    if (x.kind === 'base' && y.kind === 'base' && x.low === y.low) continue
    seen.add(x.name + y.name)
    let deg: number, why: string
    if (x.kind === 'side' || y.kind === 'side') [deg, why] = [90, 'muchia laterală este perpendiculară pe planele bazelor, deci pe orice dreaptă din ele']
    else {
      deg = x.cls === y.cls ? 0 : 60
      const moved = [x, y].filter((l) => l.name !== l.low).map((l) => `$${l.name} \\parallel ${l.low}$`)
      why = `${moved.join(' și ')}, deci unghiul este cel al dreptelor $${x.low}$ și $${y.low}$: ${deg === 0 ? 'sunt paralele' : 'sunt în grupe diferite'}`
    }
    items.push({ q: angleOf(x.name, y.name), deg, why, ok: () => close(lineAngle(x.u, y.u), deg) })
  }
  return {
    text: `Fie prisma hexagonală dreaptă $ABCDEFA'B'C'D'E'F'$ cu baza un hexagon regulat. Aflați măsurile unghiurilor: ${listed(items.map((i) => `$${i.q}$`))}.`,
    solution: lines(
      "Diagonalele mari împart hexagonul regulat în șase triunghiuri echilaterale. De aici, $AB \\parallel ED \\parallel FC$, $BC \\parallel FE \\parallel AD$, $CD \\parallel AF \\parallel BE$, iar două drepte din grupe diferite formează un unghi de $60^\\circ$. Fețele laterale sunt dreptunghiuri, deci laturile bazei de sus sunt paralele cu cele de jos ($A'B' \\parallel AB$, $A'D' \\parallel AD$ etc.).",
      answers(items.map((i) => `$${i.q} = ${i.deg}^\\circ$: ${i.why}.`)),
    ),
    verify: () => items.every((i) => i.ok()),
  }
}

/** Two rhombi ABCD and ABFE in different planes with CF = AD: six angles of lines. (5.6, 10) */
export function rhombiAngles(rng: Rng): Made {
  let x = 0, y = 0, w2 = 0, uy = 0
  for (;;) {
    x = 10 * int(rng, 3, 15)
    y = 2 * int(rng, 10, 80)
    if (!(Math.abs(x - y) < 60 && x + y > 60 && x + y + 60 < 360)) continue
    uy = (0.5 - Math.cos(rad(x)) * Math.cos(rad(y))) / Math.sin(rad(x))
    w2 = 1 - Math.cos(rad(y)) ** 2 - uy * uy
    if (w2 > 0.01) break
  }
  const p: Record<string, P> = { B: [0, 0, 0], A: [1, 0, 0], C: [Math.cos(rad(x)), Math.sin(rad(x)), 0], F: [Math.cos(rad(y)), uy, Math.sqrt(w2)] }
  p.D = add(p.A, p.C)
  p.E = add(p.A, p.F)
  const all = [
    { q: angleOf('EF', 'BC'), deg: Math.min(x, 180 - x), why: `$EF \\parallel AB$ (laturi opuse în rombul $ABFE$), deci unghiul este cel al dreptelor $AB$ și $BC$: ${acute(x)}`, l: 'EFBC' },
    { q: angleOf('EA', 'DC'), deg: Math.min(y, 180 - y), why: `$EA \\parallel FB$ și $DC \\parallel AB$, deci unghiul este cel al dreptelor $FB$ și $AB$: ${acute(y)}`, l: 'EADC' },
    { q: angleOf('FB', 'AD'), deg: 60, why: '$AD \\parallel BC$, deci unghiul este $\\angle FBC$. Laturile rombilor sunt egale cu $AB$, deci $BF = BC = AB$, iar $CF = AD = AB$: triunghiul $BCF$ este echilateral, iar unghiul are $60^\\circ$', l: 'FBAD' },
    { q: angleOf('ED', 'BC'), deg: 60, why: '$EF \\parallel AB \\parallel DC$ și $EF = AB = DC$, deci $EFCD$ este paralelogram și $ED \\parallel FC$. Unghiul este $\\angle FCB$; triunghiul $BCF$ este echilateral ($BF = BC = AB$, $CF = AD = AB$), deci are $60^\\circ$', l: 'EDBC' },
    { q: angleOf('ED', 'FC'), deg: 0, why: '$EF \\parallel DC$ și $EF = DC$ (ambele egale și paralele cu $AB$), deci $EFCD$ este paralelogram și $ED \\parallel FC$: $0^\\circ$', l: 'EDFC' },
    { q: angleOf('AF', 'DC'), deg: (180 - y) / 2, why: `$DC \\parallel AB$, deci unghiul este $\\angle FAB$. În rombul $ABFE$, $m(\\angle BAE) = 180^\\circ - ${y}^\\circ = ${180 - y}^\\circ$, iar diagonala $AF$ este bisectoare: $m(\\angle FAB) = ${(180 - y) / 2}^\\circ$`, l: 'AFDC' },
  ]
  const items = shuffle(rng, all).slice(0, int(rng, 4, 5))
  return {
    text: `Fie rombii $ABCD$ și $ABFE$ situați în plane diferite astfel încât $[CF] \\equiv [AD]$, $m(\\angle ABC) = ${x}^\\circ$ și $m(\\angle ABF) = ${y}^\\circ$. Determinați: ${listed(items.map((i) => `$${i.q}$`))}.`,
    solution: answers(items.map((i) => `$${i.q} = ${i.deg}^\\circ$: ${i.why}.`)),
    fig: spaceSketch(p, { s: 'A-B-C-D-A A-B-F-E-A', d: 'C-F' }),
    verify: () => close(dist(p.C, p.F), 1) && items.every((i) => close(lineAngle(sub(p[i.l[1]], p[i.l[0]]), sub(p[i.l[3]], p[i.l[2]])), i.deg)),
  }
}

// ================= 5.7: a line parallel to a plane =================

/** A triangle with a vertex in α and the opposite side parallel to α: MN ∥ α; or a parallelogram with a side in α. (5.7, 1–2) */
export function midlineParallelPlane(rng: Rng): Made {
  const pl = pick(rng, ['\\alpha', '\\beta'])
  if (rng() < 0.25) {
    const [A, B, C, D] = pick(rng, [[...'ABCD'], [...'MNPQ'], [...'EFGH'], [...'RSTU']])
    const [x, y] = pick(rng, [[A, B], [B, C]])
    const [z, t] = x === A ? [C, D] : [D, A]
    return {
      text: `Paralelogramul $${A}${B}${C}${D}$ are latura $${x}${y}$ inclusă în planul $${pl}$, iar $${z} \\notin ${pl}$. Arătați că $${z}${t} \\parallel ${pl}$.`,
      solution: `$${z}${t} \\parallel ${x}${y}$ (laturi opuse ale paralelogramului), iar $${x}${y} \\subset ${pl}$. Dreapta $${z}${t}$ nu este inclusă în plan, pentru că $${z} \\notin ${pl}$. O dreaptă exterioară unui plan, paralelă cu o dreaptă din plan, este paralelă cu planul: $${z}${t} \\parallel ${pl}$.`,
    }
  }
  const [A, B, C] = pick(rng, [['A', 'B', 'C'], ['D', 'E', 'F'], ['R', 'S', 'T']])
  const [M, N] = ['M', 'N']
  const halves = rng() < 0.3
  let first: string
  if (halves) first = `$${M}${N}$ este linie mijlocie în triunghiul $${A}${B}${C}$, deci $${M}${N} \\parallel ${B}${C}$.`
  else {
    let x = int(rng, 1, 6), y = int(rng, 1, 6)
    const g = gcd(x, y)
    ;[x, y] = [x / g, y / g]
    const k = int(rng, 1, 5)
    let m = int(rng, 1, 5)
    if (m === k) m = k + 1
    first = `$\\frac{${A}${M}}{${M}${B}} = \\frac{${k * x}}{${k * y}} = ${frac(x, y)}$ și $\\frac{${A}${N}}{${N}${C}} = \\frac{${m * x}}{${m * y}} = ${frac(x, y)}$, deci, din reciproca teoremei lui Thales, $${M}${N} \\parallel ${B}${C}$.`
    return made(`Punctele $${M} \\in (${A}${B})$ și $${N} \\in (${A}${C})$ sunt astfel încât $${A}${M} = ${k * x}$ cm, $${M}${B} = ${k * y}$ cm, $${A}${N} = ${m * x}$ cm și $${N}${C} = ${m * y}$ cm.`)
  }
  return made(`Punctele $${M}$ și $${N}$ sunt mijloacele laturilor $${A}${B}$, respectiv $${A}${C}$.`)
  function made(given: string): Made {
    return {
      text: `Un triunghi $${A}${B}${C}$ are vârful $${A}$ în planul $${pl}$, iar $${B}${C} \\parallel ${pl}$. ${given} Arătați că $${M}${N} \\parallel ${pl}$.`,
      solution: lines(
        first,
        `Planul $(${A}${B}${C})$ trece prin $${A} \\in ${pl}$ și este diferit de $${pl}$ ($${B} \\notin ${pl}$, pentru că $${B}${C} \\parallel ${pl}$), deci intersectează planul $${pl}$ după o dreaptă $d$ care trece prin $${A}$. Cum $${B}${C} \\parallel ${pl}$ și $${B}${C} \\subset (${A}${B}${C})$, avem $${B}${C} \\parallel d$.`,
        `Atunci $${M}${N} \\parallel d$, $d \\subset ${pl}$, iar $${M}${N}$ nu este inclusă în $${pl}$ ($${M}$ se află pe $${A}${B}$, care intersectează planul doar în $${A}$). Deci $${M}${N} \\parallel ${pl}$.`,
      ),
    }
  }
}

/** The sides AB, AC of a triangle cut a plane in N, M with proportional segments: BC ∥ α; or MC from BC ∥ α. (5.7, 5) */
export function ratioParallelPlane(rng: Rng): Made {
  let x = int(rng, 1, 7), y = int(rng, 1, 7)
  if (x === y) y = x + 1
  const g = gcd(x, y)
  ;[x, y] = [x / g, y / g]
  const k = int(rng, 1, 4)
  let m = int(rng, 1, 4)
  if (m === k) m = k + 1
  const [AN, NB, AM, MC] = [k * x, k * y, m * x, m * y]
  const pl = pick(rng, ['\\alpha', '\\beta'])
  const tri: Record<string, P> = { A: [0.45, 0.3, 1], B: [0, 0, 0], C: [1.1, 0.5, 0] }
  tri.N = add(tri.A, mul(sub(tri.B, tri.A), x / (x + y)))
  tri.M = add(tri.A, mul(sub(tri.C, tri.A), x / (x + y)))
  const fig = spaceSketch(tri, { s: 'A-B-C-A M-N', dot: 'M N' })
  const cut = `Punctele $M$ și $N$ se află atât în planul $${pl}$, cât și în planul $(ABC)$, deci $(ABC) \\cap ${pl} = MN$.`
  if (rng() < 0.5) return {
    text: `Laturile $AC$ și $AB$ ale triunghiului $ABC$ intersectează un plan $${pl}$ în punctele $M$, respectiv $N$. Dacă $AN = ${AN}$ cm, $NB = ${NB}$ cm, $AM = ${AM}$ cm și $MC = ${MC}$ cm, arătați că $BC \\parallel ${pl}$.`,
    solution: lines(
      cut,
      `$\\frac{AN}{NB} = \\frac{${AN}}{${NB}} = ${frac(x, y)}$ și $\\frac{AM}{MC} = \\frac{${AM}}{${MC}} = ${frac(x, y)}$, deci, din reciproca teoremei lui Thales, $MN \\parallel BC$.`,
      `Dreapta $BC$ nu este inclusă în $${pl}$ (altfel $B$ și $N$ ar fi în plan, deci întreaga dreaptă $AB$, iar ea intersectează planul doar în $N$). Cum $BC \\parallel MN$ și $MN \\subset ${pl}$, rezultă $BC \\parallel ${pl}$.`,
    ),
    fig,
    verify: () => AN * MC === NB * AM,
  }
  return {
    text: `Laturile $AC$ și $AB$ ale triunghiului $ABC$ intersectează un plan $${pl}$ în punctele $M$, respectiv $N$, iar $BC \\parallel ${pl}$. Dacă $AN = ${AN}$ cm, $NB = ${NB}$ cm și $AM = ${AM}$ cm, calculați lungimea segmentului $MC$.`,
    solution: lines(
      cut,
      `$BC \\parallel ${pl}$, iar planul $(ABC)$, care conține dreapta $BC$, taie planul $${pl}$ după $MN$, deci $BC \\parallel MN$. Din teorema lui Thales în triunghiul $ABC$:`,
      show(`\\frac{AN}{NB} = \\frac{AM}{MC} \\Rightarrow MC = \\frac{${AM} \\cdot ${NB}}{${AN}} = ${MC}\\text{ cm}`),
    ),
    fig,
    verify: () => AM * NB === AN * MC,
  }
}

/** A right trapezoid ABDE and a triangle ABC in different planes: EM ∥ (ABC) for M the midpoint of DB. (5.7, 6) */
export function trapezoidMidPlane(rng: Rng): Made {
  const [h, l, e] = rightTriangle(rng, 40)
  const AE = l, DB = 2 * l
  return {
    text: `Fie trapezul dreptunghic $ABDE$, $AE \\parallel DB$, $m(\\angle A) = 90^\\circ$, $m(\\angle D) < m(\\angle E)$, $AB = ${h}$ cm, $DB = ${DB}$ cm, $ED = ${e}$ cm, și triunghiul $ABC$, situate în plane diferite. Dacă $M$ este mijlocul lui $[DB]$: a) arătați că $EM \\parallel (ABC)$; b) calculați lungimea segmentului $EM$.`,
    solution: lines(
      `Fie $T$ proiecția lui $E$ pe $DB$. $ABTE$ este dreptunghi, deci $ET = AB = ${h}$ cm și $BT = AE$. În triunghiul dreptunghic $ETD$: $TD = \\sqrt{${e * e} - ${h * h}} = ${l}$ cm, deci $AE = BT = DB - TD = ${DB} - ${l} = ${l}$ cm.`,
      `a) $BM = \\frac{DB}{2} = ${l}$ cm $= AE$, iar $AE \\parallel BM$, deci $ABME$ este paralelogram (chiar dreptunghi) și $EM \\parallel AB$. Cum $AB \\subset (ABC)$, iar $E \\notin (ABC)$ (planele trapezului și triunghiului sunt diferite), rezultă $EM \\parallel (ABC)$.`,
      `b) $EM = AB = ${h}$ cm (laturi opuse în dreptunghiul $ABME$).`,
    ),
    fig: (() => {
      // a sketch with AE = DB/2, as in the data; the triangle lies flat, in front
      const q: Record<string, P> = { A: [0, 0, 0], B: [3, 0, 0], E: [0, 0, 1.2], D: [3, 0, 2.4], M: [3, 0, 1.2], C: [1.5, -4, 0] }
      return spaceSketch(q, { s: 'A-B-D-E-A A-C-B E-M', dot: 'M' })
    })(),
    verify: () => h * h + l * l === e * e && DB - l === AE,
  }
}

const BOX_ITEMS: { line: string; plane: string; want: LP; why: string; usesP: boolean }[] = [
  { line: 'OB', plane: "ACD'", want: 'par', usesP: false, why: "fie $P$ centrul bazei $ABCD$; $P \\in AC$, deci $P \\in (ACD')$. $BP \\parallel OD'$ și $BP = OD'$ (jumătăți ale diagonalelor paralele și egale $BD$ și $B'D'$), deci $BPD'O$ este paralelogram și $OB \\parallel PD'$. Cum $PD' \\subset (ACD')$ și $B \\notin (ACD')$, dreapta $OB$ este paralelă cu planul" },
  { line: 'OM', plane: "BDD'", want: 'in', usesP: false, why: "$O \\in B'D'$ și $M \\in BB'$, iar $B'D'$ și $BB'$ sunt incluse în planul $(BDD')$, deci $OM$ este inclusă în plan" },
  { line: 'OM', plane: "A'BD'", want: 'par', usesP: false, why: "$O$ este mijlocul lui $B'D'$, iar $M$ al lui $BB'$, deci $OM$ este linie mijlocie în triunghiul $B'BD'$ și $OM \\parallel BD'$. $BD' \\subset (A'BD')$, iar $O \\notin (A'BD')$ (planul taie fața de sus după $A'D'$), deci $OM$ este paralelă cu planul" },
  { line: 'OM', plane: 'ABC', want: 'sec', usesP: false, why: "$OM \\parallel BD'$ (linie mijlocie în triunghiul $B'BD'$), iar $BD'$ intersectează planul $(ABC)$ în $B$; o paralelă la o dreaptă secantă unui plan este și ea secantă, deci $OM$ intersectează planul" },
  { line: "A'C", plane: 'BDM', want: 'sec', usesP: false, why: "$M \\in BB'$, deci $(BDM) = (BDD')$. $A'C$ și $BD'$ sunt diagonalele dreptunghiului $A'BCD'$, deci se intersectează în mijlocul lor, punct al dreptei $BD' \\subset (BDD')$. Cum $C \\notin (BDD')$, dreapta $A'C$ este secantă planului" },
  { line: 'PM', plane: "ACD'", want: 'sec', usesP: true, why: "$P \\in AC \\subset (ACD')$, iar $M \\notin (ACD')$, deci dreapta $PM$ intersectează planul în $P$" },
  { line: 'OP', plane: "ABB'", want: 'par', usesP: true, why: "$P$ și $O$ sunt mijloacele laturilor opuse $AC$ și $A'C'$ ale dreptunghiului $ACC'A'$, deci $OP \\parallel AA'$. $AA' \\subset (ABB')$, iar $O \\notin (ABB')$, deci $OP$ este paralelă cu planul" },
  { line: 'MP', plane: "A'C'D'", want: 'sec', usesP: true, why: "$M$ și $P$ sunt mijloacele laturilor $BB'$ și $BD$ ale triunghiului $BB'D$, deci $MP \\parallel B'D$. $B'D$ intersectează planul $(A'C'D')$ în $B'$, deci și paralela ei $MP$ intersectează planul" },
  { line: 'OM', plane: "ACC'", want: 'sec', usesP: false, why: "$O \\in A'C' \\subset (ACC')$, iar $M \\notin (ACC')$, deci dreapta $OM$ intersectează planul în $O$" },
]
const LP_WORD: Record<LP, string> = { in: 'inclusă în plan', par: 'paralelă cu planul', sec: 'secantă (intersectează planul într-un singur punct)' }

/** A cuboid with the centre O of the top face and the midpoint M of BB': lines and planes. (5.7, 8–9) */
export function boxLinePlane(rng: Rng): Made {
  const items = shuffle(rng, BOX_ITEMS).slice(0, int(rng, 3, 4))
  const usesP = items.some((i) => i.usesP)
  const at = (pts: P[]) => {
    const n: Record<string, P> = Object.fromEntries(PRIMED.map((x, i) => [x, pts[i]]))
    n.O = mid(n["A'"], n["C'"])
    n.M = mid(n.B, n["B'"])
    n.P = mid(n.A, n.C)
    return n
  }
  const split = (s: string) => s.match(/[A-Z]'?/g)!
  const judge = (pts: P[]) => {
    const n = at(pts)
    return items.every((i) => {
      const [a, b] = split(i.line), [p, q, r] = split(i.plane)
      return linePlane(n[a], n[b], n[p], n[q], n[r]) === i.want
    })
  }
  return {
    text: `În paralelipipedul dreptunghic $ABCDA'B'C'D'$ notăm cu $O$ centrul feței $A'B'C'D'$${usesP ? ', cu $P$ centrul feței $ABCD$' : ''} și cu $M$ mijlocul muchiei $BB'$. Stabiliți poziția: ${listed(items.map((i) => `dreptei $${i.line}$ față de planul $(${i.plane})$`))}.`,
    solution: answers(items.map((i) => `$${i.line}$ este ${LP_WORD[i.want]}: ${i.why}.`)),
    verify: () => judge(boxPts(2, 3, 5)) && judge(boxPts(4, 4, 3)),
  }
}

// ================= 5.8: parallel planes =================

/** True or false on faces and diagonal planes of a cube: parallel, their intersection. (5.8, 1) */
export function cubePlanesTruth(rng: Rng): Made {
  const pname = (q: number[]) => `(${shuffle(rng, q).slice(0, 3).map((i) => PRIMED[i]).join('')})`
  const nrm = (pts: P[], q: number[]) => cross(sub(pts[q[1]], pts[q[0]]), sub(pts[q[2]], pts[q[0]]))
  type Item = { tex: string; truth: boolean; why: string; judge: (pts: P[]) => boolean }
  const attempt = (kind: string): Item | null => {
    const [a, b] = shuffle(rng, PLANES4).slice(0, 2)
    const [na, nb] = [pname(a), pname(b)]
    const isPar = (pts: P[]) => parallel(nrm(pts, a), nrm(pts, b))
    const par = isPar(CUBE)
    const common = a.filter((i) => b.includes(i))
    const meet = common.length ? `planele au punctul comun $${PRIMED[common[0]]}$` : 'planele nu sunt paralele, deci se intersectează după o dreaptă'
    if (kind === 'par') return { tex: `${na} \\parallel ${nb}`, truth: par, why: par ? 'fețele opuse ale cubului sunt plane paralele' : meet, judge: (p) => isPar(p) === par }
    if (kind === 'empty') return { tex: `${na} \\cap ${nb} = \\emptyset`, truth: par, why: par ? 'planele sunt paralele' : meet, judge: (p) => isPar(p) === par }
    if (kind === 'some') return { tex: `${na} \\cap ${nb} \\neq \\emptyset`, truth: !par, why: par ? 'planele sunt paralele, deci nu au puncte comune' : meet, judge: (p) => isPar(p) === par }
    if (common.length !== 2) return null
    const right = rng() < 0.5
    const other = pick(rng, a.filter((i) => !b.includes(i)))
    const shown: Seg = right ? [common[0], common[1]] : [pick(rng, common), other]
    const s = segName(PRIMED, rng() < 0.5 ? shown : [shown[1], shown[0]])
    const real = segName(PRIMED, [common[0], common[1]])
    return {
      tex: `${na} \\cap ${nb} = ${s}`,
      truth: right,
      why: right ? `$${PRIMED[common[0]]}$ și $${PRIMED[common[1]]}$ sunt puncte comune ale celor două plane distincte` : `intersecția este dreapta $${real}$, iar $${PRIMED[other]}$ nu se află în planul $${nb}$`,
      judge: (p) => [common[0], common[1]].every((i) => coplanar(p[b[0]], p[b[1]]!, p[b[2]], p[i])) && (right || !coplanar(p[b[0]], p[b[1]], p[b[2]], p[other])),
    }
  }
  const kinds = shuffle(rng, ['par', 'par', 'line', 'line', 'empty', 'some', pick(rng, ['par', 'line'])]).slice(0, 6)
  const items = kinds.map((k) => {
    const want = rng() < 0.5
    for (let t = 0; ; t++) {
      const r = attempt(k)
      if (r && (r.truth === want || t > 300)) return r
    }
  })
  return {
    text: `Fie cubul $ABCDA'B'C'D'$. Găsiți valoarea de adevăr a propozițiilor: ${listed(items.map((i) => `$${i.tex}$`))}.`,
    solution: answers(items.map((i) => `${i.truth ? 'Adevărat' : 'Fals'}: ${i.why}.`)),
    verify: () => items.every((i) => i.judge(boxPts(2, 3, 5))),
  }
}

const PYR_ITEMS: { q: string; a: string; b: string; want: LP | 'pp' | 'ps'; why: string }[] = [
  { q: '$(DOC)$ și $(VAB)$', a: 'DOC', b: 'VAB', want: 'ps', why: 'plane secante: $(DOC)$ este planul bazei, iar planele $(ABC)$ și $(VAB)$ sunt distincte și au în comun dreapta $AB$' },
  { q: '$CV$ și $(MOA)$', a: 'CV', b: 'MOA', want: 'in', why: 'dreapta este inclusă în plan: $M \\in VA$ și $O \\in AC$, deci $(MOA) = (VAC)$, care conține dreapta $CV$' },
  { q: '$MN$ și $(AOB)$', a: 'MN', b: 'AOB', want: 'par', why: 'dreapta este paralelă cu planul: $MN$ este linie mijlocie în triunghiul $VAD$, deci $MN \\parallel AD$; $AD \\subset (AOB)$ (planul bazei), iar $M \\notin (AOB)$' },
  { q: '$OM$ și $(VDC)$', a: 'OM', b: 'VDC', want: 'par', why: 'dreapta este paralelă cu planul: $OM$ este linie mijlocie în triunghiul $AVC$, deci $OM \\parallel VC \\subset (VDC)$, iar $O \\notin (VDC)$' },
  { q: '$(OMN)$ și $(VBC)$', a: 'OMN', b: 'VBC', want: 'pp', why: 'plane paralele: $OM \\parallel VC$ (linie mijlocie în triunghiul $AVC$) și $MN \\parallel AD \\parallel BC$; planul $(OMN)$ conține două drepte concurente paralele cu planul $(VBC)$' },
  { q: '$CV$ și $(MDB)$', a: 'CV', b: 'MDB', want: 'par', why: 'dreapta este paralelă cu planul: $O \\in BD$, deci $OM \\subset (MDB)$; $CV \\parallel OM$ (linie mijlocie în triunghiul $AVC$), iar $C \\notin (MDB)$' },
  { q: '$CV$ și $(AON)$', a: 'CV', b: 'AON', want: 'sec', why: 'dreapta este secantă planului: $O \\in AC$, deci $C \\in (AON)$; $V \\notin (AON)$ (altfel planul ar conține dreapta $VN$, deci și pe $D$, adică întreaga bază), deci $CV \\cap (AON) = \\{C\\}$' },
  { q: '$CV$ și $(ABD)$', a: 'CV', b: 'ABD', want: 'sec', why: 'dreapta este secantă planului: $C$ se află în planul bazei, iar $V$ nu, deci $CV \\cap (ABD) = \\{C\\}$' },
  { q: '$VB$ și $(OMN)$', a: 'VB', b: 'OMN', want: 'par', why: 'dreapta este paralelă cu planul: $OM \\parallel VC$ și $MN \\parallel BC$, deci $(OMN) \\parallel (VBC)$, iar $VB \\subset (VBC)$' },
  { q: '$MN$ și $(VBC)$', a: 'MN', b: 'VBC', want: 'par', why: 'dreapta este paralelă cu planul: $MN \\parallel AD \\parallel BC$, $BC \\subset (VBC)$, iar $M \\notin (VBC)$' },
  { q: '$BD$ și $(OMN)$', a: 'BD', b: 'OMN', want: 'sec', why: 'dreapta este secantă planului: $O \\in BD$ și $O \\in (OMN)$, iar $B \\notin (OMN)$ (planul $(OMN)$ este paralel cu $(VBC)$, care conține pe $B$), deci $BD \\cap (OMN) = \\{O\\}$' },
]

/** A regular quadrilateral pyramid with the midpoints of VA, VD and the centre O: lines and planes. (5.8, 3) */
export function pyramidPositions(rng: Rng): Made {
  const items = shuffle(rng, PYR_ITEMS).slice(0, int(rng, 4, 6))
  const judge = (h: number) => {
    const n: Record<string, P> = { A: [-1, -1, 0], B: [1, -1, 0], C: [1, 1, 0], D: [-1, 1, 0], V: [0, 0, h], O: [0, 0, 0] }
    n.M = mid(n.V, n.A)
    n.N = mid(n.V, n.D)
    return items.every((i) => {
      const [a, b] = [[...i.a].map((c) => n[c]), [...i.b].map((c) => n[c])]
      if (i.want === 'pp' || i.want === 'ps') return planes(a, b) === (i.want === 'pp' ? 'par' : 'sec')
      return linePlane(a[0], a[1], b[0], b[1], b[2]) === i.want
    })
  }
  return {
    text: `În piramida patrulateră regulată $VABCD$, punctele $M$ și $N$ sunt mijloacele muchiilor $VA$, respectiv $VD$, iar $O$ este centrul bazei. Determinați și justificați poziția relativă pentru: ${listed(items.map((i) => i.q))}.`,
    solution: answers(items.map((i) => `${i.why[0].toUpperCase()}${i.why.slice(1)}.`)),
    verify: () => judge(1.5) && judge(3),
  }
}

/** A tetrahedron and the centroids of the three faces through one vertex: their plane is parallel to the fourth face. (5.8, 15) */
export function centroidsPlanes(rng: Rng): Made {
  const L = shuffle(rng, pick(rng, [[...'ABCD'], [...'VABC'], [...'SABC'], [...'MNPQ']]))
  const [X, Y, Z, W] = L
  const n = 3 * int(rng, 2, 12)
  return {
    text: `Fie tetraedrul $${[...L].sort().join('')}$ și $G_1$, $G_2$, $G_3$ centrele de greutate ale triunghiurilor $${X}${Y}${Z}$, $${X}${Y}${W}$, respectiv $${X}${Z}${W}$. a) Arătați că $(G_1G_2G_3) \\parallel (${Y}${Z}${W})$. b) Dacă $${Y}${W} = ${n}$ cm, calculați $G_1G_3$.`,
    solution: lines(
      `a) Fie $T_1$, $T_2$, $T_3$ mijloacele segmentelor $${Y}${Z}$, $${Y}${W}$, respectiv $${Z}${W}$. Centrul de greutate se află pe mediană, la două treimi de vârf: $\\frac{${X}G_1}{${X}T_1} = \\frac{${X}G_2}{${X}T_2} = \\frac{${X}G_3}{${X}T_3} = \\frac{2}{3}$.`,
      `Din reciproca teoremei lui Thales în triunghiul $${X}T_1T_2$, $G_1G_2 \\parallel T_1T_2$; la fel, în triunghiul $${X}T_1T_3$, $G_1G_3 \\parallel T_1T_3$. Dreptele $T_1T_2$ și $T_1T_3$ sunt în planul $(${Y}${Z}${W})$, iar punctele $G_1$, $G_2$, $G_3$ nu sunt în acest plan, deci $G_1G_2 \\parallel (${Y}${Z}${W})$ și $G_1G_3 \\parallel (${Y}${Z}${W})$.`,
      `Planul $(G_1G_2G_3)$ conține două drepte concurente paralele cu planul $(${Y}${Z}${W})$, deci $(G_1G_2G_3) \\parallel (${Y}${Z}${W})$.`,
      `b) $T_1T_3$ este linie mijlocie în triunghiul $${Y}${Z}${W}$: $T_1T_3 = \\frac{${Y}${W}}{2} = ${frac(n, 2)}$ cm. Triunghiurile $${X}G_1G_3$ și $${X}T_1T_3$ sunt asemenea, cu raportul $\\frac{2}{3}$, deci $G_1G_3 = \\frac{2}{3} \\cdot ${frac(n, 2)} = ${n / 3}$ cm.`,
    ),
    verify: () => n % 3 === 0,
  }
}

/** Triangles ABC and ABD in different planes, points on AC, AB, AD in the same ratio: (MNP) ∥ (CBD). (5.8, 16) */
export function ratioPlanes(rng: Rng): Made {
  let q = 0, p = 0
  do {
    q = int(rng, 3, 11)
    p = int(rng, 1, q - 1)
  } while (gcd(p, q) !== 1)
  const r = (a: number, b: number) => `\\frac{${a}}{${b}}`
  return {
    text: `Fie triunghiurile $ABC$ și $ABD$ situate în plane diferite, iar $M \\in [AC]$, $N \\in [AB]$, $P \\in [AD]$ astfel încât $\\frac{AM}{MC} = ${r(p, q - p)}$, $\\frac{AN}{AB} = ${r(p, q)}$ și $\\frac{PD}{DA} = ${r(q - p, q)}$. Demonstrați că $(MNP) \\parallel (CBD)$.`,
    solution: lines(
      `Din $\\frac{AM}{MC} = ${r(p, q - p)}$ rezultă $\\frac{AM}{AC} = \\frac{${p}}{${p} + ${q - p}} = ${r(p, q)}$, iar din $\\frac{PD}{DA} = ${r(q - p, q)}$ rezultă $\\frac{AP}{AD} = 1 - ${r(q - p, q)} = ${r(p, q)}$.`,
      `În triunghiul $ABC$: $\\frac{AM}{AC} = \\frac{AN}{AB} = ${r(p, q)}$, deci, din reciproca teoremei lui Thales, $MN \\parallel CB$. În triunghiul $ABD$: $\\frac{AN}{AB} = \\frac{AP}{AD} = ${r(p, q)}$, deci $NP \\parallel BD$.`,
      'Dreptele $CB$ și $BD$ sunt în planul $(CBD)$, iar $N \\notin (CBD)$, deci $MN \\parallel (CBD)$ și $NP \\parallel (CBD)$. Planul $(MNP)$ conține două drepte concurente (în $N$) paralele cu planul $(CBD)$, deci $(MNP) \\parallel (CBD)$.',
    ),
    verify: () => p * q > 0 && p < q,
  }
}

/** Two parallel planes and the lines from a point A to a triangle BCD: the ratios of the perimeters and areas. (5.8, 18–19) */
export function parallelPlanesRatio(rng: Rng): Made {
  let m = 0, b = 0
  do {
    b = int(rng, 3, 15)
    m = int(rng, 1, b - 1)
  } while (gcd(m, b) !== 1)
  const viaMB = rng() < 0.4
  return {
    text: `Fie două plane paralele $\\alpha \\parallel \\beta$ și un punct $A \\notin \\alpha$, $A \\notin \\beta$, iar $B, C, D \\in \\beta$ astfel încât $AB \\cap \\alpha = \\{M\\}$, $AC \\cap \\alpha = \\{N\\}$ și $AD \\cap \\alpha = \\{P\\}$. Dacă $AM = ${m}$ cm și ${viaMB ? `$MB = ${b - m}$ cm` : `$AB = ${b}$ cm`}, calculați: a) $\\frac{P_{MNP}}{P_{BCD}}$; b) $\\frac{\\mathcal{A}_{MNP}}{\\mathcal{A}_{BCD}}$.`,
    solution: lines(
      viaMB && `$AB = AM + MB = ${m} + ${b - m} = ${b}$ cm.`,
      'Planul $(ABC)$ taie planele paralele $\\alpha$ și $\\beta$ după drepte paralele, deci $MN \\parallel BC$. La fel, $(ACD)$ dă $NP \\parallel CD$, iar $(ABD)$ dă $MP \\parallel BD$.',
      `Din teorema fundamentală a asemănării: $\\frac{MN}{BC} = \\frac{AM}{AB} = \\frac{AN}{AC}$, $\\frac{NP}{CD} = \\frac{AN}{AC}$ și $\\frac{MP}{BD} = \\frac{AM}{AB}$. Deci toate rapoartele sunt egale cu $\\frac{AM}{AB} = ${frac(m, b)}$, iar triunghiurile $MNP$ și $BCD$ sunt asemenea (cazul L.L.L.).`,
      `a) Raportul perimetrelor este raportul de asemănare: $${frac(m, b)}$.`,
      `b) Raportul ariilor este pătratul raportului de asemănare: $\\left(${frac(m, b)}\\right)^2 = ${frac(m * m, b * b)}$.`,
    ),
    verify: () => m < b,
  }
}

const geo = (id: string, joins: string, forms: Partial<Record<1 | 2 | 3, Form[]>>): Kind8 =>
  ({ id, label: id, topic: 'Geometrie', joins, forms: { 1: forms[1] ?? [], 2: forms[2] ?? [], 3: forms[3] ?? [] } })

/** All join "Distanțe și unghiuri în spațiu"; the level follows the stars of the book. */
export const KINDS: Kind8[] = [
  geo('g8g-space', 'viii-space', {
    1: [axiomsTruth, planeIntersections, twoPlanesTruth, cubeAnglesEasy, tetraMidAngles, midlineParallelPlane],
    2: [pointsCount, squareApexMidpoints, cubeRelPositions, tetraMidParallelogram, prismMidCoplanar, squareTrapezoidAngles, isoscelesSquareAngles,
      prismMidAngles, squarePrismAngles, hexPrismAngles, ratioParallelPlane, trapezoidMidPlane, boxLinePlane, pyramidPositions, cubePlanesTruth, centroidsPlanes],
    3: [collinearX, tetraLineThroughPlane, cubeAnglesHard, rhombiAngles, ratioPlanes, parallelPlanesRatio],
  }),
]
