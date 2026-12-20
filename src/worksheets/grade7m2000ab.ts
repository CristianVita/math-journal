// Grade VII geometry after the workbook "Mate 2000+ Consolidare", part II, photographed by the user on 19 December 2026:
// chapter II "Relații metrice în triunghiul dreptunghic", lesson 3 (Pitagora, pp. 99–107, ex. 1–81), lesson 4 "Probleme
// aplicate" (p. 107), the revision tests 1–3 (p. 108) and the self-assessment tests 1–2 (pp. 109–112). Forms joined to the
// kind `vii-pythagoras-book` of "cu puișorul". Every answer is solved here and
// checked in `verify` from coordinates. Levels by the book's stars: ex. 1–22 → 1, ex. 23–54 → 2, ex. 55–81, applied
// problems and tests → 3. Proofs became questions with numbers. Each form names its page and exercise.
// Compared on 20 December with the printed answers (pp. 195–198: ex. 6–81, applied problems, tests 1–3).
//
// Left out: ex. 24 as a bare "proportional sides" check is merged in `rightCheckProportional`; ex. 38 (inscribed isosceles
// trapezoid: same right-angle trick as ex. 70/78), 48 (right trapezoid with AB = 2·DC: a special case of ex. 47), 57 (the
// chords 24√2 and 24√3 give a 45°–60°–75° triangle, sin 75° is not in grade VII), 59 (kite with an equilateral triangle),
// 63 (triangle 75°–60°–45° with BC: the altitude from B needs tg 75°), 64 (midpoints with BM ⊥ AN: a hidden relation),
// 68 (rectangle with CM ⊥ BD and a parallel: many steps, the data are not free), 79 (quadrilateral with two right angles
// and MN, Supermate), 81 a) and c) (proof and an angle), p. 107 probl. 3 (the alley: the lengths of MN and PQ and the count
// of shrubs are ambiguous), test I.1–I.6 and II.1–II.4 only as short forms (`shortTest*`).
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { addExact, exact, exactTex, frac, gcd, int, pick, root, rootParts, surd, type Exact, type Rng } from './tex'
import { close, lines } from './grade7puisor5'
import { foot, meet, mid, plane, type Fig, type Pt } from '../models/figure'

type Pts = Record<string, Pt>
const rad = (d: number) => (d * Math.PI) / 180
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b))
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const cross = (a: Pt, b: Pt) => a[0] * b[1] - a[1] * b[0]
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]]
const dot = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[0] - o[0]) + (a[1] - o[1]) * (b[1] - o[1])
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
const lineDist = (p: Pt, a: Pt, b: Pt) => dist(p, foot(p, a, b))
const polyArea = (q: Pt[]) => Math.abs(q.reduce((s, p, i) => s + cross(p, q[(i + 1) % q.length]), 0)) / 2
const perimeter = (q: Pt[]) => q.reduce((s, p, i) => s + dist(p, q[(i + 1) % q.length]), 0)
/** the angle at v between va and vb, in degrees */
function angleAt(v: Pt, a: Pt, b: Pt): number {
  const u = sub(a, v), w = sub(b, v)
  return (Math.atan2(Math.abs(cross(u, w)), u[0] * w[0] + u[1] * w[1]) * 180) / Math.PI
}
/** a plane figure at most about 140 px high and 200 px wide */
function draw(p: Pts, more: Omit<Fig, 'w' | 'h' | 'p'> = {}): Fig {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  for (const c of more.c ?? []) {
    const [x, y] = typeof c.at === 'string' ? p[c.at] : c.at
    xs.push(x - c.r, x + c.r); ys.push(y - c.r, y + c.r)
  }
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return plane(p, Math.round(clamp(20 + 130 / aspect, 60, 200)), more)
}

// ───────────────────────────── writing numbers ─────────────────────────────

const isSq = (n: number) => n >= 0 && Math.round(Math.sqrt(n)) ** 2 === n
/** 12{,}5 */
const dec = (x: number) => String(Math.round(x * 1e4) / 1e4).replace('.', '{,}')
/** p/q written as a decimal when it has at most two decimals, else as a fraction */
const num = (p: number, q = 1) => (Math.abs(Math.round((p * 100) / q) - (p * 100) / q) < 1e-7 ? dec(p / q) : frac(p, q))
/** √(p/q), p and q whole */
const rq = (p: number, q = 1) => {
  const [k, m] = rootParts(p * q)
  return surd(k, q, m)
}
/** √n written with the factors taken out, with the step when it changes: \sqrt{432} = 12\sqrt{3} */
const sq = (n: number) => {
  const r = root(n)
  return r === `\\sqrt{${n}}` ? r : `\\sqrt{${n}} = ${r}`
}
/** (k√m)², for a sum of squares */
const squared = (n: number) => {
  const [k, m] = rootParts(n)
  return m === 1 ? `${k}^2` : `(${surd(k, 1, m)})^2`
}
/** a sum of exact values p·√r */
const total = (...xs: Exact[]) => exactTex(xs.reduce((s, x) => addExact(s, x), new Map() as Exact))
/** √n (n whole) as an exact value times k */
const ex = (n: number, k = 1): Exact => {
  const [a, m] = rootParts(n)
  return exact(a * k, 1, m)
}

/** right triangles with whole sides, legs a < b */
const TRIPLES: [number, number, number][] = []
for (let c = 5; c <= 130; c++) for (let a = 3; 2 * a * a < c * c; a++) {
  const b = Math.sqrt(c * c - a * a)
  if (Number.isInteger(b)) TRIPLES.push([a, b, c])
}
const triple = (rng: Rng, maxHyp = 60): [number, number, number] => pick(rng, TRIPLES.filter((t) => t[2] <= maxHyp))
/** the legs in either order */
const tripleAny = (rng: Rng, maxHyp = 60): [number, number, number] => {
  const [a, b, c] = triple(rng, maxHyp)
  return rng() < 0.5 ? [a, b, c] : [b, a, c]
}
/** Heron triangles with a whole height h: two right triangles (x, h, l) and (y, h, m) side by side */
const HERON: { h: number; x: number; l: number; y: number; m: number }[] = (() => {
  const legs = new Map<number, [number, number][]>()
  for (const [a, b, c] of TRIPLES) if (c <= 60) {
    for (const [h, x] of [[a, b], [b, a]]) legs.set(h, [...(legs.get(h) ?? []), [x, c]])
  }
  const out: { h: number; x: number; l: number; y: number; m: number }[] = []
  for (const [h, list] of legs) for (const [x, l] of list) for (const [y, m] of list) if (x !== y) out.push({ h, x, l, y, m })
  return out
})()
/** a right triangle with its altitude AD on the hypotenuse BC, B at the left */
const altPts = (BD: number, CD: number, AD: number): Pts => ({ B: [0, 0], C: [BD + CD, 0], D: [BD, 0], A: [BD, AD] })
const altFig = (BD: number, CD: number, AD: number): Fig => draw(altPts(BD, CD, AD), { s: 'A-B-C-A A-D', ra: ['BAC', 'ADB'] })
/** right angle at A, legs AB (to the right) and AC (up) */
const rightFig = (ab: number, ac: number): Fig => draw({ A: [0, 0], B: [ab, 0], C: [0, ac] }, { s: 'A-B-C-A', ra: ['BAC'] })

// ═════════════════════════════ level 1: p. 100–102, ex. 1–22 ═════════════════════════════

/** p. 100, ex. 1: the isosceles right triangle: one length given, the others */
export function isoscelesRightTable(rng: Rng): Made {
  const m = pick(rng, [1, 2, 3, 5, 6, 7]), p = int(rng, 2, 24), style = int(rng, 0, 2)
  const L2 = p * p * m, H2 = 2 * L2, leg = root(L2), hyp = root(H2)
  const given = style === 0 ? ['AB', leg] : style === 1 ? ['BC', hyp] : ['AC', leg]
  const asked = style === 0 ? '$AC$ și $BC$' : style === 1 ? '$AB$ și $AC$' : '$AB$ și $BC$'
  return {
    text: `Fie $\\triangle ABC$ dreptunghic în $A$, cu $AB = AC$. Dacă $${given[0]} = ${given[1]}$ cm, calculați ${asked}.`,
    solution: style === 1
      ? lines(`Din teorema lui Pitagora: $AB^2 + AC^2 = BC^2$, iar $AB = AC$, deci $2 \\cdot AB^2 = ${squared(H2)} = ${H2}$.`, `$AB^2 = ${L2}$, deci $AB = AC = ${sq(L2)}$ cm.`)
      : lines(`Triunghiul este isoscel, deci $${style === 0 ? 'AC = AB' : 'AB = AC'} = ${leg}$ cm.`, `Din teorema lui Pitagora: $BC^2 = AB^2 + AC^2 = ${squared(L2)} + ${squared(L2)} = ${H2}$, deci $BC = ${sq(H2)}$ cm.`),
    verify: () => {
      const l = Math.sqrt(L2), A: Pt = [0, 0], B: Pt = [l, 0], C: Pt = [0, l]
      return near(dist(B, C), Math.sqrt(H2)) && near(dist(A, B), dist(A, C)) && close(dot(A, B, C), 0)
    },
    fig: rightFig(p, p),
  }
}

/** p. 100, ex. 2–5: the tables of the right triangle with the altitude AD: two lengths given, the others */
export function altitudeTable(rng: Rng): Made {
  const style = int(rng, 0, 5)
  let BD = 0, CD = 0, AD = 0
  let given = '', asked = '', steps: string[] = []
  if (style === 0) {
    do [BD, CD] = [int(rng, 4, 40), int(rng, 4, 40)]; while (BD === CD || Math.max(BD, CD) > 4 * Math.min(BD, CD))
    AD = Math.sqrt(BD * CD)
    const BC = BD + CD
    given = `$BD = ${BD}$ cm și $CD = ${CD}$ cm`
    asked = '$AD$, $BC$, $AB$ și $AC$'
    steps = [
      `Teorema înălțimii: $AD^2 = BD \\cdot CD = ${BD} \\cdot ${CD} = ${BD * CD}$, deci $AD = ${sq(BD * CD)}$ cm.`,
      `$BC = BD + CD = ${BD} + ${CD} = ${BC}$ cm.`,
      `Teorema catetei: $AB^2 = BD \\cdot BC = ${BD * BC}$, deci $AB = ${sq(BD * BC)}$ cm; $AC^2 = CD \\cdot BC = ${CD * BC}$, deci $AC = ${sq(CD * BC)}$ cm.`,
    ]
  } else if (style === 1 || style === 2) {
    const [a, b, c] = tripleAny(rng, 75)
    ;[BD, CD, AD] = [(a * a) / c, (b * b) / c, (a * b) / c]
    if (style === 1) {
      given = `$AB = ${a}$ cm și $AC = ${b}$ cm`
      asked = '$BC$, $AD$, $BD$ și $CD$'
      steps = [`Teorema lui Pitagora: $BC^2 = AB^2 + AC^2 = ${a * a} + ${b * b} = ${c * c}$, deci $BC = ${c}$ cm.`]
    } else {
      given = `$AB = ${a}$ cm și $BC = ${c}$ cm`
      asked = '$AC$, $AD$, $BD$ și $CD$'
      steps = [`Teorema lui Pitagora: $AC^2 = BC^2 - AB^2 = ${c * c} - ${a * a} = ${b * b}$, deci $AC = ${b}$ cm.`]
    }
    steps.push(
      `Teorema catetei: $AB^2 = BD \\cdot BC$, deci $BD = \\frac{AB^2}{BC} = \\frac{${a * a}}{${c}} = ${num(a * a, c)}$ cm, iar $CD = BC - BD = ${num(b * b, c)}$ cm.`,
      `$AD = \\frac{AB \\cdot AC}{BC} = \\frac{${a} \\cdot ${b}}{${c}} = ${num(a * b, c)}$ cm.`,
    )
  } else if (style === 3) {
    let p = 0, q = 0, t = 0
    do [p, q, t] = [int(rng, 1, 6), int(rng, 1, 6), int(rng, 1, 8)]; while (p === q || p * p * t > 100 || q * q * t > 100 || gcd(p, q) !== 1)
    ;[BD, CD, AD] = [p * p * t, q * q * t, p * q * t]
    given = `$BD = ${BD}$ cm și $AD = ${AD}$ cm`
    asked = '$CD$, $BC$, $AB$ și $AC$'
    steps = [
      `Teorema înălțimii: $AD^2 = BD \\cdot CD$, deci $CD = \\frac{AD^2}{BD} = \\frac{${AD * AD}}{${BD}} = ${CD}$ cm și $BC = ${BD + CD}$ cm.`,
      `Teorema catetei: $AB^2 = BD \\cdot BC = ${BD * (BD + CD)}$, $AB = ${sq(BD * (BD + CD))}$ cm; $AC^2 = CD \\cdot BC = ${CD * (BD + CD)}$, $AC = ${sq(CD * (BD + CD))}$ cm.`,
    ]
  } else if (style === 4) {
    const [a, b, c] = tripleAny(rng, 50) // AD = a, BD = b, AB = c
    ;[AD, BD, CD] = [a, b, (a * a) / b]
    given = `$AD = ${a}$ cm și $AB = ${c}$ cm`
    asked = '$BD$, $CD$, $BC$ și $AC$'
    steps = [
      `În $\\triangle ABD$, dreptunghic în $D$: $BD^2 = AB^2 - AD^2 = ${c * c} - ${a * a} = ${b * b}$, deci $BD = ${b}$ cm.`,
      `Teorema catetei: $BC = \\frac{AB^2}{BD} = \\frac{${c * c}}{${b}} = ${num(c * c, b)}$ cm și $CD = BC - BD = ${num(a * a, b)}$ cm.`,
      `Din asemănarea triunghiurilor $ABD$ și $CBA$: $\\frac{AC}{AD} = \\frac{AB}{BD}$, deci $AC = \\frac{${a} \\cdot ${c}}{${b}} = ${num(a * c, b)}$ cm.`,
    ]
  } else {
    let p = 0, q = 0, t = 0
    do [p, q, t] = [int(rng, 1, 5), int(rng, 1, 5), int(rng, 1, 6)]; while (p === q || p * p * t > 80 || q * q * t > 80 || gcd(p, q) !== 1)
    ;[BD, CD, AD] = [p * p * t, q * q * t, p * q * t]
    given = `$BD = ${BD}$ cm și $BC = ${BD + CD}$ cm`
    asked = '$CD$, $AD$, $AB$ și $AC$'
    steps = [
      `$CD = BC - BD = ${BD + CD} - ${BD} = ${CD}$ cm.`,
      `Teorema înălțimii: $AD^2 = BD \\cdot CD = ${BD * CD}$, deci $AD = ${sq(BD * CD)}$ cm.`,
      `Teorema catetei: $AB^2 = BD \\cdot BC = ${BD * (BD + CD)}$, $AB = ${sq(BD * (BD + CD))}$ cm; $AC^2 = CD \\cdot BC = ${CD * (BD + CD)}$, $AC = ${sq(CD * (BD + CD))}$ cm.`,
    ]
  }
  return {
    text: `Fie $\\triangle ABC$ cu $\\angle A = 90^\\circ$ și $AD \\perp BC$, $D \\in BC$. Se dau ${given}. Calculați ${asked}.`,
    solution: lines(...steps),
    verify: () => {
      const { A, B, C, D } = altPts(BD, CD, AD)
      return close(dot(A, B, C), 0) && close(dist(A, B) ** 2, BD * (BD + CD)) && close(dist(A, C) ** 2, CD * (BD + CD))
        && close(dist(A, D), AD) && close(lineDist(A, B, C), AD)
    },
    fig: altFig(BD, CD, AD),
  }
}

/** p. 101, ex. 8 and 9: is the triangle right at which vertex? whole sides */
export function rightOrNot(rng: Rng): Made {
  const [a, b, c0] = triple(rng, 50)
  const right = rng() < 0.6
  const c = right ? c0 : c0 + pick(rng, [-1, 1, 2])
  // which of AB, AC, BC is the longest: 0 AB, 1 AC, 2 BC
  const longest = int(rng, 0, 2)
  const others = rng() < 0.5 ? [a, b] : [b, a]
  const len = [0, 0, 0]
  len[longest] = c
  ;[0, 1, 2].filter((i) => i !== longest).forEach((i, k) => (len[i] = others[k]))
  const NM = ['AB', 'AC', 'BC'], V = ['C', 'B', 'A'][longest], s1 = others[0] ** 2 + others[1] ** 2
  const rest = [0, 1, 2].filter((i) => i !== longest)
  const why = `$${NM[longest]}^2 = ${c}^2 = ${c * c}$, iar $${NM[rest[0]]}^2 + ${NM[rest[1]]}^2 = ${others[0] ** 2} + ${others[1] ** 2} = ${s1}$.`
  return {
    text: `Stabiliți dacă $\\triangle ABC$ cu $AB = ${len[0]}$ cm, $AC = ${len[1]}$ cm și $BC = ${len[2]}$ cm este dreptunghic. Dacă da, precizați unghiul drept.`,
    solution: lines(
      `Cea mai mare latură este $${NM[longest]}$. ${why}`,
      right
        ? `Cele două numere sunt egale, deci, din reciproca teoremei lui Pitagora, triunghiul este dreptunghic, cu $\\angle ${V} = 90^\\circ$.`
        : `Numerele sunt diferite, deci triunghiul nu este dreptunghic (unghiul $${V}$ este ${s1 > c * c ? 'ascuțit' : 'obtuz'}).`,
    ),
    verify: () => {
      const [x, y] = others
      const px = (c * c + x * x - y * y) / (2 * c)
      const R: Pt = [px, Math.sqrt(x * x - px * px)]
      return (Math.abs(dot(R, [0, 0], [c, 0])) < 1e-6) === right
    },
    noFig: true,
  }
}

/** p. 101, ex. 19: the same with sides that are radicals */
export function rightOrNotRadicals(rng: Rng): Made {
  let a = 0, b = 0, c = 0
  for (;;) {
    c = int(rng, 8, 30)
    a = pick(rng, [2, 3, 5, 6, 7]) * int(rng, 2, 6) ** 2
    b = c * c - a
    const [kb, mb] = rootParts(b)
    if (b > 0 && kb > 1 && mb > 1) break
  }
  const right = rng() < 0.6
  const c2 = right ? c * c : c * c + pick(rng, [-3, -2, 2, 3]) * pick(rng, [1, 2, 3])
  const bcTex = root(c2)
  return {
    text: `Stabiliți dacă $\\triangle ABC$ este dreptunghic cu $\\angle BAC = 90^\\circ$, știind că $AB = ${root(a)}$ cm, $AC = ${root(b)}$ cm și $BC = ${bcTex}$ cm.`,
    solution: lines(
      `$AB^2 + AC^2 = ${squared(a)} + ${squared(b)} = ${a} + ${b} = ${a + b}$, iar $BC^2 = ${squared(c2)} = ${c2}$.`,
      right
        ? `Cum $AB^2 + AC^2 = BC^2$, din reciproca teoremei lui Pitagora rezultă că $\\angle BAC = 90^\\circ$.`
        : `Cum $AB^2 + AC^2 \\ne BC^2$, triunghiul nu este dreptunghic cu unghiul drept în $A$.`,
    ),
    verify: () => (Math.abs(a + b - c2) < 1e-9) === right,
    noFig: true,
  }
}

