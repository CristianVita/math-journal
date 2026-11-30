// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), chapter 1 "Mulțimi", photographed by the user on 28 November
// 2026 (`clasa6\Mate2000+ Consolidare (Paralela 45)\Partea I\Algebra\1 Multimi`): lessons 1.1–1.4 (pp. 15–27) and the tests of the
// chapter (pp. 28–32). The levels follow the stars of the sections (* = 1, ** = 2, *** and **** = 3); the tests, which
// have no stars, go by their content. Every kind joins `vi-sets` (grade6.ts): the forms come after its own nine.
// Every form names its page and exercise. Skipped: the Venn diagrams to read (p. 24, ex. 1), the proofs (p. 22, ex. 16)
// and the olympiad problems (p. 27, ex. 40–44).
import type { Made } from './generators'
import { de, gcd, int, pick, shuffle, type Rng } from './tex'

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

type El = number | string
const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const show = (tex: string) => `$$${tex}$$`
const range = (lo: number, hi: number) => (hi < lo ? [] : Array.from({ length: hi - lo + 1 }, (_, i) => lo + i))
const ord = <T extends El>(xs: T[]): T[] => [...new Set(xs)].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
const sample = (rng: Rng, lo: number, hi: number, n: number) => ord(shuffle(rng, range(lo, hi)).slice(0, n))
const cup = <T extends El>(a: T[], b: T[]) => ord([...a, ...b])
const cap = <T extends El>(a: T[], b: T[]) => ord(a.filter((x) => b.includes(x)))
const minus = <T extends El>(a: T[], b: T[]) => ord(a.filter((x) => !b.includes(x)))
const same = <T extends El>(a: T[], b: T[]) => ord(a).join() === ord(b).join()
const sub = <T extends El>(a: T[], b: T[]) => a.every((x) => b.includes(x))
/** A set written out: \{1, 2, 3\}, or the empty set. */
const set = (xs: El[]) => (xs.length ? `\\{${xs.join(', ')}\\}` : '\\varnothing')
const card = (s: string) => `\\operatorname{card}${s.length > 1 ? `(${s})` : ` ${s}`}`
const N = '\\mathbb{N}'
const NS = '\\mathbb{N}^*'
const divisors = (n: number) => range(1, n).filter((d) => n % d === 0)
const D = (n: number) => `D_{${n}}`
const coef = (k: number) => (k === 1 ? '' : String(k))
const isSq = (n: number) => Number.isInteger(Math.sqrt(n))
const subsets = <T,>(xs: T[]): T[][] =>
  xs.reduce<T[][]>((acc, x) => [...acc, ...acc.map((s) => [...s, x])], [[]]).sort((a, b) => a.length - b.length)
const L = 'abcdefgh'

/** A statement to be judged true or false, with the reason. */
type Claim = { tex: string; ok: boolean; why: string }
const claimList = (cs: Claim[], num = false) => cs.map((c, i) => `${num ? `${i + 1})` : `${L[i]})`} ${c.tex}`).join('; ') + '.'
const verdicts = (cs: Claim[], num = false) =>
  cs.map((c, i) => `${num ? `${i + 1})` : `${L[i]})`} ${c.ok ? 'Adevărată' : 'Falsă'}: ${c.why}.`)
const is = (x: El, S: string, yes: boolean) => `$${x} ${yes ? '\\in' : '\\notin'} ${S}$`
/** Why X ⊂ Y holds or not: a witness when it does not. */
const inclWhy = (X: string, xs: number[], Y: string, ys: number[]) => {
  const out = xs.find((x) => !ys.includes(x))
  return out === undefined ? `orice element al lui $${X}$ este element al lui $${Y}$` : `$${out} \\in ${X}$, dar $${out} \\notin ${Y}$`
}

// ================= level 1: Înțelegere * =================

const WORDS = ['profesor', 'geometrie', 'caiet', 'culegere', 'creion', 'manual', 'calculator', 'telefon', 'elefant', 'papagal', 'ceasornic', 'microscop', 'trandafir', 'margarete']

/** The set of the letters of two words, and how many (p. 16, ex. 1). */
export function setsWordLetters(rng: Rng): Made {
  const [u, v] = shuffle(rng, WORDS).slice(0, 2)
  const A = [...new Set(u)]
  const B = [...new Set(v)]
  return {
    text: `Scrieți mulțimea literelor din care este format cuvântul: a) *${u}*; b) *${v}*. Câte elemente are fiecare mulțime?`,
    solution: lines(
      'Fiecare literă se scrie o singură dată, chiar dacă apare de mai multe ori în cuvânt.',
      `a) ${show(`A = ${set(A)}, \\quad ${card('A')} = ${A.length}`)}`,
      `b) ${show(`B = ${set(B)}, \\quad ${card('B')} = ${B.length}`)}`,
    ),
    verify: () => A.length === new Set(u).size && B.length === new Set(v).size && A.every((c) => u.includes(c)),
  }
}

/** The set of the digits of two numbers (p. 16, ex. 2). */
export function setsNumberDigits(rng: Rng): Made {
  const make = () => {
    const pool = shuffle(rng, range(0, 9)).slice(0, int(rng, 3, 5))
    let s = String(pick(rng, pool.filter((d) => d > 0)))
    for (let n = int(rng, 6, 8); s.length < n; ) s += pick(rng, pool)
    return s
  }
  const [a, b] = [make(), make()]
  const digits = (s: string) => ord([...s].map(Number))
  const [A, B] = [digits(a), digits(b)]
  return {
    text: `Scrieți mulțimea cifrelor din care sunt formate numerele: a) $${a}$; b) $${b}$. Precizați cardinalul fiecărei mulțimi.`,
    solution: lines(
      'O cifră care se repetă se scrie o singură dată în mulțime:',
      `a) ${show(`A = ${set(A)}, \\quad ${card('A')} = ${A.length}`)}`,
      `b) ${show(`B = ${set(B)}, \\quad ${card('B')} = ${B.length}`)}`,
    ),
    verify: () => [...a].every((c) => A.includes(Number(c))) && [...b].every((c) => B.includes(Number(c))),
  }
}

/** Two sets written out: ∈, ∉, "and", "or" (p. 16, ex. 5, 7, 8). */
export function setsTruthElements(rng: Rng): Made {
  for (;;) {
    const A = sample(rng, 0, 12, 4)
    const B = sample(rng, 0, 12, 4)
    const both = cap(A, B)
    if (both.length < 1 || both.length > 2) continue
    const inA = (x: number) => A.includes(x)
    const inB = (x: number) => B.includes(x)
    const u = pick(rng, [...A, int(rng, 0, 12)])
    const v = pick(rng, [...B, int(rng, 0, 12)])
    const t = pick(rng, [...minus(B, A), int(rng, 0, 12)])
    const w = pick(rng, [pick(rng, both), pick(rng, A), pick(rng, B)])
    const [y, z] = [int(rng, 0, 12), int(rng, 0, 12)]
    const p = int(rng, 2, 9)
    const power: Claim = rng() < 0.5
      ? { tex: `$${p}^{0} \\in A$`, ok: inA(1), why: `$${p}^{0} = 1$ și ${is(1, 'A', inA(1))}` }
      : { tex: `$1^{${p + 2000}} \\in B$`, ok: inB(1), why: `$1^{${p + 2000}} = 1$ și ${is(1, 'B', inB(1))}` }
    const cs: Claim[] = [
      { tex: `$${u} \\in A$`, ok: inA(u), why: is(u, 'A', inA(u)) },
      { tex: `$${v} \\notin B$`, ok: !inB(v), why: is(v, 'B', inB(v)) },
      { tex: `$${t} \\in A$`, ok: inA(t), why: is(t, 'A', inA(t)) },
      power,
      { tex: `$${w} \\in A$ și $${w} \\in B$`, ok: inA(w) && inB(w), why: `${is(w, 'A', inA(w))} și ${is(w, 'B', inB(w))}` },
      { tex: `$${y} \\in A$ sau $${z} \\in B$`, ok: inA(y) || inB(z), why: `${is(y, 'A', inA(y))} și ${is(z, 'B', inB(z))}` },
    ]
    return {
      text: `Fie mulțimile $A = ${set(A)}$ și $B = ${set(B)}$. Scrieți valoarea de adevăr a propozițiilor: ${claimList(cs)}`,
      solution: lines(...verdicts(cs)),
      verify: () => cs[0].ok === A.includes(u) && cs[4].ok === (A.includes(w) && B.includes(w)),
    }
  }
}

/** Sets written out, to be written with a property of their elements (p. 16, ex. 6; p. 26, ex. 32). */
export function setsByProperty(rng: Rng): Made {
  const make = (k: number): { els: number[]; prop: string } => {
    if (k === 0) {
      const n = int(rng, 4, 9)
      return { els: range(0, n), prop: `\\{x \\in ${N} \\mid x \\le ${n}\\}` }
    }
    if (k === 1) {
      const m = int(rng, 3, 6)
      return { els: range(0, m).map((i) => 2 * i), prop: `\\{2k \\mid k \\in ${N},\\ k \\le ${m}\\}` }
    }
    if (k === 2) {
      const m = int(rng, 3, 6)
      return { els: range(0, m).map((i) => 2 * i + 1), prop: `\\{2k + 1 \\mid k \\in ${N},\\ k \\le ${m}\\}` }
    }
    if (k === 3) {
      const b = int(rng, 2, 3)
      const m = int(rng, 3, b === 2 ? 6 : 5)
      return { els: range(0, m).map((i) => b ** i), prop: `\\{${b}^k \\mid k \\in ${N},\\ k \\le ${m}\\}` }
    }
    if (k === 4) {
      const m = int(rng, 4, 6)
      return { els: range(0, m).map((i) => i * i), prop: `\\{k^2 \\mid k \\in ${N},\\ k \\le ${m}\\}` }
    }
    if (k === 5) {
      const d = int(rng, 3, 9)
      const m = int(rng, 3, 6)
      return { els: range(1, m).map((i) => d * i), prop: `\\{${d}k \\mid k \\in ${NS},\\ k \\le ${m}\\}` }
    }
    const a = int(rng, 3, 20)
    const b = a + int(rng, 3, 6)
    return { els: range(a, b), prop: `\\{x \\in ${N} \\mid ${a} \\le x \\le ${b}\\}` }
  }
  const items = shuffle(rng, range(0, 6)).slice(0, 4).map(make)
  const names = 'ABCD'
  return {
    text: `Scrieți următoarele mulțimi cu ajutorul unei proprietăți caracteristice a elementelor: ${items.map((it, i) => `$${names[i]} = ${set(it.els)}$`).join(', ')}.`,
    solution: lines(
      'O proprietate caracteristică spune exact care sunt elementele mulțimii. De exemplu:',
      ...items.map((it, i) => show(`${names[i]} = ${it.prop}`)),
    ),
    verify: () => items.every((it) => it.els.every((x, i) => i === 0 || x > it.els[i - 1])),
  }
}

/** All the subsets of a set with 2 and of one with 3 elements (p. 19, ex. 1; p. 26, ex. 31). */
export function setsAllSubsets(rng: Rng): Made {
  const letters = rng() < 0.5
  const pool: El[] = letters ? ['a', 'b', 'c', 'm', 'n', 'p', 'x', 'y', 'z'] : range(0, 12)
  const [S, T] = [ord(shuffle(rng, pool).slice(0, 2)), ord(shuffle(rng, pool).slice(0, 3))]
  const [sS, sT] = [subsets(S), subsets(T)]
  const write = (ss: El[][]) => ss.map((s) => set(s)).join(',\\ ')
  return {
    text: `Scrieți toate submulțimile mulțimilor: a) $${set(S)}$; b) $${set(T)}$. Câte submulțimi are fiecare?`,
    solution: lines(
      'Mulțimea vidă și mulțimea însăși sunt și ele submulțimi.',
      `a) ${show(write(sS))}`,
      `adică $2^2 = ${sS.length}$ submulțimi.`,
      `b) ${show(write(sT))}`,
      `adică $2^3 = ${sT.length}$ submulțimi.`,
    ),
    verify: () => sS.length === 4 && sT.length === 8 && new Set(sT.map((s) => s.join())).size === 8,
  }
}

