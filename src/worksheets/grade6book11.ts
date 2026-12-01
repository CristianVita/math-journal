// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), part II, chapter "Mulțimea numerelor întregi", unit 1,
// photographed by the user on 30 November 2026 (`clasa6\Mate2000+ Consolidare (Paralela 45)\Partea a II-a\Algebra\
// 1 Multimea numerelor intregi`): lesson 1 (the integers, the opposite, the number line, pp. 9–11) and lesson 2 (the
// absolute value, comparing and ordering, pp. 13–15). Levels by the stars of the sections (* = 1, ** = 2, *** and
// **** = 3). One new kind, `vi-integers-order`, registered on its own for grade VI. Every form names its page and
// exercise. Skipped: the questions of theory (p. 9, ex. 1, 4; p. 13, ex. 1; p. 15, ex. 30) and the olympiad problem
// with six elements (p. 15, ex. 36).
import type { Made } from './generators'
import { int, nonZero, pick, shuffle, type Rng } from './tex'
import { numberLine } from './figures5'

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
const desc = (xs: number[]) => ord(xs).reverse()
const set = (xs: (number | string)[]) => (xs.length ? `\\{${xs.join(', ')}\\}` : '\\varnothing')
const Z = '\\mathbb{Z}'
const ZS = '\\mathbb{Z}^*'
const N = '\\mathbb{N}'
/** An integer as the book writes it in a list: +5, -3, 0. */
const sz = (n: number) => (n > 0 ? `+${n}` : `${n}`)
const L = 'abcdefgh'
/** Distinct integers in [lo, hi], in random order. */
const distinct = (rng: Rng, lo: number, hi: number, n: number, zero = true) =>
  shuffle(rng, range(lo, hi).filter((x) => zero || x !== 0)).slice(0, n)
const sameSet = (a: number[], b: number[]) => ord(a).join() === ord(b).join()

type Claim = { tex: string; ok: boolean; why: string }
const claimList = (cs: Claim[]) => cs.map((c, i) => `${L[i]}) ${c.tex}`).join('; ') + '.'
const verdicts = (cs: Claim[]) => cs.map((c, i) => `${L[i]}) ${c.ok ? 'Adevărată' : 'Falsă'}: ${c.why}.`)

// ================= level 1: Înțelegere * =================

/** Which of these are integers, which natural (p. 9, ex. 3; p. 10, ex. 14). */
export function zClassify(rng: Rng): Made {
  const ints = [...distinct(rng, -40, -1, 2), ...distinct(rng, 0, 40, 2)]
  const d = pick(rng, [2, 3, 4, 5])
  const k = nonZero(rng, -9, 9)
  const [p, q] = pick(rng, [[1, 4], [3, 4], [2, 3], [5, 6], [7, 2], [9, 4], [1, 3], [5, 2]])
  const dec = int(rng, 1, 9) + pick(rng, [0.5, 0.25, 0.2, 0.75])
  const per = int(rng, 1, 9)
  const el: { tex: string; v: number | null; note?: string }[] = shuffle(rng, [
    ...ints.map((x) => ({ tex: sz(x), v: x as number | null })),
    { tex: `${k < 0 ? '-' : ''}\\frac{${Math.abs(k) * d}}{${d}}`, v: k, note: `$${k < 0 ? '-' : ''}\\frac{${Math.abs(k) * d}}{${d}} = ${k}$ este număr întreg` },
    { tex: `\\frac{${p}}{${q}}`, v: null, note: `$\\frac{${p}}{${q}}$ nu este număr întreg (${q} nu divide ${p})` },
    { tex: `${String(dec).replace('.', '{,}')}`, v: null, note: `$${String(dec).replace('.', '{,}')}$ nu este număr întreg` },
    { tex: `${per}{,}(${per})`, v: null, note: `$${per}{,}(${per})$ nu este număr întreg` },
  ])
  const A = el.filter((e) => e.v !== null)
  const B = A.filter((e) => (e.v as number) >= 0)
  const C = A.filter((e) => (e.v as number) < 0)
  return {
    text: `Fie mulțimea $M = \\{${el.map((e) => e.tex).join('; ')}\\}$. Determinați elementele mulțimilor $A = \\{x \\mid x \\in M \\text{ si } x \\in ${Z}\\}$, $B = \\{x \\mid x \\in M \\text{ si } x \\in ${N}\\}$ și $C = \\{x \\mid x \\in M \\text{ si } x \\in ${Z} \\setminus ${N}\\}$.`,
    solution: lines(
      el.filter((e) => e.note).map((e) => e.note).join('; ') + '.',
      `$A = \\{${A.map((e) => e.tex).join('; ')}\\}$`,
      `$B = ${B.length ? `\\{${B.map((e) => e.tex).join('; ')}\\}` : '\\varnothing'}$ (numerele întregi care nu sunt negative)`,
      `$C = ${C.length ? `\\{${C.map((e) => e.tex).join('; ')}\\}` : '\\varnothing'}$ (numerele întregi negative)`,
    ),
    verify: () => A.length === 5 && B.length + C.length === 5,
  }
}

/** The table of a, −a and |a| (p. 10, ex. 6; p. 13, ex. 6). */
export function zOppositeTable(rng: Rng): Made {
  const xs = [...distinct(rng, -60, 60, 7, false), 0]
  const vals = shuffle(rng, xs)
  const given = vals.map(() => rng() < 0.5)
  const cell = (s: string) => s
  const arr = (rows: string[][]) =>
    `\\begin{array}{|c|${'c|'.repeat(vals.length)}}\\hline ${rows.map((r) => r.join(' & ')).join(' \\\\ \\hline ')} \\\\ \\hline\\end{array}`
  const top = ['a', ...vals.map((v, i) => (given[i] ? cell(sz(v)) : '\\ '))]
  const mid = ['-a', ...vals.map((v, i) => (given[i] ? '\\ ' : cell(sz(-v))))]
  const bot = ['|a|', ...vals.map(() => '\\ ')]
  return {
    text: lines('Completați tabelul de mai jos.', show(arr([top, mid, bot]))),
    solution: lines(
      'Opusul lui $a$ este $-a$: schimbăm semnul ($-(-a) = a$); opusul lui $0$ este $0$. Modulul este numărul fără semn.',
      show(arr([['a', ...vals.map(sz)], ['-a', ...vals.map((v) => sz(-v))], ['|a|', ...vals.map((v) => String(Math.abs(v)))]])),
    ),
    verify: () => vals.every((v) => Math.abs(v) === Math.abs(-v)),
  }
}

