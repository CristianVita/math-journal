// Equations in the notebook whose terms are dragged across the equals sign (asked for by the user on 3 December 2026):
// "7x + 3 = 0", drag +3 to the right: "7x = −3"; "5x = 9", drag 5 to the right: "x = 9/5" with a fraction bar;
// "x² = 9", drag the exponent to the right: "x = ±√9" (asked for on 3 December 2026).
// Powers (x^2 or x²), brackets (3(x + 1)) and fractions anywhere ((x + 3)/4, 3/(x + 1)) are read too.
// Nothing is computed: the student does the arithmetic and writes the result by editing the line.

/** A factor: a number, a letter or a bracket, with an optional exponent. */
export type Factor =
  | { kind: 'num'; n: string; exp?: string }
  | { kind: 'var'; v: string; exp?: string }
  | { kind: 'group'; terms: Term[]; exp?: string }
  /** a root: √2, √x, √(x + 1); `n` = its order when not 2 (³√8) */
  | { kind: 'root'; terms: Term[]; exp?: string; n?: string }
/** A term: a sign (`pm` = ±), a product of factors and an optional denominator (also a product). */
export interface Term { neg: boolean; pm?: boolean; factors: Factor[]; den: Factor[] | null }
/** A side of the equation: the sum of its terms. */
export type Side = Term[]
/** `r` empty: an expression with no equals sign (√6, 2x + 1), drawn the same, with nothing to drag */
export interface Equation { l: Side; r: Side }

/**
 * What is dragged: a whole term, a number multiplying a term alone on its side (j = −1: its minus sign), a factor
 * of the denominator of a term alone on its side, or the exponent of a power alone on its side (j = the factor).
 */
export interface Part { side: 'l' | 'r'; kind: 'term' | 'fac' | 'den' | 'exp'; i: number; j: number }

// ---------- reading ----------

const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹'

function normalize(text: string) {
  return text
    .replace(/(?:sqrt|rad)\s*(?=[(0-9a-z])/gi, '√').replace(/∛/g, '√[3]').replace(/∜/g, '√[4]')
    // ³√8: the order of a root, written small before it
    .replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)√/g, (_, m: string) => '√[' + [...m].map((c) => SUPS.indexOf(c)).join('') + ']')
    .replace(/[−–]/g, '-').replace(/[·×*]/g, '*').replace(/[:÷]/g, '/').replace(/\s+/g, '').replace(/\./g, ',')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => '^' + [...m].map((c) => SUPS.indexOf(c)).join(''))
}

class Reader {
  i = 0
  constructor(readonly s: string) {}
  get c() { return this.s[this.i] }
}

/** The equation in a line of text ("7x + 3 = 0", "3(x + 1) = x²", "(x + 3)/4 = x/2"), or null if it is not one. */
export function parseEquation(text: string): Equation | null {
  const halves = normalize(text).split('=')
  if (halves.length === 1) {
    const l = parseSide(halves[0])
    return l ? { l, r: [] } : null
  }
  if (halves.length !== 2) return null
  const l = parseSide(halves[0]), r = parseSide(halves[1])
  return l && r ? { l, r } : null
}

function parseSide(s: string): Side | null {
  if (!s) return null
  const p = new Reader(s)
  const terms = readSum(p)
  return terms && p.i === s.length ? terms : null
}

function readSum(p: Reader): Term[] | null {
  const terms: Term[] = []
  do {
    let neg = false, pm = false
    while (p.c === '+' || p.c === '-' || p.c === '±') {
      if (p.c === '-') neg = !neg
      if (p.c === '±') pm = true
      p.i++
    }
    const t = readTerm(p, neg)
    if (!t) return null
    terms.push(pm ? { ...t, neg: false, pm } : t)
  } while (p.c === '+' || p.c === '-' || p.c === '±')
  return terms
}

