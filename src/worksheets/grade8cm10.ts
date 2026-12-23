// Clubul matematicienilor VIII, part I, chapter II: tests (pp. 69–70) and the portfolio sheet A2 (pp. 71–72):
// calculations with letters, short multiplication formulas and factoring.
import { gcd, int, nonZero, paren, pick, shuffle, type Rng } from './tex'
import type { Made } from './generators'
import { R, N, Z, X, add, at, cf, fac, fr, lin, lines, mul, q, range, same, sgn, type Kind8, type P } from './alg8'
import { choose } from './grade8cm2'

const L = (i: number) => 'abcdefgh'[i]
const items = (l: string[]) => l.map((t, i) => `${L(i)}) ${t}`)
const AF = (v: boolean) => (v ? 'adevărat (**A**)' : 'fals (**F**)')
const par = (p: P) => `(${X(p)})`
const square = (n: number) => n >= 0 && Number.isInteger(Math.sqrt(n))
const prime = (n: number) => n > 1 && range(2, Math.floor(Math.sqrt(n))).every((d) => n % d !== 0)

// ---------- calculations with letters ----------

/** p. 71, ex. 1c */
export function cmtMonoFill(rng: Rng): Made {
  const m = int(rng, 2, 6), k = int(rng, 2, 6), s = pick(rng, [-1, -1, 1]), c = int(rng, 1, 9)
  const value = s * k + c
  const res = value === 0 ? '0' : `${cf(value)}x^2`
  return {
    text: `Calculați: $${m * k}x^3y : (${s * m}xy) + ${cf(c)}x^2$, unde $x, y \\ne 0$.`,
    solution: lines(`Împărțim coeficienții și scădem exponenții: $${m * k}x^3y : (${s * m}xy) = ${s * k}x^2$.`, `$${s * k}x^2 + ${cf(c)}x^2 = ${res}$.`),
    verify: () => same((x) => (m * k * x ** 3 * 2) / (s * m * x * 2) + c * x * x, (x) => value * x * x),
  }
}

/** p. 71, ex. 2a */
export function cmtDistribTF(rng: Rng): Made {
  const a = int(rng, 2, 7), b = int(rng, 2, 9), truth = rng() < 0.5
  const said = truth ? `${a}x^2 + ${a * b}x` : `${a}x^2 + ${a * b}`
  return {
    text: `Adevărat sau fals: $${a}x(x + ${b}) = ${said}$, pentru orice $x \\in ${R}$.`,
    solution: lines(`Înmulțim fiecare termen din paranteză: $${a}x(x + ${b}) = ${a}x^2 + ${a * b}x$.`, `Enunțul este ${AF(truth)}.`),
    verify: () => same((x) => a * x * (x + b), (x) => a * x * x + a * b * x),
  }
}

/** p. 70, tests 3–5, ex. 1 */
export function cmtThreeCalc(rng: Rng): Made {
  const a = int(rng, 2, 6), b = int(rng, 1, 6), c = a + int(rng, 1, 5), d = int(rng, 1, 5)
  const k = int(rng, 2, 4), s = pick(rng, [-1, 1]), m = pick(rng, [2, 3])
  const u = int(rng, 1, 4), v = nonZero(rng, -5, 5)
  const P = mul([2, u], [1, v])
  // (s·k·x²)³ : (k x)²
  const coef = s * k
  return {
    text: lines('Calculați:', ...items([
      `$${a}x + ${b}y - ${c}x + ${cf(d)}y$`,
      `$(${coef}x^2)^3 : (${m === 2 ? k : -k}x)^2$, $x \\ne 0$`,
      `$(2x + ${u})(${lin(v)})$`,
    ])),
    solution: lines(...items([
      `Reducem termenii asemenea: $${cf(a - c)}x + ${b + d}y$.`,
      `$(${coef}x^2)^3 = ${coef ** 3}x^6$ și $(${m === 2 ? k : -k}x)^2 = ${k * k}x^2$, deci câtul este $${coef * s * s}x^4$.`,
      `$2x \\cdot x + 2x \\cdot ${paren(v)} + ${u === 1 ? '' : `${u} \\cdot `}x + ${u} \\cdot ${paren(v)} = ${X(P)}$.`,
    ])),
    verify: () => same((x) => (coef * x * x) ** 3 / (k * x) ** 2, (x) => coef * x ** 4) && same((x) => (2 * x + u) * (x + v), (x) => at(P, x)),
  }
}

/** p. 70, tests 3–5, ex. 2 */
export function cmtOrder(rng: Rng): Made {
  const a = nonZero(rng, -4, 4), b = int(rng, 1, 5), c = nonZero(rng, -4, 4), d = int(rng, 2, 3), e = int(rng, 1, 5)
  const first = mul([1, a], [1, b, c]), second = mul([1, 0, 0], [-d, 1]), third = mul([1, 0], [2, e])
  const res = add(add(first, second, -1), third)
  return {
    text: `Efectuați, respectând ordinea operațiilor: $(${lin(a)})(${X([1, b, c])}) - (-x)^2(1 - ${d}x) + x(2x + ${e})$.`,
    solution: lines(`$(${lin(a)})(${X([1, b, c])}) = ${X(first)}$`, `$(-x)^2(1 - ${d}x) = x^2(1 - ${d}x) = ${X(second)}$`, `$x(2x + ${e}) = ${X(third)}$`, `Scădem al doilea produs (cu semnele schimbate), adunăm al treilea: $${X(res)}$.`),
    verify: () => same((x) => (x + a) * (x * x + b * x + c) - (-x) ** 2 * (1 - d * x) + x * (2 * x + e), (x) => at(res, x)),
  }
}