/** All X with {a, b} ⊂ X ⊂ S (p. 19, ex. 3). */
export function setsBetween(rng: Rng): Made {
  const S = sample(rng, 1, 15, int(rng, 4, 5))
  const base = ord(shuffle(rng, S).slice(0, 2))
  const rest = minus(S, base)
  const all = subsets(rest).map((r) => ord([...base, ...r]))
  return {
    text: `Scrieți toate mulțimile $X$ care îndeplinesc condițiile: $${set(base)} \\subset X$ și $X \\subset ${set(S)}$.`,
    solution: lines(
      `Mulțimea $X$ conține sigur elementele $${base.join('$ și $')}$ și poate conține oricare dintre elementele $${rest.join(', ')}$ (incluziunea poate fi și egalitate):`,
      all.map((s) => `$${set(s)}$`).join(', '),
      `Sunt $2^${rest.length} = ${all.length}$ mulțimi.`,
    ),
    verify: () => all.length === 2 ** rest.length && all.every((x) => sub(base, x) && sub(x, S)),
  }
}

/** A = {x ∈ ℕ | kx ≤ m}, B = {x ∈ ℕ* | x + a < b}: is one in the other (p. 19, ex. 5). */
export function setsInclusionCheck(rng: Rng): Made {
  const k = int(rng, 2, 4)
  const m = int(rng, 2 * k, 6 * k + k - 1)
  const q = Math.floor(m / k)
  const A = range(0, q)
  const a = int(rng, 1, 6)
  const nB = int(rng, 2, q + 2)
  const b = a + nB + 1
  const B = range(1, b - a - 1)
  const BinA = sub(B, A)
  return {
    text: `Fie mulțimile $A = \\{x \\in ${N} \\mid ${k}x \\le ${m}\\}$ și $B = \\{x \\in ${NS} \\mid x + ${a} < ${b}\\}$. a) Scrieți elementele celor două mulțimi. b) Stabiliți dacă $A \\subset B$ sau $B \\subset A$.`,
    solution: lines(
      `a) Din $${k} \\cdot ${q} = ${k * q} \\le ${m}$ și $${k} \\cdot ${q + 1} = ${k * (q + 1)} > ${m}$ rezultă $x \\le ${q}$, deci $A = ${set(A)}$.`,
      `Din $x + ${a} < ${b}$ rezultă $x < ${b - a}$, iar $x \\ne 0$, deci $B = ${set(B)}$.`,
      `b) $0 \\in A$, dar $0 \\notin B$, deci $A \\not\\subset B$.`,
      BinA ? `Orice element al lui $B$ este element al lui $A$, deci $B \\subset A$.` : `$${nB} \\in B$, dar $${nB} \\notin A$, deci $B \\not\\subset A$: niciuna dintre mulțimi nu este inclusă în cealaltă.`,
    ),
    verify: () =>
      same(A, range(0, 50).filter((x) => k * x <= m)) && same(B, range(1, 50).filter((x) => x + a < b)) && BinA === (nB <= q),
  }
}

/** Which of five sets are equal (p. 19, ex. 6; p. 17, ex. 17). */
export function setsWhichEqual(rng: Rng): Made {
  const p = int(rng, 2, 9)
  const q = p + int(rng, 3, 5)
  const c = int(rng, 1, Math.min(4, p))
  const target = range(p, q)
  type Desc = { tex: string; els: number[] }
  const by = (tex: string, pred: (x: number) => boolean): Desc => ({ tex, els: range(0, 80).filter(pred) })
  const goods: Desc[] = [
    by(`\\{x \\in ${N} \\mid ${p - 1} < x < ${q + 1}\\}`, (x) => p - 1 < x && x < q + 1),
    { tex: set(target), els: target },
    by(`\\{x \\in ${N} \\mid ${p} \\le x \\le ${q}\\}`, (x) => p <= x && x <= q),
    by(`\\{x \\in ${N} \\mid ${p - c} \\le x - ${c} \\le ${q - c}\\}`, (x) => p - c <= x - c && x - c <= q - c),
    by(`\\{x \\in ${N} \\mid ${2 * p - 1} \\le 2x - 1 \\le ${2 * q - 1}\\}`, (x) => 2 * p - 1 <= 2 * x - 1 && 2 * x - 1 <= 2 * q - 1),
  ]
  const bads: Desc[] = [
    by(`\\{x \\in ${N} \\mid ${p} < x \\le ${q}\\}`, (x) => p < x && x <= q),
    { tex: set(range(p, q + 1)), els: range(p, q + 1) },
    by(`\\{x \\in ${N} \\mid ${p} \\le x < ${q}\\}`, (x) => p <= x && x < q),
    by(`\\{x \\in ${N} \\mid ${p - 1} \\le x \\le ${q}\\}`, (x) => p - 1 <= x && x <= q),
  ]
  const chosen = shuffle(rng, [...shuffle(rng, goods).slice(0, 3), ...shuffle(rng, bads).slice(0, 2)])
  const names = 'ABCDE'
  const equal = chosen.map((d, i) => (same(d.els, target) ? names[i] : '')).filter(Boolean)
  return {
    text: `Care dintre mulțimile de mai jos sunt egale? ${chosen.map((d, i) => `$${names[i]} = ${d.tex}$`).join('; ')}.`,
    solution: lines(
      'Scriem elementele fiecărei mulțimi:',
      chosen.map((d, i) => `$${names[i]} = ${set(d.els)}$`).join(', '),
      `Sunt egale mulțimile $${equal.join('$, $')}$ (au aceleași elemente); celelalte au alte elemente.`,
    ),
    verify: () => equal.length === 3 && chosen.filter((d) => !same(d.els, target)).length === 2,
  }
}

/** D_a, D_b, D_c written out (p. 21, ex. 1). */
export function setsDivisorList(rng: Rng): Made {
  const ns = ord(shuffle(rng, range(6, 60).filter((n) => divisors(n).length >= 4)).slice(0, 3))
  return {
    text: `Scrieți mulțimile $${ns.map(D).join('$, $')}$ și precizați cardinalul fiecăreia ($D_n$ este mulțimea divizorilor naturali ai lui $n$).`,
    solution: lines(...ns.map((n) => show(`${D(n)} = ${set(divisors(n))}, \\quad ${card(D(n))} = ${divisors(n).length}`))),
    verify: () => ns.every((n) => divisors(n).every((d) => n % d === 0) && divisors(n).includes(n)),
  }
}

/** True or false: D_a ⊂ D_b (p. 21, ex. 2). */
export function setsDivisorInclusion(rng: Rng): Made {
  const cs: Claim[] = range(1, 4).map(() => {
    const t = int(rng, 0, 2)
    const a = int(rng, 2, 12)
    if (t === 0) {
      const b = a * int(rng, 2, 6)
      return { tex: `$${D(a)} \\subset ${D(b)}$`, ok: true, why: `$${a} \\mid ${b}$, deci orice divizor al lui $${a}$ divide și pe $${b}$` }
    }
    if (t === 1) {
      const b = a * int(rng, 2, 5)
      return { tex: `$${D(b)} \\subset ${D(a)}$`, ok: false, why: `$${b} \\in ${D(b)}$, dar $${b} \\notin ${D(a)}$` }
    }
    const b = pick(rng, range(a + 1, 60).filter((x) => x % a !== 0))
    return { tex: `$${D(a)} \\subset ${D(b)}$`, ok: false, why: `$${a} \\in ${D(a)}$, dar $${a} \\nmid ${b}$, deci $${a} \\notin ${D(b)}$` }
  })
  return {
    text: `Stabiliți valoarea de adevăr a propozițiilor: ${claimList(cs)}`,
    solution: lines(...verdicts(cs)),
    verify: () =>
      cs.every((c) => {
        const [a, b] = (c.tex.match(/\d+/g) ?? []).map(Number)
        return c.ok === sub(divisors(a), divisors(b))
      }),
  }
}

/** M ∪ T = S: every possible M (p. 25, ex. 4). */
export function setsUnionMissing(rng: Rng): Made {
  const S = sample(rng, 1, 12, int(rng, 3, 4))
  const T = ord(shuffle(rng, S).slice(0, int(rng, 1, 2)))
  const must = minus(S, T)
  const sols = subsets(T).map((r) => ord([...must, ...r]))
  return {
    text: `Dacă $M \\cup ${set(T)} = ${set(S)}$, enumerați elementele mulțimii $M$ (scrieți toate posibilitățile).`,
    solution: lines(
      `Mulțimea $M$ are doar elemente din $${set(S)}$. ${must.length === 1 ? `Elementul $${must[0]}$ nu este` : `Elementele $${must.join(', ')}$ nu sunt`} în $${set(T)}$, deci ${must.length === 1 ? 'este' : 'sunt'} sigur în $M$; ${T.length === 1 ? `elementul $${T[0]}$ poate` : `elementele $${T.join('$ și $')}$ pot`} să fie sau nu în $M$:`,
      show(sols.map((s) => `M = ${set(s)}`).join(' \\quad \\text{sau} \\quad ')),
    ),
    verify: () => subsets(S).filter((m) => same(cup(m, T), S)).length === sols.length,
  }
}

/** A ∪ (B ∩ C) and (A ∪ B) ∩ (A ∪ C), or the law the other way (p. 25, ex. 6–7; p. 28, IV.3; p. 29, IV.3). */
export function setsDistributive(rng: Rng): Made {
  for (;;) {
    const unionFirst = rng() < 0.5
    const A = sample(rng, 0, 9, unionFirst ? 2 : 3)
    const B = sample(rng, 0, 12, int(rng, 3, 4))
    const C = sample(rng, 0, 12, int(rng, 3, 4))
    const [o, i] = unionFirst ? ['\\cup', '\\cap'] : ['\\cap', '\\cup']
    const f = unionFirst ? cup : cap
    const g = unionFirst ? cap : cup
    const BC = g(B, C)
    const left = f(A, BC)
    const [AB, AC] = [f(A, B), f(A, C)]
    const right = g(AB, AC)
    if (!BC.length || !left.length || same(left, A) || !AB.length || !AC.length) continue
    return {
      text: `Fie $A = ${set(A)}$, $B = ${set(B)}$ și $C = ${set(C)}$. a) Determinați $B ${i} C$ și $A ${o} (B ${i} C)$. b) Determinați $A ${o} B$, $A ${o} C$ și $(A ${o} B) ${i} (A ${o} C)$. c) Comparați rezultatele. Ce observați?`,
      solution: lines(
        `a) ${show(`B ${i} C = ${set(BC)}, \\quad A ${o} (B ${i} C) = ${set(left)}`)}`,
        `b) ${show(`A ${o} B = ${set(AB)}, \\quad A ${o} C = ${set(AC)}, \\quad (A ${o} B) ${i} (A ${o} C) = ${set(right)}`)}`,
        `c) Rezultatele sunt egale: $A ${o} (B ${i} C) = (A ${o} B) ${i} (A ${o} C)$.`,
      ),
      verify: () => same(left, right),
    }
  }
}

