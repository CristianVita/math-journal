// Grade VII algebra after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Algebra\2 Multimea numerelor reale (p. 14-38)`): lesson 2.10, the geometric mean of
// two positive reals (pp. 33–34). One new kind, `vii-geometric-mean`. Levels by the stars: ex. 1–3 have *, ex. 4–15
// have ** and the page has no ***, so the problems (ex. 11–15) go to level 3. Left out: ex. 3 and 9–10 (weighted
// means, lesson 2.9) and ex. 8 a) (whole numbers, grade VI). Each form names its exercise.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, pick, shuffle, type Rng } from './tex'
import { q, qAdd, qDec, qMul, qTex, qVal, type Q } from './ratUtil'
import { L, chain, close, collect, draw, evalSum, items, lines, polyTex, radPool, split, type Poly } from './grade7puisor5'

const MG = 'Media geometrică (proporțională) a numerelor pozitive $a$ și $b$ este $m_g = \\sqrt{a \\cdot b}$, iar media aritmetică este $m_a = \\frac{a + b}{2}$.'
const finite = (d: number) => { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1 }
/** a rational as the book writes it: a decimal when it is short, else a fraction */
const num = (x: Q) => (finite(x[1]) && qDec(x).length <= 7 ? qDec(x) : qTex(x))
const polyVal = (p: Poly) => p.reduce((s, t) => s + qVal(t.c) * Math.sqrt(t.m), 0)
const scale = (p: Poly, c: Q): Poly => p.map((t) => ({ ...t, c: qMul(t.c, c) }))
/** √x for a rational x > 0, with the factors taken out and no root in the denominator */
function rootQ(x: Q): Poly {
  const [s, r] = split(x[0] * x[1])
  return [{ c: q(s, x[1]), m: r }]
}
const kw = (k: number) => (k === 1 ? '' : `${k}`)

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 33, ex. 1: the arithmetic mean of several numbers */
export function arithmeticMean(rng: Rng): Made {
  type It = { t: string; s: string; r: string; v: number }
  const plain = (): It => {
    for (;;) {
      const n = int(rng, 3, 5), dec = rng() < 0.4
      const xs: Q[] = Array.from({ length: n }, () => (dec ? q(int(rng, 1, 40), pick(rng, [10, 100])) : q(int(rng, -9, 12))))
      if (new Set(xs.map((x) => x.join())).size < n) continue
      const S = xs.reduce((a, b) => qAdd(a, b), q(0)), v = qMul(S, q(1, n))
      const ws = xs.map(qDec)
      const sum = ws.map((w, i) => (i === 0 ? w : w.startsWith('-') ? ` + \\left(${w}\\right)` : ` + ${w}`)).join('')
      return { t: ws.join('; '), s: `m_a = \\frac{${sum}}{${n}} = \\frac{${qDec(S)}}{${n}} = ${num(v)}`, r: num(v), v: qVal(v) }
    }
  }
  const roots = (): It => {
    for (;;) {
      const m = pick(rng, [2, 3, 5]), n = int(rng, 3, 4)
      const ss = shuffle(rng, [1, 2, 3, 4, 5, 6]).slice(0, n).filter((s) => s * s * m <= 200)
      if (ss.length < 3) continue
      const tot = ss.reduce((a, b) => a + b, 0)
      const res: Poly = [{ c: q(tot, ss.length), m }]
      const ws = ss.map((s) => `\\sqrt{${s * s * m}}`)
      return { t: ws.join('; '), s: chain(`m_a = \\frac{${ws.join(' + ')}}{${ss.length}}`, `\\frac{${ss.map((s) => `${kw(s)}\\sqrt{${m}}`).join(' + ')}}{${ss.length}}`, `\\frac{${tot}\\sqrt{${m}}}{${ss.length}}`, polyTex(res)), r: polyTex(res), v: polyVal(res) }
    }
  }
  const mixed = (): It => {
    for (;;) {
      const m = pick(rng, [2, 3, 5]), n = int(rng, 4, 5)
      const xs: Poly[] = Array.from({ length: n }, () => {
        const k = pick(rng, ['c', 'neg', 'sum', 'int'] as const), c = int(rng, 1, 4)
        if (k === 'c') return [{ c: q(c), m }]
        if (k === 'neg') return [{ c: q(-c), m }]
        if (k === 'int') return [{ c: q(int(rng, 1, 5)), m: 1 }]
        return [{ c: q(c), m }, { c: q(-int(rng, 1, 3)), m: 1 }]
      })
      const ws = xs.map((p) => polyTex(p))
      if (new Set(ws).size < n) continue
      const S = collect(xs.flat())
      if (!S.length) continue
      const res = scale(S, q(1, n))
      const sum = xs.map((p, i) => (i === 0 ? ws[i] : p.length > 1 || p[0].c[0] < 0 ? ` + \\left(${ws[i]}\\right)` : ` + ${ws[i]}`)).join('')
      return { t: ws.join('; '), s: chain(`m_a = \\frac{${sum}}{${n}}`, `\\frac{${polyTex(S)}}{${n}}`), r: polyTex(res), v: polyVal(res) }
    }
  }
  const its = shuffle(rng, [plain, roots, mixed]).slice(0, 2).map((f) => f())
  return {
    text: `Să se calculeze media aritmetică a numerelor: ${items(its.map((x) => x.t))}.`,
    solution: lines('Media aritmetică a $n$ numere este suma lor împărțită la $n$.', ...its.map((x, i) => `${L[i]}) $${x.s}$`)),
    verify: () => its.every((x) => close(x.v, evalSum(x.r))),
  }
}

