// Grade VII algebra after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Algebra\2 Multimea numerelor reale (p. 14-38)`): lesson 2.11, the equation x² = a
// (pp. 36–37). One new kind, `vii-square-equation`. Levels by the stars: ex. 1–5 have *, ex. 6–14 have ** and the
// page has no ***, so the longest ** (ex. 10–14) go to level 3. Left out: ex. 12 and 13 as printed (a length "3/4
// times larger" and an area 0,6(2)); the rectangles keep their idea with simpler numbers. Each form names its exercise.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { int, pick, shuffle, type Rng } from './tex'
import { q, qAdd, qDec, qMul, qTex, qVal, type Q } from './ratUtil'
import { L, close, lines, polyTex, split, type Poly } from './grade7puisor5'

const finite = (d: number) => { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1 }
/** a rational as the book writes it: a short decimal, else a fraction */
const num = (x: Q) => (finite(x[1]) && qDec(x).length <= 9 ? qDec(x) : qTex(x))
/** √x for a rational x > 0, factors taken out, no root in the denominator */
function rootQ(x: Q): Poly {
  const [s, r] = split(x[0] * x[1])
  return [{ c: q(s, x[1]), m: r }]
}
const polyVal = (p: Poly) => p.reduce((s, t) => s + qVal(t.c) * Math.sqrt(t.m), 0)
/** a number written as a rational or as c√m, for the text */
const rTex = (p: Poly) => (p[0].m === 1 ? num(p[0].c) : polyTex(p))
const kx = (k: number) => (k === 1 ? '' : k === -1 ? '-' : `${k}`)
const sgn = (k: number) => (k < 0 ? ` - ${-k}` : ` + ${k}`)

type Set = 'Q' | 'R' | 'Z'
type Sol = { text: string; vals: number[] }
/** the end of a solution, from x² = y */
function solveSq(y: Q, set: Set): Sol {
  const yt = num(y)
  if (y[0] < 0) return { text: `$x^2 = ${yt}$; pătratul unui număr real nu poate fi negativ, deci $S = \\emptyset$.`, vals: [] }
  if (y[0] === 0) return { text: '$x^2 = 0 \\Rightarrow x = 0$, deci $S = \\{0\\}$.', vals: [0] }
  const r = rootQ(y), v = polyVal(r), rt = rTex(r), rational = r[0].m === 1
  const head = `$x^2 = ${yt} \\Rightarrow x = \\pm\\sqrt{${yt}}${`\\sqrt{${yt}}` === rt ? '' : ` = \\pm ${rt}`}$`
  if (!rational && set !== 'R') return { text: `${head}; $\\sqrt{${yt}}$ nu este număr rațional, deci $S = \\emptyset$.`, vals: [] }
  if (set === 'Z' && r[0].c[1] !== 1) return { text: `${head}; soluțiile nu sunt numere întregi, deci $S = \\emptyset$.`, vals: [] }
  return { text: `${head}, deci $S = \\left\\{-${rt}; ${rt}\\right\\}$.`, vals: [-v, v] }
}
const setTex = (s: Set) => `\\mathbb{${s}}`

/** an equation in x², its steps down to x² = y, and its value at a given x² (for verify) */
type Eq = { t: string; pre: string; y: Q; g: (Y: number) => number }
function fromEqs(rng: Rng, eqs: (() => Eq | null)[], count: number, set: Set, verb: string, intro: string): Made {
  const its: (Eq & Sol)[] = []
  const order = shuffle(rng, eqs.map((_, i) => i))
  for (let i = 0; its.length < count; i++) {
    const e = eqs[order[i % order.length]]()
    if (e && !its.some((x) => x.t === e.t)) its.push({ ...e, ...solveSq(e.y, set) })
  }
  return {
    text: `${verb}: ${its.map((x, i) => `${L[i]}) $${x.t}$`).join('; ')}.`,
    solution: lines(intro, ...its.map((x, i) => `${L[i]}) ${x.pre ? `$${x.pre}$; ` : ''}${x.text}`)),
    verify: () => its.every((x) => Math.abs(x.g(qVal(x.y))) < 1e-9 && x.vals.every((v) => Math.abs(x.g(v * v)) < 1e-9)),
  }
}
const SQ = 'Ecuația $x^2 = a$ are soluțiile $x = \\pm\\sqrt{a}$ dacă $a > 0$, soluția $x = 0$ dacă $a = 0$ și nicio soluție reală dacă $a < 0$. Aducem întâi ecuația la această formă.'

