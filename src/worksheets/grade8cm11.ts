// Clubul matematicienilor VIII, part I, chapter II: tests (pp. 89–90) and the portfolio sheet A3 (pp. 91–92):
// algebraic fractions.
import { gcd, int, nonZero, pick, type Rng } from './tex'
import type { Made } from './generators'
import { N, R, Z, X, asc, cf, fr, lin, lines, q, range, same, setOf, sgn, type Kind8 } from './alg8'
import { choose } from './grade8cm2'

const L = (i: number) => 'abcdefgh'[i]
const items = (l: string[]) => l.map((t, i) => `${L(i)}) ${t}`)
const AF = (v: boolean) => (v ? 'adevărat (**A**)' : 'fals (**F**)')
/** R without the listed values, in increasing order. */
const without = (set: string, l: { v: number; t: string }[]) => `${set} \\setminus \\left\\{${[...l].sort((a, b) => a.v - b.v).map((e) => e.t).join(';\\ ')}\\right\\}`
const val = (v: number) => ({ v, t: String(v) })
const rat = (a: number, b: number) => ({ v: a / b, t: q(a, b) })
const divisors = (n: number) => range(-Math.abs(n), Math.abs(n)).filter((d) => d !== 0 && n % d === 0)

// ---------- the sheet ----------

/** p. 91, ex. 1a */
export function cmtSimplifyFill(rng: Rng): Made {
  const k = int(rng, 2, 7), b = nonZero(rng, -9, 9)
  return {
    text: `Simplificați raportul $${fr(X([k, k * b, 0]), `${k}x`)}$, unde $x \\ne 0$.`,
    solution: lines(`Scoatem factor comun la numărător: $${X([k, k * b, 0])} = ${k}x(${lin(b)})$.`, `Simplificăm cu $${k}x$: rezultatul este $${lin(b)}$.`),
    verify: () => same((x) => (k * x * x + k * b * x) / (k * x), (x) => x + b),
  }
}

/** p. 91, ex. 1b */
export function cmtUndefined(rng: Rng): Made {
  const k = int(rng, 1, 5), b = nonZero(rng, -15, 15), a = int(rng, 2, 9)
  const x0 = q(-b, k)
  return {
    text: `Pentru ce valoare a lui $x$ nu este definită fracția $${fr(a, X([k, b]))}$?`,
    solution: lines(`O fracție nu are sens când numitorul este 0: $${X([k, b])} = 0$.`, `$x = ${x0}$.`),
    verify: () => Math.abs(k * (-b / k) + b) < 1e-9,
  }
}

/** p. 91, ex. 1c */
export function cmtSameDenFill(rng: Rng): Made {
  const k = int(rng, 2, 7), a = int(rng, 1, 9), b = int(rng, 1, 9)
  if (a === b) return cmtSameDenFill(rng)
  const num = lin(b - a)
  return {
    text: `Pentru $x \\ne 0$, calculați $${fr(`x - ${a}`, `${k}x`)} + ${fr(b, `${k}x`)}$.`,
    solution: lines(`Numitorii sunt egali, deci adunăm numărătorii: $${fr(`x - ${a} + ${b}`, `${k}x`)} = ${fr(num, `${k}x`)}$.`),
    verify: () => same((x) => (x - a) / (k * x) + b / (k * x), (x) => (x + b - a) / (k * x)),
  }
}

/** p. 91, ex. 2a */
export function cmtValueTF(rng: Rng): Made {
  const t = int(rng, 1, 4), a = int(rng, 1, 9), k = int(rng, 2, 4), truth = rng() < 0.5
  const b = t + a - k * t + (truth ? 0 : pick(rng, [1, -1, 2]))
  if (k * t + b === 0) return cmtValueTF(rng)
  return {
    text: `Adevărat sau fals: pentru $x = ${t}$, valoarea fracției $${fr(`x + ${a}`, X([k, b]))}$ este 1.`,
    solution: lines(`Înlocuim: $${fr(`${t} + ${a}`, `${k} \\cdot ${t}${sgn(b)}`)} = ${q(t + a, k * t + b)}$.`, `Enunțul este ${AF(truth)}.`),
    verify: () => truth === (t + a === k * t + b),
  }
}

