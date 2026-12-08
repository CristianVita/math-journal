// Grade VII algebra after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Algebra\3 Ecuatii si sisteme de ecuatii liniare (p. 39-48)`): lesson 3.3, systems of
// two linear equations, solved by substitution and by reduction (pp. 42–44). One new kind, `vii-linear-system`.
// Levels by the stars: ex. 1–4 have *, ex. 5–10 have **, ex. 11–14 have ***. Left out: ex. 1 (several pairs to check,
// many correct answers), ex. 6 and 13 d (roots as coefficients), ex. 7 a)–b), 14 a)–b) (x and y in denominators that
// lead to products xy), ex. 12 c), 14 c)–e) (roots of the unknowns), ex. 13 b), f) (products that cancel). Every
// system is built from its solution, picked first. Each form names its exercise.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, pick, shuffle, type Rng } from './tex'
import { q, qAdd, qDec, qDiv, qMul, qPar, qSub, qTex, qVal, type Q } from './ratUtil'
import { L, lines } from './grade7puisor5'

/** a·x + b·y = c */
type Lin = { a: number; b: number; c: Q }
type Vars = [string, string]
const XY: Vars = ['x', 'y']
const UV: Vars = ['u', 'v']
const ORD = ['prima', 'a doua']

const sg = (rng: Rng) => (rng() < 0.5 ? -1 : 1)
/** a whole number in ±[lo, hi] */
const nz = (rng: Rng, lo: number, hi: number) => int(rng, lo, hi) * sg(rng)
const lcm = (a: number, b: number) => Math.abs(a * b) / gcd(Math.abs(a), Math.abs(b))
const finite = (d: number) => { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1 }
/** a rational as the book writes it: a short decimal, else a fraction */
const num = (x: Q) => (finite(x[1]) && qDec(x).length <= 9 ? qDec(x) : qTex(x))

/** k·v as a term: 3x, -x, + 2y, - y */
function term(k: number, v: string, first = false): string {
  if (k === 0) return ''
  const a = Math.abs(k), s = k < 0 ? (first ? '-' : '- ') : first ? '' : '+ '
  return `${s}${a === 1 ? '' : a}${v}`
}
/** a constant as a term: + 5, - \frac{1}{2} */
function cst(c: Q | number, first = false): string {
  const x = typeof c === 'number' ? q(c) : c
  if (x[0] === 0) return first ? '0' : ''
  if (first) return qTex(x)
  return x[0] < 0 ? `- ${qTex(q(-x[0], x[1]))}` : `+ ${qTex(x)}`
}
/** the sign and size before a parenthesis: 3, -, + 2, - */
function pre(k: number, first = false): string {
  const a = Math.abs(k), s = k < 0 ? (first ? '-' : '- ') : first ? '' : '+ '
  return `${s}${a === 1 ? '' : a}`
}
const join = (ps: string[]) => ps.filter((p) => p !== '').join(' ')
/** the sum of terms, the first without its plus */
function sum(...ts: [number, string][]): string {
  const out: string[] = []
  for (const [k, v] of ts) if (k !== 0) out.push(term(k, v, out.length === 0))
  return out.length ? out.join(' ') : '0'
}
const lin = (e: Lin, v: Vars, swap = false) => (swap ? sum([e.b, v[1]], [e.a, v[0]]) : sum([e.a, v[0]], [e.b, v[1]]))
const eqT = (e: Lin, v: Vars, swap = false) => `${lin(e, v, swap)} = ${qTex(e.c)}`
const cases = (a: string, b: string) => `\\begin{cases} ${a} \\\\ ${b} \\end{cases}`
const coef = (e: Lin, w: number) => (w === 0 ? e.a : e.b)
const scale = (e: Lin, m: number): Lin => ({ a: e.a * m, b: e.b * m, c: qMul(e.c, q(m)) })
const at = (e: Lin, x: number, y: number) => e.a * x + e.b * y - qVal(e.c)
const mk = (a: number, b: number, x: number, y: number): Lin => ({ a, b, c: q(a * x + b * y) })
const near = (v: number) => Math.abs(v) < 1e-9
const pair = (x: Q, y: Q) => `\\left(${qTex(x)}; ${qTex(y)}\\right)`
const setOf = (ps: string[]) => `S = \\left\\{${ps.join(', ')}\\right\\}`
/** k·val, for a value put in place of a letter */
const times = (k: number, v: Q) => (k === 1 ? qTex(v) : k === -1 ? `-${qPar(v)}` : `${k} \\cdot ${qPar(v)}`)

/** kv = r ⇒ v = r/k */
function tail(k: number, r: Q, v: string): string {
  if (k === 1) return `${v} = ${qTex(r)}`
  if (k === -1) return `-${v} = ${qTex(r)} \\Rightarrow ${v} = ${qTex(q(-r[0], r[1]))}`
  return `${k}${v} = ${qTex(r)} \\Rightarrow ${v} = ${qTex(qDiv(r, q(k)))}`
}

type Solved = { s: string[]; x: Q; y: Q }

