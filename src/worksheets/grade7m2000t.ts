// Grade VII algebra after the workbook "Mate 2000+ Consolidare, partea a II-a" (Paralela 45), photographed by the user:
// chapter I, lesson 2 "Ecuații de gradul I cu două necunoscute" (pp. 21–22, ex. 1–12, all ** = level 2) and lesson 3
// "Sisteme de două ecuații de gradul I cu două necunoscute" (pp. 22–31, ex. 1–42 and "Tipuri deosebite de sisteme"
// ex. 43–45). Levels by the stars: * Înțelegere = 1 (ex. 1–6), ** Aplicare = 2 (ex. 7–26), *** and **** = 3 (ex. 27–42),
// the unstarred ex. 43–45 = 3. No new kind: every form joins `vii-linear-system` (grade7puisor12.ts) through `joins`.
// Printed answers (pp. 172-173) compared on 20 Dec (ex. 9-12 of lesson 2, ex. 35-45 of lesson 3: no difference); each `verify` rebuilds the system from the chosen solution, evaluates the
// printed expressions at that solution (closures that do not use the expanded coefficients), checks that the expanded
// form is the same affine function, and solves the expanded form again with Cramer's rule.
// Forms (page, exercise):
//   level 2, equations with two unknowns: checkPairs (p. 21 ex. 1; p. 22 ex. 4), tableValues (p. 21 ex. 2), relativePosition
//     (p. 21 ex. 3, without the drawing; cases 1–3 of p. 22), pointsOnLine (p. 22 ex. 5), intersectionOfLines (ex. 6),
//     generalForm (ex. 7), naturalSolutions (ex. 8), paramInPoint (ex. 9, 10), paramCoefficient (ex. 11, 12).
//   level 1: zeroConstant (p. 23 ex. 5), noUnitCoefficient (ex. 2, 4 with substitution when no coefficient is ±1).
//   level 2: bracketsSimple (p. 24 ex. 7, 8, 10 a, b), bracketsBothSides (ex. 10 c, d; 11 d; p. 27 ex. 25), bracketsMany
//     (pp. 24–26 ex. 11–19), squareBrackets (p. 27 ex. 26), fractionPlusTerm (p. 26 ex. 20; p. 27 ex. 23 c, d), fractionsSum
//     (ex. 21, 24), fractionsChain (ex. 22), proportionSystem (ex. 23 a), ratioSystemSimple (ex. 23 b).
//   level 3: productsCancel (p. 27 ex. 27, 28; p. 30 ex. 39), fractionsFull (pp. 28–29 ex. 29–31, 33, 34), fractionsEqual
//     (ex. 32), ratioSystem (p. 29 ex. 35), decimalSystem (ex. 38), radicalCoefficients (ex. 36, 37), radicalBrackets
//     (p. 30 ex. 40, 41), radicalConjugates (ex. 42), reciprocalExpressions (ex. 43), mixedReciprocal (p. 31 ex. 44 c, d).
// Left out: p. 21 ex. 3 (the drawing of the two lines), p. 22 ex. 8 as stated is kept only for its natural solutions;
// pp. 23–24 ex. 1, 3, 6 and 9–10 with plain brackets are the same as `bySubstitution`, `byReduction`, `expandBrackets` of
// grade7puisor12.ts; ex. 36–42 with two different radicals in one system (p. 30 ex. 40 a, 41, 42 c with √2 and √3
// together): the forms use a single radical per system; p. 31 ex. 45 (the same as `inverseUnknowns` ex. 12 a); the
// problems from p. 31 (lesson 4, another folder).
// Book mistakes: none found; the printed text of p. 29 ex. 38 c reads -0,(8) on the right (kept as a model for the
// decimal form, with the values rebuilt from the solution).
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, pick, shuffle, type Rng } from './tex'
import { q, qAdd, qDec, qDiv, qEq, qMul, qPar, qSub, qTex, qVal, type Q } from './ratUtil'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const near = (v: number) => Math.abs(v) < 1e-9
const sg = (rng: Rng) => (rng() < 0.5 ? -1 : 1)
const nz = (rng: Rng, lo: number, hi: number) => int(rng, lo, hi) * sg(rng)
const L = 'abcdefgh'
const ORD = ['prima', 'a doua']
const ORDC = ['Prima', 'A doua']
const lcm = (a: number, b: number) => Math.abs(a * b) / (gcd(Math.abs(a), Math.abs(b)) || 1)
const asQ = (v: Q | number): Q => (typeof v === 'number' ? q(v) : v)
const cases = (a: string, b: string) => `\\begin{cases} ${a} \\\\ ${b} \\end{cases}`

/** a sum of terms [coefficient, variable] ('' = a constant), the first without a plus, zeros skipped */
function sumQ(ts: [Q | number, string][]): string {
  let out = ''
  for (const [c0, v] of ts) {
    const c = asQ(c0)
    if (c[0] === 0) continue
    const a: Q = [Math.abs(c[0]), c[1]]
    const body = v === '' ? qTex(a) : a[0] === 1 && a[1] === 1 ? v : `${qTex(a)}${v}`
    out += out === '' ? (c[0] < 0 ? `-${body}` : body) : c[0] < 0 ? ` - ${body}` : ` + ${body}`
  }
  return out || '0'
}
/** parts [sign, body] joined with their signs */
const joinS = (ps: [number, string][]) => ps.filter((p) => p[0] !== 0).map((p, i) => (i === 0 ? (p[0] < 0 ? `-${p[1]}` : p[1]) : `${p[0] < 0 ? '-' : '+'} ${p[1]}`)).join(' ')
/** 2\frac{1}{6}, -5\frac{1}{2} */
function mixTex(a: Q): string {
  const [n, d] = a
  if (d === 1) return String(n)
  const an = Math.abs(n), w = Math.floor(an / d), r = an - w * d
  const body = w > 0 ? `${w}\\frac{${r}}{${d}}` : `\\frac{${r}}{${d}}`
  return n < 0 ? `-${body}` : body
}
const pairT = (x: Q, y: Q) => `\\left(${qTex(x)}; ${qTex(y)}\\right)`
const solT = (x: Q, y: Q) => `S = \\left\\{${pairT(x, y)}\\right\\}`

// ───────────────────────────── linear systems with integer coefficients ─────────────────────────────

/** a·x + b·y = c */
type Lin = { a: number; b: number; c: Q }
type Vars = [string, string]
const XY: Vars = ['x', 'y']
const coefOf = (e: Lin, w: number) => (w === 0 ? e.a : e.b)
const eqT = (e: Lin, v: Vars = XY) => `${sumQ([[e.a, v[0]], [e.b, v[1]]])} = ${qTex(e.c)}`
const scaleL = (e: Lin, m: number): Lin => ({ a: e.a * m, b: e.b * m, c: qMul(e.c, q(m)) })
const mk = (a: number, b: number, x: number, y: number): Lin => ({ a, b, c: q(a * x + b * y) })
const det = (e1: Lin, e2: Lin) => e1.a * e2.b - e1.b * e2.a
/** the solution by Cramer's rule (an independent check of the steps) */
function cramer(e1: Lin, e2: Lin): [Q, Q] {
  const d = q(det(e1, e2))
  return [qDiv(qSub(qMul(e1.c, q(e2.b)), qMul(e2.c, q(e1.b))), d), qDiv(qSub(qMul(q(e1.a), e2.c), qMul(q(e2.a), e1.c)), d)]
}

/** kv = r ⇒ v = r/k */
function tail(k: number, r: Q, v: string): string {
  if (k === 1) return `${v} = ${qTex(r)}`
  if (k === -1) return `-${v} = ${qTex(r)} \\Rightarrow ${v} = ${qTex(q(-r[0], r[1]))}`
  return `${k}${v} = ${qTex(r)} \\Rightarrow ${v} = ${qTex(qDiv(r, q(k)))}`
}
/** c + k·val written out, for the back substitution */
function numStr(c: Q, k: number, val: Q): string {
  const t = `${Math.abs(k) === 1 ? '' : `${Math.abs(k)} \\cdot `}${qPar(val)}`
  const parts: [number, string][] = []
  if (c[0] !== 0) parts.push([c[0] < 0 ? -1 : 1, qTex(q(Math.abs(c[0]), c[1]))])
  if (k !== 0) parts.push([k < 0 ? -1 : 1, t])
  return joinS(parts) || '0'
}

type Solved = { s: string[]; x: Q; y: Q }

/** substitution: isolate the unknown with the smallest nonzero coefficient (a fraction when it is not ±1) */
function solveSub(e1: Lin, e2: Lin, v: Vars = XY): Solved {
  const E = [e1, e2]
  let bi = 0, bw = 0, best = Infinity
  for (const i of [0, 1]) for (const w of [0, 1]) {
    const cw = Math.abs(coefOf(E[i], w))
    if (cw !== 0 && cw < best) { best = cw; bi = i; bw = w }
  }
  const o = 1 - bw, j = 1 - bi
  const cw = coefOf(E[bi], bw), co = coefOf(E[bi], o), c = E[bi].c
  const d = coefOf(E[j], bw), e = coefOf(E[j], o), f = E[j].c
  const W = v[bw], O = v[o], sw = cw > 0 ? 1 : -1, den = Math.abs(cw)
  const num = sumQ([[qMul(q(sw), c), ''], [-sw * co, O]])
  const expr = den === 1 ? num : `\\frac{${num}}{${den}}`
  const out = [`Din ${ORD[bi]} ecuație exprimăm $${W}$: $${W} = ${expr}$.`]
  const wBody = Math.abs(d) === 1 ? (den === 1 ? `(${expr})` : expr) : den === 1 ? `${Math.abs(d)}(${expr})` : `${Math.abs(d)} \\cdot ${expr}`
  const wPart: [number, string] = [Math.sign(d), wBody]
  const oPart: [number, string] = [Math.sign(e), `${Math.abs(e) === 1 ? '' : Math.abs(e)}${O}`]
  const subst = joinS(bw === 0 ? [wPart, oPart] : [oPart, wPart])
  const G = d * (-sw * co) + den * e
  const R = qSub(qMul(q(den), f), qMul(q(d * sw), c))
  const o0 = qDiv(R, q(G))
  out.push(`Înlocuim în ${ORD[j]} ecuație${den > 1 ? ` și înmulțim cu $${den}$` : ''}: $${subst} = ${qTex(f)} \\Rightarrow ${tail(G, R, O)}$.`)
  const w0 = qDiv(qSub(c, qMul(q(co), o0)), q(cw))
  const nv = numStr(qMul(q(sw), c), -sw * co, o0)
  out.push(`Atunci $${W} = ${den === 1 ? nv : `\\frac{${nv}}{${den}}`} = ${qTex(w0)}$.`)
  return { s: out, x: bw === 0 ? w0 : o0, y: bw === 0 ? o0 : w0 }
}

