// Grade VII algebra after the workbook "Mate 2000+ Consolidare" (Paralela 45), photographed by the user: pp. 64–70.
// 5. Formule de calcul prescurtat (extindere, no stars: p. 64 ex. 1, p. 65 ex. 1 e)–f), 2, 3, 4, 5, 6, 7), 6. Media
// geometrică a două numere reale nenegative (pp. 66–68: * ex. 1–3, ** ex. 4–9, *** ex. 10–13, **** ex. 14–19),
// "Exerciții recapitulative. Media aritmetică și media geometrică" (p. 69 ex. 1–6, p. 70 ex. 7–9, no stars) and
// 7. Probleme de matematică aplicată în viața cotidiană (p. 70 ex. 1–5). No new kind: the forms join `vii-real-mul-div`
// (5), `vii-geometric-mean` (6), `vii-weighted-mean` (recapitulation) and `vii-square-equation` (7).
// Levels: * = 1, ** = 2, *** and **** = 3; the pages without stars by content (2 or 3).
// Left out: p. 64 ex. 16 (previous recapitulation), p. 65 ex. 1 a)–d) (only the square of a binomial, kept as one form),
// p. 66 ex. 2 d) (radical pair, the three means with a surd), p. 67 ex. 4 and 5 are rebuilt with other
// rational expressions (periodic decimals only in the generated numbers), p. 68 ex. 14 (diophantine equation with
// surds, the data of the book give no integer solution in the way it is written), ex. 15 (x = y = z = 1 by the
// bound 1/2 per term: a trick, not a pattern), ex. 16, 17 (proofs of inequalities), ex. 18 (system of inequalities).
// Book mistake (maybe): p. 70, 7. ex. 5: 20 boxes of 10 tiles are 200 tiles of 24 cm by 54 cm, whose area 259 200 cm²
// is not a perfect square (the floor is not a square); the forms here take a number of tiles that gives a square.
// Each form names its page and exercise.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { addExact, de, exact, exactTex, exactValue, gcd, int, pick, root, rootParts, shuffle, type Exact, type Rng } from './tex'
import { q, qAdd, qDec, qDiv, qEq, qMul, qSub, qTex, qVal, type Q } from './ratUtil'

type Form = (rng: Rng) => Made
const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const show = (t: string) => `$$${t}$$`
const L = 'abcdefghij'
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b))
const co = (k: number) => (k === 1 ? '' : String(k))
const rad = (k: number, n: number) => `${co(k)}\\sqrt{${n}}`
const sgn = (n: number) => (n < 0 ? '-' : '+')
const par = (n: number) => (n < 0 ? `(${n})` : String(n))
const SQ = [2, 3, 5, 6, 7, 10, 11]
const BASE = [2, 3, 5, 7]
/** the items "a) $…$; b) $…$" of a statement */
const items = (xs: string[]) => xs.map((t, i) => `${L[i]}) $${t}$`).join('; ')
/** the items of a solution, each one a line with its own formulas */
const solItems = (xs: string[]) => lines(...xs.map((t, i) => `${L[i]}) ${t}`))
/** wrap a sum in brackets */
const pr = (t: string) => (/.\s[+-]\s/.test(t) ? `\\left(${t}\\right)` : t)

// ───────────────────────── exact arithmetic with square roots ─────────────────────────

/** (p/qd)·√n, with the factors taken out of the root */
const rtE = (p: number, qd: number, n: number): Exact => {
  const [k, m] = rootParts(n)
  return exact(p * k, qd, m)
}
const mulE = (a: Exact, b: Exact): Exact => {
  let out: Exact = new Map()
  for (const [r1, [p1, q1]] of a) for (const [r2, [p2, q2]] of b) out = addExact(out, rtE(p1 * p2, q1 * q2, r1 * r2))
  return out
}
const addE = (a: Exact, b: Exact) => addExact(a, b)
const subE = (a: Exact, b: Exact) => addExact(a, b, -1)
const scaleE = (a: Exact, p: number, qd = 1) => mulE(a, exact(p, qd))
/** a divided by (p/qd)·√n */
const divRootE = (a: Exact, p: number, qd: number, n: number) => mulE(a, rtE(qd, p * n, n))

/** √(a·b) when the product is a positive rational */
function geo(a: Exact, b: Exact): Exact {
  const P = mulE(a, b)
  for (const [r, [p]] of P) if (r !== 1 && p !== 0) throw new Error('the product is not rational')
  const [p, qd] = P.get(1) ?? [0, 1]
  if (p <= 0) throw new Error('the product is not positive')
  return rtE(1, qd, p * qd)
}

/** the arithmetic and the geometric mean of two exact numbers, with the solution lines */
function meansPart(a: Exact, b: Exact) {
  const ma = scaleE(addE(a, b), 1, 2)
  const mg = geo(a, b)
  const P = mulE(a, b)
  const sol = lines(
    `$m_a = \\frac{a + b}{2} = \\frac{${exactTex(a)} + ${exactTex(b)}}{2} = ${exactTex(ma)}$`,
    `$m_g = \\sqrt{a \\cdot b} = \\sqrt{${pr(exactTex(a))} \\cdot ${pr(exactTex(b))}} = \\sqrt{${exactTex(P)}} = ${exactTex(mg)}$`,
  )
  const ok = (av: number, bv: number) =>
    close(exactValue(a), av) && close(exactValue(b), bv) && close(exactValue(ma), (av + bv) / 2) && close(exactValue(mg), Math.sqrt(av * bv))
  return { ma, mg, sol, ok }
}

// ───────────────────────── 5. Formule de calcul prescurtat ─────────────────────────

/** k√n, an integer when n = 1 */
type Tm = { k: number; n: number }
const tm = (k: number, n: number): Tm => ({ k, n })
const tmTex = (t: Tm) => (t.n === 1 ? String(t.k) : rad(t.k, t.n))
const tmSq = (t: Tm) => (t.n === 1 ? `${t.k}^2` : t.k === 1 ? `(\\sqrt{${t.n}})^2` : `(${tmTex(t)})^2`)
const tmE = (t: Tm) => rtE(t.k, 1, t.n)
const tmV = (t: Tm) => t.k * Math.sqrt(t.n)

/** p. 64, ex. 1: the square of a sum or of a difference with radicals */
export function binomSquares(rng: Rng): Made {
  const its = Array.from({ length: 4 }, () => {
    const r = pick(rng, SQ)
    const r2 = pick(rng, SQ.filter((x) => x !== r))
    const typ = int(rng, 0, 3)
    const [t1, t2] =
      typ === 0 ? [tm(int(rng, 2, 6), 1), tm(int(rng, 1, 2), r)]
        : typ === 1 ? [tm(1, r), tm(1, r2)]
          : typ === 2 ? [tm(int(rng, 1, 2), r), tm(int(rng, 2, 6), 1)]
            : [tm(1, r), tm(int(rng, 1, 2), r2)]
    const s = pick(rng, [1, -1])
    const sq1 = t1.k * t1.k * t1.n
    const sq2 = t2.k * t2.k * t2.n
    const cross = scaleE(mulE(tmE(t1), tmE(t2)), 2)
    const res = addExact(exact(sq1 + sq2, 1), cross, s)
    const tex = `(${tmTex(t1)} ${sgn(s)} ${tmTex(t2)})^2`
    const sol = `$${tex} = ${tmSq(t1)} ${sgn(s)} 2 \\cdot ${tmTex(t1)} \\cdot ${tmTex(t2)} + ${tmSq(t2)} = ${sq1} ${sgn(s)} ${exactTex(cross)} + ${sq2} = ${exactTex(res)}$`
    return { tex, sol, ok: close((tmV(t1) + s * tmV(t2)) ** 2, exactValue(res)) }
  })
  return {
    text: `Calculați folosind formulele de calcul prescurtat: ${items(its.map((i) => i.tex))}.`,
    solution: lines('Folosim $(a \\pm b)^2 = a^2 \\pm 2ab + b^2$.', solItems(its.map((i) => i.sol))),
    verify: () => its.every((i) => i.ok),
  }
}

/** a product (x − y)(x + y) with a root in it */
function conjProd(rng: Rng, kmax: number) {
  const typ = int(rng, 0, 2)
  const r = pick(rng, SQ)
  const s = pick(rng, SQ.filter((x) => x !== r))
  const X = typ === 2 ? tm(int(rng, 2, 6), 1) : tm(int(rng, 1, kmax), r)
  const Y = typ === 0 ? tm(int(rng, 1, kmax), s) : typ === 1 ? tm(int(rng, 2, 6), 1) : tm(int(rng, 1, kmax), r)
  const [a, b] = [tmTex(X), tmTex(Y)]
  const tex = rng() < 0.5 ? `(${a} + ${b})(${a} - ${b})` : `(${a} - ${b})(${a} + ${b})`
  const x2 = X.k * X.k * X.n
  const y2 = Y.k * Y.k * Y.n
  const [vx, vy] = [tmV(X), tmV(Y)]
  return { tex, step: `${tmSq(X)} - ${tmSq(Y)} = ${x2} - ${y2}`, val: x2 - y2, num: (vx - vy) * (vx + vy) }
}