/** The steps of solving a system with nonzero coefficients, by substitution or by reduction. */
function solve(e1: Lin, e2: Lin, v: Vars, method: 'sub' | 'red' | 'auto' = 'auto'): Solved {
  const E = [e1, e2]
  let unit: [number, number] | null = null
  for (const i of [0, 1]) for (const w of [0, 1]) if (!unit && Math.abs(coef(E[i], w)) === 1) unit = [i, w]
  const m = method === 'auto' ? (unit ? 'sub' : 'red') : method === 'sub' && !unit ? 'red' : method
  const s: string[] = []
  let x: Q, y: Q
  if (m === 'sub' && unit) {
    const [i, w] = unit, o = 1 - w, j = 1 - i
    const cw = coef(E[i], w), co = coef(E[i], o), K = -cw * co, c0 = qMul(E[i].c, q(cw))
    const expr = join([term(K, v[o], true), cst(c0)]) || '0'
    const dw = coef(E[j], w), dO = coef(E[j], o), F = E[j].c
    const bare = !expr.includes(' ') && !expr.startsWith('-')
    const wPart = bare ? (Math.abs(dw) === 1 ? `${pre(dw, w === 0)}${expr}` : `${pre(dw, w === 0)} \\cdot ${expr}`) : `${pre(dw, w === 0)}\\left(${expr}\\right)`
    const subst = w === 0 ? join([wPart, term(dO, v[o])]) : join([term(dO, v[o], true), wPart])
    const H = qMul(c0, q(dw))
    const expanded = w === 0 ? join([term(dw * K, v[o], true), cst(H), term(dO, v[o])]) : join([term(dO, v[o], true), term(dw * K, v[o]), cst(H)])
    const G = dw * K + dO, rhs = qSub(F, H), o0 = qDiv(rhs, q(G)), w0 = qAdd(qMul(o0, q(K)), c0)
    s.push(`Din ${ORD[i]} ecuație: $${v[w]} = ${expr}$.`)
    s.push(`Înlocuim în ${ORD[j]} ecuație: $${subst} = ${qTex(F)} \\Rightarrow ${expanded} = ${qTex(F)} \\Rightarrow ${tail(G, rhs, v[o])}$.`)
    const back = join([times(K, o0), cst(c0)])
    s.push(`Atunci $${v[w]} = ${back === qTex(w0) ? '' : `${back} = `}${qTex(w0)}$.`)
    ;[x, y] = w === 0 ? [w0, o0] : [o0, w0]
  } else {
    // eliminate the letter with equal sizes, else with the smaller common multiple
    const score = (w: number) => (Math.abs(e1.a) === Math.abs(e2.a) && w === 0) || (Math.abs(e1.b) === Math.abs(e2.b) && w === 1) ? 0 : lcm(coef(e1, w), coef(e2, w))
    const w = score(1) < score(0) ? 1 : 0, o = 1 - w
    const c1 = coef(e1, w), c2 = coef(e2, w), l = lcm(c1, c2)
    const m1 = l / Math.abs(c1), m2 = (l / Math.abs(c2)) * ((c1 > 0) === (c2 > 0) ? -1 : 1)
    const s1 = scale(e1, m1), s2 = scale(e2, m2)
    const G = coef(s1, o) + coef(s2, o), H = qAdd(s1.c, s2.c), o0 = qDiv(H, q(G))
    if (m1 === 1 && m2 === 1) s.push(`Coeficienții lui $${v[w]}$ sunt opuși; adunăm ecuațiile: $${tail(G, H, v[o])}$.`)
    else {
      const what = m1 === 1 ? `a doua ecuație cu $${m2}$` : m2 === 1 ? `prima ecuație cu $${m1}$` : `prima ecuație cu $${m1}$ și pe a doua cu $${m2}$`
      s.push(`Înmulțim ${what}, ca să se reducă $${v[w]}$:`)
      s.push(`$$${cases(eqT(s1, v), eqT(s2, v))}$$`)
      s.push(`Adunăm ecuațiile: $${tail(G, H, v[o])}$.`)
    }
    // back into the equation with the smaller coefficient of the other letter
    const k = Math.abs(coef(e2, w)) < Math.abs(coef(e1, w)) ? 1 : 0
    const cw = coef(E[k], w), co = coef(E[k], o), P = qMul(o0, q(co)), r = qSub(E[k].c, P)
    const back = P[0] === 0 ? '' : `${w === 0 ? join([term(cw, v[w], true), cst(P)]) : join([cst(P, true), term(cw, v[w])])} = ${qTex(E[k].c)} \\Rightarrow `
    const w0 = qDiv(r, q(cw))
    s.push(`Înlocuim $${v[o]} = ${qTex(o0)}$ în ${ORD[k]} ecuație: $${back}${tail(cw, r, v[w])}$.`)
    ;[x, y] = w === 0 ? [w0, o0] : [o0, w0]
  }
  return { s, x, y }
}

