// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), part II: "Recapitulare finală — Teme de recapitulare"
// (p. 233–245, Temele 1–10), photographed by the user, read on 1 December 2026. The themes repeat the whole year;
// only the exercises of a kind the lessons did not give are here, each joined to the type of its theme: through
// PUISOR (vi-sets, vi-gcd-lcm, vi-ratios, vi-data, vi-lines-circle, vi-rational-ops, vi-triangle) or through
// bookProportion (vi-proportion, vi-angles, vi-integers, vi-percent). Levels by content (the themes have no stars).
// Proofs (most of Teme 6, 7 and 10) are skipped.
import type { Made } from './generators'
import { int, pick, shuffle, type Rng } from './tex'
import type { GradeKind } from './grade6book1'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const deg = (n: number) => `${n}^\\circ`
const ang = (s: string) => `\\angle ${s}`
const dm = (m: number) => (m % 60 ? `${Math.floor(m / 60)}^\\circ ${m % 60}'` : deg(m / 60))
const num = (x: number) => String(Math.round(x * 1000) / 1000).replace('.', '{,}')
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b
const fr = (p: number, q: number) => { const g = gcd(p, q); const [a, b] = [p / g, q / g]; return b === 1 ? `${a}` : `\\dfrac{${a}}{${b}}` }
const divisors = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0)
const set = (xs: (number | string)[]) => (xs.length ? `\\{${xs.join(', ')}\\}` : '\\varnothing')
const par = (n: number) => (n < 0 ? `(${n})` : `${n}`)

// ================= Tema 1: Mulțimi =================

/** {c ∈ N | a ≤ c² ≤ b}, {d ∈ N | a ≤ d³ ≤ b}, {e ∈ N | a < e² − 1 ≤ b} (p. 233, T1.6). */
export function recSetPowers(rng: Rng): Made {
  const a = int(rng, 2, 30), b = a + int(rng, 20, 90)
  const c = int(rng, 2, 20), d = c + int(rng, 60, 300)
  const e = int(rng, 3, 20), f = e + int(rng, 30, 100)
  const C = Array.from({ length: 12 }, (_, i) => i).filter((x) => a <= x * x && x * x <= b)
  const D = Array.from({ length: 8 }, (_, i) => i).filter((x) => c <= x ** 3 && x ** 3 <= d)
  const E = Array.from({ length: 12 }, (_, i) => i).filter((x) => e < x * x - 1 && x * x - 1 <= f)
  return {
    text: `Determinați elementele mulțimilor: $C = \\{c \\in \\mathbb{N} \\mid ${a} \\le c^2 \\le ${b}\\}$, $D = \\{d \\in \\mathbb{N} \\mid ${c} \\le d^3 \\le ${d}\\}$, $E = \\{e \\in \\mathbb{N} \\mid ${e} < e^2 - 1 \\le ${f}\\}$.`,
    solution: lines(
      `Pătratele perfecte: $0, 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121$; cele între ${a} și ${b} sunt pătratele lui ${C.join(', ') || 'niciun număr'}, deci $C = ${set(C)}$.`,
      `Cuburile: $0, 1, 8, 27, 64, 125, 216, 343$; cele între ${c} și ${d}: $D = ${set(D)}$.`,
      `$${e} < e^2 - 1 \\le ${f}$ înseamnă $${e + 1} < e^2 \\le ${f + 1}$, deci $E = ${set(E)}$.`,
    ),
    noFig: true,
    verify: () => C.length > 0 && D.length > 0 && E.length > 0,
  }
}

/** D_a ∪ D_b, D_a ∩ D_b; M_a ∩ M_b (p. 234, T1.14). */
export function recSetDivisors(rng: Rng): Made {
  let a, b
  do { a = int(rng, 6, 40); b = int(rng, 6, 40) } while (a === b || gcd(a, b) === 1 || divisors(a).length + divisors(b).length > 16)
  const Da = divisors(a), Db = divisors(b)
  const U = [...new Set([...Da, ...Db])].sort((x, y) => x - y), I = Da.filter((x) => Db.includes(x))
  const p = int(rng, 2, 9), q = int(rng, 2, 9)
  if (p === q) return recSetDivisors(rng)
  const m = lcm(p, q)
  return {
    text: `Se notează cu $D_n$, respectiv $M_n$, mulțimea divizorilor, respectiv mulțimea multiplilor numărului natural $n$. Scrieți mulțimile: a) $D_{${a}}$, $D_{${b}}$, $D_{${a}} \\cup D_{${b}}$ și $D_{${a}} \\cap D_{${b}}$; b) $M_{${p}}$, $M_{${q}}$ și $M_{${p}} \\cap M_{${q}}$.`,
    solution: lines(
      `a) $D_{${a}} = ${set(Da)}$, $D_{${b}} = ${set(Db)}$, $D_{${a}} \\cup D_{${b}} = ${set(U)}$, $D_{${a}} \\cap D_{${b}} = ${set(I)} = D_{${gcd(a, b)}}$.`,
      `b) $M_{${p}} = \\{0, ${p}, ${2 * p}, ${3 * p}, \\ldots\\}$, $M_{${q}} = \\{0, ${q}, ${2 * q}, ${3 * q}, \\ldots\\}$, iar $M_{${p}} \\cap M_{${q}} = \\{0, ${m}, ${2 * m}, \\ldots\\} = M_{${m}}$ (multiplii celui mai mic multiplu comun, $[${p}, ${q}] = ${m}$).`,
    ),
    noFig: true,
    verify: () => I.length === divisors(gcd(a, b)).length,
  }
}

// ================= Tema 2: Divizibilitate =================

/** The same remainder, or remainders one (or k) less than the divisors (p. 234, T2.5–7). */
export function recRemainders(rng: Rng): Made {
  if (rng() < 0.5) {
    let a, b, r
    do { a = int(rng, 4, 20); b = int(rng, 6, 30); r = int(rng, 1, 9) } while (a === b || r >= Math.min(a, b) || lcm(a, b) > 200)
    const m = lcm(a, b)
    return {
      text: `Aflați cel mai mic număr natural care, împărțit pe rând la ${a} și la ${b}, dă același rest ${r} și câtul diferit de zero.`,
      solution: lines(
        `Fie $n$ numărul: $n - ${r}$ se împarte exact la ${a} și la ${b}, deci este multiplu comun al lor. Cum câturile sunt nenule, $n - ${r} \\ne 0$.`,
        `Cel mai mic multiplu comun nenul: $[${a}, ${b}] = ${m}$, deci $n = ${m} + ${r} = ${m + r}$.`,
      ),
      noFig: true,
      verify: () => (m + r) % a === r && (m + r) % b === r,
    }
  }
  let ds: number[], k: number
  do { ds = shuffle(rng, [4, 5, 6, 7, 8, 9, 10, 12, 15]).slice(0, 3).sort((x, y) => x - y); k = int(rng, 1, 3) } while (ds[0] <= k || lcm(lcm(ds[0], ds[1]), ds[2]) > 400)
  const m = lcm(lcm(ds[0], ds[1]), ds[2])
  return {
    text: `Determinați cel mai mic număr natural care împărțit la ${ds[0]} dă restul ${ds[0] - k}, împărțit la ${ds[1]} dă restul ${ds[1] - k} și împărțit la ${ds[2]} dă restul ${ds[2] - k}.`,
    solution: lines(
      `Fiecare rest este cu ${k} mai mic decât împărțitorul, deci $n + ${k}$ se împarte exact la ${ds.join(', ')}.`,
      `$n + ${k}$ este cel mai mic multiplu comun nenul: $[${ds.join(', ')}] = ${m}$, deci $n = ${m} - ${k} = ${m - k}$.`,
    ),
    noFig: true,
    verify: () => ds.every((d) => (m - k) % d === d - k),
  }
}

