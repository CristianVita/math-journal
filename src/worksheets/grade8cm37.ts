// Clubul matematicienilor VIII, part II: lesson II.4 (the cube, pp. 91–93) and II.5 (the regular pyramid and the
// tetrahedron, pp. 97–101); answers on pp. 143–145. Exersare = level 1, Consolidare = 2, Aprofundare = 3.
// Skipped: "șapte stele" (II.4 ex. 19–22, II.5 ex. 31–33). The pure proofs inside a problem stay in its solution.
// Only II.4 ex. 15 and ex. 17 have a figure in the book.
import { frac, int, pick, rightTriangle, rootParts, surd, type Rng } from './tex'
import type { Made } from './generators'
import { lines, type Kind8 } from './alg8'
import { solidSketch } from './figures'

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
const toPlane = (p: P, a: P, b: P, c: P) => Math.abs(dot(sub(p, a), normal(a, b, c))) / len(normal(a, b, c))
const area = (a: P, b: P, c: P) => len(normal(a, b, c)) / 2
const vol = (a: P, b: P, c: P, d: P) => Math.abs(dot(sub(d, a), normal(a, b, c))) / 6
const close = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))
const all = (...pairsOf: [number, number][]) => pairsOf.every(([a, b]) => close(a, b))

/** The regular pyramid with n base edges of length l and height h, measured from its coordinates. */
function pyramid(n: number, l: number, h: number) {
  const R = l / (2 * Math.sin(Math.PI / n))
  const B: P[] = Array.from({ length: n }, (_, i) => [R * Math.cos((2 * Math.PI * i) / n), R * Math.sin((2 * Math.PI * i) / n), 0])
  const V: P = [0, 0, h], O: P = [0, 0, 0]
  const M = mid(B[0], B[1])
  let Ab = 0, Al = 0
  for (let i = 0; i < n; i++) {
    Ab += area(O, B[i], B[(i + 1) % n])
    Al += area(V, B[i], B[(i + 1) % n])
  }
  return {
    B, V, O, M, Ab, Al, At: Ab + Al, vol: (Ab * h) / 3, ab: toLine(O, B[0], B[1]), ap: toLine(V, B[0], B[1]),
    va: dist(V, B[0]), R, edge: dist(B[0], B[1]), face: area(V, B[0], B[1]), dOface: toPlane(O, V, B[0], B[1]),
  }
}

/** The box with the vertices 0–3 (A, B, C, D) and 4–7 above them. */
const boxPts = (x: number, y: number, z: number): P[] =>
  [[0, 0, 0], [x, 0, 0], [x, y, 0], [0, y, 0], [0, 0, z], [x, 0, z], [x, y, z], [0, y, z]]
function cube(a: number) {
  const p = boxPts(a, a, a)
  const [A, B, C, D, A1, , C1] = p
  const faceArea = area(A, B, C) + area(A, C, D)
  return { p, l: dist(A, B), face: faceArea, Al: 4 * faceArea, At: 6 * faceArea, V: 6 * vol(A, B, D, A1), d: dist(A, C1), df: dist(A, C) }
}

// ---------- numbers ----------
interface Val { t: string; v: number }
/** p·√n / q, with the squares taken out. */
const s = (p: number, n = 1, q = 1): Val => {
  const [k, m] = rootParts(n)
  return { t: surd(p * k, q, m), v: (p * Math.sqrt(n)) / q }
}
const cm = (x: Val | number) => `${typeof x === 'number' ? x : x.t}\\text{ cm}`
const cm2 = (x: Val | number) => `${typeof x === 'number' ? x : x.t}\\text{ cm}^2`
const cm3 = (x: Val | number) => `${typeof x === 'number' ? x : x.t}\\text{ cm}^3`
const L = 'abcdefgh'
const items = (l: string[]) => l.map((t, i) => `${L[i]}) ${i === l.length - 1 ? t.replace(/;$/, '.') : t}`)
const ask = (intro: string, ...l: string[]) => lines(`${intro} Calculați:`, ...items(l.map((t) => `${t};`)))
const askThen = (intro: string, ...l: string[]) => lines(`${intro} calculați:`, ...items(l.map((t) => `${t};`)))
const parts = (intro: string, l: string[]) => lines(intro, ...items(l))
const answers = (...l: string[]) => lines(...l.map((t, i) => `${L[i]}) ${t}`))
const neat = (n: number, max = 15) => n > 0 && rootParts(n)[1] <= max
const isSquare = (n: number) => n > 0 && Number.isInteger(Math.sqrt(n))
/** The pairs (x, y) in the ranges that pass the test. */
const pairs = (x: [number, number], y: [number, number], ok: (x: number, y: number) => boolean) => {
  const out: [number, number][] = []
  for (let i = x[0]; i <= x[1]; i++) for (let j = y[0]; j <= y[1]; j++) if (ok(i, j)) out.push([i, j])
  return out
}
const noFig = true

// ====================================================================================================================
// II.4 — the cube
// ====================================================================================================================

/** p. 91, ex. 1 */
export function cmCubeFromEdge(rng: Rng): Made {
  const a = int(rng, 2, 40)
  return {
    text: ask(`Se consideră un cub cu muchia $l = ${a}$ cm.`, 'aria laterală a cubului', 'volumul cubului'),
    solution: answers(`$A_l = 4l^2 = 4 \\cdot ${a}^2 = ${cm2(4 * a * a)}$.`, `$V = l^3 = ${a}^3 = ${cm3(a ** 3)}$.`),
    noFig, verify: () => all([cube(a).Al, 4 * a * a], [cube(a).V, a ** 3]),
  }
}

/** p. 91, ex. 2 */
export function cmCubeEdgeSum(rng: Rng): Made {
  const a = int(rng, 2, 40), d = s(a, 3)
  return {
    text: ask(`Suma lungimilor tuturor muchiilor unui cub este de ${12 * a} cm.`, 'lungimea muchiei cubului', 'volumul cubului', 'lungimea diagonalei cubului', 'aria totală a cubului'),
    solution: answers(
      `Cubul are $12$ muchii: $l = ${12 * a} : 12 = ${cm(a)}$.`,
      `$V = l^3 = ${cm3(a ** 3)}$.`,
      `$d = l\\sqrt{3} = ${cm(d)}$.`,
      `$A_t = 6l^2 = ${cm2(6 * a * a)}$.`,
    ),
    noFig, verify: () => { const c = cube(a); return all([12 * c.l, 12 * a], [c.V, a ** 3], [c.d, d.v], [c.At, 6 * a * a]) },
  }
}

/** p. 91, ex. 3 and 4 */
export function cmCubeFaceArea(rng: Rng): Made {
  const a = int(rng, 2, 40)
  const lateral = rng() < 0.5
  return {
    text: lateral
      ? ask(`Aria laterală a unui cub este egală cu $${4 * a * a}$ cm².`, 'aria unei fețe a cubului', 'volumul cubului')
      : ask(`Un cub are aria unei fețe egală cu $${a * a}$ cm².`, 'lungimea muchiei cubului', 'volumul cubului'),
    solution: answers(
      lateral ? `Cubul are $4$ fețe laterale: aria unei fețe este $${4 * a * a} : 4 = ${cm2(a * a)}$.` : `$l^2 = ${a * a}$, deci $l = ${cm(a)}$.`,
      `${lateral ? `$l = \\sqrt{${a * a}} = ${cm(a)}$ și ` : ''}$V = l^3 = ${cm3(a ** 3)}$.`,
    ),
    noFig, verify: () => { const c = cube(a); return all([c.face, a * a], [c.Al, 4 * a * a], [c.V, a ** 3]) },
  }
}

/** p. 91, ex. 5 */
export function cmCubeTotalArea(rng: Rng): Made {
  const a = int(rng, 2, 40)
  return {
    text: ask(`Aria totală a unui cub este egală cu $${6 * a * a}$ cm².`, 'aria unei fețe a cubului', 'aria laterală a cubului', 'lungimea muchiei cubului', 'volumul cubului'),
    solution: answers(
      `Cubul are $6$ fețe: aria unei fețe este $${6 * a * a} : 6 = ${cm2(a * a)}$.`,
      `$A_l = 4 \\cdot ${a * a} = ${cm2(4 * a * a)}$.`,
      `$l = \\sqrt{${a * a}} = ${cm(a)}$.`,
      `$V = l^3 = ${cm3(a ** 3)}$.`,
    ),
    noFig, verify: () => { const c = cube(a); return all([c.At, 6 * a * a], [c.face, a * a], [c.Al, 4 * a * a], [c.V, a ** 3]) },
  }
}

/** p. 91, ex. 6 */
export function cmCubeFromFaceDiag(rng: Rng): Made {
  const a = int(rng, 2, 40), df = s(a, 2), d = s(a, 3)
  return {
    text: ask(`Diagonala feței unui cub este egală cu $${df.t}$ cm.`, 'lungimea muchiei cubului', 'lungimea diagonalei cubului', 'aria totală a cubului', 'volumul cubului'),
    solution: answers(
      `$l\\sqrt{2} = ${df.t}$, deci $l = ${cm(a)}$.`,
      `$d = l\\sqrt{3} = ${cm(d)}$.`,
      `$A_t = 6l^2 = ${cm2(6 * a * a)}$.`,
      `$V = l^3 = ${cm3(a ** 3)}$.`,
    ),
    noFig, verify: () => { const c = cube(a); return all([c.df, df.v], [c.d, d.v], [c.At, 6 * a * a], [c.V, a ** 3]) },
  }
}

/** p. 91, ex. 7 */
export function cmCubeFromDiag(rng: Rng): Made {
  const a = int(rng, 2, 40), d = s(a, 3)
  return {
    text: ask(`Diagonala unui cub are lungimea de $${d.t}$ cm.`, 'lungimea muchiei cubului', 'aria laterală a cubului', 'aria totală a cubului', 'volumul cubului'),
    solution: answers(
      `$d = l\\sqrt{3} = ${d.t}$, deci $l = ${cm(a)}$.`,
      `$A_l = 4l^2 = ${cm2(4 * a * a)}$.`,
      `$A_t = 6l^2 = ${cm2(6 * a * a)}$.`,
      `$V = l^3 = ${cm3(a ** 3)}$.`,
    ),
    noFig, verify: () => { const c = cube(a); return all([c.d, d.v], [c.Al, 4 * a * a], [c.At, 6 * a * a], [c.V, a ** 3]) },
  }
}