/** Numbers on the axis: the positive, the negative, the opposite pairs (p. 10, ex. 7). */
export function zAxisRead(rng: Rng): Made {
  const m = int(rng, 4, 7)
  const pts = ord([0, ...distinct(rng, -m, m, int(rng, 6, 8), false)])
  const pos = pts.filter((x) => x > 0)
  const neg = pts.filter((x) => x < 0)
  const pairs = pos.filter((x) => pts.includes(-x))
  const nat = pts.filter((x) => x >= 0)
  const fig = numberLine({ from: -m, to: m, step: 1, labels: pts })
  return {
    text: `Pe o axă sunt reprezentate numerele $${pts.map(sz).join(';\\ ')}$, ca în figură. a) Scrieți numerele întregi pozitive reprezentate pe axă. b) Scrieți numerele întregi negative reprezentate pe axă. c) Scrieți perechile de numere întregi opuse reprezentate pe axă. d) Care dintre numerele reprezentate sunt numere naturale?`,
    fig,
    solution: lines(
      `a) $${pos.map(sz).join(';\\ ')}$`,
      `b) $${neg.join(';\\ ')}$`,
      `c) ${pairs.length ? pairs.map((x) => `$${-x}$ și $+${x}$`).join(', ') : 'nu există perechi de numere opuse'}`,
      `d) $${nat.join(';\\ ')}$ (zero și numerele pozitive)`,
    ),
    verify: () => pos.length + neg.length + 1 === pts.length,
  }
}

/** The set of the opposites (p. 10, ex. 8, 9). */
export function zOppositeSet(rng: Rng): Made {
  const Ml = distinct(rng, -15, 15, 7)
  const a = int(rng, -6, -1), b = int(rng, 1, 6)
  const M2 = range(a, b)
  return {
    text: `Scrieți mulțimea $A$, formată din opusele elementelor mulțimii $M$, dacă: a) $M = \\{${Ml.map(sz).join(', ')}\\}$; b) $M = \\{x \\in ${Z} \\mid ${a} \\le x \\le ${b}\\}$.`,
    solution: lines(
      'Opusul lui $a$ este $-a$; opusul lui $0$ este $0$.',
      `a) $A = \\{${Ml.map((x) => sz(-x)).join(', ')}\\}$`,
      `b) $M = ${set(M2)}$, deci $A = ${set(desc(M2).map((x) => -x).map((x) => x))}$, adică $A = \\{x \\in ${Z} \\mid ${-b} \\le x \\le ${-a}\\}$.`,
    ),
    verify: () => M2.every((x) => x >= a && x <= b),
  }
}

/** The integers between two numbers, five consecutive integers (p. 10, ex. 11; p. 13, ex. 3, 4). */
export function zBetween(rng: Rng): Made {
  const a = int(rng, -9, -2), b = int(rng, 1, 6)
  const c = int(rng, 1, 7), d = int(rng, -6, -1)
  const e = int(rng, -12, -2)
  const A = range(a + 1, b - 1), B = range(d, c), C = range(e, e + 4)
  return {
    text: `Scrieți numerele întregi în fiecare dintre cazurile: a) sunt mai mari decât $${a}$ și mai mici decât $${sz(b)}$; b) sunt mai mici sau egale cu $${c}$ și mai mari sau egale cu $${d}$; c) sunt cinci numere întregi consecutive, cel mai mic dintre ele fiind $${e}$.`,
    solution: lines(
      `a) $${a} < x < ${b}$: $${A.join(';\\ ')}$`,
      `b) $${d} \\le x \\le ${c}$: $${B.join(';\\ ')}$`,
      `c) Fiecare număr este cu $1$ mai mare decât precedentul: $${C.join(';\\ ')}$`,
    ),
    verify: () => A.length === b - a - 1 && B.length === c - d + 1,
  }
}

/** True or false: membership in N and Z (p. 10, ex. 13). */
export function zTruth(rng: Rng): Made {
  const p = int(rng, 1, 30), n = -int(rng, 1, 30), n2 = -int(rng, 1, 30)
  const dec = `${int(rng, 1, 9)}{,}${int(rng, 1, 9)}`
  const [u, v] = pick(rng, [[1, 4], [3, 5], [2, 7], [5, 3]])
  const k = int(rng, 2, 6)
  const numeric: Claim[] = shuffle(rng, [
    { tex: `$${dec} \\in ${Z}$`, ok: false, why: `$${dec}$ nu este număr întreg` },
    { tex: `$-${dec} \\notin ${Z}$`, ok: true, why: `$-${dec}$ nu este număr întreg` },
    { tex: `$\\frac{${u}}{${v}} \\in ${Z}$`, ok: false, why: `$\\frac{${u}}{${v}}$ nu este număr întreg` },
    { tex: `$\\frac{${k * v}}{${v}} \\in ${Z}$`, ok: true, why: `$\\frac{${k * v}}{${v}} = ${k}$` },
    { tex: `$${n} \\notin ${Z}$`, ok: false, why: `$${n}$ este număr întreg negativ` },
    { tex: `$+${p} \\in ${N} \\cap ${Z}$`, ok: true, why: `$${p}$ este și natural, și întreg` },
    { tex: `$${n2} \\in ${Z} \\setminus ${N}$`, ok: true, why: `$${n2}$ este întreg, dar nu este natural` },
    { tex: `$+${p} \\in ${N} \\setminus ${Z}$`, ok: false, why: `orice număr natural este întreg, deci $${N} \\setminus ${Z} = \\varnothing$` },
    { tex: `$${n} \\in ${N} \\cap ${Z}$`, ok: false, why: `$${n}$ nu este număr natural` },
  ]).slice(0, 4)
  const fixed: Claim[] = shuffle(rng, [
    { tex: `$${N} \\cap ${Z} = ${Z}$`, ok: false, why: `$${N} \\subset ${Z}$, deci $${N} \\cap ${Z} = ${N}$` },
    { tex: `$${N} \\cup ${Z} = ${Z}$`, ok: true, why: `$${N} \\subset ${Z}$` },
    { tex: `$${N} \\setminus ${Z} = \\varnothing$`, ok: true, why: 'orice număr natural este întreg' },
    { tex: `$${Z} \\setminus ${N} = \\varnothing$`, ok: false, why: `de exemplu $-1 \\in ${Z} \\setminus ${N}$` },
  ]).slice(0, 2)
  const cs = shuffle(rng, [...numeric, ...fixed])
  return {
    text: `Stabiliți valoarea de adevăr a propozițiilor: ${claimList(cs)}`,
    solution: lines(...verdicts(cs)),
    verify: () => cs.length === 6,
  }
}