/** Three numbers divided by the same number give given remainders: the divisor (p. 234, T2.8). */
export function recCommonDivisor(rng: Rng): Made {
  const d = pick(rng, [12, 13, 14, 15, 16, 17, 18, 19, 21, 23, 24, 25, 27, 29, 31, 35, 37])
  const rs = [int(rng, 1, 4), int(rng, 5, 7), int(rng, 8, 11)].filter((r) => r < d)
  if (rs.length < 3) return recCommonDivisor(rng)
  const ns = rs.map((r) => d * int(rng, 10, 90) + r)
  const g = gcd(gcd(ns[0] - rs[0], ns[1] - rs[1]), ns[2] - rs[2])
  const ok = divisors(g).filter((x) => x > rs[2])
  return {
    text: `Numerele ${ns.join(', ')} împărțite la același număr natural dau resturile ${rs.join(', ')}, respectiv. Determinați împărțitorul.`,
    solution: lines(
      `Împărțitorul $d$ divide ${ns.map((n, i) => `$${n} - ${rs[i]} = ${n - rs[i]}$`).join(', ')}, deci divide c.m.m.d.c. al lor, $${g}$.`,
      `Restul este mai mic decât împărțitorul, deci $d > ${rs[2]}$. Divizorii lui ${g} mai mari decât ${rs[2]}: $d \\in ${set(ok)}$.`,
    ),
    noFig: true,
    verify: () => ok.includes(d) && ok.every((x) => ns.every((n, i) => n % x === rs[i])),
  }
}

/** How many of 1, …, N are divisible by a, by b, by both, by a or b (p. 235, T2.16). */
export function recCountMultiples(rng: Rng): Made {
  let a, b
  do { a = int(rng, 4, 30); b = int(rng, 6, 45) } while (a >= b || gcd(a, b) === 1 || b % a === 0)
  const N = pick(rng, [1000, 2024, 2025, 2026, 500, 3000])
  const m = lcm(a, b)
  const [na, nb, nm] = [Math.floor(N / a), Math.floor(N / b), Math.floor(N / m)]
  return {
    text: `Se consideră mulțimea $M = \\{1, 2, 3, \\ldots, ${N}\\}$. Aflați câte elemente ale mulțimii $M$ sunt divizibile cu: a) ${a}; b) ${b}; c) ${a} și ${b}; d) ${a} sau ${b}.`,
    solution: lines(
      `a) $${N} : ${a} = ${na}$ rest ${N % a}, deci ${na} numere.`,
      `b) $${N} : ${b} = ${nb}$ rest ${N % b}, deci ${nb} numere.`,
      `c) Divizibile cu ${a} și cu ${b} înseamnă divizibile cu $[${a}, ${b}] = ${m}$: ${nm} numere.`,
      `d) $${na} + ${nb} - ${nm} = ${na + nb - nm}$ numere (cele divizibile cu amândouă au fost numărate de două ori).`,
    ),
    noFig: true,
    verify: () => na + nb - nm > 0,
  }
}

/** (a, b) = d and a + b = s: the pairs (p. 235, T2.15 a). */
export function recGcdSum(rng: Rng): Made {
  const d = int(rng, 4, 30), k = pick(rng, [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18])
  const pairs: number[][] = []
  for (let x = 1; x < k; x++) if (gcd(x, k - x) === 1 && x <= k - x) pairs.push([x, k - x])
  return {
    text: `Determinați perechile de numere naturale $a$ și $b$, cu $a \\le b$, pentru care $(a, b) = ${d}$ și $a + b = ${d * k}$.`,
    solution: lines(
      `Scriem $a = ${d}x$, $b = ${d}y$ cu $(x, y) = 1$: $${d}(x + y) = ${d * k}$, deci $x + y = ${k}$.`,
      `Perechile de numere prime între ele cu suma ${k} și $x \\le y$: ${pairs.map(([x, y]) => `$(${x}, ${y})$`).join(', ')}.`,
      `Deci $(a, b) \\in \\{${pairs.map(([x, y]) => `(${d * x}, ${d * y})`).join(', ')}\\}$.`,
    ),
    noFig: true,
    verify: () => pairs.every(([x, y]) => gcd(d * x, d * y) === d),
  }
}

// ================= Tema 3: Rapoarte și proporții =================

/** Two squares: the ratio of perimeters, sides, areas (p. 235–236, T3.7–8). */
export function recSquaresRatio(rng: Rng): Made {
  let p, q
  do { p = int(rng, 1, 15); q = int(rng, 2, 16) } while (p >= q || gcd(p, q) !== 1)
  const fromArea = rng() < 0.5
  return {
    text: fromArea
      ? `Raportul ariilor a două pătrate este $${fr(p * p, q * q)}$. Calculați raportul laturilor și raportul perimetrelor pătratelor respective.`
      : `Raportul perimetrelor a două pătrate este $${fr(p, q)}$. Calculați raportul laturilor și raportul ariilor pătratelor respective.`,
    solution: fromArea
      ? lines(`$\\dfrac{l_1^2}{l_2^2} = ${fr(p * p, q * q)} = \\left(${fr(p, q)}\\right)^2$, deci $\\dfrac{l_1}{l_2} = ${fr(p, q)}$.`, `$\\dfrac{P_1}{P_2} = \\dfrac{4l_1}{4l_2} = ${fr(p, q)}$.`)
      : lines(`$\\dfrac{P_1}{P_2} = \\dfrac{4l_1}{4l_2} = \\dfrac{l_1}{l_2} = ${fr(p, q)}$.`, `$\\dfrac{A_1}{A_2} = \\dfrac{l_1^2}{l_2^2} = \\left(${fr(p, q)}\\right)^2 = ${fr(p * p, q * q)}$.`),
    noFig: true,
    verify: () => gcd(p, q) === 1,
  }
}

/** x/y = p/q: the values of expressions in x and y (p. 235, T3.3–4). */
export function recRatioExpr(rng: Rng): Made {
  let p, q
  do { p = int(rng, 1, 9); q = int(rng, 2, 9) } while (p === q || gcd(p, q) !== 1)
  const a = int(rng, 2, 7), b = int(rng, 1, 5)
  if (rng() < 0.5) {
    return {
      text: `Știind că $\\dfrac{x}{y} = ${fr(p, q)}$, calculați: a) $\\dfrac{x}{x + y}$; b) $\\dfrac{y - x}{y}$; c) $\\dfrac{${a}x + y}{x + ${b === 1 ? '' : b}y}$.`,
      solution: lines(
        `Fie $x = ${p}k$, $y = ${q}k$, $k \\ne 0$.`,
        `a) $\\dfrac{${p}k}{${p + q}k} = ${fr(p, p + q)}$; b) $\\dfrac{${q - p}k}{${q}k} = ${q - p < 0 ? '-' + fr(p - q, q) : fr(q - p, q)}$; c) $\\dfrac{${a * p + q}k}{${p + b * q}k} = ${fr(a * p + q, p + b * q)}$.`,
      ),
      noFig: true,
      verify: () => p + b * q !== 0,
    }
  }
  // (m x − n y) / (c x) = r/s ⇒ x/y
  const m = int(rng, 3, 15), n = int(rng, 1, 9), c = int(rng, 2, 5)
  // choose x/y = p/q, then the ratio is (m p − n q)/(c p)
  const top = m * p - n * q
  if (top <= 0) return recRatioExpr(rng)
  return {
    text: `Știind că $\\dfrac{${m}x - ${n}y}{${c}x} = ${fr(top, c * p)}$, calculați $\\dfrac{x}{y}$ și $\\dfrac{${a}x + ${b}y}{y}$.`,
    solution: lines(
      `Produsul mezilor este egal cu produsul extremilor: $${(c * p) / gcd(top, c * p)}(${m}x - ${n}y) = ${top / gcd(top, c * p)} \\cdot ${c}x$, adică $${(c * p * m) / gcd(top, c * p)}x - ${(c * p * n) / gcd(top, c * p)}y = ${(top * c) / gcd(top, c * p)}x$.`,
      `$${(c * p * m - top * c) / gcd(top, c * p)}x = ${(c * p * n) / gcd(top, c * p)}y$, deci $\\dfrac{x}{y} = ${fr(p, q)}$.`,
      `$\\dfrac{${a}x + ${b}y}{y} = ${a} \\cdot \\dfrac{x}{y} + ${b} = ${a} \\cdot ${fr(p, q)} + ${b} = ${fr(a * p + b * q, q)}$.`,
    ),
    noFig: true,
    verify: () => (c * p * m - top * c) * p === c * p * n * q,
  }
}

