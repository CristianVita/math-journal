// Clubul matematicienilor VIII, part I, lesson II.5 (algebraic fractions: existence, value, amplification,
// simplification), pp. 73–76; answers on pp. 219–220. Exersare = level 1, Consolidare = 2, Aprofundare = 3.
// Skipped: "șapte stele" (ex. 24–26). Operations with fractions belong to lesson II.6.
import { gcd, int, nonZero, pick, shuffle, surd, addExact, exact, exactTex, exactValue, type Rng } from './tex'
import type { Made } from './generators'
import { R, X, add, at, cf, fac, fr, lin, lines, mul, q, same, setOf, type Kind8, type P } from './alg8'

const L = 'abcdefgh'
const letters = (items: string[]) => items.map((t, i) => `${L[i]}) ${t}`)
/** A value and how it is written. */
type V = [number, string]
const rat = (p: number, s = 1): V => [p / s, q(p, s)]
const uniq = (l: V[]) => [...l].sort((a, b) => a[0] - b[0]).filter((v, i, all) => !i || Math.abs(v[0] - all[i - 1][0]) > 1e-9)
const zset = (l: V[]) => setOf(uniq(l).map((v) => v[1]))
const except = (l: V[]) => `x \\in ${R} \\setminus ${zset(l)}`
const some = <T,>(rng: Rng, n: number, list: T[]) => shuffle(rng, list).slice(0, n)
/** A monomial: mono(24, ['x', 3], ['y', 2]) → 24x^3y^2. */
const mono = (c: number, ...v: [string, number][]) => {
  const body = v.filter(([, e]) => e > 0).map(([n, e]) => (e === 1 ? n : `${n}^${e}`)).join('')
  return body ? `${cf(c)}${body}` : String(c)
}
/** A fraction with a minus in the numerator taken in front. */
const front = (n: string, d: string) => (/^-[^+ -]*$/.test(n) ? `-${fr(n.slice(1), d)}` : fr(n, d))
/** k·e, where e is a sum or a factor in brackets. */
const times = (k: number, e: string) => (k === 1 ? e : `${k}(${e})`)
const sq = (a: number) => `(${lin(a)})^2`
const lcm = (a: number, b: number) => (a * b) / gcd(a, b)

// ---------- Exersare ----------

/** p. 73, ex. 1 */
export function cmAfUndefined(rng: Rng): Made {
  const a = nonZero(rng, -9, 9), b = int(rng, 2, 9), k = int(rng, 2, 15), m = int(rng, 2, 12), s = pick(rng, [2, 3, 5, 6, 7, 10])
  const rs: V = [Math.sqrt(s), `\\sqrt{${s}}`], ms: V = [-rs[0], `-\\sqrt{${s}}`]
  const pool: { f: string; z: V[]; den: (x: number) => number; why: string }[] = [
    { f: fr(k, `${m}x`), z: [rat(0)], den: (x) => m * x, why: `${m}x = 0` },
    { f: fr(k, lin(a)), z: [rat(-a)], den: (x) => x + a, why: `${lin(a)} = 0` },
    { f: fr('x', sq(a)), z: [rat(-a)], den: (x) => (x + a) ** 2, why: `${lin(a)} = 0` },
    { f: fr(k, `x${fac(a)}`), z: [rat(0), rat(-a)], den: (x) => x * (x + a), why: `x = 0 \\text{ sau } ${lin(a)} = 0` },
    { f: fr(k, `x^2${fac(a)}`), z: [rat(0), rat(-a)], den: (x) => x * x * (x + a), why: `x^2 = 0 \\text{ sau } ${lin(a)} = 0` },
    { f: fr(k, `x^2 - ${b * b}`), z: [rat(-b), rat(b)], den: (x) => x * x - b * b, why: `x^2 = ${b * b}` },
    { f: fr('-x', `x^2 + ${b * b}`), z: [], den: (x) => x * x + b * b, why: `x^2 + ${b * b} > 0` },
    { f: fr(`${m}x`, `x(x^2 - ${s})`), z: [ms, rat(0), rs], den: (x) => x * (x * x - s), why: `x = 0 \\text{ sau } x^2 = ${s}` },
  ]
  const items = some(rng, 4, pool)
  return {
    text: lines('Determinați valorile reale ale lui $x$ pentru care fracția nu este definită:', ...letters(items.map((i) => `$${i.f}$`))),
    solution: lines('Fracția nu este definită când numitorul este 0.', ...letters(items.map((i) => `$${i.why}$: ${i.z.length ? `$x \\in ${zset(i.z)}$` : 'numitorul nu se anulează, deci nu există astfel de valori'}.`))),
    verify: () => items.every((i) => i.z.every(([v]) => Math.abs(i.den(v)) < 1e-9) && [-9.5, 0.5, 4.5, 11.5].every((x) => Math.abs(i.den(x)) > 1e-9)),
  }
}

/** p. 73, ex. 2 */
export function cmAfValues(rng: Rng): Made {
  const k = int(rng, 2, 7), m = int(rng, 1, 7)
  // x = (p/s)·√r
  const points: { p: number; s: number; r: number }[] = [
    { p: pick(rng, [1, -1]) * int(rng, 1, 3), s: 1, r: 1 },
    { p: -1, s: pick(rng, [2, 3, 5]), r: 0 },
    { p: -1, s: pick(rng, [2, 3]), r: 1 },
    { p: 1, s: 1, r: pick(rng, [2, 3, 5]) },
  ].map((v) => (v.r === 0 ? { p: -1, s: v.s, r: v.s } : v))
  const items = points.map(({ p, s, r }, i) => {
    const irr = i === 1
    const arg = irr ? `-\\frac{1}{\\sqrt{${r}}}` : surd(p, s, r)
    const value = surd(k * p * s, p * p * r + m * s * s, r), sq2 = q(p * p * r, s * s)
    const x = (p / s) * Math.sqrt(r)
    return { arg, value, sq2, x, got: (k * p * s * Math.sqrt(r)) / (p * p * r + m * s * s), num: surd(k * p, s, r), den: q(p * p * r + m * s * s, s * s) }
  })
  const call = (a: string) => (a.includes('frac') ? `E\\left(${a}\\right)` : `E(${a})`)
  return {
    text: lines(`Se consideră fracția $E(x) = ${fr(`${k}x`, `x^2 + ${m}`)}$, unde $x \\in ${R}$. Calculați:`, ...letters(items.map((i) => `$${call(i.arg)}$`))),
    solution: lines(...letters(items.map((i) => `$x^2 = ${i.sq2}$, deci $${call(i.arg)} = ${i.num.startsWith('-') ? `(${i.num})` : i.num} : ${i.den} = ${i.value}$.`))),
    verify: () => items.every((i) => Math.abs((k * i.x) / (i.x * i.x + m) - i.got) < 1e-9),
  }
}

/** p. 73, ex. 3 */
export function cmAfAmplifyGiven(rng: Rng): Made {
  const n = int(rng, 3, 12), a = int(rng, 2, 9), b = pick(rng, [11, 13, 17, 19]), s = pick(rng, [2, 3, 5, 6, 7]), t = pick(rng, [3, 4, 9, 11])
  const c = nonZero(rng, -7, 7), m = int(rng, 1, 9), k = int(rng, 2, 6), e = nonZero(rng, -7, 7), d = nonZero(rng, -7, 7)
  const items: [string, string, string][] = [
    [fr(a, b), String(n), fr(n * a, n * b)],
    [fr(`\\sqrt{${s}}`, t), `\\sqrt{${s}}`, fr(s, `${t}\\sqrt{${s}}`)],
    [fr('x', lin(c)), 'x', fr('x^2', X([1, c, 0]))],
    [fr('x', `x^2 + ${m}`), `-${k}x`, fr(`-${k}x^2`, X([-k, 0, -k * m, 0]))],
    [fr(lin(d), 'x'), lin(e), fr(X(mul([1, d], [1, e])), X([1, e, 0]))],
  ]
  const x0 = 1.37
  return {
    text: lines(`Scrieți fracțiile obținute prin amplificare, în condițiile ${[...new Set([0, -c, -e])].map((v) => `$x \\ne ${v}$`).join(', ')}:`, ...letters(items.map(([f, w]) => `$${f}$ cu $${w}$`))),
    solution: lines('Înmulțim și numărătorul, și numitorul cu aceeași expresie.', ...letters(items.map(([f, w, g]) => `$${f} = ${g}$ (am amplificat cu $${w}$)`))),
    verify: () => same((x) => x / (x + c), (x) => (x * x) / (x * x + c * x)) && same((x) => (x + d) / x, (x) => at(mul([1, d], [1, e]), x) / (x * x + e * x)) && Math.abs(x0 / (x0 * x0 + m) - (-k * x0 * x0) / (-k * x0 ** 3 - k * m * x0)) < 1e-9,
  }
}

