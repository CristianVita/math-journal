// Clubul matematicienilor VIII, part I, lesson III.09 (a line perpendicular to a plane), pp. 141–145; answers on
// pp. 234–235. Exersare = level 1, Consolidare = 2, Aprofundare = 3. Skipped: the pure proofs (10, 11, 18, 30–33, 40)
// and "șapte stele" (41–43). Only ex. 2 and ex. 5 have a figure in the book.
// Book: ex. 37 does not say that BB′ and CC′ are on the same side of the plane (its answer assumes it; said here).
import { frac, int, pick, rightTriangle, root, rootParts, shuffle, surd, type Rng } from './tex'
import type { Made } from './generators'
import { lines, show, type Kind8 } from './alg8'
import { spaceSketch, solidSketch } from './figures'

// ---------- coordinates, for the checks ----------
type P = [number, number, number]
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
const along = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: P, b: P): P => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = (a: P) => Math.sqrt(dot(a, a))
const dist = (a: P, b: P) => len(sub(a, b))
const normal = (a: P, b: P, c: P) => cross(sub(b, a), sub(c, a))
const toLine = (p: P, a: P, b: P) => len(cross(sub(p, a), sub(b, a))) / dist(a, b)
const toPlane = (p: P, [a, b, c]: P[]) => Math.abs(dot(sub(p, a), normal(a, b, c))) / len(normal(a, b, c))
const area = (a: P, b: P, c: P) => len(normal(a, b, c)) / 2
const close = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))
/** The distance from a point, a parallel line or a parallel plane to a plane; NaN when they are not parallel. */
const gap = (set: P[], plane: P[]) => {
  const d = set.map((p) => toPlane(p, plane))
  return d.every((v) => close(v, d[0])) ? d[0] : NaN
}

// ---------- numbers ----------
interface Val { t: string; v: number }
const sv = (p: number, q: number, r: number): Val => ({ t: surd(p, q, r), v: (p * Math.sqrt(r)) / q })
const rv = (n: number): Val => ({ t: root(n), v: Math.sqrt(n) })
/** √(p/q) simplified. */
const rq = (p: number, q: number): Val => {
  const [k, m] = rootParts(p * q)
  return sv(k, q, m)
}
const nv = (p: number, q = 1): Val => ({ t: frac(p, q), v: p / q })
const zero: Val = { t: '0', v: 0 }
const cm = (x: Val) => (x.v === 0 ? '0' : `${x.t}\\text{ cm}`)
const L = 'abcdefgh'
const items = (l: string[]) => l.map((t, i) => `${L[i]}) ${i === l.length - 1 ? t.replace(/;$/, '.') : t}`)
/** A root that stays small once the squares are out. */
const neat = (n: number, max = 15) => n > 0 && rootParts(n)[1] <= max
/** The pairs (x, y) in the ranges that pass the test. */
const pairs = (x: [number, number], y: [number, number], ok: (x: number, y: number) => boolean) => {
  const out: [number, number][] = []
  for (let i = x[0]; i <= x[1]; i++) for (let j = y[0]; j <= y[1]; j++) if (ok(i, j)) out.push([i, j])
  return out
}
const chosen = <T,>(rng: Rng, list: T[], n: number) => shuffle(rng, list.map((_, i) => i)).slice(0, n).sort((a, b) => a - b).map((i) => list[i])

// ---------- the cube ----------
/** The vertices of the box: 0–3 the base (A, B, C, D), 4–7 above them. */
const boxPts = (x: number, y: number, z: number): P[] =>
  [[0, 0, 0], [x, 0, 0], [x, y, 0], [0, y, 0], [0, 0, z], [x, 0, z], [x, y, z], [0, y, z]]
const CUBE_NAMES = [
  ['A', 'B', 'C', 'D', "A'", "B'", "C'", "D'"],
  ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
  ['M', 'N', 'P', 'Q', "M'", "N'", "P'", "Q'"],
]
const FACES = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]]

/** p. 141, ex. 1 */
export function cmCubePerps(rng: Rng): Made {
  const names = pick(rng, CUBE_NAMES)
  const [f, g] = shuffle(rng, [0, 2, 4, 1, 3, 5]).slice(0, 2)
  const n = pick(rng, [2, 3])
  const p = boxPts(1, 1, 1)
  const word = (v: number[]) => v.map((i) => names[i]).join('')
  const plane = (i: number) => `(${word(FACES[i].slice(0, 3))})`
  const perps = (i: number) => {
    const nr = normal(p[FACES[i][0]], p[FACES[i][1]], p[FACES[i][2]])
    const out: [number, number][] = []
    for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) if (FACES[i].includes(a) !== FACES[i].includes(b) && len(cross(sub(p[b], p[a]), nr)) === 0) out.push([a, b])
    return out
  }
  const answer = (i: number) => perps(i).map((e) => `$${word(e)}$`).join(', ')
  return {
    text: lines(`Fie cubul $${names.join('')}$. Indicați:`, ...items([`${n} drepte perpendiculare pe planul $${plane(f)}$;`, `${n} drepte perpendiculare pe planul $${plane(g)}$.`])),
    solution: lines('O muchie perpendiculară pe două muchii concurente ale unei fețe este perpendiculară pe planul feței. Se pot alege oricare dintre:', ...items([`${answer(f)};`, `${answer(g)}.`])),
    noFig: true,
    verify: () => [f, g].every((i) => perps(i).length === 4 && perps(i).every(([a, b]) => {
      const u = sub(p[b], p[a])
      return dot(u, sub(p[FACES[i][1]], p[FACES[i][0]])) === 0 && dot(u, sub(p[FACES[i][3]], p[FACES[i][0]])) === 0
    })),
  }
}

// ---------- ex. 2: the cube ABCDEFGH, with its figure ----------
const EF = 'ABCDEFGH'
const at = (c: string) => boxPts(1, 1, 1)[EF.indexOf(c)]
const dirOf = (s: string) => sub(at(s[1]), at(s[0]))
const linePlane = (l: string, pl: string) => len(cross(dirOf(l), normal(at(pl[0]), at(pl[1]), at(pl[2])))) === 0
const lineLine = (a: string, b: string) => dot(dirOf(a), dirOf(b)) === 0
const CUBE_CLAIMS: [string, string, boolean, string][] = [
  ['EA', 'ABC', true, '$EA \\perp AB$ și $EA \\perp AD$'],
  ['EH', 'ABF', true, '$EH \\perp EF$ și $EH \\perp AE$'],
  ['AC', 'BDH', true, '$AC \\perp BD$ și $AC \\perp DH$'],
  ['BD', 'EAC', true, '$BD \\perp AC$ și $BD \\perp AE$'],
  ['AB', 'BCG', true, '$AB \\perp BC$ și $AB \\perp BF$'],
  ['FG', 'ABE', true, '$FG \\perp EF$ și $FG \\perp BF$'],
  ['AC', 'ABF', false, '$AC$ face cu $AB$ un unghi de $45^\\circ$'],
  ['EG', 'ADH', false, '$EG$ face cu $EH$ un unghi de $45^\\circ$'],
  ['AF', 'ABC', false, '$AF$ face cu $AB$ un unghi de $45^\\circ$'],
  ['BH', 'ABC', false, '$BH$ nu este perpendiculară pe $AB$'],
  ['AC', 'BFD', true, '$AC \\perp BD$ și $AC \\perp BF$'],
  ['AB', 'CDH', false, '$AB \\parallel CD$, deci $AB$ este paralelă cu planul'],
]
const LINE_CLAIMS: [string, string, boolean, string][] = [
  ['DB', 'EA', true, '$EA \\perp (ABC)$ și $DB \\subset (ABC)$'],
  ['AC', 'HD', true, '$HD \\perp (ABC)$ și $AC \\subset (ABC)$'],
  ['EG', 'BF', true, '$BF \\perp (EFG)$ și $EG \\subset (EFG)$'],
  ['AH', 'CD', true, '$CD \\perp (ADH)$ și $AH \\subset (ADH)$'],
  ['AC', 'AF', false, 'triunghiul $ACF$ este echilateral'],
  ['AH', 'AC', false, 'triunghiul $ACH$ este echilateral'],
  ['EG', 'AB', false, 'unghiul lor este de $45^\\circ$'],
]
const cubeFig = () => {
  const p = boxPts(1, 1, 1)
  return solidSketch(Object.fromEntries(p.map((q, i) => [EF[i], q])), 'A-B-C-D E-F-G-H A-B-F-E B-C-G-F C-D-H-G D-A-E-H', 120)
}

/** p. 141, ex. 2 */
export function cmCubeClaims(rng: Rng): Made {
  const planes = chosen(rng, CUBE_CLAIMS, 3)
  const straight = chosen(rng, LINE_CLAIMS, 1)
  const all = shuffle(rng, [...planes.map((c) => ({ c, plane: true })), ...straight.map((c) => ({ c, plane: false }))])
  return {
    text: lines('În figura alăturată este reprezentat cubul $ABCDEFGH$. Stabiliți, justificând, care dintre afirmații sunt adevărate:', ...items(all.map(({ c, plane }) => `$${c[0]} \\perp ${plane ? `(${c[1]})` : c[1]}$;`))),
    solution: lines(...items(all.map(({ c }) => `${c[2] ? 'Adevărat' : 'Fals'}: ${c[3]}.`))),
    fig: cubeFig(),
    verify: () => all.every(({ c, plane }) => (plane ? linePlane(c[0], c[1]) : lineLine(c[0], c[1])) === c[2]),
  }
}

