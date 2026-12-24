// Clubul matematicienilor VIII, part II: the chapter tests and portfolio sheets of algebra. A1 (pp. 22–24, quadratic
// equations), A2 (pp. 48–54, functions), A3 (pp. 63–66, statistics). Answers: p. 137 (I.1), p. 140 (I.4); none for the sheets.
// Book errors: p. 50, test 3, ex. 5 names both points A (the second is B); p. 51, test 5, ex. 9 the same; p. 52, test 6,
// ex. 9: with −x + 3 on (0, 1] the graph and Ox do not bound a triangle; p. 65, A3 ex. 3c: the median of 99 values is on
// position 50, which is not among the options.
import type { Fig, Pt } from '../models/figure'
import { addExact, de, exact, exactTex, exactValue, int, nonZero, paren, pick, root, rootParts, shuffle, surd, type Exact, type Rng } from './tex'
import type { Made } from './generators'
import { R, X, Z, asc, at, cf, fr, lin, lines, mul, add, near, q, range, setOf, sgn, show, type Kind8, type P } from './alg8'
import { table } from './figures5'

type Body = Omit<Made, 'noFig'>
const plain = (m: Body): Made => ({ ...m, noFig: true })
const F = (l: number[]) => X(l)
const def = (body: string, name = 'f', dom = R) => `$${name}: ${dom} \\to ${R}$, $${name}(x) = ${body}$`
const pt = (a: number | string, b: number | string) => `(${a}, ${b})`
const dec = (x: number) => String(Math.round(x * 1000) / 1000).replace('.', '{,}')
const truth = (v: boolean) => (v ? 'adevărată' : 'falsă')
const LETTERS = 'ABCD'
/** Four answers in a random order, one of them right. */
function choice(rng: Rng, right: string, wrong: string[]) {
  const others = [...new Set(wrong)].filter((w) => w !== right).slice(0, 3)
  const all = shuffle(rng, [right, ...others])
  return { all, line: all.map((o, i) => `**${LETTERS[i]}.** $${o}$`).join('   '), letter: LETTERS[all.indexOf(right)] }
}
const roots = (a: number, b: number, c: number) => {
  const d = b * b - 4 * a * c
  if (d < 0) return []
  return asc([(-b - Math.sqrt(d)) / (2 * a), (-b + Math.sqrt(d)) / (2 * a)])
}
/** The quadratic with these whole roots. */
const fromRoots = (u: number, v: number, a = 1): P => [a, -a * (u + v), a * u * v]

// ---------- quadratic equations: sheet A1 ----------

/** p. 23, A1 ex. 1a */
export function cmtDiscriminant(rng: Rng): Made {
  const a = pick(rng, [1, 1, 2, 3, -1]), b = nonZero(rng, -7, 7), c = nonZero(rng, -7, 7), d = b * b - 4 * a * c
  return plain({
    text: `Completați: discriminantul ecuației $${F([a, b, c])} = 0$ este egal cu …`,
    solution: show(`\\Delta = b^2 - 4ac = ${paren(b)}^2 - 4 \\cdot ${paren(a)} \\cdot ${paren(c)} = ${d}`),
    // Δ is a² times the square of the difference of the roots
    verify: () => (d < 0 ? (4 * a * c - b * b) === -d : near((a * (roots(a, b, c).at(-1)! - roots(a, b, c)[0])) ** 2, d)),
  })
}

/** p. 23, A1 ex. 1b */
export function cmtOppositeRoot(rng: Rng): Made {
  const k = int(rng, 2, 20), a = pick(rng, [1, 2, 3, 5]), s = pick(rng, [1, -1])
  return plain({
    text: `Completați: soluțiile ecuației $${F([a, 0, -a * k * k])} = 0$ sunt $x_1 = ${s * k}$ și $x_2 = $ …`,
    solution: lines(show(`${F([a, 0, -a * k * k])} = 0 \\Leftrightarrow x^2 = ${k * k} \\Leftrightarrow x = \\pm ${k}`), `Deci $x_2 = ${-s * k}$.`),
    verify: () => a * (-s * k) ** 2 - a * k * k === 0,
  })
}

/** p. 23, A1 ex. 1c */
export function cmtFindTerm(rng: Rng): Made {
  const p = nonZero(rng, -12, 12), s = nonZero(rng, -5, 5), m = -(s * s + p * s)
  return plain({
    text: `Completați: ecuația $x^2${p === 1 ? ' + x' : p === -1 ? ' - x' : `${sgn(p)}x`} + m = 0$ are soluția $x = ${s}$ dacă numărul real $m$ este egal cu …`,
    solution: show(`${paren(s)}^2 ${p < 0 ? '-' : '+'} ${Math.abs(p)} \\cdot ${paren(s)} + m = 0 \\Rightarrow m = ${m}`),
    verify: () => s * s + p * s + m === 0,
  })
}

/** p. 23, A1 ex. 1d */
export function cmtCardinal(rng: Rng): Made {
  const kind = pick(rng, [0, 1, 2, 2]), u = nonZero(rng, -8, 8)
  let p: P
  if (kind === 2) { let v = u; while (v === u) v = nonZero(rng, -8, 8); p = fromRoots(u, v) }
  else if (kind === 1) p = fromRoots(u, u)
  else { const h = int(rng, -4, 4), k = int(rng, 1, 9); p = [1, -2 * h, h * h + k] }
  const d = p[1] * p[1] - 4 * p[2]
  return plain({
    text: `Completați: cardinalul mulțimii $M = \\{x \\in ${R} \\mid ${F(p)} = 0\\}$ este egal cu …`,
    solution: lines(show(`\\Delta = ${d}`), d < 0 ? 'Ecuația nu are soluții reale, deci cardinalul este $0$.' : `$M = ${setOf(roots(1, p[1], p[2]))}$, deci cardinalul este $${roots(1, p[1], p[2]).length}$.`),
    verify: () => range(-20, 20).filter((x) => at(p, x) === 0).length === kind,
  })
}

/** p. 22, tests 1–2, ex. 2; p. 23, A1 ex. 2a–b */
export function cmtIsSolution(rng: Rng): Made {
  const s = nonZero(rng, -5, 5), yes = rng() < 0.5, negated = rng() < 0.5, d = yes ? 0 : pick(rng, [-3, -2, -1, 1, 2, 3])
  let eq: string, value: (x: number) => number, work: string
  if (rng() < 0.5) {
    const a = pick(rng, [-3, -2, 2, 3]), b = nonZero(rng, -11, 11), c = d - a * s * s - b * s
    eq = `${F([a, b, c])} = 0`
    value = (x) => a * x * x + b * x + c
    work = `Pentru $x = ${s}$, membrul stâng este $${a} \\cdot ${paren(s)}^2 ${b < 0 ? '-' : '+'} ${Math.abs(b)} \\cdot ${paren(s)}${sgn(c)} = ${d}$.`
  } else {
    const u = nonZero(rng, -4, 4), v = nonZero(rng, -4, 4), right = (s + u) ** 2 + (s + v) ** 2 - d
    eq = `(${lin(u)})^2 + (${lin(v)})^2 = ${right}`
    value = (x) => (x + u) ** 2 + (x + v) ** 2 - right
    work = `Pentru $x = ${s}$, membrul stâng este $${paren(s + u)}^2 + ${paren(s + v)}^2 = ${right + d}$, iar membrul drept este $${right}$.`
  }
  const v = negated ? !yes : yes
  return plain({
    text: `Stabiliți valoarea de adevăr a propoziției: „$x = ${s}$ ${negated ? '**nu** ' : ''}este soluție a ecuației $${eq}$”.`,
    solution: lines(work, `Deci $x = ${s}$ ${yes ? 'este' : 'nu este'} soluție, iar propoziția este **${truth(v)}**.`),
    verify: () => (value(s) === 0) === yes,
  })
}

/** p. 23, A1 ex. 2c–d */
export function cmtCountSolutions(rng: Rng): Made {
  const squares = rng() < 0.5, said = pick(rng, ['nu are soluții reale', 'are două soluții reale egale', 'are două soluții reale distincte'])
  let eq: string, p: P
  if (squares) {
    const h = int(rng, 1, 4), k = int(rng, -3, 12), right = 2 * h * h + 3 * k
    eq = `(${lin(-h)})^2 + x^2 + (${lin(h)})^2 = ${right}`
    p = [3, 0, -3 * k]
  } else {
    const a = int(rng, 1, 4), b = nonZero(rng, -12, 12), c = rng() < 0.3 && b % (2 * a) === 0 ? (b * b) / (4 * a) : int(rng, -9, 15)
    p = [a, b, c]
    eq = `${F(p)} = 0`
  }
  const d = p[1] * p[1] - 4 * p[0] * p[2]
  const real = d < 0 ? 'nu are soluții reale' : d === 0 ? 'are două soluții reale egale' : 'are două soluții reale distincte'
  return plain({
    text: `Stabiliți valoarea de adevăr a propoziției: „Ecuația $${eq}$ ${said}”.`,
    solution: lines(squares ? `Desfacem pătratele: $${X(p)} = 0$.` : '', show(`\\Delta = ${d}`), `Ecuația ${real}, deci propoziția este **${truth(real === said)}**.`),
    verify: () => roots(p[0], p[1], p[2]).length === (d < 0 ? 0 : d === 0 ? 1 : 2),
  })
}

/** p. 23, A1 ex. 3a–b */
export function cmtSumProduct(rng: Rng): Made {
  for (;;) {
    const u = nonZero(rng, -12, 12), v = nonZero(rng, -12, 12), a = pick(rng, [1, 1, -1, -3, 2, 3]), sum = rng() < 0.5
    if (u === v || u + v === 0) continue
    const p = fromRoots(u, v, a), right = sum ? u + v : u * v
    const c = choice(rng, String(right), [String(-right), String(sum ? u * v : u + v), String(-a * (u + v)), String(a * u * v), String(right + 2), String(right - 3)])
    return plain({
      text: lines(`${sum ? 'Suma' : 'Produsul'} soluțiilor ecuației $${F(p)} = 0$ este:`, c.line),
      solution: lines(show(`\\Delta = ${p[1] * p[1] - 4 * a * p[2]}, \\qquad x_1 = ${Math.min(u, v)}, \\quad x_2 = ${Math.max(u, v)}`), `${sum ? 'Suma' : 'Produsul'} este $${right}$: varianta **${c.letter}**.`),
      verify: () => { const r = roots(p[0], p[1], p[2]); return r.length === 2 && near(sum ? r[0] + r[1] : r[0] * r[1], right) },
    })
  }
}

/** p. 23, A1 ex. 3c */
export function cmtOneSolution(rng: Rng): Made {
  for (;;) {
    const h = nonZero(rng, -9, 9), m = nonZero(rng, -12, 12), k = pick(rng, [-3, -2, 2, 3]), c = h * h - k * m
    if (!c) continue
    const eq = `x^2 ${h > 0 ? '-' : '+'} ${Math.abs(2 * h)}x ${k < 0 ? '-' : '+'} ${Math.abs(k)}m${sgn(c)} = 0`
    const o = choice(rng, String(m), [String(-m), String(2 * m), String(m + 4), String(-2 * m), String(m - 3)])
    return plain({
      text: lines(`Numărul real $m$ pentru care ecuația $${eq}$ are o singură soluție este:`, o.line),
      solution: lines('Ecuația are o singură soluție dacă $\\Delta = 0$:', show(`\\Delta = ${4 * h * h} - 4(${cf(k)}m${sgn(c)}) = 0 \\Rightarrow ${cf(k)}m${sgn(c)} = ${h * h} \\Rightarrow m = ${m}`), `Varianta **${o.letter}**.`),
      verify: () => roots(1, -2 * h, k * m + c).length === 1,
    })
  }
}

/** p. 23, A1 ex. 3d */
export function cmtPlusInverse(rng: Rng): Made {
  const k = int(rng, 1, 9), s = pick(rng, [1, -1]), x = s * k
  const iv = (a: number) => `[${a}, ${a + 1})`
  const c = choice(rng, iv(x), [iv(x - 3), iv(x + 1), iv(-x - 1), iv(x + 3), iv(x - 5)])
  const what = k === 1 ? 'inversul său' : `produsul dintre ${k * k} și inversul său`
  return plain({
    text: lines(`Numărul real care, adunat cu ${what}, dă suma egală cu $${2 * x}$ se află în intervalul:`, c.line),
    solution: lines(show(`x + ${fr(k * k, 'x')} = ${2 * x}, \\ x \\ne 0 \\Leftrightarrow x^2 ${x > 0 ? '-' : '+'} ${2 * k}x + ${k * k} = 0 \\Leftrightarrow (x ${x > 0 ? '-' : '+'} ${k})^2 = 0`), `Numărul este $${x}$, deci varianta **${c.letter}**.`),
    verify: () => near(x + (k * k) / x, 2 * x) && c.all.filter((o) => { const a = Number(o.slice(1).split(',')[0]); return x >= a && x < a + 1 }).length === 1,
  })
}

