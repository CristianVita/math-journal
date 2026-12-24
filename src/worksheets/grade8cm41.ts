// Clubul matematicienilor VIII, part II, section III: the six evaluation variants, pp. 132–134 (no answers in the book).
// Items of the same shape make one form (the six equations, the two equal problems 5 of variants 5 and 6).
// Book: variant 3, problem 6 a asks to prove that the height is 8 cm; with AB = 8 and (OBC) ⊥ (OB'C') it is 16 cm.
import { de, frac, gcd, int, nonZero, pick, poly, reduce, root, shuffle, surd, type Rng } from './tex'
import type { Made } from './generators'
import { N, R, X, holds, lin, lines, near, same, sgn, show, solIv, type Kind8 } from './alg8'
import { solidSketch } from './figures'
import { BOX, PRISM3, TETRA, box, tetra } from '../models/data/shapes'
import type { P3 } from '../models/figure'

// ---------- coordinates, for the checks ----------
const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const mid = (a: P3, b: P3): P3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = (a: P3) => Math.sqrt(dot(a, a))
const dist = (a: P3, b: P3) => len(sub(a, b))
const normal = (a: P3, b: P3, c: P3) => cross(sub(b, a), sub(c, a))
const area = (a: P3, b: P3, c: P3) => len(normal(a, b, c)) / 2
const toLine = (p: P3, a: P3, b: P3) => len(cross(sub(p, a), sub(b, a))) / dist(a, b)
/** The angle of two directions, in degrees, at most 90. */
const angle = (u: P3, v: P3) => (Math.acos(Math.min(1, Math.abs(dot(u, v)) / (len(u) * len(v)))) * 180) / Math.PI

const cm = '\\text{ cm}'
const cm2 = '\\text{ cm}^2'
const cm3 = '\\text{ cm}^3'
/** (p/q)·π */
const pi = (p: number, q = 1) => {
  const [n, d] = reduce(p, q)
  const top = `${n === 1 ? '' : n}\\pi`
  return d === 1 ? top : `\\frac{${top}}{${d}}`
}
const pt = (x: number, y: number) => `(${x}, ${y})`

// =============== algebra ===============

/** Variants 1–6, problem 1 */
export function cmVarQuadratic(rng: Rng): Made {
  for (;;) {
    const q1 = int(rng, 1, 7), q2 = int(rng, 1, 5)
    const p1 = nonZero(rng, -9, 9), p2 = nonZero(rng, -9, 9)
    if (gcd(p1, q1) !== 1 || gcd(p2, q2) !== 1 || p1 * q2 === p2 * q1 || q1 * q2 === 1) continue
    const a = q1 * q2, b = -(p1 * q2 + p2 * q1), c = p1 * p2
    if (b === 0) continue
    const D = b * b - 4 * a * c
    const s = Math.round(Math.sqrt(D))
    const roots = [[p1, q1], [p2, q2]].sort((u, v) => u[0] / u[1] - v[0] / v[1])
    return {
      text: `Rezolvați în mulțimea numerelor reale ecuația $${X([a, b, c])} = 0$.`,
      solution: lines(
        show(`\\Delta = b^2 - 4ac = ${b < 0 ? `(${b})` : b}^2 - 4 \\cdot ${a} \\cdot ${c < 0 ? `(${c})` : c} = ${D} = ${s}^2`),
        show(`x_{1,2} = \\frac{-b \\pm \\sqrt{\\Delta}}{2a} = \\frac{${-b} \\pm ${s}}{${2 * a}}`),
        `$S = \\left\\{${roots.map(([p, q]) => frac(p, q)).join(';\\ ')}\\right\\}$.`,
      ),
      noFig: true,
      verify: () => near(s * s, D) && roots.every(([p, q]) => a * p * p + b * p * q + c * q * q === 0),
    }
  }
}

/** Variant 1, problem 2 */
export function cmVarCubicIdentity(rng: Rng): Made {
  for (;;) {
    const s = int(rng, 1, 3), p = nonZero(rng, -4, 4), k = int(rng, 2, 4), m = int(rng, 1, 5)
    const t = k * m - 2 * p
    const n = (s * s * t) / k
    if (t === 0 || Math.abs(t) > 9 || !Number.isInteger(n)) continue
    const l = -s * s - p * p
    const left = `x(${lin(-p)})^2 + ${k}(${X([m, 0, -n])}) - ${-l === 1 ? '' : -l}x`
    const right = `(${lin(-s)})(${lin(s)})(${lin(t)})`
    const whole = X([1, t, -s * s, -s * s * t])
    return {
      text: `Arătați că $${left} = ${right}$, pentru orice $x \\in ${R}$.`,
      solution: lines(
        'Calculăm separat cei doi membri.',
        show(`x(${X([1, -2 * p, p * p])}) + ${X([k * m, 0, -k * n])} - ${-l}x = ${whole}`),
        show(`(x^2 - ${s * s})(${lin(t)}) = ${whole}`),
        'Cei doi membri sunt egali.',
      ),
      noFig: true,
      verify: () => same((x) => x * (x - p) ** 2 + k * (m * x * x - n) + l * x, (x) => (x - s) * (x + s) * (x + t)),
    }
  }
}

/** Variant 2, problem 2 */
export function cmVarQuarticIdentity(rng: Rng): Made {
  const m = int(rng, 1, 6), n = int(rng, 1, 9)
  const v = pick(rng, ['x', 'x', 'a', 'y'])
  const middle = 2 * n - m * m
  const left = poly([[1, `${v}^4`], [middle, `${v}^2`], [n * n, '']])
  const one = poly([[1, `${v}^2`], [m, v], [n, '']])
  const two = poly([[1, `${v}^2`], [-m, v], [n, '']])
  return {
    text: `Arătați că $${left} = (${one})(${two})$, pentru orice $${v} \\in ${R}$.`,
    solution: lines(
      `Membrul drept este un produs de forma $(A + B)(A - B) = A^2 - B^2$, cu $A = ${v}^2 + ${n}$ și $B = ${m === 1 ? '' : m}${v}$:`,
      show(`(${v}^2 + ${n})^2 - (${m === 1 ? '' : m}${v})^2 = ${v}^4 + ${2 * n}${v}^2 + ${n * n} - ${m * m === 1 ? '' : m * m}${v}^2 = ${left}`),
    ),
    noFig: true,
    verify: () => same((x) => x ** 4 + middle * x * x + n * n, (x) => (x * x + m * x + n) * (x * x - m * x + n)),
  }
}