/** p. 70, tests 3–4, ex. 3 */
export function cmtSubstPowers(rng: Rng): Made {
  const b = nonZero(rng, -4, 4), k = int(rng, -3, 4)
  if (k === 0 || Math.abs(k) === 1 && rng() < 0.5) return cmtSubstPowers(rng)
  const [p, r, s] = shuffle(rng, [2, 3, 4, 5]).slice(0, 3)
  const expr = (m: number) => `${m}x ${m * b < 0 ? '-' : '+'} ${Math.abs(m * b)}y`
  const value = p * k + (r * k) ** 2 + (s * k) ** 3
  return {
    text: `Dacă $x ${b < 0 ? '-' : '+'} ${cf(Math.abs(b))}y = ${k}$, calculați valoarea numărului $a = (${expr(p)}) + (${expr(r)})^2 + (${expr(s)})^3$.`,
    solution: lines(`Scoatem factor comun din fiecare paranteză: $${expr(p)} = ${p}(x ${b < 0 ? '-' : '+'} ${cf(Math.abs(b))}y) = ${p * k}$, la fel $${expr(r)} = ${r * k}$ și $${expr(s)} = ${s * k}$.`, `$a = ${p * k} + ${paren(r * k)}^2 + ${paren(s * k)}^3 = ${value}$.`),
    verify: () => [0, 1, -2.5].every((y) => { const x = k - b * y; return Math.abs(p * x + p * b * y + (r * x + r * b * y) ** 2 + (s * x + s * b * y) ** 3 - value) < 1e-6 }),
  }
}

/** p. 70, test 3, ex. 6; test 5, ex. 6 */
export function cmtPerimeterArea(rng: Rng): Made {
  const e = int(rng, 2, 4), f = int(rng, 2, 3)
  if (rng() < 0.5) {
    const k = int(rng, 1, 5), per = 4 * k
    return {
      text: `Aflați aria unui pătrat care are perimetrul egal cu $${per}a^${e}b^${f}c$, unde $a, b, c \\in ${N}^*$.`,
      solution: lines(`Latura este un sfert din perimetru: $l = ${per}a^${e}b^${f}c : 4 = ${cf(k)}a^${e}b^${f}c$.`, `Aria: $l^2 = ${cf(k * k)}a^{${2 * e}}b^{${2 * f}}c^2$.`),
      verify: () => 4 * (k * 2 ** e * 3 ** f * 5) === per * 2 ** e * 3 ** f * 5,
    }
  }
  const k = int(rng, 1, 5), per = 6 * k
  return {
    text: `Aflați aria unui dreptunghi care are lungimea egală cu dublul lățimii și perimetrul egal cu $${per}a^${e}b^${f}$, unde $a, b \\in ${N}^*$.`,
    solution: lines(`Fie $l$ lățimea; lungimea este $2l$, iar perimetrul $2(l + 2l) = 6l$.`, `$l = ${per}a^${e}b^${f} : 6 = ${cf(k)}a^${e}b^${f}$, lungimea $${2 * k}a^${e}b^${f}$.`, `Aria: $${2 * k * k}a^{${2 * e}}b^{${2 * f}}$.`),
    verify: () => 2 * (k + 2 * k) === per && k * 2 * k === 2 * k * k,
  }
}

/** p. 70, test 4, ex. 6 */
export function cmtEquilateral(rng: Rng): Made {
  const a = int(rng, 1, 7), b = int(rng, 1, 7)
  const side = `${cf(a)}x + ${cf(b)}y`, per = `${3 * a}x + ${3 * b}y`
  return {
    text: `Un triunghi isoscel are perimetrul egal cu $${per}$ și o latură de lungime $${side}$, unde $x, y > 0$. Arătați că triunghiul este echilateral.`,
    solution: lines(`Celelalte două laturi au suma $(${per}) - (${side}) = ${2 * a}x + ${2 * b}y$.`, `Dacă latura dată este una dintre laturile egale, a doua este tot $${side}$, iar a treia $(${2 * a}x + ${2 * b}y) - (${side}) = ${side}$.`, `Dacă latura dată este baza, celelalte două sunt egale: fiecare are $(${2 * a}x + ${2 * b}y) : 2 = ${side}$.`, 'În ambele cazuri toate laturile sunt egale: triunghiul este echilateral.'),
    verify: () => 3 * (a * 2 + b * 3) === 3 * a * 2 + 3 * b * 3,
  }
}