/** the expressions P1 ± P2 ± … of conjugate products, as statement items and as solution lines */
function conjItems(rng: Rng, count: number, kmax: number, products: number) {
  return Array.from({ length: count }, () => {
    const ps = Array.from({ length: products }, () => conjProd(rng, kmax))
    const ss = ps.map((_, i) => (i === 0 ? 1 : pick(rng, [1, -1])))
    const tex = ps.map((p, i) => (i === 0 ? '' : ` ${sgn(ss[i])} `) + p.tex).join('')
    const total = ps.reduce((t, p, i) => t + ss[i] * p.val, 0)
    const sol =
      ps.map((p) => `$${p.tex} = ${p.step} = ${p.val}$`).join('; ') +
      `. Deci $${ps.map((p, i) => (i === 0 ? String(p.val) : ` ${sgn(ss[i])} ${par(p.val)}`)).join('')} = ${total}$.`
    return { tex, sol, ok: close(ps.reduce((t, p, i) => t + ss[i] * p.num, 0), total) }
  })
}

/** p. 65, ex. 1 e)–f): the sum of two products of conjugates */
export function conjugateTwo(rng: Rng): Made {
  const its = conjItems(rng, 2, 1, 2)
  return {
    text: `Calculați folosind formulele de calcul prescurtat: ${items(its.map((i) => i.tex))}.`,
    solution: lines('Folosim $(x - y)(x + y) = x^2 - y^2$.', solItems(its.map((i) => i.sol))),
    verify: () => its.every((i) => i.ok),
  }
}

/** p. 65, ex. 2: sums of three products of conjugates, with coefficients */
export function conjugateThree(rng: Rng): Made {
  const its = conjItems(rng, 2, 3, 3)
  return {
    text: `Calculați, folosind formulele de calcul prescurtat: ${items(its.map((i) => i.tex))}.`,
    solution: lines('Folosim $(x - y)(x + y) = x^2 - y^2$ pentru fiecare produs.', solItems(its.map((i) => i.sol))),
    verify: () => its.every((i) => i.ok),
  }
}

/** a pair m ≠ n of naturals whose compound root has a real radical inside */
function randCompound(rng: Rng, lim: number) {
  for (;;) {
    const mm = int(rng, 1, lim)
    const nn = int(rng, 1, lim)
    if (mm === nn) continue
    const [, r] = rootParts(4 * mm * nn)
    if (r === 1 || mm + nn > 45) continue
    return { m: mm, n: nn }
  }
}

/** √(A ± B√r) = √m ± √n with A = m + n and B²r = 4mn, as the book does it (C² = A² − B) */
function compound(m: number, n: number, s: 1 | -1) {
  const A = m + n
  const [B, r] = rootParts(4 * m * n)
  const Bq = B * B * r
  const C = Math.abs(m - n)
  const [hi, lo] = [Math.max(m, n), Math.min(m, n)]
  const tex = `${A} ${sgn(s)} ${co(B)}\\sqrt{${r}}`
  const res = s > 0 ? addE(rtE(1, 1, hi), rtE(1, 1, lo)) : subE(rtE(1, 1, hi), rtE(1, 1, lo))
  const steps =
    `Pentru $\\sqrt{${tex}}$: $A = ${A}$, $B = ${Bq}$ (deoarece $${co(B)}\\sqrt{${r}} = \\sqrt{${Bq}}$), $C^2 = A^2 - B = ${A}^2 - ${Bq} = ${C * C}$, deci $C = ${C}$. ` +
    `Atunci $\\sqrt{${tex}} = \\sqrt{\\frac{${A} + ${C}}{2}} ${sgn(s)} \\sqrt{\\frac{${A} - ${C}}{2}} = \\sqrt{${hi}} ${sgn(s)} \\sqrt{${lo}} = ${exactTex(res)}$.`
  return { tex, res, steps, hi, lo, val: Math.sqrt(A + s * B * Math.sqrt(r)) }
}

/** p. 65, ex. 3: simple compound radicals */
export function compoundSimple(rng: Rng): Made {
  const its = Array.from({ length: 4 }, () => {
    const { m, n } = randCompound(rng, 30)
    return compound(m, n, pick(rng, [1, -1]))
  })
  return {
    text: `Calculați: ${items(its.map((i) => `\\sqrt{${i.tex}}`))}.`,
    solution: lines(
      'Folosim $\\sqrt{A \\pm \\sqrt{B}} = \\sqrt{\\frac{A + C}{2}} \\pm \\sqrt{\\frac{A - C}{2}}$, unde $C^2 = A^2 - B$.',
      solItems(its.map((i) => i.steps)),
    ),
    verify: () => its.every((i) => close(exactValue(i.res), i.val)),
  }
}

/** p. 65, ex. 4: sums of compound radicals and a fraction with a compound radical */
export function compoundSums(rng: Rng): Made {
  const ps = [randCompound(rng, 13), randCompound(rng, 13), randCompound(rng, 13)]
  const ss = ps.map(() => pick(rng, [1, -1]) as 1 | -1)
  const cs = ps.map((p, i) => compound(p.m, p.n, ss[i]))
  const [e2, e3] = [pick(rng, [1, -1]), pick(rng, [1, -1])]
  const c3 = cs[2]
  const gap = c3.hi - c3.lo
  const conj = ss[2] > 0 ? subE(rtE(1, 1, c3.hi), rtE(1, 1, c3.lo)) : addE(rtE(1, 1, c3.hi), rtE(1, 1, c3.lo))
  const inv = scaleE(conj, 1, gap)
  const total = addE(addE(cs[0].res, scaleE(cs[1].res, e2)), scaleE(inv, e3))
  const tex = `\\sqrt{${cs[0].tex}} ${sgn(e2)} \\sqrt{${cs[1].tex}} ${sgn(e3)} \\frac{1}{\\sqrt{${c3.tex}}}`
  const [sh, sl] = [`\\sqrt{${c3.hi}}`, `\\sqrt{${c3.lo}}`]
  return {
    text: `Efectuați calculele: $${tex}$.`,
    solution: lines(
      'Scriem radicalii dubli ca sumă sau diferență de radicali simpli.',
      cs[0].steps,
      cs[1].steps,
      `${c3.steps} Atunci $\\frac{1}{\\sqrt{${c3.tex}}} = \\frac{1}{${sh} ${sgn(ss[2])} ${sl}} = \\frac{${sh} ${ss[2] > 0 ? '-' : '+'} ${sl}}{${c3.hi} - ${c3.lo}} = ${exactTex(inv)}$.`,
      show(`${exactTex(cs[0].res)} ${sgn(e2)} \\left(${exactTex(cs[1].res)}\\right) ${sgn(e3)} \\left(${exactTex(inv)}\\right) = ${exactTex(total)}`),
    ),
    verify: () => close(exactValue(total), cs[0].val + e2 * cs[1].val + e3 / cs[2].val),
  }
}

/** a = k1√(A1 + B1√r) ± k2√(A2 − B2√r) (+ c), a natural number (or a given one) */
function naturalSum(rng: Rng, target: number | null) {
  for (let t = 0; ; t++) {
    const r = pick(rng, SQ)
    const [x1, y1, x2, y2] = [int(rng, 1, 4), int(rng, 1, 4), int(rng, 1, 4), int(rng, 1, 4)]
    const c1 = compound(y1 * y1, x1 * x1 * r, 1)
    const c2 = compound(y2 * y2, x2 * x2 * r, -1)
    const g = gcd(x1, x2)
    const [k1, k2] = [x2 / g, x1 / g]
    const bigger = y2 * y2 > x2 * x2 * r
    const [rho2, kap2] = bigger ? [-x2, y2] : [x2, -y2]
    const e = rho2 > 0 ? -1 : 1
    const N0 = k1 * y1 + e * k2 * kap2
    if (target === null && N0 < 1 && t < 40) continue
    const want = target ?? (N0 >= 1 ? null : 3)
    const c = want === null ? 0 : want - N0
    const tex = `${co(k1)}\\sqrt{${c1.tex}} ${sgn(e)} ${co(k2)}\\sqrt{${c2.tex}}${c === 0 ? '' : ` ${sgn(c)} ${Math.abs(c)}`}`
    const N = N0 + c
    const total = addE(addE(scaleE(c1.res, k1), scaleE(c2.res, e * k2)), exact(c, 1))
    const steps = lines(
      c1.steps,
      c2.steps,
      show(`${co(k1)}\\left(${exactTex(c1.res)}\\right) ${sgn(e)} ${co(k2)}\\left(${exactTex(c2.res)}\\right)${c === 0 ? '' : ` ${sgn(c)} ${Math.abs(c)}`} = ${exactTex(total)}`),
    )
    return { tex, N, steps, val: k1 * c1.val + e * k2 * c2.val + c, total }
  }
}

