// Clubul matematicienilor VIII, part II, lessons II.3 (rationalising denominators, pp. 58–61) and II.4 (factorisation,
// pp. 62–68); answers on pp. 215–218. Exersare = level 1, Consolidare = 2, Aprofundare = 3. Proofs and "șapte stele" skipped.
// Book errors: p. 216 ex. 22c (the answer given is for 16 − x⁴), p. 63 ex. 10b (false for n = 0),
// p. 64 ex. 18e (a² − 2x instead of a² − 2x²).
import { addExact, exactTex, exactValue, gcd, int, nonZero, pick, poly, reduce, rootParts, shuffle, surd, type Exact, type Rng } from './tex'
import type { Made } from './generators'
import { X, cf, fr, lines, near, q, sgn, show, type Kind8 } from './alg8'

// ---------- small tools ----------

/** A term c·√n with a whole c. */
type T = [number, number]
/** Several items a), b), c) under one instruction. */
interface Item { t: string; s: string; ok: boolean }
const L = 'abcdef'
const build = (intro: string, items: Item[]): Made => ({
  text: `${intro} ${items.map((it, i) => `${L[i]}) ${it.t.includes('$') ? it.t : `$${it.t}$`}`).join('; ')}.`,
  solution: lines(...items.map((it, i) => (it.s.includes('$') ? `${L[i]}) ${it.s}` : show(`\\text{${L[i]}) } ${it.s}`)))),
  verify: () => items.every((it) => it.ok),
  noFig: true,
})
const one = (text: string, solution: string, ok: boolean): Made => ({ text, solution, verify: () => ok, noFig: true })
const many = <V,>(rng: Rng, n: number, make: (rng: Rng, i: number) => V) => Array.from({ length: n }, (_, i) => make(rng, i))

const chain = (...l: string[]) => l.filter((x, i) => i === 0 || x !== l[i - 1]).join(' = ')
/** Terms (p/q)·√n summed exactly. */
const S = (...terms: [number, number, number][]): Exact => terms.reduce<Exact>((acc, [p, d, n]) => {
  const [k, m] = rootParts(n)
  return addExact(acc, new Map([[m, reduce(p * k, d)]]))
}, new Map())
const sum = (...e: Exact[]) => e.reduce((a, b) => addExact(a, b), new Map() as Exact)
const times = (a: Exact, b: Exact): Exact => sum(...[...a].flatMap(([r, [p, d]]) => [...b].map(([s, [u, v]]) => S([p * u, d * v, r * s]))))
const tx = exactTex
const val = exactValue
/** The terms as they are written, without simplifying the radicals. */
const w = (...t: T[]) => t.reduce((out, [c, n]) => {
  if (c === 0) return out
  const a = Math.abs(c), body = n === 1 ? String(a) : `${a === 1 ? '' : a}\\sqrt{${n}}`
  return out ? `${out} ${c < 0 ? '-' : '+'} ${body}` : `${c < 0 ? '-' : ''}${body}`
}, '')
const nv = (...t: T[]) => t.reduce((s, [c, n]) => s + c * Math.sqrt(n), 0)
const rt = (n: number) => `\\sqrt{${n}}`
const br = (s: string) => (/ [+-] /.test(s) ? `(${s})` : s)

/** d / (u + v), with u and v terms c·√n: rationalised with the conjugate. */
function rz(d: number, u: T, v: T) {
  const D = u[0] * u[0] * u[1] - v[0] * v[0] * v[1], s = Math.sign(D)
  const value = S([d * s * u[0], Math.abs(D), u[1]], [-d * s * v[0], Math.abs(D), v[1]])
  const t = fr(d, w(u, v))
  const [e, conj] = s > 0 ? [d, w(u, [-v[0], v[1]])] : v[0] > 0 ? [d, w(v, [-u[0], u[1]])] : [-d, w(u, [-v[0], v[1]])]
  const num = e === 1 ? conj : e === -1 ? `-(${conj})` : `${e}(${conj})`
  const mid = Math.abs(D) === 1 ? num : fr(num, Math.abs(D))
  return { t, value, s: Math.abs(D) === 1 && Math.abs(e) === 1 ? chain(t, mid) : chain(t, mid, tx(value)), ok: near(val(value), d / nv(u, v)) }
}

const SQ = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17]
const two = (rng: Rng, list: number[] = SQ) => shuffle(rng, list).slice(0, 2) as [number, number]

// ---------- II.3 ----------

/** p. 58, ex. 1 */
export function ratMono(rng: Rng): Made {
  const single = (c: number, k: number, p: number, inside: number): Item => {
    // c / (k·√inside), where √inside = j·√p
    const [j] = rootParts(inside), K = k * j, res = surd(c, K * p, p)
    const t = fr(c, `${cf(k)}${rt(inside)}`)
    return { t, s: chain(t, ...(j > 1 ? [fr(c, `${cf(K)}${rt(p)}`)] : []), fr(`${cf(c)}${rt(p)}`, K * p), res), ok: near((c * Math.sqrt(p)) / (K * p), c / (k * Math.sqrt(inside))) }
  }
  const a = pick(rng, SQ), b = pick(rng, [2, 3, 5]), [p, r] = two(rng, [2, 3, 5, 7, 11, 13])
  const sq: Item = { t: fr(rt(p), `-${rt(r)}`), s: chain(fr(rt(p), `-${rt(r)}`), `-${fr(`${rt(p)} \\cdot ${rt(r)}`, r)}`, surd(-1, r, p * r)), ok: true }
  return build('Raționalizați numitorii:', [
    single(nonZero(rng, -12, 20), 1, a, a),
    single(nonZero(rng, -9, 9) * 2, 1, b, b * pick(rng, [4, 9])),
    single(nonZero(rng, -7, 7), int(rng, 2, 7), pick(rng, SQ), pick(rng, [2, 3, 5, 6])),
    sq,
  ].map((it, i) => (i === 2 ? (() => { const n = pick(rng, SQ); return single(nonZero(rng, -7, 7), int(rng, 2, 7), n, n) })() : it)))
}

/** p. 58, ex. 2 */
export function ratDecimals(rng: Rng): Made {
  const item = (): Item => {
    for (;;) {
      const c = int(rng, 1, 9), k = pick(rng, [1, 1, 2, 3]), b = pick(rng, [2, 3, 5, 6, 7]), g = gcd(c, k)
      if (g > 1) continue
      const v = c / (k * Math.sqrt(b)), h = Math.floor(v * 100)
      const [p, d] = reduce(c * c, k * k * b)
      const dec = `${Math.floor(h / 100)}{,}${String(h % 100).padStart(2, '0')}`
      const t = fr(c, `${cf(k)}${rt(b)}`)
      return { t, s: `${chain(t, surd(c, k * b, b), `\\sqrt{${q(p, d)}}`)} = ${dec}\\ldots`, ok: h * h * d <= p * 10000 && (h + 1) * (h + 1) * d > p * 10000 }
    }
  }
  return build('Determinați primele două zecimale exacte ale numerelor:', many(rng, 3, item))
}

/** p. 58, ex. 3 */
export function ratBinomial(rng: Rng): Made {
  const first = (): Item => {
    for (;;) {
      const a = int(rng, 2, 8), b = pick(rng, [...SQ, 20, 33, 41]), D = a * a - b
      if (D === 0) continue
      return rz(nonZero(rng, -3, 3) * pick(rng, [1, Math.abs(D)]), [a, 1], [pick(rng, [1, -1]), b])
    }
  }
  const second = (): Item => {
    for (;;) {
      const [a, b] = two(rng, [2, 3, 5, 6, 7, 11, 13, 17, 21, 24]), D = a - b
      return rz(nonZero(rng, -3, 3) * pick(rng, [1, Math.abs(D)]), [1, a], [pick(rng, [1, -1]), b])
    }
  }
  const third = (): Item => {
    const [a, b] = two(rng, [2, 3, 5, 7, 11, 13]), c = pick(rng, [2, 3, 5, 6, 10].filter((x) => x !== a && x !== b)), s = pick(rng, [1, -1])
    const base = rz(1, [1, a], [s, b]), value = times(S([1, 1, c]), base.value)
    const t = fr(rt(c), w([1, a], [s, b]))
    const num = a > b ? `${rt(c)}(${w([1, a], [-s, b])})` : s > 0 ? `${rt(c)}(${w([1, b], [-1, a])})` : `-${rt(c)}(${w([1, a], [1, b])})`
    const D = Math.abs(a - b)
    return { t, s: chain(t, D === 1 ? num : fr(num, D), tx(value)), ok: near(val(value), Math.sqrt(c) / nv([1, a], [s, b])) }
  }
  return build('Raționalizați numitorii:', [first(), second(), third()])
}

/** p. 59, ex. 4 a */
export function ratSameRoot(rng: Rng): Made {
  const p = pick(rng, [2, 3, 5, 6, 7, 10, 11])
  const ks = shuffle(rng, [1, 2, 3, 4, 5, 6, 10]).slice(0, 4)
  const terms = ks.map((k, i) => [(i && rng() < 0.5 ? -1 : 1) * pick(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9, 11].filter((c) => gcd(c, k) === 1)), k])
  const written = terms.map(([c, k], i) => `${i ? (c < 0 ? ' - ' : ' + ') : ''}${fr(Math.abs(c), `${cf(k)}${rt(p)}`)}`).join('')
  const l = terms.reduce((m, [, k]) => (m * k) / gcd(m, k), 1)
  const N = terms.reduce((s, [c, k]) => s + (c * l) / k, 0)
  const res = surd(N, l * p, p)
  return one(
    `Calculați: $${written}$.`,
    lines('Toți termenii au radicalul la numitor, așa că adunăm mai întâi coeficienții:', show(chain(written, `${q(N, l)} \\cdot ${fr(1, rt(p))}`, res))),
    near((N * Math.sqrt(p)) / (l * p), terms.reduce((s, [c, k]) => s + c / (k * Math.sqrt(p)), 0)),
  )
}

/** p. 59, ex. 4 b–d */
export function ratConjChain(rng: Rng): Made {
  const a = int(rng, 2, 8), pts = [a]
  for (let i = 0; i < 3; i++) pts.push(pts[i] + int(rng, 1, 4))
  const sign = pick(rng, [1, 1, -1])
  const parts = [0, 1, 2].map((i) => ({ sg: i === 1 ? sign : 1, ...rz(pts[i + 1] - pts[i], [1, pts[i + 1]], [1, pts[i]]) }))
  const value = sum(...parts.map((x, i) => (i === 1 && sign < 0 ? times(S([-1, 1, 1]), x.value) : x.value)))
  const written = parts.map((x, i) => `${i ? (x.sg < 0 ? ' - ' : ' + ') : ''}${x.t}`).join('')
  return one(
    `Calculați: $${written}$.`,
    lines('Raționalizăm fiecare fracție cu conjugata numitorului:', ...parts.map((x) => show(x.s)), show(`${written} = ${tx(value)}`)),
    near(val(value), [0, 1, 2].reduce((s, i) => s + (i === 1 ? sign : 1) * (pts[i + 1] - pts[i]) / (Math.sqrt(pts[i + 1]) + Math.sqrt(pts[i])), 0)),
  )
}

/** p. 59, ex. 5 */
export function ratPowers(rng: Rng): Made {
  const first = (): Item => {
    const m = int(rng, 2, 6), n = int(rng, 2, 5), k = int(rng, 2, 3), P = n ** k
    const res = q(m - P, m * P)
    return { t: `(-${m})^{-1} + ${n}^{-${k}}`, s: chain(`(-${m})^{-1} + ${n}^{-${k}}`, `-${fr(1, m)} + ${fr(1, P)}`, res), ok: near((m - P) / (m * P), -1 / m + P ** -1) }
  }
  const second = (): Item => {
    const p = pick(rng, [2, 3, 5, 6, 7, 10, 11]), value = S([p - 1, p * p, p])
    const t = `(${rt(p)})^{-1} + (-${rt(p)})^{-3}`
    return { t, s: chain(t, `${fr(1, rt(p))} - ${fr(1, `${p}${rt(p)}`)}`, `${surd(1, p, p)} - ${surd(1, p * p, p)}`, tx(value)), ok: near(val(value), Math.sqrt(p) ** -1 + (-Math.sqrt(p)) ** -3) }
  }
  const third = (): Item => {
    const k = int(rng, 2, 5)
    let b = int(rng, k * k + 1, (k + 2) * (k + 2) - 1)
    if (rootParts(b)[0] ** 2 === b || b === (k + 1) ** 2) b += 1
    const a = k * k, c = (k + 1) * (k + 1)
    const u = rz(1, [1, b], [1, a]), v = rz(1, [1, c], [1, b])
    const value = sum(u.value, v.value)
    const t = `(\\sqrt{${a}} + ${rt(b)})^{-1} + (${rt(b)} + \\sqrt{${c}})^{-1}`
    return { t, s: chain(t, `${fr(1, `${rt(b)} + ${k}`)} + ${fr(1, `${k + 1} + ${rt(b)}`)}`, `${br(tx(u.value))} + ${br(tx(v.value))}`, tx(value)), ok: near(val(value), 1 / (k + Math.sqrt(b)) + 1 / (Math.sqrt(b) + k + 1)) }
  }
  return build('Calculați:', [first(), second(), third()])
}

/** p. 59, ex. 6 */
export function ratMeans(rng: Rng): Made {
  const m = pick(rng, [2, 3, 5, 6, 7, 10])
  const u = int(rng, 2, 9)
  let v = int(rng, 1, 9)
  if (v === u) v = u + 1
  const ma = S([u + v, 2, m]), mg = S([1, 1, u * v * m]), mh = S([2 * u * v, u + v, m]), mp = S([1, 2, 2 * (u * u + v * v) * m])
  const a = `${cf(u)}${rt(m)}`, b = `${cf(v)}${rt(m)}`
  const x = u * Math.sqrt(m), y = v * Math.sqrt(m)
  return one(
    `Pentru numerele $a = ${a}$ și $b = ${b}$, calculați: a) $${fr('a + b', 2)}$; b) $\\sqrt{ab}$; c) $${fr('2ab', 'a + b')}$; d) $\\sqrt{${fr('a^2 + b^2', 2)}}$.`,
    lines(
      show(`\\text{a) } ${fr('a + b', 2)} = ${tx(ma)}`),
      show(`\\text{b) } ab = ${u * v * m}, \\quad \\sqrt{ab} = ${tx(mg)}`),
      show(`\\text{c) } ${fr('2ab', 'a + b')} = ${fr(2 * u * v * m, `${u + v}${rt(m)}`)} = ${tx(mh)}`),
      show(`\\text{d) } a^2 + b^2 = ${(u * u + v * v) * m}, \\quad ${chain(`\\sqrt{${q((u * u + v * v) * m, 2)}}`, tx(mp))}`),
    ),
    near(val(ma), (x + y) / 2) && near(val(mg), Math.sqrt(x * y)) && near(val(mh), (2 * x * y) / (x + y)) && near(val(mp), Math.sqrt((x * x + y * y) / 2)),
  )
}