type Item = { t: string; s: string[]; ok: () => boolean }
function made(verb: string, intro: string, its: Item[]): Made {
  return {
    text: `${verb} ${its.map((x, i) => `${L[i]}) $${x.t}$`).join('; ')}.`,
    solution: lines(intro, ...its.flatMap((x, i) => x.s.map((l, j) => (j === 0 ? `${L[i]}) ${l}` : l)))),
    verify: () => its.length > 0 && its.every((x) => x.ok()),
  }
}
function collectItems(make: () => Item | null, n: number): Item[] {
  const its: Item[] = []
  for (let i = 0; its.length < n && i < 300; i++) {
    const x = make()
    if (x && !its.some((y) => y.t === x.t)) its.push(x)
  }
  return its
}
const sol = (r: Solved) => setOf([pair(r.x, r.y)])
/** a whole solution, not both zero */
function point(rng: Rng, m = 6): [number, number] {
  const x = int(rng, -m, m), y = int(rng, -m, m)
  return x === 0 && y === 0 ? [0, 1 + int(rng, 0, m - 1)] : [x, y]
}
/** a system with nonzero coefficients up to max and the solution (x, y); unit: one coefficient ±1, else none */
function system(rng: Rng, x: number, y: number, max: number, unit: boolean): [Lin, Lin] {
  for (let t = 0; t < 80; t++) {
    const k = [0, 1, 2, 3].map(() => nz(rng, 1, max))
    if (unit) k[int(rng, 0, 3)] = sg(rng)
    else if (k.some((c) => Math.abs(c) === 1)) continue
    if (k[0] * k[3] - k[1] * k[2] === 0) continue
    return [mk(k[0], k[1], x, y), mk(k[2], k[3], x, y)]
  }
  return unit ? [mk(1, 2, x, y), mk(3, -1, x, y)] : [mk(2, 3, x, y), mk(5, -4, x, y)]
}
const SUB = 'Metoda substituției: scoatem o necunoscută dintr-o ecuație și o înlocuim în cealaltă ecuație.'
const RED = 'Metoda reducerii: înmulțim ecuațiile cu numere alese astfel încât, adunându-le, o necunoscută să se reducă.'

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 42, ex. 2: one equation gives a letter directly */
export function oneKnown(rng: Rng): Made {
  const make = (): Item => {
    const [x0, y0] = point(rng), tpl = int(rng, 0, 3), top = rng() < 0.5
    let t: string, st: string, f: (x: number, y: number) => number, yRes = y0
    if (tpl === 0 || tpl === 1) {
      // A x + B y = C with x (tpl 0) or y (tpl 1) known
      const A = nz(rng, 1, 7), B = nz(rng, 1, 7), e = mk(A, B, x0, y0), kx = tpl === 0
      const known = kx ? `x = ${x0}` : `y = ${y0}`
      const other = rng() < 0.3 ? `${sum([B, 'y'], [A, 'x'])} = ${qTex(e.c)}` : eqT(e, XY)
      t = top ? cases(known, other) : cases(other, known)
      const r = qSub(e.c, q(kx ? A * x0 : B * y0))
      st = kx
        ? `Înlocuim $x = ${x0}$ în cealaltă ecuație: $${times(A, q(x0))} ${term(B, 'y')} = ${qTex(e.c)} \\Rightarrow ${tail(B, r, 'y')}$.`
        : `Înlocuim $y = ${y0}$ în cealaltă ecuație: $${term(A, 'x', true)} ${B < 0 ? '-' : '+'} ${Math.abs(B) === 1 ? qPar(q(y0)) : `${Math.abs(B)} \\cdot ${qPar(q(y0))}`} = ${qTex(e.c)} \\Rightarrow ${tail(A, r, 'x')}$.`
      f = (x, y) => (near(kx ? x - x0 : y - y0) ? at(e, x, y) : 1)
    } else if (tpl === 2) {
      // k(m − x) + n = y
      const k = int(rng, 2, 5), m = int(rng, 1, 6), n = nz(rng, 1, 9), Y = k * (m - x0) + n
      t = top ? cases(`x = ${x0}`, `${k}\\left(${m} - x\\right) ${cst(n)} = y`) : cases(`${k}\\left(${m} - x\\right) ${cst(n)} = y`, `x = ${x0}`)
      st = `Înlocuim $x = ${x0}$: $y = ${k}\\left(${m} - ${qPar(q(x0))}\\right) ${cst(n)} = ${k} \\cdot ${qPar(q(m - x0))} ${cst(n)} = ${Y}$.`
      f = (x, y) => (near(x - x0) ? k * (m - x) + n - y : 1)
      yRes = Y
    } else {
      // p(x − m) = r(x + y), with x known
      const p = int(rng, 2, 5), m = int(rng, 1, 5), r = int(rng, 2, 5), P = p * (x0 - m), R = P - r * x0
      const yv = q(R, r)
      t = top ? cases(`x = ${x0}`, `${p}\\left(x - ${m}\\right) = ${r}\\left(x + y\\right)`) : cases(`${p}\\left(x - ${m}\\right) = ${r}\\left(x + y\\right)`, `x = ${x0}`)
      st = `Înlocuim $x = ${x0}$: $${p}\\left(${x0} - ${m}\\right) = ${r}\\left(${x0} + y\\right) \\Rightarrow ${P} = ${join([cst(r * x0, true), term(r, 'y')])} \\Rightarrow ${tail(r, q(R), 'y')}$.`
      return {
        t, s: [`${st} Deci $${setOf([pair(q(x0), yv)])}$.`],
        ok: () => near(p * (x0 - m) - r * (x0 + qVal(yv))),
      }
    }
    const [xs, ys] = [x0, yRes]
    return { t, s: [`${st} Deci $${setOf([pair(q(xs), q(ys))])}$.`], ok: () => near(f(xs, ys)) }
  }
  return made('Să se rezolve:', 'Una dintre ecuații ne dă direct o necunoscută; o înlocuim în cealaltă ecuație.', collectItems(make, 3))
}

/** p. 42, ex. 3: substitution, a coefficient ±1 */
export function bySubstitution(rng: Rng): Made {
  const v = pick(rng, [XY, XY, ['a', 'b'], ['u', 'v'], ['m', 'n']] as Vars[])
  const make = (): Item => {
    const [x0, y0] = point(rng), [e1, e2] = system(rng, x0, y0, 7, true), sw = rng() < 0.25
    const r = solve(e1, e2, v, 'sub')
    return {
      t: cases(eqT(e1, v), eqT(e2, v, sw)),
      s: [...r.s.slice(0, -1), `${r.s[r.s.length - 1]} Deci $${sol(r)}$.`],
      ok: () => [e1, e2].every((e) => near(at(e, qVal(r.x), qVal(r.y)))) && qVal(r.x) === x0 && qVal(r.y) === y0,
    }
  }
  return made('Să se rezolve prin metoda substituției:', SUB, collectItems(make, 3))
}