/** p. 65, ex. 5 a): show that a number with compound radicals is natural */
export function compoundNatural(rng: Rng): Made {
  const s = naturalSum(rng, null)
  return {
    text: `Arătați că numărul $a$ este natural, unde $a = ${s.tex}$.`,
    solution: lines(s.steps, `Deci $a = ${s.N}$, care este număr natural.`),
    verify: () => Number.isInteger(s.N) && s.N >= 0 && close(s.val, s.N) && close(exactValue(s.total), s.N),
  }
}

/** p. 65, ex. 5 b): the square of the sum of two compound radicals */
export function compoundSquaredSum(rng: Rng): Made {
  const { m, n } = randCompound(rng, 20)
  const plus = rng() < 0.5
  const cm = compound(m, n, -1)
  const cp = compound(m, n, 1)
  const [hi, lo] = [cm.hi, cm.lo]
  const N = plus ? 4 * hi : 4 * lo
  const inner = plus ? `\\sqrt{${cm.tex}} + \\sqrt{${cp.tex}}` : `\\sqrt{${cp.tex}} - \\sqrt{${cm.tex}}`
  const sum = plus ? addE(cm.res, cp.res) : subE(cp.res, cm.res)
  return {
    text: `Arătați că numărul $a$ este natural, unde $a = \\left(${inner}\\right)^2$.`,
    solution: lines(
      cm.steps,
      cp.steps,
      show(`a = \\left(${plus ? `(${exactTex(cm.res)}) + (${exactTex(cp.res)})` : `(${exactTex(cp.res)}) - (${exactTex(cm.res)})`}\\right)^2 = \\left(${exactTex(sum)}\\right)^2 = ${N}`),
      `Deci $a = ${N}$ este număr natural.`,
    ),
    verify: () => {
      const v = plus ? cm.val + cp.val : cp.val - cm.val
      return close(v * v, N) && close(exactValue(sum) ** 2, N)
    },
  }
}

/** p. 65, ex. 6: the integer solutions of x² = a, with a made of compound radicals */
export function compoundIntegerX(rng: Rng): Made {
  const s = int(rng, 2, 7)
  const sum = naturalSum(rng, s * s)
  return {
    text: `Determinați valorile întregi ale lui $x$ pentru care $x^2 = a$, unde $a = ${sum.tex}$.`,
    solution: lines(sum.steps, `Deci $a = ${s * s}$ și $x^2 = ${s * s}$, de unde $x \\in \\{-${s}, ${s}\\}$.`),
    verify: () => close(sum.val, s * s) && Number.isInteger(s) && close(exactValue(sum.total), s * s),
  }
}

/** p. 65, ex. 7: the set of the integers x for which a quotient with compound radicals is an integer */
export function compoundSetZ(rng: Rng): Made {
  const N = pick(rng, [12, 18, 20, 24, 30, 36])
  const k = int(rng, 1, 6)
  const sum = naturalSum(rng, N)
  const divs = Array.from({ length: N }, (_, i) => i + 1).filter((d) => N % d === 0)
  const xs = [...divs.map((d) => d - k), ...divs.map((d) => -d - k)].sort((a, b) => a - b)
  return {
    text: `Determinați mulțimea $A = \\left\\{x \\in \\mathbb{Z} \\setminus \\{-${k}\\} \\mid \\frac{${sum.tex}}{x + ${k}} \\in \\mathbb{Z}\\right\\}$.`,
    solution: lines(
      sum.steps,
      `Numărătorul este $${N}$, deci $\\frac{${N}}{x + ${k}} \\in \\mathbb{Z}$ exact când $x + ${k}$ este un divizor al lui $${N}$ (pozitiv sau negativ). Divizorii lui $${N}$ sunt $\\pm ${divs.join(', \\pm ')}$.`,
      `Din $x + ${k} = d$ obținem $x = d - ${k}$, deci:`,
      show(`A = \\{${xs.join(', ')}\\}`),
    ),
    verify: () => {
      const found: number[] = []
      for (let x = -N - k - 2; x <= N + k + 2; x++) {
        if (x === -k) continue
        const v = sum.val / (x + k)
        if (close(v, Math.round(v))) found.push(x)
      }
      return found.length === xs.length && found.every((x, i) => x === xs[i])
    },
  }
}

// ───────────────────────── 6. Media geometrică: numbers ─────────────────────────

type Sty = 'int' | 'dec' | 'frac'
const finDen = (d: number) => {
  while (d % 2 === 0) d /= 2
  while (d % 5 === 0) d /= 5
  return d === 1
}
const mixTex = (x: Q) => {
  const w = Math.floor(x[0] / x[1])
  const r = x[0] - w * x[1]
  return w === 0 || r === 0 ? qTex(x) : `${w}\\frac{${r}}{${x[1]}}`
}
/** a rational as the book writes it in the given style */
const fq = (x: Q, sty: Sty, mixed = false) => (x[1] === 1 ? String(x[0]) : sty === 'frac' ? (mixed ? mixTex(x) : qTex(x)) : finDen(x[1]) ? qDec(x) : qTex(x))
type Pair = { a: Q; b: Q; mg: Q }
/** two positive rationals whose product is a perfect square */
function pairGen(rng: Rng, sty: Sty): Pair {
  if (sty === 'int') {
    for (;;) {
      const [u, s, t] = [int(rng, 1, 7), int(rng, 1, 7), int(rng, 1, 7)]
      if (s === t || u * Math.max(s, t) ** 2 > 400) continue
      return { a: q(u * s * s), b: q(u * t * t), mg: q(u * s * t) }
    }
  }
  if (sty === 'dec') {
    const D = pick(rng, [10, 100])
    for (;;) {
      const [u, s, t] = [int(rng, 1, 6), int(rng, 1, 6), int(rng, 1, 6)]
      if (s === t || u * Math.max(s, t) ** 2 > 120) continue
      return { a: q(u * s * s, D), b: q(u * t * t, D), mg: q(u * s * t, D) }
    }
  }
  for (;;) {
    const a = q(int(rng, 1, 9), int(rng, 2, 9))
    const mg = q(int(rng, 1, 5), int(rng, 2, 8))
    const b = qDiv(qMul(mg, mg), a)
    if (a[1] === 1 || qEq(a, b) || b[0] > 120 || b[1] > 120) continue
    return { a, b, mg }
  }
}
const STY3: Sty[] = ['int', 'dec', 'frac']

/** p. 66, ex. 1: the geometric mean of pairs of numbers */
export function meanPairs(rng: Rng): Made {
  const its = shuffle(rng, ['int', 'int', 'dec', 'dec', 'frac', 'frac'] as Sty[]).map((sty) => {
    const p = pairGen(rng, sty)
    const mixed = rng() < 0.5
    return { ...p, sty, mixed }
  })
  return {
    text: `Calculați media geometrică a numerelor: ${its.map((i, k) => `${L[k]}) $${fq(i.a, i.sty, i.mixed)}$ și $${fq(i.b, i.sty, i.mixed)}$`).join('; ')}.`,
    solution: solItems(
      its.map((i) => {
        const P = qMul(i.a, i.b)
        return `$m_g = \\sqrt{${fq(i.a, i.sty)} \\cdot ${fq(i.b, i.sty)}} = \\sqrt{${fq(P, i.sty)}} = ${fq(i.mg, i.sty)}$`
      }),
    ),
    verify: () => its.every((i) => close(Math.sqrt(qVal(i.a) * qVal(i.b)), qVal(i.mg))),
  }
}

/** p. 66, ex. 2: the chain m_h ≤ m_g ≤ m_a for pairs of numbers */
export function harmonicChain(rng: Rng): Made {
  const its = shuffle(rng, STY3).map((sty) => ({ ...pairGen(rng, sty), sty }))
  const data = its.map((i) => {
    const P = qMul(i.a, i.b)
    const S = qAdd(i.a, i.b)
    return { ...i, P, S, mh: qDiv(qMul(q(2), P), S), ma: qDiv(S, q(2)) }
  })
  return {
    text: `Verificați relația $m_h \\le m_g \\le m_a$ pentru perechile de numere: ${data.map((i, k) => `${L[k]}) $${fq(i.a, i.sty)}$ și $${fq(i.b, i.sty)}$`).join('; ')}.`,
    solution: lines(
      'Folosim $m_h = \\frac{2ab}{a + b}$, $m_g = \\sqrt{a \\cdot b}$ și $m_a = \\frac{a + b}{2}$.',
      solItems(
        data.map(
          (i) =>
            `$ab = ${fq(i.P, i.sty)}$, $a + b = ${fq(i.S, i.sty)}$; $m_h = \\frac{2 \\cdot ${fq(i.P, i.sty)}}{${fq(i.S, i.sty)}} = ${fq(i.mh, i.sty)}$, $m_g = \\sqrt{${fq(i.P, i.sty)}} = ${fq(i.mg, i.sty)}$, $m_a = \\frac{${fq(i.S, i.sty)}}{2} = ${fq(i.ma, i.sty)}$. Deci $${fq(i.mh, i.sty)} \\le ${fq(i.mg, i.sty)} \\le ${fq(i.ma, i.sty)}$, adevărat.`,
        ),
      ),
    ),
    verify: () =>
      data.every((i) => {
        const [a, b] = [qVal(i.a), qVal(i.b)]
        const [h, g, m] = [2 / (1 / a + 1 / b), Math.sqrt(a * b), (a + b) / 2]
        return close(h, qVal(i.mh)) && close(g, qVal(i.mg)) && close(m, qVal(i.ma)) && h <= g + 1e-12 && g <= m + 1e-12
      }),
  }
}

