// Clubul matematicienilor VIII, part I, lessons III.15 (projections on a plane), pp. 167–170, and III.16 (the angle
// of a line and a plane), pp. 171–174; answers on pp. 242–246. Exersare = level 1, Consolidare = 2, Aprofundare = 3.
// Figures only where the book has one. Skipped: the general proofs (III.15 ex. 13; 21 a) and the "șapte stele"
// (III.15 ex. 24–26, III.16 ex. 29–31). Proofs with data are kept as computations.
// Book errors: III.16 ex. 17 cannot exist (AB = 18, BC = 30 give d(A, BC) = 14,4 < AA' = 9√3; the forms use sides
// that can); III.16 ex. 25 b: A'C on (ABC) is 7√5, not 7√3; III.16 ex. 27 b: the projection of C'D is 8, not 4.
import { gcd, int, pick, rootParts, shuffle, surd, type Rng } from './tex'
import type { Made } from './generators'
import { lines, show, type Kind8 } from './alg8'
import { solidSketch } from './figures'
import { plane, type Pt } from '../models/figure'
import { BOX, box, PYR4, pyr4, TETRA, tetra } from '../models/data/shapes'

// ---------- writing ----------
const cm = '\\text{ cm}'
const m = '\\text{ m}'
/** √n / d, simplified. */
const sq = (n: number, d = 1) => {
  const [k, r] = rootParts(n)
  return surd(k, d, r)
}
/** p / (q·√n), with the root taken out of the denominator. */
const over = (p: number, q: number, n: number) => {
  const [k, r] = rootParts(n)
  return surd(p, q * k * r, r)
}
const dec = (x: number) => String(Math.round(x * 100) / 100).replace('.', '{,}')
const decT = (x: number) => String(Math.round(x * 100) / 100).replace('.', ',')
const L = (i: number) => 'abcdefgh'[i]
const items = (l: string[]) => l.map((t, i) => `${L(i)}) ${t}`)
const prP = (planeName: string, what: string) => `\\mathrm{pr}_{(${planeName})}${what}`
const ang = (a: string) => `\\angle(${a})`
const deg = (n: number) => `${n}^{\\circ}`

// ---------- checks in coordinates ----------
type P = [number, number, number]
const S2 = Math.SQRT2
const S3 = Math.sqrt(3)
const near = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))
const add = (a: P, b: P, k = 1): P => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]]
const sub = (a: P, b: P): P => add(a, b, -1)
const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: P, b: P): P => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = (a: P) => Math.sqrt(dot(a, a))
const dist = (a: P, b: P) => len(sub(a, b))
const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
const along = (a: P, b: P, t: number): P => add(a, sub(b, a), t)
const footLine = (p: P, a: P, b: P) => along(a, b, dot(sub(p, a), sub(b, a)) / dot(sub(b, a), sub(b, a)))
const footPlane = (p: P, a: P, b: P, c: P): P => {
  const n = cross(sub(b, a), sub(c, a))
  return add(p, n, -dot(sub(p, a), n) / dot(n, n))
}
const onPlane = (p: P, q: P, a: P, b: P, c: P) => dist(footPlane(p, a, b, c), footPlane(q, a, b, c))
const onLine = (p: P, q: P, a: P, b: P) => dist(footLine(p, a, b), footLine(q, a, b))
/** The angle in degrees of the line pq with the plane abc. */
const lineAngle = (p: P, q: P, a: P, b: P, c: P) => {
  const n = cross(sub(b, a), sub(c, a))
  return (Math.asin(Math.min(1, Math.abs(dot(sub(q, p), n)) / (dist(p, q) * len(n)))) * 180) / Math.PI
}
const vecAngle = (u: P, v: P) => (Math.acos(Math.max(-1, Math.min(1, dot(u, v) / (len(u) * len(v))))) * 180) / Math.PI
const cosD = (d: number) => Math.cos((d * Math.PI) / 180)
const sinD = (d: number) => Math.sin((d * Math.PI) / 180)
const O0: P = [0, 0, 0]
const X: P = [1, 0, 0]
const Y: P = [0, 1, 0]
/** The corners of the box ABCDA'B'C'D' by name. */
const cube = (a: number) => box(a, a, a) as Record<string, P>

// ---------- figures over a plane α ----------
/** A flat drawing of the plane α (a parallelogram) with the points above and their feet. */
function overPlane(points: Record<string, Pt>, s: string, d: string, w = 170) {
  const a: Record<string, Pt> = { W: [0, 0], Z: [8, 0], Y: [10, 3], U: [2, 3] }
  return plane({ ...points, ...a }, w, { s: `W-Z-Y-U-W ${s}`, d, l: { W: '', Z: '', Y: '', U: '' }, t: [{ at: [1, 0.4], s: 'α', italic: true }] })
}

// =====================================================================================================
// III.15 Projections on a plane
// =====================================================================================================

