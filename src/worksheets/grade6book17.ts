// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), part II, chapter "Mulțimea numerelor raționale", unit 2
// "Operații cu numere raționale", photographed by the user on 30 November 2026 (`…\2 Multimea numerelor rationale\
// 2.1`–`2.4`): adding and subtracting (pp. 102–105), multiplying and dividing (pp. 107–110), powers with integer
// exponents (pp. 111–115), the order of the operations (pp. 116–117). Levels by the stars of the sections (* = 1,
// ** = 2, *** and **** = 3). One new kind, `vi-rational-ops`, registered on its own for grade VI. Every form names its
// page and exercise. Skipped: writing a number as a sum to choose (p. 104, ex. 14, 16), the long sums with 102 terms
// and the divisibility of S₁ + S₂ (p. 104, ex. 20; p. 105, ex. 27, 30).
import type { Made } from './generators'
import { int, nonZero, pick, type Rng } from './tex'
import { q, qAdd, qCmp, qDec, qDiv, qMul, qPar, qPow, qSub, qTex, type Q } from './ratUtil'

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
const L = 'abcdefghijkl'
const items = (xs: string[]) => xs.map((t, i) => `${L[i]}) $${t}$`).join('; ')
const answers = (xs: string[]) => lines(...xs.map((t, i) => `${L[i]}) $${t}$`))
const lcm = (a: number, b: number) => { let x = a, y = b; while (y) [x, y] = [y, x % y]; return (a / x) * b }
/** a proper fraction p/d, not an integer */
function fr(rng: Rng, dens = [2, 3, 4, 5, 6, 8, 9, 10, 12, 15]): Q {
  for (;;) {
    const d = pick(rng, dens), n = nonZero(rng, -2 * d, 2 * d)
    const f = q(n, d)
    if (f[1] !== 1) return f
  }
}
/** a positive mixed number: 2\frac{1}{3} */
function mixed(f: Q): string {
  const w = Math.floor(f[0] / f[1]), r = f[0] - w * f[1]
  return r === 0 ? String(w) : w === 0 ? qTex(f) : `${w}\\frac{${r}}{${f[1]}}`
}
/** the sum of two fractions with the common denominator shown */
function addWork(a: Q, b: Q, minus = false): string {
  const m = lcm(a[1], b[1])
  const an = a[0] * (m / a[1]), bn = b[0] * (m / b[1]) * (minus ? -1 : 1)
  const r = q(an + bn, m)
  const tex = `${qTex(a)} ${minus ? '-' : '+'} ${qPar(b)}`
  return `${tex} = \\frac{${an}${bn < 0 ? ` - ${-bn}` : ` + ${bn}`}}{${m}} = ${qTex(r)}`
}

// ================= level 1: Înțelegere * =================

/** Sums and differences of two fractions (p. 103, ex. 4, 5). */
export function oAddPairs(rng: Rng): Made {
  const ps = range(1, 6).map((i) => [fr(rng), fr(rng), i % 2 === 0] as [Q, Q, boolean])
  return {
    text: `Calculați: ${items(ps.map(([a, b, m]) => `${qTex(a)} ${m ? '-' : '+'} ${qPar(b)}`))}.`,
    solution: lines('Aducem fracțiile la același numitor (cel mai mic multiplu comun al numitorilor), apoi adunăm numărătorii; scăderea înseamnă adunarea opusului.', answers(ps.map(([a, b, m]) => addWork(a, b, m)))),
    verify: () => ps.every(([a, b, m]) => qCmp(m ? qSub(a, b) : qAdd(a, b), qAdd(a, m ? q(-b[0], b[1]) : b)) === 0),
  }
}