/** True or false: finite and infinite sets, D_0, M_0, the empty set (p. 21; p. 29, I; p. 30, I). */
export function setsFiniteInfinite(rng: Rng): Made {
  const pool: (() => Claim)[] = [
    () => {
      const n = int(rng, 2, 99)
      return { tex: `Mulțimea divizorilor numărului $${n}$ este o mulțime finită.`, ok: true, why: `divizorii lui $${n}$ sunt printre numerele $1, 2, \\ldots, ${n}$` }
    },
    () => {
      const n = int(rng, 2, 20)
      return { tex: `Mulțimea multiplilor numărului $${n}$ este o mulțime infinită.`, ok: true, why: `$${n} \\cdot k$ este multiplu al lui $${n}$ pentru orice $k \\in ${N}$` }
    },
    () => ({ tex: 'Mulțimea multiplilor numărului $0$ este o mulțime infinită.', ok: false, why: `$M_0 = \\{0\\}$ are un singur element` }),
    () => ({ tex: 'Mulțimea divizorilor numărului $0$ este o mulțime finită.', ok: false, why: `orice număr natural divide pe $0$, deci $D_0 = ${N}$` }),
    () => {
      const a = int(rng, 2, 20)
      const b = a + int(rng, 1, 3)
      const odd = range(a + 1, b - 1).filter((x) => x % 2 === 1)
      return {
        tex: `Mulțimea numerelor naturale impare mai mari decât $${a}$ și mai mici decât $${b}$ este mulțimea vidă.`,
        ok: !odd.length,
        why: odd.length ? `mulțimea este $${set(odd)}$` : `între $${a}$ și $${b}$ nu există numere impare`,
      }
    },
    () => ({ tex: 'Mulțimea vidă este submulțime a oricărei mulțimi.', ok: true, why: 'mulțimea vidă nu are elemente care să nu fie în cealaltă mulțime' }),
    () => ({ tex: 'Dacă $A$ și $B$ sunt două puncte distincte, atunci segmentul $AB$ este o mulțime finită de puncte.', ok: false, why: 'un segment are o infinitate de puncte' }),
    () => {
      const m = int(rng, 3, 7)
      const r = int(rng, 1, m - 1)
      const X = int(rng, 50, 150)
      const ok = (X - r) % m === 0
      return {
        tex: `Dacă $A$ este mulțimea numerelor de forma $${m}n + ${r}$, unde $n \\in ${N}$, atunci $${X} \\in A$.`,
        ok,
        why: ok ? `$${X} = ${m} \\cdot ${(X - r) / m} + ${r}$` : `$${X}$ dă restul $${X % m}$ la împărțirea cu $${m}$, nu $${r}$`,
      }
    },
  ]
  const cs = shuffle(rng, pool).slice(0, 4).map((f) => f())
  return {
    text: lines('Stabiliți dacă afirmațiile sunt adevărate (A) sau false (F):', ...cs.map((c, i) => `${L[i]}) ${c.tex}`)),
    solution: lines(...cs.map((c, i) => `${L[i]}) ${c.ok ? 'A' : 'F'}: ${c.why}.`)),
    verify: () => cs.every((c) => typeof c.ok === 'boolean'),
  }
}

/** {x, y, c} = {p^e1, p^e2, p^e3}: x + y and x · y (p. 28, II.4). */
export function setsEqualSum(rng: Rng): Made {
  const p = pick(rng, [2, 3, 5])
  const es = shuffle(rng, range(0, p === 5 ? 3 : 4)).slice(0, 3)
  const vals = es.map((e) => p ** e)
  const c = pick(rng, vals)
  const [x, y] = vals.filter((v) => v !== c)
  return {
    text: `Dacă $\\{x, y, ${c}\\} = \\{${es.map((e) => `${p}^{${e}}`).join(', ')}\\}$, calculați $x + y$ și $x \\cdot y$.`,
    solution: lines(
      `Calculăm puterile: $${es.map((e, i) => `${p}^{${e}} = ${vals[i]}`).join('$, $')}$.`,
      `Mulțimile sunt egale, deci $\\{x, y\\} = ${set(ord([x, y]))}$ (adică $x$ și $y$ sunt cele două numere rămase, în orice ordine).`,
      show(`x + y = ${x} + ${y} = ${x + y}, \\quad x \\cdot y = ${x} \\cdot ${y} = ${x * y}`),
    ),
    verify: () => same([x, y, c], vals) && x !== y,
  }
}

// ================= level 2: Aplicare și exersare ** =================

/** B = {x | x = f(a), a ∈ A} and C = {y | y = g(a), a ∈ A} (p. 17, ex. 10, 12; p. 26, ex. 28). */
export function setsFromFormula(rng: Rng): Made {
  const A = sample(rng, 0, 5, int(rng, 3, 4))
  const k = int(rng, 2, 5)
  const c = int(rng, 1, 9)
  const fs = shuffle(rng, [
    { tex: '2^a + a', at: (a: number) => `2^{${a}} + ${a}`, f: (a: number) => 2 ** a + a },
    { tex: `${k}a + ${c}`, at: (a: number) => `${k} \\cdot ${a} + ${c}`, f: (a: number) => k * a + c },
    { tex: `a^2 + ${c}`, at: (a: number) => `${a}^2 + ${c}`, f: (a: number) => a * a + c },
    { tex: '3^a', at: (a: number) => `3^{${a}}`, f: (a: number) => 3 ** a },
    { tex: `2a + 1`, at: (a: number) => `2 \\cdot ${a} + 1`, f: (a: number) => 2 * a + 1 },
  ]).slice(0, 2)
  const [B, C] = fs.map((f) => ord(A.map(f.f)))
  return {
    text: `Fie $A = ${set(A)}$, $B = \\{x \\mid x = ${fs[0].tex},\\ a \\in A\\}$ și $C = \\{y \\mid y = ${fs[1].tex},\\ a \\in A\\}$. Scrieți elementele mulțimilor $B$ și $C$ și precizați cardinalul lor.`,
    solution: lines(
      'Înlocuim $a$, pe rând, cu fiecare element al lui $A$:',
      show(A.map((a) => `${fs[0].at(a)} = ${fs[0].f(a)}`).join(',\\quad ')),
      show(`B = ${set(B)}, \\quad ${card('B')} = ${B.length}`),
      show(A.map((a) => `${fs[1].at(a)} = ${fs[1].f(a)}`).join(',\\quad ')),
      show(`C = ${set(C)}, \\quad ${card('C')} = ${C.length}`),
    ),
    verify: () => B.length === A.length && C.length === A.length,
  }
}

/** How many elements: {x ∈ ℕ | x < n}, {x ∈ ℕ | a ≤ x ≤ b}… with large numbers (p. 17, ex. 13; p. 31, II.1). */
export function setsCardRange(rng: Rng): Made {
  type It = { tex: string; c: number; why: string; pred: (x: number) => boolean }
  const pool: (() => It)[] = [
    () => {
      const n = int(rng, 100, 2030)
      return { tex: `\\{x \\in ${N} \\mid x < ${n}\\}`, c: n, why: `0, 1, \\ldots, ${n - 1}`, pred: (x) => x < n }
    },
    () => {
      const n = int(rng, 100, 2030)
      return { tex: `\\{x \\in ${NS} \\mid x \\le ${n}\\}`, c: n, why: `1, 2, \\ldots, ${n}`, pred: (x) => x >= 1 && x <= n }
    },
    () => {
      const a = int(rng, 2, 50)
      const b = a + int(rng, 10, 2000)
      return { tex: `\\{x \\in ${N} \\mid ${a} \\le x \\le ${b}\\}`, c: b - a + 1, why: `${a}, ${a + 1}, \\ldots, ${b}`, pred: (x) => a <= x && x <= b }
    },
    () => {
      const a = int(rng, 2, 50)
      const b = a + int(rng, 10, 2000)
      return { tex: `\\{x \\in ${N} \\mid ${a} < x < ${b}\\}`, c: b - a - 1, why: `${a + 1}, ${a + 2}, \\ldots, ${b - 1}`, pred: (x) => a < x && x < b }
    },
    () => {
      const a = int(rng, 2, 50)
      const b = a + int(rng, 10, 2000)
      return { tex: `\\{x \\in ${N} \\mid ${a} < x \\le ${b}\\}`, c: b - a, why: `${a + 1}, ${a + 2}, \\ldots, ${b}`, pred: (x) => a < x && x <= b }
    },
    () => {
      const a = int(rng, 2, 50)
      const b = a + int(rng, 10, 2000)
      return { tex: `\\{x \\in ${N} \\mid ${a} \\le x < ${b}\\}`, c: b - a, why: `${a}, ${a + 1}, \\ldots, ${b - 1}`, pred: (x) => a <= x && x < b }
    },
  ]
  const items = shuffle(rng, pool).slice(0, 4).map((f) => f())
  const names = 'ABCD'
  return {
    text: `Aflați cardinalul mulțimilor: ${items.map((it, i) => `$${names[i]} = ${it.tex}$`).join('; ')}.`,
    solution: lines(
      'De la $m$ la $n$ (inclusiv) sunt $n - m + 1$ numere naturale.',
      ...items.map((it, i) => show(`${names[i]} = \\{${it.why}\\}, \\quad ${card(names[i])} = ${it.c}`)),
    ),
    verify: () => items.every((it) => range(0, 2200).filter(it.pred).length === it.c),
  }
}

/** A = {x ∈ ℕ* | x² ≤ m}, B = {x ∈ ℕ | x³ ≤ n}: the four operations (p. 25, ex. 18; p. 27, ex. 38; p. 29, III). */
export function setsSquaresCubes(rng: Rng): Made {
  const k = int(rng, 3, 7)
  const m = int(rng, k * k, (k + 1) ** 2 - 1)
  const j = int(rng, 2, 4)
  const n = int(rng, j ** 3, (j + 1) ** 3 - 1)
  const A = range(1, k)
  const B = range(0, j)
  return {
    text: `Fie $A = \\{x \\in ${NS} \\mid x^2 \\le ${m}\\}$ și $B = \\{x \\in ${N} \\mid x^3 \\le ${n}\\}$. Aflați: a) $A$ și $B$; b) $A \\cup B$, $A \\cap B$, $A \\setminus B$, $B \\setminus A$.`,
    solution: lines(
      `a) $${k}^2 = ${k * k} \\le ${m}$, iar $${k + 1}^2 = ${(k + 1) ** 2} > ${m}$, deci $A = ${set(A)}$ (fără $0$, pentru că $x \\in ${NS}$).`,
      `$${j}^3 = ${j ** 3} \\le ${n}$, iar $${j + 1}^3 = ${(j + 1) ** 3} > ${n}$, deci $B = ${set(B)}$.`,
      `b) ${show(`A \\cup B = ${set(cup(A, B))}, \\quad A \\cap B = ${set(cap(A, B))}`)}`,
      show(`A \\setminus B = ${set(minus(A, B))}, \\quad B \\setminus A = ${set(minus(B, A))}`),
    ),
    verify: () => same(A, range(1, 20).filter((x) => x * x <= m)) && same(B, range(0, 20).filter((x) => x ** 3 <= n)),
  }
}

/** Fill in ⊂, ⊃, ⊄ or = between pairs of sets (p. 20, ex. 14). */
export function setsSymbols(rng: Rng): Made {
  const A = sample(rng, 1, 9, 4)
  const B = ord(shuffle(rng, A).slice(0, 2))
  const C = [pick(rng, B)]
  const D = ord([...B, pick(rng, minus(A, B))])
  const E = [B[1], B[0]]
  const F = ord([pick(rng, B), pick(rng, minus(range(1, 9), A))])
  const sets: Record<string, number[]> = { A, B, C, D, E, F }
  const rel = (x: string, y: string) => {
    const [X, Y] = [sets[x], sets[y]]
    if (same(X, Y)) return '='
    if (sub(X, Y)) return '\\subset'
    if (sub(Y, X)) return '\\supset'
    return '\\not\\subset'
  }
  const pairs = shuffle(rng, [['A', 'B'], ['C', 'A'], ['B', 'D'], ['B', 'E'], ['C', 'D'], ['E', 'A'], ['F', 'A'], ['B', 'F'], ['D', 'C'], ['A', 'D']]).slice(0, 6)
  return {
    text: `Fie mulțimile: $A = ${set(A)}$, $B = ${set(B)}$, $C = ${set(C)}$, $D = ${set(D)}$, $E = ${set(E)}$, $F = ${set(F)}$. Completați spațiile punctate cu unul dintre simbolurile „$\\subset$”, „$\\supset$”, „$\\not\\subset$”, „$=$”: ${pairs.map(([x, y], i) => `${L[i]}) $${x} \\ldots ${y}$`).join('; ')}.`,
    solution: lines(
      'Două mulțimi sunt egale dacă au aceleași elemente (ordinea nu contează, de aceea $B = E$).',
      ...pairs.map(([x, y], i) => `${L[i]}) $${x} ${rel(x, y)} ${y}$`),
    ),
    verify: () => same(B, E) && rel('B', 'E') === '=' && rel('F', 'A') === '\\not\\subset',
  }
}

