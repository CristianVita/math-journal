// Grade VII algebra after the workbook "Mate 2000+ Consolidare" (Paralela 45), photographed by the user:
// chapter 2, "Reguli de calcul cu radicali", pp. 35–39: 2.1 the product of radicals, 2.2 the quotient of radicals,
// 2.3 taking factors out of the root, 2.4 putting factors under the root (ex. 16–21 of p. 39 still belong to 2.4).
// Levels by the stars of the book: * Înțelegere = 1 (activități de învățare), ** Aplicare = 2, *** Aprofundare and
// **** Supermate = 3. No new kind: the forms are added to `vii-factor-root` (2.3, 2.4) and `vii-real-mul-div`
// (2.1, 2.2) through `joins`. Left out: p. 36 ex. 1 and p. 37 ex. 1 a), c), d), 2 a)–c) (the same patterns as `extractFactors`
// and `insertFactors` of grade7puisor3.ts, only with other numbers), p. 37 ex. 4 and 12 B (same as `compareReals` and
// `orderReals` in lesson 2.4), p. 39 ex. 20 (the integer values of a quotient with an unknown under the root: a
// discussion, not a computation); ex. 16, 18, 21 became numerical variants of the proofs. Each form names its page and exercise.
// Book mistakes: none found on these pages.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { addExact, exact, exactTex, exactValue, gcd, int, pick, rootParts, shuffle, type Rng } from './tex'
import { q, qDec, qDiv, qMul, qPar, qSub, qTex, qVal, type Q } from './ratUtil'

type Form = (rng: Rng) => Made
const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const show = (t: string) => `$$${t}$$`
const L = 'abcdefghij'
const items = (xs: string[]) => xs.map((t, i) => `${L[i]}) $${t}$`).join('; ')
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b))
const SF = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15]
const isSq = (n: number) => n >= 0 && Math.round(Math.sqrt(n)) ** 2 === n
/** k√m in LaTeX, k = 1 left out, m = 1 an integer */
const kr = (k: number, m: number) => (m === 1 ? String(k) : `${k === 1 ? '' : k}\\sqrt{${m}}`)
/** a sum of terms c√m written with the signs between them, [-3, 1] = -3, [2, 5] = 2\sqrt{5} */
const lin = (ts: [number, number][]) =>
  ts.map(([c, m], i) => { const b = kr(Math.abs(c), m); return i === 0 ? (c < 0 ? '-' : '') + b : (c < 0 ? ' - ' : ' + ') + b }).join('')
const dec = (n: number, places: number) => qDec(q(n, 10 ** places))
/** 1 7/9, or the plain fraction when it is under 1 or a whole number */
const mixed = (a: Q) => {
  const w = Math.floor(a[0] / a[1])
  const r = a[0] - w * a[1]
  return w === 0 || r === 0 ? qTex(a) : `${w}\\frac{${r}}{${a[1]}}`
}
const sg = (s: number) => (s < 0 ? '-' : '')
type It = { t: string; s: string; n: number; v: number }
const okIts = (its: It[]) => its.every((x) => close(x.n, x.v))
const SIX = [2, 3, 5, 6, 7, 10]

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 35, ex. 1 a)–d): products of two radicals, perfect squares and k√m */
export function productPerfect(rng: Rng): Made {
  const A = (): It => {
    const m = pick(rng, SIX), s = int(rng, 1, 4)
    let t = int(rng, 1, 4)
    while (t === s) t = int(rng, 1, 4)
    const a = m * s * s, b = m * t * t, r = m * s * t, k = pick(rng, [1, -1]), front = k < 0 && rng() < 0.5
    const text = k > 0 ? `\\sqrt{${a}} \\cdot \\sqrt{${b}}` : front ? `-\\sqrt{${a}} \\cdot \\sqrt{${b}}` : `\\sqrt{${a}} \\cdot \\left(-\\sqrt{${b}}\\right)`
    return { t: text, s: `${sg(k)}\\sqrt{${a} \\cdot ${b}} = ${sg(k)}\\sqrt{${r * r}} = ${k * r}`, n: k * Math.sqrt(a) * Math.sqrt(b), v: k * r }
  }
  const B = (): It => {
    let t1 = 0, t2 = 0
    while (t1 % 10 === 0) t1 = int(rng, 11, 35)
    while (t2 % 10 === 0) t2 = int(rng, 11, 40)
    const k = pick(rng, [1, -1]), v = q(k * t1 * t2, 1000)
    return {
      t: `${sg(k)}\\sqrt{${dec(t1 * t1, 2)}} \\cdot \\sqrt{${dec(t2 * t2, 4)}}`,
      s: `${sg(k)}${dec(t1, 1)} \\cdot ${dec(t2, 2)} = ${qDec(v)}`,
      n: k * Math.sqrt((t1 * t1) / 100) * Math.sqrt((t2 * t2) / 10000), v: qVal(v),
    }
  }
  const C = (): It => {
    for (;;) {
      const a = int(rng, 5, 40), t = int(rng, 11, 99)
      if (t % 10 === 0 || (a * t) % 10 !== 0) continue
      const N = (a * t) / 10, [k, m] = rootParts(N)
      if (k < 2 || m < 2) continue
      return {
        t: `\\sqrt{${a}} \\cdot \\sqrt{${dec(t, 1)}}`,
        s: `\\sqrt{${a} \\cdot ${dec(t, 1)}} = \\sqrt{${N}} = \\sqrt{${k * k} \\cdot ${m}} = ${kr(k, m)}`,
        n: Math.sqrt(a) * Math.sqrt(t / 10), v: k * Math.sqrt(m),
      }
    }
  }
  const its = shuffle(rng, [A(), A(), B(), C()])
  return {
    text: `Calculați: ${items(its.map((x) => x.t))}.`,
    solution: lines('Folosim $\\sqrt{a} \\cdot \\sqrt{b} = \\sqrt{a \\cdot b}$, apoi extragem rădăcina sau scoatem factorii de sub radical.', ...its.map((x, i) => `${L[i]}) $${x.t} = ${x.s}$`)),
    verify: () => okIts(its),
  }
}

/** p. 35, ex. 1 b), c), ex. 4 a)–h): mixed numbers, fractions and decimals under the roots */
export function fractionDecimalProduct(rng: Rng): Made {
  const A = (): It => {
    for (;;) {
      const y = int(rng, 2, 9), x = int(rng, y + 1, 3 * y), z = int(rng, 11, 40)
      if (gcd(x, y) !== 1 || z % 10 === 0) continue
      const f = q(x * x, y * y), v = q(x * z, 10 * y)
      return {
        t: `\\sqrt{${mixed(f)}} \\cdot \\sqrt{${dec(z * z, 2)}}`,
        s: `\\sqrt{\\frac{${x * x}}{${y * y}}} \\cdot \\sqrt{${dec(z * z, 2)}} = ${qTex(q(x, y))} \\cdot ${dec(z, 1)} = ${qTex(v)}`,
        n: Math.sqrt((x * x) / (y * y)) * Math.sqrt((z * z) / 100), v: qVal(v),
      }
    }
  }
  const B = (): It => {
    for (;;) {
      const d = int(rng, 3, 9), c = pick(rng, [2, 3, 5, 6, 7]), s = int(rng, 1, 4), t = int(rng, 1, 4)
      const f1 = q(c * s * s, d), f2 = q(c * t * t, d)
      if (s === t || f1[0] <= f1[1] || f2[0] <= f2[1] || f1[1] === 1 || f2[1] === 1) continue
      const prod = qMul(f1, f2), v = q(c * s * t, d)
      return {
        t: `\\sqrt{${mixed(f1)}} \\cdot \\sqrt{${mixed(f2)}}`,
        s: `\\sqrt{${qTex(f1)} \\cdot ${qTex(f2)}} = \\sqrt{${qTex(prod)}} = ${qTex(v)}`,
        n: Math.sqrt(qVal(f1)) * Math.sqrt(qVal(f2)), v: qVal(v),
      }
    }
  }
  const C = (): It => {
    for (let i = 0; i < 400; i++) {
      const v = q(int(rng, 2, 9), pick(rng, [1, 2, 3, 5])), f1 = q(int(rng, 1, 9), int(rng, 2, 15))
      if (f1[1] === 1) continue
      const f2 = qDiv(qMul(v, v), f1)
      if (f2[0] > 40 || f2[1] > 30 || f2[1] === 1) continue
      return {
        t: `\\sqrt{${qTex(f1)}} \\cdot \\sqrt{${mixed(f2)}}`,
        s: `\\sqrt{${qTex(f1)} \\cdot ${qTex(f2)}} = \\sqrt{${qTex(qMul(f1, f2))}} = ${qTex(v)}`,
        n: Math.sqrt(qVal(f1)) * Math.sqrt(qVal(f2)), v: qVal(v),
      }
    }
    return { t: `\\sqrt{\\frac{8}{15}} \\cdot \\sqrt{1\\frac{1}{5}}`, s: `\\sqrt{\\frac{8}{15} \\cdot \\frac{6}{5}} = \\sqrt{\\frac{16}{25}} = \\frac{4}{5}`, n: Math.sqrt(8 / 15) * Math.sqrt(6 / 5), v: 0.8 }
  }
  const D = (): It => {
    for (;;) {
      const t = int(rng, 11, 99), r = int(rng, 2, 30)
      if (t % 10 === 0 || (10 * r * r) % t !== 0) continue
      const b = (10 * r * r) / t
      if (b < 2 || b > 150 || b === t) continue
      const text = rng() < 0.5 ? `\\sqrt{${dec(t, 1)}} \\cdot \\sqrt{${b}}` : `\\sqrt{${b}} \\cdot \\sqrt{${dec(t, 1)}}`
      return { t: text, s: `\\sqrt{${dec(t, 1)} \\cdot ${b}} = \\sqrt{${r * r}} = ${r}`, n: Math.sqrt(t / 10) * Math.sqrt(b), v: r }
    }
  }
  const its = shuffle(rng, [A(), B(), C(), D()])
  return {
    text: `Calculați: ${items(its.map((x) => x.t))}.`,
    solution: lines('Transformăm numerele mixte și zecimalele în fracții, apoi folosim $\\sqrt{a} \\cdot \\sqrt{b} = \\sqrt{a \\cdot b}$ și extragem rădăcina.', ...its.map((x, i) => `${L[i]}) $${x.t} = ${x.s}$`)),
    verify: () => okIts(its),
  }
}