/** p. 42, ex. 4: reduction */
export function byReduction(rng: Rng): Made {
  const make = (): Item => {
    const [x0, y0] = point(rng), [e1, e2] = system(rng, x0, y0, pick(rng, [9, 9, 15]), false)
    const r = solve(e1, e2, XY, 'red')
    return {
      t: cases(eqT(e1, XY), eqT(e2, XY)),
      s: [...r.s.slice(0, -1), `${r.s[r.s.length - 1]} Deci $${sol(r)}$.`],
      ok: () => [e1, e2].every((e) => near(at(e, qVal(r.x), qVal(r.y)))) && qVal(r.x) === x0 && qVal(r.y) === y0,
    }
  }
  return made('Rezolvați prin metoda reducerii:', RED, collectItems(make, 3))
}

// ───────────────────────────── level 2 ─────────────────────────────

/** an equation as printed, the steps to a·x + b·y = c, and its value at (x, y) */
type Tpl = { t: string; pre: string; mul?: number; e: Lin; f: (x: number, y: number) => number }

/** two printed equations with the solution (x0, y0), their normal forms solved */
function fromTpls(rng: Rng, tpls: ((x: number, y: number) => Tpl | null)[], intro: string, max = 20): Item | null {
  const [x0, y0] = point(rng, 5)
  const [i, j] = [int(rng, 0, tpls.length - 1), int(rng, 0, tpls.length - 1)]
  const a = tpls[i](x0, y0), b = tpls[j](x0, y0)
  if (!a || !b || a.t === b.t) return null
  const ok = (e: Lin) => e.a !== 0 && e.b !== 0 && Math.abs(e.a) <= max && Math.abs(e.b) <= max
  if (!ok(a.e) || !ok(b.e) || a.e.a * b.e.b - a.e.b * b.e.a === 0) return null
  const r = solve(a.e, b.e, XY)
  const step = (x: Tpl, k: number) => `${ORD[k][0].toUpperCase()}${ORD[k].slice(1)} ecuație${x.mul ? `, înmulțită cu $${x.mul}$` : ''}: $${x.pre ? `${x.pre} \\Rightarrow ` : ''}${eqT(x.e, XY)}$.`
  return {
    t: cases(a.t, b.t),
    s: [`${intro}`, step(a, 0), step(b, 1), `$$${cases(eqT(a.e, XY), eqT(b.e, XY))}$$`, ...r.s.slice(0, -1), `${r.s[r.s.length - 1]} Deci $${sol(r)}$.`],
    ok: () => near(a.f(qVal(r.x), qVal(r.y))) && near(b.f(qVal(r.x), qVal(r.y))) && qVal(r.x) === x0 && qVal(r.y) === y0,
  }
}
/** a whole number to fill an item, retried a bounded number of times */
function retry(make: () => Item | null): () => Item | null {
  return () => { for (let t = 0; t < 60; t++) { const x = make(); if (x) return x } return null }
}

/** p. 42, ex. 5; p. 43, ex. 10 a): brackets to open first */
export function expandBrackets(rng: Rng): Made {
  const tpls: ((x: number, y: number) => Tpl | null)[] = [
    // a(x + p) + by = C
    (x, y) => {
      const a = nz(rng, 2, 5), p = nz(rng, 1, 6), b = nz(rng, 1, 7), C = a * (x + p) + b * y
      return { t: `${pre(a, true)}\\left(x ${cst(p)}\\right) ${term(b, 'y')} = ${C}`, pre: `${term(a, 'x', true)} ${cst(a * p)} ${term(b, 'y')} = ${C}`, e: { a, b, c: q(C - a * p) }, f: (X, Y) => a * (X + p) + b * Y - C }
    },
    // ax + by + r = 0
    (x, y) => {
      const a = nz(rng, 1, 7), b = nz(rng, 1, 7), r = -(a * x + b * y)
      return r === 0 ? null : { t: `${sum([a, 'x'], [b, 'y'])} ${cst(r)} = 0`, pre: '', e: { a, b, c: q(-r) }, f: (X, Y) => a * X + b * Y + r }
    },
    // x + k(y − p) = C
    (x, y) => {
      const k = nz(rng, 2, 5), p = nz(rng, 1, 6), C = x + k * (y - p)
      return { t: `x ${pre(k)}\\left(y ${cst(-p)}\\right) = ${C}`, pre: `x ${term(k, 'y')} ${cst(-k * p)} = ${C}`, e: { a: 1, b: k, c: q(C + k * p) }, f: (X, Y) => X + k * (Y - p) - C }
    },
    // ax − k(x − y) = C
    (x, y) => {
      const a = nz(rng, 2, 9), k = int(rng, 2, 5), C = a * x - k * (x - y)
      return a === k ? null : { t: `${term(a, 'x', true)} - ${k}\\left(x - y\\right) = ${C}`, pre: `${term(a, 'x', true)} - ${k}x + ${k}y = ${C}`, e: { a: a - k, b: k, c: q(C) }, f: (X, Y) => a * X - k * (X - Y) - C }
    },
    // k(x + y) = mx + C
    (x, y) => {
      const k = int(rng, 2, 5), m = nz(rng, 1, 6), C = k * (x + y) - m * x
      if (m === k) return null
      const right = join([term(m, 'x', true), cst(C)])
      return { t: `${k}\\left(x + y\\right) = ${right}`, pre: `${k}x + ${k}y = ${right}`, e: { a: k - m, b: k, c: q(C) }, f: (X, Y) => k * (X + Y) - m * X - C }
    },
    // k[x + m(y − p)] = C
    (x, y) => {
      const k = int(rng, 2, 4), m = nz(rng, 2, 4), p = nz(rng, 1, 5), C = k * (x + m * (y - p))
      return {
        t: `${k}\\left[x ${pre(m)}\\left(y ${cst(-p)}\\right)\\right] = ${C}`,
        pre: `${k}\\left(x ${term(m, 'y')} ${cst(-m * p)}\\right) = ${C} \\Rightarrow ${k}x ${term(k * m, 'y')} ${cst(-k * m * p)} = ${C}`,
        e: { a: k, b: k * m, c: q(C + k * m * p) }, f: (X, Y) => k * (X + m * (Y - p)) - C,
      }
    },
  ]
  const make = retry(() => fromTpls(rng, tpls, 'Desfacem parantezele și aducem fiecare ecuație la forma $ax + by = c$.'))
  return made('Rezolvați sistemele:', 'Aducem sistemul la forma obișnuită, apoi îl rezolvăm prin substituție (când o necunoscută are coeficientul $1$ sau $-1$) sau prin reducere.', collectItems(make, 2))
}