/** p. 91, ex. 8 */
export function cmCubeFromVol(rng: Rng): Made {
  const a = int(rng, 2, 40), df = s(a, 2), d = s(a, 3)
  return {
    text: ask(`Un cub are volumul de $${a ** 3}$ cm³.`, 'lungimea muchiei cubului', 'lungimea diagonalei unei fețe', 'aria totală a cubului', 'lungimea diagonalei cubului'),
    solution: answers(
      `$l^3 = ${a ** 3} = ${a}^3$, deci $l = ${cm(a)}$.`,
      `Diagonala feței: $l\\sqrt{2} = ${cm(df)}$.`,
      `$A_t = 6l^2 = ${cm2(6 * a * a)}$.`,
      `$d = l\\sqrt{3} = ${cm(d)}$.`,
    ),
    noFig, verify: () => { const c = cube(a); return all([c.V, a ** 3], [c.df, df.v], [c.At, 6 * a * a], [c.d, d.v]) },
  }
}

/** p. 92, ex. 9 */
export function cmCubeGrow(rng: Rng): Made {
  const a = int(rng, 2, 20), k = int(rng, 1, 8)
  const [word, m] = pick(rng, [['se dublează', 2], ['se triplează', 3], ['crește de $4$ ori', 4]] as [string, number][])
  const grow = (a + k) ** 3 - a ** 3
  return {
    text: parts(`Un cub are lungimea muchiei de ${a} cm.`, [
      `Cu cât se mărește volumul cubului dacă lungimea muchiei se mărește cu ${k} cm?`,
      `De câte ori se mărește volumul cubului dacă lungimea muchiei ${word}?`,
    ]),
    solution: answers(
      `$${a + k}^3 - ${a}^3 = ${(a + k) ** 3} - ${a ** 3} = ${cm3(grow)}$.`,
      `$\\frac{(${m} \\cdot ${a})^3}{${a}^3} = ${m}^3$, deci volumul se mărește de $${m ** 3}$ ori.`,
    ),
    noFig, verify: () => all([cube(a + k).V - cube(a).V, grow], [cube(m * a).V / cube(a).V, m ** 3]),
  }
}

/** p. 92, ex. 10 */
export function cmCubeRatios(rng: Rng): Made {
  const a = int(rng, 2, 20), m = int(rng, 2, 5)
  return {
    text: parts(`Cubul $ABCDA'B'C'D'$ are volumul egal cu $${a ** 3}$ cm³, iar cubul $MNPQM'N'P'Q'$ are $MN = ${m} \\cdot AB$. Calculați valoarea raportului dintre:`, [
      "volumul cubului $ABCDA'B'C'D'$ și volumul cubului $MNPQM'N'P'Q'$;",
      "aria totală a cubului $ABCDA'B'C'D'$ și aria totală a cubului $MNPQM'N'P'Q'$;",
      "lungimea diagonalei cubului $ABCDA'B'C'D'$ și lungimea diagonalei cubului $MNPQM'N'P'Q'$.",
    ]),
    solution: lines(
      `$AB = ${cm(a)}$, $MN = ${cm(m * a)}$, deci raportul muchiilor este $\\frac{1}{${m}}$.`,
      answers(`$\\left(\\frac{1}{${m}}\\right)^3 = \\frac{1}{${m ** 3}}$.`, `$\\left(\\frac{1}{${m}}\\right)^2 = \\frac{1}{${m * m}}$.`, `Diagonala este $l\\sqrt{3}$, deci raportul este $\\frac{1}{${m}}$.`),
    ),
    noFig, verify: () => { const x = cube(a), y = cube(m * a); return all([x.V / y.V, 1 / m ** 3], [x.At / y.At, 1 / (m * m)], [x.d / y.d, 1 / m]) },
  }
}

/** p. 92, ex. 11 */
export function cmCubeDiagSection(rng: Rng): Made {
  const a = int(rng, 2, 30), sec = s(a * a, 2), d = s(a, 3)
  return {
    text: ask(`Un cub $ABCDA'B'C'D'$ are aria secțiunii diagonale $ACC'A'$ egală cu $${sec.t}$ cm².`, 'lungimea muchiei cubului', 'lungimea diagonalei cubului', 'aria totală a cubului', 'volumul cubului'),
    solution: answers(
      `$ACC'A'$ este dreptunghi cu $AC = l\\sqrt{2}$ și $AA' = l$: $l^2\\sqrt{2} = ${sec.t}$, deci $l = ${cm(a)}$.`,
      `$d = l\\sqrt{3} = ${cm(d)}$.`,
      `$A_t = 6l^2 = ${cm2(6 * a * a)}$.`,
      `$V = l^3 = ${cm3(a ** 3)}$.`,
    ),
    noFig, verify: () => {
      const c = cube(a), [A, , C, , A1, , C1] = c.p
      return all([area(A, C, C1) + area(A, C1, A1), sec.v], [c.d, d.v], [c.At, 6 * a * a], [c.V, a ** 3])
    },
  }
}

/** p. 92, ex. 12 */
export function cmCubeTriSection(rng: Rng): Made {
  const k = int(rng, 1, 15)
  const half = rng() < 0.5
  // l = k·√2 or l = k (even)
  const a: Val = half ? s(k, 2) : s(2 * k)
  const l2 = half ? 2 * k * k : 4 * k * k
  const bd = half ? s(2 * k) : s(2 * k, 2)
  const sec = s(l2, 3, 2)
  const V = half ? s(2 * k ** 3, 2) : s(8 * k ** 3)
  return {
    text: ask(`Un cub $ABCDA'B'C'D'$ are aria secțiunii $A'BD$ egală cu $${sec.t}$ cm².`, 'lungimea segmentului $BD$', 'lungimea muchiei cubului', 'aria totală a cubului', 'volumul cubului'),
    solution: answers(
      `$A'B = A'D = BD$ (diagonale de fețe), deci $A'BD$ este echilateral: $\\frac{BD^2\\sqrt{3}}{4} = ${sec.t}$, de unde $BD^2 = ${2 * l2}$ și $BD = ${cm(bd)}$.`,
      `$l = \\frac{BD}{\\sqrt{2}} = ${cm(a)}$.`,
      `$A_t = 6l^2 = ${cm2(6 * l2)}$.`,
      `$V = l^3 = ${cm3(V)}$.`,
    ),
    noFig, verify: () => {
      const c = cube(a.v), [, B, , D, A1] = c.p
      return all([area(A1, B, D), sec.v], [dist(B, D), bd.v], [c.At, 6 * l2], [c.V, V.v])
    },
  }
}

/** p. 92, ex. 13 */
export function cmCubeMidSegment(rng: Rng): Made {
  const k = int(rng, 1, 15), a = 2 * k
  const mn = s(k, 2), bd = s(a, 2), d = s(a, 3), tri = s(a * a, 3, 2)
  return {
    text: askThen(`Fie $M$ și $N$ mijloacele muchiilor $AB$, respectiv $BC$, ale cubului $ABCDA'B'C'D'$. Știind că $MN = ${mn.t}$ cm,`, 'lungimea segmentului $BD$', 'lungimea muchiei cubului', 'lungimea diagonalei cubului', "aria triunghiului $ACD'$"),
    solution: answers(
      `$MN$ este linie mijlocie în triunghiul $ABC$: $AC = 2 \\cdot MN$ și $BD = AC = ${cm(bd)}$.`,
      `$l = \\frac{BD}{\\sqrt{2}} = ${cm(a)}$.`,
      `$d = l\\sqrt{3} = ${cm(d)}$.`,
      `Triunghiul $ACD'$ este echilateral, cu latura $${bd.t}$ cm: $A = \\frac{AC^2\\sqrt{3}}{4} = ${cm2(tri)}$.`,
    ),
    noFig, verify: () => {
      const [A, B, C, D, , , , D1] = cube(a).p
      return all([dist(mid(A, B), mid(B, C)), mn.v], [dist(B, D), bd.v], [cube(a).d, d.v], [area(A, C, D1), tri.v])
    },
  }
}

/** p. 92, ex. 14 */
export function cmCubeDiagProduct(rng: Rng): Made {
  const a = int(rng, 2, 30)
  const angle = pick(rng, [30, 30, 45])
  const tri = angle === 30 ? s(a * a, 3, 3) : s(a * a, 2, 2)
  const mb = angle === 30 ? s(2 * a, 3, 3) : s(a, 2)
  return {
    text: ask(`În cubul $ABCDA'B'C'D'$, produsul lungimilor diagonalelor bazei este egal cu $${2 * a * a}$ cm².`, 'aria totală a cubului', 'volumul cubului', `aria triunghiului $MBC$, unde $M \\in [AA']$ astfel încât $\\angle((MBC), (ADC)) = ${angle}^\\circ$`),
    solution: answers(
      `$AC = BD = l\\sqrt{2}$, deci $2l^2 = ${2 * a * a}$ și $l = ${cm(a)}$; $A_t = 6l^2 = ${cm2(6 * a * a)}$.`,
      `$V = l^3 = ${cm3(a ** 3)}$.`,
      `$BC \\perp (ABB')$, deci $BC \\perp AB$ și $BC \\perp MB$: unghiul planelor este $\\angle MBA = ${angle}^\\circ$. Atunci $MB = \\frac{AB}{\\cos ${angle}^\\circ} = ${cm(mb)}$ și $A_{MBC} = \\frac{MB \\cdot BC}{2} = ${cm2(tri)}$.`,
    ),
    noFig, verify: () => {
      const c = cube(a), [A, B, C] = c.p, M: P = [0, 0, a * Math.tan((angle * Math.PI) / 180)]
      const cos = Math.abs(dot(normal(M, B, C), normal(A, B, C))) / len(normal(M, B, C)) / len(normal(A, B, C))
      return M[2] <= a + 1e-9 && all([dist(A, C) ** 2, 2 * a * a], [c.At, 6 * a * a], [c.V, a ** 3], [cos, Math.cos((angle * Math.PI) / 180)], [area(M, B, C), tri.v], [dist(M, B), mb.v])
    },
  }
}

const boxSketch = (extra: Record<string, P>, seg: string) => {
  const p = boxPts(1, 1, 1)
  const names = ['A', 'B', 'C', 'D', "A'", "B'", "C'", "D'"]
  return solidSketch({ ...Object.fromEntries(p.map((q, i) => [names[i], q])), ...extra }, "A-B-C-D A'-B'-C'-D' A-B-B'-A' B-C-C'-B' C-D-D'-C' D-A-A'-D'", 130, { seg })
}

