// Clubul matematicienilor VIII, part I, chapter IV "Variante de subiecte pentru evaluarea sumativă", Varianta 1–10
// (pp. 200–205). No answers in the book. Short items are level 1–2, the longer problems level 2–3; each form joins the
// type it practises. None of the problems has a figure in the book, so the geometry forms set noFig.
// Skipped, pure proofs: V1 ex. 4, V4 ex. 4 (V5 ex. 4b stays as a proof with concrete data).
// Book errors: V1 ex. 2 (with 5/(2 + √11) the result does not simplify), V5 ex. 3 (no lengths are given), V8 ex. 2
// (the definition of E is replaced by the statement of ex. 3).
import { frac, gcd, int, nonZero, pick, root, shuffle, surd, de, type Rng } from './tex'
import type { Made } from './generators'
import { fcBracketSquares, fcCompleteSquareOdd, fcMinimumMore, fcPrimeFourth, fcSubstitution } from './grade8cm6'
import { R, X, fr, lin, lines, near, same, setOf, sgn, show, q, range, type Kind8 } from './alg8'

const items = (...l: string[]) => l.map((t, i) => `${'abcd'[i]}) ${t}`)
const rt = (n: number) => `\\sqrt{${n}}`
/** c·√n with c ≠ 0, the root taken as it is. */
const kr = (c: number, n: number) => (c === 1 ? '' : c === -1 ? '-' : String(c)) + rt(n)
const plus = (t: string) => (t.startsWith('-') ? ` - ${t.slice(1)}` : ` + ${t}`)
const cm = '\\text{ cm}'
const geo = (m: Made): Made => ({ ...m, noFig: true })
const isSq = (n: number) => Number.isInteger(Math.sqrt(n))

// ---------- coordinates, for the checks ----------
type V = [number, number, number]
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const mean = (...p: V[]): V => [0, 1, 2].map((i) => p.reduce((s, v) => s + v[i], 0) / p.length) as V
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = (a: V) => Math.sqrt(dot(a, a))
const dist = (a: V, b: V) => len(sub(a, b))
const normal = (a: V, b: V, c: V) => cross(sub(b, a), sub(c, a))
const toPlane = (p: V, a: V, b: V, c: V) => Math.abs(dot(sub(p, a), normal(a, b, c))) / len(normal(a, b, c))
const toLine = (p: V, a: V, b: V) => len(cross(sub(p, a), sub(b, a))) / dist(a, b)
const cosN = (m: V, n: V) => Math.abs(dot(m, n)) / (len(m) * len(n))
const area = (a: V, b: V, c: V) => len(normal(a, b, c)) / 2

// ---------- short items: numbers ----------

/** V1 1a */
export function cmvSquareQuot(rng: Rng): Made {
  const a = int(rng, 1, 4), d = int(rng, 2, 7), n = int(rng, 1, 3 * d), m = int(rng, 2, 9)
  let k = int(rng, 2, 9)
  while (gcd(m, k) !== 1) k += 1
  const top = a * d - n || 1, b = a * d - top
  const g = gcd(b, d), bn = b / g, bd = d / g
  const num = (a * bd - bn) ** 2 * k, den = bd * bd * m
  const inner = bn < 0 ? `${a} + ${fr(-bn, bd)}` : bn === 0 ? String(a) : `${a} - ${fr(bn, bd)}`
  return {
    text: `Calculați $\\left(${inner}\\right)^2 : ${fr(m, k)}$.`,
    solution: lines('Efectuăm întâi paranteza, apoi ridicarea la putere și împărțirea (înmulțim cu inversa).', show(`\\left(${frac(a * bd - bn, bd)}\\right)^2 \\cdot ${fr(k, m)} = ${frac(num, den)}`)),
    verify: () => near((a - bn / bd) ** 2 / (m / k), num / den),
  }
}

/** V1 1b */
export function cmvIntervalProduct(rng: Rng): Made {
  const l = int(rng, 2, 9), n = int(rng, 2, 4), a = l + n
  const list = range(l, a - 1), p = list.reduce((s, x) => s * x, 1)
  return {
    text: `Produsul numerelor întregi din intervalul $[${l}, a)$, unde $a \\in \\mathbb{N}$, este egal cu $${p}$. Determinați $a$.`,
    solution: lines(`Numerele întregi din interval sunt consecutive, începând cu $${l}$: $${list.join(' \\cdot ')} = ${p}$.`, `Ultimul număr este $${a - 1}$, iar capătul $a$ nu aparține intervalului, deci $a = ${a}$.`),
    verify: () => range(l + 1, 60).filter((t) => range(l, t - 1).reduce((s, x) => s * x, 1) === p).join() === String(a),
  }
}

/** V1 1c */
export function cmvRootSum(rng: Rng): Made {
  const s = pick(rng, [2, 3, 5, 7])
  const ks = shuffle(rng, [2, 3, 4, 5]).slice(0, 3)
  const cs = [int(rng, 2, 9), int(rng, 2, 12), -int(rng, 2, 11)]
  const total = cs.reduce((t, c, i) => t + c * ks[i], 0)
  const expr = cs.map((c, i) => kr(c, ks[i] ** 2 * s)).reduce((o, t) => o + (o ? plus(t) : t), '')
  const out = total === 0 ? '0' : surd(total, 1, s)
  return {
    text: `Calculați $${expr}$.`,
    solution: lines('Scoatem factorii de sub radicali:', show(`${expr} = ${cs.map((c, i) => surd(c * ks[i], 1, s)).reduce((o, t) => o + (o ? plus(t) : t), '')} = ${out}`)),
    verify: () => near(cs.reduce((t, c, i) => t + c * Math.sqrt(ks[i] ** 2 * s), 0), total * Math.sqrt(s)),
  }
}

/** V2 1a */
export function cmvLeastInteger(rng: Rng): Made {
  const s = pick(rng, [2, 3, 5, 6, 7, 10]), k = int(rng, 2, 9), sign = pick(rng, [-1, -1, 1])
  const v = sign * k * Math.sqrt(s), ans = Math.floor(v) + 1
  const lo = Math.floor(Math.sqrt(k * k * s))
  return {
    text: `Determinați cel mai mic număr întreg mai mare decât $${sign < 0 ? '-' : ''}${fr(k * s, rt(s))}$.`,
    solution: lines(`Raționalizăm: $${sign < 0 ? '-' : ''}${fr(k * s, rt(s))} = ${sign < 0 ? '-' : ''}${kr(k, s)} = ${sign < 0 ? '-' : ''}${rt(k * k * s)}$.`, `Cum $${lo} < ${rt(k * k * s)} < ${lo + 1}$, numărul cerut este $${ans}$.`),
    verify: () => ans > (sign * k * s) / Math.sqrt(s) && ans - 1 <= (sign * k * s) / Math.sqrt(s),
  }
}

/** V2 1b */
export function cmvAbsMinusRoot(rng: Rng): Made {
  const n = pick(rng, [2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17, 19]), a = int(rng, 1, 9)
  const big = a * a > n
  const val = big ? `${a}${plus(kr(-2, n))}` : String(-a)
  return {
    text: `Calculați $\\left|${a} - ${rt(n)}\\right| - ${rt(n)}$.`,
    solution: lines(`Cum $${a}^2 = ${a * a} ${big ? '>' : '<'} ${n}$, avem $${a} ${big ? '>' : '<'} ${rt(n)}$, deci $\\left|${a} - ${rt(n)}\\right| = ${big ? `${a} - ${rt(n)}` : `${rt(n)} - ${a}`}$.`, `Rezultatul este $${val}$.`),
    verify: () => near(Math.abs(a - Math.sqrt(n)) - Math.sqrt(n), big ? a - 2 * Math.sqrt(n) : -a),
  }
}

/** V2 1c */
export function cmvRationalise(rng: Rng): Made {
  const n = pick(rng, [2, 3, 5, 6, 7, 10, 11]), a = int(rng, 1, 7), b = int(rng, 1, 4), k = int(rng, 2, 11)
  const d = a * a - b * b * n || 1
  const g = gcd(gcd(k * a, k * b), d) * (d < 0 ? -1 : 1)
  const p = (k * a) / g, r = (k * b) / g, m = d / g
  const top = `${p}${plus(kr(r, n))}`
  const out = m === 1 ? top : m === -1 ? `-${p}${plus(kr(-r, n))}` : fr(top, m)
  const den = `${a} - ${kr(b, n)}`
  return {
    text: `Raționalizați numitorul fracției $${fr(k, den)}$.`,
    solution: lines(`Amplificăm cu conjugata numitorului, $${a} + ${kr(b, n)}$:`, show(`${fr(k, den)} = ${fr(`${k}(${a} + ${kr(b, n)})`, `${a * a} - ${b * b * n}`)} = ${out}`)),
    verify: () => near(k / (a - b * Math.sqrt(n)), (p + r * Math.sqrt(n)) / m),
  }
}

/** V5 1a */
export function cmvAbsRoot(rng: Rng): Made {
  const n = pick(rng, [2, 3, 5, 6, 7, 10, 11]), a = int(rng, 2, 9), b = int(rng, 1, 6)
  const rootBig = b * b * n > a * a
  const val = rootBig ? `${kr(b, n)} - ${a}` : `${a} - ${kr(b, n)}`
  return {
    text: `Calculați $\\left|${a} - ${kr(b, n)}\\right|$.`,
    solution: lines(`Comparăm pătratele: $${a * a} ${rootBig ? '<' : '>'} ${b * b * n}$, deci $${a} ${rootBig ? '<' : '>'} ${kr(b, n)}$.`, `Atunci $\\left|${a} - ${kr(b, n)}\\right| = ${val}$.`),
    verify: () => near(Math.abs(a - b * Math.sqrt(n)), (rootBig ? 1 : -1) * (b * Math.sqrt(n) - a)),
  }
}

/** V5 1c */
export function cmvRootQuotient(rng: Rng): Made {
  const [s, t] = shuffle(rng, [2, 3, 5, 7]).slice(0, 2)
  const a = int(rng, 1, 9), m = int(rng, 2, 5), k = int(rng, 2, 7), b = m * k
  const r = a - k, out = r === 0 ? '0' : surd(r, 1, s)
  return {
    text: `Calculați $${kr(a, s)} - ${kr(b, s * t)} : \\left(${kr(m, t)}\\right)$.`,
    solution: lines('Efectuăm întâi împărțirea:', show(`${kr(b, s * t)} : \\left(${kr(m, t)}\\right) = ${kr(k, s)}`), show(`${kr(a, s)} - ${kr(k, s)} = ${out}`)),
    verify: () => near(a * Math.sqrt(s) - (b * Math.sqrt(s * t)) / (m * Math.sqrt(t)), r * Math.sqrt(s)),
  }
}

/** V6 1a */
export function cmvCompareFractions(rng: Rng): Made {
  const [s, t] = shuffle(rng, [2, 3, 5, 6, 7]).slice(0, 2)
  const m = int(rng, 2, 5), n = int(rng, 2, 5), a = int(rng, 2, 11)
  // the closest numerator for the second one, so that the comparison is not obvious
  let b = Math.max(1, Math.round((a / (m * Math.sqrt(s))) * n * Math.sqrt(t))) + pick(rng, [-1, 0, 1])
  b = Math.max(1, b)
  if (a * a * n * n * t === b * b * m * m * s) b += 1
  const first = a / (m * Math.sqrt(s)) > b / (n * Math.sqrt(t))
  const x = fr(a, kr(m, s)), y = fr(b, kr(n, t))
  return {
    text: `Care dintre numerele $${x}$ și $${y}$ este mai mare?`,
    solution: lines(`Numerele sunt pozitive, deci comparăm pătratele lor: $${q(a * a, m * m * s)}$ și $${q(b * b, n * n * t)}$.`, `Cum $${q(a * a, m * m * s)} ${first ? '>' : '<'} ${q(b * b, n * n * t)}$, mai mare este $${first ? x : y}$.`),
    verify: () => first === a * a * n * n * t > b * b * m * m * s,
  }
}