/** p. 91, ex. 2b */
export function cmtPowersTF(rng: Rng): Made {
  const m = int(rng, 2, 6), truth = rng() < 0.5
  // (x²/(m y))² : x^e/(m² y²) = x^(4 − e)
  const e = truth ? 4 : 3
  return {
    text: `Adevărat sau fals: $\\left(${fr('x^2', `${m}y`)}\\right)^2 : ${fr(`x^${e}`, `${m * m}y^2`)} = 1$, pentru orice $x, y \\ne 0$.`,
    solution: lines(`$\\left(${fr('x^2', `${m}y`)}\\right)^2 = ${fr('x^4', `${m * m}y^2`)}$.`, `$${fr('x^4', `${m * m}y^2`)} \\cdot ${fr(`${m * m}y^2`, `x^${e}`)} = ${truth ? '1' : 'x'}$.`, `Enunțul este ${AF(truth)}${truth ? '' : ' (egalitatea are loc doar pentru $x = 1$)'}.`),
    verify: () => truth === same((x) => (x * x / (m * 1.3)) ** 2 / (x ** e / (m * m * 1.69)), () => 1),
  }
}

/** p. 91, ex. 3a */
export function cmtSquareSimplify(rng: Rng): Made {
  const k = int(rng, 2, 12), s = pick(rng, [-1, 1])
  const top = s < 0 ? `x - ${k}` : `x + ${k}`, bot = s < 0 ? `x + ${k}` : `x - ${k}`
  const right = fr(top, bot)
  const [row, letter] = choose(rng, right, [fr(bot, top), fr(s < 0 ? `x - ${k * k}` : `x + ${k * k}`, bot), String(k), String(s * 2 * k)])
  return {
    text: lines(`Simplificând raportul $${fr(X([1, 2 * s * k, k * k]), `x^2 - ${k * k}`)}$ prin $${top}$ se obține:`, row),
    solution: lines(`$${fr(`(${top})^2`, `(x - ${k})(x + ${k})`)} = ${right}$. Răspuns corect: **${letter}**.`),
    verify: () => same((x) => (x * x + 2 * s * k * x + k * k) / (x * x - k * k), (x) => (x + s * k) / (x - s * k)),
  }
}

/** p. 91, ex. 3b */
export function cmtMonoDivide(rng: Rng): Made {
  const a = int(rng, 1, 3), c = a + int(rng, 1, 3), d = int(rng, 1, 3), b = d + int(rng, 1, 3)
  const pw = (v: string, e: number) => (e === 1 ? v : `${v}^{${e}}`)
  const i = c - a, j = b - d
  const right = fr(1, `${pw('x', i)}${pw('y', j)}`)
  const [row, letter] = choose(rng, right, [`${pw('x', i)}${pw('y', j)}`, fr(pw('x', i), pw('y', j)), fr(pw('y', j), pw('x', i)), fr(1, `${pw('x', a + c)}${pw('y', b + d)}`)])
  return {
    text: lines(`Calculând $\\left(-${fr(pw('x', a), pw('y', b))}\\right) : \\left(-${fr(pw('x', c), pw('y', d))}\\right)$, unde $x, y \\ne 0$, se obține:`, row),
    solution: lines(`Minus împărțit la minus dă plus, iar împărțirea devine înmulțire cu inversul: $${fr(pw('x', a), pw('y', b))} \\cdot ${fr(pw('y', d), pw('x', c))} = ${right}$.`, `Răspuns corect: **${letter}**.`),
    verify: () => same((x) => (-(x ** a) / 1.7 ** b) / (-(x ** c) / 1.7 ** d), (x) => 1 / (x ** i * 1.7 ** j)),
  }
}

/** p. 91, ex. 3c */
export function cmtRatioY(rng: Rng): Made {
  const m = int(rng, 2, 5), n = int(rng, 2, 5), k = int(rng, 1, 3)
  // (m x + k y)/(n x − y) = m/n  ⇒  (nk + m) y = 0
  const right = '0'
  const [row, letter] = choose(rng, right, [String(m + n), `-${fr(m, n)}`, `-${fr(n, m)}`, '1'])
  return {
    text: lines(`Dacă $${fr(`${m}x + ${cf(k)}y`, `${n}x - y`)} = ${fr(m, n)}$, unde $x \\ne 0$, atunci numărul $y$ este egal cu:`, row),
    solution: lines(`Produsul mezilor este egal cu produsul extremilor: $${n}(${m}x + ${cf(k)}y) = ${m}(${n}x - y)$.`, `$${n * m}x + ${cf(n * k)}y = ${m * n}x - ${m}y \\iff ${n * k + m}y = 0$, deci $y = 0$. Răspuns corect: **${letter}**.`),
    verify: () => same((x) => (m * x) / (n * x), () => m / n),
  }
}