/** p. 33, ex. 2: the geometric mean of two numbers */
export function geometricMean(rng: Rng): Made {
  type It = { t: string; s: string; r: string; v: number }
  const fromQ = (a: Q, b: Q, wa = num(a), wb = num(b)): It => {
    const P = qMul(a, b), res = rootQ(P)
    return { t: `$${wa}$ și $${wb}$`, s: chain(`m_g = \\sqrt{${wa} \\cdot ${wb}}`, `\\sqrt{${num(P)}}`, polyTex(res)), r: polyTex(res), v: Math.sqrt(qVal(a) * qVal(b)) }
  }
  const shapes: (() => It | null)[] = [
    // a perfect square: 5 and 180
    () => { const a = int(rng, 2, 7), k = int(rng, 2, 6); return a * k * k > 300 ? null : fromQ(q(a), q(a * k * k)) },
    // decimals: 2 and 0,32
    () => { const a = int(rng, 2, 8), k = int(rng, 1, 6), b = q(a * k * k, 100); return finite(b[1]) && qVal(b) !== a ? fromQ(q(a), b) : null },
    // not a square: 8 and 6
    () => { const a = int(rng, 2, 12), b = int(rng, 2, 12); const P = a * b; return a === b || Number.isInteger(Math.sqrt(P)) ? null : fromQ(q(a), q(b)) },
    // two roots: √27 and √12
    () => {
      const m = pick(rng, [2, 3, 5, 7]), [s, r] = shuffle(rng, [1, 2, 3, 4, 5]).slice(0, 2), A = s * s * m, B = r * r * m
      const v = s * r * m
      return { t: `$\\sqrt{${A}}$ și $\\sqrt{${B}}$`, s: chain(`m_g = \\sqrt{\\sqrt{${A}} \\cdot \\sqrt{${B}}}`, `\\sqrt{\\sqrt{${A * B}}}`, `\\sqrt{${v}}`, polyTex(rootQ(q(v)))), r: polyTex(rootQ(q(v))), v: Math.sqrt(Math.sqrt(A) * Math.sqrt(B)) }
    },
    // conjugates: √2 − 1 and √2 + 1
    () => {
      const m = pick(rng, [2, 3, 5, 6, 7, 10, 11]), r = int(rng, 1, 3)
      if (m <= r * r) return null
      const P = m - r * r, res = rootQ(q(P))
      return { t: `$\\sqrt{${m}} - ${r}$ și $\\sqrt{${m}} + ${r}$`, s: chain(`m_g = \\sqrt{\\left(\\sqrt{${m}} - ${r}\\right)\\left(\\sqrt{${m}} + ${r}\\right)}`, `\\sqrt{${m} - ${r * r}}`, `\\sqrt{${P}}`, polyTex(res)), r: polyTex(res), v: Math.sqrt((Math.sqrt(m) - r) * (Math.sqrt(m) + r)) }
    },
    // a square and a squared sum: 9 and (2√3 − 1)²
    () => {
      const s = int(rng, 2, 5), k = int(rng, 1, 3), m = pick(rng, [2, 3, 5]), r = int(rng, 1, 4)
      if (k * k * m <= r * r) return null
      const res: Poly = [{ c: q(s * k), m }, { c: q(-s * r), m: 1 }]
      const base = `${kw(k)}\\sqrt{${m}} - ${r}`
      return {
        t: `$${s * s}$ și $\\left(${base}\\right)^2$`,
        s: `m_g = \\sqrt{${s * s} \\cdot \\left(${base}\\right)^2} = ${s}\\left|${base}\\right| = ${s}\\left(${base}\\right) = ${polyTex(res)}`,
        r: polyTex(res), v: Math.sqrt(s * s * (k * Math.sqrt(m) - r) ** 2),
      }
    },
  ]
  const order = shuffle(rng, shapes.map((_, i) => i))
  const its: It[] = []
  for (let i = 0; its.length < 3; i++) {
    const x = shapes[order[i % order.length]]()
    if (x && !its.some((y) => y.t === x.t)) its.push(x)
  }
  return {
    text: `Să se calculeze media geometrică a numerelor: ${its.map((x, i) => `${L[i]}) ${x.t}`).join('; ')}.`,
    solution: lines(MG, ...its.map((x, i) => `${L[i]}) $${x.s}$`)),
    verify: () => its.every((x) => close(x.v, evalSum(x.r))),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 33, ex. 4: the two means of two powers */
export function powerMeans(rng: Rng): Made {
  type It = { t: string; s: string; a: Q; b: Q; ma: Q; mg: Q }
  const both = (a: Q, b: Q, wa: string, wb: string, pre: string): It | null => {
    const P = qMul(a, b), root = rootQ(P)
    if (root[0].m !== 1) return null
    const mg = root[0].c, ma = qMul(qAdd(a, b), q(1, 2))
    return { t: `$${wa}$ și $${wb}$`, s: `${pre}$m_a = \\frac{${num(a)} + ${num(b)}}{2} = ${num(ma)}$, $m_g = \\sqrt{${num(a)} \\cdot ${num(b)}} = \\sqrt{${num(P)}} = ${num(mg)}$`, a, b, ma, mg }
  }
  // a base written as a decimal or a fraction, raised to −2
  const BASES: [Q, string][] = [[q(1, 2), '0{,}5'], [q(1, 3), '0{,}(3)'], [q(1, 4), '0{,}25'], [q(1, 5), '0{,}2'], [q(1, 6), '0{,}1(6)'], [q(1, 9), '0{,}(1)'], [q(2, 3), '0{,}(6)'], [q(1, 10), '0{,}1']]
  const shapes: (() => It | null)[] = [
    () => {
      const [[x, wx], [y, wy]] = shuffle(rng, [...BASES]).slice(0, 2)
      const a = q(x[1] ** 2, x[0] ** 2), b = q(y[1] ** 2, y[0] ** 2)
      return both(a, b, `${wx}^{-2}`, `${wy}^{-2}`, `$${wx}^{-2} = \\left(${qTex(x)}\\right)^{-2} = ${num(a)}$, $${wy}^{-2} = \\left(${qTex(y)}\\right)^{-2} = ${num(b)}$; `)
    },
    () => {
      const [x, y] = shuffle(rng, [2, 3, 4, 5, 6, 8, 9, 10, 12]).slice(0, 2)
      const a = q(1, x * x), b = q(1, y * y)
      return both(a, b, `${x}^{-2}`, `${y}^{-2}`, `$${x}^{-2} = ${qTex(a)}$, $${y}^{-2} = ${qTex(b)}$; `)
    },
    () => {
      const [p, r] = shuffle(rng, [2, 3, 5]).slice(0, 2)
      const a = q(1, p ** 3), b = q(p, r * r)
      return both(a, b, `${p}^{-3}`, `${p} \\cdot ${r}^{-2}`, `$${p}^{-3} = ${qTex(a)}$, $${p} \\cdot ${r}^{-2} = ${qTex(b)}$; `)
    },
    // 2⁻¹⁶ and 2⁻¹⁸: the answer stays a power
    () => {
      const p = pick(rng, [2, 3, 5]), n = 2 * int(rng, 3, 9)
      const t = `$${p}^{-${n}}$ și $${p}^{-${n + 2}}$`
      const s = `$m_a = \\frac{${p}^{-${n}} + ${p}^{-${n + 2}}}{2} = \\frac{${p}^{-${n + 2}}\\left(${p}^2 + 1\\right)}{2} = ${p % 2 ? `\\frac{${(p * p + 1) / 2}}{${p}^{${n + 2}}}` : `\\frac{${p * p + 1}}{${p}^{${n + 3}}}`}$, $m_g = \\sqrt{${p}^{-${n}} \\cdot ${p}^{-${n + 2}}} = \\sqrt{${p}^{-${2 * n + 2}}} = ${p}^{-${n + 1}}$`
      return { t, s, a: q(1, 1), b: q(1, 1), ma: q(1), mg: q(1) }
    },
  ]
  const order = shuffle(rng, shapes.map((_, i) => i))
  const its: It[] = []
  for (let i = 0; its.length < 2; i++) {
    const x = shapes[order[i % order.length]]()
    if (x && !its.some((y) => y.t === x.t)) its.push(x)
  }
  return {
    text: `Să se calculeze media aritmetică și media proporțională pentru numerele: ${its.map((x, i) => `${L[i]}) ${x.t}`).join('; ')}.`,
    solution: lines(MG, 'Calculăm întâi puterile cu exponent negativ: $a^{-n} = \\frac{1}{a^n}$.', ...its.map((x, i) => `${L[i]}) ${x.s}`)),
    verify: () => its.every((x) => close(qVal(x.ma), (qVal(x.a) + qVal(x.b)) / 2) && close(qVal(x.mg), Math.sqrt(qVal(x.a) * qVal(x.b)))),
  }
}

