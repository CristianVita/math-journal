// Grade VII algebra after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Algebra\4 Elemente de organizare a datelor (p. 49-52)`): lesson 4.1, the cartesian
// product of two sets, points in a system of orthogonal axes, the distance between two points (pp. 49–50). One new
// kind, `vii-cartesian`. The pages have no stars, so the levels go by difficulty: writing A × B, symmetric points and
// distances (level 1); sets from conditions, collinear points, areas with a side parallel to an axis (level 2); the
// nature of a triangle, unknowns in pairs, a coordinate from [AB] ≡ [BC], the distance from a point to a line (level 3).
// Left out: ex. 6, 7 (only a drawing), ex. 12 b) and 13 (many ways, a proof), ex. 16–18 and 20–23 (lesson 4.1 has no
// midpoint or angle yet; the quadrilaterals of ex. 14 b, d–f). The book writes points A(1; 3) and sets {1; 3}; the
// statements do not ask to represent the points, so no figure is drawn. Each form names its exercise.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, pick, shuffle, type Rng } from './tex'
import { q, qDec, qTex, qVal, type Q } from './ratUtil'
import { L, chain, close, lines, split } from './grade7puisor5'

type P = [number, number]
const pt = (n: string, [x, y]: P) => `${n}(${x}; ${y})`
const par = (v: number) => (v < 0 ? `(${v})` : `${v}`)
const sq = (v: number) => (v < 0 ? `(${v})^2` : `${v}^2`)
const setTex = (xs: number[]) => `\\{${xs.join('; ')}\\}`
const range = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)
const finite = (d: number) => { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1 }
const num = (x: Q) => (finite(x[1]) ? qDec(x) : qTex(x))
/** √n with the factors taken out: 5, √13, 3√2 */
function rad(n: number): string {
  const [s, r] = split(n)
  return r === 1 ? `${s}` : s === 1 ? `\\sqrt{${r}}` : `${s}\\sqrt{${r}}`
}
const d2 = (a: P, b: P) => (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2
const fd = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** AB = √((x_B − x_A)² + (y_B − y_A)²), worked out */
function dist(n1: string, a: P, n2: string, b: P): string {
  const dx = b[0] - a[0], dy = b[1] - a[1], s = dx * dx + dy * dy
  return chain(`${n1}${n2} = \\sqrt{(${b[0]} - ${par(a[0])})^2 + (${b[1]} - ${par(a[1])})^2}`, `\\sqrt{${sq(dx)} + ${sq(dy)}}`, `\\sqrt{${dx * dx} + ${dy * dy}}`, `\\sqrt{${s}}`, rad(s))
}
const DIST = 'Distanța dintre punctele $A(x_A; y_A)$ și $B(x_B; y_B)$ este $AB = \\sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$.'
const coord = (rng: Rng, m = 8): P => [int(rng, -m, m), int(rng, -m, m)]
const add = (a: P, b: P, k = 1): P => [a[0] + k * b[0], a[1] + k * b[1]]
/** the value of a radical written by rad (for verify) */
const radVal = (t: string) => { const m = t.match(/^(\d*)(?:\\sqrt\{(\d+)\})?$/)!; return (m[1] ? +m[1] : 1) * (m[2] ? Math.sqrt(+m[2]) : 1) }

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 49, ex. 1, 2 and 5 b): writing a cartesian product */
export function cartesianList(rng: Rng): Made {
  const pool = (lo: number, hi: number, n: number) => shuffle(rng, range(lo, hi)).slice(0, n).sort((a, b) => a - b)
  const prod = (X: number[], Y: number[]) => X.flatMap((x) => Y.map((y) => `(${x}; ${y})`))
  const line = (nx: string, X: number[], ny: string, Y: number[]) => `$${nx} \\times ${ny} = \\{${prod(X, Y).join(', ')}\\}$, cu $${X.length} \\cdot ${Y.length} = ${X.length * Y.length}$ elemente.`
  const intro = 'Produsul cartezian $A \\times B = \\{(x; y) \\mid x \\in A, y \\in B\\}$: fiecare element al primei mulțimi formează o pereche cu fiecare element al celei de-a doua.'
  if (rng() < 0.3) {
    const A = pool(0, 9, int(rng, 2, 3))
    return {
      text: `Fie $A = ${setTex(A)}$. Să se scrie elementele produsului cartezian $A \\times A$.`,
      solution: lines(intro, line('A', A, 'A', A)),
      verify: () => new Set(prod(A, A)).size === A.length ** 2,
      noFig: true,
    }
  }
  const A = pool(0, 9, int(rng, 2, 3)), B = pool(0, 12, int(rng, 1, 3)), nb = B.length === 1 ? 'C' : 'B'
  return {
    text: `Fie mulțimile $A = ${setTex(A)}$ și $${nb} = ${setTex(B)}$. Să se scrie $A \\times ${nb}$ și $${nb} \\times A$.`,
    solution: lines(intro, line('A', A, nb, B), line(nb, B, 'A', A), `Perechile sunt ordonate: $(x; y) \\ne (y; x)$ dacă $x \\ne y$, deci în general $A \\times ${nb} \\ne ${nb} \\times A$.`),
    verify: () => new Set(prod(A, B)).size === A.length * B.length && new Set(prod(B, A)).size === A.length * B.length,
    noFig: true,
  }
}