/** p. 168, ex. 1 */
export function prCubeNames(rng: Rng): Made {
  const all: [string, string, string, string][] = [
    ['ABC', "A'", 'A', "A'"], ['BCC\'', 'A', 'B', 'A'], ['ABC', 'D', 'D', 'D'], ['ABC', "A'C'", 'AC', "A' C'"], ["DCC'", "AB'", "DC'", "A B'"],
    ['ABC', "AC'", 'AC', "A C'"], ["ADD'", "AB'", "AA'", "A B'"], ['ABC', "(\\triangle A'D'C')", '\\triangle ADC', "A' D' C'"], ['ABC', "A'B'C'D'", 'ABCD', "A' B' C' D'"],
    ['ABC', "B'", 'B', "B'"], ['ABC', "BD'", 'BD', "B D'"], ["ABB'", "C'", "B'", "C'"], ["ABB'", "AC'", "AB'", "A C'"], ["BCC'", "A'D'", "B'C'", "A' D'"], ["ADD'", "BC'", "AD'", "B C'"],
  ]
  const chosen = shuffle(rng, all.map((_, i) => i)).slice(0, 6).sort((a, b) => a - b).map((i) => all[i])
  return {
    text: lines("Fie cubul $ABCDA'B'C'D'$. Numiți:", ...items(chosen.map(([p, what]) => `$${prP(p, what)}$`))),
    solution: lines(
      'Proiectăm fiecare punct pe plan (piciorul perpendicularei este vârful aflat pe aceeași muchie, perpendiculară pe față) și unim proiecțiile.',
      ...items(chosen.map(([p, what, ans]) => `$${prP(p, what)} = ${ans}$`)),
    ),
    fig: solidSketch(box(1, 1, 1), BOX, 170),
    verify: () => chosen.every(([p, , ans, sources]) => {
      const c = cube(1)
      const names = (s: string) => s.match(/[A-D]'?/g)!
      const [a, b, d] = names(p).map((n) => c[n])
      const got = names(sources).map((n) => footPlane(c[n], a, b, d))
      const want = names(ans).map((n) => c[n])
      return got.every((q) => want.some((w) => dist(q, w) < 1e-9)) && want.every((w) => got.some((q) => dist(q, w) < 1e-9))
    }),
  }
}

/** p. 168, ex. 2 */
export function prPyramidNames(rng: Rng): Made {
  const [e1, e2] = pick(rng, [['AB', 'BC'], ['BC', 'CD'], ['CD', 'DA'], ['DA', 'AB']])
  const v = pick(rng, ['A', 'B', 'C', 'D'])
  const w = pick(rng, ['A', 'B', 'C', 'D'].filter((n) => !e2.includes(n)))
  const p3 = pyr4(1, 1.25) as Record<string, P>
  const M = mid(p3[e2[0]], p3[e2[1]])
  return {
    text: lines(
      `$VABCD$ este o piramidă patrulateră regulată, iar $O$ este proiecția vârfului $V$ pe planul bazei. Fie $M$ un punct pe muchia $${e2}$.`,
      ...items([`Precizați $${prP('ABC', `V${v}`)}$.`, `Precizați $${prP('ABC', 'VM')}$.`, `Precizați $${prP('ABC', `(\\triangle V${e1})`)}$ și $${prP('ABC', `(\\triangle VM${w})`)}$.`]),
    ),
    solution: lines(
      `$${prP('ABC', 'V')} = O$, iar punctele bazei se proiectează în ele însele.`,
      ...items([
        `$${prP('ABC', `V${v}`)} = O${v}$`,
        `$${prP('ABC', 'VM')} = OM$`,
        `$${prP('ABC', `(\\triangle V${e1})`)} = \\triangle O${e1}$ și $${prP('ABC', `(\\triangle VM${w})`)} = \\triangle OM${w}$ (se hașurează în desen).`,
      ]),
    ),
    fig: solidSketch({ ...p3, M }, PYR4, 170, { seg: `V-O V-M O-${v}`, dot: 'O M', l: { O: 's', M: 'e' } }),
    verify: () => [p3.V, M, p3[v]].every((q, i) => dist(footPlane(q, p3.A, p3.B, p3.C), [p3.O, M, p3[v]][i]) < 1e-9),
  }
}

/** p. 168, ex. 4 */
export function prSegmentLength(rng: Rng): Made {
  for (;;) {
    const [x, d, c] = pick(rng, [[4, 3, 5], [3, 4, 5], [8, 6, 10], [6, 8, 10], [12, 5, 13], [5, 12, 13], [12, 9, 15], [15, 8, 17], [8, 15, 17], [24, 7, 25], [16, 12, 20], [24, 10, 26], [21, 20, 29], [20, 21, 29]])
    const a = int(rng, 2, 40)
    if (a <= c) continue
    const b = a + d
    const swap = rng() < 0.5
    const [aa, bb] = swap ? [b, a] : [a, b]
    return {
      text: `Un segment $AB$ se proiectează pe un plan $\\alpha$ după segmentul $A'B'$, unde $A'$ și $B'$ sunt proiecțiile punctelor $A$ și $B$. Dacă $AB = ${c}$ cm, $AA' = ${aa}$ cm și $BB' = ${bb}$ cm, aflați lungimea proiecției $A'B'$.`,
      solution: lines(
        `Dacă $A$ și $B$ ar fi de o parte și de alta a planului $\\alpha$, am avea $AB \\ge AA' + BB'$, ceea ce nu are loc; deci $A$ și $B$ sunt de aceeași parte. $AA' \\parallel BB'$, deci $AA'B'B$ este trapez dreptunghic.`,
        `Ducem paralela prin ${swap ? '$B$' : '$A$'} la $A'B'$: se formează un triunghi dreptunghic cu ipotenuza $AB$ și o catetă $|BB' - AA'| = ${d}$ cm.`,
        show(`A'B' = \\sqrt{${c}^2 - ${d}^2} = ${x}${cm}`),
      ),
      noFig: true,
      verify: () => {
        const A: P = [0, 0, aa], B: P = [x, 0, bb]
        return near(dist(A, B), c) && near(onPlane(A, B, O0, X, Y), x)
      },
    }
  }
}

/** p. 168, ex. 5 */
export function prCollinear(rng: Rng): Made {
  const ab = int(rng, 2, 12), bc = int(rng, 2, 12), t = int(rng, 1, 5)
  const n = t + int(rng, 1, 5) // AB = ab·n and A'B' = ab·t, with t < n
  const ans = ab * t
  return {
    text: `Punctele coliniare $A$, $B$, $C$ (în această ordine) sunt de aceeași parte a planului $\\alpha$, iar $A'$, $B'$, $C'$ sunt proiecțiile lor pe $\\alpha$. Se știe că $AB = ${ab * n}$ cm, $AC = ${(ab + bc) * n}$ cm și $B'C' = ${bc * t}$ cm. Calculați $A'B'$.`,
    solution: lines(
      `Punctele $A'$, $B'$, $C'$ sunt coliniare, iar $AA' \\parallel BB' \\parallel CC'$. Cum $BC = AC - AB = ${bc * n}$ cm, din teorema lui Thales:`,
      show(`\\frac{A'B'}{B'C'} = \\frac{AB}{BC} \\Rightarrow \\frac{A'B'}{${bc * t}} = \\frac{${ab * n}}{${bc * n}}`),
      show(`A'B' = ${ans}${cm}`),
    ),
    noFig: true,
    verify: () => {
      const cos = t / n
      const dir: P = [cos, 0, Math.sqrt(1 - cos * cos)]
      const A: P = [0, 0, 1], B = add(A, dir, ab * n), C = add(A, dir, (ab + bc) * n)
      return near(onPlane(B, C, O0, X, Y), bc * t) && near(onPlane(A, B, O0, X, Y), ans)
    },
  }
}

/** p. 168, ex. 6 */
export function prRatioAngle(rng: Rng): Made {
  const [p, q] = pick(rng, [[4, 7], [3, 5], [2, 7], [3, 8], [5, 9], [4, 9], [2, 5], [5, 8], [3, 7]])
  const k = int(rng, 1, 4)
  const ab1 = p * k // A'B'
  const [ratio, angle] = pick(rng, [['2', 60], ['\\sqrt{2}', 45], ['\\frac{2\\sqrt{3}}{3}', 30]] as [string, number][])
  const ac1 = (ab1 * q) / p
  return {
    text: `Segmentul $AC$ se proiectează pe planul $\\alpha$ după segmentul $A'C'$. Se știe că $B \\in AC$ astfel încât $\\frac{AB}{AC} = \\frac{${p}}{${q}}$, $B' = \\mathrm{pr}_{\\alpha}B$ și $A'B' = ${ab1}$ cm. a) Calculați $A'C'$. b) Dacă $\\frac{AC}{A'C'} = ${ratio}$, determinați $\\angle(AB, A'B')$.`,
    solution: lines(
      `a) Din teorema lui Thales, $\\frac{A'B'}{A'C'} = \\frac{AB}{AC} = \\frac{${p}}{${q}}$, deci $A'C' = ${ac1}$ cm.`,
      `b) $\\cos ${ang("AB, A'B'")} = \\frac{A'C'}{AC} = \\frac{1}{${ratio}}$${angle === 45 ? ' $= \\frac{\\sqrt{2}}{2}$' : angle === 30 ? ' $= \\frac{\\sqrt{3}}{2}$' : ''}, deci $${ang("AB, A'B'")} = ${deg(angle)}$.`,
    ),
    fig: overPlane({ A: [2.5, 4], B: [2.5 + 5 * (p / q), 4 + 1.8 * (p / q)], C: [7.5, 5.8], "A'": [2.5, 1.2], "B'": [2.5 + 5 * (p / q), 1.2], "C'": [7.5, 1.2] }, "A-C A'-C'", "A-A' B-B' C-C'"),
    verify: () => {
      const A: P = [0, 0, 1], C: P = [ac1, 0, 1 + ac1 * Math.tan((angle * Math.PI) / 180)], B = along(A, C, p / q)
      const r = dist(A, C) / onPlane(A, C, O0, X, Y)
      const want = angle === 60 ? 2 : angle === 45 ? S2 : 2 / S3
      return near(onPlane(A, B, O0, X, Y), ab1) && near(r, want)
    },
  }
}

/** p. 168, ex. 7 */
export function prTrapezoid(rng: Rng): Made {
  const k = int(rng, 2, 4), t = int(rng, 2, 20)
  const h = (k + 1) * t
  const dc = int(rng, 3, 12)
  return {
    text: `Trapezul $ABCD$ are numai baza mare $AB$ conținută în planul $\\alpha$, iar $AB = ${k} \\cdot DC$. Distanța de la punctul $C$ la planul $\\alpha$ este de ${h} cm. Notăm $\\{O\\} = AC \\cap BD$ și $O' = \\mathrm{pr}_{\\alpha}O$. a) Determinați raportul $\\frac{CO}{CA}$. b) Calculați $OO'$.`,
    solution: lines(
      `a) $DC \\parallel AB$, deci $\\triangle COD \\sim \\triangle AOB$: $\\frac{CO}{OA} = \\frac{DC}{AB} = \\frac{1}{${k}}$, de unde $\\frac{CO}{CA} = \\frac{1}{${k + 1}}$.`,
      `b) Fie $C' = \\mathrm{pr}_{\\alpha}C$. Punctele $A$, $O'$, $C'$ sunt coliniare și $OO' \\parallel CC'$, deci $\\frac{OO'}{CC'} = \\frac{AO}{AC} = \\frac{${k}}{${k + 1}}$.`,
      show(`OO' = \\frac{${k}}{${k + 1}} \\cdot ${h} = ${k * t}${cm}`),
    ),
    noFig: true,
    verify: () => {
      const b = k * dc
      const A: P = [0, 0, 0], B: P = [b, 0, 0], D: P = [1, 3, h], C: P = [1 + dc, 3, h]
      // O on AC and on BD
      const s = k / (k + 1)
      const O = along(A, C, s)
      return dist(O, along(B, D, s)) < 1e-9 && near(dist(C, O) / dist(C, A), 1 / (k + 1)) && near(dist(O, footPlane(O, O0, X, Y)), k * t)
    },
  }
}

/** p. 168, ex. 3: opposite sides of the plane. */
export function prOppositeSides(rng: Rng): Made {
  for (;;) {
    const [x, s, z] = pick(rng, [[4, 3, 5], [3, 4, 5], [8, 6, 10], [6, 8, 10], [12, 5, 13], [5, 12, 13], [12, 9, 15], [15, 8, 17], [24, 7, 25], [16, 12, 20], [9, 12, 15], [24, 10, 26]])
    const a = int(rng, 1, s - 1), b = s - a
    const g = gcd(a, s)
    const [p, q] = [a / g, s / g]
    if (p === q) continue
    const show1 = (v: number) => (Number.isInteger((v * p) / q) ? String((v * p) / q) : surd(v * p, q, 1))
    return {
      text: `Punctele $A$ și $B$ sunt de o parte și de alta a planului $\\alpha$, iar $A'$ și $B'$ sunt proiecțiile lor pe $\\alpha$. Fie $AB \\cap \\alpha = \\{O\\}$. Se știe că $AA' = ${a}$ cm, $BB' = ${b}$ cm și $A'B' = ${x}$ cm. Calculați $AB$, $OA'$ și $OA$.`,
      solution: lines(
        `$O \\in A'B'$, iar $\\triangle OAA' \\sim \\triangle OBB'$ (U.U.), deci $\\frac{AA'}{BB'} = \\frac{OA'}{OB'} = \\frac{OA}{OB}$.`,
        `Prelungim $AA'$ cu lungimea $BB'$: se formează un triunghi dreptunghic cu catetele $${x}$ cm și $AA' + BB' = ${s}$ cm, iar ipotenuza $AB = ${z}$ cm.`,
        show(`OA' = \\frac{AA'}{AA' + BB'} \\cdot A'B' = ${show1(x)}${cm}, \\qquad OA = \\frac{AA'}{AA' + BB'} \\cdot AB = ${show1(z)}${cm}`),
      ),
      noFig: true,
      verify: () => {
        const A: P = [0, 0, a], B: P = [x, 0, -b]
        const O = along(A, B, a / s)
        return near(O[2], 0) && near(dist(A, B), z) && near(dist(O, footPlane(A, O0, X, Y)), (x * p) / q) && near(dist(O, A), (z * p) / q)
      },
    }
  }
}

/** p. 168, ex. 8 */
export function prCentroid(rng: Rng): Made {
  const a = 3 * int(rng, 1, 8) + int(rng, 0, 2), b = int(rng, 2, 25), c = int(rng, 2, 25)
  const bb = b % 2 === c % 2 ? b : b + 1
  const sum = a + bb + c
  const aa = a + ((3 - (sum % 3)) % 3)
  return {
    text: `Triunghiul $ABC$ este de o singură parte a planului $\\alpha$ și se proiectează pe $\\alpha$ după triunghiul $A'B'C'$. Fie $M$ mijlocul lui $BC$, $G$ centrul de greutate al triunghiului $ABC$, iar $M'$ și $G'$ proiecțiile lor pe $\\alpha$. Se știe că $AA' = ${aa}$ cm, $BB' = ${bb}$ cm și $CC' = ${c}$ cm. Arătați că $M'$ este mijlocul lui $B'C'$ și calculați $MM'$ și $GG'$.`,
    solution: lines(
      `$BB' \\parallel MM' \\parallel CC'$ și $M$ este mijlocul lui $BC$, deci $M'$ este mijlocul lui $B'C'$ (teorema lui Thales). $MM'$ este linie mijlocie în trapezul $BB'C'C$:`,
      show(`MM' = \\frac{BB' + CC'}{2} = ${(bb + c) / 2}${cm}`),
      `$G \\in AM$ cu $AG = 2 \\cdot GM$, deci $G' \\in A'M'$ cu $A'G' = 2 \\cdot G'M'$: $G'$ este centrul de greutate al triunghiului $A'B'C'$. În trapezul $AA'M'M$:`,
      show(`GG' = \\frac{AA' + 2 \\cdot MM'}{3} = \\frac{${aa} + ${bb + c}}{3} = ${(aa + bb + c) / 3}${cm}`),
    ),
    noFig: true,
    verify: () => {
      const A: P = [1, 5, aa], B: P = [0, 0, bb], C: P = [7, 1, c]
      const M = mid(B, C), G = along(A, M, 2 / 3)
      const f = (p: P) => footPlane(p, O0, X, Y)
      return dist(f(M), mid(f(B), f(C))) < 1e-9 && near(M[2], (bb + c) / 2) && near(G[2], (aa + bb + c) / 3) && Number.isInteger((aa + bb + c) / 3)
    },
  }
}

/** p. 169, ex. 9: the angle and its projection. */
export function prAngleCompare(rng: Rng): Made {
  const acute = int(rng, 2, 16) * 5, obtuse = int(rng, 20, 34) * 5
  const cases = shuffle(rng, [
    { t: `$OB \\parallel \\alpha$ și $\\angle AOB = ${deg(acute)}$`, v: acute, flat: true, rel: '=' },
    { t: `$OB \\not\\parallel \\alpha$ și $\\angle AOB = ${deg(acute)}$`, v: acute, flat: false, rel: '<' },
    { t: `$OB \\not\\parallel \\alpha$ și $\\angle AOB = ${deg(obtuse)}$`, v: obtuse, flat: false, rel: '>' },
    { t: `$OB \\not\\parallel \\alpha$ și $\\angle AOB = ${deg(90)}$`, v: 90, flat: false, rel: '=' },
  ]).slice(0, 3)
  return {
    text: lines(
      `Unghiul $AOB$ are latura $OA$ paralelă cu planul $\\alpha$, iar $A'$, $O'$, $B'$ sunt proiecțiile punctelor $A$, $O$, $B$ pe $\\alpha$. Completați cu $<$, $=$ sau $>$ relația dintre $\\angle A'O'B'$ și $\\angle AOB$, în fiecare caz:`,
      ...items(cases.map((c) => c.t)),
    ),
    solution: lines(
      'Dacă ambele laturi sunt paralele cu $\\alpha$, unghiul se proiectează în adevărată mărime; la fel un unghi drept cu o latură paralelă cu planul. Dacă numai $OA \\parallel \\alpha$, prin proiecție componenta lui $OB$ paralelă cu $OA$ își păstrează lungimea, iar cea perpendiculară pe $OA$ se micșorează: un unghi ascuțit devine mai mic, iar unul obtuz mai mare.',
      ...items(cases.map((c) => `$\\angle A'O'B' ${c.rel} \\angle AOB$`)),
    ),
    noFig: true,
    verify: () => cases.every((c) => {
      const u: P = [1, 0, 0]
      // OB has the angle v with OA; turned out of the horizontal around OA, unless it is parallel to α
      const t = c.flat ? 0 : 0.9
      const w: P = [cosD(c.v), sinD(c.v) * Math.cos(t), sinD(c.v) * Math.sin(t)]
      const got = vecAngle(u, [w[0], w[1], 0])
      return near(vecAngle(u, w), c.v) && (c.rel === '=' ? near(got, c.v) : c.rel === '<' ? got < c.v - 1e-6 : got > c.v + 1e-6)
    }),
  }
}

/** p. 169, ex. 10 */
export function prParallelogram(rng: Rng): Made {
  type Q = [string, boolean, string, P, P, boolean?]
  // each statement with a base vertex A and sides AB, AD that make (or break) it
  const flatU: P = [3, 0, 0], flatV: P = [0, 3, 0], tiltU: P = [3, 0, 4], sideV: P = [0, 5, 0] // tiltU, sideV: two sides of a square
  const all: Q[] = [
    ["$A'B'C'D'$ este paralelogram.", true, 'mijlocul comun al diagonalelor se proiectează în mijlocul comun al diagonalelor proiecției', [2, 1, 1], [1, 3, 2]],
    ["Dacă $ABCD$ este pătrat și $BC \\parallel \\alpha$, atunci $A'B'C'D'$ este dreptunghi.", true, 'unghiul drept cu o latură paralelă cu planul se proiectează tot în unghi drept', tiltU, sideV],
    ["Dacă $ABCD$ este pătrat și $BD \\parallel \\alpha$, atunci $A'B'C'D'$ este romb.", true, "diagonalele sunt perpendiculare și una este paralelă cu planul, deci $A'B'C'D'$ este paralelogram cu $A'C' \\perp B'D'$", [3, 5, 4], [3, -5, 4]],
    ["Dacă $ABCD$ este un pătrat oarecare, atunci $A'B'C'D'$ este pătrat.", false, "de exemplu, dacă $BC \\parallel \\alpha$ și $AB$ face un unghi nenul cu $\\alpha$, atunci $A'B' < AB$, iar $B'C' = BC$", tiltU, sideV],
    ["Dacă $ABCD$ este dreptunghi, atunci $A'B'C'D'$ este întotdeauna dreptunghi.", false, "dacă nicio latură nu este paralelă cu $\\alpha$, unghiul drept nu se păstrează", [3, 0, 1], [-1, 2, 3]],
    ["Perimetrul lui $A'B'C'D'$ este cel mult egal cu perimetrul lui $ABCD$.", true, 'proiecția unui segment este cel mult egală cu segmentul', tiltU, [0, 3, 2]],
    ["Dacă $ABCD$ este romb, atunci $A'B'C'D'$ este întotdeauna romb.", false, 'laturile vecine pot face unghiuri diferite cu planul și se scurtează diferit', tiltU, sideV],
    ["Dacă $(ABC) \\parallel \\alpha$, atunci $A'B'C'D' \\equiv ABCD$.", true, 'toate laturile și diagonalele sunt paralele cu $\\alpha$, deci își păstrează lungimile', flatU, flatV],
    ["Proiecția centrului lui $ABCD$ este centrul lui $A'B'C'D'$.", true, 'proiecția păstrează mijlocul unui segment', [2, 1, 1], [1, 3, 2]],
  ]
  const chosen = shuffle(rng, all).slice(0, 4)
  return {
    text: lines("$A'B'C'D'$ este proiecția pe planul $\\alpha$ a paralelogramului $ABCD$. Stabiliți dacă propozițiile sunt adevărate (A) sau false (F):", ...items(chosen.map((c) => c[0]))),
    solution: lines(...items(chosen.map((c) => `**${c[1] ? 'A' : 'F'}**: ${c[2]}.`))),
    fig: overPlane(
      { A: [2, 4.4], B: [5.5, 4.4], C: [7.8, 6], D: [4.3, 6], "A'": [2, 0.7], "B'": [5.5, 0.7], "C'": [7.8, 2.2], "D'": [4.3, 2.2] },
      "A-B-C-D-A A-C B-D A'-B'-C'-D'-A' A'-C' B'-D'", "A-A' B-B' C-C' D-D'",
    ),
    verify: () => chosen.every(([text, truth, , u, v]) => {
      const A: P = [0, 0, 1], B = add(A, u), D = add(A, v), C = add(B, v)
      const [a, b, c, d] = [A, B, C, D].map((p) => footPlane(p, O0, X, Y))
      const rect = near(dot(sub(b, a), sub(d, a)), 0), rhombus = near(dist(a, b), dist(a, d))
      const holds = text.includes('este paralelogram') ? dist(sub(b, a), sub(c, d)) < 1e-9
        : text.includes('este dreptunghi.') ? rect
          : text.includes('pătrat și $BD') ? near(B[2], D[2]) && near(dot(u, v), 0) && rhombus
            : text.includes('este pătrat.') ? rect && rhombus
              : text.includes('întotdeauna dreptunghi') ? rect
                : text.includes('Perimetrul') ? dist(a, b) + dist(a, d) <= dist(A, B) + dist(A, D)
                  : text.includes('întotdeauna romb') ? rhombus
                    : text.includes('(ABC)') ? near(dist(a, b), dist(A, B)) && near(dist(a, c), dist(A, C))
                      : dist(footPlane(mid(A, C), O0, X, Y), mid(a, c)) < 1e-9
      return holds === truth
    }),
  }
}

/** p. 169, ex. 11 */
export function prRightTriangleProjection(rng: Rng): Made {
  for (;;) {
    const p = int(rng, 2, 15)
    const [q, a, h] = pick(rng, [[5, 4, 3], [5, 3, 4], [10, 8, 6], [10, 6, 8], [13, 12, 5], [13, 5, 12], [15, 12, 9], [17, 15, 8], [25, 24, 7], [25, 20, 15], [26, 24, 10]])
    if (p === a) continue
    return {
      text: `Triunghiul $ABC$ este dreptunghic în $B$, are cateta $AB$ inclusă în planul $\\alpha$, iar $C \\notin \\alpha$. Fie $C'$ proiecția lui $C$ pe $\\alpha$, $C' \\notin AB$. Se știe că $AB = ${p}$ cm, $BC = ${q}$ cm și $CC' = ${h}$ cm. a) Calculați $BC'$ și arătați că triunghiul $ABC'$ este dreptunghic. b) Calculați $\\operatorname{tg}(\\angle ACB)$ și $\\operatorname{tg}(\\angle AC'B)$ și comparați unghiurile $ACB$ și $AC'B$. c) Comparați unghiurile $BAC$ și $BAC'$.`,
      solution: lines(
        `a) $CC' \\perp \\alpha$, deci $BC' = \\sqrt{BC^2 - CC'^2} = ${a}$ cm. Cum $AB \\perp BC$ și $AB \\perp CC'$, avem $AB \\perp (BCC')$, deci $AB \\perp BC'$: triunghiul $ABC'$ este dreptunghic în $B$.`,
        'b) $AB \\perp BC$ și $AB \\perp BC\'$, deci:',
        show(`\\operatorname{tg}(\\angle ACB) = \\frac{AB}{BC} = ${surd(p, q, 1)}, \\qquad \\operatorname{tg}(\\angle AC'B) = \\frac{AB}{BC'} = ${surd(p, a, 1)}`),
        `Cum $BC' < BC$, avem $\\operatorname{tg}(\\angle AC'B) > \\operatorname{tg}(\\angle ACB)$, adică $\\angle ACB < \\angle AC'B$.`,
        `c) $\\angle BAC = ${deg(90)} - \\angle ACB$ și $\\angle BAC' = ${deg(90)} - \\angle AC'B$, deci $\\angle BAC > \\angle BAC'$.`,
      ),
      noFig: true,
      verify: () => {
        const B: P = [0, 0, 0], A: P = [p, 0, 0], C: P = [0, a, h]
        const C1 = footPlane(C, O0, X, Y)
        return near(dist(B, C), q) && near(dist(B, C1), a) && near(dot(sub(A, B), sub(C1, B)), 0)
          && vecAngle(sub(A, C), sub(B, C)) < vecAngle(sub(A, C1), sub(B, C1)) && vecAngle(sub(B, A), sub(C, A)) > vecAngle(sub(B, A), sub(C1, A))
      },
    }
  }
}

/** p. 169, ex. 12 */
export function prIsoscelesProjection(rng: Rng): Made {
  const [H, d, h1] = pick(rng, [[5, 3, 4], [5, 4, 3], [10, 6, 8], [10, 8, 6], [13, 5, 12], [13, 12, 5], [15, 9, 12], [17, 8, 15], [25, 7, 24], [25, 15, 20]])
  const half = int(rng, 2, 15)
  const l2 = H * H + half * half
  return {
    text: `Triunghiul isoscel $ABC$, cu $AB = AC = ${sq(l2)}$ cm și $BC = ${2 * half}$ cm, are vârful $A$ în planul $\\alpha$, iar dreapta $BC$ este paralelă cu $\\alpha$, la distanța de ${d} cm de acesta. Fie $B'$ și $C'$ proiecțiile punctelor $B$ și $C$ pe $\\alpha$, iar $M$ și $M'$ mijloacele segmentelor $BC$ și $B'C'$. a) Arătați că triunghiul $AB'C'$ este isoscel. b) Calculați $AM'$ și comparați unghiurile $B'AC'$ și $BAC$.`,
    solution: lines(
      `a) $BB' = CC' = ${d}$ cm și $AB = AC$, deci $\\triangle ABB' \\equiv \\triangle ACC'$ (I.C.) și $AB' = AC'$.`,
      `b) $BC \\parallel \\alpha$, deci $B'C' = BC = ${2 * half}$ cm și $MM' = ${d}$ cm. $AM = \\sqrt{AB^2 - BM^2} = ${H}$ cm, iar $AM' = \\sqrt{AM^2 - MM'^2} = ${h1}$ cm.`,
      show(`\\operatorname{tg}(\\angle B'AM') = \\frac{B'M'}{AM'} = ${surd(half, h1, 1)} > ${surd(half, H, 1)} = \\operatorname{tg}(\\angle BAM)`),
      `Deci $\\angle B'AC' > \\angle BAC$.`,
    ),
    fig: overPlane({ A: [5, 0.7], B: [7.8, 4.8], C: [3.4, 4.8], "B'": [7.8, 2.2], "C'": [3.4, 2.2] }, "A-B-C-A A-B'-C'-A", "B-B' C-C'"),
    verify: () => {
      const A: P = [0, 0, 0], B: P = [half, h1, d], C: P = [-half, h1, d]
      const f = (p: P) => footPlane(p, O0, X, Y)
      return near(dist(A, B) ** 2, l2) && near(dist(B, C), 2 * half) && near(dist(A, f(B)), dist(A, f(C))) && near(dist(A, mid(f(B), f(C))), h1)
        && vecAngle(f(B), f(C)) > vecAngle(B, C)
    },
  }
}

/** p. 169, ex. 14 */
export function prIsoscelesRightShadow(rng: Rng): Made {
  const [p, q, c] = pick(rng, [[24, 10, 26], [8, 6, 10], [4, 3, 5], [12, 5, 13], [12, 9, 15], [15, 8, 17], [24, 7, 25], [16, 12, 20], [21, 20, 29]])
  const k = int(rng, 1, 3)
  const [a, b, h] = [p * k, q * k, c * k]
  const P1 = `${2 * h} + ${surd(a, 1, 2)}`, P2 = `${2 * h} + ${surd(b, 1, 2)}`
  return {
    text: `Triunghiul isoscel $ABC$ are latura $BC$ inclusă în planul $\\alpha$, iar proiecția lui $A$ pe $\\alpha$ este punctul $M$. Se știe că $\\angle BMC = ${deg(90)}$, $BM = ${a}$ cm și $MC = ${b}$ cm. Calculați perimetrul triunghiului $ABC$ (analizați toate cazurile).`,
    solution: lines(
      `$BC = \\sqrt{${a}^2 + ${b}^2} = ${h}$ cm. $AM \\perp \\alpha$, iar $BM > CM$, deci $AB > AC$: rămân cazurile $AC = BC$ și $AB = BC$.`,
      `**Cazul I:** $AC = BC = ${h}$ cm. $AM^2 = AC^2 - MC^2 = ${h * h - b * b}$, apoi $AB^2 = AM^2 + BM^2$, deci $AB = ${surd(a, 1, 2)}$ cm și $\\mathcal{P} = (${P1})${cm}$.`,
      `**Cazul II:** $AB = BC = ${h}$ cm. $AM^2 = AB^2 - BM^2 = ${h * h - a * a}$, apoi $AC = ${surd(b, 1, 2)}$ cm și $\\mathcal{P} = (${P2})${cm}$.`,
    ),
    noFig: true,
    verify: () => {
      const M: P = [0, 0, 0], B: P = [a, 0, 0], C: P = [0, b, 0]
      const A1: P = add(M, [0, 0, Math.sqrt(h * h - b * b)]), A2: P = [0, 0, Math.sqrt(h * h - a * a)]
      return near(dist(B, C), h) && near(dist(A1, C), h) && near(dist(A1, B) + dist(A1, C) + h, 2 * h + a * S2)
        && near(dist(A2, B), h) && near(dist(A2, C) + 2 * h, 2 * h + b * S2)
    },
  }
}

/** p. 169, ex. 15 */
export function prConeAxial(rng: Rng): Made {
  const R = 2 * int(rng, 2, 30)
  return {
    text: `Secțiunea axială $VAB$ a unui con circular drept de vârf $V$ este un triunghi echilateral de latură ${2 * R} cm. Fie $C$ mijlocul unuia dintre arcele $AB$ ale cercului bazei și $M$ mijlocul generatoarei $VB$. Calculați lungimile proiecțiilor pe planul bazei ale segmentelor: a) $VA$; b) $AM$; c) $MC$.`,
    solution: lines(
      `Raza bazei este $R = ${R}$ cm, $V$ se proiectează în centrul $O$, iar $M$ în mijlocul $N$ al lui $OB$.`,
      `a) $${prP('ABC', 'VA')} = OA = ${R}$ cm.`,
      `b) $${prP('ABC', 'AM')} = AN = R + \\frac{R}{2} = ${(3 * R) / 2}$ cm.`,
      `c) $OC \\perp AB$, deci $${prP('ABC', 'MC')} = NC = \\sqrt{OC^2 + ON^2} = ${sq(R * R + (R * R) / 4)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const O: P = [0, 0, 0], A: P = [-R, 0, 0], B: P = [R, 0, 0], V: P = [0, 0, R * S3], C: P = [0, R, 0], Mp = mid(V, B)
      return near(dist(V, A), 2 * R) && near(onPlane(V, A, O, B, C), R) && near(onPlane(A, Mp, O, B, C), 1.5 * R) && near(onPlane(Mp, C, O, B, C), (R * Math.sqrt(5)) / 2)
    },
  }
}

/** p. 169, ex. 16 */
export function prFrustumConeAxial(rng: Rng): Made {
  const R = 2 * int(rng, 2, 30)
  return {
    text: `Fie $AA'$, $BB'$, $CC'$ generatoare ale unui trunchi de con circular drept, cu $A$, $B$, $C$ pe cercul $\\mathcal{C}(O, ${R}${cm})$, astfel încât $ABB'A'$ este o secțiune axială, proiecția lui $A'$ pe planul $(ABC)$ este mijlocul razei $OA$, iar $\\angle OAA' = \\angle OAC = ${deg(45)}$. Calculați lungimile proiecțiilor: a) $${prP('ABC', "AA'")}$; b) $${prP('ABC', "CA'")}$; c) $${prP("ABB'", "CA'")}$; d) $${prP("ABB'", "AC'")}$.`,
    solution: lines(
      `Fie $M$ mijlocul lui $OA$. Triunghiul $AMA'$ este dreptunghic isoscel, deci $A'M = AM = ${R / 2}$ cm. Triunghiul $OAC$ este isoscel cu un unghi de $${deg(45)}$ la bază, deci $OC \\perp AB$ și $OC \\perp (ABB')$.`,
      `a) $${prP('ABC', "AA'")} = AM = ${R / 2}$ cm.`,
      `b) $${prP('ABC', "CA'")} = CM = \\sqrt{OC^2 + OM^2} = ${sq(R * R + (R * R) / 4)}$ cm.`,
      `c) $${prP("ABB'", "CA'")} = OA' = \\sqrt{OM^2 + A'M^2} = ${surd(R, 2, 2)}$ cm.`,
      `d) Proiecția lui $C'$ pe $(ABB')$ este centrul $O'$ al bazei mici, deci $${prP("ABB'", "AC'")} = AO' = \\sqrt{OA^2 + OO'^2} = ${sq(R * R + (R * R) / 4)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const O: P = [0, 0, 0], A: P = [-R, 0, 0], B: P = [R, 0, 0], C: P = [0, R, 0], A1: P = [-R / 2, 0, R / 2], C1: P = [0, R / 2, R / 2], Z: P = [0, 0, 1]
      return near(vecAngle(sub(O, A), sub(A1, A)), 45) && near(vecAngle(sub(O, A), sub(C, A)), 45)
        && near(onPlane(A, A1, O, B, C), R / 2) && near(onPlane(C, A1, O, B, C), (R * Math.sqrt(5)) / 2)
        && near(onPlane(C, A1, O, B, Z), (R * S2) / 2) && near(onPlane(A, C1, O, B, Z), (R * Math.sqrt(5)) / 2)
    },
  }
}

/** p. 169, ex. 17 */
export function prCylinderSquare(rng: Rng): Made {
  const R = int(rng, 2, 50)
  return {
    text: `Fie $AA'$, $BB'$, $CC'$ generatoare ale unui cilindru circular drept, cu $A$, $B$, $C$ pe cercul unei baze, $AB$ diametru și $\\angle BAC = ${deg(30)}$. Dacă $ABB'A'$ este un pătrat cu $AA' = ${2 * R}$ cm, iar $M$ este mijlocul segmentului $BB'$, aflați lungimea proiecției segmentului $A'M$ pe planul $(BCC')$.`,
    solution: lines(
      `$\\angle ACB = ${deg(90)}$ (unghi înscris în semicerc), deci $AC \\perp BC$ și $AC \\perp CC'$. Rezultă $A'C' \\perp (BCC')$, așadar proiecția este $C'M$.`,
      `$AB = ${2 * R}$ cm, deci $BC = \\frac{AB}{2} = ${R}$ cm, iar $B'M = ${R}$ cm.`,
      show(`C'M = \\sqrt{B'C'^2 + B'M^2} = ${surd(R, 1, 2)}${cm}`),
    ),
    noFig: true,
    verify: () => {
      const A: P = [-R, 0, 0], B: P = [R, 0, 0], C: P = [R / 2, (R * S3) / 2, 0], Z: P = [0, 0, 2 * R]
      const A1 = add(A, Z), B1 = add(B, Z), C1 = add(C, Z), Mp = mid(B, B1)
      return near(vecAngle(sub(B, A), sub(C, A)), 30) && near(onPlane(A1, Mp, B, C, C1), R * S2) && near(dist(A, B), 2 * R)
    },
  }
}

/** p. 169, ex. 18 */
export function prPyramidEdge(rng: Rng): Made {
  const d = 2 * int(rng, 2, 40)
  return {
    text: `În piramida patrulateră regulată $VABCD$, cu baza $ABCD$, $VA = AC = ${d}$ cm. Calculați lungimea proiecției muchiei $VA$: a) pe planul bazei; b) pe planul $(VBD)$.`,
    solution: lines(
      `Fie $O$ centrul bazei: $VO \\perp (ABC)$ și $AO = \\frac{AC}{2} = ${d / 2}$ cm.`,
      `a) $${prP('ABC', 'VA')} = OA = ${d / 2}$ cm.`,
      `b) $AO \\perp BD$ și $AO \\perp VO$, deci $AO \\perp (VBD)$: proiecția este $VO = \\sqrt{VA^2 - AO^2} = ${surd(d, 2, 3)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const a = d / 2
      const A: P = [-a, 0, 0], B: P = [0, -a, 0], D: P = [0, a, 0], O: P = [0, 0, 0], V: P = [0, 0, Math.sqrt(d * d - a * a)]
      return near(dist(V, A), d) && near(onPlane(V, A, A, B, D), dist(A, O)) && near(dist(A, O), a) && near(onPlane(V, A, V, B, D), (d * S3) / 2)
    },
  }
}

/** p. 169, ex. 19 */
export function prFrustumPyramidDiagonal(rng: Rng): Made {
  const [s, t, c] = pick(rng, [[6, 8, 10], [10, 24, 26], [16, 30, 34], [12, 16, 20], [18, 24, 30], [14, 48, 50], [20, 48, 52], [24, 32, 40]])
  const k = int(rng, 1, 4)
  const [a, b, h] = [s * k, t * k, c * k]
  const am = surd(a * a, h, 1), hh = surd(a * b, h, 1)
  return {
    text: `$ABCDA'B'C'D'$ este un trunchi de piramidă patrulateră regulată cu $AA' \\perp A'C$, $AB = ${surd(h, 2, 2)}$ cm și $AA' = ${a}$ cm. Calculați lungimile: a) $${prP('ABC', "AA'")}$; b) $${prP("A'B'C'", 'BD')}$; c) $${prP("ACC'", "BB'")}$; d) $${prP("BDD'", "AC'")}$.`,
    solution: lines(
      `$AC = AB\\sqrt{2} = ${h}$ cm, iar în triunghiul $AA'C$, dreptunghic în $A'$: $A'C = \\sqrt{AC^2 - AA'^2} = ${b}$ cm.`,
      `a) Fie $A'M \\perp AC$. Atunci $${prP('ABC', "AA'")} = AM = \\frac{AA'^2}{AC} = ${am}$ cm.`,
      `b) $BD$ este paralelă cu planul $(A'B'C')$, deci proiecția are lungimea $BD = AC = ${h}$ cm.`,
      `c) Fie $O$, $O'$ centrele bazelor. $BO$ și $B'O'$ sunt perpendiculare pe $(ACC')$, deci $${prP("ACC'", "BB'")} = OO' = \\frac{AA' \\cdot A'C}{AC} = ${hh}$ cm.`,
      `d) La fel, $AO$ și $C'O'$ sunt perpendiculare pe $(BDD')$, deci $${prP("BDD'", "AC'")} = OO' = ${hh}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const R = h / 2, r = h / 2 - (a * a) / h, H = (a * b) / h
      const A: P = [-R, 0, 0], B: P = [0, -R, 0], C: P = [R, 0, 0], D: P = [0, R, 0], A1: P = [-r, 0, H], B1: P = [0, -r, H], C1: P = [r, 0, H]
      const O1: P = [0, 0, H]
      return near(dist(A, A1), a) && near(dot(sub(A, A1), sub(C, A1)), 0) && near(dist(A, B), h / S2) && near(onPlane(A, A1, A, B, C), (a * a) / h)
        && near(onPlane(B, D, A1, B1, C1), h) && near(onPlane(B, B1, A, C, O1), H) && near(onPlane(A, C1, B, D, O1), H)
    },
  }
}

/** p. 170, ex. 20 */
export function prPyramidAllEdges(rng: Rng): Made {
  const l = 2 * int(rng, 2, 40)
  return {
    text: `Piramida patrulateră regulată $VABCD$ are apotema $VM$, cu $M \\in BC$, iar $O$ este centrul bazei. Dacă $VM = AB = ${l}$ cm, calculați: a) aria secțiunii diagonale a piramidei; b) suma lungimilor proiecțiilor tuturor muchiilor pe planul bazei.`,
    solution: lines(
      `$OM = \\frac{AB}{2} = ${l / 2}$ cm, deci $VO = \\sqrt{VM^2 - OM^2} = ${surd(l, 2, 3)}$ cm, iar $AC = ${surd(l, 1, 2)}$ cm.`,
      show(`\\mathcal{A}_{VAC} = \\frac{AC \\cdot VO}{2} = ${surd(l * l, 4, 6)}\\text{ cm}^2`),
      `b) Fiecare muchie laterală se proiectează după o rază $OA = ${surd(l, 2, 2)}$ cm, iar muchiile bazei sunt proiecțiile lor:`,
      show(`S = 4 \\cdot AB + 4 \\cdot OA = ${4 * l} + ${surd(2 * l, 1, 2)}${cm}`),
    ),
    noFig: true,
    verify: () => {
      const p = pyr4(l, (l * S3) / 2) as Record<string, P>
      const sum = ['A', 'B', 'C', 'D'].reduce((s, n, i) => s + onPlane(p.V, p[n], p.A, p.B, p.C) + onPlane(p[n], p['ABCD'[(i + 1) % 4]], p.A, p.B, p.C), 0)
      return near(dist(p.V, mid(p.B, p.C)), l) && near(len(cross(sub(p.V, p.A), sub(p.C, p.A))) / 2, (l * l * Math.sqrt(6)) / 4) && near(sum, 4 * l + 2 * l * S2)
    },
  }
}

/** p. 170, ex. 21 b, with numbers */
export function prRhombusFeet(rng: Rng): Made {
  const [p, r0, c0] = pick(rng, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [15, 8, 17]])
  const k = int(rng, 1, 3)
  const [a, r, c] = [p * k, r0 * k, c0 * k]
  const cc = surd(r * r, a, 1), on = surd(r * r, c, 1), om = surd(r * a, c, 1)
  return {
    text: `Rombul $ABCD$ are centrul $O$ și $AC = ${2 * r}$ cm. Pe planul $(ABC)$ se ridică, de aceeași parte, perpendicularele $AA'$ și $CC'$, cu $AA' = ${a}$ cm, astfel încât $A'O \\perp C'O$. Fie $N$ proiecția lui $A$ pe planul $(A'BD)$ și $M$ proiecția lui $C$ pe planul $(C'BD)$. Calculați $CC'$, $ON$ și $OM$ și verificați că $AC^2 = 4 \\cdot (OM^2 + ON^2)$.`,
    solution: lines(
      `$AO = OC = ${r}$ cm și $OA' = \\sqrt{AA'^2 + AO^2} = ${c}$ cm. Din $A'O \\perp C'O$ rezultă $\\angle COC' = ${deg(90)} - \\angle AOA' = \\angle AA'O$, deci $\\triangle OCC' \\sim \\triangle A'AO$:`,
      show(`CC' = \\frac{AO^2}{AA'} = ${cc}${cm}`),
      `$BD \\perp (AOA')$, deci $N \\in OA'$ și $AN \\perp OA'$; analog $M \\in OC'$.`,
      show(`ON = \\frac{AO^2}{OA'} = ${on}${cm}, \\qquad OM = OC \\cdot \\cos(\\angle COC') = \\frac{AO \\cdot AA'}{OA'} = ${om}${cm}`),
      `Atunci $4(OM^2 + ON^2) = 4 \\cdot ${r * r} = ${4 * r * r} = AC^2$.`,
    ),
    noFig: true,
    verify: () => {
      const O: P = [0, 0, 0], A: P = [-r, 0, 0], C: P = [r, 0, 0], B: P = [0, r / 2, 0], A1: P = [-r, 0, a], C1: P = [r, 0, (r * r) / a]
      const N = footPlane(A, A1, B, O), Mf = footPlane(C, C1, B, O)
      return near(dot(A1, C1), 0) && near(dist(O, A1), c) && near(dist(O, N), (r * r) / c) && near(dist(O, Mf), (r * a) / c) && near(4 * (dist(O, N) ** 2 + dist(O, Mf) ** 2), dist(A, C) ** 2)
    },
  }
}

/** p. 170, ex. 22 */
export function prEquilateralShadow(rng: Rng): Made {
  const a = 2 * int(rng, 2, 12), d = int(rng, 2, 20)
  const de2 = d * d + (3 * a * a) / 4
  const area = sq(de2 * (a / 2) * (a / 2))
  return {
    text: `Triunghiul echilateral $ABC$ este inclus în planul $\\alpha$ și este proiecția triunghiului $DBC$ pe $\\alpha$. Fie $E$ mijlocul segmentului $BC$. Se știe că $AB = ${a}$ cm și $AD = ${d}$ cm. a) Arătați că $BC \\perp (DEA)$. b) Aflați $d(D, BC)$. c) Aflați aria triunghiului $DBC$. d) Arătați că $\\mathcal{A}_{ABC} = \\mathcal{A}_{DBC} \\cdot \\cos(\\angle DEA)$.`,
    solution: lines(
      `Proiecția lui $D$ pe $\\alpha$ este $A$, deci $DA \\perp \\alpha$. a) $BC \\perp AE$ (triunghi echilateral) și $BC \\perp AD$, deci $BC \\perp (DEA)$.`,
      `b) $BC \\perp DE$, deci $d(D, BC) = DE = \\sqrt{AD^2 + AE^2} = ${sq(de2)}$ cm, unde $AE = ${surd(a, 2, 3)}$ cm.`,
      show(`\\mathcal{A}_{DBC} = \\frac{BC \\cdot DE}{2} = ${area}\\text{ cm}^2`),
      `d) $\\frac{\\mathcal{A}_{ABC}}{\\mathcal{A}_{DBC}} = \\frac{AE}{DE} = \\cos(\\angle DEA)$, deci $\\mathcal{A}_{ABC} = \\mathcal{A}_{DBC} \\cdot \\cos(\\angle DEA)$.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, (a * S3) / 2, 0], B: P = [-a / 2, 0, 0], C: P = [a / 2, 0, 0], D = add(A, [0, 0, d]), E = mid(B, C)
      const s1 = len(cross(sub(B, A), sub(C, A))) / 2, s2 = len(cross(sub(B, D), sub(C, D))) / 2
      return near(dist(D, footLine(D, B, C)), Math.sqrt(de2)) && near(s2, (a / 2) * Math.sqrt(de2)) && near(s1, s2 * cosD(vecAngle(sub(D, E), sub(A, E))))
    },
  }
}

/** p. 170, ex. 23 */
export function prShelter(rng: Rng): Made {
  const g = pick(rng, [1, 2]), Lm = int(rng, 6, 15) * 2, w = int(rng, 3, 8) * 2, h = pick(rng, [3, 4])
  const diag2 = Lm * Lm + w * w + h * h
  let rod = Math.round((Math.sqrt(diag2) + pick(rng, [-0.6, -0.3, -0.1, 0.1, 0.3, 0.6])) * 10) / 10
  if (near(rod * rod, diag2)) rod += 0.1
  const fits = rod * rod < diag2
  const two = (g + Lm) * (g + w) - g * g
  const n = Lm * Lm + w * w
  // the drawing is schematic: fixed proportions, so that the inner letters stay apart
  const outer = box(22, 12, 14) as Record<string, P>
  const [x0, x1, y0, y1, z0, z1] = [3, 17, 4, 9, 3, 10]
  const inner: Record<string, P> = { M: [x0, y0, z0], N: [x1, y0, z0], P: [x1, y1, z0], Q: [x0, y1, z0], "M'": [x0, y0, z1], "N'": [x1, y0, z1], "P'": [x1, y1, z1], "Q'": [x0, y1, z1] }
  return {
    text: `Un adăpost din beton este reprezentat schematic în figură: $ABCDA'B'C'D'$ și $MNPQM'N'P'Q'$ sunt paralelipipede dreptunghice, pereții au grosimea de ${g} m, $MN = ${Lm}$ m, $NP = ${w}$ m și $QQ' = ${h}$ m. a) Verificați dacă în adăpost încape o vergea lungă de ${decT(rod)} m. b) Determinați lungimea proiecției segmentului $MP'$ pe planul $(ABC)$. c) Determinați distanța de la punctul $M$ la planul $(BCC')$. d) Determinați aria proiecției triunghiului $AN'Q'$ pe planul $(ABC)$. e) Calculați distanța de la punctul $A$ la planul $(NQQ')$.`,
    solution: lines(
      `a) Cea mai lungă vergea are lungimea diagonalei interioare: $MP' = \\sqrt{${Lm}^2 + ${w}^2 + ${h}^2} = ${sq(diag2)}$ m. Cum $${dec(rod)}^2 = ${dec(rod * rod)} ${fits ? '<' : '>'} ${diag2}$, vergeaua ${fits ? 'încape' : 'nu încape'}.`,
      `b) Proiecția lui $MP'$ pe $(ABC)$ are lungimea $MP = ${sq(n)}$ m.`,
      `c) $d(M, (BCC')) = MN + ${g} = ${Lm + g}$ m.`,
      `d) Fie $N_1$, $Q_1$ proiecțiile lui $N'$, $Q'$ pe $(ABC)$. Față de $A$, $N_1$ are distanțele $${Lm + g}$ m și $${g}$ m față de $AD$ și $AB$, iar $Q_1$ distanțele $${g}$ m și $${w + g}$ m:`,
      show(`\\mathcal{A}_{AN_1Q_1} = \\frac{${Lm + g} \\cdot ${w + g} - ${g} \\cdot ${g}}{2} = ${dec(two / 2)}\\text{ m}^2`),
      `e) Planul $(NQQ')$ este perpendicular pe $(ABC)$, deci distanța este $d(A, N_1Q_1) = \\frac{2 \\cdot \\mathcal{A}_{AN_1Q_1}}{N_1Q_1} = ${over(two, 1, n)}${m}$.`,
    ),
    fig: solidSketch({ ...outer, ...inner }, BOX, 260, { seg: "M-N N-P P-Q Q-M M'-N' N'-P' P'-Q' Q'-M' M-M' N-N' P-P' Q-Q'" }),
    verify: () => {
      const A: P = [0, 0, 0], N: P = [g + Lm, g, g], Q: P = [g, g + w, g], Mp: P = [g, g, g], P1: P = [g + Lm, g + w, g + h]
      const N1: P = [g + Lm, g, g + h], Q1: P = [g, g + w, g + h]
      const fn = footPlane(N1, A, X, Y), fq = footPlane(Q1, A, X, Y)
      const Bc: P = [Lm + 2 * g, 0, 0], Cc: P = [Lm + 2 * g, w + 2 * g, 0]
      return (dist(Mp, P1) > rod) === fits && near(onPlane(Mp, P1, A, X, Y), Math.sqrt(n)) && near(dist(Mp, footPlane(Mp, Bc, Cc, add(Bc, [0, 0, 1]))), Lm + g)
        && near(len(cross(sub(fn, A), sub(fq, A))) / 2, two / 2) && near(dist(A, footPlane(A, N, Q, add(Q, [0, 0, 1]))), two / Math.sqrt(n))
    },
  }
}

