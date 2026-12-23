// Clubul matematicienilor VIII, part I, "Probleme pentru performanță școlară și olimpiade": I.4 (p. 37) and II.7 (pp. 93–95);
// answers to II.7 on pp. 224–225, none for I.4. Contest level only. Pure proofs are skipped.
// Book errors: I.4 ex. 7a needs ∩ Z (two open intervals cannot meet in {2}); II.7 ex. 25a gives ab = -1 instead of -11;
// ex. 38b misses (1, 0, 0) and its permutations; ex. 30a and ex. 33 are misprinted.
import { de, frac, int, nonZero, pick, poly, reduce, root, rootParts, shuffle, surd, type Rng } from './tex'
import type { Made } from './generators'
import { asc, fr, lines, near, range, setOf, sgn, show, type Form } from './alg8'

const sq = Math.sqrt
/** p + q√r, with r without square factors. */
const mixed = (p: number, q: number, r: number) => (p === 0 ? surd(q, 1, r) : `${p} ${q < 0 ? '-' : '+'} ${surd(Math.abs(q), 1, r)}`)
/** Square-free numbers under the roots. */
const NONSQUARE = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15]
const dec = (hundredths: number) => (hundredths / 100).toFixed(2).replace('.', '{,}')

// ---------- I.4 ----------

/** p. 37, ex. 2 */
export function cmNestedIntervals(rng: Rng): Made {
  const k = int(rng, 1, 9), c = int(rng, -9, 9)
  const lo = `${fr(poly([[k, 'n']]), 'n+1')}${sgn(c)}`
  const hi = `${fr(k === 1 ? 'n+1' : `${k}(n+1)`, 'n')}${sgn(c)}`
  const a = k + c
  const inside = (x: number, n: number) => x > (k * n) / (n + 1) + c && x < (k * (n + 1)) / n + c
  return {
    text: lines(`Pentru fiecare număr natural nenul $n$ definim intervalul $I_n = \\left(${lo},\\ ${hi}\\right)$. Determinați numerele reale $x$ care aparțin tuturor intervalelor $I_n$.`),
    solution: lines(
      `Pentru orice $n$ avem $${fr('n', 'n+1')} < 1 < ${fr('n+1', 'n')}$, deci $${a} \\in I_n$.`,
      `Capetele intervalelor sunt $${a} - ${fr(k, 'n+1')}$ și $${a} + ${fr(k, 'n')}$. Ele se apropie oricât de mult de $${a}$ când $n$ crește.`,
      `Dacă $x \\ne ${a}$, alegem $n$ astfel încât $${fr(k, 'n')} < |x - ${a < 0 ? `(${a})` : a}|$; atunci $x \\notin I_n$. Singurul număr este $x = ${a}$.`,
    ),
    verify: () => range(1, 500).every((n) => inside(a, n)) && [a - 0.01, a + 0.01, a - 0.5, a + 0.5].every((x) => !inside(x, 100000)),
  }
}

/** p. 37, ex. 4 */
export function cmReciprocalInterval(rng: Rng): Made {
  const m = pick(rng, [2, 3, 4]), k = int(rng, 1, 30), P = m * k
  const sols = range(1, P).filter((a) => P % a === 0 && a <= P / a).map((a) => [a, P / a])
  const names = ['x', 'y', 'z', 't'].slice(0, m)
  const sum = names.map((v) => fr(k, v)).join(' + ')
  return {
    text: `Determinați numerele naturale nenule $a \\le b$ care au proprietatea: $${sum} \\in [a, b]$, oricare ar fi $${names.join(', ')} \\in [a, b]$.`,
    solution: lines(
      `Când $${names.join(', ')}$ parcurg $[a, b]$, cea mai mică valoare a sumei este $${fr(P, 'b')}$ (toate egale cu $b$), iar cea mai mare este $${fr(P, 'a')}$ (toate egale cu $a$).`,
      `Trebuie ca $${fr(P, 'b')} \\ge a$ și $${fr(P, 'a')} \\le b$, adică $ab \\le ${P}$ și $ab \\ge ${P}$, deci $ab = ${P}$.`,
      `Soluții: $(a, b) \\in ${setOf(sols.map(([a, b]) => `(${a}, ${b})`))}$.`,
    ),
    verify: () => {
      const found: string[] = []
      for (let a = 1; a <= P + 1; a++) for (let b = a; b <= P + 1; b++) {
        const min = P / b, max = P / a
        if (min >= a && min <= b && max >= a && max <= b) found.push(`${a},${b}`)
      }
      return found.join(';') === sols.map((s) => s.join(',')).join(';')
    },
  }
}

/** p. 37, ex. 5 */
export function cmSqueeze(rng: Rng): Made {
  const a = int(rng, 2, 9), b = nonZero(rng, -30, 30), c = int(rng, 1, 7)
  const x = frac(b, a)
  return {
    text: `Determinați numărul real $x$ pentru care $|${poly([[a, 'x'], [-b, '']])}| \\in \\left[0,\\ ${fr(c, 'n')}\\right]$, oricare ar fi $n \\in \\mathbb{N}^*$.`,
    solution: lines(
      `Fie $d = |${poly([[a, 'x'], [-b, '']])}| \\ge 0$. Dacă $d > 0$, alegem $n > ${fr(c, 'd')}$ și obținem $${fr(c, 'n')} < d$, contradicție.`,
      `Deci $d = 0$, adică $x = ${x}$.`,
    ),
    verify: () => Math.abs(a * (b / a) - b) <= c / 1e9 && [b / a - 0.001, b / a + 0.001].every((t) => Math.abs(a * t - b) > c / 1e7),
  }
}

/** p. 37, ex. 6, with the second group decreasing (as printed it is false) */
export function cmTwoGroups(rng: Rng): Made {
  const n = int(rng, 6, 400)
  const s = n <= 20 ? int(rng, 0, 9) : 0
  const set = s === 0 ? `\\{1, 2, 3, \\ldots, ${2 * n}\\}` : `\\{${s + 1}, ${s + 2}, \\ldots, ${s + 2 * n}\\}`
  return {
    text: `Elementele mulțimii $${set}$ se împart în două grupe de câte $${n}$${de(n).endsWith(' de') ? ' de' : ''} numere: $a_1 < a_2 < \\ldots < a_{${n}}$ și $b_1 > b_2 > \\ldots > b_{${n}}$. Calculați $|a_1 - b_1| + |a_2 - b_2| + \\ldots + |a_{${n}} - b_{${n}}|$ (suma nu depinde de modul de împărțire).`,
    solution: lines(
      `În fiecare pereche $(a_i, b_i)$, numărul mai mare este printre ultimele $${n}$ numere ale mulțimii, iar cel mai mic printre primele $${n}$.`,
      `Dacă $a_i$ și $b_i$ ar fi amândouă printre primele $${n}$, atunci și $a_1, \\ldots, a_i$, $b_i, \\ldots, b_{${n}}$ ar fi printre ele, adică $${n + 1}$${de(n + 1).endsWith(' de') ? ' de' : ''} numere, imposibil. Analog pentru ultimele $${n}$.`,
      `Deci suma este (suma ultimelor $${n}$) minus (suma primelor $${n}$) $= ${n} \\cdot ${n} = ${n * n}$.`,
    ),
    verify: () => [1, 2, 3].every((k) => {
      let seed = k * 977 + n
      const mixedUp = shuffle(() => (seed = (seed * 48271) % 2147483647) / 2147483647, range(s + 1, s + 2 * n))
      const a = asc(mixedUp.slice(0, n)), b = asc(mixedUp.slice(n)).reverse()
      return a.reduce((t, v, i) => t + Math.abs(v - b[i]), 0) === n * n
    }),
  }
}

