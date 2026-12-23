// Clubul matematicienilor VIII, part I, lesson II.6 (operations with algebraic fractions), pp. 77–88; answers on pp. 220–222.
// Exersare = level 1, Consolidare = 2, Aprofundare = 3. Proofs and "șapte stele" (ex. 17–19 on p. 80, 49–53) are skipped.
// Book errors: p. 221, ex. 24c misses the solution x = 1; ex. 25d gives [-2, 1) ∪ (-1, 1) ∪ (1, 8/7],
// where the first interval should be (-2, -1).
import { gcd, int, nonZero, pick, shuffle, type Rng } from './tex'
import type { Made } from './generators'
import { R, X, Z, asc, at, cf, fr, lin, lines, mul, add, near, q, range, same, setOf, sgn, show, type Kind8, type P } from './alg8'

const L = (i: number) => 'abcdefgh'[i]
const items = (l: string[]) => l.map((t, i) => `${L(i)}) ${t}`)
/** Signed terms one after another: a term that starts with "-" is subtracted. */
const join = (...t: string[]) => t.map((s, i) => (i === 0 ? s : s.startsWith('-') ? ` - ${s.slice(1)}` : ` + ${s}`)).join('')
const par = (a: number) => (a === 0 ? 'x' : `(${lin(a)})`)
/** Divides num by (x - r). */
const divide = (num: P, r: number) => num.slice(0, -1).reduce<P>((out, c, i) => [...out, i === 0 ? c : c + r * out[i - 1]], [])
/** num / (k · product of (x − r)), cancelled and written as in the book. */
function over(num: P, k: number, roots: number[] = []): string {
  let n = num.slice(), rs = roots.slice()
  while (n.length > 1 && n[0] === 0) n = n.slice(1)
  if (n.every((c) => c === 0)) return '0'
  rs = rs.filter((r) => {
    if (n.length > 1 && at(n, r) === 0) { n = divide(n, r); return false }
    return true
  })
  const g = n.reduce((a, c) => gcd(a, c), k) * (k < 0 ? -1 : 1)
  n = n.map((c) => c / g)
  k /= g
  const uniq = [...new Set(rs)].sort((a, b) => (a === 0 ? -1 : b === 0 ? 1 : 0))
  const single = uniq.length === 1 && rs.length === 1 && k === 1
  const den = single ? lin(-uniq[0]) : `${k === 1 ? '' : k}${uniq.map((r) => {
    const e = rs.filter((t) => t === r).length
    return `${par(-r)}${e > 1 ? `^${e}` : ''}`
  }).join('')}`
  if (!den) return X(n)
  const negative = n.filter((c) => c !== 0).length === 1 && n.find((c) => c !== 0)! < 0
  return negative ? `-${fr(X(n.map((c) => -c)), den)}` : fr(X(n), den)
}
/** x^e, x, or nothing */
const pw = (v: string, e: number) => (e === 0 ? '' : e === 1 ? v : `${v}^{${e}}`)
/** c · a^i b^j over d · a^k b^l, reduced. */
function mono(c: number, d: number, powers: [string, number][]): string {
  const g = gcd(c, d) || 1
  let n = c / g, m = d / g
  if (m < 0) { n = -n; m = -m }
  const up = powers.filter(([, e]) => e > 0).map(([v, e]) => pw(v, e)).join(' ')
  const down = powers.filter(([, e]) => e < 0).map(([v, e]) => pw(v, -e)).join(' ')
  const a = Math.abs(n), top = up ? `${a === 1 ? '' : a}${up}` : String(a), bot = down ? `${m === 1 ? '' : m}${down}` : String(m)
  return `${n < 0 ? '-' : ''}${bot === '1' ? top : fr(top, bot)}`
}

// ---------- Exersare ----------

/** p. 77, ex. 1, 3; p. 78, ex. 5, 9 */
export function cmSameDen(rng: Rng): Made {
  const d = pick(rng, [-7, -5, -4, -3, -2, 2, 3, 4, 5, 7])
  const a = int(rng, 2, 9), b = nonZero(rng, -9, 9), c = int(rng, 1, 9), e = nonZero(rng, -9, 9)
  const k = pick(rng, [5, 7, 11]), m = int(rng, 2, 9), p = nonZero(rng, -9, 9)
  const u = int(rng, 10, 25), v = int(rng, 1, 9), w = int(rng, 1, 9), h = int(rng, 1, 9), x2 = int(rng, 1, 9)
  const P1: P = [a + c, b + e], P2: P = [m - c, p - e], P3: P = [u - v, -w - h]
  return {
    text: lines('Efectuați:', ...items([
      `$${fr(X([a, b]), lin(d))} + ${fr(X([c, e]), lin(d))}$`,
      `$${fr(X([m, p]), `${k}x`)} - ${fr(X([c, e]), `${k}x`)}$`,
      `$${fr(X([u, -w]), `x^2 + ${x2}`)} - ${fr(X([v, 0]), `x^2 + ${x2}`)} - ${fr(h, `x^2 + ${x2}`)}$`,
    ])),
    solution: lines('Numitorii fiind egali, adunăm sau scădem numărătorii; minusul din fața unei fracții schimbă semnele întregului numărător.', ...items([
      `$${over(P1, 1, [-d])}$, pentru $x \\ne ${-d}$`,
      `$${over(P2, k, [0])}$, pentru $x \\ne 0$`,
      `$${fr(X(P3), `x^2 + ${x2}`)}$`,
    ])),
    verify: () => same((x) => (a * x + b + c * x + e) / (x + d), (x) => at(P1, x) / (x + d)) && same((x) => (u * x - w - v * x - h) / (x * x + x2), (x) => at(P3, x) / (x * x + x2)),
  }
}

/** p. 77, ex. 1 g–k, 4 a–b, f */
export function cmNumericDen(rng: Rng): Made {
  const [m, n] = pick(rng, [[2, 3], [3, 4], [4, 6], [3, 5], [4, 8], [6, 9], [2, 5], [5, 10], [6, 4], [7, 21]])
  const a = int(rng, 1, 5), b = nonZero(rng, -7, 7), c = int(rng, 1, 5), d = nonZero(rng, -7, 7), s = pick(rng, [1, -1])
  const l = (m * n) / gcd(m, n), num: P = [(l / m) * a + s * (l / n) * c, (l / m) * b + s * (l / n) * d]
  const [p, r] = shuffle(rng, [2, 3, 5, 7]).slice(0, 2), u = nonZero(rng, -6, 6), v = nonZero(rng, -6, 6)
  const num2: P = [r - p, r * u - p * v]
  return {
    text: lines('Efectuați:', ...items([
      `$${fr(X([a, b]), m)} ${s > 0 ? '+' : '-'} ${fr(X([c, d]), n)}$`,
      `$${fr(lin(u), `${p}x`)} - ${fr(lin(v), `${r}x`)}$`,
    ])),
    solution: lines('Aducem la același numitor, apoi efectuăm calculele la numărător.', `a) Numitorul comun este $${l}$: $${over(num, l)}$.`, `b) Numitorul comun este $${p * r}x$, $x \\ne 0$: $${over(num2, p * r, [0])}$.`),
    verify: () => same((x) => (a * x + b) / m + (s * (c * x + d)) / n, (x) => at(num, x) / l) && same((x) => (x + u) / (p * x) - (x + v) / (r * x), (x) => at(num2, x) / (p * r * x)),
  }
}

/** p. 77, ex. 2 e–f, 4 c–d; p. 79, ex. 10 a–b */
export function cmBinomialDen(rng: Rng): Made {
  for (;;) {
    const p = int(rng, 1, 9), r = int(rng, 1, 9), a = nonZero(rng, -7, 7), b = nonZero(rng, -7, 7), k = int(rng, 2, 5), h = int(rng, 1, 5)
    if (a === b) continue
    const n1: P = [p - r, p * a], n2: P = [1, b + h, -a * h], n3: P = [p - k * r, p * b - k * r * a]
    return {
      text: lines('Efectuați, precizând condițiile de existență:', ...items([
        `$${fr(p, 'x')} - ${fr(r, lin(a))}$`,
        `$${fr('x', lin(-a))} + ${fr(h, lin(b))}$`,
        `$${fr(p, `${k}(${lin(a)})`)} - ${fr(r, lin(b))}$`,
      ])),
      solution: lines('Numitorul comun este produsul numitorilor.', ...items([
        `$x \\notin ${setOf(asc([0, -a]))}$: $${over(n1, 1, [0, -a])}$`,
        `$x \\notin ${setOf(asc([a, -b]))}$: $${over(n2, 1, [a, -b])}$`,
        `$x \\notin ${setOf(asc([-a, -b]))}$: $${over(n3, k, [-a, -b])}$`,
      ])),
      verify: () => same((x) => p / x - r / (x + a), (x) => at(n1, x) / (x * (x + a))) && same((x) => x / (x - a) + h / (x + b), (x) => at(n2, x) / ((x - a) * (x + b))) && same((x) => p / (k * (x + a)) - r / (x + b), (x) => at(n3, x) / (k * (x + a) * (x + b))),
    }
  }
}

/** p. 81, ex. 1–2; p. 82, ex. 11 */
export function cmMonoProduct(rng: Rng): Made {
  const c = () => pick(rng, [2, 3, 5, 6, 7, 8, 9, 11, 14, 15])
  const pair = (): [number, number] => { for (;;) { const a = c(), b = c(); if (gcd(a, b) === 1) return [a, b] } }
  const [p, qq] = pair(), [r, s] = pair(), i = int(rng, 1, 3), j = int(rng, 1, 3), k = int(rng, 1, 4), m = int(rng, 1, 3)
  const [u, v] = pair(), [w, z] = pair(), h = nonZero(rng, -8, 8)
  return {
    text: lines('Efectuați:', ...items([
      `$${fr(`${p}${pw('x', i)}`, `${qq}${pw('a', j)}`)} \\cdot ${fr(`${r}${pw('a', k)}`, `${s}${pw('x', m)}`)}$`,
      `$\\left(-${fr(u, `${v}x`)}\\right) \\cdot ${fr(`${w}x^2`, z)}$`,
      `$${fr(lin(h), `${p * 2}a`)} \\cdot ${fr(`${qq * 2}ab`, lin(h))}$`,
    ])),
    solution: lines('Simplificăm factorii comuni și înmulțim numărătorii, respectiv numitorii (numitorii diferiți de 0).', ...items([
      `$${mono(p * r, qq * s, [['a', k - j], ['x', i - m]])}$`,
      `$${mono(-u * w, v * z, [['x', 1]])}$`,
      `$${mono(qq, p, [['b', 1]])}$, cu $x \\ne ${-h}$`,
    ])),
    verify: () => near(((p * 2 ** i) / (qq * 3 ** j)) * ((r * 3 ** k) / (s * 2 ** m)), ((p * r) / (qq * s)) * 3 ** (k - j) * 2 ** (i - m)),
  }
}