/** p. 70, test 5, ex. 4 */
export function cmtZeroRoots(rng: Rng): Made {
  const p = nonZero(rng, -6, 6), r = nonZero(rng, -6, 6), s = nonZero(rng, -5, 5), k = pick(rng, [2, 3])
  const tri = (v: string, a: number) => `${v}^2 ${a > 0 ? '-' : '+'} ${2 * Math.abs(a)}${v} + ${a * a}`
  const third = `${k}z^2 ${s > 0 ? '-' : '+'} ${2 * k * Math.abs(s)}z + ${k * s * s}`
  const total = p * p + r * r + s * s
  return {
    text: `Dacă $\\sqrt{${tri('x', p)}} + \\sqrt{${tri('y', r)}} + \\sqrt{${third}} = 0$, unde $x, y, z \\in ${R}$, calculați $x^2 + y^2 + z^2$.`,
    solution: lines(`Sub radicali sunt pătrate: $\\sqrt{(${lin(-p)})^2} + \\sqrt{(${lin(-r, 'y')})^2} + \\sqrt{${k}(${lin(-s, 'z')})^2} = 0$.`, `O sumă de numere pozitive sau nule este 0 doar dacă fiecare este 0: $x = ${p}$, $y = ${r}$, $z = ${s}$.`, `$x^2 + y^2 + z^2 = ${total}$.`),
    verify: () => p * p - 2 * p * p + p * p === 0 && k * s * s - 2 * k * s * s + k * s * s === 0 && total === p ** 2 + r ** 2 + s ** 2,
  }
}

// ---------- formulas ----------

/** p. 71, ex. 1a */
export function cmtSquareFill(rng: Rng): Made {
  const a = int(rng, 1, 5), b = nonZero(rng, -9, 9)
  const res = mul([a, b], [a, b])
  return {
    text: `Calculați: $(${X([a, b])})^2$.`,
    solution: lines(`Folosim $(u ${b < 0 ? '-' : '+'} v)^2 = u^2 ${b < 0 ? '-' : '+'} 2uv + v^2$, cu $u = ${cf(a)}x$ și $v = ${Math.abs(b)}$.`, `$(${X([a, b])})^2 = ${X(res)}$.`),
    verify: () => same((x) => (a * x + b) ** 2, (x) => at(res, x)),
  }
}

/** p. 71, ex. 1b */
export function cmtRestrict(rng: Rng): Made {
  const a = int(rng, 2, 7), b = int(rng, 1, 7), s = pick(rng, [-1, -1, 1])
  if (gcd(a, b) > 1) return cmtRestrict(rng)
  const sg = s < 0 ? '-' : '+'
  return {
    text: `Restrângeți într-un pătrat: $${a * a}a^2 ${sg} ${2 * a * b}ab + ${cf(b * b)}b^2$.`,
    solution: lines(`$${a * a}a^2 = (${a}a)^2$, $${cf(b * b)}b^2 = ${b === 1 ? 'b^2' : `(${b}b)^2`}$ și $${2 * a * b}ab = 2 \\cdot ${a}a \\cdot ${cf(b)}b$.`, `$= (${a}a ${sg} ${cf(b)}b)^2$.`),
    verify: () => [[1, 2], [-3, 5], [0.5, -1]].every(([u, v]) => Math.abs((a * u + s * b * v) ** 2 - (a * a * u * u + s * 2 * a * b * u * v + b * b * v * v)) < 1e-9),
  }
}

/** p. 71, ex. 3a */
export function cmtDiffValue(rng: Rng): Made {
  const k = int(rng, 1, 6), m = 2 * k
  const value = k * k
  const [row, letter] = choose(rng, String(value), [value, -value, k, -k, m, value + 1, value - 1].map(String).filter((t) => t !== String(value)).concat(`${value} - ${m}y`))
  return {
    text: lines(`Știind că $x - y = ${k}$, valoarea expresiei $(x - y)(x + y) - ${m}y$ este:`, row),
    solution: lines(`$(x - y)(x + y) = ${cf(k)}(x + y)$, deci expresia este $${cf(k)}x + ${cf(k)}y - ${m}y = ${cf(k)}(x - y) = ${value}$.`, `Răspuns corect: **${letter}**.`),
    verify: () => [0, 2, -3.5].every((y) => Math.abs(k * (k + y + y) - m * y - value) < 1e-9),
  }
}

/** p. 71, ex. 3b */
export function cmtPowerOne(rng: Rng): Made {
  const e = pick(rng, [2007, 2015, 2019, 2023, 2025, 2027]), c = int(rng, 1, 4), k = int(rng, 1, 3)
  // x = c − ka, y = c' + ka, with c + c' − m = ±1 or 0
  const want = pick(rng, [1, -1, 0]), d = int(rng, 1, 5), m = c + d - want
  if (m <= 0) return cmtPowerOne(rng)
  const value = want
  const [row, letter] = choose(rng, String(value), ['0', '1', '-1', String(e), '2'].filter((t) => t !== String(value)))
  return {
    text: lines(`Valoarea expresiei $(x + y - ${m})^{${e}}$ pentru $x = ${c} - ${cf(k)}a$ și $y = ${d} + ${cf(k)}a$ este:`, row),
    solution: lines(`$x + y = ${c + d}$ (termenii cu $a$ se reduc), deci $x + y - ${m} = ${value}$.`, `$${value < 0 ? '(-1)' : value}^{${e}} = ${value}$${value < 0 ? ' (exponent impar)' : ''}. Răspuns corect: **${letter}**.`),
    verify: () => [0, 1.5, -4].every((a) => Math.abs(c - k * a + d + k * a - m - value) < 1e-9) && e % 2 === 1,
  }
}

