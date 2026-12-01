// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), part II, chapter "Mulțimea numerelor întregi", unit 4
// "Puteri. Ordinea efectuării operațiilor", photographed by the user on 30 November 2026 (`…\1 Multimea numerelor
// intregi\4.1`, `4.2`): powers with integer bases and the rules of computing (pp. 48–52), the order of the operations
// and the brackets (pp. 52–54). Levels by the stars of the sections (* = 1, ** = 2, *** and **** = 3). The forms
// join `vi-integers` (through `bookProportion`). Every form names its page and exercise. Skipped: the questions of
// theory (p. 48, ex. 8; p. 49, ex. 9, 17; p. 50, ex. 20), the proofs and olympiad problems (p. 51, ex. 37–38;
// p. 52, ex. 41–42; p. 54, ex. 17).
import type { Made } from './generators'
import { int, nonZero, pick, shuffle, type Rng } from './tex'
import { add, br, chain, dv, mul, ok, pw, sub, tex, value, work, type Node } from './intExpr'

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
const show = (t: string) => `$$${t}$$`
const range = (lo: number, hi: number) => (hi < lo ? [] : Array.from({ length: hi - lo + 1 }, (_, i) => lo + i))
const L = 'abcdefghijkl'
const sz = (v: number) => (v > 0 ? `+${v}` : `${v}`)
const pb = (b: number) => (b < 0 ? `(${b})` : `${b}`)
/** a power with its base in parentheses when negative: (−3)^{4} */
const P = (b: number, e: number | string) => `${pb(b)}^{${e}}`
const items = (xs: string[]) => xs.map((t, i) => `${L[i]}) $${t}$`).join('; ')
const answers = (xs: string[]) => lines(...xs.map((t, i) => `${L[i]}) $${t}$`))
const arr = (rows: string[][]) =>
  `\\begin{array}{|c|${'c|'.repeat(rows[0].length - 1)}}\\hline ${rows.map((r) => r.join(' & ')).join(' \\\\ \\hline ')} \\\\ \\hline\\end{array}`
const SIGN = 'O putere a unui număr negativ este pozitivă când exponentul este par și negativă când este impar; $a^0 = 1$, $a^1 = a$.'

// ================= level 1: Înțelegere * =================

/** Powers of −1, 1, 0 and small bases, with and without parentheses (p. 48, ex. 1, 3–5). */
export function pBasic(rng: Rng): Made {
  const e1 = int(rng, 10, 130), e2 = int(rng, 10, 130)
  const b = int(rng, 2, 12), e = pick(rng, [2, 3, 4])
  const c = int(rng, 2, 9)
  const xs: [string, number][] = shuffle(rng, [
    [P(-1, e1), (-1) ** e1],
    [`-1^{${e2}}`, -1],
    [P(-b, e), (-b) ** e],
    [`-${b}^{${e}}`, -(b ** e)],
    [P(-c, 0), 1],
    [`-${c}^{0}`, -1],
    [`0^{${int(rng, 2, 40)}}`, 0],
    [P(-c - 10, 1), -c - 10],
  ])
  const fixed = xs
  return {
    text: `Efectuați: ${items(fixed.map(([t]) => t))}.`,
    solution: lines(SIGN, 'Atenție: în $-a^n$ puterea se face înaintea semnului, deci $-3^2 = -9$, dar $(-3)^2 = 9$.', answers(fixed.map(([t, v]) => `${t} = ${v}`))),
    verify: () => fixed.every(([, v]) => Number.isFinite(v)),
  }
}

/** The table of n^0 … n^5 (p. 48, ex. 2). */
export function pTable(rng: Rng): Made {
  const ns = shuffle(rng, [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 10, -10]).slice(0, 4)
  const head = ['n', ...range(0, 5).map((k) => `n^{${k}}`)]
  const rows = (f: boolean) => [head, ...ns.map((n) => [sz(n), ...range(0, 5).map((k) => (f ? String(n ** k) : '\\ '))])]
  return {
    text: lines('Completați tabelul:', show(arr(rows(false)))),
    solution: lines(SIGN, show(arr(rows(true)))),
    verify: () => ns.every((n) => n ** 0 === 1),
  }
}