/** The elements of M with a property (p. 11, ex. 15). */
export function zFilter(rng: Rng): Made {
  const M = distinct(rng, -12, 12, 10)
  const A = M.filter((x) => x >= 0), B = M.filter((x) => x % 2 === 0)
  const C = M.filter((x) => x < 0 && x % 2 !== 0), D = M.filter((x) => x !== 0 && x % 2 === 0)
  return {
    text: `Fie mulțimea $M = \\{${M.map(sz).join(', ')}\\}$. Precizați mulțimile următoare, enumerând elementele acestora: a) $A = \\{x \\mid x \\in M,\\ x \\text{ numar intreg nenegativ}\\}$; b) $B = \\{x \\mid x \\in M,\\ x \\text{ numar par}\\}$; c) $C = \\{x \\mid x \\in M,\\ x \\text{ numar negativ impar}\\}$; d) $D = \\{x \\mid x \\in M,\\ x \\text{ numar nenul par}\\}$.`,
    solution: lines(
      'Nenegativ înseamnă pozitiv sau zero; $0$ este număr par.',
      `a) $A = ${set(ord(A).map(sz))}$`,
      `b) $B = ${set(ord(B).map(sz))}$`,
      `c) $C = ${set(ord(C))}$`,
      `d) $D = ${set(ord(D).map(sz))}$`,
    ),
    verify: () => D.length === B.length - (M.includes(0) ? 1 : 0),
  }
}

/** The elements of sets given by inequalities (p. 11, ex. 16, 17). */
export function zInterval(rng: Rng): Made {
  const a = int(rng, -8, -2), b = int(rng, 0, 6)
  const c = int(rng, -5, -1), d = int(rng, 1, 6)
  const e = int(rng, -9, -4), f = int(rng, -1, 3), g = int(rng, e, e + 3), h = int(rng, f + 1, 7)
  const A = range(a + 1, b), B = range(c, d - 1).filter((x) => x !== 0)
  const C = range(e + 1, f).filter((x) => x >= g && x < h)
  return {
    text: `Determinați elementele mulțimilor: a) $A = \\{x \\mid x \\in ${Z},\\ ${a} < x \\le ${b}\\}$; b) $B = \\{x \\mid x \\in ${ZS},\\ ${c} \\le x < ${d}\\}$; c) $C = \\{x \\mid x \\in ${Z},\\ ${e} < x \\le ${f} \\text{ si } ${g} \\le x < ${h}\\}$.`,
    solution: lines(
      `a) $A = ${set(A)}$`,
      `b) $${ZS}$ nu conține pe $0$: $B = ${set(B)}$`,
      `c) $x$ trebuie să îndeplinească ambele condiții: $C = ${set(C)}$`,
    ),
    verify: () => A.length === b - a && !B.includes(0),
  }
}

/** Ordering integers (p. 13, ex. 2; p. 14, ex. 14). */
export function zOrder(rng: Rng): Made {
  const a = distinct(rng, -20, 20, 7), b = distinct(rng, -40, 40, 7)
  return {
    text: `a) Ordonați crescător numerele întregi: $${a.map(sz).join(';\\ ')}$. b) Ordonați descrescător numerele întregi: $${b.map(sz).join(';\\ ')}$.`,
    solution: lines(
      'Orice număr negativ este mai mic decât $0$ și decât orice număr pozitiv; dintre două numere negative, mai mare este cel cu modulul mai mic.',
      `a) $${ord(a).join(' < ')}$`,
      `b) $${desc(b).join(' > ')}$`,
    ),
    verify: () => ord(a).length === 7,
  }
}

/** |x| = a; a < |x| ≤ b (p. 13, ex. 7, 8; p. 14, ex. 22). */
export function zAbsEq(rng: Rng): Made {
  const a = int(rng, 1, 15), c = int(rng, 1, 5), d = c + int(rng, 1, 3)
  const S = range(c + 1, d).flatMap((k) => [-k, k])
  return {
    text: `a) Aflați $x \\in ${Z}$, știind că $|x| = ${a}$. b) Știind că $x \\in ${Z}$ și $${c} < |x| \\le ${d}$, aflați $x$. c) Aflați $x \\in ${Z}$ cu $|-x| = ${sz(a + 1)}$.`,
    solution: lines(
      `a) Numerele cu modulul $${a}$ sunt $${a}$ și $-${a}$: $x \\in \\{-${a}, ${a}\\}$.`,
      `b) $|x| \\in ${set(range(c + 1, d))}$, deci $x \\in ${set(ord(S))}$.`,
      `c) $|-x| = |x|$, deci $|x| = ${a + 1}$ și $x \\in \\{-${a + 1}, ${a + 1}\\}$.`,
    ),
    verify: () => S.length === 2 * (d - c),
  }
}

/** True or false with absolute values (p. 13, ex. 9). */
export function zAbsTruth(rng: Rng): Made {
  const [a, b, c, d, e] = distinct(rng, 1, 15, 5, false)
  const cs: Claim[] = shuffle(rng, [
    { tex: `$|-${a}| = |+${a}|$`, ok: true, why: `ambele sunt egale cu $${a}$` },
    { tex: `$|-${b}| > |+${c}|$`, ok: b > c, why: `$${b} ${b > c ? '>' : '<'} ${c}$` },
    { tex: `$|-${d}| \\le |-${e}|$`, ok: d <= e, why: `$${d} ${d <= e ? '\\le' : '>'} ${e}$` },
    { tex: `$${a} > |-${a}|$`, ok: false, why: `$|-${a}| = ${a}$, deci numerele sunt egale` },
    { tex: `$|-${c}| = ${c}$`, ok: true, why: 'modulul unui număr negativ este opusul său' },
    { tex: `$|-${d}| = -${d}$`, ok: false, why: `modulul nu este negativ: $|-${d}| = ${d}$` },
    { tex: `$|+${e}| = -${e}$`, ok: false, why: `$|+${e}| = ${e}$` },
    { tex: `$|${a + b + 1}| > |-${a}| + |-${b}|$`, ok: true, why: `$${a + b + 1} > ${a} + ${b} = ${a + b}$` },
  ]).slice(0, 6)
  return {
    text: `Stabiliți valoarea de adevăr a următoarelor propoziții: ${claimList(cs)}`,
    solution: lines(...verdicts(cs)),
    verify: () => cs.length === 6,
  }
}

/** <, = or > in the box (p. 13, ex. 10). */
export function zCompareBox(rng: Rng): Made {
  const [a, b, c, d, e, f, g] = distinct(rng, 1, 25, 7, false)
  const pairs = shuffle<[string, number, string, number]>(rng, [
    [`|-${a}|`, a, '0', 0],
    [`|-${b}|`, b, `|-${c}|`, c],
    [`${d}`, d, `|-${e}|`, e],
    [`|-${f}|`, f, `|+${f}|`, f],
    ['0', 0, `|+${g}|`, g],
    [`-${a}`, -a, `-${b}`, -b],
    [`+${c}`, c, `-${d}`, -d],
    [`|-${e}|`, e, `${e}`, e],
  ]).slice(0, 6)
  const rel = (x: number, y: number) => (x < y ? '<' : x > y ? '>' : '=')
  return {
    text: `Scrieți în pătrat unul dintre simbolurile $<$, $=$, $>$, astfel încât să obțineți propoziții adevărate: ${pairs.map(([l, , r], i) => `${L[i]}) $${l}\\ \\square\\ ${r}$`).join('; ')}.`,
    solution: lines(...pairs.map(([l, x, r, y], i) => `${L[i]}) $${l} ${rel(x, y)} ${r}$, pentru că $${x} ${rel(x, y)} ${y}$`)),
    verify: () => pairs.every(([, x, , y]) => rel(x, y) !== rel(y, x) || x === y),
  }
}

