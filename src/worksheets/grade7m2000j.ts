// Grade VII algebra after the workbook "Mate 2000+ Consolidare" (photographed by the user, 18 December 2026,
// pp. 46–47, ex. 39–50): the long sums of radicals with an outer root, `k√m·(√.. ± √.. ...) + ...`, and what is asked
// of them (a + b and a − b, linear combinations such as 3a − 2b, a product, a quotient). Levels by the stars of the
// book: the page is from the *** section (ex. 30–53) = level 3; the short versions (ex. 39 a), 40, 41) are level 2.
// The forms are appended to two existing kinds by `joins`: `vii-real-add-sub` (what is asked of a and b) and
// `vii-real-mul-div` (ex. 40, 41, 50). Ex. 42–45 and 47 are in grade7m2000d.ts and are not repeated.
// Mistakes in the book: none; the answers of ex. 39-50 (p. 169) were checked one by one against the numbers of the book. Note: ex. 41 asks for
// the product a · b (not a + b and a − b); here it is a product of two sums with two kinds of radicals. In ex. 50 the
// book asks for (a · b) : N, with a result like 9√6 (not a whole number); N is chosen here so that the division is exact.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { chain, close, L, lines, split } from './grade7puisor5'
import { int, pick, shuffle, type Rng } from './tex'

const show = (t: string) => `$$${t}$$`
const SQ = [2, 3, 5, 7]
const M5 = [2, 3, 5, 6, 7]

// ───────────────────────────── terms c√N and numbers as maps square-free N → coefficient ─────────────────────────────

/** a signed term c√N (N = 1: the whole number c) */
interface T { c: number; N: number }
const rootTex = (c: number, N: number) => (N === 1 ? String(c) : `${c === 1 ? '' : c}\\sqrt{${N}}`)
const termsTex = (ts: T[]) => ts.map((t, i) => (i === 0 ? (t.c < 0 ? '-' : '') : t.c < 0 ? ' - ' : ' + ') + rootTex(Math.abs(t.c), t.N)).join('')
const resTex = (c: number, N: number) => (c === 0 ? '0' : `${c < 0 ? '-' : ''}${rootTex(Math.abs(c), N)}`)
const simpT = (t: T): T => {
  const [s, r] = split(t.N)
  return { c: t.c * s, N: r }
}
const simplified = (ts: T[]) => ts.map(simpT)
const numT = (ts: T[]) => ts.reduce((s, t) => s + t.c * Math.sqrt(t.N), 0)
const par = (t: string) => `\\left(${t}\\right)`
const needsPar = (t: string) => t.startsWith('-') || /[+-]/.test(t.slice(1))

type Mp = Map<number, number>
const mpFrom = (ts: T[]): Mp => {
  const m: Mp = new Map()
  for (const t of simplified(ts)) m.set(t.N, (m.get(t.N) ?? 0) + t.c)
  return m
}
const mpScale = (m: Mp, k: number): Mp => new Map([...m].map(([N, c]) => [N, c * k]))
const mpSum = (ms: Mp[]): Mp => {
  const out: Mp = new Map()
  for (const m of ms) for (const [N, c] of m) out.set(N, (out.get(N) ?? 0) + c)
  return out
}
const mpComb = (parts: [number, Mp][]): Mp => mpSum(parts.map(([k, m]) => mpScale(m, k)))
const nz = (m: Mp) => [...m].filter(([, c]) => c !== 0)
const mpMul = (A: Mp, B: Mp): Mp => {
  const out: Mp = new Map()
  for (const [n1, c1] of nz(A)) for (const [n2, c2] of nz(B)) {
    const [s, r] = split(n1 * n2)
    out.set(r, (out.get(r) ?? 0) + c1 * c2 * s)
  }
  return out
}
/** the products written before the factors are taken out */
const mpMulRaw = (A: Mp, B: Mp): T[] => nz(A).flatMap(([n1, c1]) => nz(B).map(([n2, c2]) => ({ c: c1 * c2, N: n1 * n2 })))
const mpTex = (m: Mp) => {
  const ts = nz(m).sort((x, y) => x[0] - y[0]).map(([N, c]) => ({ c, N }))
  return ts.length ? termsTex(ts) : '0'
}
const mpNum = (m: Mp) => nz(m).reduce((s, [N, c]) => s + c * Math.sqrt(N), 0)