/** V6 1b */
export function cmvRootProduct(rng: Rng): Made {
  const [l, m, h] = pick(rng, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [9, 12, 15], [7, 24, 25], [24, 7, 25], [20, 21, 29], [12, 16, 20], [9, 40, 41]])
  return {
    text: `Calculați $\\sqrt{${h}^2 - ${m}^2} \\cdot \\sqrt{${h}^2 \\cdot ${m}^2}$.`,
    solution: lines(`$\\sqrt{${h}^2 - ${m}^2} = \\sqrt{${h * h - m * m}} = ${l}$ (nu se poate scoate fiecare termen separat), iar $\\sqrt{${h}^2 \\cdot ${m}^2} = ${h} \\cdot ${m} = ${h * m}$.`, `Rezultatul este $${l} \\cdot ${h * m} = ${l * h * m}$.`),
    verify: () => near(Math.sqrt(h * h - m * m) * Math.sqrt(h * h * m * m), l * h * m),
  }
}

/** V6 1c */
export function cmvDecimalModules(rng: Rng): Made {
  const t = int(rng, 1, 9), a = int(rng, 1, 5), b = int(rng, 1, 5), x = t / 10
  const res = a * 10 - t + b * 10 + t
  const xs = `0{,}${t}`
  return {
    text: `Calculați $|${xs} - ${a}| + |${xs} + ${b}|$.`,
    solution: lines(`Cum $${xs} - ${a} < 0$ și $${xs} + ${b} > 0$, avem $|${xs} - ${a}| = ${a} - ${xs}$ și $|${xs} + ${b}| = ${xs} + ${b}$.`, `Suma este $${a} + ${b} = ${res / 10}$.`),
    verify: () => near(Math.abs(x - a) + Math.abs(x + b), res / 10),
  }
}

/** V8 1a */
export function cmvCompareSquare(rng: Rng): Made {
  const n = pick(rng, [2, 3, 5, 6, 7]), m = int(rng, 1, 4), d = nonZero(rng, -5, 5)
  const s = n + m * m, c = s + d
  const b = `${c} - ${kr(2 * m, n)}`
  return {
    text: `Fie $a = (${rt(n)} - ${m})^2$ și $b = ${b}$. Care dintre numere este mai mare?`,
    solution: lines(`$a = ${n} - ${kr(2 * m, n)} + ${m * m} = ${s} - ${kr(2 * m, n)}$.`, `Comparăm $a$ și $b$: au aceeași parte irațională și $${s} ${d > 0 ? '<' : '>'} ${c}$, deci mai mare este $${d > 0 ? 'b' : 'a'}$.`),
    verify: () => (c - 2 * m * Math.sqrt(n) > (Math.sqrt(n) - m) ** 2) === d > 0,
  }
}

/** V9 1b */
export function cmvGeometricMean(rng: Rng): Made {
  const [s, t] = shuffle(rng, [2, 3, 5, 7]).slice(0, 2), a = int(rng, 2, 7), b = int(rng, 1, 6)
  const [p, r] = a * a * s > b * b * t ? [[a, s], [b, t]] : [[b, t], [a, s]]
  const prod = p[0] ** 2 * p[1] - r[0] ** 2 * r[1]
  if (prod <= 0) return cmvGeometricMean(rng)
  const u = `${kr(p[0], p[1])} - ${kr(r[0], r[1])}`, v = `${kr(r[0], r[1])} + ${kr(p[0], p[1])}`
  return {
    text: `Calculați media geometrică a numerelor $${u}$ și $${v}$.`,
    solution: lines(`Numerele sunt pozitive, iar produsul lor este o diferență de pătrate: $(${u})(${v}) = ${p[0] ** 2 * p[1]} - ${r[0] ** 2 * r[1]} = ${prod}$.`, `Media geometrică este $${rt(prod)}${root(prod) === rt(prod) ? '' : ` = ${root(prod)}`}$.`),
    verify: () => {
      const x = p[0] * Math.sqrt(p[1]), y = r[0] * Math.sqrt(r[1])
      return near(Math.sqrt((x - y) * (y + x)), Math.sqrt(prod))
    },
  }
}

/** V10 1c */
export function cmvCompareSums(rng: Rng): Made {
  for (;;) {
    const a = pick(rng, [2, 3, 5, 6, 7, 10, 11]), b = pick(rng, [2, 3, 5, 6, 7]), k = int(rng, 2, 3)
    const s = a + k * k * b
    const c = int(rng, 2, Math.floor(s / 2)), d = s - c
    if (isSq(c) || isSq(d) || c === d || isSq(a * b) || isSq(c * d) || k * k * a * b === c * d) continue
    const first = k * k * a * b > c * d
    const x = `${rt(a)} + ${kr(k, b)}`, y = `${rt(c)} + ${rt(d)}`
    return {
      text: `Care dintre numerele $${x}$ și $${y}$ este mai mare?`,
      solution: lines(`Numerele sunt pozitive, deci comparăm pătratele: $(${x})^2 = ${s} + ${kr(2 * k, a * b)}$ și $(${y})^2 = ${s} + ${kr(2, c * d)}$.`, `Rămâne să comparăm $${kr(2 * k, a * b)} = ${rt(4 * k * k * a * b)}$ cu $${kr(2, c * d)} = ${rt(4 * c * d)}$.`, `Mai mare este $${first ? x : y}$.`),
      verify: () => Math.sqrt(a) + k * Math.sqrt(b) > Math.sqrt(c) + Math.sqrt(d) === first,
    }
  }
}

/** V3 1a */
export function cmvPeriodicSum(rng: Rng): Made {
  const [p, d] = pick(rng, [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [1, 3], [1, 6], [5, 6]])
  const w = int(rng, 0, 4), c = int(rng, 1, 8), s = pick(rng, [1, 1, -1])
  const num = p * 9 + s * (9 * w + c) * d, den = 9 * d
  return {
    text: `Calculați $${fr(p, d)} ${s > 0 ? '+' : '-'} ${w}{,}(${c})$.`,
    solution: lines(`Scriem numărul periodic ca fracție: $${w}{,}(${c}) = ${fr(9 * w + c, 9)}$.`, show(`${fr(p, d)} ${s > 0 ? '+' : '-'} ${fr(9 * w + c, 9)} = ${q(num, den)}`)),
    verify: () => near(p / d + s * Number(`${w}.${String(c).repeat(14)}`), num / den),
  }
}

/** V4 1a */
export function cmvLargestDecimal(rng: Rng): Made {
  const w = int(rng, 1, 9), a = int(rng, 1, 7), b = int(rng, a + 1, 9)
  const list = shuffle(rng, [
    { t: `${w}{,}${a}${b}`, v: Number(`${w}.${a}${b}`) },
    { t: `${w}{,}(${a}${b})`, v: Number(`${w}.${`${a}${b}`.repeat(7)}`) },
    { t: `${w}{,}${a}(${b})`, v: Number(`${w}.${a}${String(b).repeat(13)}`) },
  ])
  const best = list.reduce((m, x) => (x.v > m.v ? x : m))
  return {
    text: `Care este cel mai mare dintre numerele $${list.map((x) => x.t).join('$; $')}$?`,
    solution: lines(`Scriem primele zecimale: $${w}{,}${a}${b}000\\ldots$, $${w}{,}${a}${b}${a}${b}\\ldots$, $${w}{,}${a}${b}${b}${b}\\ldots$`, `Primele două zecimale coincid; a treia decide, iar $${b} > ${a} > 0$. Cel mai mare este $${w}{,}${a}(${b})$.`),
    verify: () => best.t === `${w}{,}${a}(${b})`,
  }
}

/** V4 1b */
export function cmvIntersectZQ(rng: Rng): Made {
  const k = int(rng, 2, 9), h = int(rng, 2, 5), s = pick(rng, [2, 3, 5, 6, 7]), r = int(rng, 2, 7)
  const [a, b] = shuffle(rng, range(10, 25)).slice(0, 2)
  const odd = 2 * int(rng, 1, 7) + 1
  const elems = [
    { t: String(a), z: true, q: true }, { t: fr(k * h, h), z: true, q: true }, { t: rt(s), z: false, q: false },
    { t: `-${rt(r * r)}`, z: true, q: true }, { t: fr(odd, 2), z: false, q: true }, { t: String(-b), z: true, q: true },
  ]
  const list = shuffle(rng, elems)
  const inZ = list.filter((e) => e.z).map((e) => e.t), inQ = list.filter((e) => e.q).map((e) => e.t)
  return {
    text: `Fie $A = \\left\\{${list.map((e) => e.t).join(';\\ ')}\\right\\}$. Determinați $A \\cap \\mathbb{Z}$ și $A \\cap \\mathbb{Q}$.`,
    solution: lines(`Avem $${fr(k * h, h)} = ${k}$ și $-${rt(r * r)} = -${r}$, numere întregi; $${rt(s)}$ este irațional, iar $${fr(odd, 2)}$ este rațional, dar nu întreg.`, `$A \\cap \\mathbb{Z} = \\left\\{${inZ.join(';\\ ')}\\right\\}$ și $A \\cap \\mathbb{Q} = \\left\\{${inQ.join(';\\ ')}\\right\\}$.`),
    verify: () => inZ.length === 4 && inQ.length === 5 && !Number.isInteger(Math.sqrt(s)) && !Number.isInteger(odd / 2),
  }
}

/** V4 1c */
export function cmvCountIntegers(rng: Rng): Made {
  const a = -int(rng, 2, 12), b = int(rng, 2, 12), l = rng() < 0.5, r = !l
  const first = l ? a : a + 1, last = r ? b : b - 1, n = last - first + 1
  return {
    text: `Câte numere întregi se află în intervalul $${l ? '[' : '('}${a}, ${b}${r ? ']' : ')'}$?`,
    solution: lines(`Numerele întregi din interval sunt $${first}, ${first + 1}, \\ldots, ${last}$.`, `Sunt $${last} - (${first}) + 1 = ${n}$ numere.`),
    verify: () => range(-40, 40).filter((x) => (l ? x >= a : x > a) && (r ? x <= b : x < b)).length === n,
  }
}

/** V4 1d */
export function cmvDecimalForm(rng: Rng): Made {
  const d = pick(rng, [4, 5, 8, 20, 25, 50]), sign = pick(rng, [1, 1, -1])
  let p = int(rng, d + 1, 9 * d)
  while (gcd(p, d) !== 1) p += 1
  const value = (sign * p) / d, text = String(value).replace('.', '{,}')
  const pow = [10, 100, 1000].find((m) => m % d === 0)!
  const s = sign < 0 ? '-' : ''
  return {
    text: `Scrieți sub formă de număr zecimal numărul rațional $${s}${fr(p, d)}$.`,
    solution: lines(`Amplificăm cu $${pow / d}$: $${s}${fr(p, d)} = ${s}${fr((p * pow) / d, pow)} = ${text}$.`),
    verify: () => near(Number(text.replace('{,}', '.')), (sign * p) / d),
  }
}

/** V5 1b */
export function cmvPrimeProbability(rng: Rng): Made {
  const lo = int(rng, 2, 9), hi = lo + int(rng, 6, 14)
  const a = lo * lo + int(rng, 1, 2 * lo), b = hi * hi + int(rng, 1, 2 * hi)
  const set = range(lo + 1, hi)
  const isPrime = (n: number) => n > 1 && range(2, Math.floor(Math.sqrt(n))).every((d) => n % d !== 0)
  const primes = set.filter(isPrime)
  return {
    text: `Fie $A = \\{x \\in \\mathbb{N} \\mid ${rt(a)} < x < ${rt(b)}\\}$. Care este probabilitatea ca, alegând un număr din mulțimea $A$, acesta să fie prim?`,
    solution: lines(`Cum $${lo} < ${rt(a)} < ${lo + 1}$ și $${hi} < ${rt(b)} < ${hi + 1}$, avem $A = ${setOf(set)}$, cu ${de(set.length)} elemente.`, `Numerele prime din $A$ sunt $${primes.join(', ') || '\\text{niciunul}'}$.`, `Probabilitatea este $${fr(primes.length, set.length)}${q(primes.length, set.length) === fr(primes.length, set.length) ? '' : ` = ${q(primes.length, set.length)}`}$.`),
    verify: () => {
      const real = range(0, 40).filter((x) => x > Math.sqrt(a) && x < Math.sqrt(b))
      return real.join() === set.join() && real.filter((n) => range(1, n).filter((d) => n % d === 0).length === 2).length === primes.length
    },
  }
}

// ---------- short items: algebra ----------

/** V7 1a */
export function cmvReciprocalSquares(rng: Rng): Made {
  const k = int(rng, 3, 15), s = pick(rng, [1, -1])
  const res = k * k - 2 * s
  return {
    text: `Dacă $x ${s > 0 ? '+' : '-'} ${fr(1, 'x')} = ${k}$, calculați $x^2 + ${fr(1, 'x^2')}$.`,
    solution: lines(`Ridicăm la pătrat: $x^2 ${s > 0 ? '+' : '-'} 2 + ${fr(1, 'x^2')} = ${k * k}$.`, `Deci $x^2 + ${fr(1, 'x^2')} = ${res}$.`),
    verify: () => {
      const x = (k + Math.sqrt(k * k - 4 * s)) / 2
      return near(x + s / x, k) && near(x * x + 1 / (x * x), res)
    },
  }
}