/** A, B by a property, C written out: ∈, ∉, ⊂, ⊆, ⊄ (p. 20, ex. 15). */
export function setsTruthInclusion(rng: Rng): Made {
  const a = int(rng, 3, 6)
  const b = int(rng, 1, 3)
  const c = b + int(rng, 3, 4)
  const d = int(rng, 4, 7)
  const A = range(1, a)
  const B = range(b, c - 1)
  const C = range(1, d)
  const u = int(rng, 0, a + 1)
  const v = int(rng, 0, c)
  const p = int(rng, 0, a)
  const P = [p, p + 1]
  const w = int(rng, b - 1, c - 2)
  const W = [w, w + 1, w + 2]
  const z = int(rng, d - 1, d + 2)
  const cs: Claim[] = [
    { tex: `$${u} \\in A$`, ok: A.includes(u), why: is(u, 'A', A.includes(u)) },
    { tex: `$${v} \\notin B$`, ok: !B.includes(v), why: is(v, 'B', B.includes(v)) },
    { tex: `$${set(P)} \\subset A$`, ok: sub(P, A), why: inclWhy(set(P), P, 'A', A) },
    { tex: `$${set(W)} \\subseteq B$`, ok: sub(W, B), why: inclWhy(set(W), W, 'B', B) },
    { tex: `$\\varnothing \\subset C$`, ok: true, why: 'mulțimea vidă este submulțime a oricărei mulțimi' },
    { tex: `$C \\supset A$`, ok: sub(A, C), why: inclWhy('A', A, 'C', C) },
    { tex: `$B \\not\\subset C$`, ok: !sub(B, C), why: inclWhy('B', B, 'C', C) },
    { tex: `$\\{1, ${z}\\} \\not\\subset C$`, ok: !sub([1, z], C), why: inclWhy(`\\{1, ${z}\\}`, [1, z], 'C', C) },
  ]
  return {
    text: `Fie $A = \\{x \\mid x \\in ${NS},\\ x \\le ${a}\\}$; $B = \\{x \\mid x \\in ${N},\\ ${b} \\le x < ${c}\\}$; $C = ${set(C)}$. Care dintre următoarele propoziții sunt adevărate și care sunt false? ${claimList(cs)}`,
    solution: lines(show(`A = ${set(A)}, \\quad B = ${set(B)}`), ...verdicts(cs)),
    verify: () => cs[2].ok === (p >= 1 && p + 1 <= a) && cs[5].ok === (a <= d),
  }
}

/** M = {a, a + d, …, last}: its cardinal and the subsets with one element less (p. 19, ex. 8). */
export function setsSubsetsOfSize(rng: Rng): Made {
  const n = int(rng, 5, 7)
  const a = int(rng, 1, 20)
  const d = int(rng, 2, 12)
  const M = range(0, n - 1).map((i) => a + i * d)
  const last = M[n - 1]
  const subs = M.map((x) => M.filter((y) => y !== x))
  return {
    text: `Fie $M = \\{${a}, ${a + d}, ${a + 2 * d}, \\ldots, ${last}\\}$ (numerele cresc din $${d}$ în $${d}$). a) Scrieți cardinalul mulțimii $M$. b) Scrieți toate submulțimile mulțimii $M$ formate din câte $${n - 1}$ elemente.`,
    solution: lines(
      `a) ${show(`M = ${set(M)}, \\quad ${card('M')} = (${last} - ${a}) : ${d} + 1 = ${n}`)}`,
      `b) O submulțime cu $${n - 1}$ elemente se obține lăsând deoparte un singur element al lui $M$; sunt $${n}$ astfel de submulțimi:`,
      ...subs.map((s) => show(set(s))),
    ),
    verify: () => (last - a) / d + 1 === n && subs.length === n && subs.every((s) => s.length === n - 1),
  }
}

/** {x + a, 2x − b} = {p, q}: x (p. 28, I.2; p. 19, ex. 13). */
export function setsEqualFindX(rng: Rng): Made {
  for (;;) {
    const x = int(rng, 3, 15)
    const a = int(rng, 1, 9)
    const b = int(rng, 1, 9)
    const vals = ord([x + a, 2 * x - b])
    if (vals.length < 2 || 2 * x - b < 0) continue
    const works = (v: number) => {
      const y = v - a
      const other = vals.find((t) => t !== v)!
      return y >= 0 && 2 * y - b === other
    }
    if (vals.filter(works).length !== 1) continue
    const lines2 = vals.map((v) => {
      const y = v - a
      const other = vals.find((t) => t !== v)!
      if (y < 0) return `Dacă $x + ${a} = ${v}$, atunci $x$ nu ar fi număr natural.`
      return works(v)
        ? `Dacă $x + ${a} = ${v}$, atunci $x = ${y}$ și $2x - ${b} = 2 \\cdot ${y} - ${b} = ${other}$: convine.`
        : `Dacă $x + ${a} = ${v}$, atunci $x = ${y}$, dar $2x - ${b} = ${2 * y - b} \\ne ${other}$: nu convine.`
    })
    return {
      text: `Determinați numărul natural $x$ pentru care mulțimile $\\{x + ${a}, 2x - ${b}\\}$ și $${set(vals)}$ sunt egale.`,
      solution: lines('Elementul $x + ' + a + '$ trebuie să fie unul dintre cele două numere.', ...lines2, `Deci $x = ${x}$.`),
      verify: () => same([x + a, 2 * x - b], vals),
    }
  }
}

/** Sets given by divisors: x + a ∈ D_n, x ∈ D_m with x + b ∈ D_k, x | t with cx + d ≤ e (p. 21, ex. 3–4). */
export function setsDivisorConditions(rng: Rng): Made {
  const n = pick(rng, [12, 15, 18, 20, 24, 28, 30, 36])
  const a = int(rng, 1, 3)
  const A = range(1, n).filter((x) => n % (x + a) === 0)
  const m = pick(rng, [10, 12, 20, 24, 30])
  const k = pick(rng, [12, 18, 24, 36])
  const b = int(rng, 1, 4)
  const B = divisors(m).filter((x) => k % (x + b) === 0)
  const t = pick(rng, [14, 18, 20, 24, 30])
  const c = int(rng, 2, 3)
  const d = int(rng, 1, 5)
  const e = int(rng, 8, 25)
  const C = divisors(t).filter((x) => c * x + d <= e)
  return {
    text: `Determinați mulțimile: $A = \\{x \\mid x \\in ${NS},\\ x + ${a} \\in ${D(n)}\\}$; $B = \\{x \\in ${D(m)} \\mid x + ${b} \\in ${D(k)}\\}$; $C = \\{x \\mid x \\in ${N},\\ x \\mid ${t},\\ ${c}x + ${d} \\le ${e}\\}$.`,
    solution: lines(
      `$${D(n)} = ${set(divisors(n))}$. Cum $x \\ge 1$, avem $x + ${a} \\ge ${a + 1}$, deci $x + ${a} \\in ${set(divisors(n).filter((v) => v >= a + 1))}$ și $A = ${set(A)}$.`,
      `$${D(m)} = ${set(divisors(m))}$ și $${D(k)} = ${set(divisors(k))}$. Păstrăm divizorii $x$ ai lui $${m}$ pentru care $x + ${b}$ divide pe $${k}$: $B = ${set(B)}$.`,
      `$${D(t)} = ${set(divisors(t))}$. Din $${c}x + ${d} \\le ${e}$ rezultă $${c}x \\le ${e - d}$, deci $x \\le ${Math.floor((e - d) / c)}$ și $C = ${set(C)}$.`,
    ),
    verify: () => A.every((x) => n % (x + a) === 0) && C.every((x) => t % x === 0 && c * x + d <= e) && sub(B, divisors(m)),
  }
}

/** {x ∈ ℕ | (x + a) | n} and {x ∈ ℕ | (2x + b) | m} (p. 21, ex. 6; p. 22, ex. 9). */
export function setsLinearDivides(rng: Rng): Made {
  const n = pick(rng, [12, 18, 20, 24, 28, 30, 36, 40, 42, 48, 50, 60])
  const a = int(rng, 1, 4)
  const m = pick(rng, [9, 15, 21, 25, 27, 35, 45, 63, 75])
  const b = pick(rng, [1, 3, 5])
  const dA = divisors(n).filter((v) => v >= a)
  const dB = divisors(m).filter((v) => v >= b)
  const A = dA.map((v) => v - a)
  const B = dB.map((v) => (v - b) / 2)
  return {
    text: `Determinați mulțimile $A = \\{x \\mid x \\in ${N},\\ (x + ${a}) \\mid ${n}\\}$ și $B = \\{x \\mid x \\in ${N},\\ (2x + ${b}) \\mid ${m}\\}$.`,
    solution: lines(
      `$x + ${a}$ este un divizor al lui $${n}$ cel puțin egal cu $${a}$: $x + ${a} \\in ${set(dA)}$, deci $A = ${set(A)}$.`,
      `$2x + ${b}$ este un divizor al lui $${m}$ cel puțin egal cu $${b}$ (divizorii lui $${m}$ sunt impari, deci $x$ iese natural): $2x + ${b} \\in ${set(dB)}$, deci $B = ${set(B)}$.`,
    ),
    verify: () =>
      same(A, range(0, 100).filter((x) => n % (x + a) === 0)) && same(B, range(0, 100).filter((x) => m % (2 * x + b) === 0)),
  }
}

/** {x ∈ ℕ | (x + a) | (bx + c)}: x + a divides c − ab (p. 22, ex. 8). */
export function setsDividesLinear(rng: Rng): Made {
  const one = () => {
    const a = int(rng, 1, 5)
    const b = int(rng, 2, 5)
    const r = pick(rng, [6, 8, 10, 12, 14, 15, 18, 20, 24])
    return { a, b, c: a * b + r, r }
  }
  const [P, Q] = [one(), one()]
  const solve = ({ a, b, c, r }: { a: number; b: number; c: number; r: number }, X: string) => {
    const ds = divisors(r).filter((v) => v >= a)
    return {
      els: ds.map((v) => v - a),
      text: lines(
        `$(x + ${a}) \\mid (x + ${a})$, deci $(x + ${a}) \\mid ${b}(x + ${a}) = ${b}x + ${a * b}$. Cum $(x + ${a}) \\mid (${b}x + ${c})$, el divide și diferența:`,
        show(`(x + ${a}) \\mid (${b}x + ${c}) - (${b}x + ${a * b}) = ${r}`),
        `Deci $x + ${a} \\in ${set(ds)}$ (divizorii lui $${r}$ cel puțin egali cu $${a}$) și $${X} = ${set(ds.map((v) => v - a))}$.`,
      ),
    }
  }
  const [sA, sB] = [solve(P, 'A'), solve(Q, 'B')]
  return {
    text: `Determinați mulțimile: $A = \\{x \\mid x \\in ${N},\\ (x + ${P.a}) \\mid (${P.b}x + ${P.c})\\}$; $B = \\{x \\mid x \\in ${N},\\ (x + ${Q.a}) \\mid (${Q.b}x + ${Q.c})\\}$.`,
    solution: lines(sA.text, sB.text),
    verify: () =>
      same(sA.els, range(0, 300).filter((x) => (P.b * x + P.c) % (x + P.a) === 0)) &&
      same(sB.els, range(0, 300).filter((x) => (Q.b * x + Q.c) % (x + Q.a) === 0)),
  }
}