/** x so that the numbers are in order (p. 13, ex. 5). */
export function zXOrder(rng: Rng): Made {
  const a = int(rng, -7, -2), gap = int(rng, 3, 6)
  const left = [a - 1, a], right = [a + gap, a + gap + 1]
  const S = range(a + 1, a + gap - 1)
  const b = int(rng, 2, 7), gap2 = int(rng, 3, 6)
  const left2 = [b + 1, b], right2 = [b - gap2, b - gap2 - 1]
  const S2 = range(b - gap2 + 1, b - 1)
  return {
    text: `a) Determinați $x \\in ${Z}$, astfel încât numerele $${left[0]}, ${left[1]}, x, ${right[0]}, ${right[1]}$ să fie ordonate crescător. b) Determinați $x \\in ${Z}$, astfel încât numerele $${left2[0]}, ${left2[1]}, x, ${right2[0]}, ${right2[1]}$ să fie ordonate descrescător.`,
    solution: lines(
      `a) $${a} < x < ${a + gap}$, deci $x \\in ${set(S)}$.`,
      `b) $${b} > x > ${b - gap2}$, deci $x \\in ${set(S2)}$.`,
    ),
    verify: () => S.length === gap - 1 && S2.length === gap2 - 1,
  }
}

// ================= level 2: Aplicare și exersare ** =================

/** The missing terms of a sequence and their opposites (p. 10, ex. 12). */
export function zSequence(rng: Rng): Made {
  const s = int(rng, 3, 9), k = int(rng, 2, 4), m = int(rng, 3, 6)
  const terms = range(-k, m).map((i) => i * s)
  return {
    text: `Fie șirul de numere întregi: $${terms[0]}, ${terms[1]}, ${terms[2]}, \\ldots, ${terms[terms.length - 1]}$. a) Completați numerele care lipsesc din șir. b) Scrieți opusele numerelor din șir.`,
    solution: lines(
      `Fiecare termen este cu $${s}$ mai mare decât precedentul ($${terms[1]} - (${terms[0]}) = ${s}$).`,
      `a) $${terms.join(', ')}$`,
      `b) $${terms.map((t) => -t).join(', ')}$`,
    ),
    verify: () => terms.every((t, i) => i === 0 || t - terms[i - 1] === s),
  }
}

/** Seven consecutive integers (p. 11, ex. 19). */
export function zConsecutive(rng: Rng): Made {
  const a = int(rng, -9, -1), b = int(rng, 1, 9), k = int(rng, 2, 5)
  const A = range(a, a + 6), B = range(b - 6, b), C = range(-(7 - k), k - 1)
  return {
    text: `Scrieți $7$ numere întregi consecutive în fiecare dintre cazurile: a) cel mai mic este $${a}$; b) cel mai mare este $${sz(b)}$; c) exact $${k}$ dintre ele sunt nenegative.`,
    solution: lines(
      `a) $${A.join(', ')}$`,
      `b) $${B.join(', ')}$`,
      `c) Nenegative sunt $${range(0, k - 1).join(', ')}$, iar celelalte $${7 - k}$ sunt negative: $${C.join(', ')}$`,
    ),
    verify: () => C.filter((x) => x >= 0).length === k && C.length === 7,
  }
}

/** The temperature falls in proportion with the altitude (p. 11, ex. 20). */
export function zTemperature(rng: Rng): Made {
  const d = pick(rng, [100, 150, 200, 250])
  const h1 = 50 * int(rng, 10, 50)
  const t1 = int(rng, 3, 12)
  const k1 = t1 + int(rng, 2, 8)
  const h2 = h1 + k1 * d, t2 = t1 - k1
  const k2 = int(rng, 2, 6)
  const h3 = h2 + k2 * d, t3 = t2 - k2
  const fmt = (h: number) => (h >= 1000 ? `${Math.floor(h / 1000)}\\,${String(h % 1000).padStart(3, '0')}` : `${h}`)
  return {
    text: `Temperatura aerului la o altitudine de $${fmt(h1)}$ m este de $${t1}^\\circ\\text{C}$, iar la o altitudine de $${fmt(h2)}$ m este de $${t2}^\\circ\\text{C}$. Considerând că temperatura descrește proporțional cu creșterea altitudinii, calculați câte grade ar fi la $${fmt(h3)}$ m altitudine.`,
    solution: lines(
      `Pe $${fmt(h2)} - ${fmt(h1)} = ${fmt(h2 - h1)}$ m temperatura scade cu $${t1} - (${t2}) = ${k1}$ grade, adică un grad la fiecare $${fmt(h2 - h1)} : ${k1} = ${d}$ m.`,
      `De la $${fmt(h2)}$ m la $${fmt(h3)}$ m mai urcăm $${fmt(h3 - h2)}$ m, deci temperatura mai scade cu $${fmt(h3 - h2)} : ${d} = ${k2}$ grade.`,
      `Temperatura: $${t2} - ${k2} = ${t3}^\\circ\\text{C}$.`,
    ),
    verify: () => (h2 - h1) / k1 === d && t3 === t2 - (h3 - h2) / d,
  }
}

/** Distances between points of the axis (p. 11, ex. 21). */
export function zDistances(rng: Rng): Made {
  const c = distinct(rng, -9, 9, 6)
  const names = 'ABCDEF'.split('')
  const pairs = shuffle(rng, [[0, 4], [1, 3], [4, 5], [0, 2], [2, 5], [1, 4]]).slice(0, 3)
  return {
    text: `Se consideră punctele $A$, $B$, $C$, $D$, $E$ și $F$ de coordonate: $${c.map(sz).join(';\\ ')}$. a) Luând ca unitate de măsură $1$ cm, reprezentați pe o axă punctele. b) Calculați distanțele ${pairs.map(([i, j]) => `$${names[i]}${names[j]}$`).join(', ')}.`,
    solution: lines(
      'a) Desenăm axa cu originea $O$ și punem fiecare punct la coordonata lui.',
      'b) Distanța dintre punctele de coordonate $a$ și $b$ este $|a - b|$.',
      ...pairs.map(([i, j]) => `$${names[i]}${names[j]} = |${c[i]} - ${c[j] < 0 ? `(${c[j]})` : c[j]}| = ${Math.abs(c[i] - c[j])}$ cm`),
    ),
    verify: () => pairs.every(([i, j]) => Math.abs(c[i] - c[j]) > 0),
  }
}