/** p. 81, ex. 4; p. 83, ex. 12 */
export function cmMonoQuotient(rng: Rng): Made {
  const c = () => pick(rng, [2, 3, 4, 5, 7, 8, 9, 10, 12, 14, 15, 21])
  const pair = (): [number, number] => { for (;;) { const a = c(), b = c(); if (gcd(a, b) === 1) return [a, b] } }
  const [p, qq] = pair(), [r, s] = pair(), [u, v] = pair(), i = int(rng, 2, 3), j = int(rng, 1, 3), k = int(rng, 1, 3), m = int(rng, 1, 3), h = nonZero(rng, -7, 7)
  return {
    text: lines('Efectuați, numitorii și împărțitorii fiind nenuli:', ...items([
      `$${fr(`${p}${pw('x', i)}y`, `${qq}${pw('a', j)}`)} : ${fr(`${r}${pw('x', k)}y`, `${s}${pw('a', m)}`)}$`,
      `$${fr(`${u}ab`, `(${lin(h)})^2`)} : ${fr(`${v}a`, lin(h))}$`,
      `$${fr(p, qq)} : ${fr(`${r}a`, s)} : ${fr(u, `${v}b`)}$`,
    ])),
    solution: lines('A împărți la o fracție înseamnă a înmulți cu inversa ei.', ...items([
      `$${mono(p * s, qq * r, [['a', m - j], ['x', i - k]])}$`,
      `$${mono(u, v, [['b', 1]]).replace(/^(.*)$/, (t) => (t.startsWith('\\frac') ? t.replace(/\}\{(\d+)\}$/, (_, d) => `}{${d}(${lin(h)})}`) : `${fr(t, lin(h))}`))}$`,
      `$${mono(p * s * v, qq * r * u, [['b', 1], ['a', -1]])}$`,
    ])),
    verify: () => near((p / qq / ((r * 3) / s)) / (u / (v * 5)), ((p * s * v) / (qq * r * u)) * (5 / 3)),
  }
}

/** p. 82, ex. 7; p. 83, ex. 13 */
export function cmPowers(rng: Rng): Made {
  const one = () => {
    for (;;) {
      const a = int(rng, 1, 5), b = int(rng, 2, 7), i = int(rng, 1, 3), j = int(rng, 1, 3), n = pick(rng, [2, 3]), neg = rng() < 0.5
      if (gcd(a, b) > 1) continue
      return { a, b, i, j, n, neg }
    }
  }
  const [A, B] = [one(), one()], e = int(rng, 2, 3), h = nonZero(rng, -7, 7), k = int(rng, 2, 6)
  const base = (t: ReturnType<typeof one>) => `${t.neg ? '-' : ''}${fr(`${t.a === 1 ? '' : t.a}${pw('x', t.i)}`, `${t.b}${pw('y', t.j)}`)}`
  const res = (t: ReturnType<typeof one>) => mono((t.neg && t.n % 2 ? -1 : 1) * t.a ** t.n, t.b ** t.n, [['x', t.i * t.n], ['y', -t.j * t.n]])
  return {
    text: lines('Calculați (numitorii sunt nenuli):', ...items([
      `$\\left(${base(A)}\\right)^{${A.n}}$`,
      `$\\left(${base(B)}\\right)^{${B.n}}$`,
      `$\\left(${fr(`${k}x`, lin(h))}\\right)^{-${e}}$`,
    ])),
    solution: lines('Ridicăm la putere și numărătorul, și numitorul; exponentul negativ inversează fracția, iar semnul minus rămâne doar la exponent impar.', ...items([
      `$${res(A)}$`, `$${res(B)}$`, `$\\left(${fr(lin(h), `${k}x`)}\\right)^{${e}} = ${fr(`(${lin(h)})^${e}`, `${k ** e}x^${e}`)}$`,
    ])),
    verify: () => near((k * 1.7 / (1.7 + h)) ** -e, (1.7 + h) ** e / (k ** e * 1.7 ** e)),
  }
}

/** p. 82, ex. 8; p. 83, ex. 17 a */
export function cmPowerChain(rng: Rng): Made {
  const [p, r] = pick(rng, [[2, 3], [5, 3], [2, 7], [3, 4], [4, 5]]), s = pick(rng, [1, -1])
  const a = int(rng, 3, 6), b = int(rng, 2, 3), res1 = pick(rng, [1, 2]), c = a * b - res1
  const e = int(rng, 2, 4), f = int(rng, 3, 6), g = int(rng, 2, 3), h = e + f - g
  const B1 = `\\left(${s < 0 ? '-' : ''}${fr(p, r)}\\right)`, B2 = `\\left(${fr('x^2', 'ay')}\\right)`, sign = s < 0 && res1 % 2 ? -1 : 1
  return {
    text: lines('Efectuați, scriind rezultatul fără exponenți în paranteză:', ...items([
      `$\\left[${B1}^{${a}}\\right]^{${b}} : ${B1}^{${c}}$`,
      `$${B2}^{${e}} \\cdot ${B2}^{${f}} : ${B2}^{${h}}$, unde $a \\ne 0$, $y \\ne 0$`,
    ])),
    solution: lines('La puterea unei puteri exponenții se înmulțesc; la înmulțire se adună, iar la împărțire se scad.', `a) $${B1}^{${a * b} - ${c}} = ${res1 === 1 ? '' : `${B1}^{${res1}} = `}${q(sign * p ** res1, r ** res1)}$.`, `b) $${B2}^{${e} + ${f} - ${h}} = ${B2}^{${g}} = ${fr(`x^{${2 * g}}`, `${pw('a', g)} ${pw('y', g)}`)}$.`),
    verify: () => near(((s * p) / r) ** (a * b) / ((s * p) / r) ** c, (sign * p ** res1) / r ** res1) && e + f - h === g,
  }
}

/** p. 82, ex. 9 a–e */
export function cmSameDenBracket(rng: Rng): Made {
  for (;;) {
    const a = nonZero(rng, -8, 8), p = int(rng, 2, 12), r = int(rng, 1, 9), s = int(rng, 2, 15), m = int(rng, 2, 30)
    const b = int(rng, 2, 9), c = int(rng, 1, 5), d = nonZero(rng, -7, 7), e = int(rng, 1, 5), h = nonZero(rng, -7, 7)
    const t = p - r + s, num: P = [c + e, d + h]
    if (t === 0 || (num[1] % (c + e) === 0 && num[1] / (c + e) === b)) continue
    return {
      text: lines('Calculați:', ...items([
        `$\\left(${fr(p, lin(a))} - ${fr(r, lin(a))} + ${fr(s, lin(a))}\\right) \\cdot ${fr(lin(a), m)}$`,
        `$\\left(${fr(X([c, d]), lin(b))} + ${fr(X([e, h]), lin(b))}\\right) : ${fr(m, lin(b))}$`,
      ])),
      solution: lines('Întâi paranteza (numitorii sunt egali), apoi înmulțirea, respectiv împărțirea.', `a) $${fr(t, lin(a))} \\cdot ${fr(lin(a), m)} = ${q(t, m)}$, pentru $x \\ne ${-a}$.`, `b) $${fr(X(num), lin(b))} \\cdot ${fr(lin(b), m)} = ${over(num, m)}$, pentru $x \\ne ${-b}$.`),
      verify: () => same((x) => ((p - r + s) / (x + a)) * ((x + a) / m), () => t / m) && same((x) => ((c * x + d) / (x + b) + (e * x + h) / (x + b)) / (m / (x + b)), (x) => at(num, x) / m),
    }
  }
}

/** p. 82, ex. 10 a */
export function cmMixedOps(rng: Rng): Made {
  for (;;) {
    const m1 = int(rng, 2, 5), m2 = int(rng, 1, m1 - 1), p = int(rng, 1, 5), s = int(rng, 1, 5), n = pick(rng, [2, 3, 5, 7, 11, 15]), t = int(rng, 2, 6), r = int(rng, 1, 9)
    const num: P = [2 * t * (m1 - m2) + 1, 2 * t * (p + s) - r]
    if (num[1] === 0 || gcd(gcd(m1, s), 1) !== 1 || gcd(m2, p) > 1 || gcd(m1, s) > 1) continue
    return {
      text: `Calculați: $\\left(1 - ${fr(X([m2, -p]), X([m1, s]))}\\right) \\cdot ${fr(X([m1, s]), n)} : ${fr('x', n * t)} + ${fr(lin(-r), '2x')}$, pentru $x \\ne 0$ și $x \\ne ${q(-s, m1)}$.`,
      solution: lines('Paranteza:', show(`1 - ${fr(X([m2, -p]), X([m1, s]))} = ${fr(X([m1 - m2, s + p]), X([m1, s]))}`), 'Apoi înmulțirea și împărțirea, de la stânga la dreapta:', show(`${fr(X([m1 - m2, s + p]), n)} \\cdot ${fr(n * t, 'x')} = ${fr(X([t * (m1 - m2), t * (s + p)]), 'x')}`), show(`${fr(X([t * (m1 - m2), t * (s + p)]), 'x')} + ${fr(lin(-r), '2x')} = ${over(num, 2, [0])}`)),
      verify: () => same((x) => (((1 - (m2 * x - p) / (m1 * x + s)) * ((m1 * x + s) / n)) / (x / (n * t))) + (x - r) / (2 * x), (x) => at(num, x) / (2 * x)),
    }
  }
}

/** p. 83, ex. 15 */
export function cmFactorProduct(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 2, 9), b = int(rng, 2, 9), k = int(rng, 2, 7), c = int(rng, 2, 9), h = int(rng, 2, 6)
    if (a === b || k === c) continue
    return {
      text: lines('Descompuneți în factori, simplificați și efectuați (numitorii sunt nenuli):', ...items([
        `$${fr(`x^2 - ${a * a}`, `${b * b} - y^2`)} \\cdot ${fr(`${b} + y`, `x - ${a}`)}$`,
        `$${fr(`${h}x + ${h * k}x^2`, `x^2 - ${c}x`)} \\cdot ${fr(`x^2 - ${c * c}`, X([k, 1]))}$`,
        `$${fr(X([1, -2 * a, a * a]), `x^2 - ${b * b}`)} \\cdot ${fr(lin(b), `${h}x - ${h * a}`)}$`,
      ])),
      solution: lines(...items([
        `$${fr(`(x - ${a})(x + ${a})`, `(${b} - y)(${b} + y)`)} \\cdot ${fr(`${b} + y`, `x - ${a}`)} = ${fr(`x + ${a}`, `${b} - y`)}$`,
        `$${fr(`${h}x(${X([k, 1])})`, `x(x - ${c})`)} \\cdot ${fr(`(x - ${c})(x + ${c})`, X([k, 1]))} = ${X([h, h * c])}$`,
        `$${fr(`(x - ${a})^2`, `(x - ${b})(x + ${b})`)} \\cdot ${fr(lin(b), `${h}(x - ${a})`)} = ${fr(`x - ${a}`, `${h}(x - ${b})`)}$`,
      ])),
      verify: () => same((x) => ((h * x + h * k * x * x) / (x * x - c * x)) * ((x * x - c * c) / (k * x + 1)), (x) => h * x + h * c) && same((x) => ((x - a) ** 2 / (x * x - b * b)) * ((x + b) / (h * x - h * a)), (x) => (x - a) / (h * (x - b))),
    }
  }
}