/** p. 66, ex. 3 (p. 67): the second number from the first and the geometric mean */
export function unknownFromGeo(rng: Rng): Made {
  const its = shuffle(rng, ['int', 'int', 'dec', 'frac'] as Sty[]).map((sty) => ({ ...pairGen(rng, sty), sty, mixed: rng() < 0.5 }))
  return {
    text: `Notând cu $m_g$ media proporțională a numerelor $a$ și $b$, aflați $b$ știind că: ${its.map((i, k) => `${L[k]}) $a = ${fq(i.a, i.sty, i.mixed)}$ și $m_g = ${fq(i.mg, i.sty, i.mixed)}$`).join('; ')}.`,
    solution: lines(
      'Din $m_g = \\sqrt{a \\cdot b}$ obținem $m_g^2 = a \\cdot b$, deci $b = \\frac{m_g^2}{a}$.',
      solItems(its.map((i) => `$b = \\frac{\\left(${fq(i.mg, i.sty)}\\right)^2}{${fq(i.a, i.sty)}} = \\frac{${fq(qMul(i.mg, i.mg), i.sty)}}{${fq(i.a, i.sty)}} = ${fq(i.b, i.sty)}$`)),
    ),
    verify: () => its.every((i) => close(Math.sqrt(qVal(i.a) * qVal(i.b)), qVal(i.mg))),
  }
}

// ───────────────────────── 6. Media geometrică: expressions ─────────────────────────

const POOL: Q[] = [q(1, 2), q(1, 4), q(3, 4), q(1, 5), q(2, 5), q(3, 5), q(3, 2), q(5, 2), q(5, 4), q(7, 2), q(9, 4), q(1, 10), q(3, 10), q(7, 10), q(1, 3), q(2, 3), q(4, 3), q(5, 6), q(2), q(3), q(4), q(5), q(6), q(8)]
/** a positive rational written as an operand of an expression */
function numX(rng: Rng, x: Q): string {
  if (x[1] === 1) return String(x[0])
  if (finDen(x[1])) return rng() < 0.65 ? qDec(x) : mixTex(x)
  return x[1] <= 9 && rng() < 0.5 ? qDec(x) : mixTex(x)
}
/** a small expression with the value t: a sum, a product, a quotient, a difference or a root plus a number */
function exprOf(rng: Rng, t: Q): { tex: string; v: number } {
  for (let tries = 0; ; tries++) {
    if (tries > 200) return { tex: fq(t, 'dec'), v: qVal(t) }
    const style = int(rng, 0, 4)
    const x = pick(rng, POOL)
    if (style === 0) {
      const y = qSub(t, x)
      if (y[0] > 0 && y[1] <= 60) return { tex: `${numX(rng, x)} + ${numX(rng, y)}`, v: qVal(x) + qVal(y) }
    } else if (style === 1) {
      const y = qDiv(t, x)
      if (y[1] <= 40 && y[0] <= 60) return { tex: `${numX(rng, x)} \\cdot ${numX(rng, y)}`, v: qVal(x) * qVal(y) }
    } else if (style === 2) {
      const y = qDiv(x, t)
      if (y[1] <= 40 && y[0] <= 60) return { tex: `${numX(rng, x)} : ${numX(rng, y)}`, v: qVal(x) / qVal(y) }
    } else if (style === 3) {
      const y = qAdd(t, x)
      if (y[1] <= 40 && y[0] <= 80) return { tex: `${numX(rng, y)} - ${numX(rng, x)}`, v: qVal(y) - qVal(x) }
    } else {
      const y = qSub(t, x)
      if (y[0] > 0 && y[1] <= 60) {
        const s = qMul(x, x)
        return { tex: `\\sqrt{${fq(s, 'dec')}} + ${numX(rng, y)}`, v: Math.sqrt(qVal(s)) + qVal(y) }
      }
    }
  }
}

/** p. 67, ex. 4: the unknown of a proportion with the means of two numbers written as expressions */
export function meanExprProportion(rng: Rng): Made {
  const p = pairGen(rng, pick(rng, STY3))
  const [ea, eb] = [exprOf(rng, p.a), exprOf(rng, p.b)]
  const K = int(rng, 20, 99)
  const ma = qDiv(qAdd(p.a, p.b), q(2))
  const x = qDiv(qMul(q(K), p.mg), ma)
  return {
    text: `Aflați valoarea lui $x$ din proporția $\\frac{m_a}{m_g} = \\frac{${K}}{x}$, unde $m_a$ este media aritmetică, iar $m_g$ este media geometrică a numerelor $a = ${ea.tex}$ și $b = ${eb.tex}$.`,
    solution: lines(
      `Calculăm $a = ${fq(p.a, 'dec')}$ și $b = ${fq(p.b, 'dec')}$.`,
      `$m_a = \\frac{a + b}{2} = \\frac{${fq(p.a, 'dec')} + ${fq(p.b, 'dec')}}{2} = ${fq(ma, 'dec')}$ și $m_g = \\sqrt{a \\cdot b} = \\sqrt{${fq(qMul(p.a, p.b), 'dec')}} = ${fq(p.mg, 'dec')}$.`,
      `Din proporție, $x = \\frac{${K} \\cdot m_g}{m_a} = \\frac{${K} \\cdot ${fq(p.mg, 'dec')}}{${fq(ma, 'dec')}} = ${fq(x, 'dec')}$.`,
    ),
    verify: () => {
      const [a, b] = [ea.v, eb.v]
      return close(a, qVal(p.a)) && close(b, qVal(p.b)) && close(K * Math.sqrt(a * b) / ((a + b) / 2), qVal(x))
    },
  }
}

/** p. 67, ex. 5: the arithmetic and the geometric mean of numbers written as expressions */
export function meanExprPair(rng: Rng): Made {
  const its = Array.from({ length: 2 }, () => {
    const p = pairGen(rng, pick(rng, STY3))
    return { p, ea: exprOf(rng, p.a), eb: exprOf(rng, p.b), ma: qDiv(qAdd(p.a, p.b), q(2)) }
  })
  return {
    text: `Calculați media aritmetică și media geometrică a numerelor: ${its.map((i, k) => `${L[k]}) $a = ${i.ea.tex}$, $b = ${i.eb.tex}$`).join('; ')}.`,
    solution: solItems(
      its.map(
        (i) =>
          `$a = ${fq(i.p.a, 'dec')}$, $b = ${fq(i.p.b, 'dec')}$; $m_a = \\frac{${fq(i.p.a, 'dec')} + ${fq(i.p.b, 'dec')}}{2} = ${fq(i.ma, 'dec')}$; $m_g = \\sqrt{${fq(i.p.a, 'dec')} \\cdot ${fq(i.p.b, 'dec')}} = \\sqrt{${fq(qMul(i.p.a, i.p.b), 'dec')}} = ${fq(i.p.mg, 'dec')}$`,
      ),
    ),
    verify: () => its.every((i) => close(i.ea.v, qVal(i.p.a)) && close(i.eb.v, qVal(i.p.b)) && close(Math.sqrt(i.ea.v * i.eb.v), qVal(i.p.mg)) && close((i.ea.v + i.eb.v) / 2, qVal(i.ma))),
  }
}