/** p. 49, ex. 8: the symmetric of a point with respect to Ox, Oy and the origin */
export function symmetricPoints(rng: Rng): Made {
  const nz = () => pick(rng, [-1, 1]) * int(rng, 1, 9)
  const kinds = shuffle(rng, ['Ox', 'Oy', 'O'] as const)
  const names = ['A', 'B', 'C']
  const its = kinds.map((k, i) => {
    const p: P = [nz(), nz()], s: P = k === 'Ox' ? [p[0], -p[1]] : k === 'Oy' ? [-p[0], p[1]] : [-p[0], -p[1]]
    return { k, p, s, n: names[i] }
  })
  const where = (k: string) => (k === 'O' ? 'originea sistemului de axe' : `axa $${k}$`)
  return {
    text: `Să se scrie coordonatele simetricului: ${its.map((x, i) => `${L[i]}) punctului $${pt(x.n, x.p)}$ față de ${where(x.k)}`).join('; ')}.`,
    solution: lines(
      'Simetricul punctului $M(x; y)$ față de $Ox$ este $M\'(x; -y)$, față de $Oy$ este $M\'(-x; y)$, iar față de origine este $M\'(-x; -y)$.',
      ...its.map((x, i) => `${L[i]}) $${pt(`${x.n}'`, x.s)}$.`),
    ),
    verify: () => its.every(({ k, p, s }) => (k === 'Ox' ? s[0] === p[0] && s[1] + p[1] === 0 : k === 'Oy' ? s[1] === p[1] && s[0] + p[0] === 0 : s[0] + p[0] === 0 && s[1] + p[1] === 0)),
    noFig: true,
  }
}

