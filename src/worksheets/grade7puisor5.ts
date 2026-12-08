// Grade VII algebra after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Algebra\2 Multimea numerelor reale (p. 14-38)`): lesson 2.7, multiplying and dividing
// real numbers, powers with a whole exponent (pp. 26–29). One new kind, `vii-real-mul-div`. Levels by the stars of the
// book: ex. 1–2 have *, ex. 3–16 have ** and the page has no ***, so the longest ** (ex. 9, 10, 13, 16) go to level 3.
// Left out: ex. 8 (write 5 as a sum or product of two numbers of a set: many answers) and ex. 2 j) (27 : √3 needs the
// rationalizing of 2.8). Each form names its exercise.
//
// Most exercises are written as templates (`build`) and solved by a small engine (`steps`): every leaf √A is first
// written with the factors taken out, then at each step the operations whose terms are all known are done (a bracket
// is added up, a product or a quotient of two factors is worked out, a power is raised), and the whole expression is
// written again, until one number is left. A quotient must not need a rationalized denominator (that is lesson 2.8):
// the divisor's radicand has to divide the dividend's, otherwise the numbers are drawn again.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, pick, shuffle, type Rng } from './tex'
import { q, qAdd, qDec, qMul, qTex, qVal, type Q } from './ratUtil'

export const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
export const L = 'abcdefghij'
export const items = (xs: string[]) => xs.map((t, i) => `${L[i]}) $${t}$`).join('; ')
export const close = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a))
/** a = b = c, leaving out the steps that change nothing */
export const chain = (...ts: string[]) => ts.filter((t, i) => i === 0 || t !== ts[i - 1]).join(' = ')

// ───────────────────────────── numbers c√m ─────────────────────────────

/** a term c√m, m square-free (1 = no root); d: came from a decimal, f: from a written fraction */
export interface Term { c: Q; m: number; d?: boolean; f?: boolean }
export type Poly = Term[]
export class Bad extends Error {}
// lesson 2.8 (grade7puisor6.ts) lets a root stay in a denominator and rationalizes it; RATS counts how often
let RAT = false
let RATS = 0

/** A = s²·r, r square-free */
export function split(A: number): [number, number] {
  let s = 1, r = A
  for (let p = 2; p * p <= r; p++) while (r % (p * p) === 0) { r /= p * p; s *= p }
  return [s, r]
}
const isSquare = (n: number) => Number.isInteger(Math.sqrt(n))
const finite = (d: number) => { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1 }

/** |c|√m: 3√2, √5, \frac{3√2}{4}; a decimal when it came from one */
function mag(t: Term): string {
  const [n, d] = q(Math.abs(t.c[0]), t.c[1])
  const dec = t.d && !t.f && finite(d) && d > 1
  if (t.m === 1) return dec ? qDec(q(n, d)) : qTex(q(n, d))
  const r = `\\sqrt{${t.m}}`
  if (n === 1 && d === 1) return r
  if (dec) return `${qDec(q(n, d))}${r}`
  if (d === 1) return `${n}${r}`
  return `\\frac{${n === 1 ? '' : n}${r}}{${d}}`
}
const neg = (t: Term) => t.c[0] < 0
export function polyTex(p: Poly, lead = true): string {
  if (!p.length) return '0'
  return p.map((t, i) => (i === 0 && lead ? (neg(t) ? '-' : '') : neg(t) ? ' - ' : ' + ') + mag(t)).join('')
}
export function collect(p: Poly): Poly {
  const out: Poly = []
  for (const t of p) {
    const o = out.find((x) => x.m === t.m)
    if (o) { o.c = qAdd(o.c, t.c); o.d = o.d || t.d; o.f = o.f || t.f } else out.push({ ...t })
  }
  return out.filter((t) => t.c[0] !== 0)
}
export function mulT(a: Term, b: Term): Term {
  const g = gcd(a.m, b.m)
  return { c: qMul(qMul(a.c, b.c), q(g)), m: (a.m / g) * (b.m / g), d: a.d || b.d, f: a.f || b.f }
}
const inv = (c: Q): Q => (c[0] < 0 ? q(-c[1], -c[0]) : q(c[1], c[0]))
/** a term divided by c√m, without a root left in the denominator */
function divT(a: Term, b: Term): Term {
  if (b.m !== 1 && a.m % b.m) {
    if (!RAT) throw new Bad('a root in the denominator')
    // a : (c√m) = a√m : (c·m)
    RATS++
    const t = mulT(a, { c: q(1), m: b.m })
    return { ...t, c: qMul(t.c, inv(qMul(b.c, q(b.m)))), d: t.d || b.d, f: t.f || b.f }
  }
  return { c: qMul(a.c, inv(b.c)), m: a.m / b.m, d: a.d || b.d, f: a.f || b.f }
}
export const value = (p: Poly) => p.reduce((s, t) => s + qVal(t.c) * Math.sqrt(t.m), 0)
const mono = (p: Poly): Term => {
  if (p.length > 1) throw new Bad('a sum as a divisor')
  return p[0] ?? { c: q(0), m: 1 }
}