/** a square rational: 3,5² = 12,25, (3/2)² */
function sqQ(rng: Rng): Q {
  return pick(rng, [() => q(int(rng, 2, 20) ** 2), () => q(int(rng, 11, 40) ** 2, 100), () => q(int(rng, 1, 9) ** 2, int(rng, 2, 5) ** 2)])()
}

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 36, ex. 1: in Q */
export function basicRational(rng: Rng): Made {
  return fromEqs(rng, [
    () => { const y = sqQ(rng); return { t: `x^2 = ${num(y)}`, pre: '', y, g: (Y) => Y - qVal(y) } },
    () => { const s = int(rng, 2, 12), k = int(rng, 2, 9), n = s * s; return n % k ? null : { t: `\\frac{x^2}{${k}} = ${n / k}`, pre: `x^2 = ${n / k} \\cdot ${k}`, y: q(n), g: (Y) => Y / k - n / k } },
    () => { const s = int(rng, 2, 12), k = int(rng, 2, 6); return { t: `${k}x^2 = ${k * s * s}`, pre: `x^2 = ${k * s * s} : ${k}`, y: q(s * s), g: (Y) => k * Y - k * s * s } },
    () => { const k = int(rng, 2, 9), c = int(rng, 2, 9) * k; return Number.isInteger(Math.sqrt(k * c)) ? { t: `x^2 : ${k} = ${c}`, pre: `x^2 = ${c} \\cdot ${k}`, y: q(k * c), g: (Y) => Y / k - c } : null },
  ], 3, 'Q', 'Să se afle $x \\in \\mathbb{Q}$ știind că', SQ)
}

/** p. 36, ex. 2 and 5: in R */
export function basicReal(rng: Rng): Made {
  const y0 = (): Q => pick(rng, [() => sqQ(rng), () => q(pick(rng, [2, 3, 5, 6, 7, 8, 12, 18, 20, 24, 27, 32, 45, 50, 72])), () => q(-int(rng, 1, 9))])()
  return fromEqs(rng, [
    () => { const y = y0(); return { t: `x^2 = ${num(y)}`, pre: '', y, g: (Y) => Y - qVal(y) } },
    () => { const y = y0(), b = q(int(rng, 1, 9)), c = qAdd(y, b); return { t: `x^2 + ${num(b)} = ${num(c)}`, pre: `x^2 = ${num(c)} - ${num(b)}`, y, g: (Y) => Y + qVal(b) - qVal(c) } },
    () => { const y = y0(), b = int(rng, 1, 9), c = qAdd(q(b), qMul(y, q(-1))); return { t: `${b} - x^2 = ${num(c)}`, pre: `x^2 = ${b} - ${c[0] < 0 ? `\\left(${num(c)}\\right)` : num(c)}`, y, g: (Y) => b - Y - qVal(c) } },
    () => {
      const a = int(rng, 2, 4), y = pick(rng, [q(int(rng, 1, 6) ** 2, a * a), q(-int(rng, 1, 5), a), q(int(rng, 2, 7), a)]), b = int(rng, 2, 9), c = qAdd(q(b), qMul(y, q(-a)))
      if (c[1] !== 1) return null
      return { t: `${b} - ${a}x^2 = ${num(c)}`, pre: `${a}x^2 = ${b} - ${c[0] < 0 ? `\\left(${num(c)}\\right)` : num(c)} = ${num(qMul(y, q(a)))}`, y, g: (Y) => b - a * Y - qVal(c) }
    },
  ], 4, 'R', 'Aflați $x \\in \\mathbb{R}$ dacă', SQ)
}