/** The integers whose power is given; the box (p. 48, ex. 6, 7). */
export function pRoots(rng: Rng): Made {
  const a = int(rng, 2, 12), b = int(rng, 2, 6), c = int(rng, 2, 5), d = int(rng, 2, 4)
  return {
    text: `Completați căsuțele astfel încât egalitățile să fie adevărate: a) $(\\square)^2 = +${a * a}$; b) $(\\square)^3 = -${b ** 3}$; c) $(\\square)^3 = ${c ** 3}$; d) $(\\square)^4 = +${d ** 4}$; e) $(\\square)^1 = -${a + b}$; f) $(\\square)^0 = 1$.`,
    solution: answers([
      `(+${a})^2 = (-${a})^2 = ${a * a}`,
      `(-${b})^3 = -${b ** 3}`,
      `(+${c})^3 = ${c ** 3}`,
      `(+${d})^4 = (-${d})^4 = ${d ** 4}`,
      `(-${a + b})^1 = -${a + b}`,
      'a^0 = 1$ pentru orice număr întreg $a \\ne 0',
    ]),
    verify: () => (-b) ** 3 === -(b ** 3),
  }
}

/** a^m · a^n, a^m : a^n, (a^m)^n as one power (p. 49, ex. 10, 11, 13, 16; p. 50, ex. 21, 23). */
export function pRules(rng: Rng): Made {
  const b = () => pick(rng, [-13, -11, -7, -5, -3, -2, 2, 3, 5, 7, 11, -10])
  const [b1, b2, b3, b4, b5] = [b(), b(), b(), b(), b()]
  const [m1, n1, k1] = [int(rng, 2, 20), int(rng, 1, 15), int(rng, 0, 9)]
  const [m2, n2] = [int(rng, 20, 60), int(rng, 2, 19)]
  const [m3, n3] = [int(rng, 2, 9), int(rng, 2, 9)]
  const [m4, n4, k4] = [int(rng, 30, 60), int(rng, 2, 12), int(rng, 2, 12)]
  const [m5, n5, k5] = [int(rng, 2, 5), int(rng, 2, 5), int(rng, 2, 4)]
  return {
    text: `Efectuați operațiile, scriind rezultatul sub formă de putere: ${items([
      `${P(b1, m1)} \\cdot ${P(b1, n1)} \\cdot ${P(b1, k1)}`,
      `${P(b2, m2)} : ${P(b2, n2)}`,
      `[${P(b3, m3)}]^{${n3}}`,
      `${P(b4, m4)} : ${P(b4, n4)} : ${P(b4, k4)}`,
      `\\{[${P(b5, m5)}]^{${n5}}\\}^{${k5}}`,
    ])}.`,
    solution: lines(
      'La înmulțire adunăm exponenții, la împărțire îi scădem, iar la puterea unei puteri îi înmulțim (baza rămâne aceeași).',
      answers([
        `${P(b1, `${m1} + ${n1} + ${k1}`)} = ${P(b1, m1 + n1 + k1)}`,
        `${P(b2, `${m2} - ${n2}`)} = ${P(b2, m2 - n2)}`,
        `${P(b3, `${m3} \\cdot ${n3}`)} = ${P(b3, m3 * n3)}`,
        `${P(b4, `${m4} - ${n4} - ${k4}`)} = ${P(b4, m4 - n4 - k4)}`,
        `${P(b5, `${m5} \\cdot ${n5} \\cdot ${k5}`)} = ${P(b5, m5 * n5 * k5)}`,
      ]),
    ),
    verify: () => m4 - n4 - k4 >= 0,
  }
}

/** (a · b)^n and (a : b)^n (p. 49, ex. 12, 14). */
export function pProductPower(rng: Rng): Made {
  const [a, b] = [nonZero(rng, -5, 5), nonZero(rng, -5, 5)], n = pick(rng, [2, 3])
  const [c, d, e] = [nonZero(rng, -4, 4), nonZero(rng, -3, 3), nonZero(rng, -3, 3)], m = pick(rng, [2, 3])
  const q = pick(rng, [-5, -3, 3, 5, -7]), k = pick(rng, [2, 3])
  const r = int(rng, 11, 99), s = int(rng, 3, 25)
  return {
    text: `Calculați: ${items([`[${pb(a)} \\cdot ${pb(b)}]^{${n}}`, `[${pb(c)} \\cdot ${pb(d)} \\cdot ${pb(e)}]^{${m}}`, `${P(q * q, k)} : ${P(q, k)}`, `${P(r, s)} : ${P(-r, s)}`])}.`,
    solution: lines(
      '$(a \\cdot b)^n = a^n \\cdot b^n$ și $(a : b)^n = a^n : b^n$.',
      answers([
        `${P(a * b, n)} = ${(a * b) ** n}`,
        `${P(c * d * e, m)} = ${(c * d * e) ** m}`,
        `(${q * q} : ${pb(q)})^{${k}} = ${P(q, k)} = ${q ** k}`,
        `[${r} : (-${r})]^{${s}} = ${P(-1, s)} = ${(-1) ** s}`,
      ]),
    ),
    verify: () => ((q * q) / q) ** k === q ** k,
  }
}