/** p. 91, ex. 3d */
export function cmtXyz(rng: Rng): Made {
  const k = int(rng, 1, 7), s = pick(rng, [-1, 1])
  // x = a² + ka, y = a − k (or a + k), z = a² − k²
  const x = `a^2 + ${cf(k)}a`, y = s < 0 ? `a - ${k}` : `a + ${k}`, z = `a^2 - ${k * k}`
  const right = s < 0 ? 'a' : fr(`a(a + ${k})`, `a - ${k}`)
  const [row, letter] = choose(rng, right, ['a^2', `a + ${k}`, '1', s < 0 ? `a - ${k}` : 'a'])
  return {
    text: lines(`Fie $a \\ne 0$, $a \\ne \\pm ${k}$, și $x = ${x}$, $y = ${y}$, $z = ${z}$. Atunci $${fr('x \\cdot y', 'z')}$ este egal cu:`, row),
    solution: lines(`$x = a(a + ${k})$ și $z = (a - ${k})(a + ${k})$.`, `$${fr(`a(a + ${k})(${y})`, `(a - ${k})(a + ${k})`)} = ${right}$. Răspuns corect: **${letter}**.`),
    verify: () => same((a) => ((a * a + k * a) * (a + s * k)) / (a * a - k * k), (a) => (s < 0 ? a : (a * (a + k)) / (a - k))),
  }
}

/** p. 92, ex. 4 */
export function cmtSheetExpr(rng: Rng): Made {
  const k = int(rng, 3, 7), p = int(rng, 1, k - 1), r = int(rng, 2, 3), s = int(rng, 1, 7)
  // (x + c)/(x² − k²) − x/(k − x) − d/(x + k) = (x + p)²/(x² − k²)
  const d = 1 + k - 2 * p, c = p * p - d * k
  if (d === 0 || c === 0 || gcd(r, s) > 1 || s === r * k || s === r * p) return cmtSheetExpr(rng)
  const second = [r, r * p - s, -p * s]
  const excluded = [val(-k), val(-p), rat(s, r), val(k)]
  const ints = asc(range(-60, 60).filter((a) => ![-k, k, -p].includes(a) && r * a !== s && (a + p) % (r * a - s) === 0))
  const expr = `\\left(${fr(`x${sgn(c)}`, `x^2 - ${k * k}`)} - ${fr('x', `${k} - x`)} ${d < 0 ? '+' : '-'} ${fr(Math.abs(d), `x + ${k}`)}\\right) : ${fr(X(second), `x^2 - ${k * k}`)}`
  const res = fr(lin(p), X([r, -s]))
  return {
    text: lines(`Se dă expresia $E(x) = ${expr}$, unde $x \\in ${without(R, excluded)}$.`, ...items([
      `Arătați că $(${lin(p)})(${X([r, -s])}) = ${X(second)}$, oricare ar fi $x \\in ${R}$.`,
      `Arătați că $E(x) = ${res}$.`,
      `Aflați valorile întregi ale lui $a$ pentru care $E(a) \\in ${Z}$.`,
    ])),
    solution: lines(...items([
      `$(${lin(p)})(${X([r, -s])}) = ${X([r, -s, 0])} + ${r * p}x - ${p * s} = ${X(second)}$.`,
      `$${k} - x = -(x - ${k})$, deci în paranteză avem $${fr(`x${sgn(c)} + x(x + ${k}) ${d < 0 ? '+' : '-'} ${cf(Math.abs(d))}(x - ${k})`, `x^2 - ${k * k}`)} = ${fr(`(${lin(p)})^2`, `x^2 - ${k * k}`)}$. Împărțind: $E(x) = ${fr(`(${lin(p)})^2`, `(${lin(p)})(${X([r, -s])})`)} = ${res}$.`,
      `$${X([r, -s], 'a')}$ trebuie să dividă $a + ${p}$, deci și $${r}(a + ${p}) - (${X([r, -s], 'a')}) = ${r * p + s}$. Verificând divizorii lui ${r * p + s} și excluzând valorile interzise: $a \\in ${setOf(ints)}$.`,
    ])),
    verify: () => same((x) => ((x + c) / (x * x - k * k) - x / (k - x) - d / (x + k)) / ((r * x * x + (r * p - s) * x - p * s) / (x * x - k * k)), (x) => (x + p) / (r * x - s)),
  }
}

// ---------- the tests ----------

