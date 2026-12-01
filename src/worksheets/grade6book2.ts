// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), chapter 2 "Divizibilitate", photographed by the user on
// 28 November 2026 (`clasa6\Mate2000+ Consolidare (Paralela 45)\Partea I\Algebra\2 Divizibilitate`): lessons 2.1–2.5 (pp. 36–52)
// and the tests of the chapter (pp. 54–58). Levels by the stars of the sections (* = 1, ** = 2, *** and **** = 3); the
// tests go by their content. Two kinds: `vi-divisibility` is new (primes, divisors, the properties of divisibility),
// registered on its own for grade VI; the g.c.d. and l.c.m. forms join `vi-gcd-lcm` (grade6.ts), after its nine.
// Every form names its page and exercise. Skipped: the proofs with pigeonholes and parities (p. 45, ex. 29; p. 50,
// ex. 35; p. 51, ex. 15), the olympiad-like problems (p. 39, ex. 61–63; p. 42, ex. 26–28; p. 45, ex. 30; p. 52, ex. 45–47).
import type { Made } from './generators'
import { gcd, int, pick, shuffle, type Rng } from './tex'

type Form = (rng: Rng) => Made
export interface GradeKind {
  id: string
  /** Romanian, shown in the interface (ignored when joining) */
  label: string
  topic: 'Algebră' | 'Geometrie'
  /** an existing kind the forms are appended to */
  joins?: string
  /** level 1 easy, 2 medium, 3 hard */
  forms: Record<1 | 2 | 3, Form[]>
}

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const show = (tex: string) => `$$${tex}$$`
const range = (lo: number, hi: number) => (hi < lo ? [] : Array.from({ length: hi - lo + 1 }, (_, i) => lo + i))
const ord = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b)
const set = (xs: (number | string)[]) => (xs.length ? `\\{${xs.join(', ')}\\}` : '\\varnothing')
const N = '\\mathbb{N}'
const divisors = (n: number) => range(1, n).filter((d) => n % d === 0)
const D = (n: number) => `D_{${n}}`
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b
const lcmAll = (xs: number[]) => xs.reduce(lcm)
const gcdAll = (xs: number[]) => xs.reduce(gcd)
const isPrime = (n: number) => n > 1 && range(2, Math.floor(Math.sqrt(n))).every((d) => n % d !== 0)
const primesTo = (n: number) => range(2, n).filter(isPrime)
const spf = (n: number) => range(2, n).find((d) => n % d === 0)!
const coef = (k: number) => (k === 1 ? '' : String(k))
const L = 'abcdefgh'
const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0)

/** The prime factors of n with their exponents. */
function factorize(n: number): [number, number][] {
  const out: [number, number][] = []
  for (let p = 2; p * p <= n; p++) {
    let e = 0
    while (n % p === 0) {
      n /= p
      e++
    }
    if (e) out.push([p, e])
  }
  if (n > 1) out.push([n, 1])
  return out
}
const pw = (p: number, e: number) => (e === 1 ? `${p}` : `${p}^{${e}}`)
const factTex = (n: number) => factorize(n).map(([p, e]) => pw(p, e)).join(' \\cdot ')
const countDiv = (n: number) => factorize(n).reduce((s, [, e]) => s * (e + 1), 1)
/** A product of powers from a map prime → exponent. */
const expTex = (m: Record<number, number>) =>
  Object.entries(m).filter(([, e]) => e > 0).map(([p, e]) => pw(Number(p), e)).join(' \\cdot ')
const expVal = (m: Record<number, number>) => Object.entries(m).reduce((s, [p, e]) => s * Number(p) ** e, 1)

/** How a number written with digits is tested for divisibility. */
const RULE: Record<number, string> = {
  2: 'se divide cu $2$ dacă ultima cifră este pară',
  3: 'se divide cu $3$ dacă suma cifrelor se divide cu $3$',
  4: 'se divide cu $4$ dacă numărul format din ultimele două cifre se divide cu $4$',
  5: 'se divide cu $5$ dacă ultima cifră este $0$ sau $5$',
  9: 'se divide cu $9$ dacă suma cifrelor se divide cu $9$',
  10: 'se divide cu $10$ dacă ultima cifră este $0$',
}
/** A divisor written as a product of two numbers prime to each other, each with its test. */
const SPLIT: Record<number, [number, number]> = { 6: [2, 3], 12: [4, 3], 15: [3, 5], 18: [2, 9], 36: [4, 9], 45: [5, 9], 20: [4, 5], 30: [10, 3] }
const ruleFor = (d: number) =>
  SPLIT[d]
    ? `$${d} = ${SPLIT[d][0]} \\cdot ${SPLIT[d][1]}$ și $(${SPLIT[d][0]}, ${SPLIT[d][1]}) = 1$, deci numărul trebuie să se dividă și cu $${SPLIT[d][0]}$, și cu $${SPLIT[d][1]}$: ${RULE[SPLIT[d][0]]}, iar ${RULE[SPLIT[d][1]]}.`
    : `Un număr ${RULE[d]}.`

/** A number written with digits and letters, e.g. ['1', 'x', '2', 'y'], with its value for given letters. */
type Tpl = string[]
const tplTex = (t: Tpl) => `\\overline{${t.join('')}}`
const tplVal = (t: Tpl, v: Record<string, number>) => Number(t.map((c) => (c in v ? v[c] : c)).join(''))
/** Digits and letters at random places; a letter in front is never 0 (checked when trying the digits). */
function makeTpl(rng: Rng, len: number, letters: string[]): Tpl {
  const pos = shuffle(rng, range(0, len - 1)).slice(0, letters.length)
  return range(0, len - 1).map((i) => {
    const k = pos.indexOf(i)
    return k >= 0 ? letters[k] : String(int(rng, i === 0 ? 1 : 0, 9))
  })
}
/** Every way of giving digits to the letters (no leading zero), with the values that pass `ok`. */
function tplSolve(t: Tpl, letters: string[], ok: (v: number, d: Record<string, number>) => boolean) {
  const out: number[] = []
  const go = (i: number, d: Record<string, number>) => {
    if (i === letters.length) {
      const v = tplVal(t, d)
      if (ok(v, d)) out.push(v)
      return
    }
    for (const x of range(t[0] === letters[i] ? 1 : 0, 9)) go(i + 1, { ...d, [letters[i]]: x })
  }
  go(0, {})
  return ord(out)
}

type Claim = { tex: string; ok: boolean; why: string }
const verdicts = (cs: Claim[]) => cs.map((c, i) => `${L[i]}) ${c.ok ? 'Adevărată' : 'Falsă'}: ${c.why}.`)

// ================= vi-divisibility, level 1 =================

/** The primes and the composites in twenty consecutive numbers (p. 36, ex. 2). */
export function divPrimesInRange(rng: Rng): Made {
  const a = int(rng, 100, 480)
  const M = range(a, a + 19)
  const P = M.filter(isPrime)
  const C = M.filter((x) => !isPrime(x))
  const pm = primesTo(Math.floor(Math.sqrt(a + 19))).pop()!
  return {
    text: `Se consideră mulțimea de numere $M = \\{${a}, ${a + 1}, \\ldots, ${a + 19}\\}$. Aflați: a) mulțimea $A$ a numerelor prime din $M$; b) mulțimea $B$ a numerelor compuse din $M$.`,
    solution: lines(
      `Un număr compus are un divizor prim $p$ cu $p \\cdot p$ cel mult egal cu numărul. Aici ajunge să încercăm numerele prime până la $${pm}$, pentru că următorul număr prim, $${primesTo(200).find((p) => p > pm)}$, are pătratul $${primesTo(200).find((p) => p > pm)! ** 2} > ${a + 19}$.`,
      `Numerele compuse, cu câte un divizor: ${C.map((x) => `$${x} = ${spf(x)} \\cdot ${x / spf(x)}$`).join(', ')}.`,
      `a) $A = ${set(P)}$`,
      `b) $B$ are celelalte $${C.length}$ numere din $M$, scrise mai sus.`,
    ),
    verify: () => P.length + C.length === 20 && P.every((p) => divisors(p).length === 2),
  }
}

/** Is it prime? Four numbers (p. 36, ex. 3, 5). */
let pools: { primes: number[]; semi: number[]; small: number[] } | null = null
export function divIsPrime(rng: Rng): Made {
  pools ??= {
    primes: primesTo(2000).filter((p) => p >= 37),
    semi: range(49, 2000).filter((n) => !isPrime(n) && spf(n) >= 7),
    small: range(37, 2000).filter((n) => !isPrime(n) && n % 2 !== 0 && n % 5 !== 0),
  }
  const { primes, semi, small } = pools
  const s1 = pick(rng, semi)
  let s2 = pick(rng, small)
  while (s2 === s1) s2 = pick(rng, small)
  const ns = shuffle(rng, [...shuffle(rng, primes).slice(0, 2), s1, s2])
  const why = (n: number) => {
    if (!isPrime(n)) return `$${n} = ${spf(n)} \\cdot ${n / spf(n)}$, deci este compus.`
    const ps = primesTo(Math.floor(Math.sqrt(n)))
    const list = ps.length <= 4 ? ps.join(', ') : `2, 3, 5, \\ldots, ${ps[ps.length - 1]}`
    const next = primesTo(200).find((p) => p * p > n)!
    return `nu se divide cu niciunul dintre numerele prime $${list}$, iar următorul număr prim, $${next}$, are $${next}^2 > ${n}$; deci este prim.`
  }
  return {
    text: `Stabiliți dacă numerele următoare sunt prime: $${ns.join('$, $')}$.`,
    solution: lines(
      'Dacă un număr nu are divizori primi $p$ cu $p \\cdot p$ mai mic sau egal cu el, atunci este prim.',
      ...ns.map((n, i) => `${L[i]}) $${n}$: ${why(n)}`),
    ),
    verify: () => ns.filter(isPrime).length === 2 && new Set(ns).size === 4,
  }
}

/** The prime divisors of three numbers (p. 36, ex. 4). */
export function divPrimeDivisors(rng: Rng): Made {
  const ns = shuffle(rng, range(30, 400).filter((n) => factorize(n).length >= 2)).slice(0, 3)
  return {
    text: `Scrieți mulțimea divizorilor primi ai fiecăruia dintre numerele: $${ns.join('$, $')}$.`,
    solution: lines(
      'Descompunem în factori primi; divizorii primi sunt factorii care apar:',
      ...ns.map((n) => show(`${n} = ${factTex(n)}, \\quad \\text{divizorii primi: } ${set(factorize(n).map(([p]) => p))}`)),
    ),
    verify: () => ns.every((n) => factorize(n).every(([p]) => isPrime(p) && n % p === 0)),
  }
}

/** An even and an odd number as sums of two primes, every way (p. 36, ex. 7). */
export function divGoldbach(rng: Rng): Made {
  const n = 2 * int(rng, 10, 50)
  const m = 2 * int(rng, 7, 49) + 1
  const pairs = primesTo(n / 2).filter((p) => isPrime(n - p))
  const okM = isPrime(m - 2)
  return {
    text: `Scrieți fiecare număr ca sumă de două numere prime, în toate modurile posibile: a) $${n}$; b) $${m}$.`,
    solution: lines(
      `a) Încercăm numerele prime până la $${n / 2}$:`,
      show(pairs.map((p) => `${n} = ${p} + ${n - p}`).join(',\\quad ')),
      `b) Suma a două numere impare este pară, deci unul dintre termeni este numărul prim par $2$. ${
        okM ? `$${m} = 2 + ${m - 2}$, iar $${m - 2}$ este prim: acesta este singurul mod.` : `Dar $${m} - 2 = ${m - 2} = ${spf(m - 2)} \\cdot ${(m - 2) / spf(m - 2)}$ nu este prim, deci $${m}$ nu se poate scrie așa.`
      }`,
    ),
    verify: () => pairs.length > 0 && pairs.every((p) => isPrime(p) && isPrime(n - p)) && okM === isPrime(m - 2),
  }
}