// =====================================================================================================
// III.16 The angle of a line and a plane
// =====================================================================================================

/** p. 171, ex. 1 */
export function laProjectionByAngle(rng: Rng): Made {
  const l = 2 * int(rng, 2, 40)
  const order = shuffle(rng, [60, 45, 30])
  const val = (t: number) => (t === 60 ? String(l / 2) : t === 45 ? surd(l, 2, 2) : surd(l, 2, 3))
  return {
    text: lines(`Un segment $AB = ${l}$ cm se proiectează pe planul $\\alpha$ după segmentul $A'B'$. Calculați $A'B'$, dacă:`, ...items(order.map((t) => `$${ang('AB, \\alpha')} = ${deg(t)}$;`))),
    solution: lines('$A\'B\' = AB \\cdot \\cos(\\angle(AB, \\alpha))$.', ...items(order.map((t) => `$A'B' = ${l} \\cdot \\cos ${deg(t)} = ${val(t)}${cm}$`))),
    noFig: true,
    verify: () => order.every((t) => near(onPlane(O0, [l * cosD(t), 0, l * sinD(t)], O0, X, Y), t === 60 ? l / 2 : t === 45 ? (l * S2) / 2 : (l * S3) / 2)),
  }
}

/** p. 171, ex. 2 */
export function laPerpendicularAngle(rng: Rng): Made {
  const h = int(rng, 2, 30)
  const order = shuffle(rng, [45, 30, 60])
  const ab = (t: number) => (t === 45 ? surd(h, 1, 2) : t === 30 ? String(2 * h) : surd(2 * h, 3, 3))
  const s = (t: number) => (t === 45 ? '\\frac{\\sqrt{2}}{2}' : t === 30 ? '\\frac{1}{2}' : '\\frac{\\sqrt{3}}{2}')
  return {
    text: lines(`Dreapta $d$ este perpendiculară pe planul $\\alpha$ în punctul $O$. Se consideră $A \\in d$ cu $OA = ${h}$ cm și un punct $B$ în planul $\\alpha$. Determinați $${ang('AB, \\alpha')}$, dacă:`, ...items(order.map((t) => `$AB = ${ab(t)}$ cm;`))),
    solution: lines(`Proiecția lui $AB$ pe $\\alpha$ este $OB$, deci unghiul este $\\angle ABO$, cu $\\sin(\\angle ABO) = \\frac{OA}{AB}$.`, ...items(order.map((t) => `$\\sin(\\angle ABO) = ${s(t)}$, deci $\\angle ABO = ${deg(t)}$`))),
    noFig: true,
    verify: () => order.every((t) => {
      const len0 = t === 45 ? h * S2 : t === 30 ? 2 * h : (2 * h) / S3
      const B: P = [Math.sqrt(len0 * len0 - h * h), 0, 0]
      return near(lineAngle([0, 0, h], B, O0, X, Y), t)
    }),
  }
}