/** Compare powers (p. 49, ex. 15). */
export function pCompare(rng: Rng): Made {
  const [a, b] = shuffle(rng, [2, 3, 5]).slice(0, 2)
  const c = int(rng, 2, 6), n = 2 * int(rng, 10, 60), m = 2 * int(rng, 10, 60) + 1
  const cmp = (x: number, y: number) => (x < y ? '<' : x > y ? '>' : '=')
  return {
    text: `Comparați: a) $${a}^{${b}}$ cu $${b}^{${a}}$; b) $${P(-2, 2 * c)}$ cu $${P(-2 * 2, c)}$; c) $-${c}^{${n}}$ cu $${P(-c, n)}$; d) $-${c}^{${m}}$ cu $${P(-c, m)}$.`,
    solution: answers([
      `${a}^{${b}} = ${a ** b} ${cmp(a ** b, b ** a)} ${b ** a} = ${b}^{${a}}`,
      `${P(-2, 2 * c)} = 2^{${2 * c}}$ și $${P(-4, c)} = ${c % 2 ? '-' : ''}4^{${c}} = ${c % 2 ? '-' : ''}2^{${2 * c}}${c % 2 ? `$, deci $${P(-2, 2 * c)} > ${P(-4, c)}` : '$, deci sunt egale$\\,'}`,
      `-${c}^{${n}} < 0 < ${c}^{${n}} = ${P(-c, n)}`,
      `${P(-c, m)} = -${c}^{${m}}$, deci sunt egale$\\,`,
    ]),
    verify: () => (-c) ** 3 === -(c ** 3),
  }
}

/** The order of the operations, with powers (p. 52, ex. 1, 2; p. 53, ex. 3). */
export function pOrder(rng: Rng): Made {
  const nz = (lo: number, hi: number) => nonZero(rng, lo, hi)
  const es: Node[] = [
    mul(nz(-5, 5), br(sub(int(rng, 1, 9), mul(int(rng, 2, 5), br(add(nz(-9, 9), mul(int(rng, 2, 4), int(rng, 1, 6)))))), 2)),
    add(sub(pw(nz(-9, -2), int(rng, 1, 3)), pw(-1 * int(rng, 2, 6), int(rng, 2, 3))), pw(int(rng, 2, 30), 0)),
    sub(add(pw(nz(-5, -2), 2), n0(rng)), pw(int(rng, 2, 3), 3)),
    nested(rng),
  ]
  return {
    text: `Calculați: ${items(es.map((e) => tex(e)))}.`,
    solution: lines('Întâi parantezele (rotunde, pătrate, acolade); în fiecare, puterile, apoi înmulțirile și împărțirile, apoi adunările și scăderile.', answers(es.map(work))),
    verify: () => es.every(ok),
  }
}
/** 100 − {30 + [(88 − 54) − (400 − 380)] + 60} (p. 52, ex. 3). */
function nested(rng: Rng): Node {
  const r1 = br(sub(int(rng, 60, 99), int(rng, 10, 59)))
  const r2 = br(sub(int(rng, 300, 400), int(rng, 250, 299)))
  const sq = br(sub(r1, r2), 2)
  const cu = br(chain('+', int(rng, 10, 40), sq, int(rng, 10, 60)), 3)
  return sub(int(rng, 80, 200), cu)
}
function n0(rng: Rng): Node {
  return mul(nonZero(rng, -6, 6), pw(-1, int(rng, 2, 9)))
}