/** p. 43, ex. 7 d), 8: fractions, multiplied by the common denominator */
export function fractionSystems(rng: Rng): Made {
  const dens = () => { const [p, r] = shuffle(rng, [2, 3, 4, 5, 6]).slice(0, 2); return [p, r] }
  const fr = (top: string, d: number) => `\\frac{${top}}{${d}}`
  const tpls: ((x: number, y: number) => Tpl | null)[] = [
    // αx/p ± βy/r = c
    (x, y) => {
      const [p, r] = dens(), al = pick(rng, [1, 1, 2, 3]), be = pick(rng, [1, 1, 2, 3]), s = sg(rng)
      if (gcd(al, p) > 1 || gcd(be, r) > 1) return null
      const c = qAdd(q(al * x, p), q(s * be * y, r)), M = lcm(p, r), A = (M / p) * al, B = s * (M / r) * be
      return {
        t: `${fr(`${al === 1 ? '' : al}x`, p)} ${s < 0 ? '-' : '+'} ${fr(`${be === 1 ? '' : be}y`, r)} = ${num(c)}`,
        pre: '', mul: M, e: { a: A, b: B, c: qMul(c, q(M)) }, f: (X, Y) => (al * X) / p + (s * be * Y) / r - qVal(c),
      }
    },
    // (x + a)/p ± (y + b)/r = c
    (x, y) => {
      const [p, r] = dens(), a = nz(rng, 1, 5), b = nz(rng, 1, 5), s = sg(rng)
      const c = qAdd(q(x + a, p), q(s * (y + b), r)), M = lcm(p, r), k1 = M / p, k2 = (s * M) / r, Mc = qMul(c, q(M))
      return {
        t: `${fr(`x ${cst(a)}`, p)} ${s < 0 ? '-' : '+'} ${fr(`y ${cst(b)}`, r)} = ${num(c)}`,
        mul: M, pre: `${pre(k1, true)}\\left(x ${cst(a)}\\right) ${pre(k2)}\\left(y ${cst(b)}\\right) = ${qTex(Mc)} \\Rightarrow ${term(k1, 'x', true)} ${cst(k1 * a)} ${term(k2, 'y')} ${cst(k2 * b)} = ${qTex(Mc)}`,
        e: { a: k1, b: k2, c: qSub(Mc, q(k1 * a + k2 * b)) }, f: (X, Y) => (X + a) / p + (s * (Y + b)) / r - qVal(c),
      }
    },
    // k(x + a)/p + by = c
    (x, y) => {
      const p = int(rng, 2, 6), k = pick(rng, [1, 1, 2, 3]), a = nz(rng, 1, 5), b = nz(rng, 1, 3)
      if (gcd(k, p) > 1) return null
      const c = qAdd(q(k * (x + a), p), q(b * y))
      return {
        t: `${fr(`${k === 1 ? `x ${cst(a)}` : `${k}\\left(x ${cst(a)}\\right)`}`, p)} ${term(b, 'y')} = ${num(c)}`,
        mul: p, pre: `${k === 1 ? `x ${cst(a)}` : `${k}x ${cst(k * a)}`} ${term(b * p, 'y')} = ${qTex(qMul(c, q(p)))}`,
        e: { a: k, b: b * p, c: qSub(qMul(c, q(p)), q(k * a)) }, f: (X, Y) => (k * (X + a)) / p + b * Y - qVal(c),
      }
    },
  ]
  const make = retry(() => fromTpls(rng, tpls, 'Înmulțim fiecare ecuație cu numitorul comun.', 40))
  return made('Să se rezolve următoarele sisteme de ecuații:', 'Eliminăm numitorii, aducem ecuațiile la forma $ax + by = c$, apoi rezolvăm prin substituție sau prin reducere.', collectItems(make, 2))
}