/** p. 22, tests 1–2, ex. 1 */
export function cmtFourEquations(rng: Rng): Made {
  for (;;) {
    const k = int(rng, 3, 20), b = nonZero(rng, -9, 9), u = int(rng, 2, 9), v = int(rng, u + 1, 12)
    const a = int(rng, 2, 9), m = int(rng, 5, 29), n = int(rng, 3, 25)
    if (m * m - 4 * a * n >= 0) continue
    return plain({
      text: lines(`Rezolvați în $${R}$ ecuațiile:`, `a) $x^2 - ${k * k} = 0$`, `b) $${F([1, b, 0])} = 0$`, `c) $${F(fromRoots(u, v))} = 0$`, `d) $${F([-a, m, -n])} = 0$`),
      solution: lines(
        `a) $x^2 = ${k * k}$, deci $x \\in ${setOf([-k, k])}$.`,
        `b) $x(${lin(b)}) = 0$, deci $x \\in ${setOf(asc([0, -b]))}$.`,
        `c) $\\Delta = ${(v - u) ** 2}$, deci $x \\in ${setOf([u, v])}$.`,
        `d) $\\Delta = ${paren(m)}^2 - 4 \\cdot ${a} \\cdot ${n} = ${m * m - 4 * a * n} < 0$, deci $S = \\varnothing$.`,
      ),
      verify: () => roots(1, 0, -k * k).join() === [-k, k].join() && roots(1, b, 0).join() === asc([0, -b]).join() && roots(1, -u - v, u * v).join() === [u, v].join() && roots(-a, m, -n).length === 0,
    })
  }
}

/** p. 22, tests 1–2, ex. 3 */
export function cmtExpandSquares(rng: Rng): Made {
  for (;;) {
    const u = int(rng, -5, 6), v = int(rng, -5, 8)
    if (u === v) continue
    // (x+a)² + (x+b)² + (x+c)² = (x+d)² + e, or with a coefficient on the right
    const a = nonZero(rng, -5, 5), b = nonZero(rng, -5, 5), c = nonZero(rng, -5, 5), d = nonZero(rng, -5, 5)
    const left = add(add(mul([1, a], [1, a]), mul([1, b], [1, b])), mul([1, c], [1, c]))
    const rest = add(left, mul([1, d], [1, d]), -1) // 2x² + …
    const want = fromRoots(u, v, 2)
    const extra = add(rest, want, -1) // e·x + g left on the right
    const [, e, g] = extra
    if (!e || !g || [a, b, c].includes(d)) continue
    const right = `(${lin(d)})^2 ${e < 0 ? '-' : '+'} ${F([Math.abs(e), 0])}${sgn(g)}`
    const text = `(${lin(a)})^2 + (${lin(b)})^2 + (${lin(c)})^2 = ${right}`
    return plain({
      text: `Rezolvați în $${R}$ ecuația $${text}$.`,
      solution: lines('Desfacem pătratele și trecem toți termenii în membrul stâng:', show(`${F(want)} = 0 \\quad | : 2`), show(`${F(fromRoots(u, v))} = 0 \\Rightarrow x \\in ${setOf(asc([u, v]))}`)),
      verify: () => [u, v].every((x) => (x + a) ** 2 + (x + b) ** 2 + (x + c) ** 2 === (x + d) ** 2 + e * x + g),
    })
  }
}

/** p. 23, A1 ex. 4a */
export function cmtExpandProducts(rng: Rng): Made {
  for (;;) {
    const m = int(rng, 3, 5), n = m - 1, p = nonZero(rng, -5, 5), u = nonZero(rng, -5, 5), v = nonZero(rng, -5, 5), w = nonZero(rng, -5, 5), r = nonZero(rng, -5, 5)
    // m·x(x+p) − n(x² + u x + w) = −(x+v)(x+r)
    const left = add([m, m * p, 0], [n, n * u, n * w], -1)
    const all = add(left, mul([1, v], [1, r]))
    const [a, b, c] = all
    if (a !== 2 || b % 2 || c % 2) continue
    const h = -b / 4, D = h * h - c / 2 // x² − 2hx + c/2 = 0
    if (h !== Math.round(h) || D <= 1) continue
    const [k, t] = rootParts(D)
    if (t === 1) continue
    const sol = [`${h === 0 ? '-' : `${h} - `}${surd(k, 1, t)}`, `${h === 0 ? '' : `${h} + `}${surd(k, 1, t)}`]
    return plain({
      text: `Rezolvați în $${R}$ ecuația $${m}x(${lin(p)}) - ${n}(${F([1, u, w])}) = -(${lin(v)})(${lin(r)})$.`,
      solution: lines('Efectuăm calculele și trecem totul în membrul stâng:', show(`${F(all)} = 0 \\Leftrightarrow ${F([1, b / 2, c / 2])} = 0`), show(`\\Delta = ${4 * D}, \\qquad x \\in ${setOf(sol)}`)),
      verify: () => [h - Math.sqrt(D), h + Math.sqrt(D)].every((x) => near(m * x * (x + p) - n * (x * x + u * x + w), -(x + v) * (x + r))),
    })
  }
}

/** p. 23, A1 ex. 4b */
export function cmtFractionEquation(rng: Rng): Made {
  for (;;) {
    const c = int(rng, 1, 4), k = int(rng, 1, 4), a = c + k, p = nonZero(rng, -4, 4), s = nonZero(rng, -4, 4)
    const u = nonZero(rng, -8, 8), v = nonZero(rng, -8, 8)
    // (ax+b)/(x−p) = (cx+d)/(x+s)
    if (p + s === 0 || u >= v || [u, v].some((x) => x === p || x === -s)) continue
    const b = (k * u * v - p * (a * s + c * p + k * (u + v))) / (p + s)
    if (!Number.isInteger(b)) continue
    const d = a * s + b + c * p + k * (u + v)
    if (!b || !d || Math.abs(b) > 30 || Math.abs(d) > 40 || b === -a * p || d === c * s) continue
    return plain({
      text: `Rezolvați în $${R}$ ecuația $${fr(F([a, b]), lin(-p))} = ${fr(F([c, d]), lin(s))}$.`,
      solution: lines(
        `Condiții de existență: $x \\ne ${p}$ și $x \\ne ${-s}$.`,
        show(`(${F([a, b])})(${lin(s)}) = (${F([c, d])})(${lin(-p)})`),
        show(`${F(fromRoots(u, v, k))} = 0 \\Rightarrow x \\in ${setOf([u, v])}`),
      ),
      verify: () => [u, v].every((x) => near((a * x + b) / (x - p), (c * x + d) / (x + s))),
    })
  }
}

/** p. 22, tests 1–2, ex. 4 */
export function cmtSets(rng: Rng): Made {
  for (;;) {
    const [u, v, w] = shuffle(rng, range(-7, 7).filter((x) => x !== 0)).slice(0, 3), dbl = rng() < 0.4, union = rng() < 0.5
    const A = dbl ? [u] : asc([u, v]), B = asc([dbl ? v : u, w])
    if (dbl && (u === v || u === w)) continue
    const pa = fromRoots(A[0], A[A.length - 1]), pb = fromRoots(B[0], B[1])
    const result = union ? asc([...A, ...B]) : A.filter((x) => B.includes(x))
    return plain({
      text: `Aflați ${union ? 'reuniunea' : 'intersecția'} mulțimilor $A = \\{x \\in ${R} \\mid ${F(pa)} = 0\\}$ și $B = \\{x \\in ${R} \\mid ${F(pb)} = 0\\}$.`,
      solution: lines('Rezolvăm cele două ecuații:', show(`A = ${setOf(A)}, \\qquad B = ${setOf(B)}`), show(`A ${union ? '\\cup' : '\\cap'} B = ${setOf(result)}`)),
      verify: () => range(-10, 10).filter((x) => (union ? at(pa, x) === 0 || at(pb, x) === 0 : at(pa, x) === 0 && at(pb, x) === 0)).join() === result.join(),
    })
  }
}

/** p. 22, tests 1–2, ex. 5 */
export function cmtParameter(rng: Rng): Made {
  for (;;) {
    const s = int(rng, -3, 3), t = nonZero(rng, -7, 7), u = nonZero(rng, -4, 4), e = pick(rng, [1, -1])
    const den = pick(rng, [2, 3]), num = pick(rng, den === 2 ? [-3, -1, 1, 3] : [-4, -2, -1, 1, 2, 4])
    // (m+s)x² + (2e·m+t)x + m+u = 0, with the solution num/den
    const top = -(s * num * num + t * num * den + u * den * den), bot = (num + e * den) ** 2
    const K = 4 * e * t - 4 * s - 4 * u, C = t * t - 4 * s * u
    if (!bot || !K || top + s * bot === 0 || top === 0) continue
    const m = top / bot
    const coef = (k: number) => (k === 0 ? 'm' : `(m${sgn(k)})`)
    const mid = `${F([2 * e, t]).replace('x', 'm')}`
    const eq = `${coef(s)}x^2 + (${mid})x + m${sgn(u)} = 0`
    const bound = q(-C, K), rel = K > 0 ? '>' : '<'
    const inside = K > 0 ? -s > -C / K : -s < -C / K
    const set = `${K > 0 ? `\\left(${bound}, +\\infty\\right)` : `\\left(-\\infty, ${bound}\\right)`}${inside ? ` \\setminus \\{${-s}\\}` : ''}`
    const x0 = q(num, den)
    return plain({
      text: lines(`Se consideră ecuația $${eq}$, unde $m \\in ${R}$, $m \\ne ${-s}$.`, `a) Determinați $m$ pentru care ecuația admite soluția $x = ${x0}$.`, 'b) Aflați valorile lui $m$ pentru care ecuația are două soluții reale distincte.'),
      solution: lines(
        `a) Înlocuim $x = ${x0}$ în ecuație și obținem $m = ${q(top, bot)}$.`,
        `b) Trebuie ca $\\Delta > 0$:`,
        show(`\\Delta = (${mid})^2 - 4(m${sgn(s)})(m${sgn(u)}) = ${F([K, C]).replace('x', 'm')} > 0 \\Rightarrow m ${rel} ${bound}`),
        `Deci $m \\in ${set}$.`,
      ),
      verify: () => {
        const x = num / den
        const disc = (mm: number) => (2 * e * mm + t) ** 2 - 4 * (mm + s) * (mm + u)
        return near((m + s) * x * x + (2 * e * m + t) * x + m + u, 0) && disc(-C / K + Math.sign(K)) > 0 && disc(-C / K - Math.sign(K)) < 0
      },
    })
  }
}

/** p. 22, tests 1–2, ex. 6 */
export function cmtPlusProblem(rng: Rng): Made {
  const choir = rng() < 0.5
  const n = choir ? int(rng, 3, 9) : int(rng, 7, 25), d = int(rng, 3, 12), N = n * (n + d)
  return plain({
    text: choir
      ? `Cei ${de(N)} membri ai unui cor sunt așezați pe mai multe rânduri, egale ca număr de persoane. Numărul de persoane de pe fiecare rând este cu ${d} mai mare decât numărul de rânduri. Câte persoane sunt pe fiecare rând?`
      : `La o petrecere, fiecare copil primește o cutie cu bomboane. Numărul de bomboane dintr-o cutie este cu ${d} mai mare decât numărul copiilor. În total s-au oferit ${de(N)} bomboane. Câte bomboane conține o cutie?`,
    solution: lines(
      `Notăm cu $n$ numărul ${choir ? 'de rânduri' : 'copiilor'}:`,
      show(`n(n + ${d}) = ${N} \\Leftrightarrow ${F([1, d, -N]).replace(/x/g, 'n')} = 0`),
      `Soluțiile sunt $${n}$ și $${-(n + d)}$; convine doar $n = ${n}$. Răspuns: **${n + d}**.`,
    ),
    verify: () => range(1, N).filter((x) => x * (x + d) === N).join() === String(n),
  })
}

/** p. 24, A1 ex. 5 */
export function cmtRightTriangle(rng: Rng): Made {
  for (;;) {
    const [u0, v0, w0] = pick(rng, [[4, 3, 5], [12, 5, 13], [15, 8, 17], [24, 7, 25], [21, 20, 29]]), k = int(rng, 1, 3)
    const u = u0 * k, v = v0 * k, w = w0 * k
    if (u - v < 2) continue
    const x = int(rng, v + 1, u - 1), a = w - x, b = u - x, c = x - v
    if (a > 30 || b < 1 || c > 30 || w > 60) continue
    const p: P = add(add(mul([1, b], [1, b]), mul([1, -c], [1, -c])), mul([1, a], [1, a]), -1)
    const other = p[2] / x
    return plain({
      text: `Un triunghi dreptunghic are laturile de lungimi $x + ${a}$, $x + ${b}$ și $x - ${c}$, unde $x > ${c}$ este un număr real. Calculați lungimea înălțimii corespunzătoare ipotenuzei.`,
      solution: lines(
        `Ipotenuza este $x + ${a}$ (cea mai mare latură). Din teorema lui Pitagora:`,
        show(`(x + ${b})^2 + (x - ${c})^2 = (x + ${a})^2 \\Leftrightarrow ${F(p)} = 0`),
        `Soluțiile sunt $${x}$ și $${other}$; din $x > ${c}$ convine $x = ${x}$. Catetele sunt $${u}$ și $${v}$, ipotenuza $${w}$.`,
        show(`h = \\frac{${u} \\cdot ${v}}{${w}} = ${q(u * v, w)}`),
      ),
      verify: () => (x + b) ** 2 + (x - c) ** 2 === (x + a) ** 2 && other <= c && near((u * v) / w, Math.sqrt(u * u - (u * u / w) ** 2)),
    })
  }
}