/** p. 101, ex. 13: the side of an equilateral triangle from its height */
export function equilateralSideFromHeight(rng: Rng): Made {
  const k = int(rng, 2, 40), askP = rng() < 0.5
  return {
    text: `Înălțimea unui triunghi echilateral are lungimea de $${surd(k, 1, 3)}$ cm. Determinați lungimea laturii triunghiului${askP ? ' și perimetrul său' : ''}.`,
    solution: lines(
      `În triunghiul echilateral de latură $l$, înălțimea este $h = \\frac{l\\sqrt{3}}{2}$ (teorema lui Pitagora în jumătatea de triunghi).`,
      `$\\frac{l\\sqrt{3}}{2} = ${surd(k, 1, 3)}$, deci $l = 2 \\cdot ${k} = ${2 * k}$ cm.${askP ? ` Perimetrul este $P = 3 \\cdot ${2 * k} = ${6 * k}$ cm.` : ''}`,
    ),
    verify: () => {
      const l = 2 * k, B: Pt = [0, 0], C: Pt = [l, 0], A: Pt = [l / 2, k * Math.sqrt(3)]
      return near(dist(A, B), l) && near(dist(A, C), l)
    },
    fig: draw({ A: [1, Math.sqrt(3)], B: [0, 0], C: [2, 0], D: [1, 0] }, { s: 'A-B-C-A A-D', ra: ['ADB'] }),
  }
}

/** p. 101, ex. 14: the square from its diagonal */
export function squareFromDiagonal(rng: Rng): Made {
  const m = pick(rng, [1, 2, 3, 5, 6, 7]), p = int(rng, 2, 18), S = p * p * m
  return {
    text: `Diagonala unui pătrat are lungimea de $${root(2 * S)}$ cm. Calculați perimetrul și aria pătratului.`,
    solution: lines(
      `Din teorema lui Pitagora, diagonala $d$ a pătratului de latură $l$ verifică $d^2 = 2l^2$.`,
      `$2l^2 = ${squared(2 * S)} = ${2 * S}$, deci $l^2 = ${S}$ și $l = ${sq(S)}$ cm.`,
      `$P = 4l = ${surd(4 * p, 1, m)}$ cm, $\\mathcal{A} = l^2 = ${S}$ cm$^2$.`,
    ),
    verify: () => {
      const l = Math.sqrt(S), A: Pt = [0, 0], C: Pt = [l, l]
      return near(dist(A, C), Math.sqrt(2 * S)) && near(4 * l, 4 * p * Math.sqrt(m))
    },
    fig: draw({ A: [0, 0], B: [1, 0], C: [1, 1], D: [0, 1] }, { s: 'A-B-C-D-A A-C', ra: ['ABC'] }),
  }
}

/** p. 101, ex. 15: the sides of the rectangle with diagonals d at 60° */
export function rectangleDiagonalsSixty(rng: Rng): Made {
  const d = 2 * int(rng, 3, 30), h = d / 2, obtuse = rng() < 0.3
  return {
    text: `Diagonalele unui dreptunghi au lungimea de $${d}$ cm și formează între ele un unghi de $${obtuse ? 120 : 60}^\\circ$. Determinați lungimile laturilor dreptunghiului și perimetrul său.`,
    solution: lines(
      `Diagonalele sunt congruente și se înjumătățesc, deci $OA = OB = ${h}$ cm. ${obtuse ? `Unghiul adiacent celui de $120^\\circ$ are $60^\\circ$.` : ''} Triunghiul $AOB$ cu unghiul de $60^\\circ$ în $O$ este echilateral: $AB = ${h}$ cm.`,
      `În $\\triangle ABC$, dreptunghic în $B$: $BC^2 = AC^2 - AB^2 = ${d * d} - ${h * h} = ${d * d - h * h}$, deci $BC = ${sq(d * d - h * h)}$ cm.`,
      `$P = 2 \\cdot (${h} + ${surd(h, 1, 3)}) = ${total(exact(d, 1), exact(d, 1, 3))}$ cm.`,
    ),
    verify: () => {
      const w = h, v = h * Math.sqrt(3), A: Pt = [0, 0], B: Pt = [w, 0], C: Pt = [w, v], D: Pt = [0, v], O: Pt = [w / 2, v / 2]
      return near(dist(A, C), d) && near(dist(B, D), d) && near(angleAt(O, A, B), 60)
    },
    fig: draw({ A: [0, 0], B: [1, 0], C: [1, Math.sqrt(3)], D: [0, Math.sqrt(3)], O: [0.5, Math.sqrt(3) / 2] }, { s: 'A-B-C-D-A A-C B-D', dot: 'O', ang: ['AOB'] }),
  }
}

/** p. 101, ex. 17: the altitudes of an isosceles triangle from its sides */
export function isoscelesAllHeights(rng: Rng): Made {
  const [x, h, l] = tripleAny(rng, 50)
  const be = (2 * x * h) / l
  return {
    text: `În triunghiul isoscel $ABC$, $AB = AC = ${l}$ cm și $BC = ${2 * x}$ cm. Aflați lungimile înălțimilor triunghiului.`,
    solution: lines(
      `Fie $AD \\perp BC$. În triunghiul isoscel, $D$ este mijlocul lui $BC$: $BD = ${x}$ cm.`,
      `$AD^2 = AB^2 - BD^2 = ${l * l} - ${x * x} = ${h * h}$, deci $AD = ${h}$ cm.`,
      `Aria: $\\mathcal{A} = \\frac{BC \\cdot AD}{2} = \\frac{${2 * x} \\cdot ${h}}{2} = ${x * h}$ cm$^2$. Atunci $BE = CF = \\frac{2 \\cdot \\mathcal{A}}{AB} = \\frac{${2 * x * h}}{${l}} = ${num(2 * x * h, l)}$ cm.`,
    ),
    verify: () => {
      const A: Pt = [x, h], B: Pt = [0, 0], C: Pt = [2 * x, 0]
      return near(dist(A, B), l) && near(dist(A, C), l) && near(lineDist(B, A, C), be) && near(lineDist(C, A, B), be) && near(lineDist(A, B, C), h)
    },
    fig: draw({ A: [x, h], B: [0, 0], C: [2 * x, 0], D: [x, 0], E: foot([0, 0], [x, h], [2 * x, 0]) }, { s: 'A-B-C-A A-D B-E', ra: ['ADB', 'BEA'] }),
  }
}

/** p. 101, ex. 18: a rectangle with the length k times the width, from the perimeter */
export function rectanglePerimeterDiagonal(rng: Rng): Made {
  const k = int(rng, 2, 4), w = int(rng, 2, 20), P = 2 * (k + 1) * w
  const times = k === 2 ? 'de două ori' : k === 3 ? 'de trei ori' : 'de patru ori'
  return {
    text: `Un dreptunghi are lungimea ${times} mai mare decât lățimea și perimetrul de $${P}$ cm. Determinați lungimile diagonalelor dreptunghiului.`,
    solution: lines(
      `Notăm lățimea $x$, deci lungimea este $${k}x$: $2(x + ${k}x) = ${P}$, adică $x = ${w}$ cm și lungimea $${k * w}$ cm.`,
      `Din teorema lui Pitagora: $d^2 = ${w}^2 + ${k * w}^2 = ${w * w * (k * k + 1)}$, deci $d = ${sq(w * w * (k * k + 1))}$ cm. Diagonalele sunt congruente, fiecare are această lungime.`,
    ),
    verify: () => near(Math.hypot(w, k * w), Math.sqrt(w * w * (k * k + 1))) && 2 * (w + k * w) === P,
    fig: draw({ A: [0, 0], B: [k, 0], C: [k, 1], D: [0, 1] }, { s: 'A-B-C-D-A A-C', ra: ['ABC'] }),
  }
}

/** p. 102, ex. 22: the side of a rhombus from the diagonals */
export function rhombusSide(rng: Rng): Made {
  const [x, y, s] = tripleAny(rng, 60), P = rng() < 0.5
  return {
    text: `Un romb are diagonalele de $${2 * x}$ cm și $${2 * y}$ cm. Aflați lungimea laturii rombului${P ? ' și perimetrul său' : ''}.`,
    solution: lines(
      `Diagonalele rombului sunt perpendiculare și se înjumătățesc, deci latura este ipotenuza unui triunghi dreptunghic cu catetele $${x}$ cm și $${y}$ cm.`,
      `$AB^2 = ${x}^2 + ${y}^2 = ${x * x} + ${y * y} = ${s * s}$, deci $AB = ${s}$ cm.${P ? ` Perimetrul: $4 \\cdot ${s} = ${4 * s}$ cm.` : ''}`,
    ),
    verify: () => near(dist([x, 0], [0, y]), s),
    fig: draw({ A: [-x, 0], B: [0, -y], C: [x, 0], D: [0, y], O: [0, 0] }, { s: 'A-B-C-D-A A-C B-D', ra: ['AOB'] }),
  }
}

/** p. 101, ex. 10 and 11: a right triangle with 60° (or 30°) and the altitude */
export function specialAngleAltitude(rng: Rng): Made {
  const style = int(rng, 0, 1)
  if (style === 0) {
    const t = int(rng, 3, 30), a = 2 * t
    return {
      text: `Triunghiul dreptunghic $ABC$, $\\angle A = 90^\\circ$, are cateta $AB = ${a}$ cm și $\\angle B = 60^\\circ$. Calculați lungimile segmentelor $AC$, $BC$ și a înălțimii $AD$.`,
      solution: lines(
        `$\\angle C = 30^\\circ$, deci cateta $AB$ opusă este jumătate din ipotenuză: $BC = 2 \\cdot AB = ${2 * a}$ cm.`,
        `$AC^2 = BC^2 - AB^2 = ${4 * a * a} - ${a * a} = ${3 * a * a}$, deci $AC = ${surd(a, 1, 3)}$ cm.`,
        `În $\\triangle ABD$: $\\angle BAD = 30^\\circ$, deci $BD = \\frac{AB}{2} = ${t}$ cm, iar $AD^2 = AB^2 - BD^2 = ${a * a - t * t}$, $AD = ${surd(t, 1, 3)}$ cm.`,
      ),
      verify: () => {
        const A: Pt = [0, 0], B: Pt = [a, 0], C: Pt = [0, a * Math.sqrt(3)]
        return near(dist(B, C), 2 * a) && near(angleAt(B, A, C), 60) && near(lineDist(A, B, C), t * Math.sqrt(3))
      },
      fig: altFig(1, 3, Math.sqrt(3)),
    }
  }
  const t = int(rng, 2, 15), h = 3 * t
  return {
    text: `Triunghiul dreptunghic $ABC$, $\\angle A = 90^\\circ$, are înălțimea $AD = ${h}$ cm și $\\angle C = 30^\\circ$. Calculați lungimile segmentelor $AC$, $AB$, $BC$, $BD$ și $DC$.`,
    solution: lines(
      `În $\\triangle ADC$, dreptunghic în $D$, cu $\\angle C = 30^\\circ$: $AC = 2 \\cdot AD = ${2 * h}$ cm și $DC^2 = AC^2 - AD^2 = ${3 * h * h}$, $DC = ${surd(h, 1, 3)}$ cm.`,
      `$\\angle B = 60^\\circ$, deci în $\\triangle ABD$ avem $\\angle BAD = 30^\\circ$, $AB = 2 \\cdot BD$; din $AB^2 = BD^2 + AD^2$ rezultă $3 \\cdot BD^2 = ${h * h}$, $BD = ${surd(t, 1, 3)}$ cm și $AB = ${surd(2 * t, 1, 3)}$ cm.`,
      `$BC = BD + DC = ${surd(t, 1, 3)} + ${surd(3 * t, 1, 3)} = ${surd(4 * t, 1, 3)}$ cm.`,
    ),
    verify: () => {
      const { A, B, C } = altPts(t * Math.sqrt(3), 3 * t * Math.sqrt(3), h)
      return near(dist(A, C), 2 * h) && near(dist(A, B), 2 * t * Math.sqrt(3)) && near(dist(B, C), 4 * t * Math.sqrt(3)) && near(angleAt(C, A, B), 30) && close(dot(A, B, C), 0)
    },
    fig: altFig(1, 3, Math.sqrt(3)),
  }
}

/** p. 101, ex. 6: the midpoint of a side of an equilateral triangle and a perpendicular to another side */
export function midpointEquilateral(rng: Rng): Made {
  const k = int(rng, 3, 30), a = 4 * k
  return {
    text: `În triunghiul echilateral $MNP$, $MN = ${a}$ cm. Punctele $T \\in NP$ și $Q \\in MN$ sunt astfel încât $NT \\equiv PT$ și $TQ \\perp MN$. Determinați lungimile segmentelor $NQ$, $MQ$, $MT$ și $TQ$.`,
    solution: lines(
      `$T$ este mijlocul lui $NP$, deci $NT = ${2 * k}$ cm, iar $MT$ este și înălțime: $MT^2 = MN^2 - NT^2 = ${a * a - 4 * k * k}$, $MT = ${surd(2 * k, 1, 3)}$ cm.`,
      `În $\\triangle NQT$, dreptunghic în $Q$, $\\angle N = 60^\\circ$, deci $\\angle NTQ = 30^\\circ$ și $NQ = \\frac{NT}{2} = ${k}$ cm. Atunci $MQ = ${a} - ${k} = ${3 * k}$ cm.`,
      `$TQ^2 = NT^2 - NQ^2 = ${4 * k * k} - ${k * k} = ${3 * k * k}$, deci $TQ = ${surd(k, 1, 3)}$ cm.`,
    ),
    verify: () => {
      const N: Pt = [0, 0], M: Pt = [a, 0], P: Pt = [a / 2, (a * Math.sqrt(3)) / 2], T = mid(N, P), Q = foot(T, M, N)
      return near(dist(N, Q), k) && near(dist(M, Q), 3 * k) && near(dist(M, T), 2 * k * Math.sqrt(3)) && near(dist(T, Q), k * Math.sqrt(3))
    },
    fig: (() => {
      const N: Pt = [0, 0], M: Pt = [4, 0], P: Pt = [2, 2 * Math.sqrt(3)], T = mid(N, P)
      return draw({ M, N, P, T, Q: foot(T, M, N) }, { s: 'M-N-P-M M-T T-Q', ra: ['TQN'] })
    })(),
  }
}

/** p. 101–102, ex. 7, 12 and 21: the median of the right triangle that makes an equilateral triangle with a leg */
export function medianEquilateral(rng: Rng): Made {
  const style = int(rng, 0, 2), m = 2 * int(rng, 4, 30), h = m / 2
  const base = `În triunghiul $ABC$, $\\angle A = 90^\\circ$, $AM$ este mediana din $A$ ($M \\in BC$) și $AD \\perp BC$, $D \\in BC$.`
  const eq = `$AM = \\frac{BC}{2}$, deci $BC = ${2 * m}$ cm. Triunghiul $ABM$ este echilateral, cu $AB = BM = AM = ${m}$ cm.`
  const tail = [`$AC^2 = BC^2 - AB^2 = ${3 * m * m}$, deci $AC = ${surd(m, 1, 3)}$ cm.`, `$AD = \\frac{AB \\cdot AC}{BC} = ${surd(h, 1, 3)}$ cm.`]
  const fig = draw({ A: [h, h * Math.sqrt(3)], B: [0, 0], C: [2 * m, 0], D: [h, 0], M: [m, 0] }, { s: 'A-B-C-A A-M A-D', ra: ['BAC', 'ADB'] })
  const data = style === 0
    ? { text: `${base} Dacă $AM = ${m}$ cm și $\\angle AMC = 120^\\circ$, determinați $BC$, $AB$, $AC$ și $AD$.`, sol: [`$\\angle AMB = 180^\\circ - 120^\\circ = 60^\\circ$ și $MA = MB$, deci $\\triangle ABM$ este echilateral.`, eq, ...tail] }
    : style === 1
      ? { text: `${base} Dacă $AB = AM = ${m}$ cm, calculați $BD$, $DC$, $AC$ și $BC$.`, sol: [`Mediana din unghiul drept este jumătate din ipotenuză: $BM = AM = ${m}$ cm, deci $\\triangle ABM$ este echilateral.`, eq, tail[0], `$AD$ este înălțime în triunghiul echilateral $ABM$, deci $BD = \\frac{BM}{2} = ${h}$ cm și $DC = ${2 * m} - ${h} = ${2 * m - h}$ cm.`] }
      : { text: `${base} Știind că $AC > AB$, $AM = ${m}$ cm și $\\angle DAM = 30^\\circ$, calculați înălțimea $AD$ și lungimile laturilor triunghiului.`, sol: [`În $\\triangle ADM$, dreptunghic în $D$: $\\angle AMD = 60^\\circ$, iar $MA = MB$ (mediana este jumătate din ipotenuză), deci $\\triangle ABM$ este echilateral.`, eq, ...tail] }
  return {
    text: data.text,
    solution: lines(...data.sol),
    verify: () => {
      const A: Pt = [h, h * Math.sqrt(3)], B: Pt = [0, 0], C: Pt = [2 * m, 0], M = mid(B, C), D: Pt = [h, 0]
      return close(dot(A, B, C), 0) && near(dist(A, M), m) && near(dist(A, B), m) && near(dist(A, C), m * Math.sqrt(3))
        && near(angleAt(M, A, C), 120) && near(angleAt(A, D, M), 30) && near(dist(A, D), h * Math.sqrt(3)) && near(dist(B, D), h)
    },
    fig,
  }
}

/** p. 101, ex. 20: the altitude of the right triangle when the segments of the hypotenuse are related */
export function segmentsRelation(rng: Rng): Made {
  if (rng() < 0.5) {
    const [p, q] = pick(rng, [[3, 2], [5, 4], [4, 3], [5, 3], [3, 1]]), u = int(rng, 2, 12)
    const BD = q * u, CD = p * u
    const AC2 = CD * (BD + CD)
    return {
      text: `$AD$ este înălțimea triunghiului $ABC$, $\\angle BAC = 90^\\circ$, $D \\in BC$. Dacă $BD = ${BD}$ cm și $DC = \\frac{${p}}{${q}} \\cdot BD$, calculați $AC$, $AB$ și $AD$.`,
      solution: lines(
        `$DC = \\frac{${p}}{${q}} \\cdot ${BD} = ${CD}$ cm și $BC = ${BD + CD}$ cm.`,
        `Teorema catetei: $AC^2 = DC \\cdot BC = ${AC2}$, $AC = ${sq(AC2)}$ cm; $AB^2 = BD \\cdot BC = ${BD * (BD + CD)}$, $AB = ${sq(BD * (BD + CD))}$ cm.`,
        `Teorema înălțimii: $AD^2 = BD \\cdot DC = ${BD * CD}$, $AD = ${sq(BD * CD)}$ cm.`,
      ),
      verify: () => {
        const { A, B, C } = altPts(BD, CD, Math.sqrt(BD * CD))
        return close(dot(A, B, C), 0) && close(dist(A, C) ** 2, AC2)
      },
      fig: altFig(BD, CD, Math.sqrt(BD * CD)),
    }
  }
  let BD = 0, CD = 0
  do [BD, CD] = [int(rng, 6, 48), int(rng, 2, 30)]; while (BD <= CD || (BD - CD) > 3 * CD)
  const BC = BD + CD, d = BD - CD
  return {
    text: `$\\triangle ABC$ este dreptunghic în $A$, $AD \\perp BC$, $D \\in BC$. Știind că $BC = ${BC}$ cm și $DC = BD - ${d}$ cm, calculați $AD$.`,
    solution: lines(
      `$BD + DC = ${BC}$ și $DC = BD - ${d}$, deci $2 \\cdot BD = ${BC + d}$, $BD = ${BD}$ cm și $DC = ${CD}$ cm.`,
      `Teorema înălțimii: $AD^2 = BD \\cdot DC = ${BD * CD}$, deci $AD = ${sq(BD * CD)}$ cm.`,
    ),
    verify: () => {
      const { A, B, C, D } = altPts(BD, CD, Math.sqrt(BD * CD))
      return close(dot(A, B, C), 0) && close(dist(A, D) ** 2, BD * CD) && close(dist(B, D) - dist(D, C), d)
    },
    fig: altFig(BD, CD, Math.sqrt(BD * CD)),
  }
}