/** A = {mk + r} and the squares, or two progressions with a common factor: A ∩ B = ∅ (p. 25, ex. 9–12; p. 30, IV.2). */
export function setsDisjointResidues(rng: Rng): Made {
  if (rng() < 0.5) {
    const m = pick(rng, [3, 4, 5, 7, 8])
    const sq = ord(range(0, m - 1).map((t) => (t * t) % m))
    const r = pick(rng, range(0, m - 1).filter((t) => !sq.includes(t))) + m * int(rng, 0, 3)
    return {
      text: `Fie $A = \\{x \\mid x = ${m}k + ${r},\\ k \\in ${N}\\}$ și $B = \\{y \\mid y = n^2,\\ n \\in ${N}\\}$. Arătați că $A$ și $B$ sunt mulțimi disjuncte.`,
      solution: lines(
        `Elementele lui $A$ dau restul $${r % m}$ la împărțirea cu $${m}$. Un număr $n$ dă la împărțirea cu $${m}$ unul dintre resturile $0, 1, \\ldots, ${m - 1}$, iar $n^2$ dă atunci restul lui $${range(0, m - 1).map((t) => `${t}^2`).join(', ')}$, adică unul dintre resturile $${sq.join(', ')}$.`,
        `Restul $${r % m}$ nu este printre acestea, deci niciun pătrat perfect nu este în $A$: $A \\cap B = \\varnothing$.`,
      ),
      verify: () => range(0, 200).every((n) => (n * n) % m !== r % m),
    }
  }
  for (;;) {
    const g = pick(rng, [2, 3, 5, 7])
    const a = g * int(rng, 2, 5)
    const b = g * int(rng, 2, 5)
    const r = int(rng, 1, a + 10)
    const s = int(rng, 1, b + 10)
    if (a === b || r % g === s % g || gcd(a, b) !== g) continue
    return {
      text: `Fie $A = \\{x \\mid x = ${a}k + ${r},\\ k \\in ${N}\\}$ și $B = \\{y \\mid y = ${b}p + ${s},\\ p \\in ${N}\\}$. Arătați că $A \\cap B = \\varnothing$.`,
      solution: lines(
        `$${a}k + ${r} = ${g} \\cdot ${a / g}k + ${r}$ dă la împărțirea cu $${g}$ restul $${r % g}$, oricare ar fi $k$.`,
        `$${b}p + ${s} = ${g} \\cdot ${b / g}p + ${s}$ dă la împărțirea cu $${g}$ restul $${s % g}$, oricare ar fi $p$.`,
        `Resturile sunt diferite, deci niciun număr nu este în ambele mulțimi: $A \\cap B = \\varnothing$.`,
      ),
      verify: () => range(0, 200).every((k) => range(0, 200).every((p) => a * k + r !== b * p + s)),
    }
  }
}