/** p. 37, ex. 7a, with ∩ Z */
export function cmIntervalsOnePoint(rng: Rng): Made {
  for (;;) {
    const p = int(rng, 1, 4), q = int(rng, 1, 4), r = int(rng, -3, 4), s = int(rng, -3, 4)
    const a0 = int(rng, -5, 3), b0 = int(rng, -1, 8)
    const lo = Math.max(a0 + p, 3 * a0 + r), hi = Math.min(3 * b0 - q, b0 + s)
    if (hi - lo !== 2) continue
    const n = lo + 1
    // I ∩ J ∩ Z = {n} means max of the left ends = n-1 and min of the right ends = n+1
    const as = range(-40, 40).filter((a) => Math.max(a + p, 3 * a + r) === lo)
    const bs = range(-40, 40).filter((b) => Math.min(3 * b - q, b + s) === hi)
    if (as.length !== 1 || bs.length !== 1) continue
    return {
      text: `Se consideră intervalele $I = (a${sgn(p)}, 3b - ${q})$ și $J = (3a${sgn(r)}, b${sgn(s)})$. Determinați $a, b \\in \\mathbb{Z}$ astfel încât $I \\cap J \\cap \\mathbb{Z} = \\{${n}\\}$.`,
      solution: lines(
        `$I \\cap J$ este intervalul deschis de la $\\max(a${sgn(p)},\\ 3a${sgn(r)})$ la $\\min(3b - ${q},\\ b${sgn(s)})$, cu capete întregi.`,
        `El conține un singur număr întreg, $${n}$, dacă și numai dacă este $(${lo}, ${hi})$.`,
        `Din $\\max(a${sgn(p)},\\ 3a${sgn(r)}) = ${lo}$ obținem $a = ${as[0]}$, iar din $\\min(3b - ${q},\\ b${sgn(s)}) = ${hi}$ obținem $b = ${bs[0]}$.`,
      ),
      verify: () => {
        const found: string[] = []
        for (let a = -30; a <= 30; a++) for (let b = -30; b <= 30; b++) {
          const inBoth = range(-150, 150).filter((x) => x > a + p && x < 3 * b - q && x > 3 * a + r && x < b + s)
          if (inBoth.length === 1 && inBoth[0] === n) found.push(`${a},${b}`)
        }
        return found.join(';') === `${a0},${b0}`
      },
    }
  }
}

// ---------- II.7 ----------

/** p. 93, ex. 1 */
export function cmEqualFractionsPower(rng: Rng): Made {
  const e = 2 * int(rng, 2, 1200) + 1
  return {
    text: lines(`Fie $a, b \\in \\mathbb{N}^*$ astfel încât $${fr('a', 'b')} + ${fr('a+1', 'b+1')} + ${fr('a+2', 'b+2')} + \\ldots + ${fr(`a+${e}`, `b+${e}`)} = ${e + 1}$. Calculați:`, show(`n = \\sqrt{${fr(`(a+b+2)^{${e}}`, `(a+1)^{${e}} + (b+1)^{${e}}`)}}`)),
    solution: lines(
      `Suma are $${e + 1}$ termeni. Dacă $a > b$, fiecare termen este mai mare decât $1$, deci suma depășește $${e + 1}$; dacă $a < b$, suma este mai mică decât $${e + 1}$. Așadar $a = b$.`,
      show(`n = \\sqrt{${fr(`(2a+2)^{${e}}`, `2(a+1)^{${e}}`)}} = \\sqrt{2^{${e - 1}}} = 2^{${(e - 1) / 2}} \\in \\mathbb{N}`),
    ),
    verify: () => [1, 4].every((a) => {
      const E = BigInt(e), top = BigInt(2 * a + 2) ** E, bottom = 2n * BigInt(a + 1) ** E, m = 2n ** BigInt((e - 1) / 2)
      return m * m * bottom === top
    }),
  }
}

/** p. 93, ex. 2 */
export function cmTelescopeSquares(rng: Rng): Made {
  const n = int(rng, 5, 300), m = int(rng, 1, 3)
  // the first term is 1/m², so that the sum starts from k = m
  const start = m === 1 ? '1' : fr(1, m * m)
  const term = (k: number) => fr(2 * k + 1, `${k}^2 \\cdot ${k + 1}^2`)
  const last = m + n - 1
  return {
    text: lines('Calculați suma:', show(`S = ${start} - ${term(m)} - ${term(m + 1)} - \\ldots - ${term(last)}`), 'și arătați că $S > 0$.'),
    solution: lines(
      `Observăm că $${fr('2k+1', 'k^2(k+1)^2')} = ${fr(1, 'k^2')} - ${fr(1, '(k+1)^2')}$.`,
      `Termenii se reduc doi câte doi, deci $S = ${start} - \\left(${fr(1, `${m}^2`)} - ${fr(1, `${last + 1}^2`)}\\right) = ${fr(1, (last + 1) ** 2)} > 0$.`,
    ),
    verify: () => near(range(m, last).reduce((s, k) => s - (2 * k + 1) / (k * k * (k + 1) * (k + 1)), 1 / (m * m)), 1 / (last + 1) ** 2),
  }
}

/** p. 93, ex. 3 */
export function cmEvenProduct(rng: Rng): Made {
  const m = int(rng, 4, 60), n = int(rng, 4, 60)
  const E = n * n * m + n * m * m + n * n + m * m + 2 * n * m + n + m
  return {
    text: lines('Fie $E = n^2m + nm^2 + n^2 + m^2 + 2nm + n + m$.', `a) Descompuneți $E$ în factori.`, `b) Arătați că $E$ este număr par, oricare ar fi numerele naturale $m$ și $n$.`, `c) Calculați $E$ pentru $m = ${m}$ și $n = ${n}$.`),
    solution: lines(
      'a) $E = mn(m+n) + (m+n)^2 + (m+n) = (m+n)(mn+m+n+1) = (m+n)(m+1)(n+1)$.',
      'b) Dacă $m$ și $n$ au aceeași paritate, $m+n$ este par. Dacă au parități diferite, unul dintre numerele $m+1$, $n+1$ este par. Deci $E$ este par.',
      `c) $E = ${m + n} \\cdot ${m + 1} \\cdot ${n + 1} = ${E}$.`,
    ),
    verify: () => E === (m + n) * (m + 1) * (n + 1) && E % 2 === 0,
  }
}

/** p. 93, ex. 4 */
export function cmAbsZero(rng: Rng): Made {
  const k = int(rng, 2, 7), d = int(rng, 2, 9), h = nonZero(rng, -9, 9), j = nonZero(rng, -9, 9)
  const [p, q] = reduce(1, k * d)
  const product = (-h) * (-j)
  return {
    text: `Calculați produsul $abc$ știind că $\\left|${k}a - ${fr(1, d)}\\right| + |b${sgn(h)}| + |c${sgn(j)}| = 0$.`,
    solution: lines(
      'O sumă de module este egală cu $0$ numai dacă fiecare modul este $0$.',
      `$a = ${frac(p, q)}$, $b = ${-h}$, $c = ${-j}$, deci $abc = ${frac(product, k * d)}$.`,
    ),
    verify: () => {
      const a = 1 / (k * d), b = -h, c = -j
      return near(Math.abs(k * a - 1 / d) + Math.abs(b + h) + Math.abs(c + j), 0) && near(a * b * c, product / (k * d))
    },
  }
}

/** p. 93, ex. 5 */
export function cmIrrationalRoot(rng: Rng): Made {
  const k = pick(rng, [5, 15, 25, 35, 45]), c = 10 * int(rng, 0, 5) + pick(rng, [2, 3, 7, 8])
  return {
    text: `Arătați că, pentru orice $n \\in \\mathbb{N}$, numărul $y = \\sqrt{${k}n(n+1) + ${c}}$ este irațional.`,
    solution: lines(
      `$n(n+1)$ este par (produs de numere consecutive), deci $${k}n(n+1)$ are ultima cifră $0$.`,
      `Numărul de sub radical are ultima cifră $${c % 10}$. Niciun pătrat perfect nu se termină în $2, 3, 7$ sau $8$, deci $y$ este irațional.`,
    ),
    verify: () => range(0, 300).every((n) => !Number.isInteger(sq(k * n * (n + 1) + c))),
  }
}

/** p. 93, ex. 6 */
export function cmAbsFromRoots(rng: Rng): Made {
  const p = int(rng, 2, 9), s = pick(rng, range(1, 9).filter((v) => v !== p)), N = int(rng, 11, 2400)
  const value = (p - s) * N
  const A = poly([[p * p, 'x^2'], [-2 * p, 'x'], [1, '']]), B = poly([[s * s, 'x^2'], [-2 * s, 'x'], [1, '']])
  return {
    text: `Fie expresia $E(x) = \\sqrt{${A}} - \\sqrt{${B}}$. Calculați $E(-${N})$.`,
    solution: lines(
      `$E(x) = \\sqrt{(${p}x - 1)^2} - \\sqrt{(${poly([[s, 'x'], [-1, '']])})^2} = |${p}x - 1| - |${poly([[s, 'x'], [-1, '']])}|$.`,
      `Pentru $x = -${N}$: $E(-${N}) = ${p * N + 1} - ${s * N + 1} = ${value}$.`,
    ),
    verify: () => near(sq(p * p * N * N + 2 * p * N + 1) - sq(s * s * N * N + 2 * s * N + 1), value),
  }
}