/** Products and quotients of numbers given as products of primes (p. 37, ex. 12). */
export function divFactorProducts(rng: Rng): Made {
  const A = { 2: int(rng, 2, 4), 3: int(rng, 2, 5), 7: int(rng, 1, 2), 11: 0 }
  const B = { 2: int(rng, 1, A[2]), 3: int(rng, 1, A[3]), 7: int(rng, 0, A[7]), 11: 0 }
  const C = { 2: int(rng, 1, 3), 3: 1, 7: int(rng, 0, 1), 11: 1 }
  const op = (x: Record<number, number>, y: Record<number, number>, s: 1 | -1) =>
    Object.fromEntries([2, 3, 7, 11].map((p) => [p, x[p] + s * y[p]])) as Record<number, number>
  const items: [string, Record<number, number>][] = [
    ['A \\cdot B', op(A, B, 1)],
    ['A \\cdot C', op(A, C, 1)],
    ['B \\cdot C', op(B, C, 1)],
    ['A : B', op(A, B, -1)],
  ]
  return {
    text: `Fie $A = ${expTex(A)}$, $B = ${expTex(B)}$ și $C = ${expTex(C)}$. Scrieți descompunerea în factori primi pentru numerele: ${items.map(([t], i) => `${L[i]}) $${t}$`).join('; ')}.`,
    solution: lines(
      'La înmulțire, exponenții aceluiași factor prim se adună; la împărțire se scad.',
      ...items.map(([t, m], i) => `${L[i]}) ${show(`${t} = ${expTex(m) || '1'}`)}`),
    ),
    verify: () => expVal(items[0][1]) === expVal(A) * expVal(B) && expVal(items[3][1]) * expVal(B) === expVal(A),
  }
}

/** Factorize and count the divisors of four numbers (p. 37, ex. 13–14). */
export function divCountDivisors(rng: Rng): Made {
  const ns = shuffle(rng, range(12, 2000).filter((n) => countDiv(n) >= 6)).slice(0, 4)
  const small = Math.min(...ns)
  return {
    text: `Descompuneți în factori primi și aflați numărul divizorilor numerelor: $${ns.join('$, $')}$. Scrieți apoi mulțimea divizorilor celui mai mic dintre ele.`,
    solution: lines(
      'Dacă $n = a^x \\cdot b^y \\cdot \\ldots$ (cu $a, b, \\ldots$ prime), numărul divizorilor lui $n$ este $(x + 1)(y + 1) \\cdot \\ldots$',
      ...ns.map((n) => show(`${n} = ${factTex(n)}: \\quad ${factorize(n).map(([, e]) => `(${e} + 1)`).join(' \\cdot ')} = ${countDiv(n)} \\text{ divizori}`)),
      show(`${D(small)} = ${set(divisors(small))}`),
    ),
    verify: () => ns.every((n) => divisors(n).length === countDiv(n)),
  }
}

/** Is a sum, a difference or a product divisible by n, without working it out (p. 47, ex. 2–3). */
export function divNoCompute(rng: Rng): Made {
  const items = shuffle(rng, range(0, 4)).slice(0, 4).map((t) => {
    const n = t === 4 ? pick(rng, [2, 3, 5]) : pick(rng, [2, 3, 4, 5, 9, 10])
    const k = () => n * int(rng, 20, 900)
    const notK = () => n * int(rng, 20, 900) + int(rng, 1, n - 1)
    if (t === 0) {
      const [a, b] = [k(), k()]
      return { tex: `S = ${a} + ${b}`, val: a + b, n, ok: true, why: `$${n} \\mid ${a}$ și $${n} \\mid ${b}$, deci $${n}$ divide și suma` }
    }
    if (t === 1) {
      const [a, b] = [k(), notK()]
      return { tex: `S = ${a} + ${b}`, val: a + b, n, ok: false, why: `$${n} \\mid ${a}$, dar $${n} \\nmid ${b}$, deci $${n}$ nu divide suma` }
    }
    if (t === 2) {
      const [a, b] = ord([k(), k()]).reverse()
      return { tex: `S = ${a} - ${b}`, val: a - b, n, ok: true, why: `$${n} \\mid ${a}$ și $${n} \\mid ${b}$, deci $${n}$ divide și diferența` }
    }
    if (t === 3) {
      const [a, b] = shuffle(rng, [k(), int(rng, 11, 99)])
      const f = a % n === 0 ? a : b
      return { tex: `P = ${a} \\cdot ${b}`, val: a * b, n, ok: true, why: `$${n} \\mid ${f}$, deci $${n}$ divide produsul` }
    }
    const [a, b] = [notK(), notK()]
    return { tex: `P = ${a} \\cdot ${b}`, val: a * b, n, ok: false, why: `$${n}$ este prim și nu divide niciun factor, deci nu divide produsul` }
  })
  return {
    text: `Fără a efectua calculele, stabiliți dacă numărul este divizibil cu $n$: ${items.map((it, i) => `${L[i]}) $${it.tex}$, $n = ${it.n}$`).join('; ')}.`,
    solution: lines(...items.map((it, i) => `${L[i]}) ${it.ok ? 'Da' : 'Nu'}: ${it.why}.`)),
    verify: () => items.every((it) => (it.val % it.n === 0) === it.ok),
  }
}

/** True or false: statements about divisibility, with counterexamples (p. 47, ex. 4; p. 48, ex. 6). */
export function divStatements(rng: Rng): Made {
  const pool: (() => Claim)[] = [
    () => {
      const d = int(rng, 2, 9)
      const m = d * int(rng, 2, 5)
      return { tex: `Dacă un număr este divizibil cu $${m}$, atunci este divizibil și cu $${d}$.`, ok: true, why: `$${m} = ${d} \\cdot ${m / d}$, deci orice multiplu al lui $${m}$ este multiplu al lui $${d}$` }
    },
    () => {
      const d = int(rng, 2, 9)
      const m = d * int(rng, 2, 5)
      return { tex: `Dacă un număr este divizibil cu $${d}$, atunci este divizibil și cu $${m}$.`, ok: false, why: `de exemplu, $${d}$ se divide cu $${d}$, dar nu cu $${m}$` }
    },
    () => {
      const a = int(rng, 6, 20)
      const b = rng() < 0.5 ? a * int(rng, 2, 5) : a * int(rng, 2, 5) + int(rng, 1, a - 1)
      const ok = b % a === 0
      return {
        tex: `Orice divizor al numărului $${a}$ este și un divizor al numărului $${b}$.`,
        ok,
        why: ok ? `$${a} \\mid ${b}$, deci orice divizor al lui $${a}$ divide și pe $${b}$` : `$${a}$ este divizor al lui $${a}$, dar $${a} \\nmid ${b}$`,
      }
    },
    () => {
      const [p, q] = shuffle(rng, [2, 3, 5, 7]).slice(0, 2)
      return { tex: `Dacă un număr este divizibil cu $${p}$ și alt număr este divizibil cu $${q}$, atunci produsul lor este divizibil cu $${p * q}$.`, ok: true, why: `numerele sunt $${p}a$ și $${q}b$, iar produsul lor este $${p * q}ab$` }
    },
    () => {
      const [p, q] = shuffle(rng, [2, 3, 5, 7]).slice(0, 2)
      return { tex: `Dacă un număr este divizibil cu $${p}$ și alt număr este divizibil cu $${q}$, atunci suma lor este divizibilă cu $${p + q}$.`, ok: false, why: `de exemplu, $${p} + ${2 * q} = ${p + 2 * q}$ nu se divide cu $${p + q}$` }
    },
    () => {
      const [p, q] = pick(rng, [[2, 4], [4, 6], [6, 9], [2, 6], [3, 9], [6, 8]])
      return { tex: `Dacă $${p} \\mid a$ și $${q} \\mid a$, atunci $${p * q} \\mid a$, unde $a \\in ${N}$.`, ok: false, why: `pentru $a = ${lcm(p, q)}$: $${p} \\mid ${lcm(p, q)}$, $${q} \\mid ${lcm(p, q)}$, dar $${p * q} \\nmid ${lcm(p, q)}$` }
    },
  ]
  const cs = shuffle(rng, pool).slice(0, 4).map((f) => f())
  return {
    text: lines('Stabiliți dacă următoarele enunțuri sunt adevărate și justificați de fiecare dată răspunsul.', ...cs.map((c, i) => `${L[i]}) ${c.tex}`)),
    solution: lines(...verdicts(cs)),
    verify: () => cs.every((c) => typeof c.ok === 'boolean'),
  }
}

/** x < m with d | (c + x) (p. 48, ex. 5). */
export function divFindXSmall(rng: Rng): Made {
  const d = int(rng, 3, 9)
  const c = int(rng, 10, 40)
  const m = int(rng, 2 * d, 30)
  const xs = range(0, m - 1).filter((x) => (c + x) % d === 0)
  return {
    text: `Determinați $x \\in ${N}$, $x < ${m}$, astfel încât $${d} \\mid (${c} + x)$.`,
    solution: lines(
      `$${c} + x$ ia valori de la $${c}$ la $${c + m - 1}$; multiplii lui $${d}$ dintre acestea sunt $${xs.map((x) => c + x).join(', ')}$.`,
      `Deci $x \\in ${set(xs)}$.`,
    ),
    verify: () => xs.length > 0 && xs.every((x) => (c + x) % d === 0),
  }
}

/** The digit x for which three numbers are divisible by d (p. 50, ex. 12–13). */
export function divDigitCriteria(rng: Rng): Made {
  const d = pick(rng, [2, 3, 4, 5, 9])
  const ts: Tpl[] = []
  // most of the numbers have an answer; a number with no digit x at all, at most once
  while (ts.length < 3) {
    const t = makeTpl(rng, int(rng, 3, 4), ['x'])
    const n = range(t[0] === 'x' ? 1 : 0, 9).filter((x) => tplVal(t, { x }) % d === 0).length
    if (n > 0 || !ts.some((u) => !range(0, 9).some((x) => tplVal(u, { x }) % d === 0))) ts.push(t)
  }
  const vals = ts.map((t) => range(t[0] === 'x' ? 1 : 0, 9).filter((x) => tplVal(t, { x }) % d === 0))
  return {
    text: `Determinați cifra $x$ astfel încât numerele de forma ${ts.map((t, i) => `${L[i]}) $${tplTex(t)}$`).join('; ')} să fie divizibile cu $${d}$.`,
    solution: lines(`Un număr ${RULE[d]}.`, ...vals.map((v, i) => `${L[i]}) ${v.length ? `$x \\in ${set(v)}$` : 'nu există nicio cifră potrivită'}.`)),
    verify: () => vals.every((v, i) => v.every((x) => tplVal(ts[i], { x }) % d === 0)),
  }
}