/** p. 35, ex. 2; p. 36, ex. 3: one radical for a product and for a quotient */
export function singleRadical(rng: Rng): Made {
  const prods: [number, number][] = []
  while (prods.length < 3) {
    const a = int(rng, 2, 25), b = int(rng, 2, 25)
    if (a === b || isSq(a) || isSq(b) || prods.some(([x, y]) => x === a && y === b)) continue
    prods.push([a, b])
  }
  const quots: [number, number][] = []
  while (quots.length < 3) {
    const a = int(rng, 5, 45), b = int(rng, 2, 9)
    if (gcd(a, b) !== 1 || isSq(a) || isSq(b) || quots.some(([x, y]) => x === a && y === b)) continue
    quots.push([a, b])
  }
  const parts = [
    ...prods.map(([a, b]) => ({ t: `\\sqrt{${a}} \\cdot \\sqrt{${b}}`, s: `\\sqrt{${a} \\cdot ${b}} = \\sqrt{${a * b}}`, n: Math.sqrt(a) * Math.sqrt(b), v: Math.sqrt(a * b) })),
    ...quots.map(([a, b]) => ({ t: `\\frac{\\sqrt{${a}}}{\\sqrt{${b}}}`, s: `\\sqrt{\\frac{${a}}{${b}}}`, n: Math.sqrt(a) / Math.sqrt(b), v: Math.sqrt(a / b) })),
  ]
  return {
    text: `Scrieți cu un singur radical: ${items(parts.map((x) => x.t))}.`,
    solution: lines('Folosim $\\sqrt{a} \\cdot \\sqrt{b} = \\sqrt{a \\cdot b}$ și $\\dfrac{\\sqrt{a}}{\\sqrt{b}} = \\sqrt{\\dfrac{a}{b}}$ (pentru $a, b > 0$):', ...parts.map((x, i) => `${L[i]}) $${x.t} = ${x.s}$`)),
    verify: () => okIts(parts),
  }
}

const SEMI: number[] = []
for (const p of [2, 3, 5, 7, 11]) for (const r of [3, 5, 7, 11, 13, 17, 19, 23, 29, 31]) if (p < r && p * r <= 100) SEMI.push(p * r)
/** p. 35, ex. 3: a number as the product of two radicals */
export function twoRadicals(rng: Rng): Made {
  const ns = shuffle(rng, SEMI).slice(0, 6)
  const fact = (n: number) => { for (let p = 2; ; p++) if (n % p === 0) return [p, n / p] }
  return {
    text: `Scrieți fiecare dintre numerele următoare ca produs de doi radicali: ${items(ns.map((n) => `\\sqrt{${n}}`))}.`,
    solution: lines('Descompunem numărul de sub radical în doi factori primi și folosim $\\sqrt{a \\cdot b} = \\sqrt{a} \\cdot \\sqrt{b}$:', ns.map((n) => { const [p, r] = fact(n); return `$\\sqrt{${n}} = \\sqrt{${p} \\cdot ${r}} = \\sqrt{${p}} \\cdot \\sqrt{${r}}$` }).join('; ') + '.'),
    verify: () => ns.every((n) => { const [p, r] = fact(n); return p * r === n && p !== r && close(Math.sqrt(n), Math.sqrt(p) * Math.sqrt(r)) }),
  }
}

const pw2 = (p: number, a: number, r: number, b: number) =>
  [a ? (a === 1 ? `${p}` : `${p}^{${a}}`) : '', b ? (b === 1 ? `${r}` : `${r}^{${b}}`) : ''].filter(Boolean).join(' \\cdot ') || '1'
/** p. 36, ex. 1: quotients of radicals that are perfect squares */
export function quotientPerfect(rng: Rng): Made {
  const plain = (): It => {
    const b = pick(rng, [3, 5, 6, 7, 10, 11, 13, 15]), k = int(rng, 2, 14), s = pick(rng, [1, 1, -1]), a = k * k * b
    return { t: `${sg(s)}\\sqrt{${a}} : \\sqrt{${b}}`, s: `${sg(s)}\\sqrt{${a} : ${b}} = ${sg(s)}\\sqrt{${k * k}} = ${s * k}`, n: (s * Math.sqrt(a)) / Math.sqrt(b), v: s * k }
  }
  const powers = (): It => {
    const [p, r] = shuffle(rng, [2, 3, 5, 7]).slice(0, 2), s = pick(rng, [1, 1, -1])
    for (;;) {
      const f1 = int(rng, 0, 3), f2 = int(rng, 0, 2), d1 = int(rng, 0, 3), d2 = int(rng, 0, 2)
      if (f1 + f2 === 0 || d1 + d2 === 0) continue
      const e1 = f1 + 2 * d1, e2 = f2 + 2 * d2
      return {
        t: `${sg(s)}\\sqrt{${pw2(p, e1, r, e2)}} : \\sqrt{${pw2(p, f1, r, f2)}}`,
        s: `${sg(s)}\\sqrt{${pw2(p, 2 * d1, r, 2 * d2)}} = ${sg(s)}${pw2(p, d1, r, d2)} = ${s * p ** d1 * r ** d2}`,
        n: (s * Math.sqrt(p ** e1 * r ** e2)) / Math.sqrt(p ** f1 * r ** f2), v: s * p ** d1 * r ** d2,
      }
    }
  }
  const its = shuffle(rng, [plain(), plain(), powers(), powers()])
  return {
    text: `Calculați: ${items(its.map((x) => x.t))}.`,
    solution: lines('Folosim $\\sqrt{a} : \\sqrt{b} = \\sqrt{a : b}$ (cu $a, b > 0$); la puteri scădem exponenții aceleiași baze, apoi extragem rădăcina.', ...its.map((x, i) => `${L[i]}) $${x.t} = ${x.s}$`)),
    verify: () => okIts(its),
  }
}