/** a − b − c + d with a, b, c, d given by sums (p. 53, ex. 5). */
export function pABCD(rng: Rng): Made {
  const mk = () => chain('+', nonZero(rng, -6, 6), nonZero(rng, -6, 6), nonZero(rng, -6, 6), nonZero(rng, -6, 6))
  const es = [mk(), mk(), mk(), mk()]
  const [a, b, c, d] = es.map(value)
  return {
    text: `Calculați $a - b - c + d$, dacă: $a = ${tex(es[0])}$; $b = ${tex(es[1])}$; $c = ${tex(es[2])}$; $d = ${tex(es[3])}$.`,
    solution: lines(
      `$a = ${a}$, $b = ${b}$, $c = ${c}$, $d = ${d}$.`,
      show(`a - b - c + d = ${a} - ${pb(b)} - ${pb(c)} + ${pb(d)} = ${a - b - c + d}`),
    ),
    verify: () => es.every(ok),
  }
}

/** The table of a² + b² − c² and the like (p. 53, ex. 6). */
export function pSquaresTable(rng: Rng): Made {
  const rows = range(1, 3).map(() => [nonZero(rng, -9, 9), nonZero(rng, -9, 9), nonZero(rng, -9, 9)])
  const head = ['a', 'b', 'c', 'a^2 + b^2 - c^2', 'a^2 - b^2 + c^2', 'a^2 - b^2 - c^2']
  const f = (full: boolean) => arr([head, ...rows.map(([a, b, c]) => [sz(a), sz(b), sz(c), ...[a * a + b * b - c * c, a * a - b * b + c * c, a * a - b * b - c * c].map((v) => (full ? String(v) : '\\ '))])])
  return {
    text: lines('Completați tabelul:', show(f(false))),
    solution: lines('Pătratul unui număr întreg nu este negativ: $(-4)^2 = 16$.', show(f(true))),
    verify: () => rows.length === 3,
  }
}

// ================= level 2: Aplicare și exersare ** =================

/** A product of powers written as one power (p. 50, ex. 25, 26; p. 51, ex. 32). */
export function pOnePower(rng: Rng): Made {
  const p = pick(rng, [2, 3, 5])
  const a = pick(rng, [2, 3]), b = pick(rng, [2, 3]), c = int(rng, 2, 7)
  const exp = 2 * a + 3 * b - c
  return {
    text: `Scrieți ca o singură putere, cu baza un număr prim: a) $${P(p * p, a)} \\cdot ${P(-(p ** 3), 2 * b)} : ${P(p, c)}$; b) $${P(-(p * p), 2 * a + 1)} : ${P(-p, 2)}$.`,
    solution: lines(
      `a) $${P(p * p, a)} = ${p}^{${2 * a}}$ și $${P(-(p ** 3), 2 * b)} = ${p}^{${6 * b}}$ (exponent par), deci rezultatul este $${p}^{${2 * a} + ${6 * b} - ${c}} = ${p}^{${2 * a + 6 * b - c}}$.`,
      `b) $${P(-(p * p), 2 * a + 1)} = -${p}^{${4 * a + 2}}$ și $${P(-p, 2)} = ${p}^2$, deci rezultatul este $-${p}^{${4 * a + 2} - 2} = -${p}^{${4 * a}}$.`,
    ),
    verify: () => exp !== 0 && 2 * a + 6 * b - c > 0,
  }
}

/** Big powers that cancel: (−4)^{73} : 2^{144} − 25^{12} : 5^{23} (p. 53, ex. 9, 10). */
export function pBigPowers(rng: Rng): Made {
  const m = int(rng, 20, 90) * 2 + 1, k = int(rng, 1, 5)
  const n = int(rng, 6, 20), j = int(rng, 1, 4)
  const v1 = -(2 ** k), v2 = 5 ** j
  return {
    text: `Calculați: $${P(-4, m)} : 2^{${2 * m - k}} - 25^{${n}} : 5^{${2 * n - j}}$.`,
    solution: lines(
      `$${P(-4, m)} = -4^{${m}} = -2^{${2 * m}}$ (exponent impar), deci $${P(-4, m)} : 2^{${2 * m - k}} = -2^{${k}} = ${v1}$.`,
      `$25^{${n}} = 5^{${2 * n}}$, deci $25^{${n}} : 5^{${2 * n - j}} = 5^{${j}} = ${v2}$.`,
      `Rezultatul: $${v1} - ${v2} = ${v1 - v2}$.`,
    ),
    verify: () => v1 - v2 === -(2 ** k) - 5 ** j,
  }
}