/** the value of a result such as 3\sqrt{2} - \frac{5}{4} or 4{,}4\sqrt{2} (for verify) */
export function evalSum(t: string): number {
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

// ───────────────────────────── the expressions ─────────────────────────────

export type Br = '(' | '[' | '{'
export type Op = '*' | ':' | 'j'
/** a leaf c√A as written (w), A whole or a decimal */
export interface Leaf { k: 'leaf'; c: Q; A: Q; w: string; d?: boolean; f?: boolean }
export interface Val { k: 'v'; p: Poly; br?: Br }
export interface Sum { k: 'sum'; items: { s: 1 | -1; n: Node }[]; br?: Br }
export interface Flat { k: 'flat'; p: Poly; br?: Br }
export interface Prod { k: 'prod'; fs: { op: Op; n: Node }[] }
export interface Pow { k: 'pow'; n: Node; e: number }
export interface Frac { k: 'frac'; a: Node; b: Node }
export type Node = Leaf | Val | Sum | Flat | Prod | Pow | Frac

const OPEN: Record<Br, string> = { '(': '\\left(', '[': '\\left[', '{': '\\left\\{' }
const CLOSE: Record<Br, string> = { '(': '\\right)', '[': '\\right]', '{': '\\right\\}' }
export const wrap = (t: string, br: Br = '(') => `${OPEN[br]}${t}${CLOSE[br]}`

/** the value of the expression as written, in floating point (for verify) */
function ev(n: Node): number {
  switch (n.k) {
    case 'leaf': return qVal(n.c) * Math.sqrt(qVal(n.A))
    case 'v': case 'flat': return value(n.p)
    case 'sum': return n.items.reduce((s, x) => s + x.s * ev(x.n), 0)
    case 'prod': return n.fs.reduce((s, f, i) => (i === 0 ? ev(f.n) : f.op === ':' ? s / ev(f.n) : s * ev(f.n)), 0)
    case 'pow': return ev(n.n) ** n.e
    case 'frac': return ev(n.a) / ev(n.b)
  }
}

/** a leaf written with the factors taken out of the root */
function leafVal(n: Leaf): Poly {
  const [a, b] = n.A
  if (!isSquare(b)) {
    if (!RAT) throw new Bad('a decimal that is not a square over a square')
    // c√(a/b) = c√(ab) / b
    RATS++
    const [s, r] = split(a * b)
    return [{ c: qMul(n.c, q(s, b)), m: r, d: n.d, f: n.f }]
  }
  const [s, r] = split(a)
  return [{ c: qMul(n.c, q(s, Math.sqrt(b))), m: r, d: n.d, f: n.f }]
}

/** the terms of a sum (or of a value) as they are written in it, with their signs, or null when it has brackets */
export function render(n: Node, lead = true): string {
  switch (n.k) {
    case 'leaf': return lead || n.c[0] >= 0 ? n.w : wrap(n.w)
    case 'v': {
      const multi = n.p.length > 1 || (n.p[0] && neg(n.p[0]))
      if (n.br && multi) return wrap(polyTex(n.p), n.br)
      return !lead && multi ? wrap(polyTex(n.p)) : polyTex(n.p)
    }
    case 'flat': return n.br ? wrap(polyTex(n.p), n.br) : polyTex(n.p)
    case 'sum': {
      const parts: string[] = []
      n.items.forEach((x, i) => {
        const first = i === 0
        if ((x.n.k === 'v' && !(x.n.br && x.n.p.length > 1)) || (x.n.k === 'flat' && !x.n.br)) {
          const p = (x.n as Val).p.map((t) => ({ ...t, c: qMul(t.c, q(x.s)) }))
          if (!p.length) { parts.push(first ? '0' : ' + 0'); return }
          parts.push(first ? polyTex(p) : ` ${neg(p[0]) ? '-' : '+'} ${polyTex([{ ...p[0], c: q(Math.abs(p[0].c[0]), p[0].c[1]) }, ...p.slice(1)])}`)
          return
        }
        const t = render(x.n, first && x.s > 0)
        parts.push(first ? (x.s < 0 ? `-${t}` : t) : `${x.s < 0 ? ' - ' : ' + '}${t}`)
      })
      const t = parts.join('')
      return n.br ? wrap(t, n.br) : t
    }
    case 'prod': return n.fs.map((f, i) => {
      let t = factorTex(f.n, i === 0 && lead)
      if (f.op === ':' && f.n.k !== 'sum' && /\\sqrt/.test(t) && !/^(\\left|\\sqrt)/.test(t)) t = wrap(t)
      if (i === 0) return t
      if (f.op === 'j' && /^\\(left|sqrt)/.test(t)) return t
      return `${f.op === ':' ? ' : ' : ' \\cdot '}${t}`
    }).join('')
    case 'pow': {
      const b = render(n.n, true)
      const plain = /^\d+$/.test(b) || (n.n.k === 'sum' && !!n.n.br) || (n.n.k === 'v' && !!n.n.br && n.n.p.length > 1)
      return `${plain ? b : wrap(b)}^{${n.e}}`
    }
    case 'frac': return `\\frac{${render(n.a)}}{${render(n.b)}}`
  }
}
/** a factor of a product: a sum or a negative number goes in brackets */
function factorTex(n: Node, lead: boolean): string {
  if (n.k === 'v' || n.k === 'flat') {
    if (n.br && n.p.length > 1) return wrap(polyTex(n.p), n.br)
    if (n.p.length > 1 || (!lead && n.p[0] && neg(n.p[0]))) return wrap(polyTex(n.p))
    return polyTex(n.p)
  }
  if (n.k === 'sum' && !n.br) return wrap(render(n))
  return render(n, lead)
}

const isV = (n: Node): n is Val => n.k === 'v'
/** the leaves written with the factors taken out */
function simplifyLeaves(n: Node): Node {
  switch (n.k) {
    case 'leaf': return { k: 'v', p: leafVal(n) }
    case 'sum': return { ...n, items: n.items.map((x) => ({ s: x.s, n: simplifyLeaves(x.n) })) }
    case 'prod': return { ...n, fs: n.fs.map((f) => ({ op: f.op, n: simplifyLeaves(f.n) })) }
    case 'pow': return { ...n, n: simplifyLeaves(n.n) }
    case 'frac': return { ...n, a: simplifyLeaves(n.a), b: simplifyLeaves(n.b) }
    default: return n
  }
}
function powVal(p: Poly, e: number): Poly {
  const t = mono(p)
  if (e === 0) return [{ c: q(1), m: 1 }]
  if (e < 0) {
    if (t.m !== 1) throw new Bad('a root to a negative power, outside a product')
    let c = q(1)
    for (let i = 0; i < -e; i++) c = qMul(c, inv(t.c))
    return [{ c, m: 1, f: true }]
  }
  let r: Term = { c: q(1), m: 1, d: t.d, f: t.f }
  for (let i = 0; i < e; i++) r = mulT(r, t)
  return [r]
}
/** one step: every operation whose terms are all known is done */
function reduce(n: Node): Node {
  switch (n.k) {
    case 'leaf': case 'v': return n
    case 'flat': return { k: 'v', p: collect(n.p), br: n.br }
    case 'sum': {
      if (!n.items.every((x) => isV(x.n) || x.n.k === 'flat')) return { ...n, items: n.items.map((x) => ({ s: x.s, n: reduce(x.n) })) }
      const p = n.items.flatMap((x) => (x.n as Val).p.map((t) => ({ ...t, c: qMul(t.c, q(x.s)) })))
      // the brackets taken away first, then the like terms added
      const bracketed = n.items.some((x) => (x.n.k === 'v' || x.n.k === 'flat') && x.n.br && x.n.p.length > 1)
      if (bracketed) return { k: 'flat', p, br: n.br }
      return { k: 'v', p: collect(p), br: n.br }
    }
    case 'prod': {
      const ready = (f: Node) => isV(f) || (f.k === 'pow' && f.e === -1 && isV(f.n))
      if (!(ready(n.fs[0].n) && ready(n.fs[1].n))) return { ...n, fs: n.fs.map((f) => ({ op: f.op, n: reduce(f.n) })) }
      const [a, b] = [n.fs[0].n, n.fs[1].n]
      if (a.k === 'pow') throw new Bad('a power −1 first')
      let p: Poly
      // · x⁻¹ is a division by x, and : x⁻¹ a product with x
      const divide = (b.k === 'pow') !== (n.fs[1].op === ':')
      const pb = b.k === 'pow' ? (b.n as Val).p : (b as Val).p
      if (divide) {
        const d = mono(pb)
        p = collect((a as Val).p.map((t) => divT(t, d)))
      } else {
        p = (a as Val).p.flatMap((x) => pb.map((y) => mulT(x, y)))
        if (n.fs.length > 2) p = collect(p)
      }
      const rest = n.fs.slice(2).map((f) => ({ op: f.op, n: reduce(f.n) }))
      const r: Node = n.fs.length === 2 && p.length > 1 && collect(p).length !== p.length ? { k: 'flat', p } : { k: 'v', p: collect(p) }
      if (!rest.length) return r
      return { k: 'prod', fs: [{ op: '*', n: r.k === 'flat' ? { k: 'v', p: collect(p) } : r }, ...rest] }
    }
    case 'pow': {
      if (!isV(n.n)) return { ...n, n: reduce(n.n) }
      if (n.e < 0 && RAT && mono(n.n.p).m !== 1) return { k: 'frac', a: { k: 'v', p: [{ c: q(1), m: 1 }] }, b: { k: 'v', p: powVal(n.n.p, -n.e) } }
      if (n.e === -1 && mono(n.n.p).m !== 1) return n
      return { k: 'v', p: powVal(n.n.p, n.e) }
    }
    case 'frac': {
      if (!(isV(n.a) && isV(n.b))) return { ...n, a: reduce(n.a), b: reduce(n.b) }
      const d = mono(n.b.p)
      // a root in the denominator: the fraction is amplified with it first
      if (RAT && d.m !== 1 && n.a.p.some((t) => t.m % d.m)) {
        RATS++
        return { k: 'frac', a: { k: 'v', p: collect(n.a.p.map((t) => mulT(t, { c: q(1), m: d.m }))) }, b: { k: 'v', p: [{ c: qMul(d.c, q(d.m)), m: 1 }] } }
      }
      return { k: 'v', p: collect(n.a.p.map((t) => divT(t, d))) }
    }
  }
}

export type Solved = { tex: string; steps: string; result: string; n: number; res: Poly; rats: number }
/** the whole chain of steps, or Bad; rat: a root may stay in a denominator, and is rationalized (lesson 2.8) */
export function solve(n: Node, rat = false): Solved {
  RAT = rat
  RATS = 0
  try { return solveSteps(n) } finally { RAT = false }
}
function solveSteps(n: Node): Solved {
  const tex = render(n)
  const out = [tex]
  let cur = simplifyLeaves(n)
  out.push(render(cur))
  for (let i = 0; i < 40 && !(isV(cur) && !cur.br); i++) {
    cur = reduce(cur)
    if (isV(cur)) cur = { k: 'v', p: cur.p }
    out.push(render(cur))
  }
  if (!isV(cur)) throw new Bad('not finished')
  return { tex, steps: chain(...out), result: polyTex(cur.p), n: ev(n), res: cur.p, rats: RATS }
}

// ───────────────────────────── the templates ─────────────────────────────

/** square-free radicands: index 0 and 1 two primes, index 2 their product */
export function radPool(rng: Rng): number[] {
  const [p, r] = shuffle(rng, [2, 3, 5, 7]).slice(0, 2)
  return [p, r, p * r]
}
/** √(s²m) as the book writes it: √12, √18, √50 */
export function bigRoot(rng: Rng, m: number): number {
  const ss = [2, 3, 4, 5, 6].filter((s) => s * s * m <= 300)
  return pick(rng, ss) ** 2 * m
}

/**
 * A template: `r0` k√m, `u0` √m, `R0` √(s²m), `K0` k√(s²m), `-` before a leaf in a product writes it negative,
 * `n` a whole number, `t` a number with one decimal, `h` 1/2…, `p` a periodic number, `d0` a decimal times √m, `D0` the
 * root of a decimal (√1,25), `2^-3`; `*` ·, `:` division, `.` written side by side, `^e` a power, `<a/b>` a fraction.
 */
export function build(tpl: string, rng: Rng, rads: number[]): Node {
  const toks = tpl.match(/<|>|\/|\^-?\d|[rRuKdD]\d|[nthp]|\d+|[-+*:.()[\]{}]/g)!
  let i = 0
  const peek = () => toks[i]
  const leaf = (t: string): Node => {
    const m = rads[Number(t[1])] ?? 1
    switch (t[0]) {
      case 'r': { const k = int(rng, 2, 7); return { k: 'leaf', c: q(k), A: q(m), w: `${k}\\sqrt{${m}}` } }
      case 'u': return { k: 'leaf', c: q(1), A: q(m), w: `\\sqrt{${m}}` }
      case 'R': { const A = bigRoot(rng, m); return { k: 'leaf', c: q(1), A: q(A), w: `\\sqrt{${A}}` } }
      case 'K': { const k = int(rng, 2, 5), A = bigRoot(rng, m); return { k: 'leaf', c: q(k), A: q(A), w: `${k}\\sqrt{${A}}` } }
      case 'd': {
        const c = q(pick(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 15, 25]), 10), A = rng() < 0.5 ? m : bigRoot(rng, m)
        return { k: 'leaf', c, A: q(A), w: `${qDec(c)}\\sqrt{${A}}`, d: true }
      }
      case 'D': {
        // √(m·s²/t²) with t = 2, 5 or 10: √1,25 = √5/2
        for (;;) {
          const s = int(rng, 1, 4), t = pick(rng, [2, 5, 10]), A = q(m * s * s, t * t)
          if (s % t === 0 || qDec(A).includes('(')) continue
          return { k: 'leaf', c: q(1), A, w: `\\sqrt{${qDec(A)}}`, d: true }
        }
      }
      case 'n': { const k = int(rng, 2, 9); return { k: 'leaf', c: q(k), A: q(1), w: `${k}` } }
      case 't': { const c = q(pick(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9, 15, 25]), 10); return { k: 'leaf', c, A: q(1), w: qDec(c), d: true } }
      case 'h': { const c = pick(rng, [q(1, 2), q(1, 3), q(2, 3), q(1, 4), q(3, 4)]); return { k: 'leaf', c, A: q(1), w: qTex(c), f: true } }
      case 'p': { const c = pick(rng, [q(1, 3), q(2, 3), q(4, 3), q(5, 3), q(1, 9)]); return { k: 'leaf', c, A: q(1), w: qDec(c), f: true } }
      default: { const k = Number(t); return { k: 'leaf', c: q(k), A: q(1), w: `${k}` } }
    }
  }
  const negLeaf = (n: Node): Node => {
    if (n.k !== 'leaf') throw new Error('minus before a bracket in a product')
    return { ...n, c: qMul(n.c, q(-1)), w: `-${n.w}` }
  }
  const atom = (): Node => {
    const t = toks[i++]
    let n: Node
    if (t === '(' || t === '[' || t === '{') {
      const inner = sum()
      i++
      n = { k: 'sum', items: inner, br: t as Br }
    } else if (t === '<') {
      const a = sum(); i++
      const b = sum(); i++
      n = { k: 'frac', a: { k: 'sum', items: a }, b: { k: 'sum', items: b } }
      if ((n.a as Sum).items.length === 1 && (n.a as Sum).items[0].s > 0) n.a = (n.a as Sum).items[0].n
      if ((n.b as Sum).items.length === 1 && (n.b as Sum).items[0].s > 0) n.b = (n.b as Sum).items[0].n
    } else if (t === '-') n = negLeaf(atom())
    else n = leaf(t)
    while (peek()?.startsWith('^')) n = { k: 'pow', n, e: Number(toks[i++].slice(1)) }
    return n
  }
  const product = (): Node => {
    const fs: { op: Op; n: Node }[] = [{ op: '*', n: atom() }]
    while (peek() === '*' || peek() === ':' || peek() === '.') {
      const o = toks[i++]
      fs.push({ op: o === '*' ? '*' : o === ':' ? ':' : 'j', n: atom() })
    }
    return fs.length === 1 ? fs[0].n : { k: 'prod', fs }
  }
  const sum = (): { s: 1 | -1; n: Node }[] => {
    const out: { s: 1 | -1; n: Node }[] = []
    let s: 1 | -1 = 1
    while (i < toks.length && ![')', ']', '}', '>', '/'].includes(peek())) {
      if (peek() === '+' || (peek() === '-' && (out.length || toks[i + 1] === '(' || toks[i + 1] === '[' || toks[i + 1] === '{'))) {
        s = toks[i++] === '-' ? -1 : 1
        continue
      }
      out.push({ s, n: product() })
      s = 1
    }
    return out
  }
  const items = sum()
  return items.length === 1 && items[0].s > 0 ? items[0].n : { k: 'sum', items }
}