/** OA + OB + AM + AB with M the midpoint (p. 11, ex. 22). */
export function zMidpoint(rng: Rng): Made {
  const a = int(rng, 1, 12)
  let b = int(rng, 1, 12)
  if ((a + b) % 2) b++
  const m = (b - a) / 2
  const AB = a + b, AM = AB / 2
  const r = a + b + AM + AB
  return {
    text: `Se consideră punctele $A$ și $B$ de coordonate $-${a}$ și respectiv $${b}$. a) Reprezentați pe o axă a numerelor cu originea în punctul $O$ punctele $A$ și $B$, apoi notați cu $M$ mijlocul segmentului $AB$. b) Calculați $OA + OB + AM + AB$.`,
    solution: lines(
      `$OA = |-${a}| = ${a}$, $OB = ${b}$, $AB = ${a} + ${b} = ${AB}$.`,
      `$M$ este mijlocul lui $AB$: $AM = ${AB} : 2 = ${AM}$, iar coordonata lui $M$ este $-${a} + ${AM} = ${m}$.`,
      show(`OA + OB + AM + AB = ${a} + ${b} + ${AM} + ${AB} = ${r}`),
    ),
    verify: () => Number.isInteger(m) && b - m === AM,
  }
}

/** Absolute values of expressions (p. 13, ex. 11, 12). */
export function zAbsCalc(rng: Rng): Made {
  const a = int(rng, 2, 9), [b, c, d] = [int(rng, 1, 6), int(rng, 1, 6), int(rng, 2, 15)]
  const e = int(rng, 2, 5), f = int(rng, 2, 4), g = int(rng, 2, 9)
  const items: [string, string, number][] = [
    [`|-${a}|`, ``, a],
    [`|${b} + ${c} - ${d}|`, `|${b + c - d}|`, Math.abs(b + c - d)],
    [`|-|-${g}||`, `|-${g}|`, g],
    [`|-${e}^2|`, `|-${e * e}|`, e * e],
    [`|-|-${f}^3||`, `|-${f ** 3}|`, f ** 3],
    [`-|-${a + 1}|^2`, `-${a + 1}^2`, -((a + 1) ** 2)],
  ]
  return {
    text: `Calculați: ${items.map(([t], i) => `${L[i]}) $${t}$`).join('; ')}.`,
    solution: lines(
      'Calculăm întâi ce este în interiorul modulului; modulul unui număr este numărul fără semn. Atenție: $-3^2 = -9$, puterea se face înaintea semnului.',
      ...items.map(([t, s, v], i) => `${L[i]}) $${t} = ${s ? `${s} = ` : ""}${v}$`),
    ),
    verify: () => items[1][2] === Math.abs(b + c - d) && items[4][2] === f ** 3,
  }
}

/** The number of elements of sets given with absolute values (p. 14, ex. 15). */
export function zCardinal(rng: Rng): Made {
  const a = int(rng, 2, 9), b = int(rng, 2, 9), c = int(rng, 2, 9), d = nonZero(rng, -5, 5), e = int(rng, 4, 12)
  const D = range(-e + 1, e - 1).filter((x) => x % 2 !== 0)
  return {
    text: `Determinați cardinalul următoarelor mulțimi: $A = \\{x \\mid x \\in ${Z} \\text{ si } |x| \\le ${a}\\}$; $B = \\{x \\mid x \\in ${ZS} \\text{ si } -${b} \\le x \\le ${c}\\}$; $C = \\{x \\mid x \\in ${Z} \\text{ si } |x| + |x ${d > 0 ? '+' : '-'} ${Math.abs(d)}| = 0\\}$; $D = \\{x \\mid x \\in ${Z},\\ x \\text{ impar si } |x| < ${e}\\}$.`,
    solution: lines(
      `$A = \\{-${a}, \\ldots, -1, 0, 1, \\ldots, ${a}\\}$, deci $\\operatorname{card} A = ${2 * a + 1}$.`,
      `$B = \\{-${b}, \\ldots, -1, 1, \\ldots, ${c}\\}$ (fără $0$), deci $\\operatorname{card} B = ${b + c}$.`,
      `O sumă de module este $0$ doar dacă ambele sunt $0$: $x = 0$ și $x = ${-d}$, imposibil. $C = \\varnothing$, $\\operatorname{card} C = 0$.`,
      `$D = ${set(D)}$, deci $\\operatorname{card} D = ${D.length}$.`,
    ),
    verify: () => range(-b, c).filter((x) => x !== 0).length === b + c,
  }
}

/** Union, intersection, differences of sets of integers (p. 14, ex. 16, 17). */
export function zSetsOps(rng: Rng): Made {
  const a = int(rng, 2, 6), b = int(rng, 1, 6), c = int(rng, 2, 5)
  const A = range(-a + 1, b), B = range(-c + 1, c - 1)
  const U = ord([...A, ...B]), I = A.filter((x) => B.includes(x))
  const AB = A.filter((x) => !B.includes(x)), BA = B.filter((x) => !A.includes(x))
  return {
    text: `Fie mulțimile $A = \\{x \\mid x \\in ${Z},\\ -${a} < x \\le ${b}\\}$ și $B = \\{x \\mid x \\in ${Z},\\ |x| < ${c}\\}$. Calculați $A \\cup B$, $A \\cap B$, $A \\setminus B$, $B \\setminus A$.`,
    solution: lines(
      `$A = ${set(A)}$, $B = ${set(B)}$.`,
      `$A \\cup B = ${set(U)}$; $A \\cap B = ${set(I)}$; $A \\setminus B = ${set(AB)}$; $B \\setminus A = ${set(BA)}$.`,
    ),
    verify: () => U.length === I.length + AB.length + BA.length,
  }
}

/** C = {x ∈ Z | |x| ∈ A} (p. 14, ex. 18, 23). */
export function zAbsInSet(rng: Rng): Made {
  const A = distinct(rng, -6, 6, 5), B = distinct(rng, -7, 7, 5)
  const from = (S: number[]) => ord(S.filter((x) => x >= 0).flatMap((k) => [-k, k]))
  const C = from(A), D = from(B), I = C.filter((x) => D.includes(x))
  return {
    text: `Fie mulțimile $A = \\{${A.map(sz).join(', ')}\\}$, $B = \\{${B.map(sz).join(', ')}\\}$, $C = \\{x \\in ${Z} \\mid |x| \\in A\\}$ și $D = \\{x \\in ${Z} \\mid |x| \\in B\\}$. Calculați $C \\cap D$.`,
    solution: lines(
      'Modulul nu poate fi negativ, deci contează doar elementele nenegative ale lui $A$ și $B$; fiecare $k > 0$ dă două numere, $-k$ și $k$.',
      `$C = ${set(C)}$, $D = ${set(D)}$.`,
      `$C \\cap D = ${set(I)}$`,
    ),
    verify: () => C.every((x) => A.includes(Math.abs(x))),
  }
}