/** p. 141, ex. 3 */
export function cmCubeDist(rng: Rng): Made {
  const a = int(rng, 2, 30), p = boxPts(a, a, a)
  const [A, B, C, D, A1, B1, C1, D1] = p
  const all: { q: string; val: Val; why: string; check: () => number }[] = [
    { q: 'd(A, (BCD))', val: zero, why: '$A \\in (BCD)$', check: () => gap([A], [B, C, D]) },
    { q: "d(B, (DCC'))", val: nv(a), why: "$BC \\perp (DCC')$, deci distanța este $BC$", check: () => gap([B], [D, C, C1]) },
    { q: "d(B, (ACC'))", val: sv(a, 2, 2), why: "$BO \\perp (ACC')$, unde $O$ este centrul pătratului $ABCD$: distanța este jumătate din $BD$", check: () => gap([B], [A, C, C1]) },
    { q: "d(A'B, (CC'D'))", val: nv(a), why: "$A'B \\parallel (CC'D')$ și distanța este $BC$", check: () => gap([A1, B], [C, C1, D1]) },
    { q: "d(AA', (BCC'))", val: nv(a), why: "$AA' \\parallel (BCC')$ și distanța este $AB$", check: () => gap([A, A1], [B, C, C1]) },
    { q: "d(BB', (ACC'))", val: sv(a, 2, 2), why: "$BB' \\parallel (ACC')$ și distanța este $d(B, (ACC')) = \\frac{BD}{2}$", check: () => gap([B, B1], [A, C, C1]) },
  ]
  const list = chosen(rng, all, 4)
  return {
    text: lines(`Fie cubul $ABCDA'B'C'D'$, cu $AB = ${a}$ cm. Calculați:`, ...items(list.map((x) => `$${x.q}$;`))),
    solution: lines(...items(list.map((x) => `$${x.q} = ${cm(x.val)}$, deoarece ${x.why}.`))),
    noFig: true,
    verify: () => list.every((x) => close(x.check(), x.val.v)),
  }
}

/** p. 142, ex. 4 */
export function cmCubeDistMid(rng: Rng): Made {
  const a = int(rng, 2, 60), p = boxPts(a, a, a)
  const [A, B, C, D, E, F, G, H] = p
  const M = mid(B, C)
  const all: { q: string; val: Val; why: string; check: () => number }[] = [
    { q: 'd(AE, (ADH))', val: zero, why: '$AE \\subset (ADH)$', check: () => gap([A, E], [A, D, H]) },
    { q: 'd(DE, (BCG))', val: nv(a), why: '$DE \\parallel (BCG)$ și distanța este $DC$', check: () => gap([D, E], [B, C, G]) },
    { q: 'd(FH, (ABC))', val: nv(a), why: '$FH \\parallel (ABC)$ și distanța este $FB$', check: () => gap([F, H], [A, B, C]) },
    { q: 'd(AM, (EFG))', val: nv(a), why: '$AM \\subset (ABC) \\parallel (EFG)$ și distanța este $AE$', check: () => gap([A, M], [E, F, G]) },
    { q: 'd(AM, (BFG))', val: zero, why: 'dreapta $AM$ intersectează planul $(BFG)$ în $M$', check: () => toPlane(M, [B, F, G]) },
  ]
  const list = chosen(rng, all.slice(0, 4), 4)
  return {
    text: lines(`Fie cubul $ABCDEFGH$, cu $AB = ${a}$ cm, și $M$ mijlocul muchiei $BC$. Calculați:`, ...items(list.map((x) => `$${x.q}$;`))),
    solution: lines(...items(list.map((x) => `$${x.q} = ${cm(x.val)}$, deoarece ${x.why}.`))),
    noFig: true,
    verify: () => list.every((x) => close(x.check(), x.val.v)),
  }
}

/** p. 142, ex. 5 */
export function cmTwoPerps(rng: Rng): Made {
  const nc = int(rng, 2, 30)
  const ma = nc + 2 * int(rng, 1, 10)
  const oe = (ma + nc) / 2
  const h = (x: number) => (6 * x) / ma
  const pts: Record<string, P> = { A: [0, 0, 0], B: [6, 0, 0], C: [8, 4, 0], D: [2, 4, 0], O: [4, 2, 0], M: [0, 0, h(ma)], N: [8, 4, h(nc)] }
  pts.E = mid(pts.M, pts.N)
  return {
    text: lines(
      `Fie paralelogramul $ABCD$, cu centrul în $O$. De aceeași parte a planului $(ABC)$ se ridică perpendicularele $MA \\perp (ABC)$ și $NC \\perp (ABC)$, astfel încât $MA = ${ma}$ cm și $NC = ${nc}$ cm. Punctul $E$ este mijlocul segmentului $MN$ (ca în figura alăturată).`,
      ...items(['Arătați că $OE \\perp (ABC)$.', 'Determinați lungimea segmentului $OE$.']),
    ),
    solution: lines(
      'a) $MA \\parallel NC$ (perpendiculare pe același plan), deci $MACN$ este un trapez dreptunghic. $O$ este mijlocul lui $AC$, iar $E$ al lui $MN$, deci $OE$ este linia mijlocie: $OE \\parallel MA$. Cum $MA \\perp (ABC)$, rezultă $OE \\perp (ABC)$.',
      `b) $OE = \\frac{MA + NC}{2} = \\frac{${ma} + ${nc}}{2} = ${oe}$ cm.`,
    ),
    fig: spaceSketch(pts, { s: 'A-B-C-D-A M-N M-A N-C A-C O-E' }),
    verify: () => {
      const A: P = [0, 0, 0], B: P = [7, 0, 0], C: P = [10, 4, 0], D: P = [3, 4, 0]
      const M: P = [A[0], A[1], ma], N: P = [C[0], C[1], nc]
      const u = sub(mid(M, N), mid(A, C))
      return dot(u, sub(B, A)) === 0 && dot(u, sub(D, A)) === 0 && close(len(u), oe)
    },
  }
}

/** p. 142, ex. 6 */
export function cmPerpFoot(rng: Rng): Made {
  const [a, b, c] = rightTriangle(rng, 130)
  return {
    text: `Punctele $A$ și $B$ sunt situate în planul $\\alpha$, iar $BM$ este perpendiculară pe planul $\\alpha$. Dacă $AB = ${a}$ cm și $BM = ${b}$ cm, calculați $AM$.`,
    solution: lines('Din $BM \\perp \\alpha$ și $AB \\subset \\alpha$ rezultă $BM \\perp AB$, deci triunghiul $ABM$ este dreptunghic în $B$.', show(`AM = \\sqrt{AB^2 + BM^2} = \\sqrt{${a * a} + ${b * b}} = ${c}\\text{ cm}`)),
    noFig: true,
    verify: () => close(dist([0, 0, 0], [a, 0, b]), c),
  }
}

