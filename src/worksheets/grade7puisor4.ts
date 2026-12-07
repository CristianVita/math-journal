// Grade VII algebra after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Algebra\2 Multimea numerelor reale (p. 14-38)`): lesson 2.6, adding and subtracting
// real numbers (pp. 24–26). Levels by the stars of the book (* = 1, ** = 2, *** = 3). One new kind, `vii-real-add-sub`.
// Left out: ex. 1 b) and 8 h) (like terms with an unsimplified root, √8, the same work as the rest). Each form names its
// exercise. The bracket exercises are written as templates (`parse`): n a whole number, k0 a coefficient times the first
// root, u0 the first root alone, P a modulus (or the root of a square) of two terms.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, pick, shuffle, type Rng } from './tex'
import { q, qAdd, qDec, qMul, qTex, qVal, type Q } from './ratUtil'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const show = (t: string) => `$$${t}$$`
const L = 'abcdefghij'
const items = (xs: string[]) => xs.map((t, i) => `${L[i]}) $${t}$`).join('; ')
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a))
const RADS = [2, 3, 5, 6, 7, 10]
/** a = b = c, leaving out the steps that change nothing */
const chain = (...ts: string[]) => ts.filter((t, i) => i === 0 || t !== ts[i - 1]).join(' = ')
const par = (t: string) => (t.startsWith('-') ? `\\left(${t}\\right)` : t)

// ───────────────────────────── the expressions ─────────────────────────────

/** how a coefficient is written: whole, decimal, fraction (or periodic) */
type St = 'i' | 'd' | 'f'
interface Atom { k: 'a'; c: Q; m: number; w?: string; cw?: string; st?: St }
interface Group { k: 'g'; br: 0 | 1; items: Item[]; plus?: boolean }
interface Abs { k: 'abs'; sq: boolean; items: Item[] }
type Node = Atom | Group | Abs
interface Item { s: 1 | -1; n: Node }
type Flat = { s: 1 | -1; a: Atom }

const at = (c: Q, m = 1, extra: Partial<Atom> = {}): Atom => ({ k: 'a', c, m, ...extra })
const it = (s: 1 | -1, n: Node): Item => ({ s, n })
const grp = (items: Item[], br: 0 | 1 = 0): Group => ({ k: 'g', br, items })

/** |c|√m: 3√2, √5, \frac{3√2}{4}; with dec, 0,5√2 */
function mag(c: Q, m: number, dec = false): string {
  const [n, d] = q(Math.abs(c[0]), c[1])
  if (m === 1) return dec ? qDec(q(n, d)) : qTex(q(n, d))
  const r = `\\sqrt{${m}}`
  if (n === 1 && d === 1) return r
  if (dec) return `${qDec(q(n, d))}${r}`
  if (d === 1) return `${n}${r}`
  return `\\frac{${n === 1 ? '' : n}${r}}{${d}}`
}
const kr = (k: number, m: number) => mag(q(k), m)
/** a whole multiple of √m with its sign */
const sk = (c: number, m: number) => `${c < 0 ? '-' : ''}${kr(Math.abs(c), m)}`
const atomTex = (a: Atom) => a.w ?? mag(a.c, a.m)

function tex(xs: Item[], plus = false): string {
  return xs.map((x, i) => {
    const t = nodeTex(x.n)
    if (i === 0) return x.s < 0 ? `-${t}` : plus ? `+${t}` : t
    return `${x.s < 0 ? ' - ' : ' + '}${t}`
  }).join('')
}
function nodeTex(n: Node): string {
  if (n.k === 'a') return atomTex(n)
  if (n.k === 'g') return n.br ? `\\left[${tex(n.items, n.plus)}\\right]` : `\\left(${tex(n.items, n.plus)}\\right)`
  return n.sq ? `\\sqrt{\\left(${tex(n.items)}\\right)^2}` : `\\left|${tex(n.items)}\\right|`
}

const atomVal = (a: Atom) => qVal(a.c) * Math.sqrt(a.m)
const val = (xs: Item[]): number => xs.reduce((s, x) => s + x.s * nodeVal(x.n), 0)
const nodeVal = (n: Node): number => (n.k === 'a' ? atomVal(n) : n.k === 'g' ? val(n.items) : Math.abs(val(n.items)))

/** the brackets taken away: a minus before a bracket changes the sign of every term in it */
function flat(xs: Item[], sign: 1 | -1 = 1): Flat[] {
  return xs.flatMap((x): Flat[] => {
    const s = (sign * x.s) as 1 | -1
    if (x.n.k === 'a') return [{ s, a: x.n }]
    if (x.n.k === 'g') return flat(x.n.items, s)
    throw new Error('a modulus left in the expression')
  })
}
const flatTex = (fs: Flat[]) => tex(fs.map((f) => it(f.s, f.a)))