/** p. 92, ex. 15 */
export function cmCubeMidMN(rng: Rng): Made {
  const k = int(rng, 1, 20), a = 2 * k, mn = s(k, 3)
  const p = boxPts(1, 1, 1)
  return {
    text: parts("Se consideră cubul $ABCDA'B'C'D'$ (ca în figura alăturată). Notăm cu $M$ și $N$ mijloacele segmentelor $AB$, respectiv $BC'$.", [
      "Arătați că $AC' \\parallel (MB'C)$.",
      'Dacă $AB = l$, exprimați lungimea segmentului $MN$ în funcție de $l$.',
      `Dacă $MN = ${mn.t}$ cm, calculați volumul cubului.`,
    ]),
    solution: answers(
      "$N$ este și mijlocul lui $B'C$. În triunghiul $ABC'$, $MN$ este linie mijlocie, deci $MN \\parallel AC'$. Cum $MN \\subset (MB'C)$ și $AC' \\not\\subset (MB'C)$, rezultă $AC' \\parallel (MB'C)$.",
      "$MN = \\frac{AC'}{2} = \\frac{l\\sqrt{3}}{2}$.",
      `$\\frac{l\\sqrt{3}}{2} = ${mn.t}$, deci $l = ${cm(a)}$ și $V = ${cm3(a ** 3)}$.`,
    ),
    fig: boxSketch({ M: mid(p[0], p[1]), N: mid(p[1], p[6]) }, "B-C'"),
    verify: () => {
      const c = cube(a), [A, B, C, , , B1, C1] = c.p, M = mid(A, B), N = mid(B, C1)
      return all([dot(sub(C1, A), normal(M, B1, C)), 0], [dist(M, N), mn.v], [c.V, a ** 3]) && toPlane(A, M, B1, C) > 0.1
    },
  }
}

/** p. 92, ex. 16 */
export function cmCubeMidPlane(rng: Rng): Made {
  const a = int(rng, 2, 60), d = s(a, 3, 6)
  return {
    text: parts(`Se consideră cubul $ABCDA'B'C'D'$ cu lungimea muchiei egală cu $${a}$ cm. Punctele $M$, $N$ și $P$ sunt mijloacele muchiilor $AB$, $AD$, respectiv $AA'$.`, [
      "Demonstrați că $C'A \\perp (MNP)$.",
      'Calculați $d(A, (MNP))$.',
    ]),
    solution: answers(
      "$MN \\parallel BD$ și $BD \\perp (ACC')$, deci $MN \\perp AC'$. La fel, $MP \\parallel BA'$ și $BA' \\perp (ADC'B')$, deci $MP \\perp AC'$. Rezultă $AC' \\perp (MNP)$.",
      `În tetraedrul $AMNP$: $AM = AN = AP = ${frac(a, 2)}$ cm, muchii perpendiculare două câte două, iar $MNP$ este echilateral cu latura $${s(a, 2, 2).t}$ cm. Din volum, $d \\cdot A_{MNP} = AM \\cdot A_{ANP}$, de unde $d(A, (MNP)) = \\frac{AM\\sqrt{3}}{3} = ${cm(d)}$.`,
    ),
    noFig, verify: () => {
      const [A, B, , D, A1, , C1] = cube(a).p, M = mid(A, B), N = mid(A, D), Q = mid(A, A1)
      return all([dot(sub(C1, A), sub(N, M)), 0], [dot(sub(C1, A), sub(Q, M)), 0], [toPlane(A, M, N, Q), d.v])
    },
  }
}

/** p. 93, ex. 17 */
export function cmCubeProjections(rng: Rng): Made {
  const k = int(rng, 1, 20), a = 3 * k, ef = s(k, 3)
  const p = boxPts(1, 1, 1), E = along(p[0], p[6], 1 / 3), F = along(p[0], p[6], 2 / 3)
  return {
    text: lines(
      "Fie $E$ și $F$ proiecțiile vârfurilor $B$, respectiv $D'$, ale cubului $ABCDA'B'C'D'$ pe diagonala $AC'$ (ca în figura alăturată).",
      ...items(["Demonstrați că patrulaterul $BFD'E$ este paralelogram, dar nu este romb.", `Dacă $EF = ${ef.t}$ cm, calculați lungimea muchiei cubului și aria laterală a cubului.`]),
    ),
    solution: answers(
      "În triunghiul $ABC'$, dreptunghic în $B$, $AE = \\frac{AB^2}{AC'} = \\frac{AC'}{3}$; analog, în triunghiul $AD'C'$, $C'F = \\frac{AC'}{3}$. Deci $BE = D'F$ și $BE \\parallel D'F$ (ambele perpendiculare pe $AC'$, în planul $(ABC')$): $BFD'E$ este paralelogram. Diagonalele $BD'$ și $EF$ nu sunt perpendiculare, deci nu este romb.",
      `$EF = \\frac{AC'}{3} = \\frac{l\\sqrt{3}}{3} = ${ef.t}$, deci $l = ${cm(a)}$ și $A_l = 4l^2 = ${cm2(4 * a * a)}$.`,
    ),
    fig: boxSketch({ E, F }, "A-C' B-E D'-F"),
    verify: () => {
      const c = cube(a), [A, B, , D, , , C1, D1] = c.p, u = sub(C1, A)
      const foot = (X: P) => along(A, C1, dot(sub(X, A), u) / dot(u, u))
      const e = foot(B), f = foot(D1)
      // the diagonals of BFD'E cut in halves, and unequal neighbouring sides
      return !!D && all([dist(mid(B, D1), mid(e, f)), 0], [dist(e, f), ef.v], [c.Al, 4 * a * a]) && !close(dist(B, e), dist(B, f))
    },
  }
}

const THIRDS = pairs([0, 4], [0, 4], () => true).flatMap(([p, q]) => [3, 4, 5].filter((n) => p > 0 && p < n && q > 0 && q < n && p !== q).map((n) => [n, p, q]))

/** p. 93, ex. 18 */
export function cmCubeSkewPoints(rng: Rng): Made {
  const [n, p, q] = pick(rng, THIRDS)
  const k = int(rng, 1, 6), a = n * k
  const under = 2 * n * n + (p - q) * (p - q)
  const mn = s(k, under)
  const rel = (name: string, edge: string, x: number) => `${name} = \\frac{${x === 1 ? '' : x}${x === 1 ? edge : ` \\cdot ${edge}`}}{${n}}`
  return {
    text: askThen(`Se consideră cubul $ABCDA'B'C'D'$ și punctele $M \\in [AA']$, $N \\in [CC']$ astfel încât $${rel('AM', "AA'", p)}$ și $${rel('CN', "CC'", q)}$. Dacă $MN = ${mn.t}$ cm,`, 'lungimea muchiei cubului', 'volumul cubului'),
    solution: answers(
      `Notăm muchia cu $l$. Proiectând $N$ pe $AA'$ în $T$ ($AT = CN$), avem $NT = AC = l\\sqrt{2}$ și $MT = |AM - CN| = \\frac{${Math.abs(p - q) === 1 ? '' : Math.abs(p - q)}l}{${n}}$. Deci $MN^2 = 2l^2 + MT^2 = \\frac{${under}l^2}{${n * n}}$, $MN = l \\cdot ${s(1, under, n).t} = ${mn.t}$, de unde $l = ${cm(a)}$.`,
      `$V = l^3 = ${cm3(a ** 3)}$.`,
    ),
    noFig, verify: () => all([dist([0, 0, (p * a) / n], [a, a, (q * a) / n]), mn.v], [cube(a).V, a ** 3]),
  }
}

// ====================================================================================================================
// II.5 — the regular pyramid and the tetrahedron
// ====================================================================================================================

/** [AB/2, VO] with a neat apothem. */
const QUAD1 = pairs([2, 30], [2, 40], (m, h) => isSquare(m * m + h * h) || (m === h && m <= 30))

/** p. 97, ex. 1 */
export function cmQuadPyrBase(rng: Rng): Made {
  const [m, h] = pick(rng, QUAD1)
  const l = 2 * m, ap = s(1, m * m + h * h), V = s(l * l * h, 1, 3), Al = s(2 * l, m * m + h * h)
  return {
    text: ask(`Se consideră piramida patrulateră regulată $VABCD$, în care $AB = ${l}$ cm și înălțimea $VO = ${h}$ cm.`, 'volumul piramidei', 'lungimea apotemei bazei $ABCD$', 'lungimea apotemei piramidei', 'aria totală a piramidei'),
    solution: answers(
      `$V = \\frac{A_b \\cdot h}{3} = \\frac{${l * l} \\cdot ${h}}{3} = ${cm3(V)}$.`,
      `$a_b = \\frac{AB}{2} = ${cm(m)}$.`,
      `$a_p = \\sqrt{VO^2 + a_b^2} = \\sqrt{${h * h} + ${m * m}} = ${cm(ap)}$.`,
      `$A_t = A_b + A_l = ${l * l} + \\frac{4 \\cdot ${l} \\cdot a_p}{2} = (${l * l} + ${Al.t})\\text{ cm}^2$.`,
    ),
    noFig, verify: () => { const x = pyramid(4, l, h); return all([x.vol, V.v], [x.ab, m], [x.ap, ap.v], [x.At, l * l + Al.v]) },
  }
}

/** [AB/6·1, VO] for a triangular base: ab = m√3. */
const TRI1 = pairs([1, 12], [2, 30], (m, h) => neat(h * h + 3 * m * m))

/** p. 97, ex. 2 */
export function cmTriPyrBase(rng: Rng): Made {
  const [m, h] = pick(rng, TRI1)
  const l = 6 * m, ab = s(m, 3), n = h * h + 3 * m * m, ap = s(1, n), Ab = s(9 * m * m, 3), V = s(3 * m * m * h, 3), Al = s(9 * m, n)
  return {
    text: ask(`Se consideră piramida triunghiulară regulată $VABC$, în care $AB = ${l}$ cm și înălțimea $VO = ${h}$ cm.`, 'volumul piramidei', 'lungimea apotemei bazei $ABC$', 'lungimea apotemei piramidei', 'aria laterală a piramidei'),
    solution: answers(
      `$A_b = \\frac{AB^2\\sqrt{3}}{4} = ${cm2(Ab)}$, deci $V = \\frac{A_b \\cdot VO}{3} = ${cm3(V)}$.`,
      `$a_b = \\frac{AB\\sqrt{3}}{6} = ${cm(ab)}$.`,
      `$a_p = \\sqrt{VO^2 + a_b^2} = \\sqrt{${h * h} + ${3 * m * m}} = ${cm(ap)}$.`,
      `$A_l = \\frac{3 \\cdot AB \\cdot a_p}{2} = ${cm2(Al)}$.`,
    ),
    noFig, verify: () => { const x = pyramid(3, l, h); return all([x.vol, V.v], [x.ab, ab.v], [x.ap, ap.v], [x.Al, Al.v]) },
  }
}