/** Subsets of M by "divides" and "is divided by" (p. 50, ex. 1). */
export function divSubsetM(rng: Rng): Made {
  const [m1, m2] = shuffle(rng, [12, 15, 18, 20, 24, 30, 36]).slice(0, 2)
  const [p, q] = shuffle(rng, [2, 3, 5]).slice(0, 2)
  const M = ord(shuffle(rng, ord([...divisors(m1), ...divisors(m2), ...range(1, 30)])).slice(0, 9))
  const sets = [
    { def: `x \\mid ${m1}`, els: M.filter((x) => m1 % x === 0) },
    { def: `${p} \\mid x`, els: M.filter((x) => x % p === 0) },
    { def: `x \\mid ${m2}`, els: M.filter((x) => m2 % x === 0) },
    { def: `${q} \\mid x`, els: M.filter((x) => x % q === 0) },
  ]
  const names = 'ABCD'
  return {
    text: `Fie mulțimea $M = ${set(M)}$. Enumerați elementele mulțimilor: ${sets.map((s, i) => `$${names[i]} = \\{x \\mid x \\in M,\\ ${s.def}\\}$`).join('; ')}.`,
    solution: lines(...sets.map((s, i) => show(`${names[i]} = ${set(s.els)}`))),
    verify: () => M.length === 9 && sets[0].els.every((x) => m1 % x === 0),
  }
}

/** Natural pairs: x·y = n, x(y + c) = m, x²·y = k (p. 51, ex. 16). */
export function divProductEquations(rng: Rng): Made {
  const n = pick(rng, [12, 18, 20, 24, 25, 28, 30, 36, 40, 45, 48])
  const c = int(rng, 1, 5)
  const m = pick(rng, [12, 18, 20, 24, 30, 36].filter((v) => v > c))
  const k = pick(rng, [12, 16, 18, 24, 36, 48, 50, 72, 80])
  const pA = divisors(n).map((x) => [x, n / x])
  const pB = divisors(m).filter((x) => m / x >= c).map((x) => [x, m / x - c])
  const pC = range(1, 12).filter((x) => k % (x * x) === 0).map((x) => [x, k / (x * x)])
  const pairs = (ps: number[][]) => ps.map(([x, y]) => `(${x}, ${y})`).join(',\\ ')
  return {
    text: `Determinați numerele naturale $(x, y)$ pentru care: a) $x \\cdot y = ${n}$; b) $x(y + ${c}) = ${m}$; c) $x^2 \\cdot y = ${k}$.`,
    solution: lines(
      `a) $x$ este un divizor al lui $${n}$, iar $y = ${n} : x$:`,
      show(pairs(pA)),
      `b) $x$ este un divizor al lui $${m}$, iar $y + ${c} = ${m} : x$ trebuie să fie cel puțin $${c}$:`,
      show(pairs(pB)),
      `c) $x^2$ este un divizor al lui $${k}$ (pătratele care îl divid sunt $${pC.map(([x]) => x * x).join(', ')}$):`,
      show(pairs(pC)),
    ),
    verify: () => pB.every(([x, y]) => x * (y + c) === m) && pC.every(([x, y]) => x * x * y === k),
  }
}

// ================= vi-divisibility, level 2 =================

/** Primes x, y with x + y odd, x · y given, x − y odd (p. 37, ex. 8). */
export function divPrimeSumProduct(rng: Rng): Made {
  const s = pick(rng, range(15, 99).filter((v) => v % 2 === 1 && isPrime(v - 2)))
  const [p, q] = shuffle(rng, primesTo(40).filter((v) => v > 2)).slice(0, 2).sort((a, b) => a - b)
  const dd = pick(rng, range(5, 99).filter((v) => v % 2 === 1 && isPrime(v + 2)))
  return {
    text: `Determinați numerele prime $x$ și $y$, știind că: a) $x + y = ${s}$; b) $x \\cdot y = ${p * q}$; c) $x - y = ${dd}$.`,
    solution: lines(
      `a) Suma este impară, deci un termen este par. Singurul număr prim par este $2$: $\\{x, y\\} = \\{2, ${s - 2}\\}$ ($${s - 2}$ este prim).`,
      `b) $${p * q} = ${p} \\cdot ${q}$, cu $${p}$ și $${q}$ prime: $x = ${p}, y = ${q}$ sau $x = ${q}, y = ${p}$.`,
      `c) Diferența este impară, deci unul dintre numere este $2$; cum $x > y$, $y = 2$ și $x = ${dd + 2}$ (prim).`,
    ),
    verify: () => isPrime(s - 2) && isPrime(p) && isPrime(q) && isPrime(dd + 2),
  }
}

/** The digit x for which numbers like 13x̄, 4x3̄ are prime (p. 37, ex. 9; p. 38, ex. 40). */
export function divPrimeDigit(rng: Rng): Made {
  for (;;) {
    const ts = range(1, 3).map(() => makeTpl(rng, int(rng, 2, 3), ['x']))
    const vals = ts.map((t) => range(t[0] === 'x' ? 1 : 0, 9).filter((x) => isPrime(tplVal(t, { x }))))
    if (vals.every((v) => !v.length)) continue
    return {
      text: `Determinați cifra $x$, astfel încât numerele următoare să fie prime: ${ts.map((t, i) => `${L[i]}) $${tplTex(t)}$`).join('; ')}.`,
      solution: lines(
        'Încercăm cifrele; un număr cu ultima cifră pară (sau $5$) ori cu suma cifrelor divizibilă cu $3$ nu poate fi prim (în afară de $2$, $3$, $5$).',
        ...vals.map((v, i) => `${L[i]}) ${v.length ? `$x \\in ${set(v)}$: ${v.map((x) => `$${tplVal(ts[i], { x })}$`).join(', ')} ${v.length === 1 ? 'este prim' : 'sunt prime'}` : 'nu există nicio cifră potrivită'}.`),
      ),
      verify: () => vals.every((v, i) => v.every((x) => isPrime(tplVal(ts[i], { x })))),
    }
  }
}

/** A prime times an odd number is even: the prime is 2 (p. 37, ex. 18). */
export function divPrimeTimesOdd(rng: Rng): Made {
  const o = 2 * int(rng, 250, 2500) + 1
  return {
    text: `Produsul dintre un număr natural prim și un număr impar este $${2 * o}$. Aflați numerele.`,
    solution: lines(
      `Produsul este par, iar un număr impar nu are factorul $2$, deci numărul prim este par: el este $2$.`,
      `Numărul impar este $${2 * o} : 2 = ${o}$.`,
    ),
    verify: () => o % 2 === 1,
  }
}

/** The primes which divided by d give the quotient q (p. 37, ex. 19). */
export function divPrimesQuotient(rng: Rng): Made {
  for (;;) {
    const d = int(rng, 6, 12)
    const q = int(rng, 5, 20)
    const ps = range(d * q, d * q + d - 1).filter(isPrime)
    if (!ps.length) continue
    return {
      text: `Determinați numerele prime care, împărțite la $${d}$, dau câtul $${q}$.`,
      solution: lines(
        `Restul este mai mic decât $${d}$, deci numerele sunt între $${d} \\cdot ${q} = ${d * q}$ și $${d * q} + ${d - 1} = ${d * q + d - 1}$.`,
        `Dintre acestea, prime sunt: $${ps.join(', ')}$.`,
      ),
      verify: () => ps.every((p) => Math.floor(p / d) === q && isPrime(p)),
    }
  }
}

/** Primes a, b with c₁a + c₂b = N, c₂ even: a = 2 (p. 37, ex. 20). */
export function divPrimesLinear(rng: Rng): Made {
  const c1 = pick(rng, [3, 5, 7, 9])
  const c2 = 2 * int(rng, 1, 8)
  const b = pick(rng, primesTo(30))
  const Nn = 2 * c1 + c2 * b
  return {
    text: `Determinați numerele prime $a$ și $b$, știind că $${c1}a + ${c2}b = ${Nn}$.`,
    solution: lines(
      `$${c2}b$ și $${Nn}$ sunt pare, deci $${c1}a = ${Nn} - ${c2}b$ este par. Cum $${c1}$ este impar, $a$ este par, iar singurul număr prim par este $2$.`,
      show(`${c1} \\cdot 2 + ${c2}b = ${Nn} \\Rightarrow ${c2}b = ${Nn - 2 * c1} \\Rightarrow b = ${b}`),
      `$${b}$ este prim, deci $a = 2$ și $b = ${b}$.`,
    ),
    verify: () => isPrime(b) && c1 * 2 + c2 * b === Nn,
  }
}

/** Two consecutive numbers with product P, three with product Q (p. 37, ex. 26–27). */
export function divConsecutiveProduct(rng: Rng): Made {
  const n = int(rng, 20, 80)
  const m = int(rng, 10, 40)
  const [P, Q] = [n * (n + 1), m * (m + 1) * (m + 2)]
  return {
    text: `a) Aflați două numere consecutive al căror produs este $${P}$. b) Aflați trei numere consecutive al căror produs este $${Q}$.`,
    solution: lines(
      'Descompunem în factori primi și grupăm factorii în numere apropiate:',
      `a) ${show(`${P} = ${factTex(P)} = ${n} \\cdot ${n + 1}`)}`,
      `b) ${show(`${Q} = ${factTex(Q)} = ${m} \\cdot ${m + 1} \\cdot ${m + 2}`)}`,
    ),
    verify: () => n * (n + 1) === P && m * (m + 1) * (m + 2) === Q,
  }
}

/** How many zeros a product ends in, without multiplying (p. 38, ex. 28). */
export function divTrailingZeros(rng: Rng): Made {
  const i = int(rng, 2, 5)
  const j = int(rng, 2, 7)
  const a = 5 ** i * pick(rng, [1, 3, 7, 9, 11, 13])
  const b = 2 ** j * pick(rng, [1, 3, 7, 9, 27])
  const z = Math.min(i, j)
  return {
    text: `Fără a efectua înmulțirea, aflați în câte zerouri se termină numărul $${a} \\cdot ${b}$.`,
    solution: lines(
      'Fiecare zero de la sfârșit vine dintr-un factor $10 = 2 \\cdot 5$.',
      show(`${a} \\cdot ${b} = ${factTex(a)} \\cdot ${factTex(b)}`),
      `Factorul $5$ apare de $${i}$ ori, iar factorul $2$ de $${j}$ ori, deci se pot forma $${z}$ factori $10$: numărul se termină în $${z}$ zerouri.`,
    ),
    verify: () => {
      let v = BigInt(a) * BigInt(b)
      let c = 0
      while (v % 10n === 0n) {
        v /= 10n
        c++
      }
      return c === z
    },
  }
}

/** Two-digit primes with a given digit product or digit sum (p. 38, ex. 30). */
export function divTwoDigitPrimesDigits(rng: Rng): Made {
  const ps = range(10, 99).filter(isPrime)
  const byProd = rng() < 0.5
  const key = (p: number) => (byProd ? Math.floor(p / 10) * (p % 10) : Math.floor(p / 10) + (p % 10))
  const v = pick(rng, ord(ps.map(key)).filter((k) => k > 1))
  const sols = ps.filter((p) => key(p) === v)
  return {
    text: `Determinați numerele naturale prime de două cifre, știind că ${byProd ? 'produsul' : 'suma'} cifrelor este $${v}$.`,
    solution: lines(
      `Numerele de două cifre cu ${byProd ? 'produsul' : 'suma'} cifrelor $${v}$ sunt: $${range(10, 99).filter((x) => key(x) === v).join(', ')}$.`,
      `Dintre ele, prime sunt: $${sols.join(', ')}$.`,
    ),
    verify: () => sols.length > 0 && sols.every((p) => isPrime(p) && key(p) === v),
  }
}