/** p. 89, test 1, ex. 1 */
export function cmtTestSquares(rng: Rng): Made {
  const k = int(rng, 1, 4), c = k * k, m = int(rng, 2, 6)
  const E = (x: number) => (x * x) / (x * x + c), F = (x: number) => c / (x * x + c)
  const den = `x^2 + ${c}`
  return {
    text: lines(`Se consideră expresiile $E(x) = ${fr('x^2', den)}$ și $F(x) = ${fr(c, den)}$, unde $x \\in ${R}$.`, ...items([
      `Arătați că $F(-${m}) = E\\left(${q(-c, m)}\\right)$.`,
      `Verificați dacă $F(a) = E\\left(${fr(c, 'a')}\\right)$, oricare ar fi $a \\in ${R}^*$.`,
      `Arătați că, oricare ar fi $x \\in ${R}$, expresia $E(x) + F(x)$ are aceeași valoare.`,
      `Arătați că, oricare ar fi $b \\in ${R}$, dacă $E(b) > ${fr(1, 2)}$, atunci $F(b) < ${fr(1, 2)}$.`,
      `Determinați numerele $x \\in ${R}$ pentru care $E(x) - F(x) = 0$.`,
    ])),
    solution: lines(...items([
      `Ambele sunt egale cu $${q(c, m * m + c)}$.`,
      `$E\\left(${fr(c, 'a')}\\right) = ${fr(`${fr(c * c, 'a^2')}`, `${fr(c * c, 'a^2')} + ${c}`)} = ${fr(c * c, `${c * c} + ${cf(c)}a^2`)} = ${fr(c, `a^2 + ${c}`)} = F(a)$. Da.`,
      `$E(x) + F(x) = ${fr(den, den)} = 1$.`,
      `$F(b) = 1 - E(b) < 1 - ${fr(1, 2)} = ${fr(1, 2)}$.`,
      `$${fr(`x^2 - ${c}`, den)} = 0 \\iff x^2 = ${c}$, deci $x \\in \\{-${k};\\ ${k}\\}$.`,
    ])),
    verify: () => Math.abs(F(-m) - E(-c / m)) < 1e-12 && same(F, (a) => E(c / a)) && same((x) => E(x) + F(x), () => 1) && E(k) === F(k),
  }
}

/** p. 89, test 1, ex. 2 */
export function cmtTestIrrational(rng: Rng): Made {
  const k = int(rng, 1, 9), m = k * k + 1
  const root = `\\sqrt{${m}}`
  const E = (x: number) => x + k + 1 / (x - k), F = (x: number) => x - k + 1 / (x + k)
  const value = `2${root} + ${2 * k}`
  return {
    text: lines(`Se dau expresiile $E(x) = x + ${k} + ${fr(1, `x - ${k}`)}$ și $F(x) = x - ${k} + ${fr(1, `x + ${k}`)}$, unde $x \\in ${R} \\setminus \\mathbb{Q}$.`, ...items([
      `Arătați că $E(${root}) = ${value}$.`,
      `Verificați dacă $E(${root}) = -F(-${root})$.`,
      `Arătați că $E(a) + F(-a) = 0$, oricare ar fi $a \\in ${R} \\setminus \\mathbb{Q}$.`,
      `Arătați că, dacă $b \\in ${R} \\setminus \\mathbb{Q}$ și $b > ${k}$, atunci $${fr('F(b)', 'E(b)')} \\in (0; 1)$.`,
    ])),
    solution: lines(...items([
      `$${fr(1, `${root} - ${k}`)} = ${fr(`${root} + ${k}`, `${m} - ${k * k}`)} = ${root} + ${k}$, deci $E(${root}) = ${value}$.`,
      `$F(-${root}) = -${root} - ${k} + ${fr(1, `-${root} + ${k}`)} = -${root} - ${k} - (${root} + ${k}) = -(${value})$. Da.`,
      `$F(-a) = -a - ${k} + ${fr(1, `-a + ${k}`)} = -\\left(a + ${k} + ${fr(1, `a - ${k}`)}\\right) = -E(a)$.`,
      `$E(b) = ${fr(k === 1 ? 'b^2' : `b^2 - ${k * k - 1}`, `b - ${k}`)}$ și $F(b) = ${fr(k === 1 ? 'b^2' : `b^2 - ${k * k - 1}`, `b + ${k}`)}$, cu același numărător, pozitiv. Deci $${fr('F(b)', 'E(b)')} = ${fr(`b - ${k}`, `b + ${k}`)}$, iar $0 < b - ${k} < b + ${k}$.`,
    ])),
    verify: () => Math.abs(E(Math.sqrt(m)) - 2 * Math.sqrt(m) - 2 * k) < 1e-9 && same((a) => E(a) + F(-a), () => 0) && [k + 0.3, k + Math.SQRT2, k + 40].every((b) => Math.abs(F(b) / E(b) - (b - k) / (b + k)) < 1e-9),
  }
}