/** Three or four fractions (p. 103, ex. 6, 10, 15). */
export function oAddMany(rng: Rng): Made {
  const es = range(1, 3).map((i) => range(1, i === 3 ? 4 : 3).map(() => [fr(rng), pick(rng, [1, -1])] as [Q, number]))
  const w = (e: [Q, number][]) => e.map(([f, s], i) => (i === 0 ? qTex(f) : `${s < 0 ? '-' : '+'} ${qPar(f)}`)).join(' ')
  const v = (e: [Q, number][]) => e.reduce<Q>((t, [f, s], i) => (i === 0 ? f : s < 0 ? qSub(t, f) : qAdd(t, f)), q(0))
  const den = (e: [Q, number][]) => e.reduce((m, [f]) => lcm(m, f[1]), 1)
  return {
    text: `Efectuați și stabiliți care dintre rezultate sunt numere întregi: ${items(es.map(w))}.`,
    solution: lines(answers(es.map((e) => {
      const m = den(e)
      const nums = e.map(([f, s], i) => (i === 0 ? 1 : s) * f[0] * (m / f[1]))
      const r = v(e)
      return `${w(e)} = \\frac{${nums.map((x, i) => (i === 0 ? `${x}` : x < 0 ? ` - ${-x}` : ` + ${x}`)).join('')}}{${m}} = ${qTex(r)}${r[1] === 1 ? '$ (număr întreg)$\\,' : ''}`
    })), es.some((e) => v(e)[1] === 1) ? '' : 'Niciun rezultat nu este număr întreg.'),
    verify: () => es.every((e) => v(e)[1] >= 1),
  }
}

/** Mixed numbers (p. 103, ex. 8). */
export function oMixed(rng: Rng): Made {
  const es = range(1, 3).map(() => {
    const a = q(int(rng, 1, 4) * 6 + int(rng, 1, 5), 6), b = q(int(rng, 1, 3) * 4 + int(rng, 1, 3), 4), c = q(int(rng, 1, 5) * 12 + pick(rng, [1, 5, 7, 11]), 12)
    return [a, b, c] as Q[]
  })
  return {
    text: `Efectuați: ${items(es.map(([a, b, c]) => `${mixed(a)} + ${mixed(b)} - ${mixed(c)}`))}.`,
    solution: lines('Scriem numerele mixte ca fracții: $2\\frac{1}{3} = \\frac{2 \\cdot 3 + 1}{3} = \\frac{7}{3}$, apoi aducem la același numitor.', answers(es.map(([a, b, c]) => {
      const r = qSub(qAdd(a, b), c)
      return `${mixed(a)} + ${mixed(b)} - ${mixed(c)} = ${qTex(a)} + ${qTex(b)} - ${qTex(c)} = \\frac{${a[0] * (12 / a[1])} + ${b[0] * (12 / b[1])} - ${c[0] * (12 / c[1])}}{12} = ${qTex(r)}`
    }))),
    verify: () => es.length === 3,
  }
}

/** Decimals and periodic decimals in a sum (p. 103, ex. 7, 9). */
export function oDecimals(rng: Rng): Made {
  const a = q(nonZero(rng, -60, 60), 10), b = q(nonZero(rng, -60, 60), 10), c = q(nonZero(rng, -60, 60), 10)
  const p = q(nonZero(rng, -20, 20), 3), d = q(nonZero(rng, -9, 9), 3)
  const r1 = qSub(qSub(a, b), c), r2 = qAdd(p, d)
  const dp = (x: Q) => (x[0] < 0 ? `(${qDec(x)})` : `(+${qDec(x)})`)
  return {
    text: `Efectuați: a) $${qDec(a)} - ${b[0] < 0 ? `(${qDec(b)})` : `(+${qDec(b)})`} - ${c[0] < 0 ? `(${qDec(c)})` : `(+${qDec(c)})`}$; b) $${qDec(p)} + ${qPar(d)}$; c) $|${qDec(a)}| + |${qTex(d)} - 1|$.`,
    solution: answers([
      `${qDec(a)} + ${dp(q(-b[0], b[1]))} + ${dp(q(-c[0], c[1]))} = ${qDec(r1)}`,
      `${qDec(p)} = ${qTex(p)}$, deci $${qTex(p)} + ${qPar(d)} = ${qTex(r2)}`,
      `${qDec(q(Math.abs(a[0]), a[1]))} + ${qTex(q(Math.abs(d[0] - d[1]), d[1]))} = ${qTex(qAdd(q(Math.abs(a[0]), a[1]), q(Math.abs(d[0] - d[1]), d[1])))}`,
    ]),
    verify: () => qCmp(r1, qSub(a, qAdd(b, c))) === 0,
  }
}