/** p. 93, ex. 7 */
export function cmConjugateRoots(rng: Rng): Made {
  const [m, k, r] = pick(rng, [[2, 1, 3], [3, 2, 2], [4, 1, 15], [5, 2, 6], [7, 4, 3], [8, 3, 7], [9, 4, 5], [6, 1, 35], [10, 3, 11]])
  const N = int(rng, 101, 2999)
  const s = m * m + k * k * r, t = 2 * m * k
  const lo = `\\sqrt{${s} - ${surd(t, 1, r)}}`, hi = `\\sqrt{${s} + ${surd(t, 1, r)}}`
  const root2 = surd(2 * k, 1, r)
  return {
    text: lines(`Fie $a = ${lo} - ${hi}$.`, 'a) Calculați $a^2$.', `b) Calculați $b = (1 + a + ${root2})^{${N}}$.`, `c) Arătați că $\\left(${lo}\\right)^x + \\left(${hi}\\right)^x \\ge 2$, oricare ar fi $x \\in \\mathbb{Z}$.`),
    solution: lines(
      `$${lo} = \\sqrt{(${m} - ${surd(k, 1, r)})^2} = ${m} - ${surd(k, 1, r)}$ și $${hi} = ${m} + ${surd(k, 1, r)}$.`,
      `a) $a = -${root2}$, deci $a^2 = ${4 * k * k * r}$.`,
      `b) $b = (1 - ${root2} + ${root2})^{${N}} = 1$.`,
      `c) Produsul celor doi radicali este $${m * m} - ${k * k * r} = 1$. Notând $y = \\left(${lo}\\right)^x > 0$, suma devine $y + ${fr(1, 'y')} \\ge 2$, adică $(y-1)^2 \\ge 0$.`,
    ),
    verify: () => {
      const u = sq(s - t * sq(r)), v = sq(s + t * sq(r)), a = u - v
      return near(a * a, 4 * k * k * r) && near(1 + a + 2 * k * sq(r), 1) && [-3, -1, 0, 2].every((x) => u ** x + v ** x >= 2 - 1e-9)
    },
  }
}

/** p. 93, ex. 8 */
export function cmNestedRadicals(rng: Rng): Made {
  const s = pick(rng, NONSQUARE), m = Math.floor(sq(s)), t = int(rng, 1, 4)
  const u = pick(rng, NONSQUARE.filter((v) => v >= 5 && v !== s)), h = Math.floor(sq(u)), w = int(rng, 1, Math.floor(sq(h)))
  const c = m + t * t, d = h - w * w
  const A = `\\sqrt{${c} - \\sqrt{${s}} + \\sqrt{${s + m * m} - ${surd(2 * m, 1, s)}}}`
  const inner = `\\sqrt{${u + h * h} - ${surd(2 * h, 1, u)}}`
  const B = `\\sqrt{\\sqrt{${u}}${d ? sgn(-d) : ''} - ${inner}}`
  return {
    text: `Fie $E = ${fr('2a - b', '1 + 2b')}$, cu $a = ${A}$ și $b = ${B}$. Arătați că $E \\in \\mathbb{Q}$ și calculați-l.`,
    solution: lines(
      `$\\sqrt{${s + m * m} - ${surd(2 * m, 1, s)}} = \\sqrt{(\\sqrt{${s}} - ${m})^2} = \\sqrt{${s}} - ${m}$, deci $a = \\sqrt{${c - m}} = ${t}$.`,
      `$${inner} = \\sqrt{${u}} - ${h}$, deci $b = \\sqrt{${h - d}} = ${w}$.`,
      `$E = ${frac(2 * t - w, 1 + 2 * w)} \\in \\mathbb{Q}$.`,
    ),
    verify: () => {
      const a = sq(c - sq(s) + sq(s + m * m - 2 * m * sq(s))), b = sq(sq(u) - d - sq(u + h * h - 2 * h * sq(u)))
      return near((2 * a - b) / (1 + 2 * b), (2 * t - w) / (1 + 2 * w))
    },
  }
}

/** p. 93, ex. 9a */
export function cmRatioOfRadicals(rng: Rng): Made {
  const s = pick(rng, [2, 3, 5, 6, 7]), h = Math.floor(sq(s)) + int(rng, 1, 2)
  const m = int(rng, 3, 9), r = pick(rng, [2, 3, 5, 7]), k = pick(rng, [49, 79, 99, 59, 89, 39])
  const sum = (k * (k + 1)) / 2 // in hundredths
  const Nv = h - 1
  const [p, q] = reduce(Nv * 200 * m, sum)
  const N = `\\sqrt{${s + 3} - 2\\sqrt{${s + 1} + 2\\sqrt{${s}}}} + \\sqrt{${h * h + s} - ${surd(2 * h, 1, s)}}`
  const down = `\\sqrt{${m * m + r} + ${surd(2 * m, 1, r)}} + \\sqrt{${m * m + r} - ${surd(2 * m, 1, r)}}`
  return {
    text: lines(`Calculați raportul $${fr('N', 'A')}$, unde:`, show(`N = ${N}`), show(`A = ${fr(`0{,}01 + 0{,}02 + 0{,}03 + \\ldots + ${dec(k)}`, down)}`)),
    solution: lines(
      `$\\sqrt{${s + 1} + 2\\sqrt{${s}}} = \\sqrt{${s}} + 1$, deci primul radical este $\\sqrt{(\\sqrt{${s}} - 1)^2} = \\sqrt{${s}} - 1$; al doilea este $${h} - \\sqrt{${s}}$. Așadar $N = ${Nv}$.`,
      `Numărătorul lui $A$ este $${fr(`${k} \\cdot ${k + 1}`, 200)} = ${dec(sum)}$, iar numitorul este $(${m} + \\sqrt{${r}}) + (${m} - \\sqrt{${r}}) = ${2 * m}$.`,
      `$A = ${frac(sum, 200 * m)}$, deci $${fr('N', 'A')} = ${frac(p, q)}$.`,
    ),
    verify: () => {
      const n = sq(s + 3 - 2 * sq(s + 1 + 2 * sq(s))) + sq(h * h + s - 2 * h * sq(s))
      const a = range(1, k).reduce((t, i) => t + i / 100, 0) / (sq(m * m + r + 2 * m * sq(r)) + sq(m * m + r - 2 * m * sq(r)))
      return near(n / a, p / q)
    },
  }
}

/** p. 93, ex. 9b */
export function cmReducibleBySix(rng: Rng): Made {
  const a = -3 + 6 * int(rng, -2, 2), b = 2 + 6 * int(rng, -1, 2), c = 6 * int(rng, -1, 3), d = 11 + 6 * int(rng, -1, 2)
  const first = (x: number) => (x === 0 ? 'n' : `(n${sgn(x)})`)
  const second = (x: number) => `(n^2${sgn(x)})`
  return {
    text: `Arătați că fracția $${fr(`${first(a)}${second(b)}`, `${first(c)}${second(d)}`)}$, $n \\in \\mathbb{Z}$, $n \\ne ${c === 0 ? '0' : -c}$, se poate simplifica prin $6$.`,
    solution: lines(
      `Scădem multipli de $6$: la numărător rămâne, modulo $6$, produsul $(n - 3)(n^2 + 2)$, iar la numitor $n(n^2 - 1) = (n-1)n(n+1)$.`,
      'Numitorul este produs de trei numere întregi consecutive, deci este divizibil cu $6$.',
      'Numărătorul: $(n-3)(n^2+2) = (n-3)(n^2-1) + 3(n-3) = (n-3)(n-1)(n+1) + 3(n-3)$. Unul dintre numerele $n-1$, $n-3$, $n+1$ se divide cu $3$, iar pentru paritate: dacă $n$ este impar, $n-3$ este par, iar dacă $n$ este par, $n^2+2$ este par. Deci și numărătorul este divizibil cu $6$.',
    ),
    verify: () => range(-40, 40).every((n) => ((n + a) * (n * n + b)) % 6 === 0 && ((n + c) * (n * n + d)) % 6 === 0),
  }
}

/** p. 93, ex. 10 */
export function cmReciprocalRoots(rng: Rng): Made {
  for (;;) {
    const g = pick(rng, [1, 1, 2]), q0 = int(rng, 2, 30), p0 = q0 + g
    const [kp, mp] = rootParts(p0), [kq, mq] = rootParts(q0)
    if (g === 2 && q0 % 2 === 0) continue
    const sum = (2 * (p0 + q0)) / g
    const T = Math.ceil(sq(sum + 1)) + int(rng, 0, 3)
    const K = T * T - sum
    const A = surd(kp, 1, mp), B = surd(kq, 1, mq)
    const a = `${fr(`${A} - ${B}`, `${A} + ${B}`)}`
    return {
      text: `Se dă $E(x, y) = \\sqrt{x + y + ${K === 1 ? '' : K}xy}$. Calculați $E\\left(a;\\ ${fr(1, 'a')}\\right)$, unde $a = ${a}$.`,
      solution: lines(
        `$a \\cdot ${fr(1, 'a')} = 1$ și $a + ${fr(1, 'a')} = ${fr(`(${A} - ${B})^2 + (${A} + ${B})^2`, `${p0} - ${q0}`)} ${g === 1 ? '' : ` = ${fr(2 * (p0 + q0), g)}`} = ${sum}$.`,
        `$E = \\sqrt{${sum} + ${K}} = \\sqrt{${T * T}} = ${T}$.`,
      ),
      verify: () => {
        const v = (sq(p0) - sq(q0)) / (sq(p0) + sq(q0))
        return near(sq(v + 1 / v + K), T)
      },
    }
  }
}