/** A map scale: a real distance on the map, or the same distance on two maps (p. 236, T3.15–16). */
export function recMapScale(rng: Rng): Made {
  if (rng() < 0.5) {
    const s = pick(rng, [100000, 200000, 250000, 500000, 1000000, 2000000])
    const km = int(rng, 2, 60) * pick(rng, [5, 10])
    const cm = (km * 100000) / s
    return {
      text: `O hartă are scara $\\dfrac{1}{${s}}$. Ce lungime va corespunde pe această hartă unei distanțe de ${km} km?`,
      solution: `$${km}$ km $= ${km * 100000}$ cm; pe hartă: $${km * 100000} : ${s} = ${num(cm)}$ cm.`,
      noFig: true,
      verify: () => cm > 0,
    }
  }
  const e1 = int(rng, 5, 7), a = int(rng, 1, 6), b = e1 - a
  const L = int(rng, 2, 12)
  const real = L * 10 ** e1
  const second = 2 ** a * 5 ** (b + 1)
  return {
    text: `Pe o hartă cu scara $\\dfrac{1}{10^{${e1}}}$, distanța dintre două orașe $A$ și $B$ este reprezentată printr-un segment cu lungimea de ${L} cm. Ce lungime va avea segmentul care va reprezenta distanța dintre orașele $A$ și $B$ pe o hartă cu scara $\\dfrac{1}{2^{${a}} \\cdot 5^{${b + 1}}}$?`,
    solution: lines(
      `Distanța reală: $${L} \\cdot 10^{${e1}}$ cm.`,
      `Pe a doua hartă: $\\dfrac{${L} \\cdot 10^{${e1}}}{2^{${a}} \\cdot 5^{${b + 1}}} = \\dfrac{${L} \\cdot 2^{${e1}} \\cdot 5^{${e1}}}{2^{${a}} \\cdot 5^{${b + 1}}} = ${L} \\cdot 2^{${e1 - a}} \\cdot 5^{${e1 - b - 1}} = ${num(real / second)}$ cm.`,
    ),
    noFig: true,
    verify: () => Math.abs(real / second - L * 2 ** (e1 - a) * 5 ** (e1 - b - 1)) < 1e-9,
  }
}

// ================= Tema 3–4: Procente, proporționalitate =================

/** After reading p% there are N pages left; a price reduced or raised (p. 236, T3.13; p. 241, T8.8). */
export function recPercentLeft(rng: Rng): Made {
  if (rng() < 0.5) {
    const p = pick(rng, [10, 20, 25, 30, 40, 60, 75, 80]), total = int(rng, 4, 40) * 20
    const left = total * (100 - p) / 100
    return {
      text: `După ce Mihaela a citit ${p}% dintr-o carte, a remarcat că mai are de citit încă ${left} de pagini. Câte pagini are cartea?`,
      solution: `Paginile rămase reprezintă $100\\% - ${p}\\% = ${100 - p}\\%$ din carte: $\\dfrac{${100 - p}}{100} \\cdot x = ${left}$, deci $x = ${left} \\cdot 100 : ${100 - p} = ${total}$ de pagini.`,
      noFig: true,
      verify: () => Number.isInteger(left),
    }
  }
  const P = int(rng, 2, 20) * 100, r = pick(rng, [5, 10, 12, 15, 20, 25, 30]), u = pick(rng, [5, 10, 20])
  const after = P * (100 - r) / 100
  return {
    text: `Prețul unui obiect este de ${P} de lei. a) După o reducere, prețul obiectului a devenit ${after} de lei. Calculați cu ce procent s-a redus prețul. b) Calculați ce preț va avea obiectul (cel inițial), dacă prețul acestuia crește cu ${u}%.`,
    solution: lines(
      `a) Reducerea: $${P} - ${after} = ${P - after}$ lei; $\\dfrac{${P - after}}{${P}} \\cdot 100\\% = ${r}\\%$.`,
      `b) $${P} + \\dfrac{${u}}{100} \\cdot ${P} = ${P} + ${P * u / 100} = ${P + P * u / 100}$ lei.`,
    ),
    noFig: true,
    verify: () => Number.isInteger(after),
  }
}

/** A number split in parts directly proportional with periodic decimals or inversely proportional (p. 236, T4.1–2, 9). */
export function recSplitPeriodic(rng: Rng): Made {
  if (rng() < 0.5) {
    // 0,(a) = a/9 and 0,b(c) = (bc − b)/90
    const a = int(rng, 1, 8), b = int(rng, 0, 4), c = int(rng, 1, 9)
    if (b === c) return recSplitPeriodic(rng)
    const p1 = 10 * b + c - b, q1 = 90, p2 = a * 10, // a/9 = 10a/90
      k = int(rng, 1, 6)
    const g = gcd(p1, p2), u = p1 / g, v = p2 / g
    const N = (u + v) * k * int(rng, 1, 4)
    const t = N / (u + v)
    return {
      text: `Împărțiți numărul ${N} în părți direct proporționale cu numerele $0{,}${b}(${c})$ și $0{,}(${a})$.`,
      solution: lines(
        `$0{,}${b}(${c}) = \\dfrac{${10 * b + c} - ${b}}{90} = ${fr(p1, q1)}$ și $0{,}(${a}) = ${fr(a, 9)} = ${fr(p2, 90)}$; raportul lor este $${p1} : ${p2} = ${u} : ${v}$.`,
        `Părțile sunt $${u}k$ și $${v}k$, cu $${u + v}k = ${N}$, deci $k = ${t}$: părțile sunt ${u * t} și ${v * t}.`,
      ),
      noFig: true,
      verify: () => Number.isInteger(t) && u * t + v * t === N,
    }
  }
  const ds = pick(rng, [[2, 3, 6], [2, 4, 8], [3, 4, 6], [2, 3, 4], [4, 6, 12], [3, 5, 15], [2, 5, 10]])
  const L = ds.reduce(lcm), ws = ds.map((d) => L / d), s = ws.reduce((x, y) => x + y)
  const k = int(rng, 2, 20), N = s * k
  return {
    text: `Împărțiți numărul ${N} în părți invers proporționale cu numerele ${ds.join(', ')}.`,
    solution: lines(
      `Invers proporționale cu ${ds.join(', ')} înseamnă direct proporționale cu ${ds.map((d) => `$\\frac{1}{${d}}$`).join(', ')}, adică (înmulțind cu ${L}) cu ${ws.join(', ')}.`,
      `$${ws.map((w) => (w === 1 ? '' : w) + 'k').join(' + ')} = ${s}k = ${N}$, deci $k = ${k}$: părțile sunt ${ws.map((w) => w * k).join(', ')}.`,
    ),
    noFig: true,
    verify: () => ws.map((w) => w * k).reduce((x, y) => x + y) === N,
  }
}