/** Products and quotients of fractions (p. 108, ex. 6, 7, 10). */
export function oMulDiv(rng: Rng): Made {
  const ps = range(1, 6).map((i) => {
    const a = q(nonZero(rng, -30, 30), int(rng, 2, 16)), b = q(nonZero(rng, -30, 30), int(rng, 2, 16))
    return [a, b, i % 2 === 0] as [Q, Q, boolean]
  })
  return {
    text: `Calculați și scrieți rezultatul sub formă de fracție ireductibilă: ${items(ps.map(([a, b, d]) => `${qPar(a)} ${d ? ':' : '\\cdot'} ${qPar(b)}`))}.`,
    solution: lines('Înmulțim numărătorii între ei și numitorii între ei, simplificând înainte; a împărți înseamnă a înmulți cu inversul.', answers(ps.map(([a, b, d]) => d
      ? `${qPar(a)} : ${qPar(b)} = ${qPar(a)} \\cdot ${qPar(q(b[1], b[0]))} = ${qTex(qDiv(a, b))}`
      : `${qPar(a)} \\cdot ${qPar(b)} = ${qTex(qMul(a, b))}`))),
    verify: () => ps.every(([a, b]) => qCmp(qMul(qDiv(a, b), b), a) === 0),
  }
}

/** Inverses (p. 108, ex. 5, 9). */
export function oInverse(rng: Rng): Made {
  const a = fr(rng), b = q(int(rng, 7, 20), pick(rng, [3, 4, 5])), c = nonZero(rng, -9, 9), d = q(nonZero(rng, -40, 40), 9)
  const xs: [string, Q][] = [[qTex(a), a], [`-${mixed(b)}`, q(-b[0], b[1])], [String(c), q(c)], [qDec(d), d]]
  return {
    text: `Scrieți inversele următoarelor numere raționale: ${items(xs.map(([t]) => t))}.`,
    solution: lines('Inversul lui $\\frac{a}{b}$ (nenul) este $\\frac{b}{a}$; numerele mixte și fracțiile zecimale le scriem întâi ca fracții ordinare.', answers(xs.map(([t, v]) => `${t === qTex(v) ? t : `${t} = ${qTex(v)}`}$, inversul: $${qTex(q(v[1], v[0]))}`))),
    verify: () => xs.every(([, v]) => qCmp(qMul(v, q(v[1], v[0])), q(1)) === 0),
  }
}

/** Powers with integer exponents (p. 113, ex. 5, 7, 9). */
export function oPowers(rng: Rng): Made {
  const xs: [Q, number][] = [
    [fr(rng, [2, 3, 4, 5]), -int(rng, 1, 3)],
    [q(-int(rng, 1, 5), int(rng, 2, 4)), int(rng, 2, 3)],
    [q(nonZero(rng, -5, 5), 10), -int(rng, 1, 2)],
    [q(nonZero(rng, -9, 9), int(rng, 2, 7)), 0],
    [q(-1), -int(rng, 3, 9)],
  ]
  const base = ([b]: [Q, number]) => (b[1] === 10 ? (b[0] < 0 ? `(${qDec(b)})` : qDec(b)) : b[1] === 1 ? `(${b[0]})` : `\\left(${qTex(b)}\\right)`)
  return {
    text: `Calculați: ${items(xs.map((x) => `${base(x)}^{${x[1]}}`))}.`,
    solution: lines('$a^0 = 1$, iar $a^{-n} = \\left(\\frac{1}{a}\\right)^n$: puterea cu exponent negativ este puterea inversului.', answers(xs.map(([b, e]) => {
      const v = e >= 0 ? qPow(b, e) : qPow(q(b[1], b[0]), -e)
      const inv = q(b[1], b[0])
      const ib = inv[1] === 1 ? (inv[0] < 0 ? `(${inv[0]})` : `${inv[0]}`) : `\\left(${qTex(inv)}\\right)`
      return `${base([b, e])}^{${e}} = ${e < 0 ? `${ib}^{${-e}} = ` : ''}${qTex(v)}`
    }))),
    verify: () => xs.length === 5,
  }
}