/** ab̄ + bā̄ = S, or a perfect square (p. 38, ex. 34). */
export function divReversedSum(rng: Rng): Made {
  if (rng() < 0.75) {
    const t = int(rng, 3, 16)
    const S = 11 * t
    const ns = range(10, 99).filter((x) => x % 10 !== 0 && x + Number(String(x).split('').reverse().join('')) === S)
    return {
      text: `Determinați numerele naturale de forma $\\overline{ab}$ ($b \\ne 0$), știind că suma dintre număr și răsturnatul său este $${S}$.`,
      solution: lines(
        show(`\\overline{ab} + \\overline{ba} = 10a + b + 10b + a = 11(a + b) = ${S} \\Rightarrow a + b = ${t}`),
        `Numerele sunt: $${ns.join(', ')}$.`,
      ),
      verify: () => ns.length > 0 && ns.every((x) => Math.floor(x / 10) + (x % 10) === t),
    }
  }
  const ns = range(10, 99).filter((x) => x % 10 !== 0 && Math.floor(x / 10) + (x % 10) === 11)
  return {
    text: `Determinați numerele naturale de forma $\\overline{ab}$ ($b \\ne 0$), știind că suma dintre număr și răsturnatul său este pătrat perfect.`,
    solution: lines(
      show(`\\overline{ab} + \\overline{ba} = 11(a + b)`),
      'Ca $11(a + b)$ să fie pătrat perfect, $a + b$ trebuie să fie $11$ (are factorul $11$ și $a + b \\le 18$): atunci suma este $121 = 11^2$.',
      `Numerele sunt: $${ns.join(', ')}$.`,
    ),
    verify: () => ns.every((x) => isSq(x + Number(String(x).split('').reverse().join('')))),
  }
}
const isSq = (n: number) => Number.isInteger(Math.sqrt(n))

/** n with D_n ⊆ D_a, and M_b ⊇ M_n (p. 48, ex. 13–14). */
export function divDnSubset(rng: Rng): Made {
  const [a1, a2] = shuffle(rng, [6, 10, 15, 18, 20, 24, 28, 30, 36]).slice(0, 2)
  const b = int(rng, 3, 21)
  return {
    text: `Determinați valorile numărului natural $n$ care verifică relația: a) $D_n \\subseteq ${D(a1)}$; b) $D_n \\subseteq ${D(a2)}$; c) $M_{${b}} \\supseteq M_n$.`,
    solution: lines(
      `a) $n \\in D_n$, deci $n \\in ${D(a1)}$; invers, dacă $n \\mid ${a1}$, orice divizor al lui $n$ divide pe $${a1}$. Deci $n \\in ${set(divisors(a1))}$.`,
      `b) La fel, $n \\in ${D(a2)} = ${set(divisors(a2))}$.`,
      `c) $n \\in M_n$, deci $n$ este multiplu al lui $${b}$; invers, orice multiplu al lui $n$ este atunci multiplu al lui $${b}$. Deci $n \\in M_{${b}} = \\{0, ${b}, ${2 * b}, ${3 * b}, \\ldots\\}$.`,
    ),
    verify: () => divisors(a1).every((n) => divisors(n).every((d) => a1 % d === 0)),
  }
}

/** a | (cx − d) and (cx − d) | a: cx − d = a (p. 48, ex. 17). */
export function divMutual(rng: Rng): Made {
  for (;;) {
    const x = int(rng, 3, 15)
    const c = int(rng, 2, 5)
    const d = int(rng, 1, 9)
    const a = c * x - d
    if (a < 2) continue
    return {
      text: `Aflați $x \\in ${N}$, știind că $${a} \\mid (${c}x - ${d})$ și $(${c}x - ${d}) \\mid ${a}$.`,
      solution: lines(
        `Două numere naturale care se divid unul pe altul sunt egale, deci $${c}x - ${d} = ${a}$.`,
        show(`${c}x = ${a + d} \\Rightarrow x = ${x}`),
      ),
      verify: () => c * x - d === a,
    }
  }
}

/** x | (x + p), (x + a) | (x + b), x | (kx + m), (x + a) | n (p. 49, ex. 23; p. 51, ex. 17). */
export function divXDividesLinear(rng: Rng): Made {
  const p = pick(rng, [6, 8, 10, 12, 15, 18, 20])
  const a = int(rng, 1, 4)
  const b = a + pick(rng, [6, 8, 9, 10, 12])
  const k = int(rng, 2, 5)
  const m = pick(rng, [6, 9, 10, 12, 14, 15])
  const items = [
    { q: `x \\mid (x + ${p})`, s: `$x \\mid x$, deci $x$ divide diferența: $x \\mid ${p}$, adică $x \\in ${set(divisors(p))}$`, xs: divisors(p), chk: (x: number) => x > 0 && (x + p) % x === 0 },
    { q: `(x + ${a}) \\mid (x + ${b})`, s: `$(x + ${a})$ divide diferența $${b - a}$; $x + ${a} \\in ${set(divisors(b - a).filter((d) => d >= a))}$, deci $x \\in ${set(divisors(b - a).filter((d) => d >= a).map((d) => d - a))}$`, xs: divisors(b - a).filter((d) => d >= a).map((d) => d - a), chk: (x: number) => (x + b) % (x + a) === 0 },
    { q: `x \\mid (${k}x + ${m})`, s: `$x \\mid ${k}x$, deci $x \\mid ${m}$: $x \\in ${set(divisors(m))}$`, xs: divisors(m), chk: (x: number) => x > 0 && (k * x + m) % x === 0 },
  ]
  return {
    text: `Determinați valorile naturale ale lui $x$ ($x \\ne 0$ acolo unde $x$ este divizor), astfel încât: ${items.map((it, i) => `${L[i]}) $${it.q}$`).join('; ')}.`,
    solution: lines(...items.map((it, i) => `${L[i]}) ${it.s}.`)),
    verify: () => items.every((it) => ord(it.xs).join() === range(0, 200).filter(it.chk).join()),
  }
}

/** The sum of k consecutive powers of b is a multiple of d (p. 45, ex. 24; p. 50, ex. 4). */
export function divPowerSumConsec(rng: Rng): Made {
  for (;;) {
    const b = pick(rng, [2, 3, 5])
    const k = int(rng, 3, b === 2 ? 8 : 5)
    const S = sum(range(0, k - 1).map((i) => b ** i))
    const ps = factorize(S).map(([p]) => p).filter((p) => p > 2 && p !== b)
    if (!ps.length) continue
    const d = rng() < 0.5 ? S : ps[ps.length - 1]
    return {
      text: `Arătați că suma a $${k}$ puteri consecutive ale numărului $${b}$ este multiplu de $${d}$.`,
      solution: lines(
        'Fie $' + b + '^n$ prima putere. Scoatem factor comun:',
        show(`${range(0, k - 1).map((i) => `${b}^{n${i ? ` + ${i}` : ''}}`).join(' + ')} = ${b}^n(${range(0, k - 1).map((i) => (i === 0 ? '1' : i === 1 ? `${b}` : `${b}^{${i}}`)).join(' + ')}) = ${b}^n \\cdot ${S}`),
        d === S ? `deci suma este multiplu de $${S}$.` : `iar $${S} = ${d} \\cdot ${S / d}$, deci suma este multiplu de $${d}$.`,
      ),
      verify: () => S % d === 0,
    }
  }
}

/** d | (1 + 2 + … + n)? (p. 48, ex. 9; p. 49, ex. 20). */
export function divGaussSum(rng: Rng): Made {
  const n = int(rng, 20, 60)
  const d = pick(rng, [7, 11, 13, 17, 19, 23])
  const S = (n * (n + 1)) / 2
  const [u, v] = n % 2 === 0 ? [n / 2, n + 1] : [n, (n + 1) / 2]
  const ok = S % d === 0
  return {
    text: `Stabiliți, fără a efectua adunarea, dacă $${d} \\mid (1 + 2 + 3 + \\ldots + ${n})$.`,
    solution: lines(
      show(`1 + 2 + \\ldots + ${n} = ${n} \\cdot ${n + 1} : 2 = ${u} \\cdot ${v}`),
      ok
        ? `$${d}$ divide factorul $${u % d === 0 ? u : v}$, deci divide și produsul: propoziția este adevărată.`
        : `$${d}$ este prim și nu divide nici $${u}$, nici $${v}$, deci nu divide produsul: propoziția este falsă.`,
    ),
    verify: () => ok === (u % d === 0 || v % d === 0),
  }
}

// ================= vi-divisibility, level 3 =================

/** The smallest number with exactly k divisors (p. 38, ex. 48; p. 50, ex. 7). */
export function divSmallestKDivisors(rng: Rng): Made {
  const k = pick(rng, [4, 5, 6, 8, 9, 10, 12, 14, 15, 16])
  // the ways of writing k as a product of factors (e + 1), largest first: the exponents of 2, 3, 5, …
  const parts = (n: number, max: number): number[][] =>
    n === 1 ? [[]] : divisors(n).filter((f) => f > 1 && f <= max).flatMap((f) => parts(n / f, f).map((r) => [f, ...r]))
  const forms = parts(k, k).map((fs) => fs.map((f) => f - 1))
  const P = [2, 3, 5, 7]
  const vals = forms.map((es) => es.reduce((s, e, i) => s * P[i] ** e, 1))
  const best = Math.min(...vals)
  return {
    text: `Scrieți cel mai mic număr natural care are exact $${k}$ divizori.`,
    solution: lines(
      `Dacă $n = a^x \\cdot b^y \\cdot \\ldots$, numărul divizorilor este $(x + 1)(y + 1) \\cdot \\ldots = ${k}$. Scriem $${k}$ ca produs și punem exponenții cei mai mari la factorii primi cei mai mici:`,
      ...forms.map((es, i) => show(`${es.map((e) => `(${e} + 1)`).join(' \\cdot ')} = ${k}: \\quad ${es.map((e, j) => pw(P[j], e)).join(' \\cdot ')} = ${vals[i]}`)),
      `Cel mai mic este $${best}$.`,
    ),
    verify: () => range(1, best).filter((n) => countDiv(n) === k).join() === String(best),
  }
}

/** The smallest or largest two- or three-digit number with exactly 3 or 4 divisors (p. 38, ex. 49; p. 39, ex. 59; p. 54, III). */
export function divExactlyKRange(rng: Rng): Made {
  const k = pick(rng, [3, 4])
  const three = rng() < 0.5
  const big = rng() < 0.5
  const [lo, hi] = three ? [100, 999] : [10, 99]
  const all = range(lo, hi).filter((n) => countDiv(n) === k)
  const ans = big ? all[all.length - 1] : all[0]
  return {
    text: `Care este cel mai ${big ? 'mare' : 'mic'} număr de ${three ? 'trei' : 'două'} cifre care are exact ${k === 3 ? 'trei' : 'patru'} divizori?`,
    solution: lines(
      k === 3
        ? 'Un număr cu exact trei divizori este pătratul unui număr prim ($p^2$ are divizorii $1$, $p$, $p^2$).'
        : 'Un număr cu exact patru divizori este fie cubul unui număr prim ($p^3$), fie produsul a două numere prime diferite ($p \\cdot q$).',
      `Căutând ${big ? `de la $${hi}$ în jos` : `de la $${lo}$ în sus`}, primul potrivit este $${ans} = ${factTex(ans)}$.`,
    ),
    verify: () => countDiv(ans) === k && all.length > 0,
  }
}

