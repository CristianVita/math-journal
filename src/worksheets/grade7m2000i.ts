// Grade VII algebra after the workbook "Mate 2000+ Consolidare" (Paralela 45), photographed by the user:
// (a) "Probleme pentru performanta scolara si pregatirea olimpiadelor", chapter 2, pp. 84-86 (ex. 1-27), all level 3;
// (b) the self-assessment tests of lessons 1 and 2, pp. 19-20 and 27-28 (no stars: level 2 or 3 by the content).
// No new kind: the forms are added to `vii-square-roots`, `vii-irrational`, `vii-real-add-sub`, `vii-rationalize` and
// `vii-abs-order` through `joins`. Proofs and inequalities became numerical variants (a value, a count, a set of
// solutions) only where the answer is sure. Left out: p. 84 ex. 1 a), 9, 11, 13 (pure proofs), ex. 14 (the sum of
// 2016 fractions, the pattern repeats p. 84 ex. 1), p. 85 ex. 15 (a proof by a substitution), 18 (two moduli and a
// root of a conjugate, the same techniques as ex. 5 and ex. 1 b)), 21, 23-25 (inequalities and equality cases),
// p. 86 ex. 26 (the middle radicand is not legible), p. 19 I.1-I.3, II.1, II.3, p. 20 III.2 (the same patterns as
// grade7m2000a.ts and grade7m2000d.ts). Each form names its page and exercise.
// Book mistakes: none found on these pages (the answers of ex. 10 a), 12, 16, 17, 19, 20, 22 on pp. 176-177 were checked against the forms).
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { int, pick, poly, seeded, type Rng } from './tex'
import { q, qAdd, qDiv, qEq, qMul, qTex, qVal, type Q } from './ratUtil'

type Form = (rng: Rng) => Made
const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const show = (t: string) => `$$${t}$$`
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b))
/** " + 3" for a positive number */
const plus = (n: number) => ` + ${n}`
const isSq = (n: number) => n >= 0 && Math.round(Math.sqrt(n)) ** 2 === n
const divisors = (n: number) => {
  const out: number[] = []
  for (let d = 1; d <= Math.abs(n); d++) if (n % d === 0) out.push(d)
  return out
}
const sqFree = (n: number) => [4, 9, 25, 36, 49].every((s) => n % s !== 0)
const lcm = (a: number, b: number): number => {
  const g = (x: number, y: number): number => (y === 0 ? x : g(y, x % y))
  return (a / g(a, b)) * b
}
const bsqrt = (n: bigint): bigint => {
  if (n < 2n) return n
  let x = 1n << BigInt((n.toString(2).length >> 1) + 1)
  for (;;) {
    const y = (x + n / x) >> 1n
    if (y >= x) return x
    x = y
  }
}
type BQ = [bigint, bigint]
const bgcd = (a: bigint, b: bigint): bigint => (b === 0n ? (a < 0n ? -a : a) : bgcd(b, a % b))
const bAdd = (x: BQ, y: BQ): BQ => {
  const n = x[0] * y[1] + y[0] * x[1]
  const d = x[1] * y[1]
  const g = bgcd(n, d) || 1n
  return [n / g, d / g]
}

// ───────────────────────────── p. 84, ex. 1 b) ─────────────────────────────

/** p. 84, ex. 1 b) */
export function pairsAbs(rng: Rng): Made {
  const k = pick(rng, [2, 3, 5])
  const l = pick(rng, [3, 5, 6, 7, 10].filter((v) => v > k))
  const [m, a, b] = [int(rng, 1, 4), int(rng, 1, 4), int(rng, 1, 4)]
  const xs = [-a - (m + 1), -a + (m + 1)]
  const ys = [-b - 1, -b + 1]
  const pairs = xs.flatMap((x) => ys.map((y) => `(${x}; ${y})`)).join(', ')
  return {
    text: lines(
      'Determinați toate perechile de numere raționale $(x; y)$ care verifică egalitatea:',
      show(`\\sqrt{${k}(x${plus(a)})^2} - ${m}\\sqrt{${k}} = |y${plus(b)}| \\cdot \\sqrt{${l}} - \\left|\\sqrt{${k}} - \\sqrt{${l}}\\right|`),
    ),
    solution: lines(
      `Cum $\\sqrt{${k}} < \\sqrt{${l}}$, avem $\\left|\\sqrt{${k}} - \\sqrt{${l}}\\right| = \\sqrt{${l}} - \\sqrt{${k}}$, iar $\\sqrt{${k}(x${plus(a)})^2} = \\sqrt{${k}} \\cdot |x${plus(a)}|$. Egalitatea devine:`,
      show(`\\sqrt{${k}} \\cdot |x${plus(a)}| - ${m}\\sqrt{${k}} = |y${plus(b)}| \\cdot \\sqrt{${l}} - \\sqrt{${l}} + \\sqrt{${k}}`),
      'Grupăm radicalii:',
      show(`\\sqrt{${k}} \\cdot \\left(|x${plus(a)}| - ${m + 1}\\right) = \\sqrt{${l}} \\cdot \\left(|y${plus(b)}| - 1\\right)`),
      `Parantezele sunt numere raționale, iar raportul $\\sqrt{${l}} : \\sqrt{${k}}$ este irațional. O egalitate $A\\sqrt{${k}} = B\\sqrt{${l}}$ cu $A, B$ raționale se poate doar pentru $A = B = 0$. Deci $|x${plus(a)}| = ${m + 1}$ și $|y${plus(b)}| = 1$.`,
      `Rezultă $x \\in \\{${xs.join(', ')}\\}$ și $y \\in \\{${ys.join(', ')}\\}$, adică perechile $${pairs}$.`,
    ),
    verify: () =>
      xs.every((x) =>
        ys.every((y) => {
          const lhs = Math.sqrt(k * (x + a) ** 2) - m * Math.sqrt(k)
          const rhs = Math.abs(y + b) * Math.sqrt(l) - Math.abs(Math.sqrt(k) - Math.sqrt(l))
          return close(lhs, rhs)
        }),
      ) && xs[0] !== xs[1] && ys[0] !== ys[1],
  }
}

// ───────────────────────────── p. 84, ex. 2 and p. 85, ex. 17 ─────────────────────────────

/** p. 84, ex. 2 */
export function integerPartRatio(rng: Rng): Made {
  const p = pick(rng, [2, 3])
  const m = int(rng, 20, 400)
  const n = 2 * m + 1
  const ans = p === 2 ? 2 : 1
  const bounds = p === 2 ? '1{,}4 < \\sqrt{2} < 1{,}5 \\Rightarrow 2{,}4 < \\sqrt{2} + 1 < 2{,}5' : '1{,}7 < \\sqrt{3} < 1{,}8 \\Rightarrow 1{,}35 < \\frac{\\sqrt{3} + 1}{2} < 1{,}4'
  const value = p === 2 ? '\\sqrt{2} + 1' : '\\frac{\\sqrt{3} + 1}{2}'
  return {
    text: `Fie numerele $x = \\sqrt{${p}} + \\sqrt{${p}^2} + \\sqrt{${p}^3} + \\ldots + \\sqrt{${p}^{${n}}}$ și $y = ${p}^{${m + 1}} - \\sqrt{${p}}$. Calculați partea întreagă a numărului $\\frac{x}{y}$.`,
    solution: lines(
      `Înmulțim $x$ cu $\\sqrt{${p}} - 1$; fiecare termen $\\sqrt{${p}^k}$ dă $\\sqrt{${p}^{k+1}} - \\sqrt{${p}^k}$, deci termenii se reduc în lanț:`,
      show(`x\\left(\\sqrt{${p}} - 1\\right) = \\sqrt{${p}^{${n + 1}}} - \\sqrt{${p}}`),
      `Dar $\\sqrt{${p}^{${n + 1}}} = ${p}^{${m + 1}}$, deci $x\\left(\\sqrt{${p}} - 1\\right) = ${p}^{${m + 1}} - \\sqrt{${p}} = y$.`,
      show(`\\frac{x}{y} = \\frac{1}{\\sqrt{${p}} - 1} = \\frac{\\sqrt{${p}} + 1}{${p - 1}} = ${value}`),
      `Din $${bounds}$ rezultă că partea întreagă este $${ans}$.`,
    ),
    verify: () => {
      let x = 0
      for (let k = 1; k <= n; k++) x += Math.sqrt(p) ** k
      const y = p ** (m + 1) - Math.sqrt(p)
      const r = x / y
      return Math.floor(r) === ans && close(r, 1 / (Math.sqrt(p) - 1))
    },
  }
}