/** The order of the operations (p. 116, ex. 1, 2). */
export function oOrderOps(rng: Rng): Made {
  const a = q(int(rng, 2, 9)), b = fr(rng, [2, 4, 5]), c = q(int(rng, 2, 6))
  const r1 = qSub(a, qMul(c, b))
  const d = fr(rng, [2, 3, 4]), k = int(rng, 2, 3)
  const r2 = qAdd(d, qMul(qPow(q(1, k), -2), q(1, 4)))
  const e = q(int(rng, 2, 9), 2), f = fr(rng, [3, 4]), g = q(-1, 2)
  const r3 = qSub(e, qMul(f, g))
  return {
    text: `Calculați ținând cont de ordinea efectuării operațiilor: a) $${qTex(a)} - ${qTex(c)} \\cdot ${qPar(b)}$; b) $${qTex(d)} + \\left(\\frac{1}{${k}}\\right)^{-2} \\cdot 0{,}25$; c) $${qTex(e)} - ${qPar(f)} \\cdot \\left(-\\frac{1}{2}\\right)$.`,
    solution: lines('Întâi puterile (ordinul III), apoi înmulțirile și împărțirile (ordinul II), apoi adunările și scăderile (ordinul I).', answers([
      `${qTex(a)} - ${qTex(qMul(c, b))} = ${qTex(r1)}`,
      `${qTex(d)} + ${k * k} \\cdot \\frac{1}{4} = ${qTex(d)} + ${qTex(q(k * k, 4))} = ${qTex(r2)}`,
      `${qTex(e)} - ${qPar(qMul(f, g))} = ${qTex(r3)}`,
    ])),
    verify: () => qCmp(qPow(q(1, k), -2), q(k * k)) === 0 && Number.isInteger(r2[0]) && qCmp(r2, qAdd(d, q(k * k, 4))) === 0,
  }
}

/** a = 1 − 1/2, b = 1 − 2/3, c = 1 − 5/6: a + b + c and the like (p. 104, ex. 15; p. 103, ex. 11). */
export function oABC(rng: Rng): Made {
  const [a, b, c] = [fr(rng, [2, 3, 4]), fr(rng, [3, 5, 6]), fr(rng, [4, 6, 12])].map((f) => qSub(q(1), q(Math.abs(f[0]) % f[1] || 1, f[1])))
  const one = (f: Q) => qSub(q(1), f)
  return {
    text: `Se consideră numerele raționale: $a = 1 - ${qTex(one(a))}$; $b = 1 - ${qTex(one(b))}$ și $c = 1 - ${qTex(one(c))}$. Calculați: $a + b + c$; $a - b + c$; $a + b - c$; $a - b - c$.`,
    solution: lines(
      `$a = ${qTex(a)}$, $b = ${qTex(b)}$, $c = ${qTex(c)}$.`,
      `$a + b + c = ${qTex(qAdd(qAdd(a, b), c))}$; $a - b + c = ${qTex(qAdd(qSub(a, b), c))}$; $a + b - c = ${qTex(qSub(qAdd(a, b), c))}$; $a - b - c = ${qTex(qSub(qSub(a, b), c))}$.`,
    ),
    verify: () => qCmp(qAdd(qSub(a, b), c), qSub(qAdd(a, c), b)) === 0,
  }
}

// ================= level 2: Aplicare și exersare ** =================

/** A common factor (p. 108, ex. 12). */
export function oFactor(rng: Rng): Made {
  const k = q(1, pick(rng, [7, 11, 13, 17, 77]))
  const a = fr(rng, [3, 5, 6]), b = qSub(q(int(rng, 1, 3)), a)
  const m = fr(rng, [3, 9]), u = fr(rng, [2, 5]), v = qSub(q(-int(rng, 1, 3)), u)
  return {
    text: `Calculați, folosind factorul comun: a) $${qTex(k)} \\cdot ${qPar(a)} + ${qPar(b)} \\cdot ${qTex(k)}$; b) $${qTex(m)} \\cdot ${qPar(u)} + ${qTex(m)} \\cdot ${qPar(v)}$.`,
    solution: answers([
      `${qTex(k)} \\cdot \\left[${qTex(a)} + ${qPar(b)}\\right] = ${qTex(k)} \\cdot ${qPar(qAdd(a, b))} = ${qTex(qMul(k, qAdd(a, b)))}`,
      `${qTex(m)} \\cdot \\left[${qTex(u)} + ${qPar(v)}\\right] = ${qTex(m)} \\cdot ${qPar(qAdd(u, v))} = ${qTex(qMul(m, qAdd(u, v)))}`,
    ]),
    verify: () => qCmp(qAdd(qMul(k, a), qMul(b, k)), qMul(k, qAdd(a, b))) === 0,
  }
}