// ---------- functions on finite sets ----------

/** p. 48, test 1, ex. 2 */
export function cmtFromProduct(rng: Rng): Made {
  const A = asc(shuffle(rng, range(-4, 6)).slice(0, int(rng, 2, 3))), B = asc(shuffle(rng, range(-4, 9)).slice(0, 5 - A.length))
  const AB = A.flatMap((a) => B.map((b) => [a, b] as const))
  return plain({
    text: `Dacă $A \\times B = \\{${AB.map(([a, b]) => pt(a, b)).join(';\\ ')}\\}$, determinați elementele mulțimilor $A$ și $B$.`,
    solution: lines('$A$ conține primele componente ale perechilor, iar $B$ a doua componentă:', show(`A = ${setOf(A)}, \\qquad B = ${setOf(B)}`)),
    verify: () => asc(AB.map((p) => p[0])).join() === A.join() && asc(AB.map((p) => p[1])).join() === B.join() && AB.length === A.length * B.length,
  })
}

/** p. 50, test 3, ex. 1 */
export function cmtListProduct(rng: Rng): Made {
  const A = asc(shuffle(rng, range(-5, 5)).slice(0, int(rng, 2, 3))), B = asc(shuffle(rng, range(-5, 5)).slice(0, 3))
  const AB = A.flatMap((a) => B.map((b) => pt(a, b)))
  return plain({
    text: `Se consideră mulțimile $A = ${setOf(A)}$ și $B = ${setOf(B)}$. Enumerați elementele mulțimii $A \\times B$.`,
    solution: lines('Fiecare element din $A$ formează o pereche cu fiecare element din $B$:', show(`A \\times B = ${setOf(AB)}`)),
    verify: () => new Set(AB).size === A.length * B.length,
  })
}

/** p. 48, test 1, ex. 3 */
export function cmtCountFunctions(rng: Rng): Made {
  const n = int(rng, 3, 4), lo = int(rng, -4, 0), m = int(rng, 4, 8), B = range(lo, lo + m - 1), D = range(1, n)
  const [u, v] = shuffle(rng, B).slice(0, 2), free = n - 2, count = m ** free
  const given = free === 1 ? '$f(3) = a$' : '$f(3) = a$, $f(4) = b$'
  const all = (k: number): number[][] => (k === 0 ? [[]] : all(k - 1).flatMap((l) => B.map((y) => [...l, y])))
  return plain({
    text: `Determinați numărul funcțiilor $f: ${setOf(D)} \\to ${setOf(B)}$ cu proprietatea $f(1) = ${u}$, $f(2) = ${v}$, ${given}, unde ${free === 1 ? '$a$ este un element' : '$a$ și $b$ sunt elemente'} din codomeniu.`,
    solution: lines(`Valorile $f(1)$ și $f(2)$ sunt fixate. ${free === 1 ? `Pentru $f(3)$ avem $${m}$ posibilități` : `Pentru fiecare dintre $f(3)$ și $f(4)$ avem $${m}$ posibilități`} (numărul elementelor codomeniului).`, show(`${free === 1 ? m : `${m} \\cdot ${m}`}${free === 1 ? '' : ` = ${count}`}`), `Sunt $${count}$ funcții.`),
    verify: () => all(n).filter((f) => f[0] === u && f[1] === v).length === count,
  })
}

/** p. 50, test 3, ex. 2 */
export function cmtCodomain(rng: Rng): Made {
  const D = asc(shuffle(rng, range(-4, 6)).slice(0, 4)), k = pick(rng, [1, 1, 2, -1, -2]), c = nonZero(rng, -5, 5)
  const im = D.map((x) => k * x + c), i = int(rng, 0, 3), a = im[i], B = [...asc(im.filter((_, j) => j !== i)).map(String), 'a']
  return plain({
    text: `Se consideră funcția $f: ${setOf(D)} \\to ${setOf(B)}$, $f(x) = ${F([k, c])}$. Determinați numărul real $a$.`,
    solution: lines(show(D.map((x) => `f(${x}) = ${k * x + c}`).join(', \\ ')), `Toate valorile trebuie să fie în codomeniu; singura care lipsește dintre elementele scrise este $${a}$, deci $a = ${a}$.`),
    verify: () => D.every((x) => B.includes(String(k * x + c)) || k * x + c === a) && !B.includes(String(a)),
  })
}

/** p. 52, test 6, ex. 1 */
export function cmtGiveFormula(rng: Rng): Made {
  const k = int(rng, 1, 9), c = nonZero(rng, -9, 9)
  return plain({
    text: `Dați exemplu de o formulă prin care se poate defini funcția $f: ${setOf([-k, k])} \\to ${setOf([c])}$.`,
    solution: lines(`Trebuie ca $f(${-k}) = f(${k}) = ${c}$. De exemplu:`, show(`f(x) = ${c}`), `sau $f(x) = ${X([1, 0, c - k * k])}$, deoarece $x^2 = ${k * k}$ pentru ambele valori ale lui $x$.`),
    verify: () => [-k, k].every((x) => x * x + c - k * k === c),
  })
}

/** p. 52, test 6, ex. 3 */
export function cmtImageCount(rng: Rng): Made {
  const lo = -int(rng, 2, 5), hi = int(rng, 2, 5), D = range(lo, hi), c = nonZero(rng, -6, 6), abs = rng() < 0.6
  const f = (x: number) => (abs ? Math.abs(x) + c : x * x + c), im = asc(D.map(f))
  return plain({
    text: `Aflați numărul de elemente ale imaginii funcției $f: ${setOf(D)} \\to ${R}$, $f(x) = ${abs ? `|x|${sgn(c)}` : X([1, 0, c])}$.`,
    solution: lines(show(`\\operatorname{Im} f = ${setOf(im)}`), `Valorile opuse ale lui $x$ dau aceeași imagine; $\\operatorname{Im} f$ are $${im.length}$ elemente.`),
    verify: () => new Set(D.map(f)).size === im.length && im.length === Math.max(-lo, hi) + 1,
  })
}

/** p. 50, test 4, ex. 1 */
export function cmtPossible(rng: Rng): Made {
  const n = int(rng, 2, 5), m = int(rng, 2, 7), image = rng() < 0.6, yes = !image || m <= n
  const all = (k: number): number[][] => (k === 0 ? [[]] : all(k - 1).flatMap((l) => range(1, m).map((y) => [...l, y])))
  return plain({
    text: `Este posibil ca domeniul de definiție al unei funcții să aibă ${n} elemente, iar ${image ? 'mulțimea valorilor' : 'codomeniul'} să aibă ${m} elemente? Justificați răspunsul.`,
    solution: yes
      ? lines(`**Da.** De exemplu, $f: ${setOf(range(1, n))} \\to ${setOf(range(1, m))}$, $f(x) = ${image ? `x` : '1'}$${image && m < n ? ` pentru $x \\le ${m}$ și $f(x) = ${m}$ în rest` : ''}.`, image ? 'Fiecare element din domeniu are o singură imagine, iar mai multe elemente pot avea aceeași imagine.' : 'Elementele din codomeniu nu trebuie să fie toate valori ale funcției.')
      : `**Nu.** Fiecare element din domeniu are exact o imagine, deci ${n} elemente dau cel mult ${n} valori diferite.`,
    verify: () => all(n).some((f) => !image || new Set(f).size === m) === yes,
  })
}