/** abcabc̄ = abc̄ · 1001, ababab̄ = ab̄ · 10101: factors and the number of divisors (p. 38, ex. 45–47; p. 57, IV). */
export function divAbcabc(rng: Rng): Made {
  if (rng() < 0.5) {
    const ex = pick(rng, range(101, 999).filter(isPrime))
    return {
      text: `a) Descompuneți în factori primi numărul $1001$. b) Arătați că descompunerea în factori primi a numerelor de forma $\\overline{abcabc}$ conține produsul $7 \\cdot 11 \\cdot 13$. c) Știind că $\\overline{abc}$ este un număr prim, aflați numărul divizorilor numărului $\\overline{abcabc}$ (de exemplu, $${ex}${ex}$).`,
      solution: lines(
        'a) $1001 = 7 \\cdot 11 \\cdot 13$.',
        'b) $\\overline{abcabc} = \\overline{abc} \\cdot 1000 + \\overline{abc} = \\overline{abc} \\cdot 1001 = \\overline{abc} \\cdot 7 \\cdot 11 \\cdot 13$.',
        `c) $\\overline{abc}$ este prim și are trei cifre, deci este diferit de $7$, $11$, $13$. Atunci $\\overline{abcabc}$ are patru factori primi diferiți, fiecare la puterea întâi: $(1 + 1)^4 = 16$ divizori. De exemplu, $${ex}${ex} = ${ex} \\cdot 7 \\cdot 11 \\cdot 13$ are $16$ divizori.`,
      ),
      verify: () => countDiv(ex * 1001) === 16,
    }
  }
  const ex = pick(rng, range(10, 99).filter((p) => isPrime(p) && p !== 13 && p !== 37))
  return {
    text: `Dacă $\\overline{ab}$ este un număr prim diferit de $13$ și de $37$, calculați numărul divizorilor numărului natural $\\overline{ababab}$ (de exemplu, $${ex}${ex}${ex}$).`,
    solution: lines(
      show(`\\overline{ababab} = \\overline{ab} \\cdot 10\\,000 + \\overline{ab} \\cdot 100 + \\overline{ab} = \\overline{ab} \\cdot 10101 = \\overline{ab} \\cdot 3 \\cdot 7 \\cdot 13 \\cdot 37`),
      `$\\overline{ab}$ este prim, de două cifre, diferit de $13$ și $37$ (și, evident, de $3$ și $7$), deci numărul are cinci factori primi diferiți la puterea întâi: $(1 + 1)^5 = 32$ divizori. De exemplu, $${ex}${ex}${ex} = ${factTex(ex * 10101)}$.`,
    ),
    verify: () => countDiv(ex * 10101) === 32,
  }
}

/** Is there a prime n with n + k prime; a remainder that forces a common factor (p. 38, ex. 36–39). */
export function divPrimeShift(rng: Rng): Made {
  const k = 2 * int(rng, 2, 20) + 1
  const ok = isPrime(2 + k)
  const [m, r] = pick(rng, [[6, 3], [6, 2], [6, 4], [10, 5], [10, 4], [12, 9], [15, 6], [14, 7], [9, 6]])
  const g = gcd(m, r)
  return {
    text: `a) Există un număr prim $n$ astfel încât $n + ${k}$ să fie număr prim? Justificați. b) Un număr natural mai mare decât $${m}$ dă la împărțirea cu $${m}$ restul $${r}$. Este acel număr prim sau compus? Justificați.`,
    solution: lines(
      `a) Dacă $n$ este prim impar, $n + ${k}$ este par și mai mare decât $2$, deci compus. Rămâne $n = 2$: $2 + ${k} = ${2 + k}$, ${ok ? 'care este prim. Deci da: $n = 2$.' : `care nu este prim ($${2 + k} = ${spf(2 + k)} \\cdot ${(2 + k) / spf(2 + k)}$). Deci nu există.`}`,
      `b) Numărul este $${m}q + ${r} = ${g}(${m / g}q + ${r / g})$, cu $q \\ge 1$, deci se divide cu $${g}$ și este mai mare decât $${g}$: este compus.`,
    ),
    verify: () => g > 1 && range(1, 50).every((q) => (m * q + r) % g === 0 && m * q + r > g),
  }
}

/** Natural x, y with x²(y + c) = N (p. 38, ex. 44; p. 39, ex. 51). */
export function divXSquaredY(rng: Rng): Made {
  for (;;) {
    const Nn = pick(rng, [72, 96, 108, 144, 160, 180, 200, 225, 252, 275, 288, 300, 324, 400, 432, 450, 500, 576, 648, 720, 864])
    const c = int(rng, 1, 9)
    const sols = range(1, 30).filter((x) => Nn % (x * x) === 0 && Nn / (x * x) >= c).map((x) => [x, Nn / (x * x) - c])
    if (sols.length < 2) continue
    return {
      text: `Aflați numerele naturale $x$ și $y$ pentru care $x^2(y + ${c}) = ${Nn}$.`,
      solution: lines(
        `$${Nn} = ${factTex(Nn)}$. Pătratul $x^2$ este un divizor al lui $${Nn}$, iar $y + ${c} = ${Nn} : x^2 \\ge ${c}$:`,
        ...sols.map(([x, y]) => show(`x = ${x}: \\quad y + ${c} = ${Nn / (x * x)} \\Rightarrow y = ${y}`)),
      ),
      verify: () => sols.every(([x, y]) => x * x * (y + c) === Nn),
    }
  }
}

const term = (a: number, b: number, off: number, first: boolean) => {
  const p = `${b}^{n${off ? ` + ${off}` : ''}}`
  const s = a < 0 ? ' - ' : first ? '' : ' + '
  return `${s}${Math.abs(a) === 1 ? '' : `${Math.abs(a)} \\cdot `}${p}`
}

/** A = a₀bⁿ + a₁bⁿ⁺¹ + a₂bⁿ⁺² is divisible by d for every n (p. 49, ex. 24–25; p. 37, ex. 25). */
export function divPowerExpression(rng: Rng): Made {
  for (;;) {
    const b = pick(rng, [2, 3, 5, 7])
    const cs = [pick(rng, [1, 2, 3, 4, 11]), pick(rng, [0, 1, 2, 4, -1]), pick(rng, [1, 1, 2, 3])]
    const s = cs[0] + cs[1] * b + cs[2] * b * b
    if (s < 6) continue
    const ps = factorize(s).map(([p]) => p).filter((p) => p !== b && p > 2)
    if (!ps.length) continue
    const d = ps[ps.length - 1]
    const shown = cs.map((a, i) => [a, i] as const).filter(([a]) => a !== 0)
    const A = shown.map(([a, i], j) => term(a, b, i, j === 0)).join('')
    const inside = shown.map(([a, i], j) => `${a < 0 ? ' - ' : j ? ' + ' : ''}${i === 0 ? Math.abs(a) : `${Math.abs(a) === 1 ? '' : `${Math.abs(a)} \\cdot `}${i === 1 ? b : `${b}^2`}`}`).join('')
    return {
      text: `Arătați că numărul $A = ${A}$ se divide cu $${d}$, oricare ar fi $n \\in ${N}$.`,
      solution: lines(
        `Scoatem factor comun $${b}^n$:`,
        show(`A = ${b}^n(${inside}) = ${b}^n \\cdot ${s}`),
        s === d ? `Deci $A$ se divide cu $${d}$.` : `$${s} = ${d} \\cdot ${s / d}$, deci $A = ${d} \\cdot ${s / d} \\cdot ${b}^n$ se divide cu $${d}$.`,
      ),
      verify: () => range(0, 6).every((n) => (cs[0] * b ** n + cs[1] * b ** (n + 1) + cs[2] * b ** (n + 2)) % d === 0),
    }
  }
}

const lin = (u: number, v: number) =>
  [u ? `${coef(u)}a` : '', v ? `${coef(v)}b` : ''].filter(Boolean).join(' + ')

/** If m | (pa + qb), then m | (ra + sb) (p. 49, ex. 30–31; p. 56, I.4). */
export function divLinearCombo(rng: Rng): Made {
  for (;;) {
    const m = pick(rng, [3, 5, 7, 9, 10, 11])
    const p = int(rng, 1, 9)
    const q = int(rng, 1, 9)
    const k = int(rng, 2, Math.min(m - 1, 4))
    const u = int(rng, 0, 2)
    const v = int(rng, 0, 2)
    if (gcd(p, m) !== 1 || u + v === 0 || p === q) continue
    const [r, s] = [k * p + m * u, k * q + m * v]
    return {
      text: `Arătați că, dacă $${m} \\mid (${lin(p, q)})$, atunci $${m} \\mid (${lin(r, s)})$, unde $a, b \\in ${N}$.`,
      solution: lines(
        'Scriem a doua expresie folosind prima:',
        show(`${lin(r, s)} = ${k}(${lin(p, q)}) + ${u && v ? `${m}(${lin(u, v)})` : `${m} \\cdot ${lin(u, v)}`}`),
        `$${m}$ divide ambii termeni ai sumei, deci divide și suma.`,
      ),
      verify: () => r === k * p + m * u && s === k * q + m * v,
    }
  }
}

/** n! is divisible by 10^k; the largest power of p that divides it (p. 49, ex. 33; p. 39, ex. 50). */
export function divFactorialPower(rng: Rng): Made {
  const n = int(rng, 20, 60)
  const p = pick(rng, [3, 7])
  const leg = (q: number) => {
    const out: [number, number][] = []
    for (let t = q; t <= n; t *= q) out.push([t, Math.floor(n / t)])
    return out
  }
  const z = sum(leg(5).map(([, c]) => c))
  const e = sum(leg(p).map(([, c]) => c))
  const how = (q: number) => leg(q).map(([t, c]) => (c === 1 ? `un număr se divide cu $${t}$` : `$${c}$ numere se divid cu $${t}$`)).join(', ')
  const total = (q: number, v: number) => (leg(q).length > 1 ? `$${leg(q).map(([, c]) => c).join(' + ')} = ${v}$` : `$${v}$`)
  return {
    text: `Fie numărul $A = 1 \\cdot 2 \\cdot 3 \\cdot \\ldots \\cdot ${n}$. a) Arătați că $10^{${z}} \\mid A$. b) Determinați cea mai mare valoare a lui $k \\in ${N}$, astfel încât $${p}^k \\mid A$.`,
    solution: lines(
      `a) Numărăm factorii $5$: ${how(5)}, deci $5$ apare de ${total(5, z)} ori. Factorul $2$ apare de mai multe ori, deci $10^{${z}} \\mid A$.`,
      `b) La fel pentru $${p}$: ${how(p)}, deci $k = ${leg(p).length > 1 ? `${leg(p).map(([, c]) => c).join(' + ')} = ` : ''}${e}$.`,
    ),
    verify: () => {
      let f = 1n
      for (let i = 2n; i <= BigInt(n); i++) f *= i
      return f % 10n ** BigInt(z) === 0n && f % BigInt(p) ** BigInt(e) === 0n && f % BigInt(p) ** BigInt(e + 1) !== 0n
    },
  }
}

/** a for which c/a, (pa + q)/a, (pa + q)/(a + r) are natural (p. 49, ex. 27; p. 55, IV.1). */
export function divFractionNatural(rng: Rng): Made {
  const c = pick(rng, [5, 6, 8, 10, 12, 15, 18, 20])
  const p1 = int(rng, 2, 5)
  const q1 = pick(rng, [1, 2, 3, 4, 6])
  for (;;) {
    const p = int(rng, 2, 4)
    const r = int(rng, 1, 3)
    const t = pick(rng, [5, 6, 7, 9, 10, 12])
    const q = p * r + t
    const sA = divisors(c)
    const sB = divisors(q1)
    const sC = divisors(t).filter((d) => d >= r).map((d) => d - r)
    return {
      text: `Determinați numărul natural $a$ pentru care: a) $\\frac{${c}}{a} \\in ${N}$; b) $\\frac{${p1}a + ${q1}}{a} \\in ${N}$; c) $\\frac{${p}a + ${q}}{a + ${r}} \\in ${N}$.`,
      solution: lines(
        `a) $a$ este un divizor al lui $${c}$: $a \\in ${set(sA)}$.`,
        `b) $\\frac{${p1}a + ${q1}}{a} = ${p1} + \\frac{${q1}}{a}$, deci $a \\mid ${q1}$: $a \\in ${set(sB)}$.`,
        `c) $${p}a + ${q} = ${p}(a + ${r}) + ${t}$, deci $\\frac{${p}a + ${q}}{a + ${r}} = ${p} + \\frac{${t}}{a + ${r}}$ și $(a + ${r}) \\mid ${t}$, cu $a + ${r} \\ge ${r}$: $a \\in ${set(sC)}$.`,
      ),
      verify: () =>
        ord(sC).join() === range(0, 100).filter((a) => (p * a + q) % (a + r) === 0).join() &&
        ord(sB).join() === range(1, 100).filter((a) => (p1 * a + q1) % a === 0).join(),
    }
  }
}