// ═════════════════════════════ level 2: p. 102–104, ex. 23–54 ═════════════════════════════

/** the leg ratios p:q whose hypotenuse is whole */
const WHOLE: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25]]

type RatioStyle = 'hyp' | 'altitude' | 'difference' | 'area' | 'perimeter' | 'segments'

/** the right triangle with legs AB : AC = p : q and the altitude AD */
function legRatio(styles: RatioStyle[]) {
  return (rng: Rng): Made => {
    const style = pick(rng, styles)
    let p = 0, q = 0
    let t = int(rng, 1, 6)
    let given = '', asked = '', steps: string[] = []
    let AB = 0, AC = 0
    if (style === 'area' || style === 'perimeter' || style === 'segments') {
      const [a, b, c] = pick(rng, WHOLE)
      ;[p, q] = [a, b]
      t = int(rng, 1, 10)
      ;[AB, AC] = [a * t, b * t]
      const BC = c * t
      const ratio = style === 'segments' ? `$\\frac{BD}{CD} = \\frac{${p * p}}{${q * q}}$` : `$\\frac{AB}{AC} = \\frac{${p}}{${q}}$`
      const byArea = style === 'area' || (style === 'segments' && rng() < 0.5)
      given = byArea
        ? `${ratio} și aria triunghiului este de $${(AB * AC) / 2}$ cm$^2$`
        : `${ratio} și perimetrul triunghiului este de $${AB + AC + BC}$ cm`
      asked = 'lungimile catetelor, a ipotenuzei și a înălțimii $AD$'
      steps = [
        ...(style === 'segments' ? [`Din teorema catetei, $\\frac{AB^2}{AC^2} = \\frac{BD \\cdot BC}{CD \\cdot BC} = \\frac{BD}{CD} = \\frac{${p * p}}{${q * q}}$, deci $\\frac{AB}{AC} = \\frac{${p}}{${q}}$.`] : []),
        `Notăm $AB = ${p}k$, $AC = ${q}k$. Din teorema lui Pitagora $BC = ${c}k$.`,
        byArea
          ? `Aria este $\\frac{AB \\cdot AC}{2} = \\frac{${p * q}k^2}{2} = ${(AB * AC) / 2}$, deci $k^2 = ${t * t}$ și $k = ${t}$.`
          : `$P = ${p}k + ${q}k + ${c}k = ${p + q + c}k = ${AB + AC + BC}$, deci $k = ${t}$.`,
        `$AB = ${AB}$ cm, $AC = ${AC}$ cm, $BC = ${BC}$ cm și $AD = \\frac{AB \\cdot AC}{BC} = \\frac{${AB} \\cdot ${AC}}{${BC}} = ${num(AB * AC, BC)}$ cm.`,
      ]
    } else {
      do [p, q] = [int(rng, 2, 7), int(rng, 2, 9)]; while (gcd(p, q) !== 1 || p === q)
      const N = p * p + q * q
      ;[AB, AC] = [p * t, q * t]
      if (style === 'hyp') {
        const [k, m] = rootParts(N)
        given = `raportul catetelor este $\\frac{AB}{AC} = \\frac{${p}}{${q}}$ și $BC = ${surd(t * k, 1, m)}$ cm`
        asked = 'lungimile catetelor și a înălțimii $AD$'
        steps = [
          `Notăm $AB = ${p}k$, $AC = ${q}k$. Din teorema lui Pitagora $BC^2 = ${N}k^2 = ${t * t * N}$, deci $k = ${t}$.`,
          `$AB = ${AB}$ cm, $AC = ${AC}$ cm, iar $AD = \\frac{AB \\cdot AC}{BC} = ${surd(p * q * t, k * m, m)}$ cm.`,
        ]
      } else {
        const BD = p * p * t, CD = q * q * t
        AB = p * t * Math.sqrt(N)
        AC = q * t * Math.sqrt(N)
        const altitude = p * q * t
        given = style === 'altitude'
          ? `raportul catetelor este $\\frac{AB}{AC} = \\frac{${p}}{${q}}$ și înălțimea $AD = ${altitude}$ cm`
          : `raportul catetelor este $\\frac{AB}{AC} = \\frac{${p}}{${q}}$, iar unul dintre segmentele $BD$, $CD$ este cu $${Math.abs(CD - BD)}$ cm mai mare decât celălalt`
        asked = 'lungimile proiecțiilor catetelor pe ipotenuză, ale catetelor, ale ipotenuzei și înălțimea $AD$'
        steps = [
          `Din teorema catetei, $\\frac{BD}{CD} = \\frac{AB^2}{AC^2} = \\frac{${p * p}}{${q * q}}$, deci $BD = ${p * p}t$ și $CD = ${q * q}t$.`,
          style === 'altitude'
            ? `Din teorema înălțimii, $AD^2 = BD \\cdot CD = ${p * p * q * q}t^2$, deci $AD = ${p * q}t = ${altitude}$ și $t = ${t}$.`
            : `Diferența este $${Math.abs(q * q - p * p)}t = ${Math.abs(CD - BD)}$, deci $t = ${t}$.`,
          `$BD = ${BD}$ cm, $CD = ${CD}$ cm, $BC = ${BD + CD}$ cm${style === 'altitude' ? '' : `, $AD = \\sqrt{BD \\cdot CD} = ${altitude}$ cm`}.`,
          `$AB^2 = BD \\cdot BC = ${BD * (BD + CD)}$, $AB = ${root(BD * (BD + CD))}$ cm; $AC^2 = CD \\cdot BC = ${CD * (BD + CD)}$, $AC = ${root(CD * (BD + CD))}$ cm.`,
        ]
      }
    }
    return {
      text: `În triunghiul dreptunghic $ABC$, $\\angle A = 90^\\circ$, $AD \\perp BC$, $D \\in BC$. Știind că ${given}, calculați ${asked}.`,
      solution: lines(...steps),
      verify: () => {
        const A: Pt = [0, 0], B: Pt = [AB, 0], C: Pt = [0, AC], D = foot(A, B, C)
        return near(dist(A, B) / dist(A, C), p / q) && (style !== 'difference' || near(Math.abs(dist(B, D) - dist(C, D)), Math.abs(q * q - p * p) * t))
          && (style !== 'altitude' || near(dist(A, D), p * q * t))
      },
      fig: rightFig(p, q),
    }
  }
}
/** p. 103, ex. 39–43: the legs in a given ratio, with the hypotenuse, the altitude or the difference of the projections */
export const legRatioTriangle = legRatio(['hyp', 'altitude', 'difference'])
/** p. 102, ex. 23 and 32: a ratio of legs or projections, with the perimeter or the area */
export const legRatioPerimeter = legRatio(['area', 'perimeter', 'segments'])

/** p. 102, ex. 24: sides proportional to three numbers: right or not */
export function rightCheckProportional(rng: Rng): Made {
  const [a, b, c] = triple(rng, 40)
  const right = rng() < 0.6
  const c2 = right ? c : c + 1
  const k = int(rng, 1, 8), sum = a + b + c2, P = k * sum
  return {
    text: `Lungimile laturilor $AB$, $AC$ și $BC$ ale triunghiului $ABC$ sunt direct proporționale cu numerele $${a}$, $${b}$, respectiv $${c2}$, iar perimetrul este de $${P}$ cm. Este triunghiul dreptunghic? Justificați.`,
    solution: lines(
      `$\\frac{AB}{${a}} = \\frac{AC}{${b}} = \\frac{BC}{${c2}} = \\frac{AB + AC + BC}{${sum}} = \\frac{${P}}{${sum}} = ${k}$, deci $AB = ${a * k}$ cm, $AC = ${b * k}$ cm, $BC = ${c2 * k}$ cm.`,
      `$AB^2 + AC^2 = ${a * a * k * k} + ${b * b * k * k} = ${(a * a + b * b) * k * k}$, iar $BC^2 = ${c2 * c2 * k * k}$.`,
      right ? `Sunt egale, deci din reciproca teoremei lui Pitagora $\\angle BAC = 90^\\circ$: triunghiul este dreptunghic.` : `Nu sunt egale, iar latura cea mai mare este $BC$, deci triunghiul nu este dreptunghic.`,
    ),
    verify: () => (a * a + b * b === c2 * c2) === right && a + b > c2 && b + c2 > a && a + c2 > b && c2 > Math.max(a, b),
    noFig: true,
  }
}

/** p. 102, ex. 25–27: does a given right angle exist in a square, a rectangle or a right trapezoid? */
export function rightAngleCheck(rng: Rng): Made {
  const style = int(rng, 0, 2), right = rng() < 0.6
  if (style === 0) {
    const u = int(rng, 1, 10), s = 4 * u, d = right ? u : pick(rng, [2 * u, 3 * u])
    const MB2 = s * s + (s / 2) ** 2, MN2 = (s / 2) ** 2 + d * d, BN2 = (s - d) ** 2 + s * s
    return {
      text: `În pătratul $ABCD$ cu $AB = ${s}$ cm, $M$ este mijlocul laturii $AD$, iar $N \\in DC$ astfel încât $DN = ${d}$ cm. Stabiliți dacă triunghiul $BMN$ este dreptunghic.`,
      solution: lines(
        `$BM^2 = AB^2 + AM^2 = ${s * s} + ${(s / 2) ** 2} = ${MB2}$, $MN^2 = MD^2 + DN^2 = ${(s / 2) ** 2} + ${d * d} = ${MN2}$, $BN^2 = BC^2 + CN^2 = ${s * s} + ${(s - d) ** 2} = ${BN2}$.`,
        right ? `$BM^2 + MN^2 = ${MB2 + MN2} = BN^2$, deci triunghiul $BMN$ este dreptunghic în $M$.` : `Cea mai mare latură este $${BN2 > MB2 ? 'BN' : 'BM'}$ și suma pătratelor celorlalte două nu este egală cu pătratul ei, deci triunghiul $BMN$ nu este dreptunghic.`,
      ),
      verify: () => {
        const B: Pt = [s, 0], M: Pt = [0, s / 2], N: Pt = [d, s]
        return [dot(M, B, N), dot(B, M, N), dot(N, B, M)].some((v) => Math.abs(v) < 1e-9) === right
      },
      fig: draw({ A: [0, 0], B: [4, 0], C: [4, 4], D: [0, 4], M: [0, 2], N: [(d * 4) / s, 4] }, { s: 'A-B-C-D-A B-M-N-B' }),
    }
  }
  if (style === 1) {
    let w = 0, c = 0, e = 0
    do { [w, c] = [int(rng, 3, 24), int(rng, 4, 40)]; e = (w * w) / c } while (!Number.isInteger(e) || e > 60 || e < 4 || e === c)
    const L = c + e
    let c2 = right ? c : c + pick(rng, [1, 2, -1])
    if (!right && w * w === c2 * (L - c2)) c2 = c + 3
    const AM2 = w * w + (L - c2) ** 2, DM2 = w * w + c2 * c2
    return {
      text: `În dreptunghiul $ABCD$ cu $AD = ${L}$ cm și $AB = ${w}$ cm, punctul $M$ aparține laturii $BC$ astfel încât $MC = ${c2}$ cm. Verificați dacă $\\angle AMD = 90^\\circ$.`,
      solution: lines(
        `$BM = BC - MC = ${L} - ${c2} = ${L - c2}$ cm. $AM^2 = ${w}^2 + ${L - c2}^2 = ${AM2}$ și $DM^2 = ${w}^2 + ${c2}^2 = ${DM2}$.`,
        right ? `$AM^2 + DM^2 = ${AM2 + DM2} = ${L}^2 = AD^2$, deci, din reciproca teoremei lui Pitagora, $\\angle AMD = 90^\\circ$.` : `$AM^2 + DM^2 = ${AM2 + DM2} \\ne ${L * L} = AD^2$, deci $\\angle AMD \\ne 90^\\circ$.`,
      ),
      verify: () => {
        const M: Pt = [L - c2, 0]
        return (Math.abs(dot(M, [0, w], [L, w])) < 1e-9) === right && c2 < L && c2 > 0
      },
      fig: draw({ A: [0, w], B: [0, 0], C: [L, 0], D: [L, w], M: [L - c2, 0] }, { s: 'A-B-C-D-A A-M-D' }),
    }
  }
  let d = 0, e = 0, h = 0
  do [d, e, h] = [int(rng, 2, 20), int(rng, 2, 24), int(rng, 4, 30)]; while ((d * e) % h !== 0 || (d * e) / h >= h - 1)
  const m0 = (d * e) / h
  const m = right ? m0 : m0 + 1
  const AB = d + e
  const MC2 = m * m + d * d, BC2 = h * h + e * e, MB2 = (h - m) ** 2 + AB * AB
  return {
    text: `În trapezul dreptunghic $ABCD$, $\\angle A = \\angle D = 90^\\circ$, $AB \\parallel CD$, $AB = ${AB}$ cm, $DC = ${d}$ cm și $AD = ${h}$ cm. Punctul $M$ este pe latura $AD$ cu $MD = ${m}$ cm. Verificați dacă $\\angle MCB = 90^\\circ$.`,
    solution: lines(
      `$MC^2 = MD^2 + DC^2 = ${MC2}$.`,
      `$MB^2 = AM^2 + AB^2 = ${(h - m) ** 2} + ${AB * AB} = ${MB2}$, iar $BC^2 = AD^2 + (AB - DC)^2 = ${h * h} + ${e * e} = ${BC2}$.`,
      right ? `$MC^2 + BC^2 = ${MC2 + BC2} = MB^2$, deci $\\angle MCB = 90^\\circ$.` : `$MC^2 + BC^2 = ${MC2 + BC2} \\ne ${MB2} = MB^2$, deci $\\angle MCB \\ne 90^\\circ$.`,
    ),
    verify: () => {
      const B: Pt = [AB, 0], C: Pt = [d, h], M: Pt = [0, h - m]
      return (Math.abs(dot(C, M, B)) < 1e-9) === right && m > 0 && m < h
    },
    fig: draw({ A: [0, 0], B: [AB, 0], C: [d, h], D: [0, h], M: [0, h - m] }, { s: 'A-B-C-D-A M-C M-B', ra: ['DAB', 'CDA'] }),
  }
}

/** p. 102 and 104, ex. 28 and 52: the rhombus with an angle of 60° */
export function rhombusSixty(rng: Rng): Made {
  const s = int(rng, 3, 40), style = int(rng, 0, 1), obtuse = rng() < 0.3
  const angle = obtuse ? `$\\angle B = 120^\\circ$` : `$\\angle A = 60^\\circ$`
  const pts: Pts = { A: [0, 0], B: [s, 0], C: [(3 * s) / 2, (s * Math.sqrt(3)) / 2], D: [s / 2, (s * Math.sqrt(3)) / 2] }
  return {
    text: style === 0
      ? `Rombul $ABCD$ are latura de $${s}$ cm și ${angle}. Determinați lungimile diagonalelor rombului.`
      : `Rombul $ABCD$ are ${angle} și diagonala $BD = ${s}$ cm. Calculați lungimea laturii rombului, lungimea diagonalei $AC$ și perimetrul rombului.`,
    solution: lines(
      `${obtuse ? 'Unghiurile consecutive sunt suplementare, deci $\\angle A = 60^\\circ$. ' : ''}$AB = AD$ și $\\angle A = 60^\\circ$, deci $\\triangle ABD$ este echilateral: $BD = AB = ${s}$ cm.`,
      `Diagonalele se înjumătățesc și sunt perpendiculare: $AO^2 = AB^2 - BO^2 = ${s * s} - ${num(s * s, 4)} = ${num(3 * s * s, 4)}$, deci $AC = 2 \\cdot AO = ${surd(s, 1, 3)}$ cm.`,
      ...(style === 1 ? [`$P = 4 \\cdot ${s} = ${4 * s}$ cm.`] : []),
    ),
    verify: () => near(dist(pts.A, pts.B), s) && near(dist(pts.B, pts.D), s) && near(dist(pts.A, pts.C), s * Math.sqrt(3)) && near(angleAt(pts.A, pts.B, pts.D), 60),
    fig: draw({ A: [0, 0], B: [2, 0], C: [3, Math.sqrt(3)], D: [1, Math.sqrt(3)] }, { s: 'A-B-C-D-A A-C B-D', ang: ['BAD'] }),
  }
}

/** an isosceles trapezoid with AB the big base, its height */
const isoTrap = (B: number, b: number, h: number): Pts => ({ A: [0, 0], B: [B, 0], C: [(B + b) / 2, h], D: [(B - b) / 2, h] })

/** p. 102, ex. 29 and 33: the height of the isosceles trapezoid from the diagonal or from the legs */
export function isoscelesTrapezoidHeight(rng: Rng): Made {
  if (rng() < 0.55) {
    let x = 0, h = 0, d = 0
    do [x, h, d] = tripleAny(rng, 60); while (x < 3)
    const y = int(rng, 1, x - 1)
    const B = x + y, b = x - y, leg2 = h * h + y * y
    return {
      text: `Într-un trapez isoscel, lungimile bazelor sunt $${b}$ cm și $${B}$ cm, iar diagonala are $${d}$ cm. Calculați înălțimea și perimetrul trapezului.`,
      solution: lines(
        `Notăm trapezul $ABCD$, cu $AB$ baza mare, și fie $CE \\perp AB$. Atunci $AE = \\frac{AB + CD}{2} = \\frac{${B} + ${b}}{2} = ${x}$ cm și $CE^2 = AC^2 - AE^2 = ${d * d} - ${x * x} = ${h * h}$, deci înălțimea este de $${h}$ cm.`,
        `$EB = \\frac{AB - CD}{2} = ${y}$ cm, deci $BC^2 = CE^2 + EB^2 = ${leg2}$, $BC = ${root(leg2)}$ cm.`,
        `$P = ${B} + ${b} + 2 \\cdot ${root(leg2)} = ${total(exact(B + b, 1), ex(leg2, 2))}$ cm.`,
      ),
      verify: () => {
        const { A, B: P, C, D } = isoTrap(B, b, h)
        return near(dist(A, C), d) && near(dist(P, D), d) && near(dist(P, C), Math.sqrt(leg2)) && near(dist(D, C), b)
      },
      fig: draw(isoTrap(B, b, h), { s: 'A-B-C-D-A A-C' }),
    }
  }
  const [y, h, l] = tripleAny(rng, 40), b = int(rng, 4, 40), B = b + 2 * y
  return {
    text: `Trapezul isoscel $ABCD$ are $AB \\parallel CD$, $AB = ${B}$ cm, $CD = ${b}$ cm și $AD = BC = ${l}$ cm. Calculați lungimea înălțimii și a diagonalelor trapezului.`,
    solution: lines(
      `Fie $CE \\perp AB$: $EB = \\frac{AB - CD}{2} = ${y}$ cm, deci $CE^2 = BC^2 - EB^2 = ${l * l} - ${y * y} = ${h * h}$ și înălțimea este de $${h}$ cm.`,
      `$AE = AB - EB = ${B - y}$ cm, deci $AC^2 = AE^2 + CE^2 = ${(B - y) ** 2 + h * h}$ și $AC = BD = ${root((B - y) ** 2 + h * h)}$ cm.`,
    ),
    verify: () => {
      const { A, B: P, C, D } = isoTrap(B, b, h)
      return near(dist(P, C), l) && near(dist(A, D), l) && near(dist(A, C), Math.sqrt((B - y) ** 2 + h * h))
    },
    fig: draw(isoTrap(B, b, h), { s: 'A-B-C-D-A' }),
  }
}