/** p. 36, ex. 2: quotients of radicals, with sums and differences on top */
export function quotientSum(rng: Rng): Made {
  const plain = (): It => {
    const d = pick(rng, [2, 3, 5, 6, 7, 12, 15, 75]), k = int(rng, 2, 15), s1 = pick(rng, [1, -1]), s2 = pick(rng, [1, 1, -1]), a = k * k * d
    const top = `${sg(s1)}\\sqrt{${a}}`, bot = s2 < 0 ? `-\\sqrt{${d}}` : `\\sqrt{${d}}`
    return { t: `\\frac{${top}}{${bot}}`, s: `${sg(s1 * s2)}\\sqrt{\\frac{${a}}{${d}}} = ${sg(s1 * s2)}\\sqrt{${k * k}} = ${s1 * s2 * k}`, n: (s1 * Math.sqrt(a)) / (s2 * Math.sqrt(d)), v: s1 * s2 * k }
  }
  const sum = (coefs: boolean): It => {
    for (;;) {
      const m = pick(rng, [2, 3, 5, 7]), [p, r] = shuffle(rng, [1, 2, 3, 5, 6, 7, 10, 11]).slice(0, 2), s = pick(rng, [1, -1])
      if (p === m || r === m) continue
      const a = coefs ? int(rng, 2, 4) : 1, b = coefs ? int(rng, 2, 4) : 1
      const top = lin([[a, m * p], [s * b, m * r]]), res = lin([[a, p], [s * b, r]])
      return {
        t: `\\frac{${top}}{\\sqrt{${m}}}`,
        s: `\\frac{${kr(a, m * p)}}{\\sqrt{${m}}} ${s < 0 ? '-' : '+'} \\frac{${kr(b, m * r)}}{\\sqrt{${m}}} = ${res}`,
        n: (a * Math.sqrt(m * p) + s * b * Math.sqrt(m * r)) / Math.sqrt(m), v: a * Math.sqrt(p) + s * b * Math.sqrt(r),
      }
    }
  }
  const its = shuffle(rng, [plain(), plain(), sum(false), sum(true)])
  return {
    text: `Calculați: ${items(its.map((x) => x.t))}.`,
    solution: lines('Împărțim fiecare termen de la numărător la numitor, $\\dfrac{\\sqrt{a}}{\\sqrt{b}} = \\sqrt{\\dfrac{a}{b}}$:', ...its.map((x, i) => `${L[i]}) $${x.t} = ${x.s}$`)),
    verify: () => okIts(its),
  }
}

/** p. 36, ex. 4: a number as the quotient of two radicals */
export function asQuotient(rng: Rng): Made {
  type P = { x: Q; shown: string; mid: string }
  const nice = (x: Q) => !isSq(x[0]) && !isSq(x[1])
  const draw = (kind: number): P => {
    for (;;) {
      if (kind === 0) {
        const x = q(int(rng, 2, 15), int(rng, 2, 15))
        if (x[1] > 1 && nice(x)) return { x, shown: qTex(x), mid: '' }
      } else if (kind === 1) {
        const x = q(int(rng, 11, 99), 10)
        if (x[0] % 10 !== 0 && nice(x) && x[1] > 1) return { x, shown: qDec(x) , mid: '' }
      } else {
        const den = pick(rng, [3, 6, 9, 12, 15, 30, 45, 90]), x = q(int(rng, den + 1, 6 * den), den)
        if (x[1] > 1 && nice(x) && ![2, 4, 5, 8, 10, 16, 20, 25].includes(x[1]) && !/^\d+$/.test(qDec(x)) && qDec(x).includes('(')) return { x, shown: qDec(x), mid: '' }
      }
    }
  }
  const ps = [draw(0), draw(0), draw(1), draw(2), draw(2)]
  return {
    text: `Scrieți fiecare dintre numerele următoare sub forma unui cât de doi radicali: ${items(ps.map((p) => `\\sqrt{${p.shown}}`))}.`,
    solution: lines(
      'Scriem numărul de sub radical ca fracție ordinară ireductibilă (zecimalele și fracțiile periodice se transformă în fracții), apoi folosim $\\sqrt{\\dfrac{a}{b}} = \\dfrac{\\sqrt{a}}{\\sqrt{b}}$:',
      ps.map((p, i) => `${L[i]}) $\\sqrt{${p.shown}} = ${p.shown === qTex(p.x) ? '' : `\\sqrt{${qTex(p.x)}} = `}\\dfrac{\\sqrt{${p.x[0]}}}{\\sqrt{${p.x[1]}}}$`).join('; ') + '.',
    ),
    verify: () => ps.every((p) => close(Math.sqrt(qVal(p.x)), Math.sqrt(p.x[0]) / Math.sqrt(p.x[1])) && gcd(p.x[0], p.x[1]) === 1),
  }
}

/** p. 36, ex. 2: a number under the root made of a power or a product and a multiple of a perfect-square root */
export function extractSum(rng: Rng): Made {
  const one = (): It => {
    for (;;) {
      const k = int(rng, 2, 9), m = pick(rng, [2, 3, 5, 6, 7]), N = k * k * m, c = int(rng, 2, 8), d = int(rng, 5, 30), A = N - c * d
      if (A < 4) continue
      const sqA = isSq(A) ? Math.round(Math.sqrt(A)) : 0
      const pow2 = Math.log2(A) % 1 === 0 && A >= 8
      const shownA = sqA ? `${sqA}^2` : pow2 ? `2^{${Math.log2(A)}}` : String(A)
      return {
        t: `\\sqrt{${shownA} + ${c}\\sqrt{${d * d}}}`,
        s: `\\sqrt{${A} + ${c} \\cdot ${d}} = \\sqrt{${A} + ${c * d}} = \\sqrt{${N}} = \\sqrt{${k * k} \\cdot ${m}} = ${kr(k, m)}`,
        n: Math.sqrt(A + c * Math.sqrt(d * d)), v: k * Math.sqrt(m),
      }
    }
  }
  const its = [one(), one(), one()]
  return {
    text: `Scoateți factorii de sub radical: ${items(its.map((x) => x.t))}.`,
    solution: lines('Calculăm mai întâi radicalul din interior, apoi suma de sub radicalul mare; la sfârșit scoatem factorii: $\\sqrt{a^2 b} = a\\sqrt{b}$.', ...its.map((x, i) => `${L[i]}) $${x.t} = ${x.s}$`)),
    verify: () => okIts(its),
  }
}

/** p. 37, ex. 1 b), 2 d), p. 38 ex. 8 a), d), e), j), k): a fraction, a decimal or a periodic decimal as coefficient */
export function insertFractionCoef(rng: Rng): Made {
  type P = { coef: Q; shown: string; m: number; neg: boolean }
  const mk = (kind: number): P => {
    for (;;) {
      const m = pick(rng, [2, 3, 5, 6, 7, 10, 11, 13, 14, 15]), neg = rng() < 0.4
      if (kind === 0) {
        const c = q(int(rng, 1, 8), int(rng, 2, 9))
        if (c[1] > 1 && c[0] < c[1] * 2) return { coef: c, shown: qTex(c), m, neg }
      } else if (kind === 1) {
        const t = int(rng, 2, 9), c = q(t, 10)
        if (t % 10) return { coef: c, shown: qDec(c), m, neg }
      } else {
        const c = q(int(rng, 1, 8), 9)
        return { coef: c, shown: qDec(c), m, neg }
      }
    }
  }
  const ps = shuffle(rng, [mk(0), mk(0), mk(1), mk(2)])
  const rad = (p: P) => q(p.coef[0] * p.coef[0] * p.m, p.coef[1] * p.coef[1])
  return {
    text: `Introduceți factorii sub radical: ${items(ps.map((p) => `${sg(p.neg ? -1 : 1)}${p.shown}\\sqrt{${p.m}}`))}.`,
    solution: lines(
      'Transformăm coeficientul în fracție ordinară și îl ridicăm la pătrat sub radical: $a\\sqrt{b} = \\sqrt{a^2 b}$ pentru $a > 0$; semnul minus rămâne în fața radicalului.',
      ...ps.map((p, i) => {
        const c = qTex(p.coef), s = sg(p.neg ? -1 : 1)
        return `${L[i]}) $${s}${p.shown}\\sqrt{${p.m}} = ${c === p.shown ? '' : `${s}${c}\\sqrt{${p.m}} = `}${s}\\sqrt{\\left(${c}\\right)^2 \\cdot ${p.m}} = ${s}\\sqrt{${qTex(rad(p))}}$`
      }),
    ),
    verify: () => ps.every((p) => close((p.neg ? -1 : 1) * qVal(p.coef) * Math.sqrt(p.m), (p.neg ? -1 : 1) * Math.sqrt(qVal(rad(p))))),
  }
}