/** V7 1b */
export function cmvFactorParams(rng: Rng): Made {
  const k = int(rng, 2, 5), a = nonZero(rng, -6, 6)
  let b = nonZero(rng, -9, 9)
  while (gcd(b, k) !== 1 || b === k * a) b += b === -1 ? 2 : 1
  const P = [k, k * a - b, -a * b]
  return {
    text: `Dacă $${X(P)} = (x + a)(${k}x - b)$ pentru orice $x \\in ${R}$, unde $a, b \\in \\mathbb{Z}$, calculați $a + b$.`,
    solution: lines(`$(x + a)(${k}x - b) = ${k}x^2 + (${k}a - b)x - ab$.`, `Identificăm coeficienții: $${k}a - b = ${k * a - b}$ și $ab = ${a * b}$, deci $a = ${a}$, $b = ${b}$ (descompunerea este $(x${sgn(a)})(${k}x${sgn(-b)})$).`, `$a + b = ${a + b}$.`),
    verify: () => same((x) => k * x * x + (k * a - b) * x - a * b, (x) => (x + a) * (k * x - b)),
  }
}

/** V7 1c */
export function cmvValueAt(rng: Rng): Made {
  const b = nonZero(rng, -7, 7), c = nonZero(rng, -9, 9), m = nonZero(rng, -6, 6), n = nonZero(rng, -6, 6), x = nonZero(rng, -4, 4)
  const first = x * x + b * x + c, res = first + (x + m) * (x + n)
  return {
    text: `Fie expresia $E(x) = ${X([1, b, c])} + (${lin(m)})(${lin(n)})$. Calculați $E(${x})$.`,
    solution: lines(`Înlocuim $x = ${x}$: primul grup are valoarea $${first}$, iar produsul este $(${x + m}) \\cdot (${x + n}) = ${(x + m) * (x + n)}$.`, `$E(${x}) = ${res}$.`),
    verify: () => near([2, b + m + n, c + m * n].reduce((s, v) => s * x + v, 0), res),
  }
}

/** V7 1d */
export function cmvMeanExpressions(rng: Rng): Made {
  const p = [nonZero(rng, -7, 7), nonZero(rng, -7, 7), nonZero(rng, -7, 7)]
  const r = p.map((v) => { let t = nonZero(rng, -7, 7); while ((t + v) % 2 !== 0) t = nonZero(rng, -7, 7); return t })
  const names = ['x', 'y', 'z']
  const tx = (c: number[]) => c.reduce((o, v, i) => (v === 0 ? o : o + (o ? (v < 0 ? ' - ' : ' + ') : v < 0 ? '-' : '') + (Math.abs(v) === 1 ? '' : Math.abs(v)) + names[i]), '') || '0'
  const h = p.map((v, i) => (v + r[i]) / 2)
  return {
    text: `Calculați media aritmetică a numerelor $a = ${tx(p)}$ și $b = ${tx(r)}$.`,
    solution: lines(`$a + b = ${tx(p.map((v, i) => v + r[i]))}$.`, `$${fr('a + b', 2)} = ${tx(h)}$.`),
    verify: () => [[1, 2, 3], [-2, 5, 7]].every((pt) => near((p.reduce((s, v, i) => s + v * pt[i], 0) + r.reduce((s, v, i) => s + v * pt[i], 0)) / 2, h.reduce((s, v, i) => s + v * pt[i], 0))),
  }
}

/** V8 1b */
export function cmvSquareDifference(rng: Rng): Made {
  const u = nonZero(rng, -6, 9), v = nonZero(rng, -6, 9), s = pick(rng, [1, -1])
  const S = u * u + v * v, P = u * v
  const sign = s > 0 ? '+' : '-', res = S + 2 * s * P
  return {
    text: `Dacă $x^2 + y^2 = ${S}$ și $xy = ${P}$, calculați $(x ${sign} y)^2$.`,
    solution: lines(`$(x ${sign} y)^2 = x^2 ${sign} 2xy + y^2$.`, `$(x ${sign} y)^2 = ${S} ${sign} 2 \\cdot ${P < 0 ? `(${P})` : P} = ${res}$.`),
    verify: () => (u + s * v) ** 2 === res,
  }
}

/** V8 1c */
export function cmvSquaresRatio(rng: Rng): Made {
  const k = pick(rng, [2, 4, 6])
  // ((kx − p)² − m²) / ((kx − r)² − n²) with the common factor kx − 2t
  const t = int(rng, 1, 6), m = int(rng, 1, 5), n = m + int(rng, 1, 4)
  const p = 2 * t - m, r = 2 * t - n
  const other1 = p - m, other2 = r - n
  const wrap = (c: number, t: string) => (c === 1 ? t : t.includes(' ') ? `${c}(${t})` : `${c}${t}`)
  const sq = (a: number) => (a === 0 ? `(${k}x)^2` : `(${k}x${sgn(-a)})^2`)
  const g1 = gcd(k, other1), g2 = gcd(k, other2)
  const half = (o: number, g: number) => X([k / g, -o / g])
  const up = half(other1, g1), down = half(other2, g2)
  const G = gcd(g1, g2), c1 = g1 / G, c2 = g2 / G
  const top = wrap(c1, up), bot = wrap(c2, down)
  const factor = X([k, -2 * t])
  return {
    text: `Simplificați fracția $${fr(`${sq(p)} - ${m * m}`, `${sq(r)} - ${n * n}`)}$ cu $${factor}$, unde numitorul este nenul.`,
    solution: lines('Descompunem ca diferențe de pătrate:', show(`${fr(`(${factor})${other1 ? `(${X([k, -other1])})` : ` \\cdot ${k}x`}`, `(${factor})${other2 ? `(${X([k, -other2])})` : ` \\cdot ${k}x`}`)}`), `După simplificarea cu $${factor}$ obținem $${fr(top, bot)}$.`),
    verify: () => same((x) => ((k * x - p) ** 2 - m * m) / ((k * x - r) ** 2 - n * n), (x) => (c1 * ((k * x - other1) / g1)) / (c2 * ((k * x - other2) / g2))),
  }
}

/** V8 1d */
export function cmvPowerEquation(rng: Rng): Made {
  const b = pick(rng, [2, 2, 3, 5]), terms = pick(rng, [2, 3]), x = int(rng, 1, b === 2 ? 6 : 3)
  const coeff = range(0, terms - 1).reduce((s, i) => s + b ** i, 0)
  const total = coeff * b ** x
  const sum = range(0, terms - 1).map((i) => (i === 0 ? `${b}^x` : `${b}^{x+${i}}`)).join(' + ')
  return {
    text: `Rezolvați ecuația $${sum} = ${total}$, unde $x \\in \\mathbb{N}$.`,
    solution: lines(`Dăm factor comun $${b}^x$: $${b}^x \\cdot (${range(0, terms - 1).map((i) => b ** i).join(' + ')}) = ${total}$.`, `Deci $${b}^x = ${total} : ${coeff} = ${b ** x}$, de unde $x = ${x}$.`),
    verify: () => range(0, 20).filter((t) => range(0, terms - 1).reduce((s, i) => s + b ** (t + i), 0) === total).join() === String(x),
  }
}

/** V9 1a */
export function cmvMonomialMean(rng: Rng): Made {
  const a = int(rng, 3, 40), b = a + 2 * nonZero(rng, -1, 12)
  const c = Math.abs(b) || 2, m = int(rng, 1, 3), n = int(rng, 1, 3)
  const pw = (v: string, e: number) => (e === 1 ? v : `${v}^${e}`)
  const mono = `${pw('x', m)}${pw('y', n)}`
  const res = (a + c) / 2
  return {
    text: `Calculați media aritmetică a numerelor $${a}${mono}$ și $${c}${mono}$.`,
    solution: lines(`$${fr(`${a}${mono} + ${c}${mono}`, 2)} = ${fr(`${a + c}${mono}`, 2)} = ${Number.isInteger(res) ? `${res === 1 ? '' : res}${mono}` : fr(`${a + c}${mono}`, 2)}$.`),
    verify: () => near((a * 2 ** m * 3 ** n + c * 2 ** m * 3 ** n) / 2, res * 2 ** m * 3 ** n),
  }
}

/** V9 1c */
export function cmvTrinomialSquare(rng: Rng): Made {
  const [s, t] = shuffle(rng, [2, 3, 5, 7]).slice(0, 2), k = nonZero(rng, -5, 5)
  const c = s + t + k * k
  const out = `${c} + ${kr(2, s * t)}${plus(kr(2 * k, s))}${plus(kr(2 * k, t))}`
  return {
    text: `Calculați $(${rt(s)} + ${rt(t)}${sgn(k)})^2$.`,
    solution: lines('Folosim $(a + b + c)^2 = a^2 + b^2 + c^2 + 2ab + 2bc + 2ca$:', show(`(${rt(s)} + ${rt(t)}${sgn(k)})^2 = ${out}`)),
    verify: () => near((Math.sqrt(s) + Math.sqrt(t) + k) ** 2, c + 2 * Math.sqrt(s * t) + 2 * k * Math.sqrt(s) + 2 * k * Math.sqrt(t)),
  }
}

/** V10 1a */
export function cmvExpand(rng: Rng): Made {
  const a = int(rng, 2, 12), b = nonZero(rng, -9, 9)
  const c1 = -2 * b, c0 = -a * a - b * b
  return {
    text: `Calculați $(x + ${a})(x - ${a}) - (${lin(b)})^2$.`,
    solution: lines(`$(x + ${a})(x - ${a}) = x^2 - ${a * a}$ și $(${lin(b)})^2 = ${X([1, 2 * b, b * b])}$.`, `Rezultatul este $${X([c1, c0])}$.`),
    verify: () => same((x) => (x + a) * (x - a) - (x + b) ** 2, (x) => c1 * x + c0),
  }
}

/** V10 1b */
export function cmvTrueFalseFactor(rng: Rng): Made {
  const a = int(rng, 1, 7), b = int(rng, 2, 9), truth = rng() < 0.5
  const s = pick(rng, [1, -1])
  const P = [1, s * (a + b), a * b]
  const [u, v] = truth ? [s * a, s * b] : [-s * a, -s * b]
  return {
    text: `Stabiliți valoarea de adevăr a propoziției: „$${X(P)} = (${lin(u)})(${lin(v)})$, pentru orice $x \\in ${R}$”.`,
    solution: lines(`$(${lin(u)})(${lin(v)}) = ${X([1, u + v, u * v])}$.`, truth ? 'Se obține chiar membrul stâng, deci propoziția este adevărată.' : 'Coeficientul lui $x$ diferă, deci propoziția este falsă.'),
    verify: () => same((x) => x * x + s * (a + b) * x + a * b, (x) => (x + u) * (x + v)) === truth,
  }
}

// ---------- longer problems: algebra and numbers ----------