/** p. 102, ex. 30: the right trapezoid from its height, small base and slanted side */
export function rightTrapezoidBase(rng: Rng): Made {
  const [h, e, c] = tripleAny(rng, 60), d = int(rng, 3, 40), AC2 = h * h + d * d
  return {
    text: `În trapezul dreptunghic $ABCD$, $\\angle A = \\angle D = 90^\\circ$, $AB \\parallel CD$, $AB > CD$, se dau $AD = ${h}$ cm, $CD = ${d}$ cm și $BC = ${c}$ cm. Calculați lungimea bazei mari $AB$ și lungimea diagonalei $AC$.`,
    solution: lines(
      `Fie $CE \\perp AB$: $AECD$ este dreptunghi, $CE = ${h}$ cm, $AE = ${d}$ cm.`,
      `În $\\triangle CEB$: $EB^2 = BC^2 - CE^2 = ${c * c} - ${h * h} = ${e * e}$, $EB = ${e}$ cm, deci $AB = ${d} + ${e} = ${d + e}$ cm.`,
      `$AC^2 = AD^2 + DC^2 = ${AC2}$, deci $AC = ${root(AC2)}$ cm.`,
    ),
    verify: () => {
      const B: Pt = [d + e, 0], C: Pt = [d, h]
      return near(dist(B, C), c) && near(dist([0, 0], C), Math.sqrt(AC2))
    },
    fig: draw({ A: [0, 0], B: [d + e, 0], C: [d, h], D: [0, h] }, { s: 'A-B-C-D-A A-C', ra: ['DAB', 'CDA'] }),
  }
}

/** a general trapezoid AB ∥ CD built from two right triangles with the common height h: AD = l, BC = m, AB − CD = x + y */
const heronTrap = (rng: Rng) => {
  const t = pick(rng, HERON.filter((t) => t.x + t.y <= 45))
  const b = int(rng, 5, 30), B = b + t.x + t.y
  const pts: Pts = { A: [0, 0], B: [B, 0], C: [t.x + b, t.h], D: [t.x, t.h] }
  return { ...t, b, B, pts }
}
const trapFig = (p: Pts, more: Omit<Fig, 'w' | 'h' | 'p'> = {}) => draw(p, { s: 'A-B-C-D-A', ...more })
const heightSteps = (t: ReturnType<typeof heronTrap>) => [
  `Fie $CE \\parallel AD$, $E \\in AB$: $AECD$ este paralelogram, deci $AE = ${t.b}$ cm, $EB = ${t.B} - ${t.b} = ${t.B - t.b}$ cm și $CE = AD = ${t.l}$ cm.`,
  `Înălțimea $CF$ a triunghiului $EBC$ este înălțimea trapezului. Notăm $EF = t$: $${t.l}^2 - t^2 = ${t.m}^2 - (${t.x + t.y} - t)^2$, deci $t = ${t.x}$.`,
  `$CF^2 = ${t.l}^2 - ${t.x}^2 = ${t.h * t.h}$, deci înălțimea trapezului este de $${t.h}$ cm.`,
]

/** p. 102, ex. 31: the height of a trapezoid from its four sides */
export function trapezoidHeightSides(rng: Rng): Made {
  const t = heronTrap(rng)
  const askArea = rng() < 0.4
  return {
    text: `Determinați lungimea înălțimii${askArea ? ' și aria' : ''} trapezului $ABCD$ cu $AB \\parallel CD$, $AB = ${t.B}$ cm, $BC = ${t.m}$ cm, $CD = ${t.b}$ cm și $AD = ${t.l}$ cm.`,
    solution: lines(...heightSteps(t), ...(askArea ? [`Aria este $\\frac{(${t.B} + ${t.b}) \\cdot ${t.h}}{2} = ${num((t.B + t.b) * t.h, 2)}$ cm$^2$.`] : [])),
    verify: () => near(dist(t.pts.A, t.pts.D), t.l) && near(dist(t.pts.B, t.pts.C), t.m) && near(dist(t.pts.C, t.pts.D), t.b) && near(lineDist(t.pts.D, t.pts.A, t.pts.B), t.h),
    fig: trapFig(t.pts),
  }
}

/** p. 102, ex. 34: a right triangle inscribed in a circle */
export function inscribedRight(rng: Rng): Made {
  const [a, b, c] = tripleAny(rng, 80)
  return {
    text: `Triunghiul dreptunghic $ABC$, cu $\\angle A = 90^\\circ$ și $AB = ${a}$ cm, este înscris într-un cerc de centru $O$ și rază $R = ${num(c, 2)}$ cm. Calculați perimetrul și aria triunghiului, precum și distanțele de la $O$ la laturile $AB$ și $AC$.`,
    solution: lines(
      `Unghiul drept este înscris în semicerc, deci $BC$ este diametru: $BC = 2R = ${c}$ cm.`,
      `$AC^2 = BC^2 - AB^2 = ${c * c} - ${a * a} = ${b * b}$, $AC = ${b}$ cm. $P = ${a} + ${b} + ${c} = ${a + b + c}$ cm, iar aria este $\\frac{${a} \\cdot ${b}}{2} = ${num(a * b, 2)}$ cm$^2$.`,
      `$O$ este mijlocul lui $BC$, deci distanțele cerute sunt linii mijlocii: $d(O, AB) = \\frac{AC}{2} = ${num(b, 2)}$ cm și $d(O, AC) = \\frac{AB}{2} = ${num(a, 2)}$ cm.`,
    ),
    verify: () => {
      const A: Pt = [0, 0], B: Pt = [a, 0], C: Pt = [0, b], O = mid(B, C)
      return near(dist(O, A), c / 2) && near(dist(O, B), c / 2) && near(lineDist(O, A, B), b / 2) && near(lineDist(O, A, C), a / 2)
    },
    fig: draw({ A: [0, 0], B: [a, 0], C: [0, b], O: [a / 2, b / 2] }, { s: 'A-B-C-A', ra: ['BAC'], dot: 'O', c: [{ at: 'O', r: c / 2 }] }),
  }
}

/** p. 103, ex. 35: a chord from two arcs */
export function chordFromArcs(rng: Rng): Made {
  const sum = pick(rng, [60, 90, 120]), u = int(rng, 1, sum / 10 - 1) * 10, v = sum - u, R = 2 * int(rng, 3, 30)
  const chord = sum === 60 ? `${R}` : surd(R, 1, sum === 90 ? 2 : 3)
  const d = sum === 60 ? surd(R / 2, 1, 3) : sum === 90 ? surd(R / 2, 1, 2) : `${R / 2}`
  const at = (deg: number): Pt => [R * Math.cos(rad(deg)), R * Math.sin(rad(deg))]
  const A = at(90 + sum / 2), B = at(90 + sum / 2 - u), C = at(90 - sum / 2), O: Pt = [0, 0]
  return {
    text: `Pe un cerc de centru $O$ și rază $${R}$ cm se iau punctele $A$, $B$, $C$, cu $B$ pe arcul mic $AC$, astfel încât $\\overset{\\frown}{AB} = ${u}^\\circ$ și $\\overset{\\frown}{BC} = ${v}^\\circ$. Calculați lungimea corzii $AC$ și distanța de la $O$ la coarda $AC$.`,
    solution: lines(
      `Arcul $AC$ conține $B$: $\\overset{\\frown}{AC} = ${u}^\\circ + ${v}^\\circ = ${sum}^\\circ$, deci $\\angle AOC = ${sum}^\\circ$.`,
      sum === 60
        ? `$\\triangle AOC$ este echilateral: $AC = R = ${R}$ cm, iar înălțimea din $O$ este $\\frac{R\\sqrt{3}}{2} = ${d}$ cm.`
        : sum === 90
          ? `$\\triangle AOC$ este dreptunghic isoscel: $AC^2 = 2R^2$, $AC = ${chord}$ cm, iar distanța este $\\frac{AC}{2} = ${d}$ cm.`
          : `Fie $OM \\perp AC$: în $\\triangle AOM$, $\\angle AOM = 60^\\circ$, deci $OM = \\frac{R}{2} = ${d}$ cm și $AM^2 = R^2 - OM^2$, $AC = 2 \\cdot AM = ${chord}$ cm.`,
    ),
    verify: () => {
      const M = mid(A, C)
      return near(dist(A, C), sum === 60 ? R : sum === 90 ? R * Math.SQRT2 : R * Math.sqrt(3))
        && near(dist(O, M), sum === 60 ? (R * Math.sqrt(3)) / 2 : sum === 90 ? (R * Math.SQRT2) / 2 : R / 2) && near(angleAt(O, A, B), u)
    },
    fig: draw({ A, B, C, O }, { s: 'A-C', d: 'O-A O-C', dot: 'O', c: [{ at: 'O', r: R }] }),
  }
}

/** p. 103, ex. 36: the length of the tangent from a point outside the circle */
export function tangentLength(rng: Rng): Made {
  const [R, t, OM] = tripleAny(rng, 100)
  const askOM = rng() < 0.4
  const T: Pt = [R, 0], M: Pt = [R, t], O: Pt = [0, 0]
  return {
    text: askOM
      ? `Din punctul $M$, exterior cercului de centru $O$ și rază $${R}$ cm, se duce o tangentă $MT$ de $${t}$ cm, $T$ fiind punctul de tangență. Calculați distanța $OM$.`
      : `Fie cercul de centru $O$ și rază $${R}$ cm și $M$ un punct exterior, astfel încât $OM = ${OM}$ cm. Calculați lungimea tangentei duse din $M$ la cerc.`,
    solution: lines(
      `Tangenta este perpendiculară pe raza din punctul de tangență $T$: $OT \\perp MT$.`,
      askOM ? `$OM^2 = OT^2 + MT^2 = ${R * R} + ${t * t} = ${OM * OM}$, deci $OM = ${OM}$ cm.` : `$MT^2 = OM^2 - OT^2 = ${OM * OM} - ${R * R} = ${t * t}$, deci $MT = ${t}$ cm.`,
    ),
    verify: () => near(dist(O, M), OM) && close(dot(T, O, M), 0) && near(dist(M, T), t),
    fig: draw({ O, T, M }, { s: 'O-T-M-O', ra: ['OTM'], dot: 'O', c: [{ at: 'O', r: R }] }),
  }
}

/** p. 103, ex. 37: the triangle inscribed with AB = AC = 60° arcs */
export function arcsTriangle(rng: Rng): Made {
  const m = int(rng, 2, 25), BC = 3 * m, R = m * Math.sqrt(3)
  const at = (deg: number): Pt => [R * Math.cos(rad(deg)), R * Math.sin(rad(deg))]
  const A = at(90), B = at(150), C = at(30), O: Pt = [0, 0]
  const askArea = rng() < 0.5
  return {
    text: `Triunghiul $ABC$ este înscris în cercul de centru $O$. Știind că $\\overset{\\frown}{AB} = \\overset{\\frown}{AC} = 60^\\circ$ și $BC = ${BC}$ cm, calculați ${askArea ? 'măsura unghiului $BAC$, lungimile laturilor $AB$ și $AC$ și aria triunghiului' : 'măsura unghiului $BAC$, raza cercului și perimetrul triunghiului'}.`,
    solution: lines(
      `Arcul $BC$ care nu conține $A$ are $360^\\circ - 120^\\circ = 240^\\circ$, deci $\\angle BAC = \\frac{240^\\circ}{2} = 120^\\circ$.`,
      `$\\angle AOB = 60^\\circ$, deci $\\triangle AOB$ este echilateral: $AB = AC = R$. Cum $\\angle BOC = 120^\\circ$, avem $BC = R\\sqrt{3} = ${BC}$, deci $R = ${surd(m, 1, 3)}$ cm și $AB = AC = ${surd(m, 1, 3)}$ cm.`,
      askArea
        ? `Fie $AD \\perp BC$: $BD = ${num(BC, 2)}$ cm și $AD = \\frac{AB}{2} = ${surd(m, 2, 3)}$ cm, deci aria este $\\frac{BC \\cdot AD}{2} = ${surd(3 * m * m, 4, 3)}$ cm$^2$.`
        : `$P = 2 \\cdot AB + BC = ${total(exact(BC, 1), exact(2 * m, 1, 3))}$ cm.`,
    ),
    verify: () => near(dist(B, C), BC) && near(dist(A, B), R) && near(angleAt(A, B, C), 120) && near(polyArea([A, B, C]), (3 * m * m * Math.sqrt(3)) / 4) && near(dist(O, A), R),
    fig: draw({ A, B, C, O }, { s: 'A-B-C-A', dot: 'O', c: [{ at: 'O', r: R }] }),
  }
}

/** p. 103, ex. 44 and p. 108, test 1 ex. 2: two altitudes of the isosceles triangle and the parts of the equal side */
export function isoscelesHeightsSegments(rng: Rng): Made {
  let x = 0, h = 0, l = 0
  do [x, h, l] = tripleAny(rng, 65); while (h <= x)
  // as in the book (ex. 44), the angle A may be obtuse: E is then on the line AC, beyond A
  const obtuse = rng() < 0.3
  if (obtuse) [x, h] = [h, x]
  const BE = (2 * x * h) / l, AE = Math.abs(h * h - x * x) / l, CE = obtuse ? l + AE : l - AE
  return {
    text: `În triunghiul isoscel $ABC$, $AB = AC = ${l}$ cm și $BC = ${2 * x}$ cm, se duc înălțimile $AD \\perp BC$, $D \\in BC$, și $BE \\perp AC$, ${obtuse ? '$E$ aparținând dreptei $AC$' : '$E \\in AC$'}. Calculați lungimile segmentelor $AD$, $BE$, $AE$ și $CE$.`,
    solution: lines(
      `$D$ este mijlocul lui $BC$: $AD^2 = AB^2 - BD^2 = ${l * l} - ${x * x} = ${h * h}$, $AD = ${h}$ cm.`,
      `Aria se scrie în două moduri: $BC \\cdot AD = AC \\cdot BE$, deci $BE = \\frac{${2 * x} \\cdot ${h}}{${l}} = ${num(2 * x * h, l)}$ cm.`,
      `În $\\triangle ABE$: $AE^2 = AB^2 - BE^2 = ${l * l} - ${num((2 * x * h) ** 2, l * l)}$, deci $AE = ${num(Math.abs(h * h - x * x), l)}$ cm.`,
      obtuse
        ? `Cum $BC^2 > AB^2 + AC^2$, unghiul $A$ este obtuz, deci $E$ se află pe prelungirea laturii $AC$ dincolo de $A$: $CE = AC + AE = ${num(l * l + x * x - h * h, l)}$ cm.`
        : `$CE = AC - AE = ${num(l * l - (h * h - x * x), l)}$ cm.`,
    ),
    verify: () => {
      const A: Pt = [x, h], B: Pt = [0, 0], C: Pt = [2 * x, 0], E = foot(B, A, C)
      return near(dist(B, E), BE) && near(dist(A, E), AE) && near(dist(C, E), CE) && near(dist(A, B), l)
    },
    fig: draw({ A: [x, h], B: [0, 0], C: [2 * x, 0], D: [x, 0], E: foot([0, 0], [x, h], [2 * x, 0]) }, { s: obtuse ? 'A-B-C-A A-D B-E A-E' : 'A-B-C-A A-D B-E', ra: ['ADB', 'BEA'] }),
  }
}

/** p. 103, ex. 45: two altitudes of a triangle with three given sides */
export function heronHeights(rng: Rng): Made {
  const t = pick(rng, HERON.filter((t) => t.x + t.y <= 50 && t.l <= t.m + 30))
  const BC = t.x + t.y, BE = (BC * t.h) / t.m
  const A: Pt = [t.x, t.h], B: Pt = [0, 0], C: Pt = [BC, 0]
  return {
    text: `În triunghiul $ABC$, $AB = ${t.l}$ cm, $AC = ${t.m}$ cm și $BC = ${BC}$ cm. Se construiesc înălțimile $AD \\perp BC$, $D \\in BC$, și $BE \\perp AC$, $E \\in AC$. Calculați lungimile înălțimilor $AD$ și $BE$.`,
    solution: lines(
      `Notăm $BD = t$, deci $CD = ${BC} - t$: $AB^2 - BD^2 = AC^2 - CD^2$, adică $${t.l * t.l} - t^2 = ${t.m * t.m} - (${BC} - t)^2$, de unde $t = ${t.x}$.`,
      `$AD^2 = ${t.l}^2 - ${t.x}^2 = ${t.h * t.h}$, deci $AD = ${t.h}$ cm.`,
      `Din formula ariei, $BC \\cdot AD = AC \\cdot BE$, deci $BE = \\frac{${BC} \\cdot ${t.h}}{${t.m}} = ${num(BC * t.h, t.m)}$ cm.`,
    ),
    verify: () => near(dist(A, B), t.l) && near(dist(A, C), t.m) && near(lineDist(B, A, C), BE) && near(lineDist(A, B, C), t.h),
    fig: draw({ A, B, C, D: foot(A, B, C), E: foot(B, A, C) }, { s: 'A-B-C-A A-D B-E', ra: ['ADC', 'BEA'] }),
  }
}

/** p. 103, ex. 46: a triangle with the angles 45° and 60° (or 30°) and the altitude */
export function anglesAltitude(rng: Rng): Made {
  const C = pick(rng, [60, 30]), t = int(rng, 1, 14), h = 3 * t, A = 135 - C
  const DC = h / Math.tan(rad(C))
  const AB = h * Math.SQRT2, AC = h / Math.sin(rad(C))
  const sum = C === 60
    ? total(exact(h, 1), exact(h, 1, 2), exact(t, 1, 3), exact(2 * t, 1, 3))
    : total(exact(h, 1), exact(h, 1, 2), exact(h, 1, 3), exact(2 * h, 1))
  const pts: Pts = { A: [h, h], B: [0, 0], C: [h + DC, 0], D: [h, 0] }
  return {
    text: `În triunghiul $ABC$ se construiește înălțimea $AD \\perp BC$, $D \\in BC$. Știind că $\\angle BAC = ${A}^\\circ$, $\\angle ABC = 45^\\circ$ și $AD = ${h}$ cm, calculați perimetrul triunghiului.`,
    solution: lines(
      `$\\angle C = 180^\\circ - ${A}^\\circ - 45^\\circ = ${C}^\\circ$. Triunghiul $ADB$ este dreptunghic isoscel: $BD = ${h}$ cm și $AB = ${surd(h, 1, 2)}$ cm.`,
      C === 60
        ? `În $\\triangle ADC$, $\\angle CAD = 30^\\circ$: $AC = 2 \\cdot DC$ și $AC^2 = AD^2 + DC^2$, deci $DC = ${surd(t, 1, 3)}$ cm și $AC = ${surd(2 * t, 1, 3)}$ cm.`
        : `În $\\triangle ADC$, $\\angle C = 30^\\circ$: $AC = 2 \\cdot AD = ${2 * h}$ cm și $DC^2 = AC^2 - AD^2$, deci $DC = ${surd(h, 1, 3)}$ cm.`,
      `$P = AB + BD + DC + AC = ${sum}$ cm.`,
    ),
    verify: () => {
      const { A: P, B, C: Q } = pts
      return near(angleAt(P, B, Q), A) && near(dist(P, B), AB) && near(dist(P, Q), AC)
        && near(perimeter([P, B, Q]), C === 60 ? h + h * Math.SQRT2 + 3 * t * Math.sqrt(3) : 3 * h + h * Math.SQRT2 + h * Math.sqrt(3))
    },
    fig: draw(pts, { s: 'A-B-C-A A-D', ra: ['ADB'] }),
  }
}

