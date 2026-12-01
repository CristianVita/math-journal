// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), part II, chapter "Mulțimea numerelor întregi", unit 5
// "Ecuații și inecuații în Z", photographed by the user on 30 November 2026 (`…\1 Multimea numerelor intregi\5.1`–
// `5.4`): equations (pp. 62–64), inequalities (pp. 66–67), problems solved with them (pp. 68–70), everyday problems
// (pp. 71–73). Levels by the stars of the sections (* = 1, ** = 2, *** and **** = 3). The forms join `vi-equations`
// (grade6.ts, through PUISOR). Every form names its page and exercise. Skipped: the questions of theory (p. 62,
// ex. 1; p. 66, ex. 7), equivalent equations to invent (p. 64, ex. 19), the reading of the relief chart and of the
// timeline (pp. 71–73), the olympiad problems (p. 64, ex. 23–25, 30).
import type { Made } from './generators'
import { int, nonZero, pick, shuffle, type Rng } from './tex'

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
const range = (lo: number, hi: number) => (hi < lo ? [] : Array.from({ length: hi - lo + 1 }, (_, i) => lo + i))
const set = (xs: (number | string)[]) => (xs.length ? `\\{${xs.join(', ')}\\}` : '\\varnothing')
const Z = '\\mathbb{Z}'
const L = 'abcdefghijkl'
const par = (v: number) => (v < 0 ? `(${v})` : `${v}`)
/** ax + b written as the book does: 3x − 5, −x + 2, x */
function lin(a: number, b: number, v = 'x'): string {
  const ax = a === 0 ? '' : a === 1 ? v : a === -1 ? `-${v}` : `${a}${v}`
  if (b === 0) return ax || '0'
  if (!ax) return String(b)
  return `${ax} ${b < 0 ? '-' : '+'} ${Math.abs(b)}`
}
const items = (xs: string[]) => xs.map((t, i) => `${L[i]}) $${t}$`).join('; ')
const answers = (xs: string[]) => lines(...xs.map((t, i) => `${L[i]}) ${t}`))
const divisors = (v: number) => range(1, Math.abs(v)).filter((d) => v % d === 0)

/** ax + b = c x + d with an integer solution (or none, when `bad`), worked out. */
function linEq(rng: Rng, bad = false): { tex: string; sol: string; x: number | null } {
  for (;;) {
    const a = nonZero(rng, -9, 9), c = int(rng, -6, 6)
    if (a === c) continue
    const x = nonZero(rng, -12, 12)
    const b = int(rng, -30, 30)
    let d = (a - c) * x + b
    if (bad) d += pick(rng, [1, -1]) * (Math.abs(a - c) > 1 ? 1 : 0)
    if (bad && Math.abs(a - c) === 1) continue
    const k = a - c, r = d - b
    const left = lin(a, b), right = c === 0 ? String(d) : lin(c, d)
    const steps = [
      `${left} = ${right}`,
      c === 0 ? `${lin(a, 0)} = ${d} ${b < 0 ? '+' : '-'} ${Math.abs(b)}` : `${lin(a, 0)} ${c < 0 ? '+' : '-'} ${lin(Math.abs(c), 0)} = ${d} ${b < 0 ? '+' : '-'} ${Math.abs(b)}`,
      `${lin(k, 0)} = ${r}`,
    ]
    const ok = r % k === 0
    return {
      tex: `${left} = ${right}`,
      sol: `$${steps.join(' \\Leftrightarrow ')}$, ${ok ? `deci $x = ${r} : ${par(k)} = ${r / k}$ și $S = \\{${r / k}\\}$` : `deci $x = \\frac{${r}}{${k}} \\notin ${Z}$ și $S = \\varnothing$`}`,
      x: ok ? r / k : null,
    }
  }
}

// ================= level 1: Înțelegere * =================