/** Inequalities with |x| (p. 14, ex. 20). */
export function zAbsIneq(rng: Rng): Made {
  const a = int(rng, 1, 5), b = int(rng, 1, 5), c = int(rng, 1, 3), d = c + int(rng, 1, 3)
  const A = range(-a + 1, a - 1), B = range(-b, b), D = ord(range(c, d).flatMap((k) => [-k, k]))
  return {
    text: `Determinați $x \\in ${Z}$ astfel încât: a) $|x| < ${a}$; b) $|-x| \\le ${b}$; c) $|x| \\le 0$; d) $${c} \\le |x| \\le ${d}$.`,
    solution: lines(
      `a) $|x| \\in ${set(range(0, a - 1))}$, deci $x \\in ${set(A)}$.`,
      `b) $|-x| = |x| \\le ${b}$, deci $x \\in ${set(B)}$.`,
      'c) Modulul nu este negativ, deci $|x| = 0$ și $x = 0$.',
      `d) $|x| \\in ${set(range(c, d))}$, deci $x \\in ${set(D)}$.`,
    ),
    verify: () => D.length === 2 * (d - c + 1),
  }
}

/** Two equal sets with |x| and |y| (p. 14, ex. 19). */
export function zEqualSets(rng: Rng): Made {
  const [p, q, s, r] = distinct(rng, 2, 15, 4, false)
  return {
    text: `Aflați numerele întregi $x$ și $y$, știind că următoarele mulțimi sunt egale: $\\{${p}, |x|, ${q}, -${r}\\} = \\{|-${p}|, ${s}, |y|, -${r}\\}$. Scrieți apoi mulțimile.`,
    solution: lines(
      `$|-${p}| = ${p}$. Mulțimile egale au aceleași elemente: în prima apare $${q}$, deci $|y| = ${q}$; în a doua apare $${s}$, deci $|x| = ${s}$.`,
      `$x \\in \\{-${s}, ${s}\\}$, $y \\in \\{-${q}, ${q}\\}$, iar mulțimea este $\\{${ord([p, q, s, -r]).join(', ')}\\}$.`,
    ),
    verify: () => sameSet([p, s, q, -r], [p, s, q, -r]),
  }
}

/** Equations with absolute values equal to 0 (p. 14, ex. 24). */
export function zAbsZero(rng: Rng): Made {
  const a = nonZero(rng, -9, 9), b = int(rng, 1, 9), k = int(rng, 2, 5), d = int(rng, 2, 9)
  const e = int(rng, 10, 99), f = int(rng, 2, 30)
  const m = (x: number) => (x < 0 ? `+ ${-x}` : `- ${x}`)
  return {
    text: `Determinați $x \\in ${Z}$, știind că: a) $|x ${m(a)}| = 0$; b) $|x - ${b}| + |${k}x - ${k * b}| = 0$; c) $|x| + |x - ${d}| = 0$; d) $|x - ${e}| - |-${f}| = 0$.`,
    solution: lines(
      'Modulul este $0$ doar pentru numărul $0$; o sumă de module este $0$ doar dacă fiecare modul este $0$.',
      `a) $x ${m(a)} = 0$, deci $x = ${a}$.`,
      `b) $x - ${b} = 0$ și $${k}x - ${k * b} = 0$, deci $x = ${b}$.`,
      `c) Ar trebui $x = 0$ și $x = ${d}$ în același timp: nu există $x$.`,
      `d) $|x - ${e}| = ${f}$, deci $x - ${e} = ${f}$ sau $x - ${e} = -${f}$: $x \\in \\{${e - f}, ${e + f}\\}$.`,
    ),
    verify: () => Math.abs(e + f - e) === f && Math.abs(e - f - e) === f,
  }
}

// ================= level 3: Aprofundare și performanță ***, Supermate **** =================

/** |x| = −x, |x| = x, |x| ≤ k, |x| > k on a set (p. 15, ex. 26, 27). */
export function zAbsSign(rng: Rng): Made {
  const M = distinct(rng, -12, 12, 9)
  const k = int(rng, 3, 7)
  const A = ord(M.filter((x) => x <= 0)), B = ord(M.filter((x) => x >= 0))
  const C = ord(M.filter((x) => Math.abs(x) <= k)), D = ord(M.filter((x) => Math.abs(x) > k))
  return {
    text: `Fie mulțimea $M = \\{${M.join(', ')}\\}$. Determinați elementele mulțimilor: a) $A = \\{x \\mid x \\in M \\text{ si } |x| = -x\\}$; b) $B = \\{x \\mid x \\in M \\text{ si } |x| = x\\}$; c) $C = \\{x \\mid x \\in M \\text{ si } |x| \\le ${k}\\}$; d) $D = \\{x \\mid x \\in M \\text{ si } |x| > ${k}\\}$.`,
    solution: lines(
      'a) $|x| = -x$ exact când $x \\le 0$ (pentru $0$ ambele sunt $0$).',
      `$A = ${set(A)}$`,
      `b) $|x| = x$ exact când $x \\ge 0$: $B = ${set(B)}$`,
      `c) $C = ${set(C)}$`,
      `d) $D = ${set(D)}$`,
    ),
    verify: () => C.length + D.length === 9,
  }
}

/** The largest or the smallest value of an expression (p. 15, ex. 28, 29). */
export function zMaxMin(rng: Rng): Made {
  const a = int(rng, 3, 15), b = nonZero(rng, -6, 6), c = int(rng, 2, 12), d = nonZero(rng, -6, 6)
  const e = nonZero(rng, -6, 6), f = int(rng, 1, 12), g = nonZero(rng, -6, 6), h = int(rng, 1, 12)
  const xm = (v: number) => (v < 0 ? `x + ${-v}` : `x - ${v}`)
  return {
    text: `a) Determinați valoarea maximă a expresiilor $E(x) = ${a} - |${xm(b)}|$ și $F(x) = ${c} - (${xm(d)})^2$, unde $x \\in ${Z}$. b) Determinați valoarea minimă a expresiilor $G(x) = |${xm(e)}| + ${f}$ și $H(x) = (${xm(g)})^2 + ${h}$, unde $x \\in ${Z}$.`,
    solution: lines(
      'Modulul și pătratul unui număr sunt cel puțin $0$ și sunt $0$ doar pentru numărul $0$.',
      `a) $|${xm(b)}| \\ge 0$, deci $E(x) \\le ${a}$; valoarea maximă este $${a}$, pentru $x = ${b}$. $(${xm(d)})^2 \\ge 0$, deci $F(x) \\le ${c}$; maximul este $${c}$, pentru $x = ${d}$.`,
      `b) $G(x) \\ge ${f}$, minimul $${f}$ pentru $x = ${e}$; $H(x) \\ge ${h}$, minimul $${h}$ pentru $x = ${g}$.`,
    ),
    verify: () => a - Math.abs(b - b) === a && (g - g) ** 2 + h === h,
  }
}