/** p. 49, ex. 9: the distance between two points */
export function distances(rng: Rng): Made {
  const its: { a: P; b: P }[] = []
  while (its.length < 4) {
    const a = coord(rng, 7), b = coord(rng, 7)
    if (d2(a, b) > 0 && !its.some((x) => x.a.join() === a.join())) its.push({ a, b })
  }
  return {
    text: `Să se calculeze distanța dintre punctele: ${its.map((x, i) => `${L[i]}) $${pt('A', x.a)}$ și $${pt('B', x.b)}$`).join('; ')}.`,
    solution: lines(DIST, ...its.map((x, i) => `${L[i]}) $${dist('A', x.a, 'B', x.b)}$.`)),
    verify: () => its.every((x) => close(radVal(rad(d2(x.a, x.b))), fd(x.a, x.b))),
    noFig: true,
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 49, ex. 4: two sets from their union, their intersection and a few conditions */
export function setsFromConditions(rng: Rng): Made {
  const U = shuffle(rng, range(1, 9)).slice(0, int(rng, 5, 6)).sort((a, b) => a - b)
  const nI = int(rng, 1, 2), I = shuffle(rng, U).slice(0, nI).sort((a, b) => a - b)
  const R = U.filter((x) => !I.includes(x))
  // each element left goes to exactly one set, at least one to each
  const side = R.map((_, i) => (i === 0 ? 'A' : i === 1 ? 'B' : pick(rng, ['A', 'B'])))
  const order = shuffle(rng, R.map((_, i) => i))
  const ia = order.find((i) => side[i] === 'A')!, ib = order.find((i) => side[i] === 'B')!
  const pairAB = rng() < 0.5
  const conds: string[] = [pairAB ? `(${R[ia]}; ${R[ib]}) \\in A \\times B` : `(${R[ib]}; ${R[ia]}) \\in B \\times A`]
  const steps: string[] = [pairAB ? `$(${R[ia]}; ${R[ib]}) \\in A \\times B \\Rightarrow ${R[ia]} \\in A$ și $${R[ib]} \\in B$.` : `$(${R[ib]}; ${R[ia]}) \\in B \\times A \\Rightarrow ${R[ib]} \\in B$ și $${R[ia]} \\in A$.`]
  for (const i of order) {
    if (i === ia || i === ib) continue
    const other = side[i] === 'A' ? 'B' : 'A'
    conds.push(`${R[i]} \\notin ${other}`)
    steps.push(`$${R[i]} \\notin ${other} \\Rightarrow ${R[i]} \\in ${side[i]}$.`)
  }
  const A = U.filter((x) => I.includes(x) || side[R.indexOf(x)] === 'A'), B = U.filter((x) => I.includes(x) || side[R.indexOf(x)] === 'B')
  return {
    text: `Să se determine mulțimile $A$ și $B$ știind că sunt îndeplinite simultan condițiile: $A \\cup B = ${setTex(U)}$, $A \\cap B = ${setTex(I)}$, ${conds.map((c) => `$${c}$`).join(', ')}.`,
    solution: lines(
      `Din $A \\cap B = ${setTex(I)}$, ${nI === 1 ? `elementul $${I[0]}$ aparține` : `elementele $${I.join('$ și $')}$ aparțin`} ambelor mulțimi. Celelalte elemente ale reuniunii, $${R.join(', ')}$, sunt fiecare în exact una dintre mulțimi.`,
      ...steps,
      `Deci $A = ${setTex(A)}$ și $B = ${setTex(B)}$.`,
    ),
    verify: () => {
      // all the ways to split R; exactly one must meet the conditions
      let ok = 0, found = false
      for (let mask = 0; mask < 1 << R.length; mask++) {
        const inA = (x: number) => I.includes(x) || (R.includes(x) && (mask >> R.indexOf(x)) & 1) === 1
        const inB = (x: number) => I.includes(x) || (R.includes(x) && ((mask >> R.indexOf(x)) & 1) === 0)
        const good = (pairAB ? inA(R[ia]) && inB(R[ib]) : inB(R[ib]) && inA(R[ia]))
          && order.every((i) => i === ia || i === ib || (side[i] === 'A' ? !inB(R[i]) : !inA(R[i])))
        if (good) { ok++; found = U.every((x) => inA(x) === A.includes(x) && inB(x) === B.includes(x)) }
      }
      return ok === 1 && found
    },
    noFig: true,
  }
}

/** three points on a line, or (bad) one of them moved off it */
function threePoints(rng: Rng, bad: boolean): { pts: P[]; names: string[] } {
  let p = int(rng, 1, 3), r = pick(rng, [-1, 1]) * int(rng, 1, 3)
  const g = gcd(p, Math.abs(r)); p /= g; r /= g
  const u: P = [p, r], A = coord(rng, 6), k1 = int(rng, 1, 2), k2 = int(rng, 1, 3)
  const B = add(A, u, k1), C = add(B, u, k2)
  const pts = [A, B, C]
  if (bad) { const i = int(rng, 0, 2); pts[i] = add(pts[i], pick(rng, [[0, 1], [0, -1], [1, 0], [-1, 0]] as P[])) }
  const names = shuffle(rng, ['A', 'B', 'C'])
  const sorted = names.map((n, i) => ({ n, p: pts[i] })).sort((a, b) => a.n.localeCompare(b.n))
  return { pts: sorted.map((x) => x.p), names: ['A', 'B', 'C'] }
}
const cross = ([a, b, c]: P[]) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
/** the solution: the three distances, then the longest against the sum of the other two */
function collinearSteps(pts: P[]): string[] {
  const segs = [[0, 1], [1, 2], [0, 2]].map(([i, j]) => ({ n: `${'ABC'[i]}${'ABC'[j]}`, s: d2(pts[i], pts[j]), t: dist('ABC'[i], pts[i], 'ABC'[j], pts[j]) }))
  const big = segs.reduce((m, x) => (x.s > m.s ? x : m)), [s1, s2] = segs.filter((x) => x !== big)
  const out = [`${segs.map((x) => `$${x.t}$`).join(', ')}.`]
  const [a1, r1] = split(s1.s), [a2, r2] = split(s2.s), [a3, r3] = split(big.s)
  if (r1 === r2 && r2 === r3 && a1 + a2 === a3) {
    const rt = r1 === 1 ? '' : `\\sqrt{${r1}}`
    out.push(`$${s1.n} + ${s2.n} = ${rad(s1.s)} + ${rad(s2.s)} = ${a3}${rt} = ${big.n}$, deci punctele $A$, $B$ și $C$ sunt coliniare.`)
    return out
  }
  const N = big.s - s1.s - s2.s, P2 = s1.s * s2.s
  out.push(`Cea mai mare distanță este $${big.n}$. Punctele ar fi coliniare doar dacă $${s1.n} + ${s2.n} = ${big.n}$, adică, ridicând la pătrat, $${s1.n}^2 + ${s2.n}^2 + 2 \\cdot ${s1.n} \\cdot ${s2.n} = ${big.n}^2$: $${s1.s} + ${s2.s} + 2 \\cdot ${s1.n} \\cdot ${s2.n} = ${big.s}$, deci $2 \\cdot ${s1.n} \\cdot ${s2.n} = ${N}$.`)
  out.push(N <= 0
    ? `Fals, pentru că $2 \\cdot ${s1.n} \\cdot ${s2.n} > 0$. Deci punctele $A$, $B$ și $C$ nu sunt coliniare.`
    : `Dar $2 \\cdot ${s1.n} \\cdot ${s2.n} = 2\\sqrt{${s1.s} \\cdot ${s2.s}} = 2\\sqrt{${P2}}$, iar $2\\sqrt{${P2}} = ${N}$ ar cere $4 \\cdot ${P2} = ${N}^2$, adică $${4 * P2} = ${N * N}$, fals. Deci punctele $A$, $B$ și $C$ nu sunt coliniare.`)
  return out
}
const three = (pts: P[]) => pts.map((p, i) => `$${pt('ABC'[i], p)}$`).join(', ')

/** p. 49, ex. 10: show that three points are collinear */
export function collinearShow(rng: Rng): Made {
  const its = [threePoints(rng, false), threePoints(rng, false)]
  return {
    text: `Să se arate că punctele $A$, $B$ și $C$ sunt coliniare: ${its.map((x, i) => `${L[i]}) ${three(x.pts)}`).join('; ')}.`,
    solution: lines(DIST + ' Trei puncte sunt coliniare dacă distanța cea mai mare este suma celorlalte două.', ...its.map((x, i) => `${L[i]}) ${collinearSteps(x.pts).join(' ')}`)),
    verify: () => its.every((x) => cross(x.pts) === 0 && collinearSteps(x.pts).join().includes('sunt coliniare') && !collinearSteps(x.pts).join().includes('nu sunt')),
    noFig: true,
  }
}

