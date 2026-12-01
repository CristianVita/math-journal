// Integer expressions with + − · : and brackets, worked out step by step the way the book does it: the innermost
// brackets first, and inside a bracket the products and quotients before the sums. Used by the grade VI forms of
// part II of Mate 2000+ (grade6book13.ts and the following ones). Every quotient must be exact: the forms build the
// expressions so (see `exactDiv`), and `ok` checks it.

export type Op = '+' | '-' | '*' | ':'
export type Node =
  | { k: 'n'; v: number }
  | { k: 'op'; op: Op; a: Node; b: Node }
  /** brackets: 1 round, 2 square, 3 curly */
  | { k: 'br'; t: 1 | 2 | 3; e: Node }
  /** a power with a natural exponent */
  | { k: 'pow'; a: Node; e: number }

export const n = (v: number): Node => ({ k: 'n', v })
const op = (o: Op) => (a: Node | number, b: Node | number): Node => ({ k: 'op', op: o, a: typeof a === 'number' ? n(a) : a, b: typeof b === 'number' ? n(b) : b })
export const add = op('+'), sub = op('-'), mul = op('*'), dv = op(':')
export const br = (e: Node, t: 1 | 2 | 3 = 1): Node => ({ k: 'br', t, e })
export const pw = (a: Node | number, e: number): Node => ({ k: 'pow', a: typeof a === 'number' ? n(a) : a, e })
/** a + b + c … or a · b · c … from left to right */
export const chain = (o: Op, ...xs: (Node | number)[]): Node => xs.slice(1).reduce<Node>((s, x) => op(o)(s, x), typeof xs[0] === 'number' ? n(xs[0]) : xs[0])

export function value(e: Node): number {
  switch (e.k) {
    case 'n': return e.v
    case 'br': return value(e.e)
    case 'pow': return value(e.a) ** e.e
    case 'op': {
      const a = value(e.a), b = value(e.b)
      return e.op === '+' ? a + b : e.op === '-' ? a - b : e.op === '*' ? a * b : a / b
    }
  }
}
/** Every quotient is exact and no divisor is 0. */
export function ok(e: Node): boolean {
  switch (e.k) {
    case 'n': return Number.isInteger(e.v)
    case 'br': return ok(e.e)
    case 'pow': return ok(e.a)
    case 'op': {
      if (!ok(e.a) || !ok(e.b)) return false
      if (e.op !== ':') return true
      const b = value(e.b)
      return b !== 0 && Number.isInteger(value(e.a) / b)
    }
  }
}

const OPEN = ['', '(', '[', '\\{'], CLOSE = ['', ')', ']', '\\}']
const SYM: Record<Op, string> = { '+': '+', '-': '-', '*': '\\cdot', ':': ':' }
/** A negative number written after an operator, or as a factor, goes in parentheses. */
export function tex(e: Node, first = true): string {
  switch (e.k) {
    case 'n': return e.v < 0 && !first ? `(${e.v})` : String(e.v)
    case 'br': return `${OPEN[e.t]}${tex(e.e, true)}${CLOSE[e.t]}`
    case 'pow': {
      const base = e.a.k === 'n' && e.a.v < 0 ? `(${e.a.v})` : tex(e.a, first)
      return `${base}^{${e.e}}`
    }
    case 'op': {
      // a product or quotient whose first factor is negative keeps it in parentheses only after an operator
      // a sum inside a product, or after a minus, keeps the parentheses its value needs
      const low = (x: Node) => x.k === 'op' && (x.op === '+' || x.op === '-')
      const hi = e.op === '*' || e.op === ':'
      const left = hi && low(e.a) ? `(${tex(e.a, true)})` : tex(e.a, first)
      const right = (hi || e.op === '-') && low(e.b) ? `(${tex(e.b, true)})` : hi && e.b.k === 'op' ? `(${tex(e.b, true)})` : tex(e.b, false)
      return `${left} ${SYM[e.op]} ${right}`
    }
  }
}

/** The deepest brackets (with no bracket inside) become their values; returns null when there is none. */
function innermost(e: Node): Node | null {
  const has = (x: Node): boolean => x.k === 'br' || (x.k === 'op' && (has(x.a) || has(x.b))) || (x.k === 'pow' && has(x.a))
  if (!has(e)) return null
  const go = (x: Node): Node => {
    if (x.k === 'br') return has(x.e) ? { ...x, e: go(x.e) } : n(value(x.e))
    if (x.k === 'op') return { ...x, a: go(x.a), b: go(x.b) }
    if (x.k === 'pow') return { ...x, a: go(x.a) }
    return x
  }
  return go(e)
}
/** Powers, then products and quotients, become their values; null when there is nothing of the second order. */
function secondOrder(e: Node): Node | null {
  let done = false
  const go = (x: Node): Node => {
    if (x.k === 'pow') { done = true; return n(value(x)) }
    if (x.k === 'op' && (x.op === '*' || x.op === ':')) { done = true; return n(value(x)) }
    if (x.k === 'op') return { ...x, a: go(x.a), b: go(x.b) }
    return x
  }
  const out = go(e)
  return done ? out : null
}

/** The equalities from the expression to its value: brackets from the inside, then · and :, then + and −. */
export function work(e: Node): string {
  const out = [tex(e)]
  let cur: Node = e
  for (;;) {
    const next = innermost(cur)
    if (!next) break
    cur = next
    out.push(tex(cur))
  }
  if (cur.k !== 'n') {
    const s = secondOrder(cur)
    if (s && s.k !== 'n') out.push(tex(s))
    out.push(String(value(cur)))
  }
  return out.filter((s, i) => s !== out[i - 1]).join(' = ')
}