/** p. 59, ex. 7 */
export function ratNumerator(rng: Rng): Made {
  const item = (): Item => {
    const z = pick(rng, [2, 3, 5, 7, 11]), k = pick(rng, [1, 1, 2, 3, 5])
    const [x, y] = two(rng, [1, 2, 3, 5, 6, 7].filter((n) => n !== z))
    const c1 = int(rng, 1, 5), c2 = nonZero(rng, -5, 5)
    const num = w([c1, x], [c2, y]), value = S([c1, k * z, x * z], [c2, k * z, y * z])
    const t = fr(num, `${cf(k)}${rt(z)}`)
    return { t, s: chain(t, fr(`(${num}) \\cdot ${rt(z)}`, k * z), tx(value)), ok: near(val(value), nv([c1, x], [c2, y]) / (k * Math.sqrt(z))) }
  }
  return build('Raționalizați numitorii:', many(rng, 3, item))
}

/** p. 59, ex. 8 */
export function ratQuotients(rng: Rng): Made {
  const conj = (): Item => {
    const [a, b] = two(rng, [2, 3, 5, 6, 7, 10, 11]), s = pick(rng, [1, -1]), D = a - b
    const value = S([a + b, D, 1], [2 * s, D, a * b])
    const t = fr(w([1, a], [s, b]), w([1, a], [-s, b]))
    const sq2 = `(${w([1, a], [s, b])})^2`, mid = `${D < 0 ? '-' : ''}${Math.abs(D) === 1 ? sq2 : fr(sq2, Math.abs(D))}`
    return { t, s: chain(t, mid, tx(value)), ok: near(val(value), nv([1, a], [s, b]) / nv([1, a], [-s, b])) }
  }
  const common = (): Item => {
    const [a, b] = two(rng, [2, 3, 5, 7, 11]), p = pick(rng, [2, 3, 5, 6, 7].filter((n) => n !== a)), k = int(rng, 1, 3)
    const value = S([1, k * a, p * a])
    const t = fr(w([1, p * a], [-1, p * b]), w([k * a, 1], [-k, a * b]))
    const lhs = nv([1, p * a], [-1, p * b]) / nv([k * a, 1], [-k, a * b])
    return { t, s: chain(t, fr(`${rt(p)}(${w([1, a], [-1, b])})`, `${cf(k)}${rt(a)}(${w([1, a], [-1, b])})`), fr(rt(p), `${cf(k)}${rt(a)}`), tx(value)), ok: near(val(value), lhs) }
  }
  return build('Raționalizați numitorii:', [conj(), common()])
}

/** p. 59, ex. 9 a, b, d */
export function ratCalc(rng: Rng): Made {
  const first = (): Item => {
    const p = pick(rng, [2, 3, 5, 6, 7]), u = int(rng, 1, 9)
    let v = int(rng, 1, 9)
    if (v === u) v += 1
    const value = S([u - v, p, p])
    const t = `${fr(`${cf(u)}${rt(p)}`, p)} - ${fr(v, rt(p))}`
    return { t, s: chain(t, `${fr(`${cf(u)}${rt(p)}`, p)} - ${fr(`${cf(v)}${rt(p)}`, p)}`, tx(value)), ok: near(val(value), (u * Math.sqrt(p)) / p - v / Math.sqrt(p)) }
  }
  const second = (): Item => {
    const k = int(rng, 2, 5), [x, y] = two(rng, [2, 3, 5, 6, 7]), c = int(rng, 1, 7)
    const u = S([1, k * x, x]), v = S([c, y, y]), value = sum(u, v)
    const t = `(${k}${rt(x)})^{-1} + ${fr(c, rt(y))}`
    return { t, s: chain(t, `${tx(u)} + ${tx(v)}`, tx(value)), ok: near(val(value), 1 / (k * Math.sqrt(x)) + c / Math.sqrt(y)) }
  }
  const third = (): Item => {
    const k = int(rng, 2, 6), p = pick(rng, [2, 3, 5]), m = pick(rng, [3, 7, 5].filter((n) => n !== p)), c = int(rng, 2, 9)
    const u = S([1, k * p, p]), v = S([c, m, p * m])
    const t = `${fr(1, `${k}${rt(p)}`)} + ${fr(`${c}${rt(p)}`, rt(m))}`
    const val2 = sum(u, v)
    return { t, s: chain(t, `${tx(u)} + ${tx(v)}`, tx(val2)), ok: near(val(val2), 1 / (k * Math.sqrt(p)) + (c * Math.sqrt(p)) / Math.sqrt(m)) }
  }
  return build('Calculați:', [first(), second(), third()])
}

/** p. 59, ex. 9 c, e–h */
export function ratCalcBracket(rng: Rng): Made {
  const first = (): Item => {
    const p = pick(rng, [2, 3, 5, 6, 7]), u = int(rng, 2, 7), v = int(rng, 1, 7), t0 = pick(rng, [3, 5, 7])
    const n = 2 * u - v || 2 * u - v - 2, v1 = 2 * u - n
    const inner = S([n, 2 * p, p]), [rn, rd] = reduce(-n * t0, 4 * p)
    const t = `\\left(${fr(`${u}${rt(p)}`, p)} - ${fr(v1, `2${rt(p)}`)}\\right) : \\left(-${fr(rt(4 * p), t0)}\\right)`
    const value = ((u * Math.sqrt(p)) / p - v1 / (2 * Math.sqrt(p))) / (-Math.sqrt(4 * p) / t0)
    return { t, s: chain(t, `${tx(inner)} \\cdot \\left(-${fr(t0, `2${rt(p)}`)}\\right)`, q(rn, rd)), ok: near(rn / rd, value) }
  }
  const second = (): Item => {
    const p = pick(rng, [3, 5, 7, 11, 13, 17]), k = int(rng, 2, 5), [j, r] = [int(rng, 2, 6), pick(rng, [2, 3, 7, 11])], m = int(rng, 2, 3)
    const value = S([1 - k * p, 1, 1], [j, 1, r])
    const t = `\\left(${fr(1, rt(p))} - ${k}${rt(p)}\\right) \\cdot ${rt(p)} - ${j}${rt(m * m * r)} : (-${m})`
    return { t, s: chain(t, `1 - ${k * p} + ${j}${rt(r)}`, tx(value)), ok: near(val(value), (1 / Math.sqrt(p) - k * Math.sqrt(p)) * Math.sqrt(p) - (j * Math.sqrt(m * m * r)) / -m) }
  }
  const third = (): Item => {
    const p = pick(rng, [2, 3, 5, 7]), b = int(rng, 2, 5), c = int(rng, 2, 7), s = int(rng, 4, 12)
    let a = int(rng, 2, 12)
    if (a === b * p) a += 1
    const [n, d] = reduce(-(a - b * p) * c, p)
    const t = `-\\left(${fr(a, rt(p))} - ${b}${rt(p)}\\right) \\cdot ${fr(c, rt(p))} + ${rt(s * s)}`
    const value = -(a / Math.sqrt(p) - b * Math.sqrt(p)) * (c / Math.sqrt(p)) + s
    return { t, s: chain(t, `-${fr(`${a} - ${b * p}`, rt(p))} \\cdot ${fr(c, rt(p))} + ${s}`, `${q(n, d)} + ${s}`, q(n + s * d, d)), ok: near((n + s * d) / d, value) }
  }
  return build('Calculați:', [first(), second(), third()])
}

/** p. 59, ex. 10 */
export function ratSquaresRatio(rng: Rng): Made {
  const item = (_: Rng, i: number): Item => {
    for (;;) {
      const [x, y] = two(rng, [2, 3, 5, 6, 7, 10, 11]), u = i === 1 ? int(rng, 2, 4) : 1, A = u * u * x
      if (A === y) continue
      const res = q(A + y, A - y), f = fr('a^2 + b^2', 'a^2 - b^2')
      if (i === 2) return { t: `${fr('a', 'b')} = ${fr(rt(x), rt(y))}`, s: `${fr('a^2', 'b^2')} = ${q(x, y)} \\Rightarrow ${f} = ${fr(`${q(x, y)} + 1`, `${q(x, y)} - 1`)} = ${res}`, ok: near((x / y + 1) / (x / y - 1), (A + y) / (A - y)) }
      return { t: `a = ${cf(u)}${rt(x)}, \\ b = ${rt(y)}`, s: `a^2 = ${A}, \\ b^2 = ${y} \\Rightarrow ${f} = ${fr(`${A} + ${y}`, `${A} - ${y}`)} = ${res}`, ok: near((A + y) / (A - y), ((u * Math.sqrt(x)) ** 2 + y) / ((u * Math.sqrt(x)) ** 2 - y)) }
    }
  }
  return build(`Calculați de fiecare dată $${fr('a^2 + b^2', 'a^2 - b^2')}$, știind că:`, many(rng, 3, item))
}

/** p. 59, ex. 11 a */
export function ratThreeConj(rng: Rng): Made {
  const pair = (): [number, number, number] => {
    const b = int(rng, 2, 8), gap = int(rng, 1, 4)
    return [gap * int(rng, 1, 3), b + gap, b]
  }
  const parts = [pair(), pair(), pair()]
  const signs = [1, -1, 1]
  const bits = parts.map(([d, a, b]) => rz(d, [1, a], [1, b]))
  const value = sum(...bits.map((x, i) => times(S([signs[i], 1, 1]), x.value)))
  const written = bits.map((x, i) => `${i ? (signs[i] < 0 ? ' - ' : ' + ') : ''}${x.t}`).join('')
  return one(
    `Calculați: $${written}$.`,
    lines('Raționalizăm fiecare fracție:', ...bits.map((x) => show(x.s)), show(`${written} = ${tx(value)}`)),
    near(val(value), parts.reduce((s, [d, a, b], i) => s + (signs[i] * d) / (Math.sqrt(a) + Math.sqrt(b)), 0)),
  )
}

/** p. 59, ex. 11 b */
export function ratPowerExpr(rng: Rng): Made {
  const [n, b] = pick(rng, [[2, 3], [3, 8], [4, 15], [5, 24], [6, 35], [7, 48], [8, 63]])
  let a = int(rng, 2, 17)
  if (a === b) a += 1
  const r = int(rng, 1, 7), s = pick(rng, [2, 3, 4, 5, 8]), u = int(rng, 2, 9), v = pick(rng, [2, 3]), j = pick(rng, [3, 5, 7])
  // the last term is u/(v·√2) · √(2j)/√j = u/v
  const num = a - b
  const [p, d] = [s * v + r * n * n * v - u * n * n * s, n * n * s * v]
  const first = num > 0 ? `${fr(num, w([1, a], [1, b]))}` : `-${fr(-num, w([1, a], [1, b]))}`
  const expr = `\\left(${first} + ${fr(1, w([n, 1], [-1, b]))} - ${rt(a)}\\right)^{-2} + ${fr(r, s)} - ${fr(u, `${v}${rt(2)}`)} \\cdot ${fr(rt(2 * j), rt(j))}`
  const value = (num / (Math.sqrt(a) + Math.sqrt(b)) + 1 / (n - Math.sqrt(b)) - Math.sqrt(a)) ** -2 + r / s - (u / (v * Math.sqrt(2))) * (Math.sqrt(2 * j) / Math.sqrt(j))
  return one(
    `Calculați: $${expr}$.`,
    lines(
      'Raționalizăm fracțiile din paranteză:',
      show(`${first} = ${w([1, a], [-1, b])}, \\qquad ${fr(1, w([n, 1], [-1, b]))} = ${w([n, 1], [1, b])}`),
      show(`(${w([1, a], [-1, b])} + ${w([n, 1], [1, b])} - ${rt(a)})^{-2} = ${n}^{-2} = ${fr(1, n * n)}`),
      show(`${fr(u, `${v}${rt(2)}`)} \\cdot ${fr(rt(2 * j), rt(j))} = ${q(u, v)}`),
      show(`${fr(1, n * n)} + ${q(r, s)} - ${q(u, v)} = ${q(p, d)}`),
    ),
    near(value, p / d),
  )
}

/** p. 59, ex. 12 */
export function ratArithMean(rng: Rng): Made {
  const a = (): Item => {
    const r = pick(rng, [2, 3, 5, 7, 11]), x = int(rng, 5, 20), y = int(rng, 1, 9), z = int(rng, 1, 4)
    const total = x + y - z
    return { t: `$${x}$, $${rt(r)} + ${y}$ și $-${z} - ${rt(r)}$`, s: `m_a = ${fr(`${x} + ${rt(r)} + ${y} - ${z} - ${rt(r)}`, 3)} = ${q(total, 3)}`, ok: near((x + Math.sqrt(r) + y - z - Math.sqrt(r)) / 3, total / 3) }
  }
  const b = (): Item => {
    const [r, s] = two(rng, [2, 3, 5, 7]), x = int(rng, 2, 15), y = int(rng, 1, 9), t = int(rng, 2, 15), m = int(rng, 1, 5), n = int(rng, 1, 5), k = int(rng, 2, 8)
    const nums = [`${x} + ${w([m, r])}`, `${y} - ${w([m + n, r])}`, `${w([n, r])} - ${w([k, s])}`, `${w([k, s])} + ${t}`]
    const total = x + y + t
    return { t: `${nums.slice(0, 3).map((x) => `$${x}$`).join(', ')} și $${nums[3]}$`, s: `m_a = ${fr(`(${nums[0]}) + (${nums[1]}) + (${nums[2]}) + (${nums[3]})`, 4)} = ${q(total, 4)}`, ok: near((x + m * Math.sqrt(r) + y - (m + n) * Math.sqrt(r) + n * Math.sqrt(r) - k * Math.sqrt(s) + k * Math.sqrt(s) + t) / 4, total / 4) }
  }
  const it = [a(), b()]
  return build('Calculați media aritmetică a numerelor:', it)
}