/** p. 83, ex. 16 */
export function cmFactorChain(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 2, 9), b = int(rng, 2, 9), k = int(rng, 2, 6), m = int(rng, 2, 4), n = pick(rng, [1, 3, 5])
    if (a === b || gcd(m, n) > 1) continue
    return {
      text: lines('Efectuați (numitorii și împărțitorii sunt nenuli):', ...items([
        `$${fr(1, `${k}x`)} : ${fr(1, `${m ** 3}x^3 - ${n ** 3}`)} \\cdot ${fr(`${k * m}x^2 + ${k * n}x`, `${m * m}x^2 - ${n * n}`)}$`,
        `$${fr(X([1, 2 * a, a * a]), `x^2 - ${b * b}`)} : ${fr(lin(a), `x^2 + ${b}x`)}$`,
      ])),
      solution: lines('Înlocuim fiecare împărțire cu înmulțirea cu inversa, descompunem și simplificăm.', `a) $${fr(1, `${k}x`)} \\cdot (${X([m, -n])})(${X([m * m, m * n, n * n])}) \\cdot ${fr(`${k}x(${X([m, n])})`, `(${X([m, -n])})(${X([m, n])})`)} = ${X([m * m, m * n, n * n])}$.`, `b) $${fr(`(${lin(a)})^2`, `(x - ${b})(x + ${b})`)} \\cdot ${fr(`x(x + ${b})`, lin(a))} = ${fr(`x(${lin(a)})`, `x - ${b}`)}$.`),
      verify: () => same((x) => (1 / (k * x) / (1 / (m ** 3 * x ** 3 - n ** 3))) * ((k * m * x * x + k * n * x) / (m * m * x * x - n * n)), (x) => m * m * x * x + m * n * x + n * n) && same((x) => ((x + a) ** 2 / (x * x - b * b)) / ((x + a) / (x * x + b * x)), (x) => (x * (x + a)) / (x - b)),
    }
  }
}

// ---------- Consolidare ----------

/** p. 78, ex. 6 a–f */
export function cmWholeTerm(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 2, 5), b = nonZero(rng, -7, 7), c = int(rng, 1, 7), d = nonZero(rng, -7, 7), k = int(rng, 2, 4), m = int(rng, 2, 7), p = int(rng, 1, 9)
    if (gcd(a, b) > 1 || gcd(c, d) > 1 || a * d === b * c || m === 2 * p) continue
    const n1: P = [c - a, d - b], n2: P = [a - k * c, b - k * d], n3: P = [1, m - 2 * p]
    return {
      text: lines('Efectuați, precizând condițiile de existență:', ...items([
        `$1 - ${fr(X([a, b]), X([c, d]))}$`,
        `$${fr(X([a, b]), X([c, d]))} - ${k}$`,
        `$${fr(1, 2)} - ${fr(p, 'x')} + ${fr(m, '2x')}$`,
      ])),
      solution: lines('Scriem numărul întreg ca fracție cu numitorul celeilalte.', `a) $x \\ne ${q(-d, c)}$: $${fr(`${X([c, d])} - (${X([a, b])})`, X([c, d]))} = ${fr(X(n1), X([c, d]))}$.`, `b) $x \\ne ${q(-d, c)}$: $${fr(`${X([a, b])} - ${k}(${X([c, d])})`, X([c, d]))} = ${fr(X(n2), X([c, d]))}$.`, `c) $x \\ne 0$, numitorul comun este $2x$: $${over(n3, 2, [0])}$.`),
      verify: () => same((x) => 1 - (a * x + b) / (c * x + d), (x) => at(n1, x) / (c * x + d)) && same((x) => (a * x + b) / (c * x + d) - k, (x) => at(n2, x) / (c * x + d)) && same((x) => 0.5 - p / x + m / (2 * x), (x) => at(n3, x) / (2 * x)),
    }
  }
}

/** p. 78, ex. 6 g; p. 79, ex. 12 b */
export function cmTwoVars(rng: Rng): Made {
  const p = int(rng, 2, 9), r = int(rng, 1, 9), s = int(rng, 1, 9), u = int(rng, 2, 9), v = int(rng, 1, 5), w = u === 9 ? int(rng, 2, 8) : ((u - 2 + int(rng, 1, 7)) % 8) + 2
  const num = (x: number, y: number) => p * y - r * x + s * x * y
  const up = [[p, 'y'], [-r, 'x'], [s, 'xy']] as const
  const n1 = join(...up.map(([c, t]) => `${c < 0 ? '-' : ''}${Math.abs(c) === 1 ? '' : Math.abs(c)}${t}`))
  return {
    text: lines('Efectuați (numitorii sunt nenuli):', ...items([
      `$${fr(p, 'x^2 + xy')} - ${fr(r, 'xy + y^2')} + ${fr(s, 'x + y')}$`,
      `$${fr(`${u}x`, 'xy - x^2')} - ${fr(v, 'x')} + ${fr(w, 'x - y')}$`,
    ])),
    solution: lines(`a) $x^2 + xy = x(x + y)$ și $xy + y^2 = y(x + y)$, deci numitorul comun este $xy(x + y)$: $${fr(n1, 'xy(x + y)')}$.`, `b) $xy - x^2 = x(y - x)$, iar $${fr(w, 'x - y')} = -${fr(w, 'y - x')}$. Numitorul comun este $x(y - x)$:`, show(`${fr(`${u}x - ${cf(v)}(y - x) - ${w}x`, 'x(y - x)')} = ${fr(join(...([[u + v - w, 'x'], [-v, 'y']] as const).filter(([c]) => c !== 0).map(([c, t]) => `${cf(c)}${t}`)), 'x(y - x)')}`)),
    verify: () => same((x) => { const y = 1.7 * x + 0.31; return p / (x * x + x * y) - r / (x * y + y * y) + s / (x + y) }, (x) => { const y = 1.7 * x + 0.31; return num(x, y) / (x * y * (x + y)) })
      && same((x) => { const y = 1.7 * x + 0.31; return (u * x) / (x * y - x * x) - v / x + w / (x - y) }, (x) => { const y = 1.7 * x + 0.31; return ((u + v - w) * x - v * y) / (x * (y - x)) }),
  }
}

/** p. 78, ex. 6 l; p. 79, ex. 11 a */
export function cmRepeated(rng: Rng): Made {
  const k = int(rng, 2, 9), a = nonZero(rng, -6, 6), p = int(rng, 1, 5), m = int(rng, 1, 5), r = int(rng, 1, 5)
  // p/(kx(x+a)²) − m/(x+a)² + r/(kx(x+a))
  const num: P = [r - k * m, p + r * a]
  return {
    text: `Efectuați, precizând condițiile de existență: $${fr(p, `${k}x(${lin(a)})^2`)} - ${fr(m, X([1, 2 * a, a * a]))} + ${fr(r, `${k}x(${lin(a)})`)}$.`,
    solution: lines(`$${X([1, 2 * a, a * a])} = (${lin(a)})^2$, deci numitorul comun este $${k}x(${lin(a)})^2$; condiții: $x \\notin ${setOf(asc([0, -a]))}$.`, show(`${fr(`${p} - ${k * m}x + ${cf(r)}(${lin(a)})`, `${k}x(${lin(a)})^2`)} = ${over(num, k, [0, -a, -a])}`)),
    verify: () => same((x) => p / (k * x * (x + a) ** 2) - m / (x + a) ** 2 + r / (k * x * (x + a)), (x) => at(num, x) / (k * x * (x + a) ** 2)),
  }
}

/** p. 79, ex. 12 c, e, f */
export function cmCubes(rng: Rng): Made {
  const k = int(rng, 1, 5), p = int(rng, 1, 9), r = int(rng, 1, 9), s = nonZero(rng, -9, 9), sg = pick(rng, [1, -1])
  // p/(x² − σkx + k²) − r/(x + σk) + s/(x³ + σk³)
  const a = sg * k, tri: P = [1, -a, k * k], num = add(add(mul([p], [1, a]), mul([r], tri), -1), [s])
  const cube = `x^3 ${sg > 0 ? '+' : '-'} ${k ** 3}`
  const cancels = at(num, -a) === 0
  return {
    text: `Efectuați, pentru $x \\ne ${-a}$: $${fr(p, X(tri))} - ${fr(r, lin(a))} ${s < 0 ? '-' : '+'} ${fr(Math.abs(s), cube)}$.`,
    solution: lines(`$${cube} = (${lin(a)})(${X(tri)})$ este numitorul comun; $${X(tri)} > 0$ pentru orice $x$.`, show(`${fr(`${cf(p)}(${lin(a)}) - ${cf(r)}(${X(tri)})${sgn(s)}`, cube)} = ${fr(X(num), cube)}${cancels ? ` = ${fr(X(divide(num, -a)), X(tri))}` : ''}`)),
    verify: () => same((x) => p / (x * x - a * x + k * k) - r / (x + a) + s / (x ** 3 + a ** 3), (x) => at(num, x) / (x ** 3 + a ** 3)),
  }
}

/** p. 79, ex. 11 b */
export function cmFourth(rng: Rng): Made {
  const k = int(rng, 1, 5), p = int(rng, 1, 9), r = int(rng, 1, 9), s = int(rng, 1, 9), k2 = k * k
  const num: P = [s - r, 0, p - r * k2 - s * k2]
  const den = `x^4 - ${k2 * k2}`
  const d = num[0], short = (b: string) => (d < 0 ? `-${fr(-d, b)}` : fr(d, b))
  const res = num.every((c) => c === 0) ? '0'
    : d !== 0 && num[2] === -d * k2 ? short(`x^2 + ${k2}`)
    : d !== 0 && num[2] === d * k2 ? short(`x^2 - ${k2}`)
    : d === 0 && num[2] < 0 ? `-${fr(-num[2], den)}` : fr(X(num), den)
  return {
    text: `Efectuați, pentru $x \\ne \\pm ${k}$: $${fr(p, den)} - ${fr(r, `x^2 - ${k2}`)} + ${fr(s, `x^2 + ${k2}`)}$.`,
    solution: lines(`$${den} = (x^2 - ${k2})(x^2 + ${k2})$ este numitorul comun.`, show(`${fr(`${p} - ${cf(r)}(x^2 + ${k2}) + ${cf(s)}(x^2 - ${k2})`, den)} = ${res}`)),
    verify: () => same((x) => p / (x ** 4 - k ** 4) - r / (x * x - k2) + s / (x * x + k2), (x) => at(num, x) / (x ** 4 - k ** 4)),
  }
}