/** p. 33, ex. 5: both numbers are first written as c√m */
export function rootPairs(rng: Rng): Made {
  type N = { w: string; s: string; c: number }
  for (;;) {
    const m = pick(rng, [2, 3, 5, 6])
    const forms: (() => N)[] = [
      () => { const s = int(rng, 2, 6); return { w: `\\sqrt{${s * s * m}}`, s: `${s}\\sqrt{${m}}`, c: s } },
      () => { const k = int(rng, 2, 5); return { w: `${k}\\sqrt{${m}}`, s: '', c: k } },
      () => { const [a, b] = shuffle(rng, [1, 2, 3, 4]).slice(0, 2); return { w: `\\sqrt{${a * a * m}} + \\sqrt{${b * b * m}}`, s: `${kw(a)}\\sqrt{${m}} + ${kw(b)}\\sqrt{${m}} = ${a + b}\\sqrt{${m}}`, c: a + b } },
      () => { const n = pick(rng, [2, 3, 5, 6].filter((x) => x !== m)), s = int(rng, 1, 4); return { w: `\\sqrt{${s * s * m * n}} : \\sqrt{${n}}`, s: `\\sqrt{${s * s * m}}${s === 1 ? '' : ` = ${s}\\sqrt{${m}}`}`, c: s } },
      () => { const n = pick(rng, [2, 3, 5]), k = int(rng, 1, 3); return { w: `${kw(k)}\\sqrt{${m * n}} \\cdot \\sqrt{${n}}`, s: `${kw(k)}\\sqrt{${m * n * n}} = ${k * n}\\sqrt{${m}}`, c: k * n } },
    ]
    const [f, g] = shuffle(rng, forms).slice(0, 2)
    const x = f(), y = g()
    if (x.w === y.w || x.w.includes('sqrt{1}') || y.w.includes('sqrt{1}')) continue
    const P = x.c * y.c * m, res = rootQ(q(P))
    const pre = [x, y].filter((z) => z.s).map((z) => `$${z.w} = ${z.s}$`).join(', ')
    return {
      text: `Calculați media geometrică pentru $${x.w}$ și $${y.w}$.`,
      solution: lines(MG, pre ? `${pre}.` : '', `$m_g = \\sqrt{${kw(x.c)}\\sqrt{${m}} \\cdot ${kw(y.c)}\\sqrt{${m}}} = \\sqrt{${P}}${res[0].m === P ? '' : ` = ${polyTex(res)}`}$`),
      verify: () => close(Math.sqrt(x.c * Math.sqrt(m) * y.c * Math.sqrt(m)), evalSum(polyTex(res))),
    }
  }
}