/** the like terms grouped and the result, in the order the roots first appear */
function collect(fs: Flat[]): { grouped: string; result: string; v: Map<number, Q> } {
  const order: number[] = []
  const by = new Map<number, Flat[]>()
  for (const f of fs) {
    if (!by.has(f.a.m)) { by.set(f.a.m, []); order.push(f.a.m) }
    by.get(f.a.m)!.push(f)
  }
  const parts: string[] = [], res: string[] = []
  const v = new Map<number, Q>()
  for (const m of order) {
    const g = by.get(m)!
    const sum = g.reduce((s, f) => qAdd(s, qMul(q(f.s), f.a.c)), q(0))
    const dec = g.some((f) => f.a.st === 'd') && !g.some((f) => f.a.st === 'f')
    if (g.length === 1) parts.push(tex([it(g[0].s, g[0].a)]))
    else {
      const cw = (a: Atom) => a.cw ?? (m === 1 ? atomTex(a) : a.c[0] === a.c[1] ? '1' : qTex(a.c))
      const inner = g.map((f, i) => (i === 0 ? (f.s < 0 ? '-' : '') : f.s < 0 ? ' - ' : ' + ') + cw(f.a)).join('')
      parts.push(`\\left(${inner}\\right)${m === 1 ? '' : `\\sqrt{${m}}`}`)
    }
    if (sum[0] !== 0) {
      v.set(m, sum)
      res.push(`${sum[0] < 0 ? '-' : ''}${mag(sum, m, dec)}`)
    }
  }
  const join = (ps: string[]) => ps.map((p, i) => (i === 0 ? p : p.startsWith('-') ? ` - ${p.slice(1)}` : ` + ${p}`)).join('')
  return { grouped: join(parts), result: res.length ? join(res) : '0', v }
}
const fromV = (v: Map<number, Q>, k: Q = q(1)): Flat[] => [...v].map(([m, c]) => {
  const x = qMul(c, k)
  return { s: x[0] < 0 ? -1 : 1, a: at(q(Math.abs(x[0]), x[1]), m) }
})

/** the value of a result such as 3\sqrt{2} - \frac{5}{4} or 4{,}4\sqrt{2} (for verify) */
function evalSum(t: string): number {
  if (t === '0') return 0
  return t.split(/ (?=[+-] )/).reduce((s, part) => {
    const sign = part.startsWith('-') ? -1 : 1
    const body = part.replace(/^[+-] ?/, '')
    let m = body.match(/^\\frac\{(\d*)(?:\\sqrt\{(\d+)\})?\}\{(\d+)\}$/)
    if (m) return s + (sign * (m[1] ? Number(m[1]) : 1) * (m[2] ? Math.sqrt(Number(m[2])) : 1)) / Number(m[3])
    m = body.match(/^(\d+(?:\{,\}\d+)?)?(?:\\sqrt\{(\d+)\})?$/)
    if (!m || (!m[1] && !m[2])) return NaN
    return s + sign * (m[1] ? Number(m[1].replace('{,}', '.')) : 1) * (m[2] ? Math.sqrt(Number(m[2])) : 1)
  }, 0)
}

/** a template such as "n - k0 + (u1 - u0) - [n + u1]" with random numbers */
function parse(tpl: string, rng: Rng, rads: number[], piece?: () => Abs): Item[] {
  const toks = tpl.match(/[nkuP]\d?|[-+()[\]]/g)!
  let i = 0
  const seq = (): [Item[], boolean] => {
    const out: Item[] = []
    let s: 1 | -1 = 1, plus = false
    while (i < toks.length && toks[i] !== ')' && toks[i] !== ']') {
      const t = toks[i++]
      if (t === '+' || t === '-') {
        s = t === '-' ? -1 : 1
        if (!out.length && t === '+') plus = true
        continue
      }
      let n: Node
      if (t === '(' || t === '[') {
        const [inner, p] = seq()
        i++
        n = { k: 'g', br: t === '(' ? 0 : 1, items: inner, plus: p }
      } else if (t === 'P') n = piece!()
      else if (t === 'n') n = at(q(int(rng, 1, 12)))
      else n = at(q(t[0] === 'u' ? 1 : int(rng, 2, 9)), rads[Number(t[1])])
      out.push(it(s, n))
      s = 1
    }
    return [out, plus]
  }
  return seq()[0]
}