/** p. 83, ex. 17 b–f */
export function cmAlgPowers(rng: Rng): Made {
  const k = int(rng, 2, 9), a = nonZero(rng, -7, 7), e = int(rng, 4, 6), f = int(rng, 3, 4), rest = pick(rng, [1, 2])
  const g = int(rng, 2, 5), h = e * f - g - rest
  const m = int(rng, 2, 4), n = int(rng, 3, 5), u = m * n - 1, v = 2 * n - 2
  const B = `\\left(${fr(X([k, -k * a]), `x(${lin(a)})`)}\\right)`, s = `${fr('(a + b)^' + m, '(x - y)^2')}`
  return {
    text: lines('Efectuați (numitorii și împărțitorii sunt nenuli):', ...items([
      `$\\left[${B}^{${e}}\\right]^{${f}} : ${B}^{${h}} : ${B}^{${g}}$`,
      `$\\left[${s}\\right]^{${n}} \\cdot ${fr(`(x - y)^{${v + 2}}`, `(a + b)^{${u}}`)} : ${fr('(a + b)^3', '(x - y)^2')}$`,
    ])),
    solution: lines(`a) Exponentul este $${e} \\cdot ${f} - ${h} - ${g} = ${rest}$, deci rezultatul este $${B}${rest > 1 ? `^{${rest}}` : ''}$.`, `b) $${fr(`(a + b)^{${m * n}}`, `(x - y)^{${2 * n}}`)} \\cdot ${fr(`(x - y)^{${v + 2}}`, `(a + b)^{${u}}`)} \\cdot ${fr('(x - y)^2', '(a + b)^3')} = ${fr('(x - y)^2', '(a + b)^2')}$.`),
    verify: () => e * f - h - g === rest && m * n - u - 3 === -2 && -2 * n + v + 2 + 2 === 2,
  }
}

/** p. 83, ex. 14 */
export function cmStacked(rng: Rng): Made {
  const k = int(rng, 1, 30), m = int(rng, 2, 9)
  const A = `\\dfrac{\\dfrac{x}{x - ${k}} - \\dfrac{x + ${k}}{x}}{\\dfrac{x}{x + ${k}} - \\dfrac{x - ${k}}{x}}`
  const B = `\\dfrac{\\dfrac{x + ${m}y}{x - ${m}y} + \\dfrac{x - ${m}y}{x + ${m}y}}{\\dfrac{x}{${m}y} + \\dfrac{${m}y}{x}}`
  return {
    text: lines('Calculați (toți numitorii sunt nenuli):', ...items([`$${A}$`, `$${B}$`])),
    solution: lines(`a) Numărătorul mare este $${fr(k * k, `x(x - ${k})`)}$, iar numitorul mare $${fr(k * k, `x(x + ${k})`)}$. Împărțind, obținem $${fr(lin(k), `x - ${k}`)}$.`, `b) Numărătorul mare este $${fr(`2(x^2 + ${m * m}y^2)`, `x^2 - ${m * m}y^2`)}$, iar numitorul mare $${fr(`x^2 + ${m * m}y^2`, `${m}xy`)}$. Împărțind, obținem $${fr(`${2 * m}xy`, `x^2 - ${m * m}y^2`)}$.`),
    verify: () => same((t) => { const x = 40 * t; return (x / (x - k) - (x + k) / x) / (x / (x + k) - (x - k) / x) }, (t) => (40 * t + k) / (40 * t - k))
      && same((x) => { const y = 1.3 * x + 0.21, c = m * y; return ((x + c) / (x - c) + (x - c) / (x + c)) / (x / c + c / x) }, (x) => { const y = 1.3 * x + 0.21; return (2 * m * x * y) / (x * x - m * m * y * y) }),
  }
}

/** p. 84, ex. 18–19 */
export function cmBigBracket(rng: Rng): Made {
  let p = int(rng, 2, 9), r = int(rng, 1, 9)
  const a = int(rng, 1, 7), m = pick(rng, [5, 7, 11]), t = int(rng, 1, 5)
  if ((p - r) % m === 0) r = p === 9 ? 8 : p + 1
  // [p/(x−a) − r/(x+a) + h/(x²−a²)] : m/(x² − a²) − (p−r)x/m = const
  const h = int(rng, 1, 9), c = p * a + r * a + h
  const num: P = [p - r, c]
  const k = p - r
  const sub = k === 0 ? '' : ` ${k > 0 ? '-' : '+'} ${fr(`${Math.abs(k) === 1 ? '' : Math.abs(k)}x`, m)}`
  return {
    text: `Efectuați, pentru $x \\ne \\pm ${a}$: $\\left(${fr(p, `x - ${a}`)} - ${fr(r, `x + ${a}`)} + ${fr(h, `x^2 - ${a * a}`)}\\right) : ${fr(m, `x^2 - ${a * a}`)}${sub}${t ? ` - ${t}` : ''}$.`,
    solution: lines('Paranteza:', show(`${fr(`${p}(x + ${a}) - ${cf(r)}(x - ${a}) + ${h}`, `x^2 - ${a * a}`)} = ${fr(X(num), `x^2 - ${a * a}`)}`), 'Împărțim, adică înmulțim cu inversa; $x^2 - ' + a * a + '$ se simplifică:', show(`${fr(X(num), m)}${sub} - ${t} = ${q(c, m)} - ${t} = ${q(c - m * t, m)}`)),
    verify: () => same((x) => (p / (x - a) - r / (x + a) + h / (x * x - a * a)) / (m / (x * x - a * a)) - (k * x) / m - t, () => (c - m * t) / m),
  }
}

/** p. 84, ex. 22; p. 86, ex. 31 */
export function cmSquareBracket(rng: Rng): Made {
  const k = pick(rng, [-7, -5, -3, -2, 2, 3, 5, 7]), c = pick(rng, [-3, -2, -1, 1, 2, 3]), e = int(rng, 2, 6)
  const E = `\\left[\\left(${fr(lin(k), lin(-k))}\\right)^2 + 1 + ${fr(X([2, 2 * k]), lin(-k))}\\right] \\cdot ${fr(lin(-k), '4x')}${sgn(c)}`
  const num: P = [c + 1, -c * k]
  const ds = asc([1, -1, k, -k].map((d) => d + k)).filter((x) => x !== 0 && x !== k)
  // E = e has the solution x = (e − c)k / (e − c − 1)
  const e2 = c + 1 + e, sol = q((e2 - c) * k, e2 - c - 1)
  return {
    text: lines(`Fie expresia $E(x) = ${E}$.`, 'a) Pentru ce valori ale lui $x$ expresia nu are sens?', 'b) Aduceți expresia la forma cea mai simplă.', `c) Determinați $a \\in ${Z}$ pentru care $E(a) \\in ${Z}$.`, `d) Rezolvați ecuația $E(x) = ${e2}$.`),
    solution: lines(`a) Pentru $x \\in ${setOf(asc([0, k]))}$.`, `b) Paranteza este $\\left(${fr(lin(k), lin(-k))} + 1\\right)^2 = ${fr('4x^2', `(${lin(-k)})^2`)}$, deci $E(x) = ${fr('x', lin(-k))}${sgn(c)} = ${over(num, 1, [k])}$.`, `c) $E(a) = ${c === -1 ? (k < 0 ? '-' : '') : `${c + 1} ${k < 0 ? '-' : '+'} `}${fr(Math.abs(k), `a ${k < 0 ? '+' : '-'} ${Math.abs(k)}`)}$, deci $a ${k < 0 ? '+' : '-'} ${Math.abs(k)}$ este divizor al lui $${Math.abs(k)}$; ținând cont de condiții, $a \\in ${setOf(ds)}$.`, `d) $${fr('x', lin(-k))} = ${e2 - c}$, de unde $x = ${sol}$.`),
    verify: () => {
      const f = (x: number) => (((x + k) / (x - k)) ** 2 + 1 + (2 * x + 2 * k) / (x - k)) * ((x - k) / (4 * x)) + c
      return same(f, (x) => at(num, x) / (x - k)) && ds.every((x) => near(f(x), Math.round(f(x)))) && near(f(((e2 - c) * k) / (e2 - c - 1)), e2)
    },
  }
}

/** p. 84, ex. 23 */
export function cmTwoLetters(rng: Rng): Made {
  for (;;) {
    const m = int(rng, 2, 6), n = int(rng, 1, 9), x0 = int(rng, 1, 4), y0 = nonZero(rng, -6, 6), h = int(rng, 1, 6)
    // F = (mx + y + n)/(mx + y − n); F(a, (1−m)a + h) = (a + h + n)/(a + h − n)
    const s = m * x0 + y0
    if (s === n || s === -n || h === n) continue
    const t = h - n, ds = asc(range(1, 2 * n).filter((d) => (2 * n) % d === 0).flatMap((d) => [d - t, -d - t]))
    const excluded = asc([n - h, -n - h]), good = ds.filter((a) => !excluded.includes(a))
    return {
      text: lines(`Fie fracția $F(x, y) = ${fr(`${m * m}x^2 + y^2 + ${2 * m}xy + ${2 * m * n}x + ${2 * n}y + ${n * n}`, `${m * m}x^2 + ${2 * m}xy + y^2 - ${n * n}`)}$.`, 'a) Simplificați fracția.', `b) Calculați $F(${x0}; ${y0})$.`, `c) Calculați $F(a;\\ ${X([1 - m, h], 'a')})$, unde $a \\in ${R} \\setminus ${setOf(excluded)}$.`, `d) Determinați valorile întregi ale lui $a$ pentru care numărul de la c) este întreg.`),
      solution: lines(`a) $F(x, y) = ${fr(`(${m}x + y + ${n})^2`, `(${m}x + y - ${n})(${m}x + y + ${n})`)} = ${fr(`${m}x + y + ${n}`, `${m}x + y - ${n}`)}$.`, `b) $${m}x + y = ${s}$, deci $F = ${q(s + n, s - n)}$.`, `c) Acum $${m}x + y = ${lin(h, 'a')}$, deci $F = ${fr(lin(h + n, 'a'), X([1, t], 'a'))}$.`, `d) $F = 1 + ${fr(2 * n, X([1, t], 'a'))}$, deci $${X([1, t], 'a')}$ divide pe ${2 * n}; rezultă $a \\in ${setOf(good)}$.`),
      verify: () => near((m * x0 + y0 + n) / (m * x0 + y0 - n), (m * m * x0 * x0 + y0 * y0 + 2 * m * x0 * y0 + 2 * m * n * x0 + 2 * n * y0 + n * n) / (m * m * x0 * x0 + 2 * m * x0 * y0 + y0 * y0 - n * n))
        && good.every((a) => Number.isInteger((a + h + n) / (a + t))) && range(-40, 40).filter((a) => !excluded.includes(a) && a !== n - h && Number.isInteger((a + h + n) / (a + t))).length === good.length,
    }
  }
}