/** a · (b + c) in two ways (p. 108, ex. 11, 13). */
export function oDistrib(rng: Rng): Made {
  const xs = range(1, 3).map(() => [fr(rng), fr(rng), fr(rng)] as Q[])
  return {
    text: `Calculați în două moduri: ${items(xs.map(([a, b, c]) => `${qPar(a)} \\cdot \\left(${qTex(b)} + ${qPar(c)}\\right)`))}.`,
    solution: answers(xs.map(([a, b, c]) => `${qPar(a)} \\cdot ${qPar(qAdd(b, c))} = ${qTex(qMul(a, qAdd(b, c)))};\\quad ${qTex(qMul(a, b))} + ${qPar(qMul(a, c))} = ${qTex(qAdd(qMul(a, b), qMul(a, c)))}`)),
    verify: () => xs.every(([a, b, c]) => qCmp(qMul(a, qAdd(b, c)), qAdd(qMul(a, b), qMul(a, c))) === 0),
  }
}

/** The number which multiplied or divided gives… (p. 109, ex. 17; p. 104, ex. 13). */
export function oFindNumber(rng: Rng): Made {
  const x = fr(rng), m = fr(rng), y = fr(rng), d = q(int(rng, 10, 30), int(rng, 3, 17))
  const p = fr(rng), s = q(int(rng, 2, 5))
  return {
    text: `a) Aflați numărul rațional care înmulțit cu $${qPar(m)}$ dă $${qTex(qMul(x, m))}$. b) Aflați numărul rațional care împărțit la $${mixed(d)}$ dă $${qTex(y)}$. c) Scrieți numărul rațional care este cu $${qTex(s)}$ mai mic decât $${qTex(p)}$.`,
    solution: answers([
      `x = ${qTex(qMul(x, m))} : ${qPar(m)} = ${qTex(x)}`,
      `x = ${qTex(y)} \\cdot ${qTex(d)} = ${qTex(qMul(y, d))}`,
      `${qTex(p)} - ${qTex(s)} = ${qTex(qSub(p, s))}`,
    ]),
    verify: () => qCmp(qDiv(qMul(x, m), m), x) === 0,
  }
}

/** Fill <, =, > after computing (p. 104, ex. 18, 19). */
export function oCompare(rng: Rng): Made {
  const ps = range(1, 3).map(() => {
    const l = [fr(rng), fr(rng), fr(rng)], r = [fr(rng), fr(rng)]
    return { l, r, L: l.reduce(qAdd), R: r.reduce(qAdd) }
  })
  const rel = (c: number) => (c < 0 ? '<' : c > 0 ? '>' : '=')
  return {
    text: `Efectuați calculele și completați spațiile punctate cu unul dintre simbolurile $<$, $=$, $>$: ${items(ps.map(({ l, r }) => `${l.map((f, i) => (i ? qPar(f) : qTex(f))).join(' + ')} \\ \\ldots\\ \\ ${r.map((f, i) => (i ? qPar(f) : qTex(f))).join(' + ')}`))}.`,
    solution: answers(ps.map(({ L: a, R: b }) => `${qTex(a)} ${rel(qCmp(a, b))} ${qTex(b)}`)),
    verify: () => ps.length === 3,
  }
}