/** a retried draw: the template may fail its checks, the rng moves on */
function attempt<R>(fn: () => R | null): R {
  for (let i = 0; i < 3000; i++) {
    const r = fn()
    if (r) return r
  }
  throw new Error('no instance found')
}

// ───────────────────────────── sums of like roots ─────────────────────────────

/** `count` terms c√(s²m), c up to `mag`; the net coefficient (after taking s out) is not 0 and at most maxNet */
function singleTerms(rng: Rng, m: number, count: number, mag: [number, number], cap: number, maxNet = 30): T[] {
  const S: number[] = []
  for (let s = 2; s * s * m <= cap; s++) S.push(s)
  for (let tries = 0; tries < 6000; tries++) {
    const pool = shuffle(rng, [...S])
    const ts: T[] = []
    for (let i = 0; i < count; i++) {
      const s = pool[i % pool.length]
      ts.push({ c: int(rng, mag[0], mag[1]) * (i === 0 || rng() < 0.5 ? 1 : -1), N: s * s * m })
    }
    const net = ts.reduce((a, t) => a + t.c * Math.sqrt(t.N / m), 0)
    if (Math.round(net) !== 0 && Math.abs(net) <= maxNet) return ts
  }
  throw new Error('no terms')
}
/** terms of two kinds of roots (classes ms), both kinds present at least twice, every radicand different, both nets nonzero */
function mixedTerms(rng: Rng, ms: number[], count: number, mag: [number, number], cap: number, maxNet = 20): T[] {
  for (let tries = 0; tries < 8000; tries++) {
    const cls = shuffle(rng, [...ms, ...ms, ...Array.from({ length: count - ms.length * 2 }, () => pick(rng, ms))])
    const ts: T[] = []
    const used = new Set<number>()
    let ok = true
    for (const m of cls) {
      const S: number[] = []
      for (let s = 2; s * s * m <= cap; s++) S.push(s)
      const N = pick(rng, S) ** 2 * m
      if (used.has(N)) { ok = false; break }
      used.add(N)
      ts.push({ c: int(rng, mag[0], mag[1]) * (ts.length === 0 || rng() < 0.5 ? 1 : -1), N })
    }
    if (!ok) continue
    const mp = mpFrom(ts)
    if (ms.every((m) => (mp.get(m) ?? 0) !== 0 && Math.abs(mp.get(m) ?? 0) <= maxNet)) return ts
  }
  throw new Error('no mixed terms')
}

/** four terms of two kinds: one kind cancels completely (c1√(s1²m) − c2√(s2²m) with c1·s1 = c2·s2, as 2√162 − 9√8 in ex. 41), the other has a nonzero net */
function cancelTerms(rng: Rng, ms: number[], mag: [number, number], cap: number, maxNet = 30): T[] {
  for (let tries = 0; tries < 8000; tries++) {
    const [mc, mo] = shuffle(rng, [...ms])
    const ss = (m: number) => {
      const S: number[] = []
      for (let s = 1; s * s * m <= cap; s++) S.push(s)
      return S
    }
    const sg = rng() < 0.5 ? 1 : -1
    const [s1, s2] = [pick(rng, ss(mc)), pick(rng, ss(mc))]
    const [c1, c2] = [int(rng, mag[0], mag[1]), int(rng, mag[0], mag[1])]
    if (s1 === s2 || c1 * s1 !== c2 * s2) continue
    const [o1, o2] = [pick(rng, ss(mo)), pick(rng, ss(mo))]
    if (o1 === o2) continue
    const ts: T[] = [
      { c: sg * c1, N: s1 * s1 * mc }, { c: -sg * c2, N: s2 * s2 * mc },
      { c: int(rng, mag[0], mag[1]) * (rng() < 0.5 ? 1 : -1), N: o1 * o1 * mo }, { c: int(rng, mag[0], mag[1]) * (rng() < 0.5 ? 1 : -1), N: o2 * o2 * mo },
    ]
    const mp = mpFrom(ts)
    if ((mp.get(mc) ?? 0) !== 0 || (mp.get(mo) ?? 0) === 0 || Math.abs(mp.get(mo) ?? 0) > maxNet) continue
    return shuffle(rng, ts)
  }
  throw new Error('no cancelling terms')
}

// ───────────────────────────── numbers written as the book does ─────────────────────────────