/** x/a = y/b = z/c with a linear combination or the product (p. 235, T3.5; p. 236, T4.11). */
export function recThreeRatios(rng: Rng): Made {
  const [a, b, c] = pick(rng, [[2, 3, 5], [2, 3, 7], [3, 4, 5], [2, 5, 6], [3, 5, 7], [2, 3, 4]])
  const k = int(rng, 1, 5)
  if (rng() < 0.5) {
    const m = int(rng, 1, 4), n = int(rng, 1, 4), p = int(rng, 1, 3)
    const s = (m * a + n * b - p * c) * k
    if (m * a + n * b - p * c <= 0) return recThreeRatios(rng)
    return {
      text: `Determinați numerele $x$, $y$ și $z$, știind că $\\dfrac{x}{${a}} = \\dfrac{y}{${b}} = \\dfrac{z}{${c}}$ și $${m === 1 ? '' : m}x + ${n === 1 ? '' : n}y - ${p === 1 ? '' : p}z = ${s}$.`,
      solution: lines(
        `Fie $x = ${a}k$, $y = ${b}k$, $z = ${c}k$: $${m * a}k + ${n * b}k - ${p * c}k = ${s}$, adică $${m * a + n * b - p * c}k = ${s}$, $k = ${k}$.`,
        `$x = ${a * k}$, $y = ${b * k}$, $z = ${c * k}$.`,
      ),
      noFig: true,
      verify: () => m * a * k + n * b * k - p * c * k === s,
    }
  }
  const P = a * b * c * k ** 3
  return {
    text: `Determinați numerele naturale $x$, $y$ și $z$, știind că $\\dfrac{x}{${a}} = \\dfrac{y}{${b}} = \\dfrac{z}{${c}}$ și $x \\cdot y \\cdot z = ${P}$.`,
    solution: lines(
      `Fie $x = ${a}k$, $y = ${b}k$, $z = ${c}k$: $${a * b * c}k^3 = ${P}$, deci $k^3 = ${k ** 3}$ și $k = ${k}$.`,
      `$x = ${a * k}$, $y = ${b * k}$, $z = ${c * k}$.`,
    ),
    noFig: true,
    verify: () => a * k * b * k * c * k === P,
  }
}

/** Two taps filling a pool (p. 237, T4.13). */
export function recTaps(rng: Rng): Made {
  const [a, b] = pick(rng, [[10, 15], [3, 6], [4, 12], [6, 12], [12, 24], [20, 30], [10, 40], [6, 30], [15, 30], [8, 24], [9, 18], [5, 20]])
  const t = (a * b) / (a + b)
  return {
    text: `Un robinet umple un bazin în ${a} ore. Un alt robinet umple același bazin în ${b} ore. Aflați în cât timp cele două robinete umplu împreună același bazin.`,
    solution: lines(
      `Într-o oră, primul robinet umple $\\dfrac{1}{${a}}$ din bazin, iar al doilea $\\dfrac{1}{${b}}$.`,
      `Împreună, într-o oră: $\\dfrac{1}{${a}} + \\dfrac{1}{${b}} = ${fr(a + b, a * b)}$ din bazin, deci bazinul se umple în $${fr(a * b, a + b)}$ ore${Number.isInteger(t) ? '' : ` ($${num(t)}$ ore)`}.`,
    ),
    noFig: true,
    verify: () => t < Math.min(a, b),
  }
}

/** Balls numbered 1 to N: a multiple of k, at most m; the complementary probability (p. 237, T4.14–15). */
export function recBalls(rng: Rng): Made {
  const N = pick(rng, [20, 25, 30, 40, 50, 60]), k = pick(rng, [3, 4, 5, 6, 7]), m = int(rng, 5, N - 5)
  const p = int(rng, 15, 85)
  const nk = Math.floor(N / k)
  return {
    text: `a) Într-o urnă sunt introduse bile identice, numerotate de la 1 la ${N}. Care este probabilitatea ca, extrăgând o bilă, aceasta să fie numerotată cu un număr multiplu de ${k}? Dar cu un număr mai mic sau egal cu ${m}? b) Într-o altă urnă sunt bile negre și roșii. Probabilitatea ca, extrăgând la întâmplare o bilă, aceasta să fie neagră este ${p}%. Care este probabilitatea de a extrage o bilă roșie?`,
    solution: lines(
      `a) Cazuri posibile: ${N}. Multiplii lui ${k} până la ${N}: ${nk}, deci $P = ${fr(nk, N)}$. Numerele de la 1 la ${m}: ${m}, deci $P = ${fr(m, N)}$.`,
      `b) Bila extrasă este fie neagră, fie roșie: $P = 100\\% - ${p}\\% = ${100 - p}\\%$.`,
    ),
    noFig: true,
    verify: () => nk > 0,
  }
}

// ================= Tema 5: Unghiul =================

/** An angle k times its complement, its supplement k times the angle, the supplement of the complement (p. 237, T5.5–6, 14). */
export function recAngleEquation(rng: Rng): Made {
  const v = int(rng, 0, 2)
  if (v === 0) {
    const k = pick(rng, [2, 3, 4, 5, 8, 9, 14, 17]), x = 90 * k / (k + 1)
    const s = pick(rng, [2, 3, 4, 5, 8, 9, 11, 14, 17, 19]), y = 180 / (s + 1)
    return {
      text: `a) Un unghi este de ${k} ori mai mare decât complementul său. Aflați măsura unghiului. b) Suplementul unui unghi este de ${s} ori mai mare decât unghiul. Aflați măsura unghiului.`,
      solution: lines(
        `a) $x = ${k}(90^\\circ - x)$, $${k + 1}x = ${deg(90 * k)}$, $x = ${dm(Math.round(x * 60))}$.`,
        `b) $180^\\circ - y = ${s}y$, $${s + 1}y = 180^\\circ$, $y = ${dm(Math.round(y * 60))}$.`,
      ),
      noFig: true,
      verify: () => Number.isInteger(x * 60) && Number.isInteger(y * 60),
    }
  }
  if (v === 1) {
    const a = int(rng, 91, 179), b = int(rng, 91, 179)
    return {
      text: `a) Calculați măsura unui unghi, știind că suplementul complementului său are măsura de $${deg(a)}$. b) Calculați măsura unui unghi, știind că măsura complementului suplementului său este de $${deg(b - 90)}$.`,
      solution: lines(
        `a) $180^\\circ - (90^\\circ - x) = 90^\\circ + x = ${deg(a)}$, deci $x = ${deg(a - 90)}$.`,
        `b) $90^\\circ - (180^\\circ - y) = y - 90^\\circ = ${deg(b - 90)}$, deci $y = ${deg(b)}$.`,
      ),
      noFig: true,
      verify: () => a - 90 > 0 && b - 90 > 0,
    }
  }
  // (90 − x)/p + (180 − x)·q/r = x
  const [p, q, r] = pick(rng, [[2, 1, 3], [2, 2, 3], [3, 1, 3], [2, 1, 2], [3, 2, 3], [4, 1, 2], [2, 1, 4]])
  // multiply by L = lcm(p, r)
  const L = lcm(p, r)
  const xnum = (90 * L) / p + (180 * q * L) / r, xden = L + L / p + (q * L) / r
  const x = xnum / xden
  if (!Number.isInteger(x * 60)) return recAngleEquation(rng)
  const half = p === 2 ? 'o doime' : p === 3 ? 'o treime' : 'un sfert'
  const part = `${q === 1 ? 'o' : q} ${r === 2 ? (q === 1 ? 'doime' : 'doimi') : r === 3 ? (q === 1 ? 'treime' : 'treimi') : (q === 1 ? 'pătrime' : 'pătrimi')}`
  return {
    text: `Adunând ${half} din măsura complementului unui unghi cu ${part} din măsura suplementului aceluiași unghi, obținem măsura unghiului respectiv. Aflați măsura unghiului.`,
    solution: lines(
      `$\\dfrac{90^\\circ - x}{${p}} + \\dfrac{${q === 1 ? '' : q}(180^\\circ - x)}{${r}} = x$. Înmulțim cu ${L}: $${L / p}(90^\\circ - x) + ${(q * L) / r}(180^\\circ - x) = ${L}x$.`,
      `$${(90 * L) / p + (180 * q * L) / r}^\\circ = ${xden}x$, deci $x = ${dm(Math.round(x * 60))}$.`,
    ),
    noFig: true,
    verify: () => Math.abs((90 - x) / p + (q * (180 - x)) / r - x) < 1e-9,
  }
}