/** p. 89, test 2, ex. 1 */
export function cmtTestCircle(rng: Rng): Made {
  const k = int(rng, 1, 5), t = pick(rng, [2, 3, 5, 6, 7])
  const den = `x^2 + ${k * k}`
  const E = (x: number) => (2 * k * x) / (x * x + k * k), F = (x: number) => (k * k - x * x) / (x * x + k * k)
  // E(−k√t) = −2√t/(t + 1)
  const g = gcd(2, t + 1)
  const value = `-${fr(`${cf(2 / g)}\\sqrt{${t}}`, (t + 1) / g)}`
  const at_ = `-${cf(k)}\\sqrt{${t}}`
  return {
    text: lines(`Se consideră expresiile $E(x) = ${fr(`${2 * k}x`, den)}$ și $F(x) = ${fr(`${k * k} - x^2`, den)}$, unde $x \\in ${R}$.`, ...items([
      `Calculați $E(${at_})$.`,
      `Arătați că $F(x) = 1 - ${fr('2x^2', den)}$, oricare ar fi $x \\in ${R}$.`,
      `Deduceți că $F(x) \\in (-\\infty; 1]$, oricare ar fi $x \\in ${R}$.`,
      `Arătați că $(E(x))^2 + (F(x))^2 = 1$, oricare ar fi $x \\in ${R}$.`,
      `Deduceți că $|E(x)| \\le 1$, oricare ar fi $x \\in ${R}$.`,
    ])),
    solution: lines(...items([
      `$E(${at_}) = ${fr(`-${2 * k * k}\\sqrt{${t}}`, `${k * k * t} + ${k * k}`)} = ${value}$.`,
      `$1 - ${fr('2x^2', den)} = ${fr(`x^2 + ${k * k} - 2x^2`, den)} = F(x)$.`,
      `$${fr('2x^2', den)} \\ge 0$, deci $F(x) \\le 1$.`,
      `$${fr(`${4 * k * k}x^2 + (${k * k} - x^2)^2`, `(${den})^2`)} = ${fr(`(x^2 + ${k * k})^2`, `(${den})^2`)} = 1$.`,
      '$(E(x))^2 = 1 - (F(x))^2 \\le 1$, deci $|E(x)| \\le 1$.',
    ])),
    verify: () => Math.abs(E(-k * Math.sqrt(t)) + (2 * Math.sqrt(t)) / (t + 1)) < 1e-9 && same((x) => E(x) ** 2 + F(x) ** 2, () => 1) && same(F, (x) => 1 - (2 * x * x) / (x * x + k * k)),
  }
}

/** p. 89, test 2, ex. 2 */
export function cmtTestQuartic(rng: Rng): Made {
  const k = int(rng, 1, 9)
  const E = (x: number) => (x ** 4 + 4 * k ** 4) / ((x + k) ** 2 + k * k)
  const res = X([1, -2 * k, 2 * k * k])
  const den = `(x + ${k})^2 + ${k * k}`
  const diff = X([1, -(2 * k + 1), 2 * k * k], 'm')
  return {
    text: lines(`Se consideră expresia $E(x) = ${fr(`x^4 + ${4 * k ** 4}`, den)}$, unde $x \\in ${R}$.`, ...items([
      `Calculați $E(-${k})$.`,
      'Simplificați expresia $E(x)$.',
      `Determinați valoarea minimă a expresiei $E(x)$, unde $x \\in ${R}$.`,
      `Arătați că, oricare ar fi $m \\in ${Z}$, $E(m) - m$ este număr natural par.`,
    ])),
    solution: lines(...items([
      `$E(-${k}) = ${fr(5 * k ** 4, k * k)} = ${5 * k * k}$.`,
      `$x^4 + ${4 * k ** 4} = (x^2 + ${2 * k * k})^2 - (${2 * k}x)^2 = (${X([1, -2 * k, 2 * k * k])})(${X([1, 2 * k, 2 * k * k])})$, iar numitorul este $${X([1, 2 * k, 2 * k * k])}$. Deci $E(x) = ${res}$.`,
      `$E(x) = (x - ${k})^2 + ${k * k}$, deci minimul este $${k * k}$, pentru $x = ${k}$.`,
      `$E(m) - m = ${diff} = m(m - 1) - ${2 * k}m + ${2 * k * k}$. $m(m - 1)$ este par, ca și ceilalți doi termeni. ${k === 1 ? '$E(m) - m = (m - 1)(m - 2)$, produs de numere consecutive, deci este natural.' : `$E(m) - m = (m - ${q(2 * k + 1, 2)})^2 + ${q(8 * k * k - (2 * k + 1) ** 2, 4)} > 0$, deci este natural.`}`,
    ])),
    verify: () => same(E, (x) => x * x - 2 * k * x + 2 * k * k) && range(-30, 30).every((m) => { const v = m * m - (2 * k + 1) * m + 2 * k * k; return v >= 0 && v % 2 === 0 }),
  }
}