/** one piece of a number: ±k√N·(inner) , ±k√N·√mul, or ±k√N (N = 1: the whole number k in front of the bracket) */
interface Part { s: 1 | -1; k: number; N: number; inner?: T[]; mul?: number }
const partBody = (p: Part) => {
  const head = rootTex(p.k, p.N)
  if (p.inner) return `${head}${par(termsTex(p.inner))}`
  if (p.mul) return `${head} \\cdot \\sqrt{${p.mul}}`
  return head
}
const partsTex = (ps: Part[]) => ps.map((p, i) => (i === 0 ? (p.s < 0 ? '-' : '') : p.s < 0 ? ' - ' : ' + ') + partBody(p)).join('')
const partNum = (p: Part) => p.s * p.k * Math.sqrt(p.N) * (p.inner ? numT(p.inner) : p.mul ? Math.sqrt(p.mul) : 1)
const partMp = (p: Part): Mp => {
  const outer = mpFrom([{ c: p.k, N: p.N }])
  if (p.inner) return mpMul(outer, mpFrom(p.inner))
  if (p.mul) return mpMul(outer, mpFrom([{ c: 1, N: p.mul }]))
  return outer
}
/** the steps of one piece, up to its value (with its sign when `signed`) */
function partChain(p: Part, signed: boolean): string {
  const sg = signed ? p.s : 1
  const pre = sg < 0 ? '-' : ''
  const outer = mpFrom([{ c: p.k, N: p.N }])
  const outerTex = mpTex(outer)
  const mp = mpScale(partMp(p), sg)
  const body = pre + partBody(p)
  if (p.inner) {
    const inner = mpFrom(p.inner)
    const raw = mpMulRaw(outer, inner).map((t) => ({ ...t, c: t.c * sg }))
    return chain(body, `${pre}${outerTex}${par(termsTex(simplified(p.inner)))}`, `${pre}${outerTex}${par(mpTex(inner))}`, termsTex(raw), mpTex(mp))
  }
  if (p.mul) {
    const raw = mpMulRaw(outer, mpFrom([{ c: 1, N: p.mul }])).map((t) => ({ ...t, c: t.c * sg }))
    return chain(body, `${pre}${outerTex} \\cdot ${mpTex(mpFrom([{ c: 1, N: p.mul }]))}`, termsTex(raw), mpTex(mp))
  }
  return chain(body, mpTex(mp))
}
/** results of pieces joined with their signs: a + (-3) becomes a - 3, a minus before a sum gets brackets */
function signedSum(items: [number, string][]): string {
  return items.map(([s, tex], i) => {
    const neg = tex.startsWith('-')
    const multi = /[+-]/.test(tex.slice(1))
    const mag = neg ? tex.slice(1) : tex
    if (s > 0) {
      if (i === 0) return tex
      if (multi && neg) return ` + ${par(tex)}`
      return neg ? ` - ${mag}` : ` + ${tex}`
    }
    if (multi) return `${i === 0 ? '-' : ' - '}${par(tex)}`
    return neg ? (i === 0 ? mag : ` + ${mag}`) : `${i === 0 ? '-' : ' - '}${mag}`
  }).join('')
}

interface Num { name: string; tex: string; lines: string[]; mp: Mp; n: number; res: string; ok: boolean }
const lhs = (name: string) => (name ? `${name} = ` : '')
function mkNum(name: string, parts: Part[]): Num {
  const mp = mpSum(parts.map((p) => mpScale(partMp(p), p.s)))
  const n = parts.reduce((s, p) => s + partNum(p), 0)
  const total = mpTex(mp)
  const ls = parts.length === 1
    ? [show(`${lhs(name)}${partChain(parts[0], true)}`)]
    : [...parts.map((p) => show(partChain(p, false))), show(`${lhs(name)}${signedSum(parts.map((p) => [p.s, mpTex(partMp(p))]))} = ${total}`)]
  return { name, tex: `${lhs(name)}${partsTex(parts)}`, lines: ls, mp, n, res: total, ok: close(n, mpNum(mp)) }
}
/** a sum of plain terms c√N (ex. 41) */
function mkSum(name: string, ts: T[]): Num {
  const mp = mpFrom(ts)
  const total = mpTex(mp)
  return { name, tex: `${name} = ${termsTex(ts)}`, lines: [show(`${name} = ${chain(termsTex(ts), termsTex(simplified(ts)), total)}`)], mp, n: numT(ts), res: total, ok: close(numT(ts), mpNum(mp)) }
}