/** p. 93, ex. 11 */
export function cmTelescopeRadicals(rng: Rng): Made {
  const d = int(rng, 2, 8)
  const L = 1 + d * int(rng, 2, 8)
  const last = L * L - d
  const term = (n: number) => fr(d, `\\sqrt{${n} \\cdot ${n + d}}\\,(\\sqrt{${n}} + \\sqrt{${n + d}})`)
  return {
    text: lines(
      `a) Arătați că $${fr(d, `\\sqrt{n(n+${d})}\\,(\\sqrt{n} + \\sqrt{n+${d}})`)} = ${fr(1, '\\sqrt{n}')} - ${fr(1, `\\sqrt{n+${d}}`)}$, oricare ar fi $n \\in \\mathbb{N}^*$.`,
      'b) Calculați:',
      show(`x = ${term(1)} + ${term(1 + d)} + \\ldots + ${term(last)}`),
    ),
    solution: lines(
      `a) Membrul drept este $${fr(`\\sqrt{n+${d}} - \\sqrt{n}`, `\\sqrt{n(n+${d})}`)}$, iar $(\\sqrt{n+${d}} - \\sqrt{n})(\\sqrt{n+${d}} + \\sqrt{n}) = ${d}$.`,
      `b) Termenii se reduc: $x = 1 - ${fr(1, `\\sqrt{${L * L}}`)} = ${frac(L - 1, L)}$.`,
    ),
    verify: () => {
      let s = 0
      for (let n = 1; n <= last; n += d) s += d / (sq(n * (n + d)) * (sq(n) + sq(n + d)))
      return near(s, (L - 1) / L)
    },
  }
}

/** p. 94, ex. 12a */
export function cmTelescopeMixed(rng: Rng): Made {
  const j = int(rng, 1, 4), m = j + int(rng, 3, 40)
  const from = j * j, n = m * m - 1
  const term = (k: number) => fr(1, `${k}\\sqrt{${k + 1}} + ${k + 1}\\sqrt{${k}}`)
  return {
    text: lines('Calculați:', show(`S = ${term(from)} + ${term(from + 1)} + \\ldots + ${term(n)}`)),
    solution: lines(
      `Termenul general este $${fr(1, 'k\\sqrt{k+1} + (k+1)\\sqrt{k}')} = ${fr(1, '\\sqrt{k(k+1)}\\,(\\sqrt{k} + \\sqrt{k+1})')} = ${fr(1, '\\sqrt{k}')} - ${fr(1, '\\sqrt{k+1}')}$.`,
      `Termenii se reduc: $S = ${fr(1, `\\sqrt{${from}}`)} - ${fr(1, `\\sqrt{${n + 1}}`)} = ${frac(m - j, j * m)}$.`,
    ),
    verify: () => near(range(from, n).reduce((s, k) => s + 1 / (k * sq(k + 1) + (k + 1) * sq(k)), 0), (m - j) / (j * m)),
  }
}

/** p. 94, ex. 13 */
export function cmFractionInInterval(rng: Rng): Made {
  for (;;) {
    const d = int(rng, 2, 6), e = int(rng, 2, 7), f = int(rng, 3, 9)
    const k = int(rng, 1, 4), h = int(rng, -9, 9), j = int(rng, -6, 6), l = int(rng, -6, 9)
    const mid = (a: number) => (k * a + h) / d
    const sols = range(0, 100).filter((a) => mid(a) > (a + j) / e && mid(a) < (a + l) / f)
    // the three coefficients must give: a above one bound and below another
    const u = k * e - d, w = k * f - d
    if (u <= 0 || w <= 0 || sols.length < 2 || sols.length > 7 || sols[sols.length - 1] > 30) continue
    const low = d * j - h * e, up = d * l - h * f
    const M = fr(poly([[k, 'a'], [h, '']]), d)
    return {
      text: `Determinați numerele naturale $a$ pentru care $${M} \\in \\left(${fr(`a${sgn(j)}`, e)},\\ ${fr(`a${sgn(l)}`, f)}\\right)$.`,
      solution: lines(
        `Din $${M} > ${fr(`a${sgn(j)}`, e)}$ obținem $${e}(${poly([[k, 'a'], [h, '']])}) > ${d}(a${sgn(j)})$, adică $a > ${frac(low, u)}$.`,
        `Din $${M} < ${fr(`a${sgn(l)}`, f)}$ obținem $${f}(${poly([[k, 'a'], [h, '']])}) < ${d}(a${sgn(l)})$, adică $a < ${frac(up, w)}$.`,
        `Cum $a \\in \\mathbb{N}$: $a \\in ${setOf(sols)}$.`,
      ),
      verify: () => range(0, 200).filter((a) => a * u > low && a * w < up).join() === sols.join(),
    }
  }
}

/** p. 94, ex. 14 */
export function cmFourthPowers(rng: Rng): Made {
  const s = int(rng, 2, 20), t = nonZero(rng, -s, s) // ab = t/2
  const K = -4 * t * s
  return {
    text: `Calculați $ab$ știind că $a^2 + b^2 = ${s}$ și $(a - b)^4 - (a + b)^4 = ${K}$.`,
    solution: lines(
      `$(a-b)^4 - (a+b)^4 = (${s} - 2ab)^2 - (${s} + 2ab)^2 = -${8 * s}ab$.`,
      `Din $-${8 * s}ab = ${K}$ rezultă $ab = ${frac(t, 2)}$.`,
    ),
    verify: () => {
      const P = sq(s + t), D = sq(s - t), a = (P + D) / 2, b = (P - D) / 2
      return near(a * a + b * b, s) && near((a - b) ** 4 - (a + b) ** 4, K) && near(a * b, t / 2)
    },
  }
}

/** p. 94, ex. 15 */
export function cmCircleBounds(rng: Rng): Made {
  const m = int(rng, 1, 9), w = int(rng, 1, 5) // x in [m, m+w], y in [-m-w, -m]
  const c2 = 2 * m + w // twice the centre
  const constant = frac(2 * c2 * c2 - w * w, 4)
  const cube = (m + w) ** 3 - m ** 3
  return {
    text: lines(`Fie $x, y \\in \\mathbb{R}$ astfel încât $x^2 + y^2 - ${c2}(x - y) + ${constant} = 0$. Arătați că:`, `a) $|x + y| \\le ${w}$;`, `b) $|x^3 + y^3| \\le ${cube}$.`),
    solution: lines(
      `Restrângem pătratele: $\\left(x - ${frac(c2, 2)}\\right)^2 + \\left(y + ${frac(c2, 2)}\\right)^2 = ${frac(w * w, 4)}$.`,
      `Deci $\\left|x - ${frac(c2, 2)}\\right| \\le ${frac(w, 2)}$ și $\\left|y + ${frac(c2, 2)}\\right| \\le ${frac(w, 2)}$, adică $x \\in [${m}, ${m + w}]$ și $y \\in [-${m + w}, -${m}]$.`,
      `a) $-${w} \\le x + y \\le ${w}$.`,
      `b) $x^3 \\in [${m ** 3}, ${(m + w) ** 3}]$ și $y^3 \\in [-${(m + w) ** 3}, -${m ** 3}]$, deci $-${cube} \\le x^3 + y^3 \\le ${cube}$.`,
    ),
    verify: () => range(0, 72).every((i) => {
      const t = (i * Math.PI) / 36, x = c2 / 2 + (w / 2) * Math.cos(t), y = -c2 / 2 + (w / 2) * Math.sin(t)
      return near(x * x + y * y - c2 * (x - y) + (2 * c2 * c2 - w * w) / 4, 0) && Math.abs(x + y) <= w + 1e-9 && Math.abs(x ** 3 + y ** 3) <= cube + 1e-6
    }),
  }
}