/** p. 71, ex. 3c */
export function cmtRootSquare(rng: Rng): Made {
  const r = pick(rng, [2, 3, 5, 6, 7]), a = int(rng, 2, 5), u = int(rng, 2, 9), v = int(rng, 2, 9)
  const whole = a * a + r - (v - u)
  if (v - u === 0) return cmtRootSquare(rng)
  const t = (w: number, s = '-') => `${w} ${s} ${2 * a}\\sqrt{${r}}`
  const [row, letter] = choose(rng, t(whole), [t(a * a + r), t(a * a - r - (v - u)), t(whole, '+'), t(a * a + r + (v - u)), String(a * a + r)])
  return {
    text: lines(`Rezultatul calculului $(${a} - \\sqrt{${r}})^2 - (-${u} + ${v})$ este:`, row),
    solution: lines(`$(${a} - \\sqrt{${r}})^2 = ${a * a} - ${2 * a}\\sqrt{${r}} + ${r} = ${t(a * a + r)}$.`, `$-${u} + ${v} = ${v - u}$, deci rezultatul este $${t(whole)}$. Răspuns corect: **${letter}**.`),
    verify: () => Math.abs((a - Math.sqrt(r)) ** 2 - (v - u) - (whole - 2 * a * Math.sqrt(r))) < 1e-9,
  }
}

/** p. 71, ex. 3d */
export function cmtRatioSquares(rng: Rng): Made {
  const [m, n] = pick(rng, [[3, 4], [2, 3], [3, 5], [4, 5], [1, 2], [2, 5], [5, 6], [1, 3]])
  const t = int(rng, 1, 3), diff = (n * n - m * m) * t * t, prod = m * m * n * n * t ** 4
  const c = int(rng, 2, 60), value = prod - c
  const [row, letter] = choose(rng, String(value), [prod, prod + c, c, m * n * t * t - c, -c, value + diff].map(String))
  return {
    text: lines(`Știind că $${fr('x', 'y')} = ${fr(m, n)}$ și $y^2 - x^2 = ${diff}$, valoarea expresiei $x^2y^2 - ${c}$ este:`, row),
    solution: lines(`$x = ${cf(m)}k$ și $y = ${n}k$, deci $y^2 - x^2 = ${n * n - m * m}k^2 = ${diff}$, adică $k^2 = ${t * t}$.`, `$x^2 = ${m * m * t * t}$ și $y^2 = ${n * n * t * t}$, deci $x^2y^2 - ${c} = ${value}$. Răspuns corect: **${letter}**.`),
    verify: () => (n * t) ** 2 - (m * t) ** 2 === diff && (m * t * n * t) ** 2 - c === value,
  }
}

/** p. 72, ex. 4 */
export function cmtNestedRoots(rng: Rng): Made {
  // a = √(p − √r), b = √(p + √r), with p² − r a perfect square
  const [p, r] = pick(rng, [[2, 2], [3, 5], [4, 7], [5, 21], [6, 11], [7, 13], [9, 17], [8, 15], [7, 33], [9, 77], [8, 39]])
  const h = p * p - r, ab = Math.sqrt(h)
  if (!Number.isInteger(ab)) {
    // (2, 2): ab = √2
    const sum = `4 + 2\\sqrt{2}`
    return {
      text: lines(`Fie numerele $a = \\sqrt{2 - \\sqrt{2}}$ și $b = \\sqrt{2 + \\sqrt{2}}$.`, ...items(['Calculați $a \\cdot b$.', 'Calculați $(a + b)^2$.', `Arătați că $${fr('b', 'a')} - \\sqrt{2} \\in \\mathbb{Q}$.`])),
      solution: lines(...items([`$ab = \\sqrt{(2 - \\sqrt{2})(2 + \\sqrt{2})} = \\sqrt{4 - 2} = \\sqrt{2}$.`, `$(a + b)^2 = a^2 + 2ab + b^2 = ${sum}$.`, `$${fr('b', 'a')} = ${fr('ab', 'a^2')} = ${fr('\\sqrt{2}', '2 - \\sqrt{2}')} = ${fr('\\sqrt{2}(2 + \\sqrt{2})', 2)} = \\sqrt{2} + 1$, deci $${fr('b', 'a')} - \\sqrt{2} = 1 \\in \\mathbb{Q}$.`])),
      verify: () => Math.abs(Math.sqrt(2 + Math.SQRT2) / Math.sqrt(2 - Math.SQRT2) - Math.SQRT2 - 1) < 1e-9,
    }
  }
  const root = `\\sqrt{${r}}`
  const sum = 2 * p + 2 * ab
  // b/a = (p + √r)/ab
  return {
    text: lines(`Fie numerele $a = \\sqrt{${p} - ${root}}$ și $b = \\sqrt{${p} + ${root}}$.`, ...items(['Calculați $a \\cdot b$.', 'Calculați $(a + b)^2$.', `Arătați că $${fr('b', 'a')} - ${fr(root, ab)} \\in \\mathbb{Q}$.`])),
    solution: lines(...items([
      `$ab = \\sqrt{(${p} - ${root})(${p} + ${root})} = \\sqrt{${p * p} - ${r}} = ${ab}$.`,
      `$(a + b)^2 = a^2 + 2ab + b^2 = ${2 * p} + ${2 * ab} = ${sum}$.`,
      `$${fr('b', 'a')} = ${fr('ab', 'a^2')} = ${fr(ab, `${p} - ${root}`)} = ${fr(`${cf(ab)}(${p} + ${root})`, h)} = ${fr(`${p} + ${root}`, ab)}$, deci $${fr('b', 'a')} - ${fr(root, ab)} = ${q(p, ab)} \\in \\mathbb{Q}$.`,
    ])),
    verify: () => {
      const a = Math.sqrt(p - Math.sqrt(r)), b = Math.sqrt(p + Math.sqrt(r))
      return Math.abs(a * b - ab) < 1e-9 && Math.abs((a + b) ** 2 - sum) < 1e-9 && Math.abs(b / a - Math.sqrt(r) / ab - p / ab) < 1e-9
    },
  }
}