// ───────────────────────────── combinations of two numbers ─────────────────────────────

type Cmb = [number, number]
/** 2a − 3b, b − a, a + b */
function lin(k1: number, k2: number, x: string, y: string): string {
  if (k1 < 0 && k2 > 0) return `${k2 === 1 ? '' : k2}${y} - ${k1 === -1 ? '' : -k1}${x}`
  return `${k1 === 1 ? '' : k1 === -1 ? '-' : k1}${x}${k2 < 0 ? ' - ' : ' + '}${Math.abs(k2) === 1 ? '' : Math.abs(k2)}${y}`
}
/** αa ± βb with the values in place */
function combTex(cs: number[], vs: string[]): string {
  return cs.map((k, i) => {
    const v = needsPar(vs[i]) ? par(vs[i]) : vs[i]
    return (i === 0 ? (k < 0 ? '-' : '') : k < 0 ? ' - ' : ' + ') + `${Math.abs(k) === 1 ? '' : `${Math.abs(k)} \\cdot `}${v}`
  }).join('')
}
function combos(A: Num, B: Num, cs: Cmb[], names?: string[]) {
  const res = cs.map(([k1, k2]) => mpComb([[k1, A.mp], [k2, B.mp]]))
  return {
    heads: cs.map(([k1, k2]) => lin(k1, k2, A.name, B.name)),
    lines: cs.map(([k1, k2], i) => {
      const shown = k1 < 0 && k2 > 0 ? combTex([k2, k1], [B.res, A.res]) : combTex([k1, k2], [A.res, B.res])
      return show(`${names ? `${names[i]} = ` : ''}${lin(k1, k2, A.name, B.name)} = ${shown} = ${mpTex(res[i])}`)
    }),
    ok: A.ok && B.ok && cs.every(([k1, k2], i) => close(k1 * A.n + k2 * B.n, mpNum(res[i]))),
    nonZero: res.every((m) => mpTex(m) !== '0'),
  }
}

const INTRO = 'Scoatem factorii de sub radicali ($\\sqrt{s^2 m} = s\\sqrt{m}$), reducem termenii asemenea din paranteze, apoi efectuăm înmulțirile: $\\sqrt{m} \\cdot \\sqrt{m} = m$, iar $\\sqrt{m} \\cdot \\sqrt{n} = \\sqrt{mn}$ (cu factorii scoși la sfârșit).'
const COMB = 'Cu rezultatele găsite, facem combinațiile cerute: adunăm sau scădem coeficienții termenilor asemenea.'
const twoOf = (rng: Rng, xs: number[]): [number, number] => {
  const [x, y] = shuffle(rng, [...xs])
  return [x, y]
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 46, ex. 39 a): a + b and a − b, each number a root times a sum of like roots plus a product of roots */
export function sumDiffShort(rng: Rng): Made {
  return attempt(() => {
    const [p, r] = twoOf(rng, SQ)
    const mk = (name: string, m: number) => {
      // as in the book (b = √2(...) − 3√3 · √12), the product part may be of another root than the bracket
      const n = rng() < 0.5 ? m : pick(rng, SQ)
      const u = int(rng, 2, Math.floor(Math.sqrt(300 / n)))
      return mkNum(name, [
        { s: 1, k: 1, N: m, inner: singleTerms(rng, m, 3, [1, 1], 600, 14) },
        { s: pick(rng, [1, 1, -1]), k: int(rng, 2, 3), N: n, mul: u * u * n },
      ])
    }
    const A = mk('a', p), B = mk('b', r)
    if (A.res === '0' || B.res === '0') return null
    const c = combos(A, B, [[1, 1], [1, -1]])
    if (!c.nonZero) return null
    return {
      text: `Calculați $${c.heads[0]}$ și $${c.heads[1]}$, unde $${A.tex}$ și $${B.tex}$.`,
      solution: lines(INTRO, ...A.lines, ...B.lines, COMB, ...c.lines),
      verify: () => c.ok,
    }
  })
}