/** a template with fresh numbers until the steps work out and the numbers stay small */
export function draw(rng: Rng, tpl: string, ok: (s: Solved) => boolean = () => true, pool = radPool, rat = false): Solved {
  for (let tries = 0; ; tries++) {
    try {
      const s = solve(build(tpl, rng, pool(rng)), rat)
      // no fraction that is only its own coefficient over itself (5√7 over 5), no term taken away right after it is added
      if (/\\frac\{(\d+)\\sqrt\{\d+\}\}\{\1\}/.test(s.tex) || /(?<![\w}])(\\sqrt\{\d+\}) [-+] \1/.test(s.tex)) throw new Bad('a trivial step')
      // the same unsimplified root twice (√50 + √54 − √50) adds nothing
      const bare = [...s.tex.matchAll(/(?<![\d}])\\sqrt\{(\d+)\}/g)].map((m) => Number(m[1])).filter((N) => split(N)[0] > 1)
      if (new Set(bare).size < bare.length) throw new Bad('a root written twice')
      const small = s.res.every((t) => Math.abs(t.c[0]) <= 600 && t.c[1] <= 60) && s.res.length <= 4
      if (s.res.length && small && ok(s) && close(s.n, value(s.res))) return s
    } catch (e) {
      if (!(e instanceof Bad)) throw e
    }
    if (tries > 400) throw new Error(`no numbers for ${tpl}`)
  }
}
export function fromTemplates(rng: Rng, tpls: string[], count: number, verb: string, intro: string, ok?: (s: Solved) => boolean, pool = radPool, rat = false): Made {
  const its = shuffle(rng, [...tpls]).slice(0, count).map((tp) => draw(rng, tp, ok, pool, rat))
  return {
    text: `${verb}: ${items(its.map((x) => x.tex))}.`,
    solution: lines(intro, ...its.map((x, i) => `${L[i]}) $${x.steps}$`)),
    verify: () => its.every((x) => close(x.n, evalSum(x.result))),
  }
}
const MUL = 'Înmulțim coeficienții între ei și radicalii între ei, $a\\sqrt{x} \\cdot b\\sqrt{y} = ab\\sqrt{xy}$, și împărțim la fel, $a\\sqrt{x} : \\left(b\\sqrt{y}\\right) = \\frac{a}{b}\\sqrt{x : y}$; scoatem factorii de sub radical, apoi adunăm termenii asemenea.'
const DIST = 'Înmulțim fiecare termen din paranteză cu factorul din fața ei, $a(b + c) = ab + ac$, apoi adunăm termenii asemenea.'

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 26, ex. 1 a)–f) */
export function productTerms(rng: Rng): Made {
  return fromTemplates(rng, [
    'K0 * r0',
    'r0 . (-h . u1)',
    'r0 * u1 - r1 . (-r0)',
    'r0 * r1 - r0 * K1',
    'r2 + u0 * u1 - r2',
    'u2 * u0 + r1 - n + R1',
  ], 3, 'Efectuați', MUL)
}