/** p. 90, test 3, ex. 1 */
export function cmtTestTelescope(rng: Rng): Made {
  const first = int(rng, 2, 7), top = int(rng, 8, 40)
  const m = (n: number) => (n * n + 5 * n + 6) * n * (n + 1)
  return {
    text: lines(`Se consideră expresia $E(x) = ${fr(1, 'x(x + 1)')}$, unde $x \\in ${N}^*$.`, ...items([
      `Calculați $E(${first})$.`,
      `Arătați că $E(x) = ${fr(1, 'x')} - ${fr(1, 'x + 1')}$, oricare ar fi $x \\in ${N}^*$.`,
      `Calculați $E(1) + E(2) + E(3) + \\ldots + E(${top})$.`,
      `Arătați că, pentru orice $n \\in ${N}^*$, numărul $m = ${fr('n^2 + 5n + 6', 'E(n)')}$ este natural și divizibil cu 24.`,
      `Arătați că $(n^2 + 5n + 6) \\cdot E(n) \\le 6$, oricare ar fi $n \\in ${N}^*$.`,
    ])),
    solution: lines(...items([
      `$E(${first}) = ${fr(1, first * (first + 1))}$.`,
      `$${fr(1, 'x')} - ${fr(1, 'x + 1')} = ${fr('x + 1 - x', 'x(x + 1)')} = E(x)$.`,
      `$\\left(1 - ${fr(1, 2)}\\right) + \\left(${fr(1, 2)} - ${fr(1, 3)}\\right) + \\ldots + \\left(${fr(1, top)} - ${fr(1, top + 1)}\\right) = 1 - ${fr(1, top + 1)} = ${q(top, top + 1)}$.`,
      '$m = n(n + 1)(n + 2)(n + 3)$, produs de 4 numere naturale consecutive: se divide cu $2 \\cdot 4 = 8$ și cu 3, deci cu 24.',
      `$(n^2 + 5n + 6) \\cdot E(n) = ${fr('(n + 2)(n + 3)', 'n(n + 1)')} = \\left(1 + ${fr(2, 'n')}\\right)\\left(1 + ${fr(2, 'n + 1')}\\right)$. Factorii scad când $n$ crește, deci valoarea maximă este pentru $n = 1$: $3 \\cdot 2 = 6$.`,
    ])),
    verify: () => Math.abs(range(1, top).reduce((s, i) => s + 1 / (i * (i + 1)), 0) - top / (top + 1)) < 1e-9 && range(1, 60).every((n) => m(n) % 24 === 0 && (n * n + 5 * n + 6) / (n * (n + 1)) <= 6),
  }
}

/** p. 90, test 3, ex. 2 */
export function cmtTestQuotient(rng: Rng): Made {
  const k = pick(rng, [1, 3, 5, 7, 9, 11, 13, 15])
  const num = `x^4 + ${cf(k * k)}x^2 + ${k ** 4}`, den = `(x + ${k})^2 - ${cf(k)}x`
  const E = (x: number) => (x ** 4 + k * k * x * x + k ** 4) / ((x + k) ** 2 - k * x)
  const res = X([1, -k, k * k]), other = X([1, k, k * k])
  const t = pick(rng, [2, 4])
  return {
    text: lines(`Se consideră expresia $E(x) = ${fr(num, den)}$, unde $x \\in ${R}$.`, ...items([
      `Calculați $E\\left(-${fr(1, t)}\\right)$.`,
      `Arătați că $(x + ${k})^2 > ${cf(k)}x$, oricare ar fi $x \\in ${R}$.`,
      'Simplificați expresia $E(x)$.',
      `Arătați că $E(n)$ este număr natural impar, oricare ar fi $n \\in ${N}$.`,
    ])),
    solution: lines(...items([
      `$E\\left(-${fr(1, t)}\\right) = ${q(1 + k * t + k * k * t * t, t * t)}$.`,
      `$(x + ${k})^2 - ${cf(k)}x = ${other} = \\left(x + ${q(k, 2)}\\right)^2 + ${q(3 * k * k, 4)} > 0$.`,
      `$${num} = (x^2 + ${k * k})^2 - (${cf(k)}x)^2 = (${res})(${other})$, deci $E(x) = ${res}$.`,
      `$E(n) = n^2 - ${cf(k)}n + ${k * k} = n(n - ${k}) + ${k * k}$. Cum ${k} este impar, $n(n - ${k})$ este par, iar $${k * k}$ este impar; suma este impară și pozitivă.`,
    ])),
    verify: () => same(E, (x) => x * x - k * x + k * k) && Math.abs(E(-1 / t) - (1 + k * t + k * k * t * t) / (t * t)) < 1e-9 && range(0, 40).every((n) => { const v = n * n - k * n + k * k; return v > 0 && v % 2 === 1 }),
  }
}