type Solved = { tex: string; steps: string; result: string; n: number }
function solveItems(xs: Item[]): Solved & { zero: boolean } {
  const fs = flat(xs), c = collect(fs)
  return { tex: tex(xs), steps: chain(tex(xs), flatTex(fs), c.grouped, c.result), result: c.result, n: val(xs), zero: c.v.size === 0 }
}
function fromTemplates(rng: Rng, tpls: string[], count: number, verb: string, intro: string): Made {
  const its = shuffle(rng, [...tpls]).slice(0, count).map((tp) => {
    for (;;) {
      const x = solveItems(parse(tp, rng, shuffle(rng, [...RADS]).slice(0, 3)))
      if (!x.zero) return x
    }
  })
  return {
    text: `${verb}: ${items(its.map((x) => x.tex))}.`,
    solution: lines(intro, ...its.map((x, i) => `${L[i]}) $${x.steps}$`)),
    verify: () => its.every((x) => close(x.n, evalSum(x.result))),
  }
}
const LIKE = 'Adunăm și scădem termenii asemenea (cu același radical) adunând coeficienții: $a\\sqrt{c} + b\\sqrt{c} = (a + b)\\sqrt{c}$; numerele fără radical se adună separat.'
const BRACKETS = 'Desfacem parantezele (un minus în fața parantezei schimbă semnul fiecărui termen din ea), apoi grupăm termenii asemenea.'

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 24, ex. 1 a), c) */
export function likeRadicals(rng: Rng): Made {
  return fromTemplates(rng, ['k0 - k0', 'k0 - k1 - k0', 'k0 + k0 - k0', 'k0 - k0 + u0', 'u0 + k1 - k0 - k1'], 3, 'Calculați', LIKE)
}

/** p. 24, ex. 1 d)–f) */
export function simpleBrackets(rng: Rng): Made {
  return fromTemplates(rng, ['k0 - (-k0) + (-k0)', 'n - (n - u0) + k0', '(-n + k0) + (-k0) - (n - u0)', 'k0 + (-u0) - (-k0)'], 3, 'Calculați', BRACKETS)
}

/** p. 24, ex. 2 */
export function bracketChain(rng: Rng): Made {
  return fromTemplates(rng, [
    'n - k0 + (u1 - u0) - (n + u1)',
    'k0 - k1 - (u0 - u1)',
    'u0 - [k1 - u0 - (k0 - k1)]',
    'n + u0 - [u1 + (n - k1 + u0)]',
    'k0 - k1 - [u1 - u0 - (k1 - k0)]',
  ], 3, 'Să se calculeze', BRACKETS)
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 25, ex. 8 a)–f) */
export function bracketChainLong(rng: Rng): Made {
  return fromTemplates(rng, [
    'k0 - [u1 + u0 - (k1 - k0)]',
    'k0 + u1 - [k1 - (k0 - u1)]',
    'n - k0 - [n + u0 - (k0 - n)]',
    'n - (k0 - n) - [k0 - (n - k0)]',
    'k0 - (-u1 + u2) + (k2 - u0)',
    'k0 - [k1 + u2 - (k0 - u1 + k2)]',
  ], 2, 'Efectuați', BRACKETS)
}

/** p. 25, ex. 4 and 5 */
export function simplifyAdd(rng: Rng): Made {
  type T = { s: 1 | -1; c: number; a: number; m: number; pow?: number }
  const mkItem = (kind: number): Solved => {
    for (;;) {
      const m = pick(rng, [2, 3, 5, 6, 7]), n2 = pick(rng, [2, 3, 5, 6, 7].filter((x) => x !== m))
      let ts: T[]
      if (kind === 0) {
        const [a1, a2] = shuffle(rng, [2, 3, 4, 5, 6]).slice(0, 2)
        ts = [{ s: 1, c: 1, a: a1, m }, { s: pick(rng, [1, -1]), c: 1, a: a2, m }]
      } else if (kind === 1) {
        ts = Array.from({ length: 3 }, (_, i) => ({ s: (i === 0 ? 1 : pick(rng, [1, -1])) as 1 | -1, c: pick(rng, [1, 1, 2, 3, 4, 5]), a: int(rng, 1, 5), m }))
      } else if (kind === 2) {
        ts = Array.from({ length: int(rng, 4, 5) }, (_, i) => ({ s: (i === 0 ? 1 : pick(rng, [1, 1, -1])) as 1 | -1, c: pick(rng, [1, 1, 2, 3, 5]), a: int(rng, 1, 5), m: rng() < 0.5 ? m : n2 }))
      } else {
        const p = pick(rng, [2, 3]), es = shuffle(rng, [3, 5, 7, 9].filter((e) => p ** e <= 3000)).slice(0, 3).sort((x, y) => x - y)
        ts = es.map((e, i) => ({ s: (i === 0 ? 1 : pick(rng, [1, 1, -1])) as 1 | -1, c: 1, a: p ** ((e - 1) / 2), m: p, pow: e }))
      }
      if (ts.every((t) => t.a === 1) || ts.some((t) => t.a * t.a * t.m > 300) || new Set(ts.map((t) => `${t.a}/${t.m}`)).size < ts.length) continue
      if (kind === 2 && new Set(ts.map((t) => t.m)).size < 2) continue
      const written = ts.map((t) => it(t.s, at(q(t.c * t.a), t.m, { w: `${t.c === 1 ? '' : t.c}\\sqrt{${t.pow ? `${t.m}^{${t.pow}}` : t.a * t.a * t.m}}` })))
      const fs: Flat[] = ts.map((t) => ({ s: t.s, a: at(q(t.c * t.a), t.m) }))
      const c = collect(fs)
      if (!c.v.size) continue
      return { tex: tex(written), steps: chain(tex(written), flatTex(fs), c.grouped, c.result), result: c.result, n: ts.reduce((s, t) => s + t.s * t.c * Math.sqrt(t.a * t.a * t.m), 0) }
    }
  }
  const its = [mkItem(0), mkItem(1), mkItem(rng() < 0.6 ? 2 : 3)]
  return {
    text: `Să se calculeze: ${items(its.map((x) => x.tex))}.`,
    solution: lines('Scoatem factorii de sub radicali, $\\sqrt{a^2 b} = a\\sqrt{b}$, apoi adunăm termenii asemenea.', ...its.map((x, i) => `${L[i]}) $${x.steps}$`)),
    verify: () => its.every((x) => close(x.n, evalSum(x.result))),
  }
}

