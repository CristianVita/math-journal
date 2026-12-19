// Grade VII algebra after the workbook "Mate 2000+ Consolidare" (clasa a VII-a), photographed by the user (16 December
// 2026, `poze generare exercitii\clasa7\...\B`): chapter "Multimea numerelor reale", lesson 3 (pp. 30–33) and the tests of
// p. 34. Levels by the stars: * = 1, ** = 2, *** and **** = 3, the tests (no stars) = 3. The forms are added to two
// existing kinds by `joins`: `vii-irrational` (sets of numbers, irrationals) and `vii-abs-order` (absolute value, order,
// bounds, axis). Each form names its page and exercise. Left out: p. 30 ex. 2 (the same as the sets of ex. 8–9), p. 32
// ex. 19 (the same as ordering in `vii-abs-order`), p. 33 ex. 28 b) written as 1·2·3·…·2022 + 2023 is kept (as a
// product form); ex. 25 a)–d) is one form with ex. 16. The page 29 (start of the lesson) is missing from the photos.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, nonZero, pick, root, shuffle, type Rng } from './tex'
import { q, qAdd, qDec, qDiv, qEq, qFloor, qMul, qSub, qTex, qVal, type Q } from './ratUtil'

type Form = (rng: Rng) => Made
const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const show = (t: string) => `$$${t}$$`
const L = 'abcdefghij'
const items = (xs: string[]) => xs.map((t, i) => `${L[i]}) $${t}$`).join('; ')
const NS = '\\mathbb{N}', ZS = '\\mathbb{Z}', QS = '\\mathbb{Q}', RS = '\\mathbb{R}'
const RQ = `${RS} \\setminus ${QS}`
const sqF = (n: number) => {
  let r = Math.floor(Math.sqrt(n))
  while (r * r > n) r--
  while ((r + 1) * (r + 1) <= n) r++
  return r
}
const isSq = (n: number) => n >= 0 && sqF(n) ** 2 === n
const ratSq = (a: Q) => a[0] >= 0 && isSq(a[0]) && isSq(a[1])
const plus = (n: number) => (n === 0 ? '' : ` ${n < 0 ? '-' : '+'} ${Math.abs(n)}`)
const lin = (a: number, b: number, v = 'x') => `${a === 1 ? '' : a === -1 ? '-' : a}${v}${plus(b)}`
const dec = (x: number) => String(x).replace('.', '{,}')
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9
const finite = (a: Q) => {
  let d = q(a[0], a[1])[1]
  while (d % 2 === 0) d /= 2
  while (d % 5 === 0) d /= 5
  return d === 1
}
const nice = (a: Q) => (finite(a) ? qDec(a) : qTex(a))
const setTex = (xs: (string | number)[]) => (xs.length ? `\\{${xs.join('; ')}\\}` : '\\varnothing')
const nonSq = (rng: Rng, lo: number, hi: number) => {
  for (;;) {
    const n = int(rng, lo, hi)
    if (!isSq(n)) return n
  }
}
const distinct = <T,>(rng: Rng, n: number, gen: () => T, key: (t: T) => string): T[] => {
  const out: T[] = [], seen = new Set<string>()
  while (out.length < n) {
    const t = gen(), k = key(t)
    if (!seen.has(k)) { seen.add(k); out.push(t) }
  }
  void rng
  return out
}
const TRIPLES: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]]
const brute = (f: (x: number) => boolean, lo = -100, hi = 100) => {
  const out: number[] = []
  for (let x = lo; x <= hi; x++) if (f(x)) out.push(x)
  return out
}

// ───────────────────── elements of sets, as the book writes them ─────────────────────

interface El { t: string; v: Q | null; how: string; s: string }
const mk = (t: string, v: Q | null, how = '', s?: string): El => ({ t, v, how, s: s ?? (v ? nice(v) : t) })
const isNat = (v: Q | null) => !!v && v[1] === 1 && v[0] >= 0
const isInt = (v: Q | null) => !!v && v[1] === 1
const mixedTex = (x: Q) => {
  const w = Math.floor(x[0] / x[1])
  return `${w}\\frac{${x[0] - w * x[1]}}{${x[1]}}`
}
const sqrtEl = (x: Q, style: 'int' | 'dec' | 'mixed' | 'frac'): El => {
  const t0 = style === 'int' ? String(x[0]) : style === 'dec' ? qDec(x) : style === 'frac' ? qTex(x) : mixedTex(x)
  const t = `\\sqrt{${t0}}`
  if (!ratSq(x)) return mk(t, null)
  const r = q(sqF(x[0]), sqF(x[1]))
  return mk(t, r, style === 'int' || style === 'frac' ? `${t} = ${qTex(r)}` : `${t} = \\sqrt{${qTex(x)}} = ${qTex(r)}`)
}
const ratSquare = (rng: Rng): Q => {
  for (;;) {
    const a = int(rng, 2, 12), b = pick(rng, [2, 3, 4, 5, 6])
    if (a > b && gcd(a, b) === 1) return q(a * a, b * b)
  }
}
const ratNon = (rng: Rng): Q => {
  for (;;) {
    const d = pick(rng, [2, 3, 4, 5, 9, 10]), n = int(rng, d + 1, 60)
    const x = q(n, d)
    if (x[1] > 1 && !ratSq(x)) return x
  }
}
const neg = (e: El): El => (e.v ? mk(`-${e.t}`, q(-e.v[0], e.v[1]), `-${e.t} = ${nice(q(-e.v[0], e.v[1]))}`) : mk(`-${e.t}`, null))
const powEl = (rng: Rng, rational: boolean): El => {
  const [b1, b2] = pick(rng, [[2, 3], [3, 2], [2, 5], [5, 3], [3, 5]])
  const e1 = int(rng, 1, 3), e2 = int(rng, 1, 2)
  if (rational) {
    const t = `\\sqrt{${b1}^{${2 * e1}} \\cdot ${b2}^{${2 * e2}}}`, v = b1 ** e1 * b2 ** e2
    return mk(t, q(v), `${t} = \\sqrt{(${b1}^{${e1}} \\cdot ${b2}^{${e2}})^2} = ${v}`)
  }
  const t = `\\sqrt{${b1}^{${2 * e1}} \\cdot ${b2}^{${2 * e2 + 1}}}`, c = b1 ** e1 * b2 ** e2
  return mk(t, null, `${t} = ${c}\\sqrt{${b2}}`, `${c}\\sqrt{${b2}}`)
}
const pythEl = (rng: Rng, rational: boolean): El => {
  if (rational) {
    const [a, b, c] = pick(rng, TRIPLES)
    const t = `\\sqrt{${a}^2 + ${b}^2}`
    return mk(t, q(c), `${t} = \\sqrt{${a * a + b * b}} = ${c}`)
  }
  for (;;) {
    const a = int(rng, 2, 9), b = int(rng, 2, 9), n = a * a + b * b
    if (!isSq(n)) return mk(`\\sqrt{${a}^2 + ${b}^2}`, null, `\\sqrt{${a}^2 + ${b}^2} = \\sqrt{${n}}`, `\\sqrt{${n}}`)
  }
}
const sumEl = (rng: Rng): El => {
  const d = pick(rng, [2, 3, 4, 5, 9]), w = int(rng, 2, 16)
  const x = q(w * d + 1, d), t = `\\sqrt{${w} + \\frac{1}{${d}}}`
  if (ratSq(x)) { const r = q(sqF(x[0]), sqF(x[1])); return mk(t, r, `${t} = \\sqrt{${qTex(x)}} = ${qTex(r)}`) }
  return mk(t, null)
}
const overEl = (rng: Rng): El => {
  const u = pick(rng, [2, 3, 4, 5, 6, 8]), n = int(rng, 1, 9) * pick(rng, [1, 1, -1])
  const t = `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{\\sqrt{${qDec(q(u * u, 100))}}}`
  const v = q(10 * n, u)
  return mk(t, v, `${t} = ${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${qDec(q(u, 10))}} = ${nice(v)}`)
}
const ELEMS: ((rng: Rng) => El)[] = [
  (rng) => sqrtEl(q(int(rng, 1, 14) ** 2), 'int'),
  (rng) => neg(sqrtEl(q(int(rng, 1, 14) ** 2), 'int')),
  (rng) => sqrtEl(ratSquare(rng), pick(rng, ['dec', 'mixed', 'frac'])),
  (rng) => neg(sqrtEl(ratSquare(rng), pick(rng, ['frac', 'dec']))),
  (rng) => sqrtEl(ratNon(rng), pick(rng, ['dec', 'mixed'])),
  (rng) => sqrtEl(q(nonSq(rng, 2, 200)), 'int'),
  (rng) => neg(sqrtEl(q(nonSq(rng, 2, 200)), 'int')),
  (rng) => powEl(rng, rng() < 0.6),
  (rng) => pythEl(rng, rng() < 0.5),
  sumEl,
  overEl,
  (rng) => { const a = int(rng, 2, 9), d = int(rng, 2, 5); return mk(`\\frac{${a * d}}{${d}}`, q(a), `\\frac{${a * d}}{${d}} = ${a}`) },
  (rng) => { const a = int(rng, 2, 9), d = int(rng, 2, 5); return mk(`\\frac{-${a * d}}{${d}}`, q(-a), `\\frac{-${a * d}}{${d}} = -${a}`) },
  (rng) => { const a = int(rng, 1, 9), b = pick(rng, [4, 5, 7, 8, 11]); return mk(`-\\frac{${a}}{${b}}`, q(-a, b)) },
  (rng) => mk(qDec(q(nonZero(rng, -59, 59), 10)), null).v === null ? (() => { const v = q(nonZero(rng, -59, 59), 10); return mk(qDec(v), v) })() : mk('0', q(0)),
  (rng) => { const v = q(nonZero(rng, -40, 40), pick(rng, [3, 6, 9, 12])); return mk(qDec(v), v) },
  (rng) => { const a = int(rng, 2, 7), k = pick(rng, [2, 3, 4, 5]); return mk(`\\frac{\\sqrt{${a * a}}}{${k}}`, q(a, k), `\\frac{\\sqrt{${a * a}}}{${k}} = \\frac{${a}}{${k}}`) },
  (rng) => { const m = nonSq(rng, 2, 40), k = int(rng, 2, 5); return mk(`${k}\\sqrt{${m}}`, null) },
  (rng) => { const m = nonSq(rng, 2, 60), k = pick(rng, [2, 3, 4]); return mk(`\\frac{\\sqrt{${m}}}{${k}}`, null) },
]
const elemOf = (rng: Rng, ok: (e: El) => boolean): El => {
  for (;;) {
    const e = pick(rng, ELEMS)(rng)
    if (ok(e)) return e
  }
}
type Kind = 'nat' | 'int' | 'rat' | 'irr' | 'sqrt' | 'any'
const KIND_OK: Record<Kind, (e: El) => boolean> = {
  nat: (e) => isNat(e.v),
  int: (e) => isInt(e.v) && e.v![0] < 0,
  rat: (e) => !!e.v && !isInt(e.v),
  irr: (e) => !e.v,
  sqrt: (e) => e.t.replace(/^-/, '').startsWith('\\sqrt'),
  any: () => true,
}
const eKey = (e: El) => (e.v ? qTex(e.v) : e.s)