/** p. 59, ex. 13 */
export function ratMeanBack(rng: Rng): Made {
  const p = pick(rng, [2, 3, 5, 6, 7]), m = int(rng, 3, 9), a0 = nonZero(rng, -8, 8), a1 = int(rng, 1, 9), b1 = int(rng, 2, 15)
  const a = S([a0, 1, 1], [a1, 1, p]), b = S([b1, 1, p])
  const c = S([3 * m - a1 - b1, 1, p], [-a0, 1, 1]), mab = S([a0, 2, 1], [a1 + b1, 2, p])
  return one(
    `Media aritmetică a numerelor $a$, $b$ și $c$ este egală cu $${m}${rt(p)}$. Dacă $a = ${tx(a)}$ și $b = ${tx(b)}$, determinați numărul $c$ și media aritmetică a numerelor $a$ și $b$.`,
    lines(show(`a + b + c = 3 \\cdot ${m}${rt(p)} = ${3 * m}${rt(p)} \\Rightarrow c = ${3 * m}${rt(p)} - (${tx(sum(a, b))}) = ${tx(c)}`), show(`m_a(a, b) = ${fr(tx(sum(a, b)), 2)} = ${tx(mab)}`)),
    near((val(a) + val(b) + val(c)) / 3, m * Math.sqrt(p)) && near(val(mab), (val(a) + val(b)) / 2),
  )
}

/** p. 60, ex. 14 */
export function ratGeoMean(rng: Rng): Made {
  const first = (): Item => {
    const x = pick(rng, SQ), k = int(rng, 2, 6), value = S([1, 1, x * k])
    return { t: `$${rt(x)}$ și $${rt(x * k * k)}$`, s: `m_g = \\sqrt{${rt(x)} \\cdot ${k}${rt(x)}} = ${chain(`\\sqrt{${k * x}}`, tx(value))}`, ok: near(val(value), Math.sqrt(Math.sqrt(x) * Math.sqrt(x * k * k))) }
  }
  const second = (): Item => {
    for (;;) {
      const n = int(rng, 4, 20), r = int(rng, 2, n * n - 1)
      if (Number.isInteger(Math.sqrt(r))) continue
      const value = S([1, 1, n * n - r])
      return { t: `$${n} - ${rt(r)}$ și $${n} + ${rt(r)}$`, s: `m_g = \\sqrt{(${n} - ${rt(r)})(${n} + ${rt(r)})} = ${chain(`\\sqrt{${n * n} - ${r}}`, `\\sqrt{${n * n - r}}`, tx(value))}`, ok: near(val(value), Math.sqrt((n - Math.sqrt(r)) * (n + Math.sqrt(r)))) }
    }
  }
  const third = (): Item => {
    for (;;) {
      const [p, r] = two(rng, [2, 3, 5, 6, 7]), u = int(rng, 2, 10), g = pick(rng, [2, 4, 8]), h = pick(rng, [2, 4]), D = u * u * p - r
      if (D <= 0) continue
      const value = S([1, g * h, D * g * h])
      const A = fr(w([u, p], [-1, r]), g), B = fr(w([1, u * u * p], [1, r]), h)
      return { t: `$${A}$ și $${B}$`, s: `${rt(u * u * p)} = ${u}${rt(p)}, \\quad m_g = \\sqrt{${fr(`${u * u * p} - ${r}`, g * h)}} = ${tx(value)}`, ok: near(val(value), Math.sqrt((nv([u, p], [-1, r]) / g) * (nv([1, u * u * p], [1, r]) / h))) }
    }
  }
  return build('Calculați media geometrică a numerelor:', [first(), second(), third()])
}

/** p. 60, ex. 15 */
export function ratGeoBack(rng: Rng): Made {
  for (;;) {
    const p = pick(rng, [2, 3, 5, 6, 7]), n = int(rng, 2, 9), u = int(rng, 1, 4), D = n * n - u * u * p, k = int(rng, 1, 6)
    if (D <= 0 || (k * k * p) % D !== 0) continue
    const f = (k * k * p) / D
    const a = S([n, 1, 1], [-u, 1, p]), b = S([f * n, 1, 1], [f * u, 1, p]), ma = S([(f + 1) * n, 2, 1], [(f - 1) * u, 2, p])
    return one(
      `Media geometrică a numerelor $a$ și $b$ este egală cu $${cf(k)}${rt(p)}$. Dacă $a = ${tx(a)}$, determinați numărul $b$ și media aritmetică a numerelor $a$ și $b$.`,
      lines(show(`\\sqrt{ab} = ${cf(k)}${rt(p)} \\Rightarrow ab = ${k * k * p}`), show(chain('b', fr(k * k * p, tx(a)), D === 1 ? `${cf(k * k * p)}(${n} + ${cf(u)}${rt(p)})` : fr(`${k * k * p}(${n} + ${cf(u)}${rt(p)})`, D), tx(b))), show(`m_a = ${fr('a + b', 2)} = ${tx(ma)}`)),
      near(val(a) * val(b), k * k * p) && near(val(ma), (val(a) + val(b)) / 2),
    )
  }
}

/** p. 60, ex. 16 a, b */
export function ratEquationX(rng: Rng): Made {
  const first = (): Item => {
    const p = pick(rng, [2, 3, 5, 7, 11]), n = int(rng, 5, 30), a = int(rng, 2, 5), b = int(rng, 2, 6), c = int(rng, 1, 8), d = int(rng, 1, 8)
    const k = c * a + d * b, x = n - k
    return { t: `(${n} - x) \\cdot ${rt(p)} = ${cf(c)}${rt(a * a * p)} + ${cf(d)}${rt(b * b * p)}`, s: `(${n} - x)${rt(p)} = ${c * a}${rt(p)} + ${d * b}${rt(p)} = ${k}${rt(p)} \\Rightarrow ${n} - x = ${k} \\Rightarrow x = ${x}`, ok: near((n - x) * Math.sqrt(p), c * Math.sqrt(a * a * p) + d * Math.sqrt(b * b * p)) }
  }
  const second = (): Item => {
    const m = pick(rng, [2, 3, 5, 7]), u = int(rng, 2, 4), v = u + int(rng, 1, 3), c = int(rng, 1, 9), d = int(rng, 1, 6)
    const [p, r] = reduce(2 * m * (u + v), 2 * c + d)
    const t = `${fr(`${rt(u * u * m)} + ${rt(v * v * m)}`, 'x')} = ${fr(c, rt(m))} + ${fr(d, rt(4 * m))}`
    const rhs = S([2 * c + d, 2 * m, m])
    return { t, s: `${fr(`${u + v}${rt(m)}`, 'x')} = ${tx(rhs)} \\Rightarrow x = ${q(p, r)}`, ok: near((Math.sqrt(u * u * m) + Math.sqrt(v * v * m)) / (p / r), c / Math.sqrt(m) + d / Math.sqrt(4 * m)) }
  }
  return build('Determinați numărul real $x$ din:', [first(), second()])
}

/** p. 60, ex. 16 c, d */
export function ratEquationRoots(rng: Rng): Made {
  const [p, r] = two(rng, [2, 3, 5, 7]), a = int(rng, 1, 6), b = int(rng, 1, 5), k = int(rng, 1, 6), c = int(rng, 2, 7), n = int(rng, 1, 12)
  const left = S([a, 1, r], [b, 1, p], [k, 1, p])
  const x = sum(left, S([c, 1, r], [-n, 1, 1]))
  const eq = `${rt(p * r)} \\left(${fr(a, rt(p))} + ${fr(b, rt(r))}\\right) + ${cf(k)}${rt(p)} = x - ${rt(c * c * r)} + ${n}`
  return one(
    `Determinați numărul real $x$ din: $${eq}$.`,
    lines(show(`${rt(p * r)} \\left(${fr(a, rt(p))} + ${fr(b, rt(r))}\\right) = ${w([a, r], [b, p])}`), show(`${tx(left)} = x - ${c}${rt(r)} + ${n}`), show(`x = ${tx(x)}`)),
    near(Math.sqrt(p * r) * (a / Math.sqrt(p) + b / Math.sqrt(r)) + k * Math.sqrt(p), val(x) - Math.sqrt(c * c * r) + n),
  )
}

/** p. 60, ex. 17 */
export function ratTruth(rng: Rng): Made {
  const word = (v: boolean) => (v ? 'adevărată (A)' : 'falsă (F)')
  const reciprocal = (): Item => {
    for (;;) {
      const p = pick(rng, [2, 3, 5, 7, 11]), [a, b, c] = shuffle(rng, [2, 3, 4, 5, 6]).slice(0, 3), k = pick(rng, [2, 4, 5, 6, 10, 12])
      const [n, d] = reduce(1 * (b * c - a * c + a * b), a * b * c)
      if (n === 0) continue
      const [vn, vd] = reduce(-n * k, d)
      const expr = `b = \\left(${fr(1, rt(a * a * p))} - ${fr(1, rt(b * b * p))} + ${fr(1, rt(c * c * p))}\\right) : (-${rt(k * k * p)})^{-1}`
      const value = (1 / Math.sqrt(a * a * p) - 1 / Math.sqrt(b * b * p) + 1 / Math.sqrt(c * c * p)) * -Math.sqrt(k * k * p)
      const truth = vd === 1
      return { t: `„Numărul $${expr}$ este număr întreg”`, s: `$b = ${fr(q(n, d), rt(p))} \\cdot (-${k}${rt(p)}) = ${q(vn, vd)}$, deci propoziția este ${word(truth)}.`, ok: near(value, vn / vd) && truth === near(value, Math.round(value)) }
    }
  }
  const radicals = (): Item => {
    const n = int(rng, 2, 9), m = n * n + 1, real = -2 * n, shown = rng() < 0.5 ? real : pick(rng, [2 * n, -n, -2 * n - 2, -2 * n + 2].filter((x) => x !== real && x !== 0))
    const A = `\\sqrt{${fr(`${rt(m)} - ${n}`, `${rt(m)} + ${n}`)}}`, B = `\\sqrt{${fr(`${rt(m)} + ${n}`, `${rt(m)} - ${n}`)}}`
    const value = Math.sqrt((Math.sqrt(m) - n) / (Math.sqrt(m) + n)) - Math.sqrt((Math.sqrt(m) + n) / (Math.sqrt(m) - n))
    return { t: `„$${A} - ${B} = ${shown}$”`, s: `$${A} - ${B} = (${rt(m)} - ${n}) - (${rt(m)} + ${n}) = ${real}$, deci propoziția este ${word(shown === real)}.`, ok: near(value, real) }
  }
  return build('Stabiliți valoarea de adevăr a propozițiilor:', [reciprocal(), radicals()])
}

/** p. 60, ex. 18 a */
export function ratNestedSquares(rng: Rng): Made {
  const first = (): Item => {
    const [p, k, j] = pick(rng, [[2, 1, 1], [5, 1, 2], [5, 2, 1], [10, 1, 3], [10, 3, 1], [13, 2, 3], [13, 3, 2], [17, 1, 4], [17, 4, 1], [26, 1, 5], [29, 2, 5]])
    const value = S([2, 1, p], [-2 * j, 1, 1])
    const t = `\\left(\\sqrt{${rt(p)} + ${k}} - \\sqrt{${rt(p)} - ${k}}\\right)^2`
    const lhs = (Math.sqrt(Math.sqrt(p) + k) - Math.sqrt(Math.sqrt(p) - k)) ** 2
    return { t, s: chain(t, `${rt(p)} + ${k} - 2\\sqrt{${p} - ${k * k}} + ${rt(p)} - ${k}`, tx(value)), ok: near(val(value), lhs) }
  }
  const second = (): Item => {
    const [a, r, s] = pick(rng, [[3, 5, 2], [5, 9, 4], [5, 16, 3], [7, 13, 6], [4, 7, 3], [2, 3, 1], [6, 11, 5], [7, 24, 5], [9, 17, 8], [8, 15, 7]])
    const t = `\\left(\\sqrt{${a} + ${rt(r)}} + \\sqrt{${a} - ${rt(r)}}\\right)^2`
    const lhs = (Math.sqrt(a + Math.sqrt(r)) + Math.sqrt(a - Math.sqrt(r))) ** 2, res = 2 * a + 2 * s
    return { t, s: chain(t, `${a} + ${rt(r)} + 2\\sqrt{${a * a} - ${r}} + ${a} - ${rt(r)}`, String(res)), ok: near(res, lhs) && a * a - r === s * s }
  }
  return build('Calculați:', [first(), second()])
}

/** p. 60, ex. 18 b */
export function ratSumPattern(rng: Rng): Made {
  const k0 = int(rng, 1, 30)
  const term = (k: number) => `${fr(1, `${k + 1}${rt(k)} + ${cf(k)}${rt(k + 1)}`)}`
  const shownTerm = (k: number) => (k === 1 ? fr(1, `2 + ${rt(2)}`) : term(k))
  const ks = [k0, k0 + 1, k0 + 2]
  const value = S([1, k0, k0], [-1, k0 + 3, k0 + 3])
  const expr = ks.map(shownTerm).join(' + ')
  return one(
    `Calculați: $${expr}$.`,
    lines(
      'Raționalizăm termenul general:',
      show(`\\frac{1}{(k + 1)\\sqrt{k} + k\\sqrt{k + 1}} = \\frac{(k + 1)\\sqrt{k} - k\\sqrt{k + 1}}{k(k + 1)} = \\frac{1}{\\sqrt{k}} - \\frac{1}{\\sqrt{k + 1}}`),
      show(`${expr} = ${fr(1, rt(k0))} - ${fr(1, rt(k0 + 3))} = ${tx(value)}`),
    ),
    near(val(value), ks.reduce((s, k) => s + 1 / ((k + 1) * Math.sqrt(k) + k * Math.sqrt(k + 1)), 0)),
  )
}

/** p. 60, ex. 19 a */
export function ratSquaresDiff(rng: Rng): Made {
  const [p, r, s] = shuffle(rng, [2, 3, 5, 7, 11]).slice(0, 3), a = int(rng, 1, 4), b = int(rng, 1, 4), d = int(rng, 1, 4)
  const u = a * a * p + b * b * r, v = b * b * r + d * d * s
  const value = S([u - v, 1, 1], [-2 * a * b, 1, p * r], [2 * b * d, 1, r * s])
  const A = w([a, p], [-b, r]), B = w([b, r], [-d, s]), t = `(${A})^2 - (${B})^2`
  return one(
    `Calculați: $${t}$.`,
    lines(show(`(${A})^2 = ${u} - ${2 * a * b}${rt(p * r)}, \\qquad (${B})^2 = ${v} - ${2 * b * d}${rt(r * s)}`), show(`${t} = ${tx(value)}`)),
    near(val(value), nv([a, p], [-b, r]) ** 2 - nv([b, r], [-d, s]) ** 2),
  )
}