/** p. 85, ex. 17 */
export function sumPowersSquare(rng: Rng): Made {
  const p = pick(rng, [2, 3, 5, 7])
  const n = pick(rng, [2, 4, 6, 8])
  const half = n / 2
  return {
    text: lines(
      `Se dau numerele $x = \\sqrt{${p}} + \\sqrt{${p}^2} + \\sqrt{${p}^3} + \\ldots + \\sqrt{${p}^{${2 * n}}}$ și $y = ${p} + ${p}^2 + ${p}^3 + \\ldots + ${p}^{${2 * n}}$.`,
      `a) Calculați numărul $x$.`,
      `b) Dacă $z = \\frac{y}{x} \\cdot \\frac{\\sqrt{${p}} + 1}{\\sqrt{${p}}} - 1$, arătați că $z$ este pătrat perfect.`,
    ),
    solution: lines(
      `a) Grupăm termenii doi câte doi: $\\sqrt{${p}^{2j-1}} + \\sqrt{${p}^{2j}} = ${p}^{j-1}\\sqrt{${p}}\\left(1 + \\sqrt{${p}}\\right)$.`,
      show(`x = \\sqrt{${p}}\\left(1 + \\sqrt{${p}}\\right)\\left(1 + ${p} + ${p}^2 + \\ldots + ${p}^{${n - 1}}\\right) = \\sqrt{${p}}\\left(1 + \\sqrt{${p}}\\right) \\cdot \\frac{${p}^{${n}} - 1}{${p - 1}}`),
      `(am folosit $(${p} - 1)\\left(1 + ${p} + \\ldots + ${p}^{${n - 1}}\\right) = ${p}^{${n}} - 1$).`,
      `b) Analog, $y = ${p}\\left(1 + ${p} + \\ldots + ${p}^{${2 * n - 1}}\\right) = ${p} \\cdot \\frac{${p}^{${2 * n}} - 1}{${p - 1}} = ${p} \\cdot \\frac{\\left(${p}^{${n}} - 1\\right)\\left(${p}^{${n}} + 1\\right)}{${p - 1}}$.`,
      show(`\\frac{y}{x} \\cdot \\frac{\\sqrt{${p}} + 1}{\\sqrt{${p}}} = \\frac{${p}\\left(${p}^{${n}} + 1\\right)}{\\sqrt{${p}}\\left(1 + \\sqrt{${p}}\\right)} \\cdot \\frac{\\sqrt{${p}} + 1}{\\sqrt{${p}}} = ${p}^{${n}} + 1`),
      `Deci $z = ${p}^{${n}} + 1 - 1 = ${p}^{${n}} = \\left(${p}^{${half}}\\right)^2$, pătrat perfect.`,
    ),
    verify: () => {
      let x = 0
      let y = 0
      for (let k = 1; k <= 2 * n; k++) {
        x += Math.sqrt(p) ** k
        y += p ** k
      }
      const z = (y / x) * ((Math.sqrt(p) + 1) / Math.sqrt(p)) - 1
      const closedX = Math.sqrt(p) * (1 + Math.sqrt(p)) * ((p ** n - 1) / (p - 1))
      return close(z, p ** n) && close(x, closedX) && isSq(Math.round(z))
    },
  }
}

// ───────────────────────────── integer and rational unknowns ─────────────────────────────

/** p. 84, ex. 3 */
export function minAbsDifference(rng: Rng): Made {
  for (;;) {
    const [p, qq] = [int(rng, 2, 7), int(rng, 3, 9)]
    if (p === qq) continue
    const g = (a: number, b: number): number => (b === 0 ? a : g(b, a % b))
    if (g(p, qq) !== 1) continue
    const N = int(rng, 40, 200)
    let a0 = 0
    let b0 = 0
    for (let a = -2 * qq; a <= 2 * qq; a++) {
      if ((N - p * a) % qq === 0) {
        a0 = a
        b0 = (N - p * a) / qq
        break
      }
    }
    if (a0 === 0 && b0 === 0) continue
    const s = p + qq
    const d = a0 - b0
    const r = ((d % s) + s) % s
    const best = Math.min(r, s - r)
    return {
      text: `Numerele întregi $a$ și $b$ verifică relația $${p}a + ${qq}b = ${N}$. Determinați cea mai mică valoare posibilă pe care o poate lua numărul $|a - b|$.`,
      solution: lines(
        `O soluție este $(a, b) = (${a0}, ${b0})$, deoarece $${p} \\cdot ${a0 < 0 ? `(${a0})` : a0} + ${qq} \\cdot ${b0 < 0 ? `(${b0})` : b0} = ${N}$.`,
        `Soluțiile întregi se obțin din ea prin $a = ${a0} + ${qq}t$, $b = ${b0} - ${p}t$, cu $t \\in \\mathbb{Z}$. Atunci:`,
        show(`a - b = ${a0 - b0} + ${s}t`),
        `Diferența $a - b$ ia deci toate valorile de forma $${a0 - b0} + ${s}t$, adică numerele care dau restul $${r}$ la împărțirea cu $${s}$: $\\ldots, ${r - s}, ${r}, ${r + s}, \\ldots$ Cea mai apropiată de $0$ este ${r <= s - r ? `$${r}$` : `$${r - s}$`}, deci cea mai mică valoare a lui $|a - b|$ este $${best}$.`,
      ),
      verify: () => {
        let min = Infinity
        for (let a = -3000; a <= 3000; a++) {
          if ((N - p * a) % qq === 0) min = Math.min(min, Math.abs(a - (N - p * a) / qq))
        }
        return min === best
      },
    }
  }
}

/** p. 84, ex. 4 */
export function proportionalSystem(rng: Rng): Made {
  for (;;) {
    const [al, be, ga] = [int(rng, 2, 6), int(rng, 2, 6), int(rng, 2, 6)]
    const [p, qq, r] = [int(rng, 2, 9), int(rng, 2, 9), int(rng, 2, 9)]
    const T = lcm(lcm(al, be), ga)
    const [a1, b1, c1] = [T / al, T / be, T / ga]
    const e = p * a1 - qq * b1 - r * c1
    if (e <= 0) continue
    const m = int(rng, 3, 40)
    const N = e * m
    const [a, b, c] = [a1 * m, b1 * m, c1 * m]
    const eq = poly([[p, 'a'], [-qq, 'b'], [-r, 'c']])
    return {
      text: `Numerele naturale nenule $a, b, c$ verifică relația $\\frac{${al}a}{${be}b + ${ga}c} = \\frac{${be}b}{${ga}c + ${al}a} = \\frac{${ga}c}{${al}a + ${be}b}$. Determinați valorile lui $a, b, c$ știind că $${eq} = ${N}$.`,
      solution: lines(
        `Notăm $u = ${al}a$, $v = ${be}b$, $w = ${ga}c$ și valoarea comună a rapoartelor cu $k$: $u = k(v + w)$, $v = k(w + u)$, $w = k(u + v)$.`,
        `Adunând cele trei egalități: $u + v + w = 2k(u + v + w)$, iar $u + v + w \\neq 0$, deci $k = \\frac{1}{2}$.`,
        `Atunci $2u = v + w$ și $2v = w + u$. Scăzând: $2(u - v) = v - u$, deci $u = v$, și apoi $w = u$. Așadar:`,
        show(`${al}a = ${be}b = ${ga}c`),
        `Cel mai mic multiplu comun al lui $${al}$, $${be}$, $${ga}$ este $${T}$, deci $${al}a = ${be}b = ${ga}c = ${T}t$, cu $t$ natural nenul, adică $a = ${a1}t$, $b = ${b1}t$, $c = ${c1}t$.`,
        `Înlocuim: $${p} \\cdot ${a1}t - ${qq} \\cdot ${b1}t - ${r} \\cdot ${c1}t = ${e}t = ${N}$, deci $t = ${m}$.`,
        `Rezultă $a = ${a}$, $b = ${b}$, $c = ${c}$.`,
      ),
      verify: () => {
        const u = al * a
        const v = be * b
        const w = ga * c
        const r1 = q(u, v + w)
        const r2 = q(v, w + u)
        const r3 = q(w, u + v)
        return qEq(r1, r2) && qEq(r2, r3) && p * a - qq * b - r * c === N && a > 0 && b > 0 && c > 0
      },
    }
  }
}