/** p. 67, ex. 6: numbers with a root of a square, c ± k√r */
export function meanAbsPair(rng: Rng): Made {
  const its = Array.from({ length: 2 }, () => {
    const r = pick(rng, SQ)
    const k = int(rng, 1, 3)
    const c = int(rng, 2, 9)
    const w: Tm = tm(k, r)
    const big = w.k * w.k * w.n > c * c
    const typ = int(rng, 0, 1)
    const wt = tmTex(w)
    let xt: string, yt: string, xE: Exact, yE: Exact, xv: number, yv: number, note: string
    if (typ === 0) {
      xt = `${wt} + ${c}`
      yt = `\\sqrt{(${c} - ${wt})^2}`
      xE = addE(tmE(w), exact(c, 1))
      yE = big ? subE(tmE(w), exact(c, 1)) : subE(exact(c, 1), tmE(w))
      xv = tmV(w) + c
      yv = Math.sqrt((c - tmV(w)) ** 2)
      note = `$y = \\sqrt{(${c} - ${wt})^2} = |${c} - ${wt}| = ${exactTex(yE)}$, deoarece $${wt} = \\sqrt{${k * k * r}}$ ${big ? 'este mai mare' : 'este mai mic'} decât $${c} = \\sqrt{${c * c}}$.`
    } else {
      xt = `\\sqrt{(${wt} - ${c})^2}`
      yt = `\\sqrt{(${wt} + ${c})^2}`
      xE = big ? subE(tmE(w), exact(c, 1)) : subE(exact(c, 1), tmE(w))
      yE = addE(tmE(w), exact(c, 1))
      xv = Math.sqrt((tmV(w) - c) ** 2)
      yv = Math.sqrt((tmV(w) + c) ** 2)
      note = `$x = \\sqrt{(${wt} - ${c})^2} = |${wt} - ${c}| = ${exactTex(xE)}$, deoarece $${wt} = \\sqrt{${k * k * r}}$ ${big ? 'este mai mare' : 'este mai mic'} decât $${c} = \\sqrt{${c * c}}$; $y = \\sqrt{(${wt} + ${c})^2} = ${exactTex(yE)}$.`
    }
    const mp = meansPart(xE, yE)
    return { xt, yt, note, mp, xv, yv }
  })
  return {
    text: `Calculați media aritmetică și media geometrică a numerelor: ${its.map((i, k) => `${L[k]}) $x = ${i.xt}$ și $y = ${i.yt}$`).join('; ')}.`,
    solution: solItems(its.map((i) => `${i.note} ${i.mp.sol.replace(/\$m_a = \\frac\{a \+ b\}\{2\}/, '$m_a = \\frac{x + y}{2}').replace(/m_g = \\sqrt\{a \\cdot b\}/, 'm_g = \\sqrt{x \\cdot y}')}`)),
    verify: () => its.every((i) => i.mp.ok(i.xv, i.yv)),
  }
}

/** p. 67, ex. 7: the other number and the arithmetic mean from the geometric mean and one number */
export function meanFromOne(rng: Rng): Made {
  for (;;) {
    const [u, s, t] = [int(rng, 1, 6), int(rng, 1, 6), int(rng, 1, 6)]
    if (s === t || u * s * t > 60) continue
    const [n1, n2, mg] = [u * s * s, u * t * t, u * s * t]
    const ma = q(n1 + n2, 2)
    return {
      text: `Media geometrică a două numere este $${mg}$, iar unul dintre numere este $${n1}$. Aflați celălalt număr și media lor aritmetică.`,
      solution: lines(
        `Din $m_g = \\sqrt{a \\cdot b}$ rezultă $m_g^2 = a \\cdot b$, deci celălalt număr este $b = \\frac{m_g^2}{a} = \\frac{${mg}^2}{${n1}} = \\frac{${mg * mg}}{${n1}} = ${n2}$.`,
        `Media aritmetică este $m_a = \\frac{${n1} + ${n2}}{2} = \\frac{${n1 + n2}}{2} = ${fq(ma, 'dec')}$.`,
      ),
      verify: () => close(Math.sqrt(n1 * n2), mg) && n2 * n1 === mg * mg && close((n1 + n2) / 2, qVal(ma)),
    }
  }
}

/** pairs (p, r, q) with q² − p²r = ±1 */
const PELL: [number, number, number][] = [[4, 3, 7], [2, 2, 3], [3, 7, 8], [4, 5, 9], [5, 2, 7], [1, 3, 2], [1, 5, 2], [2, 6, 5], [1, 10, 3], [1, 2, 1]]
/** p. 67, ex. 8: the geometric mean of numbers with a modulus times a conjugate */
export function meanConjPair(rng: Rng): Made {
  const [P1, P2] = shuffle(rng, PELL).slice(0, 2)
  const [p1, r1, q1] = P1
  const [p2, r2, q2] = P2
  const piece = (p: number, r: number, qq: number) => {
    const w = p * Math.sqrt(r)
    const less = w < qq
    return { abs: `\\left|${rad(p, r)} - ${qq}\\right|`, absE: less ? subE(exact(qq, 1), rtE(p, 1, r)) : subE(rtE(p, 1, r), exact(qq, 1)), conj: addE(exact(qq, 1), rtE(p, 1, r)), conjTex: `${rng() < 0.5 ? `\\sqrt{${qq * qq}}` : String(qq)} + ${rad(p, r)}`, absV: Math.abs(w - qq), conjV: qq + w, less }
  }
  const A = piece(p1, r1, q1)
  const B = piece(p2, r2, q2)
  const x = mulE(A.absE, B.conj)
  const y = mulE(B.absE, A.conj)
  const why = (p: number, r: number, qq: number, less: boolean) => `$${rad(p, r)} = \\sqrt{${p * p * r}} ${less ? '<' : '>'} \\sqrt{${qq * qq}} = ${qq}$`
  return {
    text: `Calculați media geometrică a numerelor $x = ${A.abs}\\left(${B.conjTex}\\right)$ și $y = ${B.abs}\\left(${A.conjTex}\\right)$.`,
    solution: lines(
      `Avem ${why(p1, r1, q1, A.less)}, deci $\\left|${rad(p1, r1)} - ${q1}\\right| = ${exactTex(A.absE)}$, și ${why(p2, r2, q2, B.less)}, deci $\\left|${rad(p2, r2)} - ${q2}\\right| = ${exactTex(B.absE)}$.`,
      `Produsul numerelor este $x \\cdot y = \\left(${exactTex(A.absE)}\\right)\\left(${exactTex(A.conj)}\\right) \\cdot \\left(${exactTex(B.absE)}\\right)\\left(${exactTex(B.conj)}\\right) = ${Math.abs(q1 * q1 - p1 * p1 * r1)} \\cdot ${Math.abs(q2 * q2 - p2 * p2 * r2)} = 1$.`,
      `Deci $m_g = \\sqrt{x \\cdot y} = \\sqrt{1} = 1$.`,
    ),
    verify: () => {
      const [xv, yv] = [A.absV * (q2 + p2 * Math.sqrt(r2)), B.absV * (q1 + p1 * Math.sqrt(r1))]
      return close(Math.sqrt(xv * yv), 1) && close(exactValue(x), xv) && close(exactValue(y), yv)
    },
  }
}

/** p. 68, ex. 10: the perimeter of a rectangle with the two means as dimensions */
export function meanPerimeter(rng: Rng): Made {
  const p = pairGen(rng, pick(rng, STY3))
  const [ea, eb] = [exprOf(rng, p.a), exprOf(rng, p.b)]
  const ma = qDiv(qAdd(p.a, p.b), q(2))
  const P = qMul(q(2), qAdd(ma, p.mg))
  return {
    text: `Aflați perimetrul unui dreptunghi care are dimensiunile egale cu $m_a$ și $m_g$ ale numerelor $a = ${ea.tex}$ și $b = ${eb.tex}$.`,
    solution: lines(
      `Calculăm $a = ${fq(p.a, 'dec')}$ și $b = ${fq(p.b, 'dec')}$.`,
      `Dimensiunile sunt $m_a = \\frac{a + b}{2} = \\frac{${fq(p.a, 'dec')} + ${fq(p.b, 'dec')}}{2} = ${fq(ma, 'dec')}$ și $m_g = \\sqrt{a \\cdot b} = \\sqrt{${fq(qMul(p.a, p.b), 'dec')}} = ${fq(p.mg, 'dec')}$.`,
      `Perimetrul este $2 \\cdot (m_a + m_g) = 2 \\cdot (${fq(ma, 'dec')} + ${fq(p.mg, 'dec')}) = ${fq(P, 'dec')}$.`,
    ),
    verify: () => close(ea.v, qVal(p.a)) && close(eb.v, qVal(p.b)) && close(2 * ((ea.v + eb.v) / 2 + Math.sqrt(ea.v * eb.v)), qVal(P)),
  }
}

// ───────────────────────── expressions with a modulus (the radical cancels) ─────────────────────────

/** an expression with the value R: c0|u − w| + a loose piece with w + a constant (the radical cancels) */
function cancelExpr(rng: Rng, R: number, frac: boolean) {
  const r = pick(rng, [2, 3, 5, 6, 7])
  const variant = frac ? int(rng, 0, 2) : int(rng, 0, 1)
  const k = variant === 2 ? 1 : int(rng, 1, 2)
  const w = k * Math.sqrt(r)
  const u = int(rng, 1, 6)
  const sigma = w > u ? 1 : -1
  const c0 = int(rng, 1, 3)
  const wt = tmTex(tm(k, r))
  const absTex = rng() < 0.5 ? `${co(c0)}\\left|${u} - ${wt}\\right|` : `${co(c0)}\\sqrt{\\left(${u} - ${wt}\\right)^2}`
  const v = int(rng, 1, 5)
  let loose: string
  let looseV: number
  let R0: number
  if (variant === 0) {
    loose = ` ${sigma > 0 ? '-' : '+'} ${co(c0 * k)}\\sqrt{${r}}`
    looseV = sigma > 0 ? -c0 * w : c0 * w
    R0 = -sigma * c0 * u
  } else if (variant === 1) {
    loose = ` + ${co(c0)}\\left(${v} ${sigma > 0 ? '-' : '+'} ${wt}\\right)`
    looseV = c0 * (v - sigma * w)
    R0 = -sigma * c0 * u + c0 * v
  } else {
    loose = ` + \\frac{${r}\\left(\\sqrt{${r}} ${sigma > 0 ? '-' : '+'} ${c0}\\right)}{\\sqrt{${r}}}`
    looseV = (r * (Math.sqrt(r) - sigma * c0)) / Math.sqrt(r)
    R0 = -sigma * c0 * u + r
  }
  const t = R - R0
  const tex = `${absTex}${loose}${t === 0 ? '' : ` ${sgn(t)} ${Math.abs(t)}`}`
  const absVal = sigma > 0 ? `${wt} - ${u}` : `${u} - ${wt}`
  const steps = `Cum $${wt} = \\sqrt{${k * k * r}}$ ${sigma > 0 ? 'este mai mare' : 'este mai mic'} decât $${u} = \\sqrt{${u * u}}$, avem $\\left|${u} - ${wt}\\right| = ${absVal}$, deci valoarea este $${c0 === 1 ? '' : `${c0}\\left(${absVal}\\right)`}${c0 === 1 ? `${absVal}` : ''}${loose}${t === 0 ? '' : ` ${sgn(t)} ${Math.abs(t)}`} = ${R}$ (radicalul se reduce).`
  return { tex, steps, val: c0 * Math.abs(u - w) + looseV + t }
}