/** p. 60, ex. 19 b */
export function ratDoubleRadicals(rng: Rng): Made {
  for (;;) {
    const [p, s, r] = shuffle(rng, [2, 3, 5, 7]).slice(0, 3), c = int(rng, 1, 5), u = int(rng, 1, 5), v = int(rng, 1, 5)
    if (!(u * u * p > c * c * s && v * v * r < c * c * s)) continue
    const X1 = c * c * s + u * u * p, X2 = c * c * s + v * v * r
    const R1 = `\\sqrt{${X1} - ${2 * c * u}${rt(s * p)}}`, R2 = `\\sqrt{${X2} - ${2 * c * v}${rt(s * r)}}`
    const flip = rng() < 0.5
    const [m, n] = flip ? [r, p] : [p, r], [a, b] = flip ? [-v, -u] : [u, v]
    const S1 = w([c, s], [-u, p]), S2 = w([c, s], [-v, r])
    return one(
      `Determinați $a, b \\in \\mathbb{Z}$ cu proprietatea $a${rt(m)} - b${rt(n)} = ${R1} + ${R2}$.`,
      lines(
        show(`${X1} - ${2 * c * u}${rt(s * p)} = (${S1})^2, \\qquad ${X2} - ${2 * c * v}${rt(s * r)} = (${S2})^2`),
        `Cum $${w([u, p])} > ${w([c, s])} > ${w([v, r])}$, avem:`,
        show(`${R1} + ${R2} = (${w([u, p], [-c, s])}) + (${S2}) = ${w([u, p], [-v, r])}`),
        show(`a = ${a}, \\ b = ${b}`),
      ),
      near(a * Math.sqrt(m) - b * Math.sqrt(n), Math.sqrt(X1 - 2 * c * u * Math.sqrt(s * p)) + Math.sqrt(X2 - 2 * c * v * Math.sqrt(s * r))),
    )
  }
}

/** p. 60, ex. 20 a */
export function ratThreeFractions(rng: Rng): Made {
  const [p, r] = two(rng, [2, 3, 5, 7])
  const dens = pick(rng, [[5, 4, 10], [2, 3, 6], [3, 4, 12], [4, 6, 12], [5, 2, 10], [3, 5, 15], [6, 4, 8]])
  const signs = [1, 1, -1]
  const nums = dens.map(() => [int(rng, 1, 13), nonZero(rng, -9, 9)])
  const value = sum(...dens.map((d, i) => S([signs[i] * nums[i][0], d, p], [signs[i] * nums[i][1], d, r])))
  const expr = dens.map((d, i) => `${i ? (signs[i] < 0 ? ' - ' : ' + ') : ''}${fr(w([nums[i][0], p], [nums[i][1], r]), d)}`).join('')
  const l = dens.reduce((m, d) => (m * d) / gcd(m, d), 1)
  const top = dens.map((d, i) => `${i ? (signs[i] < 0 ? ' - ' : ' + ') : ''}${cf(l / d)}(${w([nums[i][0], p], [nums[i][1], r])})`).join('')
  return one(
    `Calculați: $${expr}$.`,
    lines('Aducem la același numitor:', show(`${expr} = ${fr(top, l)} = ${tx(value)}`)),
    near(val(value), dens.reduce((s, d, i) => s + (signs[i] * nv([nums[i][0], p], [nums[i][1], r])) / d, 0)),
  )
}

/** p. 60, ex. 20 b–f */
export function ratIdentities(rng: Rng): Made {
  const products = (): Item => {
    const [p, r] = two(rng, [2, 3, 5, 7]), k = pick(rng, [2, 3, 6, 10])
    const [n, d] = reduce((r * k - p * r * r * k) + (p * k - r * p * p * k) - p * r, p * r * k)
    const B = (x: number, y: number) => `\\left(${fr(1, rt(x))} + ${rt(y)}\\right)\\left(${fr(1, rt(x))} - ${rt(y)}\\right)`
    const t = `${B(p, r)} + ${B(r, p)} - ${fr(1, k)}`
    return { t, s: `${fr(1, p)} - ${r} + ${fr(1, r)} - ${p} - ${fr(1, k)} = ${q(n, d)}`, ok: near(n / d, 1 / p - r + 1 / r - p - 1 / k) }
  }
  const modules = (): Item => {
    const [a, b] = two(rng, [2, 3, 5, 6, 7]).sort((x, y) => x - y), n = int(rng, Math.floor(Math.sqrt(b)) + 1, 6), k = int(rng, 1, 4)
    const t2 = `\\sqrt{(${rt(a)} - ${rt(b)})^2} + \\sqrt{(${n} - ${rt(b)})^2} - ${w([k + 2, a])}`
    const v2 = S([n, 1, 1], [-(k + 3), 1, a])
    const lhs = Math.abs(Math.sqrt(a) - Math.sqrt(b)) + Math.abs(n - Math.sqrt(b)) - (k + 2) * Math.sqrt(a)
    return { t: t2, s: chain(t2, `${rt(b)} - ${rt(a)} + ${n} - ${rt(b)} - ${k + 2}${rt(a)}`, tx(v2)), ok: near(val(v2), lhs) }
  }
  const power = (): Item => {
    for (;;) {
      const n = int(rng, 2, 9), k = int(rng, 1, 2), r = n * n - 1
      const [j, m] = rootParts(r)
      if (m === 1) continue
      const e = int(rng, 5, 30) * 2 * k
      const A = w([n, 1], [j, m]), B = w([n, 1], [-j, m])
      return { t: `(${A})^{${e}} \\cdot (${B})^{${e}}`, s: `\\left[(${A})(${B})\\right]^{${e}} = (${n * n} - ${r})^{${e}} = 1`, ok: n * n - j * j * m === 1 }
    }
  }
  return build('Calculați:', [products(), modules(), power()])
}

/** p. 60, ex. 20 e–g */
export function ratConjSum(rng: Rng): Made {
  const first = (): Item => {
    const b = pick(rng, [2, 3, 5, 6, 11, 13]), gap = pick(rng, [1, 2]), a = b + gap, c = int(rng, 1, 9)
    const res = (a + b) / gap, coef = 2 / gap - 1
    const value = S([res + c, 1, 1], [coef, 1, a * b])
    const t = `${fr(w([1, a], [1, b]), w([1, a], [-1, b]))} - ${rt(a * b)} + ${c}`
    return { t, s: chain(t, `${gap === 1 ? `(${w([1, a], [1, b])})^2` : fr(`(${w([1, a], [1, b])})^2`, gap)} - ${rt(a * b)} + ${c}`, tx(value)), ok: near(val(value), nv([1, a], [1, b]) / nv([1, a], [-1, b]) - Math.sqrt(a * b) + c) }
  }
  const second = (): Item => {
    const p = pick(rng, [2, 3, 5, 7, 11, 13]), n = int(rng, 1, 6)
    if (p === n * n) return first()
    const D = p - n * n, [rn, rd] = reduce(2 * n, D)
    const t = `${fr(1, `${rt(p)} - ${n}`)} - ${fr(1, `${rt(p)} + ${n}`)}`
    return { t, s: chain(t, fr(`(${rt(p)} + ${n}) - (${rt(p)} - ${n})`, `${p} - ${n * n}`), q(rn, rd)), ok: near(rn / rd, 1 / (Math.sqrt(p) - n) - 1 / (Math.sqrt(p) + n)) }
  }
  return build('Calculați:', [first(), second()])
}

/** p. 60, ex. 21 */
export function ratAB(rng: Rng): Made {
  const p = pick(rng, [2, 3, 4, 5]), s = p * p - p
  const c0 = pick(rng, [2, 3, 5, 6, 7, 10, 11, 13, 14, 15].filter((x) => x < p * p && x !== p))
  const g = p * p - c0, t0 = int(rng, 1, 3), C = g * t0 * t0, a = g * t0
  const k = a === 2 ? 3 : a === 3 ? 2 : int(rng, 2, 3)
  const [m, n, o] = shuffle(rng, [2, 3, 5, 7]).slice(0, 3), u = int(rng, 2, 5), v = int(rng, 1, 4), z = int(rng, 1, 4)
  const num = w([1, (k * u) ** 2 * m], [1, (k * v) ** 2 * n], [-1, (k * z) ** 2 * o])
  const den = w([1, u * u * m], [1, v * v * n], [-1, z * z * o])
  const E = `${rt(C)} \\cdot \\sqrt{${p} + ${rt(c0)}} \\cdot \\sqrt{${p} + \\sqrt{${s} + ${rt(c0)}}} \\cdot \\sqrt{${p} - \\sqrt{${s} + ${rt(c0)}}}`
  const av = Math.sqrt(C) * Math.sqrt(p + Math.sqrt(c0)) * Math.sqrt(p + Math.sqrt(s + Math.sqrt(c0))) * Math.sqrt(p - Math.sqrt(s + Math.sqrt(c0)))
  const bv = nv([1, (k * u) ** 2 * m], [1, (k * v) ** 2 * n], [-1, (k * z) ** 2 * o]) / nv([1, u * u * m], [1, v * v * n], [-1, z * z * o])
  const [dn, dd] = reduce(a, k), pw = (a - k) ** k
  return one(
    lines(`Calculați $a \\cdot b$, $a : b$ și $(a - b)^b$, unde:`, show(`a = ${E}`), show(`b = (${num}) : (${den})`)),
    lines(
      'La $a$ folosim de două ori produsul $(x + y)(x - y)$:',
      show(`\\sqrt{${p} + \\sqrt{${s} + ${rt(c0)}}} \\cdot \\sqrt{${p} - \\sqrt{${s} + ${rt(c0)}}} = \\sqrt{${p * p} - ${s} - ${rt(c0)}} = \\sqrt{${p} - ${rt(c0)}}`),
      show(`a = ${rt(C)} \\cdot \\sqrt{(${p} + ${rt(c0)})(${p} - ${rt(c0)})} = ${rt(C)} \\cdot ${rt(g)} = ${a}`),
      show(`b = (${w([k * u, m], [k * v, n], [-k * z, o])}) : (${w([u, m], [v, n], [-z, o])}) = ${k}`),
      show(`a \\cdot b = ${a * k}, \\qquad a : b = ${q(dn, dd)}, \\qquad (a - b)^b = ${a - k < 0 ? `(${a - k})` : a - k}^{${k}} = ${pw}`),
    ),
    near(av, a) && near(bv, k),
  )
}

/** p. 61, ex. 23 */
export function ratDivisor(rng: Rng): Made {
  for (;;) {
    const [x, y] = two(rng, [2, 3, 5, 6, 7]), m = int(rng, 3, 9), n = int(rng, 1, 3), k = nonZero(rng, -5, 8)
    const N = m - n
    if (N < 2 || n * n >= y || m * m <= x) continue
    const R1 = `\\sqrt{${m * m + x} + ${2 * m}${rt(x)}}`, R2 = `\\sqrt{${x + y} + 2${rt(x * y)}}`, R3 = `\\sqrt{${y + n * n} - ${cf(2 * n)}${rt(y)}}`
    const divs = Array.from({ length: 2 * N + 1 }, (_, i) => i - N).filter((d) => d !== 0 && N % d === 0)
    const sols = divs.map((d) => d + k)
    const den = `a${sgn(-k)}`
    return one(
      `Aflați numerele $a \\in \\mathbb{Z}$ pentru care $${fr(`${R1} - ${R2} + ${R3}`, den)} \\in \\mathbb{Z}$.`,
      lines(
        show(`${R1} = ${m} + ${rt(x)}, \\qquad ${R2} = ${rt(x)} + ${rt(y)}, \\qquad ${R3} = ${rt(y)} - ${n}`),
        show(`${fr(`(${m} + ${rt(x)}) - (${rt(x)} + ${rt(y)}) + (${rt(y)} - ${n})`, den)} = ${fr(N, den)} \\in \\mathbb{Z}`),
        `Deci $${den}$ este divizor al lui $${N}$: $${den} \\in \\{${divs.join(';\\ ')}\\}$, adică $a \\in \\{${sols.join(';\\ ')}\\}$.`,
      ),
      near(Math.sqrt(m * m + x + 2 * m * Math.sqrt(x)) - Math.sqrt(x + y + 2 * Math.sqrt(x * y)) + Math.sqrt(y + n * n - 2 * n * Math.sqrt(y)), N) && sols.every((a) => N % (a - k) === 0),
    )
  }
}

// ---------- II.4 ----------

const PTS = [[1.3, 0.7, -2.1], [-0.6, 2.4, 1.9], [2.7, -1.8, 0.4], [3.1, 1.2, -0.9]]
type F3 = (x: number, y: number, z: number) => number
const eq3 = (f: F3, g: F3) => PTS.every(([x, y, z]) => near(f(x, y, z), g(x, y, z)))
const pw = (v: string, e: number) => (e === 0 ? '' : e === 1 ? v : `${v}^{${e}}`)
const mono = (c: number, v: string) => poly([[c, v]])
/** "(…)^2" of a bracket or letter */
const sqr = (s: string) => `(${s})^2`
const INTRO = 'Descompuneți în factori:'

/** p. 62, ex. 1 */
export function fcNumeric(rng: Rng): Made {
  const kinds: (() => Item)[] = [
    () => { const a = int(rng, 12, 88), b = int(rng, 11, 89), s = pick(rng, [100, 200, 1000]), c = s - b; return { t: `${a} \\cdot ${b} + ${c} \\cdot ${a}`, s: `${a} \\cdot (${b} + ${c}) = ${a} \\cdot ${s} = ${a * s}`, ok: a * b + c * a === a * s } },
    () => { const a = int(rng, 12, 88), b = int(rng, 11, 89), c = b + pick(rng, [100, 1000]); return { t: `${a} \\cdot ${b} - ${a} \\cdot ${c}`, s: `${a} \\cdot (${b} - ${c}) = ${a} \\cdot (-${c - b}) = -${a * (c - b)}`, ok: a * b - a * c === -a * (c - b) } },
    () => { const n = int(rng, 23, 99), d = pick(rng, [1, -1]); return { t: `${n}^2 - ${n - d} \\cdot ${n}`, s: `${n} \\cdot (${n} - ${n - d}) = ${n * d}`, ok: n * n - (n - d) * n === n * d } },
    () => { const n = int(rng, 23, 99); return { t: `${n}^2 - ${n - 1} \\cdot ${n} - ${n - 1}`, s: `${n} \\cdot (${n} - ${n - 1}) - ${n - 1} = ${n} - ${n - 1} = 1`, ok: n * n - (n - 1) * n - (n - 1) === 1 } },
    () => { const n = int(rng, 23, 99); return { t: `${n}^3 - ${n - 1} \\cdot ${n}^2 - ${n} \\cdot ${n + 1}`, s: `${n}^2 \\cdot (${n} - ${n - 1}) - ${n} \\cdot ${n + 1} = ${n} \\cdot (${n} - ${n + 1}) = -${n}`, ok: n ** 3 - (n - 1) * n * n - n * (n + 1) === -n } },
  ]
  return build('Folosind factorul comun, calculați:', shuffle(rng, kinds).slice(0, 3).map((f) => f()))
}