/** Two lines meeting at O: ∠AOC − ∠AOD = d, or k·∠BOC = m·∠BOD (p. 237, T5.7). */
export function recConcurrentLines(rng: Rng): Made {
  if (rng() < 0.5) {
    const d = 2 * int(rng, 5, 80)
    const big = (180 + d) / 2, small = 180 - big
    return {
      text: `Dreptele $AB$ și $CD$ sunt concurente în punctul $O$. Determinați măsurile unghiurilor $AOC$ și $AOD$, știind că diferența lor este de $${deg(d)}$ ($${ang('AOC')} > ${ang('AOD')}$).`,
      solution: lines(
        `Unghiurile $AOC$ și $AOD$ sunt adiacente suplementare: $${ang('AOC')} + ${ang('AOD')} = 180^\\circ$ și $${ang('AOC')} - ${ang('AOD')} = ${deg(d)}$.`,
        `$${ang('AOC')} = (180^\\circ + ${deg(d)}) : 2 = ${deg(big)}$, $${ang('AOD')} = ${deg(small)}$.`,
      ),
      noFig: true,
      verify: () => small > 0,
    }
  }
  let k, m
  do { k = int(rng, 2, 9); m = int(rng, 2, 9) } while (k === m || gcd(k, m) !== 1 || 180 * 60 % (k + m) !== 0)
  // k·BOC = m·BOD ⇒ BOC = m t, BOD = k t, sum 180
  const t = (180 * 60) / (k + m)
  const boc = m * t, bod = k * t
  return {
    text: `Dreptele $AB$ și $CD$ sunt concurente în punctul $O$. Determinați măsurile unghiurilor $AOC$ și $AOD$, știind că $${k} \\cdot ${ang('BOC')} = ${m} \\cdot ${ang('BOD')}$.`,
    solution: lines(
      `$${ang('BOC')} + ${ang('BOD')} = 180^\\circ$ și $\\dfrac{${ang('BOC')}}{${m}} = \\dfrac{${ang('BOD')}}{${k}}$, deci $${ang('BOC')} = ${m}t$, $${ang('BOD')} = ${k}t$, $${k + m}t = 180^\\circ$, $t = ${dm(t)}$.`,
      `$${ang('BOC')} = ${dm(boc)}$, $${ang('BOD')} = ${dm(bod)}$. Unghiurile opuse la vârf: $${ang('AOD')} = ${ang('BOC')} = ${dm(boc)}$, $${ang('AOC')} = ${ang('BOD')} = ${dm(bod)}$.`,
    ),
    noFig: true,
    verify: () => boc + bod === 180 * 60,
  }
}

/** A, O, B collinear, OM the bisector of AON, ∠NOB = ∠AON + d (p. 237, T5.8). */
export function recBisectorLine(rng: Rng): Made {
  const d = 2 * int(rng, 2, 60)
  const aon = (180 - d) / 2
  const bom = 180 * 60 - (aon * 60) / 2
  return {
    text: `Se consideră punctele coliniare $A$, $O$, $B$ și punctele $M$ și $N$ situate în același semiplan determinat de dreapta $AB$, astfel încât semidreapta $OM$ să fie bisectoarea unghiului $AON$, iar $${ang('NOB')} = ${ang('AON')} + ${deg(d)}$. Aflați măsurile unghiurilor $AON$ și $BOM$.`,
    solution: lines(
      `$${ang('AON')} + ${ang('NOB')} = 180^\\circ$, deci $2 \\cdot ${ang('AON')} + ${deg(d)} = 180^\\circ$ și $${ang('AON')} = ${deg(aon)}$.`,
      `$${ang('AOM')} = ${dm(aon * 30)}$, deci $${ang('BOM')} = 180^\\circ - ${dm(aon * 30)} = ${dm(bom)}$.`,
    ),
    noFig: true,
    verify: () => aon > 0,
  }
}

/** Three angles around a point: ∠AOB = k·∠BOC and ∠AOB = ∠AOC − d (p. 238, T5.11). */
export function recAroundPoint(rng: Rng): Made {
  const k = int(rng, 2, 4), d = 10 * int(rng, 1, 8)
  // AOB = k x, BOC = x, AOC = k x + d; sum = (2k + 1) x + d = 360
  const x = (360 - d) / (2 * k + 1)
  if (!Number.isInteger(x) || k * x + d >= 180) return recAroundPoint(rng)
  return {
    text: `Unghiurile $AOB$, $BOC$ și $AOC$ sunt unghiuri în jurul punctului $O$. Știind că măsura unghiului $AOB$ este de ${k === 2 ? 'două' : k === 3 ? 'trei' : 'patru'} ori mai mare decât măsura unghiului $BOC$ și cu $${deg(d)}$ mai mică decât măsura unghiului $AOC$, calculați măsurile unghiurilor $AOB$, $BOC$ și $AOC$.`,
    solution: lines(
      `Fie $${ang('BOC')} = x$: $${ang('AOB')} = ${k}x$, $${ang('AOC')} = ${k}x + ${deg(d)}$. Suma unghiurilor în jurul unui punct: $x + ${k}x + ${k}x + ${deg(d)} = 360^\\circ$.`,
      `$${2 * k + 1}x = ${deg(360 - d)}$, $x = ${deg(x)}$: $${ang('BOC')} = ${deg(x)}$, $${ang('AOB')} = ${deg(k * x)}$, $${ang('AOC')} = ${deg(k * x + d)}$.`,
    ),
    noFig: true,
    verify: () => x + 2 * k * x + d === 360 && k * x + d < 180 * 2,
  }
}

/** ∠AOB, ∠BOC, ∠COD adjacent, together a straight angle, inversely proportional to three numbers (p. 239, T6.15). */
export function recInverseAngles(rng: Rng): Made {
  const ds = pick(rng, [[6, 3, 4], [6, 4, 3], [12, 6, 4], [6, 3, 3], [4, 6, 3], [12, 4, 6], [20, 5, 4]])
  const L = ds.reduce(lcm), ws = ds.map((d) => L / d), s = ws.reduce((x, y) => x + y)
  const t = 180 / s
  if (!Number.isInteger(t * 60)) return recInverseAngles(rng)
  const [a, b, c] = ws.map((w) => w * t)
  return {
    text: `Unghiurile $AOB$ și $BOD$ sunt unghiuri adiacente suplementare și semidreapta $OC$ este interioară unghiului $BOD$. Știind că măsurile unghiurilor $AOB$, $BOC$ și $COD$ sunt invers proporționale cu numerele ${ds.join(', ')}, calculați $${ang('COD')} - ${ang('AOB')}$.`,
    solution: lines(
      `Invers proporționale cu ${ds.join(', ')} înseamnă direct proporționale cu ${ws.join(', ')}: măsurile sunt $${ws.map((w) => (w === 1 ? '' : w) + 't').join('$, $')}$, cu suma $${s}t = 180^\\circ$, $t = ${dm(t * 60)}$.`,
      `$${ang('AOB')} = ${dm(a * 60)}$, $${ang('BOC')} = ${dm(b * 60)}$, $${ang('COD')} = ${dm(c * 60)}$, deci $${ang('COD')} - ${ang('AOB')} = ${dm((c - a) * 60)}$.`,
    ),
    noFig: true,
    verify: () => Math.abs(a + b + c - 180) < 1e-9 && c > a,
  }
}