/** p. 85, ex. 27; p. 86, ex. 33 */
export function cmSquaredDen(rng: Rng): Made {
  for (;;) {
    const m = int(rng, 2, 4), n = nonZero(rng, -5, 5), p = m * int(rng, 1, 3), r = nonZero(rng, -7, 7)
    if (gcd(m, n) > 1 || p * n === m * r) continue
    const num = mul([m, n], [p, r]), den = mul([m, n], [m, n])
    if (num[1] === 0 || num[2] === 0) continue
    const w = p / m, rest = r - w * n
    const ints = asc(range(1, Math.abs(rest)).filter((d) => rest % d === 0).flatMap((d) => [d, -d]).filter((d) => (d - n) % m === 0).map((d) => (d - n) / m))
    return {
      text: lines(`Fie expresia $E(x) = ${fr(X(num), X(den))}$.`, 'a) Pentru ce valori reale ale lui $x$ expresia nu are sens?', 'b) Simplificați $E(x)$.', 'c) Determinați valorile întregi ale lui $x$ pentru care $E(x)$ este număr întreg.'),
      solution: lines(`a) $${X(den)} = (${X([m, n])})^2$, deci expresia nu are sens pentru $x = ${q(-n, m)}$.`, `b) Numărătorul este $(${X([m, n])})(${X([p, r])})$, deci $E(x) = ${fr(X([p, r]), X([m, n]))}$.`, `c) $E(x) = ${w} ${rest < 0 ? '-' : '+'} ${fr(Math.abs(rest), X([m, n]))}$, deci $${X([m, n])}$ divide pe ${Math.abs(rest)}: ${ints.length ? `$x \\in ${setOf(ints)}$` : 'nu există astfel de numere întregi'}.`),
      verify: () => same((x) => at(num, x) / at(den, x), (x) => (p * x + r) / (m * x + n)) && range(-60, 60).filter((x) => m * x + n !== 0 && (p * x + r) % (m * x + n) === 0).join() === ints.join(),
    }
  }
}

/** p. 85, ex. 26, 30 */
export function cmBounded(rng: Rng): Made {
  const c = int(rng, 1, 9), h = nonZero(rng, -6, 6), m = int(rng, 2, 9)
  const den: P = [1, -2 * h, h * h + m]
  return {
    text: lines(`Fie expresia $E(x) = ${c} + ${fr(m, X(den))}$.`, 'a) Pentru ce valori reale ale lui $x$ expresia are sens?', `b) Determinați partea întreagă a lui $E(x)$ în funcție de $x \\in ${R}$.`, `c) Aflați $x$ pentru care $[E(x)] = ${c + 1}$.`),
    solution: lines(`a) $${X(den)} = (${lin(-h)})^2 + ${m} \\ge ${m} > 0$, deci pentru orice $x \\in ${R}$.`, `b) Rezultă $0 < ${fr(m, X(den))} \\le 1$, adică $E(x) \\in (${c}, ${c + 1}]$. Deci $[E(x)] = ${c}$ pentru $x \\ne ${h}$ și $[E(x)] = ${c + 1}$ pentru $x = ${h}$.`, `c) $x = ${h}$.`),
    verify: () => near(c + m / at(den, h), c + 1) && c + m / at(den, h + 0.1) < c + 1,
  }
}

/** p. 86, ex. 38 */
export function cmCubicValues(rng: Rng): Made {
  const k = int(rng, 2, 7), m = pick(rng, [2, 3, 5, 6, 7, 10, 11]), n = int(rng, k + 1, 30)
  const num = mul([1, k], [1, 0, -m])
  const E = (x: number) => (x * x - m) / (x - k)
  // (n - k)E(n) + 2tn + t^2 + m = (n + t)^2
  const t = ((n + m) % 4) + 2
  const prod = (at([1, 0, -m], -1) * at([1, 0, -m], 0) * at([1, 0, -m], 1))
  const den = (-1 - k) * -k * (1 - k)
  return {
    text: lines(`Fie expresia $E(x) = ${fr(X(num), `x^2 - ${k * k}`)}$, unde $x \\in ${R} \\setminus \\{\\pm ${k}\\}$.`, 'a) Simplificați expresia.', 'b) Calculați $E(-1) \\cdot E(0) \\cdot E(1)$.', `c) Arătați că $(n - ${k}) \\cdot E(n) + ${2 * t}n + ${t * t + m}$ este pătrat perfect pentru orice $n \\in \\mathbb{N}$, $n \\ge ${k + 1}$.`),
    solution: lines(`a) Grupăm: $${X(num)} = x^2(${lin(k)}) - ${m}(${lin(k)}) = (${lin(k)})(x^2 - ${m})$, deci $E(x) = ${fr(`x^2 - ${m}`, `x - ${k}`)}$.`, `b) $E(-1) \\cdot E(0) \\cdot E(1) = ${fr(1 - m, -1 - k).replace(/\{(-\d+)\}\{(-\d+)\}/, (_, u, v) => `{${-u}}{${-v}}`)} \\cdot ${q(m, k)} \\cdot ${fr(m - 1, k - 1)} = ${q(prod, den)}$.`, `c) $(n - ${k}) \\cdot E(n) = n^2 - ${m}$, deci expresia este $n^2 + ${2 * t}n + ${t * t} = (n + ${t})^2$, pătrat perfect.`),
    verify: () => same((x) => at(num, x) / (x * x - k * k), E) && near(E(-1) * E(0) * E(1), prod / den) && near((n - k) * E(n) + 2 * t * n + t * t + m, (n + t) ** 2),
  }
}

/** p. 86, ex. 32 */
export function cmIdentity(rng: Rng): Made {
  for (;;) {
    const r = int(rng, 2, 9), a = int(rng, -3, 5), b = r - 1 - a, c = a * a + b * b + 2 * r
    if (a === 0 || b === 0 || a === b) continue
    const E = (x: number) => (2 * (x + r)) / (x * (x + 1))
    const terms = [3, 4, 5, 6].map((x) => [2 * (x + r), x * (x + 1)])
    const [sn, sd] = terms.reduce(([p, d], [u, v]) => { const g = gcd(p * v + u * d, d * v); return [(p * v + u * d) / g, (d * v) / g] }, [0, 1])
    const ints = range(1, 40).filter((x) => E(x) >= 1)
    return {
      text: lines(`Expresia $E(x)$ verifică egalitatea $(x^3 - x) \\cdot E(x) + ${c} - (${lin(a)})^2 = (${lin(b)})^2$.`, `a) Aflați $E(x)$ pentru $x \\in ${R} \\setminus \\{-1;\\ 0;\\ 1\\}$, în forma cea mai simplă.`, 'b) Calculați $E(3) + E(4) + E(5) + E(6)$.', `c) Aflați numerele $x \\in \\mathbb{N}$, $x \\ge 2$, pentru care partea întreagă a lui $E(x)$ este nenulă.`),
      solution: lines(`a) $(x^3 - x) \\cdot E(x) = (${lin(b)})^2 + (${lin(a)})^2 - ${c} = ${X([2, 2 * (a + b), a * a + b * b - c])} = 2(x - 1)(${lin(r)})$. Cum $x^3 - x = x(x - 1)(x + 1)$, obținem $E(x) = ${fr(`2(${lin(r)})`, 'x(x + 1)')}$.`, `b) $E(3) + E(4) + E(5) + E(6) = ${q(sn, sd)}$.`, `c) $E(x) > 0$, deci cerem $E(x) \\ge 1$, adică $2x + ${2 * r} \\ge x^2 + x \\Leftrightarrow x(x - 1) \\le ${2 * r}$. Rezultă $x \\in ${setOf(ints.filter((x) => x >= 2))}$.`),
      verify: () => same((x) => (x ** 3 - x) * E(x) + c - (x + a) ** 2, (x) => (x + b) ** 2) && ints.filter((x) => x >= 2).every((x) => x * (x - 1) <= 2 * r) && ints.includes(2),
    }
  }
}

/** p. 85, ex. 28 */
export function cmLinearResult(rng: Rng): Made {
  const a = int(rng, 1, 7), b = int(rng, 1, 7), k = int(rng, 2, 9), s = a + b
  return {
    text: lines(`Fie expresia $A(x) = \\left(${fr(k, `x - ${a}`)} - ${fr(k, `x + ${b}`)}\\right) : ${fr(k, `x(x + ${b})(x - ${a})`)}$.`, 'a) Calculați suma valorilor lui $x$ pentru care $A(x)$ nu are sens.', `b) Scrieți $x^2 + 2 \\cdot A(x) + ${s * s}$ ca pătratul unui binom.`),
    solution: lines(`a) Expresia nu are sens pentru $x \\in ${setOf(asc([0, a, -b]))}$; suma este $${a - b}$.`, `b) Paranteza este $${fr(k * s, `(x - ${a})(x + ${b})`)}$, deci $A(x) = ${X([s, 0])}$. Atunci $x^2 + ${2 * s}x + ${s * s} = (x + ${s})^2$.`),
    verify: () => same((x) => (k / (x - a) - k / (x + b)) / (k / (x * (x + b) * (x - a))), (x) => s * x),
  }
}

/** p. 87, ex. 39 */
export function cmShifted(rng: Rng): Made {
  for (;;) {
    const k = int(rng, 1, 7), m = int(rng, 1, 5), N = int(rng, 30, 2024), s = k + m
    if (k === m) continue
    const ints = asc(range(1, s).filter((d) => s % d === 0).flatMap((d) => [d + m, m - d])).filter((x) => x >= 0 && (x + k) / (x - m) >= 0)
    const total = q(N * (N + 1) + s * N, N + 1)
    return {
      text: lines(`Fie expresia $F(x) = ${fr(X([1, 2 * k, k * k]), X(mul([1, k], [1, -m])))}$.`, `a) Simplificați fracția și scrieți-o sub forma $1 + ${fr('p', lin(-m))}$.`, `b) Determinați $x \\in \\mathbb{N} \\setminus \\{${m}\\}$ pentru care $F(x)$ este număr natural.`, `c) Calculați $S = F(1 \\cdot 2 + ${m}) + F(2 \\cdot 3 + ${m}) + \\ldots + F(${N} \\cdot ${N + 1} + ${m})$.`),
      solution: lines(`a) $F(x) = ${fr(`(${lin(k)})^2`, `(${lin(k)})(${lin(-m)})`)} = ${fr(lin(k), lin(-m))} = 1 + ${fr(s, lin(-m))}$.`, `b) $${lin(-m)}$ divide pe ${s} și $F(x) \\ge 0$: $x \\in ${setOf(ints)}$.`, `c) $F(n(n + 1) + ${m}) = 1 + ${fr(s, 'n(n + 1)')} = 1 + ${s}\\left(${fr(1, 'n')} - ${fr(1, 'n + 1')}\\right)$, deci $S = ${N} + ${s}\\left(1 - ${fr(1, N + 1)}\\right) = ${total}$.`),
      verify: () => near(range(1, N).reduce((t, i) => t + (i * (i + 1) + m + k) / (i * (i + 1)), 0), N + s * (1 - 1 / (N + 1))) && range(0, 60).filter((x) => x !== m && (x + k) / (x - m) >= 0 && (x + k) % (x - m) === 0).join() === ints.join(),
    }
  }
}

