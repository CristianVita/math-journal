// Grade VII algebra after the workbook "cu puișorul", photographed by the user on 6 December 2026
// (`clasa7\Culegerea cu puisorul\Algebra\2 Multimea numerelor reale (p. 14-38)`): lesson 2.4, the absolute value,
// comparing and ordering real numbers (pp. 19–21). Levels by the stars of the book (* = 1, ** = 2, *** = 3).
// One new kind, `vii-abs-order`. Each form names its page and exercise. Left out: p. 20 ex. 15 (one line, the same as
// ex. 7) and the evaluation tests of p. 22.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { int, nonZero, pick, poly, shuffle, type Rng } from './tex'
import { q, qDec, qSub, qTex, qVal, type Q } from './ratUtil'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const show = (t: string) => `$$${t}$$`
const L = 'abcdefghij'
const items = (xs: string[]) => xs.map((t, i) => `${L[i]}) $${t}$`).join('; ')
const isqrt = (n: number) => Math.floor(Math.sqrt(n) + 1e-9)
const isSquare = (n: number) => n >= 0 && isqrt(n) ** 2 === n
const NS = '\\mathbb{N}', ZS = '\\mathbb{Z}', RS = '\\mathbb{R}'
const setTex = (xs: (string | number)[]) => (xs.length ? `\\{${xs.join('; ')}\\}` : '\\varnothing')
const finite = (a: Q) => {
  let d = q(a[0], a[1])[1]
  while (d % 2 === 0) d /= 2
  while (d % 5 === 0) d /= 5
  return d === 1
}
const nice = (a: Q) => (finite(a) ? qDec(a) : qTex(a))
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9
const nonSquare = (rng: Rng, lo: number, hi: number) => {
  for (;;) {
    const n = int(rng, lo, hi)
    if (!isSquare(n)) return n
  }
}
/** a sum with its sign in front of every term after the first */
const sgn = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`)

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 19, ex. 1 */
export function describeNumber(rng: Rng): Made {
  const a = int(rng, 5, 40), b = int(rng, 2, 30), c = int(rng, 10, 60), d = int(rng, 7, 99)
  const k = int(rng, 3, 9), e = int(rng, 2, 12), m = int(rng, 2, 9), f = m * int(rng, 11, 60)
  return {
    text: `Scrieți: a) numărul cu ${a} mai mare decât opusul numărului ${b}; b) numărul cu ${c} mai mic decât inversul numărului $\\frac{1}{${d}}$; c) numărul de ${k} ori mai mare decât $-${e}$; d) numărul de ${m} ori mai mic decât opusul numărului ${f}.`,
    solution: lines(
      `a) Opusul lui ${b} este $-${b}$: $-${b} + ${a} = ${a - b}$.`,
      `b) Inversul lui $\\frac{1}{${d}}$ este ${d}: $${d} - ${c} = ${d - c}$.`,
      `c) $${k} \\cdot (-${e}) = ${-k * e}$.`,
      `d) Opusul lui ${f} este $-${f}$: $-${f} : ${m} = ${-f / m}$.`,
    ),
    verify: () => -b + a === a - b && close(1 / (1 / d) - c, d - c) && Number.isInteger(f / m),
  }
}

type Item = { t: string; s: string; v: number }
const ABS_ITEMS: ((rng: Rng) => Item)[] = [
  (rng) => {
    const c = int(rng, 2, 6), s = c * int(rng, 2, 6), a = int(rng, 1, s - 1), b = s - a
    return { t: `\\left(|-${a}| + |${b}|\\right) : |-${c}|`, s: `(${a} + ${b}) : ${c} = ${s} : ${c} = ${s / c}`, v: (Math.abs(-a) + Math.abs(b)) / Math.abs(-c) }
  },
  (rng) => {
    const a = int(rng, 2, 12), b = (a + int(rng, 1, 11)) % 13, c = int(rng, 2, 9), d = int(rng, 2, 5), w = Math.abs(b - a)
    return { t: `|-${a} + ${b}| \\cdot |-${c}| - |-${d}|^2`, s: `|${b - a}| \\cdot ${c} - ${d}^2 = ${w} \\cdot ${c} - ${d * d} = ${w * c - d * d}`, v: Math.abs(-a + b) * Math.abs(-c) - Math.abs(-d) ** 2 }
  },
  (rng) => {
    const a = int(rng, 1, 3), b = int(rng, 1, 9), c = int(rng, 1, 9), w = Math.abs(c - b), base = a * a + w
    return { t: `\\left(|-${a}|^2 + |-${b} + ${c}|\\right)^2`, s: `(${a}^2 + |${c - b}|)^2 = (${a * a} + ${w})^2 = ${base}^2 = ${base * base}`, v: (Math.abs(-a) ** 2 + Math.abs(-b + c)) ** 2 }
  },
  (rng) => {
    for (;;) {
      const k = int(rng, 2, 9), w = int(rng, 1, 6), r = int(rng, 1, 9), s = int(rng, 1, 9), t = int(rng, 1, 4), u = int(rng, 1, 6)
      const num = w + r, den = Math.abs(-s + t * u)
      if (den < 2 || num % den) continue
      return {
        t: `\\left|-${k * w} : ${k} + (-${r})\\right| : |-${s} - ${t} \\cdot (-${u})|`,
        s: `|-${w} - ${r}| : |-${s} + ${t * u}| = ${num} : ${den} = ${num / den}`,
        v: Math.abs((-k * w) / k + -r) / Math.abs(-s - t * -u),
      }
    }
  },
  (rng) => {
    const a = int(rng, 1, 15), b = int(rng, 2, 4), c = int(rng, 1, 5), e = int(rng, 2, 5), g = int(rng, 1, 9), inner = a + b * c, tot = inner - g
    return {
      t: `\\left| |-${a} + ${b} \\cdot (-${c})| + (-${e * g}) : ${e} \\right|`,
      s: `\\left| |${-inner}| + (-${g}) \\right| = |${inner} - ${g}| = |${tot}| = ${Math.abs(tot)}`,
      v: Math.abs(Math.abs(-a + b * -c) + -(e * g) / e),
    }
  },
]
/** p. 19, ex. 2 a)–f) */
export function absCalc(rng: Rng): Made {
  const its = shuffle(rng, [...ABS_ITEMS]).slice(0, 3).map((f) => f(rng))
  return {
    text: `Calculați: ${items(its.map((x) => x.t))}.`,
    solution: lines('Modulul unui număr este numărul fără semn: $|-a| = |a| = a$ pentru $a \\ge 0$.', ...its.map((x, i) => `${L[i]}) $${x.t} = ${x.s}$`)),
    verify: () => its.every((x) => Number.isInteger(x.v) && x.s.endsWith(`= ${x.v}`)),
  }
}

/** p. 19, ex. 2 g), h) */
export function absNested(rng: Rng): Made {
  let g: Item
  for (;;) {
    const b = int(rng, 2, 6), qq = int(rng, 1, 5), a = b * qq, c = int(rng, 1, 6), d = int(rng, 2, 6), e = int(rng, 2, 3), f = int(rng, 1, 9)
    const total = (qq + c) * d - e * e * f
    if (total === 0) continue
    g = {
      t: `\\left| \\left| |-${a}| : (-${b}) + (-${c}) \\right| \\cdot |-${d}| + (-${e})^2 \\cdot (-${f}) \\right|`,
      s: `\\left| |${-qq - c}| \\cdot ${d} + ${e * e} \\cdot (-${f}) \\right| = |${(qq + c) * d} - ${e * e * f}| = |${total}| = ${Math.abs(total)}`,
      v: Math.abs(Math.abs(Math.abs(-a) / -b + -c) * Math.abs(-d) + (-e) ** 2 * -f),
    }
    break
  }
  const b = int(rng, 2, 4), k = int(rng, 1, 6), a = b * b * k, c = int(rng, 1, 9), d = int(rng, 1, 5), e = int(rng, 2, 4), m = int(rng, 2, 15)
  const h: Item = {
    t: `\\left| ${a} : (-${b})^2 + |-${c}| + |-${d}| \\cdot ${e} \\right| : |-${m}^0|`,
    s: `|${a} : ${b * b} + ${c} + ${d} \\cdot ${e}| : |-1| = |${k} + ${c} + ${d * e}| : 1 = ${k + c + d * e}`,
    v: Math.abs(a / (-b) ** 2 + Math.abs(-c) + Math.abs(-d) * e) / Math.abs(-(m ** 0)),
  }
  const its = [g, h]
  return {
    text: `Calculați: ${items(its.map((x) => x.t))}.`,
    solution: lines('Calculăm din interior spre exterior; $-a^0 = -1$, deoarece puterea se face înaintea semnului.', ...its.map((x, i) => `${L[i]}) $${x.t} = ${x.s}$`)),
    verify: () => its.every((x) => Number.isInteger(x.v) && x.s.endsWith(`= ${x.v}`)),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** s·k·√m; m = 1 for an integer */
type Rad = { k: number; m: number; s: number }
const SF = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15]
const radAbs = (r: Rad) => (r.m === 1 ? String(r.k) : `${r.k === 1 ? '' : r.k}\\sqrt{${r.m}}`)
const radTex = (r: Rad) => `${r.s < 0 ? '-' : ''}${radAbs(r)}`
const radVal = (r: Rad) => r.s * r.k * Math.sqrt(r.m)
const radSq = (r: Rad) => r.k * r.k * r.m
const sqTex = (r: Rad) => (r.m === 1 ? `${radAbs(r)}^2` : `(${radAbs(r)})^2`)

type Pair = { a: string; b: string; rel: string; why: string; ok: () => boolean }
function radPair(A: Rad, B: Rad): Pair {
  const a2 = radSq(A), b2 = radSq(B), small = a2 < b2 ? '<' : '>'
  const rel = (a2 < b2) === A.s > 0 ? '<' : '>'
  const pos = `$${sqTex(A)} = ${a2}$ și $${sqTex(B)} = ${b2}$`
  const why = A.s > 0
    ? `${pos}; cum $${a2} ${small} ${b2}$, avem $${radTex(A)} ${rel} ${radTex(B)}$.`
    : `comparăm opusele: ${pos}, deci $${radAbs(A)} ${small} ${radAbs(B)}$; la numere negative ordinea se schimbă: $${radTex(A)} ${rel} ${radTex(B)}$.`
  return { a: radTex(A), b: radTex(B), rel, why, ok: () => (radVal(A) < radVal(B)) === (rel === '<') }
}

/** p. 19, ex. 3 */
export function compareReals(rng: Rng): Made {
  const s1 = pick(rng, [1, -1]), s2 = pick(rng, [1, -1]), s3 = pick(rng, [1, -1])
  // k√m against an integer
  const k = int(rng, 2, 7), m = pick(rng, SF), n = isqrt(k * k * m) + pick(rng, [0, 1])
  const p1 = rng() < 0.5 ? radPair({ k, m, s: s1 }, { k: n, m: 1, s: s1 }) : radPair({ k: n, m: 1, s: s1 }, { k, m, s: s1 })
  // a√m against b√n
  let p2: Pair
  for (;;) {
    const a = int(rng, 2, 9), b = int(rng, 2, 9), u = pick(rng, SF), v = pick(rng, SF)
    if (u === v || a * a * u === b * b * v || Math.abs(a * a * u - b * b * v) > 40) continue
    p2 = radPair({ k: a, m: u, s: s2 }, { k: b, m: v, s: s2 })
    break
  }
  // an integer against √N
  const N = nonSquare(rng, 10, 99), r = isqrt(N) + pick(rng, [0, 1])
  const p4 = radPair({ k: r, m: 1, s: 1 }, { k: 1, m: N, s: 1 })
  // two fractions
  let p3: Pair
  for (;;) {
    const d1 = int(rng, 3, 9), d2 = int(rng, 3, 9), n1 = int(rng, d1 + 1, 4 * d1), n2 = int(rng, d2 + 1, 4 * d2)
    const [x1, x2] = [q(n1, d1), q(n2, d2)]
    if (d1 === d2 || x1[1] !== d1 || x2[1] !== d2 || n1 * d2 === n2 * d1 || Math.abs(n1 / d1 - n2 / d2) > 0.5) continue
    const small = n1 * d2 < n2 * d1 ? '<' : '>', rel = (n1 * d2 < n2 * d1) === s3 > 0 ? '<' : '>'
    const [ta, tb] = [`${s3 < 0 ? '-' : ''}\\frac{${n1}}{${d1}}`, `${s3 < 0 ? '-' : ''}\\frac{${n2}}{${d2}}`]
    const common = `$\\frac{${n1}}{${d1}} = \\frac{${n1 * d2}}{${d1 * d2}}$ și $\\frac{${n2}}{${d2}} = \\frac{${n2 * d1}}{${d1 * d2}}$`
    p3 = {
      a: ta, b: tb, rel,
      why: s3 > 0 ? `${common}, deci $${ta} ${rel} ${tb}$.` : `${common}, deci $\\frac{${n1}}{${d1}} ${small} \\frac{${n2}}{${d2}}$; la numere negative ordinea se schimbă: $${ta} ${rel} ${tb}$.`,
      ok: () => (s3 * n1 / d1 < s3 * n2 / d2) === (rel === '<'),
    }
    break
  }
  const ps = shuffle(rng, [p1, p2, p3, p4])
  return {
    text: `Puneți semnul „$<$” sau „$>$” între numere: ${items(ps.map((p) => `${p.a} \\ \\square \\ ${p.b}`))}.`,
    solution: lines('Două numere pozitive se compară după pătratele lor; factorii din fața radicalului se ridică și ei la pătrat.', ...ps.map((p, i) => `${L[i]}) ${p.why}`)),
    verify: () => ps.every((p) => p.ok()),
  }
}

/** p. 19, ex. 4 b), c); p. 20, ex. 5 c) */
export function orderReals(rng: Rng): Made {
  for (;;) {
    const s = pick(rng, [1, 1, -1]), asc = rng() < 0.75
    const rs: Rad[] = [{ k: int(rng, 3, 14), m: 1, s }]
    let guard = 0
    while (rs.length < 4 && guard++ < 100) {
      const r: Rad = { k: pick(rng, [1, 2, 2, 3, 3, 4, 5]), m: pick(rng, SF), s }
      if (radSq(r) > 200 || rs.some((x) => radSq(x) === radSq(r))) continue
      rs.push(r)
    }
    if (rs.length < 4 || rs.filter((r) => r.k > 1 && r.m > 1).length < 2) continue
    const shown = shuffle(rng, [...rs])
    const up = [...rs].sort((x, y) => radVal(x) - radVal(y)), sorted = asc ? up : up.reverse()
    const intro = shown.filter((r) => r.k > 1).map((r) => `$${radTex(r)} = ${s < 0 ? '-' : ''}\\sqrt{${radSq(r)}}$`).join(', ')
    return {
      text: `Ordonați ${asc ? 'crescător' : 'descrescător'}: $${shown.map(radTex).join('; \\ ')}$.`,
      solution: lines(
        `Introducem factorii sub radical: ${intro}.`,
        s > 0
          ? 'Dintre doi radicali, mai mare este cel cu numărul de sub radical mai mare.'
          : 'Numerele sunt negative: mai mare este cel cu numărul de sub radical mai mic.',
        show(sorted.map(radTex).join(asc ? ' < ' : ' > ')),
      ),
      verify: () => sorted.every((r, i) => i === 0 || (asc ? radVal(sorted[i - 1]) < radVal(r) : radVal(sorted[i - 1]) > radVal(r))),
    }
  }
}

/** p. 20, ex. 12, 13, 14 */
export function betweenIntegers(rng: Rng): Made {
  const its: { t: string; lo: number; why: string; v: number }[] = []
  while (its.length < 6) {
    const kind = pick(rng, ['root', 'krad', 'plus', 'minus', 'neg', 'negk'])
    let t: string, lo: number, why: string, v: number
    if (kind === 'krad' || kind === 'negk') {
      const k = int(rng, 2, 7), m = pick(rng, SF), N = k * k * m, n = isqrt(N)
      if (N > 400) continue
      const neg = kind === 'negk'
      t = `${neg ? '-' : ''}${k}\\sqrt{${m}}`
      v = (neg ? -1 : 1) * k * Math.sqrt(m)
      lo = neg ? -n - 1 : n
      why = `$${k}\\sqrt{${m}} = \\sqrt{${N}}$ și $${n * n} < ${N} < ${(n + 1) ** 2}$, deci $${n} < ${k}\\sqrt{${m}} < ${n + 1}$${neg ? ` și $${-n - 1} < ${t} < ${-n}$` : ''}`
    } else {
      const N = nonSquare(rng, 2, 99), n = isqrt(N), a = nonZero(rng, -9, 9)
      const base = `$${n * n} < ${N} < ${(n + 1) ** 2}$, deci $${n} < \\sqrt{${N}} < ${n + 1}$`
      if (kind === 'root') { t = `\\sqrt{${N}}`; v = Math.sqrt(N); lo = n; why = base }
      else if (kind === 'neg') { t = `-\\sqrt{${N}}`; v = -Math.sqrt(N); lo = -n - 1; why = `${base} și $${-n - 1} < ${t} < ${-n}$` }
      else if (kind === 'plus') { t = `${a} + \\sqrt{${N}}`; v = a + Math.sqrt(N); lo = a + n; why = `${base}; adunăm ${a}: $${lo} < ${t} < ${lo + 1}$` }
      else { t = `${a} - \\sqrt{${N}}`; v = a - Math.sqrt(N); lo = a - n - 1; why = `${base}, $${-n - 1} < -\\sqrt{${N}} < ${-n}$; adunăm ${a}: $${lo} < ${t} < ${lo + 1}$` }
    }
    if (its.some((x) => x.t === t)) continue
    its.push({ t, lo, why, v })
  }
  return {
    text: `Așezați următoarele numere între două numere întregi consecutive: ${items(its.map((x) => x.t))}.`,
    solution: lines('Căutăm pătratele perfecte consecutive între care se află numărul de sub radical.', ...its.map((x, i) => `${L[i]}) ${x.why}.`)),
    verify: () => its.every((x) => x.lo < x.v && x.v < x.lo + 1),
  }
}

type ZItem = { t: string; why: string; xs: number[]; check: (x: number) => boolean }
const brute = (check: (x: number) => boolean, lo = -60, hi = 60) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter(check)
const sameSet = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => x === b[i])
const ZITEMS: ((rng: Rng) => ZItem | null)[] = [
  (rng) => {
    const A = int(rng, 5, 60), B = A + int(rng, 10, 60)
    const xs = brute((x) => x > 0 && A < x * x && x * x < B)
    if (!xs.length) return null
    return { t: `\\sqrt{${A}} < x < \\sqrt{${B}}`, why: `$x$ este pozitiv; ridicăm la pătrat: $${A} < x^2 < ${B}$, deci $x^2 \\in ${setTex(xs.map((x) => x * x))}$ și $x \\in ${setTex(xs)}$`, xs, check: (x) => Math.sqrt(A) < x && x < Math.sqrt(B) }
  },
  (rng) => {
    const C = nonSquare(rng, 10, 200), n = isqrt(C)
    return { t: `x < \\sqrt{${C}} < x + 1`, why: `$${n * n} < ${C} < ${(n + 1) ** 2}$, deci $${n} < \\sqrt{${C}} < ${n + 1}$ și $x = ${n}$`, xs: [n], check: (x) => x < Math.sqrt(C) && Math.sqrt(C) < x + 1 }
  },
  (rng) => {
    const B = int(rng, 2, 40), A = B + int(rng, 10, 70)
    const xs = brute((x) => x < 0 && B < x * x && x * x < A)
    if (!xs.length) return null
    return { t: `-\\sqrt{${A}} < x < -\\sqrt{${B}}`, why: `$x$ este negativ și $\\sqrt{${B}} < -x < \\sqrt{${A}}$; ridicăm la pătrat: $${B} < x^2 < ${A}$, deci $x \\in ${setTex(xs)}$`, xs, check: (x) => -Math.sqrt(A) < x && x < -Math.sqrt(B) }
  },
  (rng) => {
    const A = nonSquare(rng, 10, 600), B = A + int(rng, 60, 700)
    const xs = brute((x) => A < x ** 4 && x ** 4 < B)
    if (!xs.length || isSquare(B)) return null
    const fourth = [...new Set(xs.map((x) => x ** 4))]
    return { t: `\\sqrt{${A}} < x^2 < \\sqrt{${B}}`, why: `ridicăm la pătrat: $${A} < x^4 < ${B}$, deci $x^4 \\in ${setTex(fourth)}$ și $x \\in ${setTex(xs)}$`, xs, check: (x) => Math.sqrt(A) < x * x && x * x < Math.sqrt(B) }
  },
]
/** p. 20, ex. 9, 16 */
export function integersBetweenRoots(rng: Rng): Made {
  const its: ZItem[] = []
  for (const f of shuffle(rng, [...ZITEMS]).slice(0, 3)) {
    let it: ZItem | null = null
    while (!it) it = f(rng)
    its.push(it)
  }
  return {
    text: `Aflați $x \\in ${ZS}$ dacă: ${items(its.map((x) => x.t))}.`,
    solution: lines(...its.map((x, i) => `${L[i]}) ${x.why}.`)),
    verify: () => its.every((x) => sameSet(brute(x.check), x.xs)),
  }
}

/** p. 20, ex. 7, 8, 10 */
export function examplesBetween(rng: Rng): Made {
  // a) three irrational numbers between two consecutive integers
  const n = pick(rng, [2, 3, 4, 5, 6, 7, 8, 9, -3, -4, -5, -6, -7, -8, -9, -10])
  const m = n > 0 ? n : -(n + 1), sg = n > 0 ? '' : '-'
  const irr = [1, 2, 3].map((i) => m * m + i)
  const whyA = `$${m}^2 = ${m * m} < ${irr.join(' < ')} < ${(m + 1) ** 2} = ${m + 1}^2$, iar numerele nu sunt pătrate perfecte; de exemplu $${irr.map((x) => `${sg}\\sqrt{${x}}`).join('; \\ ')}$`
  // b) two rational numbers between √a and √b
  let a = 0, b = 0, tenths: number[] = []
  for (;;) {
    a = nonSquare(rng, 2, 60)
    b = nonSquare(rng, a + 1, a + 9)
    tenths = brute((t) => 100 * a < t * t && t * t < 100 * b, 1, 100)
    if (tenths.length >= 2) break
  }
  const two = [tenths[0], tenths[tenths.length - 1]]
  const whyB = `de exemplu ${two.map((t) => `$${qDec(q(t, 10))}$, deoarece $${qDec(q(t, 10))}^2 = ${qDec(q(t * t, 100))}$`).join(' și ')}, cuprinse între ${a} și ${b}`
  // c) an irrational number between two decimals with one digit
  const u = int(rng, 11, 99), N = int(rng, u * u + 1, (u + 1) ** 2 - 1)
  const lo = qDec(q(u, 10)), hi = qDec(q(u + 1, 10)), x = qDec(q(N, 100))
  const whyC = `de exemplu $\\sqrt{${x}}$: $${lo}^2 = ${qDec(q(u * u, 100))} < ${x} < ${qDec(q((u + 1) ** 2, 100))} = ${hi}^2$, iar $\\sqrt{${x}} = \\frac{\\sqrt{${N}}}{10}$ este irațional, ${N} nefiind pătrat perfect`
  return {
    text: `a) Găsiți trei numere iraționale cuprinse între $${n}$ și $${n + 1}$. b) Găsiți două numere raționale cuprinse între $\\sqrt{${a}}$ și $\\sqrt{${b}}$. c) Dați un exemplu de număr irațional cuprins între $${lo}$ și $${hi}$.`,
    solution: lines(`a) ${whyA}.`, `b) ${whyB}.`, `c) ${whyC}.`),
    verify: () =>
      irr.every((v) => !isSquare(v) && n < (n > 0 ? 1 : -1) * Math.sqrt(v) && (n > 0 ? 1 : -1) * Math.sqrt(v) < n + 1) &&
      two.every((t) => Math.sqrt(a) < t / 10 && t / 10 < Math.sqrt(b)) &&
      !isSquare(N) && u / 10 < Math.sqrt(N / 100) && Math.sqrt(N / 100) < (u + 1) / 10,
  }
}

type EqItem = { t: string; why: string; sols: Q[]; check: (x: number) => boolean }
const solSet = (s: Q[]) => setTex([...s].sort((x, y) => qVal(x) - qVal(y)).map(nice))
const EQ_ITEMS: ((rng: Rng) => EqItem)[] = [
  (rng) => { const a = int(rng, 1, 15); return { t: `|x| = ${a}`, why: `$x = \\pm ${a}$`, sols: [q(-a), q(a)], check: (x) => close(Math.abs(x), a) } },
  (rng) => { const a = int(rng, 1, 15); return { t: `|x| = -${a}`, why: 'modulul nu poate fi negativ', sols: [], check: (x) => close(Math.abs(x), -a) } },
  (rng) => { const a = int(rng, 1, 15); return { t: `|-x| = ${a}`, why: `$|-x| = |x|$, deci $x = \\pm ${a}$`, sols: [q(-a), q(a)], check: (x) => close(Math.abs(-x), a) } },
  (rng) => { const a = int(rng, 1, 15); return { t: `-|x| = -${a}`, why: `$|x| = ${a}$, deci $x = \\pm ${a}$`, sols: [q(-a), q(a)], check: (x) => close(-Math.abs(x), -a) } },
  (rng) => { const a = int(rng, 1, 15); return { t: `-|x| = ${a}`, why: `$|x| = -${a}$, imposibil`, sols: [], check: (x) => close(-Math.abs(x), a) } },
  (rng) => {
    const k = int(rng, 2, 5), d = int(rng, 1, 19), v = q(d, 10 * k)
    return { t: `|${k}x| = ${qDec(q(d, 10))}`, why: `$${k}x = \\pm ${qDec(q(d, 10))}$, deci $x = \\pm ${nice(v)}$`, sols: [q(-v[0], v[1]), v], check: (x) => close(Math.abs(k * x), d / 10) }
  },
  (rng) => {
    const p = nonZero(rng, -9, 9), a = int(rng, 1, 9)
    return { t: `|x ${sgn(p)}| = ${a}`, why: `$x ${sgn(p)} = \\pm ${a}$, deci $x = ${-p - a}$ sau $x = ${-p + a}$`, sols: [q(-p - a), q(-p + a)], check: (x) => close(Math.abs(x + p), a) }
  },
  (rng) => {
    const k = int(rng, 2, 4), m = int(rng, 2, 5), c = pick(rng, [1, 3, 5, 7].filter((z) => z % k !== 0 || k === 2))
    const r = q(c, k), s1 = qSub(r, q(1, m)), s2 = qSub(q(-c, k), q(1, m))
    return {
      t: `-${k}\\left|x + \\frac{1}{${m}}\\right| = -${c}`,
      why: `$\\left|x + \\frac{1}{${m}}\\right| = ${qTex(r)}$, deci $x = ${qTex(r)} - \\frac{1}{${m}} = ${qTex(s1)}$ sau $x = -${qTex(r)} - \\frac{1}{${m}} = ${qTex(s2)}$`,
      sols: [s2, s1], check: (x) => close(-k * Math.abs(x + 1 / m), -c),
    }
  },
  () => ({ t: '|x| = 0', why: 'doar 0 are modulul 0', sols: [q(0)], check: (x) => close(Math.abs(x), 0) }),
]
/** p. 20, ex. 19 */
export function absEquations(rng: Rng): Made {
  const its = shuffle(rng, [...EQ_ITEMS]).slice(0, 4).map((f) => f(rng))
  return {
    text: `Aflați $x \\in ${RS}$ dacă: ${items(its.map((x) => x.t))}.`,
    solution: lines(...its.map((x, i) => `${L[i]}) ${x.why}; $S = ${solSet(x.sols)}$.`)),
    verify: () => its.every((x) => x.sols.every((s) => x.check(qVal(s))) && (x.sols.length > 0 || !brute(x.check, -30, 30).length)),
  }
}

/** |x + o| with o ≠ 0 */
const absX = (o: number) => `|x ${sgn(o)}|`
type LinEq = { t: string; why: string; o: number; tv: number; check: (x: number) => boolean }
const LIN_EQ: ((rng: Rng) => LinEq | null)[] = [
  (rng) => {
    const o = nonZero(rng, -9, 9), t = int(rng, 1, 9), al = int(rng, 2, 5), be = int(rng, 2, 5), ga = int(rng, 1, 4), de = (al + be) * t - be * ga, X = absX(o)
    if (de <= 0) return null
    return { t: `${al}${X} + ${be}(${X} - ${ga}) = ${de}`, why: `$${al}${X} + ${be}${X} - ${be * ga} = ${de} \\Rightarrow ${al + be}${X} = ${de + be * ga}$`, o, tv: t, check: (x) => close(al * Math.abs(x + o) + be * (Math.abs(x + o) - ga), de) }
  },
  (rng) => {
    const o = nonZero(rng, -9, 9), t = int(rng, 1, 9), be = int(rng, 2, 4), al = be + int(rng, 1, 3), ga = int(rng, 1, 5), de = be * ga - (al - be) * t, X = absX(o)
    if (de === 0) return null
    return { t: `${al}${X} = ${be}(${X} + ${ga}) ${sgn(-de)}`, why: `$${al}${X} - ${be}${X} = ${be * ga} ${sgn(-de)} \\Rightarrow ${al - be}${X} = ${be * ga - de}$`, o, tv: t, check: (x) => close(al * Math.abs(x + o), be * (Math.abs(x + o) + ga) - de) }
  },
  (rng) => {
    const o = nonZero(rng, -6, 6), t = int(rng, 1, 6), al = int(rng, 2, 4), c1 = int(rng, 2, 12), c2 = (al + 2) * t - c1, X = absX(o)
    if (c2 < 1) return null
    return { t: `${al}${X} - ${c1} = ${c2} - |2x ${sgn(2 * o)}|`, why: `$|2x ${sgn(2 * o)}| = 2${X}$, deci $${al}${X} + 2${X} = ${c2} + ${c1} \\Rightarrow ${al + 2}${X} = ${c1 + c2}$`, o, tv: t, check: (x) => close(al * Math.abs(x + o) - c1, c2 - Math.abs(2 * x + 2 * o)) }
  },
  (rng) => {
    const o = nonZero(rng, -9, 9), t = int(rng, 1, 9), m = int(rng, 2, 4), k = int(rng, 2, 3), X = absX(o)
    return { t: `\\frac{${X}}{${m}} = \\frac{${t * k}}{${m * k}}`, why: `$${X} = ${m} \\cdot \\frac{${t * k}}{${m * k}} = ${t}$`, o, tv: t, check: (x) => close(Math.abs(x + o) / m, (t * k) / (m * k)) }
  },
  (rng) => {
    const o = nonZero(rng, -9, 9), t = int(rng, 2, 9), al = int(rng, 2, 5), be = int(rng, 2, 4), ga = (al * t * t) / be, X = absX(o)
    if (!Number.isInteger(ga) || al % be === 0 || be % al === 0) return null
    return { t: `\\frac{${al}${X}}{${be}} = \\frac{${ga}}{${X}}`, why: `$${al}${X}^2 = ${be * ga} \\Rightarrow ${X}^2 = ${t * t}$, $${X} > 0$`, o, tv: t, check: (x) => x !== -o && close((al * Math.abs(x + o)) / be, ga / Math.abs(x + o)) }
  },
]
/** p. 21, ex. 20 */
export function absLinear(rng: Rng): Made {
  const its: LinEq[] = []
  for (const f of shuffle(rng, [...LIN_EQ]).slice(0, 2)) {
    let it: LinEq | null = null
    while (!it) it = f(rng)
    its.push(it)
  }
  return {
    text: `Aflați $x \\in ${RS}$: ${items(its.map((x) => x.t))}.`,
    solution: lines(
      'Notăm modulul ca pe o necunoscută, îl aflăm, apoi scriem cele două cazuri.',
      ...its.map((x, i) => `${L[i]}) ${x.why}, deci $${absX(x.o)} = ${x.tv}$, $x ${sgn(x.o)} = \\pm ${x.tv}$ și $x \\in ${setTex([-x.o - x.tv, -x.o + x.tv])}$.`),
    ),
    verify: () => its.every((x) => x.check(-x.o - x.tv) && x.check(-x.o + x.tv) && !x.check(-x.o + x.tv + 1)),
  }
}

/** the integers between two bounds, natural ones only when asked */
function between(lo: Q, loS: boolean, hi: Q, hiS: boolean, nat: boolean): number[] {
  const out: number[] = []
  for (let x = -100; x <= 100; x++) {
    const a = x * lo[1] - lo[0], b = hi[0] - x * hi[1]
    if ((loS ? a > 0 : a >= 0) && (hiS ? b > 0 : b >= 0) && (!nat || x >= 0)) out.push(x)
  }
  return out
}
const le = (s: boolean) => (s ? '<' : '\\le')
const negQ = (a: Q): Q => q(-a[0], a[1])
type RItem = { t: string; why: string; xs: number[]; check: (x: number) => boolean }
function range(t: string, steps: string, lo: Q, loS: boolean, hi: Q, hiS: boolean, nat: boolean, check: (x: number) => boolean): RItem | null {
  const xs = between(lo, loS, hi, hiS, nat)
  if (!xs.length || xs.length > 15) return null
  const last = `${nice(lo)} ${le(loS)} x ${le(hiS)} ${nice(hi)}`
  return { t, why: `$${steps.endsWith(last) ? steps : `${steps} \\Rightarrow ${last}`}$, deci $x \\in ${setTex(xs)}$`, xs, check }
}
const N_ITEMS: ((rng: Rng) => RItem | null)[] = [
  (rng) => { const a = int(rng, 2, 9); return range(`|x| \\le ${a}`, `-${a} \\le x \\le ${a}`, q(-a), false, q(a), false, true, (x) => Math.abs(x) <= a) },
  (rng) => { const p = int(rng, 1, 9), a = int(rng, 2, 8); return range(`|x - ${p}| < ${a}`, `-${a} < x - ${p} < ${a}`, q(p - a), true, q(p + a), true, true, (x) => Math.abs(x - p) < a) },
  (rng) => {
    const k = int(rng, 2, 5), m = int(rng, 3, 30), r = q(m, k)
    return range(`${k}|x| \\le ${m}`, `|x| \\le ${qTex(r)} \\Rightarrow -${qTex(r)} \\le x \\le ${qTex(r)}`, negQ(r), false, r, false, true, (x) => k * Math.abs(x) <= m)
  },
  (rng) => {
    const k = int(rng, 2, 4), p = int(rng, 1, 4), m = k * p + int(rng, 0, 3 * k), r = q(m, k)
    return range(`${k}|x + ${p}| \\le ${m}`, `|x + ${p}| \\le ${qTex(r)} \\Rightarrow -${qTex(r)} \\le x + ${p} \\le ${qTex(r)}`, qSub(negQ(r), q(p)), false, qSub(r, q(p)), false, true, (x) => k * Math.abs(x + p) <= m)
  },
  (rng) => {
    const k = int(rng, 2, 4), p = int(rng, 1, 9), r = int(rng, 1, 6)
    return range(`|${k}x - ${p}| \\le ${r}`, `-${r} \\le ${k}x - ${p} \\le ${r} \\Rightarrow ${p - r} \\le ${k}x \\le ${p + r}`, q(p - r, k), false, q(p + r, k), false, true, (x) => Math.abs(k * x - p) <= r)
  },
  (rng) => {
    const c = int(rng, 5, 40), r = q(c, 5)
    return range(`\\frac{|x|}{2} + \\frac{|x|}{3} \\le \\frac{${c}}{6}`, `\\frac{5|x|}{6} \\le \\frac{${c}}{6} \\Rightarrow |x| \\le ${nice(r)}`, negQ(r), false, r, false, true, (x) => Math.abs(x) / 2 + Math.abs(x) / 3 <= c / 6 + 1e-12)
  },
]
function rangeForm(rng: Rng, pool: ((rng: Rng) => RItem | null)[], set: string, intro: string): Made {
  const its: RItem[] = []
  for (const f of shuffle(rng, [...pool]).slice(0, 3)) {
    let it: RItem | null = null
    while (!it) it = f(rng)
    its.push(it)
  }
  const nat = set === NS
  return {
    text: `Aflați $x \\in ${set}$: ${items(its.map((x) => x.t))}.`,
    solution: lines(intro, ...its.map((x, i) => `${L[i]}) ${x.why}.`)),
    verify: () => its.every((x) => sameSet(brute(x.check, nat ? 0 : -60, 60), x.xs)),
  }
}
/** p. 21, ex. 21 */
export const absInequalityN = (rng: Rng) => rangeForm(rng, N_ITEMS, NS, 'Pentru $a > 0$: $|u| \\le a \\Leftrightarrow -a \\le u \\le a$; la sfârșit păstrăm doar numerele naturale.')

const Z_ITEMS: ((rng: Rng) => RItem | null)[] = [
  (rng) => { const a = int(rng, 2, 6); return range(`\\sqrt{x^2} < ${a}`, `|x| < ${a}`, q(-a), true, q(a), true, false, (x) => Math.sqrt(x * x) < a) },
  (rng) => { const A = int(rng, 1, 5), B = A + int(rng, 2, 6); return range(`\\sqrt{${A * A}} < x < \\sqrt{${B * B}}`, `${A} < x < ${B}`, q(A), true, q(B), true, false, (x) => Math.sqrt(A * A) < x && x < Math.sqrt(B * B)) },
  (rng) => { const B = int(rng, 1, 4), A = B + int(rng, 2, 6); return range(`-\\sqrt{${A * A}} \\le x < -\\sqrt{${B * B}}`, `-${A} \\le x < -${B}`, q(-A), false, q(-B), true, false, (x) => -Math.sqrt(A * A) <= x && x < -Math.sqrt(B * B)) },
  (rng) => { const c = int(rng, 1, 5), d = int(rng, 1, 4); return range(`-${c} \\le |x| \\le \\sqrt{${d * d}}`, `|x| \\ge 0 > -${c}`, q(-d), false, q(d), false, false, (x) => -c <= Math.abs(x) && Math.abs(x) <= Math.sqrt(d * d)) },
  (rng) => { const a = int(rng, 1, 5); return range(`x^2 \\le ${a * a}`, `|x| \\le ${a}`, q(-a), false, q(a), false, false, (x) => x * x <= a * a) },
  (rng) => {
    const a = int(rng, 1, 10), b = a + int(rng, 3, 40)
    const xs = brute((x) => a <= x * x && x * x < b)
    if (!xs.length || xs.length > 12) return null
    const sq = [...new Set(xs.map((x) => x * x))].sort((u, v) => u - v)
    return { t: `${a} \\le x^2 < ${b}`, why: `$x^2 \\in ${setTex(sq)}$, deci $x \\in ${setTex(xs)}$`, xs, check: (x) => a <= x * x && x * x < b }
  },
]
/** p. 20, ex. 18 */
export const solveInZ = (rng: Rng) => rangeForm(rng, Z_ITEMS, ZS, 'Folosim $\\sqrt{x^2} = |x|$ și $|x| \\le a \\Leftrightarrow -a \\le x \\le a$.')

/** p. 20, ex. 17; p. 21, ex. 22 a)–d) */
export function setElements(rng: Rng): Made {
  const makers: (() => { t: string; why: string; xs: number[]; check: (x: number) => boolean })[] = [
    () => {
      const a = nonSquare(rng, 5, 90), n = isqrt(a)
      return { t: `\\{x \\in ${NS} \\mid x < \\sqrt{${a}}\\}`, why: `$${n * n} < ${a} < ${(n + 1) ** 2}$, deci $x \\le ${n}$`, xs: brute((x) => x >= 0 && x <= n), check: (x) => x >= 0 && x < Math.sqrt(a) }
    },
    () => {
      const b = nonSquare(rng, 3, 50), n = isqrt(b), c = n + int(rng, 1, 5)
      return { t: `\\{x \\in ${NS} \\mid \\sqrt{${b}} < x \\le \\sqrt{${c * c}}\\}`, why: `$${n} < \\sqrt{${b}} < ${n + 1}$ și $\\sqrt{${c * c}} = ${c}$, deci $${n + 1} \\le x \\le ${c}$`, xs: brute((x) => x > n && x <= c), check: (x) => x >= 0 && Math.sqrt(b) < x && x <= Math.sqrt(c * c) }
    },
    () => {
      const d = nonSquare(rng, 3, 50), n = isqrt(d)
      return { t: `\\{x \\in ${ZS} \\mid |x| < \\sqrt{${d}}\\}`, why: `$${n} < \\sqrt{${d}} < ${n + 1}$, deci $|x| \\le ${n}$`, xs: brute((x) => Math.abs(x) <= n), check: (x) => Math.abs(x) < Math.sqrt(d) }
    },
    () => {
      const e = nonSquare(rng, 10, 120), xs = brute((x) => x < 0 && 4 * x * x < e), n = xs.length
      return { t: `\\left\\{x \\in ${ZS} \\setminus ${NS} \\,\\middle|\\, |x| < \\frac{\\sqrt{${e}}}{2}\\right\\}`, why: `$|x| < \\frac{\\sqrt{${e}}}{2} \\Leftrightarrow 4x^2 < ${e}$, deci $|x| \\le ${n}$, iar $x$ este întreg negativ`, xs, check: (x) => x < 0 && Math.abs(x) < Math.sqrt(e) / 2 }
    },
  ]
  const names = 'ABC'
  const its = shuffle(rng, makers).slice(0, 3).map((f) => f())
  return {
    text: `Scrieți elementele mulțimilor: ${its.map((x, i) => `$${names[i]} = ${x.t}$`).join(', ')}.`,
    solution: lines(...its.map((x, i) => `${x.why}: $${names[i]} = ${setTex(x.xs)}$.`)),
    verify: () => its.every((x) => sameSet(brute(x.check), x.xs)),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** c + a·x + b·x² + d·y */
type Lin = [number, number, number, number]
const lv = (l: Lin, x: number, y: number) => l[0] + l[1] * x + l[2] * x * x + l[3] * y
const lneg = (l: Lin): Lin => [-l[0], -l[1], -l[2], -l[3]]
function ltex(l: Lin, v: string, constFirst = false): string {
  const vars: [number, string][] = [[l[2], `${v}^2`], [l[1], v], [l[3], 'y']]
  return constFirst ? poly([[l[0], ''], ...vars]) : poly([...vars, [l[0], '']])
}
const compound = (l: Lin) => l.filter((c) => c !== 0).length > 1
interface Dom { cond: string; lo: number; hi: number; loC: boolean; hiC: boolean; yOff: number }
function samples(d: Dom): number[] {
  const lo = Number.isFinite(d.lo) ? d.lo : d.hi - 40, hi = Number.isFinite(d.hi) ? d.hi : d.lo + 40
  const out: number[] = []
  for (let i = 0; i <= 160; i++) {
    if ((i === 0 && !d.loC) || (i === 160 && !d.hiC)) continue
    out.push(lo + ((hi - lo) * i) / 160)
  }
  return out
}
interface Term { tex: string; inner: Lin; it: string; root: boolean }
function mkTerm(rng: Rng, kind: string, v: string, onY: boolean): Term {
  const V = (k: number): Lin => (onY ? [0, 0, 0, k] : [0, k, 0, 0])
  if (kind === 'sq') return { tex: `\\sqrt{${v}^2}`, inner: V(1), it: v, root: true }
  if (kind === 'ksq') {
    const k = int(rng, 2, 3)
    return { tex: `\\sqrt{${k * k}${v}^2}`, inner: V(k), it: `${k}${v}`, root: true }
  }
  if (kind === 'kabs') {
    const inner = V(pick(rng, [1, 2, 3, -1])), it = ltex(inner, v)
    return { tex: `|${it}|`, inner, it, root: false }
  }
  if (kind === 'quad') {
    const c = int(rng, 1, 40), inner: Lin = [-c, 0, 1, 0], it = ltex(inner, v)
    return { tex: `|${it}|`, inner, it, root: false }
  }
  const a = nonZero(rng, -9, 9), cf = a > 0 && rng() < 0.4
  const inner: Lin = cf ? [a, 0, 0, 0] : [a, 0, 0, 0]
  const vv = V(cf ? -1 : 1)
  inner[1] = vv[1]
  inner[3] = vv[3]
  const it = ltex(inner, v, cf)
  return kind === 'sqlin' ? { tex: `\\sqrt{(${it})^2}`, inner, it, root: true } : { tex: `|${it}|`, inner, it, root: false }
}
function signOn(t: Term, d: Dom): { s: number; eq: boolean } {
  const vals = samples(d).map((x) => lv(t.inner, x, x + d.yOff))
  const pos = vals.some((z) => z > 1e-12), neg = vals.some((z) => z < -1e-12), eq = vals.some((z) => Math.abs(z) <= 1e-12)
  return { s: pos && neg ? 0 : pos ? 1 : neg ? -1 : 0, eq }
}
/** an expression of absolute values on a domain where each keeps its sign */
function absExpr(rng: Rng, d: Dom, v: string, count: number, pool: (i: number) => Term, text: (e: string) => string): Made {
  for (;;) {
    const ts: Term[] = [], ss: { s: number; eq: boolean }[] = []
    let guard = 0
    while (ts.length < count && guard++ < 60) {
      const t = pool(ts.length), g = signOn(t, d)
      if (!g.s || ts.some((u) => u.tex === t.tex)) continue
      ts.push(t)
      ss.push(g)
    }
    if (ts.length < count) continue
    const co = ts.map((_, i) => (i === 0 ? 1 : pick(rng, [1, 1, -1])))
    const vals = ts.map((t, i) => (ss[i].s > 0 ? t.inner : lneg(t.inner)))
    const vtex = vals.map((l) => ltex(l, v, l[0] > 0 && (l[1] < 0 || l[2] < 0 || l[3] < 0)))
    const total: Lin = [0, 0, 0, 0]
    vals.forEach((l, i) => l.forEach((c, j) => (total[j] += co[i] * c)))
    const flat: Lin = [total[0] + total[3] * d.yOff, total[1] + total[3], total[2], 0]
    const expr = ts.map((t, i) => (i === 0 ? '' : co[i] < 0 ? ' - ' : ' + ') + t.tex).join('')
    const pieces = vals.map((l, i) => {
      const body = i > 0 && (compound(l) || vtex[i].startsWith('-')) ? `(${vtex[i]})` : vtex[i]
      return (i === 0 ? '' : co[i] < 0 ? ' - ' : ' + ') + body
    }).join('')
    const why = ts.map((t, i) => {
      const rel = ss[i].s > 0 ? (ss[i].eq ? '\\ge' : '>') : ss[i].eq ? '\\le' : '<'
      return `$${t.tex} = ${t.root ? `|${t.it}| = ` : ''}${vtex[i]}$, deoarece $${t.it} ${rel} 0$`
    })
    return {
      text: text(`E = ${expr}`),
      solution: lines(
        'Folosim $\\sqrt{a^2} = |a|$; $|a| = a$ dacă $a \\ge 0$ și $|a| = -a$ dacă $a < 0$.',
        ...why.map((w) => `${w};`),
        show(`E = ${pieces} = ${ltex(total, v)}`),
        total[3] ? `Înlocuim $y = x + ${d.yOff}$: $E = ${ltex(flat, v)}$.` : '',
      ),
      verify: () => samples(d).every((x) => {
        const y = x + d.yOff
        const e = ts.reduce((s, t, i) => s + co[i] * (t.root ? Math.sqrt(lv(t.inner, x, y) ** 2) : Math.abs(lv(t.inner, x, y))), 0)
        return close(e, lv(total, x, y)) && close(e, lv(flat, x, y))
      }),
    }
  }
}

const SIGN_KINDS = ['sq', 'ksq', 'kabs', 'lin', 'sqlin']
/** p. 21, ex. 23, 24 */
export function simplifySign(rng: Rng): Made {
  const d: Dom = pick(rng, [
    { cond: 'x > 0', lo: 0, hi: Infinity, loC: false, hiC: true, yOff: 0 },
    { cond: 'x < 0', lo: -Infinity, hi: 0, loC: true, hiC: false, yOff: 0 },
    { cond: 'x \\le 0', lo: -Infinity, hi: 0, loC: true, hiC: true, yOff: 0 },
  ])
  return absExpr(rng, d, 'x', 3, () => mkTerm(rng, pick(rng, SIGN_KINDS), 'x', false), (e) => `Dacă $${d.cond}$, calculați: $${e}$.`)
}

/** p. 21, ex. 25 */
export function simplifyInterval(rng: Rng): Made {
  const v = pick(rng, ['x', 'x', 'y'])
  const lo = int(rng, -6, 4), hi = lo + int(rng, 1, 4), loC = rng() < 0.4, hiC = rng() < 0.4
  const d: Dom = { cond: `${lo} ${le(!loC)} ${v} ${le(!hiC)} ${hi}`, lo, hi, loC, hiC, yOff: 0 }
  return absExpr(rng, d, v, int(rng, 2, 3), () => mkTerm(rng, pick(rng, ['sq', 'ksq', 'lin', 'lin', 'sqlin', 'quad', 'kabs']), v, false), (e) => `Calculați $${e}$ pentru $${d.cond}$.`)
}

/** p. 21, ex. 26 */
export function simplifyTwoVars(rng: Rng): Made {
  const a = int(rng, 2, 4), b = int(rng, 1, 4)
  const d: Dom = { cond: `0 < x < ${a}`, lo: 0, hi: a, loC: false, hiC: false, yOff: b }
  const kinds = ['lin', 'lin', 'sqlin', 'kabs', 'sq']
  return absExpr(
    rng, d, 'x', 3,
    (i) => (i === 0 || (i === 2 && rng() < 0.5) ? mkTerm(rng, pick(rng, kinds), 'x', false) : mkTerm(rng, pick(rng, kinds), 'y', true)),
    (e) => `Calculați pentru $0 < x < ${a}$ și $y = x + ${b}$: $${e}$.`,
  )
}

/** " ≤ 5" after a bound, nothing when the two numbers are equal */
const chain = (rel: string, a: number, b: number) => (a === b ? '' : ` ${rel} ${b}`)
/** p. 21, ex. 27 */
export function constantExpr(rng: Rng): Made {
  const sq = (l: Lin) => `\\sqrt{(${ltex(l, 'x')})^2}`
  if (rng() < 0.5) {
    const p = int(rng, 1, 5), r = int(rng, 1, 5), a = p + int(rng, 0, 3), b = r + int(rng, 0, 3), c = p + r + int(rng, 0, 3)
    const t1: Lin = [-a, 1, 0, 0], t2: Lin = [b, 0, 0, 1], t3: Lin = [-c, 1, 0, -1]
    return {
      text: `Arătați că expresia $e = ${sq(t1)} + ${sq(t2)} - ${sq(t3)}$ este constantă dacă $x < ${p}$ și $y > -${r}$.`,
      solution: lines(
        `Cum $x < ${p}${chain('\\le', p, a)}$, avem $x - ${a} < 0$, deci $${sq(t1)} = |x - ${a}| = ${a} - x$.`,
        `Cum $y > -${r}${chain('\\ge', -r, -b)}$, avem $y + ${b} > 0$, deci $${sq(t2)} = y + ${b}$.`,
        `Din $x < ${p}$ și $-y < ${r}$ rezultă $x - y < ${p + r}${chain('\\le', p + r, c)}$, deci $${sq(t3)} = |x - y - ${c}| = ${c} - x + y$.`,
        show(`e = ${a} - x + y + ${b} - (${c} - x + y) = ${a + b - c}`),
      ),
      verify: () => [0, 1, 2, 3].every((i) => {
        const x = p - 0.3 - 2 * i, y = -r + 0.4 + 3 * i
        return close(Math.sqrt((x - a) ** 2) + Math.sqrt((y + b) ** 2) - Math.sqrt((x - y - c) ** 2), a + b - c)
      }),
    }
  }
  const p = int(rng, -2, 5), qy = int(rng, -5, 2), a = p - int(rng, 0, 3), b = qy + int(rng, 0, 3), c = p - qy - int(rng, 0, 3)
  const t1: Lin = [-a, 1, 0, 0], t2: Lin = [-b, 0, 0, 1], t3: Lin = [-c, 1, 0, -1]
  return {
    text: `Arătați că expresia $e = ${sq(t1)} + ${sq(t2)} - ${sq(t3)}$ este constantă dacă $x > ${p}$ și $y < ${qy}$.`,
    solution: lines(
      `Cum $x > ${p}${chain('\\ge', p, a)}$, avem $${ltex(t1, 'x')} > 0$, deci $${sq(t1)} = ${ltex(t1, 'x')}$.`,
      `Cum $y < ${qy}${chain('\\le', qy, b)}$, avem $${ltex(t2, 'x')} < 0$, deci $${sq(t2)} = ${ltex(lneg(t2), 'x', true)}$.`,
      `Din $x > ${p}$ și $-y > ${-qy}$ rezultă $x - y > ${p - qy}${chain('\\ge', p - qy, c)}$, deci $${sq(t3)} = ${ltex(t3, 'x')}$.`,
      show(`e = ${ltex(t1, 'x')} + ${ltex(lneg(t2), 'x', true)} - (${ltex(t3, 'x')}) = ${b - a + c}`),
    ),
    verify: () => [0, 1, 2, 3].every((i) => {
      const x = p + 0.3 + 2 * i, y = qy - 0.4 - 3 * i
      return close(Math.sqrt((x - a) ** 2) + Math.sqrt((y - b) ** 2) - Math.sqrt((x - y - c) ** 2), b - a + c)
    }),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-abs-order', label: 'Modulul; compararea și ordonarea numerelor reale', topic: 'Algebră',
    forms: {
      1: [describeNumber, absCalc, absNested],
      2: [compareReals, orderReals, betweenIntegers, integersBetweenRoots, examplesBetween, absEquations, absLinear, absInequalityN, solveInZ, setElements],
      3: [simplifySign, simplifyInterval, simplifyTwoVars, constantExpr],
    },
  },
]