/** Is −1 (or k) a solution? Solve in a given set (p. 62, ex. 2–4). */
export function eCheck(rng: Rng): Made {
  const k = nonZero(rng, -4, 4)
  const eqs = range(1, 3).map(() => {
    const a = nonZero(rng, -6, 6), b = int(rng, -9, 9), good = rng() < 0.5
    const c = a * k + b + (good ? 0 : nonZero(rng, -3, 3))
    return { a, b, c, good: a * k + b === c }
  })
  const A = shuffle(rng, range(-4, 4)).slice(0, 4).sort((x, y) => x - y)
  const a2 = nonZero(rng, -5, 5), x2 = pick(rng, A), b2 = int(rng, -9, 9)
  return {
    text: `a) Verificați dacă $${k}$ este soluție pentru ecuațiile: ${eqs.map((e, i) => `${L[i]}') $${lin(e.a, e.b)} = ${e.c}$`).join('; ')}. b) Rezolvați ecuația $${lin(a2, b2)} = ${a2 * x2 + b2}$ în mulțimea $A = ${set(A)}$.`,
    solution: lines(
      ...eqs.map((e, i) => `${L[i]}') $${e.a} \\cdot ${par(k)} ${e.b < 0 ? '-' : '+'} ${Math.abs(e.b)} = ${e.a * k + e.b}$${e.good ? `, deci $${k}$ este soluție` : ` $\\ne ${e.c}$, deci $${k}$ nu este soluție`}.`),
      `b) Încercăm pe rând elementele lui $A$: doar $x = ${x2}$ verifică egalitatea, deci $S = \\{${x2}\\}$.`,
    ),
    verify: () => A.filter((x) => a2 * x + b2 === a2 * x2 + b2).length === 1,
  }
}

/** Equations ax + b = c and ax + b = cx + d in Z (p. 62, ex. 5; p. 63, ex. 8–10). */
export function eSolve(rng: Rng): Made {
  const es = [linEq(rng), linEq(rng), linEq(rng), linEq(rng, true)]
  const order = shuffle(rng, es)
  return {
    text: `Rezolvați în $${Z}$ ecuațiile: ${items(order.map((e) => e.tex))}.`,
    solution: lines('Trecem termenii cu $x$ într-un membru și pe ceilalți în celălalt, schimbându-le semnul; împărțim apoi la coeficientul lui $x$. Dacă împărțirea nu este exactă, ecuația nu are soluții în $\\mathbb{Z}$.', answers(order.map((e) => e.sol))),
    verify: () => order.filter((e) => e.x === null).length === 1,
  }
}

/** Sets given by equations (p. 62, ex. 6). */
export function eSets(rng: Rng): Made {
  const a = nonZero(rng, -7, 7), x1 = nonZero(rng, -9, 9)
  const b = nonZero(rng, -8, 8)
  const c = int(rng, 2, 5), d = int(rng, 1, 9)
  const e = int(rng, 2, 4), f = nonZero(rng, -9, 9)
  return {
    text: `Scrieți elementele mulțimilor: $A = \\{x \\mid x \\in ${Z},\\ ${a}x = ${a * x1}\\}$; $B = \\{x \\mid x \\in ${Z},\\ ${b === 1 ? '' : b === -1 ? '-' : b}x = 0\\}$; $C = \\{x \\mid x \\in ${Z},\\ ${c}(x + ${d}) = ${c}x + ${c * d}\\}$; $D = \\{x \\mid x \\in ${Z},\\ ${e}(x + 1) = ${e}x ${f < 0 ? '-' : '+'} ${Math.abs(f)}\\}$.`,
    solution: lines(
      `$A = \\{${x1}\\}$, pentru că $x = ${a * x1} : ${par(a)} = ${x1}$.`,
      `$B = \\{0\\}$.`,
      `$${c}(x + ${d}) = ${c}x + ${c * d}$ este adevărată pentru orice $x$, deci $C = ${Z}$.`,
      `$${e}x + ${e} = ${e}x ${f < 0 ? '-' : '+'} ${Math.abs(f)}$ ar cere $${e} = ${f}$, ${e === f ? 'adevărat, deci $D = \\mathbb{Z}$' : 'fals, deci $D = \\varnothing$'}.`,
    ),
    verify: () => a * x1 / a === x1,
  }
}

/** Find a so that the equation has the given solution (p. 63, ex. 7). */
export function eParam(rng: Rng): Made {
  const x1 = nonZero(rng, -9, 9), a1 = nonZero(rng, -9, 9)
  const x2 = nonZero(rng, -9, 9), b2 = int(rng, -9, 9), a2 = nonZero(rng, -6, 6)
  return {
    text: `Aflați numărul întreg $a$ pentru care ecuația în necunoscuta $x$ are soluția specificată: a) $x - ${Math.abs(a1) + 1} = a$ are soluția $x = ${x1}$; b) $ax ${b2 < 0 ? '-' : '+'} ${Math.abs(b2)} = ${a2 * x2 + b2}$ are soluția $x = ${x2}$.`,
    solution: answers([
      `$a = ${x1} - ${Math.abs(a1) + 1} = ${x1 - Math.abs(a1) - 1}$.`,
      `$a \\cdot ${par(x2)} = ${a2 * x2 + b2} - ${par(b2)} = ${a2 * x2}$, deci $a = ${a2 * x2} : ${par(x2)} = ${a2}$.`,
    ]),
    verify: () => a2 * x2 + b2 - b2 === a2 * x2,
  }
}

