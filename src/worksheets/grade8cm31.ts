// Clubul matematicienilor VIII, part II, lesson I.3 (the function f(x) = ax + b), pp. 36–41, ex. 1–31; answers on p. 138
// (ex. 31 on p. 139). Exersare = level 1, Consolidare = 2. Left out: ex. 11–12 (two points, `throughTwoPoints`), 14
// (`valuesSum`), 28–29 (`lfIntersection`), already in the lesson type. No errors found in the book's answers.
import { gcd, int, nonZero, pick, reduce, rootParts, shuffle, surd, type Rng } from './tex'
import type { Made } from './generators'
import { R, X, Z, asc, cf, fr, lin, lines, near, q, range, setOf, sgn, show, type Kind8 } from './alg8'

const L = (i: number) => 'abcdefgh'[i]
const items = (l: string[]) => l.map((t, i) => `${L(i)}) ${t}`)
/** A rational number [numerator, denominator]. */
type Q = [number, number]
const Qv = (a: Q) => a[0] / a[1]
const Qs = (a: Q) => q(a[0], a[1])
/** a·x + b at a rational x */
const val = (a: number, b: number, x: Q): Q => reduce(a * x[0] + b * x[1], x[1])
/** The point M(x, y); tall brackets when there is a fraction. */
const point = (n: string, x: string, y: string) => (/frac|sqrt/.test(x + y) ? `${n}\\left(${x}, ${y}\\right)` : `${n}(${x}, ${y})`)
const F = (a: number, b: number) => X([a, b])
const def = (body: string, name = 'f') => `$${name}: ${R} \\to ${R}$, $${name}(x) = ${body}$`
const sq = [2, 3, 5, 6, 7]
/** k√r written, with the sign */
const radical = (k: number, r: number) => surd(k, 1, r)

// ---------- Exersare ----------

/** The law, a and b written, their values, and the function itself. */
type Coef = [string, string, string, number, number, (x: number) => number]

/** p. 37, ex. 1 */
export function cmCoefficients(rng: Rng): Made {
  const m = pick(rng, [2, 3, 4, 5, 7]), a = nonZero(rng, -7, 7), b = nonZero(rng, -9, 9)
  const kind = () => int(rng, 0, 4)
  const one = (k: number): Coef => {
    const u = nonZero(rng, -9, 9), v = nonZero(rng, -9, 9), d = int(rng, 2, 12), r = pick(rng, [2, 3, 5]), s = pick(rng, [7, 11, 13])
    if (k === 0) return [F(u, v), String(u), String(v), u, v, (x) => u * x + v]
    if (k === 1) return rng() < 0.5 ? [F(u, 0), String(u), '0', u, 0, (x) => u * x] : [String(v), '0', String(v), 0, v, () => v]
    if (k === 2) return [fr(F(u, v), d), q(u, d), q(v, d), u / d, v / d, (x) => (u * x + v) / d]
    if (k === 3) return [`${u === 1 ? '' : u === -1 ? '-' : u}\\sqrt{${r}}x${sgn(v)}`, radical(u, r), String(v), u * Math.sqrt(r), v, (x) => u * Math.sqrt(r) * x + v]
    // (u·x − √(rs)) / √r
    return [fr(`${F(u, 0)} - \\sqrt{${r * s}}`, `\\sqrt{${r}}`), surd(u, r, r), `-\\sqrt{${s}}`, u / Math.sqrt(r), -Math.sqrt(s), (x) => (u * x - Math.sqrt(r * s)) / Math.sqrt(r)]
  }
  const fs: Coef[] = [[F(a, b), String(a), String(b), a, b, (x) => a * x + b], [fr(`${b} ${a < 0 ? '+' : '-'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}x`, m), q(-a, m), q(b, m), -a / m, b / m, (x) => (b - a * x) / m], one(1 + (kind() % 2) * 2), one(rng() < 0.5 ? 4 : 2)]
  return {
    text: lines(`Funcțiile următoare sunt de forma $f: ${R} \\to ${R}$, $f(x) = ax + b$. Precizați coeficienții $a$ și $b$ dacă:`, ...items(fs.map((f) => `$f(x) = ${f[0]}$`))),
    solution: lines('Scriem fiecare lege sub forma $ax + b$: $a$ este numărul care înmulțește pe $x$, iar $b$ este termenul liber.', ...items(fs.map((f) => `$a = ${f[1]}$, $b = ${f[2]}$`))),
    verify: () => fs.every((f) => near(f[5](0), f[4]) && near(f[5](1) - f[5](0), f[3]) && near(f[5](7.3), f[3] * 7.3 + f[4])),
    noFig: true,
  }
}

/** Five points for f(x) = ax + b, of which those in `on` lie on the graph. */
function choices(rng: Rng, a: number, b: number, count: number, fractions: boolean) {
  const on = shuffle(rng, [0, 1, 2, 3, 4]).slice(0, count)
  const used = new Set<string>()
  return range(0, 4).map((i) => {
    for (;;) {
      const x: Q = fractions && rng() < 0.6 ? reduce(nonZero(rng, -11, 11), pick(rng, [2, 3, 4, 5])) : [int(rng, -5, 5), 1]
      const right = val(a, b, x), yes = on.includes(i)
      const y: Q = yes ? right : rng() < 0.4 ? reduce(-right[0] + (right[0] === 0 ? right[1] : 0), right[1]) : reduce(right[0] + nonZero(rng, -3, 3) * right[1], right[1])
      if (used.has(Qs(x))) continue
      used.add(Qs(x))
      return { x, y, yes }
    }
  })
}
const letters = 'ABCDE'
const options = (l: { x: Q; y: Q }[]) => l.map((p, i) => `**${letters[i]}** $${point(letters[i], Qs(p.x), Qs(p.y))}$`).join('  ·  ')

/** p. 37, ex. 2 a–c */
export function cmWhichPoints(rng: Rng): Made {
  const a = nonZero(rng, -5, 5), b = nonZero(rng, -11, 11)
  const P = choices(rng, a, b, int(rng, 1, 3), rng() < 0.6)
  const good = P.flatMap((p, i) => (p.yes ? [letters[i]] : []))
  return {
    text: lines(`Care dintre punctele de mai jos aparțin reprezentării grafice a funcției ${def(F(a, b))}? (Pot exista mai multe variante corecte.)`, options(P)),
    solution: lines('Un punct $M(x, y)$ aparține graficului dacă $f(x) = y$.', ...P.map((p, i) => `${letters[i]}: $f\\left(${Qs(p.x)}\\right) = ${Qs(val(a, b, p.x))}$, deci punctul ${p.yes ? 'aparține' : 'nu aparține'} graficului.`), `Răspuns: **${good.join(', ')}**.`),
    verify: () => P.every((p) => near(a * Qv(p.x) + b, Qv(p.y)) === p.yes),
    noFig: true,
  }
}