/** p. 62–63, ex. 2, 3, 5 */
export function fcCommon(rng: Rng): Made {
  const oneVar = (): Item => {
    for (;;) {
      const g = pick(rng, [-9, -4, 3, 5, 7, 11, 13, 20]), e = int(rng, 1, 3), a = int(rng, 1, 5), b = nonZero(rng, -5, 5), c = nonZero(rng, -5, 5)
      if (gcd(gcd(a, b), c) !== 1) continue
      const t = poly([[g * a, pw('x', e + 2)], [g * b, pw('x', e + 1)], [g * c, pw('x', e)]])
      const res = `${g}${pw('x', e)}(${X([a, b, c])})`
      return { t, s: `${t} = ${res}`, ok: eq3((x) => g * a * x ** (e + 2) + g * b * x ** (e + 1) + g * c * x ** e, (x) => g * x ** e * (a * x * x + b * x + c)) }
    }
  }
  const twoVar = (): Item => {
    for (;;) {
      const g = int(rng, 2, 15), a = int(rng, 1, 5), b = nonZero(rng, -5, 5)
      if (gcd(a, b) !== 1) continue
      const t = poly([[g * a, 'a^2b^2'], [g * b, 'a^3b']])
      return { t, s: `${t} = ${g}a^2b(${poly([[a, 'b'], [b, 'a']])})`, ok: eq3((x, y) => g * a * x * x * y * y + g * b * x ** 3 * y, (x, y) => g * x * x * y * (a * y + b * x)) }
    }
  }
  const radical = (): Item => {
    const p = pick(rng, [2, 3, 5, 7]), k = int(rng, 2, 5), j = pick(rng, [2, 3]), s = pick(rng, [1, -1])
    const t = `${k * j}${rt(p)}x ${s < 0 ? '-' : '+'} ${cf(k)}${rt(p)}xy`
    const res = `${cf(k)}${rt(p)}x(${j} ${s < 0 ? '-' : '+'} y)`
    return { t, s: `${t} = ${res}`, ok: eq3((x, y) => k * j * Math.sqrt(p) * x + s * k * Math.sqrt(p) * x * y, (x, y) => k * Math.sqrt(p) * x * (j + s * y)) }
  }
  return build('Scoateți factor comun:', [oneVar(), twoVar(), radical()])
}

/** p. 63, ex. 7 */
export function fcBracketPowers(rng: Rng): Made {
  const simple = (): Item => {
    const k = int(rng, 2, 15), s = pick(rng, [1, -1]), u = pick(rng, ['a + b', 'm + n', 'x + y'])
    const l = u === 'x + y' ? 't' : 'x'
    const t = `${k}(${u}) ${s < 0 ? '-' : '+'} ${l}(${u})`
    return { t, s: `${t} = (${u})(${k} ${s < 0 ? '-' : '+'} ${l})`, ok: true }
  }
  const power = (): Item => {
    const k = int(rng, 2, 7), n = nonZero(rng, -6, 6), e = int(rng, 2, 3)
    const u = X([k, n], 'm')
    const t = `${k}m(${u})^${e} - (${u})^${e}`
    return { t, s: n === -1 ? `(${u})^${e}(${u}) = (${u})^${e + 1}` : `(${u})^${e}(${k}m - 1)`, ok: eq3((m) => k * m * (k * m + n) ** e - (k * m + n) ** e, (m) => ((k * m + n) ** e) * (k * m - 1)) }
  }
  const letters = (): Item => {
    const k = int(rng, 1, 6), j = int(rng, 1, 6)
    const u = `x^2 + ${cf(k)}y^2`
    const t = `${cf(j)}a^2(${u}) + b^2(${u})`
    return { t, s: `${t} = (${u})(${cf(j)}a^2 + b^2)`, ok: true }
  }
  return build('Scoateți factor comun:', [simple(), power(), letters()])
}

/** p. 63, ex. 8 */
export function fcBracketProducts(rng: Rng): Made {
  const chainOne = (): Item => {
    const [a, b, c] = shuffle(rng, [1, 2, 3, 4, 5, 6, 7]).slice(0, 3)
    const s = a + c, g = s % 2 === 0 ? 2 : 1
    const res = g === 2 ? (s / 2 === b ? `2(x + ${b})^2` : `2(x + ${b})(x + ${s / 2})`) : `(x + ${b})(2x + ${s})`
    const t = `(x + ${a})(x + ${b}) + (x + ${b})(x + ${c})`
    return { t, s: `(x + ${b})(x + ${a} + x + ${c}) = ${res}`, ok: eq3((x) => (x + a) * (x + b) + (x + b) * (x + c), (x) => (x + b) * (2 * x + s)) }
  }
  const square = (): Item => {
    for (;;) {
      const a = int(rng, 2, 5), b = nonZero(rng, -7, 7), k = int(rng, 2, 9)
      if (a === k || gcd(a, b) !== 1) continue
      const u = X([a, b]), c = a - k, g = gcd(c, b) * (c < 0 ? -1 : 1)
      const inner = X([c / g, b / g])
      const t = `(${u})^2 - ${k}x(${u})`
      return { t, s: chain(`(${u})(${u} - ${k}x)`, `(${u})(${X([c, b])})`, `${cf(g)}(${u})(${inner})`), ok: eq3((x) => (a * x + b) ** 2 - k * x * (a * x + b), (x) => g * (a * x + b) * ((c / g) * x + b / g)) }
    }
  }
  const factor = (): Item => {
    const k = int(rng, 2, 9), n = int(rng, 1, 9), j = int(rng, 2, 5)
    const u = `${k}x^2 + ${n}`
    const t = `x(${u}) + ${j}x(${n} + ${k}x^2)`
    return { t, s: `(${u})(x + ${j}x) = ${j + 1}x(${u})`, ok: eq3((x) => x * (k * x * x + n) + j * x * (n + k * x * x), (x) => (j + 1) * x * (k * x * x + n)) }
  }
  return build(INTRO, [chainOne(), square(), factor()])
}

/** p. 63, ex. 9 */
export function fcCommonHard(rng: Rng): Made {
  const radical = (): Item => {
    const k = int(rng, 2, 12), p = pick(rng, [2, 3, 5, 7]), n = int(rng, 1, 9)
    const t = `${k}(m^2 + ${n}) - a${rt(p)}(m^2 + ${n})`
    return { t, s: `(m^2 + ${n})(${k} - a${rt(p)})`, ok: true }
  }
  const hidden = (): Item => {
    const k = int(rng, 2, 16)
    const sq = Math.sqrt(k)
    const res = Number.isInteger(sq) ? `(a - x)(${sq} - a)(${sq} + a)` : `(a - x)(${k} - a^2)`
    const t = `${k}(a - x) + a^2x - a^3`
    return { t, s: chain(`${k}(a - x) - a^2(a - x)`, `(a - x)(${k} - a^2)`, res), ok: eq3((a, x) => k * (a - x) + a * a * x - a ** 3, (a, x) => (a - x) * (k - a * a)) }
  }
  const signs = (): Item => {
    const k = int(rng, 2, 9)
    const u = `1 - ${k}y`
    const t = `(${u})^2 - 1 + ${k}y`
    return { t, s: chain(`(${u})^2 - (${u})`, `(${u})(1 - ${k}y - 1)`, `-${k}y(${u})`), ok: eq3((y) => (1 - k * y) ** 2 - 1 + k * y, (y) => -k * y * (1 - k * y)) }
  }
  const three = (): Item => {
    const k = int(rng, 2, 9), p = pick(rng, [2, 3, 5, 7])
    const t = `${k}${rt(p)}(a + b + c) - a^2(a + b + c) + x(a + b + c)`
    return { t, s: `(a + b + c)(${k}${rt(p)} - a^2 + x)`, ok: true }
  }
  return build(INTRO, [radical(), hidden(), signs(), three()])
}

/** p. 62, ex. 4 */
export function fcKnown(rng: Rng): Made {
  const n = int(rng, 4, 40), p = pick(rng, [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 101, 103, 107]), m = int(rng, 2, 60)
  const E = 'ab + bc + ca'
  return build(`Se consideră numerele naturale $a$, $b$ și $c$. Calculați $E = ${E}$, știind că:`, [
    { t: `b = ${n}, \\ ac = 1`, s: `ac = 1 \\Rightarrow a = c = 1, \\quad E = ${n} + ${n} + 1 = ${2 * n + 1}`, ok: 1 * n + n * 1 + 1 === 2 * n + 1 },
    { t: `c = ${p}, \\ ab = ${p}`, s: `\\{a; b\\} = \\{1; ${p}\\} \\Rightarrow a + b = ${p + 1}, \\quad E = ab + c(a + b) = ${p} + ${p} \\cdot ${p + 1} = ${p * (p + 2)}`, ok: p + p * p + p === p * (p + 2) },
    { t: `a = ${m}, \\ b + c = 1`, s: `\\{b; c\\} = \\{0; 1\\} \\Rightarrow bc = 0, \\quad E = a(b + c) + bc = ${m}`, ok: m * 1 + 0 === m },
  ])
}

/** p. 63–64, ex. 14 */
export function fcBinomSquare(rng: Rng): Made {
  const item = (_: Rng, i: number): Item => {
    for (;;) {
      const a = int(rng, 1, 11), b = int(rng, 1, 11), s = pick(rng, [1, -1])
      if (gcd(a, b) > 1) continue
      const op = s < 0 ? '-' : '+'
      const [u, v] = i === 0 ? ['x', ''] : i === 1 ? ['x', 'y'] : ['x^2', 'y']
      const u2 = i === 2 ? 'x^4' : 'x^2', v2 = v ? 'y^2' : ''
      const t = poly([[a * a, u2], [2 * s * a * b, u + v], [b * b, v2]])
      const res = sqr(`${mono(a, u)} ${op} ${v ? mono(b, v) : b}`)
      const k = i === 2 ? 2 : 1
      return { t, s: `${t} = ${res}`, ok: eq3((x, y) => a * a * x ** (2 * k) + 2 * s * a * b * x ** k * (v ? y : 1) + b * b * (v ? y * y : 1), (x, y) => (a * x ** k + s * b * (v ? y : 1)) ** 2) }
    }
  }
  return build(INTRO, many(rng, 3, item))
}

/** p. 64, ex. 15 */
export function fcRadicalSquare(rng: Rng): Made {
  const [p, r] = two(rng, [2, 3, 5, 6, 7, 11]), s = pick(rng, [1, -1]), k = int(rng, 2, 5)
  const op = s < 0 ? '-' : '+'
  const m = (x: number) => `${s < 0 ? '-' : '+'} ${x}`
  return build(INTRO, [
    { t: `x^2 ${m(2)}x${rt(p)} + ${p}`, s: `(x ${op} ${rt(p)})^2`, ok: eq3((x) => x * x + 2 * s * x * Math.sqrt(p) + p, (x) => (x + s * Math.sqrt(p)) ** 2) },
    { t: `${r} ${m(2)}${rt(p * r)}x + ${p}x^2`, s: `(${rt(r)} ${op} ${rt(p)}x)^2`, ok: eq3((x) => r + 2 * s * Math.sqrt(p * r) * x + p * x * x, (x) => (Math.sqrt(r) + s * Math.sqrt(p) * x) ** 2) },
    { t: `${k * k * r}x^2 ${m(2 * k)}x${rt(r)} + 1`, s: `(${k}x${rt(r)} ${op} 1)^2`, ok: eq3((x) => k * k * r * x * x + 2 * s * k * x * Math.sqrt(r) + 1, (x) => (k * x * Math.sqrt(r) + s) ** 2) },
  ])
}

/** p. 64, ex. 16 */
export function fcTwoSquares(rng: Rng): Made {
  const whole = (): Item => {
    for (;;) {
      const a = int(rng, 1, 5), c = int(rng, 1, 5), b = nonZero(rng, -7, 7), d = nonZero(rng, -7, 7)
      if (gcd(a, b) > 1 || gcd(c, d) > 1) continue
      const t = poly([[a * a, 'x^2'], [2 * a * b, 'x'], [c * c, 'y^2'], [2 * c * d, 'y'], [b * b + d * d, '']])
      return { t, s: `(${poly([[a * a, 'x^2'], [2 * a * b, 'x'], [b * b, '']])}) + (${poly([[c * c, 'y^2'], [2 * c * d, 'y'], [d * d, '']])}) = (${X([a, b])})^2 + (${X([c, d], 'y')})^2`, ok: eq3((x, y) => a * a * x * x + 2 * a * b * x + c * c * y * y + 2 * c * d * y + b * b + d * d, (x, y) => (a * x + b) ** 2 + (c * y + d) ** 2) }
    }
  }
  const half = (): Item => {
    const a = pick(rng, [1, 3, 5, 7]), p = pick(rng, [3, 5, 7, 11])
    const [nn, nd] = reduce(a * a + p, 4)
    const t = `x^2 + ${cf(a)}x + y^2 - ${rt(p)}y + ${q(nn, nd)}`
    return { t, s: `\\left(x + ${q(a, 2)}\\right)^2 + \\left(y - ${surd(1, 2, p)}\\right)^2`, ok: eq3((x, y) => x * x + a * x + y * y - Math.sqrt(p) * y + nn / nd, (x, y) => (x + a / 2) ** 2 + (y - Math.sqrt(p) / 2) ** 2) }
  }
  return build('Scrieți următoarele expresii ca sumă de două pătrate:', [whole(), half()])
}

/** p. 64, ex. 17, 18 */
export function fcSquareBracket(rng: Rng): Made {
  const first = (): Item => {
    const k = int(rng, 2, 9)
    const t = `(x^2 + x)^2 + 2 \\cdot (x^2 + x) \\cdot ${k} + ${k}^2`
    return { t, s: `(x^2 + x + ${k})^2`, ok: eq3((x) => (x * x + x) ** 2 + 2 * (x * x + x) * k + k * k, (x) => (x * x + x + k) ** 2) }
  }
  const second = (): Item => {
    const a = int(rng, 2, 7), k = int(rng, 1, 6), s = pick(rng, [1, -1])
    const op = s < 0 ? '-' : '+'
    const t = `${a * a}a^2 ${op} ${2 * a}a(1 + ${cf(k)}x) + (1 + ${cf(k)}x)^2`
    return { t, s: chain(`(${a}a ${op} (1 + ${cf(k)}x))^2`, `(${a}a ${op} 1 ${op} ${cf(k)}x)^2`), ok: eq3((u, x) => a * a * u * u + 2 * s * a * u * (1 + k * x) + (1 + k * x) ** 2, (u, x) => (a * u + s * (1 + k * x)) ** 2) }
  }
  const third = (): Item => {
    const k = int(rng, 2, 6), s = pick(rng, [1, -1]), op = s < 0 ? '-' : '+'
    const t = `(x + y)^2 ${op} ${2 * k}(x + y)(x - y) + ${k * k}(x - y)^2`
    const [p, r] = [1 + s * k, 1 - s * k]
    const g = gcd(p, r) * (p < 0 ? -1 : 1)
    const inner = poly([[p / g, 'x'], [r / g, 'y']])
    const res = `${g * g === 1 ? '' : g * g}(${inner})^2`
    return { t, s: chain(`(x + y ${op} ${k}(x - y))^2`, `(${poly([[p, 'x'], [r, 'y']])})^2`, res), ok: eq3((x, y) => (x + y) ** 2 + 2 * s * k * (x + y) * (x - y) + k * k * (x - y) ** 2, (x, y) => g * g * ((p / g) * x + (r / g) * y) ** 2) }
  }
  return build(INTRO, [first(), second(), third()])
}