/** p. 90, test 4, ex. 1 */
export function cmtTestOperations(rng: Rng): Made {
  const a = int(rng, 2, 6), b = nonZero(rng, -5, 5)
  if (Math.abs(b) === a) return cmtTestOperations(rng)
  // E(x) = (x + b)/(x + a)
  const quad = X([1, b - a, -a * b])
  const excluded = [val(-a), val(-b), val(a)]
  const whole = asc(divisors(b - a).map((d) => d - a).filter((t) => ![a, -a, -b].includes(t)))
  const c = b + int(rng, 3, 9)
  const count = range(0, c - b).filter((n) => n !== a && n !== -b).length
  // 2E(x) + E(0) = 3 ⇒ 2(x + b)/(x + a) = (3a − b)/a
  const r = 3 * a - b
  const den = 2 * a - r
  if (den === 0) return cmtTestOperations(rng)
  const top = r * a - 2 * a * b, sol = top / den
  if ([a, -a, -b].some((v) => v === sol)) return cmtTestOperations(rng)
  const expr = `\\left(${fr(a, `x - ${a}`)} + ${fr('x', `x + ${a}`)}\\right) : ${fr(`x^2 + ${a * a}`, quad)}`
  const res = fr(lin(b), lin(a)), D = without(R, excluded)
  return {
    text: lines(`Se consideră expresia $E(x) = ${expr}$, unde $x \\in ${D}$.`, ...items([
      `Verificați egalitatea $${quad} = (x - ${a})(${lin(b)})$, pentru orice $x \\in ${R}$.`,
      `Arătați că $E(x) = ${res}$.`,
      `Determinați numerele întregi $t$ pentru care $E(t) \\in ${Z}$.`,
      `Determinați numărul de soluții ale inecuației $(n + ${a}) \\cdot E(n) \\le ${c}$, $n \\in ${N}$.`,
      'Rezolvați în mulțimea numerelor reale ecuația $2E(x) + E(0) = 3$.',
    ])),
    solution: lines(...items([
      `$(x - ${a})(${lin(b)}) = x^2 ${b < 0 ? '-' : '+'} ${cf(Math.abs(b))}x - ${a}x ${a * b < 0 ? '+' : '-'} ${Math.abs(a * b)} = ${quad}$.`,
      `În paranteză: $${fr(`${a}(x + ${a}) + x(x - ${a})`, `x^2 - ${a * a}`)} = ${fr(`x^2 + ${a * a}`, `(x - ${a})(x + ${a})`)}$. Înmulțim cu inversul: $${fr(`(x - ${a})(${lin(b)})`, `x^2 + ${a * a}`)}$, deci $E(x) = ${res}$.`,
      `$E(t) = 1 ${b - a < 0 ? '-' : '+'} ${fr(Math.abs(b - a), `t + ${a}`)}$, deci $t + ${a}$ divide ${Math.abs(b - a)}. Fără valorile excluse: $t \\in ${setOf(whole)}$.`,
      `Inecuația devine $n${sgn(b)} \\le ${c}$, adică $n \\le ${c - b}$, cu $n$ din domeniu (fără ${-b > 0 ? `${-b} și ` : ''}${a}): **${count}** soluții.`,
      `$E(0) = ${q(b, a)}$, deci $2 \\cdot ${res} = ${q(r, a)}$, adică $${2 * a}(${lin(b)}) = ${cf(r)}(${lin(a)})$. Obținem $x = ${q(top, den)}$, valoare din domeniu.`,
    ])),
    verify: () => same((x) => (a / (x - a) + x / (x + a)) / ((x * x + a * a) / ((x - a) * (x + b))), (x) => (x + b) / (x + a)) && whole.every((t) => (t + b) % (t + a) === 0) && Math.abs((2 * (sol + b)) / (sol + a) + b / a - 3) < 1e-9,
  }
}