/** p. 142, ex. 7 */
export function cmEquilateralPerp(rng: Rng): Made {
  const [a, b, c] = rightTriangle(rng, 130)
  return {
    text: lines(
      `Triunghiul echilateral $ABC$ este inclus în planul $\\alpha$, iar $CP$ este perpendiculară pe planul $\\alpha$.`,
      ...items(['Arătați că $PA = PB$.', `Dacă $AB = ${a}$ cm și $CP = ${b}$ cm, calculați $PA$.`]),
    ),
    solution: lines(
      'a) $CP \\perp \\alpha$, deci $CP \\perp CA$ și $CP \\perp CB$. Triunghiurile dreptunghice $PCA$ și $PCB$ au $CA = CB$ și cateta $CP$ comună, deci sunt congruente și $PA = PB$.',
      `b) $PA = \\sqrt{CA^2 + CP^2} = \\sqrt{${a * a} + ${b * b}} = ${c}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const C: P = [0, 0, 0], A: P = [a, 0, 0], B: P = [a / 2, (a * Math.sqrt(3)) / 2, 0], Q: P = [C[0], C[1], b]
      return close(dist(A, B), a) && close(dist(Q, A), dist(Q, B)) && close(dist(Q, A), c)
    },
  }
}

/** [AB, MA] with OM = √(MA² − AB²/2) a neat root. */
const CENTRE = pairs([2, 60], [2, 70], (a, l) => 2 * l * l > a * a && neat((2 * l * l - a * a) * 2))

/** p. 142, ex. 8 */
export function cmSquareCentre(rng: Rng): Made {
  const [a, l] = pick(rng, CENTRE)
  const om = rq(2 * l * l - a * a, 2)
  return {
    text: lines(
      `Fie pătratul $ABCD$ de centru $O$ și $OM$ perpendiculara pe planul pătratului.`,
      ...items(['Arătați că $MA = MB = MC = MD$.', `Dacă $AB = ${a}$ cm și $MA = ${l}$ cm, calculați $OM$.`]),
    ),
    solution: lines(
      'a) Triunghiurile $MOA$, $MOB$, $MOC$, $MOD$ sunt dreptunghice în $O$, au cateta $MO$ comună și $OA = OB = OC = OD$, deci sunt congruente, de unde $MA = MB = MC = MD$.',
      `b) $OA = \\frac{AB\\sqrt{2}}{2} = ${surd(a, 2, 2)}$ cm. În triunghiul $MOA$:`,
      show(`OM = \\sqrt{MA^2 - OA^2} = \\sqrt{${l * l} - ${frac(a * a, 2)}} = ${cm(om)}`),
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], C: P = [a, a, 0], O = mid(A, C), M: P = [O[0], O[1], om.v]
      return [A, [a, 0, 0] as P, C, [0, a, 0] as P].every((X) => close(dist(M, X), l))
    },
  }
}

/** [AB, c] with BC = c√3 and neat roots for AC and VO. */
const APEX = pairs([3, 60], [1, 59], (a, c) => c < a && neat(a * a + 3 * c * c, 7) && neat(3 * (a * a - c * c)))

/** p. 142, ex. 9 */
export function cmRectangleApex(rng: Rng): Made {
  const [a, c] = pick(rng, APEX)
  const bc2 = 3 * c * c
  const ac = rv(a * a + bc2), ao = rq(a * a + bc2, 4), vo = rq(3 * a * a - bc2, 4)
  return {
    text: lines(
      `Fie dreptunghiul $ABCD$ de centru $O$ și punctul $V$ exterior planului $(ABC)$, astfel încât $VA = VB = VC = VD$.`,
      ...items(['Arătați că $VO \\perp (ABC)$.', `Dacă $VA = AB = ${a}$ cm și $BC = ${surd(c, 1, 3)}$ cm, calculați $d(V, (ABC))$.`]),
    ),
    solution: lines(
      'a) În triunghiurile isoscele $VAC$ și $VBD$, $VO$ este mediană, deci și înălțime: $VO \\perp AC$ și $VO \\perp BD$. Rezultă $VO \\perp (ABC)$.',
      `b) $AC = \\sqrt{${a * a} + ${bc2}} = ${ac.t}$ cm, $AO = ${ao.t}$ cm. Din triunghiul $VOA$, dreptunghic în $O$:`,
      show(`d(V, (ABC)) = VO = \\sqrt{VA^2 - AO^2} = \\sqrt{${a * a} - ${frac(a * a + bc2, 4)}} = ${cm(vo)}`),
    ),
    noFig: true,
    verify: () => {
      const b = c * Math.sqrt(3), A: P = [0, 0, 0], B: P = [a, 0, 0], C: P = [a, b, 0], D: P = [0, b, 0]
      const O = mid(A, C), V: P = [O[0], O[1], vo.v]
      return [A, B, C, D].every((X) => close(dist(V, X), a)) && close(toPlane(V, [A, B, C]), vo.v)
    },
  }
}

const RAISED = pairs([2, 40], [2, 40], (a, h) => neat(2 * a * a + h * h) && neat(a * a + h * h, 30))

/** p. 142, ex. 12 */
export function cmSquarePerpA(rng: Rng): Made {
  const [a, h] = pick(rng, RAISED)
  const ac = sv(a, 1, 2), mc = rv(2 * a * a + h * h), mb = rv(a * a + h * h)
  return {
    text: lines(
      `Fie pătratul $ABCD$, cu $AB = ${a}$ cm. În punctul $A$ se ridică perpendiculara $AM$ pe planul pătratului, cu $AM = ${h}$ cm.`,
      ...items(['Calculați $AC$.', 'Calculați $MC$.', 'Verificați dacă triunghiul $MBC$ este dreptunghic.']),
    ),
    solution: lines(
      `a) $AC = AB\\sqrt{2} = ${ac.t}$ cm.`,
      `b) $AM \\perp (ABC)$, deci $AM \\perp AC$: $MC = \\sqrt{AM^2 + AC^2} = \\sqrt{${h * h} + ${2 * a * a}} = ${mc.t}$ cm.`,
      `c) $MB^2 = AM^2 + AB^2 = ${a * a + h * h}$, iar $MB^2 + BC^2 = ${a * a + h * h} + ${a * a} = ${2 * a * a + h * h} = MC^2$. Din reciproca teoremei lui Pitagora, triunghiul $MBC$ este dreptunghic în $B$.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], B: P = [a, 0, 0], C: P = [a, a, 0], M: P = [0, 0, h]
      return close(dist(A, C), ac.v) && close(dist(M, C), mc.v) && close(dist(M, B), mb.v) && dot(sub(M, B), sub(C, B)) === 0
    },
  }
}

// ---------- Consolidare ----------

/** p. 142, ex. 13 */
export function cmSquareMids(rng: Rng): Made {
  const a = 2 * int(rng, 2, 15), k = 2 * int(rng, 1, 10)
  const h = k * Math.SQRT2
  const p: P[] = [[0, 0, 0], [a, 0, 0], [a, a, 0], [0, a, 0]]
  const [A, B, C, D] = p, M: P = [0, 0, h]
  const N = mid(A, M), Q1 = mid(B, M), Q = mid(C, M)
  const half = sv(k / 2, 1, 2)
  const all: { q: string; val: Val; why: string; check: () => number }[] = [
    { q: 'd(M, AD)', val: sv(k, 1, 2), why: '$MA \\perp AD$, deci distanța este $MA$', check: () => toLine(M, A, D) },
    { q: 'd(C, (MAB))', val: nv(a), why: '$CB \\perp AB$ și $CB \\perp AM$, deci distanța este $CB$', check: () => toPlane(C, [M, A, B]) },
    { q: 'd(D, (MAC))', val: sv(a, 2, 2), why: '$DO \\perp (MAC)$, unde $O$ este centrul pătratului: distanța este $DO = \\frac{BD}{2}$', check: () => toPlane(D, [M, A, C]) },
    { q: 'd(NP, (ABC))', val: half, why: '$NP \\parallel AB$, deci $NP \\parallel (ABC)$ și distanța este $NA = \\frac{AM}{2}$', check: () => gap([N, Q1], [A, B, C]) },
    { q: 'd(PQ, (ABC))', val: half, why: '$PQ \\parallel BC$ este linie mijlocie în triunghiul $MBC$; distanța este $d(N, (ABC)) = \\frac{AM}{2}$', check: () => gap([Q1, Q], [A, B, C]) },
    { q: 'd((NPQ), (ABC))', val: half, why: '$(NPQ) \\parallel (ABC)$ și distanța este $NA = \\frac{AM}{2}$', check: () => gap([N, Q1, Q], [A, B, C]) },
  ]
  const list = chosen(rng, all, 4)
  return {
    text: lines(
      `Pe planul pătratului $ABCD$ se ridică perpendiculara $AM$ și se aleg mijloacele $N$, $P$ și $Q$ ale segmentelor $AM$, $BM$ și $CM$. Știind că $AB = ${a}$ cm și $AM = ${surd(k, 1, 2)}$ cm, calculați:`,
      ...items(list.map((x) => `$${x.q}$;`)),
    ),
    solution: lines(...items(list.map((x) => `${x.why}: $${x.q} = ${cm(x.val)}$.`))),
    noFig: true,
    verify: () => list.every((x) => close(x.check(), x.val.v)),
  }
}