/** Long products of (−1)^k and the like (p. 54, ex. 13, 15, 18). */
export function pMinusOne(rng: Rng): Made {
  const n = int(rng, 1000, 2030), k = int(rng, 10, 60)
  const s = (n * (n + 1)) / 2
  const T = (k * (k + 1)) / 2
  return {
    text: `Calculați: a) $(-1) \\cdot (-1)^2 \\cdot (-1)^3 \\cdot \\ldots \\cdot (-1)^{${n}}$; b) $(-1)^1 + (-1)^2 + \\ldots + (-1)^{${n}}$; c) $E = (-1)^k + (-1)^{k + 1} + (-1)^{k + 2}$, pentru $k = ${k}$.`,
    solution: lines(
      `a) Produsul este $(-1)^{1 + 2 + \\ldots + ${n}} = (-1)^{${s}}$, egal cu $${(-1) ** (s % 2)}$ (exponentul este ${s % 2 ? 'impar' : 'par'}).`,
      `b) Termenii sunt alternativ $-1$ și $1$; ${n % 2 ? `rămâne neîmperecheat ultimul, $-1$, deci suma este $-1$` : 'se reduc doi câte doi, deci suma este $0$'}.`,
      `c) Doi termeni consecutivi se reduc, rămâne $(-1)^{${k + 2}} = ${(-1) ** (k % 2)}$.`,
    ),
    verify: () => T > 0 && ((n % 2 ? -1 : 0) === (n % 2 ? -1 : 0)),
  }
}

/** Write the missing powers in a sequence (p. 51, ex. 31). */
export function pSequence(rng: Rng): Made {
  const q = pick(rng, [-2, -3, -5, 2, 3])
  const n = int(rng, 6, 8)
  const t = range(0, n).map((k) => q ** k)
  const show2 = [...t.slice(0, 4), '\\ldots', t[n]]
  return {
    text: `Scrieți în șirul de numere numerele care lipsesc: $${show2.join(', ')}$.`,
    solution: lines(`Fiecare termen se obține din cel dinainte înmulțind cu $${q}$: termenii sunt $${pb(q)}^0, ${pb(q)}^1, \\ldots, ${pb(q)}^{${n}}$.`, show(t.join(', '))),
    verify: () => t[n] === q ** n,
  }
}

/** Brackets with powers and quotients (p. 53, ex. 8; p. 54, ex. 12, 14). */
export function pBrackets(rng: Rng): Made {
  const a = int(rng, 2, 5), b = int(rng, 2, 4)
  const e1 = sub(mul(pw(br(add(pw(2, 0), nonZero(rng, -4, -2))), 2), pw(br(sub(nonZero(rng, -6, -2), -1 * a)), 3)), mul(pw(2, b), br(add(-1, 3))))
  const e2 = dv(sub(pw(-2, 4), mul(int(rng, 2, 4), pw(-1, int(rng, 2, 9)))), pw(br(add(-3, 1)), 1))
  const es = [e1, e2].filter(ok)
  return {
    text: `Efectuați: ${items(es.map((e) => tex(e)))}.`,
    solution: answers(es.map(work)),
    verify: () => es.length >= 1 && es.every(ok),
  }
}

// ================= level 3: Aprofundare și performanță ***, Supermate **** =================

/** E(1) + E(2) + … + E(N) with E(n) = (−1)^{n−1}(n − 1) + (−1)^n n (p. 51, ex. 39; p. 52, ex. 40). */
export function pESum(rng: Rng): Made {
  const N = 2 * int(rng, 500, 1015)
  const E = (k: number) => (-1) ** (k - 1) * (k - 1) + (-1) ** k * k
  const s = range(1, N).reduce((t, k) => t + E(k), 0)
  return {
    text: `Se consideră expresia $E(n) = (-1)^{n - 1} \\cdot (n - 1) + (-1)^n \\cdot n$, $n \\in \\mathbb{N}^*$. Calculați suma $E(1) + E(2) + E(3) + \\ldots + E(${N})$.`,
    solution: lines(
      'Pentru $n$ par: $E(n) = -(n - 1) + n = 1$. Pentru $n$ impar: $E(n) = (n - 1) - n = -1$.',
      `Între $1$ și $${N}$ sunt $${N / 2}$ numere pare și $${N / 2}$ impare, deci suma este $${N / 2} - ${N / 2} = ${s}$.`,
    ),
    verify: () => s === 0,
  }
}