/** p. 34, ex. 7: a product that is a difference of squares */
export function conjugateMean(rng: Rng): Made {
  type It = { t: string; s: string; r: string; v: number }
  const shapes: (() => It | null)[] = [
    // k√m − r and k√m + r
    () => {
      const k = int(rng, 1, 3), m = pick(rng, [2, 3, 5, 6, 7]), r = int(rng, 1, 4), P = k * k * m - r * r
      if (P <= 0) return null
      const res = rootQ(q(P)), b = `${kw(k)}\\sqrt{${m}}`
      return { t: `$${b} - ${r}$ și $${b} + ${r}$`, s: chain(`m_g = \\sqrt{\\left(${b} - ${r}\\right)\\left(${b} + ${r}\\right)}`, `\\sqrt{${k * k * m} - ${r * r}}`, `\\sqrt{${P}}`, polyTex(res)), r: polyTex(res), v: Math.sqrt((k * Math.sqrt(m) - r) * (k * Math.sqrt(m) + r)) }
    },
    // r − √m/s and √m/s + r
    () => {
      const r = int(rng, 1, 3), m = pick(rng, [2, 3, 5, 6, 7]), s = int(rng, 2, 6), P = q(r * r * s * s - m, s * s)
      if (P[0] <= 0) return null
      const res = rootQ(P), f = `\\frac{\\sqrt{${m}}}{${s}}`
      return { t: `$${r} - ${f}$ și $${f} + ${r}$`, s: chain(`m_g = \\sqrt{\\left(${r} - ${f}\\right)\\left(${r} + ${f}\\right)}`, `\\sqrt{${r * r} - \\frac{${m}}{${s * s}}}`, `\\sqrt{${qTex(P)}}`, polyTex(res)), r: polyTex(res), v: Math.sqrt((r - Math.sqrt(m) / s) * (r + Math.sqrt(m) / s)) }
    },
    // √m − c/√m and √m + c/√m
    () => {
      const m = pick(rng, [2, 3, 5, 6, 7, 10]), c = int(rng, 1, m - 1), P = q(m * m - c * c, m)
      const res = rootQ(P), f = `\\frac{${c}}{\\sqrt{${m}}}`
      return { t: `$\\sqrt{${m}} - ${f}$ și $\\sqrt{${m}} + ${f}$`, s: chain(`m_g = \\sqrt{\\left(\\sqrt{${m}} - ${f}\\right)\\left(\\sqrt{${m}} + ${f}\\right)}`, `\\sqrt{${m} - \\frac{${c * c}}{${m}}}`, `\\sqrt{${qTex(P)}}`, polyTex(res)), r: polyTex(res), v: Math.sqrt((Math.sqrt(m) - c / Math.sqrt(m)) * (Math.sqrt(m) + c / Math.sqrt(m))) }
    },
  ]
  const order = shuffle(rng, shapes.map((_, i) => i))
  const its: It[] = []
  for (let i = 0; its.length < 2; i++) {
    const x = shapes[order[i % order.length]]()
    if (x && !its.some((y) => y.t === x.t)) its.push(x)
  }
  return {
    text: `Să se calculeze media proporțională pentru: ${its.map((x, i) => `${L[i]}) ${x.t}`).join('; ')}.`,
    solution: lines(MG, 'Produsul are forma $(a - b)(a + b) = a^2 - b^2$.', ...its.map((x, i) => `${L[i]}) $${x.s}$`)),
    verify: () => its.every((x) => close(x.v, evalSum(x.r))),
  }
}