/** p. 142, ex. 14 */
export function cmRectanglePerp(rng: Rng): Made {
  const [x, y, z] = rightTriangle(rng, 65)
  const h = rng() < 0.4 ? x : int(rng, 3, 40)
  const mb = rv(x * x + h * h), md = rv(y * y + h * h), d = nv(x * y, z)
  return {
    text: lines(
      `Pe planul dreptunghiului $ABCD$ se ridică perpendiculara $AM$. Se știe că $AB = ${x}$ cm, $BC = ${y}$ cm și $AM = ${h}$ cm.`,
      ...items(['Calculați $MB$ și $MD$.', 'Calculați $d(A, BD)$ și $d(B, (MAD))$.']),
    ),
    solution: lines(
      `a) $AM \\perp (ABC)$, deci triunghiurile $MAB$ și $MAD$ sunt dreptunghice în $A$: $MB = \\sqrt{${h * h} + ${x * x}} = ${mb.t}$ cm, $MD = \\sqrt{${h * h} + ${y * y}} = ${md.t}$ cm.`,
      `b) $BD = \\sqrt{${x * x} + ${y * y}} = ${z}$ cm, iar $d(A, BD) = \\frac{AB \\cdot AD}{BD} = ${d.t}$ cm. Cum $BA \\perp AD$ și $BA \\perp AM$, avem $BA \\perp (MAD)$, deci $d(B, (MAD)) = AB = ${x}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], B: P = [x, 0, 0], D: P = [0, y, 0], M: P = [0, 0, h]
      return close(dist(M, B), mb.v) && close(dist(M, D), md.v) && close(toLine(A, B, D), d.v) && close(toPlane(B, [M, A, D]), x)
    },
  }
}

/** [half the base, the height to the base, the equal side] of an isosceles triangle, all whole. */
const ISO: [number, number, number][] = []
for (let l = 5; l <= 60; l++) for (let m = 2; m < l; m++) {
  const h = Math.sqrt(l * l - m * m)
  if (Number.isInteger(h)) ISO.push([m, h, l])
}

/** p. 143, ex. 15 */
export function cmIsoscelesPerp(rng: Rng): Made {
  const [m, hm, l] = pick(rng, ISO)
  const h = int(rng, 2, 30)
  const pb = rv(l * l + h * h), pm = rv(hm * hm + h * h), d = nv(hm * m, l)
  return {
    text: lines(
      `Pe planul triunghiului isoscel $ABC$ se ridică perpendiculara $AP$. Se știe că $AB = AC = ${l}$ cm, $BC = ${2 * m}$ cm și $AP = ${h}$ cm. Fie $M$ mijlocul laturii $BC$.`,
      ...items(['Calculați $PB$.', 'Calculați $PM$.', 'Arătați că $BC \\perp (MAP)$.', 'Calculați $d(M, AB)$.']),
    ),
    solution: lines(
      `a) $PB = \\sqrt{AP^2 + AB^2} = \\sqrt{${h * h} + ${l * l}} = ${pb.t}$ cm.`,
      `b) $AM \\perp BC$, $AM = \\sqrt{${l * l} - ${m * m}} = ${hm}$ cm, deci $PM = \\sqrt{AP^2 + AM^2} = \\sqrt{${h * h} + ${hm * hm}} = ${pm.t}$ cm.`,
      'c) $BC \\perp AM$ și $BC \\perp AP$ (deoarece $AP \\perp (ABC)$), deci $BC \\perp (MAP)$.',
      `d) În triunghiul $AMB$, dreptunghic în $M$: $d(M, AB) = \\frac{AM \\cdot MB}{AB} = \\frac{${hm} \\cdot ${m}}{${l}} = ${d.t}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, hm, 0], B: P = [-m, 0, 0], C: P = [m, 0, 0], M = mid(B, C), Q: P = [0, hm, h]
      return close(dist(A, B), l) && close(dist(Q, B), pb.v) && close(dist(Q, M), pm.v) && dot(sub(C, B), sub(A, M)) === 0 && dot(sub(C, B), sub(Q, A)) === 0 && close(toLine(M, A, B), d.v)
    },
  }
}

const THIRTY = pairs([1, 20], [2, 40], (t, h) => neat(4 * t * t + h * h) && neat(h * h + 3 * t * t))

/** p. 143, ex. 16 */
export function cmRightThirty(rng: Rng): Made {
  const [t, h] = pick(rng, THIRTY)
  const c = 2 * t
  const mb = rv(c * c + h * h), ad = sv(c / 2, 1, 3), md = rv(h * h + (3 * c * c) / 4)
  return {
    text: lines(
      `Pe planul triunghiului $ABC$, dreptunghic în $A$, se ridică perpendiculara $AM$. Se știe că $AB = ${c}$ cm, $AM = ${h}$ cm și $\\angle ACB = 30^\\circ$.`,
      ...items(['Calculați $MB$.', 'Dacă $AD \\perp BC$, $D \\in BC$, calculați $AD$.', 'Calculați $MD$.', 'Calculați $d(B, (MAD))$.']),
    ),
    solution: lines(
      `a) $MB = \\sqrt{AM^2 + AB^2} = \\sqrt{${h * h} + ${c * c}} = ${mb.t}$ cm.`,
      `b) Cateta opusă unghiului de $30^\\circ$ este jumătate din ipotenuză: $BC = ${2 * c}$ cm, $AC = ${surd(c, 1, 3)}$ cm, deci $AD = \\frac{AB \\cdot AC}{BC} = ${ad.t}$ cm.`,
      `c) $MA \\perp AD$: $MD = \\sqrt{${h * h} + ${(3 * c * c) / 4}} = ${md.t}$ cm.`,
      `d) $BD \\perp AD$ și $BD \\perp AM$, deci $BD \\perp (MAD)$. Cum $\\angle BAD = 30^\\circ$, $d(B, (MAD)) = BD = \\frac{AB}{2} = ${c / 2}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], B: P = [c, 0, 0], C: P = [0, c * Math.sqrt(3), 0], M: P = [0, 0, h]
      const D = along(B, C, dot(sub(A, B), sub(C, B)) / dot(sub(C, B), sub(C, B)))
      const cosC = dot(sub(A, C), sub(B, C)) / (dist(A, C) * dist(B, C))
      return close(cosC, Math.sqrt(3) / 2) && close(dist(M, B), mb.v) && close(dist(A, D), ad.v) && close(dist(M, D), md.v) && close(toPlane(B, [M, A, D]), c / 2)
    },
  }
}

const RHOMBUS = pairs([1, 25], [2, 40], (t, h) => neat(4 * t * t + h * h, 30) && neat(h * h + 3 * t * t, 30))

/** p. 143, ex. 17 */
export function cmRhombusPerp(rng: Rng): Made {
  const [t, h] = pick(rng, RHOMBUS)
  const a = 2 * t
  const eb = rv(a * a + h * h), eo = rv(h * h + (3 * a * a) / 4), d = sv(a / 2, 1, 3)
  return {
    text: lines(
      `Pe planul rombului $ABCD$ se ridică perpendiculara $AE$. Se cunosc $AB = ${a}$ cm, $AE = ${h}$ cm și $\\angle BAD = 60^\\circ$.`,
      ...items(['Calculați $EB$.', 'Dacă $AC \\cap BD = \\{O\\}$, calculați $EO$.', 'Arătați că $BD \\perp (AEO)$.', 'Calculați $d(B, (EAD))$.']),
    ),
    solution: lines(
      `a) $EB = \\sqrt{AE^2 + AB^2} = \\sqrt{${h * h} + ${a * a}} = ${eb.t}$ cm.`,
      `b) Triunghiul $ABD$ este echilateral, deci $AO = \\frac{AB\\sqrt{3}}{2} = ${surd(a, 2, 3)}$ cm și $EO = \\sqrt{${h * h} + ${(3 * a * a) / 4}} = ${eo.t}$ cm.`,
      'c) $BD \\perp AO$ (diagonalele rombului) și $BD \\perp AE$, deci $BD \\perp (AEO)$.',
      `d) Fie $BF \\perp AD$. Cum $BF \\perp AE$, avem $BF \\perp (EAD)$, deci $d(B, (EAD)) = BF = ${d.t}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], B: P = [a, 0, 0], D: P = [a / 2, (a * Math.sqrt(3)) / 2, 0], C: P = [(3 * a) / 2, (a * Math.sqrt(3)) / 2, 0], E: P = [0, 0, h], O = mid(A, C)
      return close(dist(D, C), a) && close(dist(E, B), eb.v) && close(dist(E, O), eo.v) && close(dot(sub(D, B), sub(O, A)), 0) && close(dot(sub(D, B), sub(E, A)), 0) && close(toPlane(B, [E, A, D]), d.v)
    },
  }
}

/** p. 143, ex. 19 */
export function cmTrapezoidPerp(rng: Rng): Made {
  const a = int(rng, 2, 60), h = a * pick(rng, [1, 2, 3])
  const vals = [nv(h), rv(h * h + 4 * a * a), rv(h * h + 3 * a * a), rv(h * h + a * a)]
  return {
    text: `Pe planul trapezului isoscel $ABCD$ ($AB \\parallel CD$) se ridică perpendiculara $AP$. Se cunosc $AD = DC = ${a}$ cm, $AP = ${h}$ cm și $\\angle ABC = 60^\\circ$. Calculați distanțele de la punctul $P$ la vârfurile trapezului.`,
    solution: lines(
      `Fie $CF \\perp AB$: $BF = \\frac{BC}{2} = ${frac(a, 2)}$ cm, deci $AB = DC + 2 \\cdot BF = ${2 * a}$ cm. Cum $BC = \\frac{AB}{2}$ și $\\angle B = 60^\\circ$, triunghiul $ACB$ este dreptunghic în $C$, deci $AC = BD = ${surd(a, 1, 3)}$ cm.`,
      '$AP \\perp (ABC)$, deci triunghiurile $PAB$, $PAC$, $PAD$ sunt dreptunghice în $A$:',
      show(`PA = ${h},\\quad PB = \\sqrt{${h * h} + ${4 * a * a}} = ${vals[1].t},\\quad PC = \\sqrt{${h * h} + ${3 * a * a}} = ${vals[2].t},\\quad PD = \\sqrt{${h * h} + ${a * a}} = ${vals[3].t}\\ \\text{(cm)}`),
    ),
    noFig: true,
    verify: () => {
      const s = (a * Math.sqrt(3)) / 2
      const A: P = [0, 0, 0], B: P = [2 * a, 0, 0], C: P = [(3 * a) / 2, s, 0], D: P = [a / 2, s, 0], Q: P = [0, 0, h]
      return close(dist(A, D), a) && close(dist(D, C), a) && [A, B, C, D].every((X, i) => close(dist(Q, X), vals[i].v))
    },
  }
}