/** V1 2 */
export function cmvRootPowers(rng: Rng): Made {
  const s = pick(rng, [2, 3, 5, 7]), a = int(rng, 1, 3)
  const b = a + int(rng, 1, 3)
  // √(w + p/s) = c/√s: the mixed numbers under the roots
  const mixed = (c: number) => ({ w: Math.floor((c * c) / s), p: (c * c) % s })
  let c = s + int(rng, 1, 4)
  while ((c * c) % s === 0) c += 1
  let d = c + int(rng, 1, 5)
  while ((d * d) % s === 0) d += 1
  const diff = d - c // (c − d)/√s
  const n = pick(rng, [11, 13, 17, 19, 23]), m = a, k = Math.min(b, 3)
  const n1 = n - m * m, n2 = n - k * k
  const second = m === k ? `${kr(2, n)}` : `${kr(2, n)}${sgn(m - k)}`
  const x = mixed(c), y = mixed(d)
  const M = (v: { w: number; p: number }) => `\\sqrt{${v.w}${fr(v.p, s)}}`
  const first = fr(diff * diff, s)
  const B = m - k, sq = [4 * n + B * B, 4 * B] // (2√n + B)² = sq[0] + sq[1]·√n
  const F = [s * sq[0], s * sq[1]], D = diff * diff
  const g = gcd(gcd(F[0], F[1]), D)
  const [p0, p1, den] = [F[0] / g, F[1] / g, D / g]
  const value = p1 === 0 ? q(p0, den) : den === 1 ? `${p0}${plus(kr(p1, n))}` : fr(`${p0}${plus(kr(p1, n))}`, den)
  const expr = `\\left(${M(x)} - ${M(y)}\\right)^{-2} : \\left(${fr(n1, `${rt(n)} - ${m}`)} + ${fr(n2, `${k} + ${rt(n)}`)}\\right)^{-2}`
  return {
    text: lines('Calculați:', show(expr)),
    solution: lines(
      `Prima paranteză: $${M(x)} - ${M(y)} = ${fr(c, rt(s))} - ${fr(d, rt(s))} = -${fr(diff, rt(s))}$.`,
      `A doua: $${fr(n1, `${rt(n)} - ${m}`)} = ${rt(n)} + ${m}$ și $${fr(n2, `${rt(n)} + ${k}`)} = ${rt(n)} - ${k}$, cu suma $${second}$.`,
      `Cum $u^{-2} : v^{-2} = v^2 : u^2$, rezultatul este $(${second})^2 : ${first} = ${value}$.`,
    ),
    verify: () => {
      const u = Math.sqrt(x.w + x.p / s) - Math.sqrt(y.w + y.p / s)
      const v = n1 / (Math.sqrt(n) - m) + n2 / (k + Math.sqrt(n))
      return near(u ** -2 / v ** -2, (p0 + p1 * Math.sqrt(n)) / den)
    },
  }
}

/** V2 2 */
export function cmvIntegerFraction(rng: Rng): Made {
  const d = int(rng, 2, 5), t = int(rng, 1, d - 1) * pick(rng, [1, -1]), M = int(rng, 4, 12)
  const xs = range(-M + 1, M - 1).filter((x) => (x + t) % d === 0)
  const ks = xs.map((x) => (x + t) / d)
  return {
    text: `Determinați numerele $x \\in (-${M}, ${M})$ pentru care $${fr(`x${sgn(t)}`, d)} \\in \\mathbb{Z}$.`,
    solution: lines(`Notăm $${fr(`x${sgn(t)}`, d)} = k \\in \\mathbb{Z}$, deci $x = ${d}k${sgn(-t)}$.`, `Din $-${M} < ${d}k${sgn(-t)} < ${M}$ rezultă $k \\in ${setOf(ks)}$.`, `Deci $x \\in ${setOf(xs)}$.`),
    verify: () => range(-20, 20).filter((x) => x > -M && x < M && Number.isInteger((x + t) / d)).join() === xs.join(),
  }
}

/** V3 1b–c */
export function cmvModuleSum(rng: Rng): Made {
  const a = int(rng, 1, 6), b = int(rng, 1, 6), S = a + b
  // |x| / S = m/9 gives |x| = mS/9, on the side of the longer part of [-b, a] only
  const long = Math.max(a, b), short = Math.min(a, b)
  const ms = range(1, 8).filter((m) => (m * S) / 9 <= long && (m * S) / 9 > short)
  if (!ms.length) return cmvModuleSum(rng)
  const m = pick(rng, ms), sign = a > b ? 1 : -1
  const v = q(sign * m * S, 9)
  return {
    text: lines(...items(`Arătați că $|${lin(-a)}| + |${lin(b)}| = ${S}$, pentru orice $x \\in [-${b}, ${a}]$.`, `Determinați numărul real $x \\in [-${b}, ${a}]$ pentru care $${fr('|x|', `|${lin(-a)}| + |${lin(b)}|`)} = 0{,}(${m})$.`)),
    solution: lines(`a) Pentru $x \\in [-${b}, ${a}]$ avem $${lin(-a)} \\le 0$ și $${lin(b)} \\ge 0$, deci suma este $${a} - x + x + ${b} = ${S}$.`, `b) Ecuația devine $${fr('|x|', S)} = ${fr(m, 9)}$, deci $|x| = ${q(m * S, 9)}$.`, `Dintre cele două valori, în interval se află doar $x = ${v}$.`),
    verify: () => {
      const root_ = (sign * m * S) / 9
      const f = (x: number) => Math.abs(x) / (Math.abs(x - a) + Math.abs(x + b))
      const ok = (x: number) => x >= -b && x <= a && near(f(x), m / 9)
      return ok(root_) && !ok(-root_) && [-b, (a - b) / 2, a].every((x) => near(Math.abs(x - a) + Math.abs(x + b), S))
    },
  }
}

/** Tuples (u, v, p, s, r): p²u − v = s²u − r²v = s + pr > 0. */
const TRIPLES: [number, number, number, number, number][] = []
for (const u of [2, 3, 5, 6, 7, 10, 11]) for (const v of [2, 3, 5, 6, 7, 10, 11, 13]) for (let p = 1; p <= 9; p++) for (let s = 1; s <= 12; s++) for (let r = 1; r <= 9; r++) {
  const D = p * p * u - v
  if (u !== v && D > 0 && D === s * s * u - r * r * v && D === s + p * r) TRIPLES.push([u, v, p, s, r])
}

/** V3 2 */
export function cmvConjugateChain(rng: Rng): Made {
  const [u, v, p, s, r] = pick(rng, TRIPLES)
  let c = int(rng, 1, 4)
  if ((c * (v - u)) % 2 !== 0) c *= 2
  const w = (c * (v - u)) / 2, D = p * p * u - v
  const A = q(c, 2)
  // the second part: (A + t)^N + (A + t)^(-M)
  const base = pick(rng, [1, -1]), t = base - c / 2
  const N = 2000 + int(rng, 1, 30), M = 2000 + int(rng, 1, 30)
  const res = base ** N + base ** M
  const inner = `A${t === 0 ? '' : ` ${t > 0 ? '+' : '-'} ${q(Math.abs(Math.round(2 * t)), 2)}`}`
  const pair = `\\left(${inner}\\right)^{${N}} + \\left(${inner}\\right)^{-${M}}`
  const t1 = fr(c * s, `${kr(p, u)} - ${rt(v)}`), t2 = fr(w, `${rt(v)} - ${rt(u)}`), t3 = fr(c * p, `${kr(s, u)} + ${kr(r, v)}`)
  const def = `A = \\left(${t1} - ${t2} - ${t3}\\right) : (${rt(v)} - ${rt(u)})`
  return {
    text: lines(`Fie $${def}$.`, ...items(`Arătați că $A = ${A}$.`, `Calculați $${pair}$.`)),
    solution: lines(
      `a) Ambii numitori $${kr(p, u)} - ${rt(v)}$ și $${kr(s, u)} + ${kr(r, v)}$ se raționalizează cu $${D}$:`,
      show(`${t1} - ${t3} = ${fr(`${c * s}(${kr(p, u)} + ${rt(v)}) - ${c * p}(${kr(s, u)} - ${kr(r, v)})`, D)} = ${kr(c, v)}`),
      `Apoi $${t2} = ${fr(`${w === 1 ? '' : w}(${rt(v)} + ${rt(u)})`, v - u)}$, deci paranteza este $${c === 2 ? '' : q(c, 2)}(${rt(v)} - ${rt(u)})$ și $A = ${A}$.`,
      `b) Baza puterilor este $${inner} = ${base}$, deci rezultatul este $${res}$.`,
    ),
    verify: () => {
      const [a, b] = [Math.sqrt(u), Math.sqrt(v)]
      const val = ((c * s) / (p * a - b) - w / (b - a) - (c * p) / (s * a + r * b)) / (b - a)
      return Math.abs(val - c / 2) < 1e-6 && near(c / 2 + t, base) && base ** N + base ** M === res
    },
  }
}

/** V4 2 */
export function cmvMidpointInterval(rng: Rng): Made {
  for (;;) {
    const r = pick(rng, [2, 3, 5, 7]), k = int(rng, 2, 7)
    const top = k * Math.sqrt(r), p = Math.floor(top), n = 100 * int(rng, 3, 30) + int(rng, 1, 99)
    const D = 10 ** Math.ceil(Math.log10((n + 1) / (top - p)))
    if (D > 1e7) continue
    const A = fr(`${p} + ${kr(k, r)}`, 2)
    return {
      text: lines(...items(`Arătați că numărul $A = ${A}$ se află în intervalul $(${p}, ${kr(k, r)})$.`, `Dați exemplu de ${de(n)} numere raționale din intervalul $(${p}, ${kr(k, r)})$.`)),
      solution: lines(`a) Cum $${p * p} < ${k * k * r}$, avem $${p} < ${kr(k, r)}$. $A$ este media aritmetică a capetelor intervalului, deci $${p} < A < ${kr(k, r)}$.`, `b) De exemplu, numerele $${p} + ${fr('j', D)}$, cu $j \\in \\{1, 2, \\ldots, ${n}\\}$: sunt raționale și cel mai mare, $${p} + ${fr(n, D)}$, este mai mic decât $${kr(k, r)}$.`),
      verify: () => p < (p + top) / 2 && (p + top) / 2 < top && p + 1 / D > p && p + n / D < top,
    }
  }
}

/** V6 2 */
export function cmvConjugatePair(rng: Rng): Made {
  for (;;) {
    const m = pick(rng, [3, 5, 6, 7, 10, 11, 13]), n = pick(rng, [2, 3, 5, 6, 7])
    if (m <= n) continue
    const d = m - n, sum = (2 * Math.sqrt(m)) / d
    const lo = Math.ceil(sum * 5) - 1, hi = lo + int(rng, 1, 2)
    const low = lo - (hi === lo + 1 ? int(rng, 0, 1) : 0)
    const S = surd(2, d, m)
    return {
      text: lines(`Fie numerele reale $a = ${rt(m)} - ${rt(n)}$ și $b = ${rt(m)} + ${rt(n)}$.`, ...items(`Arătați că $${fr(1, 'a')} + ${fr(1, 'b')} \\in \\left(${q(low, 5)}, ${q(hi, 5)}\\right)$.`, 'Calculați media aritmetică a numerelor $a$ și $b$.', 'Calculați $(a - b)^2$.')),
      solution: lines(`a) $${fr(1, 'a')} + ${fr(1, 'b')} = ${fr('a + b', 'ab')} = ${fr(kr(2, m), d)} = ${S}$. Comparând pătratele, $${q(low, 5)} < ${S} < ${q(hi, 5)}$.`, `b) $${fr('a + b', 2)} = ${rt(m)}$.`, `c) $(a - b)^2 = (-${kr(2, n)})^2 = ${4 * n}$.`),
      verify: () => {
        const a = Math.sqrt(m) - Math.sqrt(n), b = Math.sqrt(m) + Math.sqrt(n)
        const t = 1 / a + 1 / b
        return t > low / 5 && t < hi / 5 && near((a + b) / 2, Math.sqrt(m)) && near((a - b) ** 2, 4 * n)
      },
    }
  }
}

/** V9 2 */
export function cmvNestedRoots(rng: Rng): Made {
  const t = pick(rng, [1, 1, 2, 3]), Q = t * t
  const P = pick(rng, [2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17, 19].filter((v) => v > Q))
  const d = P - Q
  const a = `\\sqrt{${P + Q} + ${kr(2 * t, P)}}`, b = `\\sqrt{${P + Q} - ${kr(2 * t, P)}}`
  const last = q(-2 * t, d)
  return {
    text: lines(`Se consideră numerele reale $a = ${a}$ și $b = ${b}$.`, ...items(`Arătați că $a \\cdot b = ${d}$.`, `Arătați că $a^2 - 2ab + b^2 = ${4 * Q}$.`, `Arătați că $${fr(1, 'a')} - ${fr(1, 'b')} \\in \\mathbb{Q}$.`)),
    solution: lines(`Sub radicali sunt pătrate: $${P + Q} \\pm ${kr(2 * t, P)} = (${rt(P)} \\pm ${t})^2$, deci $a = ${rt(P)} + ${t}$ și $b = ${rt(P)} - ${t}$.`, `a) $a \\cdot b = ${P} - ${Q} = ${d}$.`, `b) $a^2 - 2ab + b^2 = (a - b)^2 = ${2 * t}^2 = ${4 * Q}$.`, `c) $${fr(1, 'a')} - ${fr(1, 'b')} = ${fr('b - a', 'ab')} = ${last} \\in \\mathbb{Q}$.`),
    verify: () => {
      const x = Math.sqrt(P + Q + 2 * t * Math.sqrt(P)), y = Math.sqrt(P + Q - 2 * t * Math.sqrt(P))
      return near(x * y, d) && near(x * x - 2 * x * y + y * y, 4 * Q) && near(1 / x - 1 / y, (-2 * t) / d)
    },
  }
}