/** p. 84, ex. 8 */
export function integerEquation(rng: Rng): Made {
  for (;;) {
    const [a, b, c] = [int(rng, 2, 7), int(rng, 1, 3), int(rng, 1, 6)]
    const N = a - b * b * c
    if (N === 0 || Math.abs(N) > 30) continue
    const eq = poly([[a, 'x^2'], [-b, 'xy'], [-1, 'y'], [-c, '']])
    const sols: [number, number][] = []
    for (const e of divisors(N)) {
      for (const d of [e, -e]) {
        if ((d - 1) % b !== 0) continue
        const x = (d - 1) / b
        const y = (a * x * x - c) / d
        if (Number.isInteger(y)) sols.push([x, y])
      }
    }
    sols.sort((s1, s2) => s1[0] - s2[0])
    const bx = b === 1 ? 'x' : `${b}x`
    const rows = divisors(N)
      .flatMap((e) => [e, -e])
      .filter((d) => (d - 1) % b === 0)
      .map((d) => {
        const x = (d - 1) / b
        return `$${bx} + 1 = ${d}$ dă $x = ${x}$, $y = ${(a * x * x - c) / d}$`
      })
    return {
      text: `Rezolvați în mulțimea numerelor întregi ecuația $${eq} = 0$.`,
      solution: lines(
        `Scriem ecuația ca $y(${bx} + 1) = ${a === 1 ? '' : a}x^2 - ${c}$, deci $${bx} + 1$ divide $${a === 1 ? '' : a}x^2 - ${c}$.`,
        b === 1
          ? `Cum $x^2 = (x + 1)(x - 1) + 1$, avem $${a}x^2 - ${c} = ${a}(x + 1)(x - 1) ${a - c < 0 ? '-' : '+'} ${Math.abs(a - c)}$, deci $x + 1$ divide $${N}$.`
          : `Înmulțim cu $${b * b}$ și folosim $(${bx})^2 = (${bx} + 1)(${bx} - 1) + 1$: $${b * b}(${a}x^2 - ${c}) = ${a}(${bx} + 1)(${bx} - 1) ${N < 0 ? '-' : '+'} ${Math.abs(N)}$. Cum $${bx} + 1$ este prim cu $${b}$, el divide $${a}x^2 - ${c}$ exact când divide $${N}$.`,
        `Divizorii lui $${N}$ (cu ambele semne) care pot fi egali cu $${bx} + 1$ (dau $x$ întreg):`,
        rows.map((r) => `- ${r}`).join('\n'),
        `Soluțiile întregi sunt perechile $(x; y)$: $${sols.map(([x, y]) => `(${x}; ${y})`).join(', ')}$.`,
      ),
      verify: () => {
        const brute: [number, number][] = []
        for (let x = -400; x <= 400; x++) {
          const d = b * x + 1
          if (d === 0) continue
          const num = a * x * x - c
          if (num % d === 0) brute.push([x, num / d])
        }
        return brute.length === sols.length && brute.every(([x, y], i) => x === sols[i][0] && y === sols[i][1])
      },
    }
  }
}

/** p. 85, ex. 19 */
export function digitsOfSum(rng: Rng): Made {
  const v = int(rng, 0, 2)
  const [A, B] = pick(rng, [['a', 'b'], ['x', 'y'], ['m', 'n']])
  const flip = rng() < 0.5
  const num = flip ? `\\overline{${B}${A}}` : `\\overline{${A}${B}}`
  const f = [(s: number) => s * s, (s: number) => s * (s + 1), (s: number) => (s * (s + 1)) / 2][v]
  const sum = [
    `1 + 3 + 5 + 7 + \\ldots + (2${A} + 2${B} - 1)`,
    `2 + 4 + 6 + 8 + \\ldots + (2${A} + 2${B})`,
    `1 + 2 + 3 + 4 + \\ldots + (${A} + ${B})`,
  ][v]
  const closed = [`(${A} + ${B})^2`, `(${A} + ${B})(${A} + ${B} + 1)`, `\\frac{(${A} + ${B})(${A} + ${B} + 1)}{2}`][v]
  const reason = [
    'suma primelor $s$ numere impare este $s^2$',
    'suma $2 + 4 + \\ldots + 2s$ este $s(s + 1)$',
    'suma $1 + 2 + \\ldots + s$ este $\\frac{s(s + 1)}{2}$',
  ][v]
  const found: number[] = []
  const rows: string[] = []
  for (let s = 1; s <= 18; s++) {
    const val = f(s)
    if (val < 10 || val > 99) continue
    const ds = Math.floor(val / 10) + (val % 10)
    rows.push(ds === s ? `$s = ${s}$: $${val}$, cifrele dau $${Math.floor(val / 10)} + ${val % 10} = ${s}$ (convine)` : `$s = ${s}$: $${val}$, cifrele dau $${Math.floor(val / 10)} + ${val % 10} = ${ds} \\neq ${s}$`)
    if (ds === s) found.push(val)
  }
  return {
    text: `Aflați numărul natural $${num}$ pentru care $${sum} = ${num}$.`,
    solution: lines(
      `Notăm $s = ${A} + ${B}$. Cum ${reason}, membrul stâng este $${closed} = f(s)$, cu $s = ${A} + ${B}$.`,
      `Numărul $${num}$ are două cifre, deci trebuie ca $f(s)$ să fie între $10$ și $99$ și suma cifrelor lui să fie chiar $s$:`,
      rows.map((r) => `- ${r}`).join('\n'),
      `Răspuns: $${num} \\in \\{${found.join(', ')}\\}$.`,
    ),
    verify: () => {
      const brute: number[] = []
      for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) if (f(a + b) === 10 * a + b) brute.push(10 * a + b)
      return brute.length === found.length && brute.every((x, i) => x === found[i]) && found.length > 0
    },
  }
}

/** p. 86, ex. 27 */
export function integerTriples(rng: Rng): Made {
  const t1 = int(rng, 0, 2)
  const s = int(rng, 2, 6)
  const [n, d] = [int(rng, 1, 9), int(rng, 2, 6)]
  const term = [`a^2 - a`, `a^2 + a`, `(a^2 - ${s * s})^2`][t1]
  const val = [(a: number) => a * a - a, (a: number) => a * a + a, (a: number) => (a * a - s * s) ** 2][t1]
  const aVals = [[0, 1], [-1, 0], [-s, s]][t1]
  const why = [
    '$a^2 - a = a(a - 1)$ este produsul a două numere întregi consecutive, deci este $\\geq 0$; este $0$ doar pentru $a \\in \\{0, 1\\}$',
    '$a^2 + a = a(a + 1)$ este produsul a două numere întregi consecutive, deci este $\\geq 0$; este $0$ doar pentru $a \\in \\{-1, 0\\}$',
    `$(a^2 - ${s * s})^2 \\geq 0$ și este $0$ doar pentru $a^2 = ${s * s}$, adică $a \\in \\{-${s}, ${s}\\}$`,
  ][t1]
  const triples = aVals.flatMap((a) => [-d, d].map((c) => `(${a}; ${-n}; ${c})`))
  return {
    text: `Aflați numerele întregi $a, b, c$ știind că $${term} + |b${plus(n)}| + (c^2 - ${d * d})^2 \\leq 0$.`,
    solution: lines(
      `Toți cei trei termeni sunt $\\geq 0$: ${why}; $|b${plus(n)}| \\geq 0$; $(c^2 - ${d * d})^2 \\geq 0$.`,
      'O sumă de numere nenegative este $\\leq 0$ doar dacă fiecare termen este $0$:',
      show(`b${plus(n)} = 0 \\Rightarrow b = ${-n}, \\qquad c^2 = ${d * d} \\Rightarrow c \\in \\{-${d}, ${d}\\}`),
      `Soluțiile $(a; b; c)$: $${triples.join(', ')}$.`,
    ),
    verify: () => {
      let count = 0
      for (let a = -12; a <= 12; a++)
        for (let b = -12; b <= 12; b++)
          for (let c = -12; c <= 12; c++) {
            if (val(a) + Math.abs(b + n) + (c * c - d * d) ** 2 <= 0) {
              count++
              if (!aVals.includes(a) || b !== -n || Math.abs(c) !== d) return false
            }
          }
      return count === aVals.length * 2
    },
  }
}