const OVER_CENTRE = pairs([1, 15], [2, 45], (t, l) => l * l > 3 * t * t && neat(l * l - 3 * t * t))

/** p. 143, ex. 20 */
export function cmEquilateralCentre(rng: Rng): Made {
  const [t, l] = pick(rng, OVER_CENTRE)
  const a = 3 * t
  const ao = sv(a / 3, 1, 3), vo = rv(l * l - (a * a) / 3)
  return {
    text: lines(
      'În centrul $O$ al triunghiului echilateral $ABC$ se ridică perpendiculara $OV$ pe planul $(ABC)$.',
      ...items(['Arătați că $VA = VB = VC$.', `Dacă $AB = ${a}$ cm și $VA = ${l}$ cm, calculați $d(V, (ABC))$.`]),
    ),
    solution: lines(
      'a) Triunghiurile $VOA$, $VOB$, $VOC$ sunt dreptunghice în $O$, cu $VO$ comună și $OA = OB = OC$, deci sunt congruente, de unde $VA = VB = VC$.',
      `b) $AO = \\frac{AB\\sqrt{3}}{3} = ${ao.t}$ cm, iar $d(V, (ABC)) = VO = \\sqrt{VA^2 - AO^2} = \\sqrt{${l * l} - ${(a * a) / 3}} = ${vo.t}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], B: P = [a, 0, 0], C: P = [a / 2, (a * Math.sqrt(3)) / 2, 0]
      const V: P = [a / 2, (a * Math.sqrt(3)) / 6, vo.v]
      return [A, B, C].every((X) => close(dist(V, X), l)) && close(toPlane(V, [A, B, C]), vo.v)
    },
  }
}

// ---------- ex. 21: true or false ----------
const X: P = [1, 0, 0], Y: P = [0, 1, 0], Zd: P = [0, 0, 1]
const parallel = (u: P, v: P) => len(cross(u, v)) === 0
const perp = (u: P, v: P) => dot(u, v) === 0
/** The statement, its truth, why, and a check on an example (true) or a counterexample (false). */
const CLAIMS: [string, boolean, string, () => boolean][] = [
  ['Dacă dreapta $d$ este perpendiculară pe două drepte conținute în planul $\\alpha$, atunci $d \\perp \\alpha$.', false, 'cele două drepte trebuie să fie concurente; dacă sunt paralele, concluzia nu rezultă', () => perp(Y, X) && !parallel(Y, Zd)],
  ['Dacă dreapta $d$ este perpendiculară pe două drepte concurente conținute în planul $\\alpha$, atunci $d \\perp \\alpha$.', true, 'este teorema de perpendicularitate a unei drepte pe un plan', () => parallel(cross(X, [1, 1, 0]), Zd)],
  ['Dacă dreptele diferite $a$ și $b$ sunt perpendiculare pe planul $\\alpha$, atunci $a \\parallel b$.', true, 'prin fiecare punct trece o singură perpendiculară pe plan și toate au aceeași direcție', () => parallel([0, 0, 2], Zd)],
  ['Dacă dreptele $a$ și $b$ sunt paralele și planul $\\alpha$ este perpendicular pe dreapta $a$, atunci $\\alpha \\perp b$.', true, 'dreapta $b$ are direcția lui $a$', () => perp([0, 0, 3], X) && perp([0, 0, 3], Y)],
  ['Dacă $a$, $b$, $c$ sunt drepte astfel încât $a \\perp b$ și $b \\perp c$, atunci $c \\perp a$.', false, 'de exemplu, în spațiu putem avea $a \\parallel c$', () => perp(X, Y) && perp(Y, X) && !perp(X, X)],
  ['Dacă planele distincte $\\alpha$ și $\\beta$ sunt perpendiculare pe dreapta $d$, atunci $\\alpha \\parallel \\beta$.', true, 'două plane diferite perpendiculare pe aceeași dreaptă nu au niciun punct comun', () => parallel(cross(X, Y), cross([1, 1, 0], [1, -1, 0]))],
  ['Dacă punctele distincte $A$ și $B$ sunt la aceeași distanță de planul $\\alpha$, atunci $AB \\parallel \\alpha$.', false, '$A$ și $B$ pot fi de o parte și de alta a planului', () => Math.abs(1) === Math.abs(-1) && !perp(sub([1, 0, -1], [0, 0, 1]), Zd)],
  ['Dacă $d \\perp \\alpha$, atunci $d$ este perpendiculară pe orice dreaptă din planul $\\alpha$.', true, 'aceasta este definiția dreptei perpendiculare pe un plan', () => perp(Zd, X) && perp(Zd, Y) && perp(Zd, [3, -2, 0])],
  ['Dacă $a \\parallel \\alpha$ și $b \\perp \\alpha$, atunci $a \\perp b$.', true, '$a$ este paralelă cu o dreaptă din $\\alpha$, pe care $b$ este perpendiculară', () => perp([2, 5, 0], Zd)],
  ['Printr-un punct exterior unei drepte trece o singură dreaptă perpendiculară pe aceasta (ca unghi a două drepte în spațiu).', false, 'în spațiu sunt o infinitate de drepte care fac cu ea un unghi drept (toate cele din planul perpendicular)', () => perp(Zd, X) && perp(Zd, Y) && !parallel(X, Y)],
  ['Printr-un punct trece un singur plan perpendicular pe o dreaptă dată.', true, 'este o teoremă din lecție', () => parallel(cross(X, Y), Zd)],
  ['Două drepte paralele cu același plan sunt paralele între ele.', false, 'ele pot fi concurente sau necoplanare', () => perp(X, Zd) && perp(Y, Zd) && !parallel(X, Y)],
  ['Două plane paralele cu aceeași dreaptă sunt paralele între ele.', false, 'de exemplu, planele $(xOy)$ și $(xOz)$ sunt paralele cu o dreaptă paralelă cu $Ox$, dar se intersectează', () => !parallel(cross(X, Y), cross(X, Zd))],
]

/** p. 143, ex. 21 */
export function cmPerpClaims(rng: Rng): Made {
  const list = shuffle(rng, CLAIMS).slice(0, 4)
  return {
    text: lines('Precizați valoarea de adevăr a fiecărei propoziții:', ...items(list.map((c) => c[0]))),
    solution: lines(...items(list.map((c) => `${c[1] ? 'Adevărat' : 'Fals'}: ${c[2]}.`))),
    noFig: true,
    verify: () => list.every((c) => c[3]()),
  }
}

/** Boxes with a whole diagonal. */
const BOXES: [number, number, number][] = []
for (let a = 2; a <= 30; a++) for (let b = 2; b <= 30; b++) for (let c = 2; c <= 40; c++) if (Number.isInteger(Math.sqrt(a * a + b * b + c * c))) BOXES.push([a, b, c])

/** p. 143, ex. 22 */
export function cmCuboidPerp(rng: Rng): Made {
  const [a, b, c] = pick(rng, BOXES)
  const d = rv(a * a + b * b + c * c)
  return {
    text: lines(`Fie paralelipipedul dreptunghic $ABCDA'B'C'D'$, în care $AB = ${a}$ cm, $BC = ${b}$ cm și $BB' = ${c}$ cm.`, ...items(["Determinați $d(D, (C'B'B))$.", "Calculați $A'C$."])),
    solution: lines(
      `a) $(C'B'B)$ este planul feței $BCC'B'$, iar $DC \\perp (BCC')$, deci $d(D, (C'B'B)) = DC = AB = ${a}$ cm.`,
      `b) $A'C = \\sqrt{AB^2 + BC^2 + BB'^2} = \\sqrt{${a * a} + ${b * b} + ${c * c}} = ${d.t}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const [, B, C, D, A1, B1, C1] = boxPts(a, b, c)
      return close(toPlane(D, [C1, B1, B]), a) && close(dist(A1, C), d.v)
    },
  }
}

/** p. 143, ex. 23 */
export function cmCubeCentre(rng: Rng): Made {
  const a = int(rng, 2, 100)
  return {
    text: lines(
      `Fie cubul $ABCDA'B'C'D'$, cu $AB = ${a}$ cm, și $O$ centrul feței $ABCD$.`,
      ...items(["Calculați $A'C$.", "Calculați $d(O, (BCC'))$.", "Arătați că $BA' \\perp (ADB')$.", "Arătați că $AC' \\perp (A'BD)$."]),
    ),
    solution: lines(
      `a) $A'C = AB\\sqrt{3} = ${surd(a, 1, 3)}$ cm.`,
      `b) Perpendiculara din $O$ pe $(BCC')$ este paralelă cu $AB$ și se oprește la mijlocul lui $BC$: $d(O, (BCC')) = \\frac{AB}{2} = ${frac(a, 2)}$ cm.`,
      "c) $BA' \\perp AB'$ (diagonalele pătratului $ABB'A'$) și $BA' \\perp AD$, deoarece $AD \\perp (ABB')$. Rezultă $BA' \\perp (ADB')$.",
      "d) Din $BA' \\perp AB'$ și $BA' \\perp B'C'$ rezultă $BA' \\perp (AB'C')$, deci $BA' \\perp AC'$. Analog $A'D \\perp AC'$. Rezultă $AC' \\perp (A'BD)$.",
    ),
    noFig: true,
    verify: () => {
      const [A, B, C, D, A1, B1, C1] = boxPts(a, a, a)
      const perpTo = (u: P, pl: P[]) => len(cross(u, normal(pl[0], pl[1], pl[2]))) === 0
      return close(dist(A1, C), a * Math.sqrt(3)) && close(toPlane(mid(A, C), [B, C, C1]), a / 2) && perpTo(sub(A1, B), [A, D, B1]) && perpTo(sub(C1, A), [A1, B, D])
    },
  }
}