/** p. 72, ex. 5 */
export function cmtFormProof(rng: Rng): Made {
  const u = int(rng, 1, 5), v = int(rng, u + 1, u + 8), k = int(rng, -3, 5)
  if (k === 0) return cmtFormProof(rng)
  // (x + k)² + c(x − d) + e = (x − u)(x + v)
  const c = v - u - 2 * k
  if (c === 0) return cmtFormProof(rng)
  const d = int(rng, 1, 8), e = -u * v - k * k + c * d
  const m = nonZero(rng, -3, 3)
  const half = (v - u) / 2, shift = q((u + v) ** 2, 4)
  const expr = `(${lin(k)})^2 ${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : `${Math.abs(c)} \\cdot `}(x - ${d})${sgn(e)}`
  const res = (m - u) * (m + v)
  return {
    text: lines(`Fie expresia $E(x) = ${expr}$, unde $x \\in ${R}$.`, ...items([`Arătați că $E(x) = (x - ${u})(x + ${v})$, pentru orice $x \\in ${R}$.`, `Calculați $E(${m})$.`, `Arătați că $E(x) + ${shift} \\ge 0$, pentru orice $x \\in ${R}$.`])),
    solution: lines(...items([
      `$E(x) = ${X([1, v - u, -u * v])}$, iar $(x - ${u})(x + ${v}) = ${X([1, v - u, -u * v])}$, deci sunt egale.`,
      `$E(${m}) = (${m} - ${u})(${m} + ${v}) = ${res}$.`,
      `$E(x) + ${shift} = ${X([1, v - u, 0])} + ${q((v - u) ** 2, 4)} = \\left(x + ${q(v - u, 2)}\\right)^2 \\ge 0$.`,
    ])),
    verify: () => same((x) => (x + k) ** 2 + c * (x - d) + e, (x) => (x - u) * (x + v)) && same((x) => (x - u) * (x + v) + (u + v) ** 2 / 4, (x) => (x + half) ** 2),
  }
}

/** p. 70, tests 3–4, ex. 4 */
export function cmtPositive(rng: Rng): Made {
  const a = int(rng, 3, 5), b = nonZero(rng, -7, 7), c = int(rng, 1, 6), d = int(rng, 1, a - 2), y = int(rng, 1, 5)
  // (a x² + b x + c) − x(d x − y + e) − (f x + x y + g) = (a − d) x² + h
  const e = int(rng, -4, 4), f = b - e, h = int(rng, 1, 9), g = c - h
  const res: P = [a - d, 0, h]
  const inner = `${cf(d)}x - y${sgn(e)}`
  const last = `${f === 0 ? '' : `${cf(f)}x + `}xy${sgn(g)}`
  return {
    text: `Arătați că numărul $a = (${X([a, b, c])}) - x(${inner}) - (${last})$ este pozitiv, oricare ar fi numărul real $x$ (și $y$).`,
    solution: lines(`Desfacem parantezele: $a = ${X([a, b, c])} - ${cf(d)}x^2 + xy${e === 0 ? '' : e > 0 ? ` - ${cf(e)}x` : ` + ${cf(-e)}x`}${f === 0 ? '' : f > 0 ? ` - ${cf(f)}x` : ` + ${cf(-f)}x`} - xy${sgn(-g)}$.`, `După reducerea termenilor asemenea: $a = ${X(res)}$.`, `$x^2 \\ge 0$, deci $a \\ge ${h} > 0$.`),
    verify: () => [-3, -0.4, 0, 1.3, 5].every((x) => Math.abs(a * x * x + b * x + c - x * (d * x - y + e) - (f * x + x * y + g) - at(res, x)) < 1e-9),
  }
}

