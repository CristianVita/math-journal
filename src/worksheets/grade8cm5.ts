// Clubul matematicienilor VIII, chapter II, lesson II.2 (short multiplication formulas), pp. 49–57; answers on pp. 213–215.
// Exersare = level 1, Consolidare = 2, Aprofundare = 3. The extension "Alte formule" (pp. 56–57: cubes, trinomial),
// which has no band, is at level 2 (ex. 1–7) and 3 (ex. 8–11).
// Proofs (ex. 17 b, 19 b, 20–22, 33, 39–43) and "șapte stele" (ex. 46–52) are skipped.
import { frac, gcd, int, nonZero, pick, reduce, root, rootParts, shuffle, surd, type Rng } from './tex'
import type { Made } from './generators'
import { N, R, lines, near, q, range, show, type Kind8 } from './alg8'

// ---------- a small exact algebra: rational coefficient · √r · letters ----------

interface T { p: number; q: number; r: number; e: Record<string, number>; t?: string }
type Ex = T[]
type V = Record<string, number>
const VALUES: V[] = [
  { a: 0.37, b: 1.71, c: -0.83, m: -2.43, n: 0.59, p: 1.13, x: 1.29, y: -0.61, z: 2.07, t: 0.73 },
  { a: -1.57, b: 0.43, c: 2.21, m: 1.19, n: -1.73, p: 0.29, x: -2.11, y: 1.47, z: -0.53, t: -1.31 },
]

const term = (p: number, e: Record<string, number> = {}, qq = 1, r = 1): T => {
  const [k, m] = rootParts(r), [u, v] = reduce(p * k, qq)
  return { p: u, q: v, r: m, e }
}
/** A number. */
const num = (p: number, qq = 1) => term(p, {}, qq)
/** c·v^k */
const va = (c: number, v: string, k = 1, qq = 1) => term(c, { [v]: k }, qq)
/** c·√n, written with n as given; the letters after it. */
const rad = (n: number, c = 1, e: Record<string, number> = {}): T => {
  const t = term(c, e, 1, n)
  return { ...t, t: `${c === 1 ? '' : c === -1 ? '-' : c}\\sqrt{${n}}${mono(e)}` }
}
const mono = (e: Record<string, number>) => Object.keys(e).sort().filter((v) => e[v]).map((v) => (e[v] === 1 ? v : `${v}^{${e[v]}}`)).join('').replace(/\^\{(\d)\}/g, '^$1')
const one = (t: T) => {
  if (t.t) return t.t
  const m = mono(t.e)
  if (!m) return surd(t.p, t.q, t.r)
  if (t.r === 1 && t.q === 1 && Math.abs(t.p) === 1) return (t.p < 0 ? '-' : '') + m
  return surd(t.p, t.q, t.r) + m
}
/** The terms in the order given. */
const tx = (l: Ex) => {
  let out = ''
  for (const t of l) {
    if (t.p === 0) continue
    const s = one(t)
    out += !out ? s : s.startsWith('-') ? ` - ${s.slice(1)}` : ` + ${s}`
  }
  return out || '0'
}
const degree = (t: T) => Object.values(t.e).reduce((s, k) => s + k, 0)
/** Like terms added, in the usual order. */
function norm(l: Ex): Ex {
  const by = new Map<string, T>()
  for (const t of l) {
    const key = `${mono(t.e)}|${t.r}`, o = by.get(key)
    const [p, qq] = o ? reduce(o.p * t.q + t.p * o.q, o.q * t.q) : [t.p, t.q]
    by.set(key, { p, q: qq, r: t.r, e: t.e })
  }
  const letters = [...new Set(l.flatMap((t) => Object.keys(t.e)))].sort()
  return [...by.values()].filter((t) => t.p !== 0).sort((a, b) => {
    if (degree(a) !== degree(b)) return degree(b) - degree(a)
    for (const v of letters) if ((a.e[v] ?? 0) !== (b.e[v] ?? 0)) return (b.e[v] ?? 0) - (a.e[v] ?? 0)
    return a.r - b.r
  })
}
const mulT = (a: T, b: T): T => {
  const e = { ...a.e }
  for (const [v, k] of Object.entries(b.e)) e[v] = (e[v] ?? 0) + k
  return term(a.p * b.p, e, a.q * b.q, a.r * b.r)
}
const mul = (a: Ex, b: Ex) => norm(a.flatMap((u) => b.map((v) => mulT(u, v))))
const pow = (a: Ex, k: number) => range(1, k).reduce<Ex>((s) => mul(s, a), [num(1)])
const neg = (a: Ex) => a.map((t) => ({ ...t, p: -t.p, t: t.t === undefined ? undefined : t.t.startsWith('-') ? t.t.slice(1) : `-${t.t}` }))
const ev = (a: Ex, v: V) => a.reduce((s, t) => s + (t.p / t.q) * Math.sqrt(t.r) * Object.entries(t.e).reduce((m, [n, k]) => m * v[n] ** k, 1), 0)
const agree = (f: (v: V) => number, g: Ex) => VALUES.every((v) => near(f(v), ev(g, v)))

/** A term inside brackets unless it is one letter or a natural number. */
const wrap = (t: T) => { const s = one(t); return /^([a-z]|\d+)$/.test(s) ? s : /frac|sqrt/.test(s) ? `\\left(${s}\\right)` : `(${s})` }
const brack = (s: string) => (/frac|sqrt/.test(s) ? `\\left(${s}\\right)` : `(${s})`)