type Cmp = { x: string; y: string; why: string; ok: () => boolean }
/** p. 37, ex. 3, 4 a)–c): comparing numbers with radicals */
export function compareRadicals(rng: Rng): Made {
  const rel = (small: boolean) => (small ? '<' : '>')
  const sq = (c: number, m: number) => c * c * m
  const p1 = (): Cmp => {
    for (;;) {
      const a = int(rng, 2, 9), b = int(rng, 2, 9), m = pick(rng, SF), n = pick(rng, SF)
      if (m === n || sq(a, m) === sq(b, n) || Math.abs(sq(a, m) - sq(b, n)) > 120) continue
      const small = sq(a, m) < sq(b, n)
      return { x: kr(a, m), y: kr(b, n), why: `$${kr(a, m)} = \\sqrt{${sq(a, m)}}$ și $${kr(b, n)} = \\sqrt{${sq(b, n)}}$; cum $${sq(a, m)} ${rel(small)} ${sq(b, n)}$, avem $${kr(a, m)} ${rel(small)} ${kr(b, n)}$.`, ok: () => (a * Math.sqrt(m) < b * Math.sqrt(n)) === small }
    }
  }
  const p2 = (): Cmp => {
    for (;;) {
      const a = int(rng, 2, 9), b = int(rng, 2, 9), m = pick(rng, SF), n = pick(rng, SF)
      if (m === n || sq(a, m) === sq(b, n) || Math.abs(sq(a, m) - sq(b, n)) > 120) continue
      const small = sq(a, m) < sq(b, n)
      return {
        x: `-${kr(a, m)}`, y: `-${kr(b, n)}`,
        why: `$${kr(a, m)} = \\sqrt{${sq(a, m)}}$ și $${kr(b, n)} = \\sqrt{${sq(b, n)}}$, deci $${kr(a, m)} ${rel(small)} ${kr(b, n)}$; la numere negative ordinea se schimbă: $-${kr(a, m)} ${rel(!small)} -${kr(b, n)}$.`,
        ok: () => (-a * Math.sqrt(m) < -b * Math.sqrt(n)) === !small,
      }
    }
  }
  const p3 = (): Cmp => {
    for (;;) {
      const d = int(rng, 2, 6), m = pick(rng, SF), c = Math.floor(d * Math.sqrt(m)) + pick(rng, [0, 1])
      if (c < 1) continue
      const small = c * c < sq(d, m)
      return {
        x: `${c} - ${kr(d, m)}`, y: '0',
        why: `$${c} - ${kr(d, m)} ${rel(small)} 0$ este același lucru cu $${c} ${rel(small)} ${kr(d, m)}$; cum $${c}^2 = ${c * c}$ și $\\left(${kr(d, m)}\\right)^2 = ${sq(d, m)}$, relația este adevărată: $${c} - ${kr(d, m)} ${rel(small)} 0$.`,
        ok: () => (c - d * Math.sqrt(m) < 0) === small,
      }
    }
  }
  const p4 = (): Cmp => {
    for (;;) {
      const a = int(rng, 1, 4), b = int(rng, 1, 4), m = pick(rng, [2, 3, 5, 6, 7]), c = Math.floor((a + b) * Math.sqrt(m)) + pick(rng, [0, 1])
      if (c < 1) continue
      const small = c * c < sq(a + b, m)
      return {
        x: `${c} - ${kr(a, m)}`, y: kr(b, m),
        why: `Adunăm $${kr(a, m)}$ în ambii membri: comparăm $${c}$ cu $${kr(a, m)} + ${kr(b, m)} = ${kr(a + b, m)}$. Cum $${c}^2 = ${c * c}$ și $\\left(${kr(a + b, m)}\\right)^2 = ${sq(a + b, m)}$, avem $${c} ${rel(small)} ${kr(a + b, m)}$, deci $${c} - ${kr(a, m)} ${rel(small)} ${kr(b, m)}$.`,
        ok: () => (c - a * Math.sqrt(m) < b * Math.sqrt(m)) === small,
      }
    }
  }
  const p5 = (): Cmp => {
    for (;;) {
      const a = int(rng, 2, 9), m = pick(rng, SF), n = int(rng, 6, 40)
      if (Math.abs(sq(a, m) - n * n) > 200 || sq(a, m) === n * n) continue
      const small = sq(a, m) < n * n
      return { x: kr(a, m), y: String(n), why: `$${kr(a, m)} = \\sqrt{${sq(a, m)}}$ și $${n} = \\sqrt{${n * n}}$; cum $${sq(a, m)} ${rel(small)} ${n * n}$, avem $${kr(a, m)} ${rel(small)} ${n}$.`, ok: () => (a * Math.sqrt(m) < n) === small }
    }
  }
  const ps = shuffle(rng, [p1(), p2(), p3(), p4(), p5()])
  return {
    text: `Comparați numerele: ${ps.map((p, i) => `${L[i]}) $${p.x}$ și $${p.y}$`).join('; ')}.`,
    solution: lines('Introducem factorii sub radical și comparăm numerele de sub radical (două numere pozitive se compară după pătratele lor).', ...ps.map((p, i) => `${L[i]}) ${p.why}`)),
    verify: () => ps.every((p) => p.ok()),
  }
}