/** Small diagrams side by side, each with arrows from the left oval to the right one. */
function diagrams(list: { left: number[]; right: number[]; pairs: [number, number][] }[]): Fig {
  const e: NonNullable<Fig['e']> = [], path: NonNullable<Fig['path']> = [], t: NonNullable<Fig['t']> = []
  list.forEach((d, k) => {
    const x0 = k * 112
    const L = (i: number): Pt => [x0 + 28, 30 + (i * 50) / Math.max(1, d.left.length - 1) + (d.left.length === 1 ? 25 : 0)]
    const Q = (i: number): Pt => [x0 + 80, 30 + (i * 50) / Math.max(1, d.right.length - 1) + (d.right.length === 1 ? 25 : 0)]
    e.push({ at: [x0 + 23, 55], rx: 18, ry: 42 }, { at: [x0 + 85, 55], rx: 18, ry: 42 })
    d.pairs.forEach(([i, j]) => {
      const a = L(i), b = Q(j), len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len]
      const f = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`
      const s: Pt = [a[0] + 2 * u[0], a[1] + 2 * u[1]], end: Pt = [b[0] - 4 * u[0], b[1] - 4 * u[1]]
      path.push({ d: `M${f(...s)} L${f(...end)}` }, { d: `M${f(...end)} L${f(end[0] - 6 * u[0] - 2.5 * u[1], end[1] - 6 * u[1] + 2.5 * u[0])} L${f(end[0] - 6 * u[0] + 2.5 * u[1], end[1] - 6 * u[1] - 2.5 * u[0])} Z`, fill: '#111' })
    })
    d.left.forEach((v, i) => t.push({ at: [L(i)[0] - 8, L(i)[1] + 4], s: String(v), size: 11 }))
    d.right.forEach((v, i) => t.push({ at: [Q(i)[0] + 8, Q(i)[1] + 4], s: String(v), size: 11 }))
    t.push({ at: [x0 + 54, 114], s: `${'abcd'[k]})`, size: 12 })
  })
  return { w: 442, h: 120, p: {}, e, path, t }
}

/** p. 51, test 5, ex. 2 */
export function cmtWhichDiagram(rng: Rng): Made {
  const base = int(rng, 1, 5), nums = (k: number, from: number) => range(from, from + k - 1)
  const doubled = rng() < 0.5
  const good = [
    { left: nums(2, 1), right: [base + 2], pairs: [[0, 0], [1, 0]] as [number, number][] },
    { left: nums(2, 1), right: nums(2, base + 2), pairs: shuffle(rng, [[[0, 0], [1, 1]], [[0, 1], [1, 0]]] as [number, number][][])[0] },
    { left: nums(3, 1), right: nums(4, base + 4), pairs: shuffle(rng, [0, 1, 2, 3]).slice(0, 3).sort((x, y) => x - y).map((j, i) => [i, j] as [number, number]) },
  ]
  const bad = doubled
    ? { left: nums(2, 1), right: nums(2, base + 3), pairs: [[0, 0], [0, 1]] as [number, number][] }
    : { left: nums(3, 1), right: nums(2, base + 3), pairs: [[0, 0], [1, int(rng, 0, 1)]] as [number, number][] }
  const list = shuffle(rng, [bad, ...good]), i = list.indexOf(bad)
  return {
    text: lines('Precizați care dintre diagramele de mai jos **nu** reprezintă o funcție. Explicați.', list.map((m, k) => `${'abcd'[k]}) de la $${setOf(m.left)}$ la $${setOf(m.right)}$`).join('; ') + '.'),
    solution: lines(`Diagrama **${'abcd'[i]})** nu reprezintă o funcție: ${doubled ? 'din elementul $1$ pleacă două săgeți, iar din $2$ niciuna' : 'din elementul $3$ nu pleacă nicio săgeată'}.`, 'În celelalte diagrame, din fiecare element al domeniului pleacă exact o săgeată.'),
    fig: diagrams(list),
    verify: () => list.filter((m) => !m.left.every((_, k) => m.pairs.filter((p) => p[0] === k).length === 1)).length === 1,
  }
}

/** p. 53, A2 ex. 1b */
export function cmtImageSet(rng: Rng): Made {
  const D = asc(shuffle(rng, range(-5, 7)).slice(0, 3)), a = nonZero(rng, -5, 5), b = nonZero(rng, -7, 7), im = asc(D.map((x) => a * x + b))
  return plain({
    text: `Completați: fie funcția $f: ${setOf(D)} \\to ${R}$, $f(x) = ${F([a, b])}$. Mulțimea valorilor funcției $f$ este …`,
    solution: lines(show(D.map((x) => `f(${x}) = ${a * x + b}`).join(', \\ ')), show(`\\operatorname{Im} f = ${setOf(im)}`)),
    verify: () => im.length === 3 && im.every((y) => D.some((x) => a * x + b === y)),
  })
}

/** p. 53, A2 ex. 2c */
export function cmtFiniteGraphLine(rng: Rng): Made {
  const k = int(rng, -3, 1), D = range(k, k + int(rng, 2, 3)), a = nonZero(rng, -4, 4), b = nonZero(rng, -6, 6), whole = rng() < 0.3
  return plain({
    text: `Adevărat sau fals? „Reprezentând grafic funcția $f: ${whole ? R : setOf(D)} \\to ${R}$, $f(x) = ${F([a, b])}$, obținem o dreaptă.”`,
    solution: whole
      ? `**Adevărat**: domeniul este $${R}$, iar graficul funcției $f(x) = ax + b$ este o dreaptă.`
      : lines(`**Fals.** Domeniul are doar ${D.length} elemente, deci graficul este format din ${D.length} puncte:`, show(`G_f = ${setOf(D.map((x) => pt(x, a * x + b)))}`), 'Punctele sunt coliniare, dar nu formează o dreaptă.'),
    verify: () => D.every((x) => (a * x + b - (a * D[0] + b)) === a * (x - D[0])),
  })
}

/** p. 51, test 4, ex. 9 */
export function cmtLastDigit(rng: Rng): Made {
  const base = pick(rng, [2, 3, 7, 8, 12, 13, 17, 18, 22, 23, 27, 28, 33, 37, 43, 47]), d = base % 10
  const cycle = [1, 2, 3, 4].map((n) => (d ** n) % 10)
  return plain({
    text: `Se consideră funcția $f: \\mathbb{N}^* \\to \\mathbb{N}$, $f(n) = u(${base}^n)$, unde $u(a)$ este ultima cifră a numărului natural $a$. Arătați că $f(n) + f(n+1) + f(n+2) + f(n+3)$ este divizibil cu $10$, oricare ar fi $n \\in \\mathbb{N}^*$.`,
    solution: lines(`Ultima cifră a puterilor lui $${base}$ se repetă din 4 în 4: $${cycle.join(', ')}, …$`, 'Patru valori consecutive ale lui $f$ sunt toate cele patru cifre ale perioadei:', show(`f(n) + f(n+1) + f(n+2) + f(n+3) = ${cycle.join(' + ')} = ${cycle.reduce((s, x) => s + x, 0)} \\vdots 10`)),
    verify: () => range(1, 8).every((n) => [0, 1, 2, 3].reduce((s, i) => s + Number(BigInt(base) ** BigInt(n + i) % 10n), 0) % 10 === 0),
  })
}

// ---------- the linear function ----------

/** p. 53, A2 ex. 1a; p. 50, test 4, ex. 2–3 */
export function cmtValueAndBack(rng: Rng): Made {
  const a = nonZero(rng, -6, 6), b = nonZero(rng, -9, 9), u = nonZero(rng, -6, 6), v = nonZero(rng, -6, 6)
  return plain({
    text: lines(`Se consideră funcția ${def(F([a, b]))}.`, `a) Aflați imaginea lui $${u}$ prin funcția $f$.`, `b) Determinați $a \\in ${R}$ știind că imaginea lui $a$ prin $f$ este egală cu $${a * v + b}$.`),
    solution: lines(show(`\\text{a) } f(${u}) = ${a} \\cdot ${paren(u)}${sgn(b)} = ${a * u + b}`), show(`\\text{b) } ${F([a, b]).replace('x', 'a')} = ${a * v + b} \\Rightarrow a = ${v}`)),
    verify: () => at([a, b], v) === a * v + b && at([a, b], u) === a * u + b,
  })
}

/** p. 53, A2 ex. 1c; p. 50, test 4, ex. 4 */
export function cmtValueSum(rng: Rng): Made {
  const a = nonZero(rng, -5, 5), b = nonZero(rng, -9, 9), den = pick(rng, [2, 3, 4, 5]), num = pick(rng, [-1, 1]), k = pick(rng, [2, 3, -2]), w = nonZero(rng, -5, 5)
  const x = q(num, den), fx = q(a * num + b * den, den), total = q(a * num + b * den - k * (a * w + b) * den, den)
  return plain({
    text: `Pentru funcția ${def(F([a, b]))}, calculați $f\\left(${x}\\right) ${k > 0 ? '-' : '+'} ${Math.abs(k)} \\cdot f(${w})$.`,
    solution: lines(show(`f\\left(${x}\\right) = ${fx}, \\qquad f(${w}) = ${a * w + b}`), show(`f\\left(${x}\\right) ${k > 0 ? '-' : '+'} ${Math.abs(k)} \\cdot f(${w}) = ${total}`)),
    verify: () => near(at([a, b], num / den) - k * at([a, b], w), (a * num + b * den - k * (a * w + b) * den) / den),
  })
}

/** p. 53, A2 ex. 2a */
export function cmtTrueOrdinate(rng: Rng): Made {
  const a = nonZero(rng, -6, 6), b = nonZero(rng, -9, 9), u = nonZero(rng, -5, 5), yes = rng() < 0.5, y = a * u + b + (yes ? 0 : pick(rng, [-4, -2, -1, 1, 2, 4]))
  return plain({
    text: `Adevărat sau fals? „Fie funcția ${def(F([a, b]))}. Dacă punctul $A(${u}, y)$ aparține graficului funcției $f$, atunci $y = ${y}$.”`,
    solution: lines(show(`y = f(${u}) = ${a * u + b}`), `Enunțul este **${yes ? 'adevărat' : 'fals'}**.`),
    verify: () => (at([a, b], u) === y) === yes,
  })
}

/** p. 53, A2 ex. 2b */
export function cmtTrueAxis(rng: Rng): Made {
  const k = nonZero(rng, -9, 9), a = pick(rng, [1, 1, 2, -1, 3]), kind = int(rng, 0, 2), ox = rng() < 0.5
  // f(x) = a(x − k): meets Ox in (k, 0), Oy in (0, −ak)
  const right = ox ? pt(k, 0) : pt(0, -a * k)
  const said = kind === 0 ? right : kind === 1 ? (ox ? pt(0, k) : pt(-a * k, 0)) : ox ? pt(-k, 0) : pt(0, a * k)
  return plain({
    text: `Adevărat sau fals? „Graficul funcției ${def(F([a, -a * k]))} intersectează axa $O${ox ? 'x' : 'y'}$ în punctul $A${said}$.”`,
    solution: lines(ox ? `Pe $Ox$ avem $f(x) = 0$, deci $x = ${k}$.` : `Pe $Oy$ avem $x = 0$, iar $f(0) = ${-a * k}$.`, `Punctul de intersecție este $${right}$, deci enunțul este **${said === right ? 'adevărat' : 'fals'}**.`),
    verify: () => (ox ? a * k - a * k === 0 : at([a, -a * k], 0) === -a * k),
  })
}

/** p. 53, A2 ex. 3a */
export function cmtSlopeChoice(rng: Rng): Made {
  const a = nonZero(rng, -7, 7), b = nonZero(rng, -9, 9), u = nonZero(rng, -5, 5), v = a * u + b
  const c = choice(rng, String(a), [String(-a), '0', String(v), String(a + 1), String(2 * a), String(a - 2)])
  return plain({
    text: lines(`Fie funcția ${def(`ax${sgn(b)}`)}. Dacă punctul $A(${u}, ${v})$ aparține graficului funcției $f$, atunci $a$ are valoarea:`, c.line),
    solution: show(`f(${u}) = ${v} \\Leftrightarrow ${cf(u)}a${sgn(b)} = ${v} \\Rightarrow a = ${a} \\quad (\\text{varianta ${c.letter}})`),
    verify: () => c.all.filter((o) => Number(o) * u + b === v).length === 1,
  })
}

/** p. 53, A2 ex. 3b */
export function cmtPointChoice(rng: Rng): Made {
  for (;;) {
    const a = nonZero(rng, -5, 5), b = nonZero(rng, -7, 7)
    const xs = shuffle(rng, range(-4, 4)).slice(0, 4)
    const pts = xs.map((x, i) => [x, a * x + b + (i === 0 ? 0 : pick(rng, [-3, -2, -1, 1, 2, 3]))] as const)
    const order = shuffle(rng, [0, 1, 2, 3]), i = order.indexOf(0)
    return plain({
      text: lines(`Fie funcția ${def(F([a, b]))}. Care dintre următoarele puncte aparține graficului funcției $f$?`, order.map((j, k) => `**${LETTERS[k]}.** $${pt(pts[j][0], pts[j][1])}$`).join('   ')),
      solution: lines(...order.map((j) => `$f(${pts[j][0]}) = ${a * pts[j][0] + b}$;`), `Răspuns corect: **${LETTERS[i]}**.`),
      verify: () => pts.filter(([x, y]) => at([a, b], x) === y).length === 1,
    })
  }
}

/** p. 53, A2 ex. 3c */
export function cmtFunctionChoice(rng: Rng): Made {
  const u = nonZero(rng, -4, 4), v = nonZero(rng, -6, 6)
  const slopes = shuffle(rng, [-3, -2, -1, 1, 2, 3]).slice(0, 4)
  const fs: P[] = slopes.map((a, i) => [a, v - a * u + (i === 0 ? 0 : pick(rng, [-4, -3, -2, -1, 1, 2, 3, 4]))])
  const order = shuffle(rng, [0, 1, 2, 3]), k = order.indexOf(0)
  return plain({
    text: lines(`Dintre funcțiile $f: ${R} \\to ${R}$, cea al cărei grafic conține punctul $P(${u}, ${v})$ este:`, order.map((j, i) => `**${LETTERS[i]}.** $f(x) = ${F(fs[j])}$`).join('   ')),
    solution: lines('Calculăm $f$ în abscisa punctului:', ...order.map((j, i) => `${LETTERS[i]}: $f(${u}) = ${at(fs[j], u)}$;`), `Răspuns corect: **${LETTERS[k]}**.`),
    verify: () => fs.filter((f) => at(f, u) === v).length === 1,
  })
}

/** p. 53, A2 ex. 3d */
export function cmtSymmetricPoint(rng: Rng): Made {
  for (;;) {
    const x = nonZero(rng, -9, 9), y = nonZero(rng, -9, 9), about = pick(rng, ['origine', 'axa $Ox$', 'axa $Oy$'])
    if (Math.abs(x) === Math.abs(y)) continue
    const right = about === 'origine' ? pt(-x, -y) : about === 'axa $Ox$' ? pt(x, -y) : pt(-x, y)
    const c = choice(rng, right, [pt(-x, y), pt(x, -y), pt(-x, -y), pt(-y, -x)].filter((p) => p !== right))
    const mid: Pt = about === 'origine' ? [0, 0] : about === 'axa $Ox$' ? [x, 0] : [0, y]
    return plain({
      text: lines(`Într-un sistem de axe ortogonale $xOy$ se consideră punctul $M(${x}, ${y})$. Simetricul punctului $M$ față de ${about === 'origine' ? 'origine' : about} este punctul $M'$ cu coordonatele:`, c.line),
      solution: lines(about === 'origine' ? 'Față de origine se schimbă semnele ambelor coordonate.' : about === 'axa $Ox$' ? 'Față de axa $Ox$ se schimbă semnul ordonatei.' : 'Față de axa $Oy$ se schimbă semnul abscisei.', `$M'${right}$: varianta **${c.letter}**.`),
      verify: () => right === pt(2 * mid[0] - x, 2 * mid[1] - y),
    })
  }
}

/** p. 54, A2 ex. 4 */
export function cmtSheetGraph(rng: Rng): Made {
  for (;;) {
    const a = pick(rng, [-4, -3, -2, 2, 3, 4]), k = nonZero(rng, -6, 6), b = -a * k
    if (Math.abs(b) > 18) continue
    const area = q(Math.abs(k * b), 2)
    return plain({
      text: lines(`Se consideră funcția ${def(F([a, b]))}.`, 'a) Reprezentați grafic funcția $f$ într-un sistem de axe ortogonale $xOy$.', 'b) Calculați aria triunghiului determinat de graficul funcției și axele de coordonate.', 'c) Determinați coordonatele punctului de pe graficul funcției care are coordonatele egale.'),
      solution: lines(
        `a) Graficul este dreapta prin $A(${k}, 0)$ și $B(0, ${b})$.`,
        show(`\\text{b) } \\mathcal{A}_{AOB} = \\frac{OA \\cdot OB}{2} = \\frac{${Math.abs(k)} \\cdot ${Math.abs(b)}}{2} = ${area}`),
        show(`\\text{c) } f(m) = m \\Leftrightarrow ${F([a, b]).replace('x', 'm')} = m \\Rightarrow m = ${q(-b, a - 1)}, \\qquad M\\left(${q(-b, a - 1)}, ${q(-b, a - 1)}\\right)`),
      ),
      verify: () => at([a, b], k) === 0 && near(at([a, b], -b / (a - 1)), -b / (a - 1)),
    })
  }
}