/** p. 171, ex. 3 */
export function laCubeAngles(rng: Rng): Made {
  const all: { s: [string, string]; cos?: boolean; a: string; v: number }[] = [
    { s: ["A'", "B'"], a: deg(0), v: 0 }, { s: ["B'", "C'"], a: deg(0), v: 0 }, { s: ["A'", "C'"], a: deg(0), v: 0 },
    { s: ['B', "B'"], a: deg(90), v: 90 }, { s: ['C', "C'"], a: deg(90), v: 90 }, { s: ["B'", 'C'], a: deg(45), v: 45 },
    { s: ["A'", 'D'], a: deg(45), v: 45 }, { s: ['A', "D'"], a: deg(45), v: 45 }, { s: ["C'", 'D'], a: deg(45), v: 45 },
    { s: ['A', "C'"], cos: true, a: '\\frac{\\sqrt{6}}{3}', v: (Math.atan(1 / S2) * 180) / Math.PI },
    { s: ['B', "D'"], cos: true, a: '\\frac{\\sqrt{6}}{3}', v: (Math.atan(1 / S2) * 180) / Math.PI },
  ]
  const chosen = shuffle(rng, all.map((_, i) => i)).slice(0, 4).sort((a, b) => a - b).map((i) => all[i])
  const name = (c: (typeof all)[number]) => `${c.cos ? '\\cos ' : ''}${ang(`${c.s[0]}${c.s[1]}, (ABC)`)}`
  return {
    text: lines("Fie cubul $ABCDA'B'C'D'$. Determinați:", ...items(chosen.map((c) => `$${name(c)}$;`))),
    solution: lines(
      'Unghiul este cel dintre dreaptă și proiecția ei pe $(ABC)$: segmentele din baza de sus sunt paralele cu planul, muchiile laterale sunt perpendiculare pe el, diagonalele fețelor laterale fac $45^{\\circ}$, iar la diagonala cubului proiecția este diagonala bazei, $a\\sqrt{2}$, din ipotenuza $a\\sqrt{3}$.',
      ...items(chosen.map((c) => `$${name(c)} = ${c.a}$`)),
    ),
    fig: solidSketch(box(1, 1, 1), BOX, 170),
    verify: () => chosen.every((c) => {
      const p = cube(1)
      return near(lineAngle(p[c.s[0]], p[c.s[1]], p.A, p.B, p.C) + 1, c.v + 1)
    }),
  }
}