/** Variant 6, problem 2 */
export function cmVarSquaresIdentity(rng: Rng): Made {
  for (;;) {
    const a = int(rng, -3, 6), u = int(rng, 1, 3), v = int(rng, u + 1, 6)
    const b = a + u, c = a + v, d = a + u + v
    if ([a, b, c, d].includes(0)) continue
    const twice = a * a + d * d - b * b - c * c
    const k = twice / 2
    if (!Number.isInteger(k) || k === 0) continue
    const sq = (z: number) => `(${lin(z)})^2`
    const left = `${sq(a)} + ${sq(d)}${sgn(-k)}`
    const right = `${sq(b)} + ${sq(c)}${sgn(k)}`
    const whole = X([2, 2 * (a + d), a * a + d * d - k])
    return {
      text: `Arătați că, pentru orice $x \\in ${R}$, are loc egalitatea $${left} = ${right}$.`,
      solution: lines(
        'Dezvoltăm pătratele în fiecare membru și reducem termenii asemenea.',
        show(`${left} = ${whole}`),
        show(`${right} = ${whole}`),
        'Cei doi membri sunt egali.',
      ),
      noFig: true,
      verify: () => same((x) => (x + a) ** 2 + (x + d) ** 2 - k, (x) => (x + b) ** 2 + (x + c) ** 2 + k),
    }
  }
}

/** Variant 5, problem 2 */
export function cmVarSquareOfDifference(rng: Rng): Made {
  const p = int(rng, 1, 12), n = int(rng, 1, 40)
  const S = 2 * n + 4 * p
  return {
    text: `Se consideră numerele reale $x$ și $y$, astfel încât $xy = ${p}$ și $(x + y)^2 + (x - y)^2 = ${S}$. Arătați că numărul $(x - y)^2$ este natural.`,
    solution: lines(
      `Avem $(x + y)^2 = (x - y)^2 + 4xy = (x - y)^2 + ${4 * p}$.`,
      `Relația devine $2(x - y)^2 + ${4 * p} = ${S}$, deci $(x - y)^2 = ${n} \\in ${N}$.`,
    ),
    noFig: true,
    verify: () => {
      // x - y = √n, x + y = √(n + 4p)
      const x = (Math.sqrt(n + 4 * p) + Math.sqrt(n)) / 2
      const y = x - Math.sqrt(n)
      return near(x * y, p) && near((x + y) ** 2 + (x - y) ** 2, S) && near((x - y) ** 2, n)
    },
  }
}

/** Variant 3, problem 2 */
export function cmVarInequalityInterval(rng: Rng): Made {
  for (;;) {
    const a = nonZero(rng, -5, 5), b = int(rng, 1, 12), c = int(rng, 1, 8), d = int(rng, 1, 8)
    const rel = pick(rng, ['\\ge', '\\le', '>', '<'])
    const k = -2 * a - (d - c)
    const m = -c * d - a * a + b
    if (k === 0 || c === d || !Number.isInteger(m / k)) continue
    const x0 = m / k
    const flipped = { '\\ge': '\\le', '\\le': '\\ge', '>': '<', '<': '>' }[rel]!
    const sol = k < 0 ? flipped : rel
    const set = solIv(sol, String(x0))
    const lhs = (x: number) => (x - a) ** 2 - b
    const rhs = (x: number) => (x - c) * (d + x)
    return {
      text: `Scrieți sub formă de interval mulțimea soluțiilor reale ale inecuației $(${lin(-a)})^2 - ${b} ${rel} (x - ${c})(${d} + x)$.`,
      solution: lines(
        show(`${X([1, -2 * a, a * a - b])} ${rel} ${X([1, d - c, -c * d])}`),
        `Reducem $x^2$: $${poly([[k, 'x']])} ${rel} ${m}$${k === 1 ? '' : `, deci $x ${sol} ${x0}$${k < 0 ? ' (la împărțirea cu un număr negativ se schimbă sensul inegalității)' : ''}`}.`,
        `$S = ${set}$.`,
      ),
      noFig: true,
      verify: () => [x0 - 7, x0 - 1, x0, x0 + 1, x0 + 7].every((x) => holds(rel, lhs(x), rhs(x)) === holds(sol, x, x0)),
    }
  }
}

/** Variant 4, problem 2 */
export function cmVarNaturalSolution(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 1, 5), b = int(rng, 1, 5), c = int(rng, 1, 40)
    const rel = pick(rng, ['<', '<', '\\le'])
    const k = 2 * a + 2 * b
    const m = c + b * b - a * a
    const top = m / k
    const all = Array.from({ length: 30 }, (_, x) => x).filter((x) => holds(rel, (x + a) ** 2, c + (x - b) ** 2))
    if (top <= 0 || all.length < 1 || all.length > 6) continue
    return {
      text: `Determinați o soluție, număr natural, a inecuației $(${lin(a)})^2 ${rel} ${c} + (${lin(-b)})^2$.`,
      solution: lines(
        show(`${X([1, 2 * a, a * a])} ${rel} ${X([1, -2 * b, b * b + c])} \\Rightarrow ${k}x ${rel} ${m} \\Rightarrow x ${rel} ${frac(m, k)}`),
        all.length === 1 ? `Singura soluție număr natural este $x = ${all[0]}$.` : `Soluțiile numere naturale sunt $${all.join(';\\ ')}$; oricare dintre ele este un răspuns corect, de exemplu $x = ${all[all.length - 1]}$.`,
      ),
      noFig: true,
      verify: () => all.every((x) => holds(rel, x, top)) && !holds(rel, all[all.length - 1] + 1, top),
    }
  }
}

// =============== functions ===============

/** Variant 1, problem 5 */
export function cmVarPointOnGraph(rng: Rng): Made {
  const k = nonZero(rng, -3, 3), b = nonZero(rng, -9, 9), n = int(rng, 1, 6)
  const c = k * n * n + b
  const f = X([k, b])
  return {
    text: lines(`Se consideră funcția $f: ${R} \\to ${R}$, $f(x) = ${f}$.`, 'a) Reprezentați grafic funcția $f$.', `b) Aflați valorile lui $m$ pentru care punctul $A(m^2; ${c})$ se află pe graficul funcției $f$.`),
    solution: lines(
      `a) Graficul este dreapta care trece prin punctele $${pt(0, b)}$ și $${pt(1, k + b)}$.`,
      `b) $A \\in G_f \\iff f(m^2) = ${c}$, adică $${poly([[k, 'm^2'], [b, '']])} = ${c}$. Rezultă $m^2 = ${n * n}$, deci $m \\in \\{-${n};\\ ${n}\\}$.`,
    ),
    noFig: true,
    verify: () => [-n, n].every((m) => k * m * m + b === c),
  }
}