/** p. 36, ex. 3 and 4: the perimeter of a square from its area */
export function squarePerimeter(rng: Rng): Made {
  const units = ['cm', 'mm', 'm', 'dm']
  type It = { t: string; s: string; side: Q; P: Q }
  const mk = (): It => {
    const side = pick(rng, [() => q(int(rng, 101, 160)), () => q(int(rng, 2, 9)), () => q(int(rng, 11, 99), 10), () => q(int(rng, 11, 99), 100), () => q(int(rng, 1, 7), int(rng, 2, 5))])()
    const A = qMul(side, side), P = qMul(side, q(4)), u = pick(rng, units)
    return { t: `$${num(A)}$ ${u}$^2$`, s: `$\\ell^2 = ${num(A)} \\Rightarrow \\ell = \\sqrt{${num(A)}} = ${num(side)}$ ${u} (o lungime este pozitivă), deci $P = 4 \\cdot ${num(side)} = ${num(P)}$ ${u}.`, side, P }
  }
  const its: It[] = []
  while (its.length < 3) { const x = mk(); if (!its.some((y) => y.t === x.t)) its.push(x) }
  return {
    text: `Să se afle perimetrul pătratului care are aria egală cu: ${its.map((x, i) => `${L[i]}) ${x.t}`).join('; ')}.`,
    solution: lines('Aria pătratului cu latura $\\ell$ este $\\ell^2$, iar perimetrul $4\\ell$.', ...its.map((x, i) => `${L[i]}) ${x.s}`)),
    verify: () => its.every((x) => close(qVal(x.P), 4 * Math.sqrt(qVal(x.side) ** 2))),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 36, ex. 6 a): the length k times the width */
export function rectangleRatio(rng: Rng): Made {
  const k = pick(rng, [2, 3, 4, 5]), w = pick(rng, [() => q(int(rng, 2, 15)), () => q(int(rng, 11, 49), 10)])()
  const len = qMul(w, q(k)), A = qMul(len, w), P = qMul(qAdd(len, w), q(2)), u = pick(rng, ['cm', 'm', 'dm'])
  const word = ['', '', 'de două ori', 'de trei ori', 'de patru ori', 'de cinci ori'][k]
  return {
    text: `Să se afle perimetrul dreptunghiului care are aria egală cu $${num(A)}$ ${u}$^2$ și lungimea ${word} mai mare decât lățimea.`,
    solution: lines(
      `Dacă lățimea este $\\ell$, lungimea este $${k}\\ell$, iar aria $${k}\\ell \\cdot \\ell = ${k}\\ell^2$.`,
      `$${k}\\ell^2 = ${num(A)} \\Rightarrow \\ell^2 = ${num(qMul(w, w))} \\Rightarrow \\ell = ${num(w)}$ ${u} (o lungime este pozitivă), iar lungimea este $${num(len)}$ ${u}.`,
      `$P = 2\\left(${num(len)} + ${num(w)}\\right) = ${num(P)}$ ${u}.`,
    ),
    verify: () => close(qVal(len) * qVal(w), qVal(A)) && close(qVal(P), 2 * (qVal(len) + qVal(w))),
  }
}