/** If 3 | Ax̄ then 3 | Bx̄; if 9 | xyz̄ then 9 | P₁x̄ + P₂ȳ + P₃z̄ (p. 48, ex. 21; p. 49, ex. 28–29). */
export function divDigitShift(rng: Rng): Made {
  if (rng() < 0.5) {
    const A = int(rng, 10, 60)
    const B = A + 3 * int(rng, 3, 13)
    return {
      text: `Dacă $3 \\mid \\overline{${A}x}$, unde $x$ este o cifră, arătați că $3 \\mid \\overline{${B}x}$.`,
      solution: lines(
        show(`\\overline{${B}x} = \\overline{${A}x} + ${(B - A) * 10}`),
        `$3 \\mid \\overline{${A}x}$ și $3 \\mid ${(B - A) * 10}$ ($${(B - A) * 10} = 3 \\cdot ${((B - A) * 10) / 3}$), deci $3$ divide și suma.`,
      ),
      verify: () => range(0, 9).every((x) => (10 * A + x) % 3 !== 0 || (10 * B + x) % 3 === 0),
    }
  }
  for (;;) {
    const P = [int(rng, 10, 89), int(rng, 10, 89)]
    const last = 9 * int(rng, 2, 18) - P[0] - P[1]
    if (last < 10 || last > 99) continue
    const Ps = [...P, last]
    const T = 10 * sum(Ps)
    return {
      text: `Arătați că, dacă $9 \\mid \\overline{xyz}$, atunci $9 \\mid \\overline{${Ps[0]}x} + \\overline{${Ps[1]}y} + \\overline{${Ps[2]}z}$.`,
      solution: lines(
        'Din $9 \\mid \\overline{xyz}$ rezultă $9 \\mid x + y + z$.',
        show(`\\overline{${Ps[0]}x} + \\overline{${Ps[1]}y} + \\overline{${Ps[2]}z} = ${Ps[0] * 10} + x + ${Ps[1] * 10} + y + ${Ps[2] * 10} + z = ${T} + (x + y + z)`),
        `$${T} = 9 \\cdot ${T / 9}$ și $9 \\mid (x + y + z)$, deci $9$ divide suma.`,
      ),
      verify: () => T % 9 === 0,
    }
  }
}

/** xy + bx + ay = M: (x + a)(y + b) = M + ab (p. 50, ex. 38). */
export function divFactorTrick(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 1, 5)
    const b = int(rng, 1, 5)
    const Nn = pick(rng, [21, 24, 28, 30, 32, 36, 40, 42, 45, 48, 50, 54, 56, 60])
    const M = Nn - a * b
    if (M <= 0) continue
    const sols = divisors(Nn).filter((d) => d >= a && Nn / d >= b).map((d) => [d - a, Nn / d - b])
    if (!sols.length) continue
    return {
      text: `Determinați perechile de numere naturale $(x, y)$ care verifică egalitatea $xy + ${coef(b)}x + ${coef(a)}y = ${M}$.`,
      solution: lines(
        `Adunăm $${a * b}$ în ambii membri și grupăm:`,
        show(`xy + ${coef(b)}x + ${coef(a)}y + ${a * b} = x(y + ${b}) + ${coef(a)}(y + ${b}) = (x + ${a})(y + ${b}) = ${Nn}`),
        `$x + ${a} \\ge ${a}$ și $y + ${b} \\ge ${b}$ sunt divizori ai lui $${Nn}$ cu produsul $${Nn}$:`,
        show(sols.map(([x, y]) => `(${x}, ${y})`).join(',\\ ')),
      ),
      verify: () => sols.every(([x, y]) => x * y + b * x + a * y === M),
    }
  }
}

// ================= vi-gcd-lcm (joined), level 1 =================

/** Quick g.c.d.s of two and three numbers (p. 41, ex. 1). */
export function gcdQuick(rng: Rng): Made {
  const items = range(1, 4).map((i) => {
    const g = int(rng, 2, 15)
    const three = i > 2
    for (;;) {
      const us = shuffle(rng, range(1, 9)).slice(0, three ? 3 : 2)
      if (gcdAll(us) !== 1) continue
      const ns = us.map((u) => g * u)
      return { ns, g, us }
    }
  })
  return {
    text: `Calculați: ${items.map((it, i) => `${L[i]}) $(${it.ns.join(', ')})$`).join('; ')}.`,
    solution: lines(
      'Scriem fiecare număr ca multiplu al unui divizor comun cât mai mare; câturile nu mai au divizori comuni în afară de $1$.',
      ...items.map((it, i) => `${L[i]}) $${it.ns.map((n, j) => `${n} = ${it.g} \\cdot ${it.us[j]}`).join('$, $')}$, deci $(${it.ns.join(', ')}) = ${it.g}$.`),
    ),
    verify: () => items.every((it) => gcdAll(it.ns) === it.g),
  }
}

/** The pairs of numbers prime to each other from a list of four (p. 41, ex. 4). */
export function gcdCoprimePairs(rng: Rng): Made {
  const ns = ord(shuffle(rng, range(2, 30)).slice(0, 4))
  const pairs = ns.flatMap((a, i) => ns.slice(i + 1).map((b) => [a, b]))
  const good = pairs.filter(([a, b]) => gcd(a, b) === 1)
  return {
    text: `Scrieți toate perechile de numere prime între ele ce se pot forma cu numerele: $${ns.join(', ')}$.`,
    solution: lines(
      'Două numere sunt prime între ele dacă cel mai mare divizor comun al lor este $1$:',
      ...pairs.map(([a, b]) => `$(${a}, ${b}) = ${gcd(a, b)}$${gcd(a, b) === 1 ? ': prime între ele' : ''}`),
      good.length ? `Perechile sunt: ${good.map(([a, b]) => `$${a}$ și $${b}$`).join('; ')}.` : 'Nu există nicio astfel de pereche.',
    ),
    verify: () => good.every(([a, b]) => gcd(a, b) === 1),
  }
}

/** Quick l.c.m.s of two and three numbers (p. 44, ex. 1). */
export function lcmQuick(rng: Rng): Made {
  const items = range(1, 4).map((i) => {
    const ns = ord(shuffle(rng, range(2, 30)).slice(0, i > 2 ? 3 : 2))
    return ns.length === (i > 2 ? 3 : 2) ? ns : [2, 3]
  })
  return {
    text: `Calculați: ${items.map((ns, i) => `${L[i]}) $[${ns.join(', ')}]$`).join('; ')}.`,
    solution: lines(
      'Descompunem în factori primi și luăm toți factorii, o singură dată, la cea mai mare putere:',
      ...items.map((ns, i) => `${L[i]}) $${ns.map((n) => `${n} = ${factTex(n)}`).join('$, $')}$, deci $[${ns.join(', ')}] = ${factTex(lcmAll(ns))} = ${lcmAll(ns)}$.`),
    ),
    verify: () => items.every((ns) => ns.every((n) => lcmAll(ns) % n === 0)),
  }
}

/** a·b, (a, b) and [a, b]: one from the other two (p. 44, ex. 4, 6; p. 54, I.3; p. 57, I.3). */
export function gcdLcmProduct(rng: Rng): Made {
  const pair = () => {
    const g = int(rng, 2, 12)
    for (;;) {
      const [u, v] = [int(rng, 1, 9), int(rng, 2, 11)]
      if (u !== v && gcd(u, v) === 1) return [g * u, g * v]
    }
  }
  const [a, b] = pair()
  const [c, d] = pair()
  const [g1, g2, l2] = [gcd(a, b), gcd(c, d), lcm(c, d)]
  return {
    text: `a) Produsul a două numere naturale este $${a * b}$, iar c.m.m.d.c. al lor este $${g1}$. Aflați c.m.m.m.c. al acestor numere. b) Cel mai mic multiplu comun a două numere este $${l2}$, iar cel mai mare divizor comun al lor este $${g2}$. Aflați produsul celor două numere.`,
    solution: lines(
      'Pentru orice două numere naturale, $(a, b) \\cdot [a, b] = a \\cdot b$.',
      `a) $[a, b] = ${a * b} : ${g1} = ${(a * b) / g1}$.`,
      `b) $a \\cdot b = ${l2} \\cdot ${g2} = ${l2 * g2}$.`,
    ),
    verify: () => g1 * lcm(a, b) === a * b && g2 * l2 === c * d,
  }
}

/** The smallest number which divided by a and by b leaves r (p. 44, ex. 5; p. 51, ex. 14; p. 54, II.1). */
export function lcmRemainderSmall(rng: Rng): Made {
  for (;;) {
    const [a, b] = ord(shuffle(rng, range(3, 15)).slice(0, 2))
    const r = int(rng, 2, a - 1)
    const m = lcm(a, b)
    if (m === b || a < 3) continue
    const x = m * int(rng, 1, 3) + int(rng, -1, 1) * (rng() < 0.5 ? 0 : 1) + r
    const okX = (x - r) % a === 0 && (x - r) % b === 0
    return {
      text: `Dacă bomboanele dintr-o cutie se împart în mod egal la $${a}$ sau la $${b}$ copii, rămân de fiecare dată $${r}$ bomboane (fiecare copil primește cel puțin una). a) Verificați dacă în cutie pot fi $${x}$ bomboane. b) Aflați cel mai mic număr posibil de bomboane.`,
      solution: lines(
        `Fără cele $${r}$ bomboane rămase, numărul se împarte exact la $${a}$ și la $${b}$: este un multiplu nenul al lui $[${a}, ${b}] = ${m}$.`,
        `a) $${x} - ${r} = ${x - r}$ ${okX ? `este multiplu de $${m}$, deci da` : `nu este multiplu de $${m}$, deci nu`}.`,
        `b) Cel mai mic număr este $${m} + ${r} = ${m + r}$.`,
      ),
      verify: () => (m + r) % a === r && (m + r) % b === r && okX === ((x - r) % m === 0),
    }
  }
}

/** True or false: (a, b) = v, [a, b, c] = v (p. 41, ex. 8; p. 44, ex. 7). */
export function gcdLcmTruth(rng: Rng): Made {
  const cs: Claim[] = range(1, 4).map((i) => {
    const isG = i <= 2
    const ns = isG ? [int(rng, 2, 30) * int(rng, 2, 6), int(rng, 2, 30) * int(rng, 2, 6)] : shuffle(rng, range(4, 40)).slice(0, 3)
    const real = isG ? gcdAll(ns) : lcmAll(ns)
    const shown = rng() < 0.5 ? real : pick(rng, [real * 2, real + (isG ? 1 : real), Math.max(1, real - 1)].filter((v) => v !== real))
    const tex = isG ? `(${ns.join(', ')}) = ${shown}` : `[${ns.join(', ')}] = ${shown}`
    return {
      tex,
      ok: shown === real,
      why: `${isG ? `$(${ns.join(', ')})` : `$[${ns.join(', ')}]`} = ${real}$ (${ns.map((n) => `$${n} = ${factTex(n)}$`).join(', ')})`,
    }
  })
  return {
    text: `Stabiliți valoarea de adevăr a propozițiilor: ${cs.map((c, i) => `${L[i]}) $${c.tex}$`).join('; ')}.`,
    solution: lines(...verdicts(cs)),
    verify: () => cs.every((c) => typeof c.ok === 'boolean'),
  }
}