/** p. 171, ex. 4 */
export function laCubeProjections(rng: Rng): Made {
  const a = int(rng, 2, 60)
  const order = shuffle(rng, ['ABF', 'ACG', 'ADH', 'AFH'])
  const val: Record<string, [string, number]> = { ABF: [String(a), a], ACG: [surd(a, 2, 2), (a * S2) / 2], ADH: ['0', 0], AFH: [surd(a, 3, 6), (a * Math.sqrt(6)) / 3] }
  const why: Record<string, string> = {
    ABF: '$EF$ este inclus în planul $(ABF)$',
    ACG: 'proiecția lui $F$ pe $(ACG)$ este centrul feței $EFGH$',
    ADH: '$EF \\perp (ADH)$',
    AFH: '$EAFH$ este o piramidă regulată, iar proiecția muchiei $EF$ este raza cercului circumscris triunghiului $AFH$',
  }
  return {
    text: lines(`Cubul $ABCDEFGH$ (cu $EFGH$ fața de sus, $E$ deasupra lui $A$) are $AB = ${a}$ cm. Calculați lungimea proiecției segmentului $EF$ pe planele:`, ...items(order.map((p) => `$(${p})$;`))),
    solution: lines(...items(order.map((p) => `$${prP(p, 'EF')} = ${val[p][0]}${cm}$, deoarece ${why[p]}.`))),
    fig: solidSketch({ A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1] }, 'A-B-C-D E-F-G-H A-B-F-E B-C-G-F C-D-H-G D-A-E-H', 170),
    verify: () => {
      const q: Record<string, P> = { A: [0, 0, 0], B: [a, 0, 0], C: [a, a, 0], D: [0, a, 0], E: [0, 0, a], F: [a, 0, a], G: [a, a, a], H: [0, a, a] }
      return order.every((n) => near(onPlane(q.E, q.F, q[n[0]], q[n[1]], q[n[2]]) + 1, val[n][1] + 1))
    },
  }
}

/** p. 171, ex. 5 */
export function laCubeOnLines(rng: Rng): Made {
  const a = 2 * int(rng, 1, 40)
  const list: [string, [string, string], string, number][] = [
    ['AB', ['A', 'B'], '0', 0], ["CC'", ['C', "C'"], String(a), a], ["A'C'", ["A'", "C'"], '0', 0], ["BC'", ['B', "C'"], surd(a, 2, 2), (a * S2) / 2],
    ["AD'", ['A', "D'"], surd(a, 2, 2), (a * S2) / 2], ['BC', ['B', 'C'], '0', 0], ["DD'", ['D', "D'"], String(a), a], ["A'B", ["A'", 'B'], surd(a, 2, 2), (a * S2) / 2],
  ]
  const chosen = shuffle(rng, list.map((_, i) => i)).slice(0, 4).sort((x, y) => x - y).map((i) => list[i])
  return {
    text: lines(`Fie cubul $ABCDA'B'C'D'$ cu $AB = ${a}$ cm. Determinați lungimea proiecției segmentului $BB'$ pe:`, ...items(chosen.map((c) => `dreapta $${c[0]}$;`))),
    solution: lines("Lungimea proiecției este $BB' \\cdot \\cos$ al unghiului dintre $BB'$ și dreaptă: $0$ pentru drepte perpendiculare, $BB'$ pentru drepte paralele, iar pentru diagonala unei fețe laterale unghiul este de $45^{\\circ}$.", ...items(chosen.map((c) => `pe $${c[0]}$: $${c[2]}${cm}$`))),
    noFig: true,
    verify: () => chosen.every((c) => {
      const p = cube(a)
      return near(onLine(p.B, p["B'"], p[c[1][0]], p[c[1][1]]) + 1, c[3] + 1)
    }),
  }
}

/** p. 172, ex. 6 */
export function laFrustumEdge(rng: Rng): Made {
  const h = int(rng, 2, 60)
  return {
    text: `Muchia laterală $AA'$ a trunchiului de piramidă patrulateră regulată $ABCDA'B'C'D'$ formează cu planul bazei mari un unghi de $${deg(45)}$. a) Arătați că $AA' \\perp CC'$. b) Dacă $AA' = ${surd(h, 1, 2)}$ cm, calculați înălțimea trunchiului.`,
    solution: lines(
      `a) Fie $V$ vârful piramidei din care provine trunchiul. Proiecția lui $VA$ pe bază este pe $AC$, deci $\\angle VAC = ${deg(45)}$. Triunghiul $VAC$ este isoscel, deci $\\angle AVC = ${deg(90)}$, adică $AA' \\perp CC'$.`,
      `b) Înălțimea este proiecția lui $AA'$ pe perpendiculara la bază:`,
      show(`h = AA' \\cdot \\sin ${deg(45)} = ${surd(h, 1, 2)} \\cdot \\frac{\\sqrt{2}}{2} = ${h}${cm}`),
    ),
    noFig: true,
    verify: () => {
      const R = 3 * h, r = R - h
      const A: P = [-R, 0, 0], C: P = [R, 0, 0], A1: P = [-r, 0, h], C1: P = [r, 0, h]
      return near(lineAngle(A, A1, O0, X, Y), 45) && near(dot(sub(A1, A), sub(C1, C)), 0) && near(dist(A, A1), h * S2)
    },
  }
}

/** p. 172, ex. 7 */
export function laPrismCenter(rng: Rng): Made {
  const k = int(rng, 2, 40)
  return {
    text: `Fie $O$ centrul bazei $ABCD$ a prismei patrulatere regulate $ABCDA'B'C'D'$, cu $AB = ${2 * k}$ cm și $CC' = ${surd(k, 1, 2)}$ cm. a) Calculați măsura unghiului format de dreapta $OC'$ cu planul bazei. b) Demonstrați că triunghiul $A'OC'$ este dreptunghic. c) Calculați lungimea proiecției segmentului $AA'$ pe dreapta $A'O$.`,
    solution: lines(
      `a) $OC = \\frac{AB\\sqrt{2}}{2} = ${surd(k, 1, 2)}$ cm $= CC'$, iar proiecția lui $OC'$ pe bază este $OC$. Deci $\\angle(OC', (ABC)) = \\angle C'OC = ${deg(45)}$.`,
      `b) $OC' = OA' = ${2 * k}$ cm și $A'C' = ${surd(2 * k, 1, 2)}$ cm; $OA'^2 + OC'^2 = ${8 * k * k} = A'C'^2$, deci triunghiul $A'OC'$ este dreptunghic în $O$.`,
      `c) Fie $AE \\perp A'O$. Proiecția cerută este $A'E = \\frac{AA'^2}{A'O} = \\frac{${2 * k * k}}{${2 * k}} = ${k}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const h = k * S2
      const p = box(2 * k, 2 * k, h) as Record<string, P>
      const O: P = [k, k, 0]
      return near(lineAngle(O, p["C'"], p.A, p.B, p.C), 45) && near(dot(sub(p["A'"], O), sub(p["C'"], O)), 0) && near(onLine(p.A, p["A'"], p["A'"], O), k)
    },
  }
}

/** p. 172, ex. 8 */
export function laConeEquilateral(rng: Rng): Made {
  const R = int(rng, 2, 40)
  return {
    text: `Triunghiul echilateral $VAB$, cu $VA = ${2 * R}$ cm, este o secțiune axială a unui con circular drept de vârf $V$. $M$ este mijlocul segmentului $VB$, iar $N$ este mijlocul unui arc $AB$ al cercului bazei. a) Calculați măsura unghiului format de dreapta $VN$ cu planul bazei. b) Calculați lungimea proiecției segmentului $MB$ pe planul $(ABN)$. c) Calculați lungimea proiecției segmentului $AN$ pe planul $(VAB)$.`,
    solution: lines(
      `Fie $O$ centrul bazei: $OA = ON = ${R}$ cm și $VN = ${2 * R}$ cm.`,
      `a) $\\angle(VN, (ABN)) = \\angle VNO$, cu $\\cos(\\angle VNO) = \\frac{ON}{VN} = \\frac{1}{2}$, deci are $${deg(60)}$.`,
      `b) $MB = ${R}$ cm face cu planul bazei un unghi de $${deg(60)}$, deci proiecția are $${R} \\cdot \\cos ${deg(60)} = ${dec(R / 2)}$ cm.`,
      `c) $ON \\perp (VAB)$, deci proiecția lui $N$ este $O$: proiecția lui $AN$ este $AO = ${R}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [-R, 0, 0], B: P = [R, 0, 0], V: P = [0, 0, R * S3], N: P = [0, R, 0], Mp = mid(V, B)
      return near(lineAngle(V, N, A, B, N), 60) && near(onPlane(Mp, B, A, B, N), R / 2) && near(onPlane(A, N, V, A, B), R)
    },
  }
}