/** p. 36, ex. 7 d)–i); p. 37, ex. 8: equations that come down to x² = a */
export function reduceToSquare(rng: Rng): Made {
  const y0 = (): Q => pick(rng, [() => q(int(rng, 1, 9) ** 2), () => q(int(rng, 2, 30)), () => q(int(rng, 1, 7) ** 2, int(rng, 2, 3) ** 2), () => q(-int(rng, 1, 6))])()
  const set = pick(rng, ['Q', 'R'] as const)
  return fromEqs(rng, [
    // 4x² − 9 = 0
    () => { const p = int(rng, 1, 9), r = int(rng, 2, 5); if (p % r === 0) return null; return { t: `${r * r}x^2 - ${p * p} = 0`, pre: `${r * r}x^2 = ${p * p}`, y: q(p * p, r * r), g: (Y) => r * r * Y - p * p } },
    // 16x²/3 = 27
    () => {
      const a = int(rng, 2, 16), b = int(rng, 2, 5), y = y0(), c = qMul(y, q(a, b))
      if (c[1] !== 1 || y[0] < 0 || a % b === 0) return null
      return { t: `\\frac{${a}x^2}{${b}} = ${c[0]}`, pre: `${a}x^2 = ${c[0] * b}`, y, g: (Y) => (a * Y) / b - c[0] }
    },
    // a x² + b = c
    () => { const a = int(rng, 2, 6), b = int(rng, 1, 9), y = y0(), c = qAdd(qMul(y, q(a)), q(b)); return c[1] !== 1 ? null : { t: `${a}x^2 + ${b} = ${num(c)}`, pre: `${a}x^2 = ${num(qAdd(c, q(-b)))}`, y, g: (Y) => a * Y + b - qVal(c) } },
    // a(x² − b) − c = x² + d
    () => {
      const a = int(rng, 2, 5), b = int(rng, 1, 4), c = int(rng, 1, 6), y = y0()
      const d = qAdd(qMul(y, q(a - 1)), q(-a * b - c))
      if (d[1] !== 1 || d[0] === 0) return null
      return { t: `${a}\\left(x^2 - ${b}\\right) - ${c} = x^2${sgn(d[0])}`, pre: `${a}x^2 - ${a * b} - ${c} = x^2${sgn(d[0])} \\Rightarrow ${kx(a - 1)}x^2 = ${a * b + c + d[0]}`, y, g: (Y) => a * (Y - b) - c - Y - d[0] }
    },
    // b + a(x² + c) = d
    () => { const a = int(rng, 2, 4), b = int(rng, 1, 5), c = int(rng, 1, 3), y = y0(), d = qAdd(qMul(qAdd(y, q(c)), q(a)), q(b)); return d[1] !== 1 ? null : { t: `${b} + ${a}\\left(x^2 + ${c}\\right) = ${d[0]}`, pre: `${b} + ${a}x^2 + ${a * c} = ${d[0]} \\Rightarrow ${a}x^2 = ${d[0] - b - a * c}`, y, g: (Y) => b + a * (Y + c) - d[0] } },
    // b − a(x² + c) = d − x²
    () => {
      const a = int(rng, 2, 4), b = int(rng, 1, 9), c = int(rng, 1, 3), y = y0()
      const d = qAdd(q(b - a * c), qMul(y, q(1 - a)))
      if (d[1] !== 1) return null
      return { t: `${b} - ${a}\\left(x^2 + ${c}\\right) = ${d[0]} - x^2`, pre: `${b} - ${a}x^2 - ${a * c} = ${d[0]} - x^2 \\Rightarrow ${kx(1 - a)}x^2 = ${d[0] - b + a * c}`, y, g: (Y) => b - a * (Y + c) - d[0] + Y }
    },
    // x²/a + (x² + c)/b = d
    () => {
      const [a, b] = shuffle(rng, [2, 3, 4, 5]).slice(0, 2), c = int(rng, 1, 5), y = y0()
      const d = qAdd(qMul(y, q(a + b, a * b)), q(c, b))
      if (d[1] !== 1) return null
      return { t: `\\frac{x^2}{${a}} + \\frac{x^2 + ${c}}{${b}} = ${d[0]}`, pre: `${b}x^2 + ${a}\\left(x^2 + ${c}\\right) = ${a * b * d[0]} \\Rightarrow ${a + b}x^2 = ${a * b * d[0] - a * c}`, y, g: (Y) => Y / a + (Y + c) / b - d[0] }
    },
  ], 3, set, `Rezolvați în $${setTex(set)}$`, SQ)
}