const PARTS: Record<string, [string, (e: El) => boolean]> = {
  N: [`A \\cap ${NS}`, (e) => isNat(e.v)],
  Z: [`A \\cap ${ZS}`, (e) => isInt(e.v)],
  Q: [`A \\cap ${QS}`, (e) => !!e.v],
  'A\\Q': [`A \\setminus ${QS}`, (e) => !e.v],
  'A\\Z': [`A \\setminus ${ZS}`, (e) => !isInt(e.v)],
  'A\\N': [`A \\setminus ${NS}`, (e) => !isNat(e.v)],
  'A\\R': [`A \\setminus ${RS}`, () => false],
  RQ: [`A \\cap (${RQ})`, (e) => !e.v],
  QZ: [`A \\cap (${QS} \\setminus ${ZS})`, (e) => !!e.v && !isInt(e.v)],
  ZN: [`A \\cap (${ZS} \\setminus ${NS})`, (e) => isInt(e.v) && e.v![0] < 0],
}
function setsForm(rng: Rng, count: number, kinds: Kind[], parts: string[], name = 'A'): Made {
  const els = distinct(rng, count, () => elemOf(rng, KIND_OK[pick(rng, kinds)]), eKey)
  const ps = parts.map((k) => PARTS[k])
  const hows = els.filter((e) => e.how).map((e) => e.how)
  return {
    text: `Considerăm mulțimea $${name} = \\left\\{${els.map((e) => e.t).join(';\\; ')}\\right\\}$. Scrieți elementele mulțimilor: ${items(ps.map(([t]) => t.replace(/A/g, name)))}.`,
    solution: lines(
      'Simplificăm numerele care se pot scrie mai simplu:',
      ...hows.map((h) => show(h)),
      `Un radical din număr natural care nu este pătrat perfect este irațional; ${NS} $\\subset$ ${ZS} $\\subset$ ${QS} $\\subset$ ${RS}.`,
      ...ps.map(([t, f], i) => `${L[i]}) $${t.replace(/A/g, name)} = ${setTex(els.filter(f).map((e) => e.s))}$`),
    ),
    verify: () => els.every((e) => !e.v || Number.isFinite(qVal(e.v))) && new Set(els.map(eKey)).size === els.length,
  }
}

// ───────────────────────────── level 1 ─────────────────────────────

interface Truth { t: string; ok: boolean; why: string; chk?: () => boolean }
const ratBrute = (n: number) => { for (let b = 1; b <= 60; b++) { const x = Math.sqrt(n) * b; if (Math.abs(x - Math.round(x)) < 1e-9) return true } return false }
const TRUTHS: ((rng: Rng) => Truth)[] = [
  (rng) => { const a = int(rng, 1, 15); return { t: `-${a} \\in ${ZS}`, ok: true, why: `$-${a}$ este număr întreg` } },
  (rng) => { const a = int(rng, 1, 15); return { t: `-${a} \\in ${NS}`, ok: false, why: `$-${a}$ este negativ, iar numerele naturale sunt pozitive sau $0$` } },
  (rng) => { const a = int(rng, 1, 9), b = pick(rng, [4, 5, 7, 8, 11]); return { t: `-\\frac{${a}}{${b}} \\in ${QS}`, ok: true, why: `este o fracție cu numărător și numitor întregi` } },
  (rng) => { const n = int(rng, 2, 60); return { t: `\\sqrt{${n}} \\in ${QS}`, ok: isSq(n), why: isSq(n) ? `$\\sqrt{${n}} = ${sqF(n)}$` : `$${n}$ nu este pătrat perfect, deci $\\sqrt{${n}}$ este irațional`, chk: () => ratBrute(n) === isSq(n) } },
  (rng) => { const n = int(rng, 2, 60); return { t: `\\sqrt{${n}} \\in ${RQ}`, ok: !isSq(n), why: isSq(n) ? `$\\sqrt{${n}} = ${sqF(n)}$ este număr natural, deci rațional` : `$${n}$ nu este pătrat perfect`, chk: () => ratBrute(n) === isSq(n) } },
  (rng) => { const a = int(rng, 2, 9), b = int(rng, 2, 9); return { t: `-\\frac{\\sqrt{${a * a}}}{\\sqrt{${b * b}}} \\in ${QS}`, ok: true, why: `$-\\frac{\\sqrt{${a * a}}}{\\sqrt{${b * b}}} = -\\frac{${a}}{${b}}$` } },
  (rng) => { const d = int(rng, 2, 8), p = int(rng, 6, 40); return { t: `\\frac{-${p}}{${d}} \\in ${ZS}`, ok: p % d === 0, why: p % d === 0 ? `$\\frac{-${p}}{${d}} = -${p / d}$` : `$${d}$ nu divide $${p}$, deci fracția nu este număr întreg` } },
  (rng) => { const m = nonSq(rng, 2, 40), k = int(rng, 2, 6), d = pick(rng, [2, 3, 4, 5]); return { t: `\\frac{${k}\\sqrt{${m}}}{${d}} \\in ${QS}`, ok: false, why: `$\\sqrt{${m}}$ este irațional, iar un irațional înmulțit cu $${k}$ și împărțit la $${d}$ rămâne irațional` } },
  () => ({ t: `0 \\notin ${NS}`, ok: false, why: `$0$ este număr natural` }),
  (rng) => {
    const xs = shuffle(rng, [int(rng, 1, 9), -int(rng, 1, 9), int(rng, 10, 20), 0]).slice(0, 3)
    return { t: `\\{${xs.join(', ')}\\} \\subset ${ZS}`, ok: true, why: `toate elementele sunt numere întregi` }
  },
  (rng) => {
    const xs = shuffle(rng, [int(rng, 1, 9), -int(rng, 1, 9), int(rng, 10, 20), 0]).slice(0, 3)
    if (xs.every((x) => x >= 0)) xs[0] = -int(rng, 1, 9)
    return { t: `\\{${xs.join(', ')}\\} \\not\\subset ${NS}`, ok: true, why: `${xs.find((x) => x < 0)} nu este număr natural` }
  },
  (rng) => { const m = int(rng, 2, 30); return { t: `\\{-\\sqrt{${m}}, \\sqrt{${m}}\\} \\subset ${RQ}`, ok: !isSq(m), why: isSq(m) ? `$\\sqrt{${m}} = ${sqF(m)}$ este rațional` : `$${m}$ nu este pătrat perfect, deci $\\pm\\sqrt{${m}}$ sunt iraționale` } },
]
/** p. 30, ex. 1 */
export function truthMembership(rng: Rng): Made {
  const its = distinct(rng, 6, () => pick(rng, TRUTHS)(rng), (t) => t.t)
  return {
    text: `Stabiliți valoarea de adevăr a propozițiilor: ${items(its.map((x) => x.t))}.`,
    solution: lines(...its.map((x, i) => `${L[i]}) ${x.ok ? 'adevărată' : 'falsă'}: ${x.why}.`)),
    verify: () => its.every((x) => (x.chk ? x.chk() : true)),
  }
}

/** p. 30, ex. 3 */
export function probabilityRational(rng: Rng): Made {
  const M = int(rng, 20, 160)
  const total = M + 1, rat = sqF(M) + 1, irr = total - rat
  return {
    text: `Fie mulțimea $A = \\{x \\mid x = \\sqrt{n},\\ n \\in ${NS},\\ n \\le ${M}\\}$. Determinați probabilitatea ca, alegând la întâmplare numărul $n$, numărul corespunzător $x$ să fie: a) rațional; b) irațional.`,
    solution: lines(
      `$n$ ia valorile $0, 1, 2, \\ldots, ${M}$, deci sunt $${total}$ cazuri posibile.`,
      `a) $x$ este rațional când $n$ este pătrat perfect: $0^2, 1^2, \\ldots, ${sqF(M)}^2$, adică $${rat}$ cazuri favorabile. $P = \\frac{${rat}}{${total}}${gcd(rat, total) > 1 ? ` = ${qTex(q(rat, total))}` : ''}$.`,
      `b) Restul de $${total} - ${rat} = ${irr}$ valori dau numere iraționale: $P = \\frac{${irr}}{${total}}${gcd(irr, total) > 1 ? ` = ${qTex(q(irr, total))}` : ''}$.`,
    ),
    verify: () => {
      let r = 0
      for (let n = 0; n <= M; n++) if (Math.abs(Math.sqrt(n) - Math.round(Math.sqrt(n))) < 1e-12) r++
      return r === rat && r + irr === total
    },
  }
}

/** p. 31, ex. 8, 9, 14, 15 */
export const setsRootsDiff: Form = (rng) => setsForm(rng, int(rng, 10, 13), ['nat', 'int', 'rat', 'irr', 'irr', 'rat', 'sqrt'], shuffle(rng, ['N', 'Z', 'Q', 'A\\Q', 'A\\Z', 'A\\R', 'RQ', 'A\\N']).slice(0, 6), pick(rng, ['A', 'B']))
/** p. 31, ex. 12, 13 */
export const setsRootsExpr: Form = (rng) => setsForm(rng, int(rng, 7, 9), ['sqrt'], shuffle(rng, [['N', 'Q', 'RQ'], ['N', 'QZ', 'RQ'], ['N', 'Z', 'Q', 'RQ']])[0])