/** p. 103, ex. 47: the right trapezoid with an angle of 45°, 60° or 30° at B */
export function rightTrapezoidAngle(rng: Rng): Made {
  const B = pick(rng, [45, 60, 30]), e = B === 30 ? 3 * int(rng, 2, 10) : int(rng, 3, 24), d = int(rng, 4, 30)
  const h2 = B === 45 ? e * e : B === 60 ? 3 * e * e : (e * e) / 3
  const BC2 = h2 + e * e, AB = d + e, AC2 = h2 + d * d, BD2 = h2 + AB * AB, h = Math.sqrt(h2)
  return {
    text: `În trapezul dreptunghic $ABCD$, $AB \\parallel CD$, $\\angle A = \\angle D = 90^\\circ$, $AB = ${AB}$ cm, $CD = ${d}$ cm și $\\angle B = ${B}^\\circ$. Calculați perimetrul trapezului și lungimile diagonalelor.`,
    solution: lines(
      `Fie $CE \\perp AB$: $AE = ${d}$ cm, $EB = ${AB} - ${d} = ${e}$ cm. În $\\triangle CEB$ cu $\\angle B = ${B}^\\circ$ avem $CE = ${root(h2)}$ cm și $BC = ${root(BC2)}$ cm.`,
      `$AD = CE = ${root(h2)}$ cm, deci $P = ${total(exact(AB + d, 1), ex(h2), ex(BC2))}$ cm.`,
      `$AC^2 = AD^2 + DC^2 = ${AC2}$, $AC = ${root(AC2)}$ cm; $BD^2 = AD^2 + AB^2 = ${BD2}$, $BD = ${root(BD2)}$ cm.`,
    ),
    verify: () => {
      const A: Pt = [0, 0], P: Pt = [AB, 0], C: Pt = [d, h], D: Pt = [0, h]
      return near(angleAt(P, A, C), B) && near(dist(P, C), Math.sqrt(BC2)) && near(dist(A, C), Math.sqrt(AC2)) && near(dist(P, D), Math.sqrt(BD2))
    },
    fig: draw({ A: [0, 0], B: [AB, 0], C: [d, h], D: [0, h] }, { s: 'A-B-C-D-A', ra: ['DAB', 'CDA'], ang: ['ABC'] }),
  }
}

/** radius, distance to a chord, half of the chord: all whole */
const CHORDS: [number, number, number][] = TRIPLES.filter((t) => t[2] <= 100).flatMap(([a, b, c]) => [[c, a, b], [c, b, a]] as [number, number, number][])

/** p. 104, ex. 49: two perpendicular chords */
export function perpendicularChords(rng: Rng): Made {
  const good: [number, number, number, number, number][] = []
  for (const [R, d1, a] of CHORDS) for (const [R2, d2, c] of CHORDS) if (R === R2 && d1 !== d2 && a > d2 && c > d1) good.push([R, d1, a, d2, c])
  const [R, d1, a, d2, c] = pick(rng, good)
  const M: Pt = [d2, d1], A: Pt = [-a, d1], B: Pt = [a, d1], C: Pt = [d2, c], D: Pt = [d2, -c]
  const sides = [(a + d2) ** 2 + (c - d1) ** 2, (a - d2) ** 2 + (c - d1) ** 2, (a - d2) ** 2 + (c + d1) ** 2, (a + d2) ** 2 + (c + d1) ** 2]
  return {
    text: `În cercul de centru $O$ și rază $R = ${R}$ cm se duc coardele perpendiculare $AB$ și $CD$, care se intersectează în punctul $M$. Distanța de la $O$ la $AB$ este de $${d1}$ cm, iar distanța de la $O$ la $CD$ este de $${d2}$ cm, punctul $M$ fiind mai aproape de $B$ decât de $A$ și mai aproape de $C$ decât de $D$. Calculați perimetrul și aria patrulaterului $ACBD$.`,
    solution: lines(
      `Jumătatea coardei $AB$ este $\\sqrt{${R}^2 - ${d1}^2} = ${a}$, deci $AB = ${2 * a}$ cm; jumătatea coardei $CD$ este $\\sqrt{${R}^2 - ${d2}^2} = ${c}$, deci $CD = ${2 * c}$ cm.`,
      `Distanțele de la $O$ formează cu $M$ un dreptunghi, deci $AM = ${a + d2}$ cm, $MB = ${a - d2}$ cm, $CM = ${c - d1}$ cm, $MD = ${c + d1}$ cm.`,
      `Din teorema lui Pitagora, în cm: $AC = ${root(sides[0])}$, $CB = ${root(sides[1])}$, $BD = ${root(sides[2])}$, $DA = ${root(sides[3])}$, deci $P = ${total(...sides.map((s) => ex(s)))}$ cm.`,
      `Diagonalele $AB$ și $CD$ sunt perpendiculare, deci aria este $\\frac{AB \\cdot CD}{2} = \\frac{${2 * a} \\cdot ${2 * c}}{2} = ${2 * a * c}$ cm$^2$.`,
    ),
    verify: () => [A, B, C, D].every((p) => near(Math.hypot(p[0], p[1]), R)) && near(polyArea([A, C, B, D]), 2 * a * c)
      && near(perimeter([A, C, B, D]), sides.reduce((s, x) => s + Math.sqrt(x), 0)) && dist(M, B) < dist(M, A) && dist(M, C) < dist(M, D),
    fig: draw({ A, B, C, D, M, O: [0, 0] }, { s: 'A-B C-D A-C-B-D-A', dot: 'O M', c: [{ at: 'O', r: R }] }),
  }
}

/** p. 104, ex. 50 and p. 108, test 1 ex. 3: the right trapezoid with AC ⊥ BC */
export function rightTrapezoidPerpSide(rng: Rng): Made {
  let w = 0, d = 0
  do [w, d] = [int(rng, 5, 40), int(rng, 2, 30)]; while (d >= w || d * (w - d) > 500)
  const h2 = d * (w - d), BC2 = w * (w - d), AC2 = d * w, BD2 = w * w + h2
  const h = Math.sqrt(h2)
  const pts: Pts = { A: [0, 0], B: [w, 0], C: [d, h], D: [0, h] }
  const fig = draw(pts, { s: 'A-B-C-D-A A-C', ra: ['DAB', 'CDA', 'ACB'] })
  const verify = () => {
    const { A, B, C, D } = pts
    return Math.abs(dot(C, A, B)) < 1e-6 * w * w && near(dist(B, C), Math.sqrt(BC2)) && near(dist(A, C), Math.sqrt(AC2)) && near(dist(B, D), Math.sqrt(BD2)) && near(dist(A, D), h)
  }
  const height = `Fie $CE \\perp AB$: $AE = ${d}$ cm, $EB = ${w - d}$ cm.`
  if (rng() < 0.5) {
    return {
      text: `Fie trapezul dreptunghic $ABCD$ cu $AB \\parallel CD$, $AB > CD$, $\\angle A = \\angle D = 90^\\circ$ și $AC \\perp BC$. Știind că $AB = ${w}$ cm și $DC = ${d}$ cm, calculați lungimile laturilor $AD$, $BC$ și ale diagonalelor trapezului.`,
      solution: lines(
        height,
        `În $\\triangle ACB$, dreptunghic în $C$, $CE$ este înălțime: $CE^2 = AE \\cdot EB = ${h2}$, deci $AD = CE = ${root(h2)}$ cm.`,
        `$BC^2 = EB \\cdot AB = ${BC2}$, $BC = ${root(BC2)}$ cm; $AC^2 = AE \\cdot AB = ${AC2}$, $AC = ${root(AC2)}$ cm.`,
        `$BD^2 = AD^2 + AB^2 = ${BD2}$, deci $BD = ${root(BD2)}$ cm.`,
      ),
      verify,
      fig,
    }
  }
  return {
    text: `În trapezul dreptunghic $ABCD$, cu $AB \\parallel CD$, $CD < AB$, $\\angle A = \\angle D = 90^\\circ$ și $AC \\perp BC$, se cunosc $AD = ${root(h2)}$ cm și $BC = ${root(BC2)}$ cm. Calculați lungimile bazelor, ale diagonalelor și distanța de la $D$ la dreapta $AC$.`,
    solution: lines(
      `Fie $CE \\perp AB$: $CE = AD = ${root(h2)}$ cm și $EB^2 = BC^2 - CE^2 = ${BC2} - ${h2} = ${(w - d) ** 2}$, deci $EB = ${w - d}$ cm.`,
      `În $\\triangle ACB$, dreptunghic în $C$: $CE^2 = AE \\cdot EB$, deci $AE = DC = \\frac{${h2}}{${w - d}} = ${d}$ cm și $AB = ${w}$ cm.`,
      `$AC^2 = AD^2 + DC^2 = ${AC2}$, $AC = ${root(AC2)}$ cm; $BD^2 = AD^2 + AB^2 = ${BD2}$, $BD = ${root(BD2)}$ cm.`,
      `Distanța de la $D$ la $AC$ este înălțimea din $D$ în $\\triangle ADC$: $\\frac{AD \\cdot DC}{AC} = ${rq(h2 * d, w)}$ cm.`,
    ),
    verify: () => verify() && near(lineDist(pts.D, pts.A, pts.C), Math.sqrt((h2 * d) / w)),
    fig,
  }
}

/** pairs of bases of the isosceles trapezoid with the diagonal perpendicular to the leg: leg² = B(B − b)/2 */
const PERP_SIDE: [number, number, number][] = (() => {
  const out: [number, number, number][] = []
  for (let B = 8; B <= 100; B++) for (let b = 2; b < B; b += 2) if ((B - b) % 2 === 0 && isSq((B * (B - b)) / 2)) out.push([B, b, Math.sqrt((B * (B - b)) / 2)])
  return out
})()

/** p. 104, ex. 53 and p. 109, test 1 II.2: the isosceles trapezoid with AC ⊥ BC */
export function isoscelesTrapezoidPerpSide(rng: Rng): Made {
  const [B, b, l] = pick(rng, PERP_SIDE)
  const y = (B - b) / 2, h2 = l * l - y * y, h = Math.sqrt(h2), AC2 = h2 + (B - y) ** 2
  const pts = isoTrap(B, b, h)
  return {
    text: `Într-un trapez isoscel $ABCD$ cu $AB \\parallel CD$, diagonala $AC$ este perpendiculară pe latura neparalelă $BC$, iar bazele au $AB = ${B}$ cm și $CD = ${b}$ cm. Calculați perimetrul, înălțimea și lungimea diagonalelor trapezului.`,
    solution: lines(
      `Fie $CE \\perp AB$: $EB = \\frac{AB - CD}{2} = ${y}$ cm și $AE = ${B - y}$ cm.`,
      `În $\\triangle ACB$, dreptunghic în $C$: $BC^2 = EB \\cdot AB = ${l * l}$, deci $BC = ${l}$ cm și $P = ${B} + ${b} + 2 \\cdot ${l} = ${B + b + 2 * l}$ cm.`,
      `$CE^2 = AE \\cdot EB = ${h2}$, deci înălțimea este de $${root(h2)}$ cm, iar $AC^2 = AE \\cdot AB = ${(B - y) * B}$, $AC = BD = ${root((B - y) * B)}$ cm.`,
    ),
    verify: () => Math.abs(dot(pts.C, pts.A, pts.B)) < 1e-6 * B * B && near(dist(pts.B, pts.C), l) && near(dist(pts.A, pts.C), Math.sqrt(AC2)) && near(AC2, (B - y) * B),
    fig: draw(pts, { s: 'A-B-C-D-A A-C', ra: ['ACB'] }),
  }
}

/** p. 104, ex. 54 and p. 106, ex. 71: the trapezoid made of three equilateral triangles */
export function halfHexagonTrapezoid(rng: Rng): Made {
  const t = int(rng, 1, 14), s = 6 * t, style = int(rng, 0, 1)
  const h = 3 * t * Math.sqrt(3)
  const pts: Pts = { A: [0, 0], B: [2 * s, 0], C: [(3 * s) / 2, h], D: [s / 2, h] }
  const O = meet(pts.A, pts.C, pts.B, pts.D), M = meet(pts.A, pts.D, pts.B, pts.C)
  if (style === 0) {
    return {
      text: `Fie $ABCD$ un trapez isoscel cu $AB \\parallel CD$, $\\angle A = \\angle B = 60^\\circ$ și $AD \\equiv DC \\equiv BC$. Dacă $AD = ${s}$ cm, calculați perimetrul trapezului, lungimile diagonalelor și perimetrul triunghiului $MAB$, unde $AD \\cap BC = \\{M\\}$.`,
      solution: lines(
        `Ducem $DE \\parallel BC$, $E \\in AB$: $\\triangle ADE$ este echilateral și $EBCD$ paralelogram, deci $AB = AE + EB = ${2 * s}$ cm și $P = ${2 * s} + 3 \\cdot ${s} = ${5 * s}$ cm.`,
        `$DA = DC$ și $\\angle D = 120^\\circ$, deci $\\angle CAD = 30^\\circ$ și $\\angle CAB = 30^\\circ$; atunci $\\angle ACB = 90^\\circ$ și $AC^2 = AB^2 - BC^2 = ${3 * s * s}$, deci $AC = BD = ${surd(s, 1, 3)}$ cm.`,
        `$\\triangle MAB$ are două unghiuri de $60^\\circ$, deci este echilateral: $P_{MAB} = 3 \\cdot ${2 * s} = ${6 * s}$ cm.`,
      ),
      verify: () => near(dist(pts.A, pts.B), 2 * s) && near(dist(pts.A, pts.C), s * Math.sqrt(3)) && near(perimeter([M, pts.A, pts.B]), 6 * s),
      fig: draw({ ...pts, M }, { s: 'A-B-C-D-A A-M B-M' }),
    }
  }
  return {
    text: `Trapezul isoscel $ABCD$, cu $AB \\parallel CD$, $AB > CD$, are $AD = CD = BC = ${s}$ cm și $AC \\perp BC$. Calculați perimetrul, aria trapezului și distanțele de la punctul $O$ la baze, unde $AC \\cap BD = \\{O\\}$.`,
    solution: lines(
      `$DA = DC$ și $AB \\parallel CD$, deci $AC$ este bisectoarea unghiului $A$: $\\angle CAB = \\frac{\\angle A}{2}$. În $\\triangle ACB$, $\\frac{\\angle A}{2} + \\angle B = 90^\\circ$ și $\\angle A = \\angle B$, deci $\\angle B = 60^\\circ$.`,
      `$AB = 2 \\cdot BC = ${2 * s}$ cm (cateta opusă unghiului de $30^\\circ$), deci $P = ${5 * s}$ cm.`,
      `Fie $CE \\perp AB$: $EB = ${s / 2}$ cm și $CE^2 = ${s * s} - ${(s / 2) ** 2} = ${(3 * s * s) / 4}$, $CE = ${surd(3 * t, 1, 3)}$ cm. Aria este $\\frac{(${2 * s} + ${s}) \\cdot CE}{2} = ${surd(27 * t * t, 1, 3)}$ cm$^2$.`,
      `$\\triangle AOB \\sim \\triangle COD$ cu raportul $\\frac{AB}{CD} = 2$, deci $d(O, AB) = \\frac{2 \\cdot CE}{3} = ${surd(2 * t, 1, 3)}$ cm și $d(O, CD) = \\frac{CE}{3} = ${surd(t, 1, 3)}$ cm.`,
    ),
    verify: () => Math.abs(dot(pts.C, pts.A, pts.B)) < 1e-6 * s * s && near(polyArea([pts.A, pts.B, pts.C, pts.D]), 27 * t * t * Math.sqrt(3))
      && near(lineDist(O, pts.A, pts.B), 2 * t * Math.sqrt(3)) && near(lineDist(O, pts.C, pts.D), t * Math.sqrt(3)),
    fig: draw({ ...pts, O }, { s: 'A-B-C-D-A A-C B-D', ra: ['ACB'] }),
  }
}

// ═════════════════════════════ level 3: p. 104–107, ex. 55–81 ═════════════════════════════

/** p. 105, ex. 58 and 60, p. 109, test 1 II.1: trapezoids with perpendicular diagonals */
export function trapezoidDiagonalsPerp(rng: Rng): Made {
  if (rng() < 0.5) {
    const half = int(rng, 4, 30), diff = int(rng, 1, half - 1)
    const B = half + diff, b = half - diff, h = half, leg2 = h * h + diff * diff
    const pts = isoTrap(B, b, h)
    return {
      text: `Într-un trapez isoscel cu bazele de $${B}$ cm și $${b}$ cm, diagonalele sunt perpendiculare. Calculați înălțimea, lungimea diagonalelor, lungimea laturilor neparalele și aria trapezului.`,
      solution: lines(
        `Notăm trapezul $ABCD$, cu baza mare $AB$, și $\\{O\\} = AC \\cap BD$. Triunghiurile $AOB$ și $COD$ sunt dreptunghice isoscele, deci distanțele de la $O$ la baze sunt $\\frac{AB}{2}$ și $\\frac{CD}{2}$.`,
        `Înălțimea este $\\frac{AB + CD}{2} = ${h}$ cm, iar aria este $${h} \\cdot ${h} = ${h * h}$ cm$^2$.`,
        `Fie $CE \\perp AB$: $AE = ${h}$ cm $= CE$, deci $AC = BD = ${surd(h, 1, 2)}$ cm.`,
        `$EB = \\frac{AB - CD}{2} = ${diff}$ cm, deci $BC^2 = ${h * h} + ${diff * diff} = ${leg2}$ și $BC = AD = ${root(leg2)}$ cm.`,
      ),
      verify: () => near(dot(meet(pts.A, pts.C, pts.B, pts.D), pts.A, pts.B), 0) && near(dist(pts.A, pts.C), h * Math.SQRT2) && near(dist(pts.B, pts.C), Math.sqrt(leg2)) && near(polyArea([pts.A, pts.B, pts.C, pts.D]), h * h),
      fig: draw(pts, { s: 'A-B-C-D-A A-C B-D' }),
    }
  }
  let w = 0, d = 0
  do { d = int(rng, 2, 30); const k = int(rng, 2, 6); w = d * k; if (!isSq(w * d)) { const u = int(rng, 1, 4), p = int(rng, u + 1, 7), m = int(rng, 1, 3); d = m * u * u; w = m * p * p } } while (w > 120 || w <= d)
  const h = Math.sqrt(w * d), BC2 = w * d + (w - d) ** 2, AC2 = d * (w + d), BD2 = w * (w + d)
  const pts: Pts = { A: [0, 0], B: [w, 0], C: [d, h], D: [0, h] }
  return {
    text: `În trapezul dreptunghic $ABCD$, $AB \\parallel CD$, $\\angle A = \\angle D = 90^\\circ$, diagonalele $AC$ și $BD$ sunt perpendiculare, $AB = ${w}$ cm și $CD = ${d}$ cm. Calculați înălțimea, lungimea laturii $BC$, diagonalele și aria trapezului.`,
    solution: lines(
      `Unghiurile $\\angle ADB$ și $\\angle ACD$ au același complement $\\angle CAD$, deci $\\triangle ADC \\sim \\triangle BAD$: $\\frac{DC}{AD} = \\frac{AD}{AB}$, adică $AD^2 = AB \\cdot CD = ${w * d}$, $AD = ${root(w * d)}$ cm.`,
      `$BC^2 = AD^2 + (AB - CD)^2 = ${BC2}$, deci $BC = ${root(BC2)}$ cm.`,
      `$AC^2 = AD^2 + DC^2 = ${AC2}$, $AC = ${root(AC2)}$ cm; $BD^2 = AD^2 + AB^2 = ${BD2}$, $BD = ${root(BD2)}$ cm.`,
      `Aria este $\\frac{(AB + CD) \\cdot AD}{2} = ${surd((w + d) * rootParts(w * d)[0], 2, rootParts(w * d)[1])}$ cm$^2$.`,
    ),
    verify: () => Math.abs(dot(meet(pts.A, pts.C, pts.B, pts.D), pts.A, pts.B)) < 1e-6 * w * w && near(dist(pts.A, pts.C), Math.sqrt(AC2)) && near(dist(pts.B, pts.D), Math.sqrt(BD2)) && near(dist(pts.B, pts.C), Math.sqrt(BC2)),
    fig: draw(pts, { s: 'A-B-C-D-A A-C B-D', ra: ['DAB', 'CDA'] }),
  }
}