/** p. 37, ex. 9: a proportion with x in both fractions */
export function proportionSquare(rng: Rng): Made {
  type It = { t: string; s: string; vals: number[]; f: (x: number) => number }
  const frac = (): It | null => {
    const [b, bw] = pick(rng, [[q(9, 20), '0{,}45'], [q(1, 4), '0{,}25'], [q(1, 2), '0{,}5'], [q(1, 5), '0{,}2'], [q(5, 4), '1{,}25'], [q(3, 4), '0{,}75']] as [Q, string][])
    const a = int(rng, 2, 5), x = pick(rng, [q(int(rng, 1, 12)), q(int(rng, 1, 9), 10), q(int(rng, 1, 5), 2)])
    const c = qMul(qMul(x, x), qMul(q(a), q(b[1], b[0])))
    if (c[1] !== 1 || c[0] > 2000) return null
    const y = qMul(x, x), v = qVal(x)
    return {
      t: `\\frac{${a}x}{${bw}} = \\frac{${c[0]}}{x}`,
      s: `$${a}x \\cdot x = ${bw} \\cdot ${c[0]} \\Rightarrow ${a}x^2 = ${num(qMul(b, q(c[0])))} \\Rightarrow x^2 = ${num(y)} \\Rightarrow x = \\pm ${num(x)}$, deci $S = \\left\\{-${num(x)}; ${num(x)}\\right\\}$.`,
      vals: [-v, v], f: (t) => (a * t) / qVal(b) - c[0] / t,
    }
  }
  const root = (): It => {
    const s = int(rng, 3, 15), N = s ** 4
    return {
      t: `\\frac{x}{\\sqrt{${N}}} = \\frac{1}{x}`,
      s: `$\\sqrt{${N}} = ${s * s}$, deci $x^2 = ${s * s} \\Rightarrow x = \\pm ${s}$ și $S = \\left\\{-${s}; ${s}\\right\\}$.`,
      vals: [-s, s], f: (t) => t / Math.sqrt(N) - 1 / t,
    }
  }
  const its: It[] = []
  const want = shuffle(rng, [frac, frac, root])
  for (const f of want) for (;;) { const x = f(); if (x && !its.some((y) => y.t === x.t)) { its.push(x); break } }
  return {
    text: `Să se rezolve în $\\mathbb{Q}$ $(x \\neq 0)$: ${its.map((x, i) => `${L[i]}) $${x.t}$`).join('; ')}.`,
    solution: lines('Într-o proporție produsul mezilor este egal cu produsul extremilor; obținem o ecuație de forma $x^2 = a$.', ...its.map((x, i) => `${L[i]}) ${x.s}`)),
    verify: () => its.every((x) => x.vals.every((v) => Math.abs(x.f(v)) < 1e-9)),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 37, ex. 10 and 11: (bx + c)² = n² */
export function shiftedSquare(rng: Rng): Made {
  type It = { t: string; s: string; vals: number[]; f: (x: number) => number }
  const lin = (b: number, c: number) => `${kx(b)}x${sgn(c)}`
  const shapes: (() => It | null)[] = [
    // (bx + c)² = n²
    () => {
      const b = pick(rng, [1, 2, 3, -3]), c = pick(rng, [-5, -2, -1, 1, 2, 3, 5]), n = int(rng, 2, 13)
      const u = b < 0 ? `${c} - ${-b === 1 ? '' : -b}x` : lin(b, c)
      const xs = [n, -n].map((v) => q(v - c, b)).sort((x, y) => qVal(x) - qVal(y))
      return {
        t: `\\left(${u}\\right)^2 = ${n * n}`,
        s: `$${u} = ${n}$ sau $${u} = -${n}$, deci $S = \\left\\{${xs.map(num).join('; ')}\\right\\}$.`,
        vals: xs.map(qVal), f: (x) => (b * x + c) ** 2 - n * n,
      }
    },
    // a(bx + c)² − d = e
    () => {
      const a = int(rng, 2, 3), b = pick(rng, [1, 2]), c = int(rng, 1, 3), n = int(rng, 2, 9), d = int(rng, 1, 9), e = a * n * n - d
      const u = lin(b, c), xs = [-n, n].map((v) => q(v - c, b))
      return {
        t: `${a}\\left(${u}\\right)^2 - ${d} = ${e}`,
        s: `$${a}\\left(${u}\\right)^2 = ${e + d} \\Rightarrow \\left(${u}\\right)^2 = ${n * n}$, deci $${u} = \\pm ${n}$ și $S = \\left\\{${xs.map(num).join('; ')}\\right\\}$.`,
        vals: xs.map(qVal), f: (x) => a * (b * x + c) ** 2 - d - e,
      }
    },
    // (x − c)/a = b/(x − c)
    () => {
      // b = a·t², so that a·b = (a·t)² is a square
      const c = int(rng, 1, 9), a = int(rng, 2, 9), t = int(rng, 1, 5), b = a * t * t
      const s = a * t, xs = [c + s, c - s]
      if (b > 300) return null
      return {
        t: `\\frac{x - ${c}}{${a}} = \\frac{${b}}{x - ${c}}`,
        s: `$\\left(x - ${c}\\right)^2 = ${a} \\cdot ${b} = ${a * b} \\Rightarrow x - ${c} = \\pm ${s}$, deci $S = \\left\\{${xs[1]}; ${xs[0]}\\right\\}$.`,
        vals: xs, f: (x) => (x - c) / a - b / (x - c),
      }
    },
    // (x + √m)/a = b/(x + √m)
    () => {
      const m = pick(rng, [2, 3, 5]), a = int(rng, 2, 6), b = int(rng, 1, 6), P = a * b, [s, r] = split(P)
      if (r !== m) return null
      const xs: Poly[] = [[{ c: q(s - 1), m }], [{ c: q(-s - 1), m }]]
      return {
        t: `\\frac{x + \\sqrt{${m}}}{${a}} = \\frac{${b}}{x + \\sqrt{${m}}}`,
        s: `$\\left(x + \\sqrt{${m}}\\right)^2 = ${P} \\Rightarrow x + \\sqrt{${m}} = \\pm ${kx(s)}\\sqrt{${m}}$, deci $S = \\left\\{${xs.map((p) => polyTex(p)).join('; ')}\\right\\}$.`,
        vals: xs.map(polyVal), f: (x) => (x + Math.sqrt(m)) / a - b / (x + Math.sqrt(m)),
      }
    },
  ]
  const its: It[] = []
  const order = shuffle(rng, shapes.map((_, i) => i))
  for (let i = 0; its.length < 2; i++) {
    const x = shapes[order[i % order.length]]()
    if (x && !its.some((y) => y.t === x.t)) its.push(x)
  }
  return {
    text: `Rezolvați în $\\mathbb{R}$: ${its.map((x, i) => `${L[i]}) $${x.t}$`).join('; ')}.`,
    solution: lines('Notăm paranteza cu $u$: din $u^2 = n^2$ rezultă $u = n$ sau $u = -n$; la o proporție, produsul mezilor este egal cu produsul extremilor.', ...its.map((x, i) => `${L[i]}) ${x.s}`)),
    verify: () => its.every((x) => x.vals.length === 2 && x.vals.every((v) => Math.abs(x.f(v)) < 1e-9)),
  }
}