/** p. 94, ex. 16 */
export function cmSumOfSquaresZero(rng: Rng): Made {
  const p = int(rng, 2, 6), r = pick(rng, [2, 3, 5, 6, 7]), k = int(rng, 2, 5), c = nonZero(rng, -5, 5)
  const C = p * p * r + c * c
  const [n, d] = reduce(-c * p, k)
  return {
    text: `Calculați produsul numerelor reale $x$ și $y$ știind că $x^2 + ${k * k}y^2${sgn(2 * k * c)}y - ${surd(2 * p, 1, r).replace('\\sqrt', 'x\\sqrt')} + ${C} = 0$.`,
    solution: lines(
      `Scriem relația ca sumă de pătrate: $(x - ${surd(p, 1, r)})^2 + (${k}y${sgn(c)})^2 = 0$.`,
      `Deci $x = ${surd(p, 1, r)}$, $y = ${frac(-c, k)}$ și $xy = ${surd(n, d, r)}$.`,
    ),
    verify: () => {
      const x = p * sq(r), y = -c / k
      return near(x * x + k * k * y * y + 2 * k * c * y - 2 * p * sq(r) * x + C, 0) && near(x * y, (n / d) * sq(r))
    },
  }
}

/** p. 94, ex. 17 */
export function cmSumRange(rng: Rng): Made {
  const k = int(rng, 1, 90)
  const max = frac(2 * k, 3)
  const lhs = `x(${k} - 2x) + y(${k} - 2y) = 2xy`
  return {
    text: `Fie $x, y \\in \\mathbb{R}$ astfel încât $${lhs}$. Arătați că $0 \\le x + y \\le ${max}$.`,
    solution: lines(
      `Notăm $s = x + y$ și $d = x - y$. Atunci $x^2 + y^2 = ${fr('s^2 + d^2', 2)}$ și $2xy = ${fr('s^2 - d^2', 2)}$.`,
      `Relația devine $${k === 1 ? '' : k}s - (s^2 + d^2) = ${fr('s^2 - d^2', 2)}$, adică $3s^2 - ${2 * k}s + d^2 = 0$.`,
      `Deci $s(3s - ${2 * k}) = -d^2 \\le 0$, de unde $0 \\le s \\le ${max}$.`,
    ),
    verify: () => range(0, 40).every((i) => {
      const s = (i / 40) * ((2 * k) / 3), d = sq(Math.max(0, 2 * k * s - 3 * s * s)), x = (s + d) / 2, y = (s - d) / 2
      return near(x * (k - 2 * x) + y * (k - 2 * y), 2 * x * y)
    }),
  }
}

/** p. 94, ex. 19 */
export function cmTwoVariableMin(rng: Rng): Made {
  const p = int(rng, 1, 5), s = int(rng, 1, 5), h = int(rng, 1, 7), C = int(rng, p * p + s * s, p * p + s * s + 30)
  const min = C - p * p - s * s
  const val = (h - p) ** 2 + (h - s) ** 2 + min
  const inner = poly([[p, 'x'], [s, 'y'], [1, 'xy']])
  return {
    text: lines(
      `Se consideră expresia $E(x, y) = (x+y)^2 - 2(${inner}) + ${C}$.`,
      'a) Pentru ce valori ale lui $x$ și $y$ valoarea expresiei este minimă?',
      `b) Aflați $E(x, y)$ știind că $|x - ${h}| + |y - ${h}| = 2xy - x^2 - y^2$.`,
    ),
    solution: lines(
      `a) $E(x, y) = x^2 - ${2 * p}x + y^2 - ${2 * s}y + ${C} = (x - ${p})^2 + (y - ${s})^2${min ? ` + ${min}` : ''}$. Minimul este $${min}$, pentru $x = ${p}$ și $y = ${s}$.`,
      `b) $2xy - x^2 - y^2 = -(x-y)^2 \\le 0$, iar membrul stâng este pozitiv sau nul. Deci ambii sunt $0$: $x = y = ${h}$ și $E = ${val}$.`,
    ),
    verify: () => {
      const E = (x: number, y: number) => (x + y) ** 2 - 2 * (p * x + s * y + x * y) + C
      return near(E(p, s), min) && [[1, 0], [0, 1], [-1, -1], [0.1, -0.1]].every(([u, v]) => E(p + u, s + v) > min) && near(E(h, h), val)
    },
  }
}

/** p. 94, ex. 21a */
export function cmProductSign(rng: Rng): Made {
  const p = int(rng, 2, 9), s = p + int(rng, 1, 6), k = int(rng, 1, 5)
  const lo = k * p, hi = k * s
  return {
    text: `Fie numerele reale $x, y \\in [${lo}, ${hi}]$. Arătați că $(${p}x - ${s}y)(${s}x - ${p}y) \\le 0$.`,
    solution: lines(
      `Din $x \\le ${hi}$ și $y \\ge ${lo}$: $${p}x - ${s}y \\le ${p} \\cdot ${hi} - ${s} \\cdot ${lo} = 0$.`,
      `Din $x \\ge ${lo}$ și $y \\le ${hi}$: $${s}x - ${p}y \\ge ${s} \\cdot ${lo} - ${p} \\cdot ${hi} = 0$.`,
      'Un factor este negativ sau nul, celălalt pozitiv sau nul, deci produsul este $\\le 0$.',
    ),
    verify: () => range(0, 20).every((i) => range(0, 20).every((j) => {
      const x = lo + ((hi - lo) * i) / 20, y = lo + ((hi - lo) * j) / 20
      return (p * x - s * y) * (s * x - p * y) <= 1e-9
    })),
  }
}

/** the two-digit numbers with x² − y² = 99·D, only those differences with a single answer */
const REVERSED = (() => {
  const by = new Map<number, [number, number][]>()
  for (let a = 1; a <= 9; a++) for (let b = 1; b < a; b++) by.set(a * a - b * b, [...(by.get(a * a - b * b) ?? []), [a, b]])
  return [...by].filter(([, l]) => l.length === 1).map(([D, l]) => ({ D, a: l[0][0], b: l[0][1] }))
})()

/** p. 94, ex. 22b */
export function cmReversedDigits(rng: Rng): Made {
  const { D, a, b } = pick(rng, REVERSED)
  const x = 10 * a + b, y = 10 * b + a
  const pairs = range(1, D).filter((u) => D % u === 0 && u * u > D).map((u) => `${u} \\cdot ${D / u}`)
  return {
    text: `Determinați două numere naturale $x$ și $y$ cuprinse între $10$ și $100$, știind că $y$ este numărul obținut prin inversarea cifrelor lui $x$ și $x^2 - y^2 = ${99 * D}$.`,
    solution: lines(
      `Fie $x = \\overline{ab}$ și $y = \\overline{ba}$. Atunci $x^2 - y^2 = (x-y)(x+y) = 9(a-b) \\cdot 11(a+b) = 99(a-b)(a+b)$.`,
      `Deci $(a+b)(a-b) = ${D}$, cu $a + b$ și $a - b$ de aceeași paritate.`,
      `Din descompunerile $${D} = ${pairs.join(' = ')}$, singura care dă cifre nenule este cea cu $a + b = ${a + b}$ și $a - b = ${a - b}$. Deci $x = ${x}$ și $y = ${y}$.`,
    ),
    verify: () => {
      const found = range(11, 99).filter((n) => n % 10 !== 0 && n * n - Number([...String(n)].reverse().join('')) ** 2 === 99 * D)
      return found.length === 1 && found[0] === x
    },
  }
}

/** p. 94, ex. 23a */
export function cmFactoredDiophantine(rng: Rng): Made {
  const c = int(rng, 1, 9), k = pick(rng, [2, 3, 4, 5, 6, 7, 8, 10, 11, 13, -2, -3, -4, -5])
  const pairs = range(-Math.abs(k), Math.abs(k)).filter((x) => x !== 0 && k % x === 0).map((x) => `(${x}, ${k / x})`)
  const xy = k < 0 ? `(xy + ${-k})` : `(xy - ${k})`
  const eq = `x^2y - xy^2 - ${c === 1 ? '' : c}xy ${k < 0 ? '+' : '-'} ${Math.abs(k)}x ${k < 0 ? '-' : '+'} ${Math.abs(k)}y${sgn(c * k)} = 0`
  return {
    text: `Rezolvați în $\\mathbb{Z} \\times \\mathbb{Z}$ ecuația $${eq}$.`,
    solution: lines(
      `Grupăm: $xy(x - y - ${c}) ${k < 0 ? '+' : '-'} ${Math.abs(k)}(x - y - ${c}) = 0$, adică $(x - y - ${c})${xy} = 0$.`,
      `Din $x - y - ${c} = 0$: $(x, y) = (t, t - ${c})$, $t \\in \\mathbb{Z}$.`,
      `Din $xy = ${k}$: $(x, y) \\in ${setOf(pairs)}$.`,
    ),
    verify: () => {
      for (let x = -20; x <= 20; x++) for (let y = -30; y <= 30; y++) {
        const holds = x * x * y - x * y * y - c * x * y - k * x + k * y + c * k === 0
        if (holds !== (y === x - c || x * y === k)) return false
      }
      return pairs.length > 0
    },
  }
}