/** p. 46, ex. 40: three calculations, a root in front of a bracket and a product or a single root after it */
export function bracketRoots(rng: Rng): Made {
  const shapeA = (): Num => attempt(() => {
    const t = pick(rng, SQ)
    const u = int(rng, 6, Math.floor(Math.sqrt(700 / t)))
    const N = mkNum('', [
      { s: 1, k: int(rng, 2, 4), N: int(rng, 2, 3) ** 2 * t, inner: singleTerms(rng, t, 3, [1, 1], 1500) },
      { s: pick(rng, [1, 1, -1]), k: int(rng, 2, 4), N: u * u * t, mul: t },
    ])
    return N.res !== '0' ? N : null
  })
  const shapeB = (): Num => attempt(() => {
    const [a, b] = twoOf(rng, SQ)
    const u = int(rng, 2, Math.floor(Math.sqrt(700 / (a * b))))
    const N = mkNum('', [
      { s: 1, k: int(rng, 2, 4), N: int(rng, 2, 3) ** 2 * a, inner: singleTerms(rng, b, 4, [1, 1], 2000, 20) },
      { s: -1, k: int(rng, 2, 6), N: u * u * a * b },
    ])
    return N.res !== '0' ? N : null
  })
  const shapeC = (): Num => attempt(() => {
    const [a, b] = twoOf(rng, SQ)
    const N = mkNum('', [
      { s: 1, k: int(rng, 2, 4), N: int(rng, 2, 4) ** 2 * a, inner: singleTerms(rng, a, 2, [1, 1], 1800, 30) },
      { s: pick(rng, [1, -1]), k: int(rng, 2, 4), N: int(rng, 2, 4) ** 2 * b, inner: singleTerms(rng, b, 2, [1, 1], 1800, 30) },
    ])
    return N.res !== '0' ? N : null
  })
  const its = [shapeA(), shapeB(), shapeC()]
  return {
    text: `Efectuați calculele: ${its.map((x, i) => `${L[i]}) $${x.tex}$`).join('; ')}.`,
    solution: lines(INTRO, ...its.map((x, i) => `${L[i]})\n\n${x.lines.join('\n\n')}`)),
    verify: () => its.every((x) => x.ok),
  }
}

/** p. 46, ex. 41: the product a · b of two sums with two kinds of roots */
export function productOfMixedSums(rng: Rng): Made {
  return attempt(() => {
    const ms = pick(rng, [[2, 3], [2, 5], [3, 5]])
    // sometimes one kind of roots cancels in a number (book ex. 41: b = 3√3, a = 20√3), then the product is simpler
    const draw = () => (rng() < 0.3 ? cancelTerms(rng, ms, [2, 9], 500) : mixedTerms(rng, ms, 4, [2, 9], 500, 30))
    const A = mkSum('a', draw())
    const B = mkSum('b', draw())
    const prod = mpMul(A.mp, B.mp)
    if (mpTex(prod) === '0') return null
    const raw = mpMulRaw(A.mp, B.mp)
    return {
      text: `Calculați produsul $a \\cdot b$, unde $${A.tex}$ și $${B.tex}$.`,
      solution: lines(
        'Scoatem factorii de sub radicali și reducem termenii asemenea, la $a$ și la $b$:',
        ...A.lines, ...B.lines,
        'Înmulțim fiecare termen al lui $a$ cu fiecare termen al lui $b$ ($\\sqrt{m} \\cdot \\sqrt{n} = \\sqrt{mn}$), apoi scoatem factorii și reducem termenii asemenea:',
        show(`a \\cdot b = ${par(A.res)} \\cdot ${par(B.res)} = ${termsTex(raw)} = ${mpTex(prod)}`),
      ),
      verify: () => A.ok && B.ok && close(A.n * B.n, mpNum(prod)),
    }
  })
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 46, ex. 39 b): a + b and a − b, an outer root times a longer sum of roots of another kind, the result of the kind √(pr) */
export function sumDiffLong(rng: Rng): Made {
  return attempt(() => {
    const [p, r] = twoOf(rng, SQ)
    const A = mkNum('a', [{ s: 1, k: 1, N: int(rng, 2, 3) ** 2 * p, inner: singleTerms(rng, r, 4, [1, 1], 600, 14) }])
    const B = mkNum('b', [{ s: 1, k: 1, N: int(rng, 2, 3) ** 2 * r, inner: singleTerms(rng, p, 4, [1, 1], 600, 14) }])
    const c = combos(A, B, [[1, 1], [1, -1]])
    if (!c.nonZero) return null
    return {
      text: `Calculați $${c.heads[0]}$ și $${c.heads[1]}$, unde $${A.tex}$ și $${B.tex}$.`,
      solution: lines(INTRO, ...A.lines, ...B.lines, COMB, ...c.lines),
      verify: () => c.ok,
    }
  })
}