/** p. 54, A2 ex. 5 */
export function cmtSheetSquare(rng: Rng): Made {
  const c = int(rng, 1, 9), n = int(rng, 4, 60) * 10 + 8
  // f(x) = x + c, g(x) = −x + c; N = K + 2·(f(0) + … + f(n)), K chosen so that N is a square
  const sum = (n * (n + 1)) / 2 + c * (n + 1), r = Math.ceil(Math.sqrt(2 * sum + 1)), K = r * r - 2 * sum
  return plain({
    text: lines(`Se consideră funcțiile $f, g: ${R} \\to ${R}$, $f(x) = ${lin(c)}$, $g(x) = -x + ${c}$.`, 'a) Determinați coordonatele punctului de intersecție a graficelor.', `b) Arătați că numărul $N = ${K} + 2 \\cdot [f(0) + f(1) + \\ldots + f(${n})]$ este pătrat perfect.`),
    solution: lines(
      `a) $${lin(c)} = -x + ${c} \\Rightarrow x = 0$, punctul este $(0, ${c})$.`,
      show(`\\text{b) } f(0) + \\ldots + f(${n}) = (0 + 1 + \\ldots + ${n}) + ${n + 1} \\cdot ${c} = \\frac{${n} \\cdot ${n + 1}}{2} + ${(n + 1) * c} = ${sum}`),
      show(`N = ${K} + 2 \\cdot ${sum} = ${r * r} = ${r}^2`),
    ),
    verify: () => Number.isInteger(Math.sqrt(K + 2 * range(0, n).reduce((s, x) => s + x + c, 0))),
  })
}

/** p. 48, test 1, ex. 4 */
export function cmtNotOnGraph(rng: Rng): Made {
  const a = nonZero(rng, -12, 12), b = nonZero(rng, -9, 9), c = nonZero(rng, -20, 20), m = q(c - b, a)
  return plain({
    text: `Determinați valorile $m \\in ${R}$ pentru care punctul $M(m, ${c})$ **nu** aparține graficului funcției ${def(F([a, b]))}.`,
    solution: lines(show(`M \\in G_f \\Leftrightarrow f(m) = ${c} \\Leftrightarrow ${F([a, b]).replace('x', 'm')} = ${c} \\Leftrightarrow m = ${m}`), `Deci $M \\notin G_f$ pentru $m \\in ${R} \\setminus \\left\\{${m}\\right\\}$.`),
    verify: () => near(at([a, b], (c - b) / a), c),
  })
}

/** p. 49, test 2, ex. 3; p. 50, test 3, ex. 3; p. 51, test 5, ex. 3 */
export function cmtPointWithM(rng: Rng): Made {
  for (;;) {
    const a = nonZero(rng, -6, 6), b = nonZero(rng, -9, 9), u = nonZero(rng, -7, 7), k = pick(rng, [1, 2, 3, -1]), m = nonZero(rng, -9, 9), c = a * u + b - k * m
    const y = `${F([k, c]).replace('x', 'm')}`
    if (!c) continue
    return plain({
      text: `Determinați numărul real $m$ pentru care punctul $M(${u}, ${y})$ aparține graficului funcției ${def(F([a, b]))}.`,
      solution: show(`M \\in G_f \\Leftrightarrow f(${u}) = ${y} \\Leftrightarrow ${a * u + b} = ${y} \\Rightarrow m = ${m}`),
      verify: () => at([a, b], u) === k * m + c,
    })
  }
}

/** p. 48, test 1, ex. 5; p. 51, test 5, ex. 4 */
export function cmtEqualFunctions(rng: Rng): Made {
  for (;;) {
    const p = int(rng, -4, 2), r = p + int(rng, 3, 10), k = nonZero(rng, -6, 8), h = nonZero(rng, -9, 9), s = nonZero(rng, -4, 4), e = int(rng, 5, 12)
    const d = e - h
    if (k === s) continue
    // f: [p, a] → R, f(x) = c·x + h; g: [b, r] → R, g(x) = k·x + e − d
    const useShift = rng() < 0.5
    const fx = useShift ? `(c - ${s})x${sgn(h)}`.replace('- -', '+ ') : `cx${sgn(h)}`
    const c = useShift ? k + s : k
    return plain({
      text: `Determinați numerele reale $a$, $b$, $c$, $d$ pentru care funcțiile $f: [${p}, a] \\to ${R}$, $f(x) = ${fx}$, și $g: [b, ${r}] \\to ${R}$, $g(x) = ${F([k, 0])} - d + ${e}$, sunt egale.`,
      solution: lines('Funcțiile sunt egale dacă au același domeniu, același codomeniu și aceleași valori.', show(`[${p}, a] = [b, ${r}] \\Rightarrow a = ${r}, \\ b = ${p}`), `Identificăm coeficienții: ${useShift ? `$c - ${paren(s)} = ${k}$, deci $c = ${c}$` : `$c = ${c}$`}; $${h} = ${e} - d$, deci $d = ${d}$.`),
      verify: () => [p, (p + r) / 2, r].every((x) => near((useShift ? c - s : c) * x + h, k * x - d + e)),
    })
  }
}

/** p. 48, test 1, ex. 8; p. 50, test 3, ex. 8 */
export function cmtSumOfValues(rng: Rng): Made {
  const a = nonZero(rng, -5, 5), b = nonZero(rng, -9, 9), n = pick(rng, [20, 30, 40, 50, 60, 80, 100, 200])
  const gauss = (n * (n + 1)) / 2, S = a * gauss + b * n
  return plain({
    text: `Se consideră funcția ${def(F([a, b]))}. Calculați suma $S = f(1) + f(2) + f(3) + \\ldots + f(${n})$.`,
    solution: lines(show(`S = ${cf(a)}${a === -1 ? '' : a === 1 ? '' : ' \\cdot '}(1 + 2 + \\ldots + ${n}) ${b < 0 ? '-' : '+'} ${n} \\cdot ${Math.abs(b)}`), show(`S = ${a} \\cdot ${gauss} ${b < 0 ? '-' : '+'} ${n * Math.abs(b)} = ${S}`)),
    verify: () => range(1, n).reduce((s, x) => s + a * x + b, 0) === S,
  })
}

/** p. 48, test 1, ex. 9; p. 49, test 2, ex. 9 */
export function cmtEqualOrOpposite(rng: Rng): Made {
  const k = int(rng, 2, 9), opposite = rng() < 0.5, m = nonZero(rng, -7, 7)
  // g(x) = (x + c)/k with g(m) = ±m
  const c = opposite ? -m * k - m : m * k - m
  const y = opposite ? -m : m
  return plain({
    text: `Se consideră funcția $g: ${R} \\to ${R}$, $g(x) = ${fr(lin(c), k)}$. Determinați punctele de pe graficul funcției $g$ care au ${opposite ? 'coordonatele numere opuse' : 'coordonatele egale'}.`,
    solution: lines(`Punctul are forma $M(m, ${opposite ? '-m' : 'm'})$:`, show(`g(m) = ${opposite ? '-m' : 'm'} \\Leftrightarrow ${fr(lin(c, 'm'), k)} = ${opposite ? '-m' : 'm'} \\Leftrightarrow ${lin(c, 'm')} = ${F([opposite ? -k : k, 0]).replace('x', 'm')}`), `$m = ${m}$, deci punctul este $M(${m}, ${y})$.`),
    verify: () => near((m + c) / k, y),
  })
}

/** A grid with the axes and a shaded triangle AOB, as on the book's page. */
function gridTriangle(A: [number, number], B: [number, number]): Fig {
  const u = 30, x0 = Math.min(B[0], 0), x1 = Math.max(A[0], 0) + 1, y1 = Math.max(A[1], B[1]) + 1
  const G = (x: number, y: number): Pt => [(x - x0) * u + 14, (y1 - y) * u + 8]
  const w = (x1 - x0) * u + 34, h = y1 * u + 30, o = G(0, 0)
  const grid = [...range(x0, x1).map((x) => `M${G(x, 0).join(' ')} L${G(x, y1).join(' ')}`), ...range(1, y1).map((y) => `M${G(x0, y).join(' ')} L${G(x1, y).join(' ')}`)].join(' ')
  const a = G(...A), b = G(...B)
  return {
    w, h, p: {}, axes: { o, x: [4, w - 4], y: [o[1] + 10, 2], xl: 'x', yl: 'y' },
    path: [{ d: grid, dashed: true }, { d: `M${o.join(' ')} L${a.join(' ')} L${b.join(' ')} Z` }],
    t: [
      { at: [a[0] + 9, a[1] - 4], s: 'A', size: 12, italic: true }, { at: [b[0] - 8, b[1] - 6], s: 'B', size: 12, italic: true },
      { at: [o[0] + 8, o[1] + 14], s: 'O', size: 12, italic: true }, { at: [G(1, 0)[0], o[1] + 14], s: '1', size: 10 }, { at: [o[0] - 7, G(0, 1)[1] + 4], s: '1', size: 10 },
    ],
  }
}

const rootExact = (n: number): Exact => { const [k, m] = rootParts(n); return exact(k, 1, m) }

/** p. 49, test 2, ex. 1–2 */
export function cmtGridPerimeter(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 2, 5), b = int(rng, 2, 5), c = int(rng, 1, 4), d = int(rng, 1, 3)
    const OA = a * a + b * b, OB = c * c + d * d, AB = (a + c) ** 2 + (b - d) ** 2
    const P = addExact(addExact(rootExact(OA), rootExact(OB)), rootExact(AB))
    const e = nonZero(rng, -8, 9), AE = (a - e) ** 2 + b * b
    return {
      text: lines('În figura alăturată este reprezentat triunghiul $AOB$ într-un reper cartezian (latura unui pătrățel este unitatea de măsură).', 'a) Scrieți coordonatele punctelor $A$ și $B$.', 'b) Calculați perimetrul triunghiului $AOB$.', `c) Calculați distanța de la punctul $A$ la punctul $E(${e}, 0)$.`),
      solution: lines(
        `a) $A(${a}, ${b})$, $B(${-c}, ${d})$.`,
        show(`\\text{b) } OA = \\sqrt{${a * a} + ${b * b}} = ${root(OA)}, \\quad OB = \\sqrt{${c * c} + ${d * d}} = ${root(OB)}`),
        show(`AB = \\sqrt{${a + c}^2 + ${paren(b - d)}^2} = ${root(AB)}, \\qquad \\mathcal{P} = ${exactTex(P)}`),
        show(`\\text{c) } AE = \\sqrt{${paren(a - e)}^2 + ${b}^2} = ${root(AE)}`),
      ),
      fig: gridTriangle([a, b], [-c, d]),
      verify: () => near(Math.hypot(a, b) + Math.hypot(c, d) + Math.hypot(a + c, b - d), exactValue(P)) && near(Math.hypot(a - e, b) ** 2, AE),
    }
  }
}

/** p. 49, test 2, ex. 8 */
export function cmtFractionInequality(rng: Rng): Made {
  const k = pick(rng, [3, 5, 6, 7]), a = int(rng, 2, 6), b = int(rng, 1, 9), den = pick(rng, [2, 4, 5]), num = pick(rng, [1, 3, 7]), c = int(rng, 1, 4)
  // f(x) = (b − a·x)/k, f(x) + c < f(num/den)  ⇔  x > num/den + c·k/a
  const bound = q(num * a + c * k * den, a * den), v = (num * a + c * k * den) / (a * den)
  const f = (x: number) => (b - a * x) / k
  return plain({
    text: `Fie funcția $f: ${R} \\to ${R}$, $f(x) = ${fr(`${b} - ${a}x`, k)}$. Rezolvați inecuația $f(x) + ${c} < f\\left(${q(num, den)}\\right)$.`,
    solution: lines(show(`f\\left(${q(num, den)}\\right) = ${q(b * den - a * num, den * k)}`), show(`${fr(`${b} - ${a}x`, k)} + ${c} < ${q(b * den - a * num, den * k)} \\Leftrightarrow ${b + c * k} - ${a}x < ${q(b * den - a * num, den)} \\Leftrightarrow x > ${bound}`), show(`x \\in \\left(${bound}, +\\infty\\right)`)),
    verify: () => f(v + 0.01) + c < f(num / den) && f(v - 0.01) + c > f(num / den),
  })
}