/** p. 98, ex. 3 */
export function cmHexPyrEdge(rng: Rng): Made {
  const [h, l, va] = rightTriangle(rng, 75)
  const n4 = 4 * h * h + 3 * l * l, ap = s(1, n4, 2)
  const Ab = s(3 * l * l, 3, 2), V = s(l * l * h, 3, 2), Al = s(3 * l, n4, 2)
  return {
    text: ask(`Piramida hexagonală regulată $VABCDEF$ are muchia laterală $VA = ${va}$ cm și înălțimea $VO = ${h}$ cm.`, 'lungimea muchiei bazei $ABCDEF$', 'volumul piramidei', 'lungimea apotemei piramidei', 'aria totală a piramidei'),
    solution: answers(
      `$AB = OA = \\sqrt{VA^2 - VO^2} = \\sqrt{${va * va} - ${h * h}} = ${cm(l)}$.`,
      `$A_b = \\frac{3 \\cdot AB^2\\sqrt{3}}{2} = ${cm2(Ab)}$, $V = \\frac{A_b \\cdot VO}{3} = ${cm3(V)}$.`,
      `$a_p = \\sqrt{VA^2 - \\left(\\frac{AB}{2}\\right)^2} = \\sqrt{${va * va} - ${frac(l * l, 4)}} = ${cm(ap)}$.`,
      `$A_t = A_b + \\frac{6 \\cdot AB \\cdot a_p}{2} = (${Ab.t} + ${Al.t})\\text{ cm}^2$.`,
    ),
    noFig, verify: () => { const x = pyramid(6, l, h); return all([x.va, va], [x.vol, V.v], [x.ap, ap.v], [x.At, Ab.v + Al.v]) },
  }
}

/** p. 98, ex. 4 */
export function cmTetraBasics(rng: Rng): Made {
  const a = int(rng, 2, 60)
  const At = s(a * a, 3), h = s(a, 6, 3), V = s(a ** 3, 2, 12)
  return {
    text: ask(`Tetraedrul regulat $ABCD$ are $AB = ${a}$ cm.`, 'aria totală a tetraedrului', 'valoarea raportului $\\frac{A_l}{A_t}$', 'înălțimea tetraedrului', 'volumul tetraedrului'),
    solution: answers(
      `$A_t = 4 \\cdot \\frac{AB^2\\sqrt{3}}{4} = ${cm2(At)}$.`,
      'Toate cele $4$ fețe au aceeași arie, iar $3$ sunt laterale: $\\frac{A_l}{A_t} = \\frac{3}{4}$.',
      `$h = \\frac{a\\sqrt{6}}{3} = ${cm(h)}$.`,
      `$V = \\frac{a^3\\sqrt{2}}{12} = ${cm3(V)}$.`,
    ),
    noFig, verify: () => { const x = pyramid(3, a, h.v); return all([x.va, a], [x.At, At.v], [x.Al / x.At, 0.75], [x.vol, V.v]) },
  }
}

/** p. 98, ex. 5 */
export function cmQuadPyrApH(rng: Rng): Made {
  const [m, h, ap] = rightTriangle(rng, 75)
  const l = 2 * m, V = s(l * l * h, 1, 3)
  return {
    text: ask(`În piramida patrulateră regulată $VABCD$, lungimea apotemei piramidei este egală cu ${ap} cm și înălțimea $VO$ este egală cu ${h} cm.`, 'lungimea apotemei bazei $ABCD$', 'lungimea muchiei bazei $ABCD$', 'volumul piramidei $VABCD$', 'aria totală a piramidei $VABCD$'),
    solution: answers(
      `$a_b = \\sqrt{a_p^2 - VO^2} = \\sqrt{${ap * ap} - ${h * h}} = ${cm(m)}$.`,
      `$AB = 2a_b = ${cm(l)}$.`,
      `$V = \\frac{AB^2 \\cdot VO}{3} = ${cm3(V)}$.`,
      `$A_t = AB^2 + \\frac{4 \\cdot AB \\cdot a_p}{2} = ${l * l} + ${2 * l * ap} = ${cm2(l * l + 2 * l * ap)}$.`,
    ),
    noFig, verify: () => { const x = pyramid(4, l, h); return all([x.ap, ap], [x.ab, m], [x.vol, V.v], [x.At, l * l + 2 * l * ap]) },
  }
}

/** [m, a_p] with AB = 6m and a whole height. */
const TRI_AP = pairs([1, 20], [2, 60], (m, ap) => isSquare(ap * ap - 3 * m * m))

/** p. 98, ex. 6 */
export function cmTriPyrApothem(rng: Rng): Made {
  const [m, ap] = pick(rng, TRI_AP)
  const h = Math.round(Math.sqrt(ap * ap - 3 * m * m)), l = 6 * m
  const Ab = s(9 * m * m, 3), ab = s(m, 3), V = s(3 * m * m * h, 3)
  return {
    text: ask(`Se consideră piramida triunghiulară regulată $VABC$, cu $AB = ${l}$ cm și apotema $VM = ${ap}$ cm, $M \\in BC$.`, 'aria bazei $ABC$', 'lungimea apotemei bazei $ABC$', 'aria totală a piramidei', 'volumul piramidei'),
    solution: answers(
      `$A_b = \\frac{AB^2\\sqrt{3}}{4} = ${cm2(Ab)}$.`,
      `$a_b = OM = \\frac{AB\\sqrt{3}}{6} = ${cm(ab)}$.`,
      `$A_t = A_b + \\frac{3 \\cdot AB \\cdot VM}{2} = (${Ab.t} + ${9 * m * ap})\\text{ cm}^2$.`,
      `$VO = \\sqrt{VM^2 - OM^2} = \\sqrt{${ap * ap} - ${3 * m * m}} = ${cm(h)}$, deci $V = \\frac{A_b \\cdot VO}{3} = ${cm3(V)}$.`,
    ),
    noFig, verify: () => { const x = pyramid(3, l, h); return all([x.ap, ap], [x.Ab, Ab.v], [x.ab, ab.v], [x.At, Ab.v + 9 * m * ap], [x.vol, V.v]) },
  }
}

/** [t, VO] with AB = 2t and a whole apothem. */
const HEX_AP = pairs([1, 30], [2, 60], (t, h) => isSquare(h * h + 3 * t * t))

/** p. 98, ex. 7 */
export function cmHexPyrSideH(rng: Rng): Made {
  const [t, h] = pick(rng, HEX_AP)
  const l = 2 * t, ap = Math.round(Math.sqrt(h * h + 3 * t * t))
  const Ab = s(6 * t * t, 3), V = s(2 * t * t * h, 3), ab = s(t, 3), Al = 6 * t * ap
  return {
    text: ask(`Piramida hexagonală regulată $VABCDEF$ are $AB = ${l}$ cm și înălțimea $VO = ${h}$ cm.`, 'volumul piramidei', 'lungimea apotemei bazei $ABCDEF$', 'aria laterală a piramidei', 'aria totală a piramidei $VABCDEF$'),
    solution: answers(
      `$A_b = \\frac{3 \\cdot AB^2\\sqrt{3}}{2} = ${cm2(Ab)}$, $V = \\frac{A_b \\cdot VO}{3} = ${cm3(V)}$.`,
      `$a_b = \\frac{AB\\sqrt{3}}{2} = ${cm(ab)}$.`,
      `$a_p = \\sqrt{VO^2 + a_b^2} = \\sqrt{${h * h} + ${3 * t * t}} = ${ap}$ cm, deci $A_l = \\frac{6 \\cdot AB \\cdot a_p}{2} = ${cm2(Al)}$.`,
      `$A_t = A_b + A_l = (${Ab.t} + ${Al})\\text{ cm}^2$.`,
    ),
    noFig, verify: () => { const x = pyramid(6, l, h); return all([x.vol, V.v], [x.ab, ab.v], [x.Al, Al], [x.At, Ab.v + Al]) },
  }
}

/** p. 98, ex. 8 */
export function cmTetraEdgeSum(rng: Rng): Made {
  const a = int(rng, 2, 60)
  const At = s(a * a, 3), h = s(a, 6, 3), V = s(a ** 3, 2, 12)
  return {
    text: ask(`Se consideră un tetraedru regulat $ABCD$, în care suma lungimilor tuturor muchiilor este egală cu ${6 * a} cm.`, 'lungimea unei muchii a tetraedrului', 'aria totală a tetraedrului', 'înălțimea tetraedrului', 'volumul tetraedrului'),
    solution: answers(
      `Tetraedrul are $6$ muchii: $a = ${6 * a} : 6 = ${cm(a)}$.`,
      `$A_t = a^2\\sqrt{3} = ${cm2(At)}$.`,
      `$h = \\frac{a\\sqrt{6}}{3} = ${cm(h)}$.`,
      `$V = \\frac{a^3\\sqrt{2}}{12} = ${cm3(V)}$.`,
    ),
    noFig, verify: () => { const x = pyramid(3, a, h.v); return all([3 * x.edge + 3 * x.va, 6 * a], [x.At, At.v], [x.vol, V.v]) },
  }
}

/** p. 98, ex. 9 */
export function cmQuadPyrAngle(rng: Rng): Made {
  const k = int(rng, 1, 15)
  const angle = pick(rng, [30, 45, 60])
  // apothem 2k (30°, 60°) or k√2 (45°)
  const h: Val = angle === 60 ? s(k, 3) : s(k)
  const ap: Val = angle === 45 ? s(k, 2) : s(2 * k)
  const ab: Val = angle === 30 ? s(k, 3) : s(k)
  const l: Val = angle === 30 ? s(2 * k, 3) : s(2 * k)
  const l2 = angle === 30 ? 12 * k * k : 4 * k * k
  const Al: Val = angle === 30 ? s(8 * k * k, 3) : angle === 45 ? s(4 * k * k, 2) : s(8 * k * k)
  const At = angle === 60 ? `${12 * k * k}` : angle === 30 ? `${l2} + ${Al.t}` : `${l2} + ${Al.t}`
  const cosT = angle === 30 ? '\\frac{\\sqrt{3}}{2}' : angle === 45 ? '\\frac{\\sqrt{2}}{2}' : '\\frac{1}{2}'
  return {
    text: ask(`O piramidă patrulateră regulată $VABCD$ are înălțimea $VO = ${h.t}$ cm și apotema $VM = ${ap.t}$ cm, $M \\in BC$.`, 'lungimea apotemei bazei $ABCD$', 'lungimea muchiei bazei', 'aria totală a piramidei', 'măsura $\\angle((VBC), (ABC))$'),
    solution: answers(
      `$OM = \\sqrt{VM^2 - VO^2} = ${cm(ab)}$.`,
      `$AB = 2 \\cdot OM = ${cm(l)}$.`,
      `$A_t = AB^2 + \\frac{4 \\cdot AB \\cdot VM}{2} = ${angle === 60 ? `${l2} + ${Al.t} = ${cm2(12 * k * k)}` : `(${At})\\text{ cm}^2`}$.`,
      `$OM \\perp BC$ și $VM \\perp BC$, deci unghiul este $\\angle VMO$; $\\cos \\angle VMO = \\frac{OM}{VM} = ${cosT}$, deci $\\angle VMO = ${angle}^\\circ$.`,
    ),
    noFig, verify: () => {
      const x = pyramid(4, l.v, h.v)
      return all([x.ap, ap.v], [x.ab, ab.v], [x.At, l2 + Al.v], [(Math.atan(h.v / x.ab) * 180) / Math.PI, angle])
    },
  }
}