/** Variant 2, problem 5 */
export function cmVarLineTriangle(rng: Rng): Made {
  for (;;) {
    const t = int(rng, 3, 10), b = nonZero(rng, -8, 8), s = pick(rng, [1, -1])
    if (Math.abs(b) >= t || (t + b) % 2 !== 0) continue
    const onAC: [number, number] = [-s * b, 0]
    const other: [number, number] = s === 1 ? [(t - b) / 2, (t + b) / 2] : [(b - t) / 2, (b + t) / 2]
    const side = s === 1 ? 'AB' : 'BC'
    const para = s === 1 ? 'BC' : 'AB'
    const f = X([s, b])
    const line = s === 1 ? `x + y = ${t}` : `y = x + ${t}`
    return {
      text: lines(`Se consideră funcția $f: ${R} \\to ${R}$, $f(x) = ${f}$.`, 'a) Reprezentați grafic funcția $f$ într-un sistem de axe perpendiculare $xOy$.', `b) Determinați coordonatele punctelor de intersecție dintre graficul funcției $f$ și triunghiul $ABC$, unde $A${pt(t, 0)}$, $B${pt(0, t)}$ și $C${pt(-t, 0)}$.`),
      solution: lines(
        `a) Graficul este dreapta care trece prin punctele $${pt(0, b)}$ și $${pt(-s * b, 0)}$.`,
        `b) Latura $AC$ este pe axa $Ox$: $f(x) = 0$ dă punctul $${pt(...onAC)}$, care aparține segmentului $AC$.`,
        `Latura $${side}$ are ecuația $${line}$. Din $${f} = ${s === 1 ? `${t} - x` : `x + ${t}`}$ obținem punctul $${pt(...other)}$.`,
        `Dreapta este paralelă cu $${para}$, deci sunt exact două puncte de intersecție.`,
      ),
      noFig: true,
      verify: () => {
        const v: [number, number][] = [[t, 0], [0, t], [-t, 0]]
        const found: string[] = []
        v.forEach(([x1, y1], i) => {
          const [x2, y2] = v[(i + 1) % 3]
          const g1 = y1 - (s * x1 + b), g2 = y2 - (s * x2 + b)
          if (g1 !== g2 && g1 * g2 <= 0) {
            const u = g1 / (g1 - g2)
            found.push(`${x1 + u * (x2 - x1)},${y1 + u * (y2 - y1)}`)
          }
        })
        const round = (z: string) => z.split(',').map((w) => Math.round(Number(w) * 1e6) / 1e6).join(',')
        return found.map(round).sort().join(';') === [onAC, other].map((p) => round(p.join(','))).sort().join(';')
      },
    }
  }
}

/** Variant 4, problem 5 */
export function cmVarCentroidThird(rng: Rng): Made {
  const k = nonZero(rng, -5, 5), b = nonZero(rng, -7, 7), p = pick(rng, [1, 1, 2, -1, -2, 3])
  const fp = k * p + b
  const E: [number, number] = [-p, -fp - b]
  return {
    text: lines(`Se consideră funcția $f: ${R} \\to ${R}$, $f(x) = ${X([k, b])}$.`, 'a) Reprezentați grafic funcția $f$ într-un sistem de axe perpendiculare $xOy$.', `b) Fie punctele $C(${p}, f(${p}))$ și $D(0, f(0))$. Aflați coordonatele punctului $E$, știind că punctul $O(0, 0)$ este centrul de greutate al triunghiului $CDE$.`),
    solution: lines(
      `a) Graficul este dreapta care trece prin punctele $${pt(0, b)}$ și $${pt(1, k + b)}$.`,
      `b) $C${pt(p, fp)}$ și $D${pt(0, b)}$. Centrul de greutate are coordonatele egale cu mediile aritmetice ale coordonatelor vârfurilor:`,
      show(`\\frac{${p} + 0 + x_E}{3} = 0, \\qquad \\frac{${fp}${sgn(b)} + y_E}{3} = 0`),
      `Deci $E${pt(...E)}$.`,
    ),
    noFig: true,
    // the median from E passes through O and O is at two thirds of it
    verify: () => {
      const m = [p / 2, (fp + b) / 2]
      return near(E[0] + (2 / 3) * (m[0] - E[0]), 0) && near(E[1] + (2 / 3) * (m[1] - E[1]), 0)
    },
  }
}

/** Variant 3, problem 5 */
export function cmVarParallelDistance(rng: Rng): Made {
  const s = pick(rng, [1, 1, -1]), p = nonZero(rng, -7, 7)
  let q = nonZero(rng, -9, 9)
  while (q === p) q = nonZero(rng, -9, 9)
  const d = Math.abs(p - q)
  const prod = X([1, s * (p + q), p * q])
  const f = X([s, p]), g = X([s, q])
  return {
    text: lines(
      `Se consideră funcțiile $f, g: ${R} \\to ${R}$, $f(x) = ${f}$, $g(x) = ${g}$.`,
      `a) Arătați că $f(x) \\cdot g(x) = ${prod}$, pentru orice $x \\in ${R}$.`,
      'b) Fie $M$ un punct oarecare situat pe reprezentarea grafică a funcției $g$. Calculați distanța de la punctul $M$ la reprezentarea grafică a funcției $f$.',
    ),
    solution: lines(
      `a) $f(x) \\cdot g(x) = (${f})(${g}) = ${prod}$.`,
      `b) Graficele sunt drepte paralele (au aceeași pantă, $${s}$), deci distanța nu depinde de alegerea lui $M$. Pe axa $Oy$, dreptele taie punctele $${pt(0, p)}$ și $${pt(0, q)}$, aflate la distanța $${d}$.`,
      `Fiecare dreaptă face cu $Oy$ un unghi de $45^\\circ$, deci distanța dintre drepte este cateta unui triunghi dreptunghic isoscel cu ipotenuza $${d}$: $\\frac{${d}}{\\sqrt{2}} = ${surd(d, 2, 2)}$.`,
    ),
    noFig: true,
    verify: () => same((x) => (s * x + p) * (s * x + q), (x) => x * x + s * (p + q) * x + p * q)
      && [-3, 0, 5].every((x) => near(Math.abs(s * x - (s * x + q) + p) / Math.sqrt(s * s + 1), (d * Math.sqrt(2)) / 2)),
  }
}

/** Variants 5 and 6, problem 5 */
export function cmVarAreaAndDistance(rng: Rng): Made {
  const k = nonZero(rng, -4, 4)
  const b = k * nonZero(rng, -5, 5)
  const x0 = -b / k
  const real = reduce(b * b, 2 * Math.abs(k))
  const good = rng() < 0.6
  const claim = good ? real : reduce(real[0] + real[1] * int(rng, 1, 6), real[1])
  const h = k * k + 1
  return {
    text: lines(
      `Se consideră funcția $f: ${R} \\to ${R}$, $f(x) = ${X([k, b])}$.`,
      `a) Verificați dacă aria triunghiului determinat de graficul funcției $f$ și axele $Ox$ și $Oy$ este egală cu $${frac(...claim)}$.`,
      'b) Determinați distanța de la origine la graficul funcției $f$.',
    ),
    solution: lines(
      `a) Graficul taie axele în $A${pt(x0, 0)}$ și $B${pt(0, b)}$, deci $OA = ${Math.abs(x0)}$ și $OB = ${Math.abs(b)}$.`,
      `$\\mathcal{A}_{AOB} = \\frac{OA \\cdot OB}{2} = ${frac(...real)}$, deci ${good ? `da, aria este egală cu $${frac(...claim)}$` : `nu, aria nu este egală cu $${frac(...claim)}$`}.`,
      `b) $AB = \\sqrt{OA^2 + OB^2} = ${root(x0 * x0 + b * b)}$, iar distanța este înălțimea din $O$:`,
      show(`d = \\frac{OA \\cdot OB}{AB} = ${surd(Math.abs(b), h, h)}`),
    ),
    noFig: true,
    verify: () => near(Math.abs(x0 * b) / 2, real[0] / real[1]) && good === near(claim[0] / claim[1], real[0] / real[1])
      && near(toLine([0, 0, 0], [x0, 0, 0], [0, b, 0]), Math.abs(b) / Math.sqrt(h)),
  }
}