/** p. 172, ex. 9 */
export function laRodInCube(rng: Rng): Made {
  const a = int(rng, 2, 80)
  return {
    text: `Într-un vas de formă cubică $ABCDEFGH$ ($EFGH$ fața de sus, $E$ deasupra lui $A$) se introduce o baghetă de sticlă de lungime egală cu $CE$. Muchia vasului este de ${a} cm. Determinați: a) lungimea baghetei; b) sinusul unghiului format de baghetă cu baza vasului; c) tangenta unghiului format de baghetă cu peretele lateral $(BCGF)$.`,
    solution: lines(
      `a) $CE$ este diagonală a cubului: $CE = ${surd(a, 1, 3)}$ cm.`,
      `b) Proiecția lui $CE$ pe bază este $AC$, iar $AE = ${a}$ cm: $\\sin(\\angle ECA) = \\frac{AE}{CE} = \\frac{\\sqrt{3}}{3}$.`,
      `c) Proiecția pe $(BCGF)$ este $CF$ ($EF \\perp (BCG)$): $\\operatorname{tg}(\\angle ECF) = \\frac{EF}{CF} = \\frac{${a}}{${surd(a, 1, 2)}} = \\frac{\\sqrt{2}}{2}$.`,
    ),
    noFig: true,
    verify: () => {
      const C: P = [a, a, 0], E: P = [0, 0, a], B: P = [a, 0, 0], F: P = [a, 0, a]
      return near(dist(C, E), a * S3) && near(sinD(lineAngle(C, E, O0, X, Y)), S3 / 3) && near(Math.tan((lineAngle(C, E, B, C, F) * Math.PI) / 180), S2 / 2)
    },
  }
}

/** p. 172, ex. 10 */
export function laSquarePerp(rng: Rng): Made {
  const a = 3 * int(rng, 1, 14)
  const [am, amV, t, cos] = pick(rng, [
    [surd(a, 1, 2), a * S2, 45, '\\frac{\\sqrt{3}}{3}'],
    [surd(a, 1, 6), a * Math.sqrt(6), 60, '\\frac{\\sqrt{7}}{7}'],
    [surd(a, 3, 6), (a * Math.sqrt(6)) / 3, 30, '\\frac{\\sqrt{15}}{5}'],
  ] as [string, number, number, string][])
  return {
    text: `În vârful $A$ al pătratului $ABCD$, cu $AB = ${a}$ cm, se ridică perpendiculara $AM$ pe planul pătratului, cu $AM = ${am}$ cm. Calculați: a) $${ang('CM, (ABC)')}$; b) $\\cos(${ang('DM, (ABC)')})$.`,
    solution: lines(
      `a) Proiecția lui $CM$ pe $(ABC)$ este $AC = ${surd(a, 1, 2)}$ cm, deci unghiul este $\\angle MCA$, cu $\\operatorname{tg}(\\angle MCA) = \\frac{AM}{AC}$. Rezultă $\\angle MCA = ${deg(t)}$.`,
      `b) Proiecția lui $DM$ este $AD$: $\\cos(\\angle MDA) = \\frac{AD}{DM}$, cu $DM = \\sqrt{AM^2 + AD^2}$.`,
      show(`\\cos(\\angle MDA) = ${cos}`),
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], C: P = [a, a, 0], D: P = [0, a, 0], M: P = [0, 0, amV]
      const want = t === 45 ? S3 / 3 : t === 60 ? Math.sqrt(7) / 7 : Math.sqrt(15) / 5
      return near(lineAngle(C, M, A, C, D), t) && near(cosD(lineAngle(D, M, A, C, D)), want)
    },
  }
}

/** p. 172, ex. 11 */
export function laTwoPerpendiculars(rng: Rng): Made {
  const a = int(rng, 2, 40), p = int(rng, 1, 30)
  const q = p + a
  return {
    text: `În vârfurile $A$ și $B$ ale pătratului $ABCD$ de centru $O$ se ridică, de aceeași parte, perpendicularele $AA'$ și $BB'$ pe planul pătratului, cu $AB = ${a}$ cm, $AA' = ${p}$ cm și $BB' = ${q}$ cm. a) Calculați măsura unghiului format de dreapta $A'B'$ cu planul pătratului. b) Arătați că $\\angle(A'B', AC) > ${deg(45)}$. c) Arătați că $\\mathrm{pr}_{AC}A'B' = AO$.`,
    solution: lines(
      `a) Proiecția lui $A'B'$ este $AB$. Diferența $BB' - AA' = ${a}$ cm $= AB$, deci unghiul are $${deg(45)}$.`,
      `b) Fie $B'' \\in BB'$ cu $BB'' = ${a}$ cm. Atunci $AB'' \\parallel A'B'$, iar triunghiul $AB''C$ are toate laturile egale cu $${surd(a, 1, 2)}$ cm, deci este echilateral: $\\angle(A'B', AC) = ${deg(60)} > ${deg(45)}$.`,
      `c) $\\mathrm{pr}_{AC}A' = A$. $B'A = \\sqrt{AB^2 + BB'^2}$ și $B'C = \\sqrt{BC^2 + BB'^2}$, deci $B'A = B'C$ și $B'O \\perp AC$. Rezultă $\\mathrm{pr}_{AC}B' = O$, adică $\\mathrm{pr}_{AC}A'B' = AO$.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], B: P = [a, 0, 0], C: P = [a, a, 0], A1: P = [0, 0, p], B1: P = [a, 0, q], O = mid(A, C)
      return near(lineAngle(A1, B1, A, B, C), 45) && near(vecAngle(sub(B1, A1), sub(C, A)), 60) && near(onLine(A1, B1, A, C), dist(A, O)) && dist(footLine(B1, A, C), O) < 1e-9
    },
  }
}

/** p. 172, ex. 12 */
export function laRhombusPerp(rng: Rng): Made {
  const d = int(rng, 2, 60)
  return {
    text: `Pe planul rombului $ABCD$ se ridică perpendiculara $AS$, iar $O$ este mijlocul segmentului $SC$. Dacă $AS = BD = ${d}$ cm și $\\angle BAD = ${deg(60)}$, calculați: a) $${ang('SB, (ABC)')}$; b) $${ang('SC, (ABC)')}$; c) $${ang('OB, (ABC)')}$.`,
    solution: lines(
      `Triunghiul $ABD$ este echilateral, deci $AB = ${d}$ cm și $AC = ${surd(d, 1, 3)}$ cm.`,
      `a) $\\angle(SB, (ABC)) = \\angle SBA$; $AS = AB$, deci are $${deg(45)}$.`,
      `b) $\\angle(SC, (ABC)) = \\angle SCA$, cu $\\operatorname{tg}(\\angle SCA) = \\frac{AS}{AC} = \\frac{\\sqrt{3}}{3}$, deci are $${deg(30)}$.`,
      `c) Fie $Q$ centrul rombului: $OQ$ este linie mijlocie în $\\triangle CAS$, deci $OQ \\perp (ABC)$ și $OQ = ${dec(d / 2)}$ cm $= BQ$. Rezultă $\\angle(OB, (ABC)) = \\angle OBQ = ${deg(45)}$.`,
    ),
    noFig: true,
    verify: () => {
      const Q: P = [0, 0, 0], A: P = [(-d * S3) / 2, 0, 0], C: P = [(d * S3) / 2, 0, 0], B: P = [0, d / 2, 0], D: P = [0, -d / 2, 0], S = add(A, [0, 0, d]), O = mid(S, C)
      return near(vecAngle(sub(B, A), sub(D, A)), 60) && near(lineAngle(S, B, A, B, C), 45) && near(lineAngle(S, C, A, B, Q), 30) && near(lineAngle(O, B, A, B, C), 45)
    },
  }
}

/** p. 172, ex. 13 */
export function laRhombusHeights(rng: Rng): Made {
  const k = int(rng, 1, 14)
  const [h, hv, t, cos] = pick(rng, [
    [String(3 * k), 3 * k, 60, '\\frac{\\sqrt{10}}{10}'],
    [surd(k, 1, 3), k * S3, 45, '\\frac{1}{2}'],
    [String(k), k, 30, '\\frac{\\sqrt{2}}{2}'],
  ] as [string, number, number, string][])
  const a = 2 * k
  return {
    text: `Punctul $O$ este intersecția diagonalelor rombului $ABCD$, în care $AB = ${a}$ cm și $\\angle ABC = ${deg(120)}$. În punctele $O$ și $C$ se ridică, de aceeași parte, perpendicularele $ON$ și $CM$ pe planul rombului, cu $ON = ${h}$ cm și $CM = ${t === 45 ? surd(2 * k, 1, 3) : 2 * hv}$ cm. a) Arătați că $A$, $N$, $M$ sunt coliniare. b) Determinați $${ang('AM, (ABC)')}$. c) Calculați $\\cos(${ang('ND, (ABC)')})$.`,
    solution: lines(
      `Triunghiul $ABD$ are $\\angle BAD = ${deg(60)}$, deci $BD = AB = ${a}$ cm, $AO = OC = ${surd(k, 1, 3)}$ cm și $AC = ${surd(2 * k, 1, 3)}$ cm.`,
      `a) $\\operatorname{tg}(\\angle NAO) = \\frac{ON}{AO} = \\frac{CM}{AC} = \\operatorname{tg}(\\angle MAC)$, deci $\\angle NAO = \\angle MAC$ și $A$, $N$, $M$ sunt coliniare.`,
      `b) $\\angle(AM, (ABC)) = \\angle MAC$, cu $\\operatorname{tg}(\\angle MAC) = \\frac{ON}{AO}$, deci are $${deg(t)}$.`,
      `c) $\\angle(ND, (ABC)) = \\angle NDO$, cu $DO = ${k}$ cm și $ND = \\sqrt{ON^2 + DO^2}$, deci $\\cos(\\angle NDO) = ${cos}$.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [-k * S3, 0, 0], C: P = [k * S3, 0, 0], B: P = [0, k, 0], D: P = [0, -k, 0], N: P = [0, 0, hv], M: P = [k * S3, 0, 2 * hv]
      const want = t === 60 ? Math.sqrt(10) / 10 : t === 45 ? 0.5 : S2 / 2
      return near(vecAngle(sub(A, B), sub(C, B)), 120) && near(dist(A, B), a) && dist(N, mid(A, M)) < 1e-9 && near(lineAngle(A, M, A, B, C), t) && near(cosD(lineAngle(N, D, A, B, C)), want)
    },
  }
}

/** p. 173, ex. 14 */
export function laEquilateralToRight(rng: Rng): Made {
  const a = int(rng, 2, 90)
  return {
    text: `Triunghiul echilateral $ABC$, cu $AB = ${a}$ cm, se proiectează pe planul $\\alpha$ (care conține $BC$) după triunghiul dreptunghic $A'BC$. a) Precizați unghiul drept al triunghiului $A'BC$. b) Determinați $${ang('AB, \\alpha')}$.`,
    solution: lines(
      `a) $AB = AC$ implică $A'B = A'C$, deci unghiul drept este $\\angle BA'C$.`,
      `b) $A'B = \\frac{BC}{\\sqrt{2}} = ${surd(a, 2, 2)}$ cm, iar $\\angle(AB, \\alpha) = \\angle ABA'$, cu $\\cos(\\angle ABA') = \\frac{A'B}{AB} = \\frac{\\sqrt{2}}{2}$. Deci are $${deg(45)}$.`,
    ),
    noFig: true,
    verify: () => {
      const B: P = [-a / 2, 0, 0], C: P = [a / 2, 0, 0], A1: P = [0, a / 2, 0], A: P = [0, a / 2, a / S2]
      return near(dist(A, B), a) && near(dist(A, C), a) && near(dot(sub(B, A1), sub(C, A1)), 0) && near(lineAngle(A, B, O0, X, Y), 45)
    },
  }
}