/** [n, VO] with a_b = n and a whole apothem. */
const TRI_AB = pairs([1, 30], [2, 60], (n, h) => isSquare(n * n + h * h))

/** p. 98, ex. 10 */
export function cmTriPyrLateralEdge(rng: Rng): Made {
  const [n, h] = pick(rng, TRI_AB)
  const ap = Math.round(Math.sqrt(n * n + h * h))
  const va = s(1, 4 * n * n + h * h), l = s(2 * n, 3), At = s(3 * n * (n + ap), 3)
  return {
    text: ask(`Piramida triunghiulară regulată $VABC$ are muchia laterală $VA = ${va.t}$ cm și înălțimea $VO = ${h}$ cm.`, 'lungimea segmentului $AO$', 'lungimea apotemei bazei $ABC$', 'lungimea muchiei bazei', 'aria totală a piramidei $VABC$'),
    solution: answers(
      `$AO = \\sqrt{VA^2 - VO^2} = \\sqrt{${4 * n * n + h * h} - ${h * h}} = ${cm(2 * n)}$.`,
      `$AO$ este raza cercului circumscris, deci $a_b = \\frac{AO}{2} = ${cm(n)}$.`,
      `$AB = AO\\sqrt{3} = ${cm(l)}$.`,
      `$a_p = \\sqrt{VO^2 + a_b^2} = \\sqrt{${h * h} + ${n * n}} = ${ap}$ cm; $A_t = \\frac{AB^2\\sqrt{3}}{4} + \\frac{3 \\cdot AB \\cdot a_p}{2} = (${s(3 * n * n, 3).t} + ${s(3 * n * ap, 3).t}) = ${cm2(At)}$.`,
    ),
    noFig, verify: () => { const x = pyramid(3, l.v, h); return all([x.va, va.v], [x.R, 2 * n], [x.ab, n], [x.At, At.v]) },
  }
}

/** [t, r, VO] with AB = 2t√r. */
const HEX_ROOT = [2, 3, 6].flatMap((r) => pairs([1, 6], [2, 20], (t, h) => neat(h * h + 3 * t * t * r, 30)).map(([t, h]) => [t, r, h]))

/** p. 98, ex. 11 */
export function cmHexPyrRoot(rng: Rng): Made {
  const [t, r, h] = pick(rng, HEX_ROOT)
  const l = s(2 * t, r), ab = s(t, 3 * r), n = h * h + 3 * t * t * r, ap = s(1, n)
  const Ab = s(6 * t * t * r, 3), V = s(2 * t * t * r * h, 3), Al = s(6 * t, r * n)
  return {
    text: ask(`O piramidă hexagonală regulată $VABCDEF$ are $AB = ${l.t}$ cm și înălțimea $VO = ${h}$ cm.`, 'volumul piramidei $VABCDEF$', 'lungimea apotemei bazei piramidei', 'lungimea apotemei piramidei', 'aria totală a piramidei $VABCDEF$'),
    solution: answers(
      `$A_b = \\frac{3 \\cdot AB^2\\sqrt{3}}{2} = ${cm2(Ab)}$, $V = \\frac{A_b \\cdot VO}{3} = ${cm3(V)}$.`,
      `$a_b = \\frac{AB\\sqrt{3}}{2} = ${cm(ab)}$.`,
      `$a_p = \\sqrt{VO^2 + a_b^2} = \\sqrt{${h * h} + ${3 * t * t * r}} = ${cm(ap)}$.`,
      `$A_l = \\frac{6 \\cdot AB \\cdot a_p}{2} = ${cm2(Al)}$, deci $A_t = (${Ab.t} + ${Al.t})\\text{ cm}^2$.`,
    ),
    noFig, verify: () => { const x = pyramid(6, l.v, h); return all([x.vol, V.v], [x.ab, ab.v], [x.ap, ap.v], [x.At, Ab.v + Al.v]) },
  }
}

/** p. 98, ex. 12 */
export function cmTetraFromArea(rng: Rng): Made {
  const k = int(rng, 2, 18), r = pick(rng, [1, 2, 3])
  const l = s(k, r), l2 = k * k * r
  const At = s(l2, 3), face = s(l2, 3, 4), h = s(k, 6 * r, 3), V = s(k ** 3 * r, 2 * r, 12)
  return {
    text: ask(`Un tetraedru regulat $ABCD$ are aria totală egală cu $${At.t}$ cm².`, 'aria triunghiului $ABC$', 'lungimea muchiei $AB$', 'înălțimea tetraedrului $ABCD$', 'volumul tetraedrului $ABCD$'),
    solution: answers(
      `$A_{ABC} = \\frac{A_t}{4} = ${cm2(face)}$.`,
      `$\\frac{AB^2\\sqrt{3}}{4} = ${face.t}$, deci $AB^2 = ${l2}$ și $AB = ${cm(l)}$.`,
      `$h = \\frac{AB\\sqrt{6}}{3} = ${cm(h)}$.`,
      `$V = \\frac{A_{ABC} \\cdot h}{3} = ${cm3(V)}$.`,
    ),
    noFig, verify: () => { const x = pyramid(3, l.v, h.v); return all([x.va, l.v], [x.At, At.v], [x.face, face.v], [x.vol, V.v]) },
  }
}

/** p. 99, ex. 13 */
export function cmQuadPyrAllEqual(rng: Rng): Made {
  const a = 2 * int(rng, 1, 30)
  const Al = s(a * a, 3), V = s(a ** 3, 2, 6), W = s(a ** 3, 2, 24), half = s(a, 2, 2)
  return {
    text: parts(`Piramida patrulateră regulată $VABCD$ are vârful $V$ și toate muchiile cu lungimea de ${a} cm.`, [
      'Calculați aria laterală a piramidei $VABCD$.',
      'Calculați volumul piramidei $VABCD$.',
      'Demonstrați că piramida $OBCV$ este regulată, unde $\\{O\\} = AC \\cap BD$.',
      'Calculați volumul piramidei $OBCV$.',
    ]),
    solution: answers(
      `Fețele laterale sunt triunghiuri echilaterale: $A_l = 4 \\cdot \\frac{${a}^2\\sqrt{3}}{4} = ${cm2(Al)}$.`,
      `$VO = \\sqrt{VA^2 - AO^2} = ${cm(half)}$, deci $V = \\frac{${a * a} \\cdot VO}{3} = ${cm3(V)}$.`,
      `$OB = OC = OV = ${half.t}$ cm, iar $VBC$ este echilateral: privită cu vârful în $O$ și baza $VBC$, piramida este regulată.`,
      `$V_{OBCV} = \\frac{V}{4} = ${cm3(W)}$, deoarece baza $OBC$ este un sfert din $ABCD$, iar înălțimea este aceeași.`,
    ),
    noFig, verify: () => {
      const x = pyramid(4, a, half.v)
      return all([x.va, a], [x.Al, Al.v], [x.vol, V.v], [x.R, half.v], [vol(x.O, x.B[1], x.B[2], x.V), W.v])
    },
  }
}

/** p. 99, ex. 14 */
export function cmQuadPyrFromAreas(rng: Rng): Made {
  const [m, h, ap] = rightTriangle(rng, 75)
  const l = 2 * m, Ab = l * l, Al = 2 * l * ap, V = s(Ab * h, 1, 3)
  return {
    text: ask(`Piramida patrulateră regulată $VABCD$, cu vârful $V$, are aria totală de $${Ab + Al}$ cm² și aria laterală de $${Al}$ cm².`, 'aria bazei $ABCD$', 'lungimea apotemei piramidei', 'lungimea înălțimii piramidei', 'volumul piramidei'),
    solution: answers(
      `$A_b = A_t - A_l = ${Ab + Al} - ${Al} = ${cm2(Ab)}$.`,
      `$AB = \\sqrt{${Ab}} = ${l}$ cm; din $A_l = 2 \\cdot AB \\cdot a_p$ obținem $a_p = ${cm(ap)}$.`,
      `$h = \\sqrt{a_p^2 - a_b^2} = \\sqrt{${ap * ap} - ${m * m}} = ${cm(h)}$.`,
      `$V = \\frac{A_b \\cdot h}{3} = ${cm3(V)}$.`,
    ),
    noFig, verify: () => { const x = pyramid(4, l, h); return all([x.At, Ab + Al], [x.Al, Al], [x.Ab, Ab], [x.ap, ap], [x.vol, V.v]) },
  }
}

/** [m, a_p] with AB = 6m and a neat height. */
const TRI_AL = pairs([1, 12], [3, 45], (m, ap) => neat(ap * ap - 3 * m * m, 7))

/** p. 99, ex. 15 */
export function cmTriPyrFromAl(rng: Rng): Made {
  const [m, ap] = pick(rng, TRI_AL)
  const l = 6 * m, hh = ap * ap - 3 * m * m, h = s(1, hh), Al = 9 * m * ap, V = s(3 * m * m, 3 * hh)
  return {
    text: ask(`Piramida triunghiulară regulată $VABC$ are vârful $V$, $AB = ${l}$ cm și aria laterală egală cu $${Al}$ cm².`, 'aria unei fețe laterale a piramidei', 'lungimea apotemei piramidei', 'lungimea înălțimii piramidei', 'volumul piramidei'),
    solution: answers(
      `Cele $3$ fețe laterale sunt congruente: $${Al} : 3 = ${cm2(3 * m * ap)}$.`,
      `$\\frac{AB \\cdot a_p}{2} = ${3 * m * ap}$, deci $a_p = ${cm(ap)}$.`,
      `$a_b = \\frac{AB\\sqrt{3}}{6} = ${s(m, 3).t}$ cm, $h = \\sqrt{a_p^2 - a_b^2} = \\sqrt{${ap * ap} - ${3 * m * m}} = ${cm(h)}$.`,
      `$V = \\frac{A_b \\cdot h}{3} = \\frac{${s(9 * m * m, 3).t} \\cdot ${h.t}}{3} = ${cm3(V)}$.`,
    ),
    noFig, verify: () => { const x = pyramid(3, l, h.v); return all([x.Al, Al], [x.face, 3 * m * ap], [x.ap, ap], [x.vol, V.v]) },
  }
}