/** p. 51, test 5, ex. 8 */
export function cmtValueInequality(rng: Rng): Made {
  for (;;) {
    const a = nonZero(rng, -5, 5), b = nonZero(rng, -9, 9), k = nonZero(rng, -5, 5), c = nonZero(rng, -9, 9), t = nonZero(rng, -6, 6), rel = pick(rng, ['\\le', '\\ge', '<', '>'])
    const s = a + k
    if (!s) continue
    const right = a * t + b, n = right - b - c, v = n / s
    const flip = s > 0 ? rel : ({ '\\le': '\\ge', '\\ge': '\\le', '<': '>', '>': '<' } as Record<string, string>)[rel]
    const set = { '<': `\\left(-\\infty, ${q(n, s)}\\right)`, '\\le': `\\left(-\\infty, ${q(n, s)}\\right]`, '>': `\\left(${q(n, s)}, +\\infty\\right)`, '\\ge': `\\left[${q(n, s)}, +\\infty\\right)` }[flip]!
    const test = (x: number) => { const l = Math.round((a * x + b + k * x + c) * 1e9) / 1e9; return rel === '<' ? l < right : rel === '\\le' ? l <= right : rel === '>' ? l > right : l >= right }
    return plain({
      text: `Fie ${def(F([a, b]))}. Rezolvați în $${R}$ inecuația $f(x) ${k < 0 ? '-' : '+'} ${F([Math.abs(k), 0])}${sgn(c)} ${rel} f(${t})$.`,
      solution: lines(show(`f(${t}) = ${right}`), show(`${F([s, b + c])} ${rel} ${right} \\Leftrightarrow ${F([s, 0])} ${rel} ${n} \\Leftrightarrow x ${flip} ${q(n, s)}`), show(`x \\in ${set}`)),
      verify: () => test(v + 0.5) === (flip === '>' || flip === '\\ge') && test(v - 0.5) === (flip === '<' || flip === '\\le') && test(v) === (rel === '\\le' || rel === '\\ge'),
    })
  }
}

/** p. 50, test 3, ex. 6 */
export function cmtFractionEqValue(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 2, 4), k = pick(rng, [3, 5, 7]), c = int(rng, 2, 12), n = int(rng, 1999, 2030), x = nonZero(rng, -12, 15)
    const s = n % 2 === 0 ? 1 : -1
    // (b − a·x)/k + c = x + s  ⇔  x (k + a) = b + k(c − s)
    const want = x * (k + a) - k * (c - s)
    if (want < 1 || want > 30) continue
    return plain({
      text: `Se consideră funcția $f: ${R} \\to ${R}$, $f(x) = ${fr(`${want} - ${a}x`, k)}$. Rezolvați ecuația $f(x) + ${c} = x + (-1)^{${n}}$.`,
      solution: lines(`$(-1)^{${n}} = ${s}$, deci:`, show(`${fr(`${want} - ${a}x`, k)} + ${c} = x ${s > 0 ? '+' : '-'} 1 \\Leftrightarrow ${want} - ${a}x + ${k * c} = ${k}x ${s > 0 ? '+' : '-'} ${k}`), show(`${k + a}x = ${want + k * c - s * k} \\Rightarrow x = ${x}`)),
      verify: () => near((want - a * x) / k + c, x + (-1) ** n),
    })
  }
}

/** p. 50, test 3, ex. 9 */
export function cmtOriginDistance(rng: Rng): Made {
  for (;;) {
    const kind = int(rng, 0, 1)
    if (kind === 0) {
      const s = pick(rng, [1, -1]), b = nonZero(rng, -12, 12), h = surd(Math.abs(b), 2, 2)
      return plain({
        text: `Calculați distanța de la originea sistemului de axe $xOy$ la graficul funcției ${def(F([s, b]))}.`,
        solution: lines(`Graficul taie axele în $A(${-b * s}, 0)$ și $B(0, ${b})$; $OA = OB = ${Math.abs(b)}$, $AB = ${surd(Math.abs(b), 1, 2)}$.`, show(`d = \\frac{OA \\cdot OB}{AB} = ${h}`)),
        verify: () => near(Math.abs(b) / Math.sqrt(2), (Math.abs(b) * Math.sqrt(2)) / 2),
      })
    }
    const [u, v, w] = pick(rng, [[3, 4, 5], [4, 3, 5], [12, 5, 13], [5, 12, 13], [8, 15, 17], [15, 8, 17]]), k = int(rng, 1, 3), s = pick(rng, [1, -1]), t = pick(rng, [1, -1])
    // y = s·(v/u)x + t·vk: crosses Ox at uk, Oy at vk
    const slope = q(s * v, u), b = t * v * k, OA = u * k, AB = w * k
    return plain({
      text: `Calculați distanța de la originea sistemului de axe $xOy$ la graficul funcției $f: ${R} \\to ${R}$, $f(x) = ${slope === '1' ? '' : slope}x${sgn(b)}$.`,
      solution: lines(`Graficul taie axele în $A(${-t * s * OA}, 0)$ și $B(0, ${b})$; $OA = ${OA}$, $OB = ${Math.abs(b)}$, $AB = ${AB}$.`, show(`d = \\frac{OA \\cdot OB}{AB} = \\frac{${OA} \\cdot ${Math.abs(b)}}{${AB}} = ${q(OA * Math.abs(b), AB)}`)),
      verify: () => near(Math.abs(b) / Math.hypot(1, v / u), (OA * Math.abs(b)) / AB),
    })
  }
}

/** p. 50, test 4, ex. 5 */
export function cmtRadicalAxes(rng: Rng): Made {
  const r = pick(rng, [2, 3, 5, 6, 7]), k = int(rng, 2, 9), s = pick(rng, [1, -1])
  // f(x) = −s·x√r + s·√(k² r): zero at x = k, f(0) = s·k√r
  const y0 = surd(s * k, 1, r)
  return plain({
    text: `Aflați punctele de intersecție cu axele de coordonate ale graficului funcției $f: ${R} \\to ${R}$, $f(x) = ${s > 0 ? '-' : ''}x\\sqrt{${r}} ${s > 0 ? '+' : '-'} \\sqrt{${k * k * r}}$.`,
    solution: lines(show(`\\sqrt{${k * k * r}} = ${k}\\sqrt{${r}}`), show(`f(x) = 0 \\Leftrightarrow x\\sqrt{${r}} = ${k}\\sqrt{${r}} \\Leftrightarrow x = ${k}, \\qquad A(${k}, 0)`), show(`f(0) = ${y0}, \\qquad B\\left(0, ${y0}\\right)`)),
    verify: () => near(-s * k * Math.sqrt(r) + s * Math.sqrt(k * k * r), 0) && near(s * Math.sqrt(k * k * r), s * k * Math.sqrt(r)),
  })
}

const cases = (a: P, c1: string, b: P, c2: string) => `\\begin{cases} ${F(a)}, & ${c1} \\\\ ${F(b)}, & ${c2} \\end{cases}`

/** p. 50, test 4, ex. 6 */
export function cmtPiecewiseEqual(rng: Rng): Made {
  for (;;) {
    const t = int(rng, -2, 3), a = pick(rng, [2, 3, 4]), c = pick(rng, [-4, -3, -2, -1]), m = int(rng, -6, 8), n = int(rng, -6, 8)
    const b = m * (1 - a), d = n * (1 - c)
    if (!b || !d || m === n) continue
    const first = m <= t, second = n > t
    const found = [first ? pt(m, m) : '', second ? pt(n, n) : ''].filter(Boolean)
    const f = (x: number) => (x <= t ? a * x + b : c * x + d)
    return plain({
      text: `Fie funcția $f: ${R} \\to ${R}$, $f(x) = ${cases([a, b], `x \\le ${t}`, [c, d], `x > ${t}`)}$. Există puncte pe graficul funcției $f$ care au coordonatele egale? Justificați.`,
      solution: lines(
        `Pentru $x \\le ${t}$: $${F([a, b])} = x$ dă $x = ${m}$, care ${first ? 'respectă' : 'nu respectă'} condiția.`,
        `Pentru $x > ${t}$: $${F([c, d])} = x$ dă $x = ${n}$, care ${second ? 'respectă' : 'nu respectă'} condiția.`,
        found.length ? `Da: ${found.map((p) => `$${p}$`).join(' și ')}.` : 'Nu există astfel de puncte.',
      ),
      verify: () => range(-10, 12).filter((x) => f(x) === x).length === found.length,
    })
  }
}

/** p. 50, test 4, ex. 7 */
export function cmtExistsM(rng: Rng): Made {
  for (;;) {
    const u = int(rng, 1, 5), k = int(rng, 2, 3), m1 = int(rng, -3, 7), m2 = int(rng, -3, 7)
    // f(x) = mx − m + u,  A(m − p, k·m − s): m(m − p − 1) + u = k·m − s
    if (m1 > m2) continue
    const p = m1 + m2 - k - 1, s = m1 * m2 - u
    const exists = rng() < 0.6
    const sq = p + 1 + k
    // no whole root: shift the free term
    const free = exists ? s + u : s + u + pick(rng, [1, -1, 2])
    const ss = free - u
    const sols = range(-60, 60).filter((m) => m * m - sq * m + free === 0)
    if (!exists && sols.length) continue
    if (p === 0 || !ss) continue
    const A = `A(${lin(-p, 'm')}, ${k}m${sgn(-ss)})`
    return plain({
      text: `Se consideră funcția $f: ${R} \\to ${R}$, $f(x) = mx - m + ${u}$. Aflați valoarea de adevăr a propoziției: „Există $m \\in ${Z}$ astfel încât $${A} \\in G_f$”.`,
      solution: lines(
        show(`f(${lin(-p, 'm')}) = ${k}m${sgn(-ss)} \\Leftrightarrow m(${lin(-p, 'm')}) - m + ${u} = ${k}m${sgn(-ss)}`),
        show(`${F([1, -sq, free]).replace(/x/g, 'm')} = 0`),
        sols.length ? `Soluții: $m \\in ${setOf(sols)}$, numere întregi. Propoziția este **adevărată**.` : `$\\Delta = ${sq * sq - 4 * free}$ și ecuația nu are soluții întregi. Propoziția este **falsă**.`,
      ),
      verify: () => range(-60, 60).some((m) => m * (m - p) - m + u === k * m - ss) === sols.length > 0,
    })
  }
}

/** p. 52, test 6, ex. 4 */
export function cmtPiecewiseCompare(rng: Rng): Made {
  const t = int(rng, -1, 2), a = pick(rng, [2, 3, 4]), b = nonZero(rng, -5, 5), c = -pick(rng, [2, 3, 4]), d = nonZero(rng, -5, 8)
  const d1 = pick(rng, [2, 4, 5]), d2 = pick(rng, [3, 6, 7])
  const n1 = t * d1 - int(rng, 1, d1 - 1), n2 = t * d2 + int(rng, 1, d2 - 1)
  const v1 = a * n1 + b * d1, v2 = c * n2 + d * d2
  const x1 = q(n1, d1), x2 = q(n2, d2), rel = v1 * d2 > v2 * d1 ? '>' : v1 * d2 < v2 * d1 ? '<' : '='
  const f = (x: number) => (x <= t ? a * x + b : c * x + d)
  return plain({
    text: `Se consideră funcția $f: ${R} \\to ${R}$, $f(x) = ${cases([a, b], `x \\le ${t}`, [c, d], `x > ${t}`)}$. Comparați numerele $f\\left(${x1}\\right)$ și $f\\left(${x2}\\right)$.`,
    solution: lines(
      `$${x1} \\le ${t}$, deci folosim prima formulă: $f\\left(${x1}\\right) = ${q(v1, d1)}$.`,
      `$${x2} > ${t}$, deci folosim a doua formulă: $f\\left(${x2}\\right) = ${q(v2, d2)}$.`,
      show(`f\\left(${x1}\\right) ${rel} f\\left(${x2}\\right)`),
    ),
    verify: () => { const p = f(n1 / d1), r = f(n2 / d2); return rel === '=' ? near(p, r) : rel === '>' ? p > r : p < r },
  })
}

/** p. 52, test 6, ex. 5 */
export function cmtSquareOfF(rng: Rng): Made {
  const c = nonZero(rng, -7, 8), x = nonZero(rng, -6, 6)
  // f²(x) − f(x²) = 2cx + c² − c
  const k = 2 * c * x + c * c - c
  return plain({
    text: `Rezolvați ecuația $f^2(x) - f(x^2) = ${k}$, unde ${def(lin(c))}.`,
    solution: lines(show(`(${lin(c)})^2 - (x^2 ${c < 0 ? '-' : '+'} ${Math.abs(c)}) = ${k}`), show(`${F([2 * c, c * c - c])} = ${k} \\Rightarrow x = ${x}`)),
    verify: () => (x + c) ** 2 - (x * x + c) === k,
  })
}

/** p. 52, test 6, ex. 6 */
export function cmtFixedPoint(rng: Rng): Made {
  const b = nonZero(rng, -9, 9), s = pick(rng, [1, -1]), x0 = int(rng, -4, 4)
  // f(x) = s·m(x − x0) + b
  const term = `${s < 0 ? '-' : ''}m${x0 === 0 ? 'x' : `(${lin(-x0)})`}${sgn(b)}`
  return plain({
    text: `Fie funcția $f: ${R} \\to ${R}$, $f(x) = ${term}$, unde $m \\in ${R}$. Există puncte pe graficul funcției $f$ ale căror coordonate nu depind de $m$? Justificați răspunsul.`,
    solution: lines(`Căutăm $x$ pentru care coeficientul lui $m$ este zero: $${x0 === 0 ? 'x' : lin(-x0)} = 0$, deci $x = ${x0}$.`, `Atunci $f(${x0}) = ${b}$ pentru orice $m$.`, `Da: punctul $M(${x0}, ${b})$ aparține tuturor graficelor.`),
    verify: () => [-7, -1, 0, 2, 9].every((m) => s * m * (x0 - x0) + b === b),
  })
}