/** p. 69, test 1, ex. 1 */
export function cmtTestSquare(rng: Rng): Made {
  const a = pick(rng, [2, 4, 6, 8, 10]), b = pick(rng, [1, 3, 5, 7, 9].filter((v) => gcd(a, v) === 1))
  const E: P = [a * a, -2 * a * b, b * b], F: P = [2 * a, -2 * b]
  const n = int(rng, 2, 5)
  const value = at(E, n) - at(F, n) + 1, isSq = square(value)
  return {
    text: lines(`Se consideră expresiile $E(x) = ${X(E)}$ și $F(x) = ${X(F)}$, unde $x \\in ${R}$.`, ...items([
      `Calculați $F\\left(${q(b, a)}\\right)$.`,
      `Verificați dacă numărul $E(${n}) - F(${n}) + 1$ este pătrat perfect.`,
      `Arătați că $E(x) \\ge 0$, oricare ar fi $x \\in ${R}$.`,
      `Arătați că $E(x) = [F(x)]^2 : 4$, oricare ar fi $x \\in ${R}$.`,
      `Arătați că, oricare ar fi $n \\in ${Z}$, numărul $G(n) = E(n) + [F(n)]^2$ este natural, impar și divizibil cu 5.`,
    ])),
    solution: lines(...items([
      `$F\\left(${q(b, a)}\\right) = ${2 * a} \\cdot ${q(b, a)} - ${2 * b} = 0$.`,
      `$E(${n}) - F(${n}) + 1 = ${at(E, n)} - ${paren(at(F, n))} + 1 = ${value}$, care ${isSq ? `este pătratul lui ${Math.sqrt(value)}` : 'nu este pătrat perfect'}.`,
      `$E(x) = (${X([a, -b])})^2 \\ge 0$.`,
      `$F(x) = 2(${X([a, -b])})$, deci $[F(x)]^2 = 4(${X([a, -b])})^2 = 4E(x)$.`,
      `$G(n) = E(n) + 4E(n) = 5E(n) = 5(${X([a, -b], 'n')})^2$. Numărul $${X([a, -b], 'n')}$ este impar (${a} e par, ${b} e impar), deci $G(n)$ este natural, impar și divizibil cu 5.`,
    ])),
    verify: () => at(F, b / a) === 0 && range(-20, 20).every((k) => { const G = at(E, k) + at(F, k) ** 2; return G > 0 && G % 2 === 1 && G % 5 === 0 }),
  }
}

/** p. 69, test 2, ex. 2 */
export function cmtTestMinimum(rng: Rng): Made {
  const k = int(rng, 3, 15), m = int(rng, 2, k - 1)
  const d = k - m, e0 = k * k - m * m
  // k − m odd, so that 2m + k − m = ±1 has whole solutions; E(0) composite
  if (d % 2 === 0 || prime(e0)) return cmtTestMinimum(rng)
  const plus = prime(2 * m + 1) ? 2 * m + 1 : prime(2 * m - 1) ? 2 * m - 1 : 0
  if (!plus) return cmtTestMinimum(rng)
  // 2t + k − m = ±1 or 2t + k + m = ±1
  const t = plus === 2 * m + 1 ? (1 - (k - m)) / 2 : (-1 - (k - m)) / 2
  const E = (x: number) => (2 * x + k) ** 2 - m * m
  return {
    text: lines(`Se consideră expresia $E(x) = (2x + ${k})^2 - ${m * m}$, unde $x \\in ${R}$.`, ...items([
      `Determinați valoarea minimă a expresiei $E(x)$ pentru $x \\in ${R}$.`,
      `Determinați valoarea minimă a expresiei $E(x)$ pentru $x \\in ${N}$.`,
      `Arătați că, oricare ar fi $n \\in ${N}$, $E(n)$ este număr compus.`,
      `Arătați că există $t \\in ${Z}$ pentru care $|E(t)|$ este număr prim.`,
    ])),
    solution: lines(...items([
      `$(2x + ${k})^2 \\ge 0$, deci minimul este $-${m * m}$, atins pentru $x = ${q(-k, 2)}$.`,
      `Pentru $x \\in ${N}$, $2x + ${k}$ crește cu $x$, deci minimul este $E(0) = ${e0}$.`,
      `$E(n) = (2n + ${d})(2n + ${k + m})$. ${d > 1 ? 'Ambii factori sunt mai mari decât 1, deci $E(n)$ este compus.' : `Pentru $n \\ge 1$ ambii factori sunt mai mari decât 1, iar $E(0) = ${e0}$ este compus.`}`,
      `Pentru $t = ${t}$: $|E(${t})| = |${2 * t + d}| \\cdot |${2 * t + k + m}| = ${plus}$, număr prim.`,
    ])),
    verify: () => prime(Math.abs(E(t))) && range(0, 200).every((x) => !prime(E(x)) && E(x) > 1 && E(x) >= e0),
  }
}