/** p. 64, ex. 19 */
export function fcDiffSquares(rng: Rng): Made {
  const whole = (): Item => {
    for (;;) {
      const a = int(rng, 2, 13), b = int(rng, 1, 11), e = int(rng, 1, 2)
      if (gcd(a, b) > 1) continue
      const t = `${a * a}${pw('x', 2 * e)} - ${mono(b * b, 'y^2')}`
      return { t, s: `(${a}${pw('x', e)} - ${mono(b, 'y')})(${a}${pw('x', e)} + ${mono(b, 'y')})`, ok: eq3((x, y) => a * a * x ** (2 * e) - b * b * y * y, (x, y) => (a * x ** e - b * y) * (a * x ** e + b * y)) }
    }
  }
  const fractions = (): Item => {
    for (;;) {
      const [a, b] = [int(rng, 2, 13), int(rng, 2, 11)], c = int(rng, 1, 9), d = pick(rng, [5, 10, 3, 7])
      if (gcd(a, b) > 1 || gcd(c, d) > 1) continue
      const t = `${fr(a * a, b * b)}x^2 - ${fr(c * c, d * d)}y^8`
      return { t, s: `\\left(${fr(a, b)}x - ${fr(c, d)}y^4\\right)\\left(${fr(a, b)}x + ${fr(c, d)}y^4\\right)`, ok: eq3((x, y) => ((a * a) / (b * b)) * x * x - ((c * c) / (d * d)) * y ** 8, (x, y) => ((a / b) * x - (c / d) * y ** 4) * ((a / b) * x + (c / d) * y ** 4)) }
    }
  }
  const radical = (): Item => {
    const [p, r] = two(rng, [2, 3, 5, 6, 7, 11, 13])
    return { t: `${p}x^2 - ${r}`, s: `(x${rt(p)})^2 - (${rt(r)})^2 = (x${rt(p)} - ${rt(r)})(x${rt(p)} + ${rt(r)})`, ok: eq3((x) => p * x * x - r, (x) => (x * Math.sqrt(p) - Math.sqrt(r)) * (x * Math.sqrt(p) + Math.sqrt(r))) }
  }
  return build(INTRO, [whole(), fractions(), radical()])
}

/** p. 66, ex. 36 */
export function fcValue(rng: Rng): Made {
  const s = int(rng, 3, 15), d = int(rng, 3, 15), a = int(rng, 2, 12), b = int(rng, 2, 9), t = int(rng, 4, 15), k = int(rng, 2, 5)
  return build('Calculați valoarea expresiei:', [
    { t: `$a^2 + b^2 + 2(ab + a + b)$, știind că $a + b = ${s}$`, s: `(a + b)^2 + 2(a + b) = ${s * s} + ${2 * s} = ${s * s + 2 * s}`, ok: true },
    { t: `$a^2 + b^2 - 2(ab + a - b)$, știind că $a - b = ${d}$`, s: `(a - b)^2 - 2(a - b) = ${d * d} - ${2 * d} = ${d * d - 2 * d}`, ok: true },
    { t: `$a - b$, știind că $a + b = ${a}$ și $a^2 - b^2 = ${a * b}$`, s: `(a - b)(a + b) = ${a * b} \\Rightarrow a - b = ${a * b} : ${a} = ${b}`, ok: (((a + b) / 2) ** 2 - ((a - b) / 2) ** 2) === a * b },
    { t: `$a^2 + b^2 + c^2 + 2(ab + ac + bc) - ${k}(a + b + c)$, știind că $a + b + c = ${t}$`, s: `(a + b + c)^2 - ${k}(a + b + c) = ${t * t} - ${k * t} = ${t * t - k * t}`, ok: true },
  ])
}

/** p. 66, ex. 37 */
export function fcCommonSquares(rng: Rng): Made {
  const diff = (): Item => {
    const a = int(rng, 1, 3), b = int(rng, 1, 9), k = pick(rng, [1, 1, 2, 3, 5])
    if (gcd(a, b) > 1) return diff()
    const t = poly([[k * a * a, 'x^3'], [-k * b * b, 'x']])
    return { t, s: `${cf(k)}x(${poly([[a * a, 'x^2'], [-b * b, '']])}) = ${cf(k)}x(${X([a, -b])})(${X([a, b])})`, ok: eq3((x) => k * a * a * x ** 3 - k * b * b * x, (x) => k * x * (a * x - b) * (a * x + b)) }
  }
  const square = (): Item => {
    const b = nonZero(rng, -9, 9)
    const t = X([1, 2 * b, b * b, 0])
    return { t, s: `x(${X([1, 2 * b, b * b])}) = x(${X([1, b])})^2`, ok: eq3((x) => x ** 3 + 2 * b * x * x + b * b * x, (x) => x * (x + b) ** 2) }
  }
  const cubes = (): Item => {
    const n = nonZero(rng, -5, 5), c = n ** 3
    const t = X([1, 0, 0, c, 0])
    return { t, s: `x(x^3${sgn(c)}) = x(${X([1, n])})(${X([1, -n, n * n])})`, ok: eq3((x) => x ** 4 + c * x, (x) => x * (x + n) * (x * x - n * x + n * n)) }
  }
  const radical = (): Item => {
    const k = int(rng, 2, 7), p = pick(rng, [2, 3, 5, 7, 11])
    const t = poly([[k, 'x^3'], [-k * p, 'x']])
    return { t, s: `${k}x(x^2 - ${p}) = ${k}x(x - ${rt(p)})(x + ${rt(p)})`, ok: eq3((x) => k * x ** 3 - k * p * x, (x) => k * x * (x - Math.sqrt(p)) * (x + Math.sqrt(p))) }
  }
  return build(INTRO, shuffle(rng, [diff, square, cubes, radical]).slice(0, 3).map((f) => f()))
}

/** p. 66, ex. 39 */
export function fcGrouping(rng: Rng): Made {
  const first = (): Item => {
    for (;;) {
      const a = int(rng, 2, 9), k = nonZero(rng, -9, 9), m = int(rng, 2, 5)
      if (gcd(a, m) > 1) continue
      const t = `${poly([[a * m, 'x^2'], [-a, 'xy']])} ${k < 0 ? '-' : '+'} ${cf(Math.abs(k))}(${poly([[m, 'x'], [-1, 'y']])})`
      const u = poly([[m, 'x'], [-1, 'y']])
      return { t, s: `${a}x(${u}) ${k < 0 ? '-' : '+'} ${cf(Math.abs(k))}(${u}) = (${u})(${X([a, k])})`, ok: eq3((x, y) => a * m * x * x - a * x * y + k * (m * x - y), (x, y) => (m * x - y) * (a * x + k)) }
    }
  }
  const second = (): Item => {
    for (;;) {
      const a = int(rng, 2, 7), b = int(rng, 2, 7), c = int(rng, 2, 5), d = int(rng, 1, 3)
      if (gcd(a, b) > 1 || gcd(c, d) > 1) continue
      const t = poly([[c * a, 'mx'], [-d * a, 'my^2'], [c * b, 'nx'], [-d * b, 'ny^2']])
      const u = poly([[c, 'x'], [-d, 'y^2']])
      return { t, s: `${a}m(${u}) + ${b}n(${u}) = (${u})(${poly([[a, 'm'], [b, 'n']])})`, ok: eq3((x, y, m) => c * a * m * x - d * a * m * y * y + c * b * 2 * x - d * b * 2 * y * y, (x, y, m) => (c * x - d * y * y) * (a * m + b * 2)) }
    }
  }
  const third = (): Item => {
    const k = int(rng, 2, 12)
    const t = `a^2 + b^2 + ${k}a^2x + ${k}b^2x`
    return { t, s: `(a^2 + b^2) + ${k}x(a^2 + b^2) = (a^2 + b^2)(${k}x + 1)`, ok: eq3((a, b, x) => a * a + b * b + k * a * a * x + k * b * b * x, (a, b, x) => (a * a + b * b) * (k * x + 1)) }
  }
  return build('Descompuneți în factori, grupând convenabil termenii:', [first(), second(), third()])
}

/** p. 66–67, ex. 40, 42–44 */
export function fcCompleteSquare(rng: Rng): Made {
  const unit = (): Item => {
    for (;;) {
      const h = nonZero(rng, -12, 12), d = int(rng, 1, 9), r = h - d, s = h + d
      if (r === 0 || s === 0) continue
      const t = X([1, 2 * h, h * h - d * d])
      return { t, s: `(x${sgn(h)})^2 - ${d}^2 = (x${sgn(r)})(x${sgn(s)})`, ok: eq3((x) => x * x + 2 * h * x + h * h - d * d, (x) => (x + r) * (x + s)) }
    }
  }
  const lead = (): Item => {
    for (;;) {
      const a = int(rng, 2, 5), h = nonZero(rng, -7, 7), d = int(rng, 2, 9)
      if (gcd(a, h - d) > 1 || gcd(a, h + d) > 1 || h === d || h === -d) continue
      const t = X([a * a, 2 * a * h, h * h - d * d])
      return { t, s: `(${X([a, h])})^2 - ${d}^2 = (${X([a, h - d])})(${X([a, h + d])})`, ok: eq3((x) => a * a * x * x + 2 * a * h * x + h * h - d * d, (x) => (a * x + h - d) * (a * x + h + d)) }
    }
  }
  return build('Scrieți expresiile ca diferențe de pătrate și apoi descompuneți în factori:', [unit(), unit(), lead()].filter((it, i, l) => l.findIndex((o) => o.t === it.t) === i))
}

/** p. 67, ex. 40–44, an odd coefficient of x: the square is completed with halves */
export function fcCompleteSquareOdd(rng: Rng): Made {
  const one = (): Item => {
    for (;;) {
      const r = nonZero(rng, -12, 12), v = nonZero(rng, -12, 12)
      if ((r + v) % 2 === 0) continue
      const [a, b] = [Math.min(r, v), Math.max(r, v)], p = a + b, d = b - a
      const half = `x ${p < 0 ? '-' : '+'} ${fr(Math.abs(p), 2)}`
      return {
        t: X([1, p, a * b]),
        s: `\\left(${half}\\right)^2 - \\left(${fr(d, 2)}\\right)^2 = \\left(${half} - ${fr(d, 2)}\\right)\\left(${half} + ${fr(d, 2)}\\right) = (x${sgn(a)})(x${sgn(b)})`,
        ok: eq3((x) => x * x + p * x + a * b, (x) => (x + p / 2) ** 2 - (d / 2) ** 2) && eq3((x) => x * x + p * x + a * b, (x) => (x + a) * (x + b)),
      }
    }
  }
  return build('Scrieți expresiile ca diferențe de pătrate și apoi descompuneți în factori:', [one(), one(), one()].filter((it, i, l) => l.findIndex((o) => o.t === it.t) === i))
}

/** p. 67, ex. 45 */
export function fcLiteral(rng: Rng): Made {
  const k = int(rng, 2, 15), m = int(rng, 2, 15), p = pick(rng, [2, 3, 5, 7, 11]), n = int(rng, 2, 12)
  return build(INTRO, [
    { t: `x^2 - x(${k} + m) + ${k}m`, s: `x(x - ${k}) - m(x - ${k}) = (x - ${k})(x - m)`, ok: eq3((x, q0) => x * x - x * (k + q0) + k * q0, (x, q0) => (x - k) * (x - q0)) },
    { t: `x^2 + (${m} + ${rt(p)})x + ${m}${rt(p)}`, s: `x(x + ${m}) + ${rt(p)}(x + ${m}) = (x + ${m})(x + ${rt(p)})`, ok: eq3((x) => x * x + (m + Math.sqrt(p)) * x + m * Math.sqrt(p), (x) => (x + m) * (x + Math.sqrt(p))) },
    { t: `x^2 + x(a - ${n}) - ${n}a`, s: `x(x - ${n}) + a(x - ${n}) = (x - ${n})(x + a)`, ok: eq3((x, a) => x * x + x * (a - n) - n * a, (x, a) => (x - n) * (x + a)) },
  ])
}

/** p. 67, ex. 47 */
export function fcSophie(rng: Rng): Made {
  const sophie = (): Item => {
    const k = int(rng, 1, 5), e = int(rng, 1, 2), c = 4 * k ** 4
    const [u, U] = e === 1 ? ['a^2', 'a^4'] : ['a^4', 'a^8']
    const t = `${U} + ${c}b^4`
    const v = e === 1 ? 'a' : 'a^2'
    return { t, s: `(${u} + ${2 * k * k}b^2)^2 - (${2 * k}${v}b)^2 = (${u} + ${2 * k * k}b^2 - ${2 * k}${v}b)(${u} + ${2 * k * k}b^2 + ${2 * k}${v}b)`, ok: eq3((a, b) => a ** (4 * e) + c * b ** 4, (a, b) => (a ** (2 * e) + 2 * k * k * b * b - 2 * k * a ** e * b) * (a ** (2 * e) + 2 * k * k * b * b + 2 * k * a ** e * b)) }
  }
  const middle = (): Item => {
    const k = int(rng, 1, 7), K = k * k
    const t = `a^4 + ${cf(K)}a^2b^2 + ${cf(K * K)}b^4`
    return { t, s: `(a^2 + ${cf(K)}b^2)^2 - (${cf(k)}ab)^2 = (a^2 - ${cf(k)}ab + ${cf(K)}b^2)(a^2 + ${cf(k)}ab + ${cf(K)}b^2)`, ok: eq3((a, b) => a ** 4 + K * a * a * b * b + K * K * b ** 4, (a, b) => (a * a - k * a * b + K * b * b) * (a * a + k * a * b + K * b * b)) }
  }
  const radical = (): Item => {
    const k = int(rng, 1, 7), K = k * k
    const t = `a^4 + ${cf(K * K)}b^4`
    const mid = surd(k, 1, 2)
    return { t, s: `(a^2 + ${cf(K)}b^2)^2 - (${mid}ab)^2 = (a^2 + ${cf(K)}b^2 - ${mid}ab)(a^2 + ${cf(K)}b^2 + ${mid}ab)`, ok: eq3((a, b) => a ** 4 + K * K * b ** 4, (a, b) => (a * a + K * b * b - k * Math.SQRT2 * a * b) * (a * a + K * b * b + k * Math.SQRT2 * a * b)) }
  }
  return build('Scrieți expresiile ca diferențe de pătrate și apoi descompuneți în factori:', [sophie(), middle(), radical()])
}