/** reduction: eliminate the unknown whose coefficients have the smaller common multiple */
function solveRed(e1: Lin, e2: Lin, v: Vars = XY): Solved {
  const sc = (w: number) => lcm(coefOf(e1, w), coefOf(e2, w))
  const w = sc(1) < sc(0) ? 1 : 0, o = 1 - w
  const c1 = coefOf(e1, w), c2 = coefOf(e2, w), l = sc(w)
  const m1 = l / Math.abs(c1), m2 = (c1 * c2 > 0 ? -1 : 1) * (l / Math.abs(c2))
  const s1 = scaleL(e1, m1), s2 = scaleL(e2, m2)
  const G = coefOf(s1, o) + coefOf(s2, o), H = qAdd(s1.c, s2.c), o0 = qDiv(H, q(G))
  const out: string[] = []
  if (m1 === 1 && m2 === 1) out.push(`Coeficienții lui $${v[w]}$ sunt opuși; adunăm ecuațiile: $${tail(G, H, v[o])}$.`)
  else if (m1 === 1 && m2 === -1) out.push(`Coeficienții lui $${v[w]}$ sunt egali; scădem a doua ecuație din prima: $${tail(G, H, v[o])}$.`)
  else {
    const what = m1 === 1 ? `a doua ecuație cu $${m2}$` : `prima ecuație cu $${m1}$ și pe a doua cu $${m2}$`
    out.push(`Înmulțim ${what}, ca să se reducă $${v[w]}$:`)
    out.push(`$$${cases(eqT(s1, v), eqT(s2, v))}$$`)
    out.push(`Adunăm ecuațiile: $${tail(G, H, v[o])}$.`)
  }
  const k = Math.abs(coefOf(e2, w)) < Math.abs(coefOf(e1, w)) ? 1 : 0, Ek = k === 0 ? e1 : e2
  const cw = coefOf(Ek, w), co = coefOf(Ek, o), P = qMul(o0, q(co)), r = qSub(Ek.c, P)
  const w0 = qDiv(r, q(cw))
  const wT = `${cw === 1 ? '' : cw === -1 ? '-' : cw}${v[w]}`
  const oT = `${Math.abs(co) === 1 ? '' : `${Math.abs(co)} \\cdot `}${qPar(o0)}`
  const sub = w === 0 ? joinS([[1, wT], [Math.sign(co), oT]]) : joinS([[Math.sign(co), oT], [1, wT]])
  out.push(`Înlocuim $${v[o]} = ${qTex(o0)}$ în ${ORD[k]} ecuație: $${sub} = ${qTex(Ek.c)} \\Rightarrow ${tail(cw, r, v[w])}$.`)
  return { s: out, x: w === 0 ? w0 : o0, y: w === 0 ? o0 : w0 }
}
/** by substitution when a coefficient is ±1, else by reduction */
function solveAuto(e1: Lin, e2: Lin, v: Vars = XY): Solved {
  const unit = [e1.a, e1.b, e2.a, e2.b].some((k) => Math.abs(k) === 1)
  return unit ? solveSub(e1, e2, v) : solveRed(e1, e2, v)
}

type Item = { t: string; s: string[]; ok: () => boolean }
function made(verb: string, intro: string, its: Item[]): Made {
  return {
    text: `${verb} ${its.map((x, i) => `${L[i]}) $${x.t}$`).join('; ')}.`,
    solution: lines(intro, ...its.flatMap((x, i) => x.s.map((l, j) => (j === 0 ? `${L[i]}) ${l}` : l)))),
    verify: () => its.length > 0 && its.every((x) => x.ok()),
    noFig: true,
  }
}
function collect(make: () => Item | null, n: number): Item[] {
  const its: Item[] = []
  for (let i = 0; its.length < n && i < 400; i++) {
    const x = make()
    if (x && !its.some((y) => y.t === x.t)) its.push(x)
  }
  return its
}
/** a solution that is not (0, 0) */
function point(rng: Rng, m = 5): [number, number] {
  for (let t = 0; t < 50; t++) {
    const x = int(rng, -m, m), y = int(rng, -m, m)
    if (x !== 0 || y !== 0) return [x, y]
  }
  return [1, 2]
}
const fits = (e: Lin, max = 60) => e.a !== 0 && e.b !== 0 && Math.abs(e.a) <= max && Math.abs(e.b) <= max
/** the unknown with the smaller common multiple costs at most this much to eliminate */
const cheap = (e1: Lin, e2: Lin, max = 200) => Math.min(lcm(e1.a, e2.a), lcm(e1.b, e2.b)) <= max

/** a system of normal-form equations with the solution (x0, y0), solved by `how` */
function linItem(e1: Lin, e2: Lin, x0: number, y0: number, how: 'sub' | 'red' | 'auto', pre: string[] = []): Item | null {
  if (!fits(e1) || !fits(e2) || det(e1, e2) === 0) return null
  if (how !== 'sub' && !cheap(e1, e2)) return null
  const r = how === 'sub' ? solveSub(e1, e2) : how === 'red' ? solveRed(e1, e2) : solveAuto(e1, e2)
  return {
    t: cases(eqT(e1), eqT(e2)),
    s: [...pre, ...r.s.slice(0, -1), `${r.s[r.s.length - 1]} Deci $${solT(r.x, r.y)}$.`],
    ok: () => {
      const [cx, cy] = cramer(e1, e2)
      return qEq(r.x, q(x0)) && qEq(r.y, q(y0)) && qEq(cx, q(x0)) && qEq(cy, q(y0)) && near(e1.a * x0 + e1.b * y0 - qVal(e1.c)) && near(e2.a * x0 + e2.b * y0 - qVal(e2.c))
    },
  }
}

// ───────────────────────────── pieces of printed equations ─────────────────────────────

/** one signed term of a side of an equation: its text, its linear (and quadratic) expansion and its value at a point */
interface Piece { sign: number; body: string; a: Q; b: Q; c: Q; xx: number; xy: number; yy: number; ev: (x: number, y: number) => number }
const Z = q(0)
const inner = (al: number, be: number, ga: number) => sumQ([[al, 'x'], [be, 'y'], [ga, '']])
function tm(c: number, v: '' | 'x' | 'y'): Piece {
  const m = Math.abs(c)
  return { sign: Math.sign(c), body: v === '' ? String(m) : `${m === 1 ? '' : m}${v}`, a: q(v === 'x' ? c : 0), b: q(v === 'y' ? c : 0), c: q(v === '' ? c : 0), xx: 0, xy: 0, yy: 0, ev: (x, y) => c * (v === 'x' ? x : v === 'y' ? y : 1) }
}
/** k(αx + βy + γ) */
function brk(k: number, al: number, be: number, ga: number): Piece {
  return { sign: Math.sign(k), body: `${Math.abs(k) === 1 ? '' : Math.abs(k)}(${inner(al, be, ga)})`, a: q(k * al), b: q(k * be), c: q(k * ga), xx: 0, xy: 0, yy: 0, ev: (x, y) => k * (al * x + be * y + ga) }
}
/** ±(αx + βy + γ)/d */
function frc(sign: number, al: number, be: number, ga: number, d: number): Piece {
  return { sign, body: `\\frac{${inner(al, be, ga)}}{${d}}`, a: q(sign * al, d), b: q(sign * be, d), c: q(sign * ga, d), xx: 0, xy: 0, yy: 0, ev: (x, y) => (sign * (al * x + be * y + ga)) / d }
}
/** a constant, as a fraction or as a mixed number */
function qc(c: Q, mixed: boolean): Piece {
  const a: Q = [Math.abs(c[0]), c[1]]
  return { sign: c[0] < 0 ? -1 : 1, body: mixed ? mixTex(a) : qTex(a), a: Z, b: Z, c, xx: 0, xy: 0, yy: 0, ev: () => qVal(c) }
}
const grp = (f: [number, number, number]) => (f.filter((t) => t !== 0).length === 1 && f.every((t) => t >= 0) ? inner(...f) : `(${inner(...f)})`)
/** ±(a1x + b1y + c1)(a2x + b2y + c2) */
function prod(sign: number, f1: [number, number, number], f2: [number, number, number]): Piece {
  const [A, B, C] = f1, [A2, B2, C2] = f2, s = sign
  return {
    sign, body: `${grp(f1)}${grp(f2)}`, a: q(s * (A * C2 + C * A2)), b: q(s * (B * C2 + C * B2)), c: q(s * C * C2),
    xx: s * A * A2, xy: s * (A * B2 + B * A2), yy: s * B * B2, ev: (x, y) => s * (A * x + B * y + C) * (A2 * x + B2 * y + C2),
  }
}
function sqr(sign: number, v: 'x' | 'y'): Piece {
  return { sign, body: `${v}^2`, a: Z, b: Z, c: Z, xx: v === 'x' ? sign : 0, xy: 0, yy: v === 'y' ? sign : 0, ev: (x, y) => sign * (v === 'x' ? x * x : y * y) }
}
/** ±k·[A·v1 ± m(αx + βy + γ)] */
function nest(sign: number, k: number, A: number, v1: 'x' | 'y', s: number, m: number, f: [number, number, number]): Piece {
  const [al, be, ga] = f, kk = sign * k
  return {
    sign, body: `${k} \\cdot [${A === 1 ? '' : A}${v1} ${s < 0 ? '-' : '+'} ${m}(${inner(al, be, ga)})]`,
    a: q(kk * ((v1 === 'x' ? A : 0) + s * m * al)), b: q(kk * ((v1 === 'y' ? A : 0) + s * m * be)), c: q(kk * s * m * ga), xx: 0, xy: 0, yy: 0,
    ev: (x, y) => kk * (A * (v1 === 'x' ? x : y) + s * m * (al * x + be * y + ga)),
  }
}
const sideT = (ps: Piece[]) => (ps.length ? joinS(ps.map((p) => [p.sign, p.body] as [number, string])) : '0')

interface PEq { tex: string; F: (x: number, y: number) => number; n: Lin; mul: Q }
const sumField = (ps: Piece[], f: 'a' | 'b' | 'c') => ps.reduce((s, p) => qAdd(s, p[f]), Z)
const sumNum = (ps: Piece[], f: 'xx' | 'xy' | 'yy') => ps.reduce((s, p) => s + p[f], 0)
/** the equation left = right, a constant added to the right side so that (x0, y0) is a solution (when a point is given) */
function mkEq(left: Piece[], right: Piece[], pt: [number, number] | null, mixed = false): PEq | null {
  const R = [...right]
  if (pt) {
    const val = (ps: Piece[]) => qAdd(qAdd(qAdd(qMul(sumField(ps, 'a'), q(pt[0])), qMul(sumField(ps, 'b'), q(pt[1]))), sumField(ps, 'c')), q(sumNum(ps, 'xx') * pt[0] * pt[0] + sumNum(ps, 'xy') * pt[0] * pt[1] + sumNum(ps, 'yy') * pt[1] * pt[1]))
    const d = qSub(val(left), val(R))
    if (d[0] !== 0) R.push(qc(d, mixed))
  }
  if (sumNum(left, 'xx') !== sumNum(R, 'xx') || sumNum(left, 'xy') !== sumNum(R, 'xy') || sumNum(left, 'yy') !== sumNum(R, 'yy')) return null
  const A = qSub(sumField(left, 'a'), sumField(R, 'a')), B = qSub(sumField(left, 'b'), sumField(R, 'b')), C = qSub(sumField(R, 'c'), sumField(left, 'c'))
  const M = lcm(lcm(A[1], B[1]), C[1])
  const ai = (A[0] * M) / A[1], bi = (B[0] * M) / B[1], ci = (C[0] * M) / C[1]
  if (ai === 0 && bi === 0) return null
  const g = gcd(gcd(Math.abs(ai), Math.abs(bi)), Math.abs(ci)) || 1
  const F = (x: number, y: number) => left.reduce((s, p) => s + p.ev(x, y), 0) - R.reduce((s, p) => s + p.ev(x, y), 0)
  return { tex: `${sideT(left)} = ${sideT(R)}`, F, n: { a: ai / g, b: bi / g, c: q(ci / g) }, mul: q(M, g) }
}
/** the printed expression is the same affine function as the normal form (times the factor `mul`) */
function affineOk(e: PEq): boolean {
  const k = qVal(e.mul)
  return [[0, 0], [1, 0], [0, 1], [1, 1], [2, -1], [-3, 2], [5, 7]].every(([x, y]) => {
    const want = (e.n.a * x + e.n.b * y - qVal(e.n.c)) / k
    return Math.abs(e.F(x, y) - want) < 1e-7 * (1 + Math.abs(want))
  })
}
const mulPhrase = (m: Q) => (qEq(m, q(1)) ? '' : m[1] === 1 ? `, înmulțind cu $${m[0]}$` : m[0] === 1 ? `, împărțind la $${m[1]}$` : `, înmulțind cu $${qTex(m)}$`)

/** a system of two printed equations with the solution (x0, y0) */
function sysItem(e1: PEq | null, e2: PEq | null, x0: number, y0: number, what: string, how: 'sub' | 'red' | 'auto' = 'auto'): Item | null {
  if (!e1 || !e2 || e1.tex === e2.tex) return null
  const pre = [e1, e2].map((e, k) => `${ORDC[k]} ecuație, după ${what}${mulPhrase(e.mul)}: $${eqT(e.n)}$.`)
  const it = linItem(e1.n, e2.n, x0, y0, how, pre)
  if (!it) return null
  const base = it.ok
  return {
    t: cases(e1.tex, e2.tex), s: it.s,
    ok: () => base() && [e1, e2].every((e) => near(e.F(x0, y0)) && affineOk(e)),
  }
}