/** p. 28, test 2, ex. 2 */
export function digitsRational(rng: Rng): Made {
  for (;;) {
    const [x, y] = [int(rng, 1, 9), int(rng, 1, 9)]
    const sols: [number, number][] = []
    const target = 9 * (x + y)
    for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) if (a !== b && isSq(target + a + b)) sols.push([a, b])
    if (sols.length === 0 || sols.length > 14) continue
    const sums = [...new Set(sols.map(([a, b]) => a + b))]
    return {
      text: `Determinați cifrele distincte și nenule $a$, $b$ pentru care $\\sqrt{${x}{,}(a) + ${y}{,}(b)}$ este număr rațional.`,
      solution: lines(
        `Transformăm fracțiile periodice: $${x}{,}(a) = ${x} + \\frac{a}{9}$ și $${y}{,}(b) = ${y} + \\frac{b}{9}$, deci:`,
        show(`${x}{,}(a) + ${y}{,}(b) = ${x + y} + \\frac{a + b}{9} = \\frac{${target} + a + b}{9}`),
        `Radicalul este rațional exact când $${target} + a + b$ este pătrat perfect (numitorul $9 = 3^2$ este pătrat). Cum $a$, $b$ sunt distincte și nenule, $3 \\leq a + b \\leq 17$, deci $${target + 3} \\leq ${target} + a + b \\leq ${target + 17}$.`,
        sums.map((s) => `- $${target} + ${s} = ${target + s} = ${Math.round(Math.sqrt(target + s))}^2$, deci $a + b = ${s}$`).join('\n'),
        `Perechile $(a; b)$ cu $a \\neq b$ și $a + b \\in \\{${sums.join(', ')}\\}$: $${sols.map(([a, b]) => `(${a}; ${b})`).join(', ')}$.`,
      ),
      verify: () => {
        const brute: [number, number][] = []
        for (let a = 1; a <= 9; a++)
          for (let b = 1; b <= 9; b++) {
            if (a === b) continue
            const v: Q = qAdd(q(9 * x + a, 9), q(9 * y + b, 9))
            if (isSq(v[0]) && isSq(v[1])) brute.push([a, b])
          }
        return brute.length === sols.length && brute.every(([a, b], i) => a === sols[i][0] && b === sols[i][1])
      },
    }
  }
}

const CYCLIC_N = (() => {
  const out: number[] = []
  for (let n = 0; n <= 60; n++) {
    for (let a = 1; a <= 9; a++) for (let b = a + 1; b <= 9; b++) for (let c = b + 1; c <= 9; c++) if (isSq(9 * n + 10 * (a + b + c))) if (!out.includes(n)) out.push(n)
  }
  return out
})()

/** p. 28, test 2, ex. 4 */
export function cyclicPeriodic(rng: Rng): Made {
  const n = pick(rng, CYCLIC_N)
  const sols: [number, number, number][] = []
  for (let a = 1; a <= 9; a++) for (let b = a + 1; b <= 9; b++) for (let c = b + 1; c <= 9; c++) if (isSq(9 * n + 10 * (a + b + c))) sols.push([a, b, c])
  const sums = [...new Set(sols.map(([a, b, c]) => a + b + c))]
  const lead = n === 0 ? '' : `${n} + `
  return {
    text: `Determinați cifrele nenule și distincte $a, b, c$, cu $a < b < c$, pentru care numărul $x = \\sqrt{${lead}a{,}b(c) + b{,}c(a) + c{,}a(b)}$ este rațional.`,
    solution: lines(
      `Scriem fiecare număr ca fracție: $a{,}b(c) = a + \\frac{9b + c}{90}$, $b{,}c(a) = b + \\frac{9c + a}{90}$, $c{,}a(b) = c + \\frac{9a + b}{90}$. Cu $s = a + b + c$:`,
      show(`a{,}b(c) + b{,}c(a) + c{,}a(b) = s + \\frac{10s}{90} = \\frac{10s}{9}`),
      `Sub radical avem $${lead}\\frac{10s}{9} = \\frac{${n === 0 ? '' : `${9 * n} + `}10s}{9}$, iar $x$ este rațional exact când $${n === 0 ? '' : `${9 * n} + `}10s$ este pătrat perfect.`,
      `Cum $a < b < c$ sunt cifre nenule, $6 \\leq s \\leq 24$:`,
      sums.map((s) => `- $${n === 0 ? '' : `${9 * n} + `}${10 * s} = ${9 * n + 10 * s} = ${Math.round(Math.sqrt(9 * n + 10 * s))}^2$, deci $s = ${s}$`).join('\n'),
      `Tripletele $(a; b; c)$ cu $a < b < c$ și $s \\in \\{${sums.join(', ')}\\}$: $${sols.map(([a, b, c]) => `(${a}; ${b}; ${c})`).join(', ')}$.`,
    ),
    verify: () => {
      const brute: string[] = []
      for (let a = 1; a <= 9; a++)
        for (let b = a + 1; b <= 9; b++)
          for (let c = b + 1; c <= 9; c++) {
            const t = (u: number, v: number, w: number): Q => q(u * 90 + 9 * v + w, 90)
            const v = qAdd(qAdd(qAdd(q(n), t(a, b, c)), t(b, c, a)), t(c, a, b))
            if (isSq(v[0]) && isSq(v[1])) brute.push(`${a}${b}${c}`)
          }
      const mine = sols.map(([a, b, c]) => `${a}${b}${c}`)
      return mine.length > 0 && brute.length === mine.length && brute.every((s, i) => s === mine[i])
    },
  }
}

// ───────────────────────────── conjugates, rationalizing ─────────────────────────────

/** p. 84, ex. 5 */
export function conjugateRoots(rng: Rng): Made {
  for (;;) {
    const s = int(rng, 5, 14)
    const e = int(rng, 1, s - 1)
    const t = s * s - e * e
    if (t < 2 || isSq(t)) continue
    const w = 2 * s - 2 * e
    const N = int(rng, 2017, 2024)
    return {
      text: `Se consideră numerele $x = \\sqrt{${s} - \\sqrt{${t}}}$ și $y = \\sqrt{${s} + \\sqrt{${t}}}$. Calculați $(x - y)^2$ și $\\left(x - y + \\sqrt{${w}}\\right)^{${N}}$.`,
      solution: lines(
        `Folosim $(x - y)^2 = x^2 + y^2 - 2xy$. Avem $x^2 + y^2 = \\left(${s} - \\sqrt{${t}}\\right) + \\left(${s} + \\sqrt{${t}}\\right) = ${2 * s}$ și:`,
        show(`xy = \\sqrt{\\left(${s} - \\sqrt{${t}}\\right)\\left(${s} + \\sqrt{${t}}\\right)} = \\sqrt{${s * s} - ${t}} = \\sqrt{${e * e}} = ${e}`),
        show(`(x - y)^2 = ${2 * s} - 2 \\cdot ${e} = ${w}`),
        `Cum $x < y$, avem $x - y < 0$, deci $x - y = -\\sqrt{${w}}$. Atunci $x - y + \\sqrt{${w}} = 0$ și $\\left(x - y + \\sqrt{${w}}\\right)^{${N}} = 0$.`,
      ),
      verify: () => {
        const x = Math.sqrt(s - Math.sqrt(t))
        const y = Math.sqrt(s + Math.sqrt(t))
        return close((x - y) ** 2, w) && Math.abs(x - y + Math.sqrt(w)) < 1e-9 && close(x * y, e)
      },
    }
  }
}