/** p. 86, ex. 36 */
export function cmConsecutive(rng: Rng): Made {
  const k = int(rng, 3, 15), j = int(rng, 2, 7), v = int(rng, 1, 12)
  const E = (x: number) => ((x + k) ** 3 - x - k) / (x * (x + 2 * k + 1) + k * (k + 1)) + ((x * x - j * j) * (x + 1)) / ((x - j) * (x + 1))
  const shown = v === j ? v + 1 : v
  return {
    text: lines(`Fie expresia $E(x) = ${fr(`(x + ${k})^3 - x - ${k}`, `x(x + ${2 * k + 1}) + ${k * (k + 1)}`)} + ${fr(`(x^2 - ${j * j})(x + 1)`, X(mul([1, 1], [1, -j])))}$.`, `a) Calculați $E(${shown})$.`, `b) Descompuneți în factori $E((n + 1)^3) + E(n^3) - ${2 * (k + j - 2)}$, unde $n$ este număr natural.`),
    solution: lines(`Prima fracție: $${fr(`(x + ${k - 1})(x + ${k})(x + ${k + 1})`, `(x + ${k})(x + ${k + 1})`)} = x + ${k - 1}$; a doua este $${lin(j)}$. Deci $E(x) = ${X([2, k + j - 1])}$.`, `a) $E(${shown}) = ${2 * shown + k + j - 1}$.`, `b) $2(n + 1)^3 + 2n^3 + ${2 * (k + j - 1)} - ${2 * (k + j - 2)} = 2(2n^3 + 3n^2 + 3n + 2) = 2(n + 1)(2n^2 + n + 2)$.`),
    verify: () => near(E(shown), 2 * shown + k + j - 1) && [0, 1, 4].every((n) => near(E((n + 1) ** 3) + E(n ** 3) - 2 * (k + j - 2), 2 * (n + 1) * (2 * n * n + n + 2))),
  }
}

/** p. 86, ex. 37 */
export function cmSeries(rng: Rng): Made {
  const d = int(rng, 1, 3), n = int(rng, 5, 12)
  const D = (i: number) => 1 + (d * i * (i - 1)) / 2
  const term = (i: number) => fr(d * i, `${D(i)} \\cdot ${D(i + 1)}`)
  return {
    text: lines(`Se consideră suma $S = ${term(1)} + ${term(2)} + ${term(3)} + \\ldots$, în care al doilea factor al unui numitor este primul factor al numitorului următor, iar diferența factorilor este egală cu numărătorul.`, `a) Scrieți al ${n}-lea termen.`, `b) Calculați suma primilor ${n} termeni și arătați că este un număr subunitar.`),
    solution: lines(`a) Numărătorul este $${d === 1 ? '' : `${d} \\cdot `}${n}$, iar factorii de la numitor sunt $1 + ${d === 1 ? '' : `${d} \\cdot `}(1 + 2 + \\ldots + ${n - 1}) = ${D(n)}$ și $${D(n)} + ${d * n} = ${D(n + 1)}$: termenul este $${term(n)}$.`, `b) Fiecare termen este o diferență: $${term(1)} = 1 - ${fr(1, D(2))}$, $${term(2)} = ${fr(1, D(2))} - ${fr(1, D(3))}$ și așa mai departe. Deci suma este $1 - ${fr(1, D(n + 1))} = ${q(D(n + 1) - 1, D(n + 1))} < 1$.`),
    verify: () => near(range(1, n).reduce((t, i) => t + (d * i) / (D(i) * D(i + 1)), 0), 1 - 1 / D(n + 1)),
  }
}

/** p. 85, ex. 24 */
export function cmQuintic(rng: Rng): Made {
  const k = int(rng, 2, 12), N = int(rng, 20, 200), k2 = k * k
  const E = (x: number) => x ** 5 - (k2 + 1) * x ** 3 + k2 * x
  const num: P = [1, -1, -k2, k2]
  const total = q(N - k, (k + 1) * (N + 1))
  return {
    text: lines(`Fie expresia $E(x) = x^5 - ${k2 + 1}x^3 + ${k2}x$.`, 'a) Descompuneți $E(x)$ în factori.', `b) Rezolvați ecuația $${fr('E(x)', 'x^3 + 2x^2 + x')} = x(x - 1)$.`, `c) Calculați $F(${k + 1}) + F(${k + 2}) + \\ldots + F(${N})$, unde $F(x) = ${fr(X(num), 'E(x)')}$.`),
    solution: lines(`a) $E(x) = x(x^2 - 1)(x^2 - ${k2}) = x(x - 1)(x + 1)(x - ${k})(x + ${k})$.`, `b) Condiții: $x \\notin \\{-1;\\ 0\\}$. Ecuația devine $${fr(`(x - 1)(x^2 - ${k2})`, 'x + 1')} = x(x - 1)$. Pentru $x = 1$ egalitatea are loc; altfel $x^2 - ${k2} = x^2 + x$, deci $x = -${k2}$. Soluțiile: $${setOf([-k2, 1])}$.`, `c) Numărătorul este $(x - 1)(x^2 - ${k2})$, deci $F(x) = ${fr(1, 'x(x + 1)')} = ${fr(1, 'x')} - ${fr(1, 'x + 1')}$. Suma este $${fr(1, k + 1)} - ${fr(1, N + 1)} = ${total}$.`),
    verify: () => [-k2, 1].every((x) => near(E(x) / (x ** 3 + 2 * x * x + x), x * (x - 1))) && same((x) => at(num, x) / E(x), (x) => 1 / (x * (x + 1))) && near(range(k + 1, N).reduce((t, x) => t + 1 / (x * (x + 1)), 0), 1 / (k + 1) - 1 / (N + 1)),
  }
}

/** p. 85, ex. 29 */
export function cmModulusSum(rng: Rng): Made {
  const n = int(rng, 20, 200), x = n + int(rng, 1, 9)
  const E = (t: number) => range(-n, n).filter((i) => i !== 0).reduce((s, i) => s + Math.abs(t - i), 0)
  return {
    text: `Fie expresia $E(x) = |x - ${n}| + |x - ${n - 1}| + \\ldots + |x - 1| + |x + 1| + \\ldots + |x + ${n - 1}| + |x + ${n}|$. Calculați $E(${x})$, $E(-${x})$ și $E(0)$.`,
    solution: lines(`Pentru $x = ${x}$ toate expresiile din module sunt pozitive, iar termenii cu $+i$ și $-i$ au suma $2x$. Deci $E(${x}) = ${n} \\cdot 2 \\cdot ${x} = ${2 * n * x}$.`, `$E(-${x})$ are aceiași termeni în altă ordine: $E(-${x}) = ${2 * n * x}$.`, `$E(0) = 2 \\cdot (1 + 2 + \\ldots + ${n}) = ${n * (n + 1)}$.`),
    verify: () => E(x) === 2 * n * x && E(-x) === 2 * n * x && E(0) === n * (n + 1),
  }
}

// ---------- Aprofundare ----------

/** p. 79, ex. 13 a */
export function cmFourTerms(rng: Rng): Made {
  const k = int(rng, 1, 4), m = int(rng, 2, 7), p = int(rng, 1, 7), r = int(rng, 1, 7), s = int(rng, 1, 7), k2 = k * k
  const s1: P = [1, 0, k2]
  const num = add(add(add([m, 0, 0, 0], mul([p], mul([1, -k], s1)), -1), mul([r], mul([1, k], s1))), mul([s, 0], [1, 0, -k2]), -1)
  const den = `x^4 - ${k2 * k2}`
  let top: P = num.slice(num.findIndex((c) => c !== 0))
  const left = ([[1, -k], [1, k], [1, 0, k2]] as P[]).filter((factor) => {
    const rest = top.slice(), quot: P = []
    while (rest.length >= factor.length) {
      const c = rest.shift()!
      quot.push(c)
      factor.slice(1).forEach((v, i) => { rest[i] -= c * v })
    }
    if (!quot.length || rest.some((c) => c !== 0)) return true
    top = quot
    return false
  })
  const linear = left.filter((factor) => factor.length === 2)
  const bottom = [linear.length === 2 ? `x^2 - ${k2}` : linear.length ? X(linear[0]) : '', left.some((factor) => factor.length === 3) ? `x^2 + ${k2}` : ''].filter(Boolean)
  const res = left.length === 3 ? fr(X(num), den) : fr(X(top), bottom.length > 1 ? bottom.map((b) => `(${b})`).join('') : bottom[0])
  return {
    text: `Efectuați, pentru $x \\ne \\pm ${k}$: $${fr(`${m}x^3`, den)} - ${fr(p, lin(k))} + ${fr(r, lin(-k))} - ${fr(`${cf(s)}x`, `x^2 + ${k2}`)}$.`,
    solution: lines(`$${den} = (x - ${k})(x + ${k})(x^2 + ${k2})$ este numitorul comun.`, `Numărătorul: $${m}x^3 - ${cf(p)}(x - ${k})(x^2 + ${k2}) + ${cf(r)}(x + ${k})(x^2 + ${k2}) - ${cf(s)}x(x^2 - ${k2}) = ${X(num)}$.`, show(left.length === 3 ? res : `${fr(X(num), den)} = ${res}`)),
    verify: () => same((x) => (m * x ** 3) / (x ** 4 - k ** 4) - p / (x + k) + r / (x - k) - (s * x) / (x * x + k2), (x) => at(num, x) / (x ** 4 - k ** 4)),
  }
}

/** p. 79, ex. 13 c */
export function cmTrinomials(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 1, 7), b = int(rng, 1, 7), c = int(rng, 2, 4), d = int(rng, 2, 4), p = int(rng, 1, 11), r = int(rng, 1, 11), s = int(rng, 1, 5)
    if (a === b || c === d) continue
    const l = (c * d) / gcd(c, d)
    // p/(cx(x−a)) + r/(dx(x−b)) − s/((x−a)(x−b))
    const num: P = [(l / c) * p + (l / d) * r - l * s, -(l / c) * p * b - (l / d) * r * a]
    return {
      text: `Efectuați, precizând condițiile de existență: $${fr(p, `${c}x^2 - ${c * a}x`)} + ${fr(r, `${d}x^2 - ${d * b}x`)} - ${fr(s, X(mul([1, -a], [1, -b])))}$.`,
      solution: lines(`Descompunem numitorii: $${c}x(x - ${a})$, $${d}x(x - ${b})$ și $(x - ${a})(x - ${b})$.`, `Condiții: $x \\notin ${setOf(asc([0, a, b]))}$. Numitorul comun este $${l}x(x - ${a})(x - ${b})$.`, show(`${fr(`${(l / c) * p}(x - ${b}) + ${(l / d) * r}(x - ${a}) - ${l * s}x`, `${l}x(x - ${a})(x - ${b})`)} = ${over(num, l, [0, a, b])}`)),
      verify: () => same((x) => p / (c * x * x - c * a * x) + r / (d * x * x - d * b * x) - s / ((x - a) * (x - b)), (x) => at(num, x) / (l * x * (x - a) * (x - b))),
    }
  }
}