/** p. 173, ex. 15 */
export function laRightToObtuse(rng: Rng): Made {
  const a = 6 * int(rng, 1, 15)
  return {
    text: `Triunghiul dreptunghic $ABC$, cu $BC = ${a}$ cm și $BC \\subset \\alpha$, se proiectează pe planul $\\alpha$ după triunghiul isoscel $A'BC$ cu $\\angle BA'C = ${deg(120)}$. a) Precizați unghiul drept al triunghiului $ABC$. b) Arătați că $AB = AC$. c) Calculați $\\cos(${ang('AC, \\alpha')})$. d) Calculați $d(A, \\alpha)$.`,
    solution: lines(
      `a)–b) $A'B = A'C$, deci $AB = AC$ (oblice cu proiecții egale). Cum $AB = AC$, ipotenuza nu poate fi $AB$ sau $AC$, deci unghiul drept este în $A$.`,
      `c) $AC = \\frac{BC}{\\sqrt{2}} = ${surd(a, 2, 2)}$ cm, iar în triunghiul $A'BC$: $A'C = \\frac{BC}{\\sqrt{3}} = ${surd(a, 3, 3)}$ cm. Deci $\\cos(\\angle ACA') = \\frac{A'C}{AC} = \\frac{\\sqrt{6}}{3}$.`,
      `d) $d(A, \\alpha) = AA' = \\sqrt{AC^2 - A'C^2} = ${surd(a, 6, 6)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const B: P = [-a / 2, 0, 0], C: P = [a / 2, 0, 0], A1: P = [0, a / (2 * S3), 0]
      const A: P = [0, a / (2 * S3), Math.sqrt((a * a) / 4 - (a * a) / 12)]
      return near(vecAngle(sub(B, A1), sub(C, A1)), 120) && near(dot(sub(B, A), sub(C, A)), 0) && near(dist(A, B), dist(A, C))
        && near(cosD(lineAngle(A, C, O0, X, Y)), Math.sqrt(6) / 3) && near(A[2], (a * Math.sqrt(6)) / 6)
    },
  }
}

/** p. 173, ex. 16 */
export function laRectanglePerp(rng: Rng): Made {
  const h = int(rng, 2, 40)
  return {
    text: `Pe planul dreptunghiului $ABCD$ se ridică perpendiculara $AM$, cu $AM = ${h}$ cm, $${ang('BM, (ABC)')} = ${deg(30)}$ și $${ang('DM, (ABC)')} = ${deg(45)}$. Calculați: a) lungimea proiecției segmentului $MC$ pe dreapta $AD$; b) $\\cos(\\angle ACM)$; c) $d(B, MC)$.`,
    solution: lines(
      `$\\angle ABM = ${deg(30)}$, deci $AB = AM\\sqrt{3} = ${surd(h, 1, 3)}$ cm; $\\angle ADM = ${deg(45)}$, deci $AD = AM = ${h}$ cm.`,
      `a) $\\mathrm{pr}_{AD}M = A$ și $\\mathrm{pr}_{AD}C = D$, deci proiecția este $AD = ${h}$ cm.`,
      `b) $AC = \\sqrt{AB^2 + AD^2} = ${2 * h}$ cm și $MC = \\sqrt{AM^2 + AC^2} = ${surd(h, 1, 5)}$ cm, deci $\\cos(\\angle ACM) = \\frac{AC}{MC} = \\frac{2\\sqrt{5}}{5}$.`,
      `c) $BC \\perp (ABM)$, deci triunghiul $MBC$ este dreptunghic în $B$, cu $BM = ${2 * h}$ cm:`,
      show(`d(B, MC) = \\frac{BM \\cdot BC}{MC} = ${surd(2 * h, 5, 5)}${cm}`),
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], B: P = [h * S3, 0, 0], C: P = [h * S3, h, 0], D: P = [0, h, 0], M: P = [0, 0, h]
      return near(lineAngle(B, M, A, B, C), 30) && near(lineAngle(D, M, A, B, C), 45) && near(onLine(M, C, A, D), h)
        && near(cosD(vecAngle(sub(A, C), sub(M, C))), (2 * Math.sqrt(5)) / 5) && near(dist(B, footLine(B, M, C)), (2 * h * Math.sqrt(5)) / 5)
    },
  }
}

/** p. 173, ex. 17 (the book's numbers cannot exist; these sides can) */
export function laHypotenuseInPlane(rng: Rng): Made {
  const [p, q, r] = pick(rng, [[5, 12, 13], [8, 15, 17], [7, 24, 25]])
  const k = 2 * int(rng, 1, 3)
  const [ab, ac, bc] = [p * k, q * k, r * k]
  const inside = 4 * ac * ac - 3 * ab * ab
  return {
    text: `Triunghiul $ABC$ este dreptunghic în $A$ și are ipotenuza inclusă în planul $\\alpha$. Fie $A' = \\mathrm{pr}_{\\alpha}A$. Știind că $AB = ${ab}$ cm, $BC = ${bc}$ cm și $${ang('AB, \\alpha')} = ${deg(60)}$, calculați: a) lungimea proiecției segmentului $AB$ pe planul $\\alpha$; b) cosinusul unghiului format de dreapta $AC$ cu planul $\\alpha$; c) lungimea proiecției segmentului $AA'$ pe planul $(ABC)$.`,
    solution: lines(
      `$AC = \\sqrt{BC^2 - AB^2} = ${ac}$ cm și $AA' = AB \\cdot \\sin ${deg(60)} = ${surd(ab, 2, 3)}$ cm.`,
      `a) $A'B = AB \\cdot \\cos ${deg(60)} = ${ab / 2}$ cm.`,
      `b) $A'C = \\sqrt{AC^2 - AA'^2} = ${sq(inside, 2)}$ cm, deci $\\cos(\\angle ACA') = \\frac{A'C}{AC} = ${sq(inside, 2 * ac)}$.`,
      `c) Fie $AM \\perp BC$, cu $AM = \\frac{AB \\cdot AC}{BC}$. Proiecția lui $A'$ pe $(ABC)$ este un punct $N \\in AM$, iar în triunghiul dreptunghic $AA'M$, $AA'^2 = AN \\cdot AM$:`,
      show(`AN = \\frac{AA'^2}{AM} = ${surd(3 * ab * bc, 4 * ac, 1)}${cm}`),
    ),
    noFig: true,
    verify: () => {
      // B and C on the x axis in α, A at the distance AB·sin 60 from α
      const B: P = [0, 0, 0], C: P = [bc, 0, 0]
      const x = (ab * ab) / bc, am = (ab * ac) / bc, z = (ab * S3) / 2
      const A: P = [x, Math.sqrt(am * am - z * z), z], A1 = footPlane(A, O0, X, Y)
      return near(dist(A, B), ab) && near(dist(A, C), ac) && near(lineAngle(A, B, O0, X, Y), 60) && near(dist(A1, B), ab / 2)
        && near(cosD(lineAngle(A, C, O0, X, Y)), Math.sqrt(inside) / (2 * ac)) && near(onPlane(A, A1, A, B, C), (3 * ab * bc) / (4 * ac))
    },
  }
}

/** p. 173, ex. 18 */
export function laTrueFalse(rng: Rng): Made {
  const all: [string, boolean, string][] = [
    ['Dacă două segmente congruente sunt paralele, atunci proiecțiile lor pe planul $\\alpha$ sunt congruente.', true, 'dreptele lor fac cu planul unghiuri congruente'],
    ['Dacă proiecțiile segmentelor $AB$ și $CD$ pe planul $\\alpha$ sunt congruente, atunci $AB$ și $CD$ sunt paralele.', false, 'proiecțiile congruente nu spun nimic despre direcții'],
    ['Dacă segmentele $AB$ și $CD$ sunt congruente, atunci proiecția lui $AB$ pe dreapta $CD$ este congruentă cu proiecția lui $CD$ pe dreapta $AB$.', true, 'ambele sunt $AB \\cdot \\cos$ al unghiului dintre drepte'],
    ['Dacă proiecțiile segmentelor $AB$ și $CD$ pe dreapta $d$ sunt congruente, atunci $AB$ și $CD$ sunt congruente.', false, 'segmentele pot face unghiuri diferite cu $d$'],
    ['Proiecția unui segment pe un plan are lungimea cel mult egală cu lungimea segmentului.', true, "$A'B' = AB \\cdot \\cos u$, cu $\\cos u \\le 1$"],
    ['Două drepte care fac cu planul $\\alpha$ unghiuri congruente sunt paralele.', false, 'de exemplu, generatoarele unui con fac cu planul bazei același unghi, dar sunt concurente'],
    ['Dacă segmentul $AB$ este paralel cu planul $\\alpha$, atunci proiecția lui pe $\\alpha$ este congruentă cu $AB$.', true, "$AA'B'B$ este dreptunghi"],
    ['Proiecția pe un plan a oricărei drepte este o dreaptă.', false, 'o dreaptă perpendiculară pe plan se proiectează într-un punct'],
  ]
  const chosen = shuffle(rng, all.map((_, i) => i)).slice(0, 4)
  return {
    text: lines('Precizați și justificați valoarea de adevăr a propozițiilor:', ...items(chosen.map((i) => all[i][0]))),
    solution: lines(...items(chosen.map((i) => `**${all[i][1] ? 'Adevărat' : 'Fals'}**: ${all[i][2]}.`))),
    noFig: true,
    verify: () => chosen.every((i) => {
      // each statement tried on one pair of segments that decides it
      const u: P = [3, 0, 4], w: P = [0, 4, 3], flat: P = [3, 0, 0], up: P = [0, 0, 5]
      const h = (v: P) => len([v[0], v[1], 0])
      const par = (a: P, b: P) => len(cross(a, b)) < 1e-9
      const holds = [
        near(h(u), h([...u] as P)),
        !near(h(flat), h([0, 3, 4])) || par(flat, [0, 3, 4]),
        near(Math.abs(dot(u, w)) / len(w), Math.abs(dot(w, u)) / len(u)),
        !near(Math.abs(dot(flat, X)), Math.abs(dot([3, 4, 0], X))) || near(len(flat), len([3, 4, 0])),
        h(u) <= len(u) && h(w) <= len(w),
        !near(u[2] / len(u), ([0, 3, 4] as P)[2] / 5) || par(u, [0, 3, 4]),
        near(h(flat), len(flat)),
        h(up) > 0,
      ][i]
      return holds === all[i][1]
    }),
  }
}

/** p. 173, ex. 19 */
export function laTetrahedron(rng: Rng): Made {
  const a = int(rng, 2, 90)
  const p3 = tetra(1, ['B', 'C', 'D', 'A']) as Record<string, P>
  const Mp = mid(p3.C, p3.D)
  return {
    text: `Se consideră tetraedrul regulat $ABCD$ cu $AB = ${a}$ cm, iar $M$ mijlocul muchiei $CD$. a) Precizați proiecția punctului $A$ pe planul $(BCD)$. b) Calculați lungimea proiecției segmentului $AB$ pe planul $(BCD)$. c) Calculați $\\cos(${ang('AB, (BCD)')})$. d) Calculați lungimea proiecției segmentului $AB$ pe dreapta $CD$.`,
    solution: lines(
      `a) Proiecția este centrul $O$ al triunghiului echilateral $BCD$, situat pe mediana $BM$, cu $BO = \\frac{2}{3} BM$.`,
      `b) $${prP('BCD', 'AB')} = OB = ${surd(a, 3, 3)}$ cm.`,
      `c) $\\cos(\\angle ABO) = \\frac{OB}{AB} = \\frac{\\sqrt{3}}{3}$.`,
      `d) $CD \\perp (ABM)$, deci $CD \\perp AB$: proiecția este un punct, de lungime $0$ cm.`,
    ),
    fig: solidSketch({ ...p3, M: Mp }, TETRA('B', 'C', 'D', 'A'), 170, { seg: 'A-M B-M', l: { M: 'se' } }),
    verify: () => {
      const q = tetra(a, ['B', 'C', 'D', 'A']) as Record<string, P>
      return near(dist(q.A, q.B), a) && near(onPlane(q.A, q.B, q.B, q.C, q.D), (a * S3) / 3) && near(cosD(lineAngle(q.A, q.B, q.B, q.C, q.D)), S3 / 3) && near(onLine(q.A, q.B, q.C, q.D) + 1, 1)
    },
  }
}

/** p. 173, ex. 20 */
export function laAllEdgesPyramid(rng: Rng): Made {
  const a = int(rng, 2, 90)
  const p3 = pyr4(1, S2 / 2) as Record<string, P>
  return {
    text: `Piramida $VABCD$, cu baza patrulaterul $ABCD$ cu toate laturile egale și cu înălțimea $VO$, are toate muchiile congruente, egale cu $${a}$ cm. a) Arătați că piramida este regulată. b) Determinați $${ang('VA, (ABC)')}$. c) Calculați lungimea proiecției segmentului $VA$ pe dreapta $CV$.`,
    solution: lines(
      `a) Triunghiurile dreptunghice $VOA$, $VOB$, $VOC$, $VOD$ sunt congruente (I.C.), deci $OA = OB = OC = OD$: baza este un romb înscris într-un cerc, adică pătrat de centru $O$.`,
      `b) $AO = ${surd(a, 2, 2)}$ cm, iar $\\cos(\\angle VAO) = \\frac{AO}{VA} = \\frac{\\sqrt{2}}{2}$, deci $\\angle(VA, (ABC)) = ${deg(45)}$.`,
      `c) În $\\triangle VAC$: $VA^2 + VC^2 = ${2 * a * a} = AC^2$, deci $VA \\perp CV$ și proiecția are lungimea $0$ cm.`,
    ),
    fig: solidSketch(p3, PYR4, 170, { seg: 'V-O', dot: 'O', l: { O: 's' } }),
    verify: () => {
      const q = pyr4(a, (a * S2) / 2) as Record<string, P>
      return near(dist(q.V, q.A), a) && near(lineAngle(q.V, q.A, q.A, q.B, q.C), 45) && near(onLine(q.V, q.A, q.C, q.V) + 1, 1)
    },
  }
}

/** p. 173, ex. 21 */
export function laCubeDiagonalProjections(rng: Rng): Made {
  const a = 2 * int(rng, 1, 40)
  const h = surd(a, 2, 2)
  const list: [string, string, string, number][] = [
    ["BB'", "BC'", h, (a * S2) / 2], ["BB'", "AD'", h, (a * S2) / 2], ["AB'", "D'C", '0', 0], ["AB'", "BC'", h, (a * S2) / 2],
    ["AC", "A'C'", surd(a, 1, 2), a * S2], ["AC'", 'AB', String(a), a], ["AD'", "BB'", String(a), a],
  ]
  const chosen = shuffle(rng, list.map((_, i) => i)).slice(0, 4).sort((x, y) => x - y).map((i) => list[i])
  return {
    text: lines(`Fie cubul $ABCDA'B'C'D'$ cu $AB = ${a}$ cm. Calculați lungimea proiecției segmentului:`, ...items(chosen.map((c) => `$${c[0]}$ pe dreapta $${c[1]}$;`))),
    solution: lines('Folosim unghiul dintre drepte (translatăm, dacă e nevoie): $A\'B\' = AB \\cdot \\cos u$.', ...items(chosen.map((c) => `$${c[0]}$ pe $${c[1]}$: $${c[2]}${cm}$`))),
    noFig: true,
    verify: () => chosen.every((c) => {
      const p = cube(a)
      const names = (s: string) => s.match(/[A-D]'?/g)!.map((n) => p[n])
      const [u, v] = names(c[0]), [s, t] = names(c[1])
      return near(onLine(u, v, s, t) + 1, c[3] + 1)
    }),
  }
}

/** p. 173, ex. 22 */
export function laFrustumTriangle(rng: Rng): Made {
  const k = int(rng, 1, 40)
  return {
    text: `$ABCA'B'C'$ este un trunchi de piramidă triunghiulară regulată, cu $AB = ${2 * k}$ cm și $AA' = A'B' = ${k}$ cm. Calculați: a) $\\cos(${ang("A'B, (ABC)")})$; b) $\\sin(${ang("AB', (BCC')")})$.`,
    solution: lines(
      `Fie $O$, $O'$ centrele bazelor și $D = ${prP('ABC', "A'")}$. $D$ este mijlocul lui $AO$, cu $AO = ${surd(2 * k, 3, 3)}$ cm, deci $AD = ${surd(k, 3, 3)}$ cm și $h = A'D = ${surd(k, 3, 6)}$ cm.`,
      `a) Cu $M$ mijlocul lui $BC$: $BD = \\sqrt{DM^2 + BM^2} = ${surd(k, 3, 21)}$ cm și $A'B = \\sqrt{h^2 + BD^2} = ${surd(k, 1, 3)}$ cm, deci $\\cos(\\angle A'BD) = \\frac{BD}{A'B} = \\frac{\\sqrt{7}}{3}$.`,
      `b) Fie $M'$ mijlocul lui $B'C'$. Proiecția lui $A$ pe $(BCC')$ este $N \\in MM'$, cu $AN \\perp MM'$; $AB' = A'B = ${surd(k, 1, 3)}$ cm și $AN = \\frac{AM \\cdot h}{MM'} = ${surd(2 * k, 3, 6)}$ cm, deci $\\sin(\\angle AB'N) = \\frac{AN}{AB'} = \\frac{2\\sqrt{2}}{3}$.`,
    ),
    noFig: true,
    verify: () => {
      const R = (2 * k) / S3, r = k / S3, h = Math.sqrt(k * k - (R - r) ** 2)
      const pt = (rad: number, d: number, z: number): P => [rad * cosD(d), rad * sinD(d), z]
      const A = pt(R, 90, 0), B = pt(R, 210, 0), C = pt(R, 330, 0), A1 = pt(r, 90, h), B1 = pt(r, 210, h), C1 = pt(r, 330, h)
      return near(dist(A, A1), k) && near(dist(A1, B1), k) && near(cosD(lineAngle(A1, B, A, B, C)), Math.sqrt(7) / 3) && near(sinD(lineAngle(A, B1, B, C, C1)), (2 * S2) / 3)
    },
  }
}

/** p. 173, ex. 23 */
export function laEquilateralSixty(rng: Rng): Made {
  const a = 2 * int(rng, 2, 45)
  return {
    text: `Un triunghi echilateral $ABC$, cu latura de ${a} cm, are latura $BC$ în planul $\\alpha$. Vârful $A$ se proiectează pe $\\alpha$ în $A'$, iar dreapta $AB$ face cu planul $\\alpha$ un unghi de $${deg(60)}$. a) Determinați măsura unghiului format de dreapta $AC$ cu planul $\\alpha$. b) Arătați că $A' \\in BC$. c) Calculați $d(A, \\alpha)$.`,
    solution: lines(
      `a) $AB = AC$ și $AA'$ comun, deci $\\triangle AA'B \\equiv \\triangle AA'C$ (I.C.), iar $\\angle(AC, \\alpha) = ${deg(60)}$.`,
      `b) $A'B = AB \\cdot \\cos ${deg(60)} = ${a / 2}$ cm și $A'C = ${a / 2}$ cm, deci $A'B + A'C = BC$: $A' \\in BC$.`,
      `c) $AA' = AB \\cdot \\sin ${deg(60)} = ${surd(a, 2, 3)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const B: P = [-a / 2, 0, 0], C: P = [a / 2, 0, 0], A: P = [0, 0, (a * S3) / 2]
      return near(dist(A, B), a) && near(lineAngle(A, B, O0, X, Y), 60) && near(lineAngle(A, C, O0, X, Y), 60) && near(dist(B, O0) + dist(C, O0), a)
    },
  }
}

/** p. 174, ex. 24 */
export function laConeRightSection(rng: Rng): Made {
  const l = 2 * int(rng, 2, 40)
  return {
    text: `Un con circular drept de vârf $V$ are secțiunea axială $VAB$, triunghi dreptunghic cu $VA = ${l}$ cm. Fie $C$ un punct pe cercul bazei, cu $\\angle ABC = ${deg(30)}$, și $CD$ un diametru al bazei. Calculați lungimile: a) $${prP('VAB', 'VD')}$; b) $${prP('VAB', 'BC')}$; c) $${prP('VCD', 'AB')}$.`,
    solution: lines(
      `$VAB$ este dreptunghic isoscel, deci $R = h = ${surd(l, 2, 2)}$ cm; $\\angle AOC = \\angle BOD = ${deg(60)}$.`,
      `a) Fie $M = \\mathrm{pr}_{AB}D$: $OM = R \\cos ${deg(60)} = \\frac{R}{2}$, iar proiecția este $VM = \\sqrt{VO^2 + OM^2} = ${surd(l, 4, 10)}$ cm.`,
      `b) Fie $N = \\mathrm{pr}_{AB}C$: proiecția este $BN = R + \\frac{R}{2} = ${surd(3 * l, 4, 2)}$ cm.`,
      `c) Proiecțiile lui $A$ și $B$ pe $(VCD)$ cad pe $CD$, deci proiecția are lungimea $AB \\cdot \\cos ${deg(60)} = R = ${surd(l, 2, 2)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const R = (l * S2) / 2
      const O: P = [0, 0, 0], A: P = [-R, 0, 0], B: P = [R, 0, 0], V: P = [0, 0, R], C: P = [-R / 2, (R * S3) / 2, 0], D: P = [R / 2, (-R * S3) / 2, 0]
      return near(dist(V, A), l) && near(vecAngle(sub(A, B), sub(C, B)), 30) && dist(mid(C, D), O) < 1e-9
        && near(onPlane(V, D, V, A, B), (l * Math.sqrt(10)) / 4) && near(onPlane(B, C, V, A, B), (3 * l * S2) / 4) && near(onPlane(A, B, V, C, D), R)
    },
  }
}