/** A piece of a longer expression: how it is written, what it comes to, and its value computed directly. */
interface Part { tex: string; val: Ex; f: (v: V) => number }
const power = (l: Ex, k: number): Part => ({ tex: `${brack(tx(l))}^${k}`, val: pow(l, k), f: (v) => ev(l, v) ** k })
const sq = (...l: T[]) => power(l, 2)
const cube = (...l: T[]) => power(l, 3)
const prod = (a: Ex, b: Ex): Part => ({ tex: (a.length === 1 && a[0].p > 0 ? tx(a) : brack(tx(a))) + brack(tx(b)), val: mul(a, b), f: (v) => ev(a, v) * ev(b, v) })
/** (u − w)(u + w) */
const conj = (u: T, w: T) => prod([u, ...neg([w])], [u, w])
const plain = (t: T): Part => ({ tex: one(t), val: norm([t]), f: (v) => ev([t], v) })
/** A part with a factor before it: a number or a term such as 2√5. */
type W = [number | T, Part]
const factor = (k: number | T) => (typeof k === 'number' ? num(k) : k)
function sum(items: W[]) {
  const tex = items.map(([k, part], i) => {
    const t = factor(k), minus = t.p < 0, abs = minus ? neg([t])[0] : t
    const s = one(abs), head = s === '1' ? '' : /^\\left|^\(/.test(part.tex) ? s : `${s} \\cdot `
    return (i === 0 ? (minus ? '-' : '') : minus ? ' - ' : ' + ') + head + part.tex
  }).join('')
  const step = items.map(([k, part], i) => {
    const t = factor(k), minus = t.p < 0, abs = minus ? neg([t])[0] : t
    const s = one(abs), body = tx(part.val)
    // a single positive term needs no brackets
    const bare = part.val.length <= 1 && !body.startsWith('-')
    const inner = s === '1' && (bare || (i === 0 && !minus)) ? body : s === '1' ? brack(body) : `${s} \\cdot ${bare ? body : brack(body)}`
    return (i === 0 ? (minus ? '-' : '') : minus ? ' - ' : ' + ') + inner
  }).join('')
  const val = norm(items.flatMap(([k, part]) => mul([factor(k)], part.val)))
  const f = (v: V) => items.reduce((s, [k, part]) => s + ev([factor(k)], v) * part.f(v), 0)
  return { tex, step, val, f }
}
/** A sum in square brackets, as one part. */
const boxed = (items: W[]): Part => { const s = sum(items); return { tex: `\\left[${s.tex}\\right]`, val: s.val, f: s.f } }

const L = 'abcdefgh'
/** a), b), c) on their own lines. */
const listed = (intro: string, l: string[]) => lines(intro, ...l.map((s, i) => `${L[i]}) ${s}${i === l.length - 1 ? '.' : ';'}`))
const solved = (l: string[]) => lines(...l.map((s, i) => `${L[i]}) ${s}`))
/** Several sums to work out. */
function compute(intro: string, sums: W[][]): Made {
  const all = sums.map(sum)
  const chain = (s: (typeof all)[number]) => `$$${s.tex} = ${s.step}${s.step === tx(s.val) ? '' : ` = ${tx(s.val)}`}$$`
  return {
    text: all.length === 1 ? `${intro} $${all[0].tex}$.` : listed(`${intro}`, all.map((s) => `$${s.tex}$`)),
    solution: all.length === 1 ? chain(all[0]) : lines(...all.map((s, i) => `${L[i]})\n\n${chain(s)}`)),
    verify: () => all.every((s) => agree(s.f, s.val)),
  }
}
/** A factor of a product: a lone root needs no brackets. */
const mid = (t: T) => (/^\\sqrt\{\d+\}$/.test(one(t)) ? one(t) : wrap(t))
/** (A ± B)^2 written with the formula. */
const squared = (A: T, B: T) => {
  const minus = B.p < 0, b = minus ? neg([B])[0] : B, val = pow([A, B], 2), s = minus ? '-' : '+'
  return {
    text: `$${brack(tx([A, B]))}^2$`,
    step: `$${brack(tx([A, B]))}^2 = ${wrap(A)}^2 ${s} 2 \\cdot ${mid(A)} \\cdot ${mid(b)} + ${wrap(b)}^2 = ${tx(val)}$`,
    ok: () => agree((v) => (ev([A], v) + ev([B], v)) ** 2, val),
  }
}
const squares = (intro: string, l: [T, T][]): Made => {
  const all = l.map(([A, B]) => squared(A, B))
  return { text: listed(intro, all.map((s) => s.text)), solution: solved(all.map((s) => s.step)), verify: () => all.every((s) => s.ok()) }
}
const two = (rng: Rng, l: string[]) => shuffle(rng, l).slice(0, 2)
/** A fraction in lowest terms that is not a whole number. */
const proper = (rng: Rng): [number, number] => {
  for (;;) {
    const b = int(rng, 2, 9), a = int(rng, 1, 9)
    if (gcd(a, b) === 1) return [a, b]
  }
}
const SMALL = [2, 3, 5, 6, 7]
const PAIRS: [string, string][] = [['x', 'y'], ['a', 'b'], ['m', 'n']]

// ---------- Exersare ----------

/** p. 49, ex. 1–2 a–h */
export function cmSqLetters(rng: Rng): Made {
  const [u, w] = pick(rng, PAIRS)
  return squares('Efectuați, folosind formulele de calcul prescurtat:', [
    [va(int(rng, 1, 5), u), va(int(rng, 2, 9), w)],
    [va(int(rng, 2, 6), u), va(-int(rng, 1, 9), w)],
    [num(int(rng, 2, 9)), va(-int(rng, 2, 6), pick(rng, ['b', 'c', 't', 'z']))],
  ])
}

/** p. 49, ex. 1–2 m–p */
export function cmSqFractions(rng: Rng): Made {
  const [u, w] = pick(rng, PAIRS), a = proper(rng), b = proper(rng), c = proper(rng)
  return squares('Efectuați:', [
    [va(a[0], u, 1, a[1]), num(int(rng, 2, 9))],
    [va(b[0], u, 1, b[1]), va(-c[0], w, 1, c[1])],
  ])
}

/** p. 49, ex. 1–2 i–l */
export function cmSqRadicalLetters(rng: Rng): Made {
  const [m, n] = two(rng, SMALL.map(String)).map(Number)
  const a = int(rng, 1, 5), b = int(rng, 1, 4), s = pick(rng, [1, -1])
  return squares('Efectuați:', [
    [rad(m, a), num(s * int(rng, 1, 5))],
    [rad(m, int(rng, 1, 4), { x: 1 }), rad(n, -s * b)],
    [rad(m, int(rng, 1, 3), { x: 1 }), rad(n, s * int(rng, 1, 3), { y: 1 })],
  ])
}

/** p. 50, ex. 4–5 */
export function cmSqRadicalNumbers(rng: Rng): Made {
  const m = pick(rng, [2, 3, 5, 6, 7, 10, 11, 13, 14, 15]), k = int(rng, 1, 9)
  const [s, t] = two(rng, ['2', '3', '5']).map(Number)
  const i = int(rng, 2, 4)
  let j = int(rng, 1, 4)
  if (j === i) j = i + 1
  return squares('Calculați:', [
    [rad(m), num(k)],
    [num(int(rng, 2, 9)), rad(pick(rng, [2, 3, 5, 6, 7, 10].filter((x) => x !== m)), -1)],
    [rad(i * i * s), rad(j * j * t, pick(rng, [1, -1]))],
  ])
}

/** p. 49, ex. 3 */
export function cmConjLetters(rng: Rng): Made {
  const [u, w] = pick(rng, PAIRS), [m, n] = two(rng, SMALL.map(String)).map(Number), f = proper(rng), g = proper(rng)
  const pairs: [T, T][] = [
    [va(int(rng, 2, 12), u), va(int(rng, 1, 6), w)],
    [rad(m, int(rng, 1, 5), { [u]: 1 }), rad(n, int(rng, 1, 4))],
    [va(f[0], u, 1, f[1]), va(g[0], w, 1, g[1])],
  ]
  const all = pairs.map(([A, B]) => {
    const flip = rng() < 0.5, part = flip ? prod([A, B], [A, ...neg([B])]) : conj(A, B)
    return { part, step: `$${part.tex} = ${wrap(A)}^2 - ${wrap(B)}^2 = ${tx(part.val)}$` }
  })
  return {
    text: listed('Efectuați, folosind formula $(a + b)(a - b) = a^2 - b^2$:', all.map((s) => `$${s.part.tex}$`)),
    solution: solved(all.map((s) => s.step)),
    verify: () => all.every((s) => agree(s.part.f, s.part.val)),
  }
}

/** p. 50, ex. 6 */
export function cmConjNumbers(rng: Rng): Made {
  const [m, n] = two(rng, ['2', '3', '5', '6', '7', '10', '11', '13', '14', '15', '17', '19']).map(Number)
  const pairs: [T, T][] = shuffle<[T, T]>(rng, [
    [rad(m), num(int(rng, 1, 9))],
    [rad(m), rad(n)],
    [num(int(rng, 2, 9)), rad(n)],
    [rad(n, int(rng, 2, 5)), rad(m, int(rng, 2, 4))],
  ]).slice(0, 3)
  const all = pairs.map(([A, B]) => ({ part: conj(A, B), A, B }))
  return {
    text: listed('Calculați:', all.map((s) => `$${s.part.tex}$`)),
    solution: solved(all.map((s) => `$${s.part.tex} = ${wrap(s.A)}^2 - ${wrap(s.B)}^2 = ${frac(s.A.p * s.A.p * s.A.r, s.A.q * s.A.q)} - ${s.B.p * s.B.p * s.B.r} = ${tx(s.part.val)}$`)),
    verify: () => all.every((s) => agree(s.part.f, s.part.val)),
  }
}

/** The square (A + B)^2 = A² + 2AB + B² with one of the three terms left out. */
function blanks(l: [T, T, number][]): Made {
  const all = l.map(([A, B, gap]) => {
    const full = [mulT(A, A), mulT(mulT(num(2), A), B), mulT(B, B)]
    const shown = full.map((t, i) => {
      const s = one(t), dots = i === gap ? '\\ldots' : s.replace(/^-/, '')
      return i === 0 ? dots : (t.p < 0 ? ' - ' : ' + ') + dots
    }).join('')
    const left = `${brack(tx([A, B]))}^2`
    const miss = one({ ...full[gap], p: Math.abs(full[gap].p) })
    return { text: `$${left} = ${shown}$`, step: `$${miss}$, pentru că $${left} = ${tx(full)}$`, ok: () => agree((v) => (ev([A], v) + ev([B], v)) ** 2, norm(full)) }
  })
  return {
    text: listed('Completați spațiile punctate, ca să obțineți propoziții adevărate:', all.map((s) => s.text)),
    solution: solved(all.map((s) => s.step)),
    verify: () => all.every((s) => s.ok()),
  }
}
/** p. 50, ex. 7 */
export function cmFill(rng: Rng): Made {
  const g = shuffle(rng, [0, 1, 2])
  return blanks([
    [va(1, 'x'), num(nonZero(rng, -9, 9)), g[0]],
    [va(int(rng, 2, 6), 'x'), num(nonZero(rng, -9, 9)), g[1]],
    [va(int(rng, 2, 5), 'x'), va(nonZero(rng, -7, 7), 'y'), g[2]],
  ])
}
/** p. 50, ex. 8 */
export function cmFillHard(rng: Rng): Made {
  const f = proper(rng), g = proper(rng), [m, n] = two(rng, SMALL.map(String)).map(Number)
  return blanks([
    [va(f[0], 'x', 1, f[1]), num(pick(rng, [1, -1]) * int(rng, 1, 9)), int(rng, 0, 1)],
    [va(1, 'x', 1, g[1]), va(-g[0], 'y', 1, g[1] + 1), 1],
    [rad(m, int(rng, 1, 3), { a: 1 }), rad(n, pick(rng, [1, -1]) * int(rng, 1, 3), { b: 1 }), int(rng, 1, 2)],
  ])
}

/** p. 50, ex. 9 */
export function cmQuick(rng: Rng): Made {
  const t = int(rng, 2, 9) * 10, u = int(rng, 1, 4), h = pick(rng, [50, 100, 200, 300, 500]), w = int(rng, 1, 3), c = int(rng, 2, 9) * 10, d = int(rng, 1, 7)
  return {
    text: listed('Calculați rapid, folosind formulele de calcul prescurtat:', [`$${t + u}^2$`, `$${h - w}^2$`, `$${c - d} \\cdot ${c + d}$`]),
    solution: solved([
      `$${t + u}^2 = (${t} + ${u})^2 = ${t * t} + ${2 * t * u} + ${u * u} = ${(t + u) ** 2}$`,
      `$${h - w}^2 = (${h} - ${w})^2 = ${h * h} - ${2 * h * w} + ${w * w} = ${(h - w) ** 2}$`,
      `$${c - d} \\cdot ${c + d} = (${c} - ${d})(${c} + ${d}) = ${c * c} - ${d * d} = ${c * c - d * d}$`,
    ]),
    verify: () => (t + u) ** 2 === t * t + 2 * t * u + u * u && (h - w) ** 2 === h * h - 2 * h * w + w * w && (c - d) * (c + d) === c * c - d * d,
  }
}

// ---------- Consolidare ----------

const x = (c = 1, k = 1) => va(c, 'x', k)
const y = (c = 1, k = 1) => va(c, 'y', k)
const simplify = 'Calculați, folosind formulele de calcul prescurtat:'

/** p. 50–51, ex. 10 */
export function cmReduceTwo(rng: Rng): Made {
  const k = int(rng, 2, 4), a = int(rng, 1, 5), b = int(rng, 2, 6), c = nonZero(rng, -5, 5), p = int(rng, 1, 4), j = int(rng, 1, 4)
  return compute(simplify, [
    [[1, sq(x(), y(-k))], [1, prod([x(), y(-k)], [x(), y(k)])]],
    [[1, sq(x(a), num(-b))], [1, prod([x(c)], [x(), num(-j)])]],
    pick<W[]>(rng, [
      [[1, sq(num(1), y(-p))], [1, sq(num(1), y(p))], [-1, plain(y(2 * p * p + j, 2))]],
      [[1, sq(va(1, 'a', 2), va(p, 'b'))], [-1, sq(va(1, 'a', 2), va(-p, 'b'))]],
    ]),
  ])
}

/** p. 51, ex. 11 a–g */
export function cmReduceLong(rng: Rng): Made {
  const a = nonZero(rng, -7, 7), b = int(rng, 1, 7), c = int(rng, 2, 5), d = nonZero(rng, -7, 7), m = pick(rng, [-4, -3, -2, 2, 3, 4]), e = int(rng, 2, 4), f = nonZero(rng, -5, 5)
  return compute(simplify, [
    [[1, sq(x(), num(a))], [-1, conj(x(), num(b))], [m, sq(x(), num(d))]],
    [[1, conj(x(c), num(1))], [-1, sq(x(e), num(f))], [int(rng, 2, 3), sq(x(int(rng, 2, 3)), num(-1))]],
  ])
}

/** p. 51, ex. 11 h–j */
export function cmReduceFractions(rng: Rng): Made {
  const d = int(rng, 2, 4), a = int(rng, 1, 5), n = int(rng, 2, 6), k = pick(rng, [3, 5, 7]), b = int(rng, 1, 4)
  return compute(simplify, [[
    [1, sq(va(1, 'x', 1, d), num(-a))],
    [1, conj(va(1, 'x', 1, d), num(1, n))],
    [1, sq(va(k, 'x', 1, 2), num(-b))],
  ]])
}

/** p. 51, ex. 12 */
export function cmRadExpr(rng: Rng): Made {
  const [m, n] = two(rng, SMALL.map(String)).map(Number)
  const a = int(rng, 2, 7), b = int(rng, 1, 5), s = pick(rng, [1, -1]), c = int(rng, 2, 7), d = int(rng, 2, 9)
  // a) (a√m + s√n)² − s·c·√n·√(4m); b) square plus a quotient of radicals
  const product: Part = { tex: `\\sqrt{${n}} \\cdot \\sqrt{${4 * m}}`, val: norm([rad(n * 4 * m)]), f: () => Math.sqrt(n) * Math.sqrt(4 * m) }
  const quotient: Part = { tex: `${c * d}\\sqrt{${m * n}} : \\left(${d}\\sqrt{${n}}\\right)`, val: [rad(m, c)], f: () => (c * d * Math.sqrt(m * n)) / (d * Math.sqrt(n)) }
  return compute('Calculați:', [
    [[1, sq(rad(m, a), rad(n, s))], [-s * a, product]],
    [[1, sq(rad(n, b), num(-s * int(rng, 1, 5)))], [s, quotient], [-1, power([rad(3)], 4)]],
    [[int(rng, 2, 5), sq(rad(m, b), num(-1))], [-int(rng, 2, 3), prod([rad(m)], [rad(m, int(rng, 2, 4)), num(-b)])]],
  ])
}

/** p. 51, ex. 13 a–d */
export function cmQuartic(rng: Rng): Made {
  const a = int(rng, 1, 4), b = int(rng, 1, 5), c = int(rng, 2, 7), k = int(rng, 2, 4), m = int(rng, 1, 6), n = int(rng, 1, 6)
  const half = conj(x(), num(a)), sumSq: Ex = [x(1, 2), num(a * a)]
  const both: Part = { tex: `${half.tex}(${tx(sumSq)})`, val: mul(half.val, sumSq), f: (v) => half.f(v) * ev(sumSq, v) }
  return compute('Efectuați:', [
    [[1, both], [-1, sq(x(1, 2), num(b))], [k, sq(x(), num(1))]],
    [[1, prod([x(1, 2), num(m)], [x(1, 2), num(-c)])], [-1, prod([x(1, 2)], pow([x(), num(1)], 2))]],
    [[1, conj(term(n + 1, { x: 1, y: 2 }), num(c))], [-1, sq(term(n + 1, { x: 1, y: 2 }), num(-m))]],
  ])
}

/** p. 51, ex. 13 e–f */
export function cmBrackets(rng: Rng): Made {
  const a = int(rng, 2, 6), b = int(rng, 1, 7), m = int(rng, 2, 4), n = int(rng, 1, 5), p = int(rng, 2, 4), c = int(rng, 2, 5), d = int(rng, 1, 5), k = int(rng, 3, 7), e = int(rng, 2, 6)
  const g1 = [x(m), num(m * n), x(p), num(p)], g2 = [x(k), num(k * d), x(-2), num(-2 * e)]
  const t1 = `${m}(x + ${n}) + ${p}(x + 1)`, t2 = `${k}(x + ${d}) - 2(x + ${e})`
  const v1 = norm(g1), v2 = norm(g2)
  const A: Ex = [x(a), num(-b)], B: Ex = [x(c), num(d)]
  const val = norm([...mul(A, v1), ...neg(mul(B, v2))])
  return {
    text: `Efectuați: $(${tx(A)}) \\cdot [${t1}] - (${tx(B)}) \\cdot [${t2}]$.`,
    solution: lines('Reducem mai întâi termenii din parantezele drepte:', show(`(${tx(A)})(${tx(v1)}) - (${tx(B)})(${tx(v2)})`), show(`= ${tx(mul(A, v1))} - (${tx(mul(B, v2))}) = ${tx(val)}`)),
    verify: () => agree((v) => (a * v.x - b) * (m * (v.x + n) + p * (v.x + 1)) - (c * v.x + d) * (k * (v.x + d) - 2 * (v.x + e)), val),
  }
}

/** p. 51, ex. 14; p. 52, ex. 16 a–d */
export function cmRadLong(rng: Rng): Made {
  const [m, n, k] = shuffle(rng, [2, 3, 5, 7]), a = int(rng, 1, 4), b = int(rng, 1, 5), c = int(rng, 2, 5), d = int(rng, 2, 6)
  return compute('Calculați:', [
    [[1, conj(rad(m, c), rad(m * n * 3))], [-int(rng, 2, 4), sq(rad(n), num(b))]],
    [[1, sq(rad(m, a), rad(n, -1))], [1, sq(num(d), rad(m * n))], [-1, conj(rad(k, int(rng, 2, 3)), num(c))]],
  ])
}

/** p. 52, ex. 16 e–g */
export function cmRadNested(rng: Rng): Made {
  const m = pick(rng, [2, 3, 5, 7]), a = int(rng, 1, 4), b = int(rng, 2, 4), c = int(rng, 1, 5), d = int(rng, 2, 3), e = int(rng, 1, 4)
  const s = pick(rng, [1, -1])
  return compute('Calculați:', [
    [[rad(m, d), boxed([[1, sq(rad(m), num(-a))], [b, { tex: `(${tx([rad(m), num(s * c)])})`, val: norm([rad(m), num(s * c)]), f: () => Math.sqrt(m) + s * c }]])], [-int(rng, 2, 6), sq(rad(m), num(e))]],
  ])
}

/** p. 51–52, ex. 15 */
export function cmRadPoly(rng: Rng): Made {
  const [m, n] = two(rng, SMALL.map(String)).map(Number), a = int(rng, 1, 5), b = int(rng, 1, 3), c = int(rng, 1, 4), d = int(rng, 1, 3)
  return compute('Efectuați:', [
    [[1, conj(x(), rad(n))], [-1, sq(x(), num(a))]],
    [[1, sq(rad(m, 1, { x: 1 }), num(a))], [-1, conj(rad(m, b + 1, { x: 1 }), rad(n))], [1, sq(rad(m, d + 1, { x: 1 }), num(-c))]],
  ])
}

/** p. 52, ex. 18 */
export function cmAlternating(rng: Rng): Made {
  const d = int(rng, 1, 5), n = int(rng, 21, 199), s = pick(rng, [1, -1]), signs = [1, -1, -1, 1]
  const parts = signs.map((k, i): W => [k, i === 0 ? { tex: 'x^2', val: [x(1, 2)], f: (v) => v.x ** 2 } : sq(x(), num(i * d))])
  const E = sum(parts)
  const all = [...signs, ...signs.map((k) => k * s)].map((k, i) => [k, n + i * d] as const)
  const expr = all.map(([k, m], i) => `${i === 0 ? '' : k < 0 ? ' - ' : ' + '}${m}^2`).join('')
  const total = all.reduce((acc, [k, m]) => acc + k * m * m, 0)
  return {
    text: listed('', [`Efectuați $${E.tex}$`, `Calculați $${expr}$`]).trim(),
    solution: solved([
      `$${E.tex} = ${E.step} = ${tx(E.val)}$`,
      `Grupăm câte patru termeni. Din a), prima grupă ($x = ${n}$) este egală cu $${4 * d * d}$, iar a doua ($x = ${n + 4 * d}$) este egală cu $${s * 4 * d * d}$${s < 0 ? ', din cauza semnelor schimbate' : ''}. Suma este $${total}$.`,
    ]),
    verify: () => total === 4 * d * d * (1 + s) && agree(E.f, E.val),
  }
}

/** p. 52–53, ex. 23 */
export function cmHeron(rng: Rng): Made {
  for (;;) {
    const s = [int(rng, 1, 30), int(rng, 1, 30), int(rng, 1, 30)], [A, B, C] = s
    const d = 2 * (A * B + B * C + C * A) - (A * A + B * B + C * C)
    if (d <= 0 || new Set(s).size < 3 || s.every((n) => rootParts(n)[1] === 1)) continue
    const [k, m] = rootParts(d), area = surd(k, 4, m)
    return {
      text: listed('', ['Efectuați $(a + b + c)(-a + b + c)(a - b + c)(a + b - c)$', `Aria unui triunghi cu laturile $a$, $b$, $c$ este $S = \\sqrt{p(p - a)(p - b)(p - c)}$, unde $p = \\frac{a + b + c}{2}$ (formula lui Heron). Calculați aria triunghiului cu $a = ${root(A)}$, $b = ${root(B)}$ și $c = ${root(C)}$`]).trim(),
      solution: lines(
        'a) $(a + b + c)(-a + b + c)(a - b + c)(a + b - c) = [(b + c)^2 - a^2] \\cdot [a^2 - (b - c)^2] = 2(a^2b^2 + b^2c^2 + c^2a^2) - (a^4 + b^4 + c^4)$',
        'b) Înlocuim $p$: sub radical apare produsul de la a), împărțit la 16. Deci:',
        show('S = \\frac{1}{4}\\sqrt{2(a^2b^2 + b^2c^2 + c^2a^2) - (a^4 + b^4 + c^4)}'),
        `Aici $a^2 = ${A}$, $b^2 = ${B}$, $c^2 = ${C}$:`,
        show(`S = \\frac{1}{4}\\sqrt{2(${A * B} + ${B * C} + ${C * A}) - (${A * A} + ${B * B} + ${C * C})} = \\frac{1}{4}\\sqrt{${d}} = ${area}`),
      ),
      verify: () => {
        const [a, b, c] = s.map(Math.sqrt), p = (a + b + c) / 2
        return near(Math.sqrt(p * (p - a) * (p - b) * (p - c)), (k * Math.sqrt(m)) / 4)
      },
    }
  }
}

/** p. 53, ex. 24–25 */
export function cmReciprocalCube(rng: Rng): Made {
  const k = int(rng, 2, 12), s = pick(rng, [1, -1]), op = s > 0 ? '+' : '-', two2 = k * k - 2 * s, three = k * (two2 - s)
  return {
    text: listed(`Se știe că $x ${op} \\frac{1}{x} = ${k}$. Calculați:`, ['$x^2 + \\frac{1}{x^2}$', `$x^3 ${op} \\frac{1}{x^3}$`, '$x^4 + \\frac{1}{x^4}$']),
    solution: solved([
      `Ridicăm relația la pătrat: $x^2 ${op} 2 + \\frac{1}{x^2} = ${k * k}$, deci $x^2 + \\frac{1}{x^2} = ${two2}$.`,
      `$x^3 ${op} \\frac{1}{x^3} = \\left(x ${op} \\frac{1}{x}\\right)\\left(x^2 ${s > 0 ? '-' : '+'} 1 + \\frac{1}{x^2}\\right) = ${k} \\cdot ${two2 - s} = ${three}$.`,
      `$x^4 + \\frac{1}{x^4} = \\left(x^2 + \\frac{1}{x^2}\\right)^2 - 2 = ${two2}^2 - 2 = ${two2 ** 2 - 2}$.`,
    ]),
    verify: () => {
      const t = (k + Math.sqrt(k * k - 4 * s)) / 2
      return near(t ** 2 + t ** -2, two2) && near(t ** 3 + s * t ** -3, three) && near(t ** 4 + t ** -4, two2 ** 2 - 2)
    },
  }
}

/** p. 53, ex. 26 */
export function cmSymmetric(rng: Rng): Made {
  const P = nonZero(rng, -12, 20), S = (P > 0 ? Math.floor(2 * Math.sqrt(P)) : 0) + int(rng, 1, 9)
  return {
    text: listed(`Se știe că $x + y = ${S}$ și $xy = ${P}$, unde $x$, $y$ sunt numere reale nenule. Calculați:`, ['$(x + y)^2$', '$x^2 + y^2$', '$(x - y)^2$', '$\\frac{1}{x} + \\frac{1}{y}$']),
    solution: solved([
      `$(x + y)^2 = ${S}^2 = ${S * S}$`,
      `$x^2 + y^2 = (x + y)^2 - 2xy = ${S * S - 2 * P}$`,
      `$(x - y)^2 = (x + y)^2 - 4xy = ${S * S - 4 * P}$`,
      `$\\frac{1}{x} + \\frac{1}{y} = \\frac{x + y}{xy} = ${q(S, P)}$`,
    ]),
    verify: () => {
      const r = Math.sqrt(S * S - 4 * P), u = (S + r) / 2, w = (S - r) / 2
      return near(u * u + w * w, S * S - 2 * P) && near((u - w) ** 2, S * S - 4 * P) && near(1 / u + 1 / w, S / P)
    },
  }
}

/** p. 53, ex. 27 */
export function cmReciprocalBack(rng: Rng): Made {
  const m = int(rng, 3, 25), n = m * m - 2, s = pick(rng, [1, -1])
  // s > 0: a < 0 asks for a + 1/a, a > 1 for a − 1/a; s < 0 the other way round
  const sumSign = s > 0 ? '<' : '>', diff = s > 0 ? 'a > 1' : '0 < a < 1'
  return {
    text: listed(`Știind că $a^2 + \\frac{1}{a^2} = ${n}$, calculați:`, [`$a + \\frac{1}{a}$, unde $a ${sumSign} 0$`, `$a - \\frac{1}{a}$, unde $${diff}$`]),
    solution: solved([
      `$\\left(a + \\frac{1}{a}\\right)^2 = a^2 + 2 + \\frac{1}{a^2} = ${m * m}$, iar $a ${sumSign} 0$, deci $a + \\frac{1}{a} = ${-s * m}$.`,
      `$\\left(a - \\frac{1}{a}\\right)^2 = a^2 - 2 + \\frac{1}{a^2} = ${n - 2}$, iar pentru $${diff}$ diferența este ${s > 0 ? 'pozitivă' : 'negativă'}: $a - \\frac{1}{a} = ${s > 0 ? '' : '-'}${root(n - 2)}$.`,
    ]),
    verify: () => {
      const big = (m + Math.sqrt(m * m - 4)) / 2
      const u = s > 0 ? -big : big, w = s > 0 ? big : 1 / big
      return near(u * u + 1 / (u * u), n) && near(u + 1 / u, -s * m) && near(w - 1 / w, s * Math.sqrt(n - 2))
    },
  }
}

/** p. 53, ex. 28 */
export function cmAreas(rng: Rng): Made {
  const m = pick(rng, [2, 3, 5]), [p, r] = two(rng, ['2', '3', '5', '6', '7', '10', '11']).map(Number).sort((u, w) => w - u)
  const a = int(rng, 1, 4), b = int(rng, 1, 5), c = int(rng, 2, 5), f = int(rng, 1, 3)
  // diagonals a'√m ± f, with the difference positive
  const k = Math.floor(f / Math.sqrt(m)) + int(rng, 1, 3)
  const square = sq(rad(m, a), num(b)), rect = prod([rad(p), rad(r)], [rad(p), rad(r, -1)])
  const rhombus = prod([rad(m, k), num(f)], [rad(m, k), num(-f)]), tri = prod([rad(m, c), num(c)], [rad(m, c), num(-c)])
  const half = (l: Ex) => mul(l, [num(1, 2)])
  return {
    text: listed('Calculați:', [
      `aria pătratului cu latura de $${tx([rad(m, a), num(b)])}$ cm`,
      `aria dreptunghiului cu lungimea de $${tx([rad(p), rad(r)])}$ cm și lățimea de $${tx([rad(p), rad(r, -1)])}$ cm`,
      `aria rombului cu diagonalele de $${tx([rad(m, k), num(f)])}$ cm și $${tx([rad(m, k), num(-f)])}$ cm`,
      `aria triunghiului dreptunghic cu catetele de $${tx([rad(m, c), num(c)])}$ cm și $${tx([rad(m, c), num(-c)])}$ cm`,
    ]),
    solution: solved([
      `$A = ${square.tex} = ${tx(square.val)}$ cm²`,
      `$A = ${rect.tex} = ${p} - ${r} = ${tx(rect.val)}$ cm²`,
      `$A = \\frac{d_1 \\cdot d_2}{2} = \\frac{${rhombus.tex}}{2} = ${tx(half(rhombus.val))}$ cm²`,
      `$A = \\frac{c_1 \\cdot c_2}{2} = \\frac{${tri.tex}}{2} = ${tx(half(tri.val))}$ cm²`,
    ]),
    verify: () => agree(square.f, square.val) && agree(rect.f, rect.val) && agree((v) => rhombus.f(v) / 2, half(rhombus.val)) && agree((v) => tri.f(v) / 2, half(tri.val)),
  }
}

/** p. 53, ex. 29 */
export function cmAreasMore(rng: Rng): Made {
  const k = pick(rng, [2, 3, 5, 6, 7, 10, 11, 13, 14, 15]), m = pick(rng, [2, 3, 5]), D = int(rng, 8, 19), e = int(rng, 1, 3)
  const u = int(rng, 2, 4), w = int(rng, 1, 5)
  // trapezium: bases B − u√m and b − w'√m, both positive
  const c2 = int(rng, 1, 3), c1 = c2 + int(rng, 1, 2), B = Math.floor(c1 * Math.sqrt(m)) + int(rng, 1, 5), b = Math.floor(c2 * Math.sqrt(m)) + int(rng, 1, 3), h = int(rng, 2, 9)
  const par = prod([rad(k), va(1, 'a')], [rad(k), va(-1, 'a')])
  const rhombus = prod([num(D), rad(m, e)], [num(D), rad(m, -e)])
  const square = sq(va(u, 'a'), num(w))
  const bases: Ex = [num(B), rad(m, -c1)], small: Ex = [num(b), rad(m, -c2)], height: Ex = [num(2 * h), rad(m, c1)]
  const trap = prod(norm([...bases, ...small]), height)
  const half = (l: Ex) => mul(l, [num(1, 2)])
  return {
    text: listed('Calculați aria:', [
      `pătratului cu latura $l = ${tx([va(u, 'a'), num(w)])}$, unde $a > 0$`,
      `paralelogramului cu o latură $b = a + \\sqrt{${k}}$ și înălțimea corespunzătoare $h = -a + \\sqrt{${k}}$, unde $0 < a < \\sqrt{${k}}$`,
      `rombului cu diagonalele $D = ${tx([num(D), rad(m, e)])}$ și $d = ${tx([num(D), rad(m, -e)])}$`,
      `trapezului cu bazele $B = ${tx(bases)}$ și $b = ${tx(small)}$ și înălțimea $h = ${tx(height)}$`,
    ]),
    solution: solved([
      `$A = l^2 = ${square.tex} = ${tx(square.val)}$`,
      `$A = b \\cdot h = ${par.tex} = ${tx(par.val.filter((t) => !t.e.a))} - a^2$`,
      `$A = \\frac{D \\cdot d}{2} = \\frac{${rhombus.tex}}{2} = ${tx(half(rhombus.val))}$`,
      `$A = \\frac{(B + b) \\cdot h}{2} = \\frac{${trap.tex}}{2} = ${tx(half(trap.val))}$`,
    ]),
    verify: () => agree(square.f, square.val) && agree(par.f, par.val) && agree((v) => rhombus.f(v) / 2, half(rhombus.val)) && agree((v) => trap.f(v) / 2, half(trap.val)),
  }
}

// ---------- Aprofundare ----------

/** p. 53, ex. 30 */
export function cmPowerValue(rng: Rng): Made {
  const n = int(rng, 2, 5), k = int(rng, 2, 19), N2 = 2 ** n
  const exp = (e: number) => (e === 1 ? 'x' : `x^{${e}}`)
  const chain = (last: number) => `(x + 1)(x - 1)${range(1, last).map((i) => `(${exp(2 ** i)} + 1)`).join('')}`
  return {
    text: listed(`Fie $x$ un număr real cu $x^{${N2}} = ${k}$. Calculați:`, [`$${chain(n - 1)}$`, `$${chain(n)}$`]),
    solution: lines('Folosim de fiecare dată $(u - 1)(u + 1) = u^2 - 1$:', solved([`$${chain(n - 1)} = x^{${N2}} - 1 = ${k - 1}$`, `$${chain(n)} = (x^{${N2}} - 1)(x^{${N2}} + 1) = ${k - 1} \\cdot ${k + 1} = ${k * k - 1}$`])),
    verify: () => {
      const t = k ** (1 / N2)
      const p = (last: number) => range(1, last).reduce((s, i) => s * (t ** (2 ** i) + 1), (t + 1) * (t - 1))
      return near(p(n - 1), k - 1) && near(p(n), k * k - 1)
    },
  }
}

/** p. 53, ex. 31 */
export function cmCanonical(rng: Rng): Made {
  const m = int(rng, 2, 6), n = nonZero(rng, -5, 5), p = int(rng, -9, 9), b = nonZero(rng, -7, 7), k = 2 * int(rng, -5, 4) + 1, c = nonZero(rng, -9, 9)
  const forms: [number, number, number, number, number, number][] = [
    // m, n (as a fraction nn/nd), p (pn/pd)
    [m, n, 1, p, 1, m * m],
    [1, b, 1, int(rng, 1, 9), 1, 1],
    [1, k, 2, 4 * c - k * k, 4, 1],
  ]
  const items = forms.map(([M, nn, nd, pn, pd]) => {
    const n0 = nn / nd, p0 = pn / pd
    const E = tx([x(M * M, 2), x(2 * M * n0), num(Math.round((n0 * n0 + p0) * 4), 4)])
    const inner = tx([x(M), num(nn, nd)])
    const tail = pn === 0 ? '' : tx([num(pn, pd)]).replace(/^-?/, (s) => (s ? ' - ' : ' + '))
    return {
      E,
      step: `$E(x) = ${brack(inner)}^2${tail}$, deci $m = ${M}$, $n = ${q(nn, nd)}$, $p = ${q(pn, pd)}$.`,
      ok: () => VALUES.every((v) => near((M * v.x + n0) ** 2 + p0, M * M * v.x ** 2 + 2 * M * n0 * v.x + n0 * n0 + p0)),
    }
  })
  return {
    text: listed(`Aflați numerele reale $m$, $n$, $p$, cu $m > 0$, astfel încât $E(x) = (mx + n)^2 + p$ pentru orice $x \\in ${R}$, unde:`, items.map((i) => `$E(x) = ${i.E}$`)),
    solution: lines('Formăm un pătrat perfect din primii doi termeni:', solved(items.map((i) => i.step))),
    verify: () => items.every((i) => i.ok()),
  }
}

/** p. 54, ex. 32 */
export function cmTwoSquares(rng: Rng): Made {
  const a = int(rng, 2, 7), u = int(rng, 1, 7), w = int(rng, 1, 9), c = int(rng, 2, 6), d = int(rng, 1, 5), e = int(rng, 1, 7), k = int(rng, 1, 5)
  const m = (co: number, pw = 1) => va(co, 'm', pw), n = (co: number, pw = 1) => va(co, 'n', pw)
  const mn = (co: number) => term(co, { m: 1, n: 1 })
  const list: [Ex, Ex, Ex][] = [
    [[m(a * a, 2), n(1, 2), m(2 * a * u), n(2 * w), num(u * u + w * w)], [m(a), num(u)], [n(1), num(w)]],
    [[m(c * c, 2), n(1, 2), mn(2 * c), m(2 * c * d), n(2 * d), num(d * d + e * e)], [m(c), n(1), num(d)], [num(e)]],
    [[m(2 * k * k, 2), n(2, 2)], [m(k), n(1)], [m(k), n(-1)]],
  ]
  return {
    text: listed('Știind că $m$ și $n$ sunt numere naturale, scrieți fiecare expresie ca o sumă de două pătrate perfecte:', list.map(([E]) => `$${tx(E)}$`)),
    solution: solved(list.map(([E, A, B]) => `$${tx(E)} = ${A.length > 1 ? `(${tx(A)})` : tx(A)}^2 + ${B.length > 1 ? `(${tx(B)})` : tx(B)}^2$`)),
    verify: () => list.every(([E, A, B]) => VALUES.every((v) => near(ev(E, v), ev(A, v) ** 2 + ev(B, v) ** 2))),
  }
}

/** p. 54, ex. 34–35 */
export function cmExtremeFraction(rng: Rng): Made {
  const b = 2 * int(rng, -6, 5) + 1, c = int(rng, -6, 6), a = pick(rng, [1, 2, 3, 5]), d = nonZero(rng, -9, 9), e = int(rng, -5, 5)
  const min = 4 * c - b * b, max = 4 * a * e + d * d
  const E1: Ex = [x(1, 2), x(b), num(c)], E2: Ex = [x(-a, 2), x(d), num(e)]
  const lead = a === 1 ? '-' : `-${a}`
  return {
    text: listed('Știind că $x$ este un număr real, determinați:', [`valoarea minimă a expresiei $${tx(E1)}$`, `valoarea maximă a expresiei $${tx(E2)}$`]) + '\n\nPrecizați de fiecare dată valoarea lui $x$ pentru care se obține.',
    solution: solved([
      `$${tx(E1)} = \\left(${tx([x(), num(b, 2)])}\\right)^2 ${min < 0 ? '-' : '+'} ${frac(Math.abs(min), 4)}$. Minimul este $${frac(min, 4)}$, pentru $x = ${frac(-b, 2)}$.`,
      `$${tx(E2)} = ${lead}\\left(${tx([x(), num(-d, 2 * a)])}\\right)^2${max === 0 ? '' : ` ${max < 0 ? '-' : '+'} ${frac(Math.abs(max), 4 * a)}`}$. Maximul este $${frac(max, 4 * a)}$, pentru $x = ${frac(d, 2 * a)}$.`,
    ]),
    verify: () => near(ev(E1, { x: -b / 2 }), min / 4) && near(ev(E2, { x: d / (2 * a) }), max / (4 * a))
      && [-7, -1, 0, 0.3, 4].every((t) => ev(E1, { x: t }) >= min / 4 - 1e-9 && ev(E2, { x: t }) <= max / (4 * a) + 1e-9),
  }
}

/** p. 54, ex. 36 d */
export function cmSquaresCross(rng: Rng): Made {
  const u = nonZero(rng, -7, 7)
  let w = nonZero(rng, -7, 7)
  if (Math.abs(w) === Math.abs(u)) w = u > 0 ? -u - 1 : -u + 1
  const E: Ex = [x(2, 2), y(2, 2), x(-2 * (u + w)), y(2 * (u - w)), num(u * u + w * w)]
  const A: Ex = [x(), y(-1), num(-u)], B: Ex = [x(), y(), num(-w)]
  return {
    text: `Determinați numerele reale $x$ și $y$ care verifică relația $${tx(E)} = 0$.`,
    solution: lines(
      'Scriem $2x^2 + 2y^2$ ca $(x - y)^2 + (x + y)^2$ și formăm două pătrate perfecte:',
      show(`(${tx(A)})^2 + (${tx(B)})^2 = 0`),
      'O sumă de pătrate este 0 doar dacă fiecare pătrat este 0:',
      show(`x - y = ${u}, \\quad x + y = ${w} \\Rightarrow x = ${q(u + w, 2)}, \\ y = ${q(w - u, 2)}`),
    ),
    verify: () => near(ev(E, { x: (u + w) / 2, y: (w - u) / 2 }), 0),
  }
}

/** p. 54, ex. 37–38 */
export function cmPerfectSquare(rng: Rng): Made {
  const h = int(rng, 1, 3), s = int(rng, -3, 6), k = int(rng, 1, 5), j = int(rng, 2, 3)
  const [v, t, set] = pick<[string, Ex, string]>(rng, [
    ['x', [x(1, 2), x(k)], N],
    ['x', [x(j, 2), x(-(2 * j - 1))], N],
    ['a', [va(1, 'a', 2), va(k, 'a')], '\\mathbb{Z}'],
    ['a', [va(1, 'a', 4), va(-j, 'a', 2)], '\\mathbb{Z}'],
  ])
  const f1: Ex = [...t, num(s - h)], f2: Ex = [...t, num(s + h)], r: Ex = [...t, num(s)]
  const br = (l: Ex) => `(${tx(l)})`
  const expr = `${br(f1)}${br(f2)} + ${h * h}`
  return {
    text: `Arătați că, oricare ar fi $${v} \\in ${set}$, numărul $n = ${expr}$ este pătrat perfect.`,
    solution: lines(
      `Notăm $t = ${tx([...t, num(s)])}$. Atunci:`,
      show(`n = (t - ${h})(t + ${h}) + ${h * h} = t^2 - ${h * h} + ${h * h} = t^2`),
      `Deci $n = ${br(r)}^2$, iar $${tx(r)}$ este număr întreg, așadar $n$ este pătrat perfect.`,
    ),
    verify: () => [-3, -1, 0, 2, 5].every((z) => (ev(f1, { [v]: z }) * ev(f2, { [v]: z }) + h * h) === ev(r, { [v]: z }) ** 2),
  }
}

/** p. 55, ex. 44 */
export function cmRootsZero(rng: Rng): Made {
  const a = nonZero(rng, -9, 9), b = int(rng, 2, 5), c = nonZero(rng, -5, 5), d = int(rng, 2, 4), e = nonZero(rng, -7, 7)
  const A: Ex = [x(), num(-a)], B: Ex = [y(b), num(c)], C: Ex = [va(d, 'z'), num(-e)]
  const rr = (l: Ex) => `\\sqrt{${tx(pow(l, 2))}}`
  return {
    text: `Determinați numerele reale $x$, $y$, $z$ pentru care $${rr(A)} + ${rr(B)} + ${rr(C)} \\le 0$.`,
    solution: lines(
      'Sub fiecare radical este un pătrat perfect, iar $\\sqrt{u^2} = |u|$:',
      show(`|${tx(A)}| + |${tx(B)}| + |${tx(C)}| \\le 0`),
      'Modulele sunt pozitive sau nule, deci fiecare este 0:',
      show(`x = ${a}, \\quad y = ${q(-c, b)}, \\quad z = ${q(e, d)}`),
    ),
    verify: () => near(Math.abs(ev(A, { x: a })) + Math.abs(ev(B, { y: -c / b })) + Math.abs(ev(C, { z: e / d })), 0),
  }
}

/** p. 55, ex. 45 a */
export function cmRootsBelow(rng: Rng): Made {
  const a = nonZero(rng, -9, 9), b = nonZero(rng, -9, 9), c = nonZero(rng, -6, 6)
  const A: Ex = [x(), num(-a)], B: Ex = [y(), num(-b)]
  const rhs = `${tx([va(2 * c, 'z')])} - (${c * c} + z^2)`
  return {
    text: `Determinați numerele reale $x$, $y$, $z$ care verifică inegalitatea $\\sqrt{${tx(pow(A, 2))}} + \\sqrt{${tx(pow(B, 2))}} \\le ${rhs}$.`,
    solution: lines(
      show(`|${tx(A)}| + |${tx(B)}| \\le -(${tx([va(1, 'z'), num(-c)])})^2`),
      'Membrul stâng este cel puțin 0, iar cel drept cel mult 0, deci amândoi sunt 0:',
      show(`x = ${a}, \\quad y = ${b}, \\quad z = ${c}`),
    ),
    verify: () => {
      // the left side minus the right one: zero at the answer, positive next to it
      const F = (u: number, w: number, z: number) => Math.sqrt(ev(pow(A, 2), { x: u })) + Math.sqrt(ev(pow(B, 2), { y: w })) - (2 * c * z - c * c - z * z)
      return near(F(a, b, c), 0) && F(a + 1, b, c) > 0 && F(a, b - 1, c) > 0 && F(a, b, c + 1) > 0
    },
  }
}

/** p. 55, ex. 45 b */
export function cmRootsBounded(rng: Rng): Made {
  const m = int(rng, 2, 7), a = nonZero(rng, -5, 5), h = int(rng, 1, 5), b = nonZero(rng, -7, 7), g = int(rng, 1, 4), c = int(rng, 2, 7)
  const inner = tx([x(1, 2), x(-2 * a), num(a * a)])
  const second = tx([y(1, 2), y(-2 * b), num(b * b + g * g)])
  const rhs = tx([va(2 * c, 'z'), va(-1, 'z', 2), num(h + g - c * c)])
  return {
    text: `Determinați numerele reale $x$, $y$, $z$ care verifică inegalitatea $\\sqrt{${m}(${inner}) + ${h * h}} + \\sqrt{${second}} \\le ${rhs}$.`,
    solution: lines(
      show(`\\sqrt{${m}(${tx([x(), num(-a)])})^2 + ${h * h}} + \\sqrt{(${tx([y(), num(-b)])})^2 + ${g * g}} \\le ${h + g} - (${tx([va(1, 'z'), num(-c)])})^2`),
      `Primul radical este cel puțin $${h}$, al doilea cel puțin $${g}$, iar membrul drept cel mult $${h + g}$. Inegalitatea are loc doar dacă toate trei sunt egalități:`,
      show(`x = ${a}, \\quad y = ${b}, \\quad z = ${c}`),
    ),
    verify: () => {
      const F = (u: number, w: number, z: number) => Math.sqrt(m * (u * u - 2 * a * u + a * a) + h * h) + Math.sqrt(w * w - 2 * b * w + b * b + g * g) - (2 * c * z - z * z + h + g - c * c)
      return near(F(a, b, c), 0) && F(a + 1, b, c) > 0 && F(a, b - 1, c) > 0 && F(a, b, c + 1) > 0
    },
  }
}

// ---------- Alte formule (pp. 56–57) ----------

/** p. 56, ex. 1 */
export function cmCube(rng: Rng): Made {
  const m = pick(rng, [2, 3, 5]), f = proper(rng), g = proper(rng)
  const list: [T, T][] = [
    [va(int(rng, 1, 3), 'a'), va(int(rng, 1, 5), 'b')],
    [va(int(rng, 2, 5), 'a'), va(-int(rng, 1, 3), 'b')],
    pick<[T, T]>(rng, [
      [va(1, 'a'), rad(m, int(rng, 1, 3))],
      [rad(m, int(rng, 1, 2), { a: 1 }), num(-int(rng, 1, 3))],
      [va(f[0], 'a', 1, f[1]), va(-g[0], 'b', 1, g[1])],
    ]),
  ]
  const all = list.map(([A, B]) => {
    const minus = B.p < 0, b = minus ? neg([B])[0] : B, s = minus ? '-' : '+', part = cube(A, B)
    return { part, step: `$${part.tex} = ${wrap(A)}^3 ${s} 3 \\cdot ${wrap(A)}^2 \\cdot ${wrap(b)} + 3 \\cdot ${wrap(A)} \\cdot ${wrap(b)}^2 ${s} ${wrap(b)}^3 = ${tx(part.val)}$` }
  })
  return {
    text: listed('Efectuați, folosind formula cubului unui binom:', all.map((s) => `$${s.part.tex}$`)),
    solution: solved(all.map((s) => s.step)),
    verify: () => all.every((s) => agree(s.part.f, s.part.val)),
  }
}

/** p. 56, ex. 2–3 */
export function cmTrinomial(rng: Rng): Made {
  const c = () => int(rng, 1, 5), sg = () => pick(rng, [1, -1])
  const lists: T[][] = [
    [x(c()), y(sg() * c()), va(sg() * c(), 'z')],
    [num(c()), va(sg() * c(), 'a'), va(-c(), 'b')],
  ]
  const all = lists.map((l) => {
    const part = sq(...l), [a, b, d] = l
    const sqs = l.map((t) => `${wrap(t.p < 0 ? neg([t])[0] : t)}^2`).join(' + ')
    const twice = [mulT(mulT(num(2), a), b), mulT(mulT(num(2), b), d), mulT(mulT(num(2), a), d)]
    return { part, step: `$${part.tex} = ${sqs} ${tx(twice).replace(/^(-?)/, (s) => (s ? '- ' : '+ '))} = ${tx(part.val)}$` }
  })
  return {
    text: listed('Calculați, folosind formula pătratului unui trinom:', all.map((s) => `$${s.part.tex}$`)),
    solution: lines('$(a + b + c)^2 = a^2 + b^2 + c^2 + 2ab + 2bc + 2ac$', solved(all.map((s) => s.step))),
    verify: () => all.every((s) => agree(s.part.f, s.part.val)),
  }
}

/** p. 56, ex. 4–5 */
export function cmSumCubes(rng: Rng): Made {
  const f = proper(rng), m = pick(rng, [2, 3, 5]), s = pick(rng, [1, -1])
  const list: [T, T][] = [
    [va(1, 'x'), num(s * int(rng, 1, 9))],
    [va(int(rng, 2, 5), 'x'), num(-s * int(rng, 1, 7))],
    pick<[T, T]>(rng, [
      [num(f[0], f[1]), va(-int(rng, 1, 4), 'm')],
      [rad(m), va(-int(rng, 2, 7), 'a')],
      [va(1, 'x', 2), va(s * int(rng, 2, 4), 'y')],
    ]),
  ]
  const all = list.map(([A, B]) => {
    const minus = B.p < 0, b = minus ? neg([B])[0] : B
    const second: Ex = [mulT(A, A), mulT(mulT(num(-1), A), B), mulT(B, B)]
    const part = prod([A, B], second)
    return { part, step: `$${part.tex} = ${wrap(A)}^3 ${minus ? '-' : '+'} ${wrap(b)}^3 = ${tx(part.val)}$` }
  })
  return {
    text: listed('Efectuați:', all.map((p) => `$${p.part.tex}$`)),
    solution: lines('Folosim $(a \\pm b)(a^2 \\mp ab + b^2) = a^3 \\pm b^3$.', solved(all.map((p) => p.step))),
    verify: () => all.every((p) => agree(p.part.f, p.part.val)),
  }
}

/** p. 56, ex. 6 */
export function cmCheck(rng: Rng): Made {
  const k = int(rng, 1, 5), a = int(rng, 2, 5), j = int(rng, 2, 5)
  const bad = [rng() < 0.5, rng() < 0.5, rng() < 0.5]
  const rows: { part: Part; right: Ex; shown: string }[] = [
    (() => {
      const right = [x(1, 2), y(1, 2), num(k * k), term(2, { x: 1, y: 1 }), x((bad[0] ? 2 : -2) * k), y(-2 * k)]
      return { part: sq(x(), y(), num(-k)), right, shown: tx(right) }
    })(),
    (() => {
      const c = bad[1] ? 3 : 3 * j
      return { part: cube(x(), num(j)), right: norm([x(1, 3), num(j ** 3), x(c, 2), x(c * j)]), shown: `x^3 + ${j ** 3} + ${c}x(x + ${j})` }
    })(),
    (() => {
      const right = [x(1, 3), num(bad[2] ? a ** 3 : -(a ** 3))]
      return { part: prod([x(1, 2), x(a), num(a * a)], [x(), num(-a)]), right, shown: tx(right) }
    })(),
  ]
  const truth = rows.map((r) => agree(r.part.f, r.right))
  return {
    text: listed('Verificați dacă următoarele relații sunt adevărate pentru orice numere reale:', rows.map((r) => `$${r.part.tex} = ${r.shown}$`)),
    solution: lines('Desfacem membrul stâng:', solved(rows.map((r, i) => `$${r.part.tex} = ${tx(r.part.val)}$, deci relația este ${truth[i] ? 'adevărată' : 'falsă'}.`))),
    verify: () => truth.every((t, i) => t !== bad[i]),
  }
}

/** p. 56, ex. 7 */
export function cmFourth(rng: Rng): Made {
  const list: [T, T][] = [
    [va(1, 'x'), va(int(rng, 1, 6), 'a')],
    [va(int(rng, 2, 4), 'a'), va(-int(rng, 1, 3), 'b', pick(rng, [1, 2]))],
  ]
  const all = list.map(([A, B]) => {
    const inner = pow([A, B], 2), part = power([A, B], 4)
    return { part, step: `$${part.tex} = \\left[(${tx([A, B])})^2\\right]^2 = (${tx(inner)})^2 = ${tx(part.val)}$` }
  })
  return {
    text: listed('Folosind identitatea $(a \\pm b)^4 = \\left[(a \\pm b)^2\\right]^2$, efectuați:', all.map((s) => `$${s.part.tex}$`)),
    solution: solved(all.map((s) => s.step)),
    verify: () => all.every((s) => agree(s.part.f, s.part.val)),
  }
}

/** p. 56–57, ex. 8 */
export function cmTrinomialReduce(rng: Rng): Made {
  const c = () => int(rng, 1, 5)
  const a = c(), b = c(), k = nonZero(rng, -5, 5), d = c(), e = c(), f = c()
  return compute('Efectuați, folosind formulele de calcul prescurtat:', [
    [[1, conj(x(a + 1), y(b))], [1, sq(x(), y(c()), num(k))]],
    [[1, sq(x(), y(-d), num(e))], [1, sq(x(), num(-e))], [-1, sq(num(1), y(-d))]],
    [[1, sq(va(1, 'a'), x(-2), num(-f))], [-1, sq(x(), va(2, 'a'), num(-1))]],
  ])
}

/** p. 57, ex. 9 */
export function cmCubeReduce(rng: Rng): Made {
  const a = int(rng, 2, 3), b = int(rng, 1, 3), c = int(rng, 1, 4), d = int(rng, 1, 5), e = int(rng, 1, 4)
  return compute('Efectuați:', [
    [[1, cube(x(a), num(1))], [1, cube(x(), num(b))], [1, conj(x(), num(c))]],
    [[1, cube(x(), num(-b))], [1, cube(num(c), x(-1))], [-1, sq(x(), num(d))]],
    [[1, cube(x(), y(2))], [1, sq(x(), y(2))], [-1, sq(x(), y(2), num(e))]],
  ])
}

/** p. 57, ex. 10–11 */
export function cmCubeRadicals(rng: Rng): Made {
  const [m, n] = two(rng, ['2', '3', '5', '7']).map(Number), a = int(rng, 1, 3), b = int(rng, 1, 3), c = int(rng, 2, 6), k = int(rng, 2, 5)
  return compute('Calculați:', [
    [[1, cube(rad(m, a), num(b))], [1, cube(rad(m, a), num(-b))], [1, conj(rad(m), num(b))]],
    [[1, sq(rad(n, k), num(-c))], [-1, cube(rad(m), num(a))], [-int(rng, 2, 5), conj(rad(n), num(b))]],
  ])
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm-formulas', joins: 'viii-formulas', label: '', topic: 'Algebră', forms: {
      1: [cmSqLetters, cmSqFractions, cmSqRadicalLetters, cmSqRadicalNumbers, cmConjLetters, cmConjNumbers, cmFill, cmFillHard, cmQuick],
      2: [cmReduceTwo, cmReduceLong, cmReduceFractions, cmRadExpr, cmQuartic, cmBrackets, cmRadLong, cmRadNested, cmRadPoly, cmAlternating, cmHeron, cmReciprocalCube, cmSymmetric, cmReciprocalBack, cmAreas, cmAreasMore, cmCube, cmTrinomial, cmSumCubes, cmCheck, cmFourth],
      3: [cmPowerValue, cmCanonical, cmTwoSquares, cmExtremeFraction, cmSquaresCross, cmPerfectSquare, cmRootsZero, cmRootsBelow, cmRootsBounded, cmTrinomialReduce, cmCubeReduce, cmCubeRadicals],
    },
  },
]