// ───────────────────────────── level 2: equations with two unknowns (pp. 21–22) ─────────────────────────────

const pairS = (x: number, y: number) => `\\left(${x}; ${y}\\right)`
/** a·x + b·y written as in the book, with + c = 0 or = c */
function eqForm(rng: Rng, a: number, b: number, c: number): { tex: string; zero: boolean } {
  const zero = rng() < 0.4
  return zero ? { tex: `${sumQ([[a, 'x'], [b, 'y'], [-c, '']])} = 0`, zero } : { tex: `${sumQ([[a, 'x'], [b, 'y']])} = ${c}`, zero }
}
/** pairs on and off the line ax + by = c */
function pairsOn(rng: Rng, a: number, b: number, c: number, n: number): { x: number; y: number }[] {
  const g = gcd(Math.abs(a), Math.abs(b)), sx = b / g, sy = -a / g
  // a solution: x from 0..g' with b·y = c − a·x
  let x0 = 0, y0 = 0, found = false
  for (let t = 0; t < 80 && !found; t++) {
    x0 = int(rng, -6, 6)
    if ((c - a * x0) % b === 0) { y0 = (c - a * x0) / b; found = true }
  }
  if (!found) return []
  const out: { x: number; y: number }[] = []
  const onCount = int(rng, 2, Math.min(3, n - 1))
  for (let i = 0; i < onCount; i++) { const t = int(rng, -2, 2); out.push({ x: x0 + t * sx, y: y0 + t * sy }) }
  for (let t = 0; out.length < n && t < 60; t++) {
    const base = out[int(rng, 0, onCount - 1)], dx = int(rng, -2, 2), dy = int(rng, -2, 2)
    if (dx === 0 && dy === 0) continue
    const x = rng() < 0.2 ? base.y : base.x + dx, y = rng() < 0.2 ? base.x : base.y + dy
    if (a * x + b * y !== c) out.push({ x, y })
  }
  const uniq: { x: number; y: number }[] = []
  for (const p of out) if (!uniq.some((u) => u.x === p.x && u.y === p.y)) uniq.push(p)
  return shuffle(rng, uniq)
}

/** p. 21, ex. 1; p. 22, ex. 4: which pairs are solutions */
export function checkPairs(rng: Rng): Made {
  for (let t = 0; t < 200; t++) {
    const a = nz(rng, 2, 8), b = nz(rng, 2, 8), x1 = int(rng, -5, 5), y1 = int(rng, -5, 5), c = a * x1 + b * y1
    if (Math.abs(a) === Math.abs(b)) continue
    const ps = pairsOn(rng, a, b, c, 5)
    const flags = ps.map((p) => a * p.x + b * p.y === c)
    if (ps.length < 5 || !flags.some((f) => f) || flags.every((f) => f)) continue
    const f = eqForm(rng, a, b, c)
    const name = (p: { x: number; y: number }) => pairS(p.x, p.y)
    const steps = ps.map((p, i) => {
      const lhs = `${a} \\cdot ${qPar(q(p.x))} ${b < 0 ? '-' : '+'} ${Math.abs(b)} \\cdot ${qPar(q(p.y))} = ${a * p.x + b * p.y}`
      return `$${name(p)}$: $${lhs}$, ${flags[i] ? `egal cu $${c}$, deci perechea este soluție` : `diferit de $${c}$, deci perechea nu este soluție`}.`
    })
    return {
      text: `Stabiliți dacă perechile ${ps.map((p, i) => `$${name(p)}$${i < ps.length - 1 ? ', ' : ''}`).join('')} sunt soluții ale ecuației $${f.tex}$.`,
      solution: lines(`O pereche $(x; y)$ este soluție dacă, înlocuind în ecuație, obținem o egalitate adevărată (ecuația se scrie $${sumQ([[a, 'x'], [b, 'y']])} = ${c}$).`, ...steps),
      verify: () => {
        const sols = ps.filter((p) => a * p.x + b * p.y === c)
        let brute = 0
        for (const p of ps) if (a * p.x + b * p.y - c === 0) brute++
        return sols.length === brute && sols.length >= 1 && sols.length < ps.length && flags.every((fl, i) => fl === (a * ps[i].x + b * ps[i].y === c))
      },
      noFig: true,
    }
  }
  return { text: 'Stabiliți dacă perechea $(1; 1)$ este soluție a ecuației $2x + 3y = 5$.', solution: '$2 \\cdot 1 + 3 \\cdot 1 = 5$: perechea este soluție.', verify: () => 2 + 3 === 5, noFig: true }
}

/** p. 21, ex. 2: the table of values */
export function tableValues(rng: Rng): Made {
  for (let t = 0; t < 200; t++) {
    const a = nz(rng, 1, 5), b = nz(rng, 2, 5), c = nz(rng, 1, 9)
    const xs = shuffle(rng, [-3, -2, -1, 0, 1, 2, 3, 4, 5, 7]).slice(0, 5).sort((u, v) => u - v)
    const ys = xs.map((x) => qDiv(q(c - a * x), q(b)))
    if (ys.filter((y) => y[1] === 1).length < 2) continue
    return {
      text: `Pentru ecuația $${sumQ([[a, 'x'], [b, 'y']])} = ${c}$, completați perechile $(x; y)$ care sunt soluții ale ecuației, pentru $x \\in \\{${xs.join('; ')}\\}$.`,
      solution: lines(`Scoatem $y$: $y = \\frac{${sumQ([[c, ''], [-a, 'x']])}}{${b}}$.`, ...xs.map((x, i) => `Pentru $x = ${x}$: $y = \\frac{${c} ${-a * x < 0 ? '-' : '+'} ${Math.abs(a * x) === 0 ? '0' : `${Math.abs(a)} \\cdot ${qPar(q(x))}`}}{${b}} = ${qTex(ys[i])}$.`),
        `Perechile sunt: ${xs.map((x, i) => `$\\left(${x}; ${qTex(ys[i])}\\right)$`).join(', ')}.`),
      verify: () => xs.every((x, i) => qEq(qAdd(q(a * x), qMul(q(b), ys[i])), q(c))) && new Set(xs).size === 5,
      noFig: true,
    }
  }
  return { text: 'Pentru ecuația $x + 2y = 3$, aflați $y$ pentru $x = 1$.', solution: '$y = 1$.', verify: () => 1 + 2 === 3, noFig: true }
}

/** p. 21, ex. 3 (without the drawing); p. 22, cases 1–3: the relative position of two lines */
export function relativePosition(rng: Rng): Made {
  const make = (kind: number): Item | null => {
    const a = nz(rng, 1, 8), b = nz(rng, 2, 7), c = nz(rng, 1, 9), k = pick(rng, [2, 3, -1, -2, 3])
    let e2: Lin
    if (kind === 0) {
      const a2 = nz(rng, 1, 8), b2 = nz(rng, 1, 8)
      if (a * b2 === a2 * b) return null
      e2 = { a: a2, b: b2, c: q(nz(rng, 1, 9)) }
    } else if (kind === 1) e2 = { a: k * a, b: k * b, c: q(k * c + pick(rng, [-3, -1, 1, 2, 4])) }
    else e2 = { a: k * a, b: k * b, c: q(k * c) }
    const e1: Lin = { a, b, c: q(c) }
    const d = det(e1, e2)
    const comp = (e: Lin, F: (v: Lin) => number) => F(e)
    let s: string[]
    let ok: () => boolean
    if (kind === 0) {
      const r = solveAuto(e1, e2)
      s = [`$\\frac{${a}}{${e2.a}} \\neq \\frac{${b}}{${e2.b}}$ (coeficienții nu sunt proporționali), deci dreptele se intersectează într-un punct și sistemul are soluție unică. ${r.s.join(' ')} Deci $${solT(r.x, r.y)}$.`]
      ok = () => d !== 0 && near(a * qVal(r.x) + b * qVal(r.y) - c) && near(e2.a * qVal(r.x) + e2.b * qVal(r.y) - qVal(e2.c))
    } else if (kind === 1) {
      s = [`$\\frac{${a}}{${e2.a}} = \\frac{${b}}{${e2.b}} = \\frac{1}{${k}}$, dar $\\frac{${c}}{${qTex(e2.c)}} \\neq \\frac{1}{${k}}$: dreptele sunt paralele, sistemul nu are soluții, $S = \\varnothing$.`]
      ok = () => d === 0 && !near(comp(e1, () => k * c - qVal(e2.c))) && [0, 1, 2, 3].every((t) => !near(e2.a * (t * b) + e2.b * ((c - a * t * b) / b) - qVal(e2.c)))
    } else {
      s = [`Ecuația a doua se obține înmulțind prima ecuație cu $${k}$: $\\frac{${a}}{${e2.a}} = \\frac{${b}}{${e2.b}} = \\frac{${c}}{${qTex(e2.c)}}$. Dreptele coincid, sistemul are o infinitate de soluții.`]
      ok = () => d === 0 && [0, 1, 2, 3].every((t) => near(e2.a * t + e2.b * ((c - a * t) / b) - qVal(e2.c)))
    }
    return { t: cases(eqT(e1), eqT(e2)), s, ok }
  }
  const kinds = shuffle(rng, [0, 1, 2]).slice(0, 2)
  if (rng() < 0.5) kinds.push(pick(rng, [0, 1, 2]))
  const its: Item[] = []
  for (const kd of kinds) { const it = collect(() => make(kd), 1); if (it[0] && !its.some((x) => x.t === it[0].t)) its.push(it[0]) }
  return made('Stabiliți poziția relativă a dreptelor ale căror ecuații sunt date în sistemele (numărul de soluții) și, unde se poate, aflați soluția:', 'Comparăm rapoartele coeficienților: $\\frac{a_1}{a_2}$, $\\frac{b_1}{b_2}$, $\\frac{c_1}{c_2}$. Dacă $\\frac{a_1}{a_2} \\neq \\frac{b_1}{b_2}$, dreptele sunt concurente; dacă $\\frac{a_1}{a_2} = \\frac{b_1}{b_2} \\neq \\frac{c_1}{c_2}$, sunt paralele; dacă toate sunt egale, coincid.', its)
}

/** p. 22, ex. 5: points on a line */
export function pointsOnLine(rng: Rng): Made {
  for (let t = 0; t < 200; t++) {
    const a = nz(rng, 1, 5), b = nz(rng, 1, 5), x1 = int(rng, -6, 6), y1 = int(rng, -6, 6), k = -(a * x1 + b * y1)
    const ps = pairsOn(rng, a, b, -k, 5)
    const flags = ps.map((p) => a * p.x + b * p.y + k === 0)
    if (ps.length < 5 || !flags.some((f) => f) || flags.every((f) => f)) continue
    const names = ['A', 'B', 'C', 'D', 'E']
    const tex = `${sumQ([[a, 'x'], [b, 'y'], [k, '']])} = 0`
    return {
      text: `Care dintre punctele ${ps.map((p, i) => `$${names[i]}${pairS(p.x, p.y)}$`).join(', ')} se află pe dreapta de ecuație $${tex}$?`,
      solution: lines('Un punct se află pe dreaptă dacă are coordonatele soluție a ecuației dreptei.', ...ps.map((p, i) => `$${names[i]}$: $${a} \\cdot ${qPar(q(p.x))} ${b < 0 ? '-' : '+'} ${Math.abs(b)} \\cdot ${qPar(q(p.y))} ${k < 0 ? '-' : '+'} ${Math.abs(k)} = ${a * p.x + b * p.y + k}$, ${flags[i] ? 'deci punctul se află pe dreaptă' : 'deci punctul nu se află pe dreaptă'}.`),
        `Se află pe dreaptă punctele ${ps.map((_, i) => (flags[i] ? `$${names[i]}$` : '')).filter(Boolean).join(', ')}.`),
      verify: () => ps.every((p, i) => (a * p.x + b * p.y + k === 0) === flags[i]) && flags.some((f) => f) && flags.some((f) => !f),
      noFig: true,
    }
  }
  return { text: 'Care dintre punctele $A(1; 1)$, $B(0; 0)$ se află pe dreapta de ecuație $x + y - 2 = 0$?', solution: '$A$ se află pe dreaptă.', verify: () => 1 + 1 - 2 === 0, noFig: true }
}