// ---------- factoring ----------

/** p. 70, tests 3–5, ex. 5 */
export function cmtTrinomial(rng: Rng): Made {
  const a = nonZero(rng, -12, 12), b = nonZero(rng, -12, 12)
  if (a === b || a + b === 0) return cmtTrinomial(rng)
  const s = a + b, p = a * b, E: P = [1, s, p]
  return {
    text: `Descompuneți în factori expresia $E(x) = ${X(E)}$.`,
    solution: lines(`Căutăm două numere cu suma $${s}$ și produsul $${p}$: $${a}$ și $${b}$.`, `$${X(E)} = x^2 ${a < 0 ? '-' : '+'} ${cf(Math.abs(a))}x ${b < 0 ? '-' : '+'} ${cf(Math.abs(b))}x${sgn(p)} = (${lin(a)})(${lin(b)})$.`),
    verify: () => same((x) => (x + a) * (x + b), (x) => at(E, x)),
  }
}

/** p. 71, ex. 2b */
export function cmtSquareTF(rng: Rng): Made {
  const a = nonZero(rng, -9, 9), truth = rng() < 0.6
  // either the whole square, or one unit less, which is negative in one point
  const E: P = [1, 2 * a, a * a - (truth ? 0 : pick(rng, [1, 4]))]
  return {
    text: `Adevărat sau fals: $${X(E)} \\ge 0$, oricare ar fi $x \\in ${R}$.`,
    solution: lines(truth ? `$${X(E)} = (${lin(a)})^2 \\ge 0$.` : `Pentru $x = ${-a}$ expresia este $${at(E, -a)} < 0$.`, `Enunțul este ${AF(truth)}.`),
    verify: () => truth === range(-40, 40).every((k) => at(E, k / 2) >= 0),
  }
}

/** p. 71, ex. 2c */
export function cmtDivisibleTF(rng: Rng): Made {
  const [expr, f, d, truth, why] = pick(rng, [
    ['x^3 - x', (x: number) => x ** 3 - x, 6, true, '(x - 1)x(x + 1)'],
    ['x^3 - x', (x: number) => x ** 3 - x, 3, true, '(x - 1)x(x + 1)'],
    ['x^3 + 3x^2 + 2x', (x: number) => x ** 3 + 3 * x ** 2 + 2 * x, 6, true, 'x(x + 1)(x + 2)'],
    ['x^2 + x', (x: number) => x * x + x, 2, true, 'x(x + 1)'],
    ['x^3 - 4x', (x: number) => x ** 3 - 4 * x, 6, false, 'x(x - 2)(x + 2)'],
    ['x^3 - x', (x: number) => x ** 3 - x, 12, false, '(x - 1)x(x + 1)'],
    ['x^2 + x', (x: number) => x * x + x, 4, false, 'x(x + 1)'],
    ['x^3 - 9x', (x: number) => x ** 3 - 9 * x, 6, false, 'x(x - 3)(x + 3)'],
    ['x^3 + x', (x: number) => x ** 3 + x, 2, true, 'x(x^2 + 1)'],
    ['x^3 + x', (x: number) => x ** 3 + x, 6, false, 'x(x^2 + 1)'],
  ] as [string, (x: number) => number, number, boolean, string][])
  const bad = range(0, 30).find((x) => f(x) % d !== 0)
  return {
    text: `Adevărat sau fals: numărul $a = ${expr}$ se divide cu ${d}, oricare ar fi $x \\in ${N}$.`,
    solution: lines(`$${expr} = ${why}$.`, truth ? `Produsul conține factori care asigură divizibilitatea cu ${d}${why.includes('x^2') ? ': $x$ și $x^2 + 1$ au parități diferite' : ' (numere consecutive)'}.` : `Contraexemplu: pentru $x = ${bad}$ avem $a = ${f(bad!)}$, care nu se divide cu ${d}.`, `Enunțul este ${AF(truth)}.`),
    verify: () => truth === (bad === undefined),
  }
}

/** The (m, n, c) with c = m ± 1 and c·n·(mn + 1) a perfect square: then E(n)·F(n) is one. */
const TRIPLES: [number, number, number][] = range(2, 30).flatMap((m) => range(2, 60).flatMap((n) =>
  [m - 1, m + 1].filter((c) => square(c * n * (m * n + 1))).map((c) => [m, n, c] as [number, number, number])))