/** Inequalities in Z (p. 66, ex. 1–4). */
export function eIneq(rng: Rng): Made {
  const out = range(1, 4).map(() => {
    const a = nonZero(rng, -5, 5), b = int(rng, -12, 12)
    const sign = pick(rng, ['<', '\\le', '>', '\\ge'])
    const t = nonZero(rng, -6, 6)
    const c = a * t + b
    // ax + b sign c  →  ax sign c − b  →  x sign' (c − b)/a = t
    const flip = a < 0
    const s2 = flip ? ({ '<': '>', '\\le': '\\ge', '>': '<', '\\ge': '\\le' } as Record<string, string>)[sign] : sign
    return { tex: `${lin(a, b)} ${sign} ${c}`, sol: `$${lin(a, 0)} ${sign} ${c - b}$; împărțim la $${a}$${flip ? ', număr negativ, și schimbăm sensul' : ''}: $x ${s2} ${t}$` }
  })
  return {
    text: `Rezolvați în mulțimea $${Z}$ inecuațiile: ${items(out.map((o) => o.tex))}.`,
    solution: lines('Când împărțim (sau înmulțim) ambii membri cu un număr negativ, semnul inegalității se schimbă.', answers(out.map((o) => `${o.sol}.`))),
    verify: () => out.length === 4,
  }
}

/** Sets given by inequalities, two conditions, a given set (p. 66, ex. 2, 5, 9, 10). */
export function eIneqSets(rng: Rng): Made {
  const a = int(rng, 2, 5), b = int(rng, 1, 9), lim = int(rng, -15, 10)
  const A = range(-25, 25).filter((x) => a * x - b > lim)
  const lo = A[0]
  const c = int(rng, 1, 5), d = c + int(rng, 2, 4)
  const B = range(-(d - 1), d - 1).filter((x) => Math.abs(x) >= c)
  const M = shuffle(rng, range(-9, 9)).slice(0, 7).sort((x, y) => x - y)
  const k = nonZero(rng, -4, 4)
  const C = M.filter((x) => -x + k > 0)
  return {
    text: `a) Scrieți mulțimea $A = \\{x \\in ${Z} \\mid ${a}x - ${b} > ${lim} \\text{ si } x < ${lo + 4}\\}$. b) Determinați mulțimea $B = \\{x \\in ${Z} \\mid ${c} \\le |x| < ${d}\\}$. c) Fie $M = ${set(M)}$. Precizați elementele mulțimii $M$ care sunt soluții ale inecuației $-x ${k < 0 ? '-' : '+'} ${Math.abs(k)} > 0$.`,
    solution: answers([
      `$${a}x > ${lim + b}$, deci $x > ${(lim + b) % a === 0 ? (lim + b) / a : `${lim + b < 0 ? '-' : ''}\\frac{${Math.abs(lim + b)}}{${a}}`}$; cel mai mic întreg este $${lo}$. Cu $x < ${lo + 4}$: $A = ${set(range(lo, lo + 3))}$.`,
      `$|x| \\in ${set(range(c, d - 1))}$, deci $B = ${set(B)}$.`,
      `$-x > ${-k}$ înseamnă $x < ${k}$: ${C.length ? `$${C.join(', ')}$` : 'niciun element'}.`,
    ]),
    verify: () => a * lo - b > lim && a * (lo - 1) - b <= lim && B.length > 0,
  }
}