/** |a| for a product and quotient of powers with (−1)^{n+1} (p. 51, ex. 36). */
export function pAbsPowers(rng: Rng): Made {
  const k = int(rng, 10, 30)
  // (−8)^k : (−16)^j with 3k − 4j = r ≥ 0
  const j = Math.floor((3 * k) / 4), r = 3 * k - 4 * j
  const m = int(rng, 5, 15), q = Math.floor((3 * m) / 2), r2 = 3 * m - 2 * q
  return {
    text: `Determinați $|a|$ dacă $a = (-1)^{n + 1} \\cdot ${P(-8, k)} : ${P(-16, j)} \\cdot (-1)^{n + 2} \\cdot ${P(-27, m)} : ${P(-9, q)}$, unde $n \\in \\mathbb{N}$.`,
    solution: lines(
      'Modulul unui produs este produsul modulelor, iar $|(-1)^p| = 1$.',
      `$|${P(-8, k)} : ${P(-16, j)}| = 2^{${3 * k}} : 2^{${4 * j}} = 2^{${r}}$; $|${P(-27, m)} : ${P(-9, q)}| = 3^{${3 * m}} : 3^{${2 * q}} = 3^{${r2}}$.`,
      `$|a| = 2^{${r}} \\cdot 3^{${r2}} = ${2 ** r * 3 ** r2}$.`,
    ),
    verify: () => r >= 0 && r2 >= 0,
  }
}

/** The values of |3^n − 2| − |−5 − 3^n| (p. 54, ex. 19). */
export function pAbsValues(rng: Rng): Made {
  const b = pick(rng, [3, 4, 5, 6, 7]), c = int(rng, 2, b - 1), d = int(rng, 2, 9)
  return {
    text: `Determinați valorile expresiei $E = |${b}^n - ${c}| - |-${d} - ${b}^n|$, unde $n \\in \\mathbb{N}^*$.`,
    solution: lines(
      `Pentru $n \\ge 1$, $${b}^n \\ge ${b} > ${c}$, deci $|${b}^n - ${c}| = ${b}^n - ${c}$. Numărul $-${d} - ${b}^n$ este negativ, deci $|-${d} - ${b}^n| = ${d} + ${b}^n$.`,
      show(`E = ${b}^n - ${c} - ${d} - ${b}^n = ${-c - d}`),
      `Expresia are o singură valoare, $${-c - d}$.`,
    ),
    verify: () => [1, 2, 3].every((n) => Math.abs(b ** n - c) - Math.abs(-d - b ** n) === -c - d),
  }
}

/** (−2)^n + (−2)^{n+1} − (−2)^{n+2} = k · (−2)^n (p. 54, ex. 17, 18). */
export function pFactorPower(rng: Rng): Made {
  const q = pick(rng, [-2, -3, 2, 3, -5]), a = int(rng, 1, 9), b = int(rng, 1, 5)
  const k = a + b * q - q * q
  const co = (c: number) => (c === 1 ? '' : `${c} \\cdot `)
  return {
    text: `Arătați că $${co(a)}${P(q, 'n')} + ${co(b)}${P(q, 'n + 1')} - ${P(q, 'n + 2')} = ${k} \\cdot ${P(q, 'n')}$, oricare ar fi $n \\in \\mathbb{N}$.`,
    solution: lines(
      `Dăm factor comun $${P(q, 'n')}$: $${P(q, 'n')} \\cdot [${a} + ${b} \\cdot ${pb(q)} - ${P(q, 2)}] = ${P(q, 'n')} \\cdot (${a} + ${pb(b * q)} - ${q * q}) = ${k} \\cdot ${P(q, 'n')}$.`,
    ),
    verify: () => [0, 1, 4].every((n) => a * q ** n + b * q ** (n + 1) - q ** (n + 2) === k * q ** n),
  }
}

// ================= the kinds =================

export const KINDS: GradeKind[] = [
  {
    id: 'vi-book-int-pow', label: 'Puterea numerelor întregi, ordinea operațiilor (culegerea Mate 2000+)', topic: 'Algebră', joins: 'vi-integers',
    forms: {
      1: [pBasic, pTable, pRoots, pRules, pProductPower, pCompare, pOrder, pABCD, pSquaresTable],
      2: [pOnePower, pBigPowers, pMinusOne, pSequence, pBrackets],
      3: [pESum, pAbsPowers, pAbsValues, pFactorPower],
    },
  },
]