/** p. 143, ex. 24 */
export function cmCubeMids(rng: Rng): Made {
  const a = 2 * int(rng, 1, 25)
  const [A, B, C, D, , B1, C1, D1] = boxPts(a, a, a)
  const M = mid(B, C), N = mid(C, D), Q = mid(B1, C1)
  const all: { q: string; val: Val; why: string; check: () => number }[] = [
    { q: "d(P, (BCC'))", val: zero, why: "$P \\in B'C' \\subset (BCC')$", check: () => toPlane(Q, [B, C, C1]) },
    { q: "d(M, (CC'D))", val: nv(a / 2), why: "$MC \\perp (CC'D)$, deci distanța este $MC$", check: () => toPlane(M, [C, C1, D]) },
    { q: "d(M, (ACC'))", val: sv(a / 4, 1, 2), why: "$M$ este mijlocul lui $BC$, deci distanța este jumătate din $d(B, (ACC')) = \\frac{BD}{2}$", check: () => toPlane(M, [A, C, C1]) },
    { q: "d(MP, (CDD'))", val: nv(a / 2), why: "$MP \\parallel CC'$, deci $MP \\parallel (CDD')$ și distanța este $MC$", check: () => gap([M, Q], [C, D, D1]) },
    { q: "d(BB', (ACC'))", val: sv(a / 2, 1, 2), why: "$BB' \\parallel (ACC')$ și distanța este $\\frac{BD}{2}$", check: () => gap([B, B1], [A, C, C1]) },
    { q: 'd(BD, (MNP))', val: sv(a / 4, 1, 2), why: "$BD \\parallel MN$, deci $BD \\parallel (MNP)$; distanța este cea de la centrul $O$ al pătratului $ABCD$ la mijlocul lui $MN$, adică un sfert din $AC$", check: () => gap([B, D], [M, N, Q]) },
  ]
  const list = chosen(rng, all, 4)
  return {
    text: lines(`Fie cubul $ABCDA'B'C'D'$, cu $AB = ${a}$ cm, și $M$, $N$, $P$ mijloacele muchiilor $BC$, $CD$ și $B'C'$. Calculați:`, ...items(list.map((x) => `$${x.q}$;`))),
    solution: lines(...items(list.map((x) => `$${x.q} = ${cm(x.val)}$, deoarece ${x.why}.`))),
    noFig: true,
    verify: () => list.every((x) => close(x.check(), x.val.v)),
  }
}

/** p. 143, ex. 25 */
export function cmCubeMidPlanes(rng: Rng): Made {
  const a = 4 * int(rng, 1, 15)
  const [A, B, C, D, A1, B1, C1, D1] = boxPts(a, a, a)
  const M = mid(A, B), N = mid(B, C), Q = mid(B1, C1)
  const all: { q: string; val: Val; why: string; check: () => number }[] = [
    { q: "d((ABD), (A'B'C'))", val: nv(a), why: "Cele două plane sunt fețele opuse ale cubului, distanța este $AA'$", check: () => gap([A, B, D], [A1, B1, C1]) },
    { q: "d((MNP), (ACC'))", val: sv(a / 4, 1, 2), why: "$(MNP) \\parallel (ACC')$ și distanța este $d(M, (ACC')) = \\frac{BD}{4}$", check: () => gap([M, N, Q], [A, C, C1]) },
    { q: "d(DD', (MNP))", val: sv((3 * a) / 4, 1, 2), why: "$DD' \\parallel (MNP)$ și distanța este $DT$, cu $\\{T\\} = BD \\cap MN$: $DT = \\frac{3}{4} \\cdot BD$", check: () => gap([D, D1], [M, N, Q]) },
    { q: "d(AA', (DNP))", val: sv(2 * a, 5, 5), why: `$AA' \\parallel (DNP)$, iar distanța este $AT \\perp DN$: $DN = ${surd(a, 2, 5)}$ cm și $AT = \\frac{2 \\cdot \\mathcal{A}_{ADN}}{DN} = \\frac{AB^2}{DN}$`, check: () => gap([A, A1], [D, N, Q]) },
  ]
  const list = chosen(rng, all, 4)
  return {
    text: lines(`Fie cubul $ABCDA'B'C'D'$, cu $AB = ${a}$ cm, și $M$, $N$, $P$ mijloacele muchiilor $AB$, $BC$ și $B'C'$. Calculați:`, ...items(list.map((x) => `$${x.q}$;`))),
    solution: lines(...items(list.map((x) => `${x.why}: $${x.q} = ${cm(x.val)}$.`))),
    noFig: true,
    verify: () => list.every((x) => close(x.check(), x.val.v)),
  }
}