/** A and B (letters) from A ∪ B, A ∩ B and B \ A (p. 25, ex. 15; p. 26, ex. 25). */
export function setsFindABLetters(rng: Rng): Made {
  const U = ord(shuffle(rng, ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']).slice(0, int(rng, 6, 7)))
  const mixed = shuffle(rng, U)
  const I = ord(mixed.slice(0, 2))
  const Dd = ord(mixed.slice(2, 4))
  const only = minus(U, cup(I, Dd))
  const A = cup(only, I)
  const B = cup(I, Dd)
  return {
    text: `Determinați mulțimile $A$ și $B$, știind că sunt îndeplinite simultan condițiile: a) $A \\cup B = ${set(U)}$; b) $A \\cap B = ${set(I)}$; c) $B \\setminus A = ${set(Dd)}$.`,
    solution: lines(
      `Elementele din $B \\setminus A$ sunt doar în $B$, cele din $A \\cap B$ sunt în ambele, iar restul elementelor reuniunii sunt doar în $A$: $A \\setminus B = ${set(only)}$.`,
      show(`A = ${set(A)}, \\quad B = ${set(B)}`),
    ),
    verify: () => same(cup(A, B), U) && same(cap(A, B), I) && same(minus(B, A), Dd),
  }
}

const CLUBS = ['cercul de informatică', 'cercul de fizică', 'cercul de matematică', 'cercul de lectură', 'cercul de șah', 'echipa de baschet']

/** Every pupil goes to at least one of two clubs: how many go to both, how many only to the first (p. 25, ex. 17; p. 27, ex. 35). */
export function setsClubsAll(rng: Rng): Made {
  for (;;) {
    const n = int(rng, 20, 32)
    const both = int(rng, 2, 9)
    const a = int(rng, both + 5, n - 3)
    const b = n + both - a
    if (b < both + 3 || b >= n) continue
    const [X, Y] = shuffle(rng, CLUBS).slice(0, 2)
    return {
      text: `Într-o clasă sunt ${de(n)} elevi. ${de(a)} elevi participă la ${X} și ${de(b)} elevi participă la ${Y}. Fiecare elev participă la cel puțin una dintre aceste activități. Calculați câți elevi participă la ambele activități și câți participă doar la ${X}.`,
      solution: lines(
        `Fiecare elev este în cel puțin un grup, deci reuniunea are ${de(n)} elevi. Adunând $${a} + ${b} = ${a + b}$, elevii din ambele grupuri sunt numărați de două ori:`,
        show(`${a} + ${b} - ${n} = ${both}`),
        `${both === 1 ? 'Un elev participă' : `${de(both)} elevi participă`} la ambele activități, iar doar la ${X} participă $${a} - ${both} = ${a - both}$ elevi.`,
      ),
      verify: () => a + b - both === n && a - both + b === n,
    }
  }
}

/** M_a and M_b, or D_a and D_b, with a | b: union, intersection, difference, inclusion (p. 28, IV.1; p. 30, IV.1). */
export function setsMultiplesDivisorsOps(rng: Rng): Made {
  const a = int(rng, 2, 6)
  const b = a * int(rng, 2, a > 4 ? 5 : 4)
  if (rng() < 0.5) {
    return {
      text: `Știind că $M_n$ reprezintă mulțimea multiplilor numărului natural $n$, calculați $M_{${a}} \\cup M_{${b}}$, $M_{${a}} \\cap M_{${b}}$, $M_{${b}} \\setminus M_{${a}}$ și verificați dacă $M_{${a}} \\subset M_{${b}}$ sau $M_{${b}} \\subset M_{${a}}$.`,
      solution: lines(
        show(`M_{${a}} = \\{0, ${a}, ${2 * a}, ${3 * a}, \\ldots\\}, \\quad M_{${b}} = \\{0, ${b}, ${2 * b}, ${3 * b}, \\ldots\\}`),
        `Cum $${a} \\mid ${b}$, orice multiplu al lui $${b}$ este și multiplu al lui $${a}$, deci $M_{${b}} \\subset M_{${a}}$. În schimb $${a} \\in M_{${a}}$, dar $${a} \\notin M_{${b}}$, deci $M_{${a}} \\not\\subset M_{${b}}$.`,
        show(`M_{${a}} \\cup M_{${b}} = M_{${a}}, \\quad M_{${a}} \\cap M_{${b}} = M_{${b}}, \\quad M_{${b}} \\setminus M_{${a}} = \\varnothing`),
      ),
      verify: () => b % a === 0 && range(0, 50).every((k) => (k * b) % a === 0),
    }
  }
  const [Da, Db] = [divisors(a), divisors(b)]
  return {
    text: `Știind că $D_n$ reprezintă mulțimea divizorilor numărului natural $n$, calculați $${D(a)} \\cup ${D(b)}$, $${D(a)} \\cap ${D(b)}$, $${D(b)} \\setminus ${D(a)}$ și verificați dacă $${D(b)} \\subset ${D(a)}$ sau $${D(a)} \\subset ${D(b)}$.`,
    solution: lines(
      show(`${D(a)} = ${set(Da)}, \\quad ${D(b)} = ${set(Db)}`),
      show(`${D(a)} \\cup ${D(b)} = ${set(cup(Da, Db))}, \\quad ${D(a)} \\cap ${D(b)} = ${set(cap(Da, Db))}, \\quad ${D(b)} \\setminus ${D(a)} = ${set(minus(Db, Da))}`),
      `Cum $${a} \\mid ${b}$, orice divizor al lui $${a}$ divide și pe $${b}$: $${D(a)} \\subset ${D(b)}$. În schimb $${b} \\in ${D(b)}$, dar $${b} \\notin ${D(a)}$, deci $${D(b)} \\not\\subset ${D(a)}$.`,
    ),
    verify: () => same(cup(Da, Db), Db) && same(cap(Da, Db), Da),
  }
}

/** {ab̄ | a = k·b}, {ab̄ | a = b + k}, {ab̄ | a + b = s} written out (p. 29, II.4). */
export function setsDigitPairs(rng: Rng): Made {
  const make = (t: number) => {
    if (t === 0) {
      const k = int(rng, 2, 4)
      return { cond: `a = ${k} \\cdot b`, pred: (a: number, b: number) => a === k * b }
    }
    if (t === 1) {
      const k = int(rng, 1, 7)
      return { cond: `a = b + ${k}`, pred: (a: number, b: number) => a === b + k }
    }
    const s = int(rng, 3, 15)
    return { cond: `a + b = ${s}`, pred: (a: number, b: number) => a + b === s }
  }
  const [P, Q] = shuffle(rng, [0, 1, 2]).slice(0, 2).map(make)
  const els = (pr: (a: number, b: number) => boolean) => range(10, 99).filter((x) => pr(Math.floor(x / 10), x % 10))
  const [A, B] = [els(P.pred), els(Q.pred)]
  return {
    text: `Scrieți prin enumerarea elementelor mulțimile $A = \\{\\overline{ab} \\mid ${P.cond}\\}$ și $B = \\{\\overline{ab} \\mid ${Q.cond}\\}$, apoi calculați $${card('A \\cup B')}$.`,
    solution: lines(
      'Numărul $\\overline{ab}$ are două cifre, deci $a \\ne 0$. Căutăm, pe rând, cifrele $b$ potrivite:',
      show(`A = ${set(A)}, \\quad B = ${set(B)}`),
      show(`A \\cup B = ${set(cup(A, B))}, \\quad ${card('A \\cup B')} = ${cup(A, B).length}`),
    ),
    verify: () => A.length > 0 && B.length > 0 && cup(A, B).length === A.length + B.length - cap(A, B).length,
  }
}

/** {x ∈ ℕ | n/(ax + b) is improper}, or (ax + b)/n proper (p. 28, I.4). */
export function setsImproperFraction(rng: Rng): Made {
  const a = int(rng, 1, 3)
  const b = int(rng, 1, 5)
  const n = b + a * int(rng, 2, 6) + int(rng, 1, a)
  const M = range(0, 50).filter((x) => a * x + b < n)
  const improper = rng() < 0.5
  const fr = improper ? `\\frac{${n}}{${coef(a)}x + ${b}}` : `\\frac{${coef(a)}x + ${b}}{${n}}`
  return {
    text: `Fie $M$ mulțimea numerelor naturale $x$ pentru care fracția $${fr}$ este ${improper ? 'supraunitară' : 'subunitară'}. Scrieți elementele mulțimii $M$ și aflați $${card('M')}$.`,
    solution: lines(
      `O fracție este ${improper ? 'supraunitară' : 'subunitară'} când ${improper ? 'numărătorul este mai mare decât numitorul' : 'numărătorul este mai mic decât numitorul'}:`,
      show(`${coef(a)}x + ${b} < ${n} \\Rightarrow ${coef(a)}x < ${n - b}`),
      show(`M = ${set(M)}, \\quad ${card('M')} = ${M.length}`),
    ),
    verify: () => M.length >= 2 && M.every((x) => (improper ? n > a * x + b : a * x + b < n)),
  }
}

/** A = {a² + ka}, B = {2b + r}: the first five elements, and they are disjoint (p. 29, IV.1). */
export function setsEvenOdd(rng: Rng): Made {
  const k = pick(rng, [1, 3, 5, 7])
  const r = pick(rng, [1, 3, 5, 7, 9])
  const A = range(0, 4).map((a) => a * a + k * a)
  const B = range(0, 4).map((b) => 2 * b + r)
  return {
    text: `Fie mulțimile $A = \\{x \\in ${N} \\mid x = a^2 + ${coef(k)}a,\\ a \\in ${N}\\}$ și $B = \\{y \\in ${N} \\mid y = 2b + ${r},\\ b \\in ${N}\\}$. a) Precizați primele cinci elemente ale mulțimilor $A$ și $B$. b) Demonstrați că mulțimile $A$ și $B$ sunt disjuncte.`,
    solution: lines(
      `a) Pentru $a, b = 0, 1, 2, 3, 4$: $A = \\{${A.join(', ')}, \\ldots\\}$ și $B = \\{${B.join(', ')}, \\ldots\\}$.`,
      `b) $a^2 + ${coef(k)}a = a(a + ${k})$. Numerele $a$ și $a + ${k}$ au parități diferite (diferă prin numărul impar $${k}$), deci unul este par și produsul este par.`,
      `$2b + ${r}$ este impar. Un număr nu poate fi și par, și impar, deci $A \\cap B = \\varnothing$.`,
    ),
    verify: () => range(0, 60).every((a) => (a * a + k * a) % 2 === 0) && B.every((y) => y % 2 === 1),
  }
}

/** A = {x | x = an + b, p ≤ n ≤ q}: smallest, largest, how many, is k in it (p. 31, II.2–3). */
export function setsProgressionBounds(rng: Rng): Made {
  const a = int(rng, 3, 9)
  const b = int(rng, 1, a - 1)
  const p = int(rng, 2, 20)
  const q = p + int(rng, 10, 50)
  const [lo, hi] = [a * p + b, a * q + b]
  const k = int(rng, lo + 1, hi - 1)
  const inA = (k - b) % a === 0
  return {
    text: `Fie $A = \\{x \\mid x = ${a}n + ${b},\\ n \\in ${N},\\ ${p} \\le n \\le ${q}\\}$. a) Aflați cel mai mic și cel mai mare element al mulțimii $A$. b) Aflați $${card('A')}$. c) Stabiliți dacă $${k} \\in A$.`,
    solution: lines(
      `a) $x$ crește odată cu $n$: cel mai mic element este $${a} \\cdot ${p} + ${b} = ${lo}$, iar cel mai mare este $${a} \\cdot ${q} + ${b} = ${hi}$.`,
      `b) $n$ ia valorile $${p}, ${p + 1}, \\ldots, ${q}$, adică $${q} - ${p} + 1 = ${q - p + 1}$ valori, deci $${card('A')} = ${q - p + 1}$.`,
      inA
        ? `c) $${k} - ${b} = ${k - b} = ${a} \\cdot ${(k - b) / a}$ și $${p} \\le ${(k - b) / a} \\le ${q}$, deci $${k} \\in A$.`
        : `c) $${k}$ dă restul $${k % a}$ la împărțirea cu $${a}$, iar elementele lui $A$ dau restul $${b}$, deci $${k} \\notin A$.`,
    ),
    verify: () => inA === range(p, q).some((n) => a * n + b === k),
  }
}

/** M = {abc̄ | d divides it}: is N in M, largest minus smallest, how many (p. 32, IV). */
export function setsThreeDigitMultiples(rng: Rng): Made {
  const d = int(rng, 6, 19)
  const N3 = int(rng, 100, 999)
  const lo = d * Math.ceil(100 / d)
  const hi = d * Math.floor(999 / d)
  const n = Math.floor(999 / d) - Math.floor(99 / d)
  const inM = N3 % d === 0
  return {
    text: `Fie mulțimea $M = \\{x \\mid x = \\overline{abc},\\ ${d} \\mid x\\}$. a) Stabiliți dacă $${N3} \\in M$. b) Calculați diferența dintre cel mai mare și cel mai mic element al mulțimii $M$. c) Aflați $${card('M')}$.`,
    solution: lines(
      `a) $${N3} = ${d} \\cdot ${Math.floor(N3 / d)}${N3 % d ? ` + ${N3 % d}` : ''}$, deci $${N3} ${inM ? '\\in' : '\\notin'} M$.`,
      `b) Cel mai mic multiplu de trei cifre al lui $${d}$ este $${lo} = ${d} \\cdot ${lo / d}$, iar cel mai mare este $${hi} = ${d} \\cdot ${hi / d}$. Diferența este $${hi} - ${lo} = ${hi - lo}$.`,
      `c) Elementele sunt $${d} \\cdot ${lo / d}, ${d} \\cdot ${lo / d + 1}, \\ldots, ${d} \\cdot ${hi / d}$, deci $${card('M')} = ${hi / d} - ${lo / d} + 1 = ${n}$.`,
    ),
    verify: () => range(100, 999).filter((x) => x % d === 0).length === n && hi / d - lo / d + 1 === n,
  }
}

// ================= level 3: Aprofundare și performanță ***, Supermate **** =================

/** M = {x ∈ ℕ* | cx + a < n}: a for card M = 0, 1, 2, 3 (p. 20, ex. 18; p. 27, ex. 36). */
export function setsCardParameter(rng: Rng): Made {
  const c = int(rng, 2, 4)
  const n = int(rng, 3 * c + 1, 5 * c)
  const cardOf = (a: number) => range(1, 100).filter((x) => c * x + a < n).length
  const ranges = [1, 2, 3].map((k) => ({ k, lo: Math.max(0, n - c * (k + 1)), hi: n - c * k - 1 }))
  return {
    text: `Fie mulțimea $M = \\{x \\in ${NS} \\mid ${c}x + a < ${n}\\}$, unde $a \\in ${N}$. Determinați numărul natural $a$, astfel încât: a) $${card('M')} = 0$; b) $${card('M')} = 1$; c) $${card('M')} = 2$; d) $${card('M')} = 3$.`,
    solution: lines(
      `Cum $x \\ge 1$ și $${c}x$ crește odată cu $x$, elementele lui $M$ sunt $1, 2, \\ldots, k$, unde $k$ este cel mai mare număr cu $${c}k + a < ${n}$.`,
      `a) $M = \\varnothing$ dacă nici $x = 1$ nu convine: $${c} + a \\ge ${n}$, adică $a \\ge ${n - c}$.`,
      ...ranges.map(
        ({ k, lo, hi }, i) =>
          `${L[i + 1]}) $${card('M')} = ${k}$ dacă $${c} \\cdot ${k} + a < ${n}$ și $${c} \\cdot ${k + 1} + a \\ge ${n}$, adică ${n - c * (k + 1) > 0 ? `$${n - c * (k + 1)} \\le a \\le ${hi}$` : `$a \\le ${hi}$`}: $a \\in ${set(range(lo, hi))}$.`,
      ),
    ),
    verify: () =>
      ranges.every(({ k, lo, hi }) => hi >= lo && range(0, n + 5).filter((a) => cardOf(a) === k).join() === range(lo, hi).join()) &&
      range(n - c, n + 10).every((a) => cardOf(a) === 0) &&
      cardOf(n - c - 1) > 0,
  }
}

/** A = {p, …, q}, B = {x + d}, C = {kx}: true or false, then the cardinals (p. 20, ex. 16). */
export function setsTransformTruth(rng: Rng): Made {
  const p = int(rng, 2, 6)
  const q = p + int(rng, 2, 3)
  const d = int(rng, 1, 4)
  const k = int(rng, 2, 3)
  const A = range(p, q)
  const B = A.map((x) => x + d)
  const C = A.map((x) => k * x)
  const u = int(rng, p - 1, q)
  const U = [u, u + 1]
  const w = int(rng, p + d - 1, q + d)
  const W = [w, w + 1]
  const cs: Claim[] = [
    { tex: `$${set(U)} \\subset A$`, ok: sub(U, A), why: inclWhy(set(U), U, 'A', A) },
    { tex: `$A \\subset C$`, ok: sub(A, C), why: inclWhy('A', A, 'C', C) },
    { tex: `$${set(W)} \\subseteq B$`, ok: sub(W, B), why: inclWhy(set(W), W, 'B', B) },
  ]
  return {
    text: `Fie mulțimile $A = \\{x \\mid x \\in ${N},\\ ${p} \\le x \\le ${q}\\}$, $B = \\{y \\mid y = x + ${d},\\ x \\in A\\}$ și $C = \\{z \\mid z = ${k}x,\\ x \\in A\\}$. a) Precizați care dintre propozițiile următoare sunt adevărate și care sunt false: ${claimList(cs, true)} b) Calculați $${card('A')}$, $${card('B')}$, $${card('C')}$.`,
    solution: lines(
      show(`A = ${set(A)}, \\quad B = ${set(B)}, \\quad C = ${set(C)}`),
      'a)',
      ...verdicts(cs, true),
      `b) Fiecărui element al lui $A$ îi corespunde câte un element diferit în $B$ și în $C$: $${card('A')} = ${card('B')} = ${card('C')} = ${A.length}$.`,
    ),
    verify: () => B.length === A.length && new Set(C).size === A.length,
  }
}

/** card{x ∈ ℕ | a ≤ x² < b} and card{x ∈ ℕ | c < x³ ≤ d} (p. 20, ex. 17). */
export function setsCardSquaresCubes(rng: Rng): Made {
  for (;;) {
  const a = int(rng, 2, 20)
  const b = int(rng, a + 15, 120)
  const c = int(rng, 2, 30)
  const d = int(rng, c + 20, 400)
  const A = range(0, 20).filter((x) => a <= x * x && x * x < b)
  const B = range(0, 20).filter((x) => c < x ** 3 && x ** 3 <= d)
  if (!A.length || !B.length) continue
  return {
    text: `Precizați cardinalul mulțimilor: $A = \\{x \\in ${N} \\mid ${a} \\le x^2 < ${b}\\}$; $B = \\{x \\in ${N} \\mid ${c} < x^3 \\le ${d}\\}$.`,
    solution: lines(
      `Pătratele: $${range(0, 11).map((x) => `${x}^2 = ${x * x}`).join(',\\ ')}$. Între $${a}$ și $${b}$ (fără $${b}$) sunt $${A.map((x) => `${x}^2`).join(', ')}$, deci $A = ${set(A)}$ și $${card('A')} = ${A.length}$.`,
      `Cuburile: $${range(0, 7).map((x) => `${x}^3 = ${x ** 3}`).join(',\\ ')}$. Mai mari decât $${c}$ și cel mult $${d}$ sunt $${B.map((x) => `${x}^3`).join(', ')}$, deci $B = ${set(B)}$ și $${card('B')} = ${B.length}$.`,
    ),
    verify: () =>
      A.length === Math.floor(Math.sqrt(b - 1)) - Math.ceil(Math.sqrt(a)) + 1 && B.length > 0 && A.length > 0,
  }
  }
}

/** {x | x | n and p | x}, {x | x | a or x | b}, {x ∈ ℕ* | (x + c) | m and q | x} (p. 22, ex. 10, 12; p. 26, ex. 33). */
export function setsDivisibilityMix(rng: Rng): Made {
  const n = pick(rng, [36, 45, 48, 60, 72, 90])
  const p = pick(rng, divisors(n).filter((v) => v >= 2 && v <= 9))
  const [a, b] = pick(rng, [[8, 6], [9, 6], [10, 4], [12, 8], [15, 10], [9, 12], [14, 10]])
  const m = pick(rng, [20, 24, 30, 36, 40])
  const c = int(rng, 1, 4)
  const q = int(rng, 2, 3)
  const A = divisors(n).filter((x) => x % p === 0)
  const B = cup(divisors(a), divisors(b))
  const C = range(1, m).filter((x) => m % (x + c) === 0 && x % q === 0)
  const g = gcd(a, b)
  return {
    text: `Fie mulțimile: $A = \\{x \\mid x \\in ${N},\\ x \\mid ${n},\\ ${p} \\mid x\\}$; $B = \\{x \\mid x \\in ${N},\\ x \\mid ${a} \\text{ sau } x \\mid ${b}\\}$; $C = \\{x \\mid x \\in ${NS},\\ (x + ${c}) \\mid ${m},\\ ${q} \\mid x\\}$. a) Scrieți mulțimile, enumerând elementele acestora. b) Precizați cardinalul fiecărei mulțimi.`,
    solution: lines(
      `$${D(n)} = ${set(divisors(n))}$; dintre aceștia, multiplii lui $${p}$ formează $A = ${set(A)}$, $${card('A')} = ${A.length}$.`,
      `$B = ${D(a)} \\cup ${D(b)} = ${set(divisors(a))} \\cup ${set(divisors(b))} = ${set(B)}$; divizorii comuni ($${D(g)}$) se scriu o singură dată: $${card('B')} = ${divisors(a).length} + ${divisors(b).length} - ${divisors(g).length} = ${B.length}$.`,
      `$x + ${c} \\in ${D(m)} = ${set(divisors(m))}$ și $x + ${c} \\ge ${c + 1}$, deci $x \\in ${set(divisors(m).filter((v) => v > c).map((v) => v - c))}$; păstrăm multiplii lui $${q}$: $C = ${set(C)}$, $${card('C')} = ${C.length}$.`,
    ),
    verify: () => B.length === divisors(a).length + divisors(b).length - divisors(g).length && A.length > 0,
  }
}

const RULE: Record<number, string> = {
  2: 'un număr se divide cu $2$ dacă ultima lui cifră este pară',
  3: 'un număr se divide cu $3$ dacă suma cifrelor lui se divide cu $3$',
  4: 'un număr se divide cu $4$ dacă numărul format din ultimele două cifre se divide cu $4$',
  5: 'un număr se divide cu $5$ dacă ultima lui cifră este $0$ sau $5$',
  6: 'un număr se divide cu $6$ dacă se divide și cu $2$, și cu $3$',
  9: 'un număr se divide cu $9$ dacă suma cifrelor lui se divide cu $9$',
}

/** {x | d | 3x8̄}: the digits x for which a number is divisible by d; intersection and union (p. 22, ex. 14; p. 27, ex. 37). */
export function setsDigitDivisible(rng: Rng): Made {
  const make = () => {
    for (;;) {
      const pos = int(rng, 0, 2)
      const t = range(0, 2).map((i) => (i === pos ? 'x' : String(int(rng, i === 0 ? 1 : 0, 9))))
      const d = pick(rng, [2, 3, 4, 5, 6, 9])
      const digits = range(pos === 0 ? 1 : 0, 9)
      const vals = digits.filter((x) => Number(t.map((ch) => (ch === 'x' ? x : ch)).join('')) % d === 0)
      if (vals.length > 0 && vals.length < digits.length) return { tex: `\\overline{${t.join('')}}`, d, vals }
    }
  }
  const P = make()
  let Q = make()
  while (same(P.vals, Q.vals)) Q = make()
  return {
    text: `Determinați mulțimile $A = \\{x \\mid x \\in ${N},\\ ${P.d} \\mid ${P.tex}\\}$ și $B = \\{x \\mid x \\in ${N},\\ ${Q.d} \\mid ${Q.tex}\\}$ ($x$ este o cifră), apoi calculați $A \\cap B$ și $A \\cup B$.`,
    solution: lines(
      `${RULE[P.d][0].toUpperCase() + RULE[P.d].slice(1)}; încercând cifrele, $A = ${set(P.vals)}$.`,
      `${RULE[Q.d][0].toUpperCase() + RULE[Q.d].slice(1)}; încercând cifrele, $B = ${set(Q.vals)}$.`,
      show(`A \\cap B = ${set(cap(P.vals, Q.vals))}, \\quad A \\cup B = ${set(cup(P.vals, Q.vals))}`),
    ),
    verify: () => P.vals.length > 0 && Q.vals.length > 0,
  }
}

/** {x | (2x + 1) | (bx + c)} and {x | (x + 1) | (x² + c)} (p. 22, ex. 11). */
export function setsDividesLinear2(rng: Rng): Made {
  const b = pick(rng, [3, 5, 7])
  const r = pick(rng, [7, 9, 15, 21, 25, 27, 35, 45].filter((v) => (v + b) % 2 === 0))
  const c = (r + b) / 2
  const e = pick(rng, [5, 7, 9, 11, 14, 17, 19, 23, 27, 29, 35])
  const A = divisors(r).map((v) => (v - 1) / 2)
  const B = divisors(e + 1).map((v) => v - 1)
  return {
    text: `Determinați mulțimile: $A = \\{x \\mid x \\in ${N},\\ (2x + 1) \\mid (${b}x + ${c})\\}$; $B = \\{x \\mid x \\in ${N},\\ (x + 1) \\mid (x^2 + ${e})\\}$.`,
    solution: lines(
      `$(2x + 1) \\mid (${b}x + ${c})$, deci $(2x + 1) \\mid 2(${b}x + ${c}) = ${2 * b}x + ${2 * c}$. Dar și $(2x + 1) \\mid ${b}(2x + 1) = ${2 * b}x + ${b}$, deci divide diferența:`,
      show(`(2x + 1) \\mid (${2 * b}x + ${2 * c}) - (${2 * b}x + ${b}) = ${r}`),
      `Invers, dacă $2x + 1$ (număr impar) divide $${r}$, atunci divide și $${b}x + ${c}$. Deci $2x + 1 \\in ${D(r)} = ${set(divisors(r))}$ și $A = ${set(A)}$.`,
      `$(x + 1) \\mid (x - 1)(x + 1) = x^2 - 1$, deci $x + 1$ divide diferența $(x^2 + ${e}) - (x^2 - 1) = ${e + 1}$.`,
      `$x + 1 \\in ${D(e + 1)} = ${set(divisors(e + 1))}$, deci $B = ${set(B)}$.`,
    ),
    verify: () =>
      same(A, range(0, 300).filter((x) => (b * x + c) % (2 * x + 1) === 0)) &&
      same(B, range(0, 300).filter((x) => (x * x + e) % (x + 1) === 0)),
  }
}

/** card A with card(A \ B) and card(A ∩ B), card(A ∪ B) from the three parts, the differences from the union (p. 27, ex. 39; p. 28, II.3; p. 30, II.1). */
export function setsCardDifferences(rng: Rng): Made {
  const parts = [
    () => {
      const p = int(rng, 8, 20)
      const q = int(rng, 2, p - 2)
      return {
        q: `$${card('A')} = ${p}$ și $${card('A \\setminus B')} = ${q}$; calculați $${card('A \\cap B')}$`,
        s: `$${card('A')} = ${card('A \\setminus B')} + ${card('A \\cap B')}$, deci $${card('A \\cap B')} = ${p} - ${q} = ${p - q}$.`,
        ok: p - q > 0,
      }
    },
    () => {
      const [r, s, t] = [int(rng, 2, 9), int(rng, 2, 9), int(rng, 1, 6)]
      return {
        q: `$${card('A \\setminus B')} = ${r}$, $${card('B \\setminus A')} = ${s}$ și $${card('A \\cap B')} = ${t}$; calculați $${card('A \\cup B')}$`,
        s: `$A \\cup B$ este format din trei părți fără elemente comune: $A \\setminus B$, $A \\cap B$ și $B \\setminus A$, deci $${card('A \\cup B')} = ${r} + ${t} + ${s} = ${r + s + t}$.`,
        ok: true,
      }
    },
    () => {
      const t = int(rng, 1, 6)
      const [a, b] = [t + int(rng, 2, 9), t + int(rng, 2, 9)]
      const u = a + b - t
      return {
        q: `$${card('A \\cup B')} = ${u}$, $${card('A')} = ${a}$ și $${card('B')} = ${b}$; calculați $${card('A \\setminus B')}$ și $${card('B \\setminus A')}$`,
        s: `Elementele lui $A \\cup B$ care nu sunt în $B$ formează $A \\setminus B$: $${card('A \\setminus B')} = ${u} - ${b} = ${u - b}$; la fel, $${card('B \\setminus A')} = ${u} - ${a} = ${u - a}$.`,
        ok: u - b === a - t && u - a === b - t,
      }
    },
  ]
  const two = shuffle(rng, parts).slice(0, 2).map((f) => f())
  return {
    text: `Fie $A$ și $B$ două mulțimi finite. a) Știind că ${two[0].q.replace(';', ',')}. b) Știind că ${two[1].q.replace(';', ',')}.`,
    solution: lines(`a) ${two[0].s}`, `b) ${two[1].s}`),
    verify: () => two.every((p) => p.ok),
  }
}

/** A = {b^k | lo < k ≤ hi}, B = {mk | 1 ≤ k ≤ t}: the operations and the symmetric difference (p. 26, ex. 20, 23, 26). */
export function setsSymmetricDiff(rng: Rng): Made {
  for (;;) {
    const b = pick(rng, [2, 3])
    const lo = int(rng, 0, 2)
    const hi = lo + int(rng, 3, b === 2 ? 4 : 3)
    const A = range(lo + 1, hi).map((k) => b ** k)
    const m = b ** int(rng, 1, 2) * pick(rng, [1, 1, 2, 3])
    const t = int(rng, 3, 7)
    const B = range(1, t).map((k) => m * k)
    const [AB, BA, I] = [minus(A, B), minus(B, A), cap(A, B)]
    if (!AB.length || !BA.length || !I.length) continue
    const sym = cup(AB, BA)
    return {
      text: `Fie mulțimile $A = \\{x \\in ${N} \\mid x = ${b}^k,\\ ${lo} < k \\le ${hi}\\}$ și $B = \\{y \\in ${N} \\mid y = ${m}k,\\ k \\in ${NS},\\ k \\le ${t}\\}$. Determinați mulțimile $A$, $B$, $A \\cup B$, $A \\cap B$, $A \\setminus B$, $B \\setminus A$ și $A \\,\\Delta\\, B = (A \\setminus B) \\cup (B \\setminus A)$, numită diferența simetrică a mulțimilor $A$ și $B$.`,
      solution: lines(
        show(`A = \\{${range(lo + 1, hi).map((k) => `${b}^{${k}}`).join(', ')}\\} = ${set(A)}, \\quad B = ${set(B)}`),
        show(`A \\cup B = ${set(cup(A, B))}, \\quad A \\cap B = ${set(I)}`),
        show(`A \\setminus B = ${set(AB)}, \\quad B \\setminus A = ${set(BA)}`),
        show(`A \\,\\Delta\\, B = ${set(sym)}`),
        'Diferența simetrică are elementele care sunt în exact una dintre mulțimi.',
      ),
      verify: () => same(sym, minus(cup(A, B), I)),
    }
  }
}

const COPRIME: [number, number][] = [[2, 3], [2, 5], [3, 5], [3, 7], [2, 7], [5, 7], [3, 4], [4, 5]]

/** How many nonzero naturals below N are divisible neither by p nor by q (p. 26, ex. 21). */
export function setsCountNeither(rng: Rng): Made {
  const [p, q] = pick(rng, COPRIME)
  const n = 10 * int(rng, 5, 30)
  const M = n - 1
  const [fp, fq, fpq] = [Math.floor(M / p), Math.floor(M / q), Math.floor(M / (p * q))]
  const ans = M - fp - fq + fpq
  return {
    text: `Aflați câte numere naturale nenule mai mici decât $${n}$ nu sunt divizibile nici cu $${p}$, nici cu $${q}$.`,
    solution: lines(
      `Sunt $${M}$ numere naturale nenule mai mici decât $${n}$. Dintre ele, $${fp}$ se divid cu $${p}$ ($${M} : ${p}$ are câtul $${fp}$), iar $${fq}$ se divid cu $${q}$.`,
      `Numerele divizibile și cu $${p}$, și cu $${q}$ sunt multiplii lui $${p * q}$ (cele două numere sunt prime între ele): $${fpq}$ numere. Ele au fost numărate de două ori.`,
      show(`${fp} + ${fq} - ${fpq} = ${fp + fq - fpq}`),
      `numere se divid cu $${p}$ sau cu $${q}$, deci răspunsul este $${M} - ${fp + fq - fpq} = ${ans}$.`,
    ),
    verify: () => range(1, M).filter((x) => x % p !== 0 && x % q !== 0).length === ans,
  }
}

/** A = {x ∈ ℕ* | a(x − b) ≤ c(x + d) − e}: the set, its sum and its cardinal (p. 26, ex. 26; p. 31, I.2). */
export function setsInequality(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 2, 5)
    const c = int(rng, 1, a - 1)
    const b = int(rng, 1, 4)
    const d = int(rng, 1, 4)
    const e = int(rng, 1, 6)
    const R = a * b + c * d - e
    const bound = Math.floor(R / (a - c))
    if (bound < 2 || bound > 12) continue
    const A = range(1, bound)
    const sum = A.reduce((s, x) => s + x, 0)
    const cd = c * d - e
    const rhs = cd === 0 ? `${coef(c)}x` : cd > 0 ? `${coef(c)}x + ${cd}` : `${coef(c)}x - ${-cd}`
    return {
      text: `Se consideră mulțimea $A = \\{x \\in ${NS} \\mid ${a}(x - ${b}) \\le ${coef(c)}(x + ${d}) - ${e}\\}$. a) Determinați mulțimea $A$. b) Calculați suma elementelor mulțimii $A$ și $${card('A')}$.`,
      solution: lines(
        'a) Desfacem parantezele și grupăm termenii cu $x$:',
        show(`${a}x - ${a * b} \\le ${rhs} \\Rightarrow ${a}x - ${coef(c)}x \\le ${cd} + ${a * b} \\Rightarrow ${coef(a - c)}x \\le ${R}`),
        (a - c === 1 ? `Deci $x \\le ${R}$` : `Deci $x \\le ${R} : ${a - c}$, adică $x \\le ${bound}$ (pentru că $${a - c} \\cdot ${bound} = ${(a - c) * bound} \\le ${R} < ${(a - c) * (bound + 1)}$)`) +
          ` și $A = ${set(A)}$.`,
        `b) Suma elementelor este $${A.join(' + ')} = ${sum}$, iar $${card('A')} = ${A.length}$.`,
      ),
      verify: () => same(A, range(1, 100).filter((x) => a * (x - b) <= c * (x + d) - e)),
    }
  }
}