/** p. 46-47, ex. 46: x = a − b and y = 3a − 2b (or a + b and a + 2b), an outer root (also negative, or √54) times six roots of two kinds */
export function twoClassCombos(rng: Rng): Made {
  return attempt(() => {
    const [m1, m2] = pick(rng, [[2, 3], [2, 5], [3, 5]])
    const t = m1 * m2
    const outer = (): Pick<Part, 'k' | 'N'> => (rng() < 0.7 ? { k: int(rng, 1, 3), N: t } : { k: 1, N: int(rng, 2, 3) ** 2 * t })
    const A = mkNum('a', [{ s: pick(rng, [1, 1, -1]), ...outer(), inner: mixedTerms(rng, [m1, m2], 6, [1, 1], 600, 12) }])
    const B = mkNum('b', [{ s: pick(rng, [1, 1, -1]), ...outer(), inner: mixedTerms(rng, [m1, m2], 6, [1, 1], 600, 12) }])
    const c = combos(A, B, pick<Cmb[]>(rng, [[[1, -1], [3, -2]], [[1, 1], [1, 2]]]), ['x', 'y'])
    if (!c.nonZero) return null
    return {
      text: `Calculați numerele $x = ${c.heads[0]}$ și $y = ${c.heads[1]}$, unde: $${A.tex}$; $${B.tex}$.`,
      solution: lines(INTRO, ...A.lines, ...B.lines, COMB, ...c.lines),
      verify: () => c.ok,
    }
  })
}

/** p. 47, ex. 48: two calculations; a whole number times a sum of like roots, combinations a + b, a − b, 4a + 3b, b − a, 2a − 3b */
export function wholeTimesSums(rng: Rng): Made {
  const SETS: Cmb[][] = [[[1, 1], [1, -1]], [[1, 1], [4, 3]], [[-1, 1], [2, -3]]]
  const chosen = shuffle(rng, [0, 1, 2]).slice(0, 2).sort()
  const its = chosen.map((ix) => attempt(() => {
    const m = pick(rng, M5)
    const A = mkNum('a', [{ s: 1, k: int(rng, 2, 4), N: 1, inner: singleTerms(rng, m, 3, [2, 6], 1500, 20) }])
    const B = mkNum('b', [{ s: 1, k: int(rng, 2, 5), N: 1, inner: singleTerms(rng, m, 4, [2, 6], 1500, 20) }])
    const c = combos(A, B, SETS[ix])
    return c.nonZero ? { A, B, c } : null
  }))
  return {
    text: its.map((x, i) => `${L[i]}) Calculați $${x.c.heads[0]}$ și $${x.c.heads[1]}$, unde $${x.A.tex}$ și $${x.B.tex}$.`).join(' '),
    solution: lines(INTRO, ...its.map((x, i) => `${L[i]})\n\n${[...x.A.lines, ...x.B.lines, ...x.c.lines].join('\n\n')}`)),
    verify: () => its.every((x) => x.c.ok),
  }
}

/** p. 47, ex. 49: two calculations; an outer root times a sum of like roots of another kind, combinations 3a + 2b, 3a − 4b, a + 2b, a + 4b */
export function outerTimesSums(rng: Rng): Made {
  const SETS: Cmb[][] = [[[1, 1], [3, 2]], [[1, 1], [3, -4]], [[1, 2], [1, 4]]]
  const chosen = shuffle(rng, [0, 1, 2]).slice(0, 2).sort()
  const its = chosen.map((ix) => attempt(() => {
    const [t, m] = twoOf(rng, M5)
    const outer = (): Pick<Part, 'k' | 'N'> => (rng() < 0.5 ? { k: int(rng, 2, 4), N: t } : { k: 1, N: int(rng, 2, 4) ** 2 * t })
    const A = mkNum('a', [{ s: pick(rng, [1, 1, -1]), ...outer(), inner: singleTerms(rng, m, int(rng, 3, 4), [2, 6], 700, 25) }])
    const B = mkNum('b', [{ s: pick(rng, [1, 1, -1]), ...outer(), inner: singleTerms(rng, m, int(rng, 3, 4), [2, 6], 700, 25) }])
    const c = combos(A, B, SETS[ix])
    return c.nonZero ? { A, B, c } : null
  }))
  return {
    text: its.map((x, i) => `${L[i]}) Calculați $${x.c.heads[0]}$ și $${x.c.heads[1]}$, unde $${x.A.tex}$ și $${x.B.tex}$.`).join(' '),
    solution: lines(INTRO, ...its.map((x, i) => `${L[i]})\n\n${[...x.A.lines, ...x.B.lines, ...x.c.lines].join('\n\n')}`)),
    verify: () => its.every((x) => x.c.ok),
  }
}