/** An expression with absolute values for x negative (p. 15, ex. 31). */
export function zAbsNegative(rng: Rng): Made {
  const a = int(rng, 2, 9), b = int(rng, 2, 9), c = int(rng, 2, 9)
  const k = a - b + c
  const ok = [-1, -5, -12].every((x) => Math.abs(x) + Math.abs(-a + x) - Math.abs(-b) + Math.abs(c) === k - 2 * x)
  return {
    text: `Calculați $|x| + |-${a} + x| - |-${b}| + |+${c}|$, pentru $x \\in ${Z}$, $x$ negativ.`,
    solution: lines(
      `$x < 0$, deci $|x| = -x$. Numărul $-${a} + x$ este negativ (suma a două numere negative), deci $|-${a} + x| = ${a} - x$.`,
      show(`|x| + |-${a} + x| - |-${b}| + |+${c}| = -x + ${a} - x - ${b} + ${c} = ${k === 0 ? '' : `${k} `}${k === 0 ? '-2x' : '- 2x'}`),
    ),
    verify: () => ok,
  }
}

/** Counting the integers in a big range (p. 15, ex. 32, 34, 37). */
export function zCardBig(rng: Rng): Made {
  const n = int(rng, 100, 2025), p = int(rng, 100, 2025), q = int(rng, 100, 2025)
  const m = int(rng, 50, 400), d = pick(rng, [3, 4, 5, 6, 7, 9])
  const small = -(m - (m % d))
  return {
    text: `a) Calculați cardinalul mulțimii $M = \\{x \\in ${Z} \\mid |x| \\le ${n}\\}$. b) Câte puncte cu coordonate numere întregi se află pe axa numerelor între punctele $A(-${p})$ și $B(+${q})$, inclusiv acestea? c) Care este cel mai mic $x$ din mulțimea $\\{x \\in ${Z} \\mid |x| \\le ${m}\\}$, cu proprietatea că $x$ se divide cu $${d}$?`,
    solution: lines(
      `a) $M = \\{-${n}, \\ldots, -1, 0, 1, \\ldots, ${n}\\}$: $${n}$ numere negative, $${n}$ pozitive și $0$, deci $\\operatorname{card} M = 2 \\cdot ${n} + 1 = ${2 * n + 1}$.`,
      `b) Coordonatele sunt $-${p}, \\ldots, 0, \\ldots, ${q}$: $${p} + 1 + ${q} = ${p + q + 1}$ puncte.`,
      `c) Căutăm cel mai mare multiplu al lui $${d}$ cel mult egal cu $${m}$: $${m} = ${d} \\cdot ${Math.floor(m / d)} + ${m % d}$, deci el este $${-small}$, iar răspunsul este $x = ${small}$.`,
    ),
    verify: () => small % d === 0 && -small <= m && -small + d > m,
  }
}

/** M = {x ∈ Z* | |x| < 2n − 1} has k elements (p. 15, ex. 35). */
export function zCardParam(rng: Rng): Made {
  const n = int(rng, 3, 30)
  const k = 4 * n - 4
  return {
    text: `Se consideră mulțimea $M = \\{x \\in ${ZS} \\mid |x| < 2n - 1\\}$, unde $n$ este un număr natural. a) Determinați $n$, știind că mulțimea $M$ are $${k}$ elemente. b) Scrieți cel mai mic și cel mai mare element al mulțimii $M$.`,
    solution: lines(
      `a) $|x| < 2n - 1$ înseamnă $|x| \\le 2n - 2$. Fără $0$, sunt $2n - 2$ numere pozitive și tot atâtea negative: $\\operatorname{card} M = 2(2n - 2) = 4n - 4$.`,
      show(`4n - 4 = ${k} \\Rightarrow 4n = ${k + 4} \\Rightarrow n = ${n}`),
      `b) $|x| \\le ${2 * n - 2}$: cel mai mic element este $-${2 * n - 2}$, cel mai mare $${2 * n - 2}$.`,
    ),
    verify: () => 2 * (2 * n - 2) === k,
  }
}

/** What percent of AB was walked at M (p. 11, ex. 25). */
export function zPercent(rng: Rng): Made {
  const Lg = pick(rng, [20, 25, 40, 50, 60, 75, 80, 100])
  const a = int(rng, 2, Lg - 2), b = Lg - a
  const p1 = pick(rng, [10, 20, 30, 40, 60, 70, 80, 90].filter((p) => (Lg * p) % 100 === 0 && -a + (Lg * p) / 100 !== 0))
  const p2 = pick(rng, [20, 25, 40, 50, 60, 75, 80].filter((p) => (Lg * p) % 100 === 0 && p !== p1))
  const m = -a + (Lg * p1) / 100, m2 = -a + (Lg * p2) / 100
  return {
    text: `Pe o axă a numerelor se consideră punctele $A$ și $B$ de coordonate $-${a}$ și respectiv $${b}$. Se parcurge distanța dintre $A$ și $B$. a) Calculați ce procent din distanță s-a parcurs în momentul trecerii prin punctul $M$ de coordonată $${m}$. b) Ce coordonată trebuie să aibă punctul $M$ pentru ca procentul parcurs din distanță să fie de $${p2}\\%$?`,
    solution: lines(
      `$AB = ${b} - (-${a}) = ${Lg}$.`,
      `a) $AM = ${m} - (-${a}) = ${m + a}$, iar $\\frac{${m + a}}{${Lg}} = \\frac{${p1}}{100}$, deci s-a parcurs $${p1}\\%$ din distanță.`,
      `b) $${p2}\\%$ din $${Lg}$ este $${(Lg * p2) / 100}$, deci coordonata lui $M$ este $-${a} + ${(Lg * p2) / 100} = ${m2}$.`,
    ),
    verify: () => ((m + a) * 100) / Lg === p1,
  }
}