/** [t, VO, a_p] with AB = 2t√3, so that a_b = 3t. */
const HEX_AL = pairs([1, 20], [2, 60], (t, h) => isSquare(h * h + 9 * t * t))

/** p. 99, ex. 16 */
export function cmHexPyrFromAl(rng: Rng): Made {
  const [t, h] = pick(rng, HEX_AL)
  const ap = Math.round(Math.sqrt(h * h + 9 * t * t))
  const l = s(2 * t, 3), face = s(t * ap, 3), Al = s(6 * t * ap, 3), Ab = s(18 * t * t, 3), V = s(6 * t * t * h, 3)
  return {
    text: ask(`O piramidă hexagonală regulată $VABCDEF$ are vârful $V$, $AB = ${l.t}$ cm și aria laterală egală cu $${Al.t}$ cm².`, 'aria unei fețe laterale a piramidei', 'lungimea apotemei piramidei', 'lungimea înălțimii piramidei', 'volumul piramidei'),
    solution: answers(
      `Cele $6$ fețe laterale sunt congruente: $\\frac{A_l}{6} = ${cm2(face)}$.`,
      `$\\frac{AB \\cdot a_p}{2} = ${face.t}$, deci $a_p = ${cm(ap)}$.`,
      `$a_b = \\frac{AB\\sqrt{3}}{2} = ${cm(3 * t)}$, $h = \\sqrt{a_p^2 - a_b^2} = \\sqrt{${ap * ap} - ${9 * t * t}} = ${cm(h)}$.`,
      `$A_b = \\frac{3 \\cdot AB^2\\sqrt{3}}{2} = ${cm2(Ab)}$, $V = \\frac{A_b \\cdot h}{3} = ${cm3(V)}$.`,
    ),
    noFig, verify: () => { const x = pyramid(6, l.v, h); return all([x.Al, Al.v], [x.face, face.v], [x.ap, ap], [x.ab, 3 * t], [x.vol, V.v]) },
  }
}

/** p. 99, ex. 17 */
export function cmTriPyrFromVol(rng: Rng): Made {
  const k = int(rng, 1, 8), n = int(rng, 1, 9), r = pick(rng, [2, 5, 6])
  const bc = s(2 * k, 3), Ab = s(3 * k * k, 3), h = s(n, r), V = s(k * k * n, 3 * r)
  return {
    text: parts(`O piramidă triunghiulară regulată $VABC$ are vârful $V$, $BC = ${bc.t}$ cm și volumul $V = ${V.t}$ cm³. Fie $M$ mijlocul muchiei $BC$.`, [
      'Calculați aria bazei piramidei $VABC$.',
      'Calculați înălțimea piramidei $VABC$.',
      'Arătați că $BC \\perp (VAM)$.',
      'Arătați că $BC \\cdot A_{VAM} = 3 \\cdot V$.',
    ]),
    solution: answers(
      `$A_b = \\frac{BC^2\\sqrt{3}}{4} = ${cm2(Ab)}$.`,
      `$h = \\frac{3V}{A_b} = ${cm(h)}$.`,
      'În triunghiurile isoscele $VBC$ și $ABC$, $VM$ și $AM$ sunt mediane, deci înălțimi: $BC \\perp VM$ și $BC \\perp AM$, de unde $BC \\perp (VAM)$.',
      '$BC \\cdot A_{VAM} = BC \\cdot \\frac{AM \\cdot VO}{2} = \\frac{BC \\cdot AM}{2} \\cdot VO = A_{ABC} \\cdot VO = 3V$.',
    ),
    noFig, verify: () => {
      const x = pyramid(3, bc.v, h.v), [B, C, A] = x.B, M = mid(B, C)
      return all([x.Ab, Ab.v], [x.vol, V.v], [dot(sub(C, B), sub(x.V, M)), 0], [dot(sub(C, B), sub(A, M)), 0], [bc.v * area(x.V, A, M), 3 * V.v])
    },
  }
}

/** p. 99, ex. 18 */
export function cmTetraMidTetra(rng: Rng): Made {
  const k = int(rng, 1, 15), a = 6 * k
  const V = s(18 * k ** 3, 2), W = s(9 * k ** 3, 2, 4), At = s(a * a, 3)
  return {
    text: parts(`Un tetraedru regulat $ABCD$ are volumul egal cu $${V.t}$ cm³. Punctele $M$, $N$ și $P$ sunt mijloacele muchiilor $AB$, $AC$, respectiv $AD$.`, [
      'Arătați că tetraedrul $AMNP$ este regulat.',
      'Calculați volumul tetraedrului $AMNP$.',
      'Calculați aria totală a tetraedrului $ABCD$.',
    ]),
    solution: answers(
      '$AM = AN = AP = \\frac{AB}{2}$, iar $MN$, $NP$, $PM$ sunt linii mijlocii, egale cu $\\frac{AB}{2}$: toate muchiile sunt egale.',
      `Raportul de asemănare este $\\frac{1}{2}$: $V_{AMNP} = \\frac{V}{8} = ${cm3(W)}$.`,
      `$\\frac{a^3\\sqrt{2}}{12} = ${V.t}$, deci $a^3 = ${a ** 3}$, $a = ${a}$ cm și $A_t = a^2\\sqrt{3} = ${cm2(At)}$.`,
    ),
    noFig, verify: () => {
      const x = pyramid(3, a, s(a, 6, 3).v), [B, C, D] = x.B, A = x.V
      const M = mid(A, B), N = mid(A, C), Q = mid(A, D)
      return all([x.vol, V.v], [vol(A, M, N, Q), W.v], [x.At, At.v], [dist(A, M), dist(M, N)], [dist(N, Q), a / 2])
    },
  }
}

/** p. 99, ex. 19 */
export function cmQuadPyrEquiSection(rng: Rng): Made {
  const j = int(rng, 1, 30), l = 2 * j
  const va = s(2 * j, 2), h = s(j, 6), V = s(4 * j ** 3, 6, 3), Al = s(4 * j * j, 7)
  return {
    text: ask(`Piramida patrulateră regulată $VABCD$ are vârful $V$, $AB = ${l}$ cm, iar secțiunea diagonală $VAC$ este un triunghi echilateral.`, 'lungimea muchiei $VA$', 'înălțimea piramidei $VABCD$', 'volumul piramidei $VABCD$', 'aria totală a piramidei $VABCD$'),
    solution: answers(
      `$VA = AC = AB\\sqrt{2} = ${cm(va)}$.`,
      `$h = \\frac{AC\\sqrt{3}}{2} = ${cm(h)}$.`,
      `$V = \\frac{AB^2 \\cdot h}{3} = ${cm3(V)}$.`,
      `$a_p = \\sqrt{h^2 + a_b^2} = \\sqrt{${6 * j * j} + ${j * j}} = ${s(j, 7).t}$ cm, $A_t = AB^2 + 2 \\cdot AB \\cdot a_p = (${l * l} + ${Al.t})\\text{ cm}^2$.`,
    ),
    noFig, verify: () => {
      const x = pyramid(4, l, h.v)
      return all([x.va, va.v], [dist(x.B[0], x.B[2]), va.v], [x.vol, V.v], [x.At, l * l + Al.v])
    },
  }
}

/** [s = AB², k] with VO = k√3. */
const HEX_V = pairs([4, 72], [1, 8], (q, k) => q % 4 === 0 && neat(q, 6) && neat(q * (3 * k * k + (3 * q) / 4), 30))

/** p. 99, ex. 20 */
export function cmHexPyrFromVol(rng: Rng): Made {
  const [q, k] = pick(rng, HEX_V)
  const h = s(k, 3), V = (3 * q * k) / 2, Ab = s(3 * q, 3, 2), l = s(1, q), ab = s(1, 3 * q, 2)
  const n = 3 * k * k + (3 * q) / 4, ap = s(1, n), Al = s(3, q * n)
  return {
    text: ask(`O piramidă hexagonală regulată are înălțimea egală cu $${h.t}$ cm și volumul egal cu $${V}$ cm³.`, 'aria bazei piramidei', 'lungimea muchiei bazei piramidei', 'lungimea apotemei bazei piramidei', 'aria laterală a piramidei'),
    solution: answers(
      `$A_b = \\frac{3V}{h} = ${cm2(Ab)}$.`,
      `$\\frac{3l^2\\sqrt{3}}{2} = ${Ab.t}$, deci $l^2 = ${q}$ și $l = ${cm(l)}$.`,
      `$a_b = \\frac{l\\sqrt{3}}{2} = ${cm(ab)}$.`,
      `$a_p = \\sqrt{h^2 + a_b^2} = \\sqrt{${3 * k * k} + ${(3 * q) / 4}} = ${ap.t}$ cm, deci $A_l = \\frac{6 \\cdot l \\cdot a_p}{2} = ${cm2(Al)}$.`,
    ),
    noFig, verify: () => { const x = pyramid(6, l.v, h.v); return all([x.vol, V], [x.Ab, Ab.v], [x.ab, ab.v], [x.Al, Al.v]) },
  }
}

/** p. 100, ex. 21 */
export function cmTriPyrAtAb(rng: Rng): Made {
  const [n, h, ap] = rightTriangle(rng, 60)
  const l = s(2 * n, 3), At = s(3 * n * (n + ap), 3), Ab = s(3 * n * n, 3), Al = s(3 * n * ap, 3), V = s(n * n * h, 3)
  return {
    text: ask(`Piramida triunghiulară regulată $VABC$ are aria totală egală cu $${At.t}$ cm² și aria bazei egală cu $${Ab.t}$ cm².`, 'aria laterală a piramidei', 'lungimea apotemei piramidei', 'înălțimea piramidei', 'volumul piramidei'),
    solution: answers(
      `$A_l = A_t - A_b = ${cm2(Al)}$.`,
      `Din $\\frac{AB^2\\sqrt{3}}{4} = ${Ab.t}$ rezultă $AB = ${l.t}$ cm; din $A_l = \\frac{3 \\cdot AB \\cdot a_p}{2}$ rezultă $a_p = ${cm(ap)}$.`,
      `$a_b = \\frac{AB\\sqrt{3}}{6} = ${n}$ cm, $h = \\sqrt{a_p^2 - a_b^2} = \\sqrt{${ap * ap} - ${n * n}} = ${cm(h)}$.`,
      `$V = \\frac{A_b \\cdot h}{3} = ${cm3(V)}$.`,
    ),
    noFig, verify: () => { const x = pyramid(3, l.v, h); return all([x.At, At.v], [x.Ab, Ab.v], [x.Al, Al.v], [x.ap, ap], [x.vol, V.v]) },
  }
}