/** Two parallels and a secant: two of the eight angles are x and k·x + d (p. 238, T6.5). */
export function recEightAngles(rng: Rng): Made {
  const k = int(rng, 2, 4), d = 10 * int(rng, -3, 6)
  const x = (180 - d) / (k + 1)
  if (!Number.isInteger(x) || x <= 0 || x === 90 || k * x + d <= 0) return recEightAngles(rng)
  const y = 180 - x
  const expr = `${k}x^\\circ ${d < 0 ? '-' : '+'} ${Math.abs(d)}^\\circ`.replace(' + 0^\\circ', '')
  return {
    text: `Două drepte paralele $a$ și $b$, intersectate de secanta $d$, determină opt unghiuri. Măsurile a două dintre cele opt unghiuri sunt exprimate în grade prin $x^\\circ$ și $${expr}$, iar unghiurile nu sunt congruente. Calculați măsurile celor opt unghiuri.`,
    solution: lines(
      `Cele opt unghiuri au doar două măsuri, suplementare. Unghiurile nu sunt congruente, deci $x + ${k}x ${d < 0 ? '-' : '+'} ${Math.abs(d)} = 180$, $${k + 1}x = ${180 - d}$, $x = ${x}$.`,
      `Patru unghiuri au $${deg(x)}$, iar celelalte patru au $${deg(y)}$.`,
    ),
    noFig: true,
    verify: () => k * x + d === y,
  }
}

// ================= Tema 7: Cercul =================

/** Arcs inversely or directly proportional; central angles; the arc of a fraction of the right angle (p. 239–240, T7.1, 8, 10). */
export function recArcsProportional(rng: Rng): Made {
  const inv = rng() < 0.5
  const ds = inv ? pick(rng, [[6, 10, 15], [2, 3, 6], [3, 4, 6], [4, 6, 12], [2, 4, 4], [3, 6, 6]]) : pick(rng, [[7, 5, 8], [1, 2, 3], [2, 3, 4], [3, 4, 5], [1, 3, 5], [2, 3, 7], [4, 5, 9]])
  const ws = inv ? ds.map((d) => ds.reduce(lcm) / d) : ds
  const s = ws.reduce((x, y) => x + y), t = 360 / s
  if (!Number.isInteger(t)) return recArcsProportional(rng)
  const arcs = ws.map((w) => w * t)
  const p = pick(rng, [10, 20, 30, 40, 50, 60, 70, 80])
  return {
    text: `a) Pe un cerc $\\mathcal{C}(O, r)$ se consideră punctele $A$, $B$, $C$, astfel încât măsurile arcelor $\\overset{\\frown}{AB}$, $\\overset{\\frown}{BC}$, $\\overset{\\frown}{CA}$ (care nu se suprapun) să fie ${inv ? 'invers' : 'direct'} proporționale cu numerele ${ds.join(', ')}. Aflați măsurile unghiurilor la centru $AOB$, $BOC$ și $COA$. b) Pe un alt cerc, măsura arcului mic $\\overset{\\frown}{MN}$ reprezintă ${p}% din măsura unui unghi drept. Aflați măsura unghiului la centru $MON$.`,
    solution: lines(
      inv ? `a) Invers proporționale cu ${ds.join(', ')} înseamnă direct proporționale cu ${ws.join(', ')}.` : '',
      `${inv ? '' : 'a) '}Arcele sunt $${ws.map((w) => (w === 1 ? '' : w) + 't').join('$, $')}$, iar suma lor este $360^\\circ$: $${s}t = 360^\\circ$, $t = ${deg(t)}$. Arcele au ${arcs.map(deg).map((x) => `$${x}$`).join(', ')}.`,
      `Unghiul la centru are măsura arcului cuprins: $${ang('AOB')} = ${deg(arcs[0])}$, $${ang('BOC')} = ${deg(arcs[1])}$, $${ang('COA')} = ${deg(arcs[2])}$.`,
      `b) $\\dfrac{${p}}{100} \\cdot 90^\\circ = ${dm(p * 54)}$, deci $${ang('MON')} = ${dm(p * 54)}$.`,
    ),
    noFig: true,
    verify: () => arcs.reduce((x, y) => x + y) === 360,
  }
}

/** M, N, P, Q clockwise with three arcs given: the fourth, MNP, ∠POQ, ∠MOQ; the major arc k times the minor (p. 240, T7.4, 11). */
export function recArcsChain(rng: Rng): Made {
  if (rng() < 0.5) {
    let a, b, c
    do { a = 10 * int(rng, 3, 14); b = 10 * int(rng, 3, 14); c = 10 * int(rng, 3, 14) } while (a + b + c >= 340 || 360 - a - b - c >= 180)
    const d = 360 - a - b - c
    return {
      text: `Pe un cerc de centru $O$ se iau punctele $M$, $N$, $P$, $Q$ în sensul mișcării acelor de ceas, astfel încât $\\overset{\\frown}{MN} = ${deg(a)}$, $\\overset{\\frown}{NP} = ${deg(b)}$ și $\\overset{\\frown}{PQ} = ${deg(c)}$. a) Calculați măsura arcului mic $\\overset{\\frown}{MQ}$ și măsura arcului $\\overset{\\frown}{MNP}$. b) Calculați măsurile unghiurilor $POQ$ și $MOQ$.`,
      solution: lines(
        `a) $\\overset{\\frown}{QM} = 360^\\circ - ${deg(a)} - ${deg(b)} - ${deg(c)} = ${deg(d)}$ (mai mic de $180^\\circ$, deci este arcul mic $MQ$); $\\overset{\\frown}{MNP} = ${deg(a)} + ${deg(b)} = ${deg(a + b)}$.`,
        `b) $${ang('POQ')} = \\overset{\\frown}{PQ} = ${deg(c)}$; $${ang('MOQ')} = \\overset{\\frown}{MQ} = ${deg(d)}$.`,
      ),
      noFig: true,
      verify: () => d > 0 && d < 180,
    }
  }
  const ks = shuffle(rng, [2, 3, 4, 5, 7, 8, 9, 11, 14, 17]).slice(0, 3).sort((x, y) => x - y)
  const sol = ks.map((k, i) => {
    const mn = 360 / (k + 1)
    return `${'abc'[i]}) $\\overset{\\frown}{MN} + ${k} \\cdot \\overset{\\frown}{MN} = 360^\\circ$, deci $\\overset{\\frown}{MN} = 360^\\circ : ${k + 1} = ${dm(Math.round(mn * 60))}$ și $\\overset{\\frown}{MPN} = ${dm(Math.round(k * mn * 60))}$.`
  })
  return {
    text: `Pe un cerc $\\mathcal{C}(O, r)$ se consideră punctele $M$ și $N$. Pe arcul mare $\\overset{\\frown}{MN}$ se ia un punct $P$. Calculați măsurile arcelor $\\overset{\\frown}{MN}$ (arcul mic) și $\\overset{\\frown}{MPN}$ în următoarele cazuri: ${ks.map((k, i) => `${'abc'[i]}) $\\overset{\\frown}{MPN} = ${k} \\cdot \\overset{\\frown}{MN}$`).join('; ')}.`,
    solution: lines(...sol),
    noFig: true,
    verify: () => ks.every((k) => Number.isInteger((360 * 60) / (k + 1))),
  }
}

// ================= Tema 8: Numere întregi =================