/** p. 144, ex. 26 */
export function cmRightPerpC(rng: Rng): Made {
  const b = int(rng, 2, 30), k = int(rng, 1, 12)
  // CD = s·k, AC = k√r: s² + r is a square
  const [s, r] = pick(rng, [[1, 3], [2, 5], [3, 7], [1, 8], [4, 1], [5, 11]])
  const h = s * k
  const ac = sv(k, 1, r), ad = rv(h * h + k * k * r)
  return {
    text: lines(
      `Fie triunghiul $ABC$, dreptunghic în $A$, cu $AB = ${b}$ cm și $AC = ${ac.t}$ cm, și dreapta $CD$, perpendiculară pe planul triunghiului, cu $CD = ${h}$ cm.`,
      ...items(['Calculați $d(B, (DAC))$.', 'Demonstrați că $DA \\perp AB$.', 'Calculați $d(D, AB)$.']),
    ),
    solution: lines(
      `a) $CD \\perp (ABC)$, deci $CD \\perp AB$; cum $AB \\perp AC$, rezultă $AB \\perp (DAC)$ și $d(B, (DAC)) = AB = ${b}$ cm.`,
      'b) Din $AB \\perp (DAC)$ și $DA \\subset (DAC)$ rezultă $AB \\perp DA$.',
      `c) $d(D, AB) = DA = \\sqrt{CD^2 + AC^2} = \\sqrt{${h * h} + ${k * k * r}} = ${ad.t}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], B: P = [b, 0, 0], C: P = [0, ac.v, 0], D: P = [0, ac.v, h]
      return close(toPlane(B, [D, A, C]), b) && dot(sub(D, A), sub(B, A)) === 0 && close(toLine(D, A, B), ad.v)
    },
  }
}

/** p. 144, ex. 27 */
export function cmConverseRight(rng: Rng): Made {
  const x = int(rng, 2, 20), y = int(rng, 2, 20), h = int(rng, 2, 20)
  const db = rv(h * h + x * x), dc = rv(h * h + x * x + y * y)
  return {
    text: `Pe planul triunghiului $ABC$ se ridică perpendiculara $DA$. Dacă $DA = ${h}$ cm, $DB = ${db.t}$ cm, $DC = ${dc.t}$ cm și $BC = ${y}$ cm, arătați că triunghiul $ABC$ este dreptunghic.`,
    solution: lines(
      '$DA \\perp (ABC)$, deci triunghiurile $DAB$ și $DAC$ sunt dreptunghice în $A$:',
      show(`AB^2 = DB^2 - DA^2 = ${x * x}, \\qquad AC^2 = DC^2 - DA^2 = ${x * x + y * y}`),
      `Cum $AB^2 + BC^2 = ${x * x} + ${y * y} = ${x * x + y * y} = AC^2$, din reciproca teoremei lui Pitagora triunghiul $ABC$ este dreptunghic în $B$.`,
    ),
    noFig: true,
    verify: () => {
      const B: P = [0, 0, 0], A: P = [x, 0, 0], C: P = [0, y, 0], D: P = [x, 0, h]
      return close(dist(D, B), db.v) && close(dist(D, C), dc.v) && close(dist(B, C), y) && dot(sub(A, B), sub(C, B)) === 0
    },
  }
}

/** p. 144, ex. 28 */
export function cmPyramidOP(rng: Rng): Made {
  const [m, h, c] = rightTriangle(rng, 100)
  const op = nv(m * h, c)
  return {
    text: lines(
      `Fie piramida patrulateră $VABCD$, cu baza pătratul $ABCD$ de centru $O$ și muchiile laterale congruente. Fie $M$ mijlocul segmentului $BC$, $AB = ${2 * m}$ cm și $VO = ${h}$ cm.`,
      ...items(['Arătați că $VO \\perp (ABC)$.', 'Calculați $VM$.', 'Dacă $OP \\perp VM$, $P \\in VM$, calculați $OP$.', 'Demonstrați că $OP \\perp (VBC)$.']),
    ),
    solution: lines(
      'a) Triunghiurile $VAC$ și $VBD$ sunt isoscele, iar $VO$ este mediană, deci $VO \\perp AC$ și $VO \\perp BD$, adică $VO \\perp (ABC)$.',
      `b) $OM = \\frac{AB}{2} = ${m}$ cm și $VM = \\sqrt{VO^2 + OM^2} = \\sqrt{${h * h} + ${m * m}} = ${c}$ cm.`,
      `c) $OP = \\frac{VO \\cdot OM}{VM} = \\frac{${h} \\cdot ${m}}{${c}} = ${op.t}$ cm.`,
      'd) $BC \\perp OM$ și $BC \\perp VO$, deci $BC \\perp (VOM)$, de unde $BC \\perp OP$. Cum $OP \\perp VM$, rezultă $OP \\perp (VBC)$.',
    ),
    noFig: true,
    verify: () => {
      const O: P = [0, 0, 0], B: P = [m, -m, 0], C: P = [m, m, 0], V: P = [0, 0, h], M = mid(B, C)
      return close(dist(V, M), c) && close(toLine(O, V, M), op.v) && close(toPlane(O, [V, B, C]), op.v)
    },
  }
}

/** p. 144, ex. 29 */
export function cmPrismExtended(rng: Rng): Made {
  const a = int(rng, 2, 30), h = int(rng, 2, 30)
  return {
    text: lines(
      `Fie prisma triunghiulară regulată $ABCA'B'C'$, cu $AB = ${a}$ cm și $AA' = ${h}$ cm, și $E$ mijlocul muchiei $BB'$. Dreptele $AB$ și $A'E$ se intersectează în $D$.`,
      ...items(['Arătați că triunghiul $ADC$ este dreptunghic și calculați $CD$.', "Arătați că $DC \\perp (ACC')$ și calculați $d(D, (ACC'))$."]),
    ),
    solution: lines(
      `a) În triunghiul $DAA'$, $BE \\parallel AA'$ și $BE = \\frac{AA'}{2}$, deci $BE$ este linie mijlocie și $BD = AB = ${a}$ cm. Cum $BA = BD = BC$, în triunghiul $ADC$ mediana $CB$ este jumătate din latura $AD$, deci triunghiul este dreptunghic în $C$:`,
      show(`CD = \\sqrt{AD^2 - AC^2} = \\sqrt{${4 * a * a} - ${a * a}} = ${surd(a, 1, 3)}\\text{ cm}`),
      `b) $DC \\perp AC$ și $DC \\perp CC'$ (deoarece $CC' \\perp (ABC)$), deci $DC \\perp (ACC')$ și $d(D, (ACC')) = DC = ${surd(a, 1, 3)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], B: P = [a, 0, 0], C: P = [a / 2, (a * Math.sqrt(3)) / 2, 0], A1: P = [0, 0, h], E = mid(B, [B[0], B[1], h])
      const D = along(A1, E, 2)
      return close(D[2], 0) && close(D[1], 0) && close(dot(sub(A, C), sub(D, C)), 0) && close(dist(C, D), a * Math.sqrt(3)) && close(toPlane(D, [A, C, A1]), a * Math.sqrt(3))
    },
  }
}

/** p. 144, ex. 34 */
export function cmInsect(rng: Rng): Made {
  const e = pick(rng, [6, 10, 12, 18, 20, 24, 30, 36]), g = pick(rng, [2, 3, 4, 5, 6, 8])
  const total = e / 2 + (e * Math.sqrt(41)) / 6 + (e * Math.sqrt(22)) / 3
  const mass = (total * g) / 10
  const num = (x: number) => x.toFixed(3).replace('.', '{,}')
  return {
    text: `O insectă roade un cub de lemn $ABCDA'B'C'D'$ cu muchia de ${e} cm, începând din vârful $A$. Primul segment parcurs este o treime din segmentul $AM$, unde $M$ este mijlocul muchiei $C'D'$. Următorul segment este paralel cu planul $(ABC)$ și are capătul $N$ pe muchia $CC'$, iar ultimul segment are capătul în $A'$. Într-un centimetru parcurs insecta consumă $0{,}${g}$ grame de lemn. Ce cantitate de lemn mănâncă în total? (Aproximați rezultatul la ordinul miimilor.)`,
    solution: lines(
      `$AM = \\sqrt{\\left(\\frac{${e}}{2}\\right)^2 + ${e}^2 + ${e}^2} = ${frac(3 * e, 2)}$ cm, deci primul segment $AR$ are ${e / 2} cm, iar $R$ este la o treime din înălțimea cubului.`,
      `$N$ este pe $CC'$ la aceeași înălțime, $CN = ${frac(e, 3)}$ cm. Proiecția lui $RN$ pe $(ABC)$ are catetele $\\frac{5}{6}$ și $\\frac{2}{3}$ din muchie, deci $RN = ${surd(e, 6, 41)}$ cm.`,
      `$NA' = \\sqrt{A'C'^2 + C'N^2} = ${surd(e, 3, 22)}$ cm.`,
      show(`m = 0{,}${g} \\cdot \\left(${e / 2} + ${surd(e, 6, 41)} + ${surd(e, 3, 22)}\\right) \\approx ${num(mass)}\\text{ g}`),
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], M: P = [e / 2, e, e], R = along(A, M, 1 / 3), N: P = [e, e, R[2]], A1: P = [0, 0, e]
      return close(((dist(A, R) + dist(R, N) + dist(N, A1)) * g) / 10, mass)
    },
  }
}

/** p. 144, ex. 35 */
export function cmMirror(rng: Rng): Made {
  const a = int(rng, 2, 100)
  const d = sv(a, 1, 6), s = sv(a * a, 2, 2)
  return {
    text: lines(
      `Interiorul unui cub $ABCDA'B'C'D'$ cu muchia de ${a} cm este format din oglinzi perfecte. Prin vârful $B$ pătrunde în interior o rază de lumină, se reflectă pe fața $(DCC')$ și ajunge în vârful $A'$.`,
      ...items(['Determinați lungimea drumului parcurs de rază de la $B$ la $A\'$.', 'Dacă $M$ este punctul în care raza atinge fața $(DCC\')$, calculați aria triunghiului $BMA\'$.']),
    ),
    solution: lines(
      `a) Fie $A''$ simetricul lui $A'$ față de planul $(DCC')$. Drumul $BM + MA' = BM + MA'' = BA''$, iar $BA'' = \\sqrt{AB^2 + (2 \\cdot AD)^2 + AA'^2} = ${d.t}$ cm.`,
      `b) $M$ este mijlocul lui $BA''$ și $BM = MA' = ${surd(a, 2, 6)}$ cm, iar $BA' = ${surd(a, 1, 2)}$ cm. Înălțimea din $M$ a triunghiului isoscel $BMA'$ este $\\sqrt{BM^2 - \\left(\\frac{BA'}{2}\\right)^2} = ${a}$ cm, deci`,
      show(`\\mathcal{A}_{BMA'} = \\frac{BA' \\cdot ${a}}{2} = ${s.t}\\text{ cm}^2`),
    ),
    noFig: true,
    verify: () => {
      const B: P = [a, 0, 0], A1: P = [0, 0, a], A2: P = [0, 2 * a, a]
      const M = along(B, A2, (a - B[1]) / (A2[1] - B[1]))
      return close(dist(B, M) + dist(M, A1), d.v) && close(area(B, M, A1), s.v)
    },
  }
}

// ---------- Aprofundare ----------

/** [side of the square, |AM − CN|, MN]: 2a² + d² is a square. */
const SQUARE_MN: [number, number, number][] = []
for (let a = 2; a <= 60; a++) for (let d = 1; d <= 30; d++) {
  const n = Math.sqrt(2 * a * a + d * d)
  if (Number.isInteger(n)) SQUARE_MN.push([a, d, n])
}