/** p. 47, ex. 50: (a · b) : N and a combination of a√m and b√n, with long sums under an outer √(mn) */
export function quotientOfProduct(rng: Rng): Made {
  return attempt(() => {
    const [i1, i2] = pick(rng, [[2, 3], [3, 2], [2, 5], [5, 2], [3, 5], [5, 3]])
    const t = i1 * i2
    const A = mkNum('a', [{ s: pick(rng, [1, 1, -1]), k: int(rng, 2, 4), N: t, inner: singleTerms(rng, i1, int(rng, 6, 7), [2, 5], 700, 12) }])
    const B = mkNum('b', [{ s: pick(rng, [1, 1, -1]), k: int(rng, 2, 4), N: t, inner: singleTerms(rng, i2, int(rng, 6, 7), [2, 5], 700, 12) }])
    // a = ca·√i2 and b = cb·√i1, so that a·b, a√i1 and b√i2 are all multiples of √t
    const ca = A.mp.get(i2) ?? 0, cb = B.mp.get(i1) ?? 0
    if (ca === 0 || cb === 0 || Math.abs(ca) > 150 || Math.abs(cb) > 150) return null
    const P = ca * cb
    const ds = Array.from({ length: 59 }, (_, i) => i + 2).filter((d) => Math.abs(P) % d === 0)
    if (!ds.length) return null
    const N = pick(rng, ds)
    const [al, be] = pick(rng, [[1, -3], [2, 4], [2, -5], [3, -2], [1, 2], [3, 4]])
    const val = al * ca + be * cb
    if (val === 0) return null
    const expr = `${al === 1 ? '' : al}a\\sqrt{${i1}} ${be < 0 ? '-' : '+'} ${Math.abs(be)}b\\sqrt{${i2}}`
    return {
      text: `Calculați $(a \\cdot b) : ${N}$ și $${expr}$, unde: $${A.tex}$; $${B.tex}$.`,
      solution: lines(
        INTRO, ...A.lines, ...B.lines,
        show(`a \\cdot b = ${par(A.res)} \\cdot ${par(B.res)} = ${resTex(P, t)}`),
        show(`(a \\cdot b) : ${N} = ${par(resTex(P, t))} : ${N} = ${resTex(P / N, t)}`),
        show(`a\\sqrt{${i1}} = ${par(A.res)} \\cdot \\sqrt{${i1}} = ${resTex(ca, t)}, \\quad b\\sqrt{${i2}} = ${par(B.res)} \\cdot \\sqrt{${i2}} = ${resTex(cb, t)}`),
        show(`${expr} = ${combTex([al, be], [resTex(ca, t), resTex(cb, t)])} = ${resTex(val, t)}`),
      ),
      verify: () => A.ok && B.ok && close((A.n * B.n) / N, (P / N) * Math.sqrt(t)) && close(al * A.n * Math.sqrt(i1) + be * B.n * Math.sqrt(i2), val * Math.sqrt(t)),
    }
  })
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-j-addsub', label: 'Mate 2000+: sume de radicali cu rădăcină în față (a + b, a − b, combinații)', topic: 'Algebră', joins: 'vii-real-add-sub',
    forms: {
      1: [],
      2: [sumDiffShort],
      3: [sumDiffLong, twoClassCombos, wholeTimesSums, outerTimesSums],
    },
  },
  {
    id: 'vii-m2000-j-muldiv', label: 'Mate 2000+: calcule cu radicali în fața parantezei, produs, cât', topic: 'Algebră', joins: 'vii-real-mul-div',
    forms: {
      1: [],
      2: [bracketRoots, productOfMixedSums],
      3: [quotientOfProduct],
    },
  },
]