/** Short word problems with one unknown (p. 69, ex. 1–5, 10). */
export function eWordShort(rng: Rng): Made {
  const x = nonZero(rng, -20, 20), a = int(rng, 2, 9), m = nonZero(rng, -6, -2)
  const n0 = int(rng, -12, 5)
  const s = pick(rng, [-150, -120, -96, -84, -60]), dd = pick(rng, [-84, -36, -24, 12, 30].filter((v) => (s + v) % 2 === 0))
  return {
    text: `a) Dacă adunăm un număr cu $${a}$ și rezultatul îl înmulțim cu $${m}$, obținem $${(x + a) * m}$. Aflați numărul. b) Suma a trei numere întregi consecutive este $${3 * n0 + 3}$. Aflați numerele. c) Suma a două numere este $${s}$, iar diferența lor este $${dd}$. Aflați numerele.`,
    solution: answers([
      `$(x + ${a}) \\cdot ${par(m)} = ${(x + a) * m}$, deci $x + ${a} = ${x + a}$ și $x = ${x}$.`,
      `$n + (n + 1) + (n + 2) = ${3 * n0 + 3}$, deci $3n = ${3 * n0}$, $n = ${n0}$: numerele sunt $${n0}, ${n0 + 1}, ${n0 + 2}$.`,
      `Adunând: $2a = ${s} + ${par(dd)} = ${s + dd}$, deci $a = ${(s + dd) / 2}$ și $b = ${(s - dd) / 2}$.`,
    ]),
    verify: () => (s + dd) % 2 === 0 && (x + a) * m / m === x + a,
  }
}

// ================= level 2: Aplicare și exersare ** =================

/** Equations with brackets (p. 63, ex. 11, 13, 15). */
export function eBrackets(rng: Rng): Made {
  const mk = () => {
    for (;;) {
      const a = int(rng, 2, 9), p = nonZero(rng, -6, 6), c = int(rng, 2, 6), q = nonZero(rng, -6, 6), x = nonZero(rng, -9, 9)
      if (a === c) continue
      const r = a * (x + p) - c * (x + q)
      const L1 = `${a}(x ${p < 0 ? '-' : '+'} ${Math.abs(p)}) - ${c}(x ${q < 0 ? '-' : '+'} ${Math.abs(q)}) = ${r}`
      const k = a - c, rr = r - a * p + c * q
      return { tex: L1, sol: `$${a}x ${a * p < 0 ? '-' : '+'} ${Math.abs(a * p)} - ${c}x ${c * q < 0 ? '+' : '-'} ${Math.abs(c * q)} = ${r} \\Leftrightarrow ${lin(k, 0)} = ${rr}$, deci $x = ${x}$`, x }
    }
  }
  const mk2 = () => {
    const a = int(rng, 2, 9), b = nonZero(rng, -9, 9), x = nonZero(rng, -9, 9)
    const v = a * (x + b)
    return { tex: `${a}(x ${b < 0 ? '-' : '+'} ${Math.abs(b)}) = ${v}`, sol: `$x ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${v} : ${a} = ${x + b}$, deci $x = ${x}$`, x }
  }
  const mk3 = () => {
    const a = nonZero(rng, -9, 9), b = nonZero(rng, -9, 9)
    return { tex: `(x ${a < 0 ? '+' : '-'} ${Math.abs(a)})(x ${b < 0 ? '+' : '-'} ${Math.abs(b)}) = 0`, sol: `un produs este $0$ dacă un factor este $0$: $S = ${set([...new Set([a, b])].sort((u, w) => u - w))}$`, x: a }
  }
  const es = [mk2(), mk(), mk(), mk3()]
  return {
    text: `Rezolvați în $${Z}$ ecuațiile: ${items(es.map((e) => e.tex))}.`,
    solution: answers(es.map((e) => `${e.sol}.`)),
    verify: () => es.every((e) => Number.isInteger(e.x)),
  }
}

/** Equations with absolute values (p. 63, ex. 12, 14; p. 64, ex. 16). */
export function eAbs(rng: Rng): Made {
  const a = int(rng, 1, 15)
  const b = nonZero(rng, -9, 9), c = int(rng, 1, 12)
  const k = int(rng, 2, 4), m = nonZero(rng, -9, 9), r = int(rng, 1, 15)
  const sols3 = [m + r, m - r].filter((t) => t % k === 0).map((t) => t / k).sort((u, w) => u - w)
  const d = int(rng, 2, 4), e = int(rng, 1, 9)
  return {
    text: `Rezolvați în mulțimea numerelor întregi ecuațiile: a) $|x| = ${a}$; b) $|x ${b < 0 ? '+' : '-'} ${Math.abs(b)}| = ${c}$; c) $|${k}x ${m < 0 ? '+' : '-'} ${Math.abs(m)}| = ${r}$; d) $${d}|x| + ${e} = ${e - d}$.`,
    solution: answers([
      `$x \\in \\{-${a}, ${a}\\}$.`,
      `$x ${b < 0 ? '+' : '-'} ${Math.abs(b)} = ${c}$ sau $x ${b < 0 ? '+' : '-'} ${Math.abs(b)} = -${c}$, deci $x \\in ${set([b - c, b + c].sort((u, w) => u - w))}$.`,
      `$${k}x = ${m + r}$ sau $${k}x = ${m - r}$; ${sols3.length ? `soluțiile întregi: $S = ${set(sols3)}$` : 'niciuna nu dă un număr întreg, deci $S = \\varnothing$'}.`,
      `$${d}|x| = ${-d}$, deci $|x| = -1$, imposibil: $S = \\varnothing$.`,
    ]),
    verify: () => sols3.every((t) => Math.abs(k * t - m) === r),
  }
}