/** p. 49, ex. 11: decide whether three points are collinear */
export function collinearDecide(rng: Rng): Made {
  const bads = shuffle(rng, [true, rng() < 0.5])
  const its = bads.map((b) => ({ ...threePoints(rng, b), bad: b }))
  return {
    text: `Decideți dacă următoarele puncte sunt coliniare: ${its.map((x, i) => `${L[i]}) ${three(x.pts)}`).join('; ')}.`,
    solution: lines(DIST + ' Trei puncte sunt coliniare dacă distanța cea mai mare este suma celorlalte două.', ...its.map((x, i) => `${L[i]}) ${collinearSteps(x.pts).join(' ')}`)),
    verify: () => its.every((x) => {
      const [a, b, c] = [fd(x.pts[0], x.pts[1]), fd(x.pts[1], x.pts[2]), fd(x.pts[0], x.pts[2])].sort((m, n) => m - n)
      const col = close(a + b, c)
      return col === (cross(x.pts) === 0) && collinearSteps(x.pts).join().includes('nu sunt') === !col
    }),
    noFig: true,
  }
}

/** p. 50, ex. 14 a), c), g): the area of a triangle with a side parallel to an axis */
export function triangleArea(rng: Rng): Made {
  const mk = () => {
    const h = rng() < 0.5, base0 = coord(rng, 6), len = pick(rng, [-1, 1]) * int(rng, 2, 9)
    const base1: P = h ? [base0[0] + len, base0[1]] : [base0[0], base0[1] + len]
    const ht = pick(rng, [-1, 1]) * int(rng, 1, 8), along = int(rng, -6, 6)
    const top: P = h ? [along, base0[1] + ht] : [base0[0] + ht, along]
    const order = shuffle(rng, [0, 1, 2]), raw = [base0, base1, top]
    const pts = order.map((i) => raw[i]), nb = [order.indexOf(0), order.indexOf(1)].sort().map((i) => 'ABC'[i]).join(''), nt = 'ABC'[order.indexOf(2)]
    return { h, pts, nb, nt, len: Math.abs(len), ht: Math.abs(ht), base0, base1, top, S: q(Math.abs(len * ht), 2) }
  }
  const its = [mk(), mk()]
  return {
    text: `Să se afle ariile triunghiurilor determinate de următoarele puncte: ${its.map((x, i) => `${L[i]}) ${three(x.pts)}`).join('; ')}.`,
    solution: lines(
      'Dacă două vârfuri au aceeași ordonată, latura lor este paralelă cu $Ox$ și are lungimea egală cu diferența absciselor; înălțimea din al treilea vârf este diferența ordonatelor (la fel pentru $Oy$, cu rolurile schimbate).',
      ...its.map((x, i) => {
        const [c0, c1] = x.h ? [x.base0[0], x.base1[0]] : [x.base0[1], x.base1[1]], [t0, t1] = x.h ? [x.top[1], x.base0[1]] : [x.top[0], x.base0[0]]
        return `${L[i]}) Punctele $${x.nb[0]}$ și $${x.nb[1]}$ au aceeași ${x.h ? 'ordonată' : 'abscisă'}, deci $${x.nb}$ este paralelă cu $${x.h ? 'Ox' : 'Oy'}$, $${x.nb} = |${c1} - ${par(c0)}| = ${x.len}$, iar înălțimea din $${x.nt}$ este $|${t0} - ${par(t1)}| = ${x.ht}$. $\\mathcal{A}_{ABC} = \\frac{${x.len} \\cdot ${x.ht}}{2} = ${num(x.S)}$.`
      }),
    ),
    verify: () => its.every((x) => close(qVal(x.S), Math.abs(cross(x.pts)) / 2)),
    noFig: true,
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 49, ex. 12 a): the nature of a triangle */
export function triangleNature(rng: Rng): Made {
  let p = int(rng, 1, 5), r = pick(rng, [-1, 1]) * int(rng, 1, 5)
  const type = pick(rng, ['ri', 'i', 'r'] as const)
  if (type === 'i' && p === Math.abs(r)) p = p === 5 ? 4 : p + 1
  if (type === 'r' && p === Math.abs(r)) r = r > 0 ? r + 1 : r - 1
  const k = int(rng, 2, 3), V = coord(rng, 5), u: P = [p, r]
  const v: P = type === 'ri' ? [-r, p] : type === 'i' ? [r, p] : [-k * r, k * p]
  const order = shuffle(rng, [0, 1, 2]), raw = [V, add(V, u), add(V, v)], pts = order.map((i) => raw[i])
  const segs = [[0, 1], [1, 2], [0, 2]].map(([i, j]) => ({ n: `${'ABC'[i]}${'ABC'[j]}`, s: d2(pts[i], pts[j]), t: dist('ABC'[i], pts[i], 'ABC'[j], pts[j]), opp: 'ABC'[3 - i - j] }))
  const eq = segs.flatMap((a, i) => segs.slice(i + 1).filter((b) => b.s === a.s).map((b) => [a, b]))
  const big = segs.reduce((m, x) => (x.s > m.s ? x : m)), [s1, s2] = segs.filter((x) => x !== big)
  const right = s1.s + s2.s === big.s
  const iso = eq.length > 0
  const out: string[] = []
  if (iso) out.push(`$${eq[0][0].n} = ${eq[0][1].n}$, deci triunghiul $ABC$ este isoscel.`)
  if (right) out.push(`$${s1.n}^2 + ${s2.n}^2 = ${s1.s} + ${s2.s} = ${big.s} = ${big.n}^2$, deci, după reciproca teoremei lui Pitagora, triunghiul $ABC$ este dreptunghic în $${big.opp}$.`)
  else out.push(`$${s1.n}^2 + ${s2.n}^2 = ${s1.s} + ${s2.s} = ${s1.s + s2.s} \\ne ${big.s} = ${big.n}^2$, deci triunghiul nu este dreptunghic.`)
  const res = iso && right ? 'dreptunghic isoscel' : iso ? 'isoscel' : 'dreptunghic'
  return {
    text: `Fie punctele ${three(pts).replace(/, (?=\$C)/, ' și ')} într-un sistem de axe ortogonale. Determinați natura triunghiului $ABC$.`,
    solution: lines(DIST, ...segs.map((x) => `$${x.t}$.`), ...out, `Triunghiul $ABC$ este ${res}.`),
    verify: () => {
      const L2 = [d2(pts[0], pts[1]), d2(pts[1], pts[2]), d2(pts[0], pts[2])].sort((a, b) => a - b)
      const isI = L2[0] === L2[1] || L2[1] === L2[2], F = [fd(pts[0], pts[1]), fd(pts[1], pts[2]), fd(pts[0], pts[2])].sort((x, y) => x - y), isR = close(F[0] ** 2 + F[1] ** 2, F[2] ** 2)
      const want = type === 'ri' ? 'dreptunghic isoscel' : type === 'i' ? 'isoscel' : 'dreptunghic'
      return cross(pts) !== 0 && isI === iso && isR === right && res === want
    },
    noFig: true,
  }
}