// =============== geometry ===============

/** Variant 1, problem 3 */
export function cmVarPyramidLines(rng: Rng): Made {
  const V = pick(rng, ['V', 'S', 'P'])
  const names = pick(rng, [['A', 'B', 'C', 'D'], ['A', 'B', 'C', 'D'], ['M', 'N', 'Q', 'R']])
  const [A, B, C, D] = names
  const p: Record<string, P3> = { [A]: [0, 0, 0], [B]: [1, 0, 0], [C]: [1, 1, 0], [D]: [0, 1, 0], [V]: [0.5, 0.5, Math.SQRT1_2] }
  const c = pick(rng, [
    { l: [A, D], m: [V, C], deg: 60, why: `$${A}${D} \\parallel ${B}${C}$, deci unghiul cerut este $\\angle ${V}${C}${B}$. Triunghiul $${V}${B}${C}$ este echilateral.` },
    { l: [A, B], m: [V, D], deg: 60, why: `$${A}${B} \\parallel ${C}${D}$, deci unghiul cerut este $\\angle ${V}${D}${C}$. Triunghiul $${V}${C}${D}$ este echilateral.` },
    { l: [B, C], m: [V, A], deg: 60, why: `$${B}${C} \\parallel ${A}${D}$, deci unghiul cerut este $\\angle ${V}${A}${D}$. Triunghiul $${V}${A}${D}$ este echilateral.` },
    { l: [V, A], m: [V, C], deg: 90, why: `În $\\triangle ${V}${A}${C}$: $${V}${A} = ${V}${C} = ${A}${B}$ și $${A}${C} = ${A}${B}\\sqrt{2}$, deci $${V}${A}^2 + ${V}${C}^2 = ${A}${C}^2$ (reciproca teoremei lui Pitagora).` },
    { l: [V, B], m: [A, C], deg: 90, why: `Fie $O$ centrul bazei. $${A}${C} \\perp ${B}${D}$ și $${A}${C} \\perp ${V}O$, deci $${A}${C} \\perp (${V}${B}${D})$, iar $${V}${B}$ este în acest plan.` },
    { l: [V, A], m: [A, C], deg: 45, why: `$\\triangle ${V}${A}${C}$ are $${V}${A} = ${V}${C} = ${A}${B}$ și $${A}${C} = ${A}${B}\\sqrt{2}$, deci este dreptunghic isoscel în $${V}$.` },
  ])
  const [l, m] = [c.l.join(''), c.m.join('')]
  return {
    text: `Fie piramida patrulateră regulată $${V}${names.join('')}$ de vârf $${V}$ și bază $${names.join('')}$. Dacă toate muchiile piramidei sunt congruente, determinați măsura unghiului dintre dreptele $${l}$ și $${m}$.`,
    solution: lines(c.why, `Unghiul dintre $${l}$ și $${m}$ are măsura de $${c.deg}^\\circ$.`),
    noFig: true,
    verify: () => [`${V}${A}`, `${V}${C}`, `${A}${B}`].every((e) => near(dist(p[e[0]], p[e[1]]), 1)) && near(angle(sub(p[c.l[1]], p[c.l[0]]), sub(p[c.m[1]], p[c.m[0]])), c.deg),
  }
}

/** Variant 2, problem 6 (with the figure of the tetrahedron) */
export function cmVarTetraProjection(rng: Rng): Made {
  const k = int(rng, 1, 30), a = 3 * k
  const p: Record<string, P3> = tetra(10, ['B', 'C', 'A', 'D'])
  p.O = [(p.A[0] + p.B[0] + p.C[0]) / 3, (p.A[1] + p.B[1] + p.C[1]) / 3, 0]
  p.M = [p.B[0] + (p.D[0] - p.B[0]) / 3, p.B[1] + (p.D[1] - p.B[1]) / 3, (p.D[2] - p.B[2]) / 3]
  return {
    text: lines(
      `În figură, $ABCD$ este o piramidă triunghiulară regulată, cu toate cele șase muchii congruente. Fie $DO \\perp (ABC)$ și $M$ proiecția punctului $O$ pe muchia $DB$. Se știe că $MC = ${surd(k, 1, 7)}${cm}$.`,
      `a) Arătați că $AB = ${a}${cm}$.`,
      'b) Determinați volumul piramidei $ABCD$.',
    ),
    solution: lines(
      `a) Notăm $AB = x$. $O$ este centrul bazei, $BO = \\frac{x\\sqrt{3}}{3}$. În $\\triangle DOB$, dreptunghic în $O$, din teorema catetei: $BM = \\frac{BO^2}{DB} = \\frac{x}{3}$.`,
      `Fie $T$ proiecția lui $M$ pe $BC$. Cum $\\angle MBC = 60^\\circ$, $BT = \\frac{x}{6}$ și $MT = \\frac{x\\sqrt{3}}{6}$. Atunci $MC^2 = MT^2 + TC^2 = \\frac{x^2}{12} + \\frac{25x^2}{36} = \\frac{7x^2}{9}$.`,
      `$MC = \\frac{x\\sqrt{7}}{3} = ${surd(k, 1, 7)}$, deci $x = AB = ${a}${cm}$.`,
      `b) $DO = \\frac{AB\\sqrt{6}}{3} = ${surd(k, 1, 6)}${cm}$, iar $\\mathcal{A}_{ABC} = ${surd(a * a, 4, 3)}${cm2}$.`,
      show(`V = \\frac{\\mathcal{A}_{ABC} \\cdot DO}{3} = ${surd(a ** 3, 12, 2)}${cm3}`),
    ),
    fig: solidSketch(p, TETRA('B', 'C', 'A', 'D'), 180, { seg: 'D-O O-M', dot: 'O M', ra: ['OMD'], l: { O: 'e', M: 'w' } }),
    verify: () => {
      const q = tetra(a, ['B', 'C', 'A', 'D'])
      const O: P3 = [(q.A[0] + q.B[0] + q.C[0]) / 3, (q.A[1] + q.B[1] + q.C[1]) / 3, 0]
      const u = sub(q.D, q.B)
      const t = dot(sub(O, q.B), u) / dot(u, u)
      const M: P3 = [q.B[0] + u[0] * t, q.B[1] + u[1] * t, q.B[2] + u[2] * t]
      return near(dist(M, q.C), k * Math.sqrt(7)) && near((area(q.A, q.B, q.C) * q.D[2]) / 3, (a ** 3 * Math.SQRT2) / 12)
    },
  }
}