/** p. 64, ex. 20 */
export function fcQuick(rng: Rng): Made {
  const whole = (): Item => {
    const b = int(rng, 11, 99), s = pick(rng, [100, 200, 300, 400]), a = b + s
    return { t: `${a}^2 - ${b}^2`, s: `(${a} - ${b})(${a} + ${b}) = ${s} \\cdot ${a + b} = ${s * (a + b)}`, ok: a * a - b * b === s * (a + b) }
  }
  const dec = (): Item => {
    const b = int(rng, 0, 9), d = int(rng, 1, 12), a = b + d
    const D = (n: number) => `${n}{,}5`
    return { t: `${D(a)}^2 - ${D(b)}^2`, s: `(${D(a)} - ${D(b)})(${D(a)} + ${D(b)}) = ${d} \\cdot ${a + b + 1} = ${d * (a + b + 1)}`, ok: near((a + 0.5) ** 2 - (b + 0.5) ** 2, d * (a + b + 1)) }
  }
  return build('Calculați rapid:', [whole(), whole(), dec()])
}

/** p. 64, ex. 21 */
export function fcValueXY(rng: Rng): Made {
  const a = int(rng, 2, 15), b = int(rng, 2, 25), c = int(rng, 2, 12), d = int(rng, 2, 9)
  return build('Determinați valoarea expresiei:', [
    { t: `$x^2 - y^2$, știind că $x - y = ${a}$ și $x + y = ${b}$`, s: `x^2 - y^2 = (x - y)(x + y) = ${a} \\cdot ${b} = ${a * b}`, ok: ((a + b) / 2) ** 2 - ((b - a) / 2) ** 2 === a * b },
    { t: `$x + y$, știind că $x^2 - y^2 = ${c * d}$ și $x - y = ${c}$`, s: `x + y = (x^2 - y^2) : (x - y) = ${c * d} : ${c} = ${d}`, ok: ((c + d) / 2) ** 2 - ((d - c) / 2) ** 2 === c * d },
  ])
}

/** p. 64, ex. 22 */
export function fcThreeFactors(rng: Rng): Made {
  const fourth = (): Item => {
    for (;;) {
      const a = int(rng, 1, 4), b = int(rng, 1, 5)
      if (gcd(a, b) > 1) continue
      const t = `${mono(a ** 4, 'x^4')} - ${mono(b ** 4, 'y^4')}`
      return { t, s: `(${mono(a * a, 'x^2')} + ${mono(b * b, 'y^2')})(${mono(a, 'x')} - ${mono(b, 'y')})(${mono(a, 'x')} + ${mono(b, 'y')})`, ok: eq3((x, y) => (a * x) ** 4 - (b * y) ** 4, (x, y) => ((a * x) ** 2 + (b * y) ** 2) * (a * x - b * y) * (a * x + b * y)) }
    }
  }
  const radical = (): Item => {
    const a = int(rng, 2, 9), p = pick(rng, [2, 3, 5, 7, 11])
    if (a % p === 0) return radical()
    const t = `${a * a}x^4 - ${p * p}`
    return { t, s: `(${a}x^2 + ${p})(${a}x^2 - ${p}) = (${a}x^2 + ${p})(x${rt(a)} - ${rt(p)})(x${rt(a)} + ${rt(p)})`.replace(/x\\sqrt\{4\}/g, '2x').replace(/x\\sqrt\{9\}/g, '3x').replace(/x\\sqrt\{8\}/g, '2x\\sqrt{2}'), ok: eq3((x) => a * a * x ** 4 - p * p, (x) => (a * x * x + p) * (x * Math.sqrt(a) - Math.sqrt(p)) * (x * Math.sqrt(a) + Math.sqrt(p))) }
  }
  const biquadratic = (): Item => {
    const a = int(rng, 1, 5)
    const p = pick(rng, [2, 3, 5, 6, 7, 10])
    const t = X([1, 0, -(a * a + p), 0, a * a * p])
    return { t, s: `(x^2 - ${a * a})(x^2 - ${p}) = (x - ${a})(x + ${a})(x - ${rt(p)})(x + ${rt(p)})`, ok: eq3((x) => x ** 4 - (a * a + p) * x * x + a * a * p, (x) => (x - a) * (x + a) * (x - Math.sqrt(p)) * (x + Math.sqrt(p))) }
  }
  return build('Descompuneți în produs de cel puțin trei factori:', [fourth(), radical(), biquadratic()])
}

/** p. 64, ex. 23 */
export function fcPrime(rng: Rng): Made {
  const b = int(rng, 21, 90), d = int(rng, 2, 60), a = b + d
  const k = pick(rng, [1, 2, 3, 5, 6, 8, 9, 11, 14, 15, 18, 20, 21, 23])
  const prime = 2 * k + 1
  return one(
    `a) Verificați dacă numărul $p = ${a}^2 - ${b}^2$ este prim. b) Determinați numerele naturale $n$ pentru care numărul $q = n^2 - ${k * k}$ este prim.`,
    lines(
      show(`\\text{a) } p = (${a} - ${b})(${a} + ${b}) = ${d} \\cdot ${a + b}`),
      `Ambii factori sunt mai mari decât $1$, deci $p$ nu este prim.`,
      show(`\\text{b) } q = (n - ${k})(n + ${k})`),
      `$q$ poate fi prim doar dacă $n - ${k} = 1$, adică $n = ${k + 1}$. Atunci $q = ${prime}$, număr prim. Soluția: $n = ${k + 1}$.`,
    ),
    a * a - b * b === d * (a + b) && (k + 1) ** 2 - k * k === prime && Array.from({ length: prime - 2 }, (_, i) => i + 2).every((x) => prime % x !== 0),
  )
}

/** p. 65, ex. 25 */
export function fcThreeSquare(rng: Rng): Made {
  const item = (_: Rng, i: number): Item => {
    for (;;) {
      const a = int(rng, 1, 7), b = int(rng, 1, 7), c = int(rng, 1, 9), s = i === 1 ? -1 : 1
      if (i === 0) {
        const t = poly([[a * a, 'x^2'], [1, 'y^2'], [b * b, 'z^2'], [2 * a, 'xy'], [2 * a * b, 'xz'], [2 * b, 'yz']])
        return { t, s: `(${poly([[a, 'x'], [1, 'y'], [b, 'z']])})^2`, ok: eq3((x, y, z) => a * a * x * x + y * y + b * b * z * z + 2 * a * x * y + 2 * a * b * x * z + 2 * b * y * z, (x, y, z) => (a * x + y + b * z) ** 2) }
      }
      const t = poly([[1, 'x^2'], [a * a, 'a^2'], [c * c, ''], [2 * s * a, 'ax'], [2 * c, 'x'], [2 * s * a * c, 'a']])
      return { t, s: `(x ${s < 0 ? '-' : '+'} ${cf(a)}a + ${c})^2`, ok: eq3((x, u) => x * x + a * a * u * u + c * c + 2 * s * a * u * x + 2 * c * x + 2 * s * a * c * u, (x, u) => (x + s * a * u + c) ** 2) }
    }
  }
  return build('Descompuneți în factori, folosind $(a + b + c)^2 = a^2 + b^2 + c^2 + 2ab + 2ac + 2bc$:', many(rng, 2, item))
}

const cube = (a: number, b: number): [number, number, number, number] => [a ** 3, 3 * a * a * b, 3 * a * b * b, b ** 3]

/** p. 65, ex. 26, 27 */
export function fcCube(rng: Rng): Made {
  const item = (_: Rng, i: number): Item => {
    for (;;) {
      const a = int(rng, 1, 5), b = nonZero(rng, -6, 6)
      if (gcd(a, b) > 1) continue
      const c = cube(a, b)
      if (i === 0) {
        const t = X(c)
        return { t, s: `(${X([a, b])})^3`, ok: eq3((x) => ((c[0] * x + c[1]) * x + c[2]) * x + c[3], (x) => (a * x + b) ** 3) }
      }
      const [u, v] = i === 1 ? ['x', 'y'] : ['x^2', 'y']
      const t = i === 1
        ? poly([[c[0], 'x^3'], [c[1], 'x^2y'], [c[2], 'xy^2'], [c[3], 'y^3']])
        : poly([[c[0], 'x^6'], [c[1], 'x^4y'], [c[2], 'x^2y^2'], [c[3], 'y^3']])
      const e = i === 1 ? 1 : 2
      return { t, s: `(${poly([[a, u], [b, v]])})^3`, ok: eq3((x, y) => c[0] * x ** (3 * e) + c[1] * x ** (2 * e) * y + c[2] * x ** e * y * y + c[3] * y ** 3, (x, y) => (a * x ** e + b * y) ** 3) }
    }
  }
  return build('Descompuneți în factori, folosind cubul unui binom:', many(rng, 3, item))
}

/** p. 65, ex. 28 b */
export function fcAlternating(rng: Rng): Made {
  const n = int(rng, 10, 100) * 2, sum0 = (n * (n + 1)) / 2
  let s = 0
  for (let k = 1; k <= n; k++) s += (k % 2 ? 1 : -1) * k * k
  return one(
    `Calculați: $S = 1^2 - 2^2 + 3^2 - 4^2 + \\ldots + ${n - 1}^2 - ${n}^2$.`,
    lines(
      'Grupăm termenii doi câte doi și folosim diferența de pătrate:',
      show(`(1^2 - 2^2) + (3^2 - 4^2) + \\ldots + (${n - 1}^2 - ${n}^2) = -(1 + 2) - (3 + 4) - \\ldots - (${n - 1} + ${n})`),
      show(`S = -${fr(`${n} \\cdot ${n + 1}`, 2)} = -${sum0}`),
    ),
    s === -sum0,
  )
}

/** p. 65, ex. 31 */
export function fcModulus(rng: Rng): Made {
  const k = int(rng, 2, 40), m = int(rng, 1, 3)
  const K = m === 1 ? k * k : m === 2 ? k : k * k + 2 * k
  const res = m === 2 ? surd(rootParts(k)[0], 1, rootParts(k)[1]) : m === 1 ? String(k) : surd(rootParts(K)[0], 1, rootParts(K)[1])
  const v = m === 1 ? k : Math.sqrt(K)
  return one(
    `Știind că $x^2 + y^2 + z^2 + 2(-${q(K, 2)} + xy + yz + zx) = 0$, calculați $|x + y + z|$.`,
    lines(show(`x^2 + y^2 + z^2 + 2xy + 2yz + 2zx = ${K}`), show(`(x + y + z)^2 = ${K} \\Rightarrow |x + y + z| = ${chain(`\\sqrt{${K}}`, res)}`)),
    near(v * v, K),
  )
}

/** p. 65, ex. 32 */
export function fcCubesSum(rng: Rng): Made {
  const item = (_: Rng, i: number): Item => {
    for (;;) {
      const a = int(rng, 1, 7), b = nonZero(rng, -9, 9)
      if (gcd(a, b) > 1) continue
      const y = i === 1
      const t = `${mono(a ** 3, 'x^3')} ${b < 0 ? '-' : '+'} ${y ? mono(Math.abs(b) ** 3, 'y^3') : Math.abs(b) ** 3}`
      const second = y ? poly([[a * a, 'x^2'], [-a * b, 'xy'], [b * b, 'y^2']]) : X([a * a, -a * b, b * b])
      const first = y ? poly([[a, 'x'], [b, 'y']]) : X([a, b])
      return { t, s: `(${first})(${second})`, ok: eq3((x, v) => (a * x) ** 3 + (b * (y ? v : 1)) ** 3, (x, v) => (a * x + b * (y ? v : 1)) * (a * a * x * x - a * b * x * (y ? v : 1) + b * b * (y ? v * v : 1))) }
    }
  }
  const sixth = (): Item => {
    const k = int(rng, 1, 4), s = pick(rng, [1, -1]), K = k * k
    const t = `m^6 ${s < 0 ? '-' : '+'} ${mono(k ** 6, 'n^6')}`
    const res = s > 0
      ? `(m^2 + ${cf(K)}n^2)(m^4 - ${cf(K)}m^2n^2 + ${cf(K * K)}n^4)`
      : `(m - ${cf(k)}n)(m + ${cf(k)}n)(m^2 + ${cf(k)}mn + ${cf(K)}n^2)(m^2 - ${cf(k)}mn + ${cf(K)}n^2)`
    const g: F3 = s > 0
      ? (m, n) => (m * m + K * n * n) * (m ** 4 - K * m * m * n * n + K * K * n ** 4)
      : (m, n) => (m - k * n) * (m + k * n) * (m * m + k * m * n + K * n * n) * (m * m - k * m * n + K * n * n)
    return { t, s: res, ok: eq3((m, n) => m ** 6 + s * k ** 6 * n ** 6, g) }
  }
  return build('Descompuneți în factori, folosind suma sau diferența de cuburi:', [item(rng, 0), item(rng, 1), sixth()])
}

/** p. 65, ex. 33; p. 66, ex. 34 */
export function fcCubeFractions(rng: Rng): Made {
  const first = (): Item => {
    for (;;) {
      const a = int(rng, 2, 9), b = int(rng, 2, 9)
      if (gcd(a, b) > 1) continue
      const t = `1 + ${q(3 * a, b)}x + ${q(3 * a * a, b * b)}x^2 + ${q(a ** 3, b ** 3)}x^3`
      return { t, s: `\\left(1 + ${q(a, b)}x\\right)^3`, ok: eq3((x) => 1 + ((3 * a) / b) * x + ((3 * a * a) / b / b) * x * x + (a / b) ** 3 * x ** 3, (x) => (1 + (a / b) * x) ** 3) }
    }
  }
  const second = (): Item => {
    const a = int(rng, 2, 5), b = int(rng, 2, 6), c = (p: number, d: number, v: string) => `${q(p, d)}${v}`
    const t = `${c(1, a ** 3, 'x^6')} - ${c(3, a * a * b, 'x^4y^3')} + ${c(3, a * b * b, 'x^2y^6')} - ${c(1, b ** 3, 'y^9')}`
    return { t, s: `\\left(${q(1, a)}x^2 - ${q(1, b)}y^3\\right)^3`, ok: eq3((x, y) => x ** 6 / a ** 3 - (3 * x ** 4 * y ** 3) / (a * a * b) + (3 * x * x * y ** 6) / (a * b * b) - y ** 9 / b ** 3, (x, y) => (x * x / a - y ** 3 / b) ** 3) }
  }
  const third = (): Item => {
    const a = int(rng, 2, 11), b = int(rng, 2, 12)
    if (gcd(a, b) > 1) return third()
    const c = cube(b, -a)
    const t = poly([[c[0], ''], [c[1], 'a'], [c[2], 'a^2'], [c[3], 'a^3']])
    return { t, s: `(${b} - ${a}a)^3`, ok: eq3((u) => c[0] + c[1] * u + c[2] * u * u + c[3] * u ** 3, (u) => (b - a * u) ** 3) }
  }
  return build(INTRO, [first(), second(), third()])
}