/** p. 49, ex. 3 b): natural numbers that make a pair belong to a cartesian product */
export function pairUnknowns(rng: Rng): Made {
  const A = shuffle(rng, range(1, 5)).slice(0, int(rng, 2, 3)).sort((a, b) => a - b)
  const lo = int(rng, 0, 2), B = range(lo, lo + int(rng, 3, 6))
  const sets = { A, B }
  type It = { pt: string; f: (x: number) => number; g: (x: number) => number; ft: string; gt: string; S: 'A' | 'B'; T: 'A' | 'B' }
  const vars = ['a', 'b', 'c', 'd'], pts = ['C', 'D', 'E', 'F']
  const st = () => pick(rng, ['A', 'B'] as const)
  const tmpl: ((x: string) => Omit<It, 'pt'>)[] = [
    (x) => { const k = int(rng, 2, 3), m = int(rng, 0, 2), T = st(), n = pick(rng, sets[T]); return { f: (v) => k * v - m, g: () => n, ft: `${k}${x}${m ? ` - ${m}` : ''}`, gt: `${n}`, S: st(), T } },
    (x) => { const k = int(rng, 2, 3); return { f: (v) => v, g: (v) => k * v, ft: x, gt: `${k}${x}`, S: st(), T: st() } },
    (x) => ({ f: (v) => v, g: (v) => v * v, ft: x, gt: `${x}^2`, S: st(), T: st() }),
    (x) => { const S = st(); return { f: (v) => v, g: (v) => v, ft: x, gt: x, S, T: S === 'A' ? 'B' : 'A' } },
    (x) => { const m = int(rng, 1, 3); return { f: (v) => v + m, g: (v) => v, ft: `${x} + ${m}`, gt: x, S: st(), T: st() } },
  ]
  const sol = (it: Omit<It, 'pt'>) => {
    const first = range(0, 30).filter((v) => sets[it.S].includes(it.f(v)))
    return { first, all: first.filter((v) => sets[it.T].includes(it.g(v))) }
  }
  // each unknown is drawn again (a few times) until it has a value
  const picks = shuffle(rng, range(0, tmpl.length - 1)).slice(0, 4)
  const its = picks.map((t, i) => {
    let it = tmpl[t](vars[i])
    for (let k = 0; k < 20 && !sol(it).all.length; k++) it = tmpl[t](vars[i])
    return { ...it, pt: pts[i], x: vars[i] }
  })
  const vs = (x: string, s: number[]) => (s.length === 1 ? `$${x} = ${s[0]}$` : `$${x} \\in ${setTex(s)}$`)
  return {
    text: `Fie mulțimile $A = ${setTex(A)}$ și $B = ${setTex(B)}$. Determinați $${vars.join(', ')} \\in \\mathbb{N}$ astfel încât: ${its.map((it) => `$${it.pt}(${it.ft}; ${it.gt}) \\in ${it.S} \\times ${it.T}$`).join(', ')}.`,
    solution: lines(
      '$(x; y) \\in A \\times B$ înseamnă $x \\in A$ și $y \\in B$.',
      ...its.map((it) => {
        const { first, all } = sol(it)
        const head = `Din $${it.ft} \\in ${it.S} = ${setTex(sets[it.S])}$ `
        if (!first.length) return `${head}nu rezultă nicio valoare naturală, deci nu există $${it.x}$.`
        return `${head}rezultă ${vs(it.x, first)}; ${all.length ? `dintre acestea, $${it.gt} \\in ${it.T}$ pentru ${vs(it.x, all)}.` : `pentru niciuna $${it.gt} \\notin ${it.T}$, deci nu există $${it.x}$.`}`
      }),
    ),
    verify: () => its.every((it) => {
      const want: number[] = []
      for (let v = 0; v <= 100; v++) if (sets[it.S].some((s) => close(s, it.f(v))) && sets[it.T].some((t) => close(t, it.g(v)))) want.push(v)
      return want.join() === sol(it).all.join()
    }),
    noFig: true,
  }
}