/** p. 69, test 2, ex. 1 */
export function cmtTestCommon(rng: Rng): Made {
  const [m, n, c] = pick(rng, TRIPLES)
  const E: P = [m * m, 0, -1], F: P = mul([c, 0], [m, -1])
  const k = m - c, root = -k
  const prod = at(E, n) * at(F, n)
  const G: P = mul([m, -1], [k, 1])
  return {
    text: lines(`Se consideră expresiile $E(x) = ${X(E)}$ și $F(x) = ${X(F)}$, unde $x \\in ${R}$.`, ...items([
      `Arătați că $E\\left(${q(1, m)}\\right) = F\\left(${q(1, m)}\\right)$.`,
      `Arătați că numărul $E(${n}) \\cdot F(${n})$ este pătrat perfect.`,
      'Descompuneți în factori expresia $F(x)$.',
      'Descompuneți în factori expresia $E(x) - F(x)$.',
      `Determinați $n \\in ${Z}$ pentru care $E(n) - F(n) = 0$.`,
    ])),
    solution: lines(...items([
      `Ambele expresii sunt 0 pentru $x = ${q(1, m)}$.`,
      `$E(${n}) \\cdot F(${n}) = ${at(E, n)} \\cdot ${paren(at(F, n))} = ${prod} = ${Math.round(Math.sqrt(prod))}^2$.`,
      `$F(x) = ${cf(c)}x(${X([m, -1])})$.`,
      `$E(x) - F(x) = (${X([m, -1])})(${X([m, 1])}) - ${cf(c)}x(${X([m, -1])}) = (${X([m, -1])})(${X([k, 1])})$.`,
      `$${X([m, -1], 'n')} = 0$ nu are soluții întregi, deci $${X([k, 1], 'n')} = 0$: $n = ${root}$.`,
    ])),
    verify: () => Math.abs(at(E, 1 / m) - at(F, 1 / m)) < 1e-9 && square(prod) && same((x) => at(E, x) - at(F, x), (x) => at(G, x)) && at(G, root) === 0,
  }
}

/** p. 69, test 1, ex. 2 */
export function cmtTestProduct(rng: Rng): Made {
  const k = int(rng, -5, 5)
  // u = x + k
  const u: P = [1, k], u1: P = [1, k - 1], quad = add(mul(u, u), add(u, [2]), -1)
  const shown = (p: P) => (p[1] === 0 ? 'x' : par(p))
  const expr = `${shown(u)}${shown(u1)}(${X(quad)}) + 1`
  const E = (x: number) => (x + k) * (x + k - 1) * at(quad, x) + 1
  const s1 = q(-1 - 2 * k, 2), s2 = q(3 - 2 * k, 2)
  const inside = add(mul(u, u), add(u, [1]), -1)
  const n = (p: P) => X(p, 'n')
  return {
    text: lines(`Se consideră expresia $E(x) = ${expr}$, unde $x \\in ${R}$.`, ...items([
      `Arătați că $E\\left(${s1}\\right) = E\\left(${s2}\\right)$.`,
      `Descompuneți în factori expresia $${X(quad)}$.`,
      `Arătați că, oricare ar fi $n \\in ${Z}$, numărul $E(n) - 1$ se divide cu 24.`,
      `Arătați că, oricare ar fi $n \\in ${Z}$, numărul $E(n)$ este pătrat perfect.`,
    ])),
    solution: lines(...items([
      `Înlocuind, ambele dau $${q(Math.round(E((-1 - 2 * k) / 2) * 16), 16)}$.`,
      `$${X(quad)} = ${k + 1 === 0 ? `x${fac(k - 2)}` : k - 2 === 0 ? `x${fac(k + 1)}` : `${fac(k + 1)}${fac(k - 2)}`}$.`,
      `$E(n) - 1 = ${[k - 2, k - 1, k, k + 1].sort((a, b) => (a === 0 ? -1 : b === 0 ? 1 : 0)).map((c) => (c === 0 ? 'n' : `(${n([1, c])})`)).join('')}$, produs de 4 numere întregi consecutive: unul se divide cu 4, altul este par, iar unul se divide cu 3, deci se divide cu $4 \\cdot 2 \\cdot 3 = 24$.`,
      `Notăm $t = ${n(inside)}$, adică $(${n([1, k])})(${n([1, k - 1])}) - 1$. Atunci $E(n) = (t + 1)(t - 1) + 1 = t^2$.`,
    ])),
    verify: () => Math.abs(E((-1 - 2 * k) / 2) - E((3 - 2 * k) / 2)) < 1e-9 && range(-15, 15).every((v) => (E(v) - 1) % 24 === 0 && square(E(v))) && same((x) => E(x), (x) => at(inside, x) ** 2),
  }
}

export const KINDS: Kind8[] = [
  { id: 'viii-cm-test-literal', joins: 'viii-literal', label: '', topic: 'Algebră', forms: { 1: [cmtMonoFill, cmtDistribTF, cmtThreeCalc], 2: [cmtOrder, cmtSubstPowers, cmtPerimeterArea, cmtEquilateral], 3: [cmtZeroRoots] } },
  { id: 'viii-cm-test-formulas', joins: 'viii-formulas', label: '', topic: 'Algebră', forms: { 1: [cmtSquareFill, cmtRestrict, cmtDiffValue, cmtPowerOne, cmtRootSquare], 2: [cmtRatioSquares, cmtPositive, cmtFormProof], 3: [cmtNestedRoots, cmtTestSquare, cmtTestMinimum] } },
  { id: 'viii-cm-test-factoring', joins: 'viii-factoring', label: '', topic: 'Algebră', forms: { 1: [cmtTrinomial, cmtSquareTF], 2: [cmtDivisibleTF], 3: [cmtTestCommon, cmtTestProduct] } },
]