/** V5 2 */
export function cmvRatioSum(rng: Rng): Made {
  const m = pick(rng, [3, 4, 5, 7, 8, 9])
  let k = int(rng, 1, 9)
  while (k === m) k += 1
  const n = int(rng, 5, 9), N = n - 1
  const F = (x: number) => (x ** 3 + k * x * x - m * m * x - k * m * m) / (x ** 3 - m * m * x)
  const bad = `${R} \\setminus \\{-${m}, 0, ${m}\\}`
  const terms = range(2, n).map((i) => `F(${i * (i + 1)})`)
  // S = (number of terms) + k(1/2 − 1/(n+1))
  const num = N * 2 * (n + 1) + k * (n - 1), den = 2 * (n + 1)
  const roots = setOf([-k, 1])
  return {
    text: lines(`Fie $F(x) = ${fr(X([1, k, -m * m, -k * m * m]), X([1, 0, -m * m, 0]))}$, unde $x \\in ${bad}$.`, ...items(`Arătați că $F(x) = ${fr(lin(k), 'x')}$.`, `Determinați numerele reale $t$ pentru care $F(t) = t + ${k}$.`, `Calculați $S = ${terms[0]} + ${terms[1]} + ${terms[2]} + \\ldots + ${terms[terms.length - 1]}$.`)),
    solution: lines(`a) $${X([1, k, -m * m, -k * m * m])} = (${lin(k)})(x^2 - ${m * m})$ și $${X([1, 0, -m * m, 0])} = x(x^2 - ${m * m})$; simplificăm.`, `b) $${fr(`t + ${k}`, 't')} = t + ${k} \\Leftrightarrow (t + ${k})(1 - t) = 0$, deci $t \\in ${roots}$.`, `c) $F(x) = 1 + ${fr(k, 'x')}$, iar termenii sunt $F(i(i+1))$, cu $i = 2, \\ldots, ${n}$. Cum $${fr(1, 'i(i+1)')} = ${fr(1, 'i')} - ${fr(1, 'i+1')}$.`, `$S = ${N} + ${k === 1 ? '' : `${k} \\cdot `}\\left(${fr(1, 2)} - ${fr(1, n + 1)}\\right) = ${q(num, den)}$.`),
    verify: () => same(F, (x) => (x + k) / x) && near(F(1), 1 + k) && near(F(-k), 0) && near(range(2, n).reduce((s, i) => s + F(i * (i + 1)), 0), num / den),
  }
}

/** V7 2 */
export function cmvExpressionProduct(rng: Rng): Made {
  const m = int(rng, 2, 7), c = int(rng, 2, 6), k = c + int(rng, 1, 6), n = pick(rng, [2, 3, 4, 5, 6, 7].filter((v) => v !== m))
  const p = k + c, r = m * (k - c)
  const E = (x: number) => (p * x - r * x * x) / (1 - m * m * x * x) - ((c * x) / (1 - (m - 1) * x - m * x * x)) * (1 + (n * x + x * x) / (x + n))
  const a = `${p}x - ${r}x^2`, b = `1 - ${m * m}x^2`, d = `1 - ${m - 1 === 1 ? '' : m - 1}x - ${m}x^2`
  const out = fr(`${k}x`, `${m}x + 1`)
  return {
    text: lines(`Fie $E(x) = ${fr(a, b)} - ${fr(`${c}x`, d)} \\cdot \\left(1 + ${fr(`${n}x + x^2`, `x + ${n}`)}\\right)$, unde $x \\in ${R} \\setminus \\left\\{\\pm${fr(1, m)};\\ -1;\\ -${n}\\right\\}$.`, ...items(`Arătați că $(x + 1)(1 - ${m}x) = ${d}$.`, `Rezolvați în $${R}$ ecuația $${b} = 0$.`, `Arătați că $E(x) = ${out}$.`)),
    solution: lines(`a) $(x + 1)(1 - ${m}x) = x - ${m}x^2 + 1 - ${m}x = ${d}$.`, `b) $(1 - ${m}x)(1 + ${m}x) = 0$, deci $x \\in \\left\\{-${fr(1, m)};\\ ${fr(1, m)}\\right\\}$.`, `c) Paranteza este $1 + x$, deci al doilea termen este $${fr(`${c}x`, `1 - ${m}x`)}$.`, show(`E(x) = ${fr(`${a} - ${c}x(1 + ${m}x)`, `(1 - ${m}x)(1 + ${m}x)`)} = ${fr(`${k}x(1 - ${m}x)`, `(1 - ${m}x)(1 + ${m}x)`)} = ${out}`)),
    verify: () => same(E, (x) => (k * x) / (m * x + 1)) && same((x) => (x + 1) * (1 - m * x), (x) => 1 - (m - 1) * x - m * x * x) && near(1 - m * m * (1 / m) ** 2, 0),
  }
}

/** V7 3 */
export function cmvSumOfPowers(rng: Rng): Made {
  const m = int(rng, 2, 9), N = 4 * int(rng, 3, 30), dv = pick(rng, [3, 5, 15, 30])
  const lhs = `${m} + x - ${m}x^2 - x^3`
  const fact = `(x + 1)(x + ${m})(1 - x)`
  const E = (x: number) => (x / (x * x - x) + (x + m) / (m + x - m * x * x - x ** 3) + (x * x) / (x * x + x)) * (x - 1 / x)
  return {
    text: lines(...items(
      `Simplificați raportul $${fr('x', 'x^2 - x')}$, unde $x \\in ${R} \\setminus \\{0, 1\\}$.`,
      `Arătați că $${lhs} = ${fact}$.`,
      `Fie $E(x) = \\left(${fr('x', 'x^2 - x')} + ${fr(`x + ${m}`, lhs)} + ${fr('x^2', 'x^2 + x')}\\right) \\cdot \\left(x - ${fr(1, 'x')}\\right)$, unde $x \\in ${R} \\setminus \\{-${m}, -1, 0, 1\\}$. Arătați că $E(x) = x$.`,
      `Arătați că $n = E(2) + E(2^2) + \\ldots + E(2^{${N}})$ este divizibil cu $${dv}$.`,
    )),
    solution: lines(`a) $${fr('x', 'x(x - 1)')} = ${fr(1, 'x - 1')}$.`, `b) $${lhs} = x + ${m} - x^2(x + ${m}) = (x + ${m})(1 - x^2) = ${fact}$.`, `c) Paranteza este $${fr(1, 'x - 1')} - ${fr(1, '(x - 1)(x + 1)')} + ${fr('x', 'x + 1')} = ${fr('x^2', 'x^2 - 1')}$, iar $x - ${fr(1, 'x')} = ${fr('x^2 - 1', 'x')}$, deci $E(x) = x$.`, `d) $n = 2 + 2^2 + \\ldots + 2^{${N}} = 2^{${N + 1}} - 2 = 2(16^{${N / 4}} - 1)$. Cum $16^{${N / 4}} - 1$ este divizibil cu $16 - 1 = 15$, $n$ este divizibil cu $30$${dv === 30 ? '' : `, deci și cu $${dv}$`}.`),
    verify: () => {
      let n = 0n
      for (let i = 1; i <= N; i++) n += 2n ** BigInt(i)
      return n % BigInt(dv) === 0n && same(E, (x) => x) && same((x) => m + x - m * x * x - x ** 3, (x) => (x + 1) * (x + m) * (1 - x))
    },
  }
}

/** V8 2 */
export function cmvTelescopicSum(rng: Rng): Made {
  const k = int(rng, 2, 12), N = 2000 + int(rng, 1, 40), s = int(rng, 2, 4)
  const E = (x: number) => k / x - k / (x + 1)
  const num = k * (N + 1 - s), den = s * (N + 1)
  return {
    text: lines(`Fie $E(x) = ${fr(k, 'x')} - ${fr(k, 'x + 1')}$, unde $x \\in ${R} \\setminus \\{-1, 0\\}$.`, ...items(`Arătați că $E(x) = ${fr(k, 'x(x + 1)')}$.`, `Calculați $E(${s}) + E(${s + 1}) + \\ldots + E(${N})$.`)),
    solution: lines(`a) $E(x) = ${fr(`${k}(x + 1) - ${k}x`, 'x(x + 1)')} = ${fr(k, 'x(x + 1)')}$.`, `b) În sumă termenii vecini se reduc: $${k}\\left(${fr(1, s)} - ${fr(1, N + 1)}\\right) = ${q(num, den)}$.`),
    verify: () => same(E, (x) => k / (x * (x + 1))) && Math.abs(range(s, N).reduce((t, x) => t + k / (x * (x + 1)), 0) - num / den) < 1e-9,
  }
}

/** V8 3 */
export function cmvQuotientIdentity(rng: Rng): Made {
  const n = int(rng, 2, 9), d = int(rng, 1, 9)
  const first = fr('x + 1', `x^2 + ${d}`), a = fr(`x + ${n - 1}`, `${n}x - ${n}`), b = fr(1, 'x - 1')
  const out = fr(`${n}x`, `x^2 + ${d}`)
  const f = (x: number) => ((x + 1) / (x * x + d) / ((x + n - 1) / (n * x - n) - 1 / (x - 1))) * (1 - 1 / (x + 1))
  return {
    text: `Arătați că $${first} : \\left(${a} - ${b}\\right) \\cdot \\left(1 - ${fr(1, 'x + 1')}\\right) = ${out}$, pentru orice $x \\in ${R} \\setminus \\{-1, 1\\}$.`,
    solution: lines(`Prima paranteză: $${fr(`x + ${n - 1} - ${n}`, `${n}(x - 1)`)} = ${fr(1, n)}$.`, `A doua paranteză: $1 - ${fr(1, 'x + 1')} = ${fr('x', 'x + 1')}$.`, show(`${first} \\cdot ${n} \\cdot ${fr('x', 'x + 1')} = ${out}`)),
    verify: () => same(f, (x) => (n * x) / (x * x + d)),
  }
}

/** V9 3 */
export function cmvPositiveExpression(rng: Rng): Made {
  const c = pick(rng, [2, 3, 5, 7])
  const r = pick(rng, c === 2 ? [2, 1] : [c, 1])
  const d = c / r
  const k = pick(rng, [1, 2, 3].filter((v) => v * v < 4 * d))
  const m = pick(rng, [2, 3, 4, 5, 6].filter((v) => v !== k))
  const s = pick(rng, [2, 3, 5, 7])
  // E(1 − √s) = (1 + s + k + d) − (2 + k)√s
  const A = 1 + s + k + d, B = 2 + k
  const value = A - B * Math.sqrt(s), bound = Math.floor(value) + 1
  const E = (x: number) => x / (x + m) / (1 / (x * x + (m + k) * x + m * k)) + 1 / ((r * (x * x - c)) / ((x * Math.sqrt(c) - c) * (x * Math.sqrt(c) + c)))
  const half = q(k, 2), rest = q(4 * d - k * k, 4)
  const bad = `${R} \\setminus \\{-${m}, -${k}, \\pm ${rt(c)}\\}`
  const trinom = X([1, k, d])
  return {
    text: lines(`Fie $E(x) = ${fr('x', `x + ${m}`)} : ${fr(1, X([1, m + k, m * k]))} + \\left[${fr(`${r === 1 ? '' : r}${r === 1 ? `x^2 - ${c}` : `(x^2 - ${c})`}`, `(x${rt(c)} - ${c})(x${rt(c)} + ${c})`)}\\right]^{-1}$, unde $x \\in ${bad}$.`, ...items(`Arătați că $E(x) = ${trinom}$.`, `Arătați că $E(1 - ${rt(s)}) < ${bound}$.`, 'Arătați că $E(x) > 0$, pentru orice $x$ din domeniu.')),
    solution: lines(`a) $${X([1, m + k, m * k])} = (x + ${k})(x + ${m})$, deci primul termen este $x(x + ${k})$. Numitorul din paranteza mare este $${c}(x^2 - ${c})$, deci ultimul termen este $${d}$. Așadar $E(x) = ${trinom}$.`, `b) $E(1 - ${rt(s)}) = ${A} - ${kr(B, s)} < ${bound}$ (comparăm $${A - bound}$ cu $${kr(B, s)}$).`, `c) $E(x) = \\left(x + ${half}\\right)^2 + ${rest} > 0$.`),
    verify: () => same(E, (x) => x * x + k * x + d) && E(1 - Math.sqrt(s)) < bound && near(E(1 - Math.sqrt(s)), value) && 4 * d > k * k,
  }
}