/** card{x ∈ ℕ | b^n < x < b^(n+1)} and card{x ∈ ℕ | x < b^(n+1)} (p. 26, ex. 24). */
export function setsPowerCard(rng: Rng): Made {
  const b = pick(rng, [2, 3, 5])
  const n = int(rng, 2000, 2030)
  const formula = (k: number) => b ** k * (b - 1) - 1
  const cardA = b === 2 ? `2^{${n}} - 1` : `${b - 1} \\cdot ${b}^{${n}} - 1`
  return {
    text: `Determinați cardinalul mulțimilor: $A = \\{x \\in ${N} \\mid ${b}^{${n}} < x < ${b}^{${n + 1}}\\}$ și $B = \\{x \\in ${N} \\mid x < ${b}^{${n + 1}}\\}$.`,
    solution: lines(
      `Între $m$ și $p$ (fără ele) sunt $p - m - 1$ numere naturale:`,
      show(`${card('A')} = ${b}^{${n + 1}} - ${b}^{${n}} - 1 = ${b}^{${n}}(${b} - 1) - 1 = ${cardA}`),
      `$B = \\{0, 1, 2, \\ldots, ${b}^{${n + 1}} - 1\\}$, deci $${card('B')} = ${b}^{${n + 1}}$.`,
    ),
    verify: () => [2, 3, 4].every((k) => range(0, b ** (k + 1)).filter((x) => b ** k < x && x < b ** (k + 1)).length === formula(k)),
  }
}