/** p. 84, ex. 6 */
export function integerSetRoots(rng: Rng): Made {
  const qq = pick(rng, [2, 3, 5])
  const p = pick(rng, [3, 5, 7].filter((v) => v > qq))
  const hasInt = qq === 2 || rng() < 0.75
  const m = pick(rng, [-4, -3, -2, -1, 1, 2, 3, 4])
  const c = hasInt ? (qq - 1) * m : pick(rng, [1, 2, 3, 4, 5, 7, 8, 9].filter((v) => v % (qq - 1) !== 0))
  const cTex = c < 0 ? ` + \\frac{${-c}}{\\sqrt{${qq}} + 1}` : ` - \\frac{${c}}{\\sqrt{${qq}} + 1}`
  const xs = -c / (qq - 1)
  const set = Number.isInteger(xs) ? `A = \\{${xs}\\}` : 'A = \\varnothing'
  return {
    text: `Determinați mulțimea $A = \\left\\{x \\in \\mathbb{Z} \\mid \\sqrt{${p + qq} - 2\\sqrt{${p * qq}}} \\cdot x${cTex} = \\sqrt{${p + 1} - 2\\sqrt{${p}}} \\cdot x\\right\\}$.`,
    solution: lines(
      `Scriem radicalii compuși ca pătrate: $${p + qq} - 2\\sqrt{${p * qq}} = \\left(\\sqrt{${p}} - \\sqrt{${qq}}\\right)^2$ și $${p + 1} - 2\\sqrt{${p}} = \\left(\\sqrt{${p}} - 1\\right)^2$, iar $\\sqrt{${p}} > \\sqrt{${qq}}$, $\\sqrt{${p}} > 1$. Deci radicalii sunt $\\sqrt{${p}} - \\sqrt{${qq}}$ și $\\sqrt{${p}} - 1$.`,
      `Raționalizăm: $\\frac{${Math.abs(c)}}{\\sqrt{${qq}} + 1} = \\frac{${Math.abs(c)}\\left(\\sqrt{${qq}} - 1\\right)}{${qq - 1}}$. Ecuația devine:`,
      show(`\\left(\\sqrt{${p}} - \\sqrt{${qq}}\\right)x ${c < 0 ? '+' : '-'} \\frac{${Math.abs(c)}\\left(\\sqrt{${qq}} - 1\\right)}{${qq - 1}} = \\left(\\sqrt{${p}} - 1\\right)x`),
      show(`\\left(1 - \\sqrt{${qq}}\\right)x = ${c < 0 ? '-' : ''}\\frac{${Math.abs(c)}\\left(\\sqrt{${qq}} - 1\\right)}{${qq - 1}} \\Rightarrow x = ${qTex(q(-c, qq - 1))}`),
      Number.isInteger(xs) ? `Soluția $x = ${xs}$ este număr întreg, deci $${set}$.` : `Soluția $x = ${qTex(q(-c, qq - 1))}$ nu este număr întreg, deci $${set}$.`,
    ),
    verify: () => {
      const f = (x: number) => Math.sqrt(p + qq - 2 * Math.sqrt(p * qq)) * x - c / (Math.sqrt(qq) + 1) - Math.sqrt(p + 1 - 2 * Math.sqrt(p)) * x
      if (Math.abs(f(xs)) > 1e-9) return false
      return Number.isInteger(xs) === (c % (qq - 1) === 0)
    },
  }
}

/** p. 84, ex. 7: a / sqrt(al + be - 2 sqrt(al be)) - b / sqrt(al + be + 2 sqrt(al be)) = k sqrt(al) (the denominators are whole radicals) */
export function rationalFractions(rng: Rng): Made {
  const al = pick(rng, [2, 3, 5, 6, 7])
  const be = pick(rng, [1, 2, 3, 5].filter((v) => v < al && !isSq(al * v)))
  const k = pick(rng, [1, 2, 3, -1, -2])
  const D = al - be
  const val = q(k * D, 2)
  const kTex = k === 1 ? '' : k === -1 ? '-' : String(k)
  const sb = be === 1 ? '1' : `\\sqrt{${be}}`
  const r1 = `\\sqrt{${al + be} - 2\\sqrt{${al * be}}}`, r2 = `\\sqrt{${al + be} + 2\\sqrt{${al * be}}}`
  return {
    text: `Determinați numerele raționale $a$ și $b$ pentru care $\\frac{a}{${r1}} - \\frac{b}{${r2}} = ${kTex}\\sqrt{${al}}$.`,
    solution: lines(
      `Scriem radicalii compuși ca pătrate: $${al + be} - 2\\sqrt{${al * be}} = \\left(\\sqrt{${al}} - ${sb}\\right)^2$ și $${al + be} + 2\\sqrt{${al * be}} = \\left(\\sqrt{${al}} + ${sb}\\right)^2$. Cum $\\sqrt{${al}} > ${sb}$, radicalii sunt $\\sqrt{${al}} - ${sb}$ și $\\sqrt{${al}} + ${sb}$.`,
      `Produsul numitorilor este $\\left(\\sqrt{${al}} - ${sb}\\right)\\left(\\sqrt{${al}} + ${sb}\\right) = ${al} - ${be} = ${D}$. Aducem la același numitor:`,
      show(`\\frac{a\\left(\\sqrt{${al}} + ${sb}\\right) - b\\left(\\sqrt{${al}} - ${sb}\\right)}{${D}} = ${kTex}\\sqrt{${al}}`),
      show(`(a - b)\\sqrt{${al}} + (a + b)${be === 1 ? '' : `\\cdot ${sb}`}${be === 1 ? '' : ''} = ${D * k}\\sqrt{${al}}`),
      `Cum $a$, $b$ sunt raționale, iar $\\sqrt{${al}}$ este irațional${be === 1 ? '' : ` și $\\sqrt{${al}} : ${sb}$ este irațional`}, trebuie ca $a + b = 0$ și $a - b = ${D * k}$.`,
      `Deci $a = ${qTex(val)}$ și $b = ${qTex(q(-k * D, 2))}$.`,
    ),
    verify: () => {
      const a = qVal(val)
      const lhs = a / Math.sqrt(al + be - 2 * Math.sqrt(al * be)) + a / Math.sqrt(al + be + 2 * Math.sqrt(al * be))
      return close(lhs, k * Math.sqrt(al))
    },
  }
}

/** p. 84, ex. 12 */
export function integerFractionRoots(rng: Rng): Made {
  const c = pick(rng, [2, 3, 5, 6, 7])
  const [a, b] = [int(rng, 2, 6), int(rng, 2, 9)]
  const ks = divisors(a + b).filter((d) => d >= 2).map((d) => d - 1)
  const ns = ks.map((k) => c * k * k)
  return {
    text: `Determinați valorile naturale nenule ale lui $n$ pentru care $\\frac{${a}\\sqrt{n} - ${b}\\sqrt{${c}}}{\\sqrt{${c}} + \\sqrt{n}} \\in \\mathbb{Z}$.`,
    solution: lines(
      `Pentru $n = ${c}$ expresia este $\\frac{(${a} - ${b})\\sqrt{${c}}}{2\\sqrt{${c}}} = \\frac{${a - b}}{2}$; în rest, raționalizăm cu $\\sqrt{n} - \\sqrt{${c}}$:`,
      show(`\\frac{\\left(${a}\\sqrt{n} - ${b}\\sqrt{${c}}\\right)\\left(\\sqrt{n} - \\sqrt{${c}}\\right)}{n - ${c}} = \\frac{${a}n + ${b * c} - ${a + b}\\sqrt{${c}n}}{n - ${c}}`),
      `Numărătorul conține $-${a + b}\\sqrt{${c}n}$, iar fracția este întreagă doar dacă $\\sqrt{${c}n}$ este rațional, adică $${c}n$ este pătrat perfect. Cum $${c}$ nu are factori pătrați, $n = ${c}k^2$, cu $k$ natural nenul. Atunci:`,
      show(`\\frac{${a * c}k^2 + ${b * c} - ${a + b} \\cdot ${c}k}{${c}k^2 - ${c}} = \\frac{${a}k^2 - ${a + b}k + ${b}}{k^2 - 1} = \\frac{(${a}k - ${b})(k - 1)}{(k - 1)(k + 1)} = \\frac{${a}k - ${b}}{k + 1} = ${a} - \\frac{${a + b}}{k + 1}`),
      `(pentru $k = 1$ obținem aceeași valoare, $\\frac{${a - b}}{2}$). Expresia este întreagă când $k + 1$ divide $${a + b}$, cu $k + 1 \\geq 2$: $k + 1 \\in \\{${ks.map((k) => k + 1).join(', ')}\\}$, adică $k \\in \\{${ks.join(', ')}\\}$.`,
      `Răspuns: $n \\in \\{${ns.join(', ')}\\}$.`,
    ),
    verify: () => {
      const found: number[] = []
      for (let n = 1; n <= c * (a + b + 3) ** 2; n++) {
        const v = (a * Math.sqrt(n) - b * Math.sqrt(c)) / (Math.sqrt(c) + Math.sqrt(n))
        if (Math.abs(v - Math.round(v)) < 1e-9) found.push(n)
      }
      return found.length === ns.length && found.every((n, i) => n === ns[i])
    },
  }
}