/** V10 2 */
export function cmvQuotientFractions(rng: Rng): Made {
  const m = int(rng, 2, 7), b = int(rng, 1, 6), a = b + int(rng, 1, 6), c = (a - b) * m
  const out = fr(a + b, '2x'), shown = gcd(a + b, 2) === 2 ? fr((a + b) / 2, 'x') : out
  const f = (x: number) => (a / (x - m) + b / (x + m) - c / (x * x - m * m)) / ((x * x + m * m) / (x * x - m * m) + 1)
  return {
    text: `Arătați că $\\left(${fr(a, `x - ${m}`)} + ${fr(b, `x + ${m}`)} - ${fr(c, `x^2 - ${m * m}`)}\\right) : \\left(${fr(`x^2 + ${m * m}`, `x^2 - ${m * m}`)} + 1\\right) = ${shown}$, pentru orice $x \\in ${R} \\setminus \\{-${m}, 0, ${m}\\}$.`,
    solution: lines(`Prima paranteză: $${fr(`${a}(x + ${m}) + ${b === 1 ? '' : b}(x - ${m}) - ${c}`, `x^2 - ${m * m}`)} = ${fr(`${a + b}x`, `x^2 - ${m * m}`)}$.`, `A doua paranteză: $${fr('2x^2', `x^2 - ${m * m}`)}$.`, `Împărțind, obținem $${fr(`${a + b}x`, '2x^2')} = ${shown}$.`),
    verify: () => same(f, (x) => (a + b) / (2 * x)),
  }
}

/** V10 3 */
export function cmvBookExpression(rng: Rng): Made {
  const qq = pick(rng, [2, 3, 4, 5, 6]), t = qq - 1, s = qq * qq - qq + 1
  const n = pick(rng, [2, 6, 12, 20]), v = Math.sqrt(4 * n + 1)
  const c = pick(rng, [2, 3, 5]), j = int(rng, 1, 4)
  const E = (x: number) => (1 / (x - qq) + ((s - x * x) / (x - 1)) * (1 / (x - qq))) / (1 / (1 - x))
  const sols = [v - t, -v - t].filter((x) => x !== 1 && x !== qq).sort((a, b) => a - b)
  const out = `x + ${t}`
  // the values a for which E(a√c) has no meaning, inside (−j, ∞)
  const holes = [1, qq].map((h) => ({ tex: surd(h, c, c), val: h / Math.sqrt(c) }))
  const set = `(-${j}, +\\infty) \\setminus \\left\\{${[{ tex: '1', val: 1 }, { tex: String(qq), val: qq }, ...holes].sort((a, b) => a.val - b.val).map((h) => h.tex).join(';\\ ')}\\right\\}`
  const left = `${j} - E(a${rt(c)})`, right = `${kr(j, c)} - E(a)`
  return {
    text: lines(`Fie $E(x) = \\left(${fr(1, `x - ${qq}`)} + ${fr(`${s} - x^2`, 'x - 1')} \\cdot ${fr(1, `x - ${qq}`)}\\right) : ${fr(1, '1 - x')}$.`, ...items(
      'Determinați valorile reale ale lui $x$ pentru care expresia este definită.',
      `Arătați că $E(x) = ${out}$.`,
      `Determinați $x$ pentru care $E(x) + ${kr(2, n)} = ${fr(1, `E(x) - ${kr(2, n)}`)}$.`,
      `Determinați numerele reale $a$ pentru care $${left} < ${right}$.`,
    )),
    solution: lines(`a) $x \\in ${R} \\setminus \\{1, ${qq}\\}$.`, `b) Paranteza este $${fr(`x - 1 + ${s} - x^2`, `(x - 1)(x - ${qq})`)}$; înmulțind cu $1 - x$ obținem $${fr(X([1, -1, 1 - s]), `x - ${qq}`)} = ${out}$.`, `c) $(E(x))^2 - ${4 * n} = 1$, deci $E(x) = \\pm ${v}$, adică $x \\in ${setOf([-v - t, v - t])}$. ${sols.length < 2 ? `Păstrăm doar valoarea din domeniu: $x = ${sols[0]}$.` : 'Ambele valori sunt în domeniu.'}`, `d) $${j} - a${rt(c)} - ${t} < ${kr(j, c)} - a - ${t}$, adică $-a(${rt(c)} - 1) < ${j}(${rt(c)} - 1)$, deci $a > -${j}$.`, `Cerem ca $a$ și $a${rt(c)}$ să fie diferite de $1$ și de $${qq}$: $a \\in ${set}$.`),
    verify: () => {
      const good = sols.every((x) => near(E(x) + 2 * Math.sqrt(n), 1 / (E(x) - 2 * Math.sqrt(n)))) && sols.length > 0
      const ineq = [-j - 0.5, -j + 0.01, 0.3, 7.7, -9].every((a) => (j - E(a * Math.sqrt(c)) < j * Math.sqrt(c) - E(a)) === a > -j)
      return same(E, (x) => x + t) && good && ineq
    },
  }
}

// ---------- geometry ----------

const cube = (a: number) => {
  const A: V = [0, 0, 0], B: V = [a, 0, 0], C: V = [a, a, 0], D: V = [0, a, 0]
  const up = (p: V): V => [p[0], p[1], a]
  return { A, B, C, D, A1: up(A), B1: up(B), C1: up(C), D1: up(D) }
}
/** A right prism on an equilateral triangle. */
const prism = (a: number, h: number) => {
  const A: V = [0, 0, 0], B: V = [a, 0, 0], C: V = [a / 2, (a * Math.sqrt(3)) / 2, 0]
  const up = (p: V): V => [p[0], p[1], h]
  return { A, B, C, A1: up(A), B1: up(B), C1: up(C) }
}

/** V1 3 */
export function cmvCentroidPlane(rng: Rng): Made {
  const k = pick(rng, [3, 6, 9]), t = int(rng, 1, 5)
  const [p, r, h] = pick(rng, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [9, 12, 15], [8, 15, 17], [12, 9, 15], [7, 24, 25], [12, 16, 20], [20, 21, 29]])
  const AB = p * (k / 3), AC = r * (k / 3), BC = h * (k / 3)
  const sABC = (AB * AC) / 2
  const [sn, per] = [q(AB * AC, 18), q(AB + AC + BC, 3)]
  return {
    text: lines(`În tetraedrul $ABCD$, triunghiul $ABC$ are $AB = ${AB}${cm}$, $AC = ${AC}${cm}$ și $BC = ${BC}${cm}$. Se notează cu $G_1$, $G_2$, $G_3$ centrele de greutate ale triunghiurilor $BCD$, $DAC$, respectiv $ABD$.`, ...items('Arătați că $(G_1G_2G_3) \\parallel (ABC)$.', 'Calculați perimetrul și aria triunghiului $G_1G_2G_3$.')),
    solution: lines(`a) Fie $N$ mijlocul lui $[CD]$. Cum $${fr('NG_1', 'NB')} = ${fr('NG_2', 'NA')} = ${fr(1, 3)}$, avem $G_1G_2 \\parallel AB$ și $G_1G_2 = ${fr('AB', 3)}$. La fel pentru celelalte laturi, deci $(G_1G_2G_3) \\parallel (ABC)$.`, `b) Triunghiul $G_1G_2G_3$ este asemenea cu $ABC$, cu raportul $${fr(1, 3)}$. Perimetrul este $${per}${cm}$.`, `Triunghiul $ABC$ este dreptunghic ($${AB}^2 + ${AC}^2 = ${BC}^2$), cu aria $${q(AB * AC, 2)}${cm}^2$, deci aria lui $G_1G_2G_3$ este de $9$ ori mai mică: $${sn}${cm}^2$.`),
    verify: () => {
      const A: V = [0, 0, 0], B: V = [AB, 0, 0], C: V = [0, AC, 0], D: V = [t, t + 1, t + 3]
      const g1 = mean(B, C, D), g2 = mean(D, A, C), g3 = mean(A, B, D)
      return near(area(g1, g2, g3), sABC / 9) && near(dist(g1, g2) + dist(g2, g3) + dist(g3, g1), (AB + AC + BC) / 3) && near(cosN(normal(g1, g2, g3), normal(A, B, C)), 1)
    },
    noFig: true,
  }
}

/** V2 3 */
export function cmvCubeSection(rng: Rng): Made {
  const [p, r] = pick(rng, [[1, 2], [2, 1], [1, 3], [3, 1], [1, 4], [4, 1], [2, 3], [3, 2], [1, 5], [5, 1], [3, 4], [4, 3], [2, 5], [5, 2], [3, 5], [5, 3]])
  const s = p + r, a = s * int(rng, 1, 4)
  const num = p * p + 2 * s * s, den = r * r + 2 * s * s, g = gcd(num, den)
  const value = `\\sqrt{${fr(num / g, den / g)}}`
  return geo({
    text: `Se consideră cubul $ABCDA'B'C'D'$ cu muchia de $${a}${cm}$. Un plan paralel cu planul $(BCC')$ intersectează muchiile $[AB]$, $[CD]$, $[C'D']$, $[A'B']$ în punctele $E$, $F$, $G$, respectiv $H$. Știind că $${fr('DH', 'CH')} = ${value}$, determinați valoarea raportului $${fr('AE', 'EB')}$.`,
    solution: lines(`Secțiunea $EFGH$ este paralelă cu fața $BCC'B'$, deci $A'H = AE = x$. În triunghiurile dreptunghice obținem $DH^2 = DA'^2 + A'H^2 = ${2 * a * a} + x^2$ și $CH^2 = CB'^2 + B'H^2 = ${2 * a * a} + (${a} - x)^2$.`, `Din $${den / g}(x^2 + ${2 * a * a}) = ${num / g}\\left((${a} - x)^2 + ${2 * a * a}\\right)$ și $0 < x < ${a}$ rezultă $x = ${q(a * p, s)}$.`, `Deci $${fr('AE', 'EB')} = ${q(p, r)}$.`),
    verify: () => {
      const c = cube(a), x = (a * p) / s, H: V = [x, 0, a]
      const f = (y: number) => Math.hypot(y, a, a) / Math.hypot(a - y, a, a)
      // the ratio grows with x, so the solution is the only one
      return near(dist(c.D, H) / dist(c.C, H), Math.sqrt(num / den)) && f(x - 0.1) < f(x) && f(x) < f(x + 0.1) && near(x / (a - x), p / r)
    },
  })
}

/** V2 4 */
export function cmvCentroidSection(rng: Rng): Made {
  const k = int(rng, 1, 12), S = (k + 3) ** 2 * int(rng, 1, 4) * pick(rng, [1, 2, 3])
  const small = q(S * k * k, (k + 3) ** 2)
  return geo({
    text: lines(`Fie $A$, $B$, $C$, $D$ patru puncte necoplanare, $G$ centrul de greutate al triunghiului $BCD$ și $M \\in (AG)$ cu $${fr('AM', 'MG')} = ${k}$. Fie $\\{P\\} = AB \\cap (CDM)$, $\\{Q\\} = AC \\cap (BDM)$, $\\{R\\} = AD \\cap (BCM)$. Aria triunghiului $BCD$ este de $${S}${cm}^2$.`, ...items(`Calculați raportul $${fr('AR', 'RD')}$.`, 'Arătați că $(PQR) \\parallel (BCD)$ și calculați aria triunghiului $PQR$.')),
    solution: lines(`a) Are loc relația $${fr('AM', 'MG')} = 3 \\cdot ${fr('AR', 'RD')}$: în planul $(ADG)$, dreapta $RM$ trece prin mijlocul $N$ al lui $[BC]$, iar teorema lui Menelaus în triunghiul $ADG$ cu transversala $R$–$M$–$N$ dă $${fr('AR', 'RD')} \\cdot ${fr('DN', 'NG')} \\cdot ${fr('GM', 'MA')} = 1$, cu $${fr('DN', 'NG')} = 3$. Deci $${fr('AR', 'RD')} = ${q(k, 3)}$.`, `b) La fel, $${fr('AP', 'PB')} = ${fr('AQ', 'QC')} = ${q(k, 3)}$, deci $PQ \\parallel BC$, $QR \\parallel CD$ și $(PQR) \\parallel (BCD)$.`, `Raportul de asemănare este $${fr('AR', 'AD')} = ${q(k, k + 3)}$, deci aria $PQR$ este $${S} \\cdot \\left(${q(k, k + 3)}\\right)^2 = ${small}${cm}^2$.`),
    verify: () => {
      const A: V = [1, 2, 7], B: V = [0, 0, 0], C: V = [5, 1, 0], D: V = [2, 6, 0]
      const G = mean(B, C, D), M = A.map((v, i) => v + ((G[i] - v) * k) / (k + 1)) as V
      // where AX meets the plane through Y, Z, M
      const cut = (X_: V, Y: V, Z: V) => {
        const n = normal(Y, Z, M), t = dot(sub(Y, A), n) / dot(sub(X_, A), n)
        return { t, p: A.map((v, i) => v + (X_[i] - v) * t) as V }
      }
      const P = cut(B, C, D), Q = cut(C, B, D), R_ = cut(D, B, C)
      return near(R_.t / (1 - R_.t), k / 3) && near(area(P.p, Q.p, R_.p) / area(B, C, D), (k / (k + 3)) ** 2) && near(P.p[2], Q.p[2]) && near(P.p[2], R_.p[2])
    },
  })
}