/** p. 94, ex. 23b */
export function cmRationalMin(rng: Rng): Made {
  const p = nonZero(rng, -6, 6), gap = int(rng, 1, 12), dif = int(rng, 2, 30)
  const d = p * p + gap, c = d - dif
  const A = poly([[1, 'x^2'], [-2 * p, 'x'], [c, '']]), B = poly([[1, 'x^2'], [-2 * p, 'x'], [d, '']])
  const min = frac(gap - dif, gap)
  return {
    text: `Aflați minimul expresiei $E(x) = ${fr(A, B)}$, $x \\in \\mathbb{R}$.`,
    solution: lines(
      `$E(x) = 1 - ${fr(dif, B)} = 1 - ${fr(dif, `(x${sgn(-p)})^2 + ${gap}`)}$.`,
      `Fracția scăzută este maximă când numitorul este minim, adică pentru $x = ${p}$. Minimul este $E(${p}) = ${min}$.`,
    ),
    verify: () => {
      const E = (x: number) => (x * x - 2 * p * x + c) / (x * x - 2 * p * x + d)
      return near(E(p), (gap - dif) / gap) && range(-200, 200).every((i) => E(i / 8) >= (gap - dif) / gap - 1e-9)
    },
  }
}

/** p. 94, ex. 25a */
export function cmConjugateSums(rng: Rng): Made {
  const p = nonZero(rng, -6, 6), k = int(rng, 1, 5), r = pick(rng, [2, 3, 5, 6, 7])
  const S = 2 * p, P = p * p - k * k * r, C = S ** 3 - 3 * P * S
  return {
    text: `Dacă $a = ${mixed(p, k, r)}$ și $b = ${mixed(p, -k, r)}$, arătați că numerele $a + b$, $a \\cdot b$ și $a^3 + b^3$ sunt raționale.`,
    solution: lines(
      `$a + b = ${S}$, $a \\cdot b = ${p * p} - ${k * k * r} = ${P}$.`,
      `$a^3 + b^3 = (a+b)^3 - 3ab(a+b) = ${C}$. Toate trei sunt numere întregi, deci raționale.`,
    ),
    verify: () => {
      const a = p + k * sq(r), b = p - k * sq(r)
      return near(a + b, S) && near(a * b, P) && near(a ** 3 + b ** 3, C)
    },
  }
}

/** p. 94, ex. 25b */
export function cmReciprocalCubes(rng: Rng): Made {
  const u = nonZero(rng, -7, 7), v = nonZero(rng, -7, 7)
  const S = u + v, P = u * v
  const top = S * (S * S - 3 * P), bottom = P ** 3
  return {
    text: `Numerele reale nenule $a$ și $b$ verifică $a + b = ${S}$ și $a \\cdot b = ${P}$. Calculați $${fr(1, 'a^3')} + ${fr(1, 'b^3')}$.`,
    solution: lines(
      `$a^3 + b^3 = (a+b)\\left[(a+b)^2 - 3ab\\right] = ${top}$.`,
      `$${fr(1, 'a^3')} + ${fr(1, 'b^3')} = ${fr('a^3 + b^3', '(ab)^3')} = ${frac(top, bottom)}$.`,
    ),
    verify: () => near(1 / u ** 3 + 1 / v ** 3, top / bottom),
  }
}

/** p. 95, ex. 27 */
export function cmIntegerCoefficients(rng: Rng): Made {
  for (;;) {
    const r = pick(rng, [2, 3, 5, 6, 7, 10, 11]), c = int(rng, Math.floor(sq(r)) + 1, 14)
    if (((r - 1) * (c - 1)) % 2 !== 0) continue
    const n = ((r - 1) * (c - 1)) / 2, m = (-(r - 1) * (c + 1)) / 2
    const L = r === 3
      ? [fr('m', '\\sqrt{2(2+\\sqrt{3})}'), fr('n', '\\sqrt{2(2-\\sqrt{3})}')]
      : [fr('m', `\\sqrt{${r}} + 1`), fr('n', `\\sqrt{${r}} - 1`)]
    const R = `\\sqrt{${c * c + r} - ${surd(2 * c, 1, r)}}`
    return {
      text: `Aflați numerele întregi $m$ și $n$, dacă $${L[0]} + ${L[1]} = ${R}$.`,
      solution: lines(
        r === 3 ? '$\\sqrt{2(2 \\pm \\sqrt{3})} = \\sqrt{4 \\pm 2\\sqrt{3}} = \\sqrt{3} \\pm 1$.' : '',
        `$${R} = ${c} - \\sqrt{${r}}$, iar după raționalizare membrul stâng este $${r === 2 ? 'm(\\sqrt{2} - 1) + n(\\sqrt{2} + 1)' : fr(`m(\\sqrt{${r}} - 1) + n(\\sqrt{${r}} + 1)`, r - 1)}$.`,
        `Deci $(m+n)\\sqrt{${r}} + (n-m) = ${(r - 1) * c} - ${r - 1 === 1 ? '' : r - 1}\\sqrt{${r}}$. Cum $\\sqrt{${r}}$ este irațional: $m + n = ${1 - r}$ și $n - m = ${(r - 1) * c}$.`,
        `Obținem $m = ${m}$, $n = ${n}$.`,
      ),
      verify: () => near(m / (sq(r) + 1) + n / (sq(r) - 1), sq(c * c + r - 2 * c * sq(r))),
    }
  }
}

/** p. 95, ex. 28a */
export function cmHiddenSquare(rng: Rng): Made {
  const t = int(rng, 1, 9), m = int(rng, 1, 20) // c² = t, 3a² − ab = m + 2t
  const u = m + 2 * t, K = 4 * t - u * u
  return {
    text: `Numerele reale $a$, $b$, $c$ verifică relațiile $4c^2 - 9a^4 - a^2b^2 + 6a^3b = ${K}$ și $3a^2 - ab - 2c^2 = ${m}$. Calculați $2c^2 + 3a^2 - ab$.`,
    solution: lines(
      `Prima relație este $4c^2 - (3a^2 - ab)^2 = ${K}$. Din a doua, $3a^2 - ab = 2c^2 + ${m}$.`,
      `Notând $t = c^2 \\ge 0$: $4t - (2t + ${m})^2 = ${K}$, adică $${poly([[4, 't^2'], [4 * m - 4, 't'], [m * m + K, '']])} = 0$, cu singura soluție nenegativă $t = ${t}$.`,
      `Deci $3a^2 - ab = ${u}$ și $2c^2 + 3a^2 - ab = ${2 * t + u}$.`,
    ),
    verify: () => {
      const a = 1, b = 3 - u, c = sq(t) // 3a² − ab = u
      return near(4 * c * c - 9 * a ** 4 - a * a * b * b + 6 * a ** 3 * b, K) && near(3 * a * a - a * b - 2 * c * c, m) && near(2 * c * c + 3 * a * a - a * b, 2 * t + u)
    },
  }
}

/** p. 95, ex. 28b */
export function cmTelescopeNested(rng: Rng): Made {
  const j = int(rng, 1, 6), n = int(rng, j + 20, 3000)
  const term = (k: number) => fr(1, `\\sqrt{${2 * k + 1} + 2\\sqrt{${k * (k + 1)}}}`)
  const low = root(j), high = root(n + 1)
  const result = Number.isInteger(sq(n + 1)) && Number.isInteger(sq(j)) ? String(sq(n + 1) - sq(j)) : `${high} - ${low}`
  return {
    text: lines('Aduceți la forma cea mai simplă expresia:', show(`S = ${term(j)} + ${term(j + 1)} + \\ldots + ${term(n)}`)),
    solution: lines(
      '$2k + 1 + 2\\sqrt{k(k+1)} = (\\sqrt{k} + \\sqrt{k+1})^2$, deci termenul general este $\\frac{1}{\\sqrt{k} + \\sqrt{k+1}} = \\sqrt{k+1} - \\sqrt{k}$.',
      `Termenii se reduc: $S = \\sqrt{${n + 1}} - \\sqrt{${j}} = ${result}$.`,
    ),
    verify: () => near(range(j, n).reduce((s, k) => s + 1 / sq(2 * k + 1 + 2 * sq(k * (k + 1))), 0), sq(n + 1) - sq(j)),
  }
}