/** p. 85, ex. 16 */
export function integerFractionRoots2(rng: Rng): Made {
  const c = pick(rng, [2, 3, 5, 6, 7])
  const [b, d] = [int(rng, 2, 4), int(rng, 2, 5)]
  const N = b * d + 1
  const ks = divisors(N)
    .flatMap((e) => [d - e, d + e])
    .filter((k) => k >= 1)
    .sort((x, y) => x - y)
  const ns = ks.map((k) => c * k * k)
  const bn = b === 1 ? '' : String(b)
  return {
    text: `Determinați numărul natural nenul $n$ pentru care $\\frac{\\sqrt{${c}} + ${bn}\\sqrt{n}}{${d}\\sqrt{${c}} - \\sqrt{n}} \\in \\mathbb{Z}$.`,
    solution: lines(
      `Raționalizăm cu $${d}\\sqrt{${c}} + \\sqrt{n}$ (numitorul $${d * d * c} - n$ trebuie să fie nenul, deci $n \\neq ${d * d * c}$):`,
      show(`\\frac{\\left(\\sqrt{${c}} + ${bn}\\sqrt{n}\\right)\\left(${d}\\sqrt{${c}} + \\sqrt{n}\\right)}{${d * d * c} - n} = \\frac{${d * c} + ${b}n + ${1 + b * d}\\sqrt{${c}n}}{${d * d * c} - n}`),
      `Coeficientul lui $\\sqrt{${c}n}$ este nenul, deci fracția este rațională doar dacă $\\sqrt{${c}n}$ este rațional, adică $n = ${c}k^2$, cu $k$ natural nenul, $k \\neq ${d}$. Atunci:`,
      show(`\\frac{${b}k^2 + ${1 + b * d}k + ${d}}{${d * d} - k^2} = \\frac{(${b}k + 1)(k + ${d})}{(${d} - k)(${d} + k)} = \\frac{${b}k + 1}{${d} - k} = -${b} + \\frac{${N}}{${d} - k}`),
      `Expresia este întreagă când $${d} - k$ divide $${N}$: $${d} - k \\in \\{${divisors(N).flatMap((e) => [e, -e]).join(', ')}\\}$, iar $k \\geq 1$ dă $k \\in \\{${ks.join(', ')}\\}$.`,
      `Răspuns: $n \\in \\{${ns.join(', ')}\\}$.`,
    ),
    verify: () => {
      const found: number[] = []
      for (let n = 1; n <= c * (d + N + 3) ** 2; n++) {
        if (n === d * d * c) continue
        const v = (Math.sqrt(c) + b * Math.sqrt(n)) / (d * Math.sqrt(c) - Math.sqrt(n))
        if (Math.abs(v - Math.round(v)) < 1e-9) found.push(n)
      }
      return found.length === ns.length && found.every((n, i) => n === ns[i])
    },
  }
}

// ───────────────────────────── p. 85: equations with E(x), the squares ─────────────────────────────

const PELL: [number, number, number][] = (() => {
  const out: [number, number, number][] = []
  for (let c = 1; c <= 6; c++)
    for (let t = 2; t <= 60; t++) {
      const m = (t * t - 1) / (c * c)
      if (Number.isInteger(m) && m >= 2 && m <= 40 && sqFree(m)) out.push([c, m, t])
    }
  return out
})()

/** p. 85, ex. 20 a) */
export function equationConjugate(rng: Rng): Made {
  const [c, m, t] = pick(rng, PELL)
  const a = int(rng, 1, 7)
  const cm = c === 1 ? '' : String(c)
  const xs = [-a - t, -a + t]
  return {
    text: `Fie $E(x) = x${plus(a)}$. Determinați valorile reale ale lui $x$ pentru care $E(x) + ${cm}\\sqrt{${m}} = \\dfrac{1}{E(x) - ${cm}\\sqrt{${m}}}$.`,
    solution: lines(
      `Numitorul trebuie să fie nenul: $E(x) \\neq ${cm}\\sqrt{${m}}$. Eliminăm numitorul:`,
      show(`\\left(E(x) + ${cm}\\sqrt{${m}}\\right)\\left(E(x) - ${cm}\\sqrt{${m}}\\right) = 1 \\Rightarrow E(x)^2 - ${c * c * m} = 1 \\Rightarrow E(x)^2 = ${t * t}`),
      `Deci $E(x) = ${t}$ sau $E(x) = -${t}$, adică $x${plus(a)} = \\pm ${t}$, de unde $x \\in \\{${xs.join(', ')}\\}$. Ambele valori respectă condiția din numitor (pentru ele $E(x)^2 = ${t * t} \\neq ${c * c * m}$).`,
    ),
    verify: () => {
      if (c * c * m + 1 !== t * t) return false
      return xs.every((x) => {
        const E = x + a
        return close(E + c * Math.sqrt(m), 1 / (E - c * Math.sqrt(m)))
      })
    },
  }
}

/** p. 85, ex. 20 b) */
export function inequalityIntegers(rng: Rng): Made {
  const k = int(rng, 3, 8)
  const m = pick(rng, [2, 3, 5, 7])
  const sols: number[] = []
  for (let a = -k + 1; a <= -1; a++) sols.push(a)
  return {
    text: `Fie $E(x) = x + ${k}$. Determinați valorile întregi ale lui $a$ ($a < 0$) pentru care este adevărată relația $${k}\\sqrt{${m}} - E(a) > ${k} - E\\left(a\\sqrt{${m}}\\right)$.`,
    solution: lines(
      `Calculăm $E(a) = a + ${k}$ și $E\\left(a\\sqrt{${m}}\\right) = a\\sqrt{${m}} + ${k}$. Relația devine:`,
      show(`${k}\\sqrt{${m}} - a - ${k} > ${k} - a\\sqrt{${m}} - ${k}`),
      show(`${k}\\sqrt{${m}} - a - ${k} + a\\sqrt{${m}} > 0 \\Rightarrow (a + ${k})\\sqrt{${m}} - (a + ${k}) > 0 \\Rightarrow (a + ${k})\\left(\\sqrt{${m}} - 1\\right) > 0`),
      `Cum $\\sqrt{${m}} - 1 > 0$, trebuie $a + ${k} > 0$, adică $a > -${k}$. Împreună cu $a < 0$ și $a$ întreg: $a \\in \\{${sols.join(', ')}\\}$.`,
    ),
    verify: () => {
      const E = (x: number) => x + k
      const found: number[] = []
      for (let a = -60; a <= -1; a++) if (k * Math.sqrt(m) - E(a) - (k - E(a * Math.sqrt(m))) > 1e-9) found.push(a)
      return found.length === sols.length && found.every((v, i) => v === sols[i])
    },
  }
}