/** p. 26, ex. 1 g)–l) */
export function distributeWhole(rng: Rng): Made {
  return fromTemplates(rng, [
    'r0 - n . (n + u0) + n',
    'n - n . (u0 + n) + r0',
    'n . (u0 + n) - r0 - n',
    'r0 - n . (u0 + n) - n + r0',
    'n . (u0 + n) - n . (n + u0)',
    'n . (u0 - n) + n . (n - u0)',
  ], 3, 'Efectuați', DIST, (s) => s.res.some((t) => t.m !== 1))
}

/** p. 27, ex. 2 a)–h): the radicands multiplied and divided under one root */
export function radicandChain(rng: Rng): Made {
  type F = { op: '·' | ':' | 'inv'; k: number; A: number }
  const SHAPES: ((F['op'] | 'k' | '-k')[])[] = [
    ['·', ':'], ['k', ':'], ['-k', ':'], ['·', '·', ':', ':'], ['·', ':', '·', '·'], ['·', ':', '·', 'inv'], ['·', 'inv', ':', '·'],
  ]
  const mk = (shape: (F['op'] | 'k' | '-k')[]) => {
    for (let tries = 0; ; tries++) {
      if (tries > 20000) throw new Error(`no numbers for ${shape.join(' ')}`)
      const n = shape.length, fs: F[] = []
      const coef = shape[0] === 'k' || shape[0] === '-k'
      for (let i = 0; i < n; i++) {
        const op: F['op'] = i === 0 ? '·' : coef ? ':' : (shape[i] as F['op'])
        fs.push({ op, k: 1, A: pick(rng, [2, 3, 5, 6, 7, 8, 10, 12, 14, 15, 16, 18, 20, 21, 24, 27, 30, 32, 35, 50]) })
      }
      if (coef) {
        const k2 = int(rng, 1, 4), K = int(rng, 2, 8)
        fs[0].k = K * k2
        fs[1].k = k2
        if (shape[0] === '-k') { fs[0].k *= -1; fs[1].k *= -1 }
      }
      // whole radicands all along, a result that is not a square of 1, and no root to divide by the end
      let N = fs[0].A, okk = true
      for (const f of fs.slice(1)) {
        if (f.op === '·') N *= f.A
        else if (N % f.A) okk = false
        else N /= f.A
      }
      if (!okk || N === 1 || N > 300 || new Set(fs.map((f) => f.A)).size < n) continue
      const K = fs.reduce((s, f, i) => (i === 0 ? f.k : s / f.k), 0)
      const w = (f: F) => `${f.k === 1 ? '' : f.k === -1 ? '-' : f.k}\\sqrt{${f.A}}`
      const t = fs.map((f, i) => {
        if (i === 0) return w(f)
        if (f.op === 'inv') return ` \\cdot \\left(\\sqrt{${f.A}}\\right)^{-1}`
        const x = f.k === 1 ? w(f) : `\\left(${w(f)}\\right)`
        return ` ${f.op === '·' ? '\\cdot' : ':'} ${x}`
      }).join('')
      const under = fs.map((f, i) => (i === 0 ? `${f.A}` : ` ${f.op === '·' ? '\\cdot' : ':'} ${f.A}`)).join('')
      const [s, r] = split(N)
      const kt = (k: number) => (k === 1 ? '' : k === -1 ? '-' : `${k}`)
      const res = r === 1 ? `${K * s}` : `${kt(K * s)}\\sqrt{${r}}`
      const pre = fs.some((f) => f.op === 'inv') ? `$\\left(\\sqrt{${fs.find((f) => f.op === 'inv')!.A}}\\right)^{-1} = \\frac{1}{\\sqrt{${fs.find((f) => f.op === 'inv')!.A}}}$, deci înmulțirea cu el este o împărțire. ` : ''
      const under2 = under.replace(/ inv /g, ' : ')
      const steps = chain(t, `${kt(K)}\\sqrt{${under2}}`, `${kt(K)}\\sqrt{${N}}`, res)
      return { t, steps: `${pre}$${steps}$`, val: K * Math.sqrt(N), res, ev: fs.reduce((x, f, i) => (i === 0 ? f.k * Math.sqrt(f.A) : f.op === '·' ? x * f.k * Math.sqrt(f.A) : x / (f.k * Math.sqrt(f.A))), 0) }
    }
  }
  const its = shuffle(rng, [...SHAPES]).slice(0, 3).map(mk)
  return {
    text: `Calculați: ${items(its.map((x) => x.t))}.`,
    solution: lines('Coeficienții se înmulțesc și se împart între ei, iar radicalii se adună sub un singur radical: $\\sqrt{a} \\cdot \\sqrt{b} = \\sqrt{ab}$, $\\sqrt{a} : \\sqrt{b} = \\sqrt{a : b}$; la sfârșit scoatem factorii de sub radical.', ...its.map((x, i) => `${L[i]}) ${x.steps}`)),
    verify: () => its.every((x) => close(x.ev, x.val) && close(x.val, evalSum(x.res))),
  }
}