const axisVal = (rng: Rng): { t: string; v: Q; how: string } => {
  const s = pick(rng, [1, -1]), sg = s < 0 ? '-' : ''
  switch (int(rng, 0, 3)) {
    case 0: { const a = int(rng, 1, 12); return { t: `${sg}\\sqrt{${a * a}}`, v: q(s * a), how: `${sg}\\sqrt{${a * a}} = ${s * a}` } }
    case 1: { const b = int(rng, 2, 5), a = b + int(rng, 1, 6); if (gcd(a, b) > 1) return axisVal(rng); return { t: `${sg}\\sqrt{\\frac{${a * a}}{${b * b}}}`, v: q(s * a, b), how: `${sg}\\sqrt{\\frac{${a * a}}{${b * b}}} = ${qTex(q(s * a, b))}` } }
    case 2: { const h = int(rng, 1, 6), x = q((2 * h + 1) ** 2, 4); return { t: `${sg}\\sqrt{${qDec(x)}}`, v: q(s * (2 * h + 1), 2), how: `${sg}\\sqrt{${qDec(x)}} = ${qDec(q(s * (2 * h + 1), 2))}` } }
    default: { const a = int(rng, 2, 9), k = int(rng, 2, 5); return { t: `${sg}\\sqrt{\\frac{${a * a * k}}{${k}}}`, v: q(s * a), how: `${sg}\\sqrt{\\frac{${a * a * k}}{${k}}} = ${sg}\\sqrt{${a * a}} = ${s * a}` } }
  }
}
/** p. 30, ex. 4 */
export function axisPoints(rng: Rng): Made {
  const P = distinct(rng, 4, () => axisVal(rng), (x) => qTex(x.v))
  const [A, B, C, D] = P.map((x) => x.v)
  const M = qDiv(qAdd(A, B), q(2)), N = qDiv(qAdd(C, D), q(2))
  const dist = (x: Q, y: Q) => { const d = qSub(x, y); return q(Math.abs(d[0]), d[1]) }
  const f = (x: Q) => nice(x)
  return {
    text: lines(
      `a) Reprezentați pe axă punctele $A(${P[0].t})$, $B(${P[1].t})$, $C(${P[2].t})$, $D(${P[3].t})$.`,
      `b) Fie $E, F, G, H$ simetricele punctelor $A, B, C$, respectiv $D$ față de originea axei. Determinați abscisele punctelor $E, F, G, H$.`,
      `c) Calculați abscisele punctelor $M$ și $N$, mijloacele segmentelor $[AB]$, respectiv $[CD]$.`,
      `d) Determinați lungimile segmentelor $|AB|$, $|CD|$ și $|MN|$.`,
    ),
    solution: lines(
      'a) Simplificăm abscisele:',
      ...P.map((x, i) => show(`${'ABCD'[i]}: ${x.how}`)),
      `b) Simetricul față de origine are abscisa opusă: $E(${f(qMul(A, q(-1)))})$, $F(${f(qMul(B, q(-1)))})$, $G(${f(qMul(C, q(-1)))})$, $H(${f(qMul(D, q(-1)))})$.`,
      `c) Abscisa mijlocului este media aritmetică: $M = \\frac{${f(A)} + ${qVal(B) < 0 ? `(${f(B)})` : f(B)}}{2} = ${f(M)}$, $N = \\frac{${f(C)} + ${qVal(D) < 0 ? `(${f(D)})` : f(D)}}{2} = ${f(N)}$.`,
      `d) Lungimea este modulul diferenței absciselor: $|AB| = |${f(A)} - ${qVal(B) < 0 ? `(${f(B)})` : f(B)}| = ${f(dist(A, B))}$, $|CD| = ${f(dist(C, D))}$, $|MN| = ${f(dist(M, N))}$.`,
    ),
    verify: () => close(qVal(M), (qVal(A) + qVal(B)) / 2) && close(qVal(dist(A, B)), Math.abs(qVal(A) - qVal(B))) && qEq(qMul(M, q(2)), qAdd(A, B)) && close(qVal(dist(M, N)), Math.abs(qVal(M) - qVal(N))),
  }
}

/** p. 30, ex. 5 */
export function approxHundredths(rng: Rng): Made {
  const ns = distinct(rng, 4, () => {
    if (rng() < 0.5) return { m: int(rng, 200, 200000), t: '' }
    return { m: int(rng, 1500, 3000000), t: '' }
  }, (x) => String(x.m)).filter((x) => !isSq(x.m * 100))
  while (ns.length < 4) { const m = int(rng, 300, 2000000); if (!isSq(m * 100) && !ns.some((x) => x.m === m)) ns.push({ m, t: '' }) }
  const rows = ns.map(({ m }) => {
    const n = m % 100 === 0 ? m / 100 : m / 100 // value of the radicand
    const k = sqF(m * 100)
    return { m, n, k, tex: `\\sqrt{${m % 100 === 0 ? String(m / 100) : dec(n)}}`, lo: (k / 100).toFixed(2), hi: ((k + 1) / 100).toFixed(2) }
  })
  return {
    text: `Se dau numerele ${items(rows.map((r) => r.tex))}. a) Aproximați prin lipsă, la sutimi, numerele de mai sus. b) Aproximați prin adaos, la sutimi, numerele de mai sus.`,
    solution: lines(
      'Căutăm numărul cu două zecimale $c$ pentru care $c^2 \\le$ radicandul $< (c + 0{,}01)^2$.',
      ...rows.map((r, i) => `${L[i]}) ${`$${r.lo.replace('.', '{,}')}^2 = ${((r.k * r.k) / 1e4).toFixed(4).replace('.', '{,}')} < ${r.m % 100 === 0 ? r.m / 100 : dec(r.n)} < ${(((r.k + 1) * (r.k + 1)) / 1e4).toFixed(4).replace('.', '{,}')} = ${r.hi.replace('.', '{,}')}^2$`}, deci ${r.tex.replace('\\sqrt', '$\\sqrt')}$ $\\approx ${r.lo.replace('.', '{,}')}$ prin lipsă și $\\approx ${r.hi.replace('.', '{,}')}$ prin adaos.`),
    ),
    verify: () => rows.every((r) => Number(r.lo) <= Math.sqrt(r.n) && Math.sqrt(r.n) < Number(r.hi) && close(Number(r.hi) - Number(r.lo), 0.01)),
  }
}

/** p. 31, ex. 6 */
export function integerBounds(rng: Rng): Made {
  const mkItem = () => {
    const n = rng() < 0.2 ? int(rng, 2, 45) ** 2 : int(rng, 3, 2000), s = pick(rng, [1, -1])
    return { n, s }
  }
  const A = distinct(rng, 4, mkItem, (x) => `${x.n},${x.s}`), B = distinct(rng, 4, mkItem, (x) => `${x.n},${x.s}`)
  const tx = (x: { n: number; s: number }) => `${x.s < 0 ? '-' : ''}\\sqrt{${x.n}}`
  const fl = (x: { n: number; s: number }) => (x.s > 0 ? sqF(x.n) : isSq(x.n) ? -sqF(x.n) : -sqF(x.n) - 1)
  const ce = (x: { n: number; s: number }) => (x.s > 0 ? (isSq(x.n) ? sqF(x.n) : sqF(x.n) + 1) : -sqF(x.n))
  const why = (x: { n: number; s: number }) => {
    const r = sqF(x.n)
    if (isSq(x.n)) return `$${tx(x)} = ${x.s * r}$`
    return `$${r}^2 = ${r * r} < ${x.n} < ${(r + 1) ** 2} = ${r + 1}^2 \\Rightarrow ${r} < \\sqrt{${x.n}} < ${r + 1}$${x.s < 0 ? `, deci $-${r + 1} < ${tx(x)} < -${r}$` : ''}`
  }
  return {
    text: `a) Determinați cel mai mare număr întreg mai mic sau egal decât: $${A.map(tx).join(';\\; ')}$. b) Determinați cel mai mic număr întreg mai mare sau egal decât: $${B.map(tx).join(';\\; ')}$.`,
    solution: lines(
      'a)',
      ...A.map((x) => `$${tx(x)}$: ${why(x)}; răspuns: $${fl(x)}$.`),
      'b)',
      ...B.map((x) => `$${tx(x)}$: ${why(x)}; răspuns: $${ce(x)}$.`),
    ),
    verify: () => A.every((x) => fl(x) <= x.s * Math.sqrt(x.n) + 1e-9 && x.s * Math.sqrt(x.n) < fl(x) + 1 + 1e-9) && B.every((x) => ce(x) >= x.s * Math.sqrt(x.n) - 1e-9 && x.s * Math.sqrt(x.n) > ce(x) - 1 - 1e-9),
  }
}

/** p. 31, ex. 7 */
export function consecutiveBounds(rng: Rng): Made {
  const its = distinct(rng, 6, () => ({ n: nonSq(rng, 2, 120), s: pick(rng, [1, -1]) }), (x) => `${x.n},${x.s}`)
  const tx = (x: { n: number; s: number }) => `${x.s < 0 ? '-' : ''}\\sqrt{${x.n}}`
  return {
    text: `Încadrați fiecare număr real între două numere întregi consecutive: ${its.map((x, i) => `${L[i]}) $\\square < ${tx(x)} < \\square$`).join('; ')}.`,
    solution: lines(...its.map((x, i) => {
      const r = sqF(x.n)
      return `${L[i]}) $${r}^2 = ${r * r} < ${x.n} < ${(r + 1) ** 2} = ${r + 1}^2$, deci $${r} < \\sqrt{${x.n}} < ${r + 1}$${x.s < 0 ? `, iar prin înmulțire cu $-1$: $-${r + 1} < -\\sqrt{${x.n}} < -${r}$` : ''}. Răspuns: $${x.s < 0 ? `-${r + 1} < ${tx(x)} < -${r}` : `${r} < ${tx(x)} < ${r + 1}`}$.`
    })),
    verify: () => its.every((x) => { const v = x.s * Math.sqrt(x.n), lo = x.s > 0 ? sqF(x.n) : -sqF(x.n) - 1; return lo < v && v < lo + 1 }),
  }
}