/** p. 52, test 6, ex. 7 */
export function cmtRadicalProposition(rng: Rng): Made {
  const r = pick(rng, [2, 3, 5, 7]), a = int(rng, 2, 6), b = int(rng, 2, 9), dom = pick(rng, [Z, '\\mathbb{Q}', R])
  // f(x) = a·x√r − √(b² r) = (a x − b)√r
  const yes = dom !== Z || b % a === 0
  const zero = q(b, a)
  return plain({
    text: `Se consideră funcția $f: ${dom} \\to ${R}$, $f(x) = ${a}x\\sqrt{${r}} - \\sqrt{${b * b * r}}$. Aflați valoarea de adevăr a propoziției: „Există $x \\in ${dom}$ astfel încât $f(x) \\in ${Z}$”.`,
    solution: lines(show(`f(x) = ${a}x\\sqrt{${r}} - ${b}\\sqrt{${r}} = (${a}x - ${b})\\sqrt{${r}}`), `Pentru ${dom === R ? 'un număr real' : 'un număr rațional'} $x$: dacă $${a}x - ${b} = 0$, atunci $f(x) = 0 \\in ${Z}$.${dom === R ? '' : ` Dacă $${a}x - ${b} \\ne 0$, produsul cu $\\sqrt{${r}}$ este irațional.`}`, `$${a}x - ${b} = 0 \\Rightarrow x = ${zero}$, care ${yes ? 'aparține' : 'nu aparține'} mulțimii $${dom}$. Propoziția este **${truth(yes)}**.`),
    verify: () => (dom === Z ? range(-50, 50).some((x) => a * x - b === 0) === yes : yes && near(a * (b / a) - b, 0)),
  })
}

/** p. 52, test 6, ex. 9 (with the second branch corrected, so that the triangle exists) */
export function cmtPiecewiseArea(rng: Rng): Made {
  for (;;) {
    const h = int(rng, 1, 12), s = int(rng, 1, 6), t = int(rng, 1, 6)
    if (h % s || h % t) continue
    const f: P = [h / s, h], g: P = [-h / t, h]
    return plain({
      text: `Calculați aria triunghiului determinat de axa $Ox$ și de reprezentarea grafică a funcției $f: [${-s}, ${t}] \\to ${R}$, $f(x) = ${cases(f, `x \\in [${-s}, 0]`, g, `x \\in (0, ${t}]`)}$.`,
      solution: lines(`Graficul este format din segmentele $AC$ și $CB$, cu $A(${-s}, 0)$, $C(0, ${h})$, $B(${t}, 0)$.`, show(`AB = ${s + t}, \\quad OC = ${h}, \\qquad \\mathcal{A}_{ABC} = \\frac{${s + t} \\cdot ${h}}{2} = ${q((s + t) * h, 2)}`)),
      verify: () => at(f, -s) === 0 && at(g, t) === 0 && near((s * h) / 2 + (t * h) / 2, ((s + t) * h) / 2),
    })
  }
}

// ---------- statistics ----------

const mean = (l: number[]) => l.reduce((s, x) => s + x, 0) / l.length
const median = (l: number[]) => { const s = [...l].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2 }
const modes = (l: number[]) => { const c = (v: number) => l.filter((x) => x === v).length, top = Math.max(...l.map(c)); return asc(l.filter((x) => c(x) === top)) }
/** A decimal number with at most two decimals, written with a comma, or a fraction. */
const num2 = (p: number, d: number) => ((p * 100) % d === 0 ? dec(p / d) : q(p, d))

/** p. 63, test 1, ex. 1; p. 64, test 2, ex. 1 */
export function cmtFourIndicators(rng: Rng): Made {
  for (;;) {
    const n = pick(rng, [10, 14, 16, 20]), lo = int(rng, 1, 30)
    const l = range(1, n).map(() => lo + int(rng, 0, 9)).sort((a, b) => a - b), sum = l.reduce((s, x) => s + x, 0)
    if (modes(l).length !== 1 || (sum * 100) % n) continue
    const mid: [number, number] = [l[n / 2 - 1], l[n / 2]]
    return plain({
      text: lines(`Se consideră setul de date $${l.join(',\\ ')}$. Completați:`, 'a) media setului este egală cu …', 'b) amplitudinea setului este egală cu …', 'c) mediana setului este egală cu …', 'd) modul setului este egal cu …'),
      solution: lines(
        show(`\\text{a) } m = \\frac{${sum}}{${n}} = ${dec(sum / n)}`),
        show(`\\text{b) } ${l[n - 1]} - ${l[0]} = ${l[n - 1] - l[0]}`),
        show(`\\text{c) } \\frac{${mid[0]} + ${mid[1]}}{2} = ${dec((mid[0] + mid[1]) / 2)}`),
        `Mediana este media valorilor de pe pozițiile ${n / 2} și ${n / 2 + 1}.`,
        `d) Modul (valoarea cea mai frecventă) este $${modes(l)[0]}$.`,
      ),
      verify: () => near(mean(l) * n, sum) && median(l) === (mid[0] + mid[1]) / 2 && modes(l).length === 1,
    })
  }
}

/** p. 63, test 1, ex. 2 */
export function cmtMinScore(rng: Rng): Made {
  for (;;) {
    const n = int(rng, 4, 7), target = pick(rng, [70, 75, 80, 85]), l = range(1, n - 1).map(() => int(rng, 60, 98)), need = n * target - l.reduce((s, x) => s + x, 0)
    if (need < 40 || need > 100) continue
    const name = pick(rng, ['Alina', 'Maria', 'Ioana', 'Ana', 'Elena'])
    return plain({
      text: `Pentru a fi promovată, ${name} trebuie să susțină ${n} teste și să obțină un punctaj mediu de cel puțin ${de(target)} puncte (din 100). La primele ${n - 1} teste a obținut ${l.join(', ')} puncte. Ce punctaj minim îi este necesar la ultimul test?`,
      solution: lines(`Suma punctajelor trebuie să fie cel puțin $${n} \\cdot ${target} = ${n * target}$.`, show(`x \\ge ${n * target} - (${l.join(' + ')}) = ${need}`), `Punctajul minim este **${need}**.`),
      verify: () => mean([...l, need]) >= target && mean([...l, need - 1]) < target,
    })
  }
}

/** p. 63, test 1, ex. 3 */
export function cmtCinema(rng: Rng): Made {
  for (;;) {
    const days = ['Vineri', 'Sâmbătă', 'Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi']
    const v = days.map((_, i) => (i < 3 ? int(rng, 250, 600) : int(rng, 100, 320))), sum = v.reduce((s, x) => s + x, 0)
    if (sum % 7) v[6] += 7 - (sum % 7)
    const total = v.reduce((s, x) => s + x, 0), weekend = v[0] + v[1] + v[2], p = pick(rng, [28, 30, 32, 35, 36]), r = pick(rng, [20, 22, 24, 25]), money = weekend * p + (total - weekend) * r
    return {
      text: lines('La un cinematograf, numărul de spectatori ai unui film în primele 7 zile de la premieră este dat în tabelul alăturat.', 'a) Determinați numărul mediu de spectatori pe zi.', `b) Un bilet costă ${de(p)} lei în weekend (vineri–duminică) și ${de(r)} lei în celelalte zile. Aflați suma încasată de cinematograf.`),
      solution: lines(show(`\\text{a) } m = \\frac{${v.join(' + ')}}{7} = \\frac{${total}}{7} = ${total / 7}`), show(`\\text{b) } ${weekend} \\cdot ${p} + ${total - weekend} \\cdot ${r} = ${money}\\text{ lei}`)),
      fig: table([['Ziua', ...days], ['Spectatori', ...v.map(String)]], { cell: 62, first: 74 }),
      verify: () => Number.isInteger(mean(v)) && v.reduce((s, x, i) => s + x * (i < 3 ? p : r), 0) === money,
    }
  }
}

/** p. 64, test 2, ex. 2 */
export function cmtCourier(rng: Rng): Made {
  for (;;) {
    const total = pick(rng, [20, 21, 22, 23]), first = int(rng, 10, total - 4), rest = total - first, goal = pick(rng, [40, 45, 50, 60]), a = goal + nonZero(rng, -6, 6)
    const need = total * goal - first * a
    if (need % rest || need <= 0) continue
    return plain({
      text: `Pentru a obține un bonus, un curier trebuie să livreze în medie ${de(goal)} comenzi pe zi într-o lună cu ${de(total)} zile lucrătoare. După primele ${de(first)} zile are o medie de ${de(a)} comenzi pe zi. Câte comenzi pe zi, în medie, trebuie să livreze în ultimele ${rest} zile ca să primească bonusul?`,
      solution: lines(show(`${total} \\cdot ${goal} = ${total * goal}, \\qquad ${first} \\cdot ${a} = ${first * a}`), show(`\\frac{${total * goal} - ${first * a}}{${rest}} = ${need / rest}`)),
      verify: () => near((first * a + rest * (need / rest)) / total, goal),
    })
  }
}

/** p. 64, test 2, ex. 3 */
export function cmtSurvey(rng: Rng): Made {
  for (;;) {
    const N = 100 * int(rng, 4, 12), w = [1, 2, 3, 4, 5]
    const c = [int(rng, 20, 90), int(rng, 60, 160), 0, int(rng, 100, 400), int(rng, 50, 250)]
    c[2] = N - c[0] - c[1] - c[3] - c[4]
    if (c[2] < 30 || c[2] > 450) continue
    const s = c.reduce((t, x, i) => t + x * w[i], 0)
    if ((s * 100) % N || ((c[2] + c[3] + c[4]) * 100) % N) continue
    const m = dec(s / N), x = c[2], good = c[2] + c[3] + c[4], others = c.reduce((t, y, i) => (i === 2 ? t : t + y), 0), sOthers = s - 3 * x
    return {
      text: lines('După implementarea a cinci funcționalități noi ale unui site, utilizatorii au răspuns câte dintre ele le-au plăcut; rezultatele sunt în tabelul alăturat.', `a) Aflați $x$, știind că media numărului de funcționalități apreciate a fost $${m}$.`, 'b) Determinați procentul utilizatorilor care au apreciat cel puțin 3 funcționalități.'),
      solution: lines(show(`\\text{a) } \\frac{${sOthers} + 3x}{${others} + x} = ${m} \\Rightarrow x = ${x}`), show(`\\text{b) } \\frac{${x} + ${c[3]} + ${c[4]}}{${N}} \\cdot 100\\% = \\frac{${good}}{${N}} \\cdot 100\\% = ${dec((good * 100) / N)}\\%`)),
      fig: table([['Apreciate', '1', '2', '3', '4', '5'], ['Utilizatori', ...c.map((y, i) => (i === 2 ? 'x' : String(y)))]], { cell: 52, first: 88 }),
      verify: () => near((sOthers + 3 * x) / (others + x), s / N) && near(s / N, Number(m.replace('{,}', '.'))),
    }
  }
}

/** p. 65, A3 ex. 1b */
export function cmtMakeMedian(rng: Rng): Made {
  const a = int(rng, 10, 30), b = a + int(rng, 8, 30), c = b + int(rng, 6, 16), d = c + int(rng, 8, 25), e = d + int(rng, 2, 20)
  // five values a<b<c<d<e; a sixth x in (b, c) makes the median (x + c)/2
  const M = c - int(rng, 1, Math.floor((c - b - 1) / 2)), x = 2 * M - c
  return plain({
    text: `Completați: numărul care trebuie adăugat la setul de date $${[a, b, c, d, e].join(',\\ ')}$, astfel încât mediana să devină $${M}$, este …`,
    solution: lines(`Vor fi 6 valori, deci mediana este media valorilor de pe pozițiile 3 și 4. Cum $${M} < ${c}$, numărul adăugat $x$ se află între $${b}$ și $${c}$:`, show(`\\frac{x + ${c}}{2} = ${M} \\Rightarrow x = ${x}`)),
    verify: () => x > b && x < c && median([a, b, c, d, e, x]) === M,
  })
}

/** p. 65, A3 ex. 1c */
export function cmtConsecutiveRange(rng: Rng): Made {
  const n = int(rng, 11, 99), even = rng() < 0.4
  const l = range(1, n).map((i) => (even ? 2 * i : i)), r = l[n - 1] - l[0]
  return plain({
    text: `Completați: într-un set format din ${de(n)} numere ${even ? 'pare' : 'întregi'} consecutive, amplitudinea este egală cu …`,
    solution: show(even ? `2 \\cdot (${n} - 1) = ${r}` : `${n} - 1 = ${r}`),
    verify: () => Math.max(...l) - Math.min(...l) === r,
  })
}