/** Variant 6, problem 6 */
export function cmVarRightApexPyramid(rng: Rng): Made {
  const t = int(rng, 1, 10), k = 6 * t
  const V = pick(rng, ['V', 'V', 'S'])
  return {
    text: lines(
      `Fie $${V}ABC$ o piramidă triunghiulară regulată, de bază $ABC$, cu $${V}A = ${surd(k, 1, 2)}${cm}$. Notăm cu $M$ mijlocul muchiei $BC$. Se știe că măsura unghiului determinat de dreptele $${V}M$ și $${V}A$ este egală cu $90^\\circ$.`,
      `a) Calculați volumul piramidei $${V}ABC$.`,
      `b) Fie $A'$ și $B'$ mijloacele muchiilor $${V}A$ și respectiv $${V}B$, iar $P$ și $Q$ proiecțiile punctelor $A'$ și respectiv $B'$ pe planul $(ABC)$. Calculați aria triunghiului $CPQ$.`,
    ),
    solution: lines(
      `a) Fie $l = ${V}A$ și $x = AB$. $AM = \\frac{x\\sqrt{3}}{2}$, $${V}M^2 = l^2 - \\frac{x^2}{4}$. Din $${V}A^2 + ${V}M^2 = AM^2$ rezultă $x^2 = 2l^2$, deci $AB = ${2 * k}${cm}$.`,
      `Fețele laterale sunt triunghiuri dreptunghice isoscele în $${V}$, deci $${V}A \\perp (${V}BC)$ și:`,
      show(`V = \\frac{${V}A \\cdot ${V}B \\cdot ${V}C}{6} = ${surd(k ** 3, 3, 2)}${cm3}`),
      `b) Fie $O$ centrul bazei. Cum $${V}O \\perp (ABC)$, punctele $P$ și $Q$ sunt mijloacele segmentelor $AO$ și $BO$, deci $PQ = \\frac{AB}{2} = ${k}${cm}$ și $PQ \\parallel AB$.`,
      `Distanța de la $O$ la $PQ$ este jumătate din distanța de la $O$ la $AB$, adică $\\frac{AB\\sqrt{3}}{12}$. Distanța de la $C$ la $PQ$ este $CO + \\frac{AB\\sqrt{3}}{12} = \\frac{5 \\cdot AB\\sqrt{3}}{12} = ${surd(5 * k, 6, 3)}${cm}$.`,
      show(`\\mathcal{A}_{CPQ} = \\frac{${k} \\cdot ${surd(5 * k, 6, 3)}}{2} = ${surd(5 * k * k, 12, 3)}${cm2}`),
    ),
    noFig: true,
    verify: () => {
      const s = 2 * k, l = k * Math.SQRT2
      const A: P3 = [0, 0, 0], B: P3 = [s, 0, 0], C: P3 = [s / 2, (s * Math.sqrt(3)) / 2, 0]
      const O: P3 = [s / 2, (s * Math.sqrt(3)) / 6, 0]
      const top: P3 = [O[0], O[1], Math.sqrt(l * l - dist(A, O) ** 2)]
      const foot = (p: P3): P3 => [p[0], p[1], 0]
      const P = foot(mid(top, A)), Q = foot(mid(top, B))
      return near(dot(sub(mid(B, C), top), sub(A, top)), 0) && near((area(A, B, C) * top[2]) / 3, (k ** 3 * Math.SQRT2) / 3)
        && near(area(C, P, Q), (5 * k * k * Math.sqrt(3)) / 12)
    },
  }
}

/** Variant 1, problem 4 */
export function cmVarCubeFromDiagonal(rng: Rng): Made {
  const k = int(rng, 2, 80)
  const whole = Number.isInteger(Math.sqrt(k))
  const a = root(k)
  const c = Math.round(Math.sqrt(k))
  let out = 1
  for (let f = 2; f * f <= k; f++) if (k % (f * f) === 0) out = f
  const V = whole ? String(c ** 3) : surd(k * out, 1, k / (out * out))
  return {
    text: `Determinați volumul unui cub cu lungimea diagonalei de $${root(3 * k)}${cm}$.`,
    solution: lines(`Diagonala cubului cu muchia $l$ este $d = l\\sqrt{3}$, deci $l = \\frac{d}{\\sqrt{3}} = ${a}${cm}$.`, show(`V = l^3 = ${V}${cm3}`)),
    noFig: true,
    verify: () => {
      const l = Math.sqrt(k)
      return near(dist([0, 0, 0], [l, l, l]), Math.sqrt(3 * k)) && near(l ** 3, whole ? c ** 3 : k * out * Math.sqrt(k / (out * out)))
    },
  }
}

/** Variant 2, problem 3 and variant 3, problem 3 */
export function cmVarBoxDiagonal(rng: Rng): Made {
  const x = int(rng, 2, 9), y = int(rng, 2, 12), z = int(rng, 2, 12)
  const d = root(x * x + y * y + z * z)
  const named = rng() < 0.5
  const [seg, from, to] = pick(rng, [["BD'", 'B', "D'"], ["AC'", 'A', "C'"], ["CA'", 'C', "A'"], ["DB'", 'D', "B'"]])
  return {
    text: named
      ? `În paralelipipedul dreptunghic $ABCDA'B'C'D'$, $AB = ${x}${cm}$, $BC = ${y}${cm}$ și $AA' = ${z}${cm}$. Determinați lungimea segmentului $[${seg}]$.`
      : `Un paralelipiped dreptunghic are dimensiunile $${x}${cm}$, $${y}${cm}$, $${z}${cm}$. Determinați lungimea diagonalei paralelipipedului.`,
    solution: lines(`${named ? `$${seg}$ este diagonală a paralelipipedului. ` : ''}$d = \\sqrt{a^2 + b^2 + c^2} = \\sqrt{${x * x} + ${y * y} + ${z * z}} = ${d}${cm}$.`),
    noFig: true,
    verify: () => {
      const p = box(x, y, z)
      return near(dist(p[from], p[to]), Math.sqrt(x * x + y * y + z * z))
    },
  }
}