/** V3 3 */
export function cmvCubePlanes(rng: Rng): Made {
  const a = 2 * int(rng, 2, 21)
  const d = surd(2 * a, 21, 21)
  return geo({
    text: lines(`În cubul $ABCDA'B'C'D'$ cu $AB = ${a}${cm}$, fie $M$, $P$, $Q$ mijloacele muchiilor $[BC]$, $[D'C']$, respectiv $[AD]$ și $A'C' \\cap B'D' = \\{O\\}$.`, ...items('Arătați că $(DPM) \\parallel (OQB)$.', "Determinați sinusul unghiului dintre dreptele $BQ$ și $D'C'$.", 'Determinați distanța dintre planele $(DPM)$ și $(OQB)$.')),
    solution: lines(`a) $BM \\parallel QD$ și $BM = QD$, deci $BMDQ$ este paralelogram și $DM \\parallel BQ$. Apoi $PO \\parallel DQ$ și $PO = DQ$, deci $DPOQ$ este paralelogram și $PD \\parallel OQ$. Rezultă $(DPM) \\parallel (OQB)$.`, `b) $D'C' \\parallel AB$, deci unghiul este $\\angle ABQ$: $\\sin = ${fr('AQ', 'BQ')} = ${fr(a / 2, surd(a / 2, 1, 5))} = ${surd(1, 5, 5)}$.`, `c) Distanța este cea de la $D$ la planul $(OQB)$. Volumul tetraedrului $OQBD$ este $\\frac{1}{3} \\cdot A_{BDQ} \\cdot ${a} = ${frac(a ** 3, 12)}$ cm³. În triunghiul isoscel $OQB$ ($QO = QB$), $A_{OQB} = ${surd(a * a, 8, 21)}$ cm². Din volumul exprimat în două moduri, distanța este $\\frac{3V}{A_{OQB}} = ${d}${cm}$.`),
    verify: () => {
      const c = cube(a)
      const M = mean(c.B, c.C), P = mean(c.D1, c.C1), Q = mean(c.A, c.D), O = mean(c.A1, c.C1)
      const u = sub(c.B, Q), w = sub(c.D1, c.C1)
      return near(cosN(normal(c.D, P, M), normal(O, Q, c.B)), 1) && near(len(cross(u, w)) / (len(u) * len(w)), Math.sqrt(5) / 5) && near(toPlane(c.D, O, Q, c.B), (2 * a) / Math.sqrt(21)) && near(toPlane(P, O, Q, c.B), (2 * a) / Math.sqrt(21))
    },
  })
}

/** V3 4 */
export function cmvTetrahedronCos(rng: Rng): Made {
  const a = int(rng, 2, 60)
  return geo({
    text: `Într-un tetraedru $ABCD$ cu toate muchiile egale cu $${a}${cm}$, fie $DO \\perp (ABC)$, $O \\in (ABC)$, și $M$ mijlocul segmentului $[AD]$. Determinați cosinusul unghiului dintre dreptele $OM$ și $CD$.`,
    solution: lines(`$O$ este centrul triunghiului $ABC$, iar $OM$ este mediană în triunghiul dreptunghic $AOD$, deci $OM = ${fr('AD', 2)} = ${q(a, 2)}${cm}$.`, `Fie $N$ mijlocul lui $[AC]$: $MN \\parallel CD$ și $MN = ${q(a, 2)}${cm}$, deci unghiul cerut este $\\angle OMN$.`, `$ON$ este apotema bazei: $ON = ${surd(a, 6, 3)}${cm}$. Cu teorema lui Pitagora generalizată (sau cu înălțimea din $M$ în triunghiul isoscel $MON$): $\\cos \\widehat{OMN} = ${fr('OM^2 + MN^2 - ON^2', '2 \\cdot OM \\cdot MN')} = ${fr(5, 6)}$.`),
    verify: () => {
      const A: V = [0, 0, 0], B: V = [a, 0, 0], C: V = [a / 2, (a * Math.sqrt(3)) / 2, 0]
      const O = mean(A, B, C), D: V = [O[0], O[1], a * Math.sqrt(2 / 3)]
      const M = mean(A, D)
      return near(dist(C, D), a) && near(cosN(sub(M, O), sub(D, C)), 5 / 6)
    },
  })
}

/** V4 3 */
export function cmvPrismCentroid(rng: Rng): Made {
  const t = int(rng, 1, 8), h = int(rng, 2, 15)
  const a = 3 * t, ag2 = h * h + 3 * t * t, AG = root(ag2)
  return geo({
    text: lines(`Prisma dreaptă $ABCA'B'C'$ are ca baze triunghiurile echilaterale $ABC$ și $A'B'C'$, $AA' = ${h}${cm}$, $G$ este centrul de greutate al triunghiului $A'B'C'$ și $AG = ${AG}${cm}$.`, ...items(`Arătați că $AB = ${a}${cm}$.`, "Fie $P$ mijlocul segmentului $[B'C']$. Arătați că $AC' \\parallel (A'BP)$.")),
    solution: lines(`a) În triunghiul dreptunghic $AA'G$: $A'G^2 = AG^2 - AA'^2 = ${ag2} - ${h * h} = ${3 * t * t}$, deci $A'G = ${surd(t, 1, 3)}${cm}$.`, `Cum $A'G = ${fr(`AB${rt(3)}`, 3)}$, rezultă $AB = ${a}${cm}$.`, `b) Fie $\\{T\\} = AB' \\cap A'B$, mijlocul lui $[AB']$. $PT$ este linie mijlocie în triunghiul $AB'C'$, deci $PT \\parallel AC'$; cum $PT \\subset (A'BP)$, obținem $AC' \\parallel (A'BP)$.`),
    verify: () => {
      const p = prism(a, h), G = mean(p.A1, p.B1, p.C1), P = mean(p.B1, p.C1)
      return near(dist(p.A, G), Math.sqrt(ag2)) && Math.abs(dot(sub(p.C1, p.A), normal(p.A1, p.B, P))) < 1e-6
    },
  })
}

/** V5 3 */
export function cmvPrismTangent(rng: Rng): Made {
  const a = int(rng, 2, 18), h = int(rng, 2, 18)
  const g = gcd(a, 3 * h)
  return geo({
    text: `Prisma dreaptă $ABCA'B'C'$ are ca baze triunghiurile echilaterale $ABC$ și $A'B'C'$, $AB = ${a}${cm}$ și $AA' = ${h}${cm}$. Punctul $G$ este centrul de greutate al triunghiului $A'B'C'$ și $B'C \\cap BC' = \\{O\\}$. Aflați tangenta unghiului dintre dreptele $BB'$ și $OG$.`,
    solution: lines(`Fie $N$ mijlocul lui $[B'C']$. Atunci $ON \\parallel BB'$ și $ON = ${q(h, 2)}${cm}$, deci unghiul cerut este $\\angle GON$.`, `$GN \\perp (BCC')$, deci triunghiul $GNO$ este dreptunghic în $N$, cu $GN = ${surd(a, 6, 3)}${cm}$.`, `$\\operatorname{tg} \\widehat{GON} = ${fr('GN', 'ON')} = ${surd(a / g, (3 * h) / g, 3)}$.`),
    verify: () => {
      const p = prism(a, h), G = mean(p.A1, p.B1, p.C1), O = mean(p.B, p.C1)
      const cos = cosN(sub(G, O), sub(p.B1, p.B))
      return near(Math.sqrt(1 - cos * cos) / cos, (a * Math.sqrt(3)) / (3 * h))
    },
  })
}

/** V5 4 */
export function cmvSquarePerpendicular(rng: Rng): Made {
  const [a, h, d] = pick(rng, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [9, 12, 15], [12, 9, 15], [7, 24, 25], [24, 7, 25], [20, 21, 29], [21, 20, 29], [9, 40, 41], [12, 16, 20], [16, 12, 20], [10, 24, 26]])
  const equal = rng() < 0.15
  const H = equal ? a : h
  const cos = equal ? surd(1, 2, 2) : q(h, d)
  return geo({
    text: lines(`În vârful $A$ al pătratului $ABCD$ se ridică perpendiculara $MA$ pe planul pătratului, cu $AB = ${a}${cm}$ și $MA = ${H}${cm}$.`, ...items('Determinați cosinusul unghiului dintre planele $(MAB)$ și $(MDC)$.', 'Arătați că $(MBC) \\perp (MAB)$.', 'Determinați distanța de la punctul $B$ la planul $(MAD)$.')),
    solution: lines(`a) Planele $(MAB)$ și $(MDC)$ se intersectează după paralela prin $M$ la $AB$. $MA$ și $MD$ sunt perpendiculare pe ea (teorema celor trei perpendiculare), deci unghiul este $\\angle AMD$, cu $MD = ${equal ? surd(a, 1, 2) : d}${cm}$ și $\\cos = ${fr('MA', 'MD')} = ${cos}$.`, `b) $BC \\perp AB$ și $BC \\perp MA$, deci $BC \\perp (MAB)$. Cum $BC \\subset (MBC)$, rezultă $(MBC) \\perp (MAB)$.`, `c) $BA \\perp (MAD)$, deci distanța este $AB = ${a}${cm}$.`),
    verify: () => {
      const A: V = [0, 0, 0], B: V = [a, 0, 0], C: V = [a, a, 0], D: V = [0, a, 0], M: V = [0, 0, H]
      return near(cosN(normal(M, A, B), normal(M, D, C)), H / Math.hypot(a, H)) && near(H / Math.hypot(a, H), equal ? Math.SQRT2 / 2 : h / d) && Math.abs(dot(normal(M, B, C), normal(M, A, B))) < 1e-9 && near(toPlane(B, M, A, D), a)
    },
  })
}

/** V6 3 */
export function cmvCentrePerpendicular(rng: Rng): Made {
  const a = int(rng, 2, 60)
  const dist_ = surd(a, 21, 3)
  return geo({
    text: `În centrul $O$ al triunghiului echilateral $ABC$ de latură $${a}${cm}$ se ridică perpendiculara $OD$ pe planul triunghiului. Punctele $M$ și $N$ sunt mijloacele laturilor $[AB]$ și $[AC]$. Dacă unghiul planelor $(DMN)$ și $(ABC)$ are măsura de $30^\\circ$, calculați distanța de la punctul $O$ la dreapta $AD$.`,
    solution: lines(`Fie $T$ mijlocul lui $[MN]$, aflat pe înălțimea din $A$. Atunci $OT \\perp MN$ și $DT \\perp MN$, deci $\\widehat{OTD} = 30^\\circ$.`, `$OT = ${surd(a, 12, 3)}${cm}$, deci $OD = OT \\cdot \\operatorname{tg} 30^\\circ = ${q(a, 12)}${cm}$; $AO = ${surd(a, 3, 3)}${cm}$.`, `În triunghiul dreptunghic $AOD$: $AD = ${q(7 * a, 12)}${cm}$, iar distanța este $${fr('AO \\cdot OD', 'AD')} = ${dist_}${cm}$.`),
    verify: () => {
      const A: V = [0, 0, 0], B: V = [a, 0, 0], C: V = [a / 2, (a * Math.sqrt(3)) / 2, 0]
      const O = mean(A, B, C), D: V = [O[0], O[1], a / 12], M = mean(A, B), N = mean(A, C)
      return near(cosN(normal(D, M, N), normal(A, B, C)), Math.sqrt(3) / 2) && near(toLine(O, A, D), (a * Math.sqrt(3)) / 21)
    },
  })
}