/** p. 50, ex. 15: a coordinate of C such that [AB] ≡ [BC] */
export function equalSegments(rng: Rng): Made {
  const p = pick(rng, [-1, 1]) * int(rng, 1, 6), r = int(rng, -6, 6), d = p * p + r * r
  const A = coord(rng, 6), B = add(A, [p, r])
  const reps = range(-7, 7).filter((x) => x !== 0 && x !== -p && Number.isInteger(Math.sqrt(d - x * x)) && d - x * x >= 0)
  const dx = pick(rng, reps), dy = Math.sqrt(d - dx * dx), xC = B[0] + dx
  const sols = dy === 0 ? [B[1]] : [B[1] - dy, B[1] + dy]
  const yb = B[1], ya = yb === 0 ? 'a' : yb < 0 ? `a + ${-yb}` : `a - ${yb}`
  const sqa = yb === 0 ? 'a^2' : `(${ya})^2`
  return {
    text: `Fie $${pt('A', A)}$, $${pt('B', B)}$ și $C(${xC}; a)$. Să se afle $a$ dacă $[AB] \\equiv [BC]$.`,
    solution: lines(
      DIST,
      `$${dist('A', A, 'B', B)}$.`,
      `$BC = \\sqrt{(${xC} - ${par(B[0])})^2 + (a - ${par(yb)})^2} = \\sqrt{${dx * dx} + ${sqa}}$.`,
      `$AB = BC \\Rightarrow ${dx * dx} + ${sqa} = ${d} \\Rightarrow ${sqa} = ${dy * dy}${dy === 0 ? ` \\Rightarrow ${ya} = 0 \\Rightarrow a = ${yb}$.` : ` \\Rightarrow ${ya} = \\pm ${dy} \\Rightarrow a \\in ${setTex(sols)}$.`}`,
    ),
    verify: () => sols.every((a) => close(fd(A, B), fd(B, [xC, a]))) && close(dx * dx + dy * dy, d),
    noFig: true,
  }
}