/** Variant 5, problem 3 */
export function cmVarCubeEdges(rng: Rng): Made {
  const a = int(rng, 2, 60)
  return {
    text: `Un cub are muchia de ${a} cm. Calculați suma lungimilor tuturor muchiilor cubului.`,
    solution: `Cubul are $12$ muchii egale: $12 \\cdot ${a} = ${12 * a}${cm}$.`,
    noFig: true,
    verify: () => {
      const p = box(a, a, a)
      const names = Object.keys(p)
      let sum = 0
      names.forEach((u, i) => names.slice(i + 1).forEach((v) => { if (near(dist(p[u], p[v]), a)) sum += a }))
      return sum === 12 * a
    },
  }
}

/** Variant 4, problem 6 (with the figure of the cube) */
export function cmVarCubeTriangle(rng: Rng): Made {
  const k = int(rng, 1, 30), a = 2 * k
  const O = "BC' \\cap B'C"
  return {
    text: lines(
      `În figură, $ABCDA'B'C'D'$ este un cub, aria triunghiului $DOB$ este egală cu $${surd(k * k, 1, 3)}${cm2}$, unde $\\{O\\} = ${O}$.`,
      `a) Arătați că $AB = ${a}${cm}$.`,
      "b) Determinați volumul piramidei $OADD'A'$.",
    ),
    solution: lines(
      "a) Notăm $AB = x$. $O$ este centrul feței $BCC'B'$, deci $BO = \\frac{x\\sqrt{2}}{2}$. $DC \\perp (BCC')$, deci din $OC = \\frac{x\\sqrt{2}}{2}$ rezultă $DO = \\frac{x\\sqrt{6}}{2}$; în plus $BD = x\\sqrt{2}$.",
      'Cum $BO^2 + DO^2 = BD^2$, triunghiul $DOB$ este dreptunghic în $O$:',
      show(`\\mathcal{A}_{DOB} = \\frac{BO \\cdot DO}{2} = \\frac{x^2\\sqrt{3}}{4} = ${surd(k * k, 1, 3)} \\Rightarrow x = ${a}`),
      `b) Înălțimea din $O$ pe planul $(ADD')$ este egală cu muchia cubului, deci $V = \\frac{${a}^2 \\cdot ${a}}{3} = ${frac(a ** 3, 3)}${cm3}$.`,
    ),
    fig: solidSketch(box(10, 10, 10), BOX, 160),
    verify: () => {
      const p = box(a, a, a)
      const o = mid(p.B, p["C'"])
      // the pyramid with the square base ADD'A' and the apex O, as two tetrahedra
      const tet = (x: P3, y: P3, z: P3) => Math.abs(dot(sub(o, x), normal(x, y, z))) / 6
      return near(area(p.D, o, p.B), k * k * Math.sqrt(3)) && near(tet(p.A, p.D, p["D'"]) + tet(p.A, p["D'"], p["A'"]), a ** 3 / 3)
    },
  }
}

/** Variant 2, problem 4 */
export function cmVarSquareFacePrism(rng: Rng): Made {
  const [u, v] = shuffle(rng, ['A', 'B', 'C']).slice(0, 2)
  const line = rng() < 0.5 ? [u, `${v}'`] : [`${u}'`, v]
  const plane = pick(rng, ['ABC', "A'B'C'"])
  const l = line.join('')
  const lower = line[0].endsWith("'") ? line[1] : line[0]
  const upper = line.find((n) => n !== lower)!
  const inBase = plane === 'ABC'
  // the end of the line in the plane and the foot of the other end
  const here = inBase ? lower : upper
  const far = inBase ? upper : lower
  const foot = inBase ? far.replace("'", '') : `${far}'`
  return {
    text: `O prismă dreaptă $ABCA'B'C'$ are bazele triunghiuri echilaterale și fețele laterale pătrate. Determinați măsura unghiului dintre dreapta $${l}$ și planul $(${plane})$.`,
    solution: lines(
      `$${far}${foot} \\perp (${plane})$, deci proiecția dreptei $${l}$ pe plan este $${here}${foot}$, iar unghiul cerut este $\\angle ${far}${here}${foot}$.`,
      `Fața laterală care conține $${l}$ este pătrat, deci $${l}$ este diagonala lui și $m(\\angle ${far}${here}${foot}) = 45^\\circ$.`,
    ),
    noFig: true,
    verify: () => {
      const p: Record<string, P3> = { A: [0, 0, 0], B: [1, 0, 0], C: [0.5, Math.sqrt(3) / 2, 0] }
      for (const n of ['A', 'B', 'C']) p[`${n}'`] = [p[n][0], p[n][1], 1]
      const d = sub(p[line[1]], p[line[0]])
      return near((Math.asin(Math.abs(d[2]) / len(d)) * 180) / Math.PI, 45)
    },
  }
}

/** Variant 4, problem 4 */
export function cmVarProjectionSegment(rng: Rng): Made {
  const a = int(rng, 2, 40)
  const [u, v, w] = pick(rng, [['A', 'B', 'C'], ['B', 'C', 'A'], ['C', 'A', 'B']])
  return {
    text: `O prismă dreaptă $ABCA'B'C'$ are bazele triunghiuri echilaterale și fețele laterale pătrate. Știind că $AB = ${a}${cm}$, determinați lungimea proiecției segmentului $[${u}O]$ pe planul $(ABC)$, unde $\\{O\\} = ${v}${w}' \\cap ${w}${v}'$.`,
    solution: lines(
      `$O$ este centrul pătratului $${v}${w}${w}'${v}'$, deci proiecția lui pe $(ABC)$ este mijlocul $M$ al segmentului $${v}${w}$.`,
      `Proiecția segmentului $${u}O$ este $${u}M$, înălțimea triunghiului echilateral: $${u}M = \\frac{AB\\sqrt{3}}{2} = ${surd(a, 2, 3)}${cm}$.`,
    ),
    noFig: true,
    verify: () => {
      const p: Record<string, P3> = { A: [0, 0, 0], B: [a, 0, 0], C: [a / 2, (a * Math.sqrt(3)) / 2, 0] }
      const o = mid(p[v], [p[w][0], p[w][1], a])
      return near(dist(p[u], [o[0], o[1], 0]), (a * Math.sqrt(3)) / 2)
    },
  }
}