/** p. 25, ex. 3 f)–h) and 8 i)–k): fractions and decimals as coefficients */
export function fractionTerms(rng: Rng): Made {
  const dec1 = () => { for (;;) { const t = int(rng, 1, 99); if (t % 10) return q(t, 10) } }
  const dAt = (c: Q, m = 1) => at(c, m, { w: m === 1 ? qDec(c) : `${qDec(c)}\\sqrt{${m}}`, cw: qDec(c), st: 'd' })
  const makers: (() => Solved & { extra?: string })[] = [
    // 3 g), h): (a − b√m)/d1 − (c√m − e)/d2
    () => {
      for (;;) {
        const [d1, d2] = shuffle(rng, [2, 3, 4, 6, 8]).slice(0, 2)
        const m = pick(rng, RADS), n = pick(rng, RADS.filter((x) => x !== m))
        const [r0, r1] = rng() < 0.6 ? [1, m] : [m, n]
        const k = () => q(int(rng, 1, 9))
        const n1 = [it(1, at(k(), r0)), it(pick(rng, [1, -1]), at(k(), r1))]
        const n2 = shuffle(rng, [at(k(), r0), at(k(), r1)])
        const n2i = [it(1, n2[0]), it(pick(rng, [1, -1]), n2[1])]
        const t = `\\frac{${tex(n1)}}{${d1}} - \\frac{${tex(n2i)}}{${d2}}`
        const fs: Flat[] = [
          ...n1.map((x) => ({ s: x.s, a: at(qMul((x.n as Atom).c, q(1, d1)), (x.n as Atom).m) })),
          ...n2i.map((x) => ({ s: -x.s as 1 | -1, a: at(qMul((x.n as Atom).c, q(1, d2)), (x.n as Atom).m) })),
        ]
        const c = collect(fs)
        if (!c.v.size) continue
        return { tex: t, steps: chain(t, flatTex(fs), c.grouped, c.result), result: c.result, n: val(n1) / d1 - val(n2i) / d2 }
      }
    },
    // 3 f): √m/d − 0,5√m + (−0,3√m)
    () => {
      for (;;) {
        // small decimals, as in the book, and a denominator with a finite decimal: the result stays decimal
        const m = pick(rng, RADS), d = pick(rng, [2, 4, 5]), small = () => q(pick(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 15]), 10)
        const xs = [it(1, at(q(1, d), m)), it(pick(rng, [1, -1]), dAt(small(), m)), it(pick(rng, [1, -1]), grp([it(-1, dAt(small(), m))]))]
        const x = solveItems(xs)
        if (!x.zero) return x
      }
    },
    // 8 i): √m − 1 1/3 + 5/6 √m + 1,(3)
    () => {
      for (;;) {
        const m = pick(rng, RADS), w = int(rng, 1, 3), d = pick(rng, [3, 6, 9]), r = int(rng, 1, d - 1), t = int(rng, 0, 1)
        const qq = pick(rng, [2, 3, 4, 6]), p = int(rng, 1, 2 * qq - 1)
        if (gcd(r, d) !== 1 || gcd(p, qq) !== 1) continue
        const mixed = `${w}\\frac{${r}}{${d}}`, per = q(w * d + r + t * d, d)
        const s = pick(rng, [1, -1]) as 1 | -1
        const xs = [
          it(1, at(q(1), m)),
          it(s, at(q(w * d + r, d), 1, { w: mixed, cw: mixed, st: 'f' })),
          it(1, at(q(p, qq), m, { w: `\\frac{${p}}{${qq}}\\sqrt{${m}}`, cw: `\\frac{${p}}{${qq}}`, st: 'f' })),
          it(-s as 1 | -1, at(per, 1, { w: qDec(per), cw: qDec(per), st: 'f' })),
        ]
        const x = solveItems(xs)
        if (x.zero) continue
        const W = Math.floor(per[0] / per[1]), R = per[0] - W * per[1]
        return { ...x, extra: `$${qDec(per)} = ${W}\\frac{${R}}{${per[1]}}$` }
      }
    },
    // 8 k): 5,6√2 − 3,8√3 − (0,6√3 + 1,2√2)
    () => {
      for (;;) {
        const [m, n] = shuffle(rng, [...RADS]).slice(0, 2)
        const xs = [it(1, dAt(dec1(), m)), it(-1, dAt(dec1(), n)), it(pick(rng, [1, -1]), grp(shuffle(rng, [dAt(dec1(), n), dAt(dec1(), m)]).map((a, i) => it((i === 0 ? 1 : pick(rng, [1, -1])) as 1 | -1, a))))]
        const x = solveItems(xs)
        if (!x.zero) return x
      }
    },
    // 8 j): 2√3 − (1/2 √3 + 0,5) − 4,2
    () => {
      for (;;) {
        const m = pick(rng, RADS), a = int(rng, 2, 9), d = pick(rng, [2, 3, 4]), p = int(rng, 1, d - 1)
        if (gcd(p, d) !== 1) continue
        const xs = [
          it(1, at(q(a), m)),
          it(-1, grp([it(1, at(q(p, d), m, { w: `\\frac{${p}}{${d}}\\sqrt{${m}}`, cw: `\\frac{${p}}{${d}}`, st: 'f' })), it(pick(rng, [1, -1]), dAt(dec1()))])),
          it(pick(rng, [1, -1]), dAt(q(int(rng, 11, 59), 10))),
        ]
        const x = solveItems(xs)
        if (!x.zero) return x
      }
    },
  ]
  const its = shuffle(rng, [...makers]).slice(0, 3).map((f) => f())
  return {
    text: `Efectuați: ${items(its.map((x) => x.tex))}.`,
    solution: lines(
      'Desfacem parantezele și împărțim fiecare termen al numărătorului la numitor, apoi adunăm separat coeficienții fiecărui radical și numerele fără radical.',
      ...its.map((x, i) => `${L[i]}) ${x.extra ? `${x.extra}. ` : ''}$${x.steps}$`),
    ),
    verify: () => its.every((x) => close(x.n, evalSum(x.result))),
  }
}