/** p. 34, ex. 6: the arithmetic mean of two expressions */
export function meanOfExpressions(rng: Rng): Made {
  type It = { t: string; s: string; r: string; v: number }
  const engine = (a: string, b: string) => (): It | null => {
    const pool = radPool(rng)
    const x = draw(rng, a, () => true, () => pool, true), y = draw(rng, b, () => true, () => pool, true)
    if (x.n <= 0 || y.n <= 0) return null
    const S = collect([...x.res, ...y.res])
    if (!S.length || S.some((t) => t.c[1] > 24)) return null
    const res = scale(S, q(1, 2))
    return { t: `$${x.tex}$ și $${y.tex}$`, s: `$${x.steps}$, $${y.steps}$, deci $m_a = \\left(${polyTex(x.res)} + ${polyTex(y.res)}\\right) : 2 = ${chain(`${polyTex(S)} : 2`, polyTex(res))}$`, r: polyTex(res), v: (x.n + y.n) / 2 }
  }
  const shapes: (() => It | null)[] = [
    engine('u0^-1 + u0', 'R0^-1 + u0^3'),
    engine('(u0 + u1) * u2^-1', 'R1 + u0^-3'),
    engine('n * u0^-3 + R0^-1', 'r0 - R0'),
    // |n − k√m| and |n + 1 − k√m|, with n < k√m < n + 1
    () => {
      const k = int(rng, 1, 4), m = pick(rng, [2, 3, 5, 6, 7]), n = Math.floor(k * Math.sqrt(m)), b = `${kw(k)}\\sqrt{${m}}`
      if (Number.isInteger(Math.sqrt(k * k * m))) return null
      return { t: `$\\left|${n} - ${b}\\right|$ și $\\left|${n + 1} - ${b}\\right|$`, s: `$${n} = \\sqrt{${n * n}} < ${k === 1 ? b : `${b} = \\sqrt{${k * k * m}}`} <\\sqrt{${(n + 1) ** 2}} = ${n + 1}$, deci $\\left|${n} - ${b}\\right| = ${b} - ${n}$ și $\\left|${n + 1} - ${b}\\right| = ${n + 1} - ${b}$; $m_a = \\frac{${b} - ${n} + ${n + 1} - ${b}}{2} = \\frac{1}{2}$`, r: '\\frac{1}{2}', v: (Math.abs(n - k * Math.sqrt(m)) + Math.abs(n + 1 - k * Math.sqrt(m))) / 2 }
    },
    // √((r − k√m)²) and √((r + k√m)²), with r < k√m
    () => {
      const k = int(rng, 2, 4), m = pick(rng, [2, 3, 5]), r = int(rng, 1, 5), b = `${kw(k)}\\sqrt{${m}}`
      if (r * r >= k * k * m) return null
      const res: Poly = [{ c: q(k), m }]
      return { t: `$\\sqrt{\\left(${r} - ${b}\\right)^2}$ și $\\sqrt{\\left(${r} + ${b}\\right)^2}$`, s: `$\\sqrt{a^2} = |a|$ și $${r} < ${b}$, deci numerele sunt $${b} - ${r}$ și $${r} + ${b}$; $m_a = \\frac{${2 * k}\\sqrt{${m}}}{2} = ${polyTex(res)}$`, r: polyTex(res), v: (Math.abs(r - k * Math.sqrt(m)) + r + k * Math.sqrt(m)) / 2 }
    },
  ]
  const order = shuffle(rng, shapes.map((_, i) => i))
  const its: It[] = []
  for (let i = 0; its.length < 2; i++) {
    const x = shapes[order[i % order.length]]()
    if (x && !its.some((y) => y.t === x.t)) its.push(x)
  }
  return {
    text: `Să se calculeze media aritmetică pentru: ${its.map((x, i) => `${L[i]}) ${x.t}`).join('; ')}.`,
    solution: lines('Aducem fiecare număr la forma cea mai simplă (puterile negative, raționalizarea, modulul: $|a| = a$ pentru $a \\ge 0$ și $|a| = -a$ pentru $a < 0$), apoi $m_a = \\frac{a + b}{2}$.', ...its.map((x, i) => `${L[i]}) ${x.s}`)),
    verify: () => its.every((x) => close(x.v, evalSum(x.r))),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 34, ex. 11 and 12: means of three and four numbers */
export function meanProblems3(rng: Rng): Made {
  if (rng() < 0.5) {
    const A = int(rng, 10, 60), B = int(rng, 5, 80), v = q(3 * A + B, 4)
    return {
      text: `Media aritmetică a trei numere este $${A}$, iar un al patrulea număr este $${B}$. Să se afle media aritmetică a celor patru numere.`,
      solution: lines(`Suma celor trei numere este $3 \\cdot ${A} = ${3 * A}$.`, `$m_a = \\frac{${3 * A} + ${B}}{4} = \\frac{${3 * A + B}}{4} = ${num(v)}$`),
      verify: () => close(qVal(v), (3 * A + B) / 4) && close(qVal(v), evalSum(num(v))),
    }
  }
  for (;;) {
    const r = pick(rng, [q(3, 2), q(2), q(3), q(5, 2), q(4, 3)]), y = int(rng, 2, 20) * r[1], x = qMul(q(y), r)
    const N = qMul(qAdd(x, q(y)), q(1, 2)), z = int(rng, 1, 40), M = q(x[0] + y + z, 3)
    if (!finite(N[1]) || !finite(M[1]) || qDec(M).length > 6 || qDec(N).length > 6) continue
    const rw = r[1] === 1 ? `de $${r[0]}$ ori` : `de $${qDec(r).length <= 4 ? qDec(r) : qTex(r)}$ ori`
    return {
      text: `Media aritmetică a trei numere este $${qDec(M)}$, iar media aritmetică a primelor două dintre ele este $${qDec(N)}$. Să se afle cele trei numere, știind că primul este ${rw} mai mare decât al doilea.`,
      solution: lines(
        `Suma celor trei numere este $3 \\cdot ${qDec(M)} = ${qDec(qMul(M, q(3)))}$, iar a primelor două $2 \\cdot ${qDec(N)} = ${qDec(qMul(N, q(2)))}$, deci al treilea este $${qDec(qMul(M, q(3)))} - ${qDec(qMul(N, q(2)))} = ${z}$.`,
        `Dacă al doilea este $b$, primul este $${qTex(r)}b$, deci $${qTex(r)}b + b = ${qDec(qMul(N, q(2)))} \\Rightarrow ${qTex(qAdd(r, q(1)))}b = ${qDec(qMul(N, q(2)))} \\Rightarrow b = ${y}$.`,
        `Numerele sunt $${qDec(x)}$, $${y}$ și $${z}$.`,
      ),
      verify: () => close((qVal(x) + y + z) / 3, qVal(M)) && close((qVal(x) + y) / 2, qVal(N)) && close(qVal(x), qVal(r) * y),
    }
  }
}

/** p. 34, ex. 13: y from x and the geometric mean */
export function unknownFromMean(rng: Rng): Made {
  type It = { t: string; s: string; r: string; v: number; check: number }
  const ratQ = (): It | null => {
    const vals: [Q, string][] = [[q(int(rng, 2, 12)), ''], [q(int(rng, 2, 9), 10), 'd'], [q(int(rng, 1, 8), 9), 'p'], [q(int(rng, 1, 4), 3), 'p'], [q(int(rng, 3, 15), 2), 'd']]
    const [[x, kx], [g, kg]] = [pick(rng, vals), pick(rng, vals)]
    if (qVal(x) === qVal(g)) return null
    const w = (v: Q, k: string) => (k === 'p' ? qDec(v) : num(v))
    const y = qMul(qMul(g, g), q(x[1], x[0]))
    if (y[1] > 200 || y[0] > 2000) return null
    return { t: `$x = ${w(x, kx)}$ și $m_g = ${w(g, kg)}$`, s: `$x \\cdot y = m_g^2$, deci $y = \\frac{m_g^2}{x} = ${qTex(qMul(g, g))} : ${qTex(x)} = ${num(y)}$`, r: num(y), v: qVal(y), check: Math.sqrt(qVal(x) * qVal(y)) - qVal(g) }
  }
  const root = (): It | null => {
    const m = pick(rng, [2, 3, 5]), g = int(rng, 2, 6)
    const res: Poly = [{ c: q(g * g, m), m }]
    return { t: `$x = \\sqrt{${m}}$ și $m_g = ${g}$`, s: `$y = \\frac{m_g^2}{x} = \\frac{${g * g}}{\\sqrt{${m}}} = ${polyTex(res)}$`, r: polyTex(res), v: polyVal(res), check: Math.sqrt(Math.sqrt(m) * polyVal(res)) - g }
  }
  const its: It[] = []
  const want = [ratQ, ratQ, root]
  for (const f of want) for (;;) { const x = f(); if (x && !its.some((y) => y.t === x.t)) { its.push(x); break } }
  return {
    text: `Dacă $m_g$ este media geometrică a lui $x$ și $y$, aflați $y$ știind: ${its.map((x, i) => `${L[i]}) ${x.t}`).join('; ')}.`,
    solution: lines('Din $m_g = \\sqrt{xy}$ rezultă $m_g^2 = xy$; numerele zecimale periodice le scriem ca fracții.', ...its.map((x, i) => `${L[i]}) ${x.s}`)),
    verify: () => its.every((x) => Math.abs(x.check) < 1e-9 && close(x.v, evalSum(x.r))),
  }
}