/** p. 68, ex. 11: the geometric mean of two integers hidden in expressions with moduli */
export function meanAbsCancel(rng: Rng): Made {
  const its = Array.from({ length: 2 }, () => {
    const g = int(rng, 1, 3)
    const [s, t] = [int(rng, 1, 4), int(rng, 1, 4)]
    const [Ra, Rb] = [g * s * s, g * t * t === g * s * s ? g * (t + 1) * (t + 1) : g * t * t]
    return { Ra, Rb, a: cancelExpr(rng, Ra, false), b: cancelExpr(rng, Rb, false), mg: root(Ra * Rb), mgV: Math.sqrt(Ra * Rb) }
  })
  return {
    text: `Calculați media geometrică a numerelor: ${its.map((i, k) => `${L[k]}) $a = ${i.a.tex}$ și $b = ${i.b.tex}$`).join('; ')}.`,
    solution: solItems(
      its.map((i) => `Pentru $a$: ${i.a.steps} Pentru $b$: ${i.b.steps} Atunci $m_g = \\sqrt{a \\cdot b} = \\sqrt{${i.Ra} \\cdot ${i.Rb}} = \\sqrt{${i.Ra * i.Rb}} = ${i.mg}$.`),
    ),
    verify: () => its.every((i) => close(i.a.val, i.Ra) && close(i.b.val, i.Rb) && close(Math.sqrt(i.a.val * i.b.val), i.mgV)),
  }
}

// ───────────────────────── expressions with fractions and radicals ─────────────────────────

/** k√m(c1/√ra − c2/√rb) + a loose radical: the value is k·c1·√rb */
function groupExpr(rng: Rng, ra: number, rb: number) {
  const k = int(rng, 1, 3)
  const [c1, c2] = [int(rng, 1, 4), int(rng, 1, 4)]
  const mm = ra * rb
  const kc2 = k * c2
  const w = pick(rng, [1, 2, 3].filter((x) => kc2 % x === 0))
  const j = kc2 / w
  const grp = `${rad(k, mm)}\\left(\\frac{${c1}}{\\sqrt{${ra}}} - \\frac{${c2}}{\\sqrt{${rb}}}\\right)`
  const loose = rad(j, ra * w * w)
  const tex = rng() < 0.5 ? `${grp} + ${loose}` : `${loose} + ${grp}`
  const v = k * Math.sqrt(mm) * (c1 / Math.sqrt(ra) - c2 / Math.sqrt(rb)) + j * Math.sqrt(ra * w * w)
  const steps = `$${rad(k, mm)} \\cdot \\frac{${c1}}{\\sqrt{${ra}}} = ${rad(k * c1, rb)}$, $${rad(k, mm)} \\cdot \\frac{${c2}}{\\sqrt{${rb}}} = ${rad(kc2, ra)}$ și $${loose} = ${rad(kc2, ra)}$, deci valoarea este $${rad(k * c1, rb)} - ${rad(kc2, ra)} + ${rad(kc2, ra)} = ${rad(k * c1, rb)}$.`
  return { tex, steps, E: rtE(k * c1, 1, rb), v }
}

/** k1√m(c1/√ra − c2/√rb) − k2√m(c3/√ra − c4/√rb), with k1 = c4, k2 = c2: the √ra cancels */
function twoGroups(rng: Rng, ra: number, rb: number) {
  const [c2, c4] = [int(rng, 1, 3), int(rng, 1, 3)]
  const [k1, k2] = [c4, c2]
  let c1 = 1
  let c3 = 1
  for (;;) {
    c1 = int(rng, 1, 5)
    c3 = int(rng, 1, 4)
    if (k1 * c1 > k2 * c3) break
  }
  const mm = ra * rb
  const g = (k: number, x: number, y: number) => `${rad(k, mm)}\\left(\\frac{${x}}{\\sqrt{${ra}}} - \\frac{${y}}{\\sqrt{${rb}}}\\right)`
  const tex = `${g(k1, c1, c2)} - ${g(k2, c3, c4)}`
  const v = k1 * Math.sqrt(mm) * (c1 / Math.sqrt(ra) - c2 / Math.sqrt(rb)) - k2 * Math.sqrt(mm) * (c3 / Math.sqrt(ra) - c4 / Math.sqrt(rb))
  const E = rtE(k1 * c1 - k2 * c3, 1, rb)
  const steps = `Înmulțim: $${rad(k1, mm)} \\cdot \\frac{${c1}}{\\sqrt{${ra}}} = ${rad(k1 * c1, rb)}$, $${rad(k1, mm)} \\cdot \\frac{${c2}}{\\sqrt{${rb}}} = ${rad(k1 * c2, ra)}$, $${rad(k2, mm)} \\cdot \\frac{${c3}}{\\sqrt{${ra}}} = ${rad(k2 * c3, rb)}$, $${rad(k2, mm)} \\cdot \\frac{${c4}}{\\sqrt{${rb}}} = ${rad(k2 * c4, ra)}$. Deci valoarea este $${rad(k1 * c1, rb)} - ${rad(k1 * c2, ra)} - ${rad(k2 * c3, rb)} + ${rad(k2 * c4, ra)} = ${exactTex(E)}$.`
  return { tex, steps, E, v }
}

const TWO_ASK = 'Calculați valoarea fiecăruia dintre numerele reale scrise mai jos și, la fiecare caz în parte, media aritmetică, respectiv media geometrică a numerelor reale $a$ și $b$'
const pairRadicals = (rng: Rng) => shuffle(rng, BASE).slice(0, 2)

/** p. 68, ex. 12 a): two numbers a and b with the same radical, as a bracket times a radical plus a radical */
export function meanGroupA(rng: Rng): Made {
  const [ra, rb] = pairRadicals(rng)
  const a = groupExpr(rng, ra, rb)
  const b = groupExpr(rng, ra, rb)
  const mp = meansPart(a.E, b.E)
  return {
    text: `${TWO_ASK}: $a = ${a.tex}$ și $b = ${b.tex}$.`,
    solution: lines(`Pentru $a$: ${a.steps}`, `Pentru $b$: ${b.steps}`, `Deci $a = ${exactTex(a.E)}$ și $b = ${exactTex(b.E)}$.`, mp.sol),
    verify: () => mp.ok(a.v, b.v),
  }
}

/** p. 68, ex. 13 a): a difference of two brackets times radicals, and a number of the previous kind */
export function meanTwoGroups(rng: Rng): Made {
  const [ra, rb] = pairRadicals(rng)
  const a = twoGroups(rng, ra, rb)
  const b = groupExpr(rng, ra, rb)
  const mp = meansPart(a.E, b.E)
  return {
    text: `${TWO_ASK}: $a = ${a.tex}$ și $b = ${b.tex}$.`,
    solution: lines(`Pentru $a$: ${a.steps}`, `Pentru $b$: ${b.steps}`, `Deci $a = ${exactTex(a.E)}$ și $b = ${exactTex(b.E)}$.`, mp.sol),
    verify: () => mp.ok(a.v, b.v),
  }
}