/** p. 25, ex. 6 */
export function mixedNumberRoots(rng: Rng): Made {
  const mkItem = (m: number): Solved => {
    for (;;) {
      const ts: { k: number; d: number; N: number; D: number; w: number; r: number }[] = []
      while (ts.length < 3) {
        const d = int(rng, 2, 6), k = int(rng, 1, 12), N = k * k * m, D = d * d
        if (gcd(k, d) !== 1 || gcd(m, d) !== 1 || N <= D || N > 12 * D || ts.some((x) => x.k * d === k * x.d)) continue
        ts.push({ k, d, N, D, w: Math.floor(N / D), r: N % D })
      }
      const signs = pick(rng, [[1, 1, -1], [1, -1, 1], [1, 1, 1], [1, -1, -1]]) as (1 | -1)[]
      const t = tex(ts.map((x, i) => it(signs[i], at(q(x.k, x.d), m, { w: `\\sqrt{${x.w}\\frac{${x.r}}{${x.D}}}` }))))
      const fs: Flat[] = ts.map((x, i) => ({ s: signs[i], a: at(q(x.k, x.d), m) }))
      const c = collect(fs)
      if (!c.v.size) continue
      const each = ts.map((x) => `$${chain(`\\sqrt{${x.w}\\frac{${x.r}}{${x.D}}}`, `\\sqrt{\\frac{${x.N}}{${x.D}}}`, `\\frac{\\sqrt{${x.N}}}{${x.d}}`, `\\frac{${kr(x.k, m)}}{${x.d}}`)}$`).join('; ')
      return { tex: t, steps: `${each}. Deci $${chain(t, flatTex(fs), c.grouped, c.result)}$`, result: c.result, n: ts.reduce((s, x, i) => s + signs[i] * Math.sqrt(x.N / x.D), 0) }
    }
  }
  const [m1, m2] = shuffle(rng, [2, 3, 5, 6, 7]).slice(0, 2)
  const its = [mkItem(m1), mkItem(m2)]
  return {
    text: `Calculați: ${items(its.map((x) => x.tex))}.`,
    solution: lines('Transformăm numerele mixte în fracții, extragem radicalul din numărător și din numitor, apoi adunăm termenii asemenea.', ...its.map((x, i) => `${L[i]}) ${x.steps}.`)),
    verify: () => its.every((x) => close(x.n, evalSum(x.result))),
  }
}