/** p. 144, ex. 36 */
export function cmSquareTwoPerps(rng: Rng): Made {
  const [a, diff, mn] = pick(rng, SQUARE_MN)
  const q0 = int(rng, 2, 30)
  const [p, q] = rng() < 0.5 ? [q0 + diff, q0] : [q0, q0 + diff]
  const bo = sv(a, 2, 2), od = sv(a * (p + q), 2 * mn, 2)
  return {
    text: lines(
      `Pe planul pătratului $ABCD$ de centru $O$, cu $AB = ${a}$ cm, se ridică, de aceeași parte, perpendicularele $AM$ și $CN$, astfel încât $AM = ${p}$ cm și $CN = ${q}$ cm. Calculați:`,
      ...items(['distanța de la punctul $B$ la planul $(AMN)$;', 'distanța de la punctul $O$ la dreapta $MN$.']),
    ),
    solution: lines(
      `a) $AM \\parallel CN$, deci planul $(AMN)$ conține $AC$. Cum $BO \\perp AC$ și $BO \\perp AM$, avem $BO \\perp (AMN)$: $d(B, (AMN)) = BO = ${bo.t}$ cm.`,
      `b) În trapezul dreptunghic $ACNM$, $AC = ${surd(a, 1, 2)}$ cm și $MN = \\sqrt{AC^2 + (AM - CN)^2} = \\sqrt{${2 * a * a} + ${diff * diff}} = ${mn}$ cm.`,
      `Aria triunghiului $OMN$ este aria trapezului minus ariile triunghiurilor $MAO$ și $NCO$: $\\mathcal{A}_{OMN} = \\frac{AC \\cdot (AM + CN)}{4} = ${surd(a * (p + q), 4, 2)}$ cm².`,
      show(`d(O, MN) = \\frac{2 \\cdot \\mathcal{A}_{OMN}}{MN} = ${od.t}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], B: P = [a, 0, 0], C: P = [a, a, 0], M: P = [0, 0, p], N: P = [a, a, q]
      return close(toPlane(B, [A, M, N]), bo.v) && close(dist(M, N), mn) && close(toLine(mid(A, C), M, N), od.v)
    },
  }
}

/** p. 145, ex. 37 */
export function cmEquiTwoPerps(rng: Rng): Made {
  const a = 2 * int(rng, 2, 10), c = int(rng, 2, 30)
  const x1 = nv(2 * c * c + a * a, 2 * c), x2 = nv(c, 2)
  return {
    text: lines(
      `Pe planul triunghiului echilateral $ABC$, cu $AB = ${a}$ cm, se ridică, de aceeași parte a planului, perpendicularele $CC'$ și $BB'$, cu $CC' = ${c}$ cm. Calculați lungimea segmentului $BB'$ astfel încât:`,
      ...items(["triunghiul $AB'C'$ să fie dreptunghic în $C'$;", "triunghiul $AB'C'$ să fie isoscel, cu $B'C' = AB'$."]),
    ),
    solution: lines(
      `Notăm $BB' = x$. Avem $AB'^2 = x^2 + ${a * a}$, $AC'^2 = ${a * a} + ${c * c} = ${a * a + c * c}$, iar din trapezul dreptunghic $BCC'B'$: $B'C'^2 = (x - ${c})^2 + ${a * a}$.`,
      `a) $B'C'^2 + AC'^2 = AB'^2$ dă $(x - ${c})^2 + ${a * a + c * c} = x^2$, deci $x = ${x1.t}$ cm.`,
      `b) $B'C' = AB'$ dă $(x - ${c})^2 = x^2$, deci $x = ${x2.t}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [a / 2, (a * Math.sqrt(3)) / 2, 0], B: P = [0, 0, 0], C: P = [a, 0, 0], C1: P = [C[0], C[1], c]
      const B1: P = [B[0], B[1], x1.v], B2: P = [0, 0, x2.v]
      return close(dot(sub(A, C1), sub(B1, C1)), 0) && close(dist(B2, C1), dist(A, B2))
    },
  }
}

/** p. 145, ex. 38 */
export function cmOppositePerps(rng: Rng): Made {
  const a = int(rng, 2, 120), k = pick(rng, [1, 2])
  // k = 1: x = BB' = CC'; k = 2: BB' = CC' = 2x
  const x = sv(a, 2 * k, 2)
  const names = k === 1 ? "$BB' = CC' = x$" : "$BB' = CC' = 2x$"
  return {
    text: `Considerăm triunghiul echilateral $ABC$ cu latura de ${a} cm. În punctele $C$ și $B$ se ridică perpendicularele $CC'$ și $BB'$ pe planul $(ABC)$. Punctele $C'$ și $B'$ sunt situate de o parte și de alta a planului $(ABC)$, astfel încât ${names}, $x > 0$. Determinați $x$ astfel încât triunghiul $AB'C'$ să fie dreptunghic.`,
    solution: lines(
      `$AB'^2 = AC'^2 = ${a * a} + ${k === 1 ? 'x^2' : '4x^2'}$, iar $B'C'^2 = BC^2 + (BB' + CC')^2 = ${a * a} + ${4 * k * k}x^2$.`,
      "Triunghiul $AB'C'$ este isoscel, deci poate fi dreptunghic doar în $A$: $B'C'^2 = AB'^2 + AC'^2$.",
      show(`${a * a} + ${4 * k * k}x^2 = 2(${a * a} + ${k === 1 ? '' : k * k}x^2) \\Rightarrow x = ${x.t}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const B: P = [0, 0, 0], C: P = [a, 0, 0], A: P = [a / 2, (a * Math.sqrt(3)) / 2, 0]
      const h = k * x.v, B1: P = [B[0], B[1], h], C1: P = [C[0], C[1], -h]
      return close(dot(sub(B1, A), sub(C1, A)), 0)
    },
  }
}

/** [BC / 2, AD, AB, AM] with neat roots for MB and MD. */
const BISECT = ISO.flatMap(([m, hd, l]) => Array.from({ length: 39 }, (_, i) => i + 2).filter((h) => neat(l * l + h * h, 30) && neat(h * h + hd * hd, 30)).map((h) => [m, hd, l, h] as const))

/** p. 145, ex. 39 */
export function cmBisectorsPerp(rng: Rng): Made {
  const [m, hd, l, h] = pick(rng, BISECT)
  const mb = rv(l * l + h * h), md = rv(h * h + hd * hd), ef = nv(2 * m * h, h + l)
  return {
    text: lines(
      `Fie triunghiul isoscel $ABC$, cu $AB = AC = ${l}$ cm și $BC = ${2 * m}$ cm, și $D$ mijlocul laturii $BC$. În punctul $A$ se ridică perpendiculara $AM$ pe planul $(ABC)$, cu $AM = ${h}$ cm. Semidreptele $AE$ și $AF$ sunt bisectoarele unghiurilor $MAB$ și $MAC$, cu $E \\in MB$ și $F \\in MC$.`,
      ...items(['Calculați lungimile segmentelor $MB$ și $MD$.', 'Arătați că $EF \\parallel (ABC)$.', 'Calculați lungimea segmentului $EF$.']),
    ),
    solution: lines(
      `a) $MB = \\sqrt{AM^2 + AB^2} = ${mb.t}$ cm. $AD = \\sqrt{${l * l} - ${m * m}} = ${hd}$ cm, deci $MD = \\sqrt{AM^2 + AD^2} = ${md.t}$ cm.`,
      `b) Din teorema bisectoarei, $\\frac{ME}{EB} = \\frac{AM}{AB} = ${frac(h, l)}$ și $\\frac{MF}{FC} = \\frac{AM}{AC} = ${frac(h, l)}$. Din reciproca teoremei lui Thales, $EF \\parallel BC$, deci $EF \\parallel (ABC)$.`,
      `c) $\\frac{EF}{BC} = \\frac{ME}{MB} = ${frac(h, h + l)}$, deci $EF = ${ef.t}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, hd, 0], B: P = [-m, 0, 0], C: P = [m, 0, 0], M: P = [0, hd, h]
      // the bisector of MAB goes along the sum of the unit vectors and meets MB at E
      const meetOn = (end: P) => {
        const u = sub(M, A).map((v) => v / dist(M, A)) as P, w = sub(end, A).map((v) => v / dist(end, A)) as P
        const t = dist(M, A) / (dist(M, A) + dist(end, A))
        const Q = along(M, end, t)
        return { Q, ok: len(cross(sub(Q, A), [u[0] + w[0], u[1] + w[1], u[2] + w[2]])) < 1e-7 * dist(Q, A) }
      }
      const e = meetOn(B), f = meetOn(C)
      return e.ok && f.ok && close(e.Q[2], f.Q[2]) && close(dist(e.Q, f.Q), ef.v) && close(dist(M, B), mb.v) && close(dist(M, mid(B, C)), md.v)
    },
  }
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm-perp-line', label: 'Dreaptă perpendiculară pe un plan', topic: 'Geometrie',
    forms: {
      1: [cmCubePerps, cmCubeClaims, cmCubeDist, cmCubeDistMid, cmTwoPerps, cmPerpFoot, cmEquilateralPerp, cmSquareCentre, cmRectangleApex, cmSquarePerpA],
      2: [cmSquareMids, cmRectanglePerp, cmIsoscelesPerp, cmRightThirty, cmRhombusPerp, cmTrapezoidPerp, cmEquilateralCentre, cmPerpClaims, cmCuboidPerp, cmCubeCentre, cmCubeMids, cmCubeMidPlanes, cmRightPerpC, cmConverseRight, cmPyramidOP, cmPrismExtended, cmInsect, cmMirror],
      3: [cmSquareTwoPerps, cmEquiTwoPerps, cmOppositePerps, cmBisectorsPerp],
    },
  },
]