/** Variant 1, problem 6 (with the figure of the prism) */
export function cmVarAntOnPrism(rng: Rng): Made {
  const a = int(rng, 3, 30), h = int(rng, 4, 45)
  const sum = 6 * a + 3 * h
  const H = Math.min(12, Math.max(5, (10 * h) / a))
  const y = 5 * Math.sqrt(3)
  const p: Record<string, P3> = { A: [0, 0, 0], B: [10, 0, 0], C: [5, y, 0], "A'": [0, 0, H], "B'": [10, 0, H], "C'": [5, y, H] }
  const way = root(9 * a * a + h * h)
  return {
    text: lines(
      `Prisma triunghiulară regulată $ABCA'B'C'$ din figură are lungimea muchiei bazei $AB = ${a}${cm}$, iar suma lungimilor tuturor muchiilor de ${de(sum)} cm.`,
      'a) Calculați aria bazei prismei.',
      "b) O furnică pleacă din vârful $A$ și, mergând pe toate cele trei fețe laterale ale prismei, ajunge, pe drumul cel mai scurt, în punctul $A'$. Determinați lungimea drumului parcurs de furnică.",
    ),
    solution: lines(
      `a) $\\mathcal{A}_b = \\frac{AB^2\\sqrt{3}}{4} = ${surd(a * a, 4, 3)}${cm2}$.`,
      `b) Prisma are $6$ muchii ale bazelor și $3$ muchii laterale: $6 \\cdot ${a} + 3h = ${sum}$, deci $h = ${h}${cm}$.`,
      `Desfășurând suprafața laterală obținem un dreptunghi cu dimensiunile $3 \\cdot ${a} = ${3 * a}${cm}$ și $${h}${cm}$; drumul cel mai scurt este diagonala lui:`,
      show(`d = \\sqrt{${3 * a}^2 + ${h}^2} = ${way}${cm}`),
    ),
    fig: solidSketch(p, PRISM3, 170),
    verify: () => {
      // the shortest broken line A → a point of BB' → a point of CC' → A' on the unfolded faces
      const length = (s: number, t: number) => Math.hypot(a, s) + Math.hypot(a, t - s) + Math.hypot(a, h - t)
      const best = length(h / 3, (2 * h) / 3)
      return 6 * a + 3 * h === sum && near(best, Math.sqrt(9 * a * a + h * h)) && [-1, 1].every((e) => length(h / 3 + e, (2 * h) / 3) > best && length(h / 3, (2 * h) / 3 + e) > best)
    },
  }
}

/** Variant 6, problem 3 */
export function cmVarPrismLateral(rng: Rng): Made {
  const a = int(rng, 2, 30), h = int(rng, 3, 40)
  const S = 4 * a * h
  return {
    text: `O prismă patrulateră regulată, cu înălțimea de ${h} cm, are aria laterală de $${S}${cm2}$. Calculați lungimea muchiei bazei.`,
    solution: lines(`$\\mathcal{A}_l = 4 \\cdot l \\cdot h$, deci $4 \\cdot l \\cdot ${h} = ${S}$ și $l = ${a}${cm}$.`),
    noFig: true,
    verify: () => {
      const p = box(a, a, h)
      return 4 * dist(p.A, p.B) * dist(p.A, p["A'"]) === S
    },
  }
}

/** Variant 3, problem 6 */
export function cmVarPrismRightDihedral(rng: Rng): Made {
  const a = int(rng, 2, 40), h = 2 * a
  return {
    text: lines(
      `Fie $ABCDA'B'C'D'$ o prismă patrulateră regulată și $AD' \\cap A'D = \\{O\\}$. Se știe că $AB = ${a}${cm}$ și măsura unghiului dintre planele $(OBC)$ și $(OB'C')$ este de $90^\\circ$.`,
      `a) Demonstrați că înălțimea prismei are lungimea de ${de(h)} cm.`,
      'b) Calculați aria totală a prismei.',
    ),
    solution: lines(
      `a) Planele $(OBC)$ și $(OB'C')$ au în comun dreapta prin $O$ paralelă cu $BC$. Fie $M$ și $N$ mijloacele muchiilor $BC$ și $B'C'$. Atunci $OM$ și $ON$ sunt perpendiculare pe această dreaptă, deci $m(\\angle MON) = 90^\\circ$.`,
      `$OM = ON$, deci $\\triangle MON$ este dreptunghic isoscel, iar înălțimea lui din $O$, egală cu $AB$, este jumătate din ipotenuza $MN$. Deci $MN = 2 \\cdot AB = ${h}${cm}$, iar $MN$ este egală cu înălțimea prismei.`,
      `b) $\\mathcal{A}_t = 2 \\cdot ${a}^2 + 4 \\cdot ${a} \\cdot ${h} = ${10 * a * a}${cm2}$.`,
    ),
    noFig: true,
    verify: () => {
      const p = box(a, a, h)
      const o = mid(p.A, p["D'"])
      const n1 = normal(o, p.B, p.C), n2 = normal(o, p["B'"], p["C'"])
      return near(dot(n1, n2), 0) && 2 * a * a + 4 * a * h === 10 * a * a
    },
  }
}

/** Variant 5, problem 6 */
export function cmVarPrismTriangle(rng: Rng): Made {
  const a = 2 * int(rng, 1, 20), k = pick(rng, [3, 3, 4])
  const aa = k === 3 ? surd(a, 1, 3) : String(2 * a)
  const h = a * Math.sqrt(k)
  const S = k === 3 ? surd(a * a, 4, 7) : frac(3 * a * a, 4)
  const d = k === 3 ? surd(a, 2, 14) : surd(3 * a, 2, 2)
  const DO = k === 3 ? String(a) : surd(a, 2, 5)
  const BO = k === 3 ? surd(a, 1, 2) : frac(3 * a, 2)
  const height = surd(a, 2, 7)
  return {
    text: lines(
      `Se consideră prisma patrulateră regulată $ABCDA'B'C'D'$, în care $AB = ${a}${cm}$, $AA' = ${aa}${cm}$ și $AD' \\cap A'D = \\{O'\\}$.`,
      "a) Determinați aria triunghiului $BO'D$.",
      "b) Dacă $\\{P\\} = BO' \\cap D'C'$, calculați distanța de la punctul $P$ la dreapta $BD$.",
    ),
    solution: lines(
      "Precizare: punctul $P$ se află pe dreapta $D'C'$, în prelungirea muchiei.",
      `a) $BD = ${surd(a, 1, 2)}${cm}$, $DO' = \\frac{AD'}{2} = ${DO}${cm}$, iar $AB \\perp (ADD')$ dă $BO' = \\sqrt{AB^2 + AO'^2} = ${BO}${cm}$.`,
      k === 3
        ? `$\\triangle BO'D$ este isoscel cu $BD = BO'$; înălțimea din $B$ este $\\sqrt{BD^2 - \\left(\\frac{DO'}{2}\\right)^2} = ${height}${cm}$, deci $\\mathcal{A}_{BO'D} = ${S}${cm2}$.`
        : `$BD^2 + BO'^2 - DO'^2 = 2 \\cdot BD \\cdot BT$, unde $T$ este proiecția lui $O'$ pe $BD$: $BT = ${surd(3 * a, 4, 2)}${cm}$, $O'T = \\sqrt{BO'^2 - BT^2} = ${surd(3 * a, 4, 2)}${cm}$, deci $\\mathcal{A}_{BO'D} = \\frac{BD \\cdot O'T}{2} = ${S}${cm2}$.`,
      "b) $O'$ este mijlocul lui $AD'$ și $AB \\parallel D'P$, deci $O'$ este și mijlocul lui $BP$, iar $D'P = AB$.",
      `Proiecția lui $P$ pe $(ABC)$ este punctul $P_1$ cu $DP_1 = ${a}${cm}$, în prelungirea lui $CD$. Distanța de la $P_1$ la $BD$ este $\\frac{AB\\sqrt{2}}{2} = ${surd(a, 2, 2)}${cm}$.`,
      `Din teorema celor trei perpendiculare, $d(P, BD) = \\sqrt{AA'^2 + \\left(${surd(a, 2, 2)}\\right)^2} = ${d}${cm}$.`,
    ),
    noFig: true,
    verify: () => {
      const p = box(a, a, h)
      const o = mid(p.A, p["D'"])
      const P: P3 = [2 * o[0] - p.B[0], 2 * o[1] - p.B[1], 2 * o[2] - p.B[2]]
      const want = k === 3 ? [(a * a * Math.sqrt(7)) / 4, (a * Math.sqrt(14)) / 2] : [(3 * a * a) / 4, (3 * a * Math.SQRT2) / 2]
      return near(P[1], p["D'"][1]) && near(P[2], h) && near(area(p.B, o, p.D), want[0]) && near(toLine(P, p.B, p.D), want[1])
    },
  }
}