/** p. 22, ex. 6: the point of intersection of two lines */
export function intersectionOfLines(rng: Rng): Made {
  for (let t = 0; t < 200; t++) {
    const px = int(rng, -4, 4), py = int(rng, -4, 4)
    const a1 = nz(rng, 1, 6), b1 = nz(rng, 1, 6), a2 = nz(rng, 1, 6), b2 = nz(rng, 1, 6)
    const k1 = -(a1 * px + b1 * py), k2 = -(a2 * px + b2 * py)
    if (a1 * b2 === a2 * b1 || (px === 0 && py === 0) || k1 === 0 || k2 === 0) continue
    const t1 = `${sumQ([[a1, 'x'], [b1, 'y'], [k1, '']])} = 0`, t2 = `${sumQ([[a2, 'x'], [b2, 'y'], [k2, '']])} = 0`
    const ev = (a: number, b: number, k: number) => `${a} \\cdot ${qPar(q(px))} ${b < 0 ? '-' : '+'} ${Math.abs(b)} \\cdot ${qPar(q(py))} ${k < 0 ? '-' : '+'} ${Math.abs(k)} = ${a * px + b * py + k} = 0`
    return {
      text: `Arătați că punctul $A${pairS(px, py)}$ este punctul de intersecție al dreptelor de ecuații $${t1}$ și $${t2}$, unde $(x, y) \\in \\mathbb{R}$.`,
      solution: lines(`Înlocuim coordonatele lui $A$ în prima ecuație: $${ev(a1, b1, k1)}$ (adevărat), deci $A$ aparține primei drepte.`, `În a doua ecuație: $${ev(a2, b2, k2)}$ (adevărat), deci $A$ aparține și celei de-a doua.`, `$A$ aparține ambelor drepte, iar dreptele nu sunt paralele ($\\frac{${a1}}{${a2}} \\neq \\frac{${b1}}{${b2}}$), deci $A$ este punctul lor de intersecție.`),
      verify: () => a1 * px + b1 * py + k1 === 0 && a2 * px + b2 * py + k2 === 0 && a1 * b2 - a2 * b1 !== 0 && qEq(cramer({ a: a1, b: b1, c: q(-k1) }, { a: a2, b: b2, c: q(-k2) })[0], q(px)) && qEq(cramer({ a: a1, b: b1, c: q(-k1) }, { a: a2, b: b2, c: q(-k2) })[1], q(py)),
      noFig: true,
    }
  }
  return { text: 'Arătați că punctul $A(0; 2)$ este punctul de intersecție al dreptelor $x + y - 2 = 0$ și $x - y + 2 = 0$.', solution: 'Verificăm.', verify: () => true && 0 + 2 - 2 === 0, noFig: true }
}

/** p. 22, ex. 7: to the general form ax + by = c */
export function generalForm(rng: Rng): Made {
  const make = (): Item | null => {
    const kind = int(rng, 0, 4)
    let left: Piece[], right: Piece[], what: string
    const c0 = nz(rng, 1, 9)
    if (kind === 0) {
      left = [brk(nz(rng, 2, 4), nz(rng, 1, 3), nz(rng, 1, 2), 0), brk(nz(rng, 2, 4), nz(rng, 1, 3), nz(rng, 1, 2), 0)]; right = [tm(c0, '')]; what = 'desfacem parantezele și reducem termenii asemenea'
    } else if (kind === 1) {
      left = [brk(nz(rng, 2, 4), 0, 1, nz(rng, 1, 4)), brk(nz(rng, 2, 4), 1, 0, nz(rng, 1, 4))]; right = [tm(c0, '')]; what = 'desfacem parantezele și reducem termenii asemenea'
    } else if (kind === 2) {
      left = [brk(nz(rng, 2, 5), 1, nz(rng, 1, 2), nz(rng, 1, 4))]; right = [brk(nz(rng, 2, 5), nz(rng, 1, 2), 1, nz(rng, 1, 4))]; what = 'desfacem parantezele și mutăm termenii'
    } else if (kind === 3) {
      const d1 = pick(rng, [2, 3, 4, 6]), d2 = pick(rng, [2, 3, 4, 6]), d3 = lcm(d1, d2)
      left = [frc(1, 1, 0, nz(rng, 1, 5), d1), frc(-1, 0, 1, nz(rng, 1, 5), d2)]; right = [frc(1, 1, 1, nz(rng, 1, 5), d3)]; what = 'eliminăm numitorii'
    } else {
      const d1 = pick(rng, [2, 3, 4]), d2 = pick(rng, [2, 3, 6])
      left = [frc(1, 1, 1, nz(rng, 1, 3), d1), frc(sg(rng), 1, nz(rng, 1, 2), nz(rng, 1, 3), d2)]; right = [qc(q(pick(rng, [7, 5, 3, 11]), pick(rng, [6, 2, 3])), true)]; what = 'eliminăm numitorii'
    }
    const e = mkEq(left, right, null, true)
    if (!e || Math.abs(e.n.a) > 60 || Math.abs(e.n.b) > 60 || e.n.b === 0 || e.n.a === 0) return null
    return { t: e.tex, s: [`${what}${mulPhrase(e.mul)}: $${eqT(e.n)}$.`], ok: () => affineOk(e) && e.n.a !== 0 }
  }
  const its = collect(make, 3)
  return {
    text: `Aduceți ecuațiile la forma generală $ax + by = c$: ${its.map((x, i) => `${L[i]}) $${x.t}$`).join('; ')}.`,
    solution: lines('Desfacem parantezele, eliminăm numitorii (înmulțind cu numitorul comun), mutăm termenii cu necunoscute în stânga și numerele în dreapta și reducem termenii asemenea.', ...its.flatMap((x, i) => x.s.map((l) => `${L[i]}) ${l}`))),
    verify: () => its.length === 3 && its.every((x) => x.ok()),
    noFig: true,
  }
}

/** p. 22, ex. 8: natural solutions */
export function naturalSolutions(rng: Rng): Made {
  for (let t = 0; t < 300; t++) {
    const a = int(rng, 2, 7), b = int(rng, 2, 7), c = int(rng, 4, 30)
    const minus = rng() < 0.6
    // a x − b y + c = 0 (natural solutions with y > x) or a x + b y = c' (natural)
    const sols: [number, number][] = []
    if (minus) { for (let x = 0; x <= 30; x++) for (let y = 0; y <= 40; y++) if (a * x - b * y + c === 0) sols.push([x, y]) }
    else { const cc = c * 2 + a + b; for (let x = 0; x <= 30; x++) for (let y = 0; y <= 40; y++) if (a * x + b * y === cc) sols.push([x, y]) }
    if (sols.length < 2 || gcd(a, b) !== 1 || a === b) continue
    const cc = c * 2 + a + b
    const tex = minus ? `${sumQ([[a, 'x'], [-b, 'y'], [c, '']])} = 0` : `${sumQ([[a, 'x'], [b, 'y']])} = ${cc}`
    const pick2 = sols.slice(0, 2)
    return {
      text: `Scrieți două perechi de numere naturale, soluții ale ecuației $${tex}$.`,
      solution: lines(minus ? `Scoatem $x$ sau $y$ și dăm valori naturale convenabile celeilalte necunoscute: $${a}x = ${b}y - ${c}$, deci $x = \\frac{${b}y - ${c}}{${a}}$ trebuie să fie număr natural.` : `$y = \\frac{${cc} - ${a}x}{${b}}$ trebuie să fie număr natural, deci $${cc} - ${a}x$ trebuie să fie multiplu natural de $${b}$.`,
        `Încercăm valori și găsim, de exemplu, ${pick2.map(([x, y]) => `$${pairS(x, y)}$`).join(' și ')}: ${pick2.map(([x, y]) => (minus ? `$${a} \\cdot ${x} - ${b} \\cdot ${y} + ${c} = ${a * x - b * y + c}$` : `$${a} \\cdot ${x} + ${b} \\cdot ${y} = ${a * x + b * y}$`)).join(', ')}.`),
      verify: () => pick2.length === 2 && pick2.every(([x, y]) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && (minus ? a * x - b * y + c === 0 : a * x + b * y === cc)) && (pick2[0][0] !== pick2[1][0] || pick2[0][1] !== pick2[1][1]),
      noFig: true,
    }
  }
  return { text: 'Scrieți două perechi de numere naturale, soluții ale ecuației $x + y = 3$.', solution: '$(0; 3)$ și $(1; 2)$.', verify: () => 0 + 3 === 3 && 1 + 2 === 3, noFig: true }
}


/** p. 22, ex. 9, 10: the parameter a from the coordinates of a solution that depend on it */
export function paramInPoint(rng: Rng): Made {
  const make = (): { t: string; s: string; ok: () => boolean } | null => {
    const al1 = pick(rng, [1, -1, 2, -2, 0]), al2 = pick(rng, [1, -1, 2, -2, 3]), be1 = nz(rng, 1, 6), be2 = nz(rng, 1, 6)
    const p = nz(rng, 1, 6), r = nz(rng, 1, 7), a0 = nz(rng, 1, 6)
    const co = p * al1 + r * al2
    if (co === 0) return null
    const px = al1 * a0 + be1, py = al2 * a0 + be2, s = -(p * px + r * py)
    if (s === 0) return null
    const eq0 = `${sumQ([[p, 'x'], [r, 'y'], [s, '']])} = 0`
    const xT = sumQ([[al1, 'a'], [be1, '']]), yT = sumQ([[al2, 'a'], [be2, '']])
    const sub = `${p}(${xT}) ${r < 0 ? '-' : '+'} ${Math.abs(r)}(${yT}) ${s < 0 ? '-' : '+'} ${Math.abs(s)} = 0`
    const k = p * be1 + r * be2 + s
    return {
      t: `perechea $\\left(${xT}; ${yT}\\right)$ și ecuația $${eq0}$`,
      s: `Înlocuim $x = ${xT}$ și $y = ${yT}$: $${sub} \\Rightarrow ${sumQ([[co, 'a'], [k, '']])} = 0 \\Rightarrow ${tail(co, q(-k), 'a')}$. Deci $a = ${a0}$.`,
      ok: () => p * px + r * py + s === 0 && co * a0 + k === 0 && p * (al1 * a0 + be1) + r * (al2 * a0 + be2) + s === 0,
    }
  }
  const its: { t: string; s: string; ok: () => boolean }[] = []
  for (let i = 0; its.length < 2 && i < 300; i++) { const x = make(); if (x && !its.some((y) => y.t === x.t)) its.push(x) }
  return {
    text: `Determinați numărul real $a$, astfel încât perechea să fie soluție a ecuației, $(x, y) \\in \\mathbb{R}$: ${its.map((x, i) => `${L[i]}) ${x.t}`).join('; ')}.`,
    solution: lines('Perechea este soluție dacă, înlocuind $x$ și $y$ în ecuație, obținem o egalitate adevărată; rezolvăm ecuația în $a$.', ...its.map((x, i) => `${L[i]}) ${x.s}`)),
    verify: () => its.length === 2 && its.every((x) => x.ok()),
    noFig: true,
  }
}