/** Points on an axis: A and B given, OM = m (two cases); |a| and |b| given and BC given (p. 241, T8.1–2). */
export function recAxisDistances(rng: Rng): Made {
  const a = -int(rng, 1, 12), b = int(rng, 1, 15), m = int(rng, 1, 9)
  const cases = [m, -m].map((x) => `$M(${x})$: $MA = |${x} - ${par(a)}| = ${Math.abs(x - a)}$, $MB = |${b} - ${par(x)}| = ${Math.abs(b - x)}$`)
  return {
    text: `Pe o axă de coordonate cu originea în punctul $O$ se consideră punctele $A$ și $B$ având coordonatele $${a}$, respectiv $${b}$, și un punct $M$ astfel încât $OM = ${m}$. Determinați lungimile segmentelor $OA$, $OB$, $MA$ și $MB$.`,
    solution: lines(
      `$OA = |${a}| = ${-a}$, $OB = ${b}$. Din $OM = ${m}$, punctul $M$ are coordonata $${m}$ sau $${-m}$.`,
      `${cases.join('; ')}.`,
    ),
    noFig: true,
    verify: () => m > 0,
  }
}

/** A number tripled, then … : the number, working backwards (p. 241, T8.6). */
export function recBackwards(rng: Rng): Made {
  const x = int(rng, -40, 200), a = int(rng, 2, 5), b = int(rng, 1, 15), c = int(rng, 2, 6), d = int(rng, 1, 15)
  const r = (a * x - b) * c - d
  const times = (k: number) => (k === 2 ? 'dublează' : k === 3 ? 'triplează' : k === 4 ? 'împătrește' : 'încincește')
  return {
    text: `Un număr întreg se ${times(a)} și din rezultat se scade ${b}. Noul rezultat se înmulțește cu ${c} și din el se scade ${d}, obținându-se $${r}$. Determinați numărul.`,
    solution: lines(
      `Mergem invers: $${par(r)} + ${d} = ${r + d}$; $${par(r + d)} : ${c} = ${(r + d) / c}$; $${par((r + d) / c)} + ${b} = ${(r + d) / c + b}$; $${par((r + d) / c + b)} : ${a} = ${x}$.`,
      `Numărul este $${x}$. Verificare: $(${a} \\cdot ${par(x)} - ${b}) \\cdot ${c} - ${d} = ${r}$.`,
    ),
    noFig: true,
    verify: () => (a * x - b) * c - d === r,
  }
}

/** E(n) = (−1)^n summed; ab + ac from a and b + c (p. 242, T8.13–14). */
export function recSignSums(rng: Rng): Made {
  const N = int(rng, 10, 2030)
  const sum = N % 2 === 0 ? 1 : 0
  const a = -int(rng, 2, 9), s = int(rng, -12, 12)
  if (s === 0) return recSignSums(rng)
  const k = int(rng, 1, 30)
  const rhs = a * s - k
  return {
    text: `a) Fie $E(n) = (-1)^n$, unde $n \\in \\mathbb{N}$. Calculați $E(0) + E(1) + E(2) + \\ldots + E(${N})$. b) Se știe că $ab + ac - ${k} = ${rhs}$. Calculați $b + c$, știind că $a = ${a}$.`,
    solution: lines(
      `a) $E(n) = 1$ pentru $n$ par și $-1$ pentru $n$ impar. Grupăm câte doi termeni: $(1 - 1) + (1 - 1) + \\ldots$ ${sum ? `și rămâne ultimul termen, $E(${N}) = 1$ (sunt ${N + 1} termeni, număr impar): suma este 1` : `(sunt ${N + 1} termeni, număr par): suma este 0`}.`,
      `b) $ab + ac = ${rhs} + ${k} = ${rhs + k}$, adică $a(b + c) = ${rhs + k}$, deci $b + c = ${rhs + k} : ${par(a)} = ${s}$.`,
    ),
    noFig: true,
    verify: () => a * s === rhs + k,
  }
}

/** x < 0 < y < m: expressions with moduli that do not depend on x and y (p. 242, T8.15). */
export function recModuli(rng: Rng): Made {
  const p = int(rng, 1, 6), m = int(rng, p + 4, 15), q = m + int(rng, 1, 6), r = int(rng, 1, 5)
  // a = |x − p| − |m − x| = (p − x) − (m − x) = p − m; b = |x − y| + |y − q| − |x − r| = (y − x) + (q − y) − (r − x) = q − r
  return {
    text: `Fie $x$ și $y$ numere întregi, astfel încât $x < 0 < y < ${m}$. Determinați numerele $a$ și $b$, știind că $a = |x - ${p}| - |${m} - x|$ și $b = |x - y| + |y - ${q}| - |x - ${r}|$.`,
    solution: lines(
      `Din $x < 0$: $x - ${p} < 0$, deci $|x - ${p}| = ${p} - x$; $${m} - x > 0$, deci $|${m} - x| = ${m} - x$. Atunci $a = ${p} - x - ${m} + x = ${p - m}$.`,
      `$x < y$, deci $|x - y| = y - x$; $y < ${m} < ${q}$, deci $|y - ${q}| = ${q} - y$; $x - ${r} < 0$, deci $|x - ${r}| = ${r} - x$. Atunci $b = y - x + ${q} - y - ${r} + x = ${q - r}$.`,
    ),
    noFig: true,
    verify: () => q > m,
  }
}

// ================= Tema 9: Numere raționale =================

/** After 1/k of a trip there are still d km to the half; spending fractions of the rest (p. 243, T9.9, 11). */
export function recFractionsTrip(rng: Rng): Made {
  if (rng() < 0.5) {
    const k = pick(rng, [3, 4, 5, 6, 8, 10]), L = k * 2 * int(rng, 3, 30)
    const d = L / 2 - L / k
    return {
      text: `După ce a parcurs $\\dfrac{1}{${k}}$ dintr-un traseu, un călător a constatat că mai are de parcurs încă ${d} km pentru a ajunge la jumătatea drumului. Calculați: a) lungimea întregului traseu; b) câți kilometri mai are de parcurs.`,
      solution: lines(
        `a) $\\dfrac{1}{2} - \\dfrac{1}{${k}} = ${fr(k - 2, 2 * k)}$ din traseu înseamnă ${d} km, deci traseul are $${d} : ${fr(k - 2, 2 * k)} = ${L}$ km.`,
        `b) Mai are $${L} - ${fr(L, k)} = ${L - L / k}$ km.`,
      ),
      noFig: true,
      verify: () => Number.isInteger(d) && d > 0,
    }
  }
  const [a, b, c] = pick(rng, [[25, 3, 4], [10, 3, 4], [5, 2, 3], [4, 3, 2], [6, 5, 4], [8, 7, 3], [9, 4, 5]])
  const left = int(rng, 2, 12) * (c - 1) * (b - 1) * (a - 1) / gcd(gcd((c - 1) * (b - 1), a - 1), 1)
  // S·(a−1)/a·(b−1)/b·(c−1)/c = left
  const S = (left * a * b * c) / ((a - 1) * (b - 1) * (c - 1))
  if (!Number.isInteger(S)) return recFractionsTrip(rng)
  const d1 = S / a, r1 = S - d1, d2 = r1 / b, r2 = r1 - d2, d3 = r2 / c
  return {
    text: `Din suma economisită, un elev a cheltuit în prima zi $\\dfrac{1}{${a}}$, a doua zi a cheltuit $\\dfrac{1}{${b}}$ din suma rămasă, a treia zi a cheltuit $\\dfrac{1}{${c}}$ din noul rest, rămânându-i pentru a patra zi suma de ${left} de lei. Calculați ce sumă a avut inițial și cât a cheltuit în fiecare zi.`,
    solution: lines(
      `Mergem invers: înainte de a treia zi avea $${left} : ${fr(c - 1, c)} = ${r2}$ lei; înainte de a doua zi, $${r2} : ${fr(b - 1, b)} = ${r1}$ lei; inițial, $${r1} : ${fr(a - 1, a)} = ${S}$ lei.`,
      `A cheltuit: în prima zi ${d1} lei, a doua zi ${d2} lei, a treia zi ${d3} lei, iar a patra zi i-au rămas ${left} lei.`,
    ),
    noFig: true,
    verify: () => [d1, d2, d3].every(Number.isInteger) && r2 - d3 === left,
  }
}