/** Variant 3, problem 4 */
export function cmVarCylinderVolume(rng: Rng): Made {
  const r = int(rng, 2, 15), g = int(rng, 2, 20)
  return {
    text: `Calculați volumul unui cilindru circular drept cu raza bazei de ${r} cm și generatoarea de ${g} cm.`,
    solution: lines(`La cilindru, înălțimea este egală cu generatoarea: $h = ${g}${cm}$.`, show(`V = \\pi R^2 h = \\pi \\cdot ${r}^2 \\cdot ${g} = ${pi(r * r * g)}${cm3}`)),
    noFig: true,
    verify: () => near(Math.PI * r ** 2 * g, r * r * g * Math.PI),
  }
}

/** Variant 4, problem 3 */
export function cmVarConeArea(rng: Rng): Made {
  const r = int(rng, 2, 15), g = r + int(rng, 1, 15)
  return {
    text: `Determinați aria totală a unui con circular drept cu raza de ${r} cm și generatoarea de ${g} cm.`,
    solution: show(`\\mathcal{A}_t = \\pi R G + \\pi R^2 = \\pi \\cdot ${r} \\cdot (${g} + ${r}) = ${pi(r * (r + g))}${cm2}`),
    noFig: true,
    // the lateral surface unrolls to a sector of radius g with the arc 2πr
    verify: () => near((2 * Math.PI * r * g) / 2 + Math.PI * r * r, r * (r + g) * Math.PI),
  }
}

/** Variant 5, problem 4 */
export function cmVarConeVolume(rng: Rng): Made {
  const r = int(rng, 1, 12), h = int(rng, 2, 24)
  return {
    text: `Determinați volumul unui con circular drept cu înălțimea de ${h} cm și diametrul bazei de ${2 * r} cm.`,
    solution: lines(`Raza bazei este $R = ${r}${cm}$.`, show(`V = \\frac{\\pi R^2 h}{3} = \\frac{\\pi \\cdot ${r}^2 \\cdot ${h}}{3} = ${pi(r * r * h, 3)}${cm3}`)),
    noFig: true,
    verify: () => {
      // thin discs
      let v = 0
      const n = 2000
      for (let i = 0; i < n; i++) v += Math.PI * (r * (1 - (i + 0.5) / n)) ** 2 * (h / n)
      return Math.abs(v - (Math.PI * r * r * h) / 3) < 1e-5 * v
    },
  }
}

/** Variant 6, problem 4 */
export function cmVarSphereArea(rng: Rng): Made {
  const r = int(rng, 2, 60)
  return {
    text: `Aria unui cerc mare al unei sfere este de $${pi(r * r)}${cm2}$. Calculați aria sferei.`,
    solution: lines(`Cercul mare are raza egală cu raza sferei: $\\pi R^2 = ${pi(r * r)}$, deci $R = ${r}${cm}$.`, show(`\\mathcal{A} = 4\\pi R^2 = ${pi(4 * r * r)}${cm2}`)),
    noFig: true,
    verify: () => near(4 * Math.PI * Math.sqrt((r * r * Math.PI) / Math.PI) ** 2, 4 * r * r * Math.PI),
  }
}

export const KINDS: Kind8[] = [
  { id: 'viii-cm41-quadratic', joins: 'viii-quadratic', label: '', topic: 'Algebră', forms: { 1: [], 2: [cmVarQuadratic], 3: [] } },
  { id: 'viii-cm41-expressions', joins: 'viii-expressions', label: '', topic: 'Algebră', forms: { 1: [], 2: [cmVarCubicIdentity, cmVarQuarticIdentity, cmVarSquaresIdentity, cmVarSquareOfDifference], 3: [] } },
  { id: 'viii-cm41-inequality', joins: 'viii-inequality', label: '', topic: 'Algebră', forms: { 1: [], 2: [cmVarInequalityInterval, cmVarNaturalSolution], 3: [] } },
  { id: 'viii-cm41-function', joins: 'viii-function', label: '', topic: 'Algebră', forms: { 1: [], 2: [cmVarPointOnGraph, cmVarLineTriangle, cmVarCentroidThird], 3: [cmVarParallelDistance, cmVarAreaAndDistance] } },
  { id: 'viii-cm41-space', joins: 'viii-space', label: '', topic: 'Geometrie', forms: { 1: [], 2: [cmVarProjectionSegment], 3: [] } },
  { id: 'viii-cm41-dihedral', joins: 'viii-dihedral', label: '', topic: 'Geometrie', forms: { 1: [], 2: [cmVarSquareFacePrism], 3: [] } },
  { id: 'viii-cm41-prisms', joins: 'viii-prisms', label: '', topic: 'Geometrie', forms: { 1: [], 2: [cmVarAntOnPrism, cmVarPrismLateral], 3: [cmVarPrismRightDihedral, cmVarPrismTriangle] } },
  { id: 'viii-cm41-cuboid', joins: 'viii-cuboid', label: '', topic: 'Geometrie', forms: { 1: [], 2: [cmVarCubeFromDiagonal, cmVarBoxDiagonal, cmVarCubeEdges], 3: [cmVarCubeTriangle] } },
  { id: 'viii-cm41-pyramids', joins: 'viii-pyramids', label: '', topic: 'Geometrie', forms: { 1: [], 2: [cmVarPyramidLines], 3: [cmVarTetraProjection, cmVarRightApexPyramid] } },
  { id: 'viii-cm41-frustums', joins: 'viii-frustums', label: '', topic: 'Geometrie', forms: { 1: [], 2: [cmVarSphereArea], 3: [] } },
  { id: 'viii-cm41-round', joins: 'viii-round', label: '', topic: 'Geometrie', forms: { 1: [], 2: [cmVarCylinderVolume, cmVarConeArea, cmVarConeVolume], 3: [] } },
]