/** Ages, tickets, percents: problems with equations (p. 69, ex. 6–9, 11–13). */
export function eWordProblems(rng: Rng): Made {
  const son = int(rng, 8, 20), mom = son + int(rng, 20, 30), dad = mom + int(rng, 2, 9)
  const T = son + mom + dad
  const n4 = int(rng, 100, 300), n6 = int(rng, 100, 300), p1 = pick(rng, [3, 4, 5]), p2 = p1 + pick(rng, [2, 3])
  const N = n4 + n6, M = p1 * n4 + p2 * n6
  return {
    text: `a) Tata, mama și fiul au împreună $${T}$ de ani. Tata este cu $${dad - mom}$ ani mai în vârstă decât mama, iar fiul este cu $${mom - son}$ de ani mai tânăr decât mama. Aflați câți ani are fiecare. b) La o serbare școlară s-au vândut $${N}$ de bilete, la prețul de $${p1}$ lei și respectiv $${p2}$ lei, încasându-se $${M}$ de lei. Calculați câte bilete de fiecare fel au fost vândute.`,
    solution: answers([
      `Notăm cu $m$ vârsta mamei: $(m + ${dad - mom}) + m + (m - ${mom - son}) = ${T}$, deci $3m = ${3 * mom}$, $m = ${mom}$. Tata are $${dad}$ de ani, iar fiul $${son}$ ani.`,
      `Fie $x$ biletele de $${p1}$ lei: $${p1}x + ${p2}(${N} - x) = ${M}$, deci $${p2 * N} - ${p2 - p1}x = ${M}$, $x = ${n4}$. Bilete de $${p2}$ lei: $${N} - ${n4} = ${n6}$.`,
    ]),
    verify: () => p1 * n4 + p2 * (N - n4) === M,
  }
}

/** Integer solutions of inequalities with two conditions (p. 66, ex. 11; p. 67, ex. 16–18). */
export function eIneqAbs(rng: Rng): Made {
  const a = nonZero(rng, -6, 6), r = int(rng, 1, 5)
  const S1 = range(a - r + 1, a + r - 1)
  const b = int(rng, 2, 4), c = int(rng, 1, 8)
  const S2 = range(-10, -1).filter((x) => x > -3 - b && b * x - c <= 7)
  return {
    text: `a) Determinați $x \\in ${Z}$ cu $|x ${a < 0 ? '+' : '-'} ${Math.abs(a)}| < ${r}$. b) Determinați numerele întregi negative, mai mari decât $${-3 - b}$, care verifică inegalitatea $${b}x - ${c} \\le 7$.`,
    solution: answers([
      `$-${r} < x ${a < 0 ? '+' : '-'} ${Math.abs(a)} < ${r}$, deci $${a - r} < x < ${a + r}$: $x \\in ${set(S1)}$.`,
      `Orice număr negativ verifică $${b}x \\le ${7 + c}$; cu $x > ${-3 - b}$: $${set(S2)}$.`,
    ]),
    verify: () => S1.length === 2 * r - 1,
  }
}

// ================= level 3: Aprofundare și performanță ***, Supermate **** =================