/** p. 79, ex. 14 */
export function cmIntegerValues(rng: Rng): Made {
  const k = int(rng, 1, 20), k2 = k * k
  const E = (x: number) => (k - x) / (k + x) + (k + x) / (k - x) + (4 * k * x) / (x * x - k2)
  const ds = range(1, 4 * k).filter((d) => (4 * k) % d === 0)
  const sol = asc(ds.flatMap((d) => [d - k, -d - k])).filter((x) => x !== k && x !== -k)
  return {
    text: lines(`Se consideră expresia $E(x) = ${fr(`${k} - x`, `${k} + x`)} + ${fr(`${k} + x`, `${k} - x`)} + ${fr(`${4 * k}x`, `x^2 - ${k2}`)}$.`, 'a) Determinați numerele reale $x$ pentru care $E(x)$ nu există.', 'b) Aduceți $E(x)$ la forma cea mai simplă.', `c) Determinați numerele întregi $x$ pentru care $E(x) \\in ${Z}$.`),
    solution: lines(`a) $x \\in \\{-${k};\\ ${k}\\}$.`, `b) Numitorul comun este $x^2 - ${k2}$: $E(x) = ${fr(`-(x - ${k})^2 - (x + ${k})^2 + ${4 * k}x`, `x^2 - ${k2}`)} = ${fr(`-2(x - ${k})^2`, `(x - ${k})(x + ${k})`)} = ${fr(`2(${k} - x)`, `x + ${k}`)}$.`, `c) $E(x) = -2 + ${fr(4 * k, `x + ${k}`)}$, deci $x + ${k}$ divide pe ${4 * k} și $x \\ne \\pm ${k}$: $x \\in ${setOf(sol)}$.`),
    verify: () => same((t) => E(30 * t), (t) => (2 * (k - 30 * t)) / (30 * t + k)) && range(-200, 200).filter((x) => Math.abs(x) !== k && (4 * k) % (x + k) === 0).join() === sol.join(),
  }
}

/** p. 79, ex. 15 */
export function cmLetterSums(rng: Rng): Made {
  const n = int(rng, 100, 2025), k = int(rng, 1, 3), m = int(rng, 20, 400), a = k === 1 ? 'a' : 'x'
  const s = k === 1 ? 1 : k
  const t = (i: number, j: number) => fr(s, `${i === 0 ? a : `(${a} + ${i})`}${j === 0 ? a : `(${a} + ${j})`}`)
  const odd = (i: number) => fr(2, `${2 * i - 1} \\cdot ${2 * i + 1}`)
  return {
    text: lines('Calculați sumele, folosind descompunerea fiecărui termen într-o diferență:', ...items([
      `$${t(0, k)} + ${t(k, 2 * k)} + ${t(2 * k, 3 * k)} + \\ldots + ${t((n - 1) * k, n * k)}$, unde $${a} \\in \\mathbb{N}^*$`,
      `$${odd(1)} + ${odd(2)} + ${odd(3)} + \\ldots + ${odd(m)}$`,
    ])),
    solution: lines(`Folosim $${fr('k', 'a(a + k)')} = ${fr(1, 'a')} - ${fr(1, 'a + k')}$; termenii intermediari se reduc.`, `a) $${fr(1, a)} - ${fr(1, `${a} + ${n * k}`)} = ${fr(n * k, `${a}(${a} + ${n * k})`)}$.`, `b) $1 - ${fr(1, 2 * m + 1)} = ${q(2 * m, 2 * m + 1)}$.`),
    verify: () => near(range(0, n - 1).reduce((u, i) => u + k / ((7 + i * k) * (7 + (i + 1) * k)), 0), (n * k) / (7 * (7 + n * k))) && near(range(1, m).reduce((u, i) => u + 2 / ((2 * i - 1) * (2 * i + 1)), 0), (2 * m) / (2 * m + 1)),
  }
}

/** p. 80, ex. 16 */
export function cmFiveParts(rng: Rng): Made {
  for (;;) {
    const k = int(rng, 1, 5), n = int(rng, 1, 4), m = int(rng, 5, 11), M = int(rng, 2 * k + 1, 2 * k + 9), k2 = k * k
    if (gcd(m, n) > 1) continue
    // m·E = n/(y−k) ⇒ y = m/n − k
    if (m === 2 * k * n || m === 0) continue
    const E = (y: number) => 1 / (y + k) ** 2 + 1 / (y * y - k2) + 1 / (y - k) ** 2 - (2 * y * y + 2 * k2) / (y * y - k2) ** 2
    const ds = range(1, 2 * k).filter((d) => (2 * k) % d === 0)
    const ints = asc(ds.flatMap((d) => [k + d, k - d])).filter((y) => y !== -k)
    return {
      text: lines(`Fie expresia $E(y) = ${fr(1, `(y + ${k})^2`)} + ${fr(1, `y^2 - ${k2}`)} + ${fr(1, `(y - ${k})^2`)} - ${fr(`2y^2 + ${2 * k2}`, `(y^2 - ${k2})^2`)}$.`, 'a) Pentru ce valori reale ale lui $y$ expresia nu are sens?', 'b) Aduceți expresia la forma cea mai simplă.', `c) Rezolvați ecuația $${m} \\cdot E(y) = ${fr(n, `y - ${k}`)}$.`, `d) Determinați $y \\in ${Z}$ pentru care $${2 * k}(y + ${k}) \\cdot E(y)$ este număr întreg.`, `e) Scrieți cu ajutorul intervalelor mulțimea $A = \\left\\{y \\in ${R} \\;\\middle|\\; \\left|\\left[(y - ${k}) \\cdot E(y)\\right]^{-1}\\right| \\le ${M}\\right\\}$.`),
      solution: lines(`a) $y \\in \\{-${k};\\ ${k}\\}$.`, `b) Primul și al treilea termen au suma $${fr(`2y^2 + ${2 * k2}`, `(y^2 - ${k2})^2`)}$, deci $E(y) = ${fr(1, `y^2 - ${k2}`)}$.`, `c) $${fr(m, `(y - ${k})(y + ${k})`)} = ${fr(n, `y - ${k}`)} \\Rightarrow ${m} = ${cf(n)}(y + ${k}) \\Rightarrow y = ${q(m - n * k, n)}$, valoare care respectă condițiile.`, `d) $${2 * k}(y + ${k}) \\cdot E(y) = ${fr(2 * k, `y - ${k}`)}$, deci $y - ${k}$ divide pe ${2 * k}: $y \\in ${setOf(ints)}$.`, `e) $|y + ${k}| \\le ${M} \\Leftrightarrow y \\in [${-k - M}, ${M - k}]$, iar cu condițiile: $A = [${-k - M}, -${k}) \\cup (-${k}, ${k}) \\cup (${k}, ${M - k}]$.`),
      verify: () => same((y) => E(y), (y) => 1 / (y * y - k2)) && near(m * E((m - n * k) / n), n / ((m - n * k) / n - k)) && M - k > k && ints.every((y) => (2 * k) % (y - k) === 0),
    }
  }
}

/** p. 87, ex. 41 */
export function cmFullValues(rng: Rng): Made {
  for (;;) {
    const p = int(rng, 2, 6), qq = int(rng, p + 1, 11), u = p + pick(rng, [1, -1]), r = int(rng, 1, 7), x0 = int(rng, qq + 1, 25)
    const b = u - qq + r - p, c = -qq * u - r * p
    if (b === 0 || c === 0) continue
    const N = (x0 + u) * (x0 + p)
    const F = (x: number) => ((2 * x * x + b * x + c) / ((x - p) * (x - qq)) - (x + r) / (x - qq)) * (x * x - p * p)
    const other = -u - p - x0
    return {
      text: lines(`Fie expresia $F(x) = \\left(${fr(X([2, b, c]), X(mul([1, -p], [1, -qq])))} - ${fr(lin(r), `x - ${qq}`)}\\right) : ${fr(1, `x^2 - ${p * p}`)}$, unde $x \\in ${R} \\setminus \\{-${p};\\ ${p};\\ ${qq}\\}$.`, 'a) Aduceți expresia la forma cea mai simplă.', `b) Aflați numerele naturale $x$ pentru care $F(x) = ${N}$.`),
      solution: lines(`a) În paranteză: $${fr(`${X([2, b, c])} - (${lin(r)})(x - ${p})`, `(x - ${p})(x - ${qq})`)} = ${fr(`(x - ${qq})(${lin(u)})`, `(x - ${p})(x - ${qq})`)} = ${fr(lin(u), `x - ${p}`)}$. Înmulțim cu $(x - ${p})(x + ${p})$: $F(x) = (${lin(u)})(x + ${p})$.`, `b) $F(x)$ este produsul a două numere naturale consecutive: $${N} = ${Math.min(x0 + u, x0 + p)} \\cdot ${Math.max(x0 + u, x0 + p)}$. Deci $x = ${x0}$.`),
      verify: () => same(F, (x) => (x + u) * (x + p)) && other < 0 && near(F(x0), N),
    }
  }
}

/** p. 87, ex. 42 */
export function cmProductChain(rng: Rng): Made {
  const a = int(rng, 1, 12), n = int(rng, 30, 2025), k = 2 * a + 3
  const E = (x: number) => ((k * x - 1) / (x * x - 1) + (x - a) / (x + 1) + (x + a) / (1 - x)) * (x + 3 + 4 / (x - 1))
  return {
    text: lines(`Fie expresia $E(x) = \\left(${fr(X([k, -1]), 'x^2 - 1')} + ${fr(`x - ${a}`, 'x + 1')} + ${fr(`x + ${a}`, '1 - x')}\\right) \\cdot \\left(x + 3 + ${fr(4, 'x - 1')}\\right)$.`, 'a) Aduceți expresia la forma cea mai simplă.', `b) Determinați $x \\in ${Z}$ pentru care $E(x) \\in ${Z}$.`, `c) Calculați $E(-2) \\cdot E(-3) \\cdot \\ldots \\cdot E(-${n})$.`),
    solution: lines(`a) Prima paranteză: $${fr(`${X([k, -1])} + (x - ${a})(x - 1) - (x + ${a})(x + 1)`, 'x^2 - 1')} = ${fr('x - 1', 'x^2 - 1')} = ${fr(1, 'x + 1')}$. A doua: $${fr('x^2 + 2x + 1', 'x - 1')}$. Deci $E(x) = ${fr('x + 1', 'x - 1')}$, pentru $x \\ne \\pm 1$.`, `b) $E(x) = 1 + ${fr(2, 'x - 1')}$, deci $x - 1$ divide pe 2 și $x \\ne -1$: $x \\in \\{0;\\ 2;\\ 3\\}$.`, `c) $E(-m) = ${fr('m - 1', 'm + 1')}$, deci produsul este $${fr(`1 \\cdot 2 \\cdot 3 \\cdot \\ldots \\cdot ${n - 1}`, `3 \\cdot 4 \\cdot 5 \\cdot \\ldots \\cdot ${n + 1}`)} = ${fr(2, `${n} \\cdot ${n + 1}`)} = ${q(2, n * (n + 1))}$.`),
    verify: () => same(E, (x) => (x + 1) / (x - 1)) && near(range(2, n).reduce((t, m) => t * ((m - 1) / (m + 1)), 1) * n * (n + 1), 2),
  }
}