/** Order of operations with brackets and powers (p. 116, ex. 3, 4; p. 117). */
export function oBrackets(rng: Rng): Made {
  const a = q(int(rng, 1, 4), 5), k = int(rng, 2, 3), u = q(int(rng, 21, 49), 10), v = q(int(rng, 1, 9), 10)
  const r1 = qAdd(a, qMul(q(k * k), qSub(u, v)))
  const b = q(int(rng, 2, 9), 4), c = q(int(rng, 2, 5)), w = q(int(rng, 11, 19), 10), z = fr(rng, [2, 4])
  const r2 = qAdd(b, qMul(c, qSub(w, z)))
  return {
    text: `Calculați: a) $${qTex(a)} + \\left(\\frac{1}{${k}}\\right)^{-2} \\cdot (${qDec(u)} - ${qDec(v)})$; b) $${qDec(b)} + ${qTex(c)} \\cdot \\left(${qDec(w)} - ${qPar(z)}\\right)$.`,
    solution: answers([
      `${qTex(a)} + ${k * k} \\cdot ${qDec(qSub(u, v))} = ${qTex(a)} + ${qDec(qMul(q(k * k), qSub(u, v)))} = ${qTex(r1)}`,
      `${qTex(b)} + ${qTex(c)} \\cdot ${qPar(qSub(w, z))} = ${qTex(b)} + ${qPar(qMul(c, qSub(w, z)))} = ${qTex(r2)}`,
    ]),
    verify: () => qCmp(r1, qAdd(a, qMul(q(k * k), qSub(u, v)))) === 0,
  }
}

// ================= level 3: Aprofundare și performanță ***, Supermate **** =================

/** Telescoping sums 1/(1·2) + … and k/(a(a + k)) (p. 105, ex. 21–24). */
export function oTelescope(rng: Rng): Made {
  const n = int(rng, 20, 2030)
  const k = pick(rng, [2, 3, 4, 5]), m = int(rng, 10, 40)
  const last = 1 + k * m
  return {
    text: `Calculați: a) $\\frac{1}{1 \\cdot 2} + \\frac{1}{2 \\cdot 3} + \\frac{1}{3 \\cdot 4} + \\ldots + \\frac{1}{${n - 1} \\cdot ${n}}$; b) $\\frac{${k}}{1 \\cdot ${1 + k}} + \\frac{${k}}{${1 + k} \\cdot ${1 + 2 * k}} + \\ldots + \\frac{${k}}{${last - k} \\cdot ${last}}$.`,
    solution: lines(
      'Folosim $\\frac{1}{n} - \\frac{1}{n + k} = \\frac{k}{n(n + k)}$: fiecare termen se scrie ca o diferență, iar termenii din mijloc se reduc.',
      `a) $\\left(1 - \\frac{1}{2}\\right) + \\left(\\frac{1}{2} - \\frac{1}{3}\\right) + \\ldots + \\left(\\frac{1}{${n - 1}} - \\frac{1}{${n}}\\right) = 1 - \\frac{1}{${n}} = ${qTex(q(n - 1, n))}$.`,
      `b) $\\left(1 - \\frac{1}{${1 + k}}\\right) + \\ldots + \\left(\\frac{1}{${last - k}} - \\frac{1}{${last}}\\right) = 1 - \\frac{1}{${last}} = ${qTex(q(last - 1, last))}$.`,
    ),
    verify: () => range(1, m).reduce<Q>((s, i) => qAdd(s, q(k, (1 + k * (i - 1)) * (1 + k * i))), q(0))[0] === q(last - 1, last)[0],
  }
}