/** p. 25, ex. 7 a)–f) */
export function meanOfTwo(rng: Rng): Made {
  const PAIRS = [['k0 + k1', 'u1 - k0'], ['k0 + u1', 'k1 - u0'], ['k0 + u1 + n', 'u0 + k1 - n'], ['u0 + k1', 'k1 - u0'], ['n - (+k0)', 'n - (-k0)'], ['u0 - (-k1)', 'u1 - (u0 - u1)']]
  const its = shuffle(rng, [...PAIRS]).slice(0, 2).map(([a, b]) => {
    for (;;) {
      const rads = shuffle(rng, [...RADS]).slice(0, 2)
      const x = parse(a, rng, rads), y = parse(b, rng, rads)
      const X = collect(flat(x)), Y = collect(flat(y))
      const S = collect([...fromV(X.v), ...fromV(Y.v)])
      if (!S.v.size || !X.v.size || !Y.v.size) continue
      const M = collect(fromV(S.v, q(1, 2)))
      const pre = [x, y].map((z, i) => (tex(z) !== [X, Y][i].result ? `$${tex(z)} = ${[X, Y][i].result}$` : '')).filter(Boolean).join('; ')
      return {
        t: `${tex(x)}$ și $${tex(y)}`, pre,
        steps: chain(`m_a = \\frac{${X.result} + ${par(Y.result)}}{2}`, `\\frac{${S.result}}{2}`, M.result),
        result: M.result, n: (val(x) + val(y)) / 2,
      }
    }
  })
  return {
    text: `Calculați media aritmetică pentru: ${its.map((x, i) => `${L[i]}) $${x.t}$`).join('; ')}.`,
    solution: lines('Media aritmetică a două numere este $m_a = \\frac{x + y}{2}$; întâi aducem fiecare număr la forma cea mai simplă.', ...its.map((x, i) => `${L[i]}) ${x.pre ? `${x.pre}. ` : ''}$${x.steps}$`)),
    verify: () => its.every((x) => close(x.n, evalSum(x.result))),
  }
}