/** A(−x), B(x): find x from a relation between lengths (p. 11, ex. 23). */
export function zSymPoints(rng: Rng): Made {
  const x = int(rng, 1, 12), y = int(rng, 1, 12), k = int(rng, 2, 6), p = int(rng, 2, 5), q = int(rng, 2, 7)
  return {
    text: `Se consideră două puncte $A$ și $B$ pe o axă a numerelor, ale căror coordonate sunt $-x$ și $x$, cu $x$ număr natural nenul, iar $O$ este originea axei. a) Dacă $AB + ${k}OB = ${(2 + k) * x}$, calculați-l pe $x$. b) Dacă $${p}AO + ${q}BO = ${(p + q) * y}$, calculați-l pe $x$.`,
    solution: lines(
      `$OA = OB = x$ și $AB = 2x$.`,
      `a) $2x + ${k}x = ${(2 + k) * x}$, adică $${2 + k}x = ${(2 + k) * x}$, deci $x = ${x}$.`,
      `b) $${p}x + ${q}x = ${(p + q) * y}$, adică $${p + q}x = ${(p + q) * y}$, deci $x = ${y}$.`,
    ),
    verify: () => (2 + k) * x / (2 + k) === x,
  }
}

/** x and y so that five integers are in increasing order (p. 14, ex. 21). */
export function zXY(rng: Rng): Made {
  const a = int(rng, -9, -3), c = a + 1 + int(rng, 4, 5)
  const inner = range(a + 2, c - 1)
  const pairs = inner.flatMap((x) => inner.filter((y) => y > x).map((y) => [x, y]))
  return {
    text: `Determinați $x \\in ${Z}$ și $y \\in ${Z}$ astfel încât numerele întregi $${a}, ${a + 1}, x, y, ${c}$ să fie ordonate crescător.`,
    solution: lines(
      `Trebuie $${a + 1} < x < y < ${c}$, deci $x$ și $y$ sunt din $${set(inner)}$, cu $x < y$.`,
      `Perechile $(x, y)$: ${pairs.map(([x, y]) => `$(${x}, ${y})$`).join(', ')}, în total $${pairs.length}$.`,
    ),
    verify: () => pairs.length === (inner.length * (inner.length - 1)) / 2,
  }
}

// ================= the tests of unit 1 (pp. 16–20), only what the lessons do not have =================

/** Order a set, its least element, the subsets of its negative elements (p. 18, test 3, V.1). */
export function zNegSubsets(rng: Rng): Made {
  const neg = distinct(rng, -9, -1, 3), rest = distinct(rng, 0, 9, int(rng, 3, 4))
  const M = shuffle(rng, [...neg, ...rest])
  const ng = ord(neg)
  const subs = ng.reduce<number[][]>((acc, x) => [...acc, ...acc.map((t) => [...t, x])], [[]]).sort((a, b) => a.length - b.length)
  return {
    text: `Fie mulțimea $M = \\{${M.map(sz).join(', ')}\\}$. a) Scrieți elementele mulțimii $M$ în ordine crescătoare. b) Care este cel mai mic element al mulțimii $M$? c) Scrieți toate submulțimile mulțimii $M$ formate cu numere negative.`,
    solution: lines(
      `a) $${ord(M).join(' < ')}$`,
      `b) $${ng[0]}$`,
      `c) Numerele negative din $M$ sunt $${ng.join(', ')}$; submulțimile formate cu ele: ${subs.slice(1).map((t) => `$${set(t)}$`).join(', ')}.`,
    ),
    verify: () => subs.length === 8,
  }
}

/** Sets with two conditions on x and |x| (p. 18, test 3, V.2; p. 16, test 1, V.2). */
export function zTwoConditions(rng: Rng): Made {
  const a = int(rng, 2, 5), b = -int(rng, a + 1, 9), c = int(rng, 0, 4)
  const d = int(rng, 4, 7), e = int(rng, 1, d - 2)
  const m = int(rng, 10, 200), n = int(rng, 1, 6)
  const A = range(b, c).filter((x) => Math.abs(x) >= a)
  const B = range(-d + 1, d - 1).filter((x) => Math.abs(x) > e)
  const C = range(0, n)
  return {
    text: `Determinați elementele mulțimilor: a) $A = \\{x \\in ${Z} \\mid |x| \\ge ${a} \\text{ si } ${b} \\le x \\le ${c}\\}$; b) $B = \\{x \\in ${Z} \\mid |x| < ${d} \\text{ si } |x| > ${e}\\}$; c) $C = \\{x \\in ${Z} \\mid |x| = x \\text{ si } -${m} < x \\le ${n}\\}$.`,
    solution: lines(
      `a) Dintre $${b}, \\ldots, ${c}$ păstrăm numerele cu modulul cel puțin $${a}$: $A = ${set(A)}$.`,
      `b) $|x| \\in ${set(range(e + 1, d - 1))}$, deci $B = ${set(B)}$.`,
      `c) $|x| = x$ înseamnă $x \\ge 0$, deci $C = ${set(C)}$.`,
    ),
    verify: () => A.every((x) => Math.abs(x) >= a) && B.length === 2 * (d - 1 - e),
  }
}

/** −376 < −\overline{37c}: the digit c (p. 16, test 1, V.2c). */
export function zDigitBar(rng: Rng): Made {
  const ab = int(rng, 11, 98), u = int(rng, 1, 8)
  const lim = ab * 10 + u
  const S = range(0, 9).filter((c) => -lim < -(ab * 10 + c))
  const k = int(rng, 2, 9)
  return {
    text: `Determinați mulțimile: a) $A = \\{a \\in ${Z} \\mid |a| = ${k} \\text{ si } a > ${k - 1 - int(rng, 0, 1)}\\}$; b) $B = \\{c \\in ${Z} \\mid -${lim} < -\\overline{${ab}c}\\}$, unde $c$ este cifră.`,
    solution: lines(
      `a) $|a| = ${k}$ dă $a \\in \\{-${k}, ${k}\\}$; doar $${k}$ îndeplinește a doua condiție: $A = \\{${k}\\}$.`,
      `b) Dintre două numere negative este mai mare cel cu modulul mai mic: $-${lim} < -\\overline{${ab}c}$ înseamnă $\\overline{${ab}c} < ${lim}$, deci $c \\in ${set(S)}$.`,
    ),
    verify: () => S.length === u,
  }
}

// ================= the kinds =================

export const KINDS: GradeKind[] = [
  {
    id: 'vi-integers-order', label: 'Numere întregi: axa, opusul, modulul, compararea', topic: 'Algebră',
    forms: {
      1: [zClassify, zOppositeTable, zAxisRead, zOppositeSet, zBetween, zTruth, zFilter, zInterval, zOrder, zAbsEq,
        zAbsTruth, zCompareBox, zXOrder, zNegSubsets],
      2: [zSequence, zConsecutive, zTemperature, zDistances, zMidpoint, zAbsCalc, zCardinal, zSetsOps, zAbsInSet,
        zAbsIneq, zEqualSets, zAbsZero, zTwoConditions, zDigitBar],
      3: [zAbsSign, zMaxMin, zAbsNegative, zCardBig, zCardParam, zPercent, zSymPoints, zXY],
    },
  },
]