/** p. 37, ex. 14: whole solutions */
export function wholeSolutions(rng: Rng): Made {
  type It = { t: string; s: string; vals: number[]; f: (x: number) => number }
  const plain = (): It => {
    const sq = rng() < 0.7, n = sq ? int(rng, 11, 99) ** 2 : int(rng, 11, 99) ** 2 + int(rng, 1, 20)
    const r = Math.sqrt(n)
    return {
      t: `x^2 = ${n}`,
      s: sq ? `$x = \\pm\\sqrt{${n}} = \\pm ${r}$, deci $S = \\{-${r}; ${r}\\}$.` : `$${Math.floor(r)}^2 = ${Math.floor(r) ** 2} < ${n} < ${Math.ceil(r) ** 2} = ${Math.ceil(r)}^2$, deci $${n}$ nu este pătrat perfect și $S = \\emptyset$.`,
      vals: sq ? [-r, r] : [], f: (x) => x * x - n,
    }
  }
  const prod = (): It => {
    const a = int(rng, 2, 9), r = int(rng, 11, 99), N = r * r
    return {
      t: `x\\left(x + ${a}\\right) = ${a}x + ${N}`,
      s: `$x^2 + ${a}x = ${a}x + ${N} \\Rightarrow x^2 = ${N} \\Rightarrow x = \\pm ${r}$, deci $S = \\{-${r}; ${r}\\}$.`,
      vals: [-r, r], f: (x) => x * (x + a) - a * x - N,
    }
  }
  const its = [plain(), prod()]
  return {
    text: `Să se afle soluțiile întregi ale ecuațiilor: ${its.map((x, i) => `${L[i]}) $${x.t}$`).join('; ')}.`,
    solution: lines('O soluție întreagă a ecuației $x^2 = n$ există doar când $n$ este pătrat perfect; o căutăm între pătratele consecutive.', ...its.map((x, i) => `${L[i]}) ${x.s}`)),
    verify: () => its.every((x) => x.vals.every((v) => Math.abs(x.f(v)) < 1e-9) && (x.vals.length > 0 || !Number.isInteger(Math.sqrt(-x.f(0))))),
  }
}