/** p. 95, ex. 29 */
export function cmTwoRootsMinimum(rng: Rng): Made {
  const c = nonZero(rng, -9, 9), d = nonZero(rng, -9, 9), u = int(rng, 1, 4), v = int(rng, 1, 4)
  // √((x−a)² + (y−d)² + u²) + √((x−c)² + (y−b)² + v²) = u + v, with x = a = c and y = d = b
  const first = `x^2 + y^2 - 2ax ${d > 0 ? '-' : '+'} ${2 * Math.abs(d)}y + a^2 + ${d * d + u * u}`
  const second = `x^2 + y^2 ${c > 0 ? '-' : '+'} ${2 * Math.abs(c)}x - 2by + b^2 + ${c * c + v * v}`
  return {
    text: lines('Determinați $a$ și $b$ știind că există numerele reale $x$ și $y$ astfel încât:', show(`\\sqrt{${first}} + \\sqrt{${second}} = ${u + v}`)),
    solution: lines(
      `Primul radical este $\\sqrt{(x-a)^2 + (y${sgn(-d)})^2 + ${u * u}} \\ge ${u}$, al doilea este $\\sqrt{(x${sgn(-c)})^2 + (y-b)^2 + ${v * v}} \\ge ${v}$.`,
      `Suma este $${u + v}$ numai dacă ambele sunt egalități: $x = a$, $y = ${d}$, $x = ${c}$, $y = b$.`,
      `Deci $a = ${c}$ și $b = ${d}$.`,
    ),
    verify: () => {
      const f = (A: number, B: number, x: number, y: number) =>
        sq(x * x + y * y - 2 * A * x - 2 * d * y + A * A + d * d + u * u) + sq(x * x + y * y - 2 * c * x - 2 * B * y + B * B + c * c + v * v)
      return near(f(c, d, c, d), u + v) && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([i, j]) => f(c + i, d, c, d) + f(c, d + j, c, d) > 2 * (u + v))
    },
  }
}

/** p. 95, ex. 30b */
export function cmPowerSums(rng: Rng): Made {
  const k = nonZero(rng, -12, 12)
  const s2 = k * k + 2
  const rat = s2 * s2 - 2 + s2
  const [f, r] = rootParts(k * k + 4)
  const irr = surd(s2 * f, 1, r)
  return {
    text: `Aflați valorile reale ale numărului $E = x^4 + x^3 + x^2 + x + ${fr(1, 'x')} + ${fr(1, 'x^2')} + ${fr(1, 'x^3')} + ${fr(1, 'x^4')}$ știind că $\\left(x - ${fr(1, 'x')}\\right)^3 = ${k ** 3}$.`,
    solution: lines(
      `$x - ${fr(1, 'x')} = ${k}$, deci $x^2 + ${fr(1, 'x^2')} = ${s2}$ și $x^4 + ${fr(1, 'x^4')} = ${s2}^2 - 2 = ${s2 * s2 - 2}$.`,
      `Fie $s = x + ${fr(1, 'x')}$: $s^2 = ${k * k + 4}$, deci $s = \\pm ${root(k * k + 4)}$. Apoi $x^3 + ${fr(1, 'x^3')} = s^3 - 3s$.`,
      `$E = ${s2 * s2 - 2} + ${s2} + s^3 - 2s = ${rat} + ${s2}s$, deci $E = ${rat} \\pm ${irr}$.`,
    ),
    verify: () => [1, -1].every((sign) => {
      const x = (k + sign * sq(k * k + 4)) / 2
      const E = [1, 2, 3, 4].reduce((t, e) => t + x ** e + x ** -e, 0)
      return near(E, rat + sign * s2 * f * sq(r))
    }),
  }
}

/** p. 95, ex. 31 */
export function cmMaxProductSum(rng: Rng): Made {
  const t = int(rng, 1, 40)
  const s = 2 * t * t, max = 2 * t ** 3
  return {
    text: `Fie $a, b \\in \\mathbb{R}$ astfel încât $a^2 + b^2 = ${s}$. Aflați cea mai mare valoare a produsului $a \\cdot b \\cdot (a + b)$.`,
    solution: lines(
      `Din $2ab \\le a^2 + b^2$ rezultă $ab \\le ${t * t}$, iar din $(a+b)^2 \\le 2(a^2 + b^2)$ rezultă $|a + b| \\le ${2 * t}$.`,
      `Dacă $ab \\ge 0$, atunci $ab(a+b) \\le ${t * t} \\cdot ${2 * t} = ${max}$. Dacă $ab < 0$, atunci $(a+b)^2 < ${s}$ și $|ab| \\le ${t * t}$, deci $|ab(a+b)| < ${max}$.`,
      `Valoarea maximă este $${max}$, atinsă pentru $a = b = ${t}$.`,
    ),
    verify: () => {
      const R = sq(s)
      const vals = range(0, 720).map((i) => { const a = R * Math.cos((i * Math.PI) / 360), b = R * Math.sin((i * Math.PI) / 360); return a * b * (a + b) })
      return near(Math.max(...vals), max) && near(t * t * 2 * t, max)
    },
  }
}

const isPrime = (n: number) => n > 1 && range(2, Math.floor(sq(n))).every((d) => n % d !== 0)

/** p. 95, ex. 32 */
export function cmSophieGermain(rng: Rng): Made {
  const m = int(rng, 2, 25), n = int(rng, 1, 12)
  const N = m ** 4 + 4 * n ** 4, big = m * m + 2 * m * n + 2 * n * n, small = m * m - 2 * m * n + 2 * n * n
  return {
    text: `Arătați că numărul $N = ${m}^4 + 4 \\cdot ${n}^4$ nu este prim, descompunându-l în produs de doi factori mai mari decât $1$.`,
    solution: lines(
      `Adunăm și scădem $4 \\cdot ${m}^2 \\cdot ${n}^2$: $N = (${m}^2 + 2 \\cdot ${n}^2)^2 - (2 \\cdot ${m} \\cdot ${n})^2$.`,
      `$N = ${big} \\cdot ${small}$, cu $${small} = (${m} - ${n})^2 + ${n}^2 > 1$. Deci $N = ${N}$ nu este prim.`,
    ),
    verify: () => N === big * small && small > 1 && !isPrime(N),
  }
}

/** p. 95, ex. 35 */
export function cmCyclicInequalities(rng: Rng): Made {
  const k = int(rng, 1, 20)
  const three = rng() < 0.5
  const v = three ? ['a', 'b', 'c'] : ['a', 'b', 'c', 'd']
  const rel = v.map((x, i) => `${x} - ${k === 1 ? '' : k}${v[(i + 1) % v.length]}^2 \\ge ${fr(1, 4 * k)}`)
  return {
    text: `Determinați $${v.join(', ')} \\in \\mathbb{R}$ știind că au loc simultan relațiile: $${rel.join(',\\ ')}$.`,
    solution: lines(
      `Adunăm relațiile: $${v.map((x) => `\\left(${k === 1 ? '' : k}${x}^2 - ${x} + ${fr(1, 4 * k)}\\right)`).join(' + ')} \\le 0$.`,
      `Fiecare paranteză este $${k === 1 ? '' : k}\\left(x - ${fr(1, 2 * k)}\\right)^2 \\ge 0$, deci toate sunt $0$.`,
      `$${v.join(' = ')} = ${fr(1, 2 * k)}$.`,
    ),
    verify: () => {
      const x = 1 / (2 * k)
      return x - k * x * x >= 1 / (4 * k) - 1e-12 && [x - 0.01, x + 0.01].every((y) => y - k * y * y < 1 / (4 * k))
    },
  }
}

/** p. 95, ex. 36 */
export function cmCircleSumBounds(rng: Rng): Made {
  const p = int(rng, 1, 12), s = int(rng, 1, 12), w = pick(rng, [1, 3]), c = int(rng, -5, 9) // centre (p + 1/2, s + 1/2), radius w/2
  const A = 2 * p + 1, B = 2 * s + 1
  const K = A * A + B * B - w * w
  const mid = p + s + 1 + c, lo = mid - w, hi = mid + w
  return {
    text: `Fie $a, b \\in \\mathbb{R}$ astfel încât $a^2 + b^2 - ${A}a - ${B}b + ${frac(K, 4)} = 0$. Arătați că $${lo} \\le a + b${sgn(c)} \\le ${hi}$.`,
    solution: lines(
      `Relația se scrie $\\left(a - ${frac(A, 2)}\\right)^2 + \\left(b - ${frac(B, 2)}\\right)^2 = ${frac(w * w, 4)}$.`,
      `Deci $a \\in [${frac(A - w, 2)}, ${frac(A + w, 2)}]$ și $b \\in [${frac(B - w, 2)}, ${frac(B + w, 2)}]$.`,
      `Adunând: $a + b \\in [${p + s + 1 - w}, ${p + s + 1 + w}]$, deci $${lo} \\le a + b${sgn(c)} \\le ${hi}$.`,
    ),
    verify: () => range(0, 72).every((i) => {
      const t = (i * Math.PI) / 36, a = A / 2 + (w / 2) * Math.cos(t), b = B / 2 + (w / 2) * Math.sin(t)
      return near(a * a + b * b - A * a - B * b + K / 4, 0) && a + b + c >= lo && a + b + c <= hi
    }),
  }
}