/** p. 105, ex. 61: the right trapezoid in which BD bisects the angle B */
export function bisectorRightTrapezoid(rng: Rng): Made {
  const [h, e, x] = tripleAny(rng, 50), AB = x + e, BD2 = h * h + AB * AB
  const pts: Pts = { A: [0, 0], B: [AB, 0], C: [x, h], D: [0, h] }
  return {
    text: `În trapezul dreptunghic $ABCD$, $AB \\parallel CD$, $\\angle A = \\angle D = 90^\\circ$, $AB = ${AB}$ cm, $AD = ${h}$ cm, iar $BD$ este bisectoarea unghiului $ABC$. Calculați lungimile laturilor $BC$ și $CD$, perimetrul, aria trapezului și lungimea diagonalei $BD$.`,
    solution: lines(
      `$\\angle CDB = \\angle ABD = \\angle DBC$ (alterne interne și bisectoare), deci $\\triangle BCD$ este isoscel: $BC = CD = x$.`,
      `Fie $CE \\perp AB$: $CE = ${h}$ cm, $EB = ${AB} - x$. Atunci $x^2 = ${h}^2 + (${AB} - x)^2$, de unde $x = ${x}$, deci $BC = CD = ${x}$ cm.`,
      `$P = ${AB} + ${h} + 2 \\cdot ${x} = ${AB + h + 2 * x}$ cm, iar aria este $\\frac{(${AB} + ${x}) \\cdot ${h}}{2} = ${num((AB + x) * h, 2)}$ cm$^2$.`,
      `$BD^2 = AD^2 + AB^2 = ${BD2}$, deci $BD = ${root(BD2)}$ cm.`,
    ),
    verify: () => near(dist(pts.B, pts.C), x) && near(angleAt(pts.B, pts.A, pts.D), angleAt(pts.B, pts.D, pts.C)) && near(dist(pts.B, pts.D), Math.sqrt(BD2)),
    fig: draw(pts, { s: 'A-B-C-D-A B-D', ra: ['DAB', 'CDA'] }),
  }
}

/** p. 105, ex. 62: a leg and the projection of the other leg */
export function altitudeLegAndSegment(rng: Rng): Made {
  const [a, b, c] = pick(rng, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17]] as [number, number, number][])
  const k = int(rng, 1, c > 5 ? 1 : 4)
  const AB = a * c * k, AC = b * c * k, BC = c * c * k, BD = a * a * k, CD = b * b * k, AD = a * b * k
  const first = rng() < 0.5
  const eq = first ? `$BD \\cdot (BD + ${CD}) = AB^2$, adică $BD^2 + ${CD} \\cdot BD - ${AB * AB} = 0$` : `$CD \\cdot (CD + ${BD}) = AC^2$, adică $CD^2 + ${BD} \\cdot CD - ${AC * AC} = 0$`
  return {
    text: `În triunghiul $ABC$, $\\angle A = 90^\\circ$, $AD \\perp BC$, $D \\in BC$. Știind că ${first ? `$AB = ${AB}$ cm și $CD = ${CD}$ cm` : `$AC = ${AC}$ cm și $BD = ${BD}$ cm`}, calculați lungimile segmentelor $BC$, $AD$ și ale celorlalte două dintre segmentele $AB$, $AC$, $BD$, $CD$.`,
    solution: lines(
      `Din teorema catetei, ${eq}.`,
      first ? `$(BD - ${BD}) \\cdot (BD + ${BD + CD}) = 0$, deci $BD = ${BD}$ cm și $BC = ${BC}$ cm.` : `$(CD - ${CD}) \\cdot (CD + ${BD + CD}) = 0$, deci $CD = ${CD}$ cm și $BC = ${BC}$ cm.`,
      `$AD^2 = BD \\cdot CD = ${BD * CD}$, $AD = ${AD}$ cm, iar ${first ? `$AC^2 = BC^2 - AB^2$, deci $AC = ${AC}$ cm` : `$AB^2 = BC^2 - AC^2$, deci $AB = ${AB}$ cm`}.`,
    ),
    verify: () => {
      const A: Pt = [0, 0], B: Pt = [AB, 0], C: Pt = [0, AC], D = foot(A, B, C)
      return near(dist(B, C), BC) && near(dist(B, D), BD) && near(dist(C, D), CD) && near(dist(A, D), AD)
    },
    fig: rightFig(a, b),
  }
}

/** p. 105, ex. 65: the equilateral triangle with two vertices on the hypotenuse of a right isosceles one */
export function equilateralInRightIsosceles(rng: Rng): Made {
  const t = int(rng, 1, 16), a = 6 * t, side = 2 * t * Math.sqrt(6)
  const h: Pt = [a / 2, a / 2], u: Pt = [Math.SQRT1_2, -Math.SQRT1_2]
  const E: Pt = [h[0] + (side / 2) * u[0], h[1] + (side / 2) * u[1]], F: Pt = [h[0] - (side / 2) * u[0], h[1] - (side / 2) * u[1]]
  const ask = rng() < 0.5
  return {
    text: `Triunghiul $ABC$ este dreptunghic isoscel, cu $\\angle A = 90^\\circ$ și $AB = AC = ${a}$ cm. Punctele $E$ și $F$ aparțin ipotenuzei $BC$ ($E$ între $B$ și $F$), astfel încât triunghiul $AEF$ este echilateral. Calculați ${ask ? 'latura și aria triunghiului $AEF$' : 'distanțele de la $E$ la catetele $AB$ și $AC$'}.`,
    solution: lines(
      `Înălțimea din $A$ pe $BC$ este $AD = \\frac{BC}{2} = ${surd(3 * t, 1, 2)}$ cm și este și înălțimea triunghiului $AEF$.`,
      `$AD = \\frac{l\\sqrt{3}}{2}$, deci latura triunghiului este $l = ${surd(2 * t, 1, 6)}$ cm, iar aria $\\frac{l^2\\sqrt{3}}{4} = ${surd(6 * t * t, 1, 3)}$ cm$^2$.`,
      ...(ask ? [] : [`$DE = \\frac{l}{2} = ${surd(t, 1, 6)}$ cm. Proiectând $E$ pe catete (triunghiurile obținute sunt dreptunghice isoscele): $d(E, AB) = ${3 * t} - ${surd(t, 1, 3)}$ cm și $d(E, AC) = ${3 * t} + ${surd(t, 1, 3)}$ cm.`]),
    ),
    verify: () => near(dist([0, 0], E), side) && near(dist([0, 0], F), side) && near(dist(E, F), side)
      && near(E[1], 3 * t - t * Math.sqrt(3)) && near(E[0], 3 * t + t * Math.sqrt(3)) && near(polyArea([[0, 0], E, F]), 6 * t * t * Math.sqrt(3)),
    fig: draw({ A: [0, 0], B: [a, 0], C: [0, a], E, F }, { s: 'A-B-C-A A-E A-F', ra: ['BAC'] }),
  }
}

/** p. 105–106, ex. 66, 69, 81 and test 3 ex. 4: a trapezoid from its four sides */
export function generalTrapezoid(rng: Rng): Made {
  const t = heronTrap(rng), style = int(rng, 0, 2)
  const { B, b, h, x, l, m, pts } = t
  const BD2 = (B - x) ** 2 + h * h, AC2 = (x + b) ** 2 + h * h, diff = B - b
  const P = meet(pts.A, pts.D, pts.B, pts.C)
  const data = `Trapezul $ABCD$ are $AB \\parallel CD$, $AB = ${B}$ cm, $CD = ${b}$ cm, $AD = ${l}$ cm și $BC = ${m}$ cm`
  const ask = [
    'aria trapezului și lungimile diagonalelor $AC$ și $BD$',
    'aria trapezului, lungimea diagonalei $BD$ și distanța de la $D$ la latura $BC$',
    'distanțele de la punctul $M$ la cele două baze și aria triunghiului $MCD$, unde $AD \\cap BC = \\{M\\}$',
  ][style]
  const area = `Aria este $\\frac{(${B} + ${b}) \\cdot ${h}}{2} = ${num((B + b) * h, 2)}$ cm$^2$.`
  const BD = `Fie $DG \\perp AB$: $AG = ${x}$ cm (aceeași poziție a picioarelor înălțimii), deci $BD^2 = (${B} - ${x})^2 + ${h}^2 = ${BD2}$ și $BD = ${root(BD2)}$ cm.`
  return {
    text: `${data}. Calculați ${ask}.`,
    solution: lines(
      ...heightSteps(t),
      ...(style === 0
        ? [area, BD, `Analog $AC^2 = (${x} + ${b})^2 + ${h}^2 = ${AC2}$, deci $AC = ${root(AC2)}$ cm.`]
        : style === 1
          ? [area, BD, `Aria triunghiului $BCD$ este $\\frac{${b} \\cdot ${h}}{2} = \\frac{${m} \\cdot d}{2}$, deci distanța de la $D$ la $BC$ este $d = ${num(b * h, m)}$ cm.`]
          : [`$\\triangle MDC \\sim \\triangle MAB$, deci dacă $y$ este distanța de la $M$ la $CD$, atunci $\\frac{y}{y + ${h}} = \\frac{${b}}{${B}}$, de unde $y = ${num(h * b, diff)}$ cm și distanța de la $M$ la $AB$ este $${num(h * B, diff)}$ cm.`, `Aria triunghiului $MCD$ este $\\frac{${b} \\cdot y}{2} = ${num(b * b * h, 2 * diff)}$ cm$^2$.`]),
    ),
    verify: () => near(dist(pts.A, pts.D), l) && near(dist(pts.B, pts.C), m) && near(dist(pts.B, pts.D), Math.sqrt(BD2)) && near(dist(pts.A, pts.C), Math.sqrt(AC2))
      && near(lineDist(pts.D, pts.B, pts.C), (b * h) / m) && near(lineDist(P, pts.C, pts.D), (h * b) / diff) && near(lineDist(P, pts.A, pts.B), (h * B) / diff) && near(polyArea([pts.A, pts.B, pts.C, pts.D]), ((B + b) * h) / 2),
    fig: style === 2 ? trapFig({ ...pts, M: P }, { s: 'A-B-C-D-A D-M C-M' }) : trapFig(pts, { s: 'A-B-C-D-A B-D' }),
  }
}

/** p. 106, ex. 67 and p. 108, test 3 ex. 3: the right trapezoid with AC ⊥ BC, all the elements */
export function rightTrapezoidFull(rng: Rng): Made {
  const good = TRIPLES.flatMap(([a, b, c]) => [[a, b, c], [b, a, c]]).flatMap(([h, e, c]) => [1, 2].map((k) => [k * h, k * e, k * c]))
    .filter(([h, e]) => (h * h) % e === 0 && (h * h) / e <= 60 && h <= 60)
  const [h, e, c] = pick(rng, good)
  const d = (h * h) / e, AB = d + e, AC = Math.sqrt(h * h + d * d), AC2 = h * h + d * d
  const pts: Pts = { A: [0, 0], B: [AB, 0], C: [d, h], D: [0, h] }
  const M = meet(pts.A, pts.D, pts.B, pts.C)
  const fig = draw({ ...pts, M }, { s: 'A-B-C-D-A A-C D-M C-M', ra: ['DAB', 'CDA'] })
  if (rng() < 0.5) {
    const [num_, den] = [d * d, AB * AB - d * d], g = gcd(num_, den)
    return {
      text: `Se consideră trapezul dreptunghic $ABCD$ cu $\\angle A = \\angle D = 90^\\circ$, $AB \\parallel CD$, $AD = ${h}$ cm, $CD = ${d}$ cm și $BC = ${c}$ cm. Calculați perimetrul și aria trapezului, arătați că $ABC$ este dreptunghic și determinați raportul dintre aria triunghiului $MDC$ și aria trapezului, unde $AD \\cap BC = \\{M\\}$.`,
      solution: lines(
        `Fie $CE \\perp AB$: $EB^2 = BC^2 - CE^2 = ${c * c} - ${h * h} = ${e * e}$, $EB = ${e}$ cm, deci $AB = ${AB}$ cm.`,
        `$P = ${AB} + ${c} + ${d} + ${h} = ${AB + c + d + h}$ cm, iar aria este $\\frac{(${AB} + ${d}) \\cdot ${h}}{2} = ${num((AB + d) * h, 2)}$ cm$^2$.`,
        `$AC^2 = ${h * h} + ${d * d} = ${AC2}$ și $AC^2 + BC^2 = ${AC2 + c * c} = AB^2$, deci $\\angle ACB = 90^\\circ$.`,
        `$\\triangle MDC \\sim \\triangle MAB$ cu raportul $\\frac{${d}}{${AB}}$, deci $\\frac{\\mathcal{A}_{MDC}}{\\mathcal{A}_{MAB}} = \\frac{${d * d}}{${AB * AB}}$ și $\\frac{\\mathcal{A}_{MDC}}{\\mathcal{A}_{ABCD}} = \\frac{${d * d}}{${AB * AB} - ${d * d}} = ${frac(num_ / g, den / g)}$.`,
      ),
      verify: () => Math.abs(dot(pts.C, pts.A, pts.B)) < 1e-6 * AB * AB && near(dist(pts.B, pts.C), c) && near(polyArea([M, pts.D, pts.C]) / polyArea([pts.A, pts.B, pts.C, pts.D]), num_ / den),
      fig,
    }
  }
  return {
    text: `În trapezul dreptunghic $ABCD$, $\\angle A = \\angle D = 90^\\circ$, $AB \\parallel CD$, se cunosc $AB = ${AB}$ cm, $BC = ${c}$ cm și $AC = ${root(AC2)}$ cm. Arătați că $AC \\perp BC$, apoi calculați lungimile laturilor $DC$ și $AD$ și distanța de la $D$ la dreapta $AC$.`,
    solution: lines(
      `$AC^2 + BC^2 = ${AC2} + ${c * c} = ${AB * AB} = AB^2$, deci, din reciproca teoremei lui Pitagora, $AC \\perp BC$.`,
      `Fie $CE \\perp AB$: din teorema catetei în $\\triangle ACB$, $BC^2 = BE \\cdot AB$, deci $BE = ${e}$ cm și $DC = AE = ${AB} - ${e} = ${d}$ cm.`,
      `$AD^2 = AC^2 - DC^2 = ${AC2} - ${d * d} = ${h * h}$, deci $AD = ${h}$ cm.`,
      `Distanța de la $D$ la $AC$ este $\\frac{AD \\cdot DC}{AC} = ${rq((h * d) ** 2, AC2)}$ cm.`,
    ),
    verify: () => near(dist(pts.A, pts.C), Math.sqrt(AC2)) && Math.abs(dot(pts.C, pts.A, pts.B)) < 1e-6 * AB * AB && near(lineDist(pts.D, pts.A, pts.C), (h * d) / AC),
    fig,
  }
}

/** p. 106, ex. 70: the parallelogram with BD ⊥ BC */
export function parallelogramPerpDiagonal(rng: Rng): Made {
  const a = int(rng, 2, 30), r3 = Math.sqrt(3)
  const pts: Pts = { B: [0, 0], C: [a, 0], D: [0, a * r3], A: [-a, a * r3] }
  const O = meet(pts.A, pts.C, pts.B, pts.D)
  return {
    text: `Se dă paralelogramul $ABCD$ cu $BD \\perp BC$, $\\angle BDC = \\frac{\\angle BCD}{2}$ și $AC = ${surd(a, 1, 7)}$ cm. Calculați perimetrul, aria paralelogramului, lungimea diagonalei $BD$ și ce procent din aria paralelogramului reprezintă aria triunghiului $AOB$, unde $AC \\cap BD = \\{O\\}$.`,
    solution: lines(
      `În $\\triangle BCD$, dreptunghic în $B$: $\\angle BCD + \\angle BDC = 90^\\circ$, deci $\\angle BCD = 60^\\circ$ și $\\angle BDC = 30^\\circ$. Notăm $BC = x$: $CD = 2x$ și $BD = x\\sqrt{3}$.`,
      `$OB = \\frac{x\\sqrt{3}}{2}$ și, în $\\triangle OBC$, $OC^2 = x^2 + \\frac{3x^2}{4} = \\frac{7x^2}{4}$, deci $AC = x\\sqrt{7}$ și $x = ${a}$.`,
      `$BC = ${a}$ cm, $CD = ${2 * a}$ cm, $BD = ${surd(a, 1, 3)}$ cm, $P = ${6 * a}$ cm, iar aria este $BC \\cdot BD = ${surd(a * a, 1, 3)}$ cm$^2$.`,
      `Diagonalele împart paralelogramul în patru triunghiuri de arii egale, deci $\\mathcal{A}_{AOB}$ reprezintă $25\\%$ din arie.`,
    ),
    verify: () => near(dist(pts.A, pts.C), a * Math.sqrt(7)) && near(angleAt(pts.D, pts.B, pts.C), 30) && near(polyArea([pts.A, pts.B, pts.C, pts.D]), a * a * r3) && near(polyArea([pts.A, O, pts.B]) / polyArea([pts.A, pts.B, pts.C, pts.D]), 0.25) && near(dist(pts.A, pts.B), 2 * a),
    fig: draw({ ...pts, O }, { s: 'A-B-C-D-A A-C B-D', ra: ['DBC'] }),
  }
}

/** p. 106, ex. 72 and p. 108, test 2 ex. 3 a) and c) (its b) is about the legs' meeting point: `generalTrapezoid`): the isosceles trapezoid, its diagonals and the point where they meet */
export function isoscelesTrapezoidDiagonals(rng: Rng): Made {
  const [y, h, l] = tripleAny(rng, 30), b = int(rng, 3, 30), B = b + 2 * y
  const pts = isoTrap(B, b, h)
  const O = meet(pts.A, pts.C, pts.B, pts.D)
  const half = (B + b) / 2, AC2 = half * half + h * h, style = int(rng, 0, 1)
  const AC = `$AC^2 = \\left(\\frac{AB + CD}{2}\\right)^2 + CE^2 = ${num((B + b) ** 2 + 4 * h * h, 4)}$, deci $AC = BD = ${rq((B + b) ** 2 + 4 * h * h, 4)}$ cm.`
  const height = `Fie $CE \\perp AB$: $EB = \\frac{AB - CD}{2} = ${y}$ cm și $BC^2 = EB^2 + CE^2$.`
  const data = `Trapezul isoscel $ABCD$ are bazele $AB = ${B}$ cm și $CD = ${b}$ cm, iar ${style === 0 ? `înălțimea de $${h}$ cm` : `laturile neparalele de $${l}$ cm`}. $O$ este punctul de intersecție a diagonalelor`
  return {
    text: style === 0
      ? `${data}. Calculați aria și perimetrul trapezului, ariile triunghiurilor $AOB$ și $COD$ și distanța de la $C$ la dreapta $AD$.`
      : `${data}. Calculați înălțimea și lungimea diagonalelor, distanțele de la $O$ la baze și distanța de la $A$ la dreapta $BD$.`,
    solution: lines(
      height,
      ...(style === 0
        ? [
          `$BC^2 = ${y * y} + ${h * h}$, deci $BC = ${l}$ cm, $P = ${B + b + 2 * l}$ cm, iar aria este $\\frac{(${B} + ${b}) \\cdot ${h}}{2} = ${num((B + b) * h, 2)}$ cm$^2$.`,
          `$\\triangle AOB \\sim \\triangle COD$, deci distanțele de la $O$ la baze sunt $${num(h * B, B + b)}$ cm și $${num(h * b, B + b)}$ cm, iar ariile sunt $\\mathcal{A}_{AOB} = ${num(h * B * B, 2 * (B + b))}$ cm$^2$ și $\\mathcal{A}_{COD} = ${num(h * b * b, 2 * (B + b))}$ cm$^2$.`,
          `$\\mathcal{A}_{ACD} = \\frac{${b} \\cdot ${h}}{2} = \\frac{AD \\cdot d}{2}$, deci $d(C, AD) = ${num(b * h, l)}$ cm.`,
        ]
        : [
          `$CE^2 = ${l * l} - ${y * y} = ${h * h}$, deci înălțimea este de $${h}$ cm.`,
          AC,
          `$\\triangle AOB \\sim \\triangle COD$, deci distanțele de la $O$ la baze sunt $${num(h * B, B + b)}$ cm și $${num(h * b, B + b)}$ cm.`,
          `$\\mathcal{A}_{ABD} = \\frac{AB \\cdot ${h}}{2} = \\frac{BD \\cdot d}{2}$, deci $d(A, BD) = ${rq(4 * (B * h) ** 2, (B + b) ** 2 + 4 * h * h)}$ cm.`,
        ]),
    ),
    verify: () => near(dist(pts.B, pts.C), l) && near(dist(pts.A, pts.C), Math.sqrt(AC2)) && near(lineDist(O, pts.A, pts.B), (h * B) / (B + b))
      && near(polyArea([pts.A, O, pts.B]), (h * B * B) / (2 * (B + b))) && near(lineDist(pts.C, pts.A, pts.D), (b * h) / l) && near(lineDist(pts.A, pts.B, pts.D), (B * h) / Math.sqrt(AC2)),
    fig: draw({ ...pts, O }, { s: 'A-B-C-D-A A-C B-D' }),
  }
}