/** p. 74, ex. 4 */
export function cmAfAmplifyBinomial(rng: Rng): Made {
  const a = nonZero(rng, -7, 7), n = int(rng, 1, 7), d = pick(rng, [9, 11, 13]), k = int(rng, 2, 5), m = int(rng, 1, 6), c = nonZero(rng, -6, 6), e = int(rng, 2, 3)
  const w: P = [1, -a], W = lin(-a)
  const items: { f: string; top: P; bot: P; num: P; den: P }[] = [
    { f: fr(n, d), top: [n], bot: [d], num: mul([n], w), den: mul([d], w) },
    { f: fr('x', W), top: [1, 0], bot: w, num: mul([1, 0], w), den: mul(w, w) },
    { f: fr(lin(a), W), top: [1, a], bot: w, num: mul([1, a], w), den: mul(w, w) },
    { f: fr(mono(k, ['x', e]), `x^2 + ${m}`), top: [k, ...Array<number>(e).fill(0)], bot: [1, 0, m], num: mul([k, ...Array<number>(e).fill(0)], w), den: mul([1, 0, m], w) },
    { f: fr(lin(c), `x^2 + ${m + 1}`), top: [1, c], bot: [1, 0, m + 1], num: mul([1, c], w), den: mul([1, 0, m + 1], w) },
  ]
  const chosen = some(rng, 4, items)
  return {
    text: lines(`Amplificați cu $${W}$ fracțiile ($x \\ne ${a}$):`, ...letters(chosen.map((i) => `$${i.f}$`))),
    solution: lines(...letters(chosen.map((i) => `$${i.f} = ${fr(X(i.num), X(i.den))}$`))),
    verify: () => chosen.every((i) => same((x) => at(i.top, x) / at(i.bot, x), (x) => at(i.num, x) / at(i.den, x))),
  }
}