/** p. 100, ex. 22 */
export function cmQuadPyrRatio(rng: Rng): Made {
  const [m, h, ap] = rightTriangle(rng, 75)
  const l = 2 * m, V = s(l * l * h, 1, 3), ratio = frac(ap, m)
  return {
    text: ask(`În piramida patrulateră regulată $VABCD$, $l = AB = ${l}$ cm, iar $\\frac{A_l}{A_b} = ${ratio}$.`, 'valoarea raportului $\\frac{a_p}{a_b}$', 'lungimea apotemei piramidei', 'înălțimea piramidei $VABCD$', 'volumul piramidei $VABCD$'),
    solution: answers(
      `$\\frac{A_l}{A_b} = \\frac{2 \\cdot l \\cdot a_p}{l^2} = \\frac{a_p}{l : 2} = \\frac{a_p}{a_b}$, deci $\\frac{a_p}{a_b} = ${ratio}$.`,
      `$a_b = ${m}$ cm, deci $a_p = ${ratio} \\cdot ${m} = ${cm(ap)}$.`,
      `$h = \\sqrt{a_p^2 - a_b^2} = \\sqrt{${ap * ap} - ${m * m}} = ${cm(h)}$.`,
      `$V = \\frac{l^2 \\cdot h}{3} = ${cm3(V)}$.`,
    ),
    noFig, verify: () => { const x = pyramid(4, l, h); return all([x.Al / x.Ab, ap / m], [x.ap / x.ab, ap / m], [x.ap, ap], [x.vol, V.v]) },
  }
}

/** p. 100, ex. 23 */
export function cmHexPyrSection(rng: Rng): Made {
  const j = int(rng, 1, 10), r = pick(rng, [1, 2, 3, 6])
  const a = s(2 * j, r), h = s(3 * j, 3 * r), V = s(18 * j ** 3 * r, r), W = s(9 * j ** 3 * r, r)
  return {
    text: ask(`O piramidă hexagonală regulată $VABCDEF$ are $AB = ${a.t}$ cm, iar secțiunea diagonală $VAD$ este echivalentă (are aceeași arie) cu baza $ABCDEF$.`, 'înălțimea $VO$ a piramidei', 'volumul piramidei $VABCDEF$', 'volumul piramidei $VBDF$', '$\\operatorname{tg}(\\angle((VAB), (ABC)))$'),
    solution: answers(
      `$A_{VAD} = \\frac{AD \\cdot VO}{2} = AB \\cdot VO$ și $A_b = \\frac{3 \\cdot AB^2\\sqrt{3}}{2}$, deci $VO = \\frac{3\\sqrt{3}}{2} \\cdot AB = ${cm(h)}$.`,
      `$A_b = ${cm2(s(6 * j * j * r, 3))}$, $V = \\frac{A_b \\cdot VO}{3} = ${cm3(V)}$.`,
      `Triunghiul $BDF$ are aria cât jumătate din hexagon, iar înălțimea este aceeași: $V_{VBDF} = \\frac{V}{2} = ${cm3(W)}$.`,
      `Pentru $M$ mijlocul lui $AB$, unghiul căutat este $\\angle VMO$, cu $OM = \\frac{AB\\sqrt{3}}{2} = ${s(j, 3 * r).t}$ cm: $\\operatorname{tg} \\angle VMO = \\frac{VO}{OM} = 3$.`,
    ),
    noFig, verify: () => {
      const x = pyramid(6, a.v, h.v), [A, B, , D, , F] = x.B
      return all([area(x.V, A, D), x.Ab], [x.vol, V.v], [vol(B, D, F, x.V), W.v], [h.v / x.ab, 3])
    },
  }
}

/** p. 100, ex. 24 */
export function cmQuadPyrFromVol(rng: Rng): Made {
  const m = int(rng, 1, 20)
  const angle = pick(rng, [60, 90, 120])
  const l = s(m, 2)
  const h = angle === 60 ? s(m, 3) : angle === 90 ? s(m) : s(m, 3, 3)
  const V = angle === 60 ? s(2 * m ** 3, 3, 3) : angle === 90 ? s(2 * m ** 3, 1, 3) : s(2 * m ** 3, 3, 9)
  const va = angle === 60 ? s(2 * m) : angle === 90 ? s(m, 2) : s(2 * m, 3, 3)
  const d = angle === 60 ? s(m, 21, 7) : angle === 90 ? s(m, 3, 3) : s(m, 5, 5)
  const ap = angle === 60 ? s(m, 14, 2) : angle === 90 ? s(m, 6, 2) : s(m, 30, 6)
  const why = angle === 60 ? '$VA = VC = AC$, deci triunghiul $VAC$ este echilateral' : angle === 90 ? '$VA^2 + VC^2 = AC^2$' : `$\\operatorname{tg} \\angle AVO = \\frac{AO}{VO} = \\sqrt{3}$, deci $\\angle AVO = 60^\\circ$`
  return {
    text: parts(`O piramidă patrulateră regulată $VABCD$, cu baza $ABCD$, are $AB = ${l.t}$ cm și volumul $V = ${V.t}$ cm³.`, [
      'Calculați lungimea înălțimii $VO$ a piramidei $VABCD$.',
      'Calculați măsura $\\angle AVC$.',
      'Calculați $d(O, (VBC))$.',
      'Arătați că $A_l \\cdot d(O, (VBC)) = 3 \\cdot V$, unde $A_l$ este aria laterală a piramidei $VABCD$.',
    ]),
    solution: answers(
      `$VO = \\frac{3V}{AB^2} = ${cm(h)}$.`,
      `$AC = ${cm(2 * m)}$, $VA = \\sqrt{VO^2 + AO^2} = ${va.t}$ cm; ${why}. Deci $\\angle AVC = ${angle}^\\circ$.`,
      `Cu $M$ mijlocul lui $BC$, $d(O, (VBC))$ este înălțimea din $O$ a triunghiului $VOM$: $OM = ${s(m, 2, 2).t}$ cm, $VM = ${ap.t}$ cm, $d = \\frac{VO \\cdot OM}{VM} = ${cm(d)}$.`,
      'Piramida $OVBC$ are volumul $\\frac{V}{4} = \\frac{A_{VBC} \\cdot d}{3}$, iar $A_{VBC} = \\frac{A_l}{4}$. Rezultă $A_l \\cdot d = 3V$.',
    ),
    noFig, verify: () => {
      const x = pyramid(4, l.v, h.v), [A, , C] = x.B
      const u = sub(A, x.V), w = sub(C, x.V)
      return all([x.vol, V.v], [x.va, va.v], [(Math.acos(dot(u, w) / len(u) / len(w)) * 180) / Math.PI, angle], [x.dOface, d.v], [x.ap, ap.v], [x.Al * d.v, 3 * V.v])
    },
  }
}

/** p. 100, ex. 25 */
export function cmQuadPyrRightSection(rng: Rng): Made {
  const k = int(rng, 1, 30)
  const h = s(k, 2), l = 2 * k, V = s(4 * k ** 3, 2, 3), Al = s(4 * k * k, 3), d = s(k, 6, 3)
  return {
    text: parts(`Piramida patrulateră regulată $SABCD$ are înălțimea $SO = ${h.t}$ cm, iar secțiunea diagonală $SAC$ este un triunghi dreptunghic.`, [
      'Calculați volumul $V$ al piramidei $SABCD$.',
      'Calculați aria laterală $A_l$ a piramidei $SABCD$.',
      'Arătați că piramida $OBCS$ este regulată.',
      'Arătați că $d(O, (SBC)) = \\frac{3 \\cdot V}{A_l}$ și calculați această distanță.',
    ]),
    solution: answers(
      `$SAC$ este dreptunghic isoscel (în $S$): $AC = 2 \\cdot SO = ${s(2 * k, 2).t}$ cm, $AB = ${l}$ cm, $V = \\frac{AB^2 \\cdot SO}{3} = ${cm3(V)}$.`,
      `$a_p = \\sqrt{SO^2 + a_b^2} = \\sqrt{${2 * k * k} + ${k * k}} = ${s(k, 3).t}$ cm, $A_l = 2 \\cdot AB \\cdot a_p = ${cm2(Al)}$.`,
      `$SB = SC = BC = ${l}$ cm și $OS = OB = OC = ${h.t}$ cm: privită cu vârful în $O$ și baza $SBC$, piramida este regulată.`,
      `$V_{OBCS} = \\frac{V}{4} = \\frac{\\frac{A_l}{4} \\cdot d}{3}$, deci $d = \\frac{3V}{A_l} = ${cm(d)}$.`,
    ),
    noFig, verify: () => {
      const x = pyramid(4, l, h.v), [A, , C] = x.B
      return all([dot(sub(A, x.V), sub(C, x.V)), 0], [x.vol, V.v], [x.Al, Al.v], [x.va, l], [x.R, h.v], [x.dOface, d.v])
    },
  }
}

/** p. 100, ex. 26 */
export function cmTriPyrRightFaces(rng: Rng): Made {
  const j = int(rng, 1, 15), r = pick(rng, [1, 3])
  // AB = 2j√r, SA = j√(2r)
  const l = s(2 * j, r), sa = s(j, 2 * r), Al = s(3 * j * j * r, 1), V = s(j ** 3 * r, 2 * r, 3)
  return {
    text: parts(`Se consideră piramida triunghiulară regulată $SABC$, cu baza $ABC$, în care $AB = ${l.t}$ cm și $SA = ${sa.t}$ cm.`, [
      'Arătați că $SA \\perp (SBC)$.',
      'Calculați aria laterală a piramidei $SABC$.',
      'Arătați că $SA^3 = 6 \\cdot V$, unde $V$ este volumul piramidei $SABC$.',
    ]),
    solution: answers(
      `$SA^2 + SB^2 = ${4 * j * j * r} = AB^2$, deci $\\angle ASB = 90^\\circ$; la fel, $\\angle ASC = 90^\\circ$. Din $SA \\perp SB$ și $SA \\perp SC$ rezultă $SA \\perp (SBC)$.`,
      `$A_l = 3 \\cdot \\frac{SA^2}{2} = 3 \\cdot ${j * j * r} = ${cm2(Al)}$.`,
      `$V = \\frac{A_{SBC} \\cdot SA}{3} = \\frac{SA^3}{6} = ${cm3(V)}$, deci $SA^3 = 6V$.`,
    ),
    noFig, verify: () => {
      const x = pyramid(3, l.v, Math.sqrt(sa.v ** 2 - (l.v * l.v) / 3)), [A, B, C] = x.B
      return all([x.va, sa.v], [dot(sub(A, x.V), sub(B, x.V)), 0], [dot(sub(A, x.V), sub(C, x.V)), 0], [x.Al, Al.v], [x.vol, V.v], [sa.v ** 3, 6 * V.v])
    },
  }
}