/** p. 50, ex. 24 and 25: a length, then the distance from a point to a line through the area */
export function pointToLine(rng: Rng): Made {
  const [l1, l2] = rng() < 0.5 ? [int(rng, 1, 9), int(rng, 1, 9)] : wholeLegs(rng)
  const onY = rng() < 0.5, a = pick(rng, [-1, 1]) * l1, b = pick(rng, [-1, 1]) * l2
  let c = int(rng, -8, 8); if (c === a) c = a > 0 ? a - int(rng, 1, 4) : a + int(rng, 1, 4)
  const A: P = onY ? [0, a] : [a, 0], B: P = onY ? [b, 0] : [0, b], C: P = onY ? [0, c] : [c, 0]
  const base = Math.abs(a - c), h = Math.abs(b), S = q(base * h, 2)
  const ABs = d2(A, B), [s, m] = split(ABs)
  const ax = onY ? 'Oy' : 'Ox'
  // d = AC·h / AB, with no root left in the denominator
  const g = q(base * h, s * m), gt = g[0] === 1 ? '' : `${g[0]}`
  const dFrac = m === 1 ? `\\frac{2 \\cdot ${num(S)}}{${s}} = ${num(q(base * h, s))}` : `\\frac{2 \\cdot ${num(S)}}{${rad(ABs)}} = ${g[1] === 1 ? `${gt}\\sqrt{${m}}` : `\\frac{${gt}\\sqrt{${m}}}{${g[1]}}`}`
  return {
    text: `Fie punctele $${pt('A', A)}$, $${pt('B', B)}$ și $${pt('C', C)}$ într-un sistem de axe ortogonale. Calculați: a) lungimea segmentului $AB$; b) $d(C; AB)$.`,
    solution: lines(
      `a) ${DIST} $${dist('A', A, 'B', B)}$.`,
      `b) Punctele $A$ și $C$ sunt pe axa $${ax}$, deci $AC = |${a} - ${par(c)}| = ${base}$, iar distanța de la $B$ la axa $${ax}$ este $${h}$. $\\mathcal{A}_{ABC} = \\frac{AC \\cdot ${h}}{2} = \\frac{${base} \\cdot ${h}}{2} = ${num(S)}$.`,
      `Dar $\\mathcal{A}_{ABC} = \\frac{AB \\cdot d(C; AB)}{2}$, deci $d(C; AB) = \\frac{2 \\cdot \\mathcal{A}_{ABC}}{AB} = ${dFrac}$.`,
    ),
    verify: () => {
      const dd = Math.abs(cross([A, B, C])) / fd(A, B)
      const m2 = dFrac.replace(/{,}/g, ",").match(/= (?:\\frac\{(\d*)\\sqrt\{(\d+)\}\}\{(\d+)\}|(\d*)\\sqrt\{(\d+)\}|([\d,]+)|\\frac\{(\d+)\}\{(\d+)\})$/)
      if (!m2) return false
      const v = m2[2] ? (m2[1] ? +m2[1] : 1) * Math.sqrt(+m2[2]) / +m2[3] : m2[5] ? (m2[4] ? +m2[4] : 1) * Math.sqrt(+m2[5]) : m2[6] ? +m2[6].replace(',', '.') : +m2[7] / +m2[8]
      return close(v, dd) && close(Math.sqrt(ABs), fd(A, B))
    },
    noFig: true,
  }
}
/** two legs of a right triangle with whole sides, so that AB is whole */
function wholeLegs(rng: Rng): [number, number] {
  const t = pick(rng, [[3, 4], [6, 8], [5, 12], [8, 6], [4, 3], [12, 5], [9, 12], [12, 9], [8, 15], [15, 8], [7, 24], [9, 40], [12, 16], [20, 15]] as [number, number][])
  return t
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-cartesian', label: 'Produsul cartezian; distanța dintre două puncte', topic: 'Algebră',
    forms: {
      1: [cartesianList, symmetricPoints, distances],
      2: [setsFromConditions, collinearShow, collinearDecide, triangleArea],
      3: [triangleNature, pairUnknowns, equalSegments, pointToLine],
    },
  },
]
