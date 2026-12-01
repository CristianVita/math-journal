// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), part II, chapter "Mulțimea numerelor întregi", unit 3
// "Operații cu numere întregi (2)", photographed by the user on 30 November 2026 (`…\1 Multimea numerelor intregi\3.1`,
// `3.2`): multiplying (pp. 34–38) and dividing integers (pp. 39–41). Levels by the stars of the sections (* = 1,
// ** = 2, *** and **** = 3). The forms join `vi-integers` (through `bookProportion`). Every form names its page and
// exercise. Skipped: the questions of theory (p. 34, ex. 1, 5, 7; p. 35, ex. 9, 14; p. 39, ex. 5), placing brackets
// (p. 36, ex. 23), the proofs and the olympiad problems (p. 37, ex. 33–36; p. 38, ex. 38–39; p. 41, ex. 24).
import type { Made } from './generators'
import { int, nonZero, pick, shuffle, type Rng } from './tex'
import { add, br, chain, dv, mul, ok, sub, tex, value, work, type Node } from './intExpr'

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
const pz = (v: number) => (v === 0 ? "0" : `(${sz(v)})`)
const par = (v: number) => (v < 0 ? `(${v})` : `${v}`)
const items = (xs: string[]) => xs.map((t, i) => `${L[i]}) $${t}$`).join('; ')
const answers = (xs: string[]) => lines(...xs.map((t, i) => `${L[i]}) $${t}$`))
/** thousands with a thin space, as the book prints them */
const big = (v: number) => (Math.abs(v) >= 10000 ? (v < 0 ? '-' : '') + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,') : String(v))
const divisors = (v: number) => range(1, Math.abs(v)).filter((d) => v % d === 0)
const arr = (rows: string[][]) =>
  `\\begin{array}{|c|${'c|'.repeat(rows[0].length - 1)}}\\hline ${rows.map((r) => r.join(' & ')).join(' \\\\ \\hline ')} \\\\ \\hline\\end{array}`

const SIGN_RULE = 'Produsul (sau câtul) a două numere de același semn este pozitiv, iar al două numere de semne contrare este negativ.'

// ================= level 1: Înțelegere * =================

/** Products of two integers (p. 34, ex. 3; p. 35, ex. 13). */
export function mMulPairs(rng: Rng): Made {
  const ps = range(1, 8).map((i) => [i === 8 ? 0 : nonZero(rng, -45, 45), nonZero(rng, -25, 25)] as [number, number])
  const plain = ps.map(() => rng() < 0.3)
  const w = ([a, b]: [number, number], i: number) => `${plain[i] ? a : pz(a)} \\cdot ${pz(b)}`
  return {
    text: `Efectuați: ${items(ps.map(w))}.`,
    solution: lines(SIGN_RULE, answers(ps.map((p, i) => `${w(p, i)} = ${p[0] * p[1] === 0 ? '0' : `${p[0] * p[1] < 0 ? '-' : '+'}(${Math.abs(p[0])} \\cdot ${Math.abs(p[1])}) = ${p[0] * p[1]}`}`))),
    verify: () => ps.every(([a, b]) => a * b === b * a),
  }
}

/** The table of a, b and a · b, some products given (p. 34, ex. 2). */
export function mMulTable(rng: Rng): Made {
  const cols = range(1, 7).map(() => {
    const a = nonZero(rng, -60, 60), b = nonZero(rng, -30, 30)
    return { v: [a, b, a * b], hide: rng() < 0.6 ? 2 : pick(rng, [0, 1]) }
  })
  const head = ['a', 'b', 'a \\cdot b']
  const table = (full: boolean) => arr(head.map((h, r) => [h, ...cols.map((c) => (full || c.hide !== r ? String(c.v[r]) : '\\ '))]))
  return {
    text: lines('Completați tabelul următor:', show(table(false))),
    solution: lines('Lipsește produsul: înmulțim. Lipsește un factor: împărțim produsul la celălalt factor.', show(table(true))),
    verify: () => cols.every((c) => c.v[0] * c.v[1] === c.v[2]),
  }
}

/** The products, natural or only integer (p. 34, ex. 6). */
export function mNorZ(rng: Rng): Made {
  const ps = range(1, 7).map((i) => [i === 5 ? 0 : nonZero(rng, -140, 140), nonZero(rng, -12, 12)] as [number, number])
  return {
    text: `Efectuați operațiile și precizați, pentru fiecare, dacă rezultatul este număr natural sau numai număr întreg: ${items(ps.map(([a, b]) => `${par(a)} \\cdot ${par(b)}`))}.`,
    solution: answers(ps.map(([a, b]) => `${par(a)} \\cdot ${par(b)} = ${a * b} ${a * b >= 0 ? `\\in \\mathbb{N}` : `\\in \\mathbb{Z} \\setminus \\mathbb{N}`}`)),
    verify: () => ps.some(([a]) => a === 0),
  }
}

/** a · (b − c) in two ways: the distributivity (p. 34, ex. 8). */
export function mTwoWays(rng: Rng): Made {
  const xs = range(1, 4).map(() => [nonZero(rng, -9, 9), nonZero(rng, -9, 9), nonZero(rng, -9, 9)] as [number, number, number])
  const plus = xs.map(() => rng() < 0.5)
  const w = ([a, b, c]: number[], i: number) => `${par(a)} \\cdot (${b} ${plus[i] ? '+' : '-'} ${par(c)})`
  return {
    text: `Calculați în două moduri: ${items(xs.map(w))}.`,
    solution: answers(xs.map(([a, b, c], i) => {
      const inner = plus[i] ? b + c : b - c
      return `${w([a, b, c], i)} = ${par(a)} \\cdot ${par(inner)} = ${a * inner};\\quad ${par(a)} \\cdot ${par(b)} ${plus[i] ? '+' : '-'} ${par(a)} \\cdot ${par(c)} = ${a * b} ${plus[i] ? '+' : '-'} ${par(a * c)} = ${a * inner}`
    })),
    verify: () => xs.every(([a, b, c]) => a * (b - c) === a * b - a * c),
  }
}

/** Products of three factors (p. 35, ex. 10, 12). */
export function mThree(rng: Rng): Made {
  const xs = range(1, 6).map((i) => [nonZero(rng, -12, 12), i === 6 ? 0 : nonZero(rng, -9, 9), nonZero(rng, -15, 15)])
  return {
    text: `Efectuați: ${items(xs.map((f) => f.map(pz).join(' \\cdot ')))}.`,
    solution: lines(
      'Produsul este negativ când are un număr impar de factori negativi și pozitiv când are un număr par; dacă un factor este $0$, produsul este $0$.',
      answers(xs.map((f) => `${f.map(pz).join(' \\cdot ')} = ${f[0] * f[1] * f[2]}`)),
    ),
    verify: () => xs.every((f) => (f[0] * f[1] * f[2] < 0) === (f.filter((x) => x < 0).length % 2 === 1 && !f.includes(0))),
  }
}

/** The order of the operations: products before sums (p. 35, ex. 11). */
export function mOrderOps(rng: Rng): Made {
  const es: Node[] = [
    add(nonZero(rng, -9, 9), mul(nonZero(rng, -9, 9), int(rng, 2, 9))),
    sub(nonZero(rng, -20, 20), mul(int(rng, 2, 9), nonZero(rng, -9, 9))),
    add(mul(nonZero(rng, -9, 9), nonZero(rng, -9, 9)), mul(int(rng, 2, 9), nonZero(rng, -9, 9))),
    sub(mul(nonZero(rng, -9, 9), nonZero(rng, -9, 9)), mul(int(rng, 2, 9), int(rng, 2, 12))),
    sub(chain('*', int(rng, 2, 5), nonZero(rng, -5, 5), int(rng, 2, 5)), mul(nonZero(rng, -5, 5), nonZero(rng, -5, 5))),
  ]
  return {
    text: `Efectuați, ținând cont de ordinea efectuării operațiilor: ${items(es.map((e) => tex(e)))}.`,
    solution: lines('Întâi înmulțirile, apoi adunările și scăderile.', answers(es.map(work))),
    verify: () => es.every(ok),
  }
}

/** A common factor: k·a − k·b − k·1 (p. 35, ex. 15; p. 36, ex. 21). */
export function mCommon(rng: Rng): Made {
  const k1 = int(rng, 101, 499), a = int(rng, 100, 300)
  const k2 = int(rng, 101, 299), b = int(rng, 100, 400)
  const k3 = int(rng, 101, 399), c = int(rng, 20, 90), d = 100 - c
  return {
    text: `Calculați, dând factor comun: a) $${k1} \\cdot ${a + 1} - ${k1} \\cdot ${a} - ${k1} \\cdot ${pz(1)}$; b) $-${k2} \\cdot ${b + 1} + ${k2} \\cdot ${b}$; c) $${k3} \\cdot ${pz(c)} + ${d} \\cdot ${pz(k3)}$; d) $-${k3} \\cdot ${pz(-c)} + ${pz(d)} \\cdot ${pz(-k3)}$.`,
    solution: answers([
      `${k1} \\cdot (${a + 1} - ${a} - 1) = ${k1} \\cdot 0 = 0`,
      `${k2} \\cdot (-${b + 1} + ${b}) = ${k2} \\cdot (-1) = -${k2}`,
      `${k3} \\cdot (${c} + ${d}) = ${k3} \\cdot 100 = ${big(k3 * 100)}`,
      `${k3} \\cdot ${c} - ${d} \\cdot ${k3} = ${k3} \\cdot (${c} - ${d}) = ${k3 * (c - d)}`,
    ]),
    verify: () => -k3 * -c + d * -k3 === k3 * (c - d),
  }
}

/** Divisions of integers (p. 39, ex. 1; p. 40, ex. 7). */
export function mDivPairs(rng: Rng): Made {
  const ps = range(1, 8).map((i) => {
    const b = nonZero(rng, -60, 60), q = i === 8 ? 0 : nonZero(rng, -150, 150)
    return [b * q, b] as [number, number]
  })
  const plain = ps.map(() => rng() < 0.4)
  const w = ([a, b]: [number, number], i: number) => `${big(a)} : ${plain[i] ? par(b) : pz(b)}`
  return {
    text: `Efectuați: ${items(ps.map(w))}.`,
    solution: lines(SIGN_RULE, answers(ps.map((p, i) => `${w(p, i)} = ${p[0] === 0 ? '0' : `${p[0] / p[1] < 0 ? '-' : '+'}(${big(Math.abs(p[0]))} : ${Math.abs(p[1])}) = ${p[0] / p[1]}`}`))),
    verify: () => ps.every(([a, b]) => Number.isInteger(a / b)),
  }
}

/** The table of a : (k), m : a and 2a + c (p. 40, ex. 6, 9). */
export function mDivTable(rng: Rng): Made {
  const k = pick(rng, [-5, -4, -2, 5, 4, -10])
  const m = pick(rng, [-2000, 1000, -3000, 4000, 6000])
  const pool = range(-60, 60).map((x) => x * 10 * Math.abs(k)).filter((a) => a !== 0 && m % a === 0)
  const as = shuffle(rng, pool).slice(0, 6)
  const c = 10 * int(rng, 5, 30)
  const rows = [['a', ...as.map(String)], [`a : ${pz(k)}`, ...as.map((a) => String(a / k))], [`${m} : a`, ...as.map((a) => String(m / a))], [`2 \\cdot a + ${c}`, ...as.map((a) => String(2 * a + c))]]
  return {
    text: lines('Efectuați calculele și completați tabelul:', show(arr(rows.map((r, i) => (i === 0 ? r : [r[0], ...r.slice(1).map(() => '\\ ')]))))),
    solution: show(arr(rows)),
    verify: () => as.every((a) => Number.isInteger(m / a) && Number.isInteger(a / k)),
  }
}

/** Find x in a division (p. 40, ex. 10). */
export function mFindX(rng: Rng): Made {
  const xs = range(1, 6).map((i) => {
    const b = nonZero(rng, -15, 15), q = i === 3 ? 0 : nonZero(rng, -12, 12)
    return { a: b * q, b, q, kind: i % 3 }
  })
  const w = ({ a, b, q, kind }: (typeof xs)[number]) => (kind === 0 ? `x : ${par(b)} = ${q}` : kind === 1 && q !== 0 ? `${a} : x = ${q}` : `${a} : ${par(b)} = x`)
  const s = ({ a, b, q, kind }: (typeof xs)[number]) =>
    kind === 0 ? `x = ${q} \\cdot ${par(b)} = ${a}` : kind === 1 && q !== 0 ? `x = ${a} : ${par(q)} = ${b}` : `x = ${q}`
  return {
    text: `Înlocuiți pe $x$ cu numărul corespunzător astfel încât să obțineți propoziții adevărate: ${items(xs.map(w))}.`,
    solution: lines('Deîmpărțitul este câtul înmulțit cu împărțitorul; împărțitorul este deîmpărțitul împărțit la cât.', answers(xs.map(s))),
    verify: () => xs.every(({ a, b, q }) => a === b * q),
  }
}

/** (a + b) : c in two ways (p. 40, ex. 8). */
export function mDivTwoWays(rng: Rng): Made {
  const xs = range(1, 4).map(() => {
    const c = nonZero(rng, -15, 15)
    return [c * nonZero(rng, -30, 30), c * nonZero(rng, -30, 30), c] as [number, number, number]
  })
  return {
    text: `Efectuați în două moduri calculele: ${items(xs.map(([a, b, c]) => `(${a} ${b < 0 ? '-' : '+'} ${Math.abs(b)}) : ${par(c)}`))}.`,
    solution: answers(xs.map(([a, b, c]) => `(${a} ${b < 0 ? '-' : '+'} ${Math.abs(b)}) : ${par(c)} = ${a + b} : ${par(c)} = ${(a + b) / c};\\quad ${a} : ${par(c)} + ${par(b)} : ${par(c)} = ${a / c} + ${par(b / c)} = ${(a + b) / c}`)),
    verify: () => xs.every(([a, b, c]) => (a + b) / c === a / c + b / c),
  }
}

/** The table of a, b, c and the properties of multiplication (p. 36, ex. 17). */
export function mTable3(rng: Rng): Made {
  const rowsV = range(1, 3).map((i) => [i === 3 ? 0 : nonZero(rng, -60, 60), nonZero(rng, -12, 12), nonZero(rng, -250, 250)])
  const head = ['a', 'b', 'c', 'a \\cdot b', 'b \\cdot c', '(a \\cdot b) \\cdot c', 'a \\cdot (b \\cdot c)', 'a \\cdot b + a \\cdot c', 'a \\cdot (b + c)']
  const full = rowsV.map(([a, b, c]) => [a, b, c, a * b, b * c, a * b * c, a * b * c, a * b + a * c, a * (b + c)].map(String))
  const tbl = (f: boolean) => arr([head, ...full.map((r) => r.map((s, j) => (f || j < 3 ? s : '\\ ')))])
  return {
    text: lines('Completați tabelul:', show(tbl(false))),
    solution: lines('Coloanele $(a \\cdot b) \\cdot c$ și $a \\cdot (b \\cdot c)$ sunt egale (asociativitatea), la fel $a \\cdot b + a \\cdot c$ și $a \\cdot (b + c)$ (distributivitatea).', show(tbl(true))),
    verify: () => rowsV.every(([a, b, c]) => a * b + a * c === a * (b + c)),
  }
}

// ================= level 2: Aplicare și exersare ** =================

/** Brackets with products and quotients (p. 35, ex. 16; p. 36, ex. 22, 26; p. 40, ex. 11, 12, 16; p. 41, ex. 19). */
export function mBrackets(rng: Rng): Made {
  const nz = (lo: number, hi: number) => nonZero(rng, lo, hi)
  // a quotient whose dividend is built to be a multiple of the divisor's value
  const q1 = () => {
    const u = nz(-9, 9)
    const d = br(sub(u, pick(rng, range(1, 9).filter((v) => v !== u))))
    const dvd = value(d)
    const a = nz(-6, 6), b = nz(-6, 6)
    const c = dvd * nz(-5, 5) - a * b
    return dv(br(add(mul(a, b), c), 2), d)
  }
  const es: Node[] = shuffle(rng, [
    mul(br(sub(nz(-9, 9), int(rng, 1, 9))), br(sub(nz(-9, 9), nz(-9, 9)))),
    mul(br(sub(int(rng, 2, 12), mul(int(rng, 2, 6), br(sub(nz(-6, 6), nz(-6, 6))))), 2), br(sub(int(rng, 1, 9), int(rng, 1, 12)))),
    add(sub(nz(-9, 9), mul(nz(-9, 9), br(add(nz(-9, 9), nz(-9, 9))))), mul(br(chain('+', nz(-12, 12), int(rng, 1, 9), nz(-9, 9))), nz(-10, 10))),
    q1(),
    sub(int(rng, 100, 300), mul(int(rng, 2, 9), br(sub(nz(-30, -5), mul(int(rng, 2, 4), br(add(nz(-25, 25), mul(int(rng, 2, 5), int(rng, 2, 7)))))), 2))),
  ]).slice(0, 4)
  return {
    text: `Calculați, eliminând corect parantezele: ${items(es.map((e) => tex(e)))}.`,
    solution: lines('Calculăm întâi parantezele, de la cele din interior; în fiecare, înmulțirile și împărțirile înaintea adunărilor și scăderilor.', answers(es.map(work))),
    verify: () => es.every(ok),
  }
}

/** Products and quotients with given values: ab + ac, a · b known (p. 36, ex. 20, 25, 27; p. 40, ex. 13–15). */
export function mFactorGiven(rng: Rng): Made {
  const a = nonZero(rng, -9, 9), s = a * nonZero(rng, -12, 12)
  const x = nonZero(rng, -15, 15), t = nonZero(rng, -12, 12)
  const p = nonZero(rng, -60, 60), k = pick(rng, [2, 3, 4, 5, 12, -5])
  return {
    text: `a) Știind că $ab + ac = ${s}$ și că $a = ${a}$, calculați $b + c$. b) Știind că $xa + xb - xc = ${x * t}$ și că $a + b - c = ${t}$, aflați $x$. c) Calculați $(${k} \\cdot a) \\cdot b$, știind că $a \\cdot b = ${p}$.`,
    solution: lines(
      `a) $ab + ac = a(b + c)$, deci $${par(a)} \\cdot (b + c) = ${s}$ și $b + c = ${s} : ${par(a)} = ${s / a}$.`,
      `b) $x(a + b - c) = ${x * t}$, deci $x \\cdot ${par(t)} = ${x * t}$ și $x = ${x}$.`,
      `c) $(${k} \\cdot a) \\cdot b = ${k} \\cdot (a \\cdot b) = ${k} \\cdot ${par(p)} = ${k * p}$.`,
    ),
    verify: () => Number.isInteger(s / a) && x * t / t === x,
  }
}

/** A number multiplied and added (p. 40, ex. 17). */
export function mLinearStory(rng: Rng): Made {
  const x = nonZero(rng, -150, 150), k = int(rng, 2, 9), c = int(rng, 50, 400)
  const r = k * x + c
  return {
    text: `Aflați numărul întreg despre care se știe că, înmulțindu-l cu $${k}$ și adunând rezultatul la $${c}$, se obține $${r}$.`,
    solution: lines(
      `Dacă numărul este $x$: $${k}x + ${c} = ${r}$.`,
      show(`${k}x = ${r} - ${c} = ${r - c} \\Rightarrow x = ${r - c} : ${k} = ${x}`),
    ),
    verify: () => k * x + c === r,
  }
}

/** a = a product of signed factors, |a| and −a (p. 36, ex. 24). */
export function mAbsProduct(rng: Rng): Made {
  const f1 = range(1, 4).map(() => nonZero(rng, -7, 7)), f2 = range(1, 3).map(() => nonZero(rng, -6, 6)), f3 = [nonZero(rng, -5, 5), nonZero(rng, -5, 5)]
  const e = add(sub(chain('*', ...f1), chain('*', ...f2)), chain('*', ...f3))
  const a = value(e)
  return {
    text: `Dacă $a = ${tex(e)}$, calculați $|a|$ și $-a$.`,
    solution: lines(show(`a = ${work(e)}`), `$|a| = ${Math.abs(a)}$, iar $-a = ${-a}$.`),
    verify: () => ok(e),
  }
}

/** Long sums, then a division (p. 41, ex. 20, 21). */
export function mSumsDiv(rng: Rng): Made {
  const m = int(rng, 20, 500), N = 2 * m
  const k = 2 * int(rng, 10, 49)
  const g = (k * (k + 1)) / 2
  return {
    text: `Calculați: a) $(+1) + (-2) + (+3) + (-4) + \\ldots + (-${N})$; b) $[(+1) + (+2) + \\ldots + (+${N})] : ${N + 1}$; c) $(-1 - 2 - 3 - \\ldots - ${k}) : (-${k + 1})$; d) $(-2 - 4 - 6 - \\ldots - ${2 * k}) : (-${k + 1})$.`,
    solution: lines(
      `a) Grupăm câte doi: $${m}$ grupe egale cu $-1$, deci $${-m}$.`,
      `b) $1 + 2 + \\ldots + ${N} = \\frac{${N} \\cdot ${N + 1}}{2} = ${m} \\cdot ${N + 1}$, deci rezultatul este $${m}$.`,
      `c) $-\\frac{${k} \\cdot ${k + 1}}{2} = ${-g}$, iar $${-g} : (-${k + 1}) = ${k / 2}$.`,
      `d) Suma este dublul celei de la c): $${-2 * g} : (-${k + 1}) = ${k}$.`,
    ),
    verify: () => g / (k + 1) === k / 2,
  }
}

// ================= level 3: Aprofundare și performanță ***, Supermate **** =================

/** The sign of long products (p. 37, ex. 29). */
export function mSignProduct(rng: Rng): Made {
  const n1 = int(rng, 1000, 2030), n2 = n1 + 1
  const s = pick(rng, [3, 5, 6, 7]), m = s * int(rng, 100, 400)
  const cnt = m / s
  return {
    text: `Stabiliți semnul numerelor întregi: $a = \\underbrace{(-1) \\cdot (-1) \\cdot \\ldots \\cdot (-1)}_{${n1}\\text{ factori}}$; $b = \\underbrace{(-1) \\cdot (-1) \\cdot \\ldots \\cdot (-1)}_{${n2}\\text{ factori}}$; $c = (-${s}) \\cdot (-${2 * s}) \\cdot (-${3 * s}) \\cdot \\ldots \\cdot (-${m})$.`,
    solution: lines(
      'Un produs de factori nenuli este pozitiv când numărul factorilor negativi este par și negativ când este impar.',
      `$a$ are $${n1}$ factori negativi, deci $a ${n1 % 2 ? '< 0' : '> 0'}$; $b$ are $${n2}$, deci $b ${n2 % 2 ? '< 0' : '> 0'}$.`,
      `$c$ are $${m} : ${s} = ${cnt}$ factori, toți negativi, deci $c ${cnt % 2 ? '< 0' : '> 0'}$.`,
    ),
    verify: () => cnt * s === m,
  }
}

/** Big common factors and a trick with consecutive numbers (p. 37, ex. 31, 32). */
export function mBigCalc(rng: Rng): Made {
  const r = pick(rng, [11111, 22222, 33333, 44444, 55555]), a = int(rng, 101, 299), b = a - 100
  const N = int(rng, 1000, 2030)
  return {
    text: `Calculați: a) $${big(r)} \\cdot ${a} + ${big(r)} \\cdot (-${b})$; b) $${N} + ${N + 1} \\cdot ${N} - ${N + 2} \\cdot ${N - 1}$.`,
    solution: lines(
      `a) $${big(r)} \\cdot (${a} - ${b}) = ${big(r)} \\cdot 100 = ${big(r * 100)}$.`,
      `b) Notăm $n = ${N}$: $n + (n + 1) \\cdot n - (n + 2)(n - 1) = n + n^2 + n - (n^2 + n - 2) = n + 2 = ${N + 2}$.`,
    ),
    verify: () => N + (N + 1) * N - (N + 2) * (N - 1) === N + 2,
  }
}

/** (x − a)(y + b) = c and xy + kx = m in integers (p. 38, ex. 41; p. 41, ex. 23). */
export function mDiophantine(rng: Rng): Made {
  const a = int(rng, 1, 6), b = int(rng, 1, 6), c = pick(rng, [-6, 6, -4, 4, -10, 10, 8, -8])
  const pairs = divisors(c).flatMap((d) => [[d, c / d], [-d, -c / d]]).map(([u, v]) => [u + a, v - b])
  const k = int(rng, 2, 7), m = pick(rng, [2, 3, 5, 7, -2, -3, -5])
  const p2 = divisors(m).flatMap((d) => [[d, m / d], [-d, -m / d]]).map(([x, w]) => [x, w - k])
  return {
    text: `Determinați numerele întregi $x$ și $y$, știind că: a) $(x - ${a})(y + ${b}) = ${c}$; b) $xy + ${k}x = ${m}$.`,
    solution: lines(
      `a) $x - ${a}$ și $y + ${b}$ sunt divizori întregi ai lui $${c}$, cu produsul $${c}$. Perechile $(x, y)$: ${pairs.map(([x, y]) => `$(${x}, ${y})$`).join(', ')}.`,
      `b) $x(y + ${k}) = ${m}$, deci $x$ și $y + ${k}$ sunt divizori ai lui $${m}$: ${p2.map(([x, y]) => `$(${x}, ${y})$`).join(', ')}.`,
    ),
    verify: () => pairs.every(([x, y]) => (x - a) * (y + b) === c) && p2.every(([x, y]) => x * y + k * x === m),
  }
}

/** a + kb = p and ka + b = q (p. 41, ex. 22). */
export function mSystem(rng: Rng): Made {
  const k = int(rng, 2, 6), a = nonZero(rng, -9, 9), b = nonZero(rng, -9, 9)
  const p = a + k * b, q = k * a + b
  return {
    text: `Determinați numerele întregi $a$ și $b$, știind că: $a + ${k}b = ${p}$ și $${k}a + b = ${q}$.`,
    solution: lines(
      `Adunăm relațiile: $${k + 1}a + ${k + 1}b = ${p + q}$, deci $a + b = ${(p + q) / (k + 1)}$.`,
      k - 1 === 1 ? `Le scădem: $b - a = ${p - q}$.` : `Le scădem: $${k - 1}b - ${k - 1}a = ${p - q}$, deci $b - a = ${(p - q) / (k - 1)}$.`,
      `Atunci $b = (${(p + q) / (k + 1)} + ${par((p - q) / (k - 1))}) : 2 = ${b}$ și $a = ${a}$.`,
    ),
    verify: () => a + k * b === p && k * a + b === q,
  }
}

/** x + 2x + … + kx = S (p. 41, ex. 18). */
export function mRepeatAdd(rng: Rng): Made {
  const k = int(rng, 5, 12), x = nonZero(rng, -40, 40)
  const g = (k * (k + 1)) / 2
  return {
    text: `Un număr întreg se adună cu dublul său, rezultatul se adună cu triplul numărului inițial, noul rezultat se adună cu de patru ori numărul inițial și așa mai departe. Ultima dată se adună cu de $${k}$ ori numărul inițial. Aflați numărul inițial, știind că suma obținută în final este $${g * x}$.`,
    solution: lines(
      `$x + 2x + 3x + \\ldots + ${k}x = (1 + 2 + \\ldots + ${k})x = ${g}x$.`,
      show(`${g}x = ${g * x} \\Rightarrow x = ${g * x} : ${g} = ${x}`),
    ),
    verify: () => g * x / g === x,
  }
}

/** (an² + bn + c) : (n + d) is an integer (p. 41, ex. 25). */
export function mPolyDiv(rng: Rng): Made {
  const a = int(rng, 1, 3), d = int(rng, 1, 4), e = nonZero(rng, -6, 6), r = pick(rng, [5, 6, 7, 10, 12, -5, -7, 9])
  // (n + d)(an + e) + r
  const b = a * d + e, c = d * e + r
  const ns = divisors(r).flatMap((t) => [t - d, -t - d]).sort((x, y) => x - y)
  const term = (k: number, s: string, first = false) => (k === 0 ? '' : `${k < 0 ? (first ? '-' : ' - ') : first ? '' : ' + '}${Math.abs(k) === 1 && s ? '' : Math.abs(k)}${s}`)
  const num = `${term(a, 'n^2', true)}${term(b, 'n')}${term(c, '')}`
  return {
    text: `Determinați numerele întregi $n$ pentru care $\\frac{${num}}{n + ${d}} \\in ${'\\mathbb{Z}'}$.`,
    solution: lines(
      `Scriem numărătorul cu ajutorul lui $n + ${d}$: $${num} = (n + ${d})(${term(a, 'n', true)}${term(e, '')})${term(r, '')}$.`,
      `Atunci fracția este $${term(a, 'n', true)}${term(e, '')} + \\frac{${r}}{n + ${d}}$, deci $n + ${d}$ trebuie să fie divizor al lui $${r}$: $n + ${d} \\in \\{${divisors(r).flatMap((t) => [-t, t]).sort((x, y) => x - y).join(', ')}\\}$.`,
      `$n \\in \\{${ns.join(', ')}\\}$`,
    ),
    verify: () => ns.every((m) => (a * m * m + b * m + c) % (m + d) === 0),
  }
}

// ================= the kinds =================

export const KINDS: GradeKind[] = [
  {
    id: 'vi-book-int-mul', label: 'Înmulțirea și împărțirea numerelor întregi (culegerea Mate 2000+)', topic: 'Algebră', joins: 'vi-integers',
    forms: {
      1: [mMulPairs, mMulTable, mNorZ, mTwoWays, mThree, mOrderOps, mCommon, mDivPairs, mDivTable, mFindX, mDivTwoWays, mTable3],
      2: [mBrackets, mFactorGiven, mLinearStory, mAbsProduct, mSumsDiv],
      3: [mSignProduct, mBigCalc, mDiophantine, mSystem, mRepeatAdd, mPolyDiv],
    },
  },
]