/** p. 90, test 4, ex. 2 */
export function cmtTestIrreducible(rng: Rng): Made {
  const a = int(rng, 2, 7), b = int(rng, 1, a - 1)
  // u b − v a = ±1 (book: 8·2 − 3·5 = 1), with 2u > 3a
  const choices = range(Math.floor((3 * a) / 2) + 1, 4 * a).flatMap((u) => [1, -1].filter((s) => (u * b - s) % a === 0).map((s) => [u, (u * b - s) / a, s]))
  if (gcd(a, b) > 1 || !choices.length) return cmtTestIrreducible(rng)
  const [u, v] = pick(rng, choices)
  const p = 2 * u - a, r = 2 * v - b
  if (r === 0 || p <= 0) return cmtTestIrreducible(rng)
  const quad = [a, b - a, -b]
  const excluded = [rat(-b, a), val(1), rat(b, a)]
  const res = fr(X([u, v]), X([a, b]))
  // E(n) ≥ 3/2 ⇔ (2u − 3a) n ≥ 3b − 2v
  const k = 2 * u - 3 * a, h = 3 * b - 2 * v, n0 = Math.max(0, Math.ceil(h / k))
  // 1 is not in the domain
  const out = asc([...range(0, n0 - 1), 1])
  const expr = `${fr(X([p, r]), X([2 * a, 2 * b]))} + ${fr(`${a * a}x^2 - ${b * b}`, X(quad))} : ${fr(X([2 * a, -2 * b]), 'x - 1')}`
  return {
    text: lines(`Fie expresia $E(x) = ${expr}$, unde $x \\in ${without(R, excluded)}$.`, ...items([
      `Arătați că $${X(quad)} = (${X([a, b])})(x - 1)$, pentru orice $x \\in ${R}$.`,
      `Arătați că $E(x) = ${res}$.`,
      `Demonstrați că $${res}$ este o fracție ireductibilă, pentru orice număr natural $x$.`,
      `Rezolvați în mulțimea numerelor naturale inecuația $E(n) \\ge ${fr(3, 2)}$.`,
    ])),
    solution: lines(...items([
      `$(${X([a, b])})(x - 1) = ${a}x^2 - ${a}x + ${cf(b)}x - ${b} = ${X(quad)}$.`,
      `Împărțirea: $${fr(`(${a}x - ${b})(${X([a, b])})`, `(${X([a, b])})(x - 1)`)} \\cdot ${fr('x - 1', `2(${a}x - ${b})`)} = ${fr(1, 2)}$. Atunci $E(x) = ${fr(X([p, r]), `2(${X([a, b])})`)} + ${fr(1, 2)} = ${fr(X([2 * u, 2 * v]), `2(${X([a, b])})`)} = ${res}$.`,
      `Dacă $d$ divide $${X([u, v])}$ și $${X([a, b])}$, atunci divide și $${a}(${X([u, v])}) - ${u}(${X([a, b])}) = ${a * v - u * b}$, deci $d = 1$.`,
      `$2(${X([u, v], 'n')}) \\ge 3(${X([a, b], 'n')}) \\iff ${cf(k)}n \\ge ${h}$, iar $n = 1$ nu este în domeniu: $n \\in ${N} \\setminus \\{${out.join(';\\ ')}\\}$.`,
    ])),
    verify: () => same((x) => (p * x + r) / (2 * a * x + 2 * b) + (a * a * x * x - b * b) / (a * x * x + (b - a) * x - b) / ((2 * a * x - 2 * b) / (x - 1)), (x) => (u * x + v) / (a * x + b)) &&
      range(0, 60).every((n) => gcd(u * n + v, a * n + b) === 1 && (2 * (u * n + v) >= 3 * (a * n + b)) === n >= n0),
  }
}

export const KINDS: Kind8[] = [
  { id: 'viii-cm-test-fractions', joins: 'viii-alg-fractions', label: '', topic: 'Algebră', forms: {
    1: [cmtSimplifyFill, cmtUndefined, cmtSameDenFill, cmtValueTF],
    2: [cmtPowersTF, cmtSquareSimplify, cmtMonoDivide, cmtRatioY, cmtXyz],
    3: [cmtSheetExpr, cmtTestSquares, cmtTestIrrational, cmtTestCircle, cmtTestQuartic, cmtTestTelescope, cmtTestQuotient, cmtTestOperations, cmtTestIrreducible],
  } },
]