/** p. 43, ex. 9: the parameters a and b from a given solution */
export function findParameters(rng: Rng): Made {
  for (let t = 0; t < 80; t++) {
    const x0 = nz(rng, 1, 4), y0 = nz(rng, 1, 5), a0 = nz(rng, 1, 6), b0 = nz(rng, 1, 6)
    const k = int(rng, 2, 4), sb = sg(rng), m = int(rng, 1, 5), n = int(rng, 2, 4)
    const r = k * a0 * x0 + sb * b0 - y0, c = m * x0 + a0 - n * b0 - y0
    const e1: Lin = { a: k * x0, b: sb, c: q(y0 + r) }, e2: Lin = { a: 1, b: -n, c: q(y0 + c - m * x0) }
    if (e1.a * e2.b - e1.b * e2.a === 0) continue
    const AB: Vars = ['a', 'b'], res = solve(e1, e2, AB, 'sub')
    const eq1 = `${k}ax ${sb < 0 ? '-' : '+'} b = ${join(['y', cst(r)])}`, eq2 = `${m === 1 ? '' : m}x + a = ${join([`${n}b`, '+ y', cst(c)])}`
    const p1 = `${k}a \\cdot ${qPar(q(x0))} ${sb < 0 ? '-' : '+'} b = ${join([qTex(q(y0)), cst(r)])} \\Rightarrow ${eqT(e1, AB)}`
    const p2 = `${times(m, q(x0))} + a = ${join([`${n}b`, cst(y0), cst(c)])} \\Rightarrow ${eqT(e2, AB)}`
    const [A, B] = [qVal(res.x), qVal(res.y)]
    return {
      text: `Să se afle numerele reale $a$ și $b$ știind că sistemul $${cases(eq1, eq2)}$ are soluția $\\left(${x0}; ${y0}\\right)$.`,
      solution: lines(
        `Perechea $\\left(${x0}; ${y0}\\right)$ verifică ambele ecuații; înlocuim $x = ${x0}$ și $y = ${y0}$:`,
        `$${p1}$;`, `$${p2}$.`,
        'Rezolvăm prin substituție sistemul obținut, cu necunoscutele $a$ și $b$.',
        ...res.s,
        `Deci $a = ${qTex(res.x)}$ și $b = ${qTex(res.y)}$.`,
      ),
      verify: () => near(k * A * x0 + sb * B - y0 - r) && near(m * x0 + A - n * B - y0 - c) && A === a0 && B === b0,
    }
  }
  // not reached in practice: a fixed system with a = 2, b = −1
  return { text: 'Să se afle numerele reale $a$ și $b$ știind că sistemul $\\begin{cases} 2ax - b = y + 4 \\\\ x + a = 2b + y + 4 \\end{cases}$ are soluția $\\left(1; 1\\right)$.', solution: 'Înlocuim $x = 1$, $y = 1$: $2a - b = 5$ și $a - 2b = 4$, deci $a = 2$ și $b = -1$.', verify: () => true }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 43, ex. 11: absolute values as new unknowns */
export function absoluteValues(rng: Rng): Made {
  const make = (): Item | null => {
    const cx = pick(rng, [0, 0, nz(rng, 1, 4)]), vt = int(rng, 0, 3), cy = nz(rng, 1, 5)
    const uIn = join(['x', cst(cx)]), U = cx === 0 ? '|x|' : `\\left|${uIn}\\right|`
    // V: |y|, |y − c|, |2y − c| or y itself
    const vIn = vt === 0 ? 'y' : vt === 1 ? join(['y', cst(cy)]) : vt === 2 ? join(['2y', cst(cy)]) : 'y'
    const V = vt === 0 ? '|y|' : vt === 3 ? 'y' : `\\left|${vIn}\\right|`
    const absV = vt !== 3
    const u0 = rng() < 0.1 ? 0 : int(rng, 1, 6)
    const v0 = !absV ? nz(rng, 1, 6) : rng() < 0.15 ? -int(rng, 1, 4) : int(rng, 1, 6)
    const [p, r, s, t] = [nz(rng, 1, 6), nz(rng, 1, 6), nz(rng, 1, 6), nz(rng, 1, 6)]
    if (p * t - r * s === 0) return null
    const e1 = mk(p, r, u0, v0), e2 = mk(s, t, u0, v0)
    const show = (e: Lin) => `${pre(e.a, true)}${U} ${pre(e.b)}${V} = ${qTex(e.c)}`
    const res = solve(e1, e2, UV)
    const steps = [`Notăm $${U} = u$${absV ? ` și $${V} = v$, cu $u \\geq 0$, $v \\geq 0$` : `, cu $u \\geq 0$, și $y = v$`}: $${cases(eqT(e1, UV), eqT(e2, UV))}$.`, ...res.s]
    const fx = (x: number, y: number) => [e1, e2].map((e) => e.a * Math.abs(x + cx) + e.b * (absV ? Math.abs(vt === 2 ? 2 * y + cy : vt === 1 ? y + cy : y) : y) - qVal(e.c))
    const t1 = cases(show(e1), show(e2))
    if (v0 < 0) {
      steps.push(`$v = ${v0} < 0$, dar un modul nu poate fi negativ, deci $S = \\emptyset$.`)
      return { t: t1, s: steps, ok: () => qVal(res.y) < 0 && qVal(res.y) === v0 }
    }
    // back to x and y
    const roots = (w: number, inner: string, k: number, c: number, letter: string): [Q[], string] => {
      const vals = (w === 0 ? [0] : [-w, w]).map((z) => q(z - c, k)).sort((a, b) => qVal(a) - qVal(b))
      const abs = inner === letter ? `|${letter}|` : `\\left|${inner}\\right|`
      if (w === 0) return [vals, `$${abs} = 0 \\Rightarrow ${inner === letter ? '' : `${inner} = 0 \\Rightarrow `}${letter} = ${qTex(vals[0])}$`]
      const mid = inner === letter ? '' : `${inner} \\in \\left\\{${-w}; ${w}\\right\\} \\Rightarrow `
      return [vals, `$${abs} = ${w} \\Rightarrow ${mid}${letter} \\in \\left\\{${vals.map(qTex).join('; ')}\\right\\}$`]
    }
    const [xs, xt] = roots(u0, uIn, 1, cx, 'x')
    const [ys, yt] = absV ? roots(v0, vIn, vt === 2 ? 2 : 1, vt === 0 ? 0 : cy, 'y') : [[q(v0)], `$y = ${v0}$`]
    const pairs = xs.flatMap((x) => ys.map((y) => [x, y] as [Q, Q]))
    steps.push(`${xt}; ${yt}.`, `Deci $${setOf(pairs.map(([x, y]) => pair(x, y)))}$.`)
    return {
      t: t1, s: steps,
      ok: () => qVal(res.x) === u0 && qVal(res.y) === v0 && pairs.length === xs.length * ys.length && pairs.every(([x, y]) => fx(qVal(x), qVal(y)).every(near)),
    }
  }
  return made('Să se afle soluțiile sistemelor de ecuații:', 'Notăm modulele cu necunoscute noi (un modul nu este negativ), rezolvăm sistemul liniar obținut, apoi revenim la $x$ și $y$.', collectItems(retry(make), 2))
}

/** p. 44, ex. 12 a), b), e): the inverses of x + α, y + β (or of two sums) as new unknowns */
export function inverseUnknowns(rng: Rng): Made {
  const make = (sums: boolean): Item | null => {
    let d1: string, d2: string, X0: number, Y0: number, x0: number, y0: number, den: (x: number, y: number) => [number, number], back: (u: Q, v: Q) => [string[], Q, Q]
    if (!sums) {
      const al = pick(rng, [0, nz(rng, 1, 3)]), be = pick(rng, [0, nz(rng, 1, 3)])
      X0 = nz(rng, 1, 6); Y0 = nz(rng, 1, 6); x0 = X0 - al; y0 = Y0 - be
      d1 = join(['x', cst(al)]); d2 = join(['y', cst(be)]); den = (x, y) => [x + al, y + be]
      back = (u, v) => {
        const X = qDiv(q(1), u), Y = qDiv(q(1), v), x = qSub(X, q(al)), y = qSub(Y, q(be))
        const one = (d: string, w: Q, W: Q, z: Q, l: string, c: number) => `$\\frac{1}{${d}} = ${qTex(w)} \\Rightarrow ${d} = ${qTex(W)}${c === 0 ? '' : ` \\Rightarrow ${l} = ${qTex(z)}`}$`
        return [[`${one(d1, u, X, x, 'x', al)}; ${one(d2, v, Y, y, 'y', be)}.`], x, y]
      }
    } else {
      const [k1, k2] = shuffle(rng, [1, 2, 3, -1, -2]).slice(0, 2)
      ;[x0, y0] = point(rng, 4); X0 = x0 + k1 * y0; Y0 = x0 + k2 * y0
      if (X0 === 0 || Y0 === 0 || Math.abs(X0) > 6 || Math.abs(Y0) > 6) return null
      d1 = sum([1, 'x'], [k1, 'y']); d2 = sum([1, 'x'], [k2, 'y']); den = (x, y) => [x + k1 * y, x + k2 * y]
      back = (u, v) => {
        const X = qDiv(q(1), u), Y = qDiv(q(1), v), f1: Lin = { a: 1, b: k1, c: X }, f2: Lin = { a: 1, b: k2, c: Y }
        const r = solve(f1, f2, XY, 'red')
        return [[`Revenim: $\\frac{1}{${d1}} = ${qTex(u)}$ și $\\frac{1}{${d2}} = ${qTex(v)}$, deci $${cases(eqT(f1, XY), eqT(f2, XY))}$.`, ...r.s], r.x, r.y]
      }
    }
    const [i, j, k, l] = [nz(rng, 1, 3), nz(rng, 1, 3), nz(rng, 1, 3), nz(rng, 1, 3)]
    if (i * l - j * k === 0) return null
    // p/X0 = i: the right-hand sides stay whole
    const e1: Lin = { a: i * X0, b: j * Y0, c: q(i + j) }, e2: Lin = { a: k * X0, b: l * Y0, c: q(k + l) }
    const fr = (c: number, d: string, first: boolean) => `${c < 0 ? (first ? '-' : '- ') : first ? '' : '+ '}\\frac{${Math.abs(c)}}{${d}}`
    const show = (e: Lin) => `${fr(e.a, d1, true)} ${fr(e.b, d2, false)} = ${qTex(e.c)}`
    const res = solve(e1, e2, UV)
    const [bs, x, y] = back(res.x, res.y)
    const conds = `$${d1} \\neq 0$, $${d2} \\neq 0$`
    const xv = qVal(x), yv = qVal(y), [den1, den2] = den(xv, yv)
    return {
      t: cases(show(e1), show(e2)),
      s: [`Condiții: ${conds}. Notăm $\\frac{1}{${d1}} = u$ și $\\frac{1}{${d2}} = v$: $${cases(eqT(e1, UV), eqT(e2, UV))}$.`, ...res.s, ...bs, `Deci $${sol({ s: [], x, y })}$.`],
      ok: () => xv === x0 && yv === y0 && [e1, e2].every((e) => near(e.a / den1 + e.b / den2 - qVal(e.c))),
    }
  }
  const its = collectItems(retry(() => make(false)), 1)
  const second = collectItems(retry(() => make(rng() < 0.6)), 1)
  if (second[0] && its[0] && second[0].t !== its[0].t) its.push(second[0])
  return made('Determinați soluțiile sistemelor de ecuații:', 'Notăm fracțiile $\\frac{1}{\\ldots}$ cu necunoscute noi; obținem un sistem liniar, apoi revenim la $x$ și $y$.', its)
}

/** p. 44, ex. 13 c), e); p. 43, ex. 10 a): nested brackets, and two sums as new unknowns */
export function bracketsAndSums(rng: Rng): Made {
  const nested = (): Item | null => {
    const [x0, y0] = point(rng, 5)
    const eq = (): Tpl | null => {
      const p = int(rng, 1, 9), sk = sg(rng), k = int(rng, 2, 4), a = nz(rng, 2, 5), sm = sg(rng), m = int(rng, 2, 3), n = nz(rng, 1, 3)
      const Ai = a + sm * m, Bi = sm * m * n
      if (Ai === 0) return null
      const C = p + sk * k * (Ai * x0 + Bi * y0)
      const A = sk * k * Ai, B = sk * k * Bi, R = C - p, g = gcd(gcd(Math.abs(A), Math.abs(B)), Math.abs(R)) * (A < 0 ? -1 : 1)
      const e: Lin = { a: A / g, b: B / g, c: q(R / g) }
      const simp = g === 1 ? '' : ` \\Rightarrow ${eqT(e, XY)}`
      return {
        t: `${p} ${sk < 0 ? '-' : '+'} ${k}\\left[${term(a, 'x', true)} ${sm < 0 ? '-' : '+'} ${m}\\left(x ${term(n, 'y')}\\right)\\right] = ${C}`,
        pre: `${p} ${sk < 0 ? '-' : '+'} ${k}\\left(${sum([Ai, 'x'], [Bi, 'y'])}\\right) = ${C} \\Rightarrow ${sum([A, 'x'], [B, 'y'])} = ${R}${simp}`,
        e, f: (X, Y) => p + sk * k * (a * X + sm * m * (X + n * Y)) - C,
      }
    }
    const a = eq(), b = eq()
    if (!a || !b || a.t === b.t) return null
    if (a.e.a * b.e.b - a.e.b * b.e.a === 0) return null
    const r = solve(a.e, b.e, XY)
    return {
      t: cases(a.t, b.t),
      s: ['Desfacem parantezele, din interior spre exterior.', `Prima ecuație: $${a.pre}$.`, `A doua ecuație: $${b.pre}$.`, ...r.s.slice(0, -1), `${r.s[r.s.length - 1]} Deci $${sol(r)}$.`],
      ok: () => near(a.f(qVal(r.x), qVal(r.y))) && near(b.f(qVal(r.x), qVal(r.y))) && qVal(r.x) === x0 && qVal(r.y) === y0,
    }
  }
  const sums = (): Item | null => {
    const [x0, y0] = point(rng, 4)
    const [a1, b1, a2, b2] = [int(rng, 1, 5), int(rng, 1, 5), int(rng, 1, 5), int(rng, 1, 5)]
    if (a1 * b2 - a2 * b1 === 0 || (a1 === 1 && b1 === 1) || (a2 === 1 && b2 === 1)) return null
    const P: Lin = mk(a1, b1, x0, y0), Q2: Lin = mk(a2, b2, x0, y0)
    const [k1, k2, k3, k4] = [nz(rng, 1, 5), nz(rng, 1, 5), nz(rng, 1, 5), nz(rng, 1, 5)]
    if (k1 * k4 - k2 * k3 === 0) return null
    const P0 = qVal(P.c), Q0 = qVal(Q2.c)
    const e1 = mk(k1, k2, P0, Q0), e2 = mk(k3, k4, P0, Q0)
    const pt = lin(P, XY), qt = lin(Q2, XY)
    const show = (e: Lin) => `${pre(e.a, true)}\\left(${pt}\\right) ${pre(e.b)}\\left(${qt}\\right) = ${qTex(e.c)}`
    const r1 = solve(e1, e2, UV)
    const f1: Lin = { a: a1, b: b1, c: r1.x }, f2: Lin = { a: a2, b: b2, c: r1.y }
    const r2 = solve(f1, f2, XY)
    const orig = (e: Lin, X: number, Y: number) => e.a * (a1 * X + b1 * Y) + e.b * (a2 * X + b2 * Y) - qVal(e.c)
    return {
      t: cases(show(e1), show(e2)),
      s: [`Notăm $${pt} = u$ și $${qt} = v$: $${cases(eqT(e1, UV), eqT(e2, UV))}$.`, ...r1.s, `Revenim: $${cases(eqT(f1, XY), eqT(f2, XY))}$.`, ...r2.s.slice(0, -1), `${r2.s[r2.s.length - 1]} Deci $${sol(r2)}$.`],
      ok: () => qVal(r2.x) === x0 && qVal(r2.y) === y0 && near(orig(e1, x0, y0)) && near(orig(e2, x0, y0)),
    }
  }
  const its = [...collectItems(retry(nested), 1), ...collectItems(retry(sums), 1)]
  return made('Rezolvați sistemele de ecuații:', 'Desfacem parantezele sau notăm expresiile care se repetă cu necunoscute noi, apoi rezolvăm prin substituție sau prin reducere.', its)
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-linear-system', label: 'Sisteme de două ecuații liniare', topic: 'Algebră',
    forms: {
      1: [oneKnown, bySubstitution, byReduction],
      2: [expandBrackets, fractionSystems, findParameters],
      3: [absoluteValues, inverseUnknowns, bracketsAndSums],
    },
  },
]