/** p. 106, ex. 73: the right trapezoid with perpendicular diagonals, from its area and the ratio of the bases */
export function rightTrapezoidRatio(rng: Rng): Made {
  const k = pick(rng, [4, 9]), t = int(rng, 1, k === 4 ? 8 : 3), x = k === 4 ? 3 * t : 8 * t
  const r = k === 4 ? 2 : 3, h = r * x, AB = k * x, area = ((k + 1) * r * x * x) / 2
  const up = h / (k - 1), down = k * up
  const pts: Pts = { A: [0, 0], B: [AB, 0], C: [x, h], D: [0, h] }
  const P = meet(pts.A, pts.D, pts.B, pts.C)
  return {
    text: `În trapezul dreptunghic $ABCD$, $\\angle A = \\angle D = 90^\\circ$, $AB \\parallel CD$, diagonalele $AC$ și $BD$ sunt perpendiculare, $\\frac{CD}{AB} = \\frac{1}{${k}}$, iar aria trapezului este de $${area}$ cm$^2$. Calculați lungimile bazelor, înălțimea și distanțele de la punctul $P$ la cele două baze, unde $AD \\cap BC = \\{P\\}$.`,
    solution: lines(
      `Notăm $CD = x$, $AB = ${k}x$. Din $AC \\perp BD$ rezultă $AD^2 = AB \\cdot CD = ${k}x^2$, deci $AD = ${r}x$.`,
      `Aria: $\\frac{(x + ${k}x) \\cdot ${r}x}{2} = ${area}$, deci $x^2 = ${x * x}$ și $x = ${x}$. Deci $CD = ${x}$ cm, $AB = ${AB}$ cm, $AD = ${h}$ cm.`,
      `$\\triangle PDC \\sim \\triangle PAB$: $\\frac{PD}{PD + ${h}} = \\frac{1}{${k}}$, deci $PD = ${up}$ cm și $PA = ${down}$ cm.`,
    ),
    verify: () => Math.abs(dot(meet(pts.A, pts.C, pts.B, pts.D), pts.A, pts.B)) < 1e-6 * AB * AB && near(polyArea([pts.A, pts.B, pts.C, pts.D]), area) && near(dist(P, pts.D), up) && near(dist(P, pts.A), down),
    fig: draw({ ...pts, P }, { s: 'A-B-C-D-A A-C B-D D-P C-P', ra: ['DAB', 'CDA'] }),
  }
}

/** p. 106, ex. 74: the length of a median, with the Pythagorean theorem */
export function medianLength(rng: Rng): Made {
  const t = pick(rng, HERON.filter((t) => t.x + t.y <= 50))
  const a = t.x + t.y, c = t.l, b = t.m
  const A: Pt = [t.x, t.h], B: Pt = [0, 0], C: Pt = [a, 0], E = mid(A, C)
  const n = (a + t.x) ** 2 + t.h * t.h
  return {
    text: `În triunghiul $ABC$, $AB = ${c}$ cm, $BC = ${a}$ cm și $AC = ${b}$ cm, punctul $E$ este mijlocul laturii $AC$. Calculați lungimea medianei $BE$.`,
    solution: lines(
      `Fie $AD \\perp BC$. Notăm $BD = t$: $${c * c} - t^2 = ${b * b} - (${a} - t)^2$, deci $t = ${t.x}$ și $AD^2 = ${c * c - t.x * t.x}$, $AD = ${t.h}$ cm.`,
      `Fie $EF \\perp BC$: $EF$ este linie mijlocie în $\\triangle ADC$, deci $EF = \\frac{AD}{2} = ${num(t.h, 2)}$ cm și $F$ este mijlocul lui $DC$: $BF = ${t.x} + \\frac{${a - t.x}}{2} = ${num(a + t.x, 2)}$ cm.`,
      `$BE^2 = BF^2 + EF^2 = ${num(n, 4)}$, deci $BE = ${rq(n, 4)}$ cm.`,
    ),
    verify: () => near(dist(A, B), c) && near(dist(A, C), b) && near(dist(B, E), Math.sqrt(n / 4)) && near(dist(B, E) ** 2, (a * a + c * c) / 2 - (b * b) / 4),
    fig: draw({ A, B, C, E }, { s: 'A-B-C-A B-E' }),
  }
}

/** p. 106, ex. 75: the isosceles trapezoid circumscribed about a circle */
export function tangentialTrapezoid(rng: Rng): Made {
  let p = 0, q = 0
  do [p, q] = [int(rng, 1, 6), int(rng, 2, 9)]; while (q <= p || gcd(p, q) !== 1)
  const k = q <= 5 ? int(rng, 1, 2) : 1
  const b = 2 * p * p * k, B = 2 * q * q * k, leg = (b + B) / 2, h = 2 * p * q * k
  const pts = isoTrap(B, b, h), M = meet(pts.A, pts.D, pts.B, pts.C)
  const d2 = h * h + leg * leg
  return {
    text: `Trapezul isoscel $ABCD$ cu bazele $AB = ${B}$ cm și $CD = ${b}$ cm este circumscriptibil unui cerc (are suma bazelor egală cu suma laturilor neparalele). Calculați laturile neparalele, înălțimea, aria, lungimea diagonalelor, precum și perimetrul și aria triunghiului $MDC$, unde $AD \\cap BC = \\{M\\}$.`,
    solution: lines(
      `$AD + BC = AB + CD$ și $AD = BC$, deci $BC = \\frac{${B} + ${b}}{2} = ${leg}$ cm.`,
      `Fie $CE \\perp AB$: $EB = \\frac{AB - CD}{2} = ${(B - b) / 2}$ cm, deci $CE^2 = ${leg * leg} - ${((B - b) / 2) ** 2} = ${h * h}$, înălțimea fiind de $${h}$ cm. Aria: $\\frac{(${B} + ${b}) \\cdot ${h}}{2} = ${leg * h}$ cm$^2$.`,
      `$AE = ${leg}$ cm, deci $AC^2 = AE^2 + CE^2 = ${d2}$ și $AC = BD = ${root(d2)}$ cm.`,
      `$\\triangle MDC \\sim \\triangle MAB$ cu raportul $\\frac{CD}{AB} = \\frac{${b}}{${B}}$: $MD = ${num(leg * b, B - b)}$ cm, deci $P_{MDC} = ${b} + 2 \\cdot MD = ${num(b * (B - b) + 2 * leg * b, B - b)}$ cm, iar aria este $${num(b * b * h, 2 * (B - b))}$ cm$^2$.`,
    ),
    verify: () => near(dist(pts.B, pts.C), leg) && near(dist(pts.A, pts.C), Math.sqrt(d2)) && near(dist(M, pts.D), (leg * b) / (B - b)) && near(polyArea([M, pts.D, pts.C]), (b * b * h) / (2 * (B - b))) && near(polyArea([pts.A, pts.B, pts.C, pts.D]), leg * h),
    fig: draw({ ...pts, M }, { s: 'A-B-C-D-A D-M C-M', c: [{ at: [B / 2, h / 2], r: h / 2 }] }),
  }
}

/** [s − a, s − b, s − c, r]: triangles with whole tangent lengths and inradius */
const INCIRCLE: [number, number, number, number][] = (() => {
  const out: [number, number, number, number][] = []
  for (let x = 2; x <= 30; x++) for (let y = 2; y <= 30; y++) for (let z = 2; z <= 40; z++) {
    const r2 = (x * y * z) / (x + y + z)
    if (Number.isInteger(r2) && isSq(r2) && r2 <= 225 && !(x === y && y === z)) out.push([x, y, z, Math.sqrt(r2)])
  }
  return out
})()

/** p. 106, ex. 76: the incircle, its tangent points and the distances from the incentre to the vertices */
export function incircleTriangle(rng: Rng): Made {
  const [x, y, z, r] = pick(rng, INCIRCLE)
  const c = x + y, a = y + z, b = x + z, s = x + y + z, area = r * s
  const cx = (c * c + b * b - a * a) / (2 * c)
  const A: Pt = [0, 0], B: Pt = [c, 0], C: Pt = [cx, (2 * area) / c], I: Pt = [x, r]
  return {
    text: `Laturile triunghiului $ABC$ sunt $AB = ${c}$ cm, $BC = ${a}$ cm și $AC = ${b}$ cm, iar aria lui este de $${area}$ cm$^2$. Cercul înscris, de centru $I$, atinge laturile $AB$, $BC$, $CA$ în $M$, $N$, $P$. Calculați raza cercului, lungimile segmentelor $AM$, $BN$, $CP$ și distanțele $IA$, $IB$, $IC$.`,
    solution: lines(
      `Semiperimetrul este $p = ${s}$ cm, iar aria este $p \\cdot r$, deci $r = \\frac{${area}}{${s}} = ${r}$ cm.`,
      `Tangentele duse dintr-un punct la cerc sunt egale: $AM = p - BC = ${x}$ cm, $BN = p - AC = ${y}$ cm, $CP = p - AB = ${z}$ cm.`,
      `$IM \\perp AB$, deci $IA^2 = AM^2 + r^2$: $IA = ${root(x * x + r * r)}$ cm, $IB = ${root(y * y + r * r)}$ cm, $IC = ${root(z * z + r * r)}$ cm.`,
    ),
    verify: () => near(dist(B, C), a) && near(dist(A, C), b) && near(polyArea([A, B, C]), area) && near(lineDist(I, B, C), r) && near(lineDist(I, A, C), r) && near(dist(I, C), Math.hypot(z, r)),
    fig: draw({ A, B, C, I, M: foot(I, A, B), N: foot(I, B, C), P: foot(I, A, C) }, { s: 'A-B-C-A I-M I-N I-P', dot: 'I', c: [{ at: 'I', r }], ra: ['IMB'] }),
  }
}

/** p. 106, ex. 77: the isosceles trapezoid with an angle of 45° */
export function isoscelesTrapezoidAngle(rng: Rng): Made {
  const h = int(rng, 3, 24), b = int(rng, 2, 30), B = b + 2 * h
  const pts = isoTrap(B, b, h), O = meet(pts.A, pts.C, pts.B, pts.D)
  const d2 = h * h + (b + h) ** 2
  return {
    text: `Trapezul isoscel $ABCD$ are $AD \\parallel BC$, $AD > BC$, $AD = ${B}$ cm, $BC = ${b}$ cm și $\\angle D = 45^\\circ$. Calculați perimetrul, aria trapezului, distanțele de la $O$ la baze și lungimea diagonalelor, unde $AC \\cap BD = \\{O\\}$.`,
    solution: lines(
      `Fie $CF \\perp AD$: $FD = \\frac{AD - BC}{2} = ${h}$ cm, iar $\\triangle CFD$ este dreptunghic isoscel: $CF = ${h}$ cm și $CD = AB = ${surd(h, 1, 2)}$ cm.`,
      `$P = ${total(exact(B + b, 1), exact(2 * h, 1, 2))}$ cm, iar aria este $\\frac{(${B} + ${b}) \\cdot ${h}}{2} = ${(b + h) * h}$ cm$^2$.`,
      `$\\triangle AOD \\sim \\triangle COB$, deci distanța de la $O$ la $AD$ este $${num(h * B, B + b)}$ cm, iar la $BC$ este $${num(h * b, B + b)}$ cm.`,
      `$AF = AD - FD = ${b + h}$ cm, deci $AC^2 = AF^2 + CF^2 = ${d2}$ și $AC = BD = ${root(d2)}$ cm.`,
    ),
    verify: () => near(angleAt(pts.B, pts.A, pts.C), 45) && near(dist(pts.B, pts.C), h * Math.SQRT2) && near(dist(pts.A, pts.C), Math.sqrt(d2)) && near(lineDist(O, pts.A, pts.B), (h * B) / (B + b)) && near(polyArea([pts.A, pts.B, pts.C, pts.D]), (b + h) * h),
    fig: draw({ A: pts.A, D: pts.B, C: pts.C, B: pts.D, O }, { s: 'A-D-C-B-A A-C B-D', ang: ['ADC'] }),
  }
}

/** p. 106, ex. 78: the trapezoid with AB = BC and the ratio in which the diagonals cut each other */
export function trapezoidDiagonalRatio(rng: Rng): Made {
  const [y, h, l] = tripleAny(rng, 30), CD = l + 2 * y, g = gcd(l, CD), p = l / g, q = CD / g
  const pts: Pts = { D: [0, 0], C: [CD, 0], B: [y + l, h], A: [y, h] }
  const O = meet(pts.A, pts.C, pts.B, pts.D)
  const BOC = (((CD * h) / 2) * p) / (p + q)
  return {
    text: `Trapezul isoscel $ABCD$ are $AB \\parallel CD$, $AB < CD$, $AB = BC = ${l}$ cm, iar diagonalele se intersectează în $O$, cu $\\frac{OB}{OD} = \\frac{${p}}{${q}}$. Calculați lungimea bazei $CD$, aria trapezului, aria triunghiului $BOC$ și distanța de la $O$ la latura $AD$.`,
    solution: lines(
      `$\\triangle AOB \\sim \\triangle COD$, deci $\\frac{AB}{CD} = \\frac{OB}{OD} = \\frac{${p}}{${q}}$, de unde $CD = ${CD}$ cm.`,
      `Fie $BE \\perp CD$: $EC = \\frac{CD - AB}{2} = ${y}$ cm și $BE^2 = ${l * l} - ${y * y} = ${h * h}$, $BE = ${h}$ cm. Aria trapezului este $\\frac{(${l} + ${CD}) \\cdot ${h}}{2} = ${(l + y) * h}$ cm$^2$.`,
      `$\\mathcal{A}_{BCD} = \\frac{${CD} \\cdot ${h}}{2}$ și $\\frac{BO}{BD} = \\frac{${p}}{${p + q}}$, deci $\\mathcal{A}_{BOC} = ${num(CD * h * p, 2 * (p + q))}$ cm$^2$.`,
      `Prin simetrie, $d(O, AD) = d(O, BC) = \\frac{2 \\cdot \\mathcal{A}_{BOC}}{BC} = ${num(CD * h * p, l * (p + q))}$ cm.`,
    ),
    verify: () => near(dist(pts.B, pts.C), l) && near(dist(O, pts.B) / dist(O, pts.D), p / q) && near(polyArea([pts.B, O, pts.C]), BOC) && near(lineDist(O, pts.A, pts.D), (2 * BOC) / l) && near(polyArea([pts.A, pts.B, pts.C, pts.D]), (l + y) * h),
    fig: draw({ ...pts, O }, { s: 'A-B-C-D-A A-C B-D' }),
  }
}

/** p. 107, ex. 80: the projections of two vertices of a rectangle on the diagonal */
export function rectangleProjections(rng: Rng): Made {
  const d = 2 * int(rng, 3, 25), m = rng() < 0.4 ? d / 2 : d - 2 * int(rng, 1, d / 2 - 1)
  const AE = (d - m) / 2, AB2 = d * AE, BC2 = d * d - AB2
  const AB = Math.sqrt(AB2), BC = Math.sqrt(BC2)
  const pts: Pts = { A: [0, 0], B: [AB, 0], C: [AB, BC], D: [0, BC] }
  const E = foot(pts.B, pts.A, pts.C), F = foot(pts.D, pts.A, pts.C)
  return {
    text: `Dreptunghiul $ABCD$ are diagonala $AC = ${d}$ cm. Se duc $BE \\perp AC$ și $DF \\perp AC$, cu $E, F \\in AC$, $E$ fiind mai aproape de $A$ decât $F$, iar $EF = ${m}$ cm. Determinați lungimile laturilor dreptunghiului.`,
    solution: lines(
      `Triunghiurile $ABE$ și $CDF$ sunt congruente, deci $AE = CF = \\frac{AC - EF}{2} = ${AE}$ cm.`,
      `În $\\triangle ABC$, dreptunghic în $B$, din teorema catetei: $AB^2 = AE \\cdot AC = ${AB2}$, deci $AB = ${root(AB2)}$ cm.`,
      `$BC^2 = AC^2 - AB^2 = ${d * d} - ${AB2} = ${BC2}$, deci $BC = ${root(BC2)}$ cm.`,
    ),
    verify: () => near(dist(pts.A, pts.C), d) && near(dist(E, F), m) && near(dist(pts.A, E), AE) && AE < d / 2,
    fig: draw({ ...pts, E, F }, { s: 'A-B-C-D-A A-C B-E D-F', ra: ['BEC', 'DFA'] }),
  }
}

// ═════════════════════════════ p. 108: recapitulation tests ═════════════════════════════

/** p. 108, test 2 ex. 2 and test 3 ex. 1: a right triangle whose sides are radicals */
export function radicalRightTriangle(rng: Rng): Made {
  const t = int(rng, 2, 12), u = pick(rng, [2, 3, 5]), v = pick(rng, [1, 7, 11].filter((v) => v !== u))
  const s1 = t * t * u, s2 = t * t * v, S = s1 + s2
  const B: Pt = [0, 0], A: Pt = [0, Math.sqrt(s1)], C: Pt = [Math.sqrt(s2), 0], D = foot(B, A, C)
  return {
    text: `În triunghiul $ABC$, $AB = ${root(s1)}$ cm, $AC = ${root(S)}$ cm și $BC = ${root(s2)}$ cm. Arătați că triunghiul este dreptunghic, precizați unghiul drept și, știind că $BD \\perp AC$, $D \\in AC$, calculați $BD$, $AD$ și $CD$.`,
    solution: lines(
      `$AB^2 + BC^2 = ${s1} + ${s2} = ${S} = AC^2$, deci, din reciproca teoremei lui Pitagora, $\\angle ABC = 90^\\circ$.`,
      `$BD = \\frac{AB \\cdot BC}{AC} = ${rq(s1 * s2, S)}$ cm.`,
      `Din teorema catetei, $AD = \\frac{AB^2}{AC} = ${rq(s1 * s1, S)}$ cm și $CD = \\frac{BC^2}{AC} = ${rq(s2 * s2, S)}$ cm.`,
    ),
    verify: () => near(dist(A, C), Math.sqrt(S)) && near(dist(B, D), Math.sqrt((s1 * s2) / S)) && near(dist(A, D), s1 / Math.sqrt(S)) && near(dist(C, D), s2 / Math.sqrt(S)),
    fig: draw({ B, A, C, D }, { s: 'A-B-C-A B-D', ra: ['ABC', 'BDC'] }),
  }
}