/** p. 100–101, ex. 27 */
export function cmHexPyrEdgeAngle(rng: Rng): Made {
  const a = int(rng, 2, 40)
  const angle = pick(rng, [60, 60, 45])
  const h = angle === 60 ? s(a, 3) : s(a)
  const result = angle === 60 ? 45 : 30
  const mo = angle === 60 ? s(a, 3, 2) : s(a, 1, 2)
  return {
    text: ask(`În piramida hexagonală regulată $VABCDEF$, muchia laterală $VA$ formează cu planul bazei un unghi de $${angle}^\\circ$, iar $AB = ${a}$ cm. Punctul $M$ este mijlocul înălțimii $VO$.`, 'lungimea înălțimii $VO$ a piramidei $VABCDEF$', 'valoarea raportului dintre volumul piramidei $VBDF$ și volumul piramidei $MABCDEF$', 'măsura $\\angle((MCD), (ABC))$'),
    solution: answers(
      `$\\angle VAO = ${angle}^\\circ$ și $AO = AB = ${a}$ cm, deci $VO = AO \\cdot \\operatorname{tg} ${angle}^\\circ = ${cm(h)}$.`,
      'Triunghiul $BDF$ are jumătate din aria hexagonului, iar $MO$ este jumătate din $VO$: $\\frac{V_{VBDF}}{V_{MABCDEF}} = 1$.',
      `Cu $N$ mijlocul lui $CD$: $ON \\perp CD$ și $MN \\perp CD$. $ON = \\frac{AB\\sqrt{3}}{2} = ${s(a, 3, 2).t}$ cm, $MO = ${mo.t}$ cm, $\\operatorname{tg} \\angle MNO = \\frac{MO}{ON}$, deci $\\angle MNO = ${result}^\\circ$.`,
    ),
    noFig, verify: () => {
      const x = pyramid(6, a, h.v), [A, B, C, D, E, F] = x.B, M = mid(x.V, x.O)
      const small = [[A, B, C], [A, C, D], [A, D, E], [A, E, F]].reduce((t, [p, q, w]) => t + vol(p, q, w, M), 0)
      return all([(Math.atan(h.v / dist(A, x.O)) * 180) / Math.PI, angle], [vol(B, D, F, x.V) / small, 1], [(Math.atan(dist(M, x.O) / toLine(x.O, C, D)) * 180) / Math.PI, result])
    },
  }
}

/** VOM with legs VO = h, OM = ab and height d on VM, all whole: a triple scaled by its hypotenuse. */
const ALTITUDE = [[3, 4, 5], [5, 12, 13], [8, 15, 17]].flatMap(([a, b, c]) =>
  [1, 2, 3, 4, 5].filter((k) => b * c * k <= 160).flatMap((k) => [[a * c * k, b * c * k, a * b * k], [b * c * k, a * c * k, a * b * k]]))

/** p. 101, ex. 28 */
export function cmTriPyrDistFace(rng: Rng): Made {
  const [h, ab, d] = pick(rng, ALTITUDE)
  const l = s(2 * ab, 3), V = s(ab * ab * h, 3), vob = h * ab
  return {
    text: parts(`Piramida triunghiulară regulată $VABC$ are înălțimea $VO = ${h}$ cm, iar distanța de la centrul $O$ al bazei $ABC$ la o față laterală este egală cu ${d} cm. Arătați că:`, [
      `$l = AB = ${l.t}$ cm;`,
      '$V = \\frac{1}{2} \\cdot A_{VOB} \\cdot l$, unde $V$ este volumul piramidei $VABC$.',
    ]),
    solution: answers(
      `Cu $M$ mijlocul lui $BC$, distanța este înălțimea din $O$ în triunghiul $VOM$: $\\frac{1}{d^2} = \\frac{1}{VO^2} + \\frac{1}{OM^2}$, adică $\\frac{1}{${d * d}} = \\frac{1}{${h * h}} + \\frac{1}{OM^2}$. Rezultă $OM = ${ab}$ cm și $AB = 2\\sqrt{3} \\cdot OM = ${cm(l)}$.`,
      `$V = \\frac{AB^2\\sqrt{3}}{4} \\cdot \\frac{VO}{3} = ${cm3(V)}$. $OB = ${2 * ab}$ cm, $A_{VOB} = ${cm2(vob)}$ și $\\frac{1}{2} \\cdot ${vob} \\cdot ${l.t} = ${V.t}$.`,
    ),
    noFig, verify: () => { const x = pyramid(3, l.v, h); return all([x.dOface, d], [x.vol, V.v], [0.5 * area(x.V, x.O, x.B[1]) * l.v, V.v]) },
  }
}

/** p. 101, ex. 29 */
export function cmTrirectangular(rng: Rng): Made {
  const a = int(rng, 2, 60)
  const d = s(a, 3, 3), face = s(a * a, 3, 2)
  return {
    text: parts(`Se consideră piramida triunghiulară $VABC$, în care $VA \\perp VB$, $VB \\perp VC$, $VC \\perp VA$ și $VA = VB = VC = ${a}$ cm.`, [
      'Arătați că piramida $VABC$ este regulată și are ca bază triunghiul $ABC$.',
      'Calculați $d(V, (ABC))$.',
      'Arătați că $VA^3 = 2 \\cdot A_{ABC} \\cdot d(V, (ABC))$.',
    ]),
    solution: answers(
      `Triunghiurile $VAB$, $VBC$, $VCA$ sunt dreptunghice isoscele congruente, deci $AB = BC = CA = ${s(a, 2).t}$ cm; cum și muchiile laterale sunt egale, piramida este regulată.`,
      `$V_{VABC} = \\frac{VA^3}{6} = \\frac{A_{ABC} \\cdot d}{3}$, cu $A_{ABC} = ${face.t}$ cm², deci $d(V, (ABC)) = ${cm(d)}$.`,
      `$2 \\cdot A_{ABC} \\cdot d = 2 \\cdot ${face.t} \\cdot ${d.t} = ${a ** 3} = VA^3$.`,
    ),
    noFig, verify: () => {
      const O: P = [0, 0, 0], A: P = [a, 0, 0], B: P = [0, a, 0], C: P = [0, 0, a]
      return all([dist(A, B), dist(B, C)], [dist(B, C), dist(C, A)], [toPlane(O, A, B, C), d.v], [2 * area(A, B, C) * d.v, a ** 3])
    },
  }
}

/** p. 101, ex. 30 */
export function cmTetraPointOnHeight(rng: Rng): Made {
  const n = int(rng, 1, 9), k = int(rng, 1, 6), a = 6 * k
  const ratio = frac(3 * (n + 1), n)
  return {
    text: parts(`Se consideră tetraedrul regulat $ABCD$ cu muchia de ${a} cm, în care $O$ este centrul feței $BCD$. Punctul $G$ este situat pe segmentul $AO$ astfel încât $GA = ${n === 1 ? '' : `${n} \\cdot `}OG$.`, [
      'Demonstrați că piramida $GBCD$ este regulată.',
      'Determinați valoarea raportului dintre volumul tetraedrului $ABCD$ și volumul piramidei $GACB$.',
    ]),
    solution: answers(
      'Baza $BCD$ este triunghi echilateral, iar $GO \\perp (BCD)$, cu $O$ centrul bazei: piramida $GBCD$ este regulată.',
      `$d(G, (ABC)) = \\frac{AG}{AO} \\cdot d(O, (ABC)) = \\frac{${n}}{${n + 1}} \\cdot \\frac{d(D, (ABC))}{3}$, deci $V_{GACB} = ${frac(n, 3 * (n + 1))} \\cdot V_{ABCD}$ și raportul este $${ratio}$.`,
    ),
    noFig, verify: () => {
      const x = pyramid(3, a, a * Math.sqrt(2 / 3)), [B, C, D] = x.B, A = x.V, O = x.O
      const G = along(A, O, n / (n + 1))
      return all([dist(G, A), n * dist(G, O)], [dist(G, B), dist(G, C)], [dist(G, C), dist(G, D)], [vol(A, B, C, D) / vol(G, A, C, B), (3 * (n + 1)) / n])
    },
  }
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm37-cuboid', label: '', topic: 'Geometrie', joins: 'viii-cuboid',
    forms: {
      1: [cmCubeFromEdge, cmCubeEdgeSum, cmCubeFaceArea, cmCubeTotalArea, cmCubeFromFaceDiag, cmCubeFromDiag, cmCubeFromVol],
      2: [cmCubeGrow, cmCubeRatios, cmCubeDiagSection, cmCubeTriSection, cmCubeMidSegment, cmCubeDiagProduct],
      3: [cmCubeMidMN, cmCubeMidPlane, cmCubeProjections, cmCubeSkewPoints],
    },
  },
  {
    id: 'viii-cm37-pyramids', label: '', topic: 'Geometrie', joins: 'viii-pyramids',
    forms: {
      1: [cmQuadPyrBase, cmTriPyrBase, cmHexPyrEdge, cmTetraBasics, cmQuadPyrApH, cmTriPyrApothem, cmHexPyrSideH, cmTetraEdgeSum, cmQuadPyrAngle, cmTriPyrLateralEdge, cmHexPyrRoot, cmTetraFromArea, cmQuadPyrAllEqual],
      2: [cmQuadPyrFromAreas, cmTriPyrFromAl, cmHexPyrFromAl, cmTriPyrFromVol, cmTetraMidTetra, cmQuadPyrEquiSection, cmHexPyrFromVol, cmTriPyrAtAb, cmQuadPyrRatio, cmHexPyrSection, cmQuadPyrFromVol],
      3: [cmQuadPyrRightSection, cmTriPyrRightFaces, cmHexPyrEdgeAngle, cmTriPyrDistFace, cmTrirectangular, cmTetraPointOnHeight],
    },
  },
]