/** one term of a sum with the radical √R: c/√(R·w²) or √(R·w²) */
function termOf(rng: Rng, R: number, onlyFrac: boolean) {
  if (onlyFrac || rng() < 0.6) {
    const w = int(rng, 1, 3)
    const j = int(rng, 1, 6)
    const N = R * w * w
    return { tex: `\\frac{${j * w}}{\\sqrt{${N}}}`, E: rtE(j, R, R), v: (j * w) / Math.sqrt(N) }
  }
  const w = int(rng, 1, 4)
  return { tex: `\\sqrt{${R * w * w}}`, E: rtE(w, 1, R), v: w * Math.sqrt(R) }
}
/** a sum of three terms with the radical √R, positive */
function sumTerms(rng: Rng, R: number, onlyFrac: boolean) {
  for (let t = 0; ; t++) {
    const terms = Array.from({ length: 3 }, () => termOf(rng, R, onlyFrac))
    const ss = terms.map((_, i) => (i === 0 || t > 30 ? 1 : pick(rng, [1, -1])))
    const E = terms.reduce((acc, x, i) => addExact(acc, x.E, ss[i]), new Map() as Exact)
    const v = terms.reduce((acc, x, i) => acc + ss[i] * x.v, 0)
    if (v <= 1e-6) continue
    const tex = terms.map((x, i) => (i === 0 ? '' : ` ${sgn(ss[i])} `) + x.tex).join('')
    const simp = terms.map((x) => `$${x.tex} = ${exactTex(x.E)}$`).join('; ')
    return { tex, E, v, simp }
  }
}

/** p. 68, ex. 12 b), 13 b): sums of fractions and radicals divided by a number with a radical */
export function meanFractionsDivided(rng: Rng): Made {
  const K = pick(rng, BASE)
  const others = BASE.filter((x) => x !== K)
  const mk = () => {
    const R = pick(rng, others)
    const s = R * K
    const S = sumTerms(rng, R, false)
    const [e, f] = [int(rng, 1, 4), int(rng, 2, 9)]
    const D = `\\frac{${co(e)}\\sqrt{${s}}}{${f}}`
    const E = divRootE(S.E, e, f, s)
    return { S, D, E, s, e, f, v: S.v / ((e / f) * Math.sqrt(s)), tex: `\\left(${S.tex}\\right) : ${D}` }
  }
  const a = mk()
  const b = mk()
  const mp = meansPart(a.E, b.E)
  const part = (x: ReturnType<typeof mk>, n: string) =>
    `Pentru $${n}$: ${x.S.simp}. Suma este $${exactTex(x.S.E)}$, iar $${n} = ${exactTex(x.S.E)} : ${x.D} = ${exactTex(x.S.E)} \\cdot \\frac{${x.f}}{${co(x.e)}\\sqrt{${x.s}}} = ${exactTex(x.E)}$.`
  return {
    text: `${TWO_ASK}: $a = ${a.tex}$ și $b = ${b.tex}$.`,
    solution: lines(part(a, 'a'), part(b, 'b'), mp.sol),
    verify: () => mp.ok(a.v, b.v) && close(exactValue(a.S.E), a.S.v) && close(exactValue(b.S.E), b.S.v),
  }
}

/** p. 68, ex. 19: rational numbers a and b from an identity with a root */
export function rationalPair(rng: Rng): Made {
  const k = int(rng, 1, 6)
  let a = int(rng, -5, 8)
  while (a === k) a = int(rng, -5, 8)
  const c = int(rng, -4, 6)
  const m = int(rng, 2, 4)
  const s = int(rng, 1, 3)
  const r = pick(rng, [2, 3, 5, 6, 7])
  const n = (m - 1) * a - c
  const b = m * s
  const Ex = c === 0 ? 'x' : `x ${sgn(c)} ${Math.abs(c)}`
  return {
    text: `Se consideră expresia $E(x) = \\frac{${Ex}}{x - ${k}}$, pentru orice $x \\in \\mathbb{R} \\setminus \\{${k}\\}$. Determinați valorile numerelor raționale $a$ și $b$ pentru care $(a - ${k})E(a) = ${co(m)}\\left(a - ${rad(s, r)}\\right) + b\\sqrt{${r}} ${sgn(-n)} ${Math.abs(n)}$.`,
    solution: lines(
      `Avem $(a - ${k})E(a) = (a - ${k}) \\cdot \\frac{${c === 0 ? 'a' : `a ${sgn(c)} ${Math.abs(c)}`}}{a - ${k}} = ${c === 0 ? 'a' : `a ${sgn(c)} ${Math.abs(c)}`}$, deoarece $a \\neq ${k}$.`,
      `Egalitatea devine $${c === 0 ? 'a' : `a ${sgn(c)} ${Math.abs(c)}`} = ${co(m)}a - ${m * s}\\sqrt{${r}} + b\\sqrt{${r}} ${sgn(-n)} ${Math.abs(n)}$, adică $${c === 0 ? 'a' : `a ${sgn(c)} ${Math.abs(c)}`} = (${co(m)}a ${sgn(-n)} ${Math.abs(n)}) + (b - ${m * s})\\sqrt{${r}}$.`,
      `Numerele $a$ și $b$ sunt raționale, iar $\\sqrt{${r}}$ este irațional, deci $b - ${m * s} = 0$, adică $b = ${b}$, și $${c === 0 ? 'a' : `a ${sgn(c)} ${Math.abs(c)}`} = ${co(m)}a ${sgn(-n)} ${Math.abs(n)}$, de unde $${m - 1}a = ${n + c}$ și $a = ${a}$.`,
    ),
    verify: () => {
      const lhs = (a - k) * ((a + c) / (a - k))
      const rhs = m * (a - s * Math.sqrt(r)) + b * Math.sqrt(r) - n
      return close(lhs, rhs) && (m - 1) * a === n + c && b === m * s
    },
  }
}

// ───────────────────────── p. 69–70: recapitulation ─────────────────────────

const RECAP_ASK = (a: string, b: string) =>
  lines(`Se consideră numerele reale $a = ${a}$ și $b = ${b}$.`, 'a) Calculați valorile numerelor reale $a$ și $b$.', 'b) Calculați media aritmetică și media geometrică a numerelor reale $a$ și $b$.')

/** p. 69, ex. 1, 2: brackets of fractions with radicals divided by 1/d and by 1/√s */
export function recapInverseSums(rng: Rng): Made {
  const [Ra, Rb] = pairRadicals(rng)
  const Sa = sumTerms(rng, Ra, true)
  const Sb = sumTerms(rng, Rb, true)
  const d = int(rng, 2, 4)
  const s = Ra * Rb
  const aE = scaleE(Sa.E, d)
  const bE = mulE(Sb.E, rtE(1, 1, s))
  const mp = meansPart(aE, bE)
  const av = Sa.v * d
  const bv = Sb.v * Math.sqrt(s)
  const sol = lines(
    `Pentru $a$: ${Sa.simp}. Suma este $${exactTex(Sa.E)}$, iar $a = ${exactTex(Sa.E)} : \\frac{1}{${d}} = ${d} \\cdot ${pr(exactTex(Sa.E))} = ${exactTex(aE)}$.`,
    `Pentru $b$: ${Sb.simp}. Suma este $${exactTex(Sb.E)}$, iar $b = ${exactTex(Sb.E)} : \\frac{1}{\\sqrt{${s}}} = \\sqrt{${s}} \\cdot ${pr(exactTex(Sb.E))} = ${exactTex(bE)}$.`,
    mp.sol,
  )
  return {
    text: RECAP_ASK(`\\left(${Sa.tex}\\right) : \\frac{1}{${d}}`, `\\left(${Sb.tex}\\right) : \\frac{1}{\\sqrt{${s}}}`),
    solution: sol,
    verify: () => mp.ok(av, bv) && close(exactValue(Sa.E), Sa.v) && close(exactValue(Sb.E), Sb.v),
  }
}

/** p. 69, ex. 3–5: differences of products of brackets and radicals */
export function recapGroups(rng: Rng): Made {
  const [ra, rb] = pairRadicals(rng)
  const a = twoGroups(rng, ra, rb)
  const b = twoGroups(rng, ra, rb)
  const mp = meansPart(a.E, b.E)
  return {
    text: RECAP_ASK(a.tex, b.tex),
    solution: lines(`Pentru $a$: ${a.steps}`, `Pentru $b$: ${b.steps}`, mp.sol),
    verify: () => mp.ok(a.v, b.v),
  }
}

/** p. 69 ex. 6, p. 70 ex. 7–9: moduli, roots of squares and fractions with radicals */
export function recapAbs(rng: Rng): Made {
  const Ra = int(rng, 2, 25)
  const Rb = int(rng, 2, 25)
  const a = cancelExpr(rng, Ra, true)
  const b = cancelExpr(rng, Rb, true)
  const aE = exact(Ra, 1)
  const bE = exact(Rb, 1)
  const [ma, mgRoot] = [q(Ra + Rb, 2), root(Ra * Rb)]
  return {
    text: RECAP_ASK(a.tex, b.tex),
    solution: lines(
      `Pentru $a$: ${a.steps}`,
      `Pentru $b$: ${b.steps}`,
      `Deci $a = ${Ra}$ și $b = ${Rb}$.`,
      `$m_a = \\frac{${Ra} + ${Rb}}{2} = ${fq(ma, 'dec')}$ și $m_g = \\sqrt{${Ra} \\cdot ${Rb}} = \\sqrt{${Ra * Rb}} = ${mgRoot}$.`,
    ),
    verify: () => close(a.val, Ra) && close(b.val, Rb) && close(exactValue(aE), a.val) && close(exactValue(bE), b.val) && close(Math.sqrt(a.val * b.val), Math.sqrt(Ra * Rb)),
  }
}