/** V6 4 */
export function cmvObtuseTriangle(rng: Rng): Made {
  const even = 2 * int(rng, 1, 20)
  const [a, h] = rng() < 0.5 ? [even, even] : pick(rng, [[8, 6], [6, 8], [12, 5], [16, 12], [12, 16], [24, 10], [10, 24], [24, 7], [30, 16], [16, 30], [40, 9], [18, 24], [24, 18], [20, 15]])
  const half = a / 2
  const dm2 = h * h + half * half, cd = Math.hypot(a, h)
  const cos = a === h ? surd(1, 4, 2) : q(half, cd)
  const CD = a === h ? surd(a, 1, 2) : String(cd)
  return geo({
    text: lines(`Fie triunghiul isoscel $ABC$ cu $m(\\angle A) = 120^\\circ$ și $AB = AC = ${a}${cm}$. Pe planul triunghiului se ridică perpendiculara $DA = ${h}${cm}$. Se notează cu $M$ mijlocul segmentului $[BC]$.`, ...items(`Arătați că $DM = ${root(dm2)}${cm}$.`, 'Calculați distanța de la punctul $C$ la planul $(ABD)$.', 'Determinați cosinusul unghiului dintre dreptele $AM$ și $CD$.')),
    solution: lines(`a) $\\widehat{MAC} = 60^\\circ$, deci $AM = ${fr('AC', 2)} = ${half}${cm}$, iar $DM^2 = DA^2 + AM^2 = ${dm2}$, $DM = ${root(dm2)}${cm}$.`, `b) $DA \\perp (ABC)$, deci $(ABD) \\perp (ABC)$; distanța de la $C$ la $(ABD)$ este distanța de la $C$ la $AB$: $AC \\cdot \\sin 60^\\circ = ${surd(half, 1, 3)}${cm}$.`, `c) Proiecția lui $CD$ pe $(ABC)$ este $CA$. Pe dreapta $AM$, proiecția lui $CD$ este egală cu $AM = ${half}${cm}$, iar $CD = ${CD}${cm}$, deci $\\cos = ${fr('AM', 'CD')} = ${cos}$.`),
    verify: () => {
      const A: V = [0, 0, 0], M: V = [half, 0, 0], C: V = [half, half * Math.sqrt(3), 0], B: V = [half, -half * Math.sqrt(3), 0], D: V = [0, 0, h]
      return near(dist(D, M), Math.sqrt(dm2)) && near(toPlane(C, A, B, D), half * Math.sqrt(3)) && near(cosN(sub(M, A), sub(D, C)), half / cd) && near(cd, dist(C, D))
    },
  })
}

/** V8 4 */
export function cmvTrirectangular(rng: Rng): Made {
  const k = int(rng, 2, 45)
  const l = surd(k, 1, 2)
  return geo({
    text: lines(`În tetraedrul $VABC$, punctul $M$ este mijlocul muchiei $[AB]$, $VA = VB = VC = ${l}${cm}$, $AB = BC = CA$ și $m(\\angle AVB) = 90^\\circ$.`, ...items(`Arătați că $AB = ${2 * k}${cm}$.`, 'Calculați măsura unghiului dintre planele $(VMC)$ și $(VAB)$.', 'Determinați distanța de la punctul $M$ la planul $(VBC)$.')),
    solution: lines(`a) În triunghiul dreptunghic isoscel $VAB$: $AB = ${l} \\cdot ${rt(2)} = ${2 * k}${cm}$.`, `b) Triunghiurile $VBC$ și $VCA$ au laturile egale cu cele ale lui $VAB$, deci sunt dreptunghice în $V$. Atunci $VC \\perp (VAB)$, iar $VC \\subset (VMC)$, deci planele sunt perpendiculare: unghiul are $90^\\circ$.`, `c) $AV \\perp (VBC)$, iar $M$ este mijlocul lui $[AB]$, deci distanța este $${fr('AV', 2)} = ${surd(k, 2, 2)}${cm}$.`),
    verify: () => {
      const e = k * Math.SQRT2, O: V = [0, 0, 0], A: V = [e, 0, 0], B: V = [0, e, 0], C: V = [0, 0, e], M = mean(A, B)
      return near(dist(A, B), 2 * k) && near(dist(B, C), 2 * k) && Math.abs(dot(normal(O, M, C), normal(O, A, B))) < 1e-6 && near(toPlane(M, O, B, C), e / 2)
    },
  })
}

/** V9 4 */
export function cmvPrismThree(rng: Rng): Made {
  const a = 2 * int(rng, 1, 9), h = 2 * int(rng, 1, 9)
  const m = h / 2, half = a / 2
  const d2 = 3 * half * half + m * m, p2 = half * half + m * m
  const g = gcd(h, 3 * a)
  return geo({
    text: lines(`Fie prisma dreaptă $ABCA'B'C'$ cu bazele $ABC$ și $A'B'C'$ triunghiuri echilaterale, $M$ mijlocul muchiei $[CC']$, $AB = ${a}${cm}$ și $AA' = ${h}${cm}$.`, ...items('Determinați distanța de la punctul $M$ la dreapta $AB$.', "Aflați lungimea proiecției segmentului $[MB]$ pe planul $(ACC')$.", 'Calculați tangenta unghiului dintre planele $(MAB)$ și $(ABC)$.')),
    solution: lines(`a) Fie $T$ mijlocul lui $[AB]$: $CT \\perp AB$, $CT = ${surd(half, 1, 3)}${cm}$, iar din teorema celor trei perpendiculare $MT \\perp AB$. $MT^2 = CT^2 + MC^2 = ${d2}$, deci distanța este $${root(d2)}${cm}$.`, `b) Fie $N$ mijlocul lui $[AC]$: $BN \\perp (ACC')$, deci proiecția este $[MN]$, cu $MN^2 = NC^2 + CM^2 = ${p2}$, $MN = ${root(p2)}${cm}$.`, `c) Unghiul este $\\angle MTC$: $\\operatorname{tg} = ${fr('MC', 'CT')} = ${surd(h / g, (3 * a) / g, 3)}$.`),
    verify: () => {
      const p = prism(a, h), M = mean(p.C, p.C1), N = mean(p.A, p.C)
      const n = normal(p.A, p.C, p.C1), k_ = dot(sub(p.B, p.A), n) / dot(n, n)
      const proj = p.B.map((v, i) => v - k_ * n[i]) as V
      const cos = cosN(normal(M, p.A, p.B), normal(p.A, p.B, p.C))
      return near(toLine(M, p.A, p.B), Math.sqrt(d2)) && near(dist(proj, N), 0) && near(dist(M, proj), Math.sqrt(p2)) && near(Math.sqrt(1 - cos * cos) / cos, (h * Math.sqrt(3)) / (3 * a))
    },
  })
}

/** V10 4 */
export function cmvCubeDihedral(rng: Rng): Made {
  const a = 2 * int(rng, 1, 30)
  const onB = rng() < 0.5
  const [face, faceName] = onB ? ["BC' \\cap B'C", "BCC'"] : ["CD' \\cap C'D", "CDD'"]
  const mid = onB ? 'D' : 'B'
  return geo({
    text: `Fie cubul $ABCDA'B'C'D'$ cu $AB = ${a}${cm}$. Notăm cu $M$ mijlocul muchiei $[AA']$ și fie $\\{O\\} = ${face}$. Determinați tangenta unghiului dintre planele $(M${mid}O)$ și $(ABC)$.`,
    solution: lines(`$O$ este centrul feței $(${faceName})$, deci are cota $${a / 2}${cm}$, la fel ca $M$: $MO \\parallel (ABC)$.`, `Fie $N$ proiecția lui $O$ pe $(ABC)$, mijlocul lui $[${onB ? 'BC' : 'CD'}]$. Planul $(M${mid}O)$ taie planul bazei după paralela prin $${mid}$ la $AN$. Coborâm $AT$ perpendiculară pe această dreaptă; unghiul planelor este $\\widehat{MTA}$.`, `$AT$ este cât distanța de la $${onB ? 'D' : 'B'}$ la $AN$. Cum aria triunghiului $A${onB ? 'D' : 'B'}N$ este $${a * a / 2}${cm}^2$ și $AN = ${surd(a / 2, 1, 5)}${cm}$, obținem $AT = ${surd(2 * a, 5, 5)}${cm}$.`, `$\\operatorname{tg} \\widehat{MTA} = ${fr('MA', 'AT')} = ${surd(1, 4, 5)}$.`),
    verify: () => {
      const c = cube(a), M = mean(c.A, c.A1)
      const O = onB ? mean(c.B, c.C1) : mean(c.C, c.D1), T = onB ? c.D : c.B
      const cos = cosN(normal(M, T, O), normal(c.A, c.B, c.C))
      const proj: V = [O[0], O[1], 0]
      const along = sub(proj, c.A)
      return near(toLine(c.A, T, [T[0] + along[0], T[1] + along[1], 0]), (2 * a) / Math.sqrt(5)) && near(Math.sqrt(1 - cos * cos) / cos, Math.sqrt(5) / 4)
    },
  })
}

const kind = (id: string, topic: 'Algebră' | 'Geometrie', joins: string, one: ((rng: Rng) => Made)[], two: ((rng: Rng) => Made)[], three: ((rng: Rng) => Made)[]): Kind8 =>
  ({ id: `viii-cm27-${id}`, label: '', topic, joins, forms: { 1: one, 2: two, 3: three } })

export const KINDS: Kind8[] = [
  kind('sets', 'Algebră', 'viii-sets', [cmvPeriodicSum, cmvLargestDecimal, cmvIntersectZQ, cmvDecimalForm], [], []),
  kind('intervals', 'Algebră', 'viii-intervals', [cmvIntervalProduct, cmvCountIntegers, cmvDecimalModules], [cmvPrimeProbability, cmvIntegerFraction], [cmvModuleSum, cmvMidpointInterval]),
  kind('radicals', 'Algebră', 'viii-radicals', [cmvRootSum, cmvLeastInteger, cmvAbsMinusRoot, cmvAbsRoot, cmvRootQuotient, cmvRootProduct], [cmvRationalise, cmvCompareFractions, cmvCompareSquare, cmvGeometricMean, cmvCompareSums, cmvConjugatePair, cmvNestedRoots], [cmvRootPowers, cmvConjugateChain]),
  kind('expressions', 'Algebră', 'viii-expressions', [cmvSquareQuot, cmvValueAt], [cmvPowerEquation], []),
  kind('literal', 'Algebră', 'viii-literal', [cmvMeanExpressions, cmvMonomialMean], [], []),
  kind('formulas', 'Algebră', 'viii-formulas', [cmvSquareDifference, cmvExpand], [cmvReciprocalSquares, cmvTrinomialSquare], []),
  kind('factoring', 'Algebră', 'viii-factoring', [cmvTrueFalseFactor], [cmvFactorParams], []),
  kind('fractions', 'Algebră', 'viii-alg-fractions', [], [cmvSquaresRatio, cmvTelescopicSum, cmvQuotientIdentity, cmvQuotientFractions], [cmvRatioSum, cmvExpressionProduct, cmvSumOfPowers, cmvPositiveExpression, cmvBookExpression]),
  kind('parallel-lines', 'Geometrie', 'viii-cm-parallel-lines', [], [cmvPrismTangent], [cmvTetrahedronCos]),
  kind('parallel-planes', 'Geometrie', 'viii-cm-parallel-planes', [], [cmvCentroidPlane], [cmvCubeSection, cmvCentroidSection, cmvCubePlanes]),
  kind('height-prism', 'Geometrie', 'viii-cm-height-prism', [], [cmvPrismCentroid], []),
  kind('perp-line', 'Geometrie', 'viii-cm-perp-line', [], [], [cmvObtuseTriangle]),
  kind('perp-planes', 'Geometrie', 'viii-cm-perp-planes', [], [cmvSquarePerpendicular], [cmvTrirectangular]),
  kind('diedral', 'Geometrie', 'viii-cm-diedral', [], [], [cmvCentrePerpendicular, cmvCubeDihedral]),
  kind('three-perp', 'Geometrie', 'viii-cm-three-perp', [], [cmvPrismThree], []),
  // added after the lesson II.4 was compared with the book; last, so that the forms on saved sheets keep their numbers
  kind('factoring-odd', 'Algebră', 'viii-factoring', [fcCompleteSquareOdd], [fcBracketSquares, fcSubstitution], [fcPrimeFourth, fcMinimumMore]),
]