/** p. 74, ex. 5 */
export function cmAfSimplifyGiven(rng: Rng): Made {
  const g = pick(rng, [3, 5, 7, 11]), [u, v] = pick(rng, [[2, 3], [3, 5], [4, 7], [5, 8], [2, 9], [7, 10]])
  const [s, t] = shuffle(rng, [2, 3, 5, 7, 11]), m = int(rng, 2, 6)
  const h = int(rng, 2, 4), [w, z] = pick(rng, [[1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [5, 7]]), a = int(rng, 1, 9), e = int(rng, 3, 5)
  const items: [string, string, string][] = [
    [fr(g * u, g * v), String(g), fr(u, v)],
    [fr(`\\sqrt{${s * t}}`, `${m}\\sqrt{${t}}`), `\\sqrt{${t}}`, fr(`\\sqrt{${s}}`, m)],
    [fr(`${h * w}x`, `${h * z}x^2`), `${h}x`, fr(w, `${cf(z)}x`)],
    [fr(`x^${e}`, `x${fac(a)}`), 'x', fr(`x^${e - 1}`, lin(a))],
    [fr(lin(a), X([1, a, 0])), lin(a), fr(1, 'x')],
  ]
  return {
    text: lines('Scrieți fracțiile obținute prin simplificare ($x > 0$):', ...letters(items.map(([f, by]) => `$${f}$ prin $${by}$`))),
    solution: lines('Împărțim și numărătorul, și numitorul la aceeași expresie.', ...letters(items.map(([f, , res]) => `$${f} = ${res}$`))),
    verify: () => Math.abs(Math.sqrt(s * t) / (m * Math.sqrt(t)) - Math.sqrt(s) / m) < 1e-9 && same((x) => (x + a) / (x * x + a * x), (x) => 1 / x) && same((x) => (h * w * x) / (h * z * x * x), (x) => w / (z * x)),
  }
}

/** p. 74, ex. 6 */
export function cmAfSimplifyBy(rng: Rng): Made {
  const a = nonZero(rng, -8, 8)
  const [b, c, d] = shuffle(rng, [-9, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 9].filter((v) => v !== a)), k = int(rng, 2, 7)
  const A = fac(a)
  const items: [string, string][] = [
    [fr(`x${A}`, lin(a)), 'x'],
    [fr(`${fac(b)}${A}`, `${k}x${A}`), fr(lin(b), `${k}x`)],
    [fr(sq(a), `${fac(c)}${A}`), fr(lin(a), lin(c))],
    [fr(`${A}(${X([k, 1])})`, `${fac(d)}${A}^2`), fr(X([k, 1]), `${fac(d)}${A}`)],
  ]
  return {
    text: lines(`Simplificați prin $${lin(a)}$ fracțiile, unde $x \\in ${R} \\setminus \\mathbb{Q}$:`, ...letters(items.map(([f]) => `$${f}$`))),
    solution: lines(...letters(items.map(([f, res]) => `$${f} = ${res}$`))),
    verify: () => same((x) => ((x + b) * (x + a)) / (k * x * (x + a)), (x) => (x + b) / (k * x)) && same((x) => ((x + a) * (k * x + 1)) / ((x + d) * (x + a) ** 2), (x) => (k * x + 1) / ((x + d) * (x + a))),
  }
}

/** p. 74, ex. 7 */
export function cmAfMonomials(rng: Rng): Made {
  const vars = ['x', 'y', 'z']
  const make = (n: number) => {
    for (;;) {
      const g = int(rng, 2, 14), u = int(rng, 1, 7), v = int(rng, 1, 7)
      if (gcd(u, v) !== 1) continue
      const en = vars.map((_, i) => (i < n ? int(rng, 0, 3) : 0)), ed = vars.map((_, i) => (i < n ? int(rng, 0, 3) : 0))
      if (en.every((e, i) => !Math.min(e, ed[i]))) continue
      const part = (c: number, e: number[]) => mono(c, ...vars.map((name, i) => [name, e[i]] as [string, number]))
      const top = en.map((e, i) => Math.max(0, e - ed[i])), bot = ed.map((e, i) => Math.max(0, e - en[i]))
      const den = part(v, bot), res = den === '1' ? part(u, top) : fr(part(u, top), den)
      const value = (p: number[]) => (c: number, e: number[]) => c * p.reduce((s, x, i) => s * x ** e[i], 1)
      const at3 = value([1.3, 2.1, 0.7])
      return { f: fr(part(g * u, en), part(g * v, ed)), res, ok: Math.abs(at3(g * u, en) / at3(g * v, ed) - at3(u, top) / at3(v, bot)) < 1e-9 }
    }
  }
  const items = [make(1), make(2), make(3), make(2)]
  return {
    text: lines('Simplificați fracțiile ($x > 0$, $y > 0$, $z > 0$):', ...letters(items.map((i) => `$${i.f}$`))),
    solution: lines('Simplificăm coeficienții cu cel mai mare divizor comun, iar la fiecare literă scădem exponenții.', ...letters(items.map((i) => `$${i.f} = ${i.res}$`))),
    verify: () => items.every((i) => i.ok),
  }
}

// ---------- Consolidare ----------

interface S { f: string; res: string; z: V[]; g: (x: number) => number; h: (x: number) => number; way: string }
/** A statement of fractions to simplify, with the conditions. */
const simplify = (items: S[]): Made => ({
  text: lines(items.length > 1 ? 'Scrieți condițiile de existență și simplificați fracțiile:' : 'Scrieți condițiile de existență și simplificați fracția:', ...letters(items.map((i) => `$${i.f}$`))),
  solution: lines(...letters(items.map((i) => `$${i.f} = ${i.way ? `${i.way} = ` : ''}${i.res}$, ${i.z.length ? `$${except(i.z)}$.` : `$x \\in ${R}$.`}`))),
  verify: () => items.every((i) => same(i.g, i.h)),
})

/** p. 74, ex. 8 */
export function cmAfFactored(rng: Rng): Made {
  const a = int(rng, 1, 9), c = nonZero(rng, -9, 9), [u, v] = pick(rng, [[5, 3], [1, 3], [4, 3], [2, 5], [3, 7], [7, 2]]), g = int(rng, 2, 5)
  const am = `(${a} - x)`, ap = `(${a} + x)`, C = fac(c)
  const pool: S[] = [
    { f: fr(`${g * u}x${C}`, `${g * v}x^2${C}^2`), way: '', res: fr(u, `${v}x${C}`), z: [rat(0), rat(-c)], g: (x) => (g * u * x * (x + c)) / (g * v * x * x * (x + c) ** 2), h: (x) => u / (v * x * (x + c)) },
    { f: fr(`${am}${ap}`, `${sq(a)}${am}`), way: '', res: fr(1, lin(a)), z: [rat(a), rat(-a)], g: (x) => ((a - x) * (a + x)) / ((x + a) ** 2 * (a - x)), h: (x) => 1 / (x + a) },
    { f: fr(`${am}^2${ap}`, `${fac(a)}${am}`), way: '', res: `${a} - x`, z: [rat(a), rat(-a)], g: (x) => ((a - x) ** 2 * (a + x)) / ((x + a) * (a - x)), h: (x) => a - x },
    { f: fr(`${g * u}x${fac(-a)}^3`, `${g * v}x^2${fac(-a)}^2`), way: '', res: fr(times(u, lin(-a)), `${v}x`), z: [rat(0), rat(a)], g: (x) => (g * u * x * (x - a) ** 3) / (g * v * x * x * (x - a) ** 2), h: (x) => (u * (x - a)) / (v * x) },
    { f: fr(`${g}${am}x^2`, `${g}x${fac(a)}^2`), way: '', res: fr(`x${am}`, sq(a)), z: [rat(0), rat(-a)], g: (x) => (g * (a - x) * x * x) / (g * x * (x + a) ** 2), h: (x) => (x * (a - x)) / (x + a) ** 2 },
    { f: fr(`${fac(-a)}${fac(a)}`, `${fac(-a)}^2`), way: '', res: fr(lin(a), lin(-a)), z: [rat(a)], g: (x) => ((x - a) * (x + a)) / (x - a) ** 2, h: (x) => (x + a) / (x - a) },
  ]
  return simplify(some(rng, 3, pool))
}

/** p. 74, ex. 9 */
export function cmAfFormulas(rng: Rng): Made {
  const a = int(rng, 1, 7), k = int(rng, 2, 6), s = pick(rng, [1, -1]), b = s * a
  const cube = mul(mul([1, b], [1, b]), [1, b])
  const pool: S[] = [
    { f: fr(`x^2 - ${a * a}`, sq(b)), way: fr(`(x - ${a})(x + ${a})`, sq(b)), res: fr(lin(-b), lin(b)), z: [rat(-b)], g: (x) => (x * x - a * a) / (x + b) ** 2, h: (x) => (x - b) / (x + b) },
    { f: fr(`x^2 - ${a * a}`, X([1, 2 * b, a * a])), way: fr(`(x - ${a})(x + ${a})`, sq(b)), res: fr(lin(-b), lin(b)), z: [rat(-b)], g: (x) => (x * x - a * a) / (x * x + 2 * b * x + a * a), h: (x) => (x - b) / (x + b) },
    { f: fr(X([1, 0, -a * a, 0]), X([1, -2 * b, a * a, 0])), way: fr(`x(x - ${a})(x + ${a})`, `x${fac(-b)}^2`), res: fr(lin(b), lin(-b)), z: [rat(0), rat(b)], g: (x) => (x ** 3 - a * a * x) / (x ** 3 - 2 * b * x * x + a * a * x), h: (x) => (x + b) / (x - b) },
    { f: fr(`x^4 - ${a ** 4}`, X([1, 0, -2 * a * a, 0, a ** 4])), way: fr(`(x^2 - ${a * a})(x^2 + ${a * a})`, `(x^2 - ${a * a})^2`), res: fr(`x^2 + ${a * a}`, `x^2 - ${a * a}`), z: [rat(-a), rat(a)], g: (x) => (x ** 4 - a ** 4) / (x ** 4 - 2 * a * a * x * x + a ** 4), h: (x) => (x * x + a * a) / (x * x - a * a) },
    { f: fr(X(cube), `${k}x(${X([1, 2 * b, a * a])})`), way: fr(`(${lin(b)})^3`, `${k}x${sq(b)}`), res: fr(lin(b), `${k}x`), z: [rat(0), rat(-b)], g: (x) => at(cube, x) / (k * x * (x * x + 2 * b * x + a * a)), h: (x) => (x + b) / (k * x) },
    { f: fr(X([k, 0, k, 0]), 'x^4 - 1'), way: fr(`${k}x(x^2 + 1)`, `(x^2 - 1)(x^2 + 1)`), res: fr(`${k}x`, 'x^2 - 1'), z: [rat(-1), rat(1)], g: (x) => (k * x ** 3 + k * x) / (x ** 4 - 1), h: (x) => (k * x) / (x * x - 1) },
  ]
  return simplify(some(rng, 3, pool))
}

/** p. 75, ex. 14 */
export function cmAfCommonFactor(rng: Rng): Made {
  let p = 2, r = 3
  do { p = int(rng, 2, 5); r = int(rng, 1, 9) } while (gcd(p, r) !== 1)
  const s = pick(rng, [1, -1]), b = s * r, k = int(rng, 2, 6), m = int(rng, 2, 7), n = pick(rng, [3, 5, 7, 11].filter((v) => v !== m))
  const B = X([p, -b]), x0 = rat(b, p), o = rat(0), a = nonZero(rng, -7, 7), g = gcd(m, n)
  const pool: S[] = [
    { f: fr(`${k * k}x^2`, X([k, k * a, 0])), way: fr(`${k * k}x^2`, `${k}x${fac(a)}`), res: fr(`${k}x`, lin(a)), z: [o, rat(-a)], g: (x) => (k * k * x * x) / (k * x * x + k * a * x), h: (x) => (k * x) / (x + a) },
    { f: fr(`(${B})^2`, X([m * p, -m * b, 0])), way: fr(`(${B})^2`, `${m}x(${B})`), res: fr(B, `${m}x`), z: [o, x0], g: (x) => (p * x - b) ** 2 / (m * p * x * x - m * b * x), h: (x) => (p * x - b) / (m * x) },
    { f: fr(`${mono(p * p, ['x', 2])} - ${r * r}`, X([p * p, -2 * p * b, r * r])), way: fr(`(${B})(${X([p, b])})`, `(${B})^2`), res: fr(X([p, b]), B), z: [x0], g: (x) => (p * p * x * x - r * r) / (p * x - b) ** 2, h: (x) => (p * x + b) / (p * x - b) },
    { f: fr(X([m * p, -m * b, 0]), X([n * p, -n * b])), way: fr(`${m}x(${B})`, `${n}(${B})`), res: fr(`${m / g === 1 ? '' : m / g}x`, n / g), z: [x0], g: (x) => (m * p * x * x - m * b * x) / (n * p * x - n * b), h: (x) => (m * x) / n },
    { f: fr(X([k * p, -k * b, 0]), `${k * m}x^3`), way: fr(`${k}x(${B})`, `${k * m}x^3`), res: fr(B, `${m}x^2`), z: [o], g: (x) => (k * p * x * x - k * b * x) / (k * m * x ** 3), h: (x) => (p * x - b) / (m * x * x) },
  ]
  const items = some(rng, 3, pool)
  // a number over 1 is written without the line
  items.forEach((i) => { i.res = i.res.replace(/^\\frac\{([^{}]*)\}\{1\}$/, '$1') })
  return simplify(items)
}

/** p. 75, ex. 15 */
export function cmAfTrinomials(rng: Rng): Made {
  const one = (square: boolean): S => {
    for (;;) {
      const [a, b, c] = shuffle(rng, [-7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7])
      const num = square ? mul([1, a], [1, a]) : mul([1, a], [1, b]), den = mul([1, a], [1, c])
      if (!num[1] || !den[1]) continue
      const top = square ? sq(a) : `${fac(a)}${fac(b)}`
      return { f: fr(X(num), X(den)), way: fr(top, `${fac(a)}${fac(c)}`), res: fr(lin(square ? a : b), lin(c)), z: [rat(-a), rat(-c)], g: (x) => at(num, x) / at(den, x), h: (x) => (x + (square ? a : b)) / (x + c) }
    }
  }
  return simplify([one(true), one(false), one(false)])
}

/** p. 75, ex. 16 */
export function cmAfCombined(rng: Rng): Made {
  const a = int(rng, 1, 6), s = pick(rng, [1, -1]), b = s * a
  const [k, m] = shuffle(rng, [2, 3, 5, 7, 11])
  const o = rat(0)
  const cube = mul(mul([1, b], [1, b]), [1, b])
  const cubic: P = [1, b, a * a]
  const pool: S[] = [
    { f: fr(X([k, 2 * k * b, k * a * a]), `${m}x${sq(b)}`), way: fr(`${k}${sq(b)}`, `${m}x${sq(b)}`), res: fr(k, `${m}x`), z: [o, rat(-b)], g: (x) => (k * (x + b) ** 2) / (m * x * (x + b) ** 2), h: (x) => k / (m * x) },
    { f: fr(X([k, 2 * k * b, k * a * a, 0]), X([m, 0, -m * a * a, 0])), way: fr(`${k}x${sq(b)}`, `${m}x(x - ${a})(x + ${a})`), res: fr(times(k, lin(b)), times(m, lin(-b))), z: [o, rat(-a), rat(a)], g: (x) => (k * x * (x + b) ** 2) / (m * x * (x * x - a * a)), h: (x) => (k * (x + b)) / (m * (x - b)) },
    { f: fr(`x^4 - ${a ** 4}`, X([k, k * b, k * a * a, k * b ** 3])), way: fr(`${fac(-b)}${fac(b)}(x^2 + ${a * a})`, `${k}${fac(b)}(x^2 + ${a * a})`), res: fr(lin(-b), k), z: [rat(-b)], g: (x) => (x ** 4 - a ** 4) / (k * (x ** 3 + b * x * x + a * a * x + b ** 3)), h: (x) => (x - b) / k },
    { f: fr(X([k, 2 * k * b, k * a * a, 0]), X(cube)), way: fr(`${k}x${sq(b)}`, `(${lin(b)})^3`), res: fr(`${k}x`, lin(b)), z: [rat(-b)], g: (x) => (k * x * (x + b) ** 2) / at(cube, x), h: (x) => (k * x) / (x + b) },
    { f: fr(X([k, -2 * k * b, k * a * a, 0]), `x^3 ${s < 0 ? '+' : '-'} ${a ** 3}`), way: fr(`${k}x${fac(-b)}^2`, `${fac(-b)}(${X(cubic)})`), res: fr(`${k}x${fac(-b)}`, X(cubic)), z: [rat(b)], g: (x) => (k * x * (x - b) ** 2) / (x ** 3 - b ** 3), h: (x) => (k * x * (x - b)) / at(cubic, x) },
    { f: fr(X([k, 0, -k * a * a, 0]), X([k, -2 * k * b, -3 * k * a * a, 0])), way: fr(`${k}x(x - ${a})(x + ${a})`, `${k}x${fac(b)}${fac(-3 * b)}`), res: fr(lin(-b), lin(-3 * b)), z: [o, rat(-b), rat(3 * b)], g: (x) => (x * x - a * a) / (x * x - 2 * b * x - 3 * a * a), h: (x) => (x - b) / (x - 3 * b) },
  ]
  return simplify(some(rng, 2, pool))
}

/** p. 75, ex. 17 a–f */
export function cmAfNonMonic(rng: Rng): Made {
  const one = (): S & { facts: string } => {
    for (;;) {
      const p = int(rng, 1, 5), u = nonZero(rng, -7, 7), s = int(rng, 2, 6), t = nonZero(rng, -7, 7), r = nonZero(rng, -7, 7)
      const num = mul([p, u], [1, r]), den = mul([s, t], [1, r])
      if (gcd(p, u) !== 1 || gcd(s, t) !== 1 || p * t === u * s || !num[1] || !den[1]) continue
      const F = (c: number, d: number) => `(${X([c, d])})`
      return {
        f: fr(X(num), X(den)), way: fr(`${F(p, u)}${fac(r)}`, `${F(s, t)}${fac(r)}`), res: fr(X([p, u]), X([s, t])), z: [rat(-r), rat(-t, s)], g: (x) => at(num, x) / at(den, x), h: (x) => (p * x + u) / (s * x + t),
        facts: `$${X(num)} = ${F(p, u)}${fac(r)}$ și $${X(den)} = ${F(s, t)}${fac(r)}$`,
      }
    }
  }
  const items = [one(), one()], made = simplify(items)
  return { ...made, solution: lines('Descompunem scriind termenul în $x$ ca sumă de doi termeni și grupând.', ...letters(items.map((i) => `${i.facts}, deci fracția este $${i.res}$, $${except(i.z)}$.`))) }
}

/** p. 75, ex. 17 g–k */
export function cmAfGrouping(rng: Rng): Made {
  const one = (): S => {
    for (;;) {
      const b = int(rng, 1, 5), p = int(rng, 1, 3), u = nonZero(rng, -7, 7), s = int(rng, 1, 4), t = nonZero(rng, -7, 7)
      if (gcd(p, u) !== 1 || gcd(s, t) !== 1 || p * t === u * s || Math.abs(u) === p * b || Math.abs(t) === s * b) continue
      const num = mul([p, u], [1, 0, -b * b]), den = mul([s, t], [1, 0, -b * b])
      return {
        f: fr(X(num), X(den)), way: fr(`(${X([p, u])})(x^2 - ${b * b})`, `(${X([s, t])})(x^2 - ${b * b})`), res: fr(X([p, u]), X([s, t])),
        z: [rat(-b), rat(b), rat(-t, s)], g: (x) => at(num, x) / at(den, x), h: (x) => (p * x + u) / (s * x + t),
      }
    }
  }
  const made = simplify([one(), one()])
  return { ...made, solution: lines('La numărător și la numitor grupăm termenii doi câte doi și scoatem factorul comun.', made.solution) }
}

/** p. 75, ex. 18 */
export function cmAfTwoVariables(rng: Rng): Made {
  const k = int(rng, 2, 6), m = int(rng, 2, 13), j = int(rng, 2, 4)
  const points = [[1.3, 2.9, 0.4, 1.7], [-2.1, 0.6, 3.3, 0.8]]
  const near = (u: number, v: number) => Math.abs(u - v) < 1e-9
  return {
    text: lines('Scrieți condițiile de existență și simplificați fracțiile:', `a) $${fr(`ax + ${k}ay + bx + ${k}by`, `${m}x(a + b)(x^2 - ${k * k}y^2)`)}$`, `b) $${fr(`mx + nx + ${j}my + ${j}ny`, `mx^3 + nx^3 + ${j ** 3}my^3 + ${j ** 3}ny^3`)}$`),
    solution: lines(
      `a) $ax + ${k}ay + bx + ${k}by = (a + b)(x + ${k}y)$, iar $x^2 - ${k * k}y^2 = (x - ${k}y)(x + ${k}y)$. Fracția este $${fr(1, `${m}x(x - ${k}y)`)}$, cu $x \\ne 0$, $a + b \\ne 0$, $x \\ne \\pm ${k}y$.`,
      `b) $mx + nx + ${j}my + ${j}ny = (m + n)(x + ${j}y)$, iar numitorul este $(m + n)(x^3 + ${j ** 3}y^3) = (m + n)(x + ${j}y)(x^2 - ${j}xy + ${j * j}y^2)$. Fracția este $${fr(1, `x^2 - ${j}xy + ${j * j}y^2`)}$, cu $m + n \\ne 0$, $x \\ne -${j}y$.`,
    ),
    verify: () => points.every(([x, y, a, b]) => near((a * x + k * a * y + b * x + k * b * y) / (m * x * (a + b) * (x * x - k * k * y * y)), 1 / (m * x * (x - k * y))) && near((a * x + b * x + j * a * y + j * b * y) / (a * x ** 3 + b * x ** 3 + j ** 3 * a * y ** 3 + j ** 3 * b * y ** 3), 1 / (x * x - j * x * y + j * j * y * y))),
  }
}

/** p. 75, ex. 19 */
export function cmAfSquareDifferences(rng: Rng): Made {
  let p = 4, t = 4, s = 5
  // (px + u)² − (x − s)², with u chosen so that x + t comes out
  do { p = int(rng, 2, 6); t = int(rng, 1, 6); s = int(rng, 1, 9) } while ((p - 1) * t <= s || (p - 1) * t - s === s)
  const g = p - 1, u = g * t - s, B = X([p + 1, u - s])
  const c = int(rng, 2, 9), k = int(rng, 2, 6), d = int(rng, 1, 7), e = int(rng, 2, 5)
  const near = (l: number, r: number) => Math.abs(l - r) < 1e-9 * Math.max(1, Math.abs(r))
  const points = [[1.3, 2.9, 0.4], [-2.17, 0.63, 3.31]]
  const first = g === 1 ? '' : String(g)
  return {
    text: lines(
      'Scrieți condițiile de existență și simplificați fracțiile:',
      `a) $${fr(`(${X([p, u])})^2 - (x - ${s})^2`, `(${B})(x^2 - ${t * t})`)}$`,
      `b) $${fr(`${c * c} - (${k}x - y)^2`, `(${c} + ${k}x)^2 - y^2`)}$`,
      `c) $${fr(`a^2 - (x + ${d})^2`, `${e}ax - ${e}x^2 - ${e * d}x`)}$`,
    ),
    solution: lines(
      'Folosim $A^2 - B^2 = (A - B)(A + B)$.',
      `a) Numărătorul este $(${X([g, u + s])})(${B}) = ${g === 1 ? `(${lin(t)})` : `${g}(${lin(t)})`}(${B})$. Fracția este $${fr(first || 1, lin(-t))}$, cu $x \\ne \\pm ${t}$, $x \\ne ${q(s - u, p + 1)}$.`,
      `b) $${fr(`(${c} - ${k}x + y)(${c} + ${k}x - y)`, `(${c} + ${k}x - y)(${c} + ${k}x + y)`)} = ${fr(`${c} - ${k}x + y`, `${c} + ${k}x + y`)}$, cu $${c} + ${k}x - y \\ne 0$, $${c} + ${k}x + y \\ne 0$.`,
      `c) $${fr(`(a - x - ${d})(a + x + ${d})`, `${e}x(a - x - ${d})`)} = ${fr(`a + x + ${d}`, `${e}x`)}$, cu $x \\ne 0$, $a - x - ${d} \\ne 0$.`,
    ),
    verify: () => points.every(([x, y, a]) =>
      near(((p * x + u) ** 2 - (x - s) ** 2) / (((p + 1) * x + u - s) * (x * x - t * t)), g / (x - t))
      && near((c * c - (k * x - y) ** 2) / ((c + k * x) ** 2 - y * y), (c - k * x + y) / (c + k * x + y))
      && near((a * a - (x + d) ** 2) / (e * a * x - e * x * x - e * d * x), (a + x + d) / (e * x))),
  }
}

/** p. 76, ex. 20 */
export function cmAfSquaresOfSums(rng: Rng): Made {
  const k = int(rng, 2, 9), j = int(rng, 2, 9), m = int(rng, 1, 4)
  const my = m === 1 ? 'y' : `${m}y`, my2 = m === 1 ? 'y^2' : `${m * m}y^2`
  const near = (l: number, r: number) => Math.abs(l - r) < 1e-9 * Math.max(1, Math.abs(r))
  const points = [[1.3, 2.9, 0.4, 0.7], [-2.17, 0.63, 3.31, -1.9]]
  return {
    text: lines(
      'Scrieți condițiile de existență și simplificați fracțiile:',
      `a) $${fr(`a^2 + b^2 + ${k * k} + ${2 * k}b + 2ab + ${2 * k}a`, `ax + bx + ${k}x - ay - by - ${k}y`)}$`,
      `b) $${fr(`x^2 - ${my2} - ${2 * j}xz + ${j * j}z^2`, `x^2 + ${my2} + ${j * j}z^2 + ${2 * m}xy - ${2 * j}xz - ${2 * j * m}yz`)}$`,
    ),
    solution: lines(
      `a) $${fr(`(a + b + ${k})^2`, `(a + b + ${k})(x - y)`)} = ${fr(`a + b + ${k}`, 'x - y')}$, cu $x \\ne y$, $a + b + ${k} \\ne 0$.`,
      `b) Numărătorul este $(x - ${j}z)^2 - ${my2} = (x - ${my} - ${j}z)(x + ${my} - ${j}z)$, iar numitorul este $(x + ${my} - ${j}z)^2$.`,
      `Fracția este $${fr(`x - ${my} - ${j}z`, `x + ${my} - ${j}z`)}$, cu $x + ${my} - ${j}z \\ne 0$.`,
    ),
    verify: () => points.every(([x, y, z, w]) =>
      near((z * z + w * w + k * k + 2 * k * w + 2 * z * w + 2 * k * z) / ((z + w + k) * x - (z + w + k) * y), (z + w + k) / (x - y))
      && near((x * x - m * m * y * y - 2 * j * x * z + j * j * z * z) / (x * x + m * m * y * y + j * j * z * z + 2 * m * x * y - 2 * j * x * z - 2 * j * m * y * z), (x - m * y - j * z) / (x + m * y - j * z))),
  }
}

/** p. 74, ex. 10 */
export function cmAfUndefinedHard(rng: Rng): Made {
  const [a, b, c] = shuffle(rng, [-8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8]), k = int(rng, 2, 9), n = int(rng, 11, 45)
  let p = 2, r = 3
  do { p = int(rng, 2, 5); r = int(rng, 1, 9) } while (gcd(p, r) !== 1)
  const d = int(rng, 1, 5)
  const pool: { f: string; z: V[]; den: (x: number) => number; why: string }[] = [
    { f: fr(n, X([k, -k * a, 0])), z: [rat(0), rat(a)], den: (x) => k * x * x - k * a * x, why: `${X([k, -k * a, 0])} = ${k}x${fac(-a)}` },
    { f: front(String(-k), `${mono(p * p, ['x', 2])} - ${r * r}`), z: [rat(-r, p), rat(r, p)], den: (x) => p * p * x * x - r * r, why: `${mono(p * p, ['x', 2])} - ${r * r} = (${X([p, -r])})(${X([p, r])})` },
    { f: fr(`${n}x`, X([1, -2 * b, b * b])), z: [rat(b)], den: (x) => (x - b) ** 2, why: `${X([1, -2 * b, b * b])} = ${fac(-b)}^2` },
    { f: fr(`${k}x`, X([k, 0, -k * d * d, 0])), z: [rat(-d), rat(0), rat(d)], den: (x) => k * x * x * x - k * d * d * x, why: `${X([k, 0, -k * d * d, 0])} = ${k}x(x - ${d})(x + ${d})` },
    { f: fr(lin(c), `x${fac(a)}${fac(b)}`), z: [rat(0), rat(-a), rat(-b)], den: (x) => x * (x + a) * (x + b), why: `x${fac(a)}${fac(b)} = 0` },
    { f: fr(X([3, n]), `${k}x${fac(a)}^2${fac(c)}`), z: [rat(0), rat(-a), rat(-c)], den: (x) => k * x * (x + a) ** 2 * (x + c), why: `${k}x${fac(a)}^2${fac(c)} = 0` },
    { f: fr(`${fac(a)}${fac(b)}`, `${fac(-a)}${fac(-b)}${fac(c)}`), z: [rat(a), rat(b), rat(-c)], den: (x) => (x - a) * (x - b) * (x + c), why: `${fac(-a)}${fac(-b)}${fac(c)} = 0` },
  ]
  const items = some(rng, 4, pool)
  return {
    text: lines('Determinați valorile reale ale lui $x$ pentru care fracția nu este definită:', ...letters(items.map((i) => `$${i.f}$`))),
    solution: lines('Descompunem numitorul și căutăm valorile care îl anulează.', ...letters(items.map((i) => `$${i.why}$, deci $x \\in ${zset(i.z)}$.`))),
    verify: () => items.every((i) => i.z.every(([v]) => Math.abs(i.den(v)) < 1e-9)),
  }
}

/** p. 74, ex. 11 */
export function cmAfTwoRatios(rng: Rng): Made {
  const u = int(rng, 1, 5), w = int(rng, 1, 5), t = int(rng, 2, 3), s = pick(rng, [2, 3, 5])
  // x = (p/d)·√r
  const points = [
    { p: pick(rng, [-1, 1]), d: 1, r: 1 },
    { p: 1, d: t, r: 1 },
    { p: -1, d: s, r: s },
  ]
  const data = points.map(({ p, d, r }) => {
    const top = p * p * r - u * d * d, bot = p * p * r + w * d * d
    const E = exact(top, bot), F = exact(p * d, bot, r)
    const x = (p / d) * Math.sqrt(r), arg = surd(p, d, r)
    const call = (n: string) => (arg.includes('frac') ? `${n}\\left(${arg}\\right)` : `${n}(${arg})`)
    return { x, E, F, call, sum: addExact(E, F), prod: exact(top * p * d, bot * bot, r) }
  })
  const items = data.flatMap((v) => [{ v, times: false }, { v, times: true }])
  const chosen = some(rng, 4, items)
  return {
    text: lines(`Se consideră rapoartele $E(x) = ${fr(`x^2 - ${u}`, `x^2 + ${w}`)}$ și $F(x) = ${fr('x', `x^2 + ${w}`)}$. Calculați:`, ...letters(chosen.map(({ v, times: m }) => `$${v.call('E')} ${m ? '\\cdot' : '+'} ${v.call('F')}$`))),
    solution: lines(...letters(chosen.map(({ v, times: m }) => `$${v.call('E')} = ${exactTex(v.E)}$ și $${v.call('F')} = ${exactTex(v.F)}$, deci rezultatul este $${exactTex(m ? v.prod : v.sum)}$.`))),
    verify: () => chosen.every(({ v, times: m }) => {
      const E = (v.x * v.x - u) / (v.x * v.x + w), F = v.x / (v.x * v.x + w)
      return Math.abs((m ? E * F : E + F) - exactValue(m ? v.prod : v.sum)) < 1e-9
    }),
  }
}

/** p. 75, ex. 12 */
export function cmAfCommonDenominator(rng: Rng): Made {
  const n = int(rng, 2, 12), m = int(rng, 2, 12), a = int(rng, 1, 7), [p, r] = shuffle(rng, [2, 3, 4, 5, 7]), k = int(rng, 2, 6), b = nonZero(rng, -7, 7), d = int(rng, 1, 9), e = pick(rng, [2, 3, 5]), h = int(rng, 1, 9) * 2 - 1
  interface D { task: string; cond: string; res: string[]; ok: () => boolean }
  const list = (l: string[]) => l.map((t) => `$${t}$`).join(', ')
  const pairs = (old: ((x: number) => number)[], made: ((x: number) => number)[]) => () => old.every((f, i) => same(f, made[i]))
  const h2 = gcd(h, e) === 1 ? h : h + 2
  const dn = n > 6 ? 5 : 4, l = lcm(k, dn)
  const pool: D[] = [
    { task: `$${fr(n, 'x')}$ și $${fr(m, 'a')}$`, cond: 'a \\ne 0,\\ x \\ne 0', res: [fr(`${n}a`, 'ax'), fr(`${m}x`, 'ax')], ok: () => true },
    {
      task: `$${fr(p, lin(a))}$ și $${fr(r, lin(-a))}$`, cond: `x \\ne \\pm ${a}`, res: [fr(X([p, -p * a]), `x^2 - ${a * a}`), fr(X([r, r * a]), `x^2 - ${a * a}`)],
      ok: pairs([(x) => p / (x + a), (x) => r / (x - a)], [(x) => (p * x - p * a) / (x * x - a * a), (x) => (r * x + r * a) / (x * x - a * a)]),
    },
    {
      task: `$${fr(n, 'x')}$, $${fr(1, `${k}x`)}$ și $${fr(p, lin(b))}$`, cond: except([rat(0), rat(-b)]),
      res: [fr(X([k * n, k * n * b]), `${k}x${fac(b)}`), fr(lin(b), `${k}x${fac(b)}`), fr(`${k * p}x`, `${k}x${fac(b)}`)],
      ok: pairs([(x) => n / x, (x) => 1 / (k * x), (x) => p / (x + b)], [(x) => (k * n * (x + b)) / (k * x * (x + b)), (x) => (x + b) / (k * x * (x + b)), (x) => (k * p * x) / (k * x * (x + b))]),
    },
    {
      task: `$${fr(p, 'x')}$, $${fr('a', dn)}$ și $${fr(-m, `${k}x`)}$`, cond: 'x \\ne 0',
      res: [fr(p * l, `${l}x`), fr(`${l / dn === 1 ? '' : l / dn}ax`, `${l}x`), front(String((-m * l) / k), `${l}x`)],
      ok: () => l % dn === 0 && l % k === 0,
    },
    {
      task: `$${fr(`${n}x`, `x${fac(-a)}`)}$ și $${fr(X([-2, d]), `${fac(-a)}^2`)}$`, cond: except([rat(0), rat(a)]),
      res: [fr(`${n}x${fac(-a)}`, `x${fac(-a)}^2`), fr(X([-2, d, 0]), `x${fac(-a)}^2`)],
      ok: pairs([(x) => (n * x) / (x * (x - a)), (x) => (-2 * x + d) / (x - a) ** 2], [(x) => (n * x * (x - a)) / (x * (x - a) ** 2), (x) => (-2 * x * x + d * x) / (x * (x - a) ** 2)]),
    },
    {
      task: `$${fr(p, X([e, -h2]))}$ și $${fr(lin(-d), `x(${X([e, h2])})`)}$`, cond: except([rat(0), rat(h2, e), rat(-h2, e)]),
      res: [fr(X([p * e, p * h2, 0]), `x(${X([e, -h2])})(${X([e, h2])})`), fr(X(mul([1, -d], [e, -h2])), `x(${X([e, -h2])})(${X([e, h2])})`)],
      ok: pairs([(x) => p / (e * x - h2), (x) => (x - d) / (x * (e * x + h2))], [(x) => (p * e * x * x + p * h2 * x) / (e * e * x ** 3 - h2 * h2 * x), (x) => at(mul([1, -d], [e, -h2]), x) / (e * e * x ** 3 - h2 * h2 * x)]),
    },
  ]
  const items = some(rng, 3, pool)
  return {
    text: lines('Scrieți condițiile de existență și aduceți fracțiile la același numitor:', ...letters(items.map((i) => i.task))),
    solution: lines('Alegem numitorul comun și amplificăm fiecare fracție cu factorii care îi lipsesc.', ...letters(items.map((i) => `$${i.cond}$; fracțiile devin ${list(i.res)}.`))),
    verify: () => items.every((i) => i.ok()),
  }
}

/** p. 75, ex. 13 */
export function cmAfCommonDenominatorLetters(rng: Rng): Made {
  const k = int(rng, 2, 9), m = int(rng, 2, 17), r = int(rng, 1, 7), [c1, c2, c3] = shuffle(rng, [2, 3, 4, 6, 8, 9, 12]), h = nonZero(rng, -7, 7), j = int(rng, 2, 7)
  const l = lcm(lcm(c1, c2), c3)
  const D = `${l}a^2b^3`, E = `ax(a - x)(a + x)`
  const res1 = [fr(mono((k * l) / c1, ['x', 2], ['y', 1], ['b', 2]), D), fr(mono((m * l) / c2, ['b', 1], ['x', 1]), D), front(mono((-r * l) / c3, ['a', 3]), D)]
  const points = [[1.3, 2.9, 0.4], [-2.17, 0.63, 3.31]]
  const near = (u: number, v: number) => Math.abs(u - v) < 1e-9 * Math.max(1, Math.abs(v))
  return {
    text: lines(
      'Scrieți condițiile de existență și aduceți fracțiile la același numitor:',
      `a) $${fr(`${k}x^2y`, `${c1}a^2b`)}$, $${fr(`${m}x`, `${c2}a^2b^2`)}$ și $${front(mono(-r, ['a', 1]), `${c3}b^3`)}$`,
      `b) $${fr(`${j}x`, 'a(a - x)')}$, $${fr('a', 'x(a + x)')}$ și $${fr(lin(h), 'a^2 - x^2')}$`,
    ),
    solution: lines(
      `a) $a \\ne 0$, $b \\ne 0$. Numitorul comun este $${D}$, iar fracțiile devin $${res1[0]}$, $${res1[1]}$, $${res1[2]}$.`,
      `b) $a \\ne 0$, $x \\ne 0$, $x \\ne \\pm a$. Numitorul comun este $${E}$, iar fracțiile devin $${fr(`${j}x^2(a + x)`, E)}$, $${fr('a^2(a - x)', E)}$, $${fr(`ax(${lin(h)})`, E)}$.`,
    ),
    verify: () => points.every(([x, a, b]) => {
      const den = a * x * (a - x) * (a + x)
      return near((j * x) / (a * (a - x)), (j * x * x * (a + x)) / den) && near(a / (x * (a + x)), (a * a * (a - x)) / den) && near((x + h) / (a * a - x * x), (a * x * (x + h)) / den)
        && near((k * x * x) / (c1 * a * a * b), (((k * l) / c1) * x * x * b * b) / (l * a * a * b ** 3)) && near((-r * a) / (c3 * b ** 3), (((-r * l) / c3) * a ** 3) / (l * a * a * b ** 3))
    }),
  }
}

// ---------- Aprofundare ----------

/** p. 76, ex. 21 */
export function cmAfCubics(rng: Rng): Made {
  const sum = (): S => {
    for (;;) {
      const a = nonZero(rng, -4, 4), c = nonZero(rng, -7, 7)
      if (c === -a) continue
      const Q: P = [1, -a, a * a], den = mul(mul([-1], [1, -c]), Q)
      return {
        f: fr(X([1, 0, 0, a ** 3]), X(den)), way: fr(`${fac(a)}(${X(Q)})`, `-${fac(-c)}(${X(Q)})`), res: fr(lin(a), c > 0 ? `${c} - x` : X([-1, c])),
        z: [rat(c)], g: (x) => (x ** 3 + a ** 3) / at(den, x), h: (x) => (x + a) / (c - x),
      }
    }
  }
  const three = (): S => {
    for (;;) {
      const [a, b, c, d] = shuffle(rng, [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5])
      const num = mul(mul([1, a], [1, b]), [1, c]), den = mul(mul([1, a], [1, b]), [1, d])
      return {
        f: fr(X(num), X(den)), way: fr(`${fac(a)}${fac(b)}${fac(c)}`, `${fac(a)}${fac(b)}${fac(d)}`), res: fr(lin(c), lin(d)),
        z: [rat(-a), rat(-b), rat(-d)], g: (x) => at(num, x) / at(den, x), h: (x) => (x + c) / (x + d),
      }
    }
  }
  const grouped = (): S => {
    for (;;) {
      const b = int(rng, 1, 4), p = int(rng, 2, 7), s = int(rng, 2, 7), u = pick(rng, [-1, 1]), t = pick(rng, [-1, 1]) * int(rng, 1, 2)
      if (gcd(p, u) !== 1 || gcd(s, t) !== 1 || p * t === u * s || Math.abs(u) === p * b || Math.abs(t) === s * b) continue
      const num = mul([p, u], [1, 0, -b * b]), den = mul([s, t], [1, 0, -b * b])
      return {
        f: fr(X(num), X(den)), way: fr(`(${X([p, u])})(x^2 - ${b * b})`, `(${X([s, t])})(x^2 - ${b * b})`), res: fr(X([p, u]), X([s, t])),
        z: [rat(-b), rat(b), rat(-t, s)], g: (x) => at(num, x) / at(den, x), h: (x) => (p * x + u) / (s * x + t),
      }
    }
  }
  return simplify([sum(), three(), grouped()])
}

/** p. 76, ex. 22 a–d */
export function cmAfSubstitution(rng: Rng): Made {
  const k = int(rng, 1, 5), m = int(rng, 2, 7), j = int(rng, 1, 5), p = int(rng, 2, 4), v = int(rng, 1, 7), h = int(rng, 1, 4), n = int(rng, 2, 7), w = int(rng, 1, 7)
  const r = v + p * h
  const near = (l: number, o: number) => Math.abs(l - o) < 1e-9 * Math.max(1, Math.abs(o))
  const points = [[1.37, 2.9], [-7.17, 0.63], [11.3, -0.41]]
  const k2 = k === 1 ? '' : String(2 * k), j2 = String(2 * j)
  const pool: { f: string; way: string; ok: (a: number, b: number) => boolean }[] = [
    {
      f: fr(`(a + b)^2 + ${k2 || 2}(a + b) + ${k * k}`, `${m}a^2 + ${m}ab + ${m * k}a`),
      way: `${fr(`(a + b + ${k})^2`, `${m}a(a + b + ${k})`)} = ${fr(`a + b + ${k}`, `${m}a`)}$, cu $a \\ne 0$, $a + b + ${k} \\ne 0$`,
      ok: (a, b) => near(((a + b) ** 2 + 2 * k * (a + b) + k * k) / (m * a * a + m * a * b + m * k * a), (a + b + k) / (m * a)),
    },
    {
      f: fr(`${m}a^2 - ${m}ab - ${m * j}a`, `(a - b)^2 - ${j2}(a - b) + ${j * j}`),
      way: `${fr(`${m}a(a - b - ${j})`, `(a - b - ${j})^2`)} = ${fr(`${m}a`, `a - b - ${j}`)}$, cu $a - b - ${j} \\ne 0$`,
      ok: (a, b) => near((m * a * a - m * a * b - m * j * a) / ((a - b) ** 2 - 2 * j * (a - b) + j * j), (m * a) / (a - b - j)),
    },
    {
      f: fr(`(a + b)^3 + ${3 * k}(a + b)^2 + ${3 * k * k}(a + b) + ${k ** 3}`, `(a + b)^2 - ${k * k}`),
      way: `${fr(`(a + b + ${k})^3`, `(a + b - ${k})(a + b + ${k})`)} = ${fr(`(a + b + ${k})^2`, `a + b - ${k}`)}$, cu $a + b \\ne \\pm ${k}$`,
      ok: (a, b) => near(((a + b) ** 3 + 3 * k * (a + b) ** 2 + 3 * k * k * (a + b) + k ** 3) / ((a + b) ** 2 - k * k), (a + b + k) ** 2 / (a + b - k)),
    },
    {
      f: fr(`(${p}a + ${v})^2 - 2 \\cdot (${p}a + ${v}) \\cdot ${r} + ${r * r}`, `(${n}a + ${w})(a^2 - ${2 * h}a + ${h * h})`),
      way: `${fr(`(${p}a + ${v} - ${r})^2`, `(${n}a + ${w})(a - ${h})^2`)} = ${fr(`${p * p}(a - ${h})^2`, `(${n}a + ${w})(a - ${h})^2`)} = ${fr(p * p, `${n}a + ${w}`)}$, cu $a \\ne ${h}$, $a \\ne ${q(-w, n)}$`,
      ok: (a) => near(((p * a + v) ** 2 - 2 * (p * a + v) * r + r * r) / ((n * a + w) * (a * a - 2 * h * a + h * h)), (p * p) / (n * a + w)),
    },
  ]
  const items = some(rng, 3, pool)
  return {
    text: lines('Scrieți condițiile de existență și simplificați fracțiile:', ...letters(items.map((i) => `$${i.f}$`))),
    solution: lines('Privim suma din paranteză ca pe un singur număr și folosim formulele de calcul prescurtat.', ...letters(items.map((i) => `$${i.way}.`))),
    verify: () => items.every((i) => points.every(([a, b]) => i.ok(a, b))),
  }
}

/** p. 76, ex. 22 e */
export function cmAfPowers(rng: Rng): Made {
  const n = int(rng, 5, 30), k = int(rng, 1, 9), c = k + 1
  const top = `x^{${n}} + ${c}x^{${n - 1}} + ${c}x^{${n - 2}} + \\ldots + ${c}x^2 + ${c}x + ${k}`
  const bot = `x^{${n - 1}} + x^{${n - 2}} + \\ldots + x + 1`
  const S = (x: number, last: number) => Array.from({ length: last + 1 }, (_, i) => x ** i).reduce((s, v) => s + v, 0)
  return {
    text: `Scrieți condițiile de existență și simplificați fracția $${fr(top, bot)}$.`,
    solution: lines(
      `Notăm $S = ${bot}$. Numărătorul este $x \\cdot S + ${k === 1 ? '' : `${k} \\cdot `}S = (${lin(k)}) \\cdot S$, deci fracția este egală cu $${lin(k)}$.`,
      n % 2 === 0 ? `Numitorul are $${n}$ termeni, un număr par, deci se anulează pentru $x = -1$. Condiția este $x \\ne -1$.` : `Numitorul are $${n}$ termeni, un număr impar. Pentru $x \\ne 1$ avem $S = ${fr(`x^{${n}} - 1`, 'x - 1')} \\ne 0$, iar $S = ${n}$ pentru $x = 1$, deci fracția este definită pentru orice $x \\in ${R}$.`,
    ),
    verify: () => [0.4, -0.7, 1.1].every((x) => {
      const num = x ** n + c * (S(x, n - 1) - 1) + k
      return Math.abs(num / S(x, n - 1) - (x + k)) < 1e-6 * Math.max(1, Math.abs(x + k))
    }) && (S(-1, n - 1) === 0) === (n % 2 === 0),
  }
}

/** p. 76, ex. 23 */
export function cmAfShifted(rng: Rng): Made {
  /** (x² + px + e − d)(x² + px + e + d) + d² = (x² + px + e)² */
  const block = (p: number, e: number, d: number) => `(${X([1, p, e - d])})(${X([1, p, e + d])}) + ${d * d}`
  const roots = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]
  const pair = () => {
    for (;;) {
      const [a, b, c] = shuffle(rng, roots)
      if (a + b === 0 || a + c === 0) continue
      const d = int(rng, 1, 4), e = int(rng, 1, 4)
      const P1: P = mul([1, -a], [1, -b]), P2: P = mul([1, -a], [1, -c])
      return { a, b, c, d, e, P1, P2 }
    }
  }
  const one = () => {
    const { a, b, c, d, e, P1, P2 } = pair()
    return {
      f: fr(block(P1[1], P1[2], d), block(P2[1], P2[2], e)),
      why: `Notând cu $t$ partea comună, numărătorul este pătratul $(${X(P1)})^2 = ${fac(-a)}^2${fac(-b)}^2$, iar numitorul este $(${X(P2)})^2 = ${fac(-a)}^2${fac(-c)}^2$. Rezultă $\\left(${fr(lin(-b), lin(-c))}\\right)^2$, $${except([rat(a), rat(c)])}$.`,
      ok: () => same(
        (x) => ((x * x + P1[1] * x + P1[2] - d) * (x * x + P1[1] * x + P1[2] + d) + d * d) / ((x * x + P2[1] * x + P2[2] - e) * (x * x + P2[1] * x + P2[2] + e) + e * e),
        (x) => ((x - b) / (x - c)) ** 2,
      ),
    }
  }
  // (T - s1)(T - s2) / (T - s1), with T - s1 = (x + h)² + 1
  const trinomial = () => {
    const h = nonZero(rng, -4, 4), s1 = int(rng, 1, 4), s2 = s1 === 1 ? int(rng, 2, 3) : int(rng, 1, s1 - 1)
    const T: P = [1, 2 * h, h * h + 1 + s1], res = add(T, [s2], -1)
    return {
      f: fr(`(${X(T)})^2 - ${s1 + s2}(${X(T)}) + ${s1 * s2}`, `${sq(h)} + 1`),
      why: `Cu $t = ${X(T)}$, numărătorul este $t^2 - ${s1 + s2}t + ${s1 * s2} = (t - ${s1})(t - ${s2})$, iar $t - ${s1} = ${sq(h)} + 1 > 0$. Rezultă $t - ${s2} = ${X(res)}$, pentru orice $x \\in ${R}$.`,
      ok: () => same((x) => (at(T, x) ** 2 - (s1 + s2) * at(T, x) + s1 * s2) / ((x + h) ** 2 + 1), (x) => at(res, x)),
    }
  }
  const items = [trinomial(), one()]
  return {
    text: lines('Scrieți condițiile de existență și simplificați fracțiile:', ...letters(items.map((i) => `$${i.f}$`))),
    solution: lines(...letters(items.map((i) => i.why))),
    verify: () => items.every((i) => i.ok()),
  }
}

export const KINDS: Kind8[] = [
  { id: 'viii-cm-alg-fractions', joins: 'viii-alg-fractions', label: '', topic: 'Algebră', forms: {
    1: [cmAfUndefined, cmAfValues, cmAfAmplifyGiven, cmAfAmplifyBinomial, cmAfSimplifyGiven, cmAfSimplifyBy, cmAfMonomials],
    2: [cmAfFactored, cmAfFormulas, cmAfCommonFactor, cmAfTrinomials, cmAfCombined, cmAfNonMonic, cmAfGrouping, cmAfTwoVariables, cmAfSquareDifferences, cmAfSquaresOfSums, cmAfUndefinedHard, cmAfTwoRatios, cmAfCommonDenominator, cmAfCommonDenominatorLetters],
    3: [cmAfCubics, cmAfSubstitution, cmAfPowers, cmAfShifted],
  } },
]