/** D_a ∩ D_b = D_(a,b) and M_a ∩ M_b = M_[a,b] (p. 41, ex. 6; p. 31, II.4). */
export function divisorsIntersection(rng: Rng): Made {
  const [a, b] = shuffle(rng, [24, 30, 36, 40, 42, 48, 54, 60, 72, 84, 90, 96]).slice(0, 2)
  const [c, d] = ord(shuffle(rng, range(2, 15)).slice(0, 2))
  const g = gcd(a, b)
  const m = lcm(c, d)
  return {
    text: `Calculați $${D(a)} \\cap ${D(b)}$ și $M_{${c}} \\cap M_{${d}}$, unde $D_n$ este mulțimea divizorilor, iar $M_n$ mulțimea multiplilor numărului natural $n$.`,
    solution: lines(
      `Divizorii comuni ai lui $${a}$ și $${b}$ sunt divizorii lui $(${a}, ${b}) = ${g}$:`,
      show(`${D(a)} \\cap ${D(b)} = ${D(g)} = ${set(divisors(g))}`),
      `Multiplii comuni ai lui $${c}$ și $${d}$ sunt multiplii lui $[${c}, ${d}] = ${m}$:`,
      show(`M_{${c}} \\cap M_{${d}} = M_{${m}} = \\{0, ${m}, ${2 * m}, ${3 * m}, \\ldots\\}`),
    ),
    verify: () => divisors(a).filter((x) => b % x === 0).join() === divisors(g).join(),
  }
}

// ================= vi-gcd-lcm (joined), level 2 =================

/** The pairs of numbers prime to each other with a given sum (p. 41, ex. 7; p. 42, ex. 17; p. 57, I.4). */
export function gcdCoprimeSum(rng: Rng): Made {
  const [s1, s2] = shuffle(rng, range(10, 30)).slice(0, 2)
  const pairs = (s: number) => range(1, Math.floor(s / 2)).filter((a) => gcd(a, s - a) === 1).map((a) => [a, s - a])
  const [P1, P2] = [pairs(s1), pairs(s2)]
  return {
    text: `Scrieți perechile de numere naturale prime între ele a căror sumă este: a) $${s1}$; b) $${s2}$.`,
    solution: lines(
      'Dacă $a + b = s$, un divizor comun al lui $a$ și $b$ divide și pe $s$; deci $a$ și $b$ sunt prime între ele exact când $(a, s) = 1$.',
      `a) ${P1.map(([a, b]) => `$(${a}, ${b})$`).join(', ')}`,
      `b) ${P2.map(([a, b]) => `$(${a}, ${b})$`).join(', ')}`,
    ),
    verify: () => [...P1, ...P2].every(([a, b]) => gcd(a, b) === 1),
  }
}

/** Numbers like 17xy̅ divisible by 6, 12, 15, 18, 36… (p. 41, ex. 9; p. 42, ex. 15; p. 50, ex. 2; p. 51, ex. 33; p. 55, IV.3). */
export function gcdDigitsDivisible(rng: Rng): Made {
  for (;;) {
    const d = pick(rng, [6, 12, 15, 18, 36, 45, 20, 4, 9])
    const t = makeTpl(rng, int(rng, 3, 4), ['x', 'y'])
    const sols = tplSolve(t, ['x', 'y'], (v) => v % d === 0)
    if (sols.length < 1 || sols.length > 18) continue
    return {
      text: `Determinați toate numerele naturale de forma $${tplTex(t)}$ divizibile cu $${d}$.`,
      solution: lines(ruleFor(d), 'Încercând cifrele, numerele sunt:', show(sols.join(',\\ '))),
      verify: () => sols.every((v) => v % d === 0),
    }
  }
}

/** a·b = P and (a, b) = d: the numbers (p. 42, ex. 13; p. 44, ex. 12 c; p. 51, ex. 32 a). */
export function gcdProductGiven(rng: Rng): Made {
  for (;;) {
    const d = int(rng, 2, 15)
    const k = pick(rng, [6, 10, 12, 15, 18, 20, 21, 30, 35, 36, 42])
    const P = d * d * k
    const xs = range(1, k).filter((x) => k % x === 0 && x <= k / x && gcd(x, k / x) === 1)
    if (xs.length < 2) continue
    return {
      text: `Produsul a două numere naturale este $${P}$, iar cel mai mare divizor comun al lor este $${d}$. Aflați cele două numere.`,
      solution: lines(
        `Scriem $a = ${d}x$, $b = ${d}y$, cu $(x, y) = 1$. Atunci $${d * d}xy = ${P}$, deci $xy = ${k}$.`,
        `Perechile de numere prime între ele cu produsul $${k}$ (cu $x \\le y$): ${xs.map((x) => `$(${x}, ${k / x})$`).join(', ')}.`,
        `Numerele sunt: ${xs.map((x) => `$${d * x}$ și $${d * (k / x)}$`).join('; ')}.`,
      ),
      verify: () => xs.every((x) => gcd(d * x, (d * k) / x) === d && d * x * ((d * k) / x) === P),
    }
  }
}

/** (a, b) = d and [a, b] = m: the numbers (p. 44, ex. 9, 12; p. 51, ex. 32 c). */
export function gcdLcmGiven(rng: Rng): Made {
  for (;;) {
    const d = int(rng, 2, 30)
    const k = pick(rng, [6, 10, 12, 15, 18, 20, 21, 28, 30, 35, 36])
    const xs = range(1, k).filter((x) => k % x === 0 && x <= k / x && gcd(x, k / x) === 1)
    if (xs.length < 2) continue
    return {
      text: `Determinați numerele naturale $a$ și $b$, știind că $(a, b) = ${d}$ și $[a, b] = ${d * k}$.`,
      solution: lines(
        `$a = ${d}x$, $b = ${d}y$, cu $(x, y) = 1$, iar $[a, b] = ${d}xy = ${d * k}$, deci $xy = ${k}$.`,
        `Perechile prime între ele cu produsul $${k}$: ${xs.map((x) => `$(${x}, ${k / x})$`).join(', ')}.`,
        `Deci $\\{a, b\\}$ este una dintre perechile: ${xs.map((x) => `$${d * x}$ și $${d * (k / x)}$`).join('; ')}.`,
      ),
      verify: () => xs.every((x) => gcd(d * x, (d * k) / x) === d && lcm(d * x, (d * k) / x) === d * k),
    }
  }
}

/** A quantity divisible by a, b and c between two bounds (p. 44, ex. 8, 14; p. 45, ex. 21). */
export function lcmRangeStory(rng: Rng): Made {
  for (;;) {
    const ns = ord(shuffle(rng, range(4, 15)).slice(0, 3))
    const m = lcmAll(ns)
    if (m < 60 || m > 400) continue
    const k = int(rng, 2, Math.max(2, Math.floor(2500 / m)))
    const Lo = k * m - int(rng, 1, m - 1)
    const Hi = k * m + int(rng, 1, m - 1)
    const silo = rng() < 0.5
    return {
      text: silo
        ? `Cantitatea de cereale dintr-un siloz poate fi transportată în întregime cu camioane de câte $${ns[0]}$ t, de câte $${ns[1]}$ t sau de câte $${ns[2]}$ t (toate pline). Aflați această cantitate, știind că este cuprinsă între $${Lo}$ t și $${Hi}$ t.`
        : `Elevii unei școli se pot așeza în coloane de câte $${ns[0]}$, $${ns[1]}$ sau $${ns[2]}$ elevi, fără să rămână niciunul pe dinafară. Câți elevi are școala, dacă numărul lor este mai mare decât $${Lo}$ și mai mic decât $${Hi}$?`,
      solution: lines(
        `Numărul căutat este multiplu comun al lui $${ns.join('$, $')}$, deci multiplu al lui $[${ns.join(', ')}] = ${factTex(m)} = ${m}$.`,
        `Singurul multiplu al lui $${m}$ dintre $${Lo}$ și $${Hi}$ este $${m} \\cdot ${k} = ${m * k}$.`,
        silo ? `Cantitatea este de $${m * k}$ t.` : `Școala are $${m * k}$ elevi.`,
      ),
      verify: () => range(Lo + 1, Hi - 1).filter((v) => ns.every((n) => v % n === 0)).join() === String(m * k),
    }
  }
}

/** Divided by a, b, c it leaves a − k, b − k, c − k: N + k is a common multiple (p. 44, ex. 11; p. 45, ex. 18; p. 51, ex. 26). */
export function lcmRemaindersOneLess(rng: Rng): Made {
  for (;;) {
    const ns = ord(shuffle(rng, range(4, 20)).slice(0, 3))
    const k = int(rng, 1, Math.min(4, ns[0] - 1))
    const m = lcmAll(ns)
    if (m > 1000) continue
    const Nn = m - k
    return {
      text: `Aflați cel mai mic număr natural care, împărțit la $${ns[0]}$, $${ns[1]}$ și $${ns[2]}$, dă resturile $${ns[0] - k}$, $${ns[1] - k}$ și, respectiv, $${ns[2] - k}$.`,
      solution: lines(
        `Fiecare rest este cu $${k}$ mai mic decât împărțitorul, deci numărul plus $${k}$ se împarte exact la toți trei: este multiplu nenul al lui $[${ns.join(', ')}] = ${m}$.`,
        `Cel mai mic număr este $${m} - ${k} = ${Nn}$.`,
      ),
      verify: () => ns.every((n) => Nn % n === n - k) && range(1, Nn - 1).every((v) => !ns.every((n) => v % n === n - k)),
    }
  }
}

const cm = (c: number) => (c % 100 === 0 ? `${c / 100}` : `${Math.floor(c / 100)}{,}${String(c % 100).replace(/0$/, '').padStart(c % 10 ? 2 : 1, '0')}`)

/** Square tiles, as large as possible, for a rectangular floor (p. 54, IV.2). */
export function gcdTiles(rng: Rng): Made {
  for (;;) {
    const g = pick(rng, [20, 25, 30, 40, 50])
    const [u, v] = [int(rng, 5, 15), int(rng, 4, 12)]
    if (u <= v || gcd(u, v) !== 1) continue
    const [a, b] = [g * u, g * v]
    if (a > 900) continue
    return {
      text: `O terasă în formă de dreptunghi, cu dimensiunile de $${cm(a)}$ m și $${cm(b)}$ m, este placată cu gresie. Toate plăcile au formă de pătrat și aceleași dimensiuni, suprafața este acoperită fără ca plăcile să fie tăiate, iar numărul plăcilor este cel mai mic posibil. Calculați lungimea laturii unei plăci și numărul plăcilor.`,
      solution: lines(
        `În centimetri, dimensiunile sunt $${a}$ și $${b}$. Latura plăcii divide ambele dimensiuni; ca plăcile să fie cât mai puține, latura este cât mai mare:`,
        show(`(${a}, ${b}) = ${g} \\text{ cm}`),
        `Pe lungime încap $${a} : ${g} = ${u}$ plăci, pe lățime $${b} : ${g} = ${v}$, deci sunt $${u} \\cdot ${v} = ${u * v}$ plăci.`,
      ),
      verify: () => gcd(a, b) === g,
    }
  }
}