/** p. 87, ex. 43 */
export function cmNested(rng: Rng): Made {
  const k = int(rng, 2, 12), t = nonZero(rng, -6, 6), x0 = t === 1 || t === -1 || t === -k ? k + 2 : t
  const num = X([1, 2 * k - 4, k * k - 4])
  const E = (x: number) => 1 - ((2 / ((x - 1) * (x + k))) * (1 + (x * x + (2 * k - 4) * x + k * k - 4) / (4 * x + 4))) / ((1 - x) / (2 * x + 2))
  const R2: P = [1, -1, k + 1]
  return {
    text: lines(`Fie expresia $E(x) = 1 - ${fr(2, X(mul([1, -1], [1, k])))} \\cdot \\left(1 + ${fr(num, '4x + 4')}\\right) : ${fr('1 - x', '2x + 2')}$.`, 'a) Determinați valorile lui $x$ pentru care expresia are valoare definită.', 'b) Aduceți expresia la forma cea mai simplă.', `c) Calculați $E(${x0})$.`),
    solution: lines(`a) $x \\in ${R} \\setminus ${setOf(asc([-k, -1, 1]))}$.`, `b) Paranteza este $${fr(`(x + ${k})^2`, '4(x + 1)')}$. Produsul cu câtul devine:`, show(`${fr(2, `(x - 1)(x + ${k})`)} \\cdot ${fr(`(x + ${k})^2`, '4(x + 1)')} \\cdot ${fr('2(x + 1)', '1 - x')} = -${fr(lin(k), '(x - 1)^2')}`), show(`E(x) = 1 + ${fr(lin(k), '(x - 1)^2')} = ${fr(X(R2), '(x - 1)^2')}`), `c) $E(${x0}) = ${q(at(R2, x0), (x0 - 1) ** 2)}$.`),
    verify: () => same(E, (x) => at(R2, x) / (x - 1) ** 2),
  }
}

/** p. 87, ex. 44 */
export function cmLongSum(rng: Rng): Made {
  const n = int(rng, 20, 2100)
  const E = (x: number) => range(0, n - 1).reduce((s, i) => s + 1 / ((x + i) * (x + i + 1)), 0)
  return {
    text: lines(`Se consideră expresia $E(x) = ${fr(1, 'x^2 + x')} + ${fr(1, 'x^2 + 3x + 1 \\cdot 2')} + ${fr(1, 'x^2 + 5x + 2 \\cdot 3')} + \\ldots + ${fr(1, `x^2 + ${2 * n - 1}x + ${n - 1} \\cdot ${n}`)}$.`, 'a) Determinați valorile reale ale lui $x$ pentru care expresia are sens.', 'b) Aduceți $E(x)$ la forma cea mai simplă.', `c) Rezolvați ecuația $${fr(n, 'E(x)')} = x + ${n}$.`),
    solution: lines(`a) Numitorii sunt $x(x + 1)$, $(x + 1)(x + 2)$, …, deci $x \\in ${R} \\setminus \\{0;\\ -1;\\ -2;\\ \\ldots;\\ -${n}\\}$.`, `b) Fiecare termen este o diferență de fracții și termenii intermediari se reduc:`, show(`E(x) = ${fr(1, 'x')} - ${fr(1, `x + ${n}`)} = ${fr(n, `x(x + ${n})`)}`), `c) $x(x + ${n}) = x + ${n}$, deci $(x + ${n})(x - 1) = 0$. Cum $x \\ne -${n}$, rămâne $x = 1$.`),
    verify: () => near(E(0.37), n / (0.37 * (0.37 + n))) && near(n / E(1), 1 + n),
  }
}

/** p. 88, ex. 47 */
export function cmSquarePlus(rng: Rng): Made {
  for (;;) {
    const k = int(rng, 2, 6), m = int(rng, 1, k - 1), p = -int(rng, 2, 9), N = int(rng, 50, 150)
    if (gcd(k, m + 1) !== 1) continue
    const s = m + 1, num = mul([2 * k, 2 * m], [1, -p])
    const x0 = range(0, 200).find((x) => (k * x + s) % 10 === 0)
    if (x0 === undefined) continue
    const total = q(N + 1, s * (k * (N + 1) + s))
    return {
      text: lines(`Fie expresia $E(x) = (${X([k, m])})^2 + ${fr(X(num), lin(-p))} + 1$.`, `a) Simplificați fracția $${fr(X(num), lin(-p))}$.`, 'b) Scrieți $E(x)$ ca pătratul unui binom.', 'c) Determinați cel mai mic număr natural $x$ pentru care $E(x)$ se divide cu 100.', `d) Calculați $F(0) + F(1) + \\ldots + F(${N})$, unde $F(x) = ${fr(X([k, s]), `(${X([k, k + s])}) \\cdot E(x)`)}$.`),
      solution: lines(`a) $${X(num)} = (${lin(-p)})(${X([2 * k, 2 * m])})$, deci fracția este $${X([2 * k, 2 * m])}$, pentru $x \\ne ${p}$.`, `b) $E(x) = (${X([k, m])})^2 + 2(${X([k, m])}) + 1 = (${X([k, s])})^2$.`, `c) $E(x)$ se divide cu 100 când $${X([k, s])}$ se divide cu 10; cel mai mic $x$ natural este $${x0}$.`, `d) $F(x) = ${fr(1, `(${X([k, s])})(${X([k, k + s])})`)} = ${fr(1, k)}\\left(${fr(1, X([k, s]))} - ${fr(1, X([k, k + s]))}\\right)$, deci suma este $${fr(1, k)}\\left(${fr(1, s)} - ${fr(1, k * (N + 1) + s)}\\right) = ${total}$.`),
      verify: () => same((x) => (k * x + m) ** 2 + at(num, x) / (x - p) + 1, (x) => (k * x + s) ** 2) && near(range(0, N).reduce((t, x) => t + 1 / ((k * x + s) * (k * x + k + s)), 0), (N + 1) / (s * (k * (N + 1) + s))) && total.length > 0,
    }
  }
}

/** p. 87, ex. 45 */
export function cmSquares(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 2, 5), b = int(rng, 1, 5), x0 = nonZero(rng, -5, 5), y0 = nonZero(rng, -5, 5), d = int(rng, 2, 5), M = int(rng, 1, 20)
    const c = b * y0 - a * x0
    if (c === 0 || gcd(a, b) > 1) continue
    // (ax − by + c)² + d²(y − y0)² + M
    const xx = a * a, yy = b * b + d * d, xy = -2 * a * b, x1 = 2 * a * c, y1 = -2 * b * c - 2 * d * d * y0, k0 = c * c + d * d * y0 * y0 + M
    if (y1 === 0) continue
    const E = `${xx}x^2 + ${yy}y^2 - ${-xy}xy${sgn(x1)}x${sgn(y1)}y + ${k0}`
    const F = (x: number, y: number) => xx * x * x + yy * y * y + xy * x * y + x1 * x + y1 * y + k0
    return {
      text: `Fie $E(x, y) = ${E}$. Determinați valoarea minimă a expresiei și numerele reale $x$, $y$ pentru care se atinge.`,
      solution: lines('Scriem expresia ca sumă de pătrate:', show(`E(x, y) = (${a}x - ${cf(b)}y${sgn(c)})^2 + ${d * d}(${lin(-y0, 'y')})^2 + ${M}`), `Deci $E(x, y) \\ge ${M}$. Egalitatea are loc când $y = ${y0}$ și $${a}x - ${cf(b)}y${sgn(c)} = 0$, adică $x = ${x0}$.`),
      verify: () => F(x0, y0) === M && [[0, 0], [1, 2], [-3, 1], [2.5, -1.5]].every(([x, y]) => near(F(x, y), (a * x - b * y + c) ** 2 + d * d * (y - y0) ** 2 + M)),
    }
  }
}

/** p. 88, ex. 48 */
export function cmReciprocal(rng: Rng): Made {
  const k = int(rng, 1, 30), mid = 2 - k * k
  const den = `a^4${mid === 0 ? '' : ` ${mid < 0 ? '-' : '+'} ${cf(Math.abs(mid))}a^2`} + 1`
  return {
    text: lines(`Fie $a \\ne 0$, $x = ${fr('a', X([1, k, 1], 'a'))}$ și $y = ${fr('a', X([1, -k, 1], 'a'))}$, cu numitorii nenuli.`, 'a) Calculați $x + y$.', 'b) Exprimați $a + \\frac{1}{a}$ în funcție de $x$, apoi în funcție de $y$.', `c) Calculați $\\left(${fr(1, 'x')} - ${k}\\right) \\cdot \\left(${fr(1, 'y')} + ${k}\\right)$ în funcție de $a$.`),
    solution: lines(`a) Produsul numitorilor este $(a^2 + 1)^2 - ${k * k}a^2 = ${den}$, deci $x + y = ${fr('2a(a^2 + 1)', den)}$.`, `b) $${fr(1, 'x')} = a + ${fr(1, 'a')} + ${k}$, deci $a + ${fr(1, 'a')} = ${fr(1, 'x')} - ${k}$. La fel, $a + ${fr(1, 'a')} = ${fr(1, 'y')} + ${k}$.`, `c) Produsul este $\\left(a + ${fr(1, 'a')}\\right)^2$.`),
    verify: () => same((a) => (a + 1 / a) ** 2, (a) => ((a * a + k * a + 1) / a - k) * ((a * a - k * a + 1) / a + k)) && same((a) => a / (a * a + k * a + 1) + a / (a * a - k * a + 1), (a) => (2 * a * (a * a + 1)) / (a ** 4 + mid * a * a + 1)),
  }
}

export const KINDS: Kind8[] = [
  { id: 'viii-cm-frac-ops', joins: 'viii-alg-fractions', label: '', topic: 'Algebră', forms: {
    1: [cmSameDen, cmNumericDen, cmBinomialDen, cmMonoProduct, cmMonoQuotient, cmPowers, cmPowerChain, cmSameDenBracket, cmMixedOps, cmFactorProduct, cmFactorChain],
    2: [cmWholeTerm, cmTwoVars, cmRepeated, cmCubes, cmFourth, cmAlgPowers, cmStacked, cmBigBracket, cmSquareBracket, cmTwoLetters, cmSquaredDen, cmBounded, cmCubicValues, cmIdentity, cmLinearResult, cmShifted, cmConsecutive, cmSeries, cmQuintic, cmModulusSum],
    3: [cmFourTerms, cmTrinomials, cmIntegerValues, cmLetterSums, cmFiveParts, cmFullValues, cmProductChain, cmNested, cmLongSum, cmSquarePlus, cmSquares, cmReciprocal],
  } },
]