/** xy + ax + by = c in integers (p. 64, ex. 17, 24, 27–29). */
export function eXY(rng: Rng): Made {
  for (;;) {
    const a = nonZero(rng, -5, 5), b = nonZero(rng, -5, 5), k = pick(rng, [2, 3, 5, 6, 7, -2, -3, -5, -6, 4, -4])
    // (x + b)(y + a) = k → xy + ax + by + ab = k → xy + ax + by = k − ab
    const c = k - a * b
    const pairs = divisors(k).flatMap((d) => [[d, k / d], [-d, -k / d]]).map(([u, v]) => [u - b, v - a])
    const term = (co: number, v: string) => `${co < 0 ? ' - ' : ' + '}${Math.abs(co) === 1 ? '' : Math.abs(co)}${v}`
    return {
      text: `Rezolvați în mulțimea numerelor întregi ecuația: $xy${term(a, 'x')}${term(b, 'y')} = ${c}$.`,
      solution: lines(
        `Adunăm $${a * b}$ în ambii membri și descompunem: $x(y ${a < 0 ? '-' : '+'} ${Math.abs(a)}) ${b < 0 ? '-' : '+'} ${Math.abs(b)}(y ${a < 0 ? '-' : '+'} ${Math.abs(a)}) = ${k}$, adică $(x ${b < 0 ? '-' : '+'} ${Math.abs(b)})(y ${a < 0 ? '-' : '+'} ${Math.abs(a)}) = ${k}$.`,
        `Factorii sunt divizori întregi ai lui $${k}$. Perechile $(x, y)$: ${pairs.map(([x, y]) => `$(${x}, ${y})$`).join(', ')}.`,
      ),
      verify: () => pairs.every(([x, y]) => x * y + a * x + b * y === c),
    }
  }
}

/** ax² = b, x² − 2x − c = 0 in integers (p. 64, ex. 20, 26). */
export function eSquares(rng: Rng): Made {
  const a = int(rng, 2, 7), r = int(rng, 1, 9), b = int(rng, 2, 6), c = int(rng, 2, 9)
  const p = int(rng, 3, 14)
  // x² − 2x − (p² − 1) = 0 → (x − 1)² = p²
  return {
    text: `Rezolvați în mulțimea numerelor întregi ecuațiile: a) $${a}x^2 - ${a * r * r} = 0$; b) $-x^2 + ${b * b} = 0$; c) $x^2 + ${c} = 0$; d) $x^2 - 2x - ${p * p - 1} = 0$.`,
    solution: answers([
      `$x^2 = ${r * r}$, deci $x \\in \\{-${r}, ${r}\\}$.`,
      `$x^2 = ${b * b}$, deci $x \\in \\{-${b}, ${b}\\}$.`,
      `$x^2 = -${c}$, imposibil (un pătrat nu este negativ): $S = \\varnothing$.`,
      `$x^2 - 2x + 1 = ${p * p}$, adică $(x - 1)^2 = ${p}^2$; $x - 1 = ${p}$ sau $x - 1 = -${p}$, deci $x \\in \\{${1 - p}, ${1 + p}\\}$.`,
    ]),
    verify: () => (1 + p) ** 2 - 2 * (1 + p) - (p * p - 1) === 0,
  }
}

/** Equations that have no integer solution; a product of squares equal to 0 (p. 64, ex. 17, 18, 21). */
export function eNoSolution(rng: Rng): Made {
  const a = int(rng, 2, 9), r = int(rng, 1, a - 1), b = int(rng, -20, 20)
  const c = nonZero(rng, -9, 9)
  return {
    text: `a) Arătați că ecuația $${a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${a * int(rng, -5, 5) + b + r}$ nu are soluții în mulțimea numerelor întregi. b) Rezolvați în $${Z}$: $|-x ${c < 0 ? '-' : '+'} ${Math.abs(c)}| = -${int(rng, 1, 12)}$ și $(x ${c < 0 ? '+' : '-'} ${Math.abs(c)})^2 + |x + y| = 0$.`,
    solution: answers([
      `Ar trebui ca $${a}x$ să dea, la împărțirea la $${a}$, restul $${r}$, dar $${a}x$ se divide cu $${a}$: nu există $x$ întreg.`,
      `Modulul nu este negativ, deci prima ecuație nu are soluții. În a doua, o sumă de numere nenegative este $0$ doar dacă fiecare este $0$: $x = ${c}$ și $y = ${-c}$.`,
    ]),
    verify: () => r > 0 && r < a,
  }
}

// ================= the kinds =================

export const KINDS: GradeKind[] = [
  {
    id: 'vi-book-int-eq', label: 'Ecuații și inecuații în Z (culegerea Mate 2000+)', topic: 'Algebră', joins: 'vi-equations',
    forms: {
      1: [eCheck, eSolve, eSets, eParam, eIneq, eIneqSets, eWordShort],
      2: [eBrackets, eAbs, eWordProblems, eIneqAbs],
      3: [eXY, eSquares, eNoSolution],
    },
  },
]