/** p. 174, ex. 25 */
export function laFrustumCone(rng: Rng): Made {
  const r = int(rng, 1, 30), R = 2 * r
  return {
    text: `Trapezul $ABB'A'$, cu $AB = 2 \\cdot A'B' = ${2 * R}$ cm și $\\angle AA'B' = ${deg(120)}$, este o secțiune axială a unui trunchi de con circular drept. Generatoarea $CC'$ are vârful $C$ pe cercul bazei mari, astfel încât $\\angle BAC = ${deg(45)}$. Determinați lungimile segmentelor: a) $${prP('ABC', "A'C'")}$; b) $${prP('ABC', "A'C")}$; c) $${prP("BCC'", 'OC')}$, unde $O$ este centrul bazei mari.`,
    solution: lines(
      `$R = ${R}$ cm, $r = ${r}$ cm și $\\angle A'AB = ${deg(60)}$, deci $OO' = (R - r) \\operatorname{tg} ${deg(60)} = ${surd(r, 1, 3)}$ cm. Din $\\angle BAC = ${deg(45)}$ rezultă $OC \\perp AB$.`,
      `a) $A'C' \\parallel (ABC)$, deci proiecția are lungimea $A'C' = ${surd(r, 1, 2)}$ cm.`,
      `b) Fie $A'' = ${prP('ABC', "A'")}$, cu $OA'' = r$: $A''C = \\sqrt{r^2 + R^2} = ${surd(r, 1, 5)}$ cm.`,
      `c) Fie $M$, $M'$ mijloacele lui $BC$ și $B'C'$ și $P = \\mathrm{pr}_{MM'}O$; atunci $P = ${prP("BCC'", 'O')}$, deci proiecția este $PC$. $OM = ${surd(r, 1, 2)}$ cm, $O'M' = ${surd(r, 2, 2)}$ cm, $MM' = ${surd(r, 2, 14)}$ cm și $OP = \\frac{OM \\cdot OO'}{MM'} = ${surd(2 * r, 7, 21)}$ cm.`,
      show(`PC = \\sqrt{OC^2 - OP^2} = ${surd(4 * r, 7, 7)}${cm}`),
    ),
    noFig: true,
    verify: () => {
      const h = r * S3
      const O: P = [0, 0, 0], A: P = [-R, 0, 0], B: P = [R, 0, 0], C: P = [0, R, 0], A1: P = [-r, 0, h], B1: P = [r, 0, h], C1: P = [0, r, h]
      return near(vecAngle(sub(A, A1), sub(B1, A1)), 120) && near(vecAngle(sub(B, A), sub(C, A)), 45)
        && near(onPlane(A1, C1, O, A, C), r * S2) && near(onPlane(A1, C, O, A, C), r * Math.sqrt(5)) && near(onPlane(O, C, B, C, C1), (4 * r * Math.sqrt(7)) / 7)
    },
  }
}

/** p. 174, ex. 26 */
export function laTrianglePyramid(rng: Rng): Made {
  const k = int(rng, 1, 20), a = 6 * k
  const [av, t, cosT, cosN] = pick(rng, [
    [surd(4 * k, 1, 3), 60, '\\frac{\\sqrt{13}}{13}', 13],
    [surd(2 * k, 1, 6), 45, '\\frac{\\sqrt{5}}{5}', 5],
    [String(4 * k), 30, '\\frac{\\sqrt{21}}{7}', 7 / 3],
  ] as [string, number, string, number][])
  const ao = 2 * k * S3
  return {
    text: `$VO$ este înălțimea piramidei triunghiulare regulate $VABC$, în care $BC = ${a}$ cm și $AV = ${av}$ cm. a) Determinați măsura unghiului $VAO$. b) Calculați $\\cos(${ang('AO, (VBC)')})$. c) Calculați lungimea proiecției segmentului $AO$ pe planul $(VBC)$.`,
    solution: lines(
      `$AO = ${surd(2 * k, 1, 3)}$ cm (raza cercului circumscris bazei).`,
      `a) $\\cos(\\angle VAO) = \\frac{AO}{AV}$, deci $\\angle VAO = ${deg(t)}$.`,
      `b) Cu $M$ mijlocul lui $BC$, $(VAM) \\perp (VBC)$, deci unghiul este $\\angle OMV$: $OM = ${surd(k, 1, 3)}$ cm, $VO = AO \\cdot \\operatorname{tg} ${deg(t)}$ și $\\cos(\\angle OMV) = \\frac{OM}{VM} = ${cosT}$.`,
      `c) Proiecția are lungimea $AO \\cdot \\cos(\\angle OMV) = ${t === 60 ? surd(2 * k, 13, 39) : t === 45 ? surd(2 * k, 5, 15) : surd(6 * k, 7, 7)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const h = ao * Math.tan((t * Math.PI) / 180)
      const pt = (d: number): P => [ao * cosD(d), ao * sinD(d), 0]
      const A = pt(90), B = pt(210), C = pt(330), V: P = [0, 0, h]
      const c = 1 / Math.sqrt(cosN)
      return near(dist(B, C), a) && near(dist(A, V), t === 60 ? 4 * k * S3 : t === 45 ? 2 * k * Math.sqrt(6) : 4 * k)
        && near(cosD(lineAngle(A, O0, V, B, C)), c) && near(onPlane(A, O0, V, B, C), ao * c)
    },
  }
}

/** p. 174, ex. 27 */
export function laCylinder(rng: Rng): Made {
  const R = 2 * int(rng, 1, 25)
  return {
    text: `Un cilindru circular drept cu centrele bazelor $O$ și $O'$ are generatoarele $AA'$, $BB'$, $CC'$, astfel încât $AB$ este diametru al cercului $\\mathcal{C}(O, ${R}${cm})$, $ABB'A'$ este pătrat, iar $C$ și $D$ sunt pe același cerc, cu $B$ mijlocul arcului $CD$ și $\\angle BOC = ${deg(60)}$. Calculați lungimile: a) $${prP("ABB'", 'AC')}$; b) $${prP("ABB'", "C'D")}$; c) $${prP("BCC'", "AB'")}$.`,
    solution: lines(
      `Generatoarea are $${2 * R}$ cm. Fie $\\{E\\} = AB \\cap CD$: $CD \\perp AB$ și $OE = R \\cos ${deg(60)} = ${R / 2}$ cm.`,
      `a) $${prP("ABB'", 'AC')} = AE = ${(3 * R) / 2}$ cm.`,
      `b) $C'$ și $D$ se proiectează în $E'$ (pe baza de sus) și în $E$, deci proiecția are lungimea $EE' = ${2 * R}$ cm.`,
      `c) $AC \\perp BC$ și $AC \\perp CC'$, deci $AC \\perp (BCC')$: proiecția lui $AB'$ este $CB' = \\sqrt{BC^2 + BB'^2} = ${surd(R, 1, 5)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [-R, 0, 0], B: P = [R, 0, 0], C: P = [R / 2, (R * S3) / 2, 0], D: P = [R / 2, (-R * S3) / 2, 0], Z: P = [0, 0, 2 * R]
      return near(onPlane(A, C, A, B, add(A, Z)), (3 * R) / 2) && near(onPlane(add(C, Z), D, A, B, add(A, Z)), 2 * R) && near(onPlane(A, add(B, Z), B, C, add(C, Z)), R * Math.sqrt(5))
    },
  }
}

/** p. 174, ex. 28 */
export function laConeLine(rng: Rng): Made {
  const R = int(rng, 2, 40)
  const t = pick(rng, [60, 30])
  const sine = t === 60 ? '\\frac{\\sqrt{15}}{5}' : '\\frac{\\sqrt{39}}{13}'
  return {
    text: `Un con circular drept de vârf $V$ are secțiunea axială $VAB$, triunghi echilateral cu $VA = ${2 * R}$ cm. Fie $C$ un punct pe cercul bazei, astfel încât $\\angle ABC = ${deg(t)}$. Calculați $\\sin(${ang('AB, (VBC)')})$.`,
    solution: lines(
      `$R = ${R}$ cm, $VO = ${surd(R, 1, 3)}$ cm. Fie $M$ mijlocul lui $BC$: $OM \\perp BC$, iar proiecția lui $O$ pe $(VBC)$ este $P \\in VM$, cu $OP \\perp VM$.`,
      `$OM = OB \\cdot \\sin ${deg(t)} = ${t === 60 ? surd(R, 2, 3) : surd(R, 2, 1)}$ cm și $VM = ${t === 60 ? surd(R, 2, 15) : surd(R, 2, 13)}$ cm, deci`,
      show(`OP = \\frac{VO \\cdot OM}{VM} = ${t === 60 ? surd(R, 5, 15) : surd(R, 13, 39)}${cm}`),
      `Unghiul cerut este $\\angle OBP$, cu $\\sin(\\angle OBP) = \\frac{OP}{OB} = ${sine}$.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [-R, 0, 0], B: P = [R, 0, 0], V: P = [0, 0, R * S3]
      // C on the base circle with the angle t at B
      const C: P = [R - 2 * R * cosD(t) * cosD(t), 2 * R * cosD(t) * sinD(t), 0]
      return near(len(C), R) && near(vecAngle(sub(A, B), sub(C, B)), t) && near(sinD(lineAngle(A, B, V, B, C)), t === 60 ? Math.sqrt(15) / 5 : Math.sqrt(39) / 13)
    },
  }
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm-projections', label: 'Proiecții pe un plan', topic: 'Geometrie',
    forms: {
      1: [prCubeNames, prPyramidNames, prSegmentLength, prCollinear, prRatioAngle, prTrapezoid, prOppositeSides],
      2: [prCentroid, prAngleCompare, prParallelogram, prRightTriangleProjection, prIsoscelesProjection, prIsoscelesRightShadow, prConeAxial, prFrustumConeAxial, prCylinderSquare, prPyramidEdge, prFrustumPyramidDiagonal],
      3: [prPyramidAllEdges, prRhombusFeet, prEquilateralShadow, prShelter],
    },
  },
  {
    id: 'viii-cm-line-angle', label: 'Unghiul dintre o dreaptă și un plan', topic: 'Geometrie',
    forms: {
      1: [laProjectionByAngle, laPerpendicularAngle, laCubeAngles, laCubeProjections, laCubeOnLines, laFrustumEdge, laPrismCenter, laConeEquilateral, laRodInCube],
      2: [laSquarePerp, laTwoPerpendiculars, laRhombusPerp, laRhombusHeights, laEquilateralToRight, laRightToObtuse, laRectanglePerp, laHypotenuseInPlane, laTrueFalse, laTetrahedron, laAllEdgesPyramid, laCubeDiagonalProjections, laFrustumTriangle, laEquilateralSixty, laConeRightSection],
      3: [laFrustumCone, laTrianglePyramid, laCylinder, laConeLine],
    },
  },
]