function readTerm(p: Reader, neg: boolean): Term | null {
  const factors = readProduct(p)
  if (!factors) return null
  let den: Factor[] | null = null
  while (p.c === '/') {
    p.i++
    const f = readFactor(p)
    if (!f) return null
    den = [...(den ?? []), ...unwrap(f)]
    // what is written after the denominator belongs to the numerator ("3/4x" is 3x/4)
    while (p.c && /[a-zA-Z(√]/.test(p.c)) {
      const g = readFactor(p)
      if (!g) return null
      factors.push(g)
    }
  }
  return { neg, factors, den }
}

function readProduct(p: Reader): Factor[] | null {
  const first = readFactor(p)
  if (!first) return null
  const out = [first]
  for (;;) {
    if (p.c === '*') p.i++
    else if (!p.c || !/[a-zA-Z(√]/.test(p.c)) break
    const f = readFactor(p)
    if (!f) return null
    out.push(f)
  }
  return out
}

function readFactor(p: Reader): Factor | null {
  let f: Factor
  const num = /^\d+(?:,\d+)?/.exec(p.s.slice(p.i))
  if (num) {
    f = { kind: 'num', n: num[0] }
    p.i += num[0].length
  } else if (p.c && /[a-zA-Z]/.test(p.c)) {
    f = { kind: 'var', v: p.c }
    p.i++
  } else if (p.c === '√') {
    p.i++
    const order = /^\[(\d+)\]/.exec(p.s.slice(p.i))
    if (order) p.i += order[0].length
    const inner = readFactor(p)
    if (!inner) return null
    // √(x + 1) holds the bracket's terms; √2 and √x a single term
    f = { kind: 'root', terms: inner.kind === 'group' && !inner.exp ? inner.terms : [{ neg: false, factors: [inner], den: null }] }
    if (order && order[1] !== '2') f.n = order[1]
    return f
  } else if (p.c === '(') {
    p.i++
    const terms = readSum(p)
    if (!terms || (p.c as string) !== ')') return null
    p.i++
    f = { kind: 'group', terms }
  } else return null
  // the exponent 1/2 (or 0,5) is the square root: x^(1/2) = √x, (x + 1)^0,5 = √(x + 1)
  const half = /^\^(?:\(1\/2\)|\(0,5\)|0,5)/.exec(p.s.slice(p.i))
  if (half) {
    p.i += half[0].length
    return { kind: 'root', terms: f.kind === 'group' && !f.exp ? f.terms : [{ neg: false, factors: [f], den: null }] }
  }
  if (p.c === '^') {
    const e = /^\^\(?(\d+)\)?/.exec(p.s.slice(p.i))
    if (!e) return null
    p.i += e[0].length
    f = { ...f, exp: e[1] }
  }
  return f
}

/** A bracket holding a plain product, as a denominator: its factors ("/(2x)" is over 2·x). */
const unwrap = (f: Factor): Factor[] =>
  f.kind === 'group' && !f.exp && f.terms.length === 1 && !f.terms[0].neg && !f.terms[0].den ? f.terms[0].factors : [f]

// ---------- writing it back, for editing ----------

const supText = (e: string) => [...e].map((d) => SUPS[+d]).join('')
const factorText = (f: Factor): string => {
  if (f.kind === 'root') {
    const t = f.terms[0]
    const simple = f.terms.length === 1 && !t.neg && !t.den && t.factors.length === 1 && t.factors[0].kind !== 'group' && t.factors[0].kind !== 'root' && !t.factors[0].exp
    return (f.n ? supText(f.n) : '') + '√' + (simple ? factorText(t.factors[0]) : `(${sumText(f.terms)})`)
  }
  return (f.kind === 'num' ? f.n : f.kind === 'var' ? f.v : `(${sumText(f.terms)})`) + (f.exp ? supText(f.exp) : '')
}
// Without a dot, the exponent in x²·√2 would be read as the order of the root.
const needsDot = (fs: Factor[], k: number) =>
  k > 0 && (fs[k].kind === 'num' || (fs[k].kind === 'root' && !!fs[k - 1].exp))

const productText = (fs: Factor[]) => fs.map((f, k) => (needsDot(fs, k) ? '·' : '') + factorText(f)).join('')
const termText = (t: Term) => productText(t.factors) + (t.den ? '/' + (t.den.length === 1 ? factorText(t.den[0]) : `(${productText(t.den)})`) : '')
const sumText = (terms: Term[]): string =>
  terms.map((t, i) => (i === 0 ? (t.pm ? '±' : t.neg ? '−' : '') : t.pm ? ' ± ' : t.neg ? ' − ' : ' + ') + termText(t)).join('')

/** The equation as a line of text, which `parseEquation` reads back. */
export const equationText = (e: Equation) => (e.r.length ? `${sumText(e.l)} = ${sumText(e.r)}` : sumText(e.l))

// ---------- moving ----------

const NUM = (n: string): Factor => ({ kind: 'num', n })
const ZERO: Term = { neg: false, factors: [NUM('0')], den: null }
const isZero = (s: Side) => s.length === 1 && !s[0].den && s[0].factors.length === 1 && s[0].factors[0].kind === 'num' && /^0(,0*)?$/.test(s[0].factors[0].n)
const plainNum = (f?: Factor): f is Extract<Factor, { kind: 'num' }> => f?.kind === 'num' && !f.exp
/** A factor without the unknown, that may divide the other side: a number, or a root of numbers. */
const isConst = (f?: Factor): boolean => !!f && (plainNum(f) || (f.kind === 'root' && f.terms.every((t) => !hasUnknown(t))))
const hasUnknown = (t: Term): boolean => [...t.factors, ...(t.den ?? [])].some((f) => !isConst(f))
/** A negative number as a factor: (−5). */
const negNum = (n: string): Factor => ({ kind: 'group', terms: [{ neg: true, factors: [NUM(n)], den: null }] })

/** What really goes across: a factor by itself only when its term is alone on its side (else the whole term). */
export function resolvePart(e: Equation, part: Part): Part {
  const s = e[part.side], t = s[part.i]
  if (!t || part.kind === 'term') return part
  const whole: Part = { ...part, kind: 'term', j: 0 }
  if (s.length !== 1) return whole
  // the exponent of a power alone on its side: x² = 9, (x + 1)³ = 8; not 2x² = 8, nor −x² = 4
  if (part.kind === 'exp') return !t.neg && !t.pm && !t.den && t.factors.length === 1 && t.factors[part.j]?.exp ? part : whole
  if (part.kind === 'den') return t.den?.[part.j] ? part : whole
  // a number dividing the unknown: not a lone number, which goes across as a term
  const ok = hasUnknown(t) && (part.j === -1 ? t.neg : isConst(t.factors[part.j]))
  return ok ? part : whole
}

const divide = (side: Side, d: Factor[]): Side => (side.length === 1
  ? [{ ...side[0], den: [...(side[0].den ?? []), ...d] }]
  : [{ neg: false, factors: [{ kind: 'group', terms: side }], den: d }])
const multiply = (side: Side, m: Factor[]): Side => (side.length === 1
  ? [{ ...side[0], factors: [...side[0].factors, ...m] }]
  : [{ neg: false, factors: [{ kind: 'group', terms: side }, ...m], den: null }])

/**
 * The equation after `part` went to the other side: a term changes its sign, a number multiplying the unknown divides
 * the other side, a denominator multiplies it. A message when it cannot be done.
 */
export function moveAcross(e: Equation, part: Part): Equation | string {
  const p = resolvePart(e, part)
  const other = p.side === 'l' ? 'r' : 'l'
  const from = [...e[p.side]], to = [...e[other]]
  const t = from[p.i]
  if (!t) return 'Termenul nu mai este în ecuație.'
  let next: Side
  if (p.kind === 'term') {
    from.splice(p.i, 1)
    if (!from.length) from.push(ZERO)
    const moved = { ...t, neg: !t.neg }
    next = isZero(to) ? [moved] : [...to, moved]
  } else if (p.kind === 'fac' && p.j === -1) {
    // the minus sign alone: the other side times (−1), as −(…), which the student then takes apart
    from[0] = { ...t, neg: false }
    next = to.length === 1 ? [{ ...to[0], neg: !to[0].neg }] : [{ neg: true, factors: [{ kind: 'group', terms: to }], den: null }]
  } else if (p.kind === 'fac') {
    const f = t.factors[p.j]
    if (p.j >= 0 && plainNum(f) && /^0(,0*)?$/.test(f.n)) return 'Nu se poate împărți la 0.'
    // the minus sign goes with the number
    const d: Factor = !t.neg ? f : plainNum(f) ? negNum(f.n) : { kind: 'group', terms: [{ neg: true, factors: [f], den: null }] }
    if (plainNum(d) && d.n === '1') return 'Coeficientul este 1: nu mai are ce să treacă dincolo.'
    const left = t.factors.filter((_, k) => k !== p.j)
    from[0] = { ...t, neg: false, factors: left.length ? left : [NUM('1')] }
    next = divide(to, [d])
  } else if (p.kind === 'exp') {
    // the exponent: the other side under a root of the same order, ± for an even order
    const f = t.factors[p.j], n = f.exp!
    if (n === '0') return 'Puterea 0 nu se poate scoate cu un radical.'
    const { exp: _, ...base } = f
    from[0] = { ...t, factors: [base as Factor] }
    if (n === '1') return 'Exponentul este 1: nu mai are ce să treacă dincolo.'
    const root: Factor = n === '2' ? { kind: 'root', terms: to } : { kind: 'root', terms: to, n }
    next = [{ neg: false, ...(+n % 2 === 0 ? { pm: true } : {}), factors: [root], den: null }]
  } else {
    const m = t.den![p.j]
    const den = t.den!.filter((_, k) => k !== p.j)
    from[0] = { ...t, den: den.length ? den : null }
    next = multiply(to, [m])
  }
  return p.side === 'l' ? { l: bare(from), r: bare(next) } : { l: bare(next), r: bare(from) }
}

/** A side that is only a bracket loses it: "(x + 1) = 6/3" is "x + 1 = 6/3". */
function bare(side: Side): Side {
  const t = side[0], f = t?.factors[0]
  // −(x − 2) keeps its bracket: taking it away is the student's work
  if (side.length !== 1 || t.neg || t.den || t.factors.length !== 1 || f.kind !== 'group' || f.exp) return side
  return f.terms
}

/** What the student carries while dragging: as written, then with the opposite operation once over the equals sign. */
export function carried(e: Equation, part: Part, across: boolean): string {
  const p = resolvePart(e, part), t = e[p.side][p.i]
  if (!t) return ''
  if (p.kind === 'term') return (t.pm ? '±' : (t.neg !== across) ? '−' : '+') + termText(t)
  if (p.kind === 'exp') {
    const n = t.factors[p.j].exp!
    return !across ? supText(n) : (+n % 2 === 0 ? '±' : '') + (n === '2' ? '' : supText(n)) + '√'
  }
  if (p.kind === 'den') return (across ? '· ' : '') + factorText(t.den![p.j])
  const f = t.factors[p.j]
  if (p.j === -1) return across ? '· (−1)' : '−'
  const n = factorText(f)
  if (!across) return (t.neg ? '−' : '') + n
  return ': ' + (t.neg ? `(−${n})` : n)
}

// ---------- splitting a fraction ----------

/** The sum over the fraction bar of a term, when the term is such a fraction: (a + b)/d or −(a − b)/d. */
function sumOver(t: Term | undefined): Term[] | null {
  const f = t?.factors[0]
  return t && t.den && !t.pm && t.factors.length === 1 && f?.kind === 'group' && !f.exp && f.terms.length > 1 ? f.terms : null
}

/** The fraction of a term written as a sum of fractions with the same denominator: (x + 3)/4 → x/4 + 3/4. */
export function splitFraction(e: Equation, at: Part): Equation | null {
  const side = e[at.side], t = side[at.i], top = sumOver(t)
  if (!top) return null
  // a minus before the fraction changes every sign
  const parts: Term[] = top.map((u) => ({ ...u, neg: !u.pm && u.neg !== t.neg, den: [...(u.den ?? []), ...t.den!] }))
  const next = [...side.slice(0, at.i), ...parts, ...side.slice(at.i + 1)]
  return { ...e, [at.side]: next }
}

/** The denominator of the fraction of a term, as written. */
export const denText = (e: Equation, at: Part) => {
  const den = e[at.side][at.i]?.den
  return den ? productText(den) : ''
}

/**
 * The fraction to split when something taken from over its bar is let go under it (asked for on 24 December 2026).
 * Both points from the top left corner of the equation.
 */
export function splitAt(e: Equation, layout: EqLayout, size: number, from: number[], to: number[]): Part | null {
  for (const p of layout.pieces) {
    if (p.kind !== 'bar' || !p.of || !sumOver(e[p.of.side][p.of.i])) continue
    if (from[0] >= p.x1 - 2 && from[0] <= p.x2 + 2 && from[1] < p.y && to[1] > p.y + size * 0.15 && to[0] >= p.x1 - size && to[0] <= p.x2 + size) return p.of
  }
  return null
}

// ---------- drawing ----------

/** A piece of the drawn equation: text at a baseline (`small` = an exponent), or a fraction bar. From the top left. */
export type Piece =
  | { kind: 'text'; x: number; y: number; w: number; text: string; small?: boolean; part?: Part }
  /** `of`: the term of a side that this is the main bar of */
  | { kind: 'bar'; x1: number; x2: number; y: number; of?: Part }
  /** the sign of a square root, a broken line ending over what is under it; `part` = what drags with it */
  | { kind: 'radical'; points: number[][]; part?: Part }

export interface EqLayout { w: number; h: number; pieces: Piece[]; /** the middle of the equals sign */ eqX: number }

type Measure = (text: string) => number
type Item = { text: string; part?: Part; gap?: number; sup?: boolean } | { frac: [Item[], Item[]]; of?: Part } | { root: Item[]; part?: Part; n?: string }
interface Built { w: number; up: number; down: number; pieces: Piece[] }

const MINUS = '−'
/** An exponent's size, against the line's. */
export const SUP_SCALE = 0.62

/** The equation laid out in lines of text, exponents and fraction bars, at this font size. */
export function layoutEquation(e: Equation, size: number, measure: Measure): EqLayout {
  const gap = size * 0.28
  const factorItems = (f: Factor, part: Part | undefined, bare: boolean, expPart?: Part): Item[] => {
    const exp: Item[] = f.exp ? [{ text: f.exp, sup: true, part: expPart ?? part }] : []
    if (f.kind === 'num') return [{ text: f.n, part }, ...exp]
    if (f.kind === 'var') return [{ text: f.v, part }, ...exp]
    if (f.kind === 'root') return [{ root: sumItems(f.terms, () => part), part, n: f.n }, ...exp]
    const inner = sumItems(f.terms, () => part)
    // a bracket alone over or under a fraction bar needs no brackets
    return bare && !f.exp ? inner : [{ text: '(', part }, ...inner, { text: ')', part }, ...exp]
  }
  const productItems = (fs: Factor[], partOf: (k: number) => Part | undefined, inFraction: boolean, expOf?: (k: number) => Part | undefined): Item[] =>
    fs.flatMap((f, k) => [
      ...(needsDot(fs, k) ? [{ text: '·', gap: gap * 0.5, part: partOf(k) }] : []),
      ...factorItems(f, partOf(k), inFraction && fs.length === 1, expOf?.(k)),
    ])
  /** The terms of a sum; `whole(i)` is what a term drags, `own` the parts of its numbers and denominator, if any. */
  function sumItems(terms: Term[], whole: (i: number) => Part | undefined, own?: (i: number, kind: 'fac' | 'den' | 'exp', j: number) => Part): Item[] {
    return terms.flatMap((t, i) => {
      const part = whole(i)
      const fac = (k: number) => (own && isConst(t.factors[k]) ? own(i, 'fac', k) : part)
      const sign: Item[] = i > 0 ? [{ text: t.pm ? '±' : t.neg ? MINUS : '+', part, gap }] : []
      const num = productItems(t.factors, fac, !!t.den, (k) => (own && t.factors[k].exp ? own(i, 'exp', k) : undefined))
      let lead: Item[] = []
      if (i === 0 && t.pm) lead = [{ text: '±', part }]
      else if (i === 0 && t.neg) {
        const first = num[0]
        // "−5" is one piece: the number and its sign go across together
        if (plainNum(t.factors[0]) && first && 'text' in first) num[0] = { ...first, text: MINUS + first.text }
        else lead = [{ text: MINUS, part: own ? own(i, 'fac', -1) : part }]
      }
      if (!t.den) return [...sign, ...lead, ...num]
      const den = productItems(t.den, (k) => (own ? own(i, 'den', k) : part), true)
      return [...sign, ...lead, { frac: [num, den], of: own ? part : undefined }]
    })
  }
  const side = (s: Side, name: 'l' | 'r') => build(sumItems(s, (i) => ({ side: name, kind: 'term', i, j: 0 }), (i, kind, j) => ({ side: name, kind, i, j })), size, measure)
  // an expression alone: no equals sign and no parts, so nothing can be dragged
  if (!e.r.length) {
    const only = build(sumItems(e.l, () => undefined), size, measure)
    const up = Math.max(only.up, size * 0.95), down = Math.max(only.down, size * 0.3)
    return { w: only.w, h: up + down, pieces: shift(only.pieces, 0, up), eqX: only.w }
  }
  const left = side(e.l, 'l')
  const eq = build([{ text: '=', gap: size * 0.4 }], size, measure)
  const right = side(e.r, 'r')
  const up = Math.max(left.up, right.up, size * 0.95), down = Math.max(left.down, right.down, size * 0.3)
  const pieces: Piece[] = []
  let x = 0
  for (const b of [left, eq, right]) {
    pieces.push(...shift(b.pieces, x, up))
    x += b.w
  }
  return { w: x, h: up + down, pieces, eqX: left.w + eq.w / 2 }
}

function shift(pieces: Piece[], dx: number, dy: number): Piece[] {
  return pieces.map((p) => (p.kind === 'text' ? { ...p, x: p.x + dx, y: p.y + dy }
    : p.kind === 'radical' ? { ...p, points: p.points.map(([x, y]) => [x + dx, y + dy]) }
    : { ...p, x1: p.x1 + dx, x2: p.x2 + dx, y: p.y + dy }))
}

/** A row of items, with its baseline at y = 0. */
function build(items: Item[], size: number, measure: Measure): Built {
  const pieces: Piece[] = []
  let x = 0, up = size * 0.75, down = size * 0.25
  for (const it of items) {
    if ('frac' in it) {
      const num = build(it.frac[0], size, measure), den = build(it.frac[1], size, measure)
      const pad = size * 0.15, w = Math.max(num.w, den.w) + 2 * pad
      // the bar on the axis of the line, a little above the baseline
      const bar = -size * 0.3
      const numBase = bar - size * 0.2 - (num.down - size * 0.25)
      const denBase = bar + size * 0.18 + den.up
      pieces.push(...shift(num.pieces, x + (w - num.w) / 2, numBase))
      pieces.push({ kind: 'bar', x1: x + pad * 0.4, x2: x + w - pad * 0.4, y: bar, of: it.of })
      pieces.push(...shift(den.pieces, x + (w - den.w) / 2, denBase))
      up = Math.max(up, -(numBase - num.up))
      down = Math.max(down, denBase + den.down)
      x += w
      continue
    }
    if ('root' in it) {
      const inner = build(it.root, size, measure)
      // the order of the root, small over the start of the tick, which moves right to make room for it
      if (it.n) {
        const w = measure(it.n) * SUP_SCALE
        pieces.push({ kind: 'text', x, y: -size * 0.45, w, text: it.n, small: true, part: it.part })
        x += Math.max(0, w - size * 0.1)
      }
      // the tick, down to the baseline, up over the top of what is under it, and along it
      const top = -inner.up - size * 0.08, lead = size * 0.5, pad = size * 0.08
      const points = [[x + size * 0.02, -size * 0.3], [x + size * 0.12, -size * 0.36], [x + size * 0.26, size * 0.08], [x + lead - size * 0.06, top], [x + lead + inner.w + pad, top]]
      pieces.push({ kind: 'radical', points, part: it.part })
      pieces.push(...shift(inner.pieces, x + lead, 0))
      up = Math.max(up, -top + size * 0.08)
      down = Math.max(down, inner.down, size * 0.12)
      x += lead + inner.w + pad + size * 0.12
      continue
    }
    if (it.sup) {
      const w = measure(it.text) * SUP_SCALE
      pieces.push({ kind: 'text', x: x + size * 0.03, y: -size * 0.42, w, text: it.text, small: true, part: it.part })
      up = Math.max(up, size * 0.95)
      x += w + size * 0.06
      continue
    }
    const g = it.gap ?? 0
    const w = measure(it.text)
    pieces.push({ kind: 'text', x: x + g, y: 0, w, text: it.text, part: it.part })
    x += w + 2 * g
  }
  return { w: x, up, down, pieces }
}

const samePart = (a: Part, b: Part) => a.side === b.side && a.kind === b.kind && a.i === b.i && a.j === b.j

/** The part drawn at (x, y), from the top left corner of the equation, if any. */
export function partAt(layout: EqLayout, size: number, x: number, y: number): { part: Part; text: string } | null {
  // exponents first: they sit within reach of what they raise
  const small = (p: Piece) => p.kind === 'text' && !!p.small
  for (const p of [...layout.pieces.filter(small), ...layout.pieces.filter((q) => !small(q))]) {
    if (p.kind === 'radical' && p.part) {
      // the sign itself: its first part, before what is under it
      const [a, , , d] = p.points
      if (x >= a[0] - 2 && x <= d[0] + 2 && y >= d[1] - 2 && y <= p.points[2][1] + 2) return { part: p.part, text: '√' }
    }
    if (p.kind !== 'text' || !p.part) continue
    const pad = p.small ? size * 0.06 : size * 0.12
    if (p.small ? x >= p.x - pad && x <= p.x + p.w + pad && y >= p.y - size * 0.5 && y <= p.y + size * 0.1 : x >= p.x - pad && x <= p.x + p.w + pad && y >= p.y - size * 0.8 && y <= p.y + size * 0.3) return { part: p.part, text: p.text }
  }
  return null
}

/** The pieces that move with a part: a whole term with everything in it, or one factor. */
export function partPieces(layout: EqLayout, part: Part): Piece[] {
  return layout.pieces.filter((p) => (p.kind === 'text' || p.kind === 'radical') && p.part
    && (part.kind === 'term' ? p.part.side === part.side && p.part.i === part.i : samePart(p.part, part)))
}