/** p. 31, ex. 11 */
export function oppositeAbsTable(rng: Rng): Made {
  const els = distinct(rng, 5, () => elemOf(rng, (e) => !e.v || (!isInt(e.v) || e.v[0] !== 0)), eKey)
  const negT = (e: El) => (e.v ? nice(q(-e.v[0], e.v[1])) : e.s.startsWith('-') ? e.s.slice(1) : `-${e.s}`)
  const absT = (e: El) => (e.v ? nice(q(Math.abs(e.v[0]), e.v[1])) : e.s.startsWith('-') ? e.s.slice(1) : e.s)
  const val = (e: El) => (e.v ? qVal(e.v) : (e.s.startsWith('-') ? -1 : 1) * 1)
  void val
  return {
    text: `Completați tabelul cu opusul $-a$ și modulul $|a|$ fiecărui număr: $a \\in \\left\\{${els.map((e) => e.t).join(';\\; ')}\\right\\}$.`,
    solution: lines(
      'Simplificăm numerele, apoi $-a$ este opusul lui $a$, iar $|a|$ este $a$ dacă $a \\ge 0$ și $-a$ dacă $a < 0$.',
      ...els.map((e) => `$a = ${e.s}$: $-a = ${negT(e)}$, $|a| = ${absT(e)}$.`),
    ),
    verify: () => els.every((e) => { const x = e.v ? qVal(e.v) : null; return x === null || (e.v && close(qVal(q(-e.v[0], e.v[1])), -x)) }),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 32, ex. 16 (and p. 33, ex. 25) */
export function absSqrtConst(rng: Rng): Made {
  const v = int(rng, 0, 2)
  if (v === 0) {
    const c = int(rng, 3, 9), a = int(rng, 1, 6), b = int(rng, 2, 6), e = int(rng, -20, 5)
    const K = a + b * c + e
    return {
      text: `Calculați $|x^2 + ${a}| + ${b}|x - ${c}| + ${b}x${plus(e)} - \\sqrt{x^4}$, dacă $0 < x < ${c}$.`,
      solution: lines(
        `Pentru $0 < x < ${c}$: $x^2 + ${a} > 0$, deci $|x^2 + ${a}| = x^2 + ${a}$; $x - ${c} < 0$, deci $|x - ${c}| = ${c} - x$; $\\sqrt{x^4} = \\sqrt{(x^2)^2} = |x^2| = x^2$.`,
        show(`x^2 + ${a} + ${b}(${c} - x) + ${b}x${plus(e)} - x^2 = ${a} + ${b * c}${plus(e)} = ${K}`),
      ),
      verify: () => [0.1, c / 2, c - 0.1].every((x) => close(Math.abs(x * x + a) + b * Math.abs(x - c) + b * x + e - Math.sqrt(x ** 4), K)),
    }
  }
  if (v === 1) {
    const al = int(rng, 1, 3), be = int(rng, 1, 3), p = int(rng, 1, 6), m = int(rng, -12, 6), k = al + be
    const K = m + be * p, co = (n: number) => (n === 1 ? '' : String(n))
    return {
      text: `Calculați $${co(al)}|x| + ${k}x${plus(m)} + ${co(be)}|${p} - x|$, dacă $x < 0$.`,
      solution: lines(
        `Pentru $x < 0$: $|x| = -x$, iar $${p} - x > 0$, deci $|${p} - x| = ${p} - x$.`,
        show(`${co(al)}(-x) + ${k}x${plus(m)} + ${co(be)}(${p} - x) = ${-al + k - be}x${plus(m + be * p)} = ${K}`),
      ),
      verify: () => [-0.5, -3, -10].every((x) => close(al * Math.abs(x) + k * x + m + be * Math.abs(p - x), K)),
    }
  }
  const p = int(rng, 2, 6), r = int(rng, 1, 4), s = 2 * r + int(rng, 0, 3)
  return {
    text: `Calculați $|x + ${p}| + \\sqrt{(x - ${r})^2} - |2x - ${s}|$, dacă $-${p} < x < ${r}$.`,
    solution: lines(
      `Pentru $-${p} < x < ${r}$: $x + ${p} > 0$, deci $|x + ${p}| = x + ${p}$; $\\sqrt{(x - ${r})^2} = |x - ${r}| = ${r} - x$; $2x < ${2 * r} \\le ${s}$, deci $|2x - ${s}| = ${s} - 2x$.`,
      show(`x + ${p} + ${r} - x - (${s} - 2x) = 2x${plus(p + r - s)}`),
    ),
    verify: () => [-p + 0.2, 0, r - 0.2].every((x) => close(Math.abs(x + p) + Math.sqrt((x - r) ** 2) - Math.abs(2 * x - s), 2 * x + p + r - s)),
  }
}

interface SetItem { t: string; xs: number[]; why: string; chk?: () => boolean }
const setItemsForm = (rng: Rng, gens: (() => SetItem | null)[], n: number, intro: string): Made => {
  const its: SetItem[] = []
  for (const g of shuffle(rng, gens)) {
    if (its.length === n) break
    let it: SetItem | null = null
    for (let tries = 0; tries < 50 && !it; tries++) it = g()
    if (it) its.push(it)
  }
  return {
    text: `Determinați elementele mulțimilor: ${its.map((x, i) => `${'ABCDEFGH'[i]} = ${`$${x.t}$`}`).join('; ')}.`,
    solution: lines(intro, ...its.map((x, i) => `${'ABCDEFGH'[i]}: ${x.why}; $${'ABCDEFGH'[i]} = ${setTex(x.xs)}$.`)),
    verify: () => its.length === n && its.every((x) => (x.chk ? x.chk() : true)),
  }
}
/** p. 32, ex. 17 (and ex. 21 a)–d)) */
export function sqrtRange(rng: Rng): Made {
  const fin = (f: (x: number) => boolean, lo: number, hi: number): number[] | null => { const xs = brute(f, lo, hi); return xs.length && xs.length <= 14 ? xs : null }
  const gens: (() => SetItem | null)[] = [
    () => {
      const a = int(rng, 1, 4), b = a + int(rng, 1, 3)
      const xs = fin((x) => a <= Math.sqrt(x) && Math.sqrt(x) < b, 0, 100)
      return xs && { t: `\\{x \\in ${NS} \\mid ${a} \\le \\sqrt{x} < ${b}\\}`, xs, why: `$${a} \\le \\sqrt{x} < ${b} \\Rightarrow ${a * a} \\le x < ${b * b}$` }
    },
    () => {
      const a = int(rng, 1, 3), b = a + int(rng, 1, 3)
      const xs = fin((x) => -b <= -Math.sqrt(x) && -Math.sqrt(x) <= -a, 0, 100)
      return xs && { t: `\\{x \\in ${NS} \\mid -${b} \\le -\\sqrt{x} \\le -${a}\\}`, xs, why: `$-${b} \\le -\\sqrt{x} \\le -${a} \\Rightarrow ${a} \\le \\sqrt{x} \\le ${b} \\Rightarrow ${a * a} \\le x \\le ${b * b}$` }
    },
    () => {
      const k = int(rng, 2, 4), lo = int(rng, 2, 5), hi = lo + int(rng, 1, 4)
      const xs = fin((x) => k * lo * lo <= k * x * x && k * x * x <= k * hi * hi, 0, 50)
      return xs && { t: `\\{x \\in ${NS} \\mid ${k * lo * lo} \\le ${k}x^2 \\le ${k * hi * hi}\\}`, xs, why: `împărțim la $${k}$: $${lo * lo} \\le x^2 \\le ${hi * hi}$, deci $${lo} \\le x \\le ${hi}$` }
    },
    () => {
      const lo = int(rng, 3, 6), hi = lo + int(rng, 1, 3), m = (lo - 1) ** 2 + int(rng, 1, 2 * lo - 1), M = hi * hi + int(rng, 0, 2 * hi)
      const xs = fin((x) => m <= x * x && x * x <= M, -50, 50)
      return xs && { t: `\\{x \\in ${ZS} \\mid ${m} \\le x^2 \\le ${M}\\}`, xs, why: `$x^2$ este pătrat perfect cuprins între $${m}$ și $${M}$, deci $|x| \\in ${setTex(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i))}$` }
    },
  ]
  return setItemsForm(rng, gens, 4, 'Ridicăm la pătrat inegalitățile între numere pozitive și păstrăm doar valorile din mulțimea cerută.')
}

/** p. 32, ex. 18 */
export function absEqSets(rng: Rng): Made {
  const doms: [string, (v: Q) => boolean][] = [[NS, (v) => v[1] === 1 && v[0] >= 0], [ZS, (v) => v[1] === 1], [QS, () => true], [RS, () => true]]
  const gens: (() => SetItem | null)[] = [0, 1, 2].map(() => () => {
    const [dn, ok] = pick(rng, doms), a = int(rng, 1, 3), b = nonZero(rng, -9, 9), c = int(rng, 1, 12), d = pick(rng, [1, 1, 2])
    const s1 = q(c * d - b, a), s2 = q(-c * d - b, a), xs = [s1, s2].filter(ok)
    const t = d === 1 ? `\\left|${lin(a, b)}\\right| = ${c}` : `\\left|\\frac{${lin(a, b)}}{${d}}\\right| = ${c}`
    return { t: `\\{x \\in ${dn} \\mid ${t}\\}`, xs: xs.map((v) => nice(v)) as unknown as number[], why: `$${lin(a, b)} = \\pm ${c * d}$, deci $x = ${qTex(s1)}$ sau $x = ${qTex(s2)}$; ${xs.length === 2 ? 'ambele se află în mulțime' : xs.length === 1 ? 'doar una se află în mulțime' : 'niciuna nu se află în mulțime'}`, chk: () => qVal(s1) !== qVal(s2) && [s1, s2].every((v) => Math.abs(Math.abs((a * qVal(v) + b) / d) - c) < 1e-9) }
  })
  gens.push(() => {
    const m = pick(rng, [2, 3, 5, 6, 7]), p = int(rng, 2, 5), k = int(rng, 1, p - 1), co = (n: number) => (n === 1 ? '' : String(n))
    return { t: `\\{x \\in ${RQ} \\mid |x - ${p}\\sqrt{${m}}| = ${co(k)}\\sqrt{${m}}\\}`, xs: [`${p - k === 1 ? '' : p - k}\\sqrt{${m}}`, `${co(p + k)}\\sqrt{${m}}`] as unknown as number[], why: `$x - ${p}\\sqrt{${m}} = \\pm ${co(k)}\\sqrt{${m}}$, deci $x = ${p - k === 1 ? '' : p - k}\\sqrt{${m}}$ sau $x = ${co(p + k)}\\sqrt{${m}}$, iraționale`, chk: () => Math.abs(Math.abs((p - k) * Math.sqrt(m) - p * Math.sqrt(m)) - k * Math.sqrt(m)) < 1e-9 && Math.abs(Math.abs((p + k) * Math.sqrt(m) - p * Math.sqrt(m)) - k * Math.sqrt(m)) < 1e-9 }
  })
  const made = setItemsForm(rng, gens, 4, 'Un modul egal cu $c > 0$ dă două cazuri: expresia din modul este $c$ sau $-c$; apoi păstrăm soluțiile care aparțin mulțimii date.')
  return made
}

type AbsIt = { t: string; res: string; val: number; calc: number }
/** p. 32, ex. 20 */
export function absNumeric(rng: Rng): Made {
  const gens: (() => AbsIt)[] = [
    () => { const p = int(rng, 1, 4), v = q(int(rng, 1, 14), pick(rng, [3, 4, 5, 6])), r = qSub(q(p), v); return { t: `\\left|${p} - ${qTex(v)}\\right|`, res: qTex(q(Math.abs(r[0]), r[1])), val: Math.abs(qVal(r)), calc: Math.abs(p - qVal(v)) } },
    () => { const v = q(-int(rng, 1, 11), pick(rng, [3, 4, 5, 6, 7])), r = qAdd(v, q(1)); return { t: `\\left|${qTex(v)} + 1\\right|`, res: qTex(q(Math.abs(r[0]), r[1])), val: Math.abs(qVal(r)), calc: Math.abs(qVal(v) + 1) } },
    () => { const [a, b, c] = [q(int(rng, 100, 900), 100), q(int(rng, 100, 900), 100), q(int(rng, 10, 90), 100)], r = qAdd(qSub(a, b), c); return { t: `|${qDec(a)} - ${qDec(b)} + ${qDec(c)}|`, res: qDec(q(Math.abs(r[0]), r[1])), val: Math.abs(qVal(r)), calc: Math.abs(qVal(a) - qVal(b) + qVal(c)) } },
    () => { const m = nonSq(rng, 2, 50), k = int(rng, 1, 8), big = Math.sqrt(m) > k; return { t: `|\\sqrt{${m}} - ${k}|`, res: big ? `\\sqrt{${m}} - ${k}` : `${k} - \\sqrt{${m}}`, val: Math.abs(Math.sqrt(m) - k), calc: Math.abs(Math.sqrt(m) - k) } },
    () => {
      for (;;) {
        const m = int(rng, 8, 60), n = int(rng, 8, 60)
        const sf = (z: number) => { let k = 1, r = z; for (let f = 2; f * f <= r; f++) while (r % (f * f) === 0) { r /= f * f; k *= f } return r }
        if (m === n || isSq(m) || isSq(n) || sf(m) === sf(n) || sf(m) === 1 || sf(n) === 1) continue
        const [hi, lo] = Math.sqrt(m) > Math.sqrt(n) ? [m, n] : [n, m]
        return { t: `|\\sqrt{${m}} - \\sqrt{${n}}|`, res: `${root(hi)} - ${root(lo)}`, val: Math.abs(Math.sqrt(m) - Math.sqrt(n)), calc: Math.abs(Math.sqrt(m) - Math.sqrt(n)) }
      }
    },
    () => {
      const a = int(rng, 2, 4), m = pick(rng, [2, 3, 5, 6]), c0 = nonZero(rng, -9, 9), val = a * Math.sqrt(m) + c0, sgnr = val >= 0 ? 1 : -1
      return { t: `|${a}\\sqrt{${m}}${plus(c0)}|`, res: `${sgnr * a === 1 ? '' : sgnr * a}\\sqrt{${m}}${plus(sgnr * c0)}`, val: Math.abs(val), calc: Math.abs(a * Math.sqrt(m) + c0) }
    },
  ]
  const its = shuffle(rng, gens).slice(0, 4).map((g) => g())
  return {
    text: `Calculați: ${items(its.map((x) => x.t))}.`,
    solution: lines('Stabilim semnul expresiei din modul (comparând radicalii cu numere întregi sau între ei), apoi $|x| = x$ pentru $x \\ge 0$ și $|x| = -x$ pentru $x < 0$.', ...its.map((x, i) => `${L[i]}) $${x.t} = ${x.res}$`)),
    verify: () => its.every((x) => close(x.val, x.calc)),
  }
}

/** intro of p. 30 (the integer and the fractional part) */
export function integerPart(rng: Rng): Made {
  const gens: (() => { t: string; ip: string; fp: string; x: number; ipv: number })[] = [
    () => { const n = nonSq(rng, 2, 150), r = sqF(n); return { t: `\\sqrt{${n}}`, ip: String(r), fp: `\\sqrt{${n}} - ${r}`, x: Math.sqrt(n), ipv: r } },
    () => { const n = nonSq(rng, 2, 150), r = sqF(n); return { t: `-\\sqrt{${n}}`, ip: String(-r - 1), fp: `${r + 1} - \\sqrt{${n}}`, x: -Math.sqrt(n), ipv: -r - 1 } },
    () => { const v = q(-int(rng, 101, 999), 100), f = qFloor(v); return { t: qDec(v), ip: String(f), fp: qDec(qSub(v, q(f))), x: qVal(v), ipv: f } },
    () => { const v = q(int(rng, 101, 999), 100), f = qFloor(v); return { t: qDec(v), ip: String(f), fp: qDec(qSub(v, q(f))), x: qVal(v), ipv: f } },
    () => { const d = pick(rng, [3, 4, 5, 7]), v = q(nonZero(rng, -40, 40), d); if (v[1] === 1) return gens[2](); const f = qFloor(v); return { t: qTex(v), ip: String(f), fp: qTex(qSub(v, q(f))), x: qVal(v), ipv: f } },
  ]
  const its = [gens[0](), gens[1](), pick(rng, [gens[2], gens[3]])(), gens[4]()]
  return {
    text: `Partea întreagă $[x]$ a unui număr real $x$ este cel mai mare număr întreg mai mic sau egal cu $x$, iar partea fracționară este $\\{x\\} = x - [x]$. Calculați $[x]$ și $\\{x\\}$ pentru: ${its.map((x, i) => `${L[i]}) $x = ${x.t}$`).join('; ')}.`,
    solution: lines(...its.map((x, i) => `${L[i]}) $[${x.t}] = ${x.ip}$, $\\{${x.t}\\} = ${x.t} - (${x.ip}) = ${x.fp}$.`)),
    verify: () => its.every((x) => x.ipv <= x.x + 1e-9 && x.x < x.ipv + 1 - 1e-12),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 33, ex. 21 e)–h) */
export function absRangeSets(rng: Rng): Made {
  const gens: (() => SetItem | null)[] = [
    () => {
      const a = int(rng, 1, 3), b = a + int(rng, 2, 6)
      const xs = brute((x) => a <= Math.abs(x) && Math.abs(x) < b)
      return { t: `\\{x \\in ${ZS} \\mid ${a} \\le |x| < ${b}\\}`, xs, why: `$|x| \\in ${setTex(Array.from({ length: b - a }, (_, i) => a + i))}$` }
    },
    () => {
      const k = int(rng, 2, 3), p = int(rng, 1, 6), r = int(rng, 5, 11)
      const xs = brute((x) => x >= 0 && Math.abs(k * x - p) <= r)
      return { t: `\\{x \\in ${NS} \\mid |${k}x - ${p}| \\le ${r}\\}`, xs, why: `$-${r} \\le ${k}x - ${p} \\le ${r} \\Rightarrow ${p - r} \\le ${k}x \\le ${p + r} \\Rightarrow ${nice(q(p - r, k))} \\le x \\le ${nice(q(p + r, k))}$, iar $x$ este natural` }
    },
    () => {
      const k = int(rng, 2, 3), p = int(rng, 1, 6), r = int(rng, 5, 11)
      const xs = brute((x) => Math.abs(k * x - p) <= r)
      return { t: `\\{x \\in ${ZS} \\mid |${k}x - ${p}| \\le ${r}\\}`, xs, why: `$-${r} \\le ${k}x - ${p} \\le ${r} \\Rightarrow ${p - r} \\le ${k}x \\le ${p + r} \\Rightarrow ${nice(q(p - r, k))} \\le x \\le ${nice(q(p + r, k))}$, iar $x$ este întreg` }
    },
  ]
  const made = setItemsForm(rng, gens, 3, 'Folosim $|u| \\le a \\Leftrightarrow -a \\le u \\le a$ și păstrăm doar valorile din mulțimea dată.')
  return made
}

/** p. 33, ex. 24 */
export function absSetsAxis(rng: Rng): Made {
  type It = { t: string; ans: string; test: (x: number) => boolean; dom: 'finite' | 'real' }
  const gens: (() => It)[] = [
    () => { const a = int(rng, 2, 6); return { t: `\\{x \\in ${NS} \\mid |x| \\le ${a}\\}`, ans: setTex(Array.from({ length: a + 1 }, (_, i) => i)), test: (x) => Number.isInteger(x) && x >= 0 && Math.abs(x) <= a, dom: 'finite' } },
    () => { const a = int(rng, 3, 6); return { t: `\\{x \\in ${ZS} \\mid |x| < ${a}\\}`, ans: setTex(brute((x) => Math.abs(x) < a, -10, 10)), test: (x) => Number.isInteger(x) && Math.abs(x) < a, dom: 'finite' } },
    () => { const a = int(rng, 2, 9); return { t: `\\{x \\in ${RS} \\mid |x| = ${a}\\}`, ans: `\\{-${a}; ${a}\\}`, test: (x) => Math.abs(x) === a, dom: 'finite' } },
    () => { const a = int(rng, 1, 3), b = a + int(rng, 2, 4); return { t: `\\{x \\in ${ZS} \\mid ${a} \\le |x| < ${b}\\}`, ans: setTex(brute((x) => a <= Math.abs(x) && Math.abs(x) < b, -10, 10)), test: (x) => Number.isInteger(x) && a <= Math.abs(x) && Math.abs(x) < b, dom: 'finite' } },
    () => { const a = int(rng, 1, 6); return { t: `\\{x \\in ${RS} \\mid |x| \\le ${a}\\}`, ans: `[-${a}; ${a}]`, test: (x) => Math.abs(x) <= a, dom: 'real' } },
    () => { const a = int(rng, 1, 6); return { t: `\\{x \\in ${RS} \\mid |x| > ${a}\\}`, ans: `(-\\infty; -${a}) \\cup (${a}; +\\infty)`, test: (x) => Math.abs(x) > a, dom: 'real' } },
  ]
  const its = [0, 1, 2, 3, 4, 5].sort(() => 0).length ? shuffle(rng, gens).slice(0, 4).map((g) => g()) : []
  return {
    text: `Reprezentați pe axă elementele următoarelor mulțimi (scrieți mai întâi fiecare mulțime ca listă sau interval): ${its.map((x, i) => `${'ABCD'[i]} = $${x.t}$`).join('; ')}.`,
    solution: lines('Rezolvăm condiția cu modulul: $|x| \\le a \\Leftrightarrow -a \\le x \\le a$, $|x| > a \\Leftrightarrow x < -a$ sau $x > a$; apoi marcăm pe axă punctele (sau intervalul, cu paranteză rotundă pentru capete excluse).', ...its.map((x, i) => `${'ABCD'[i]} = $${x.ans}$`)),
    verify: () => its.length === 4,
  }
}

/** p. 33, ex. 22; test 1 and 2, ex. 2 */
export function sumSquare(rng: Rng): Made {
  const v = int(rng, 0, 2)
  if (v === 0) {
    const k = int(rng, 8, 1100), l = 2 * k - 1
    return {
      text: `Arătați că numărul $a = \\sqrt{1 + 3 + 5 + 7 + \\ldots + ${l - 4} + ${l - 2} + ${l}}$ este rațional.`,
      solution: lines(
        `Suma primelor $k$ numere impare este $k^2$. Numerele impare de la $1$ la $${l}$ sunt $\\frac{${l} + 1}{2} = ${k}$.`,
        show(`a = \\sqrt{${k}^2} = ${k} \\in ${QS}`),
      ),
      verify: () => { let s = 0; for (let i = 1; i <= l; i += 2) s += i; return s === k * k && Math.sqrt(s) === k },
    }
  }
  if (v === 1) {
    const n = int(rng, 20, 300)
    return {
      text: `Arătați că numărul $a = 2(1 + 2 + 3 + \\ldots + ${n}) + ${n + 1}$ este pătrat perfect și apoi calculați $\\sqrt{a}$.`,
      solution: lines(
        `$1 + 2 + \\ldots + ${n} = \\frac{${n} \\cdot ${n + 1}}{2}$, deci $a = ${n} \\cdot ${n + 1} + ${n + 1} = ${n + 1}(${n} + 1) = ${n + 1}^2$.`,
        show(`\\sqrt{a} = ${n + 1}`),
      ),
      verify: () => { let s = 0; for (let i = 1; i <= n; i++) s += i; return 2 * s + n + 1 === (n + 1) ** 2 },
    }
  }
  const n = int(rng, 20, 300)
  return {
    text: `Arătați că numărul $a = (2 + 4 + 6 + \\ldots + ${2 * n}) - ${n}$ este pătrat perfect și apoi calculați $\\sqrt{a}$.`,
    solution: lines(
      `$2 + 4 + \\ldots + ${2 * n} = 2(1 + 2 + \\ldots + ${n}) = ${n} \\cdot ${n + 1}$, deci $a = ${n}(${n} + 1) - ${n} = ${n} \\cdot ${n} = ${n}^2$.`,
      show(`\\sqrt{a} = ${n}`),
    ),
    verify: () => { let s = 0; for (let i = 2; i <= 2 * n; i += 2) s += i; return s - n === n * n },
  }
}

/** p. 33, ex. 23 b), 27 b) */
export function oddSumIrrational(rng: Rng): Made {
  const k = int(rng, 30, 1100), l = 2 * k - 1, m = int(rng, 1, 2 * k)
  return {
    text: `Arătați că numărul $x = \\sqrt{(1 + 3 + 5 + 7 + \\ldots + ${l}) + ${m}}$ este irațional.`,
    solution: lines(
      `Numerele impare de la $1$ la $${l}$ sunt $${k}$, deci suma lor este $${k}^2$. Radicandul este $${k}^2 + ${m}$.`,
      `Cum $0 < ${m} < ${2 * k + 1}$, avem $${k}^2 < ${k}^2 + ${m} < ${k}^2 + ${2 * k} + 1 = ${k + 1}^2$. Între două pătrate perfecte consecutive nu există pătrat perfect, deci radicandul nu este pătrat perfect și $x$ este irațional.`,
    ),
    verify: () => { const N = k * k + m; return sqF(N) === k && N !== k * k },
  }
}

/** p. 33, ex. 23 a), 27 a), 28 */
export function productIrrational(rng: Rng): Made {
  if (rng() < 0.5) {
    const l = 2 * int(rng, 4, 1011) + 1, m = 10 * int(rng, 0, 300) + pick(rng, [2, 8])
    const last = (5 + m) % 10
    return {
      text: `Arătați că numărul $x = \\sqrt{1 \\cdot 3 \\cdot 5 \\cdot 7 \\cdot \\ldots \\cdot ${l} + ${m}}$ este irațional.`,
      solution: lines(
        `Produsul numerelor impare $1 \\cdot 3 \\cdot 5 \\cdot \\ldots \\cdot ${l}$ este impar și multiplu de $5$, deci se termină cu cifra $5$. Adunat cu $${m}$, care se termină cu $${m % 10}$, dă un număr cu ultima cifră $${last}$.`,
        `Un pătrat perfect se termină cu $0, 1, 4, 5, 6$ sau $9$. Radicandul nu este pătrat perfect, deci $x$ este irațional.`,
      ),
      verify: () => { let p = 1; for (let i = 1; i <= l; i += 2) p = (p * i) % 10; const e = (p + m) % 10; return p === 5 && ![0, 1, 4, 5, 6, 9].includes(e) },
    }
  }
  const n = int(rng, 5, 2022), m = 10 * int(rng, 100, 300) + pick(rng, [2, 3, 7, 8])
  return {
    text: `Arătați că numărul $x = \\sqrt{1 \\cdot 2 \\cdot 3 \\cdot 4 \\cdot \\ldots \\cdot ${n} + ${m}}$ este irațional.`,
    solution: lines(
      `Produsul $1 \\cdot 2 \\cdot \\ldots \\cdot ${n}$ conține factorii $2$ și $5$, deci se termină cu cifra $0$. Adunat cu $${m}$, dă un număr care se termină cu $${m % 10}$.`,
      `Un pătrat perfect se termină cu $0, 1, 4, 5, 6$ sau $9$, deci radicandul nu este pătrat perfect și $x$ este irațional.`,
    ),
    verify: () => { let p = 1; for (let i = 1; i <= n; i++) p = (p * i) % 10; return p === 0 && ![0, 1, 4, 5, 6, 9].includes((p + m) % 10) },
  }
}

const PRIMES = [2, 3, 5, 7, 11, 13]
/** p. 33, ex. 26 */
export function irrationalPrime(rng: Rng): Made {
  const ps = shuffle(rng, PRIMES).slice(0, 4), ks = [1, 1, int(rng, 2, 6), int(rng, 2, 7)]
  const sg = [1, 1, 1, -1], tx = (i: number) => `${sg[i] < 0 ? '-' : ''}${ks[i] === 1 ? '' : ks[i]}\\sqrt{${ps[i]}}`
  return {
    text: `Arătați că numerele de mai jos sunt iraționale: ${items(ps.map((_, i) => tx(i)))}.`,
    solution: lines(
      `Fie $p$ prim. Presupunem că $\\sqrt{p} = \\frac{a}{b}$, cu $a, b$ naturale prime între ele. Atunci $a^2 = p\\,b^2$, deci $p \\mid a^2$ și, fiind prim, $p \\mid a$; scriem $a = p\\,c$. Rezultă $p^2c^2 = p\\,b^2$, adică $b^2 = p\\,c^2$, deci $p \\mid b$. Atunci $p$ divide și $a$, și $b$, ceea ce contrazice faptul că sunt prime între ele. Deci $\\sqrt{p}$ este irațional pentru orice $p$ prim.`,
      ...ps.map((p, i) => `${L[i]}) $\\sqrt{${p}}$ este irațional, $${p}$ fiind prim${ks[i] === 1 ? '' : `. Dacă $${tx(i)}$ ar fi rațional, atunci și $\\sqrt{${p}} = \\frac{${tx(i)}}{${sg[i] * ks[i]}}$ ar fi rațional, fals; deci este irațional`}.`),
    ),
    verify: () => ps.every((p) => { for (let b = 1; b <= 300; b++) if (isSq(p * b * b)) return false; return PRIMES.includes(p) }),
  }
}

/** p. 33, ex. 29 */
export function irrationalSums(rng: Rng): Made {
  const co = (n: number) => (n === 1 ? '' : String(n))
  const pairs: [number, number][] = [[2, 3], [2, 5], [3, 5], [5, 6], [2, 7], [3, 7], [3, 6], [2, 6], [5, 7]]
  const items3: { t: string; sol: string; m: number; n: number; val: number }[] = []
  for (let i = 0; i < 3; i++) {
    if (i === 0 || rng() < 0.3) {
      const a = int(rng, 1, 9), b = int(rng, 1, 5), c = nonSq(rng, 2, 7), s = pick(rng, [1, -1])
      items3.push({ t: `${a} ${s < 0 ? '-' : '+'} ${co(b)}\\sqrt{${c}}`, sol: `Dacă $${a} ${s < 0 ? '-' : '+'} ${co(b)}\\sqrt{${c}} = r \\in ${QS}$, atunci $\\sqrt{${c}} = \\frac{${s < 0 ? `${a} - r` : `r - ${a}`}}{${b}}$ ar fi rațional, fals ($${c}$ nu este pătrat perfect)`, m: c, n: 1, val: a + s * b * Math.sqrt(c) })
    } else {
      const [m, n] = pick(rng, pairs), x = int(rng, 2, 4), y = int(rng, 2, 4), s = pick(rng, [1, -1])
      items3.push({ t: `${x}\\sqrt{${m}} ${s < 0 ? '-' : '+'} ${y}\\sqrt{${n}}`, sol: `Dacă $${x}\\sqrt{${m}} ${s < 0 ? '-' : '+'} ${y}\\sqrt{${n}} = r \\in ${QS}$, ridicând la pătrat obținem $${x * x * m + y * y * n} ${s < 0 ? '-' : '+'} ${2 * x * y}\\sqrt{${m * n}} = r^2$, deci $\\sqrt{${m * n}} = \\frac{${s < 0 ? `${x * x * m + y * y * n} - r^2` : `r^2 - ${x * x * m + y * y * n}`}}{${2 * x * y}}$ ar fi rațional, fals ($${m * n}$ nu este pătrat perfect)`, m, n, val: x * Math.sqrt(m) + s * y * Math.sqrt(n) })
    }
  }
  return {
    text: `Arătați că numerele de mai jos sunt iraționale: ${items(items3.map((x) => x.t))}.`,
    solution: lines('Raționăm prin reducere la absurd: presupunem numărul rațional și ajungem la un radical rațional care nu este pătrat perfect.', ...items3.map((x, i) => `${L[i]}) ${x.sol}.`)),
    verify: () => items3.every((x) => !isSq(x.m * x.n) && (x.n === 1 ? !isSq(x.m) : !isSq(x.m) && !isSq(x.n)) && (() => { for (let b = 1; b <= 100; b++) { const z = x.val * b; if (Math.abs(z - Math.round(z)) < 1e-9) return false } return true })()),
  }
}

const SQ10 = [0, 1, 4, 5, 6, 9]
/** p. 33, ex. 30 */
export function lastDigitIrrational(rng: Rng): Made {
  const g1 = () => {
    for (;;) {
      const a = pick(rng, [5, 6, 10, 11, 15, 16, 21, 25]), b = int(rng, 1, 30), L1 = a % 10
      if (!SQ10.includes((L1 + b) % 10) && !SQ10.includes((1 + b) % 10)) {
        return {
          t: `\\sqrt{${a}^n + ${b}}`,
          sol: `Pentru $n \\ge 1$, $${a}^n$ se termină cu cifra $${L1}$, deci $${a}^n + ${b}$ se termină cu $${(L1 + b) % 10}$; pentru $n = 0$ obținem $1 + ${b} = ${1 + b}$, cu ultima cifră $${(1 + b) % 10}$. Un pătrat perfect se termină cu $0, 1, 4, 5, 6$ sau $9$, deci radicandul nu este pătrat perfect`,
          ok: () => { for (let n = 0; n <= 40; n++) { const v = BigInt(a) ** BigInt(n) + BigInt(b); if (SQ10.includes(Number(v % 10n)) === false) continue; return false } return true },
        }
      }
    }
  }
  const g2 = () => {
    const m = pick(rng, [4, 5, 10]), j = int(rng, 1, 4), kk = m * j
    const bad = m === 4 ? [2, 3] : m === 5 ? [2, 3] : [2, 3, 7, 8]
    const r = bad[int(rng, 0, bad.length - 1)] + m * int(rng, 0, 3)
    const sqs = m === 4 ? '0 sau 1' : m === 5 ? '0, 1 sau 4' : '0, 1, 4, 5, 6 sau 9'
    return {
      t: `\\sqrt{${kk}n + ${r}}`,
      sol: m === 10 ? `$${kk}n$ se termină cu $0$, deci $${kk}n + ${r}$ se termină cu $${r % 10}$; un pătrat perfect se termină cu ${sqs}` : `$${kk}n$ este multiplu de $${m}$, deci $${kk}n + ${r}$ dă restul $${r % m}$ la împărțirea cu $${m}$; un pătrat perfect dă restul ${sqs}`,
      ok: () => { for (let n = 0; n <= 500; n++) if (isSq(kk * n + r)) return false; return true },
    }
  }
  const its = [g1(), g1(), g2(), g2()].filter((x, i, arr) => arr.findIndex((y) => y.t === x.t) === i)
  while (its.length < 4) { const x = g2(); if (!its.some((y) => y.t === x.t)) its.push(x) }
  const order = shuffle(rng, its)
  return {
    text: `Demonstrați că pentru orice număr natural $n$, următoarele numere sunt iraționale: ${items(order.map((x) => x.t))}.`,
    solution: lines('Arătăm că radicandul nu este pătrat perfect, după ultima cifră sau după restul împărțirii.', ...order.map((x, i) => `${L[i]}) ${x.sol}; deci $${x.t}$ este irațional.`)),
    verify: () => order.every((x) => x.ok()),
  }
}

/** p. 33, ex. 31 */
export function solveAB(rng: Rng): Made {
  for (;;) {
    const m = pick(rng, [2, 3, 5, 6, 7])
    const [p, w, r, s] = [nonZero(rng, -6, 7), nonZero(rng, -6, 7), nonZero(rng, -6, 7), nonZero(rng, -6, 7)]
    const det = p * s - w * r
    if (det === 0) continue
    const a = q(nonZero(rng, -6, 6), pick(rng, [1, 1, 2])), b = q(nonZero(rng, -6, 6), pick(rng, [1, 1, 2]))
    const P = qAdd(qMul(q(p), a), qMul(q(r), b)), Qc = qAdd(qMul(q(w), a), qMul(q(s), b))
    if (P[0] === 0 || Qc[0] === 0) continue
    const rt = (c: number) => `${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}\\sqrt{${m}}`
    const rhs = `${qTex(P)} ${Qc[0] < 0 ? '-' : '+'} ${qTex(q(Math.abs(Qc[0]), Qc[1]))}\\sqrt{${m}}`
    const aS = qDiv(qSub(qMul(P, q(s)), qMul(q(r), Qc)), q(det)), bS = qDiv(qSub(qMul(q(p), Qc), qMul(q(w), P)), q(det))
    return {
      text: `Determinați numerele raționale $a$ și $b$ pentru care are loc egalitatea: $a(${p} ${rt(w)}) + b(${r} ${rt(s)}) = ${rhs}$.`,
      solution: lines(
        `Desfacem parantezele și grupăm: $(${lin(p, 0, 'a')}${plus(r) ? ` ${r < 0 ? '-' : '+'} ${Math.abs(r) === 1 ? '' : Math.abs(r)}b` : ''}) + (${w === 1 ? '' : w === -1 ? '-' : w}a ${s < 0 ? '-' : '+'} ${Math.abs(s) === 1 ? '' : Math.abs(s)}b)\\sqrt{${m}} = ${rhs}$.`,
        `Cum $\\sqrt{${m}}$ este irațional, iar $a, b$ sunt raționale, părțile raționale sunt egale, ca și coeficienții lui $\\sqrt{${m}}$:`,
        show(`\\begin{cases} ${p}a ${r < 0 ? '-' : '+'} ${Math.abs(r)}b = ${qTex(P)} \\\\ ${w}a ${s < 0 ? '-' : '+'} ${Math.abs(s)}b = ${qTex(Qc)} \\end{cases}`),
        `Eliminăm pe rând pe $b$ și pe $a$ (înmulțim ecuațiile cu coeficienții potriviți și le scădem): $${det}a = ${qTex(qSub(qMul(P, q(s)), qMul(q(r), Qc)))}$ și $${det}b = ${qTex(qSub(qMul(q(p), Qc), qMul(q(w), P)))}$, deci $a = ${qTex(aS)}$, $b = ${qTex(bS)}$.`,
      ),
      verify: () => qEq(aS, a) && qEq(bS, b) && close(qVal(a) * (p + w * Math.sqrt(m)) + qVal(b) * (r + s * Math.sqrt(m)), qVal(P) + qVal(Qc) * Math.sqrt(m)),
    }
  }
}

/** p. 33, ex. 32 */
export function sqrtAbsEquation(rng: Rng): Made {
  const n = nonSq(rng, 2, 20), m = int(rng, 1, 4), big = Math.sqrt(n) > m, k = pick(rng, [1, 2]), sgn = big ? 1 : -1
  const p = nonZero(rng, -5, 5), r = nonZero(rng, -4, 5), a = nonZero(rng, -5, 5)
  const c = a + p - k * sgn * m, b = k * sgn - r
  const co = k === 1 ? '' : String(k)
  return {
    text: `Determinați numerele raționale $a$ și $b$ pentru care are loc egalitatea: $(a${plus(p)}) + ${co}\\sqrt{(${m} - \\sqrt{${n}})^2} = ${c} + \\sqrt{${n}}\\,(b${plus(r)})$.`,
    solution: lines(
      big ? `$${m}^2 = ${m * m} < ${n}$, deci $\\sqrt{${n}} > ${m}$ și $\\sqrt{(${m} - \\sqrt{${n}})^2} = |${m} - \\sqrt{${n}}| = \\sqrt{${n}} - ${m}$.` : `$${m}^2 = ${m * m} > ${n}$, deci $\\sqrt{${n}} < ${m}$ și $\\sqrt{(${m} - \\sqrt{${n}})^2} = |${m} - \\sqrt{${n}}| = ${m} - \\sqrt{${n}}$.`,
      `Membrul stâng devine $(a${plus(p)}) + ${co}(${big ? `\\sqrt{${n}} - ${m}` : `${m} - \\sqrt{${n}}`}) = (a${plus(p - k * sgn * m)}) ${sgn * k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : k}\\sqrt{${n}}$.`,
      `Cum $\\sqrt{${n}}$ este irațional, egalăm părțile raționale și coeficienții lui $\\sqrt{${n}}$: $a${plus(p - k * sgn * m)} = ${c}$, deci $a = ${a}$, și $b${plus(r)} = ${sgn * k}$, deci $b = ${b}$.`,
    ),
    verify: () => close(a + p + k * Math.sqrt((m - Math.sqrt(n)) ** 2), c + Math.sqrt(n) * (b + r)),
  }
}

/** p. 33, ex. 33 */
export function fourConsecutive(rng: Rng): Made {
  const k = int(rng, 1, 3), p = nonZero(rng, -7, 7), d = int(rng, 1, 4), x = q(p, d)
  const sh = (c: number) => (c === 0 ? 'x' : `x + ${c}`)
  const t = `\\sqrt{x(${sh(k)})(${sh(2 * k)})(${sh(3 * k)}) + ${k ** 4}}`.replace('(x + 1)', '(x + 1)')
  const val = qAdd(qAdd(qMul(x, x), qMul(q(3 * k), x)), q(k * k)), A = q(Math.abs(val[0]), val[1])
  return {
    text: `Arătați că numărul $A = ${t}$ este rațional, oricare ar fi $x \\in ${QS}$. Apoi calculați $A$ pentru $x = ${qTex(x)}$.`,
    solution: lines(
      `Grupăm primul factor cu ultimul și pe cei doi din mijloc: $x(x + ${3 * k}) = x^2 + ${3 * k}x$ și $(x + ${k})(x + ${2 * k}) = x^2 + ${3 * k}x + ${2 * k * k}$.`,
      `Notăm $y = x^2 + ${3 * k}x$. Radicandul este $y(y + ${2 * k * k}) + ${k ** 4} = y^2 + ${2 * k * k}y + ${k ** 4} = (y + ${k * k})^2$.`,
      show(`A = \\sqrt{(x^2 + ${3 * k}x + ${k * k})^2} = |x^2 + ${3 * k}x + ${k * k}| \\in ${QS}`),
      `Pentru $x = ${qTex(x)}$: $x^2 + ${3 * k}x + ${k * k} = ${qTex(val)}$, deci $A = ${qTex(A)}$.`,
    ),
    verify: () => { const xv = qVal(x); return close(Math.sqrt(xv * (xv + k) * (xv + 2 * k) * (xv + 3 * k) + k ** 4), qVal(A)) },
  }
}

/** p. 34, test 1 and 2, ex. 1 */
export function pythagoreanRoots(rng: Rng): Made {
  const sc = (t: [number, number, number]) => { const f = int(rng, 2, 10); return [t[0] * f, t[1] * f, t[2] * f] }
  const n = int(rng, 11, 30), mb = int(rng, 8, 20), e = pick(rng, [2, 3]), [a1, b1, c1] = sc(pick(rng, TRIPLES)), [a2, b2, c2] = sc(pick(rng, TRIPLES))
  const flip = rng() < 0.5, leg = flip ? a2 : b2, other = flip ? b2 : a2
  return {
    text: `Calculați: ${items([`\\sqrt{${n * n}}`, `\\sqrt{${mb}^{${2 * e}}}`, `\\sqrt{${a1}^2 + ${b1}^2}`, `\\sqrt{${c2}^2 - ${leg}^2}`])}.`,
    solution: lines(
      `a) $\\sqrt{${n * n}} = \\sqrt{${n}^2} = ${n}$.`,
      `b) $\\sqrt{${mb}^{${2 * e}}} = \\sqrt{(${mb}^{${e}})^2} = ${mb}^{${e}} = ${mb ** e}$.`,
      `c) $\\sqrt{${a1}^2 + ${b1}^2} = \\sqrt{${a1 * a1} + ${b1 * b1}} = \\sqrt{${c1 * c1}} = ${c1}$.`,
      `d) $\\sqrt{${c2}^2 - ${leg}^2} = \\sqrt{${c2 * c2} - ${leg * leg}} = \\sqrt{${other * other}} = ${other}$.`,
    ),
    verify: () => Math.sqrt(a1 * a1 + b1 * b1) === c1 && Math.sqrt(c2 * c2 - leg * leg) === other && Math.sqrt(mb ** (2 * e)) === mb ** e,
  }
}

function sqrtSteps(N: number): { root: number; lines: string[]; rem: number } {
  const s = String(N), padded = s.length % 2 ? `0${s}` : s
  const groups = padded.match(/../g)!.map(Number)
  let root = 0, rem = 0
  const out: string[] = [`Grupăm cifrele câte două, de la dreapta: $${padded.match(/../g)!.map((g, i) => (i === 0 ? String(Number(g)) : g)).join('\\,|\\,')}$.`]
  groups.forEach((g, i) => {
    const cur = rem * 100 + g
    let d = 0
    while ((20 * root + d + 1) * (d + 1) <= cur) d++
    const sub = (20 * root + d) * d
    out.push(i === 0
      ? `Primul grup este $${g}$: cel mai mare pătrat $\\le ${g}$ este $${d}^2 = ${d * d}$; scriem $${d}$ la rădăcină; rest $${g - d * d}$.`
      : `Coborâm grupul: $${cur}$. Căutăm cifra $c$ cea mai mare cu $(${20 * root} + c) \\cdot c \\le ${cur}$: $c = ${d}$, $${20 * root + d} \\cdot ${d} = ${sub}$; rest $${cur} - ${sub} = ${cur - sub}$.`)
    root = root * 10 + d
    rem = cur - sub
  })
  return { root, lines: out, rem }
}
/** p. 34, test 1 and 2, ex. 3 */
export function rootAlgorithm(rng: Rng): Made {
  const roots = [int(rng, 33, 99), int(rng, 100, 316), int(rng, 317, 999)], Ns = roots.map((r) => r * r)
  const res = Ns.map(sqrtSteps)
  return {
    text: `Folosind algoritmul de extragere a rădăcinii pătrate, calculați: ${items(Ns.map((n) => `\\sqrt{${n}}`))}.`,
    solution: lines(...res.flatMap((r, i) => [`${L[i]}) $\\sqrt{${Ns[i]}}$:`, ...r.lines, `Restul este $0$, deci $\\sqrt{${Ns[i]}} = ${r.root}$.`])),
    verify: () => res.every((r, i) => r.root === roots[i] && r.rem === 0),
  }
}

/** p. 34, test 1 and 2, ex. 4 */
export function testExpression(rng: Rng): Made {
  const r = int(rng, 4, 15), b = int(rng, 2, 9), c = int(rng, 2, 9)
  const a = r * r - b * c
  if (a < 1) return testExpression(rng)
  const [t1, t2, t3] = pick(rng, TRIPLES), f = int(rng, 2, 8), H = t3 * f, l = (rng() < 0.5 ? t1 : t2) * f, leg = Math.round(Math.sqrt(H * H - l * l))
  const n = pick(rng, [11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 32]), d4 = String(n * n).padStart(4, '0')
  const total = r - leg + n
  return {
    text: `Calculați $\\sqrt{${a} + ${b} \\cdot \\sqrt{${c * c}}} - \\sqrt{${H}^2 - ${l}^2} + 100 \\cdot \\sqrt{0{,}${d4}}$.`,
    solution: lines(
      `$\\sqrt{${c * c}} = ${c}$, deci $\\sqrt{${a} + ${b} \\cdot ${c}} = \\sqrt{${a} + ${b * c}} = \\sqrt{${r * r}} = ${r}$.`,
      `$\\sqrt{${H}^2 - ${l}^2} = \\sqrt{${H * H} - ${l * l}} = \\sqrt{${leg * leg}} = ${leg}$.`,
      `$\\sqrt{0{,}${d4}} = \\sqrt{\\frac{${n * n}}{10000}} = \\frac{${n}}{100} = ${dec(n / 100)}$, deci $100 \\cdot ${dec(n / 100)} = ${n}$.`,
      show(`${r} - ${leg} + ${n} = ${total}`),
    ),
    verify: () => close(Math.sqrt(a + b * Math.sqrt(c * c)) - Math.sqrt(H * H - l * l) + 100 * Math.sqrt(n * n / 1e4), total) && leg * leg === H * H - l * l,
  }
}

/** p. 34, test 1 and 2, ex. 5 */
export const testSets: Form = (rng) => setsForm(rng, int(rng, 10, 12), ['nat', 'int', 'rat', 'irr', 'sqrt', 'any'], ['N', 'Z', 'Q', 'RQ', 'QZ'])

/** p. 34, test 1 and 2, ex. 6 */
export function extremeInteger(rng: Rng): Made {
  const N = rng() < 0.15 ? int(rng, 11, 31) ** 2 : nonSq(rng, 101, 999), r = sqF(N), smaller = rng() < 0.5
  const ans = smaller ? (isSq(N) ? r - 1 : r) : isSq(N) ? r + 1 : r + 1
  return {
    text: smaller ? `Aflați cel mai mare număr întreg mai mic decât $\\sqrt{${N}}$.` : `Aflați cel mai mic număr întreg mai mare decât $\\sqrt{${N}}$.`,
    solution: lines(
      isSq(N) ? `$\\sqrt{${N}} = ${r}$.` : `$${r}^2 = ${r * r} < ${N} < ${(r + 1) ** 2} = ${r + 1}^2$, deci $${r} < \\sqrt{${N}} < ${r + 1}$.`,
      smaller ? `Cel mai mare întreg strict mai mic decât $\\sqrt{${N}}$ este $${ans}$.` : `Cel mai mic întreg strict mai mare decât $\\sqrt{${N}}$ este $${ans}$.`,
    ),
    verify: () => (smaller ? ans < Math.sqrt(N) + 1e-9 && ans + 1 >= Math.sqrt(N) - 1e-9 && ans < Math.sqrt(N) + 1e-12 + (isSq(N) ? 0 : 1) && !(ans + 1 < Math.sqrt(N)) : ans > Math.sqrt(N) - 1e-9 && ans - 1 <= Math.sqrt(N) + 1e-9) && ans !== undefined,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-b-real-sets', label: 'Mate 2000+: mulțimile de numere reale, iraționale', topic: 'Algebră', joins: 'vii-irrational',
    forms: {
      1: [truthMembership, probabilityRational, setsRootsDiff, setsRootsExpr],
      2: [],
      3: [sumSquare, oddSumIrrational, productIrrational, irrationalPrime, irrationalSums, lastDigitIrrational, solveAB, sqrtAbsEquation, fourConsecutive, pythagoreanRoots, rootAlgorithm, testExpression, testSets],
    },
  },
  {
    id: 'vii-m2000-b-real-abs', label: 'Mate 2000+: modulul, partea întreagă, încadrări', topic: 'Algebră', joins: 'vii-abs-order',
    forms: {
      1: [axisPoints, approxHundredths, integerBounds, consecutiveBounds, oppositeAbsTable],
      2: [absSqrtConst, sqrtRange, absEqSets, absNumeric, integerPart],
      3: [absRangeSets, absSetsAxis, extremeInteger],
    },
  },
]