/** p. 65, A3 ex. 1d */
export function cmtAllEqual(rng: Rng): Made {
  const n = int(rng, 5, 25), v = int(rng, 2, 60), what = pick(rng, ['diferența dintre mod și mediană', 'diferența dintre medie și mediană', 'suma dintre mediană și amplitudine'])
  const l = Array.from({ length: n }, () => v), r = what.startsWith('suma') ? v : 0
  return plain({
    text: `Completați: într-un set de ${de(n)} date, toate egale cu $${v}$, ${what} este egală cu …`,
    solution: what.startsWith('suma') ? `Mediana este $${v}$, iar amplitudinea este $0$; suma este $${v}$.` : `Media, mediana și modul sunt toate egale cu $${v}$, deci diferența este $0$.`,
    verify: () => (what.startsWith('suma') ? median(l) + Math.max(...l) - Math.min(...l) : what.includes('mod') ? modes(l)[0] - median(l) : mean(l) - median(l)) === r,
  })
}

/** p. 65, A3 ex. 2a */
export function cmtMeanMedianTrue(rng: Rng): Made {
  const lo = int(rng, 1, 20), step = int(rng, 1, 5), n = pick(rng, [5, 7]), l = range(0, n - 1).map((i) => lo + i * step)
  const yes = rng() < 0.5
  if (!yes) l[n - 1] += n * int(rng, 1, 3)
  return plain({
    text: `Adevărat sau fals? „În setul de valori $${l.join(',\\ ')}$, media este egală cu mediana.”`,
    solution: lines(`Media este $${num2(l.reduce((s, x) => s + x, 0), n)}$, iar mediana este $${median(l)}$.`, `Enunțul este **${yes ? 'adevărat' : 'fals'}**.`),
    verify: () => near(mean(l), median(l)) === yes,
  })
}

/** p. 65, A3 ex. 2d */
export function cmtAddedValue(rng: Rng): Made {
  const n = int(rng, 4, 9), m = int(rng, 20, 60), target = m + int(rng, 2, 6), good = (n + 1) * target - n * m, yes = rng() < 0.5
  const v = yes ? good : good + pick(rng, [-(n + 1), -4, -2, 2, 4])
  return plain({
    text: `Adevărat sau fals? „Media unui set de ${n} valori numerice este $${m}$. Adăugând la set numărul $${v}$, media noului set devine $${target}$.”`,
    solution: lines(show(`m' = \\frac{${n} \\cdot ${m} + ${v}}{${n + 1}} = \\frac{${n * m + v}}{${n + 1}}${(n * m + v) % (n + 1) === 0 ? ` = ${(n * m + v) / (n + 1)}` : ''}`), `Enunțul este **${yes ? 'adevărat' : 'fals'}**.`),
    verify: () => near(mean([...Array.from({ length: n }, () => m), v]), target) === yes,
  })
}

/** p. 65, A3 ex. 3a */
export function cmtMeanChoice(rng: Rng): Made {
  for (;;) {
    const n = int(rng, 5, 7), l = range(1, n - 1).map(() => int(rng, 10, 30)).sort((a, b) => a - b)
    l.push(int(rng, 31, 60))
    const sum = l.reduce((s, x) => s + x, 0)
    if (sum % n) continue
    const m = sum / n, c = choice(rng, String(m), [String(m + 1), String(m + 6), String(m + 2), String(m - 2), String(median(l))])
    return plain({
      text: lines(`Media setului de date $${l.join(',\\ ')}$ este egală cu:`, c.line),
      solution: show(`m = \\frac{${l.join(' + ')}}{${n}} = \\frac{${sum}}{${n}} = ${m} \\quad (\\text{varianta ${c.letter}})`),
      verify: () => c.all.filter((o) => near(Number(o), mean(l))).length === 1,
    })
  }
}

/** p. 65, A3 ex. 3b */
export function cmtModeChoice(rng: Rng): Made {
  const lo = int(rng, 10, 60), top = lo + int(rng, 0, 5), others = range(lo, lo + 5).filter((x) => x !== top)
  const l = shuffle(rng, [top, top, top, ...shuffle(rng, others).slice(0, 3).flatMap((x, i) => (i === 0 ? [x, x] : [x]))])
  const count = l.filter((x) => x === top).length
  const c = choice(rng, String(top), [String(count), String(l.length), ...shuffle(rng, others).map(String)])
  return plain({
    text: lines(`Modul setului de date $${l.join(',\\ ')}$ este:`, c.line),
    solution: `Valoarea care apare de cele mai multe ori este $${top}$ (de ${count} ori): varianta **${c.letter}**.`,
    verify: () => modes(l).length === 1 && modes(l)[0] === top,
  })
}

/** p. 65, A3 ex. 3c */
export function cmtMedianPosition(rng: Rng): Made {
  const n = 2 * int(rng, 10, 150) + 1, pos = (n + 1) / 2
  const c = choice(rng, String(pos), [String(pos - 1), String(pos - 2), String(n), String(pos + 1)])
  return plain({
    text: lines(`Mediana unui set de ${de(n)} valori ordonate se află pe poziția:`, c.line),
    solution: lines(show(`\\frac{${n} + 1}{2} = ${pos}`), `Varianta **${c.letter}**: înaintea ei și după ea sunt câte ${de(pos - 1)} valori.`),
    verify: () => median(range(1, n)) === pos,
  })
}

/** p. 65, A3 ex. 3d */
export function cmtMaxFromRange(rng: Rng): Made {
  const a = 5 * int(rng, 3, 20), lo = 5 * int(rng, 2, 16), hi = lo + a
  const c = choice(rng, String(hi), [String(a * lo), String(10 * a), String(Math.abs(a - lo)), String(a)])
  return plain({
    text: lines(`Într-un set de date cu amplitudinea $${a}$, cea mai mică valoare este $${lo}$. Cea mai mare valoare a setului este:`, c.line),
    solution: show(`\\max = ${lo} + ${a} = ${hi} \\quad (\\text{varianta ${c.letter}})`),
    verify: () => hi - lo === a && c.all.filter((o) => Number(o) - lo === a).length === 1,
  })
}

/** Two series of bars for the grades, with a legend: the first hatched, the second filled. */
function twoBars(names: number[], a: number[], b: number[]): Fig {
  const top = Math.max(...a, ...b), h = 230, ox = 36, oy = h - 36, gap = 40, w = ox + gap * names.length + 16
  const Y = (v: number) => oy - (v / top) * (oy - 40)
  const path: NonNullable<Fig['path']> = [{ d: range(1, top).map((v) => `M${ox} ${Y(v).toFixed(1)} L${w - 6} ${Y(v).toFixed(1)}`).join(' '), dashed: true }]
  const t: NonNullable<Fig['t']> = range(0, top).map((v) => ({ at: [ox - 5, Y(v) + 4] as Pt, s: String(v), anchor: 'end' as const, size: 10 }))
  const rect = (x: number, y: number, wd: number) => `M${x.toFixed(1)} ${oy} V${y.toFixed(1)} h${wd} V${oy} Z`
  names.forEach((n, i) => {
    const x = ox + gap * i + 7
    path.push({ d: rect(x, Y(a[i]), 12), hatch: true }, { d: rect(x + 14, Y(b[i]), 12), fill: '#999' })
    t.push({ at: [x + 13, oy + 14], s: String(n), size: 10 })
  })
  path.push({ d: `M${ox} ${oy} L${w - 4} ${oy} M${ox} ${oy} L${ox} 30` }, { d: 'M50 6 h12 v10 h-12 Z', hatch: true }, { d: 'M160 6 h12 v10 h-12 Z', fill: '#999' })
  t.push({ at: [66, 15], s: 'clasa A', size: 11, anchor: 'start' }, { at: [176, 15], s: 'clasa B', size: 11, anchor: 'start' }, { at: [w / 2, h - 4], s: 'nota', size: 11 }, { at: [4, 24], s: 'elevi', size: 11, anchor: 'start' })
  return { w, h, p: {}, path, t }
}

/** p. 66, A3 ex. 4 */
export function cmtTwoClasses(rng: Rng): Made {
  const names = [4, 5, 6, 7, 8, 9, 10]
  for (;;) {
    const size = pick(rng, [25, 30])
    const make = () => names.map(() => int(rng, 1, 8))
    const A = make(), B = make()
    const count = (c: number[]) => c.reduce((s, x) => s + x, 0)
    if (count(A) !== size || count(B) !== size) continue
    const total = (c: number[]) => c.reduce((s, x, i) => s + x * names[i], 0), sa = total(A), sb = total(B)
    if (sa === sb || (sa * 100) % size || (sb * 100) % size) continue
    const seven = (c: number[]) => count(c.slice(3)), pa = seven(A), pb = seven(B)
    const list = names.flatMap((n, i) => Array.from({ length: A[i] + B[i] }, () => n)), med = median(list)
    const g = int(rng, 0, 6), both = A[g] + B[g]
    const pct = (k: number) => `${(k * 10000) % size === 0 ? '=' : '\\approx'} ${dec(Math.round((k * 10000) / size) / 100)}\\%`
    return {
      text: lines('În diagrama alăturată sunt reprezentate notele obținute la un test de elevii a două clase, A și B.', 'a) Pentru fiecare clasă, aflați procentul (cu cel mult două zecimale) elevilor care au obținut cel puțin nota 7.', 'b) Comparați mediile celor două clase.', 'c) Determinați mediana setului format din notele tuturor elevilor din cele două clase.', `d) Câți elevi din cele două clase, în total, au obținut nota ${names[g]}?`),
      solution: lines(
        `Din diagramă, clasa A: $${A.join(', ')}$ elevi pentru notele de la 4 la 10; clasa B: $${B.join(', ')}$. Fiecare clasă are ${de(size)} elevi.`,
        show(`\\text{a) A: } \\frac{${pa}}{${size}} \\cdot 100\\% ${pct(pa)}; \\qquad \\text{B: } \\frac{${pb}}{${size}} \\cdot 100\\% ${pct(pb)}`),
        show(`\\text{b) } m_A = \\frac{${sa}}{${size}} = ${dec(sa / size)}, \\quad m_B = \\frac{${sb}}{${size}} = ${dec(sb / size)}, \\quad m_A ${sa > sb ? '>' : '<'} m_B`),
        `c) Sunt ${de(2 * size)} note; mediana este media notelor de pe pozițiile ${size} și ${size + 1}: $${dec(med)}$.`,
        `d) Au obținut nota ${names[g]}: $${A[g]} + ${B[g]} = ${both}$ elevi.`,
      ),
      fig: twoBars(names, A, B),
      verify: () => list.length === 2 * size && list.filter((x) => x <= med).length >= size && list.filter((x) => x >= med).length >= size && near(mean(list), (sa + sb) / (2 * size)) && list.filter((x) => x === names[g]).length === both,
    }
  }
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm34-quadratic', joins: 'viii-quadratic', label: '', topic: 'Algebră',
    forms: {
      1: [cmtDiscriminant, cmtOppositeRoot, cmtFindTerm, cmtCardinal, cmtIsSolution, cmtSumProduct],
      2: [cmtCountSolutions, cmtOneSolution, cmtPlusInverse, cmtFourEquations, cmtExpandSquares, cmtSets, cmtPlusProblem],
      3: [cmtExpandProducts, cmtFractionEquation, cmtParameter, cmtRightTriangle],
    },
  },
  {
    id: 'viii-cm34-functions', joins: 'viii-functions', label: '', topic: 'Algebră',
    forms: {
      1: [cmtFromProduct, cmtListProduct, cmtGiveFormula, cmtImageCount, cmtImageSet, cmtWhichDiagram, cmtFiniteGraphLine],
      2: [cmtCountFunctions, cmtCodomain, cmtPossible],
      3: [cmtLastDigit],
    },
  },
  {
    id: 'viii-cm34-function', joins: 'viii-function', label: '', topic: 'Algebră',
    forms: {
      1: [cmtValueAndBack, cmtTrueOrdinate, cmtTrueAxis, cmtSlopeChoice, cmtPointChoice, cmtFunctionChoice, cmtSymmetricPoint, cmtNotOnGraph, cmtPointWithM],
      2: [cmtValueSum, cmtSheetGraph, cmtEqualFunctions, cmtSumOfValues, cmtEqualOrOpposite, cmtGridPerimeter, cmtFractionInequality, cmtValueInequality, cmtFractionEqValue, cmtOriginDistance, cmtRadicalAxes, cmtPiecewiseCompare, cmtFixedPoint],
      3: [cmtSheetSquare, cmtPiecewiseEqual, cmtExistsM, cmtSquareOfF, cmtRadicalProposition, cmtPiecewiseArea],
    },
  },
  {
    id: 'viii-cm34-data', joins: 'viii-data', label: '', topic: 'Algebră',
    forms: {
      1: [cmtConsecutiveRange, cmtAllEqual, cmtMeanMedianTrue, cmtMeanChoice, cmtModeChoice, cmtMedianPosition, cmtMaxFromRange],
      2: [cmtFourIndicators, cmtMinScore, cmtCinema, cmtCourier, cmtMakeMedian, cmtAddedValue],
      3: [cmtSurvey, cmtTwoClasses],
    },
  },
]