/** {p, 2a + q} ∪ {r, a + s} has exactly three elements: every natural a (p. 28, IV.2). */
export function setsUnionThree(rng: Rng): Made {
  for (;;) {
    const p = int(rng, 1, 9)
    const q = int(rng, 1, 5)
    const r = int(rng, 3, 15)
    const s = int(rng, 1, 9)
    if (p === r) continue
    const good = (a: number) => p !== 2 * a + q && r !== a + s && new Set([p, 2 * a + q, r, a + s]).size === 3
    const sols = range(0, 100).filter(good)
    if (sols.length < 2) continue
    const cases: [string, number | null][] = [
      [`2a + ${q} = ${r}`, (r - q) % 2 === 0 && r >= q ? (r - q) / 2 : null],
      [`2a + ${q} = a + ${s}`, s >= q ? s - q : null],
      [`${p} = a + ${s}`, p >= s ? p - s : null],
    ]
    const caseLines = cases.map(([eq, a], i) => {
      if (a === null) return `${i + 1}) $${eq}$ nu are soluție număr natural.`
      const els = ord([p, 2 * a + q, r, a + s])
      return good(a)
        ? `${i + 1}) $${eq}$ dă $a = ${a}$: mulțimile sunt $${set([p, 2 * a + q])}$ și $${set([r, a + s])}$, iar reuniunea $${set(els)}$ are trei elemente.`
        : `${i + 1}) $${eq}$ dă $a = ${a}$, dar atunci ${p === 2 * a + q || r === a + s ? 'una dintre mulțimi ar avea două elemente egale' : `reuniunea $${set(els)}$ nu are trei elemente`}: nu convine.`
    })
    const found = ord(cases.map(([, a]) => a).filter((a): a is number => a !== null && good(a)))
    return {
      text: `Determinați numărul natural $a$, astfel încât reuniunea mulțimilor $\\{${p}, 2a + ${q}\\}$ și $\\{${r}, a + ${s}\\}$ să fie formată din trei elemente.`,
      solution: lines(
        `Fiecare mulțime are două elemente, iar $${p} \\ne ${r}$. Reuniunea are trei elemente dacă și numai dacă mulțimile au exact un element comun:`,
        ...caseLines,
        `Deci $a \\in ${set(found)}$.`,
      ),
      verify: () => same(found, sols),
    }
  }
}

/** s ∈ A; x ∈ A ⇒ ax + b ∈ A; cx + d ∈ A ⇒ x ∈ A: show t ∈ A (p. 17, ex. 20; p. 30, IV.3). */
export function setsClosure(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 3, 9)
    const b = int(rng, 1, 5)
    const c = int(rng, 3, 9)
    const d = int(rng, 1, 6)
    const s = int(rng, 2, 12)
    const v = a * s + b
    if ((v - d) % c !== 0 || a === c) continue
    const t = (v - d) / c
    if (t === s || t < 1) continue
    return {
      text: `Se dă mulțimea $A$ formată din numere naturale, cu proprietățile: a) $${s} \\in A$; b) dacă $x \\in A$, atunci $${a}x + ${b} \\in A$; c) dacă $${c}x + ${d} \\in A$, atunci $x \\in A$. Arătați că $${t} \\in A$.`,
      solution: lines(
        `Din a) și b), cu $x = ${s}$: $${a} \\cdot ${s} + ${b} = ${v} \\in A$.`,
        `Dar $${v} = ${c} \\cdot ${t} + ${d}$, deci, din c) cu $x = ${t}$, rezultă $${t} \\in A$.`,
      ),
      verify: () => a * s + b === c * t + d,
    }
  }
}

const NON_SQUARE: [number, number, number][] = [[3, 3, 1], [8, 2, 3], [15, 3, 1], [24, 3, 1], [35, 5, 1], [48, 3, 1], [63, 7, 1], [80, 5, 1]]

/** {x ∈ ℕ | a^x + a^(x+1) is a perfect square}, with a + 1 a square: the even numbers (p. 17, ex. 16). */
export function setsEvenExponent(rng: Rng): Made {
  const [P, Q] = shuffle(rng, NON_SQUARE).slice(0, 2)
  const one = ([a, p, e]: [number, number, number], X: string) =>
    lines(
      `$${a}^x + ${a}^{x+1} = ${a}^x(1 + ${a}) = ${a}^x \\cdot ${Math.sqrt(a + 1)}^2$, deci este pătrat perfect dacă și numai dacă $${a}^x$ este pătrat perfect.`,
      `${a === p ? `$${a}$ este număr prim` : `$${a} = ${a / p ** e === 1 ? '' : `${a / p ** e} \\cdot `}${e === 1 ? p : `${p}^{${e}}`}$`}, deci în $${a}^x$ factorul $${p}$ apare la puterea $${e === 1 ? '' : e}x$, care este pară doar pentru $x$ par. Pentru $x = 2k$, $${a}^x = (${a}^k)^2$.`,
      `$${X} = \\{0, 2, 4, 6, \\ldots\\}$, mulțimea numerelor naturale pare.`,
    )
  return {
    text: `Determinați elementele mulțimilor: $A$, a numerelor naturale $x$ pentru care $${P[0]}^x + ${P[0]}^{x+1}$ este pătrat perfect, și $B$, a numerelor naturale $x$ pentru care $${Q[0]}^x + ${Q[0]}^{x+1}$ este pătrat perfect. Ce observați?`,
    solution: lines(one(P, 'A'), one(Q, 'B'), 'Observăm că $A = B$ și că ambele mulțimi sunt infinite.'),
    verify: () =>
      [P, Q].every(([a, p, e]) => isSq(a + 1) && a % p ** e === 0 && (a / p ** e) % p !== 0 && range(0, 5).every((x) => isSq(a ** x * (a + 1)) === (x % 2 === 0))),
  }
}

/** The three-digit perfect squares starting with a given digit (p. 17, ex. 18). */
export function setsThreeDigitSquares(rng: Rng): Made {
  const [d1, d2] = shuffle(rng, range(1, 9)).slice(0, 2)
  const sq = (d: number) => range(10, 31).filter((k) => k * k >= 100 * d && k * k <= 100 * d + 99)
  const [kA, kB] = [sq(d1), sq(d2)]
  const [A, B] = [kA.map((k) => k * k), kB.map((k) => k * k)]
  const why = (d: number, ks: number[]) =>
    `$${ks[0] - 1}^2 = ${(ks[0] - 1) ** 2} < ${100 * d}$ și $${ks[ks.length - 1] + 1}^2 = ${(ks[ks.length - 1] + 1) ** 2} > ${100 * d + 99}$, deci ne interesează pătratele numerelor de la $${ks[0]}$ la $${ks[ks.length - 1]}$`
  return {
    text: `Fie $A$ mulțimea numerelor de forma $\\overline{${d1}ab}$ care sunt pătrate perfecte și $B$ mulțimea numerelor de forma $\\overline{${d2}ab}$ care sunt pătrate perfecte. Determinați mulțimile $A$ și $B$ și calculați $${card('A \\cup B')}$.`,
    solution: lines(
      `${why(d1, kA)}: $A = ${set(A)}$.`,
      `${why(d2, kB)}: $B = ${set(B)}$.`,
      `Mulțimile nu au elemente comune (prima cifră diferă), deci $${card('A \\cup B')} = ${A.length} + ${B.length} = ${A.length + B.length}$.`,
    ),
    verify: () => A.every((x) => isSq(x) && Math.floor(x / 100) === d1) && B.every((x) => isSq(x) && Math.floor(x / 100) === d2) && A.length > 0 && B.length > 0,
  }
}

// ================= the kinds =================

export const KINDS: GradeKind[] = [
  {
    id: 'vi-book-sets', label: 'Mulțimi (culegerea Mate 2000+)', topic: 'Algebră', joins: 'vi-sets',
    forms: {
      1: [setsWordLetters, setsNumberDigits, setsTruthElements, setsByProperty, setsAllSubsets, setsBetween, setsInclusionCheck,
        setsWhichEqual, setsDivisorList, setsDivisorInclusion, setsUnionMissing, setsDistributive, setsFiniteInfinite, setsEqualSum],
      2: [setsFromFormula, setsCardRange, setsSquaresCubes, setsSymbols, setsTruthInclusion, setsSubsetsOfSize, setsEqualFindX,
        setsDivisorConditions, setsLinearDivides, setsDividesLinear, setsDisjointResidues, setsFindABLetters, setsClubsAll,
        setsMultiplesDivisorsOps, setsDigitPairs, setsImproperFraction, setsEvenOdd, setsProgressionBounds, setsThreeDigitMultiples],
      3: [setsCardParameter, setsTransformTruth, setsCardSquaresCubes, setsDivisibilityMix, setsDigitDivisible, setsDividesLinear2,
        setsCardDifferences, setsSymmetricDiff, setsCountNeither, setsInequality, setsPowerCard, setsUnionThree, setsClosure,
        setsEvenExponent, setsThreeDigitSquares],
    },
  },
]