/** x·(1 − 1/2)(1 − 1/3)…(1 − 1/n) = m (p. 243, T9.15 b). */
export function recTelescopeProduct(rng: Rng): Made {
  const n = int(rng, 6, 2025), m = int(rng, 1, 9)
  return {
    text: `Rezolvați ecuația: $x \\cdot \\left(1 - \\dfrac{1}{2}\\right) \\cdot \\left(1 - \\dfrac{1}{3}\\right) \\cdot \\left(1 - \\dfrac{1}{4}\\right) \\cdot \\ldots \\cdot \\left(1 - \\dfrac{1}{${n}}\\right) = ${m}$.`,
    solution: lines(
      `$1 - \\dfrac{1}{k} = \\dfrac{k - 1}{k}$, deci produsul este $\\dfrac{1}{2} \\cdot \\dfrac{2}{3} \\cdot \\dfrac{3}{4} \\cdot \\ldots \\cdot \\dfrac{${n - 1}}{${n}} = \\dfrac{1}{${n}}$ (se simplifică numărătorul fiecărei fracții cu numitorul celei dinainte).`,
      `$\\dfrac{x}{${n}} = ${m}$, deci $x = ${m * n}$.`,
    ),
    noFig: true,
    verify: () => m * n > 0,
  }
}

// ================= Tema 10: Triunghiul =================

/** ∠A = 90°, AB and BC; the altitude AD and BD; the midpoint M of BC and MD (p. 245, T10.16). */
export function recAltitudeProjection(rng: Rng): Made {
  const t = pick(rng, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [12, 16, 20], [15, 20, 25], [8, 15, 17]])
  const k = int(rng, 1, 3) * pick(rng, [1, 2, 5]), [x, y, z] = rng() < 0.5 ? t : [t[1], t[0], t[2]]
  const ab = x * k * z, ac = y * k * z, bc = z * z * k
  // with legs ab, ac, hypotenuse bc: AD = ab·ac/bc, BD = ab²/bc
  const ad = (ab * ac) / bc, bd = (ab * ab) / bc, md = Math.abs(bc / 2 - bd)
  if (ab > 80 || bc > 100) return recAltitudeProjection(rng)
  return {
    text: `Se consideră un triunghi dreptunghic $ABC$ cu $${ang('A')} = 90^\\circ$, $AB = ${ab}$ cm și $BC = ${bc}$ cm. a) Calculați lungimea catetei $AC$. b) Dacă punctul $D$ este piciorul perpendicularei din vârful $A$ pe latura $BC$ și $AD = ${num(ad)}$ cm, calculați lungimea segmentului $BD$. c) Dacă punctul $M$ este mijlocul laturii $BC$, calculați lungimea segmentului $MD$.`,
    solution: lines(
      `a) Teorema lui Pitagora: $AC^2 = ${bc}^2 - ${ab}^2 = ${bc * bc - ab * ab}$, deci $AC = ${ac}$ cm.`,
      `b) În triunghiul dreptunghic $ADB$: $BD^2 = ${ab}^2 - ${num(ad)}^2 = ${num(bd * bd)}$, deci $BD = ${num(bd)}$ cm.`,
      `c) $BM = \\dfrac{BC}{2} = ${num(bc / 2)}$ cm. Punctele $B$, $D$, $M$ se află pe latura $BC$, deci $MD = |BM - BD| = |${num(bc / 2)} - ${num(bd)}| = ${num(md)}$ cm.`,
    ),
    noFig: true,
    verify: () => ab * ab + ac * ac === bc * bc,
  }
}

/** Two equilateral triangles ACE, ADF on a segment AB, on opposite sides: angles (p. 243, T10.1 a). */
export function recTwoEquilateral(rng: Rng): Made {
  const a = 2 * int(rng, 3, 20), c = int(rng, 1, a / 2 - 1)
  return {
    text: `Pe un segment $AB = ${a}$ cm se consideră punctele $C$ și $D$, astfel încât $D \\in CB$ și $AC = BD = ${c}$ cm. De o parte a dreptei $AB$ se construiește triunghiul echilateral $ACE$, iar de cealaltă parte a dreptei $AB$ se construiește triunghiul echilateral $ADF$. a) Calculați măsurile unghiurilor $EAF$, $BDF$ și $ECB$. b) Calculați perimetrele triunghiurilor $ACE$ și $ADF$.`,
    solution: lines(
      `a) $${ang('EAF')} = ${ang('EAC')} + ${ang('CAF')} = 60^\\circ + 60^\\circ = 120^\\circ$ ($C$ și $D$ sunt pe aceeași semidreaptă $AB$). $${ang('BDF')} = 180^\\circ - ${ang('ADF')} = 120^\\circ$ și $${ang('ECB')} = 180^\\circ - ${ang('ACE')} = 120^\\circ$.`,
      `b) $\\mathcal{P}_{ACE} = 3 \\cdot ${c} = ${3 * c}$ cm; $AD = AB - BD = ${a} - ${c} = ${a - c}$ cm, deci $\\mathcal{P}_{ADF} = ${3 * (a - c)}$ cm.`,
    ),
    noFig: true,
    verify: () => a - c > c,
  }
}

export const KINDS: GradeKind[] = [
  { id: 'vi-book-recap-sets', label: 'Recapitulare: mulțimi', topic: 'Algebră', joins: 'vi-sets', forms: { 1: [recSetDivisors], 2: [recSetPowers], 3: [] } },
  { id: 'vi-book-recap-gcd', label: 'Recapitulare: divizibilitate', topic: 'Algebră', joins: 'vi-gcd-lcm', forms: { 1: [], 2: [recRemainders, recCountMultiples, recGcdSum], 3: [recCommonDivisor] } },
  { id: 'vi-book-recap-ratios', label: 'Recapitulare: rapoarte', topic: 'Algebră', joins: 'vi-ratios', forms: { 1: [recSquaresRatio, recMapScale], 2: [recRatioExpr], 3: [] } },
  { id: 'vi-book-recap-data', label: 'Recapitulare: probabilități', topic: 'Algebră', joins: 'vi-data', forms: { 1: [recBalls], 2: [], 3: [] } },
  { id: 'vi-book-recap-proportion', label: 'Recapitulare: proporționalitate', topic: 'Algebră', joins: 'vi-proportion', forms: { 1: [], 2: [recSplitPeriodic, recThreeRatios, recTaps], 3: [] } },
  { id: 'vi-book-recap-percent', label: 'Recapitulare: procente', topic: 'Algebră', joins: 'vi-percent', forms: { 1: [recPercentLeft], 2: [], 3: [] } },
  { id: 'vi-book-recap-angles', label: 'Recapitulare: unghiuri', topic: 'Geometrie', joins: 'vi-angles', forms: { 1: [recConcurrentLines], 2: [recAngleEquation, recBisectorLine, recAroundPoint, recEightAngles], 3: [recInverseAngles] } },
  { id: 'vi-book-recap-circle', label: 'Recapitulare: cercul', topic: 'Geometrie', joins: 'vi-lines-circle', forms: { 1: [recArcsChain], 2: [recArcsProportional], 3: [] } },
  { id: 'vi-book-recap-integers', label: 'Recapitulare: numere întregi', topic: 'Algebră', joins: 'vi-integers', forms: { 1: [recAxisDistances], 2: [recBackwards, recSignSums], 3: [recModuli] } },
  { id: 'vi-book-recap-rationals', label: 'Recapitulare: numere raționale', topic: 'Algebră', joins: 'vi-rational-ops', forms: { 1: [], 2: [recFractionsTrip], 3: [recTelescopeProduct] } },
  { id: 'vi-book-recap-triangle', label: 'Recapitulare: triunghiul', topic: 'Geometrie', joins: 'vi-triangle', forms: { 1: [recTwoEquilateral], 2: [recAltitudeProjection], 3: [] } },
]