/** p. 95, ex. 37 */
export function cmFlowers(rng: Rng): Made {
  const half = int(rng, 6, 18), N = 2 * half, k = int(rng, 2, 6)
  const total = (f: number) => f * (k * (N - f) + f - 1) + (N - f) * (k * f + N - f - 1)
  const max = N * (N - 1) + 2 * (k - 1) * half * half
  return {
    text: lines(
      `Într-o clasă sunt $${N}$ ${N >= 20 ? 'de ' : ''}elevi. Fiecare fată oferă fiecărui băiat $${k}$ flori și fiecărei alte fete o floare, iar fiecare băiat oferă fiecărei fete $${k}$ flori și fiecărui alt băiat o floare.`,
      `a) Arătați că numărul maxim de flori oferite este $${max}$.`,
      `b) Câte fete trebuie să fie în clasă pentru a fi oferite exact $${max}$ ${de(max).endsWith(' de') ? 'de ' : ''}flori?`,
    ),
    solution: lines(
      `a) Cu $f$ fete și $${N} - f$ băieți, numărul de flori este $n = f\\left(${k}(${N} - f) + f - 1\\right) + (${N} - f)\\left(${k}f + ${N} - f - 1\\right) = ${max} - ${2 * (k - 1)}(f - ${half})^2 \\le ${max}$.`,
      `b) Maximul se atinge pentru $f = ${half}$, deci în clasă sunt $${half}$ fete.`,
    ),
    verify: () => {
      const all = range(0, N).map(total)
      return Math.max(...all) === max && all.indexOf(max) === half && all.lastIndexOf(max) === half
    },
  }
}

/** p. 95, ex. 38b */
export function cmSymmetricSystem(rng: Rng): Made {
  const s = nonZero(rng, -40, 40)
  const t = frac(s, 3)
  const triples = [`(${t}, ${t}, ${t})`, `(${s}, 0, 0)`, `(0, ${s}, 0)`, `(0, 0, ${s})`]
  const rhs = s === 1 ? 'xyz' : s === -1 ? '-xyz' : `${s}xyz`
  return {
    text: `Aflați numerele $x, y, z \\in \\mathbb{R}$ care verifică simultan egalitățile $x + y + z = ${s}$ și $x^2y^2 + y^2z^2 + z^2x^2 = ${rhs}$.`,
    solution: lines(
      `Membrul drept este $xyz(x+y+z) = (xy)(xz) + (xy)(yz) + (xz)(yz)$.`,
      'Deci $a^2 + b^2 + c^2 = ab + bc + ca$ pentru $a = xy$, $b = yz$, $c = zx$, adică $(a-b)^2 + (b-c)^2 + (c-a)^2 = 0$ și $xy = yz = zx$.',
      `Dacă $xyz \\ne 0$, rezultă $x = y = z = ${t}$. Dacă un număr este $0$, produsele sunt toate $0$, deci încă un număr este $0$.`,
      `$(x, y, z) \\in ${setOf(triples)}$.`,
    ),
    verify: () => [[s / 3, s / 3, s / 3], [s, 0, 0], [0, s, 0], [0, 0, s]].every(([x, y, z]) => near(x + y + z, s) && near(x * x * y * y + y * y * z * z + z * z * x * x, s * x * y * z)),
  }
}

/** p. 95, ex. 39a */
export function cmZeroSumCubes(rng: Rng): Made {
  const p = int(rng, 1, 7), s = int(rng, 1, 7), r = pick(rng, [2, 3, 5, 6, 7])
  // a = √r + p, b = √r − s, c = −a − b
  const c1 = `${s - p === 0 ? '' : s - p} - ${surd(2, 1, r)}`.replace(/^ - /, '-')
  // ab = u + v√r, c = −v − 2√r
  const u = r - p * s, v = p - s
  const rat = 3 * (u * -v + v * -2 * r), irr = 3 * (u * -2 + v * -v)
  const result = rat === 0 ? surd(irr, 1, r) : `${rat} ${irr < 0 ? '-' : '+'} ${surd(Math.abs(irr), 1, r)}`
  const A = `\\sqrt{${r}} + ${p}`, B = `\\sqrt{${r}} - ${s}`
  return {
    text: lines(`Fie $a = ${A}$, $b = ${B}$ și $c = ${c1}$.`, 'a) Calculați $a + b + c$.', 'b) Calculați $a^3 + b^3 + c^3$.'),
    solution: lines(
      'a) $a + b + c = 0$.',
      'b) Când $a + b + c = 0$, avem $a^3 + b^3 + c^3 = 3abc$.',
      `$ab = ${u === 0 ? '' : u}${v === 0 ? '' : `${u === 0 ? (v < 0 ? '-' : '') : v < 0 ? ' - ' : ' + '}${surd(Math.abs(v), 1, r)}`}$, iar $a^3 + b^3 + c^3 = 3abc = ${irr === 0 ? rat : result}$.`,
    ),
    verify: () => {
      const a = sq(r) + p, b = sq(r) - s, c = s - p - 2 * sq(r)
      return near(a + b + c, 0) && near(a ** 3 + b ** 3 + c ** 3, rat + irr * sq(r))
    },
  }
}

/** p. 95, ex. 40 */
export function cmRecurrenceSet(rng: Rng): Made {
  const a = int(rng, 0, 12), b = a + nonZero(rng, -9, 9)
  const d = int(rng, 1, 4) // both numbers over the same denominator
  const x = [a, b, 4 * b - 3 * a, 10 * b - 9 * a, 20 * b - 19 * a]
  return {
    text: lines(
      `Considerăm mulțimea $A = \\{x_1, x_2, x_3, x_4, x_5\\}$, unde $x_1 = ${frac(a, d)}$, $x_2 = ${frac(b, d)}$ și $x_{n+1} = ${fr('(n+2) \\cdot x_n + n \\cdot x_{n+2}', '(n+2) + n')}$, oricare ar fi $n \\in \\{1, 2, 3\\}$.`,
      'Determinați elementele mulțimii $A$.',
    ),
    solution: lines(
      `Din relație: $x_{n+2} = ${fr('(2n+2)x_{n+1} - (n+2)x_n', 'n')}$.`,
      `$x_3 = 4x_2 - 3x_1 = ${frac(x[2], d)}$, $x_4 = 3x_3 - 2x_2 = ${frac(x[3], d)}$, $x_5 = ${fr('8x_4 - 5x_3', 3)} = ${frac(x[4], d)}$.`,
      `$A = ${setOf(x.map((n) => frac(n, d)))}$.`,
    ),
    verify: () => [1, 2, 3].every((n) => near(x[n] / d, ((n + 2) * (x[n - 1] / d) + (n * x[n + 1]) / d) / (2 * n + 2))),
  }
}

export const CONTEST: { id: string; label: string; topic: 'Algebră' | 'Geometrie'; forms: Form[] }[] = [
  {
    id: 'viii-cm12-contest-algebra',
    label: 'Concurs (Clubul matematicienilor): algebră',
    topic: 'Algebră',
    forms: [
      cmNestedIntervals, cmReciprocalInterval, cmSqueeze, cmTwoGroups, cmIntervalsOnePoint,
      cmEqualFractionsPower, cmTelescopeSquares, cmEvenProduct, cmAbsZero, cmIrrationalRoot, cmAbsFromRoots, cmConjugateRoots, cmNestedRadicals,
      cmRatioOfRadicals, cmReducibleBySix, cmReciprocalRoots, cmTelescopeRadicals, cmTelescopeMixed, cmFractionInInterval, cmFourthPowers,
      cmCircleBounds, cmSumOfSquaresZero, cmSumRange, cmTwoVariableMin, cmProductSign, cmReversedDigits, cmFactoredDiophantine, cmRationalMin,
      cmConjugateSums, cmReciprocalCubes, cmIntegerCoefficients, cmHiddenSquare, cmTelescopeNested, cmTwoRootsMinimum, cmPowerSums,
      cmMaxProductSum, cmSophieGermain, cmCyclicInequalities, cmCircleSumBounds, cmFlowers, cmSymmetricSystem, cmZeroSumCubes, cmRecurrenceSet,
    ],
  },
]