/** p. 27, ex. 2 i), k), l): powers of a root */
export function rootPowers(rng: Rng): Made {
  const kt = (k: number) => (k === 1 ? '' : `${k}`)
  const shapes = [
    // (k√m)² · √(m³)
    () => {
      const m = pick(rng, [2, 3, 5]), k = int(rng, 2, 4)
      const t = `\\left(${kt(k)}\\sqrt{${m}}\\right)^2 \\cdot \\sqrt{${m}^3}`
      const res = `${k * k * m * m}\\sqrt{${m}}`
      return { t, steps: chain(t, `${k * k} \\cdot ${m} \\cdot ${m}\\sqrt{${m}}`, res), res, n: (k * Math.sqrt(m)) ** 2 * Math.sqrt(m ** 3) }
    },
    // (k√m)² : N
    () => {
      for (;;) {
        const m = pick(rng, [2, 3, 5, 6, 7]), k = int(rng, 2, 8), P = k * k * m
        const ds = Array.from({ length: P }, (_, i) => i + 1).filter((d) => P % d === 0 && d > 2 && d < P && d !== k * k)
        if (!ds.length) continue
        const N = pick(rng, ds)
        const t = `\\left(${k}\\sqrt{${m}}\\right)^2 : ${N}`
        const res = `${P / N}`
        return { t, steps: chain(t, `${k * k} \\cdot ${m} : ${N}`, `${P} : ${N}`, res), res, n: (k * Math.sqrt(m)) ** 2 / N }
      }
    },
    // (k√m)³ : (c√m)
    () => {
      for (;;) {
        const m = pick(rng, [2, 3, 5]), k = int(rng, 2, 4), P = k ** 3 * m
        const cs = [2, 3, 4, 5, 6, 8, 10, 12].filter((c) => P % c === 0 && c !== P)
        if (!cs.length) continue
        const c = pick(rng, cs)
        const t = `\\left(${k}\\sqrt{${m}}\\right)^3 : \\left(${c}\\sqrt{${m}}\\right)`
        const res = `${P / c}`
        return { t, steps: chain(t, `${k ** 3} \\cdot ${m}\\sqrt{${m}} : \\left(${c}\\sqrt{${m}}\\right)`, `${P}\\sqrt{${m}} : \\left(${c}\\sqrt{${m}}\\right)`, res), res, n: (k * Math.sqrt(m)) ** 3 / (c * Math.sqrt(m)) }
      }
    },
    // (k√m)² · (c√n)² : N
    () => {
      for (;;) {
        const [m, n] = shuffle(rng, [2, 3, 5, 6, 7]).slice(0, 2), k = int(rng, 1, 4), c = int(rng, 2, 4), P = k * k * m * c * c * n
        const N = pick(rng, [4, 6, 8, 9, 10, 12, 18, 20, 24, 30])
        if (P % N || P / N === 1) continue
        const t = `\\left(${kt(k)}\\sqrt{${m}}\\right)^2 \\cdot \\left(${c}\\sqrt{${n}}\\right)^2 : ${N}`
        const res = `${P / N}`
        return { t, steps: chain(t, `${k * k * m} \\cdot ${c * c * n} : ${N}`, `${P} : ${N}`, res), res, n: (k * Math.sqrt(m)) ** 2 * (c * Math.sqrt(n)) ** 2 / N }
      }
    },
  ]
  const its = shuffle(rng, [...shapes]).slice(0, 3).map((f) => f())
  return {
    text: `Calculați: ${items(its.map((x) => x.t))}.`,
    solution: lines('Ridicăm la putere fiecare factor: $\\left(a\\sqrt{b}\\right)^n = a^n\\left(\\sqrt{b}\\right)^n$, cu $\\left(\\sqrt{b}\\right)^2 = b$ și $\\sqrt{b^3} = b\\sqrt{b}$.', ...its.map((x, i) => `${L[i]}) $${x.steps}$`)),
    verify: () => its.every((x) => close(x.n, evalSum(x.res))),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 27, ex. 3 */
export function monomialTimesSum(rng: Rng): Made {
  return fromTemplates(rng, [
    'r0 * (r1 + R2) - u2',
    'r0 * (r0 + u1) + u1 * (K1 + u0)',
    'u0 * (r0 + u1) - r1 * (r0 + r1)',
    'r2 * (u0 - r1) + u0 * (r1 - r2)',
    'r2 - r1 * (u0 + u1) + r0 * (n + u0)',
    'r0 - r1 * (n - u0) - r2 + u0',
    '[r0 * (u0 - u1) - u2 + r2] * r1',
    '[(-r0) * (n - u0) + (-r2)] * (-u1)',
  ], 2, 'Să se efectueze', DIST)
}

/** p. 27, ex. 4 */
export function simplifyThenMultiply(rng: Rng): Made {
  return fromTemplates(rng, [
    'r0 - K0 + r2 : u1',
    'n . (R0 + R0) - R0',
    'K0 - n * (R0 + u0)',
    'r0 - n . (K0 + R1) - K1',
    'K2 - n . (R2 + r2)',
    'R0 * (u1 - n) - r2 + R0',
    '(-u0) * (-u1) + K2 - R2',
    'r0 - K0 + (-u2) : (-u1)',
  ], 2, 'Să se calculeze', 'Scoatem întâi factorii de sub radicali, apoi facem înmulțirile și împărțirile și, la sfârșit, adunăm termenii asemenea.')
}

/** p. 27, ex. 5; p. 28, ex. 14: two brackets multiplied */
export function bracketProducts(rng: Rng): Made {
  return fromTemplates(rng, [
    '(u0 + n) * (n - u0)',
    '(n + u0 + r1) * (u0 + u1)',
    'r0 * (R0 + r1) - r2',
    '(n + u0) * (r0 - n) + r0 + n',
    '(r0 + u1) * (R0 - R1)',
    '(R0 - R1) * (R0 + r1)',
    '(R0 - R1) * (u1 - R0)',
  ], 2, 'Efectuați', 'Înmulțim fiecare termen din prima paranteză cu fiecare termen din a doua, $(a + b)(c + d) = ac + ad + bc + bd$, apoi adunăm termenii asemenea.')
}

/** p. 27, ex. 6 and 7: products, quotients and whole powers */
export function powersMixed(rng: Rng): Made {
  return fromTemplates(rng, [
    'u0 - r0 + u2 : u1',
    'u2 : u0 * u1^-1 + u1 - n + r1',
    'r0 * r1 * u2^-1',
    'r2 * r1 : (K0)',
    'r2 : (-r1) - n * (u0 + n)',
    'u1 * n * R0 * 2^-3 : (r2) + r0',
    'r1 * 2^-2 * r2 : u0 - n * (u2 + n)',
    'r0 * r2 * 10^-2 * r1 + u1^0',
  ], 2, 'Să se efectueze', 'O putere cu exponent negativ este inversul puterii cu exponent pozitiv, $a^{-n} = \\frac{1}{a^n}$, deci înmulțirea cu $\\left(\\sqrt{a}\\right)^{-1}$ este o împărțire la $\\sqrt{a}$; orice număr nenul la puterea $0$ este $1$. Facem înmulțirile și împărțirile în ordine, de la stânga la dreapta.', (s) => s.res.every((t) => t.c[1] === 1))
}

/** p. 28, ex. 12: a sum divided by c√m */
export function sumDivided(rng: Rng): Made {
  return fromTemplates(rng, [
    '(R0 + R2) : (r0)',
    '(R2 - R0 + R0) : (r0)',
    '(R0 + R2 - R0) : (r0)',
    '(K2 - R0) : u0',
  ], 2, 'Efectuați', 'Scoatem factorii de sub radicali, adunăm ce se poate în paranteză, apoi împărțim fiecare termen la împărțitor: $(a + b) : c = a : c + b : c$.', (s) => s.res.every((t) => t.c[1] === 1))
}

/** p. 28, ex. 11: a = √p and b + c = √(pq) */
export function substitution(rng: Rng): Made {
  const [p, r] = shuffle(rng, [2, 3, 5, 7]).slice(0, 2), pq = p * r
  const a = `\\sqrt{${p}}`, bc = `\\sqrt{${pq}}`
  type S = { t: string; s: string; res: string; f: (A: number, B: number, C: number) => number }
  const E: (() => S)[] = [
    () => { const m = int(rng, 2, 5), n = int(rng, 2, 5); return { t: `${m}a + ${n}\\sqrt{${p}}a`, s: `${m}${a} + ${n}\\sqrt{${p}} \\cdot ${a} = ${m}${a} + ${n * p}`, res: `${m}${a} + ${n * p}`, f: (A) => m * A + n * Math.sqrt(p) * A } },
    () => { const n = int(rng, 2, 5); return { t: `a + ${n}b + ${n}c`, s: `a + ${n}(b + c) = ${a} + ${n}${bc}`, res: `${a} + ${n}${bc}`, f: (A: number, B: number, C: number) => A + n * B + n * C } },
    () => { const n = int(rng, 2, 5); return { t: `a\\sqrt{${r}} + ${n}b + ${n}c`, s: `${a} \\cdot \\sqrt{${r}} + ${n}(b + c) = ${bc} + ${n}${bc} = ${n + 1}${bc}`, res: `${n + 1}${bc}`, f: (A: number, B: number, C: number) => A * Math.sqrt(r) + n * B + n * C } },
    () => { const m = int(rng, 2, 5), n = int(rng, 2, 5), k = int(rng, 2, 4), l = int(rng, 1, 5); return { t: `${m}a + ${n}(${k}a - ${l})`, s: `${m}a + ${n * k}a - ${n * l} = ${m + n * k}a - ${n * l} = ${m + n * k}${a} - ${n * l}`, res: `${m + n * k}${a} - ${n * l}`, f: (A: number) => m * A + n * (k * A - l) } },
    () => { const n = int(rng, 1, 4); return { t: `${n === 1 ? '' : n}ab + ${n === 1 ? '' : n}ac`, s: `${n === 1 ? '' : n}a(b + c) = ${n === 1 ? '' : n}${a} \\cdot ${bc} = ${n === 1 ? '' : n}\\sqrt{${p * pq}} = ${n * p === 1 ? '' : n * p}\\sqrt{${r}}`, res: `${n * p}\\sqrt{${r}}`, f: (A: number, B: number, C: number) => n * A * B + n * A * C } },
    () => { const n = int(rng, 2, 5); return { t: `(${n}b + ${n}c) : a`, s: `${n}(b + c) : a = ${n}${bc} : ${a} = ${n}\\sqrt{${r}}`, res: `${n}\\sqrt{${r}}`, f: (A: number, B: number, C: number) => (n * B + n * C) / A } },
  ]
  const its = shuffle(rng, [...E]).slice(0, 3).map((f) => f())
  const b = 1.25, c = Math.sqrt(pq) - b
  return {
    text: `Știind că $a = ${a}$ și $b + c = ${bc}$, să se afle: ${items(its.map((x) => x.t))}.`,
    solution: lines('Unde apar $b$ și $c$ cu același coeficient, îl dăm factor comun ca să apară $b + c$; apoi înlocuim $a$ și $b + c$.', ...its.map((x, i) => `${L[i]}) $${x.s}$`)),
    verify: () => its.every((x) => close(x.f(Math.sqrt(p), b, c), evalSum(x.res))),
  }
}

/** p. 28, ex. 15: equations with roots */
export function rootEquations(rng: Rng): Made {
  type E = { t: string; s: string; x: number; xt: string; f: (x: number) => number }
  const kr = (k: number, m: number) => (m === 1 ? `${k}` : `${Math.abs(k) === 1 ? (k < 0 ? '-' : '') : k}\\sqrt{${m}}`)
  const shapes: (() => E)[] = [
    // x√m = k√(s²m)
    () => { const m = pick(rng, [2, 3, 5]), k = int(rng, 2, 5), A = bigRoot(rng, m), [s] = split(A); return { t: `x\\sqrt{${m}} = ${k}\\sqrt{${A}}`, s: `x\\sqrt{${m}} = ${k * s}\\sqrt{${m}} \\Rightarrow x = ${k * s}`, x: k * s, xt: `${k * s}`, f: (x) => x * Math.sqrt(m) - k * Math.sqrt(A) } },
    // −a·x√m = b√(mn)
    () => { const [m, n] = shuffle(rng, [2, 3, 5]).slice(0, 2), a = int(rng, 2, 4), c = int(rng, 2, 5), b = a * c; return { t: `-${a}x\\sqrt{${m}} = ${b}\\sqrt{${m * n}}`, s: `x = ${b}\\sqrt{${m * n}} : \\left(-${a}\\sqrt{${m}}\\right) = ${kr(-c, n)}`, x: -c * Math.sqrt(n), xt: kr(-c, n), f: (x) => -a * x * Math.sqrt(m) - b * Math.sqrt(m * n) } },
    // a·x = b√m
    () => { const m = pick(rng, [2, 3, 5, 6, 7]), a = int(rng, 2, 6), c = int(rng, 2, 5); return { t: `${a}x = ${a * c}\\sqrt{${m}}`, s: `x = ${a * c}\\sqrt{${m}} : ${a} = ${kr(c, m)}`, x: c * Math.sqrt(m), xt: kr(c, m), f: (x) => a * x - a * c * Math.sqrt(m) } },
    // x : (a√m) = −c√m
    () => { const m = pick(rng, [2, 3, 5, 6, 7]), a = int(rng, 2, 4), c = int(rng, 1, 4); return { t: `x : \\left(${a}\\sqrt{${m}}\\right) = ${kr(-c, m)}`, s: `x = ${kr(-c, m)} \\cdot ${a}\\sqrt{${m}} = ${-a * c * m}`, x: -a * c * m, xt: `${-a * c * m}`, f: (x) => x / (a * Math.sqrt(m)) + c * Math.sqrt(m) } },
    // a·x : √m = b√n
    () => { const [m, n] = shuffle(rng, [2, 3, 5, 6]).slice(0, 2), a = int(rng, 2, 3), [s, r] = split(m * n), c = int(rng, 1, 4), b = a * c; return { t: `${a}x : \\sqrt{${m}} = ${b}\\sqrt{${n}}`, s: `${a}x = ${b}\\sqrt{${n}} \\cdot \\sqrt{${m}} = ${kr(b * s, r)} \\Rightarrow x = ${kr(c * s, r)}`, x: c * s * Math.sqrt(r), xt: kr(c * s, r), f: (x) => (a * x) / Math.sqrt(m) - b * Math.sqrt(n) } },
    // (x + n) : √m = √m
    () => { const m = pick(rng, [2, 3, 5, 6, 7]), n = int(rng, 1, 9); return { t: `(x + ${n}) : \\sqrt{${m}} = \\sqrt{${m}}`, s: `x + ${n} = \\sqrt{${m}} \\cdot \\sqrt{${m}} = ${m} \\Rightarrow x = ${m - n}`, x: m - n, xt: `${m - n}`, f: (x) => (x + n) / Math.sqrt(m) - Math.sqrt(m) } },
    // a·x : (b√m) = c
    () => { for (;;) { const m = pick(rng, [2, 3, 5]), a = int(rng, 2, 6), b = int(rng, 2, 4), c = int(rng, 2, 12); if ((b * c) % a) continue; return { t: `${a}x : \\left(${b}\\sqrt{${m}}\\right) = ${c}`, s: `${a}x = ${c} \\cdot ${b}\\sqrt{${m}} = ${b * c}\\sqrt{${m}} \\Rightarrow x = ${kr((b * c) / a, m)}`, x: ((b * c) / a) * Math.sqrt(m), xt: kr((b * c) / a, m), f: (x) => (a * x) / (b * Math.sqrt(m)) - c } } },
    // (a·x + n)·√m = √m
    () => { for (;;) { const m = pick(rng, [2, 3, 5, 7]), a = int(rng, 2, 5), n = int(rng, 2, 11); if ((1 - n) % a) continue; return { t: `(${a}x + ${n}) \\cdot \\sqrt{${m}} = \\sqrt{${m}}`, s: `${a}x + ${n} = 1 \\Rightarrow ${a}x = ${1 - n} \\Rightarrow x = ${(1 - n) / a}`, x: (1 - n) / a, xt: `${(1 - n) / a}`, f: (x) => (a * x + n) * Math.sqrt(m) - Math.sqrt(m) } } },
    // a√(mn) : (b·x) = √n
    () => { for (;;) { const [m, n] = shuffle(rng, [2, 3, 5]).slice(0, 2), b = int(rng, 2, 5), c = int(rng, 1, 4), a = b * c; return { t: `${a}\\sqrt{${m * n}} : (${b}x) = \\sqrt{${n}}`, s: `${b}x = ${a}\\sqrt{${m * n}} : \\sqrt{${n}} = ${a}\\sqrt{${m}} \\Rightarrow x = ${kr(c, m)}`, x: c * Math.sqrt(m), xt: kr(c, m), f: (x) => (a * Math.sqrt(m * n)) / (b * x) - Math.sqrt(n) } } },
  ]
  const its = shuffle(rng, [...shapes]).slice(0, 3).map((f) => f())
  return {
    text: `Să se rezolve în $\\mathbb{R}$: ${items(its.map((x) => x.t))}.`,
    solution: lines(
      'Aflăm necunoscuta ca pe un factor sau un deîmpărțit necunoscut: un factor este produsul împărțit la celălalt factor, iar deîmpărțitul este câtul înmulțit cu împărțitorul.',
      ...its.map((x, i) => `${L[i]}) $${x.s}$, deci $S = \\left\\{${x.xt}\\right\\}$.`),
    ),
    verify: () => its.every((x) => Math.abs(x.f(x.x)) < 1e-9 && close(x.x, evalSum(x.xt))),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 28, ex. 9 and 13: long expressions with brackets */
export function nestedBrackets(rng: Rng): Made {
  return fromTemplates(rng, [
    'r0 . (r1 - K1) + r2',
    'r0 . (r1 + K1) - r2 . (r0 + K2)',
    '(r0 + n) * (K0 - n)',
    '(R0 + R0) * u0 - (h + t^2)^2',
    '(u0 - K0) : u0^-1',
    'u0 . {[n . (R1 - R0) - r0] : 2 + R1} - r2',
    'r1 - u0 . {[r1 . (u2 + u0) + R2] : 2 + u1}',
    '[u0 . (K0 + u1) + u2] : 2 - R2',
  ], 2, 'Calculați', 'Lucrăm din interior spre exterior: întâi parantezele rotunde, apoi cele drepte și acoladele; în fiecare paranteză facem întâi înmulțirile și împărțirile, apoi adunările și scăderile.', (s) => s.res.every((t) => t.c[1] <= 12))
}

/** p. 28, ex. 10: sums of fractions with products and quotients */
export function fractionSums(rng: Rng): Made {
  return fromTemplates(rng, [
    '<r0/n> + <u2 : u1/n>',
    '<u0 * u1/n> - <r2/n>',
    '<u2 : u1/n> - <K2 : u1/n> + <r0/n>',
    '<r0 * r1/n> * 3^-2 + <r2/n>',
    'd0 - <K2 : u1/2> + p . (u0 - 1)',
    '<u0 . (u1 + u0)/n> + <(u2 + R0) : u0/n> - <u1/2>',
  ], 2, 'Să se calculeze', 'Facem întâi înmulțirile și împărțirile din fiecare numărător, apoi aducem fracțiile la același numitor și adunăm termenii asemenea; numerele zecimale le scriem ca fracții.', (s) => s.res.every((t) => t.c[1] <= 60))
}

/** p. 29, ex. 16 */
export function longMixed(rng: Rng): Made {
  return fromTemplates(rng, [
    'R0 + r0 * u0 - K0 + (-r0)',
    'r0 - R0 + K0 - (R1 + u1) * u0',
    'n . R2 : u1 - d0 + d0',
    'K0 + r2 : u1 - n . R2 : (-r1)',
    'd0 + D0 - r2 : (-u1)',
    'r0 * r1 - R2 : u1 + n . R2',
    'u2 . (R0 - u2) + u0 - R0',
  ], 2, 'Calculați', 'Scoatem factorii de sub radicali, facem înmulțirile și împărțirile, apoi adunăm termenii asemenea; numerele zecimale le putem scrie ca fracții.')
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-real-mul-div', label: 'Înmulțirea și împărțirea numerelor reale; puteri', topic: 'Algebră',
    forms: {
      1: [productTerms, distributeWhole, radicandChain, rootPowers],
      2: [monomialTimesSum, simplifyThenMultiply, bracketProducts, powersMixed, sumDivided, substitution, rootEquations],
      3: [nestedBrackets, fractionSums, longMixed],
    },
  },
]