/** p. 25, ex. 9 and 10 */
export function radicalEquations(rng: Rng): Made {
  type E = { t: string; steps: string; x: string; f: (x: number) => number }
  const two = () => { const [a, b] = shuffle(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2); return [a, b] }
  const first = (): E => {
    const m = pick(rng, RADS), [a, b] = two(), r = Math.sqrt(m)
    if (rng() < 0.5) return { t: `x + ${kr(a, m)} = ${kr(b, m)}`, steps: `x = ${kr(b, m)} - ${kr(a, m)}`, x: sk(b - a, m), f: (x) => x + a * r - b * r }
    return { t: `${kr(a, m)} - x = ${kr(b, m)}`, steps: `-x = ${kr(b, m)} - ${kr(a, m)} \\Rightarrow -x = ${sk(b - a, m)}`, x: sk(a - b, m), f: (x) => a * r - x - b * r }
  }
  const second = (): E => {
    const m = pick(rng, RADS), r = Math.sqrt(m)
    if (rng() < 0.5) {
      for (;;) {
        const p = pick(rng, [2, 3]), b = int(rng, 1, 9)
        if (b === p || (b - p) % (p - 1)) continue
        const k = (b - p) / (p - 1)
        const last = p - 1 > 1 ? ` \\Rightarrow ${p - 1}x = ${sk(b - p, m)}` : ''
        return {
          t: `${p}\\left(x + \\sqrt{${m}}\\right) = ${kr(b, m)} + x`,
          steps: `${p}x + ${kr(p, m)} = ${kr(b, m)} + x \\Rightarrow ${p}x - x = ${kr(b, m)} - ${kr(p, m)}${last}`,
          x: sk(k, m), f: (x) => p * (x + r) - b * r - x,
        }
      }
    }
    const p = int(rng, 2, 4), c = int(rng, 1, 5), s = int(rng, 1, 5)
    return {
      t: `${p}\\left(x + ${c}\\right) - ${kr(s, m)} = ${p + 1}\\left(x + \\sqrt{${m}}\\right)`,
      steps: `${p}x + ${p * c} - ${kr(s, m)} = ${p + 1}x + ${kr(p + 1, m)} \\Rightarrow ${p}x - ${p + 1}x = ${kr(p + 1, m)} + ${kr(s, m)} - ${p * c} \\Rightarrow -x = ${kr(p + 1 + s, m)} - ${p * c}`,
      x: `${p * c} - ${kr(p + 1 + s, m)}`, f: (x) => p * (x + c) - s * r - (p + 1) * (x + r),
    }
  }
  const third = (): E => {
    for (;;) {
      const m = pick(rng, [2, 3, 5, 6, 7]), r = Math.sqrt(m), kind = int(rng, 0, 2), a = int(rng, 2, 5)
      if (kind === 0) {
        const b = int(rng, 1, 9)
        if (b === a) continue
        return { t: `x + \\sqrt{${a * a * m}} = ${kr(b, m)}`, steps: `x + ${kr(a, m)} = ${kr(b, m)} \\Rightarrow x = ${kr(b, m)} - ${kr(a, m)}`, x: sk(b - a, m), f: (x) => x + Math.sqrt(a * a * m) - b * r }
      }
      const c = int(rng, 1, 7), d = int(rng, 2, 5)
      if (kind === 1) {
        return { t: `x - ${c}\\sqrt{${a * a * m}} = \\sqrt{${d * d * m}}`, steps: `x - ${kr(c * a, m)} = ${kr(d, m)} \\Rightarrow x = ${kr(d, m)} + ${kr(c * a, m)}`, x: kr(c * a + d, m), f: (x) => x - c * Math.sqrt(a * a * m) - Math.sqrt(d * d * m) }
      }
      const e = int(rng, 2, 3), g = int(rng, 2, 6), v = c * a + e * d - g
      if (v === 0 || d === g) continue
      return {
        t: `x - ${c}\\sqrt{${a * a * m}} = ${e}\\sqrt{${d * d * m}} - \\sqrt{${g * g * m}}`,
        steps: `x - ${kr(c * a, m)} = ${kr(e * d, m)} - ${kr(g, m)} \\Rightarrow x = ${kr(e * d, m)} - ${kr(g, m)} + ${kr(c * a, m)}`,
        x: sk(v, m), f: (x) => x - c * Math.sqrt(a * a * m) - e * Math.sqrt(d * d * m) + Math.sqrt(g * g * m),
      }
    }
  }
  const its = [first(), second(), third()]
  return {
    text: `Rezolvați în $\\mathbb{R}$: ${items(its.map((x) => x.t))}.`,
    solution: lines(
      'Trecem termenii cu $x$ într-un membru și pe ceilalți în celălalt, schimbându-le semnul; radicalii se scot întâi de sub radical, ca să se poată aduna.',
      ...its.map((x, i) => `${L[i]}) $${x.t} \\Rightarrow ${x.steps} \\Rightarrow x = ${x.x}$, deci $S = \\left\\{${x.x}\\right\\}$.`),
    ),
    verify: () => its.every((x) => Math.abs(x.f(evalSum(x.x))) < 1e-9),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** a modulus (or the root of a square) of two terms, one of them a root, as in the book: |√7 − 3|, |2√3 − 3√2| */
function piece(rng: Rng, rads: number[], sq: () => boolean): Abs {
  for (;;) {
    const slots = shuffle(rng, ['i', 0, 1] as const).slice(0, 2)
    const rad = (sl: 0 | 1) => at(q(int(rng, 1, 6)), rads[sl])
    const near = (a: Atom) => at(q(Math.max(1, Math.round(atomVal(a)) + int(rng, -2, 2))))
    let A = slots[0] === 'i' ? null : rad(slots[0]), B = slots[1] === 'i' ? null : rad(slots[1])
    if (!A) A = near(B!)
    if (!B) B = near(A)
    const sqA = qVal(A.c) ** 2 * A.m, sqB = qVal(B.c) ** 2 * B.m
    if (sqA === sqB || Math.abs(sqA - sqB) > 70) continue
    return { k: 'abs', sq: sq(), items: [it(1, A), it(pick(rng, [1, -1, -1]), B)] }
  }
}
const sqTex = (a: Atom) => (a.m === 1 ? `${atomTex(a)}^2` : `\\left(${atomTex(a)}\\right)^2`)
/** every modulus replaced by the number without it, in brackets */
function subst(xs: Item[], why: string[]): Item[] {
  return xs.map((x) => {
    if (x.n.k === 'a') return x
    if (x.n.k === 'g') return it(x.s, { ...x.n, items: subst(x.n.items, why) })
    const [A, B] = x.n.items.map((y) => y.n as Atom), s = x.n.items[1].s
    const inner = tex(x.n.items), v = val(x.n.items)
    if (s > 0) why.push(`$${inner} > 0$`)
    else {
      const sA = qVal(A.c) ** 2 * A.m, sB = qVal(B.c) ** 2 * B.m
      why.push(`$${sqTex(A)} = ${sA} ${sA > sB ? '>' : '<'} ${sB} = ${sqTex(B)}$, deci $${inner} ${v > 0 ? '>' : '<'} 0$`)
    }
    return it(x.s, grp(v > 0 ? x.n.items : [it(1, B), it(-1, A)]))
  })
}
function absForm(rng: Rng, sq: () => boolean, verb: string, intro: string): Made {
  const TPL = ['P - P + P', 'k0 - P + n', 'P + P - P', 'P - P + k0', 'k0 - (P + P)', 'n - u0 - (P + k0)', 'P - P']
  const its = shuffle(rng, [...TPL]).slice(0, 2).map((tp) => {
    for (;;) {
      const rads = shuffle(rng, [2, 3, 5, 6, 7, 10]).slice(0, 2)
      const xs = parse(tp, rng, rads, () => piece(rng, rads, sq))
      const why: string[] = []
      const sub = subst(xs, why), fs = flat(sub), c = collect(fs)
      if (!c.v.size) continue
      return { tex: tex(xs), why, steps: chain(tex(xs), tex(sub), flatTex(fs), c.grouped, c.result), result: c.result, n: val(xs) }
    }
  })
  return {
    text: `${verb}: ${items(its.map((x) => x.tex))}.`,
    solution: lines(intro, ...its.map((x, i) => `${L[i]}) ${x.why.join('; ')}. Deci $${x.steps}$.`)),
    verify: () => its.every((x) => close(x.n, evalSum(x.result))),
  }
}

/** p. 25, ex. 11; p. 26, ex. 12, 13 a), b), e), 14 b) */
export function absSums(rng: Rng): Made {
  return absForm(rng, () => false, 'Calculați', 'Aflăm semnul numărului din fiecare modul, comparând termenii după pătratele lor: $|a| = a$ dacă $a \\geq 0$ și $|a| = -a$ dacă $a < 0$.')
}

/** p. 26, ex. 13 c), d), 14 a), c)–e), 15, 16 */
export function sqrtSquareSums(rng: Rng): Made {
  return absForm(rng, () => rng() < 0.85, 'Să se calculeze', 'Folosim $\\sqrt{a^2} = |a|$, apoi aflăm semnul fiecărui număr comparând termenii după pătratele lor: $|a| = a$ dacă $a \\geq 0$ și $|a| = -a$ dacă $a < 0$.')
}

/** p. 26, ex. 17 */
export function rootSeries(rng: Rng): Made {
  const R: Record<number, [number, number]> = { 2: [6, 11], 3: [5, 9], 5: [5, 7], 6: [5, 6], 7: [5, 6] }
  const p = pick(rng, [2, 3, 5, 6, 7]), alt = rng() < 0.5
  let N = int(rng, ...R[p])
  if (alt && N % 2 === 0) N = N + 1 <= R[p][1] ? N + 1 : N - 1
  const t = alt
    ? `\\sqrt{1} - \\sqrt{${p}} + \\sqrt{${p ** 2}} - \\sqrt{${p ** 3}} + \\ldots + \\sqrt{${p}^{${N - 1}}} - \\sqrt{${p}^{${N}}}`
    : `\\sqrt{1} + \\sqrt{${p}} + \\sqrt{${p ** 2}} + \\sqrt{${p ** 3}} + \\ldots + \\sqrt{${p ** N}}`
  const evens = Array.from({ length: Math.floor(N / 2) + 1 }, (_, k) => p ** k)
  const odds = Array.from({ length: Math.floor((N - 1) / 2) + 1 }, (_, k) => p ** k)
  const E = evens.reduce((s, x) => s + x, 0), O = odds.reduce((s, x) => s + x, 0)
  const result = `${E} ${alt ? '-' : '+'} ${kr(O, p)}`
  return {
    text: `Să se calculeze: $${t}$.`,
    solution: lines(
      `Termenii cu exponent par sunt pătrate perfecte, $\\sqrt{${p}^{2k}} = ${p}^k$, iar cei cu exponent impar se scriu $\\sqrt{${p}^{2k+1}} = ${p}^k\\sqrt{${p}}$. Grupăm termenii${alt ? ' (cei cu radical au semnul minus)' : ''}:`,
      show(`${evens.join(' + ')} ${alt ? '-' : '+'} \\sqrt{${p}}\\left(${odds.join(' + ')}\\right) = ${result}`),
    ),
    verify: () => close(Array.from({ length: N + 1 }, (_, e) => (alt && e % 2 ? -1 : 1) * Math.sqrt(p ** e)).reduce((s, x) => s + x, 0), evalSum(result)),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-real-add-sub', label: 'Adunarea și scăderea numerelor reale', topic: 'Algebră',
    forms: {
      1: [likeRadicals, simpleBrackets, bracketChain],
      2: [simplifyAdd, fractionTerms, mixedNumberRoots, meanOfTwo, bracketChainLong, radicalEquations],
      3: [absSums, sqrtSquareSums, rootSeries],
    },
  },
]