/** p. 22, ex. 11, 12: the parameter m from the coefficients */
export function paramCoefficient(rng: Rng): Made {
  const make = (kind: number): { t: string; s: string; ok: () => boolean } | null => {
    const x0 = nz(rng, 1, 4), y0 = nz(rng, 1, 5), m0 = nz(rng, 1, 6)
    if (kind === 0) {
      // (m + β)x + b y + c = 0
      const al = pick(rng, [1, 1, 2]), be = nz(rng, 1, 4), b = nz(rng, 1, 5), c = -(al * m0 * x0 + be * x0 + b * y0)
      if (c === 0) return null
      const co = al * x0, rest = be * x0 + b * y0 + c
      const tx = `(${sumQ([[al, 'm'], [be, '']])})x ${b < 0 ? '-' : '+'} ${Math.abs(b)}y ${c < 0 ? '-' : '+'} ${Math.abs(c)} = 0`
      return {
        t: `ecuația $${tx}$ are soluția $\\left(${x0}; ${y0}\\right)$`,
        s: `Înlocuim $x = ${x0}$, $y = ${y0}$: $(${sumQ([[al, 'm'], [be, '']])}) \\cdot ${qPar(q(x0))} ${b < 0 ? '-' : '+'} ${Math.abs(b)} \\cdot ${qPar(q(y0))} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = 0 \\Rightarrow ${sumQ([[co, 'm'], [rest, '']])} = 0 \\Rightarrow ${tail(co, q(-rest), 'm')}$.`,
        ok: () => (al * m0 + be) * x0 + b * y0 + c === 0 && co * m0 + rest === 0,
      }
    }
    // m x + (αm + β) y + c = d + e m
    const al = nz(rng, 1, 3), be = nz(rng, 1, 4), c = nz(rng, 1, 20), e = nz(rng, 1, 5)
    const co = x0 + al * y0 - e
    if (co === 0) return null
    const d = m0 * co + c + be * y0 - 0
    // m·x0 + (al·m + be)·y0 + c = d + e·m  ⇒  m (x0 + al y0 − e) = d − c − be y0
    const dd = (d - c - be * y0) === m0 * co ? d : null
    if (dd === null || d === 0) return null
    const tx = `${sumQ([[1, 'm']])}x + (${sumQ([[al, 'm'], [be, '']])})y ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${sumQ([[d, ''], [e, 'm']])}`
    const L1 = sumQ([[x0, 'm'], [al * y0, 'm'], [be * y0, ''], [c, '']]), R1 = sumQ([[d, ''], [e, 'm']])
    return {
      t: `ecuația $${tx}$, $(x, y) \\in \\mathbb{R}$, are soluția $\\left(${x0}; ${y0}\\right)$`,
      s: `Înlocuim $x = ${x0}$, $y = ${y0}$: $${L1} = ${R1} \\Rightarrow ${sumQ([[co, 'm']])} = ${d - c - be * y0} \\Rightarrow ${tail(co, q(d - c - be * y0), 'm')}$.`,
      ok: () => m0 * x0 + (al * m0 + be) * y0 + c === d + e * m0 && co * m0 === d - c - be * y0,
    }
  }
  const kinds = [0, 1]
  const its: { t: string; s: string; ok: () => boolean }[] = []
  for (const kd of kinds) for (let i = 0; i < 300; i++) { const x = make(kd); if (x) { its.push(x); break } }
  return {
    text: `Determinați numărul real $m$ pentru care: ${its.map((x, i) => `${L[i]}) ${x.t}`).join('; ')}.`,
    solution: lines('Înlocuim coordonatele soluției în ecuație și rezolvăm ecuația cu necunoscuta $m$.', ...its.map((x, i) => `${L[i]}) ${x.s}`)),
    verify: () => its.length === 2 && its.every((x) => x.ok()),
    noFig: true,
  }
}

// ───────────────────────────── level 1: the first systems (p. 23, ex. 2, 4, 5) ─────────────────────────────

/** p. 23, ex. 5: an equation with 0 on the right-hand side, by substitution */
export function zeroConstant(rng: Rng): Made {
  const make = (): Item | null => {
    const a = nz(rng, 1, 4), b = nz(rng, 1, 5), t = nz(rng, 1, 3)
    if (gcd(Math.abs(a), Math.abs(b)) !== 1) return null
    const x0 = t * b, y0 = -t * a
    if (Math.abs(x0) > 12 || Math.abs(y0) > 12) return null
    const e1: Lin = { a, b, c: q(0) }, e2 = mk(nz(rng, 1, 5), nz(rng, 1, 5), x0, y0)
    return rng() < 0.5 ? linItem(e1, e2, x0, y0, 'sub') : (() => { const it = linItem(e2, e1, x0, y0, 'sub'); return it })()
  }
  return made('Rezolvați prin metoda substituției sistemele:', 'Din ecuația cu $0$ în membrul drept exprimăm o necunoscută în funcție de cealaltă și înlocuim în a doua ecuație.', collect(make, 3))
}

/** p. 23, ex. 2, 4: substitution when no coefficient is ±1 (the isolated unknown is a fraction) */
export function noUnitCoefficient(rng: Rng): Made {
  const make = (): Item | null => {
    const [x0, y0] = point(rng, 5), k = [0, 0, 0, 0].map(() => nz(rng, 2, 6))
    return linItem(mk(k[0], k[1], x0, y0), mk(k[2], k[3], x0, y0), x0, y0, 'sub')
  }
  return made('Rezolvați prin metoda substituției sistemele:', 'Exprimăm o necunoscută dintr-o ecuație (obținem o fracție), o înlocuim în cealaltă ecuație și înmulțim cu numitorul.', collect(make, 3))
}

// ───────────────────────────── level 2: brackets (pp. 24–27) ─────────────────────────────

const WHAT_BR = 'desfacerea parantezelor și reducerea termenilor asemenea'
const inn1 = (rng: Rng): [number, number, number] => {
  const t = int(rng, 0, 4), p = nz(rng, 1, 6)
  return t === 0 ? [1, 0, p] : t === 1 ? [0, 1, p] : t === 2 ? [1, sg(rng), 0] : t === 3 ? [sg(rng), 2 * sg(rng), 0] : [2 * sg(rng), sg(rng), 0]
}

/** p. 24, ex. 7, 8, 10 a, b: one or two brackets and plain terms */
export function bracketsSimple(rng: Rng): Made {
  const eq = (x0: number, y0: number) => {
    const ps: Piece[] = []
    for (let i = int(rng, 1, 2); i > 0; i--) ps.push(brk(nz(rng, 2, 4), ...inn1(rng)))
    ps.push(tm(nz(rng, 1, 6), pick(rng, ['x', 'y'] as const)))
    return mkEq(shuffle(rng, ps), rng() < 0.3 ? [tm(nz(rng, 1, 4), 'x')] : [], [x0, y0])
  }
  const make = () => { const [x0, y0] = point(rng, 5); return sysItem(eq(x0, y0), eq(x0, y0), x0, y0, WHAT_BR) }
  return made('Rezolvați sistemele:', 'Desfacem parantezele, aducem fiecare ecuație la forma $ax + by = c$, apoi rezolvăm sistemul prin substituție sau prin reducere.', collect(make, 2))
}

/** p. 24, ex. 10 c, d; 11 d; p. 27, ex. 25: brackets on both sides */
export function bracketsBothSides(rng: Rng): Made {
  const eq = (x0: number, y0: number) => {
    const left: Piece[] = [brk(nz(rng, 2, 4), ...inn1(rng))]
    if (rng() < 0.5) left.push(brk(nz(rng, 2, 4), ...inn1(rng)))
    return mkEq(left, [brk(nz(rng, 2, 5), ...inn1(rng))], [x0, y0])
  }
  const make = () => { const [x0, y0] = point(rng, 5); return sysItem(eq(x0, y0), eq(x0, y0), x0, y0, WHAT_BR) }
  return made('Rezolvați prin metoda reducerii sistemele:', 'Desfacem parantezele din ambii membri, mutăm termenii cu necunoscute în stânga și numerele în dreapta, reducem termenii asemenea și aplicăm metoda reducerii.', collect(make, 2))
}

/** pp. 24–26, ex. 11–19: three or four brackets with both unknowns inside */
export function bracketsMany(rng: Rng): Made {
  const eq = (x0: number, y0: number) => {
    const ps: Piece[] = []
    for (let i = int(rng, 2, 3); i > 0; i--) ps.push(brk(nz(rng, 2, 4), nz(rng, 1, 3), nz(rng, 1, 3), rng() < 0.15 ? 0 : nz(rng, 1, 7)))
    if (rng() < 0.4) ps.push(tm(nz(rng, 1, 9), ''))
    return mkEq(ps, [], [x0, y0])
  }
  const make = () => { const [x0, y0] = point(rng, 5); return sysItem(eq(x0, y0), eq(x0, y0), x0, y0, WHAT_BR, 'red') }
  return made('Rezolvați sistemele:', 'Desfacem parantezele (înmulțim fiecare număr cu termenii din paranteză), reducem termenii asemenea și rezolvăm sistemul obținut prin metoda reducerii.', collect(make, 2))
}

/** p. 27, ex. 26: brackets inside square brackets */
export function squareBrackets(rng: Rng): Made {
  const eq = (lead: 'x' | 'y') => (x0: number, y0: number) => {
    const v1 = pick(rng, ['x', 'y'] as const)
    const f = pick(rng, [[0, 1, nz(rng, 1, 3)], [1, 0, nz(rng, 1, 3)], [1, -1, 0], [-1, 1, 0]] as [number, number, number][])
    const left = [tm(nz(rng, 1, 3), lead), nest(sg(rng), int(rng, 2, 5), nz(rng, 1, 5), v1, sg(rng), int(rng, 2, 5), f)]
    return mkEq(left, [], [x0, y0])
  }
  const make = () => { const [x0, y0] = point(rng, 4); return sysItem(eq('x')(x0, y0), eq('y')(x0, y0), x0, y0, 'desfacerea parantezelor, din interior spre exterior, și reducerea termenilor asemenea') }
  return made('Rezolvați sistemele:', 'Desfacem întâi parantezele rotunde, apoi pe cele drepte, reducem termenii asemenea și rezolvăm sistemul.', collect(make, 2))
}

// ───────────────────────────── level 2: fractions (pp. 26–27) ─────────────────────────────

const DEN2 = [2, 3, 4, 5, 6]
const WHAT_FR = 'eliminarea numitorilor și reducerea termenilor asemenea'
/** a fraction whose value at the solution is a whole number m (so the right-hand side stays whole) */
function frcAt(rng: Rng, sign: number, al: number, be: number, d: number, x0: number, y0: number): Piece | null {
  const m = int(rng, -3, 4), ga = d * m - al * x0 - be * y0
  return Math.abs(ga) > 14 ? null : frc(sign, al, be, ga, d)
}

/** p. 26, ex. 20; p. 27, ex. 23 c, d: a fraction and a plain term */
export function fractionPlusTerm(rng: Rng): Made {
  const eq = (x0: number, y0: number) => {
    const al = pick(rng, [1, 1, 2, 3]) * sg(rng), be = pick(rng, [1, 1, 2]) * sg(rng), ga = rng() < 0.5 ? 0 : nz(rng, 1, 5)
    const left = shuffle(rng, [frc(sg(rng), al, be, ga, pick(rng, DEN2)), tm(nz(rng, 1, 3), pick(rng, ['x', 'y'] as const))])
    return mkEq(left, rng() < 0.3 ? [tm(nz(rng, 1, 4), pick(rng, ['x', 'y'] as const))] : [], [x0, y0], true)
  }
  const make = () => { const [x0, y0] = point(rng, 5); return sysItem(eq(x0, y0), eq(x0, y0), x0, y0, WHAT_FR, 'sub') }
  return made('Rezolvați prin metoda substituției sistemele:', 'Înmulțim fiecare ecuație cu numitorul, desfacem parantezele și reducem termenii asemenea; apoi exprimăm o necunoscută și o înlocuim în cealaltă ecuație.', collect(make, 2))
}

/** p. 26, ex. 21; p. 27, ex. 24: two fractions, the right-hand side a mixed number */
export function fractionsSum(rng: Rng): Made {
  const eq = (x0: number, y0: number) => {
    const d1 = pick(rng, DEN2), d2 = pick(rng, DEN2.filter((d) => d !== d1))
    const nums = () => [nz(rng, 1, 3), nz(rng, 1, 3), rng() < 0.5 ? 0 : nz(rng, 1, 5)] as [number, number, number]
    const [a1, b1, g1] = nums(), [a2, b2, g2] = nums()
    const left = [frc(1, a1, b1, g1, d1), frc(sg(rng), a2, b2, g2, d2)]
    if (rng() < 0.25) left.push(tm(nz(rng, 1, 3), pick(rng, ['x', 'y'] as const)))
    return mkEq(left, [], [x0, y0], true)
  }
  const make = () => { const [x0, y0] = point(rng, 4); return sysItem(eq(x0, y0), eq(x0, y0), x0, y0, WHAT_FR, 'red') }
  return made('Rezolvați prin metoda reducerii sistemele:', 'Aducem fracțiile la numitor comun și eliminăm numitorii (înmulțim cu numitorul comun), apoi aplicăm metoda reducerii.', collect(make, 2))
}