/** Products that cancel: (1 + 1/2)(1 + 1/3)… and A · B (p. 109, ex. 19, 20). */
export function oProducts(rng: Rng): Made {
  const n = int(rng, 20, 200), m = int(rng, 10, 40)
  return {
    text: `Calculați: a) $1\\frac{1}{2} \\cdot 1\\frac{1}{3} \\cdot 1\\frac{1}{4} \\cdot \\ldots \\cdot 1\\frac{1}{${n}}$; b) $\\left(-1\\frac{1}{2}\\right) \\cdot \\left(-1\\frac{1}{3}\\right) \\cdot \\ldots \\cdot \\left(-1\\frac{1}{${n}}\\right)$; c) $A \\cdot B$, unde $A = \\frac{1}{2} \\cdot \\frac{3}{4} \\cdot \\ldots \\cdot \\frac{${2 * m - 1}}{${2 * m}}$ și $B = \\frac{2}{3} \\cdot \\frac{4}{5} \\cdot \\ldots \\cdot \\frac{${2 * m}}{${2 * m + 1}}$.`,
    solution: answers([
      `\\frac{3}{2} \\cdot \\frac{4}{3} \\cdot \\frac{5}{4} \\cdot \\ldots \\cdot \\frac{${n + 1}}{${n}} = \\frac{${n + 1}}{2}${(n + 1) % 2 ? '' : ` = ${(n + 1) / 2}`}`,
      `${n - 1}$ factori, toți negativi (număr ${(n - 1) % 2 ? 'impar' : 'par'}), deci rezultatul este $${(n - 1) % 2 ? '-' : ''}${qTex(q(n + 1, 2))}`,
      `A \\cdot B = \\frac{1}{2} \\cdot \\frac{2}{3} \\cdot \\frac{3}{4} \\cdot \\ldots \\cdot \\frac{${2 * m}}{${2 * m + 1}} = \\frac{1}{${2 * m + 1}}`,
    ]),
    verify: () => n > 1,
  }
}

/** 1/2 + 1/2² + … + 1/2ⁿ and S − S/2 (p. 105, ex. 28; p. 109, ex. 21). */
export function oGeometric(rng: Rng): Made {
  const n = int(rng, 5, 12), b = pick(rng, [2, 3])
  const s = q(b ** n - 1, (b - 1) * b ** n)
  return {
    text: `Calculați $S = \\frac{1}{${b}} + \\frac{1}{${b}^2} + \\frac{1}{${b}^3} + \\ldots + \\frac{1}{${b}^{${n}}}$, calculând întâi $${b}S - S$.`,
    solution: lines(
      `$${b}S = 1 + \\frac{1}{${b}} + \\ldots + \\frac{1}{${b}^{${n - 1}}}$; scăzând, termenii comuni se reduc: $${b}S - S = 1 - \\frac{1}{${b}^{${n}}}$.`,
      `$${b - 1 === 1 ? '' : b - 1}S = \\frac{${b ** n - 1}}{${b ** n}}$, deci $S = ${qTex(s)}$.`,
    ),
    verify: () => qCmp(range(1, n).reduce<Q>((t, i) => qAdd(t, q(1, b ** i)), q(0)), s) === 0,
  }
}

/** x = 1/2 + 3/2 + … + (2n − 1)/2 and y (p. 105, ex. 25, 26). */
export function oHalves(rng: Rng): Made {
  const n = int(rng, 10, 60)
  const N = 2 * n - 1
  const y = q(n * n, 4)
  return {
    text: `Se consideră numerele $x = \\frac{1}{2} + \\frac{3}{2} + \\frac{5}{2} + \\ldots + \\frac{${N}}{2}$ și $y = \\frac{${n * n}}{4}$. Calculați $x - y$.`,
    solution: lines(
      `$x = \\frac{1 + 3 + 5 + \\ldots + ${N}}{2}$. Suma primelor $${n}$ numere impare este $${n}^2 = ${n * n}$, deci $x = \\frac{${n * n}}{2}$.`,
      `$x - y = \\frac{${n * n}}{2} - \\frac{${n * n}}{4} = ${qTex(q(n * n, 4))}$.`,
    ),
    verify: () => qCmp(qSub(q(n * n, 2), y), q(n * n, 4)) === 0 && range(1, n).reduce((t, i) => t + 2 * i - 1, 0) === n * n,
  }
}

// ================= the kinds =================

export const KINDS: GradeKind[] = [
  {
    id: 'vi-rational-ops', label: 'Operații cu numere raționale', topic: 'Algebră',
    forms: {
      1: [oAddPairs, oAddMany, oMixed, oDecimals, oMulDiv, oInverse, oPowers, oOrderOps, oABC],
      2: [oFactor, oDistrib, oFindNumber, oCompare, oBrackets],
      3: [oTelescope, oProducts, oGeometric, oHalves],
    },
  },
]