/** p. 85, ex. 22 */
export function sumOfSquaresEquation(rng: Rng): Made {
  for (;;) {
    const p = pick(rng, [2, 4, 6, 8])
    const r = pick(rng, [2, 4, 6, 8])
    const [x0, y0] = [int(rng, 1, 9), int(rng, 1, 9)]
    const [u0, v0] = [int(rng, 2, 9), int(rng, 2, 9)]
    const qq = u0 * u0 - p * x0
    const s = v0 * v0 - r * y0
    if (qq < 1 || qq > 40 || s < 1 || s > 40) continue
    const C = (qq + s + u0 * u0 + v0 * v0) / 2
    const lhs = poly([[p / 2, 'x'], [r / 2, 'y'], [C, '']])
    return {
      text: `Determinați numerele reale $x$ și $y$ pentru care are loc egalitatea $${lhs} = ${u0}\\sqrt{${p}x + ${qq}} + ${v0}\\sqrt{${r}y + ${s}}$.`,
      solution: lines(
        `Înmulțim cu $2$: $${p}x + ${r}y + ${2 * C} = ${2 * u0}\\sqrt{${p}x + ${qq}} + ${2 * v0}\\sqrt{${r}y + ${s}}$. Cum $${2 * C} = ${qq} + ${s} + ${u0 * u0} + ${v0 * v0}$, mutăm totul în stânga și grupăm:`,
        show(`\\left(${p}x + ${qq}\\right) - ${2 * u0}\\sqrt{${p}x + ${qq}} + ${u0 * u0} + \\left(${r}y + ${s}\\right) - ${2 * v0}\\sqrt{${r}y + ${s}} + ${v0 * v0} = 0`),
        show(`\\left(\\sqrt{${p}x + ${qq}} - ${u0}\\right)^2 + \\left(\\sqrt{${r}y + ${s}} - ${v0}\\right)^2 = 0`),
        `O sumă de două pătrate este $0$ doar dacă ambele sunt $0$: $\\sqrt{${p}x + ${qq}} = ${u0}$ și $\\sqrt{${r}y + ${s}} = ${v0}$, adică $${p}x + ${qq} = ${u0 * u0}$ și $${r}y + ${s} = ${v0 * v0}$.`,
        `Rezultă $x = ${x0}$ și $y = ${y0}$.`,
      ),
      verify: () => {
        const left = (p / 2) * x0 + (r / 2) * y0 + C
        const right = u0 * Math.sqrt(p * x0 + qq) + v0 * Math.sqrt(r * y0 + s)
        return close(left, right) && Number.isInteger(C)
      },
    }
  }
}

/** p. 84, ex. 10 a) */
export function perfectSquareModulus(rng: Rng): Made {
  const s = int(rng, 4, 10)
  const M = s * s
  const N = int(rng, 3, Math.floor(M / 2))
  return {
    text: `Dacă $0 < x < 2y < ${N}$, arătați că numărul $a = \\sqrt{(x - 2y)^2} + \\sqrt{(x + 2y - ${M})^2} + \\sqrt{4x^2}$ este pătrat perfect.`,
    solution: lines(
      `Folosim $\\sqrt{u^2} = |u|$: $a = |x - 2y| + |x + 2y - ${M}| + 2|x|$.`,
      `Din $x < 2y$ rezultă $x - 2y < 0$, deci $|x - 2y| = 2y - x$. Din $x < 2y < ${N}$ rezultă $x + 2y < ${2 * N} \\leq ${M}$, deci $x + 2y - ${M} < 0$ și $|x + 2y - ${M}| = ${M} - x - 2y$. Cum $x > 0$, $2|x| = 2x$.`,
      show(`a = (2y - x) + (${M} - x - 2y) + 2x = ${M} = ${s}^2`),
      `Deci $a$ este pătrat perfect.`,
    ),
    verify: () => {
      const r = seeded(N * 31 + s)
      for (let i = 0; i < 300; i++) {
        const y = (r() * N) / 2
        const x = r() * 2 * y
        if (!(x > 1e-6 && x < 2 * y && 2 * y < N)) continue
        const a = Math.sqrt((x - 2 * y) ** 2) + Math.sqrt((x + 2 * y - M) ** 2) + Math.sqrt(4 * x * x)
        if (!close(a, M)) return false
      }
      // the strict inequalities of the text must keep x + 2y below M, or the signs in the solution are wrong
      return isSq(M) && 2 * N <= M
    },
  }
}

// ───────────────────────────── the self-assessment tests ─────────────────────────────

/** p. 19, test 1, II.2 */
export function geometricRoot(rng: Rng): Made {
  const k = int(rng, 3, 9)
  const [x, m] = [int(rng, 2, 8), int(rng, 2, 40)]
  const n = 4 * m * x - 1
  return {
    text: `Numărul natural $x$ care verifică egalitatea $\\sqrt{1 \\cdot ${k} + ${k - 1} \\cdot ${k} + ${k - 1} \\cdot ${k}^2 + ${k - 1} \\cdot ${k}^3 + \\ldots + ${k - 1} \\cdot ${k}^{${n}}} = ${k * k}^{${m}x}$ este...`,
    solution: lines(
      `Sub radical: $S = ${k} + ${k - 1}\\left(${k} + ${k}^2 + \\ldots + ${k}^{${n}}\\right)$. Cum $(${k} - 1)\\left(${k} + ${k}^2 + \\ldots + ${k}^{${n}}\\right) = ${k}^{${n + 1}} - ${k}$ (termenii se reduc în lanț), obținem:`,
      show(`S = ${k} + ${k}^{${n + 1}} - ${k} = ${k}^{${n + 1}}`),
      `Atunci $\\sqrt{S} = ${k}^{${(n + 1) / 2}}$, iar $${k * k}^{${m}x} = ${k}^{${2 * m}x}$.`,
      `Din $${k}^{${(n + 1) / 2}} = ${k}^{${2 * m}x}$ rezultă $${2 * m}x = ${(n + 1) / 2}$, deci $x = ${x}$.`,
    ),
    verify: () => {
      const K = BigInt(k)
      let S = K
      let pw = 1n
      for (let j = 1; j <= n; j++) {
        pw *= K
        S += (K - 1n) * pw
      }
      const root = bsqrt(S)
      if (root * root !== S) return false
      for (let xx = 0; xx <= 60; xx++) if (root === (K * K) ** BigInt(m * xx)) return xx === x
      return false
    },
  }
}

/** p. 19, test 1, II.4 */
export function splitTelescoping(rng: Rng): Made {
  const u = pick(rng, [5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29])
  const m = (3 * u + 1) / 2
  const M = 3 * u + 2
  const K = u * (u + 1)
  return {
    text: `Valoarea numărului $x = \\sqrt{${u} \\cdot ${u + 1}\\left[\\left(\\dfrac{1}{1 \\cdot 2} + \\dfrac{1}{2 \\cdot 3} + \\dfrac{1}{3 \\cdot 4} + \\ldots + \\dfrac{1}{${m} \\cdot ${m + 1}}\\right) - \\left(\\dfrac{1}{${m + 1} \\cdot ${m + 2}} + \\dfrac{1}{${m + 2} \\cdot ${m + 3}} + \\dfrac{1}{${m + 3} \\cdot ${m + 4}} + \\ldots + \\dfrac{1}{${M} \\cdot ${M + 1}}\\right)\\right]}$ este...`,
    solution: lines(
      'Folosim $\\frac{1}{k(k + 1)} = \\frac{1}{k} - \\frac{1}{k + 1}$; termenii din interiorul fiecărei sume se reduc în lanț:',
      show(`\\frac{1}{1 \\cdot 2} + \\ldots + \\frac{1}{${m} \\cdot ${m + 1}} = 1 - \\frac{1}{${m + 1}} = \\frac{${m}}{${m + 1}}`),
      show(`\\frac{1}{${m + 1} \\cdot ${m + 2}} + \\ldots + \\frac{1}{${M} \\cdot ${M + 1}} = \\frac{1}{${m + 1}} - \\frac{1}{${M + 1}}`),
      show(`d =\\frac{${m}}{${m + 1}} - \\frac{1}{${m + 1}} + \\frac{1}{${M + 1}} = \\frac{${m - 1}}{${m + 1}} + \\frac{1}{${M + 1}} = \\frac{${2 * m - 2} + 1}{${2 * m + 2}} = \\frac{${3 * u}}{${3 * u + 3}} = \\frac{${u}}{${u + 1}}`),
      show(`x = \\sqrt{${u} \\cdot ${u + 1} \\cdot \\frac{${u}}{${u + 1}}} = \\sqrt{${u * u}} = ${u}`),
    ),
    verify: () => {
      let first: BQ = [0n, 1n]
      for (let k = 1; k <= m; k++) first = bAdd(first, [1n, BigInt(k * (k + 1))])
      let second: BQ = [0n, 1n]
      for (let k = m + 1; k <= M; k++) second = bAdd(second, [1n, BigInt(k * (k + 1))])
      const diff = bAdd(first, [-second[0], second[1]])
      const num = BigInt(K) * diff[0]
      const den = diff[1]
      if (num % den !== 0n) return false
      const val = num / den
      return val === BigInt(u * u) && bsqrt(val) === BigInt(u)
    },
  }
}