/** p. 37, ex. 5: ordering two sets of numbers k√m */
export function orderSets(rng: Rng): Made {
  const set = () => {
    const out: { k: number; m: number }[] = []
    for (let g = 0; out.length < 6 && g < 500; g++) {
      const k = int(rng, 2, 9), m = pick(rng, SF)
      if (k * k * m > 400 || out.some((o) => o.k * o.k * o.m === k * k * m)) continue
      out.push({ k, m })
    }
    return out
  }
  const A = set(), B = set()
  const t = (o: { k: number; m: number }) => kr(o.k, o.m)
  const sorted = (S: typeof A) => [...S].sort((x, y) => x.k * x.k * x.m - y.k * y.k * y.m)
  const intro = (S: typeof A) => S.map((o) => `$${t(o)} = \\sqrt{${o.k * o.k * o.m}}$`).join(', ')
  return {
    text: `Ordonați crescător elementele mulțimilor: $A = \\{${A.map(t).join('; \\ ')}\\}$ și $B = \\{${B.map(t).join('; \\ ')}\\}$.`,
    solution: lines(
      'Introducem factorii sub radical și ordonăm numerele de sub radical.',
      `Mulțimea $A$: ${intro(A)}.`,
      show(`${sorted(A).map(t).join(' < ')}`),
      `Mulțimea $B$: ${intro(B)}.`,
      show(`${sorted(B).map(t).join(' < ')}`),
    ),
    verify: () => [A, B].every((S) => { const s = sorted(S); return s.length === 6 && s.every((o, i) => i === 0 || o.k * Math.sqrt(o.m) > s[i - 1].k * Math.sqrt(s[i - 1].m)) }),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 37, ex. 6: a fraction under the root, reduced first */
export function fractionUnderRoot(rng: Rng): Made {
  const one = (): It => {
    for (;;) {
      const p = int(rng, 1, 15), qq = int(rng, 2, 16), m = pick(rng, [1, 1, 2, 3, 5, 6, 7]), c = int(rng, 2, 12)
      if (gcd(p * p * m, qq * qq) !== 1 || (p === 1 && m === 1) || c * p * p * m > 1500 || c * qq * qq > 1500) continue
      const n = c * p * p * m, d = c * qq * qq
      const res = m === 1 ? qTex(q(p, qq)) : `\\frac{${p === 1 ? '' : p}\\sqrt{${m}}}{${qq}}`
      return {
        t: `\\sqrt{\\frac{${n}}{${d}}}`,
        s: `\\sqrt{\\frac{${p * p * m}}{${qq * qq}}} = ${res}`,
        n: Math.sqrt(n / d), v: (p * Math.sqrt(m)) / qq,
      }
    }
  }
  const its = [one(), one(), one()]
  return {
    text: `Scoateți de sub radical: ${items(its.map((x) => x.t))}.`,
    solution: lines('Simplificăm fracția de sub radical, apoi folosim $\\sqrt{\\dfrac{a}{b}} = \\dfrac{\\sqrt{a}}{\\sqrt{b}}$ și scoatem factorii pătrați perfecți.', ...its.map((x, i) => `${L[i]}) $${x.t} = ${x.s}$`)),
    verify: () => okIts(its),
  }
}

/** p. 37, ex. 7: letters under the root, with modulus when the exponent after taking out is odd */
export function literalModulus(rng: Rng): Made {
  type Lit = { t: string; res: string; f: (a: number, b: number, c: number) => [number, number] }
  const lit = (v: string, h: number) => (h % 2 === 0 ? (h === 2 ? `${v}^2` : `${v}^{${h}}`) : h === 1 ? `|${v}|` : `|${v}^{${h}}|`)
  const pwr = (v: string, e: number) => (e === 1 ? v : `${v}^{${e}}`)
  const kind = (): { k: number; m: number } => {
    for (;;) {
      const k = int(rng, 1, 6), m = pick(rng, [1, 2, 3, 5, 6, 7])
      if (k * k * m > 1) return { k, m }
    }
  }
  const coef = (k: number, m: number) => `${k > 1 || m === 1 ? k : ''}${m > 1 ? `\\sqrt{${m}}` : ''}`
  const single = (): Lit => {
    const { k, m } = kind(), h = int(rng, 1, 4)
    return { t: `\\sqrt{${k * k * m}a^{${2 * h}}}`, res: `${coef(k, m)}${lit('a', h)}`, f: (a) => [Math.sqrt(k * k * m * a ** (2 * h)), k * Math.sqrt(m) * Math.abs(a) ** h] }
  }
  const two = (): Lit => {
    const { k, m } = kind(), h = int(rng, 1, 3), g = int(rng, 1, 3)
    return { t: `\\sqrt{${k * k * m}a^{${2 * h}}b^{${2 * g}}}`, res: `${coef(k, m)}${lit('a', h)}${lit('b', g)}`, f: (a, b) => [Math.sqrt(k * k * m * a ** (2 * h) * b ** (2 * g)), k * Math.sqrt(m) * Math.abs(a) ** h * Math.abs(b) ** g] }
  }
  const fraction = (): Lit => {
    let { k, m } = kind(), d = int(rng, 2, 5)
    while (gcd(k, d) !== 1) { ;({ k, m } = kind()); d = int(rng, 2, 5) }
    const h = int(rng, 1, 3), g = int(rng, 1, 3), j = int(rng, 1, 4)
    return {
      t: `\\sqrt{\\frac{${k * k * m}a^{${2 * h}}b^{${2 * g}}}{${d * d}c^{${2 * j}}}}`,
      res: `\\frac{${coef(k, m)}${lit('a', h)}${lit('b', g)}}{${d}${lit('c', j)}}`,
      f: (a, b, c) => [Math.sqrt((k * k * m * a ** (2 * h) * b ** (2 * g)) / (d * d * c ** (2 * j))), (k * Math.sqrt(m) * Math.abs(a) ** h * Math.abs(b) ** g) / (d * Math.abs(c) ** j)],
    }
  }
  void pwr
  const its = [single(), single(), two(), fraction()]
  return {
    text: `Scoateți factorii de sub radical, scriind condițiile ce se impun (numerele $a$, $b$, $c$ sunt reale, iar numitorii sunt nenuli): ${items(its.map((x) => x.t))}.`,
    solution: lines(
      'Scriem puterile ca pătrate, $x^{2n} = \\left(x^n\\right)^2$, și folosim $\\sqrt{x^2} = |x|$: dacă $n$ este par, $x^n \\geq 0$ și modulul nu mai este necesar; dacă $n$ este impar, rămâne $|x^n|$ (pentru $x \\in \\mathbb{R}$ oarecare).',
      ...its.map((x, i) => `${L[i]}) $${x.t} = ${x.res}$`),
    ),
    verify: () => its.every((x) => [[1.7, 2.3, 0.9], [-1.4, 0.8, -1.6], [-0.7, -2.1, 1.3]].every(([a, b, c]) => { const [l, r] = x.f(a, b, c); return close(l, r) })),
  }
}

/** p. 38, ex. 8 b), g), h), l), m), n): a whole or decimal coefficient before a radical of a fraction or a decimal */
export function insertDecimal(rng: Rng): Made {
  const kFrac = (): It => {
    for (;;) {
      const k = int(rng, 2, 6), p = int(rng, 1, 13), d = int(rng, 2, 20), f = q(p, d)
      if (f[1] === 1 || gcd(p, d) !== 1 || isSq(p) || isSq(d)) continue
      const res = q(k * k * p, d)
      return {
        t: `${k}\\sqrt{\\frac{${p}}{${d}}}`,
        s: `\\sqrt{${k}^2 \\cdot \\frac{${p}}{${d}}} = \\sqrt{\\frac{${k * k * p}}{${d}}}${qTex(res) === `\\frac{${k * k * p}}{${d}}` ? '' : ` = \\sqrt{${qTex(res)}}`}`,
        n: k * Math.sqrt(p / d), v: Math.sqrt(qVal(res)),
      }
    }
  }
  const decInt = (): It => {
    const t = pick(rng, [2, 3, 4, 5, 6, 7, 8, 9]), m = pick(rng, [2, 3, 5, 6, 7, 10]), s = pick(rng, [1, 1, -1])
    return {
      t: `${sg(s)}${dec(t, 1)}\\sqrt{${m}}`,
      s: `${sg(s)}\\sqrt{${dec(t, 1)}^2 \\cdot ${m}} = ${sg(s)}\\sqrt{${dec(t * t, 2)} \\cdot ${m}} = ${sg(s)}\\sqrt{${dec(t * t * m, 2)}}`,
      n: s * (t / 10) * Math.sqrt(m), v: s * Math.sqrt((t * t * m) / 100),
    }
  }
  const decDec = (): It => {
    for (;;) {
      const t = pick(rng, [2, 3, 4, 5, 6, 8]), u = int(rng, 11, 99), s = pick(rng, [1, -1])
      if (u % 10 === 0) continue
      const res = q(t * t * u, 10000)
      return {
        t: `${sg(s)}${dec(t, 1)}\\sqrt{${dec(u, 2)}}`,
        s: `${sg(s)}\\sqrt{${dec(t, 1)}^2 \\cdot ${dec(u, 2)}} = ${sg(s)}\\sqrt{${dec(t * t, 2)} \\cdot ${dec(u, 2)}} = ${sg(s)}\\sqrt{${qDec(res)}}`,
        n: s * (t / 10) * Math.sqrt(u / 100), v: s * Math.sqrt(qVal(res)),
      }
    }
  }
  const periodic = (): It => {
    const k = int(rng, 2, 9), n = pick(rng, [1, 2, 4, 5, 7, 8]), s = pick(rng, [1, -1]), r = q(k * k * n, 9)
    return {
      t: `${sg(s)}${k}\\sqrt{${qDec(q(n, 9))}}`,
      s: `${sg(s)}\\sqrt{${k}^2 \\cdot ${qDec(q(n, 9))}} = ${sg(s)}\\sqrt{${k * k} \\cdot ${qTex(q(n, 9))}} = ${sg(s)}\\sqrt{${qTex(r)}}`,
      n: s * k * Math.sqrt(n / 9), v: s * Math.sqrt(qVal(r)),
    }
  }
  const its = shuffle(rng, [kFrac(), decInt(), decDec(), periodic()])
  return {
    text: `Introduceți factorii sub radical: ${items(its.map((x) => x.t))}.`,
    solution: lines('Ridicăm coeficientul la pătrat sub radical, $a\\sqrt{b} = \\sqrt{a^2 b}$ pentru $a > 0$ (semnul minus rămâne în fața radicalului), apoi efectuăm calculele de sub radical.', ...its.map((x, i) => `${L[i]}) $${x.t} = ${x.s}$`)),
    verify: () => okIts(its),
  }
}

/** p. 38, ex. 9: factors with letters under the root, positive letters */
export function insertLiteral(rng: Rng): Made {
  type Lit = { t: string; res: string; f: (x: number, y: number) => [number, number] }
  const pw = (v: string, e: number) => (e === 0 ? '' : e === 1 ? v : `${v}^{${e}}`)
  const kinds: (() => Lit)[] = [
    () => { const m = pick(rng, [2, 3, 5, 6, 7]); return { t: `x\\sqrt{${m}}`, res: `\\sqrt{${m}x^2}`, f: (x) => [x * Math.sqrt(m), Math.sqrt(m * x * x)] } },
    () => { const c = int(rng, 2, 6), m = pick(rng, [2, 3, 5, 7, 15]), h = int(rng, 1, 3); return { t: `-${c}a${h > 1 ? `^{${h}}` : ''}\\sqrt{${m}}`, res: `-\\sqrt{${c * c * m}a^{${2 * h}}}`, f: (a) => [-c * a ** h * Math.sqrt(m), -Math.sqrt(c * c * m * a ** (2 * h))] } },
    () => { const c = int(rng, 2, 5), m = pick(rng, [2, 3, 5]), h = int(rng, 1, 3); return { t: `${c}x^{${h}}\\sqrt{${m}x}`, res: `\\sqrt{${c * c * m}x^{${2 * h + 1}}}`, f: (x) => [c * x ** h * Math.sqrt(m * x), Math.sqrt(c * c * m * x ** (2 * h + 1))] } },
    () => { const m = pick(rng, [2, 3, 5, 6]), c = int(rng, 2, 4); return { t: `${c}b\\sqrt{\\frac{${m}a^2}{b}}`, res: `\\sqrt{${c * c * m}a^2b}`, f: (a, b) => [c * b * Math.sqrt((m * a * a) / b), Math.sqrt(c * c * m * a * a * b)] } },
    () => { const c = int(rng, 2, 5), m = pick(rng, [2, 3, 5, 7]); return { t: `${c}${pw('a', 2)}b\\sqrt{${m}b}`, res: `\\sqrt{${c * c * m}a^4b^3}`, f: (a, b) => [c * a * a * b * Math.sqrt(m * b), Math.sqrt(c * c * m * a ** 4 * b ** 3)] } },
  ]
  const its = shuffle(rng, [...kinds]).slice(0, 4).map((k) => k())
  return {
    text: `Introduceți factorii sub radical, punând condițiile necesare ($x > 0$, $a > 0$, $b > 0$): ${items(its.map((x) => x.t))}.`,
    solution: lines('Pentru $a > 0$ avem $a\\sqrt{b} = \\sqrt{a^2 b}$; factorii cu litere se ridică și ei la pătrat, $x^n = \\sqrt{x^{2n}}$; un factor negativ lasă semnul minus în fața radicalului.', ...its.map((x, i) => `${L[i]}) $${x.t} = ${x.res}$`)),
    verify: () => its.every((x) => [[1.7, 2.3], [0.6, 1.4], [3.1, 0.8]].every(([a, b]) => { const [l, r] = x.f(a, b); return close(l, r) })),
  }
}

type El = { c: number; m: number }
const elVal = (e: El) => e.c * Math.sqrt(e.m)
/** p. 38, ex. 10, 11: sums of absolute values of numbers with radicals */
export function absSums(rng: Rng): Made {
  const one = (): { t: string; steps: string; n: number; v: number } => {
    for (;;) {
      const [m1, m2] = shuffle(rng, SF).slice(0, 2)
      const pool: El[] = [{ c: 1, m: m1 }, { c: 1, m: m2 }, { c: int(rng, 2, 3), m: m2 }, { c: int(rng, 2, 7), m: 1 }]
      const count = pick(rng, [3, 3, 4])
      const terms: { x: El; y: El; sy: number; val: number }[] = []
      for (let g = 0; terms.length < count && g < 200; g++) {
        const [x, y] = shuffle(rng, [...pool]).slice(0, 2), sy = pick(rng, [1, -1, -1])
        const val = elVal(x) + sy * elVal(y)
        if (x.m === y.m || Math.abs(val) < 1e-6 || terms.some((o) => o.x === x && o.y === y)) continue
        terms.push({ x, y, sy, val })
      }
      if (terms.length < count) continue
      const signs = terms.map((_, i) => (i === 0 ? 1 : pick(rng, [1, -1])))
      const tex = (tm: (typeof terms)[0]) => lin([[tm.x.c, tm.x.m], [tm.sy * tm.y.c, tm.y.m]])
      let total = new Map() as ReturnType<typeof exact>
      const opened: string[] = [], why: string[] = []
      terms.forEach((tm, i) => {
        const raw = addExact(exact(tm.x.c, 1, tm.x.m), exact(tm.sy * tm.y.c, 1, tm.y.m))
        const pos = tm.val > 0, abs = pos ? raw : addExact(new Map(), raw, -1)
        total = addExact(total, abs, signs[i])
        const X = tm.x.c * tm.x.c * tm.x.m, Y = tm.y.c * tm.y.c * tm.y.m
        const pair = pos ? [tm.x, tm.y, tm.sy] : [tm.y, tm.x, tm.sy]
        void pair
        const bigger = pos ? 'primul' : 'al doilea'
        const openTex = pos ? tex(tm) : lin([[tm.y.c * (-tm.sy), tm.y.m], [-tm.x.c, tm.x.m]].sort((a, b) => b[0] - a[0]) as [number, number][])
        opened.push(`${i === 0 ? '' : signs[i] < 0 ? ' - ' : ' + '}\\left(${openTex}\\right)`)
        why.push(tm.sy > 0
          ? `$${tex(tm)} > 0$ (ambii termeni sunt pozitivi), deci $|${tex(tm)}| = ${tex(tm)}$`
          : `$${kr(tm.x.c, tm.x.m)} = \\sqrt{${X}}$ și $${kr(tm.y.c, tm.y.m)} = \\sqrt{${Y}}$; cum $${X} ${X > Y ? '>' : '<'} ${Y}$, ${bigger} număr este mai mare, deci $|${tex(tm)}| = ${openTex}$`)
      })
      const expr = terms.map((tm, i) => `${i === 0 ? '' : signs[i] < 0 ? ' - ' : ' + '}\\left|${tex(tm)}\\right|`).join('')
      const n = terms.reduce((s, tm, i) => s + signs[i] * Math.abs(elVal(tm.x) + tm.sy * elVal(tm.y)), 0)
      return { t: expr, steps: `${why.map((w, i) => `(${i + 1}) ${w}.`).join(' ')}\n\n${show(`${expr} = ${opened.join('')} = ${exactTex(total)}`)}`, n, v: exactValue(total) }
    }
  }
  const its = [one(), one()]
  return {
    text: `Calculați: ${items(its.map((x) => x.t))}.`,
    solution: lines('Aflăm semnul numărului din fiecare modul (comparăm termenii după pătratele lor), apoi scriem modulul fără bare: $|a| = a$ dacă $a \\geq 0$ și $|a| = -a$ dacă $a < 0$.', ...its.map((x, i) => `${L[i]}) ${x.steps}`)),
    verify: () => its.every((x) => close(x.n, x.v)),
  }
}

/** p. 38, ex. 12 A: an integer against k√m, the squares differing by little */
export function compareClose(rng: Rng): Made {
  const one = () => {
    for (;;) {
      const k = int(rng, 2, 9), m = pick(rng, SF), N = k * k * m, n = Math.round(Math.sqrt(N))
      if (n < 5 || Math.abs(N - n * n) > 4) continue
      const radFirst = rng() < 0.5
      const [x, y] = radFirst ? [kr(k, m), String(n)] : [String(n), kr(k, m)]
      const [sx, sy] = radFirst ? [N, n * n] : [n * n, N]
      const rel = sx < sy ? '<' : '>'
      return {
        x, y,
        why: `$${kr(k, m)} = \\sqrt{${N}}$ și $${n} = \\sqrt{${n * n}}$; cum $${sx} ${rel} ${sy}$, avem $x ${rel} y$.`,
        ok: () => ((radFirst ? k * Math.sqrt(m) : n) < (radFirst ? n : k * Math.sqrt(m))) === (rel === '<'),
        key: `${k},${m},${radFirst}`,
      }
    }
  }
  const ps: ReturnType<typeof one>[] = []
  while (ps.length < 4) { const p = one(); if (!ps.some((o) => o.key === p.key)) ps.push(p) }
  return {
    text: `Comparați numerele reale $x$ și $y$: ${ps.map((p, i) => `${L[i]}) $x = ${p.x}$ și $y = ${p.y}$`).join('; ')}.`,
    solution: lines('Scriem ambele numere ca radicali (introducem factorii sub radical) și comparăm numerele de sub radical.', ...ps.map((p, i) => `${L[i]}) ${p.why}`)),
    verify: () => ps.every((p) => p.ok()),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 38, ex. 13: sums of two moduli with a letter, on a given range */
export function absParam(rng: Rng): Made {
  const m1 = pick(rng, [2, 3, 5, 7]), a = int(rng, 1, 3), c = kr(a, m1), up = rng() < 0.5
  const m2 = pick(rng, [2, 3, 5, 6, 7]), p = int(rng, 2, 6), N = p * p * m2
  const xa = (a * Math.sqrt(m1) + 0.9) * (up ? 1 : -1)
  return {
    text: `Calculați: a) $\\left|x + ${c}\\right| + \\left|x - ${c}\\right|$, unde $x \\in \\mathbb{R}$ și $x ${up ? '\\geq' : '\\leq -'} ${c}$; b) $\\left|${p}x - \\sqrt{${N}}\\right| + \\left|${p}x + \\sqrt{${N}}\\right|$, unde $x \\in \\mathbb{R}$ și $|x| < \\sqrt{${m2}}$.`,
    solution: lines(
      up
        ? `a) Pentru $x \\geq ${c}$ avem $x - ${c} \\geq 0$ și $x + ${c} > 0$, deci ambele module se scriu fără bare: $(x + ${c}) + (x - ${c}) = 2x$.`
        : `a) Pentru $x \\leq -${c}$ avem $x + ${c} \\leq 0$ și $x - ${c} < 0$, deci în fiecare modul schimbăm semnul: $-(x + ${c}) - (x - ${c}) = -2x$.`,
      `b) $\\sqrt{${N}} = \\sqrt{${p * p} \\cdot ${m2}} = ${kr(p, m2)}$. Din $|x| < \\sqrt{${m2}}$ rezultă $|${p}x| < ${kr(p, m2)}$, adică $-${kr(p, m2)} < ${p}x < ${kr(p, m2)}$. Atunci $${p}x - ${kr(p, m2)} < 0$ și $${p}x + ${kr(p, m2)} > 0$:`,
      show(`\\left(${kr(p, m2)} - ${p}x\\right) + \\left(${p}x + ${kr(p, m2)}\\right) = ${kr(2 * p, m2)}`),
    ),
    verify: () => {
      const lhsA = Math.abs(xa + a * Math.sqrt(m1)) + Math.abs(xa - a * Math.sqrt(m1))
      const okA = close(lhsA, up ? 2 * xa : -2 * xa)
      const okB = [0.6, -0.3, 0.95, -0.99].every((f) => { const x = f * Math.sqrt(m2); return close(Math.abs(p * x - Math.sqrt(N)) + Math.abs(p * x + Math.sqrt(N)), 2 * p * Math.sqrt(m2)) })
      return okA && okB
    },
  }
}

type Sq = { c: number; m: number; n: number; flip: boolean; s: number }
/** an expression of terms √((√(c²m) − n)²), with signs, and its exact value */
function squareTerms(rng: Rng, ms: number[], cs: number[], signed: boolean) {
  const terms: Sq[] = ms.map((m, i) => {
    const c = cs[i], n = Math.floor(c * Math.sqrt(m)) + pick(rng, [0, 1])
    return { c, m, n, flip: rng() < 0.5, s: signed && i > 0 ? pick(rng, [1, -1]) : 1 }
  })
  const rad = (t: Sq) => `\\sqrt{${t.c * t.c * t.m}}`
  const inside = (t: Sq) => (t.flip ? `${t.n} - ${rad(t)}` : `${rad(t)} - ${t.n}`)
  const lead = (t: Sq, i: number) => (i === 0 ? '' : t.s < 0 ? ' - ' : ' + ')
  let total = new Map() as ReturnType<typeof exact>
  const why: string[] = []
  terms.forEach((t) => {
    const above = t.n > t.c * Math.sqrt(t.m)
    const abs = above ? lin([[t.n, 1], [-t.c, t.m]]) : lin([[t.c, t.m], [-t.n, 1]])
    total = addExact(total, above ? addExact(exact(t.n, 1, 1), exact(-t.c, 1, t.m)) : addExact(exact(t.c, 1, t.m), exact(-t.n, 1, 1)), t.s)
    const X = t.c * t.c * t.m
    why.push(`$\\sqrt{\\left(${inside(t)}\\right)^2} = \\left|${inside(t)}\\right| = ${abs}$, pentru că $${X} ${above ? '<' : '>'} ${t.n * t.n}$ (adică $\\sqrt{${X}} ${above ? '<' : '>'} ${t.n}$)${t.c > 1 ? ` și $\\sqrt{${X}} = ${kr(t.c, t.m)}$` : ''}`)
  })
  const expr = terms.map((t, i) => `${lead(t, i)}\\sqrt{\\left(${inside(t)}\\right)^2}`).join('')
  const n = terms.reduce((sum, t) => sum + t.s * Math.sqrt((t.c * Math.sqrt(t.m) - t.n) ** 2), 0)
  const vals = terms.map((t, i) => `${lead(t, i)}\\left(${t.n > t.c * Math.sqrt(t.m) ? lin([[t.n, 1], [-t.c, t.m]]) : lin([[t.c, t.m], [-t.n, 1]])}\\right)`).join('')
  return { expr, why, n, v: exactValue(total), res: `${expr} = ${vals} = ${exactTex(total)}` }
}

/** p. 38, ex. 14: sums of square roots of squares, all with a plus */
export function rootsOfSquares(rng: Rng): Made {
  const ms1 = pick(rng, [2, 3, 5, 6, 7])
  const ms2 = pick(rng, [2, 3, 5, 6, 7])
  const A = squareTerms(rng, [ms1, ms1], [1, 1], false)
  const B = squareTerms(rng, [ms2, ms2, ms2], [int(rng, 2, 3), int(rng, 1, 5), int(rng, 3, 5)], false)
  const its = [A, B]
  return {
    text: `Calculați: ${items(its.map((x) => x.expr))}.`,
    solution: lines('Folosim $\\sqrt{a^2} = |a|$ și aflăm semnul fiecărei diferențe comparând numerele după pătratele lor.', ...its.map((x, i) => `${L[i]}) ${x.why.join('; ')}.\n\n${show(x.res)}`)),
    verify: () => its.every((x) => close(x.n, x.v)),
  }
}

/** p. 38, ex. 15: four square roots of squares with plus and minus between them */
export function rootsOfSquaresSigned(rng: Rng): Made {
  const m = pick(rng, [2, 3, 5, 6, 7])
  const A = squareTerms(rng, [m, m, m, m], [2, 3, 4, 5], true)
  const [m1, m2, m3] = shuffle(rng, [2, 3, 5, 6, 7, 10]).slice(0, 3)
  const B = squareTerms(rng, [m1, m2, m2, m3], [1, 1, 1, 1], true)
  const its = [A, B]
  return {
    text: `Calculați valorile numerelor de mai jos, pentru fiecare caz în parte: ${its.map((x, i) => `${L[i]}) $x = ${x.expr}$`).join('; ')}.`,
    solution: lines('Folosim $\\sqrt{a^2} = |a|$ și comparăm fiecare număr cu rădăcina pătrată din el; la sfârșit adunăm termenii asemenea.', ...its.map((x, i) => `${L[i]}) ${x.why.join('; ')}.\n\n${show(x.res)}`)),
    verify: () => its.every((x) => close(x.n, x.v)),
  }
}

/** p. 39, ex. 16: the sum of an arithmetic progression under the root, for a given n */
export function arithmeticUnderRoot(rng: Rng): Made {
  const n = int(rng, 6, 40), v1 = rng() < 0.5
  const tri = (n * (n + 1)) / 2
  if (v1) {
    return {
      text: `Calculați numărul $a = \\sqrt{\\left|-2-4-6-\\ldots-2n\\right| - \\left|-n\\right|}$ pentru $n = ${n}$.`,
      solution: lines(
        `Suma din primul modul: $-2-4-\\ldots-${2 * n} = -2(1 + 2 + \\ldots + ${n}) = -2 \\cdot \\frac{${n} \\cdot ${n + 1}}{2} = -${n * (n + 1)}$.`,
        show(`a = \\sqrt{\\left|-${n * (n + 1)}\\right| - \\left|-${n}\\right|} = \\sqrt{${n * (n + 1)} - ${n}} = \\sqrt{${n * n}} = ${n}`),
      ),
      verify: () => { let s = 0; for (let i = 1; i <= n; i++) s -= 2 * i; return close(Math.sqrt(Math.abs(s) - Math.abs(-n)), n) },
    }
  }
  return {
    text: `Calculați numărul $a = \\sqrt{2 \\cdot \\left|-1-2-3-\\ldots-n\\right| - \\left|-n\\right|}$ pentru $n = ${n}$.`,
    solution: lines(
      `Suma din modul: $-1-2-\\ldots-${n} = -\\frac{${n} \\cdot ${n + 1}}{2} = -${tri}$.`,
      show(`a = \\sqrt{2 \\cdot \\left|-${tri}\\right| - \\left|-${n}\\right|} = \\sqrt{${2 * tri} - ${n}} = \\sqrt{${n * n}} = ${n}`),
    ),
    verify: () => { let s = 0; for (let i = 1; i <= n; i++) s -= i; return close(Math.sqrt(2 * Math.abs(s) - Math.abs(-n)), n) },
  }
}

/** p. 39, ex. 17: the number of terms of a sum of powers of √a */
export function geometricRoots(rng: Rng): Made {
  const a = pick(rng, [2, 3, 5, 6, 7]), M = int(rng, 2, 4), c = (a ** M - 1) / (a - 1), n = 2 * M - 1
  return {
    text: `Determinați numărul natural $n$ pentru care $\\sqrt{${a}} + \\sqrt{${a}^2} + \\sqrt{${a}^3} + \\sqrt{${a}^4} + \\ldots + \\sqrt{${a}^{n+1}} = ${c}\\left(${a} + \\sqrt{${a}}\\right)$.`,
    solution: lines(
      `Termenii cu exponent par sunt întregi, $\\sqrt{${a}^{2k}} = ${a}^k$, iar cei cu exponent impar au forma $${a}^{k}\\sqrt{${a}}$. Pentru $n + 1 = 2M$ grupăm:`,
      show(`\\left(${a} + ${a}^2 + \\ldots + ${a}^M\\right) + \\sqrt{${a}}\\left(1 + ${a} + \\ldots + ${a}^{M-1}\\right) = \\frac{${a}^M - 1}{${a - 1}}\\left(${a} + \\sqrt{${a}}\\right)`),
      `Din $\\frac{${a}^M - 1}{${a - 1}} = ${c}$ obținem $${a}^M = ${a ** M}$, deci $M = ${M}$ și $n + 1 = ${2 * M}$.`,
      show(`n = ${n}`),
      `(Dacă $n + 1$ ar fi impar, partea irațională ar avea alt coeficient decât cea rațională, iar egalitatea nu s-ar putea realiza.)`,
    ),
    verify: () => { let s = 0; for (let k = 1; k <= n + 1; k++) s += Math.sqrt(a ** k); return close(s, c * (a + Math.sqrt(a))) && (n + 1) % 2 === 0 },
  }
}

/** p. 39, ex. 18: the rational number n of three rationals with abc = 1 */
export function superRational(rng: Rng): Made {
  const pool: Q[] = [q(2), q(3), q(1, 2), q(1, 3), q(2, 3), q(3, 2), q(5, 2), q(3, 4), q(4, 3), q(1, 4), q(4, 5)]
  const [a, b] = shuffle(rng, pool).slice(0, 2), c = qDiv(q(1), qMul(a, b))
  const v = qMul(qMul(qAddOne(a), qAddOne(b)), qAddOne(c))
  const [x, y, z] = [qVal(a), qVal(b), qVal(c)]
  return {
    text: `Fie $a = ${qTex(a)}$, $b = ${qTex(b)}$, $c = ${qTex(c)}$, numere raționale cu $abc = 1$. Calculați $n = \\sqrt{\\left(\\dfrac{1}{a} + b + c + 1\\right)\\left(\\dfrac{1}{b} + a + c + 1\\right)\\left(\\dfrac{1}{c} + a + b + 1\\right)}$ și arătați că este număr rațional.`,
    solution: lines(
      'Din $abc = 1$ avem $\\dfrac{1}{a} = bc$, $\\dfrac{1}{b} = ac$, $\\dfrac{1}{c} = ab$. Atunci $\\dfrac{1}{a} + b + c + 1 = bc + b + c + 1 = (b + 1)(c + 1)$, și la fel pentru celelalte două:',
      show('n = \\sqrt{(b+1)(c+1) \\cdot (a+1)(c+1) \\cdot (a+1)(b+1)} = \\sqrt{\\left[(a+1)(b+1)(c+1)\\right]^2} = (a+1)(b+1)(c+1)'),
      show(`n = \\left(${qTex(a)} + 1\\right)\\left(${qTex(b)} + 1\\right)\\left(${qTex(c)} + 1\\right) = ${qPar(q(a[0] + a[1], a[1]))} \\cdot ${qPar(q(b[0] + b[1], b[1]))} \\cdot ${qPar(q(c[0] + c[1], c[1]))} = ${qTex(v)}`),
    ),
    verify: () => close(Math.sqrt((1 / x + y + z + 1) * (1 / y + x + z + 1) * (1 / z + x + y + 1)), qVal(v)) && close(x * y * z, 1),
  }
}
const qAddOne = (a: Q) => qSub(a, q(-1))

/** p. 39, ex. 19: sum of roots of quotients with periodic decimals */
export function periodicRoots(rng: Rng): Made {
  const count = int(rng, 2, 4), start = int(rng, 1, 2)
  const num = (k: number) => '5'.repeat(k)
  const den = (k: number) => `0{,}0(${'0'.repeat(k - 1)}2)`
  const root = (k: number) => (5 * (10 ** k - 1)) / 3
  const parts = Array.from({ length: count }, (_, i) => i + start)
  const total = parts.reduce((s, k) => s + root(k), 0)
  const inv = (k: number) => 10 * (10 ** k - 1) / 2
  return {
    text: `Arătați că numărul $x = ${parts.map((k) => `\\sqrt{\\dfrac{${num(k)}}{${den(k)}}}`).join(' + ')}$ este natural și calculați-l.`,
    solution: lines(
      `Transformăm zecimalele periodice în fracții: ${parts.map((k) => `$${den(k)} = \\dfrac{2}{${10 * (10 ** k - 1)}} = \\dfrac{1}{${inv(k)}}$`).join(', ')}. Împărțirea la o fracție înseamnă înmulțire cu inversa ei:`,
      ...parts.map((k) => `$\\sqrt{\\dfrac{${num(k)}}{${den(k)}}} = \\sqrt{${num(k)} \\cdot ${inv(k)}} = \\sqrt{${Number(num(k)) * inv(k)}} = ${root(k)}$`),
      show(`x = ${parts.map(root).join(' + ')} = ${total}`),
    ),
    verify: () => parts.every((k) => Number.isInteger(root(k)) && Number(num(k)) * inv(k) === root(k) ** 2) && close(parts.reduce((s, k) => s + Math.sqrt(Number(num(k)) / (2 / (10 * (10 ** k - 1)))), 0), total),
  }
}

/** p. 39, ex. 21: √((x−a)(x−a−1)(x−a−2)(x−a−3)+1) for a given x */
export function fourProductSquare(rng: Rng): Made {
  const a = int(rng, 1, 4), x = q(int(rng, -8, 18), pick(rng, [1, 2, 2, 3]))
  const S = 2 * a + 3, P = a * (a + 3)
  const t = qSub(qMul(x, x), qSub(qMul(q(S), x), q(P + 1)))
  const f = (j: number) => `\\left(x - ${a + j}\\right)`
  const xv = qVal(x)
  return {
    text: `Calculați $A = \\sqrt{\\left(x - ${a}\\right)\\left(x - ${a + 1}\\right)\\left(x - ${a + 2}\\right)\\left(x - ${a + 3}\\right) + 1}$ pentru $x = ${qTex(x)}$.`,
    solution: lines(
      `Grupăm primul factor cu ultimul și cei doi din mijloc: $${f(0)}${f(3)} = x^2 - ${S}x + ${P}$ și $${f(1)}${f(2)} = x^2 - ${S}x + ${P + 2}$.`,
      `Notăm $t = x^2 - ${S}x + ${P}$. Atunci expresia de sub radical este $t(t + 2) + 1 = t^2 + 2t + 1 = (t + 1)^2$, deci:`,
      show(`A = \\sqrt{\\left(x^2 - ${S}x + ${P + 1}\\right)^2} = \\left|x^2 - ${S}x + ${P + 1}\\right|`),
      show(`A = \\left|\\left(${qTex(x)}\\right)^2 - ${S} \\cdot \\left(${qTex(x)}\\right) + ${P + 1}\\right| = \\left|${qTex(t)}\\right| = ${qTex(q(Math.abs(t[0]), t[1]))}`),
    ),
    verify: () => close(Math.sqrt((xv - a) * (xv - a - 1) * (xv - a - 2) * (xv - a - 3) + 1), Math.abs(qVal(t))),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-c-mul-div', label: 'Produsul și câtul radicalilor (Mate 2000+)', topic: 'Algebră', joins: 'vii-real-mul-div',
    forms: {
      1: [productPerfect, fractionDecimalProduct, singleRadical, twoRadicals, quotientPerfect, quotientSum, asQuotient],
      2: [],
      3: [],
    },
  },
  {
    id: 'vii-m2000-c-factors', label: 'Scoaterea și introducerea factorilor (Mate 2000+)', topic: 'Algebră', joins: 'vii-factor-root',
    forms: {
      1: [extractSum, insertFractionCoef, compareRadicals, orderSets],
      2: [fractionUnderRoot, literalModulus, insertDecimal, insertLiteral, absSums, compareClose],
      3: [absParam, rootsOfSquares, rootsOfSquaresSigned, arithmeticUnderRoot, geometricRoots, superRational, periodicRoots, fourProductSquare],
    },
  },
]

export type { Form }