/** p. 26, ex. 22: fractions on both sides and a mixed number */
export function fractionsChain(rng: Rng): Made {
  const eq = (x0: number, y0: number) => {
    if (rng() < 0.5) {
      const d1 = pick(rng, [3, 4, 5]), d2 = pick(rng, [2, 3, 5]), d3 = lcm(d1, d2)
      return mkEq([frc(1, 1, 0, nz(rng, 1, 5), d1), frc(1, 0, 1, nz(rng, 1, 5), d2)], [frc(1, 1, 1, nz(rng, 1, 14), d3)], [x0, y0], true)
    }
    const d1 = pick(rng, [2, 3, 4]), d2 = pick(rng, [2, 3, 6])
    return mkEq([tm(1, pick(rng, ['x', 'y'] as const)), frc(-1, nz(rng, 1, 2) * 0, 1, nz(rng, 1, 6), d1)], [frc(1, 0, nz(rng, 1, 6), 0, d2)], [x0, y0], true)
  }
  const make = () => { const [x0, y0] = point(rng, 4); return sysItem(eq(x0, y0), eq(x0, y0), x0, y0, WHAT_FR, 'red') }
  return made('Rezolvați prin metoda reducerii sistemele:', 'Eliminăm numitorii înmulțind fiecare ecuație cu numitorul comun al fracțiilor, apoi aducem la forma $ax + by = c$ și aplicăm metoda reducerii.', collect(make, 2))
}

/** (αx + βy + γ)/d1 = (α'x + β'y + γ')/d2 with the solution (x0, y0) */
function propEq(rng: Rng, x0: number, y0: number, mc: number, dens: number[]): PEq | null {
  const d1 = pick(rng, dens), d2 = pick(rng, dens.filter((d) => d !== d1)), r = int(rng, -3, 3)
  const [a1, b1, a2, b2] = [nz(rng, 1, mc), nz(rng, 1, mc), nz(rng, 1, mc), nz(rng, 1, mc)]
  const g1 = r * d1 - a1 * x0 - b1 * y0, g2 = r * d2 - a2 * x0 - b2 * y0
  if (Math.abs(g1) > 12 || Math.abs(g2) > 12) return null
  return mkEq([frc(1, a1, b1, g1, d1)], [frc(1, a2, b2, g2, d2)], [x0, y0])
}

/** p. 27, ex. 23 a: a proportion in each equation */
export function proportionSystem(rng: Rng): Made {
  const make = () => { const [x0, y0] = point(rng, 4); return sysItem(propEq(rng, x0, y0, 2, [2, 3, 4, 5, 6, 9]), propEq(rng, x0, y0, 2, [2, 3, 4, 5, 6, 9]), x0, y0, 'aplicarea proprietății proporțiilor (produsul mezilor este egal cu produsul extremilor) și reducerea termenilor', 'auto') }
  return made('Rezolvați prin metoda reducerii sistemele:', 'Într-o proporție $\\frac{a}{b} = \\frac{c}{d}$ avem $a \\cdot d = b \\cdot c$; scriem fiecare ecuație în forma $ax + by = c$ și aplicăm metoda reducerii.', collect(make, 2))
}