/** p. 67–68, ex. 51, 52 a–c */
export function fcMinimum(rng: Rng): Made {
  const real = (): Item => {
    const a = int(rng, 1, 5), b = nonZero(rng, -9, 9), m = int(rng, -15, 15)
    const t = `E(x) = ${X([a * a, 2 * a * b, b * b + m])}, \\ x \\in \\mathbb{R}`
    const x0 = -b / a
    return { t, s: `E(x) = (${X([a, b])})^2${sgn(m)} \\ge ${m}, \\text{ minimul este } ${m}, \\text{ pentru } x = ${q(-b, a)}`, ok: near((a * x0 + b) ** 2 + m, m) && near(a * a * 0.3 ** 2 + 2 * a * b * 0.3 + b * b + m, (a * 0.3 + b) ** 2 + m) }
  }
  const half = (): Item => {
    const b = pick(rng, [1, 3, 5, 7, 9, -1, -3, -5, -7]), c = int(rng, 1, 15)
    const [n, d] = reduce(4 * c - b * b, 4)
    const t = `F(x) = ${X([1, b, c])}, \\ x \\in \\mathbb{R}`
    return { t, s: `F(x) = \\left(x ${b < 0 ? '-' : '+'} ${q(Math.abs(b), 2)}\\right)^2 ${n < 0 ? '-' : '+'} ${q(Math.abs(n), d)}, \\text{ minimul este } ${q(n, d)}`, ok: near((-b / 2) ** 2 + b * (-b / 2) + c, n / d) }
  }
  const integer = (): Item => {
    const k = int(rng, 1, 9), r = 2 * k - 1, d = pick(rng, [2, 4, 6])
    // (2x − p)(2x − p − 2d) = (2x − p − d)² − d², with d even, so p is odd
    const p = r - d, q0 = r + d
    const f = (x: number) => (2 * x - p) * (2 * x - q0)
    const min = 1 - d * d
    const t = `G(x) = (${X([2, -p])})(${X([2, -q0])}), \\ x \\in \\mathbb{Z}`
    return { t, s: `G(x) = (2x - ${r})^2 - ${d * d}; \\ 2x - ${r} \\text{ este impar, deci minimul este } 1 - ${d * d} = ${min}`, ok: Math.min(...Array.from({ length: 61 }, (_, i) => f(i - 30))) === min }
  }
  return build('Determinați valoarea minimă a expresiilor:', [real(), half(), integer()])
}

/** p. 65, ex. 24: differences of squares with brackets */
export function fcBracketSquares(rng: Rng): Made {
  /** A polynomial with its common integer factor taken out, in brackets. */
  const part = (c: number[]) => {
    let g = c.reduce((a, b) => gcd(a, Math.abs(b)), 0)
    if (c[0] < 0) g = -g
    return { g, t: '(' + X(c.map((v) => v / g)) + ')' }
  }
  const both = (l: number[], r: number[]) => {
    const u = part(l), v = part(r), g = u.g * v.g
    return (g === 1 ? '' : g === -1 ? '-' : String(g)) + u.t + v.t
  }
  const number = (): Item => {
    const a = nonZero(rng, -9, 9), b = int(rng, 2, 12)
    const t = '(' + X([1, a]) + ')^2 - ' + b * b
    const l = [1, a - b], r = [1, a + b]
    if (a === b || a === -b) return number()
    return { t, s: t + ' = (' + X(l) + ')(' + X(r) + ')', ok: eq3((x) => (x + a) ** 2 - b * b, (x) => (x + a - b) * (x + a + b)) }
  }
  const two = (): Item => {
    const a = int(rng, 3, 9), b = nonZero(rng, -9, 9), c = int(rng, 1, a - 1), d = nonZero(rng, -9, 9)
    if (b === d || b === -d) return two()
    const t = '(' + X([a, b]) + ')^2 - (' + X([c, d]) + ')^2'
    return { t, s: t + ' = (' + X([a - c, b - d]) + ')(' + X([a + c, b + d]) + ') = ' + both([a - c, b - d], [a + c, b + d]), ok: eq3((x) => (a * x + b) ** 2 - (c * x + d) ** 2, (x) => ((a - c) * x + b - d) * ((a + c) * x + b + d)) }
  }
  const square = (): Item => {
    const a = int(rng, 2, 9), b = int(rng, 1, 9)
    const t = '(' + X([a, b]) + ')^2 - (' + X([1, -a, 0]) + ')^2'
    return { t, s: t + ' = (' + X([-1, 2 * a, b]) + ')(' + X([1, 0, b]) + ')', ok: eq3((x) => (a * x + b) ** 2 - (x * x - a * x) ** 2, (x) => (-x * x + 2 * a * x + b) * (x * x + b)) }
  }
  return build(INTRO, [number(), two(), square()])
}

/** p. 67, ex. 46: the same expression in both brackets, noted with one letter */
export function fcSubstitution(rng: Rng): Made {
  const item = (equal: boolean): Item => {
    for (;;) {
      const k = int(rng, 1, 7), m = nonZero(rng, -7, 7), p = int(rng, 1, 9), r = equal ? p : int(rng, 1, 9)
      if (!equal && p === r) continue
      // two equal factors come from brackets that differ by 2t: u(u + 2t) + t²
      const h = equal ? int(rng, 1, 5) : 0
      const low = equal ? p - h : 0, d = equal ? 2 * h : p + r, e = equal ? h * h : p * r
      if (equal && low < 0) continue
      // the factors found must not split further over the integers
      const stuck = (c: number) => {
        const D = m * m - 4 * k * c
        return (D < 0 || !Number.isInteger(Math.sqrt(D))) && gcd(gcd(k, Math.abs(m)), c) === 1
      }
      if (!stuck(p) || !stuck(r)) continue
      const u = X([k, m, low])
      const first = '(' + u + ')', second = '(' + X([k, m, low + d]) + ')'
      const t = first + second + ' + ' + e
      const res = equal ? '(' + X([k, m, p]) + ')^2' : '(' + X([k, m, p]) + ')(' + X([k, m, r]) + ')'
      const mid = equal ? '(a + ' + h + ')^2' : '(a + ' + p + ')(a + ' + r + ')'
      const U = (x: number) => k * x * x + m * x + low
      return {
        t,
        s: 'a = ' + u + ': \\ a(a + ' + d + ') + ' + e + ' = ' + mid + ' = ' + res,
        ok: eq3((x) => U(x) * (U(x) + d) + e, (x) => (k * x * x + m * x + p) * (k * x * x + m * x + r)),
      }
    }
  }
  return build('Descompuneți în factori, notând cu $a$ expresia care se repetă:', [item(true), item(false)])
}

/** p. 67, ex. 50 */
export function fcPrimeFourth(rng: Rng): Made {
  const a = int(rng, 1, 15), k = int(rng, 2, 6)
  const P = (n: number, s: number, c: number) => (n - s) ** 4 + c
  const prime = (v: number) => v > 1 && Array.from({ length: Math.floor(Math.sqrt(v)) - 1 }, (_, i) => i + 2).every((d) => v % d !== 0)
  const found = (s: number, c: number) => Array.from({ length: 41 }, (_, n) => n).filter((n) => prime(P(n, s, c)))
  const good = [a - 1, a + 1]
  const N = '(n - ' + a + ')'
  return build('Determinați numerele naturale $n$ pentru care numărul este prim:', [
    {
      t: 'P = ' + N + '^4 + 4',
      s: 'Cu $m = n - ' + a + '$: $m^4 + 4 = (m^2 + 2)^2 - (2m)^2 = (m^2 - 2m + 2)(m^2 + 2m + 2)$. Factorii sunt $(m - 1)^2 + 1$ și $(m + 1)^2 + 1$; numărul e prim doar dacă unul este $1$, adică $m = 1$ sau $m = -1$. Deci $n \\in \\{' + good.join('; ') + '\\}$ și $P = 5$.',
      ok: found(a, 4).join() === good.join(),
    },
    {
      t: 'Q = n^4 + ' + 4 * k ** 4,
      s: '$Q = (n^2 - ' + 2 * k + 'n + ' + 2 * k * k + ')(n^2 + ' + 2 * k + 'n + ' + 2 * k * k + ')$. Factorul mai mic este $(n - ' + k + ')^2 + ' + k * k + ' \\ge ' + k * k + ' > 1$, deci $Q$ nu este prim pentru niciun $n$.',
      ok: found(0, 4 * k ** 4).length === 0,
    },
  ])
}

/** p. 67–68, ex. 51 b, 52 b, d */
export function fcMinimumMore(rng: Rng): Made {
  const product = (): Item => {
    const k = int(rng, 1, 5), m = int(rng, Math.ceil((k * k) / 2), Math.ceil((k * k) / 2) + 6)
    const t = 'E(x) = (' + X([1, k, m]) + ')(' + X([1, -k, m]) + '), \\ x \\in \\mathbb{R}'
    const c = 2 * m - k * k
    const E = (x: number) => (x * x + k * x + m) * (x * x - k * x + m)
    return { t, s: 'E(x) = ' + poly([[1, 'x^4'], [c, 'x^2'], [m * m, '']]) + ' \\ge ' + m * m + ', \\text{ minimul este } ' + m * m + ', \\text{ pentru } x = 0', ok: Array.from({ length: 201 }, (_, i) => E((i - 100) / 20)).every((v) => v >= m * m - 1e-9) && E(0) === m * m }
  }
  const rational = (): Item => {
    const a = int(rng, 2, 5), h = nonZero(rng, -5, 5), d = int(rng, 2, 7)
    const t = 'F(x) = (' + X([a, h - d]) + ')(' + X([a, h + d]) + '), \\ x \\in \\mathbb{Q}'
    if (h === d || h === -d) return rational()
    const F = (x: number) => (a * x + h - d) * (a * x + h + d)
    return { t, s: 'F(x) = (' + X([a, h]) + ')^2 - ' + d * d + ' \\ge ' + -d * d + ', \\text{ minimul este } ' + -d * d + ', \\text{ pentru } x = ' + q(-h, a), ok: near(F(-h / a), -d * d) }
  }
  const natural = (): Item => {
    const s = pick(rng, [2, 3, 5, 6, 7, 8, 10, 11, 12]), d = int(rng, 1, 5)
    const H = (x: number) => (x * x - s) ** 2 - d * d
    const low = Math.floor(Math.sqrt(s)), x0 = s - low * low <= (low + 1) ** 2 - s ? low : low + 1
    const t = 'H(x) = ' + poly([[1, 'x^4'], [-2 * s, 'x^2'], [s * s - d * d, '']]) + ', \\ x \\in \\mathbb{N}'
    return { t, s: 'H(x) = (x^2 - ' + s + ')^2 - ' + d * d + '; \\ x^2 \\text{ cel mai apropiat de } ' + s + ' \\text{ este } ' + x0 * x0 + ', \\text{ deci minimul este } H(' + x0 + ') = ' + H(x0), ok: Math.min(...Array.from({ length: 30 }, (_, i) => H(i))) === H(x0) }
  }
  return build('Determinați valoarea minimă a expresiilor:', [product(), rational(), natural()])
}

/** p. 68, ex. 54 */
export function fcZeroSquares(rng: Rng): Made {
  const first = (): Item => {
    const a = nonZero(rng, -9, 9), k = int(rng, 2, 6), b = pick(rng, [1, -1]), m = nonZero(rng, -9, 9)
    const t = `a^2${sgn(-2 * a).replace(/(\d+)$/, '$1a')} + ${a * a} + ${k * k}x^2 ${b < 0 ? '-' : '+'} ${2 * k}x + 1 + ${poly([[1, 'm^2'], [-2 * m, 'm'], [m * m, '']])} = 0`
    return { t, s: `(a${sgn(-a)})^2 + (${X([k, b])})^2 + (m${sgn(-m)})^2 = 0 \\Rightarrow a = ${a}, \\ x = ${q(-b, k)}, \\ m = ${m}`, ok: near((k * (-b / k) + b) ** 2, 0) }
  }
  const second = (): Item => {
    const p = nonZero(rng, -5, 5), r = nonZero(rng, -5, 5), s = nonZero(rng, -5, 5)
    const t = `${poly([[1, 'x^2'], [1, 'y^2'], [1, 'z^2'], [-2 * p, 'x'], [-2 * r, 'y'], [-2 * s, 'z'], [p * p + r * r + s * s, '']])} = 0`
    return { t, s: `(x${sgn(-p)})^2 + (y${sgn(-r)})^2 + (z${sgn(-s)})^2 = 0 \\Rightarrow x = ${p}, \\ y = ${r}, \\ z = ${s}`, ok: p * p + r * r + s * s - 2 * p * p - 2 * r * r - 2 * s * s + p * p + r * r + s * s === 0 }
  }
  return build('Determinați numerele reale notate prin litere:', [first(), second()])
}

export const KINDS: Kind8[] = [
  { id: 'viii-cm-rationalise', joins: 'viii-radicals', label: '', topic: 'Algebră', forms: {
    1: [ratMono, ratDecimals, ratBinomial, ratSameRoot, ratConjChain, ratPowers, ratMeans, ratNumerator, ratQuotients],
    2: [ratCalc, ratCalcBracket, ratSquaresRatio, ratThreeConj, ratPowerExpr, ratArithMean, ratMeanBack, ratGeoMean, ratGeoBack, ratEquationX, ratEquationRoots, ratTruth, ratNestedSquares, ratSumPattern, ratSquaresDiff, ratDoubleRadicals, ratThreeFractions, ratIdentities, ratConjSum],
    3: [ratAB, ratDivisor],
  } },
  { id: 'viii-cm-factoring', joins: 'viii-factoring', label: '', topic: 'Algebră', forms: {
    1: [fcNumeric, fcCommon, fcBinomSquare, fcRadicalSquare, fcTwoSquares, fcSquareBracket, fcDiffSquares, fcValue, fcCommonSquares, fcGrouping, fcCompleteSquare],
    2: [fcKnown, fcBracketPowers, fcBracketProducts, fcQuick, fcValueXY, fcThreeFactors, fcPrime, fcThreeSquare, fcCube, fcLiteral, fcSophie],
    3: [fcCommonHard, fcAlternating, fcModulus, fcCubesSum, fcCubeFractions, fcMinimum, fcZeroSquares],
  } },
]