/** p. 110, test 1 III.2: two perpendicular medians */
export function perpendicularMedians(rng: Rng): Made {
  const [a, b, c] = tripleAny(rng, 25), k = int(rng, 1, 3)
  const G: Pt = [0, 0], B: Pt = [2 * k * a, 0], C: Pt = [0, 2 * k * b], A: Pt = [-2 * k * a, -2 * k * b]
  const AB2 = 4 * k * k * (4 * a * a + b * b), AC2 = 4 * k * k * (a * a + 4 * b * b)
  return {
    text: `Triunghiul $ABC$ are medianele $BB' = ${3 * k * a}$ cm și $CC' = ${3 * k * b}$ cm, iar $BC = ${2 * k * c}$ cm. Arătați că medianele $BB'$ și $CC'$ sunt perpendiculare, apoi calculați lungimea medianei $AA'$, lungimile laturilor $AB$ și $AC$ și perimetrul triunghiului.`,
    solution: lines(
      `Fie $G$ centrul de greutate: $BG = \\frac{2}{3}BB' = ${2 * k * a}$ cm și $CG = \\frac{2}{3}CC' = ${2 * k * b}$ cm.`,
      `$BG^2 + CG^2 = ${(2 * k * a) ** 2} + ${(2 * k * b) ** 2} = BC^2$, deci $\\angle BGC = 90^\\circ$.`,
      `$GA'$ este mediana corespunzătoare ipotenuzei: $GA' = \\frac{BC}{2} = ${k * c}$ cm, deci $AA' = 3 \\cdot GA' = ${3 * k * c}$ cm.`,
      `$BC'^2 = BG^2 + GC'^2 = ${(2 * k * a) ** 2} + ${(k * b) ** 2}$, deci $AB = 2 \\cdot BC' = ${root(AB2)}$ cm; analog $AC = ${root(AC2)}$ cm.`,
      `$P = ${total(exact(2 * k * c, 1), ex(AB2), ex(AC2))}$ cm.`,
    ),
    verify: () => near(dist(B, mid(A, C)), 3 * k * a) && near(dist(C, mid(A, B)), 3 * k * b) && near(dist(B, C), 2 * k * c) && near(dist(A, mid(B, C)), 3 * k * c) && near(dist(A, B), Math.sqrt(AB2)) && near(dist(A, C), Math.sqrt(AC2)) && near(dot(G, B, C), 0),
    fig: draw({ A, B, C, "B'": mid(A, C), "C'": mid(A, B), "A'": mid(B, C), G }, { s: "A-B-C-A B-B' C-C' A-A'", dot: 'G' }),
  }
}

/** p. 112, test 2 III.2: the right angle from the altitude and its segments */
export function angleFromAltitude(rng: Rng): Made {
  let p = 0, q = 0
  do [p, q] = [int(rng, 1, 5), int(rng, 1, 7)]; while (gcd(p, q) !== 1 || p >= q)
  const k = int(rng, 1, q <= 4 ? 8 : 4), BD = p * p * k, CD = q * q * k, AD = p * q * k
  const A: Pt = [BD, AD], B: Pt = [0, 0], C: Pt = [BD + CD, 0]
  return {
    text: `În triunghiul $ABC$, $AD \\perp BC$, $D \\in BC$ ($D$ între $B$ și $C$), $AD = ${AD}$ cm, $BD = ${BD}$ cm și $BC = ${BD + CD}$ cm. Determinați măsura unghiului $BAC$ și lungimile laturilor $AB$ și $AC$.`,
    solution: lines(
      `$CD = BC - BD = ${CD}$ cm. $AB^2 = AD^2 + BD^2 = ${AD * AD + BD * BD}$ și $AC^2 = AD^2 + CD^2 = ${AD * AD + CD * CD}$.`,
      `$AB^2 + AC^2 = ${2 * AD * AD + BD * BD + CD * CD} = ${(BD + CD) ** 2} = BC^2$, deci $\\angle BAC = 90^\\circ$.`,
      `$AB = ${root(AD * AD + BD * BD)}$ cm și $AC = ${root(AD * AD + CD * CD)}$ cm.`,
    ),
    verify: () => near(angleAt(A, B, C), 90) && near(dist(A, B), Math.sqrt(AD * AD + BD * BD)) && near(lineDist(A, B, C), AD),
    fig: draw({ A, B, C, D: [BD, 0] }, { s: 'A-B-C-A A-D', ra: ['ADC'] }),
  }
}

// ═════════════════════════════ p. 109–112: self-evaluation tests, the short items ═════════════════════════════

/** an item of a self-evaluation test: question, answer with its justification, independent check */
type Item = { q: string; a: string; ok: () => boolean }

const ITEMS: ((rng: Rng) => Item)[] = [
  (rng) => {
    const [a, b, c] = tripleAny(rng, 80)
    return { q: `Într-un triunghi dreptunghic cu catetele de $${a}$ cm și $${b}$ cm, ipotenuza are lungimea de ... cm.`, a: `ipotenuza este $\\sqrt{${a * a} + ${b * b}} = ${c}$ cm`, ok: () => near(Math.hypot(a, b), c) }
  },
  (rng) => {
    const l = 2 * int(rng, 3, 30)
    return { q: `Într-un triunghi dreptunghic isoscel cu catetele de $${l}$ cm, înălțimea corespunzătoare ipotenuzei are lungimea de ... cm.`, a: `înălțimea este jumătate din ipotenuza $${surd(l, 1, 2)}$, adică $${surd(l / 2, 1, 2)}$ cm`, ok: () => near(lineDist([0, 0], [l, 0], [0, l]), (l / 2) * Math.SQRT2) }
  },
  (rng) => {
    const [a, b, c] = tripleAny(rng, 40)
    return { q: `Un romb are diagonalele de $${2 * a}$ cm și $${2 * b}$ cm. Distanța dintre două laturi opuse este de ... cm.`, a: `latura este $${c}$ cm, aria $\\frac{${2 * a} \\cdot ${2 * b}}{2} = ${2 * a * b}$ cm$^2$, deci distanța este $\\frac{${2 * a * b}}{${c}} = ${num(2 * a * b, c)}$ cm`, ok: () => near(lineDist([a, 0], [0, -b], [-a, 0]), (2 * a * b) / c) }
  },
  (rng) => {
    const [x, h, l] = tripleAny(rng, 60)
    return { q: `Într-un triunghi isoscel cu laturile de $${l}$ cm, $${l}$ cm și $${2 * x}$ cm, înălțimea corespunzătoare bazei are lungimea de ... cm.`, a: `înălțimea este $\\sqrt{${l * l} - ${x * x}} = ${h}$ cm`, ok: () => near(Math.hypot(x, h), l) }
  },
  (rng) => {
    const [a, b, c] = tripleAny(rng, 80)
    return { q: `În dreptunghiul $ABCD$, $AB = ${a}$ cm și $BD = ${c}$ cm. Distanța de la $A$ la dreapta $BD$ este de ... cm.`, a: `$AD = ${b}$ cm, deci distanța este $\\frac{${a} \\cdot ${b}}{${c}} = ${num(a * b, c)}$ cm`, ok: () => near(lineDist([0, 0], [a, 0], [0, b]), (a * b) / c) }
  },
  (rng) => {
    const l = int(rng, 3, 40)
    return { q: `Un pătrat cu perimetrul de $${4 * l}$ cm are diagonala de ... cm.`, a: `latura este $${l}$ cm, deci diagonala este $${surd(l, 1, 2)}$ cm`, ok: () => near(Math.hypot(l, l), l * Math.SQRT2) }
  },
  (rng) => {
    const t = int(rng, 2, 30), m = 2 * t
    return { q: `În triunghiul dreptunghic $ABC$, $\\angle A = 90^\\circ$, mediana $AM = ${m}$ cm și $\\angle C = 30^\\circ$. Înălțimea $AD$ are lungimea de ... cm.`, a: `$BC = 2 \\cdot AM = ${2 * m}$ cm, $AB = ${m}$ cm, $\\angle BAD = 30^\\circ$, deci $AD = ${surd(t, 1, 3)}$ cm`, ok: () => near(lineDist([0, 0], [m, 0], [0, m * Math.sqrt(3)]), t * Math.sqrt(3)) }
  },
  (rng) => {
    const c = 2 * int(rng, 3, 30)
    return { q: `În triunghiul $ABC$, $\\angle A = 90^\\circ$, $AB = ${c}$ cm și $\\angle B = 30^\\circ$... Ipotenuza este $BC = ${surd(2 * c, 3, 3)}$ cm. Perimetrul triunghiului este de ... cm.`.replace('... Ipotenuza', '. Ipotenuza'), a: `$AC = \\frac{BC}{2} = ${surd(c, 3, 3)}$ cm, deci $P = ${total(exact(c, 1), exact(c, 1, 3))}$ cm`, ok: () => near(c + (c / Math.sqrt(3)) * 3, c + c * Math.sqrt(3)) }
  },
  (rng) => {
    const t = int(rng, 2, 30), d = 2 * t
    return { q: `Un dreptunghi are diagonalele de $${d}$ cm, iar unghiul dintre ele de $60^\\circ$. Perimetrul dreptunghiului este de ... cm.`, a: `un triunghi format de diagonale este echilateral, deci o latură este $${t}$ cm, cealaltă $${surd(t, 1, 3)}$ cm și $P = ${total(exact(2 * t, 1), exact(2 * t, 1, 3))}$ cm`, ok: () => near(Math.hypot(t, t * Math.sqrt(3)), d) }
  },
  (rng) => {
    const t = int(rng, 1, 14), AC = 3 * t
    return { q: `În triunghiul dreptunghic $ABC$, $\\angle A = 90^\\circ$, $AB < AC$, unghiul dintre înălțimea din $A$ și mediana din $A$ este de $30^\\circ$, iar $AC = ${AC}$ cm. Perimetrul triunghiului este de ... cm.`, a: `$\\angle B = 60^\\circ$, deci $AB = ${surd(t, 1, 3)}$ cm, $BC = ${surd(2 * t, 1, 3)}$ cm și $P = ${total(exact(AC, 1), exact(AC, 1, 3))}$ cm`, ok: () => near(AC + AC / Math.sqrt(3) + (2 * AC) / Math.sqrt(3), AC + AC * Math.sqrt(3)) }
  },
  (rng) => {
    const t = int(rng, 1, 15), AD = 2 * t * 6
    const BC = 2 * AD
    return { q: `Într-un triunghi dreptunghic, raportul catetelor este $\\frac{3}{4}$, iar perimetrul este de $${12 * t * 5}$ cm. Înălțimea corespunzătoare ipotenuzei are lungimea de ... cm.`, a: `catetele sunt $${15 * t}$ cm și $${20 * t}$ cm, ipotenuza $${25 * t}$ cm, deci înălțimea este $${12 * t}$ cm`, ok: () => BC > 0 && 15 * t + 20 * t + 25 * t === 60 * t && near(lineDist([0, 0], [15 * t, 0], [0, 20 * t]), 12 * t) }
  },
]

/** p. 109–112, self-evaluation tests, subjects I and II: three short items at once */
export function selfTestShort(rng: Rng): Made {
  const left = [...ITEMS]
  const items: Item[] = []
  while (items.length < 3) items.push(left.splice(int(rng, 0, left.length - 1), 1)[0](rng))
  return {
    text: `Completați spațiile punctate. ${items.map((it, i) => `${'abc'[i]}) ${it.q}`).join(' ')}`,
    solution: lines(...items.map((it, i) => `${'abc'[i]}) ${it.a}.`)),
    verify: () => items.every((it) => it.ok()),
    noFig: true,
  }
}

// ═════════════════════════════ p. 107: applied problems ═════════════════════════════

/** p. 107, problem 1: trees on the sides of a right triangle */
export function fenceTrees(rng: Rng): Made {
  const [a, b, c] = tripleAny(rng, 60), k = int(rng, 1, 3), step = pick(rng, [2, 3, 4])
  const A = a * k * step, B = b * k * step, C = c * k * step, P = A + B + C
  return {
    text: `Un teren are forma unui triunghi dreptunghic cu catetele de $${A}$ m și $${B}$ m. Pe marginea terenului se plantează pomi din $${step}$ în $${step}$ metri, câte unul și în fiecare colț. Câți pomi sunt necesari?`,
    solution: lines(
      `Ipotenuza: $\\sqrt{${A}^2 + ${B}^2} = ${C}$ m.`,
      `Perimetrul este $${A} + ${B} + ${C} = ${P}$ m, iar pe un contur închis numărul de pomi este $${P} : ${step} = ${P / step}$.`,
    ),
    verify: () => near(Math.hypot(A, B), C) && P / step === (a + b + c) * k && A % step === 0 && B % step === 0,
    fig: rightFig(a, b),
  }
}

/** p. 107, problem 2: a path round two sides of a field and the shortcut along the diagonal */
export function fieldDiagonal(rng: Rng): Made {
  const [a, b, c] = tripleAny(rng, 60), k = int(rng, 2, 6)
  const x = a * k, y = b * k, d = c * k
  const name = pick(rng, ['Ana', 'Mihai', 'Ioana', 'Andrei', 'Maria'])
  return {
    text: `Terenul de sport al unei școli are forma unui dreptunghi $ABCD$ cu $AB = ${x}$ m și $BC = ${y}$ m. ${name} merge din $A$ în $C$ pe marginea terenului, prin $B$, iar un coleg merge direct pe diagonală. Cu câți metri este mai scurt drumul colegului?`,
    solution: lines(
      `Diagonala: $AC^2 = ${x * x} + ${y * y} = ${d * d}$, deci $AC = ${d}$ m.`,
      `Drumul prin $B$ are $${x} + ${y} = ${x + y}$ m, deci diferența este $${x + y} - ${d} = ${x + y - d}$ m.`,
    ),
    verify: () => near(Math.hypot(x, y), d) && x + y - d > 0,
    fig: draw({ A: [0, 0], B: [a, 0], C: [a, b], D: [0, b] }, { s: 'A-B-C-D-A A-C' }),
  }
}

/** p. 107, problem 4: the ladder against a wall */
export function ladderProblem(rng: Rng): Made {
  const [a, b, c] = tripleAny(rng, 40), k = pick(rng, [0.3, 0.5, 0.6, 0.9, 1].filter((k) => c * k <= 12 && c * k >= 2).concat(c > 40 ? [0.1] : []))
  if (!k) return ladderProblem(rng)
  const x = Math.round(a * k * 10) / 10, y = Math.round(b * k * 10) / 10, z = Math.round(c * k * 10) / 10
  const askLadder = rng() < 0.6
  const s = (n: number) => String(n).replace('.', '{,}')
  return {
    text: askLadder
      ? `O scară trebuie să ajungă până la o fereastră aflată la înălțimea de $${s(y)}$ m. Baza scării este sprijinită pe sol la $${s(x)}$ m de perete. Ce lungime are scara?`
      : `O scară de $${s(z)}$ m este sprijinită de un perete vertical, cu baza la $${s(x)}$ m de perete. La ce înălțime ajunge vârful scării?`,
    solution: lines(
      `Peretele, solul și scara formează un triunghi dreptunghic, cu scara ca ipotenuză.`,
      askLadder
        ? `Lungimea scării este $\\sqrt{${s(x)}^2 + ${s(y)}^2} = ${s(z)}$ m.`
        : `Înălțimea este $\\sqrt{${s(z)}^2 - ${s(x)}^2} = ${s(y)}$ m.`,
    ),
    verify: () => near(Math.hypot(x, y), z),
    fig: draw({ P: [0, 0], S: [a, 0], F: [0, b] }, { s: 'P-S-F-P', ra: ['SPF'] }),
  }
}

/** p. 107, problem 5: the rhombus of the midpoints inside a rectangle */
export function rhombusInRectangle(rng: Rng): Made {
  const [a, b, c] = tripleAny(rng, 50), k = 4 * int(rng, 1, 3)
  const x = a * k, y = b * k, d = c * k
  const M: Pt = [x / 2, 0], N: Pt = [x, y / 2], P: Pt = [x / 2, y], Q: Pt = [0, y / 2], O: Pt = [x / 2, y / 2]
  const small = [mid(M, O), mid(N, O), mid(P, O), mid(Q, O)]
  const names = { A: [0, 0], B: [x, 0], C: [x, y], D: [0, y], M, N, P, Q, O, E: small[0], F: small[1], G: small[2], H: small[3] } as Pts
  const [n, m] = [d, 2 * (x + y)], g = gcd(n, m)
  return {
    text: `Dreptunghiul $ABCD$ are $AB = ${x}$ cm și $BC = ${y}$ cm. $M$, $N$, $P$, $Q$ sunt mijloacele laturilor $AB$, $BC$, $CD$, $DA$, iar $E$, $F$, $G$, $H$ sunt mijloacele segmentelor $MO$, $NO$, $PO$, $QO$, unde $O$ este centrul dreptunghiului. Calculați perimetrul patrulaterului $EFGH$ și raportul dintre acesta și perimetrul dreptunghiului.`,
    solution: lines(
      `Diagonala dreptunghiului: $AC = \\sqrt{${x}^2 + ${y}^2} = ${d}$ cm.`,
      `$MN$ este linie mijlocie în $\\triangle ABC$, deci $MNPQ$ este romb cu latura $\\frac{AC}{2} = ${d / 2}$ cm.`,
      `$EF$ este linie mijlocie în $\\triangle OMN$, deci $EF = \\frac{MN}{2} = ${d / 4}$ cm și $P_{EFGH} = ${d}$ cm.`,
      `$\\frac{P_{EFGH}}{P_{ABCD}} = \\frac{${d}}{${m}} = ${frac(n / g, m / g)}$.`,
    ),
    verify: () => near(perimeter(small), d) && near(perimeter(small) / perimeter([[0, 0], [x, 0], [x, y], [0, y]]), n / m),
    fig: draw(names, { s: 'A-B-C-D-A M-N-P-Q-M E-F-G-H-E M-P Q-N', dot: 'O' }),
  }
}

// ═════════════════════════════ the kinds ═════════════════════════════

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-ab-pythagoras', label: 'Teorema lui Pitagora (Mate 2000+)', topic: 'Geometrie', joins: 'vii-pythagoras-book',
    forms: {
      1: [isoscelesRightTable, altitudeTable, rightOrNot, rightOrNotRadicals, equilateralSideFromHeight, squareFromDiagonal, rectangleDiagonalsSixty,
        isoscelesAllHeights, rectanglePerimeterDiagonal, rhombusSide, specialAngleAltitude, midpointEquilateral, medianEquilateral, segmentsRelation],
      2: [legRatioTriangle, legRatioPerimeter, rightCheckProportional, rightAngleCheck, rhombusSixty, isoscelesTrapezoidHeight, rightTrapezoidBase,
        trapezoidHeightSides, inscribedRight, chordFromArcs, tangentLength, arcsTriangle, isoscelesHeightsSegments, heronHeights, anglesAltitude,
        rightTrapezoidAngle, perpendicularChords, rightTrapezoidPerpSide, isoscelesTrapezoidPerpSide, halfHexagonTrapezoid],
      3: [trapezoidDiagonalsPerp, bisectorRightTrapezoid, altitudeLegAndSegment, equilateralInRightIsosceles, generalTrapezoid, rightTrapezoidFull,
        parallelogramPerpDiagonal, isoscelesTrapezoidDiagonals, rightTrapezoidRatio, medianLength, tangentialTrapezoid, incircleTriangle,
        isoscelesTrapezoidAngle, trapezoidDiagonalRatio, rectangleProjections],
    },
  },
  {
    id: 'vii-m2000-ab-tests', label: 'Pitagora: teste și probleme aplicate (Mate 2000+)', topic: 'Geometrie', joins: 'vii-pythagoras-book',
    forms: {
      1: [],
      2: [],
      3: [radicalRightTriangle, perpendicularMedians, angleFromAltitude, selfTestShort, fenceTrees, fieldDiagonal, ladderProblem, rhombusInRectangle],
    },
  },
]