// ───────────────────────── 7. Probleme de matematică aplicată ─────────────────────────

const dec1 = (n10: number) => (n10 % 10 === 0 ? String(n10 / 10) : `${Math.floor(n10 / 10)}{,}${n10 % 10}`)
const M2 = (n: number) => `$${n}\\text{ m}^2$`

/** p. 70, ex. 1: pieces of a rectangle laid out as a square */
export function applRectsSquare(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 2, 15)
    const b = int(rng, 2, 20)
    if (a === b) continue
    const [k, f] = rootParts(a * b)
    const ts = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((t) => f * t * t >= 12 && f * t * t <= 150)
    if (ts.length === 0) continue
    const n = f * pick(rng, ts) ** 2
    const side = Math.sqrt(n * a * b)
    return {
      text: `Se așază ${de(n)} piese sub formă dreptunghiulară cu dimensiunile de ${a} cm și ${b} cm, astfel încât să se obțină un pătrat. Care va fi latura pătratului astfel obținut?`,
      solution: lines(
        `Aria unei piese este $${a} \\cdot ${b} = ${a * b}\\text{ cm}^2$, deci aria pătratului este $${n} \\cdot ${a * b} = ${n * a * b}\\text{ cm}^2$.`,
        `Latura pătratului este $\\ell = \\sqrt{${n * a * b}} = ${Math.round(side)}\\text{ cm}$.`,
      ),
      verify: () => Number.isInteger(side) && side * side === n * a * b && k * k * f === a * b,
    }
  }
}

/** p. 70, ex. 2: how much the side of a square must grow so that the area grows by a given amount */
export function applSquareGrow(rng: Rng): Made {
  const s1 = int(rng, 3, 25)
  const d = int(rng, 1, 6)
  const s2 = s1 + d
  const grow = s2 * s2 - s1 * s1
  return {
    text: `Un ring de dans sub forma unui pătrat are suprafața de ${M2(s1 * s1)}. Cu cât trebuie mărită latura pătratului astfel încât ringul să își mărească suprafața cu ${M2(grow)}?`,
    solution: lines(
      `Latura inițială este $\\sqrt{${s1 * s1}} = ${s1}\\text{ m}$.`,
      `Noua suprafață este $${s1 * s1} + ${grow} = ${s2 * s2}\\text{ m}^2$, deci noua latură este $\\sqrt{${s2 * s2}} = ${s2}\\text{ m}$.`,
      `Latura trebuie mărită cu $${s2} - ${s1} = ${d}\\text{ m}$.`,
    ),
    verify: () => Math.sqrt(s1 * s1 + grow) - Math.sqrt(s1 * s1) === d,
  }
}

/** p. 70, ex. 3: the number of posts of a fence around a square yard */
export function applFencePosts(rng: Rng): Made {
  for (;;) {
    const s = int(rng, 8, 50)
    const d10 = pick(rng, [12, 15, 16, 20, 24, 25, 30, 32, 40, 48, 50])
    if ((40 * s) % d10 !== 0) continue
    const posts = (40 * s) / d10
    return {
      text: `Suprafața unei curți sub formă de pătrat este de ${M2(s * s)}. Curtea se înconjoară cu un gard ai cărui stâlpi de susținere se așază la distanța de $${dec1(d10)}\\text{ m}$ între ei. De câți stâlpi este nevoie pentru a realiza gardul?`,
      solution: lines(
        `Latura curții este $\\sqrt{${s * s}} = ${s}\\text{ m}$, deci perimetrul este $4 \\cdot ${s} = ${4 * s}\\text{ m}$.`,
        `Gardul se închide, deci numărul de stâlpi este egal cu numărul de intervale: $${4 * s} : ${dec1(d10)} = ${posts}$ stâlpi.`,
      ),
      verify: () => Math.abs(Math.sqrt(s * s) * 4 / (d10 / 10) - posts) < 1e-9,
    }
  }
}

/** p. 70, ex. 4: two fences of equal areas, a rectangle and a square, and the difference of their costs */
export function applTwoFences(rng: Rng): Made {
  for (;;) {
    const [u, s, t] = [int(rng, 1, 4), int(rng, 1, 5), int(rng, 1, 5)]
    if (s === t) continue
    const [a, b] = [u * s * s, u * t * t]
    const side = u * s * t
    const price = int(rng, 20, 90)
    const [P1, P2] = [2 * (a + b), 4 * side]
    const diff = (P1 - P2) * price
    return {
      text: `Două spații de joacă pentru copii au suprafețe egale. Unul este sub formă de dreptunghi cu dimensiunile de ${a} m și de ${b} m, iar celălalt este sub formă de pătrat. Fiecare spațiu se împrejmuiește cu un gard. Știind că 1 m de gard costă ${price} lei, cu cât costă mai mult un gard decât celălalt?`,
      solution: lines(
        `Aria dreptunghiului este $${a} \\cdot ${b} = ${a * b}\\text{ m}^2$, deci latura pătratului este $\\sqrt{${a * b}} = ${side}\\text{ m}$.`,
        `Perimetrul dreptunghiului este $2 \\cdot (${a} + ${b}) = ${P1}\\text{ m}$, iar al pătratului este $4 \\cdot ${side} = ${P2}\\text{ m}$.`,
        `Gardul dreptunghiului este mai lung cu $${P1} - ${P2} = ${P1 - P2}\\text{ m}$, deci costă mai mult cu $${P1 - P2} \\cdot ${price} = ${diff}$ lei.`,
      ),
      verify: () => Math.sqrt(a * b) === side && P1 > P2 && diff === (2 * (a + b) - 4 * Math.sqrt(a * b)) * price,
    }
  }
}

/** p. 70, ex. 5: the side of a square floor covered with tiles from boxes */
export function applTiles(rng: Rng): Made {
  for (let t = 0; ; t++) {
    const a = int(rng, 10, 40)
    const b = int(rng, 10, 60)
    if (a === b) continue
    const [k, f] = rootParts(a * b)
    const ts = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((x) => f * x * x >= 60 && f * x * x <= 600)
    if (ts.length === 0) continue
    const N = f * pick(rng, ts) ** 2
    const sizes = [5, 6, 8, 10, 12, 15, 20, 25].filter((c) => N % c === 0 && N / c >= 4 && N / c <= 60)
    if (sizes.length === 0 && t < 500) continue
    if (sizes.length === 0) continue
    const c = pick(rng, sizes)
    const boxes = N / c
    const side = Math.sqrt(N * a * b)
    return {
      text: `Podeaua unei încăperi de forma unui pătrat se acoperă cu plăci de gresie având dimensiunile de ${a} cm lățime și ${b} cm lungime. Se știe că s-au cumpărat ${de(boxes)} cutii de gresie și că fiecare cutie conține ${c} plăci. Care este dimensiunea podelei?`,
      solution: lines(
        `Numărul de plăci este $${boxes} \\cdot ${c} = ${N}$, iar aria unei plăci este $${a} \\cdot ${b} = ${a * b}\\text{ cm}^2$.`,
        `Aria podelei este $${N} \\cdot ${a * b} = ${N * a * b}\\text{ cm}^2$, deci latura ei este $\\sqrt{${N * a * b}} = ${Math.round(side)}\\text{ cm}$.`,
      ),
      verify: () => Number.isInteger(side) && side * side === boxes * c * a * b && k * k * f === a * b,
    }
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-f-shortcuts', label: 'Formule de calcul prescurtat cu radicali (Mate 2000+)', topic: 'Algebră', joins: 'vii-real-mul-div',
    forms: {
      1: [],
      2: [binomSquares, conjugateTwo, conjugateThree, compoundSimple],
      3: [compoundSums, compoundNatural, compoundSquaredSum, compoundIntegerX, compoundSetZ],
    },
  },
  {
    id: 'vii-m2000-f-geometric', label: 'Media geometrică și media aritmetică (Mate 2000+)', topic: 'Algebră', joins: 'vii-geometric-mean',
    forms: {
      1: [meanPairs, harmonicChain, unknownFromGeo],
      2: [meanExprProportion, meanExprPair, meanAbsPair, meanFromOne, meanConjPair],
      3: [meanPerimeter, meanAbsCancel, meanGroupA, meanTwoGroups, meanFractionsDivided, rationalPair],
    },
  },
  {
    id: 'vii-m2000-f-recap', label: 'Recapitulare: media aritmetică și geometrică (Mate 2000+)', topic: 'Algebră', joins: 'vii-weighted-mean',
    forms: {
      1: [],
      2: [recapInverseSums, recapGroups],
      3: [recapAbs],
    },
  },
  {
    id: 'vii-m2000-f-applied', label: 'Probleme aplicate: pătrate și dreptunghiuri (Mate 2000+)', topic: 'Algebră', joins: 'vii-square-equation',
    forms: {
      1: [],
      2: [applRectsSquare, applSquareGrow, applFencePosts],
      3: [applTwoFences, applTiles],
    },
  },
]

export type { Form }