/** p. 36, ex. 6 b); p. 37, ex. 13: the width a percent of the length */
export function rectanglePercent(rng: Rng): Made {
  for (;;) {
    const p = pick(rng, [4, 9, 16, 25, 36, 49, 64, 20, 40, 50, 80]), len = pick(rng, [q(int(rng, 2, 20)), q(int(rng, 11, 49), 10)])
    const w = qMul(len, q(p, 100)), A = qMul(len, w)
    if (!finite(A[1]) || qDec(A).length > 7 || qDec(w).length > 6) continue
    const P = qMul(qAdd(len, w), q(2)), u = pick(rng, ['cm', 'm', 'dm'])
    const L2 = qMul(A, q(100, p))
    return {
      text: `Să se afle perimetrul dreptunghiului care are aria egală cu $${num(A)}$ ${u}$^2$ și lățimea egală cu $${p}\\%$ din lungime.`,
      solution: lines(
        `Dacă lungimea este $L$, lățimea este $\\frac{${p}}{100}L$, iar aria $\\frac{${p}}{100}L^2$.`,
        `$\\frac{${p}}{100}L^2 = ${num(A)} \\Rightarrow L^2 = ${num(A)} \\cdot \\frac{100}{${p}} = ${num(L2)} \\Rightarrow L = ${num(len)}$ ${u}, iar lățimea este $\\frac{${p}}{100} \\cdot ${num(len)} = ${num(w)}$ ${u}.`,
        `$P = 2\\left(${num(len)} + ${num(w)}\\right) = ${num(P)}$ ${u}.`,
      ),
      verify: () => close(qVal(len) ** 2, qVal(L2)) && close(qVal(P), 2 * (qVal(len) + qVal(w))),
    }
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-square-equation', label: 'Ecuația de forma x² = a', topic: 'Algebră',
    forms: {
      1: [basicRational, basicReal, squarePerimeter],
      2: [rectangleRatio, reduceToSquare, proportionSquare],
      3: [shiftedSquare, wholeSolutions, rectanglePercent],
    },
  },
]