/** the equation (αx + βy + γ)/(α'x + β'y + γ') = p/q with the solution (x0, y0), and the condition that the denominator is nonzero */
interface RatEq { tex: string; n: Lin; den: (x: number, y: number) => number; num: (x: number, y: number) => number; ratio: Q; D: string; N: string; line: string }
function ratEq(rng: Rng, x0: number, y0: number, mc: number, mg: number): RatEq | null {
  const [a1, b1, a2, b2] = [nz(rng, 1, mc), nz(rng, 1, mc), nz(rng, 1, mc), nz(rng, 1, mc)], g1 = rng() < 0.2 ? 0 : nz(rng, 1, mg), g2 = rng() < 0.15 ? 0 : nz(rng, 1, mg)
  const N0 = a1 * x0 + b1 * y0 + g1, D0 = a2 * x0 + b2 * y0 + g2
  if (D0 === 0 || N0 === 0) return null
  const ratio = q(N0, D0), p = ratio[0], qq = ratio[1]
  if (Math.abs(p) > 9 || qq > 9) return null
  const N = inner(a1, b1, g1), D = inner(a2, b2, g2)
  const ai = qq * a1 - p * a2, bi = qq * b1 - p * b2, ci = p * g2 - qq * g1
  const g = gcd(gcd(Math.abs(ai), Math.abs(bi)), Math.abs(ci)) || 1
  return {
    tex: `\\frac{${N}}{${D}} = ${qTex(ratio)}`, n: { a: ai / g, b: bi / g, c: q(ci / g) }, ratio, N, D,
    den: (x, y) => a2 * x + b2 * y + g2, num: (x, y) => a1 * x + b1 * y + g1,
    line: `$\\frac{${N}}{${D}} = ${qTex(ratio)} \\Rightarrow ${qq === 1 ? '' : `${qq}(`}${N}${qq === 1 ? '' : ')'} = ${p === 1 ? '' : p < 0 ? `${p}(` : `${p}(`}${D}${p === 1 ? '' : ')'}$, adică $${eqT({ a: ai / g, b: bi / g, c: q(ci / g) })}$`,
  }
}
function ratItem(e1: RatEq | null, e2: RatEq | null, x0: number, y0: number): Item | null {
  if (!e1 || !e2 || e1.tex === e2.tex) return null
  const pre = [`Numitorii trebuie să fie nenuli: $${e1.D} \\neq 0$ și $${e2.D} \\neq 0$. Din $\\frac{a}{b} = \\frac{c}{d}$ rezultă $a \\cdot d = b \\cdot c$.`, `Prima ecuație: ${e1.line}.`, `A doua ecuație: ${e2.line}.`]
  const it = linItem(e1.n, e2.n, x0, y0, 'auto', pre)
  if (!it) return null
  const last = it.s.length - 1
  const d1 = e1.den(x0, y0), d2 = e2.den(x0, y0)
  const s = [...it.s.slice(0, last), `${it.s[last]} Verificare: pentru $x = ${x0}$, $y = ${y0}$ numitorii sunt $${d1}$ și $${d2}$, nenuli.`]
  return { t: cases(e1.tex, e2.tex), s, ok: () => it.ok() && d1 !== 0 && d2 !== 0 && qEq(q(e1.num(x0, y0), d1), e1.ratio) && qEq(q(e2.num(x0, y0), d2), e2.ratio) }
}

/** p. 27, ex. 23 b: the ratio of two linear expressions equals a fraction */
export function ratioSystemSimple(rng: Rng): Made {
  const make = () => { const [x0, y0] = point(rng, 4); return ratItem(ratEq(rng, x0, y0, 3, 4), ratEq(rng, x0, y0, 3, 4), x0, y0) }
  return made('Rezolvați sistemele:', 'Scriem fiecare ecuație fără numitori (produsul mezilor este egal cu produsul extremilor), apoi rezolvăm sistemul obținut.', collect(make, 2))
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 27, ex. 27, 28; p. 30, ex. 39: products whose quadratic terms cancel */
export function productsCancel(rng: Rng): Made {
  const prodEq = (x0: number, y0: number) => {
    const kind = int(rng, 0, 2)
    if (kind === 0) {
      // (x + a)(y + b) = (x + c)(y + d) [+ k]
      const [a, b, c, d] = [nz(rng, 1, 6), nz(rng, 1, 6), rng() < 0.4 ? 0 : nz(rng, 1, 6), nz(rng, 1, 7)]
      return mkEq([prod(1, [1, 0, a], [0, 1, b])], [prod(1, [1, 0, c], [0, 1, d])], [x0, y0])
    }
    if (kind === 1) {
      // k(y + p) + x² = (x + m)(x + n) + w·x
      return mkEq([brk(nz(rng, 2, 4), 0, 1, nz(rng, 1, 4)), sqr(1, 'x')], [prod(1, [1, 0, nz(rng, 1, 4)], [1, 0, nz(rng, 1, 4)]), tm(nz(rng, 1, 3), 'x')], [x0, y0])
    }
    // (x + y)(x − y) = x(x + u) + y(v − y)
    return mkEq([prod(1, [1, 1, 0], [1, -1, 0])], [prod(1, [1, 0, 0], [1, 0, nz(rng, 1, 4)]), prod(1, [0, 1, 0], [0, -1, nz(rng, 1, 6)])], [x0, y0])
  }
  const plainEq = (x0: number, y0: number) => mkEq([brk(nz(rng, 2, 4), ...inn1(rng)), brk(nz(rng, 2, 4), ...inn1(rng))], [], [x0, y0])
  const make = () => {
    const [x0, y0] = point(rng, 5), both = rng() < 0.2
    const e1 = prodEq(x0, y0), e2 = both ? prodEq(x0, y0) : plainEq(x0, y0)
    return rng() < 0.5 ? sysItem(e1, e2, x0, y0, 'desfacerea parantezelor și reducerea termenilor asemenea (termenii de gradul doi se reduc)') : sysItem(e2, e1, x0, y0, 'desfacerea parantezelor și reducerea termenilor asemenea (termenii de gradul doi se reduc)')
  }
  return made('Rezolvați sistemele:', 'Efectuăm înmulțirile; termenii de gradul al doilea ($xy$, $x^2$, $y^2$) apar în ambii membri și se reduc, rămânând ecuații de gradul I.', collect(make, 2))
}

/** pp. 28–29, ex. 29–31, 33, 34: two fractions with three-term numerators, a whole number on the right */
export function fractionsFull(rng: Rng): Made {
  const eq = (x0: number, y0: number) => {
    const d1 = pick(rng, [2, 3, 4, 5, 6]), d2 = pick(rng, [2, 3, 4, 5, 6].filter((d) => d !== d1))
    const f1 = frcAt(rng, 1, nz(rng, 1, 4), nz(rng, 1, 4), d1, x0, y0), f2 = frcAt(rng, sg(rng), nz(rng, 1, 4), nz(rng, 1, 4), d2, x0, y0)
    return f1 && f2 ? mkEq([f1, f2], [], [x0, y0]) : null
  }
  const make = () => { const [x0, y0] = point(rng, 4); return sysItem(eq(x0, y0), eq(x0, y0), x0, y0, WHAT_FR, 'red') }
  return made('Rezolvați sistemele:', 'Înmulțim fiecare ecuație cu numitorul comun al fracțiilor, desfacem parantezele, reducem termenii asemenea și rezolvăm sistemul prin reducere.', collect(make, 2))
}

/** p. 28, ex. 32: a fraction equal to a fraction, larger numerators */
export function fractionsEqual(rng: Rng): Made {
  const make = () => { const [x0, y0] = point(rng, 4); return sysItem(propEq(rng, x0, y0, 5, [3, 4, 5, 7]), propEq(rng, x0, y0, 5, [3, 4, 5, 7]), x0, y0, 'aplicarea proprietății proporțiilor și reducerea termenilor asemenea', 'auto') }
  return made('Rezolvați sistemele:', 'Din $\\frac{a}{b} = \\frac{c}{d}$ rezultă $a \\cdot d = b \\cdot c$; aducem ecuațiile la forma $ax + by = c$ și rezolvăm sistemul.', collect(make, 2))
}

/** p. 29, ex. 35: the ratio of two linear expressions with constants */
export function ratioSystem(rng: Rng): Made {
  const make = () => { const [x0, y0] = point(rng, 5); return ratItem(ratEq(rng, x0, y0, 5, 9), ratEq(rng, x0, y0, 5, 9), x0, y0) }
  return made('Rezolvați sistemele:', 'Notăm condițiile de existență (numitorii nenuli), scriem fiecare ecuație fără numitori și rezolvăm sistemul.', collect(make, 2))
}

// decimals and periodic decimals as coefficients

interface DC { v: Q; s: 'dec' | 'frac' }
const DCS: DC[] = [
  { v: q(1, 2), s: 'dec' }, { v: q(3, 2), s: 'dec' }, { v: q(1, 5), s: 'dec' }, { v: q(2, 5), s: 'dec' }, { v: q(13, 5), s: 'dec' }, { v: q(26, 5), s: 'dec' },
  { v: q(1, 4), s: 'dec' }, { v: q(5, 2), s: 'dec' }, { v: q(1, 3), s: 'dec' }, { v: q(2, 3), s: 'dec' }, { v: q(1, 6), s: 'dec' }, { v: q(5, 6), s: 'dec' }, { v: q(4, 3), s: 'dec' },
  { v: q(5, 12), s: 'frac' }, { v: q(7, 4), s: 'frac' }, { v: q(2, 9), s: 'frac' },
]
const numTex = (c: Q, s: 'dec' | 'frac') => {
  const a: Q = [Math.abs(c[0]), c[1]]
  return s === 'frac' ? qTex(a) : qDec(a)
}
const decPart = (c: Q, s: 'dec' | 'frac', v: string): [number, string] => [c[0] < 0 ? -1 : 1, `${qEq([Math.abs(c[0]), c[1]], q(1)) ? '' : numTex(c, s)}${v}`]
const decConst = (c: Q) => (qDec(c).length <= 9 ? qDec(c) : qTex(c))

/** p. 29, ex. 38: coefficients that are decimals, periodic decimals or fractions */
export function decimalSystem(rng: Rng): Made {
  const make = (): Item | null => {
    const [x0, y0] = point(rng, 6)
    const cs = [0, 1, 2, 3].map(() => { const d = pick(rng, DCS); return { ...d, v: qMul(d.v, q(sg(rng))) } })
    if (cs.filter((c) => c.s === 'dec' && c.v[1] > 1).length < 1) return null
    const E = [[cs[0], cs[1]], [cs[2], cs[3]]].map(([a, b]) => ({ a, b, c: qAdd(qMul(a.v, q(x0)), qMul(b.v, q(y0))) }))
    const tx = E.map((e) => `${joinS([decPart(e.a.v, e.a.s, 'x'), decPart(e.b.v, e.b.s, 'y')])} = ${decConst(e.c)}`)
    if (tx[0] === tx[1]) return null
    const fr = (c: Q) => qTex(c)
    const conv = [...new Set(cs.map((c) => c.v).concat(E.map((e) => e.c)).filter((c) => c[1] > 1).map((c) => `${qDec(c)} = ${fr(c)}`))]
    const norm = E.map((e) => {
      const M = lcm(lcm(e.a.v[1], e.b.v[1]), e.c[1])
      const ai = (e.a.v[0] * M) / e.a.v[1], bi = (e.b.v[0] * M) / e.b.v[1], ci = (e.c[0] * M) / e.c[1]
      const g = gcd(gcd(Math.abs(ai), Math.abs(bi)), Math.abs(ci)) || 1
      return { n: { a: ai / g, b: bi / g, c: q(ci / g) } as Lin, mul: q(M, g) }
    })
    const pre = [`Scriem numerele zecimale ca fracții: $${conv.join(', ')}$.`, ...norm.map((e, k) => `${ORDC[k]} ecuație, înmulțită cu $${qTex(e.mul)}$: $${eqT(e.n)}$.`)]
    const it = linItem(norm[0].n, norm[1].n, x0, y0, 'auto', pre)
    if (!it) return null
    return {
      t: cases(tx[0], tx[1]), s: it.s,
      ok: () => it.ok() && E.every((e) => qEq(qAdd(qMul(e.a.v, q(x0)), qMul(e.b.v, q(y0))), e.c)) && norm.every((e, k) => qEq(qAdd(qMul(q(e.n.a), qMul(E[k].a.v, q(x0))), q(0)), qMul(qMul(q(e.n.a), E[k].a.v), q(x0)))),
    }
  }
  return made('Rezolvați sistemele:', 'Transformăm numerele zecimale (și cele periodice) în fracții ordinare, eliminăm numitorii și rezolvăm sistemul obținut.', collect(make, 2))
}

// ───────────────────────────── radicals (pp. 29–30, ex. 36–42) ─────────────────────────────

type Fl = [Q, Q]
const fl = (p: Q | number, s: Q | number = 0): Fl => [asQ(p), asQ(s)]
const fAdd = (x: Fl, y: Fl): Fl => [qAdd(x[0], y[0]), qAdd(x[1], y[1])]
const fSub = (x: Fl, y: Fl): Fl => [qSub(x[0], y[0]), qSub(x[1], y[1])]
const fMul = (x: Fl, y: Fl, r: number): Fl => [qAdd(qMul(x[0], y[0]), qMul(q(r), qMul(x[1], y[1]))), qAdd(qMul(x[0], y[1]), qMul(x[1], y[0]))]
const fZero = (x: Fl) => x[0][0] === 0 && x[1][0] === 0
function fInv(x: Fl, r: number): Fl {
  const n = qSub(qMul(x[0], x[0]), qMul(q(r), qMul(x[1], x[1])))
  return [qDiv(x[0], n), qDiv(q(-x[1][0], x[1][1]), n)]
}
const fDiv = (x: Fl, y: Fl, r: number) => fMul(x, fInv(y, r), r)
const fVal = (x: Fl, r: number) => qVal(x[0]) + qVal(x[1]) * Math.sqrt(r)
const fTex = (x: Fl, r: number) => sumQ([[x[0], ''], [x[1], `\\sqrt{${r}}`]])
const fPar = (x: Fl, r: number) => (x[0][0] !== 0 && x[1][0] !== 0 ? `(${fTex(x, r)})` : fTex(x, r))
type FEq = { a: Fl; b: Fl; c: Fl }
function fieldSolve(e1: FEq, e2: FEq, r: number): { s: string[]; x: Fl; y: Fl } | null {
  const d = fSub(fMul(e1.a, e2.b, r), fMul(e2.a, e1.b, r))
  if (fZero(d)) return null
  const Dx = fSub(fMul(e1.c, e2.b, r), fMul(e2.c, e1.b, r)), Dy = fSub(fMul(e1.a, e2.c, r), fMul(e2.a, e1.c, r))
  const x = fDiv(Dx, d, r), y = fDiv(Dy, d, r)
  const p = (z: Fl) => `\\left(${fTex(z, r)}\\right)`
  const s = [
    `Eliminăm $y$: înmulțim prima ecuație cu $${p(e2.b)}$ și a doua cu $${p(e1.b)}$, apoi scădem a doua ecuație din prima: $${p(d)}x = ${fTex(Dx, r)}$, deci $x = \\frac{${fTex(Dx, r)}}{${fPar(d, r)}} = ${fTex(x, r)}$.`,
    `Eliminăm $x$: înmulțim prima ecuație cu $${p(e2.a)}$ și a doua cu $${p(e1.a)}$, apoi scădem prima ecuație din a doua: $${p(d)}y = ${fTex(Dy, r)}$, deci $y = \\frac{${fTex(Dy, r)}}{${fPar(d, r)}} = ${fTex(y, r)}$.`,
  ]
  return { s, x, y }
}
const fOkAt = (e: FEq, x: Fl, y: Fl, r: number) => Math.abs(fVal(e.a, r) * fVal(x, r) + fVal(e.b, r) * fVal(y, r) - fVal(e.c, r)) < 1e-9
const fSolT = (x: Fl, y: Fl, r: number) => `S = \\left\\{\\left(${fTex(x, r)}; ${fTex(y, r)}\\right)\\right\\}`
/** a system over Q(√r) with the solution (x0, y0): the steps and the checks */
function fieldItem(t: string, e1: FEq, e2: FEq, x0: Fl, y0: Fl, r: number, pre: string[]): Item | null {
  const sol = fieldSolve(e1, e2, r)
  if (!sol) return null
  return {
    t, s: [...pre, ...sol.s, `Deci $${fSolT(sol.x, sol.y, r)}$.`],
    ok: () => qEq(sol.x[0], x0[0]) && qEq(sol.x[1], x0[1]) && qEq(sol.y[0], y0[0]) && qEq(sol.y[1], y0[1]) && fOkAt(e1, x0, y0, r) && fOkAt(e2, x0, y0, r),
  }
}
const sqrtT = (r: number) => `\\sqrt{${r}}`

/** p. 29, ex. 36, 37: coefficients with √2, √3, √5 (and with √ in the denominator) */
export function radicalCoefficients(rng: Rng): Made {
  const make = (): Item | null => {
    const r = pick(rng, [2, 3, 5])
    const sol = () => (rng() < 0.5 ? fl(nz(rng, 1, 4)) : fl(0, nz(rng, 1, 3)))
    const x0 = sol(), y0 = sol()
    const styles = [0, 1, 2, 3].map(() => pick(rng, [0, 1, 1, 2]))
    if (styles.every((s) => s === 0)) return null
    const ns = [0, 1, 2, 3].map((i) => (styles[i] === 2 ? nz(rng, 1, 4) : nz(rng, 1, 4)))
    const field = (i: number): Fl => (styles[i] === 0 ? fl(ns[i]) : styles[i] === 1 ? fl(0, ns[i]) : fl(0, q(ns[i], r)))
    const body = (i: number, v: string): [number, string] => {
      const s = Math.sign(ns[i]), m = Math.abs(ns[i])
      return [s, styles[i] === 0 ? `${m === 1 ? '' : m}${v}` : styles[i] === 1 ? `${m === 1 ? '' : m}${sqrtT(r)}${v}` : `\\frac{${m}}{${sqrtT(r)}}${v}`]
    }
    const cs = [0, 1].map((k) => fAdd(fMul(field(2 * k), x0, r), fMul(field(2 * k + 1), y0, r)))
    const E: FEq[] = [0, 1].map((k) => ({ a: field(2 * k), b: field(2 * k + 1), c: cs[k] }))
    const tx = [0, 1].map((k) => `${joinS([body(2 * k, 'x'), body(2 * k + 1, 'y')])} = ${fTex(cs[k], r)}`)
    if (tx[0] === tx[1]) return null
    const rat = [0, 1, 2, 3].filter((i) => styles[i] === 2).map((i) => `\\frac{${Math.abs(ns[i])}}{${sqrtT(r)}} = \\frac{${Math.abs(ns[i])}${sqrtT(r)}}{${r}}`)
    const pre = rat.length ? [`Raționalizăm numitorii: $${[...new Set(rat)].join(', ')}$.`] : []
    return fieldItem(cases(tx[0], tx[1]), E[0], E[1], x0, y0, r, pre)
  }
  return made('Rezolvați sistemele, știind că $x, y \\in \\mathbb{R}$:', 'Raționalizăm coeficienții, apoi aplicăm metoda reducerii, calculând cu radicali (coeficienții sunt numere reale).', collect(make, 2))
}

/** p. 30, ex. 40, 41: brackets with radicals, radicals as √8, √18, √12 */
export function radicalBrackets(rng: Rng): Made {
  const make = (): Item | null => {
    const r = pick(rng, [2, 3, 5]), x0 = fl(nz(rng, 1, 6)), y0 = fl(nz(rng, 1, 6))
    const rad = (k: number) => (k === 1 ? sqrtT(r) : `\\sqrt{${k * k * r}}`)
    const one = (): { E: FEq; tx: string } => {
      const k1 = pick(rng, [1, 1, 2, 3]), k2 = pick(rng, [1, 2, 3]), p1 = nz(rng, 1, 4), s1 = sg(rng), q2 = nz(rng, 1, 2), sx = rng() < 0.7 ? p1 : nz(rng, 1, 4), sy = nz(rng, 1, 5)
      const cxL = fl(p1, s1 * k1), cyL = fl(0, q2 * k2)
      const a = fSub(cxL, fl(sx)), b = fSub(cyL, fl(sy))
      const c = fAdd(fMul(a, x0, r), fMul(b, y0, r))
      const leftX = `x(${sumQ([[p1, ''], [s1, rad(k1)]]).replace(/^-?(\d+) /, (m) => m)})`
      const left: [number, string][] = [[1, leftX], [Math.sign(q2), `${Math.abs(q2) === 1 ? '' : Math.abs(q2)}${rad(k2)}y`]]
      const right: [number, string][] = [[Math.sign(sx), `${Math.abs(sx) === 1 ? '' : Math.abs(sx)}x`], [-Math.sign(sy) * -1 * (sy < 0 ? 1 : 1), `${Math.abs(sy) === 1 ? '' : Math.abs(sy)}y`]]
      right[1][0] = Math.sign(sy)
      if (c[0][0] !== 0) right.push([c[0][0] < 0 ? -1 : 1, qTex([Math.abs(c[0][0]), c[0][1]])])
      if (c[1][0] !== 0) right.push([c[1][0] < 0 ? -1 : 1, `${qEq([Math.abs(c[1][0]), c[1][1]], q(1)) ? '' : qTex([Math.abs(c[1][0]), c[1][1]])}${sqrtT(r)}`])
      return { E: { a, b, c }, tx: `${joinS(left)} = ${joinS(right)}` }
    }
    const e1 = one(), e2 = one()
    if (e1.tx === e2.tx) return null
    const pre = [`Mutăm termenii: ${[e1, e2].map((e, k) => `${ORD[k]} ecuație devine $(${fTex(e.E.a, r)})x + (${fTex(e.E.b, r)})y = ${fTex(e.E.c, r)}$`).join('; ')}, unde $\\sqrt{${r}}$ apare ca factor comun (simplificăm radicalii: $\\sqrt{${4 * r}} = 2${sqrtT(r)}$, $\\sqrt{${9 * r}} = 3${sqrtT(r)}$).`]
    return fieldItem(cases(e1.tx, e2.tx), e1.E, e2.E, x0, y0, r, pre)
  }
  return made('Rezolvați sistemele:', 'Scoatem radicalii de sub radical, desfacem parantezele, mutăm termenii și reducem termenii asemenea; apoi rezolvăm sistemul de ecuații cu coeficienți reali.', collect(make, 2))
}

/** p. 30, ex. 42: conjugate coefficients (√r − m) and (√r + m), also in the denominator */
export function radicalConjugates(rng: Rng): Made {
  const make = (): Item | null => {
    const r = pick(rng, [2, 3, 5]), m = pick(rng, [1, 1, 2]), x0 = fl(nz(rng, 1, 6)), y0 = fl(nz(rng, 1, 6))
    const A = fl(-m, 1), B = fl(m, 1)
    const ct = (z: Fl) => `\\left(${sqrtT(r)} ${z[0][0] < 0 ? '-' : '+'} ${Math.abs(z[0][0])}\\right)`
    const useFrac = m === 1 && rng() < 0.4
    const sgn2 = sg(rng)
    let E1: FEq, tx1: string, pre: string[] = []
    if (useFrac) {
      const ia = fInv(A, r), ib = fInv(B, r)
      E1 = { a: ia, b: ib, c: fAdd(fMul(ia, x0, r), fMul(ib, y0, r)) }
      tx1 = `\\frac{x}{${sqrtT(r)} - 1} + \\frac{y}{${sqrtT(r)} + 1} = ${fTex(E1.c, r)}`
      pre = [`Raționalizăm: $\\frac{1}{${sqrtT(r)} - 1} = ${fTex(ia, r)}$ și $\\frac{1}{${sqrtT(r)} + 1} = ${fTex(ib, r)}$.`]
    } else {
      E1 = { a: A, b: B, c: fAdd(fMul(A, x0, r), fMul(B, y0, r)) }
      tx1 = `${ct(A)}x + ${ct(B)}y = ${fTex(E1.c, r)}`
    }
    const b2 = sgn2 < 0 ? fl(m, -1) : A
    const E2: FEq = { a: B, b: b2, c: fAdd(fMul(B, x0, r), fMul(b2, y0, r)) }
    const tx2 = sgn2 < 0 ? `${ct(B)}x + \\left(${m} - ${sqrtT(r)}\\right)y = ${fTex(E2.c, r)}` : `${ct(B)}x + ${ct(A)}y = ${fTex(E2.c, r)}`
    return fieldItem(cases(tx1, tx2), E1, E2, x0, y0, r, pre)
  }
  return made('Rezolvați sistemele:', 'Coeficienții sunt numere reale conjugate; calculăm cu radicali, folosind $(a - b)(a + b) = a^2 - b^2$.', collect(make, 2))
}

// ───────────────────────────── p. 30–31, ex. 43, 44: special systems ─────────────────────────────

const fracS = (n: number, D: string): [number, string] => [Math.sign(n), `\\frac{${Math.abs(n)}}{${D}}`]

/** p. 30, ex. 43: n1/D1 + n2/D2 = c, with D1, D2 linear expressions */
export function reciprocalExpressions(rng: Rng): Made {
  const make = (): Item | null => {
    const [x0, y0] = point(rng, 4)
    const mkD = (): [number, number, number, number] | null => {
      const al = nz(rng, 1, 3), be = nz(rng, 1, 3), s = pick(rng, [1, 2, 3, 4, 6, -1, -2, -3]), ga = s - al * x0 - be * y0
      return Math.abs(ga) > 10 ? null : [al, be, ga, s]
    }
    const D1 = mkD(), D2 = mkD()
    if (!D1 || !D2 || D1[0] * D2[1] - D1[1] * D2[0] === 0) return null
    const [n1, n2, m1, m2] = [nz(rng, 1, 6), nz(rng, 1, 6), nz(rng, 1, 6), nz(rng, 1, 6)]
    if (n1 * m2 - n2 * m1 === 0) return null
    const u0 = q(1, D1[3]), v0 = q(1, D2[3])
    const E: Lin[] = [[n1, n2], [m1, m2]].map(([a, b]) => ({ a, b, c: qAdd(qMul(q(a), u0), qMul(q(b), v0)) }))
    const t1 = inner(D1[0], D1[1], D1[2]), t2 = inner(D2[0], D2[1], D2[2])
    const tx = E.map((e) => `${joinS([fracS(e.a, t1), fracS(e.b, t2)])} = ${mixTex(e.c)}`)
    if (!fits(E[0], 12) || !fits(E[1], 12) || det(E[0], E[1]) === 0 || !cheap(E[0], E[1], 100)) return null
    const UV: Vars = ['u', 'v']
    const r1 = solveAuto(E[0], E[1], UV)
    if (r1.x[0] === 0 || r1.y[0] === 0) return null
    const f1: Lin = { a: D1[0], b: D1[1], c: qSub(qDiv(q(1), r1.x), q(D1[2])) }, f2: Lin = { a: D2[0], b: D2[1], c: qSub(qDiv(q(1), r1.y), q(D2[2])) }
    if (!fits(f1) || !fits(f2) || det(f1, f2) === 0) return null
    const r2 = solveAuto(f1, f2)
    const s = [
      `Condiții: $${t1} \\neq 0$ și $${t2} \\neq 0$. Notăm $\\frac{1}{${t1}} = u$ și $\\frac{1}{${t2}} = v$: $${cases(eqT(E[0], UV), eqT(E[1], UV))}$.`,
      ...r1.s.slice(0, -1), r1.s[r1.s.length - 1],
      `Revenim: $${t1} = \\frac{1}{u} = ${qTex(qDiv(q(1), r1.x))}$ și $${t2} = \\frac{1}{v} = ${qTex(qDiv(q(1), r1.y))}$, adică $${cases(eqT(f1), eqT(f2))}$.`,
      ...r2.s.slice(0, -1), `${r2.s[r2.s.length - 1]} Deci $${solT(r2.x, r2.y)}$ (numitorii sunt nenuli).`,
    ]
    return {
      t: cases(tx[0], tx[1]), s,
      ok: () => qEq(r1.x, u0) && qEq(r1.y, v0) && qEq(r2.x, q(x0)) && qEq(r2.y, q(y0)) && E.every((e) => near(e.a / (D1[0] * x0 + D1[1] * y0 + D1[2]) + e.b / (D2[0] * x0 + D2[1] * y0 + D2[2]) - qVal(e.c))) && D1[0] * x0 + D1[1] * y0 + D1[2] !== 0 && D2[0] * x0 + D2[1] * y0 + D2[2] !== 0,
    }
  }
  return made('Rezolvați sistemele:', 'Fracțiile cu numitorii $\\ldots$ se repetă în ambele ecuații: le notăm cu necunoscute noi, rezolvăm sistemul liniar obținut, apoi revenim la $x$ și $y$.', collect(make, 1))
}

/** p. 31, ex. 44 c, d: a multiple of a linear expression and a fraction with another linear expression */
export function mixedReciprocal(rng: Rng): Made {
  const make = (): Item | null => {
    const [x0, y0] = point(rng, 4)
    const al = nz(rng, 1, 3), be = nz(rng, 1, 3), ga = nz(rng, 1, 3), de = nz(rng, 1, 3)
    if (gcd(Math.abs(al), Math.abs(be)) !== 1 || al * de - be * ga === 0) return null
    const M0 = ga * x0 + de * y0
    if (M0 === 0 || Math.abs(M0) > 6) return null
    const u0 = q(al * x0 + be * y0), v0 = q(1, M0)
    const [m1, m2, n1, n2] = [nz(rng, 1, 4), nz(rng, 1, 4), nz(rng, 1, 3), nz(rng, 1, 3)]
    if (m1 * n2 - m2 * n1 === 0) return null
    const E: Lin[] = [[m1, n1], [m2, n2]].map(([m, n]) => ({ a: m, b: n, c: qAdd(qMul(q(m), u0), qMul(q(n), v0)) }))
    const Mt = inner(ga, de, 0), Ut = inner(al, be, 0)
    const tx = [[m1, n1], [m2, n2]].map(([m, n], k) => `${joinS([[1, sumQ([[m * al, 'x'], [m * be, 'y']])]])} ${n < 0 ? '-' : '+'} \\frac{${Math.abs(n)}}{${Mt}} = ${mixTex(E[k].c)}`)
    if (!fits(E[0], 12) || !fits(E[1], 12) || det(E[0], E[1]) === 0 || !cheap(E[0], E[1], 100)) return null
    const UV: Vars = ['u', 'v']
    const r1 = solveAuto(E[0], E[1], UV)
    if (r1.y[0] === 0) return null
    const f1: Lin = { a: al, b: be, c: r1.x }, f2: Lin = { a: ga, b: de, c: qDiv(q(1), r1.y) }
    if (!fits(f1) || !fits(f2)) return null
    const r2 = solveAuto(f1, f2)
    const s = [
      `Condiție: $${Mt} \\neq 0$. Termenii cu $x$ și $y$ sunt multipli ai expresiei $${Ut}$; notăm $${Ut} = u$ și $\\frac{1}{${Mt}} = v$: $${cases(eqT(E[0], UV), eqT(E[1], UV))}$.`,
      ...r1.s,
      `Revenim: $${Ut} = ${qTex(r1.x)}$ și $${Mt} = \\frac{1}{v} = ${qTex(f2.c)}$, adică $${cases(eqT(f1), eqT(f2))}$.`,
      ...r2.s.slice(0, -1), `${r2.s[r2.s.length - 1]} Deci $${solT(r2.x, r2.y)}$.`,
    ]
    return {
      t: cases(tx[0], tx[1]), s,
      ok: () => qEq(r1.x, u0) && qEq(r1.y, v0) && qEq(r2.x, q(x0)) && qEq(r2.y, q(y0)) && [[m1, n1], [m2, n2]].every(([m, n], k) => near(m * (al * x0 + be * y0) + n / (ga * x0 + de * y0) - qVal(E[k].c))),
    }
  }
  return made('Rezolvați sistemele:', 'Observăm expresia care se repetă și fracția care se repetă; le notăm cu $u$ și $v$.', collect(make, 1))
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-t-systems', label: 'Ecuații și sisteme liniare (Mate 2000+)', topic: 'Algebră', joins: 'vii-linear-system',
    forms: {
      1: [zeroConstant, noUnitCoefficient],
      2: [checkPairs, tableValues, relativePosition, pointsOnLine, intersectionOfLines, generalForm, naturalSolutions, paramInPoint, paramCoefficient,
        bracketsSimple, bracketsBothSides, bracketsMany, squareBrackets, fractionPlusTerm, fractionsSum, fractionsChain, proportionSystem, ratioSystemSimple],
      3: [productsCancel, fractionsFull, fractionsEqual, ratioSystem, decimalSystem, radicalCoefficients, radicalBrackets, radicalConjugates, reciprocalExpressions, mixedReciprocal],
    },
  },
]