/** p. 34, ex. 14 and 15: two numbers from their geometric mean */
export function fromGeometricMean(rng: Rng): Made {
  const kind = pick(rng, ['product', 'mean', 'ratio'] as const)
  const ppow = () => {
    for (;;) {
      const [p, r] = shuffle(rng, [2, 3, 5, 7]).slice(0, 2), a = int(rng, 1, 3), b = int(rng, 1, 2)
      const x = p ** a, y = r ** b
      if (x * y <= 200 && x * y >= 10) return [x, y].sort((u, v) => u - v)
    }
  }
  if (kind === 'product') {
    const [x, y] = ppow(), P = x * y, mg = rootQ(q(P)), ma = q(x + y, 2)
    return {
      text: `Se dau două numere naturale prime între ele, mai mari ca $1$. Știind că produsul lor este $${P}$, să se afle cele două medii, geometrică și aritmetică.`,
      solution: lines(
        `$${P} = ${x} \\cdot ${y}$ este singura scriere ca produs de două numere prime între ele mai mari ca $1$ (fiecare număr ia toți factorii unui număr prim).`,
        `$m_g = \\sqrt{${P}}${mg[0].m === P ? '' : ` = ${polyTex(mg)}`}$, $m_a = \\frac{${x} + ${y}}{2} = ${num(ma)}$`,
      ),
      verify: () => gcd(x, y) === 1 && close(Math.sqrt(P), polyVal(mg)) && close((x + y) / 2, qVal(ma)),
    }
  }
  if (kind === 'mean') {
    for (;;) {
      const [p, r] = shuffle(rng, [2, 3, 5]).slice(0, 2), a = int(rng, 1, 2), b = 1, g = p ** a * r ** b
      if (g > 20) continue
      const x = p ** (2 * a), y = r ** (2 * b), ma = q(x + y, 2)
      return {
        text: `Se dau două numere naturale prime între ele, mai mari ca $1$. Dacă media lor geometrică este $${g}$, aflați media aritmetică.`,
        solution: lines(
          `Produsul numerelor este $${g}^2 = ${g * g} = ${p}^{${2 * a}} \\cdot ${r}^{${2 * b}}$; fiind prime între ele și mai mari ca $1$, numerele sunt $${x}$ și $${y}$.`,
          `$m_a = \\frac{${x} + ${y}}{2} = ${num(ma)}$`,
        ),
        verify: () => gcd(x, y) === 1 && x * y === g * g && close(qVal(ma), (x + y) / 2),
      }
    }
  }
  const k = pick(rng, [2, 3]), x = k * int(rng, 1, 10), g = x * 1, small = g / k, big = g * k, ma = q(small + big, 2)
  return {
    text: `Media geometrică a două numere este $${g}$, iar unul dintre ele este de $${k * k}$ ori mai mare decât celălalt. Să se afle media aritmetică.`,
    solution: lines(
      `Fie $a$ numărul mai mic; celălalt este $${k * k}a$, deci $a \\cdot ${k * k}a = ${g}^2 \\Rightarrow a^2 = ${(g * g) / (k * k)} \\Rightarrow a = ${small}$.`,
      `Numerele sunt $${small}$ și $${big}$, iar $m_a = \\frac{${small} + ${big}}{2} = ${num(ma)}$.`,
    ),
    verify: () => close(Math.sqrt(small * big), g) && big === k * k * small,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-geometric-mean', label: 'Media geometrică a două numere', topic: 'Algebră',
    forms: {
      1: [arithmeticMean, geometricMean],
      2: [powerMeans, rootPairs, conjugateMean, meanOfExpressions],
      3: [meanProblems3, unknownFromMean, fromGeometricMean],
    },
  },
]