/** p. 27, test 2, I.4 */
export function periodicRatioSum(rng: Rng): Made {
  const k = int(rng, 2, 9)
  const d0 = int(rng, 1, 3)
  const d1 = int(rng, d0 + 4, 8)
  const term = (d: number) => `\\sqrt{\\dfrac{${9 * k + d}}{${k}{,}(${d})}}`
  const count = d1 - d0 + 1
  return {
    text: `Valoarea numărului $a = ${term(d0)} + ${term(d0 + 1)} + ${term(d0 + 2)} + \\ldots + ${term(d1)}$ este...`,
    solution: lines(
      `Transformăm fiecare fracție periodică: $${k}{,}(d) = ${k} + \\frac{d}{9} = \\frac{${9 * k} + d}{9}$. Prin urmare:`,
      show(`\\frac{${9 * k} + d}{${k}{,}(d)} = \\left(${9 * k} + d\\right) : \\frac{${9 * k} + d}{9} = 9`),
      `Fiecare termen este $\\sqrt{9} = 3$. Suma are $${d1} - ${d0} + 1 = ${count}$ termeni (pentru $d = ${d0}, ${d0 + 1}, \\ldots, ${d1}$), deci $a = ${count} \\cdot 3 = ${3 * count}$.`,
    ),
    verify: () => {
      let total = 0
      for (let d = d0; d <= d1; d++) {
        const ratio = qDiv(q(9 * k + d), q(9 * k + d, 9))
        if (!qEq(ratio, q(9))) return false
        total += Math.sqrt(qVal(ratio))
      }
      return total === 3 * count
    },
  }
}

/** p. 27, test 2, II.1 */
export function periodicThree(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 1, 8)
    const r = int(rng, 2, 14)
    if ((9 * r * r) % a !== 0) continue
    const N = (9 * r * r) / a
    if (N > 600) continue
    const terms = [q(N * a, 9), qMul(q(10 * N), q(a, 90)), qMul(q(100 * N), q(a, 900))]
    return {
      text: `Valoarea numărului $n = \\sqrt{${N} \\cdot 0{,}(${a})} + \\sqrt{${10 * N} \\cdot 0{,}0(${a})} + \\sqrt{${100 * N} \\cdot 0{,}00(${a})}$ este...`,
      solution: lines(
        `Scriem fracțiile periodice: $0{,}(${a}) = \\frac{${a}}{9}$, $0{,}0(${a}) = \\frac{${a}}{90}$, $0{,}00(${a}) = \\frac{${a}}{900}$.`,
        show(`${N} \\cdot \\frac{${a}}{9} = ${10 * N} \\cdot \\frac{${a}}{90} = ${100 * N} \\cdot \\frac{${a}}{900} = ${r * r} = ${r}^2`),
        `Fiecare radical este deci $${r}$ și $n = 3 \\cdot ${r} = ${3 * r}$.`,
      ),
      verify: () => terms.every((t) => t[1] === 1 && t[0] === r * r) && 3 * r === 3 * Math.sqrt(r * r),
    }
  }
}

/** p. 27, test 2, I.3 */
export function modulusNegative(rng: Rng): Made {
  for (;;) {
    const qq = int(rng, 1, 4)
    const s = qq + 1
    const [p, r] = [int(rng, 1, 9), int(rng, 1, 9)]
    if (p === r) continue
    const qa = qq === 1 ? '' : String(qq)
    return {
      text: `Valoarea numărului $x = \\sqrt{a^2} + \\sqrt{(${p} - ${qa}a)^2} - \\sqrt{(${r} - ${s}a)^2}$, pentru $a < 0$, este...`,
      solution: lines(
        `Folosim $\\sqrt{u^2} = |u|$. Pentru $a < 0$: $|a| = -a$, $${p} - ${qa}a > 0$ deci $|${p} - ${qa}a| = ${p} - ${qa}a$, și $${r} - ${s}a > 0$ deci $|${r} - ${s}a| = ${r} - ${s}a$.`,
        show(`x = -a + (${p} - ${qa}a) - (${r} - ${s}a) = ${p - r} + a(-1 - ${qq} + ${s}) = ${p - r}`),
      ),
      verify: () => [-0.5, -1, -3.7, -20].every((a) => close(Math.sqrt(a * a) + Math.sqrt((p - qq * a) ** 2) - Math.sqrt((r - s * a) ** 2), p - r)),
    }
  }
}

/** p. 27, test 2, III.1 */
export function oddSumPower(rng: Rng): Made {
  const M = int(rng, 10, 150)
  return {
    text: `Arătați că numărul $A = \\sqrt{\\left(${2 * M} - \\dfrac{${M}}{\\sqrt{1 + 3 + 5 + 7 + \\ldots + ${2 * M - 1}}}\\right)^{${2 * M - 1}} : ${2 * M - 1}}$ este natural.`,
    solution: lines(
      `Suma primelor $${M}$ numere impare este $${M}^2$: $1 + 3 + 5 + \\ldots + ${2 * M - 1} = ${M}^2$, deci radicalul din numitor este $${M}$ și $\\frac{${M}}{${M}} = 1$.`,
      show(`A = \\sqrt{(${2 * M} - 1)^{${2 * M - 1}} : ${2 * M - 1}} = \\sqrt{${2 * M - 1}^{${2 * M - 1}} : ${2 * M - 1}} = \\sqrt{${2 * M - 1}^{${2 * M - 2}}}`),
      `Exponentul $${2 * M - 2}$ este par, deci $A = ${2 * M - 1}^{${M - 1}}$, număr natural.`,
    ),
    verify: () => {
      let T = 0
      for (let k = 1; k <= M; k++) T += 2 * k - 1
      const root = Math.round(Math.sqrt(T))
      if (root * root !== T || root !== M) return false
      const base = BigInt(2 * M - 1)
      const B = base ** BigInt(2 * M - 1) / base
      const r = bsqrt(B)
      return r * r === B && r === base ** BigInt(M - 1)
    },
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-i-square-roots', label: 'Radicali: probleme pentru performanță și teste (Mate 2000+)', topic: 'Algebră', joins: 'vii-square-roots',
    forms: {
      1: [],
      2: [periodicRatioSum, periodicThree, modulusNegative],
      3: [geometricRoot, splitTelescoping, oddSumPower, minAbsDifference],
    },
  },
  {
    id: 'vii-m2000-i-irrational', label: 'Numere iraționale: probleme pentru performanță (Mate 2000+)', topic: 'Algebră', joins: 'vii-irrational',
    forms: {
      1: [],
      2: [],
      3: [pairsAbs, proportionalSystem, integerEquation, digitsOfSum, integerTriples, digitsRational, cyclicPeriodic],
    },
  },
  {
    id: 'vii-m2000-i-add-sub', label: 'Sume de radicali: probleme pentru performanță (Mate 2000+)', topic: 'Algebră', joins: 'vii-real-add-sub',
    forms: {
      1: [],
      2: [],
      3: [integerPartRatio, sumPowersSquare, conjugateRoots, sumOfSquaresEquation],
    },
  },
  {
    id: 'vii-m2000-i-rationalize', label: 'Raționalizare: probleme pentru performanță (Mate 2000+)', topic: 'Algebră', joins: 'vii-rationalize',
    forms: {
      1: [],
      2: [],
      3: [integerSetRoots, rationalFractions, integerFractionRoots, integerFractionRoots2, equationConjugate],
    },
  },
  {
    id: 'vii-m2000-i-abs', label: 'Modulul: probleme pentru performanță (Mate 2000+)', topic: 'Algebră', joins: 'vii-abs-order',
    forms: {
      1: [],
      2: [],
      3: [perfectSquareModulus, inequalityIntegers],
    },
  },
]

export type { Form }