/** Identical boxes put together into the smallest cube (p. 56, IV.3). */
export function lcmCubeBoxes(rng: Rng): Made {
  for (;;) {
    const ds = ord(shuffle(rng, range(2, 20)).slice(0, 3))
    const s = lcmAll(ds)
    if (s > 120 || s === ds[2]) continue
    const n = s ** 3 / (ds[0] * ds[1] * ds[2])
    return {
      text: `Tudor are mai multe paralelipipede dreptunghice identice, cu dimensiunile de $${ds[0]}$ cm, $${ds[1]}$ cm și $${ds[2]}$ cm. Aflați numărul minim de paralelipipede cu care Tudor poate forma un cub (toate așezate la fel) și calculați volumul cubului obținut.`,
      solution: lines(
        `Latura cubului este multiplu comun al celor trei dimensiuni; cel mai mic este $[${ds.join(', ')}] = ${s}$ cm.`,
        `Pe fiecare muchie încap $${s} : ${ds[0]} = ${s / ds[0]}$, $${s} : ${ds[1]} = ${s / ds[1]}$ și $${s} : ${ds[2]} = ${s / ds[2]}$ paralelipipede, deci sunt $${s / ds[0]} \\cdot ${s / ds[1]} \\cdot ${s / ds[2]} = ${n}$ paralelipipede.`,
        `Volumul cubului: $${s}^3 = ${s ** 3}$ cm³.`,
      ),
      verify: () => (s / ds[0]) * (s / ds[1]) * (s / ds[2]) === n,
    }
  }
}

// ================= vi-gcd-lcm (joined), level 3 =================

/** Numbers like xyy̅ divisible by 18 with x ≠ y, or with x + y = s (p. 41, ex. 10–11; p. 42, ex. 12, 16, 18, 22; p. 52, ex. 34–36). */
export function gcdDigitsCondition(rng: Rng): Made {
  for (;;) {
    const d = pick(rng, [6, 12, 15, 18, 36, 4, 9, 45])
    const len = int(rng, 3, 4)
    const t = makeTpl(rng, len, ['x', 'y'])
    if (len === 4 && rng() < 0.5) {
      const i = t.findIndex((c) => c !== 'x' && c !== 'y')
      t[i] = pick(rng, ['x', 'y'])
      if (i === 0 && t[0] === 'x') continue
    }
    const neq = rng() < 0.5
    const s = int(rng, 3, 12)
    const sols = tplSolve(t, ['x', 'y'], (v, dg) => v % d === 0 && (neq ? dg.x !== dg.y : dg.x + dg.y === s))
    if (sols.length < 1 || sols.length > 12) continue
    return {
      text: `Determinați numerele naturale de forma $${tplTex(t)}$ divizibile cu $${d}$, știind că ${neq ? '$x \\ne y$' : `$x + y = ${s}$`}.`,
      solution: lines(ruleFor(d), `Încercând cifrele (cu ${neq ? '$x \\ne y$' : `$x + y = ${s}$`}), numerele sunt:`, show(sols.join(',\\ '))),
      verify: () => sols.every((v) => v % d === 0),
    }
  }
}

/** The digit x with (13x̄, 2) = 1, (1x4̄, 3) = 1… (p. 42, ex. 19; p. 52, ex. 37; p. 57, II.4). */
export function gcdDigitCoprime(rng: Rng): Made {
  const items = range(1, 3).map(() => {
    for (;;) {
      const m = pick(rng, [2, 3, 4, 5, 6, 9, 10, 12])
      const t = makeTpl(rng, 3, ['x'])
      const all = range(t[0] === 'x' ? 1 : 0, 9)
      const xs = all.filter((x) => gcd(tplVal(t, { x }), m) === 1)
      // neither every digit nor none: then the question is about x
      if (xs.length && xs.length < all.length) return { m, t, xs }
    }
  })
  const ps = (m: number) => factorize(m).map(([p]) => p)
  return {
    text: `Determinați-l pe $x$, astfel încât: ${items.map((it, i) => `${L[i]}) $(${tplTex(it.t)}, ${it.m}) = 1$`).join('; ')}.`,
    solution: lines(
      'Numărul este prim cu $m$ exact când nu se divide cu niciun factor prim al lui $m$.',
      ...items.map((it, i) => `${L[i]}) Factorii primi ai lui $${it.m}$: $${ps(it.m).join(', ')}$. ${it.xs.length ? `$x \\in ${set(it.xs)}$` : 'Nu există nicio cifră potrivită'}.`),
    ),
    verify: () => items.every((it) => it.xs.every((x) => gcd(tplVal(it.t, { x }), it.m) === 1)),
  }
}

/** (an + b, cn + d) = 1 when ad − bc = ±1 (p. 42, ex. 23; p. 51, ex. 31; p. 54, IV.1). */
export function gcdLinearOne(rng: Rng): Made {
  const one = () => {
    for (;;) {
      const a = int(rng, 1, 7)
      const c = int(rng, 1, 7)
      const b = int(rng, 1, 13)
      const d = int(rng, 1, 13)
      if (a === c || Math.abs(a * d - b * c) !== 1) continue
      return { a, b, c, d }
    }
  }
  const items = [one(), one()]
  const ex = (a: number, b: number) => `${coef(a)}n + ${b}`
  return {
    text: `Arătați că, oricare ar fi $n \\in ${N}$: ${items.map((it, i) => `${L[i]}) $(${ex(it.a, it.b)}, ${ex(it.c, it.d)}) = 1$`).join('; ')}.`,
    solution: lines(
      ...items.map((it, i) => {
        const plus = it.a * it.d - it.b * it.c === 1
        // a(cn + d) − c(an + b) = ad − bc, and the other way round
        const [m1, e1, m2, e2] = plus ? [it.a, ex(it.c, it.d), it.c, ex(it.a, it.b)] : [it.c, ex(it.a, it.b), it.a, ex(it.c, it.d)]
        const [v1, v2] = plus ? [it.a * it.d, it.c * it.b] : [it.c * it.b, it.a * it.d]
        return lines(
          `${L[i]}) Fie $k$ un divizor comun al celor două numere. Atunci $k$ divide și $${coef(m1)}(${e1})$, și $${coef(m2)}(${e2})$, deci și diferența lor:`,
          show(`${coef(m1)}(${e1}) - ${coef(m2)}(${e2}) = ${v1} - ${v2} = 1`),
          'Deci $k = 1$.',
        )
      }),
    ),
    verify: () => items.every((it) => range(0, 40).every((n) => gcd(it.a * n + it.b, it.c * n + it.d) === 1)),
  }
}

/** Numbers divided by the same n leave given remainders: every n (p. 42, ex. 20, 25; p. 54, III.4; p. 56, II.4; p. 57, II.2). */
export function gcdDivisorFromRemainders(rng: Rng): Made {
  for (;;) {
    const n0 = int(rng, 12, 60)
    const rs = range(1, 3).map(() => int(rng, 0, n0 - 1))
    const qs = range(1, 3).map(() => int(rng, 10, 60))
    const ns = qs.map((q, i) => n0 * q + rs[i])
    const diffs = ns.map((v, i) => v - rs[i])
    const g = gcdAll(diffs)
    const mr = Math.max(...rs)
    const all = divisors(g).filter((d) => d > mr)
    if (all.length > 4) continue
    return {
      text: `Împărțind numerele $${ns.join('$, $')}$ la același număr natural nenul, se obțin resturile $${rs.join('$, $')}$. Aflați toate valorile împărțitorului.`,
      solution: lines(
        `Împărțitorul $n$ divide $${ns.map((v, i) => `${v} - ${rs[i]} = ${diffs[i]}`).join('$, $')}$, deci divide c.m.m.d.c. al lor: $(${diffs.join(', ')}) = ${g}$.`,
        `În plus, $n$ este mai mare decât cel mai mare rest, $${mr}$. Divizorii lui $${g}$ mai mari decât $${mr}$: $n \\in ${set(all)}$.`,
      ),
      verify: () => all.every((d) => ns.every((v, i) => v % d === rs[i])) && all.includes(n0),
    }
  }
}

/** (a, b) = d and pa + qb = N: a = dx, b = dy (p. 51, ex. 20, 23). */
export function gcdLinearEquation(rng: Rng): Made {
  for (;;) {
    const d = int(rng, 2, 12)
    const p = int(rng, 2, 6)
    const q = int(rng, 2, 7)
    const K = int(rng, 10, 40)
    if (p === q) continue
    const sols = range(1, K).flatMap((x) => ((K - p * x) % q === 0 && K - p * x > 0 && gcd(x, (K - p * x) / q) === 1 ? [[x, (K - p * x) / q]] : []))
    if (sols.length < 1 || sols.length > 4) continue
    return {
      text: `Determinați numerele naturale nenule $a$ și $b$, știind că $(a, b) = ${d}$ și $${p}a + ${q}b = ${d * K}$.`,
      solution: lines(
        `$a = ${d}x$, $b = ${d}y$, cu $x, y \\ne 0$ și $(x, y) = 1$. Atunci $${d}(${p}x + ${q}y) = ${d * K}$, deci $${p}x + ${q}y = ${K}$.`,
        `Încercăm $x = 1, 2, \\ldots$ și păstrăm perechile naturale cu $(x, y) = 1$: ${sols.map(([x, y]) => `$(${x}, ${y})$`).join(', ')}.`,
        `Deci ${sols.map(([x, y]) => `$a = ${d * x}, b = ${d * y}$`).join(' sau ')}.`,
      ),
      verify: () => sols.every(([x, y]) => gcd(d * x, d * y) === d && p * d * x + q * d * y === d * K),
    }
  }
}

// ================= the kinds =================

export const KINDS: GradeKind[] = [
  {
    id: 'vi-divisibility', label: 'Divizibilitate: numere prime, divizori, proprietăți', topic: 'Algebră',
    forms: {
      1: [divPrimesInRange, divIsPrime, divPrimeDivisors, divGoldbach, divFactorProducts, divCountDivisors, divNoCompute,
        divStatements, divFindXSmall, divDigitCriteria, divSubsetM, divProductEquations],
      2: [divPrimeSumProduct, divPrimeDigit, divPrimeTimesOdd, divPrimesQuotient, divPrimesLinear, divConsecutiveProduct,
        divTrailingZeros, divTwoDigitPrimesDigits, divReversedSum, divDnSubset, divMutual, divXDividesLinear, divPowerSumConsec,
        divGaussSum],
      3: [divSmallestKDivisors, divExactlyKRange, divAbcabc, divPrimeShift, divXSquaredY, divPowerExpression, divLinearCombo,
        divFactorialPower, divFractionNatural, divDigitShift, divFactorTrick],
    },
  },
  {
    id: 'vi-book-gcd-lcm', label: 'C.m.m.d.c. și c.m.m.m.c. (culegerea Mate 2000+)', topic: 'Algebră', joins: 'vi-gcd-lcm',
    forms: {
      1: [gcdQuick, gcdCoprimePairs, lcmQuick, gcdLcmProduct, lcmRemainderSmall, gcdLcmTruth, divisorsIntersection],
      2: [gcdCoprimeSum, gcdDigitsDivisible, gcdProductGiven, gcdLcmGiven, lcmRangeStory, lcmRemaindersOneLess, gcdTiles, lcmCubeBoxes],
      3: [gcdDigitsCondition, gcdDigitCoprime, gcdLinearOne, gcdDivisorFromRemainders, gcdLinearEquation],
    },
  },
]