/** p. 37, ex. 2 d */
export function cmNotOnGraph(rng: Rng): Made {
  const a = pick(rng, [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), b = nonZero(rng, -7, 7)
  const P = choices(rng, a, b, int(rng, 2, 4), true)
  const bad = P.flatMap((p, i) => (p.yes ? [] : [letters[i]]))
  return {
    text: lines(`Care dintre punctele de mai jos **nu** aparțin reprezentării grafice a funcției ${def(F(a, b))}?`, options(P)),
    solution: lines('Calculăm $f$ în abscisa fiecărui punct și comparăm cu ordonata.', ...P.map((p, i) => `${letters[i]}: $f\\left(${Qs(p.x)}\\right) = ${Qs(val(a, b, p.x))}$${p.yes ? ', egal cu ordonata' : `, diferit de $${Qs(p.y)}$`}.`), `Nu aparțin graficului: **${bad.join(', ')}**.`),
    verify: () => bad.length > 0 && P.every((p) => near(a * Qv(p.x) + b, Qv(p.y)) === p.yes),
    noFig: true,
  }
}

/** A sentence about a point and a graph: its domain, whether the abscissa is in it, and the law. */
interface Prop { dom: string; inDom: boolean; why: string; name: string; law: string; fx: string; x: string; y: string; onLaw: boolean; neg: boolean; check: () => boolean }
const truth = (p: Prop) => (p.inDom && p.onLaw) !== p.neg
function statements(list: Prop[]): Made {
  const names = 'MNPQRS'
  return {
    text: lines('Stabiliți valoarea de adevăr a următoarelor propoziții.', ...list.map((p, i) => `$P_{${i + 1}}$: Punctul $${point(names[i], p.x, p.y)}$ ${p.neg ? '**nu** ' : ''}aparține graficului funcției $f: ${p.dom} \\to ${R}$, $f(x) = ${p.law}$.`)),
    solution: lines('Un punct aparține graficului dacă abscisa lui este în domeniul de definiție **și** $f(x)$ este egal cu ordonata.', ...list.map((p, i) => `$P_{${i + 1}}$: ${p.inDom ? (p.onLaw ? `${p.why} și $${p.fx}$, egal cu ordonata, deci punctul aparține graficului` : `${p.why}, dar $${p.fx} \\ne ${p.y}$, deci punctul nu aparține graficului`) : `${p.why}, deci punctul nu aparține graficului`}. Propoziția este **${truth(p) ? 'adevărată' : 'falsă'}**.`)),
    verify: () => list.every((p) => p.check() === truth(p)),
    noFig: true,
  }
}
/** A proposition with an integer or rational abscissa; `has` tests the domain on the number itself. */
function prop(dom: string, has: (x: number) => boolean, a: number, b: number, x: Q, off: number, neg: boolean, why?: string): Prop {
  const right = val(a, b, x), y = reduce(right[0] + off * right[1], right[1]), inDom = has(Qv(x))
  return {
    dom, inDom, name: '', law: F(a, b), fx: `f\\left(${Qs(x)}\\right) = ${Qs(right)}`, x: Qs(x), y: Qs(y), onLaw: off === 0, neg,
    why: why ?? `$${Qs(x)}$ ${inDom ? 'este' : 'nu este'} în domeniu`,
    check: () => (has(Qv(x)) && near(a * Qv(x) + b, Qv(y))) !== neg,
  }
}
const offset = (rng: Rng) => (rng() < 0.2 ? nonZero(rng, -3, 3) : 0)
const law = (rng: Rng): Q => [pick(rng, [-7, -5, -4, -3, -2, 2, 3, 4, 5, 7]), nonZero(rng, -9, 9)]

/** p. 37, ex. 3 */
export function cmTruthDomain(rng: Rng): Made {
  const all = (): Prop => {
    const [a, b] = law(rng)
    return prop(R, () => true, a, b, [int(rng, -5, 5), 1], rng() < 0.4 ? nonZero(rng, -3, 3) : 0, false)
  }
  const half = (): Prop => {
    const [a, b] = law(rng), k = int(rng, -5, 4), x = k + int(rng, -3, 3), up = rng() < 0.5
    return prop(up ? `[${k}, +\\infty)` : `(-\\infty, ${k})`, (t) => (up ? t >= k : t < k), a, b, [x, 1], offset(rng), false)
  }
  const finite = (): Prop => {
    const [a, b] = law(rng), D = asc(shuffle(rng, range(-6, 8)).slice(0, 4)), x = rng() < 0.6 ? pick(rng, D) : int(rng, -6, 8)
    return prop(setOf(D), (t) => D.includes(t), a, b, [x, 1], offset(rng), false)
  }
  const irrational = (): Prop => {
    const [a, b] = law(rng), x = reduce(pick(rng, [-7, -5, -3, -1, 1, 3, 5, 7]), 4)
    return prop(`\\{x \\in ${R} \\setminus \\mathbb{Q} \\mid -2 \\le x \\le 5\\}`, () => false, a, b, x, offset(rng), false, `$${Qs(x)}$ este număr rațional, iar domeniul conține doar numere iraționale`)
  }
  const hundredths = (): Prop => {
    const [a, b] = law(rng), x = reduce(pick(rng, [-9, -7, -3, -1, 1, 3, 7, 9]), pick(rng, [4, 5])), N = int(rng, 1000, 2500)
    return prop(`\\left\\{\\frac{n}{100} \\,\\middle|\\, n \\in ${Z},\\ |n| \\le ${N}\\right\\}`, (t) => range(-N, N).some((n) => near(n / 100, t)), a, b, x, offset(rng), false, `$${Qs(x)} = \\frac{${(x[0] * 100) / x[1]}}{100}$ este în domeniu`)
  }
  return statements(shuffle(rng, [all, half, finite, irrational, hundredths]).slice(0, 4).map((f) => f()))
}

/** p. 37, ex. 4 */
export function cmTruthMore(rng: Rng): Made {
  const naturals = (): Prop => {
    const [a, b] = law(rng), x = int(rng, 0, 3)
    return prop('\\mathbb{N}^*', (t) => Number.isInteger(t) && t > 0, a, b, [x, 1], offset(rng), false)
  }
  const closed = (): Prop => {
    const [a, b] = law(rng), u = int(rng, -6, 0), v = u + int(rng, 3, 9), x = pick(rng, [u, v, v + 1, u - 1, u + 1])
    return prop(`[${u}, ${v}]`, (t) => t >= u && t <= v, a, b, [x, 1], offset(rng), false)
  }
  const open = (): Prop => {
    const [a, b] = law(rng), k = int(rng, -5, 5), x = rng() < 0.6 ? k : k - int(rng, 1, 3)
    return prop(`(-\\infty, ${k})`, (t) => t < k, a, b, [x, 1], offset(rng), false)
  }
  const fraction = (): Prop => {
    const a = int(rng, 2, 8), b = nonZero(rng, -5, 5), d = pick(rng, [5, 7, 11]), x = reduce(int(rng, 1, 5), pick(rng, [2, 3, 4]))
    const right = reduce(a * x[0] + b * x[1], x[1] * d), inDom = Qv(x) >= 0, off = offset(rng)
    const y = reduce(right[0] + off * right[1], right[1])
    return {
      dom: '[0, +\\infty)', inDom, name: '', law: fr(F(a, b), d), fx: `f\\left(${Qs(x)}\\right) = ${Qs(right)}`, x: Qs(x), y: Qs(y), onLaw: off === 0, neg: false,
      why: `$${Qs(x)}$ este în domeniu`, check: () => near((a * Qv(x) + b) / d, Qv(y)),
    }
  }
  const rad = (): Prop => {
    const a = int(rng, 2, 6), r = pick(rng, [2, 3]), c = nonZero(rng, -6, 6), k = pick(rng, [1, 1, 2, -1])
    // f(x) = a·x − √(c²r) (or +), at x = k√r
    const inDom = Math.abs(k) * Math.sqrt(r) <= 3, right = a * k + c, off = offset(rng), x = radical(k, r)
    return {
      dom: '[-3, 3]', inDom, name: '', law: `${a}x ${c < 0 ? '-' : '+'} \\sqrt{${c * c * r}}`, fx: `f\\left(${x}\\right) = ${radical(a * k, r)} ${c < 0 ? '-' : '+'} ${radical(Math.abs(c), r)} = ${radical(right, r)}`, x, y: radical(right + off, r), onLaw: off === 0, neg: false,
      why: `$${x}$ ${inDom ? 'este' : 'nu este'} în domeniu`, check: () => Math.abs(k * Math.sqrt(r)) <= 3 && near(a * k * Math.sqrt(r) + Math.sign(c) * Math.sqrt(c * c * r), (right + off) * Math.sqrt(r)),
    }
  }
  return statements(shuffle(rng, [naturals, closed, open, fraction, rad]).slice(0, 4).map((f) => f()))
}

/** pp. 37–38, ex. 5 */
export function cmTruthNot(rng: Rng): Made {
  const ray = (): Prop => {
    const [a, b] = law(rng), k = int(rng, -6, 2), x = k + int(rng, -2, 4), up = rng() < 0.5
    return prop(up ? `(${k}, +\\infty)` : `(-\\infty, ${k})`, (t) => (up ? t > k : t < k), a, b, [x, 1], offset(rng), true)
  }
  const integers = (): Prop => {
    const [a, b] = law(rng), u = int(rng, -5, 0), v = u + int(rng, 4, 8), x = pick(rng, [u, v, u + 1, v - 1])
    return prop(`\\{x \\in ${Z} \\mid ${u} \\le x < ${v}\\}`, (t) => Number.isInteger(t) && t >= u && t < v, a, b, [x, 1], offset(rng), true)
  }
  const odd = (): Prop => {
    const d = pick(rng, [3, 5, 7]), a = pick(rng, [-4, -3, -2, 2, 3, 4].filter((n) => n % d !== 0)), b = nonZero(rng, -5, 5)
    const x = d * pick(rng, [-3, -2, -1, 1, 2, 3]), y = (a * x) / d + b, off = offset(rng), inDom = x % 2 !== 0
    return {
      dom: `\\{2k + 1 \\mid k \\in ${Z}\\}`, inDom, name: '', law: `${a < 0 ? '-' : ''}\\frac{${Math.abs(a)}}{${d}}x${sgn(b)}`, fx: `f(${x}) = ${y}`, x: String(x), y: String(y + off), onLaw: off === 0, neg: true,
      why: `$${x}$ ${inDom ? 'este număr impar, deci este în domeniu' : 'este număr par, deci nu este în domeniu'}`, check: () => !(range(-60, 60).some((k) => 2 * k + 1 === x) && near((a / d) * x + b, y + off)),
    }
  }
  const ratios = (): Prop => {
    const [a, b] = law(rng), N = int(rng, 8, 12), x: Q = pick(rng, [[1, 2], [3, 5], [2, 3], [3, 4], [5, 6], [1, 4], [2, 5]])
    const has = (t: number) => range(1, N).some((n) => near(n / (n + 2), t))
    const n = range(1, N).find((n) => near(n / (n + 2), Qv(x)))
    return prop(`\\left\\{\\frac{1}{3}; \\frac{2}{4}; \\frac{3}{5}; \\frac{4}{6}; \\ldots; \\frac{${N}}{${N + 2}}\\right\\}`, has, a, b, x, offset(rng), true,
      n ? `$${Qs(x)} = \\frac{${n}}{${n + 2}}$ este în domeniu` : `$${Qs(x)}$ nu este de forma $\\frac{n}{n + 2}$ cu $n \\le ${N}$`)
  }
  const alternating = (): Prop => {
    const [a, b] = law(rng), N = int(rng, 7, 10), m = int(rng, 1, 6), sign = rng() < 0.5 ? 1 : -1
    const has = (t: number) => range(0, N).some((n) => near(((-1) ** n * n) / (n + 1), t))
    const x: Q = [sign * m, m + 1], inDom = has(Qv(x))
    return prop(`\\left\\{(-1)^n \\cdot \\frac{n}{n + 1} \\,\\middle|\\, n \\in \\mathbb{N},\\ n \\le ${N}\\right\\}`, has, a, b, x, offset(rng), true,
      inDom ? `$${Qs(x)}$ este în domeniu (se obține pentru $n = ${m}$)` : `$${Qs(x)}$ nu este în domeniu (pentru $n = ${m}$ se obține $${Qs([-sign * m, m + 1])}$)`)
  }
  return statements(shuffle(rng, [ray, integers, odd, ratios, alternating]).slice(0, 4).map((f) => f()))
}

/** p. 38, ex. 7 */
export function cmDrawTwo(rng: Rng): Made {
  const kind = int(rng, 0, 2)
  const x0 = int(rng, -3, 3), y0 = int(rng, -4, 4), a = nonZero(rng, -3, 3)
  let c = nonZero(rng, -3, 3)
  while (c === a) c = nonZero(rng, -3, 3)
  const b = y0 - a * x0
  const g: Q = kind === 0 ? [c, y0 - c * x0] : kind === 1 ? [a, b + nonZero(rng, -4, 4)] : [0, b + nonZero(rng, -4, 4)]
  const meet = g[0] !== a ? reduce(g[1] - b, a - g[0]) : null
  const pts = (u: number, v: number) => `$A(0, ${v})$ și $B(1, ${u + v})$`
  return {
    text: `Reprezentați geometric, în același sistem de coordonate, graficele funcțiilor $f, g: ${R} \\to ${R}$, $f(x) = ${F(a, b)}$ și $g(x) = ${F(g[0], g[1])}$. Precizați dacă graficele sunt paralele sau se intersectează; în al doilea caz, aflați punctul comun.`,
    solution: lines(`Fiecare grafic este o dreaptă, deci ajung două puncte. Pentru $f$: ${pts(a, b)}. Pentru $g$: ${pts(g[0], g[1]).replace('A(', 'C(').replace('B(', 'D(')}.`,
      meet ? lines(show(`f(x) = g(x) \\Rightarrow x = ${Qs(meet)}`), `Dreptele se intersectează în $${point('M', Qs(meet), Qs(val(a, b, meet)))}$.`) : `Coeficientul lui $x$ este același, iar termenii liberi diferă, deci dreptele sunt **paralele**.`),
    verify: () => (meet ? near(a * Qv(meet) + b, g[0] * Qv(meet) + g[1]) : range(-10, 10).every((x) => a * x + b !== g[0] * x + g[1])),
    noFig: true,
  }
}

/** pp. 38, ex. 8–10 */
export function cmDrawDomain(rng: Rng): Made {
  const a = rng() < 0.15 ? 0 : nonZero(rng, -4, 4), b = a === 0 ? nonZero(rng, -5, 5) : int(rng, -5, 5)
  const u = int(rng, -3, 0), v = u + int(rng, 2, 4), kind = int(rng, 0, 3)
  const D = asc(shuffle(rng, range(-3, 3)).slice(0, 3))
  const f = (x: number) => a * x + b
  const P = (n: string, x: number) => `${n}(${x}, ${f(x)})`
  const dom = [setOf(D), `[${u}, ${v}]`, `[${u}, +\\infty)`, `(-\\infty, ${v}]`][kind]
  const answer = [
    `Graficul este format doar din trei puncte: $${P('A', D[0])}$, $${P('B', D[1])}$, $${P('C', D[2])}$. Nu le unim.`,
    `Graficul este segmentul $AB$ (cu capete), unde $${P('A', u)}$ și $${P('B', v)}$.`,
    `Graficul este semidreapta cu originea $${P('A', u)}$ care trece prin $${P('B', u + 1)}$.`,
    `Graficul este semidreapta cu originea $${P('A', v)}$ care trece prin $${P('B', v - 1)}$.`,
  ][kind]
  const probe = kind === 0 ? D : kind === 1 ? [u, v] : kind === 2 ? [u, u + 1] : [v, v - 1]
  return {
    text: `Reprezentați geometric graficul funcției $g: ${dom} \\to ${R}$, $g(x) = ${F(a, b)}$. Ce figură geometrică este? Scrieți coordonatele punctelor care o determină.`,
    solution: lines(`Graficul funcției $x \\mapsto ${F(a, b)}$ pe $${R}$ este o dreaptă; păstrăm doar punctele cu abscisa în domeniu.`, answer),
    verify: () => probe.every((x) => (kind === 0 ? D.includes(x) : kind === 1 ? x >= u && x <= v : kind === 2 ? x >= u : x <= v)) && (kind !== 0 || D.length === 3),
    noFig: true,
  }
}

/** p. 38, ex. 13 */
export function cmThroughOrigin(rng: Rng): Made {
  const p = int(rng, 1, 7), k = int(rng, 2, 4), t = nonZero(rng, -3, 3), r = int(rng, -6, -1)
  // f(x) = (a − p)x + (kp + ks) − ka, with f(0) = 0 for a = p + s; a = 0 would leave "+ 0" in the law
  const s = p + t <= 0 ? -t : t
  const a0 = p + s, c = k * a0, a1 = a0 === p + 1 ? p + 2 : p + 1
  const slope = a1 - p, free = c - k * a1
  return {
    text: lines(`Fie funcția $f: (${r}, +\\infty) \\to ${R}$, $f(x) = (a - ${p})x + ${c} - ${k}a$, unde $a \\in ${R}$.`, 'a) Determinați valoarea lui $a$ pentru care reprezentarea geometrică a graficului funcției conține originea sistemului de axe.', `b) Reprezentați grafic funcția $f$ pentru $a = ${a1}$.`),
    solution: lines(`a) $O(0, 0) \\in G_f \\Leftrightarrow f(0) = 0 \\Leftrightarrow ${c} - ${k}a = 0 \\Leftrightarrow a = ${a0}$.`, `b) $f(x) = ${F(slope, free)}$. Graficul este semidreapta cu originea $A(${r}, ${slope * r + free})$ (punct care nu aparține graficului) și care trece prin $B(0, ${free})$.`),
    verify: () => (a0 - p) * 0 + c - k * a0 === 0 && r < 0 && (a1 - p) * r + c - k * a1 === slope * r + free,
    noFig: true,
  }
}

// ---------- Consolidare ----------

/** Four answers, the right one among them, shuffled. */
function mc(rng: Rng, name: string, right: [string, string], wrong: [string, string][]) {
  const seen = new Set([right.join()])
  const list = [right]
  for (const w of wrong) {
    if (list.length === 4) break
    if (!seen.has(w.join())) { seen.add(w.join()); list.push(w) }
  }
  const out = shuffle(rng, list)
  return { text: out.map((p, i) => `**${letters[i]}** $${point(name, p[0], p[1])}$`).join('  ·  '), key: letters[out.indexOf(right)] }
}

/** p. 39, ex. 15 a–c */
export function cmAbscissa(rng: Rng): Made {
  const [a, b] = law(rng), x = nonZero(rng, -6, 6), y = a * x + b
  const d = pick(rng, [6, 8, 10, 12, 14]), c = pick(rng, [3, 5, 7]), e = nonZero(rng, -20, 20), x2 = nonZero(rng, -6, 6), y2 = reduce(c * x2 + e, d)
  const A = mc(rng, 'A', [String(x), String(y)], [[String(x), String(-y)], [String(y), String(x)], [String(x), String(y + a)], [String(x + 1), String(y)], [String(x), String(y - b)]])
  const B = mc(rng, 'A', [String(x2), Qs(y2)], [[Qs(y2), String(x2)], [String(x2), Qs(reduce(-y2[0], y2[1]))], [String(x2), Qs(reduce(y2[0], y2[1] * 2))], [String(x2), Qs(reduce(y2[0] + y2[1], y2[1]))], [String(-x2), Qs(y2)]])
  return {
    text: lines('Alegeți varianta corectă de răspuns.', `a) Punctul de abscisă $${x}$ care aparține graficului funcției ${def(F(a, b))}, este:`, A.text, `b) Punctul de abscisă $${x2}$ care aparține graficului funcției ${def(fr(F(c, e), d))}, este:`, B.text),
    solution: lines('Ordonata punctului este valoarea funcției în abscisa dată.', `a) $f(${x}) = ${y}$, deci răspunsul este **${A.key}**: $A(${x}, ${y})$.`, `b) $f(${x2}) = ${Qs(y2)}$, deci răspunsul este **${B.key}**: $${point('A', String(x2), Qs(y2))}$.`),
    verify: () => y === a * x + b && near(Qv(y2), (c * x2 + e) / d),
    noFig: true,
  }
}

/** p. 39, ex. 15 d */
export function cmAbscissaRadical(rng: Rng): Made {
  const r = pick(rng, [2, 3, 5]), s = pick(rng, [2, 3, 7].filter((n) => n !== r)), u = int(rng, 1, 3), k = int(rng, -2, 3), x = k === 0 ? -1 : -u
  // f(x) = √(rs)·x + √(c²s); x = −u√r (or −√r)
  const c = int(rng, 2, 9)
  if (c === -x * r) return cmAbscissaRadical(rng)
  const xT = radical(x, r), y = c + x * r, yT = radical(y, s), rs = r * s
  const A = mc(rng, 'A', [xT, yT], [[radical(-x, r), yT], [xT, radical(c - x * r, s)], [yT, xT], [xT, radical(y + 1, s)], [xT, radical(-y, s)]])
  return {
    text: lines(`Alegeți varianta corectă de răspuns. Punctul de abscisă $x = ${xT}$ care aparține graficului funcției ${def(`\\sqrt{${rs}}x + \\sqrt{${c * c * s}}`)}, este:`, A.text),
    solution: lines(show(`f(${xT}) = \\sqrt{${rs}} \\cdot \\left(${xT}\\right) + \\sqrt{${c * c * s}} = ${radical(x * r, s)} + ${radical(c, s)} = ${yT}`), `Răspunsul corect este **${A.key}**.`),
    verify: () => near(Math.sqrt(rs) * (x * Math.sqrt(r)) + Math.sqrt(c * c * s), y * Math.sqrt(s)),
    noFig: true,
  }
}

/** p. 39, ex. 16 */
export function cmOrdinate(rng: Rng): Made {
  const [a, b] = law(rng), x = nonZero(rng, -6, 6), y = a * x + b
  const m = int(rng, 2, 6), n = nonZero(rng, -5, 5), d = pick(rng, [2, 3, 4, 5]), x2 = reduce(1 - n * d, d * m)
  const A = mc(rng, 'A', [String(x), String(y)], [[String(y), String(x)], [String(-x), String(y)], [String(x), String(-y)], [String(y), String(a * y + b)], [String(x + 1), String(y)]])
  const B = mc(rng, 'A', [Qs(x2), q(1, d)], [[q(1, d), Qs(x2)], [Qs(reduce(-x2[0], x2[1])), q(1, d)], [q(1, d), Qs(reduce(m + n * d, d))], [Qs(x2), q(-1, d)], [Qs(reduce(x2[0], x2[1] * 2)), q(1, d)]])
  return {
    text: lines('Alegeți varianta corectă de răspuns.', `a) Punctul de ordonată $${y}$ care aparține graficului funcției ${def(F(a, b))}, este:`, A.text, `b) Punctul de ordonată $${q(1, d)}$ care aparține graficului funcției ${def(F(m, n))}, este:`, B.text),
    solution: lines('Abscisa punctului se află din ecuația $f(x) = y$.', `a) $${F(a, b)} = ${y} \\Rightarrow x = ${x}$, deci răspunsul este **${A.key}**.`, `b) $${F(m, n)} = ${q(1, d)} \\Rightarrow x = ${Qs(x2)}$, deci răspunsul este **${B.key}**.`),
    verify: () => y === a * x + b && near(m * Qv(x2) + n, 1 / d),
    noFig: true,
  }
}

/** p. 39, ex. 17 */
export function cmPointA1(rng: Rng): Made {
  const m = pick(rng, [2, 3, 4, 5, -2, -3, -4]), x = nonZero(rng, -6, 6), n = 1 - m * x
  const s = int(rng, 2, 9), r = nonZero(rng, -5, 5)
  let r1 = nonZero(rng, -6, 6), r2 = nonZero(rng, -6, 6)
  while (r2 === r1 || r2 === -r1) [r1, r2] = [nonZero(rng, -6, 6), nonZero(rng, -6, 6)]
  const k = s * s - 1, c = 2 * r, d = r * r + 1, p = r1 + r2, t = r1 * r2 + 1
  const laws = [F(m, n === 0 ? 0 : n), `ax - ${k}`, `(a ${c < 0 ? '+' : '-'} ${Math.abs(c)})x + ${d}`, `ax - ${cf(p)}a${sgn(t)}`.replace('- -', '+ ')]
  const sols = [[x], [-s, s], [r], asc([r1, r2])]
  return {
    text: lines(`Determinați valorile parametrului $a \\in ${R}^*$ pentru care punctul $M(a, 1)$ aparține graficului funcției $f: ${R} \\to ${R}$ definită prin:`, ...items(laws.map((l) => `$f(x) = ${l}$`))),
    solution: lines('Punctul $M(a, 1)$ aparține graficului dacă $f(a) = 1$.', ...items([
      `$${F(m, n).replace('x', 'a')} = 1 \\Rightarrow a = ${x}$`,
      `$a^2 - ${k} = 1 \\Rightarrow a^2 = ${s * s} \\Rightarrow a \\in ${setOf(sols[1])}$`,
      `$a^2 ${c < 0 ? '+' : '-'} ${Math.abs(c)}a + ${d} = 1 \\Rightarrow (${lin(-r, 'a')})^2 = 0 \\Rightarrow a = ${r}$`,
      `$${X([1, -p, t], 'a')} = 1 \\Rightarrow (${lin(-r1, 'a')})(${lin(-r2, 'a')}) = 0 \\Rightarrow a \\in ${setOf(sols[3])}$`,
    ])),
    verify: () => {
      const fs = [(a: number) => m * a + n, (a: number) => a * a - k, (a: number) => (a - c) * a + d, (a: number) => a * a - p * a + t]
      return fs.every((f, i) => range(-40, 40).filter((a) => a !== 0 && f(a) === 1).join() === sols[i].join())
    },
    noFig: true,
  }
}

/** p. 39, ex. 18 */
export function cmParamM(rng: Rng): Made {
  const x0 = pick(rng, [2, 3, -2, -3, 4]), m1 = nonZero(rng, -6, 6), p = int(rng, 2, 8), q1 = nonZero(rng, -11, 11)
  const y0 = (m1 - p) * x0 + q1
  // A(3m, m − s) on f = k·x − t
  const h = int(rng, 2, 4), k = int(rng, 2, 5), s = int(rng, 1, 9), t = int(rng, 1, 9), m2 = reduce(t - s, k * h - 1)
  // M(m, a m² + b m + c) on (u m − v)x + w: roots r1, r2
  let r1 = int(rng, -4, 5), r2 = int(rng, -4, 5)
  while (r1 === r2) r2 = int(rng, -4, 5)
  const u = int(rng, 3, 6), v = int(rng, 1, 6), w = int(rng, 1, 9), alpha = u - 1, beta = -v + (r1 + r2), gamma = w - r1 * r2
  const sols = asc([r1, r2])
  const right = X([alpha, beta, gamma], 'm')
  return {
    text: lines('Determinați, în fiecare caz, numărul real $m$ pentru care are loc proprietatea indicată:',
      `a) punctul $A(${x0}, ${y0})$ aparține graficului funcției ${def(`(m - ${p})x${sgn(q1)}`)};`,
      `b) punctul $A(${h}m, m - ${s})$ aparține graficului funcției ${def(F(k, -t))};`,
      `c) punctul $M(m, ${right})$ aparține graficului funcției ${def(`(${u}m - ${v})x + ${w}`)}.`),
    solution: lines('Scriem că $f$ aplicată abscisei este egală cu ordonata.',
      `a) $(m - ${p}) \\cdot ${x0 < 0 ? `(${x0})` : x0}${sgn(q1)} = ${y0} \\Rightarrow m = ${m1}$.`,
      `b) $${k} \\cdot ${h}m - ${t} = m - ${s} \\Rightarrow ${k * h - 1}m = ${t - s} \\Rightarrow m = ${Qs(m2)}$.`,
      `c) $(${u}m - ${v}) \\cdot m + ${w} = ${right} \\Rightarrow ${X([1, -(r1 + r2), r1 * r2], 'm')} = 0 \\Rightarrow m \\in ${setOf(sols)}$.`),
    verify: () => (m1 - p) * x0 + q1 === y0 && near(k * (h * Qv(m2)) - t, Qv(m2) - s) && range(-40, 40).filter((m) => (u * m - v) * m + w === alpha * m * m + beta * m + gamma).join() === sols.join(),
    noFig: true,
  }
}

/** A multiple choice of values of m. */
function mcM(rng: Rng, right: string, wrong: string[]) {
  const list = shuffle(rng, [right, ...[...new Set(wrong)].filter((w) => w !== right).slice(0, 3)])
  return { text: list.map((t, i) => `**${letters[i]}** $${t}$`).join('  ·  '), key: letters[list.indexOf(right)] }
}

/** pp. 39–40, ex. 19 */
export function cmChooseM(rng: Rng): Made {
  const m1 = nonZero(rng, -6, 6), x1 = int(rng, 1, 3), b = nonZero(rng, -9, 9), c = int(rng, 2, 4), y1 = c * m1 * x1 + b
  const m2 = int(rng, -5, 6), u = int(rng, 2, 3), p = nonZero(rng, -5, 5), y2 = (m2 + p) * u + m2 - p
  const m3 = nonZero(rng, -9, 9), k = int(rng, 4, 6), h = int(rng, 1, 9)
  const E1 = mcM(rng, `m = ${m1}`, [-m1, 2 * m1, m1 + 1, m1 - 1, m1 + 3].map((n) => `m = ${n}`))
  const E2 = mcM(rng, `m = ${m2}`, [-m2, m2 + 1, m2 - 1, m2 + 3, m2 - 4].map((n) => `m = ${n}`))
  const E3 = mcM(rng, `m = ${m3}`, [-m3, m3 - 1, m3 + 1, 2 * m3, m3 + 4].map((n) => `m = ${n}`))
  // C(2m, 2m + t) on f = kx − 2m + h:  2km − 2m + h = 2m + t  ⇔  2(k − 2)m = t − h
  const low3 = 2 * (k - 2) * m3 + h
  return {
    text: lines('Alegeți varianta corectă de răspuns pentru fiecare caz.',
      `a) Punctul $A(${x1}, ${y1})$ aparține graficului funcției ${def(`${c}mx${sgn(b)}`)}, pentru:`, E1.text,
      `b) Punctul $B(${u}, ${y2})$ aparține graficului funcției ${def(`(m${sgn(p)})x + m${sgn(-p)}`)}, pentru:`, E2.text,
      `c) Punctul $C(2m, 2m${sgn(low3)})$ aparține graficului funcției ${def(`${k}x - 2m${sgn(h)}`)}, pentru:`, E3.text),
    solution: lines('Punctul aparține graficului dacă $f$ de abscisă este egală cu ordonata.',
      `a) $${c}m \\cdot ${x1}${sgn(b)} = ${y1} \\Rightarrow m = ${m1}$: **${E1.key}**.`,
      `b) $(m${sgn(p)}) \\cdot ${u} + m${sgn(-p)} = ${y2} \\Rightarrow ${u + 1}m = ${(u + 1) * m2} \\Rightarrow m = ${m2}$: **${E2.key}**.`,
      `c) $${k} \\cdot 2m - 2m${sgn(h)} = 2m${sgn(low3)} \\Rightarrow ${2 * (k - 2)}m = ${low3 - h} \\Rightarrow m = ${m3}$: **${E3.key}**.`),
    verify: () => c * m1 * x1 + b === y1 && (m2 + p) * u + m2 - p === y2 && k * (2 * m3) - 2 * m3 + h === 2 * m3 + low3,
    noFig: true,
  }
}

/** p. 40, ex. 20 */
export function cmAxisY(rng: Rng): Made {
  const all: (() => [string, string, number, (x: number) => number])[] = [
    () => { const a = nonZero(rng, -9, 9); return [F(a, 0), '0', 0, (x) => a * x] },
    () => { const a = nonZero(rng, -9, 9), b = nonZero(rng, -9, 9); return [F(a, b), String(b), b, (x) => a * x + b] },
    () => { const r = pick(rng, sq), b = nonZero(rng, -9, 9); return [`-x\\sqrt{${r}}${sgn(b)}`, String(b), b, (x) => -x * Math.sqrt(r) + b] },
    () => { const b = nonZero(rng, -12, 12); return [String(b), String(b), b, () => b] },
    () => { const k = nonZero(rng, -7, 7); return [`(${lin(k)})^2 - x^2`, String(k * k), k * k, (x) => (x + k) ** 2 - x * x] },
    () => { const a = int(rng, 2, 6), r = pick(rng, sq); return [`${a}x + \\sqrt{${r}}`, `\\sqrt{${r}}`, Math.sqrt(r), (x) => a * x + Math.sqrt(r)] },
    () => { const u = pick(rng, [3, 5, 7]), v = pick(rng, [2, 4, 8]), w = int(rng, 1, 5), z = int(rng, 2, 9); return [`\\frac{${u}}{${v}}x + ${q(w, z)}`, q(w, z), w / z, (x) => (u / v) * x + w / z] },
    () => { const b = int(rng, 2, 9); return [`ax - ${b}$, unde $a \\in ${R}`, String(-b), -b, (x) => 5 * x - b] },
  ]
  const picked = shuffle(rng, range(0, all.length - 1)).slice(0, 4).map((i) => all[i]())
  return {
    text: lines(`Determinați coordonatele punctului de intersecție a reprezentării grafice a funcției $f: ${R} \\to ${R}$ cu axa ordonatelor, unde:`, ...items(picked.map((p) => `$f(x) = ${p[0]}$`))),
    solution: lines('Intersecția cu $Oy$ este punctul $A(0, f(0))$.', ...items(picked.map((p) => `$f(0) = ${p[1]}$, deci $${point('A', '0', p[1])}$`))),
    verify: () => picked.every((p) => near(p[3](0), p[2])),
    noFig: true,
  }
}

/** An item with the law, the abscissa and ordinate where the graph meets the axes, and the law as a function. */
interface Cut { law: string; x: string; xv: number; y: string; yv: number; f: (x: number) => number }
const cuts: ((rng: Rng) => Cut)[] = [
  (rng) => { const r = pick(rng, sq), c = nonZero(rng, -9, 9); return { law: `x\\sqrt{${r}}${sgn(c)}`, x: surd(-c, r, r), xv: -c / Math.sqrt(r), y: String(c), yv: c, f: (x) => x * Math.sqrt(r) + c } },
  (rng) => { const r = pick(rng, [2, 3, 5, 7]), s = pick(rng, [2, 3, 5, 7, 11].filter((n) => n !== r)); return { law: `-x\\sqrt{${r}} + \\sqrt{${s}}`, x: surd(1, r, r * s), xv: Math.sqrt(s / r), y: `\\sqrt{${s}}`, yv: Math.sqrt(s), f: (x) => -x * Math.sqrt(r) + Math.sqrt(s) } },
  (rng) => { const a = pick(rng, [2, 3, 5, 7]), c = nonZero(rng, -11, 11), d = pick(rng, [4, 8, 9, 11, 13]); return { law: fr(`${c} - ${a}x`, d), x: q(c, a), xv: c / a, y: q(c, d), yv: c / d, f: (x) => (c - a * x) / d } },
  (rng) => { const a = int(rng, 2, 11), c = int(rng, 1, 9), d = pick(rng, [2, 3, 4, 5]); return { law: `-${fr(F(a, c), d)}`, x: q(-c, a), xv: -c / a, y: q(-c, d), yv: -c / d, f: (x) => -(a * x + c) / d } },
  (rng) => { const k = pick(rng, [1, 3, 5, 7]), a = pick(rng, [1, 3, 5]), b = int(rng, 1, 15); const s = b % 2 ? b : b + 1; const dec = (n: number) => String(n / 4).replace('.', '{,}'); return { law: `${a + k === 2 ? '' : dec(2 * a + 2 * k)}x - ${dec(s)}`, x: q(s, 2 * a + 2 * k), xv: s / (2 * a + 2 * k), y: `-${dec(s)}`, yv: -s / 4, f: (x) => ((a + k) / 2) * x - s / 4 } },
  (rng) => { const r = pick(rng, [2, 3, 5, 7]), a = int(rng, 1, 6), k = nonZero(rng, -6, 6); return { law: `${a === 1 ? '' : a}\\sqrt{${r}}x${k < 0 ? ' - ' : ' + '}\\frac{${Math.abs(k) * a * r}}{\\sqrt{${r}}}`, x: String(-k), xv: -k, y: radical(k * a, r), yv: k * a * Math.sqrt(r), f: (x) => a * Math.sqrt(r) * x + (k * a * r) / Math.sqrt(r) } },
  (rng) => { const a = pick(rng, [-6, -4, -2, 2, 4, 6]), r = pick(rng, [2, 3, 5]), k = int(rng, 1, 5); return { law: `${F(a, 0)} + \\sqrt{${4 * k * k * r}}`, x: surd(-2 * k, a, r), xv: (-2 * k * Math.sqrt(r)) / a, y: radical(2 * k, r), yv: 2 * k * Math.sqrt(r), f: (x) => a * x + Math.sqrt(4 * k * k * r) } },
]

/** p. 40, ex. 21 */
export function cmAxisX(rng: Rng): Made {
  const picked = shuffle(rng, cuts).slice(0, 4).map((c) => c(rng))
  return {
    text: lines(`Determinați coordonatele punctului de intersecție a reprezentării grafice a funcției $f: ${R} \\to ${R}$ cu axa absciselor, unde:`, ...items(picked.map((p) => `$f(x) = ${p.law}$`))),
    solution: lines('Intersecția cu $Ox$ este punctul $B(x, 0)$, unde $f(x) = 0$.', ...items(picked.map((p) => `$x = ${p.x}$, deci $${point('B', p.x, '0')}$`))),
    verify: () => picked.every((p) => near(p.f(p.xv), 0)),
    noFig: true,
  }
}

/** p. 40, ex. 22 */
export function cmBothAxes(rng: Rng): Made {
  const picked = shuffle(rng, cuts.slice(1)).slice(0, 3).map((c) => c(rng))
  return {
    text: lines(`Determinați coordonatele punctelor de intersecție cu axele de coordonate ale reprezentării grafice a funcției $f: ${R} \\to ${R}$, unde:`, ...items(picked.map((p) => `$f(x) = ${p.law}$`))),
    solution: lines('Cu $Ox$: rezolvăm $f(x) = 0$. Cu $Oy$: calculăm $f(0)$.', ...items(picked.map((p) => `$${point('A', p.x, '0')}$ și $${point('B', '0', p.y)}$`))),
    verify: () => picked.every((p) => near(p.f(p.xv), 0) && near(p.f(0), p.yv)),
    noFig: true,
  }
}

/** p. 40, ex. 23 */
export function cmTable(rng: Rng): Made {
  type Row = { law: string; given: [string, string, string, string]; full: [string, string, string, string]; a: number; b: number }
  const A = (b: number) => `$A(0, ${b})$`
  const B = (a: number, b: number) => `$${point('B', q(-b, a), '0')}$`
  const row = (kind: number): Row => {
    const a = nonZero(rng, -6, 6), b = nonZero(rng, -12, 12)
    const full: [string, string, string, string] = [`$${a}$`, `$${b}$`, A(b), B(a, b)]
    const given = (k: number[]) => full.map((c, i) => (k.includes(i) ? c : '')) as [string, string, string, string]
    const name = [F(a, b), `${F(a, 0)} + b`, `ax${sgn(b)}`, `${F(a, 0)} + b`, `ax${sgn(b)}`, 'ax + b'][kind]
    return { law: `$f(x) = ${name}$`, given: given([[0, 1], [1], [0], [2], [3], [2, 3]][kind]), full, a, b }
  }
  const rows = shuffle(rng, range(0, 5)).slice(0, 4).map(row)
  const head = '| $f(x) = ax + b$ | $a$ | $b$ | $G_f \\cap Oy$ | $G_f \\cap Ox$ |\n|---|---|---|---|---|'
  const tbl = (l: Row[], full: boolean) => [head, ...l.map((r) => `| ${r.law} | ${(full ? r.full : r.given).join(' | ')} |`)].join('\n')
  return {
    text: lines(`Tabelul de mai jos conține informații despre funcții $f: ${R} \\to ${R}$, $f(x) = ax + b$, cu $a \\ne 0$. Completați datele lipsă.`, tbl(rows, false)),
    solution: lines('Folosim: $b = f(0)$ este ordonata punctului de pe $Oy$, iar abscisa punctului de pe $Ox$ este $-\\frac{b}{a}$.', tbl(rows, true)),
    verify: () => rows.every((r) => r.a !== 0 && near(r.a * (-r.b / r.a) + r.b, 0)),
    noFig: true,
  }
}

/** pp. 40–41, ex. 24 */
export function cmEqualOpposite(rng: Rng): Made {
  const a = pick(rng, [2, 3, 4, 5, 6, -2, -3, -4]), x = nonZero(rng, -7, 7), b = x * (1 - a)
  const c = -int(rng, 2, 12), z = nonZero(rng, -13, 13), d = z * (-1 - c)
  const s = (n: number) => String(n)
  const E = mc(rng, 'A', [s(x), s(x)], [[s(-x), s(-x)], [s(x), s(-x)], [s(x + 1), s(x + 1)], [s(b), s(b)], [s(-x), s(x)]])
  const O = mc(rng, 'B', [s(z), s(-z)], [[s(-z), s(z)], [s(z), s(z)], [s(z + 2), s(-z - 2)], [s(z - 1), s(1 - z)], [s(-z), s(-z)]])
  return {
    text: lines('Alegeți varianta corectă de răspuns.', `a) Punctul cu coordonatele egale care aparține graficului funcției ${def(F(a, b))}, este:`, E.text, `b) Punctul cu coordonatele opuse care aparține graficului funcției ${def(F(c, d))}, este:`, O.text),
    solution: lines(`a) Punctul are forma $M(x, x)$: $${F(a, b)} = x \\Rightarrow x = ${x}$. Răspunsul este **${E.key}**.`, `b) Punctul are forma $M(x, -x)$: $${F(c, d)} = -x \\Rightarrow x = ${z}$. Răspunsul este **${O.key}**.`),
    verify: () => a * x + b === x && c * z + d === -z,
    noFig: true,
  }
}

/** AB for A(0, b), B(−b/a, 0): |b/a|·√(a² + 1), written */
function cutLength(a: number, b: number): string {
  const [k, m] = rootParts(a * a + 1)
  return surd(Math.abs(b) * k, Math.abs(a), m)
}

/** p. 41, ex. 25 */
export function cmSegmentSum(rng: Rng): Made {
  const a = -int(rng, 2, 9), x = nonZero(rng, -8, 9), s = nonZero(rng, -9, 12), b = s - x - a * x
  if (b === 0) return cmSegmentSum(rng)
  const len = cutLength(a, b)
  return {
    text: lines(`Se consideră funcția ${def(F(a, b))}.`, 'a) Calculați lungimea segmentului determinat de punctele de intersecție dintre reprezentarea geometrică a graficului funcției și axele $Ox$, $Oy$.', `b) Determinați punctul de pe graficul funcției ale cărui coordonate au suma egală cu $${s}$.`),
    solution: lines(`a) $A(0, ${b})$ și $${point('B', q(-b, a), '0')}$. $AB = \\sqrt{OA^2 + OB^2} = ${len}$.`, `b) Punctul este $M(x, f(x))$: $x + ${F(a, b).startsWith('-') ? `(${F(a, b)})` : F(a, b)} = ${s} \\Rightarrow x = ${x}$, deci $M(${x}, ${s - x})$.`),
    verify: () => a * x + b === s - x && near(Math.hypot(b, b / a), (Math.abs(b) / Math.abs(a)) * Math.sqrt(a * a + 1)),
    noFig: true,
  }
}

/** p. 41, ex. 26 */
export function cmSegmentDiff(rng: Rng): Made {
  const n = int(rng, 3, 11), d = int(rng, 2, 9), a = -n, x1 = nonZero(rng, -6, 8)
  // x − f(x) = d at x1; f(x) − x = d at x2 = x1 − 2d/(n + 1)
  const b = (n + 1) * x1 - d
  if (b === 0) return cmSegmentDiff(rng)
  const x2 = reduce(b - d, n + 1), y2 = val(a, b, x2)
  const len = cutLength(a, b)
  return {
    text: lines(`Se consideră funcția ${def(F(a, b))}.`, 'a) Calculați lungimea segmentului determinat de punctele de intersecție dintre reprezentarea geometrică a graficului funcției și axele $Ox$, $Oy$.', `b) Determinați punctele de pe graficul funcției $f$ ale căror coordonate au diferența egală cu $${d}$.`),
    solution: lines(`a) $A(0, ${b})$ și $${point('B', q(b, n), '0')}$. $AB = \\sqrt{OA^2 + OB^2} = ${len}$.`, `b) Fie $M(x, f(x))$. Diferența poate fi $x - f(x)$ sau $f(x) - x$.`, `Din $x - f(x) = ${d}$ obținem $x = ${x1}$, deci $M(${x1}, ${x1 - d})$.`, `Din $f(x) - x = ${d}$ obținem $x = ${Qs(x2)}$, deci $${point('N', Qs(x2), Qs(y2))}$.`),
    verify: () => x1 - (a * x1 + b) === d && near(Qv(y2) - Qv(x2), d) && near(Math.hypot(b, b / n), (Math.abs(b) * Math.sqrt(n * n + 1)) / n),
    noFig: true,
  }
}

/** p. 41, ex. 27 */
export function cmAreaModulus(rng: Rng): Made {
  const k = int(rng, 1, 30), a = pick(rng, [-7, -5, -4, -3, -2, 2, 3, 4, 5, 7]), b = k * (rng() < 0.5 ? 1 : -1)
  const same = reduce(b, 1 - a), opp = reduce(-b, 1 + a)
  return {
    text: lines(`Se consideră funcția ${def(a < 0 && b > 0 ? `${b} - ${-a}x` : F(a, b))}.`, 'a) Calculați aria triunghiului delimitat de reprezentarea grafică a funcției $f$ și axele de coordonate.', 'b) Determinați punctele de pe graficul funcției $f$ ale căror coordonate sunt egale în modul.'),
    solution: lines(`a) $A(0, ${b})$ și $${point('B', q(-b, a), '0')}$, deci $OA = ${Math.abs(b)}$, $OB = ${q(Math.abs(b), Math.abs(a))}$ și aria este $\\frac{OA \\cdot OB}{2} = ${q(b * b, 2 * Math.abs(a))}$.`, `b) $|f(x)| = |x|$ înseamnă $f(x) = x$ sau $f(x) = -x$.`, `Din $f(x) = x$: $x = ${Qs(same)}$, deci $${point('M', Qs(same), Qs(same))}$.`, `Din $f(x) = -x$: $x = ${Qs(opp)}$, deci $${point('N', Qs(opp), Qs(reduce(-opp[0], opp[1])))}$.`),
    verify: () => near(a * Qv(same) + b, Qv(same)) && near(a * Qv(opp) + b, -Qv(opp)),
    noFig: true,
  }
}

/** p. 41, ex. 30 */
export function cmOnBisector(rng: Rng): Made {
  const one = (on: boolean) => {
    for (;;) {
      // f = (x + p)/d, g = m·x − n  or two straight lines through (t, t) (or not)
      const d = pick(rng, [1, 2, 3, 4, 5]), a = nonZero(rng, -5, 5), t = int(rng, -4, 4), c = nonZero(rng, -5, 5)
      const p = d * t - a * t + (on ? 0 : nonZero(rng, -4, 4)), e = t - c * t
      if (a === c * d || (d > 1 && gcd(gcd(a, p), d) > 1)) continue
      const x = reduce(e * d - p, a - c * d), y = val(c, e, x)
      if (near(Qv(x), Qv(y)) !== on) continue
      return { f: d === 1 ? F(a, p) : fr(F(a, p), d), g: F(c, e), x, y, on, a, p, d, c, e }
    }
  }
  const list = [one(rng() < 0.7), one(rng() < 0.7), one(rng() < 0.7)]
  return {
    text: lines(`Verificați dacă reprezentarea grafică a funcției $h: ${R} \\to ${R}$, $h(x) = x$, conține punctul de intersecție a reprezentărilor grafice ale funcțiilor $f, g: ${R} \\to ${R}$ următoare:`, ...items(list.map((l) => `$f(x) = ${l.f}$ și $g(x) = ${l.g}$`))),
    solution: lines('Aflăm punctul comun din $f(x) = g(x)$; el este pe graficul lui $h$ dacă are coordonatele egale.', ...items(list.map((l) => `$${point('M', Qs(l.x), Qs(l.y))}$, deci **${l.on ? 'da' : 'nu'}**`))),
    verify: () => list.every((l) => near((l.a * Qv(l.x) + l.p) / l.d, l.c * Qv(l.x) + l.e) && near(Qv(l.x), Qv(l.y)) === l.on),
    noFig: true,
  }
}

/** A coefficient αm + β written. */
const par = (al: number, be: number) => X([al, be], 'm')

/** p. 41, ex. 31 */
export function cmExistsM(rng: Rng): Made {
  const x0 = pick(rng, [-1, 1, -2, 2]), y0 = nonZero(rng, -5, 5)
  // f(x) = (αm + β)x + (γm + δ); f(x0) = (αx0 + γ)m + βx0 + δ
  const one = (m: number) => {
    for (;;) {
      const al = nonZero(rng, -4, 4), be = int(rng, -3, 3), ga = int(rng, -3, 3), slope = al * x0 + ga
      if (slope === 0) continue
      const de = y0 - slope * m - be * x0
      if (Math.abs(de) > 12) continue
      return { al, be, ga, de, slope }
    }
  }
  const make = (yes: boolean) => {
    for (;;) {
      const m = int(rng, -4, 4), m2 = yes ? m : m + nonZero(rng, -3, 3), f = one(m), g = one(m2)
      // the lines must be different, so that M is their only common point
      if (yes && f.al * m + f.be === g.al * m + g.be) continue
      return { f, g, m, m2, yes }
    }
  }
  const law = (h: ReturnType<typeof one>) => {
    const s = par(h.al, h.be), b = X([h.ga, h.de], 'm')
    const lead = h.be === 0 ? (h.al === 1 ? 'mx' : h.al === -1 ? '-mx' : `${h.al}mx`) : `(${s})x`
    return `${lead}${h.ga === 0 ? sgn(h.de) : h.ga > 0 ? ` + ${b}` : ` - ${X([-h.ga, -h.de], 'm')}`}`
  }
  const flags = shuffle(rng, [true, false, rng() < 0.5])
  const list = flags.map(make)
  return {
    text: lines(`Stabiliți dacă există $m \\in ${R}$ astfel încât punctul $M(${x0}, ${y0})$ să fie intersecția reprezentărilor grafice ale funcțiilor $f, g: ${R} \\to ${R}$ următoare:`, ...items(list.map((l) => `$f(x) = ${law(l.f)}$ și $g(x) = ${law(l.g)}$`))),
    solution: lines(`Trebuie ca $f(${x0}) = ${y0}$ și $g(${x0}) = ${y0}$ pentru același $m$.`, ...items(list.map((l) => `din $f(${x0}) = ${y0}$ rezultă $m = ${l.m}$, iar din $g(${x0}) = ${y0}$ rezultă $m = ${l.m2}$. ${l.yes ? `Există: $m = ${l.m}$ (dreptele sunt diferite)` : 'Nu există un astfel de $m$'}`))),
    verify: () => list.every((l) => {
      const at = (h: typeof l.f, m: number, x: number) => (h.al * m + h.be) * x + h.ga * m + h.de
      const good = range(-30, 30).filter((m) => at(l.f, m, x0) === y0 && at(l.g, m, x0) === y0 && h(m))
      function h(m: number) { return l.f.al * m + l.f.be !== l.g.al * m + l.g.be }
      return l.yes ? good.join() === String(l.m) : good.length === 0
    }),
    noFig: true,
  }
}

export const KINDS: Kind8[] = [
  { id: 'viii-cm31-linear', joins: 'viii-function', label: '', topic: 'Algebră', forms: {
    1: [cmCoefficients, cmWhichPoints, cmNotOnGraph, cmTruthDomain, cmTruthMore, cmTruthNot, cmDrawTwo, cmDrawDomain, cmThroughOrigin],
    2: [cmAbscissa, cmAbscissaRadical, cmOrdinate, cmPointA1, cmParamM, cmChooseM, cmAxisY, cmAxisX, cmBothAxes, cmTable, cmEqualOpposite, cmSegmentSum, cmSegmentDiff, cmAreaModulus, cmOnBisector, cmExistsM],
    3: [],
  } },
]
