// Grade VIII, "Clubul matematicienilor", partea II, lecția I.2 (funcții definite pe mulțimi finite), pp. 25–35.
// Answers pp. 137–138. Skipped: open descriptions (ex. 7, 31), the general proof 37, "Probleme de șapte stele" (51–57),
// and what grade8puisor3 already has in the same words (ex. 4; the drawing of single graphs, ex. 10 and 12).
import type { Fig, Pt } from '../models/figure'
import { de, frac, gcd, int, nonZero, paren, pick, root, shuffle, surd, type Rng } from './tex'
import type { Made } from './generators'
import { N, R, X, Z, asc, cf, fr, lin, lines, near, range, setOf, sgn, type Kind8 } from './alg8'
import { table } from './figures5'

const pt = (a: number | string, b: number | string) => `(${a};\\ ${b})`
const some = <T,>(rng: Rng, list: T[], n: number) => shuffle(rng, list).slice(0, n)
const fD = (D: (number | string)[], to = R, name = 'f') => `${name}: ${setOf(D)} \\to ${to}`
const sum = (l: number[]) => l.reduce((s, x) => s + x, 0)
const same = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => near(x, b[i]))
const da = (ok: boolean) => (ok ? 'da' : 'nu')

// ---------- drawings ----------

/** One diagram (two ovals with arrows), its left edge at dx and its top at dy. */
function diagram(dx: number, dy: number, left: string[], right: string[], pairs: [number, number][], name: string) {
  const L = (i: number): Pt => [dx + 44, dy + 36 + (i * 92) / Math.max(1, left.length - 1)]
  const Q = (i: number): Pt => [dx + 124, dy + 30 + (i * 104) / Math.max(1, right.length - 1)]
  const f = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`
  const path: NonNullable<Fig['path']> = pairs.flatMap(([i, j]) => {
    const a = L(i), b = Q(j), d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
    const s = [a[0] + 5 * u[0], a[1] + 5 * u[1]], e = [b[0] - 13 * u[0], b[1] - 13 * u[1]]
    return [{ d: `M${f(s[0], s[1])} L${f(e[0], e[1])}` }, { d: `M${f(e[0], e[1])} L${f(e[0] - 7 * u[0] - 3 * u[1], e[1] - 7 * u[1] + 3 * u[0])} L${f(e[0] - 7 * u[0] + 3 * u[1], e[1] - 7 * u[1] - 3 * u[0])} Z`, fill: '#111' }]
  })
  const t: NonNullable<Fig['t']> = [
    ...left.map((s, i) => ({ at: [L(i)[0] - 10, L(i)[1] + 4] as Pt, s, size: 11 })),
    ...right.map((s, i) => ({ at: [Q(i)[0] + 6, Q(i)[1] + 4] as Pt, s, size: 11 })),
    ...(name ? [{ at: [dx + 84, dy + 168] as Pt, s: name, size: 13 }] : []),
  ]
  const e: NonNullable<Fig['e']> = [{ at: [dx + 36, dy + 82], rx: 30, ry: 70 }, { at: [dx + 132, dy + 82], rx: 32, ry: 70 }]
  return { path, t, e }
}
function diagrams(list: { left: string[]; right: string[]; pairs: [number, number][]; name: string }[], cols: number): Fig {
  const parts = list.map((d, i) => diagram((i % cols) * 176, Math.floor(i / cols) * 178, d.left, d.right, d.pairs, d.name))
  return { w: cols * 176 - 8, h: Math.ceil(list.length / cols) * 178, p: {}, path: parts.flatMap((x) => x.path), t: parts.flatMap((x) => x.t), e: parts.flatMap((x) => x.e) }
}

/** The points of a graph in a Cartesian system, with their letters. */
function cartesian(points: { n: string; at: Pt }[]): Fig {
  const all = [...points.map((x) => x.at), [0, 0] as Pt], u = 28
  const x0 = Math.min(...all.map((x) => x[0])) - 1, x1 = Math.max(...all.map((x) => x[0])) + 1.5
  const y0 = Math.min(...all.map((x) => x[1])) - 1, y1 = Math.max(...all.map((x) => x[1])) + 1.5
  const P = (x: number, y: number): Pt => [(x - x0) * u, (y1 - y) * u], w = (x1 - x0) * u, h = (y1 - y0) * u, o = P(0, 0)
  const ticks = [...range(Math.ceil(x0), Math.floor(x1)).map((x) => `M${P(x, 0)[0]} ${o[1] - 2} L${P(x, 0)[0]} ${o[1] + 2}`), ...range(Math.ceil(y0), Math.floor(y1)).map((y) => `M${o[0] - 2} ${P(0, y)[1]} L${o[0] + 2} ${P(0, y)[1]}`)].join(' ')
  return {
    w, h, p: Object.fromEntries(points.map((x) => [x.n, P(...x.at)])), l: Object.fromEntries(points.map((x) => [x.n, 'nw' as const])), dot: points.map((x) => x.n).join(' '),
    axes: { o, x: [0, w], y: [h, 0], xl: 'x', yl: 'y' },
    path: [{ d: ticks }, ...points.filter((x) => x.at[0] !== 0 && x.at[1] !== 0).map((x) => ({ d: `M${P(x.at[0], 0).join(' ')} L${P(...x.at).join(' ')} L${P(0, x.at[1]).join(' ')}`, dashed: true }))],
    t: [
      ...asc(points.map((x) => x.at[0]).filter((x) => x !== 0)).map((x) => ({ at: [P(x, 0)[0], o[1] + (points.some((z) => z.at[0] === x && z.at[1] < 0) ? -6 : 14)] as Pt, s: String(x), size: 10 })),
      ...asc(points.map((x) => x.at[1]).filter((y) => y !== 0)).map((y) => (points.some((z) => z.at[1] === y && z.at[0] < 0) ? { at: [o[0] + 4, P(0, y)[1] - 3] as Pt, s: String(y), size: 10, anchor: 'start' as const } : { at: [o[0] - 4, P(0, y)[1] + 4] as Pt, s: String(y), size: 10, anchor: 'end' as const })),
    ],
  }
}

// ---------- Exersare ----------

/** p. 28, ex. 1 */
export function cmAllFunctions(rng: Rng): Made {
  const n = pick(rng, [2, 3]), m = n === 3 ? 2 : pick(rng, [2, 3])
  const A = some(rng, ['a', 'b', 'c', 'd', 'm', 'n', 'p'], n).sort(), B = asc(some(rng, range(-4, 9), m))
  let all: number[][] = [[]]
  for (let i = 0; i < n; i++) all = all.flatMap((f) => B.map((y) => [...f, y]))
  return {
    text: `Câte funcții $f: A \\to B$ se pot defini, dacă $A = ${setOf(A)}$ și $B = ${setOf(B)}$? Descrieți-le pe toate.`,
    solution: lines(`Fiecare dintre cele ${n} elemente din $A$ poate primi oricare dintre cele ${m} valori din $B$, deci sunt $${m}^{${n}} = ${all.length}$ funcții.`, `Le scriem prin valorile $(${A.map((a) => `f(${a})`).join(';\\ ')})$:`, `$${all.map((f) => `(${f.join(';\\ ')})`).join(',\\ ')}$`),
    noFig: true,
    verify: () => new Set(all.map(String)).size === m ** n && all.every((f) => f.length === n && f.every((y) => B.includes(y))),
  }
}
/** p. 28, ex. 2 */
export function cmDiagramsWhich(rng: Rng): Made {
  const kinds = shuffle(rng, ['ok', 'missing', 'double', pick(rng, ['ok', 'missing', 'double'])])
  const list = kinds.map((kind, i) => {
    const left = ['1', '2', '3'], right = pick(rng, [['a', 'b', 'c'], ['1', '2', '3'], ['0', '1', '2'], ['x', 'y']])
    const to = left.map(() => int(rng, 0, right.length - 1)), bad = int(rng, 0, 2)
    let pairs = to.map((j, k) => [k, j] as [number, number])
    if (kind === 'missing') pairs = pairs.filter(([k]) => k !== bad)
    if (kind === 'double') pairs.push([bad, (to[bad] + 1) % right.length])
    return { left, right, pairs, name: `${'abcd'[i]})`, kind, bad }
  })
  const good = list.filter((d) => d.kind === 'ok').map((d) => d.name)
  return {
    text: lines('Precizați care dintre diagramele alăturate definesc funcții și justificați răspunsul.', ...list.map((d) => `${d.name} de la $${setOf(d.left)}$ la $${setOf(d.right)}$;`)),
    solution: lines(...list.map((d) => (d.kind === 'ok' ? `${d.name} Este funcție: din fiecare element din stânga pleacă exact o săgeată.` : d.kind === 'missing' ? `${d.name} Nu este funcție: din elementul ${d.left[d.bad]} nu pleacă nicio săgeată.` : `${d.name} Nu este funcție: din elementul ${d.left[d.bad]} pleacă două săgeți.`))),
    fig: diagrams(list, 2),
    verify: () => list.filter((d) => d.left.every((_, k) => d.pairs.filter((p) => p[0] === k).length === 1)).map((d) => d.name).join() === good.join(),
  }
}
/** p. 29, ex. 3 */
export function cmDiagramSets(rng: Rng): Made {
  const s = int(rng, -3, 2), A = range(s, s + 3), t = int(rng, -2, 5), B = [t, t + 1, t + 2]
  const to = A.map(() => int(rng, 0, 2)), image = asc(to.map((j) => B[j])), [i1, i2] = some(rng, [0, 1, 2, 3], 2)
  return {
    text: lines('Diagrama alăturată descrie o funcție $f: A \\to B$.', 'a) Precizați elementele mulțimilor $A$ și $B$.', 'b) Scrieți elementele mulțimii $\\operatorname{Im} f = \\{f(x) \\mid x \\in A\\}$.', 'c) Scrieți elementele mulțimii $G_f$.', `d) Calculați $f(${A[i1]}) + f(${A[i2]})$.`),
    solution: lines(`a) $A = ${setOf(A)}$, $B = ${setOf(B)}$.`, `b) $\\operatorname{Im} f = ${setOf(image)}$.`, `c) $G_f = ${setOf(A.map((x, i) => pt(x, B[to[i]])))}$.`, `d) $${B[to[i1]]} + ${paren(B[to[i2]])} = ${B[to[i1]] + B[to[i2]]}$`),
    fig: diagrams([{ left: A.map(String), right: B.map(String), pairs: to.map((j, i) => [i, j] as [number, number]), name: '' }], 1),
    verify: () => image.every((y) => B.includes(y) && to.some((j) => B[j] === y)) && to.every((j) => image.includes(B[j])),
  }
}
/** p. 29, ex. 5 */
export function cmTableFunction(rng: Rng): Made {
  const s = int(rng, -3, 0), xs = range(s, s + 6), ys = xs.map(() => int(rng, 0, 9)), bad = rng() < 0.6
  const i = int(rng, 1, 2), j = int(rng, 4, 6)
  xs[j] = xs[i]
  ys[j] = bad ? ys[i] + nonZero(rng, -3, 3) : ys[i]
  return {
    text: `Stabiliți dacă tabelul alăturat descrie o funcție $f: ${setOf(asc(xs))} \\to ${setOf(asc(ys))}$ și justificați răspunsul.`,
    solution: bad ? `Nu: elementului $${xs[i]}$ i se asociază două valori diferite, $${ys[i]}$ și $${ys[j]}$, deci tabelul nu descrie o funcție.` : `Da: fiecărui $x$ i se asociază o singură valoare (coloana lui $x = ${xs[i]}$ apare de două ori, cu aceeași valoare $${ys[i]}$).`,
    fig: table([['x', ...xs.map(String)], ['f(x)', ...ys.map(String)]], { cell: 34, first: 46 }),
    verify: () => xs.every((x, k) => xs.every((z, l) => x !== z || ys[k] === ys[l])) === !bad,
  }
}
/** p. 29, ex. 6 */
export function cmGraphSets(rng: Rng): Made {
  const D = [-2, -1, 0, 1, 2], full = () => D.map((x) => [x, int(rng, -2, 3)] as [number, number])
  const gap = int(rng, 0, 4), twice = int(rng, 0, 4)
  const sets = shuffle(rng, [
    { kind: 'ok', P: full() },
    { kind: 'gap', P: full().filter((_, k) => k !== gap) },
    { kind: 'twice', P: (() => { const P = full(); P.splice(twice + 1, 0, [D[twice], P[twice][1] + pick(rng, [1, 2])]); return P })() },
  ])
  return {
    text: lines(`Care dintre mulțimile următoare reprezintă graficul unei funcții definite pe $${setOf(D)}$ cu valori în $${R}$? Justificați.`, ...sets.map((s, i) => `${'abc'[i]}) $${setOf(s.P.map(([x, y]) => pt(x, y)))}$`)),
    solution: lines(...sets.map((s, i) => `${'abc'[i]}) ${s.kind === 'ok' ? 'Da: fiecare element din domeniu apare exact o dată ca primă coordonată.' : s.kind === 'gap' ? `Nu: lui $x = ${D[gap]}$ nu îi corespunde nicio valoare.` : `Nu: lui $x = ${D[twice]}$ îi corespund două valori.`}`)),
    noFig: true,
    verify: () => sets.every((s) => (s.kind === 'ok') === D.every((x) => s.P.filter((p) => p[0] === x).length === 1)),
  }
}
/** p. 29, ex. 8 */
export function cmIsFunction(rng: Rng): Made {
  const D = [-1, 0, 1, 2], k = int(rng, 0, 3), a = pick(rng, [1, 1, 2]), yes = rng() < 0.5
  const g = (x: number) => x * x + k, f = (x: number) => a * x + a + k
  const fv = D.map(f), gv = D.map(g)
  // the codomain holds one of the two images and misses a value of the other
  const keep = yes ? asc([...fv, int(rng, 0, 9)]) : asc([...gv, int(rng, 0, 9)])
  const B = keep
  const okF = fv.every((y) => B.includes(y)), okG = gv.every((y) => B.includes(y))
  const say = (name: string, v: number[], ok: boolean) => `${D.map((x, i) => `$${name}(${x}) = ${v[i]}$`).join(', ')}. ${ok ? 'Toate valorile sunt în codomeniu, deci scrierea reprezintă o funcție.' : `Valoarea $${v.find((y) => !B.includes(y))}$ nu este în codomeniu, deci scrierea nu reprezintă o funcție.`}`
  return {
    text: lines('Precizați dacă scrierile următoare reprezintă funcții.', `a) $${fD(D, setOf(B))}$, $f(x) = ${X([a, a + k])}$`, `b) $${fD(D, setOf(B), 'g')}$, $g(x) = ${X([1, 0, k])}$`),
    solution: lines(`a) ${say('f', fv, okF)}`, `b) ${say('g', gv, okG)}`),
    noFig: true,
    verify: () => okF === D.every((x) => B.includes(a * x + a + k)) && okG === D.every((x) => B.includes(x * x + k)),
  }
}
/** p. 29, ex. 9–10; p. 32, ex. 29 */
export function cmAbsGraphs(rng: Rng): Made {
  const k = int(rng, 1, 3), D = asc([0, ...some(rng, range(-5, -1), 2), ...some(rng, range(1, 5), 2)]), b = int(rng, -3, 3)
  const forms = [
    { t: `|x|${sgn(b)}`, f: (x: number) => Math.abs(x) + b },
    { t: `-|x|${sgn(b)}`, f: (x: number) => -Math.abs(x) + b },
    { t: `x^2${sgn(b)}`, f: (x: number) => x * x + b },
    { t: `-x^2${sgn(b)}`, f: (x: number) => -x * x + b },
    { t: `|x - ${k}|`, f: (x: number) => Math.abs(x - k) },
  ]
  const [u, v] = some(rng, forms, 2)
  const G = (f: (x: number) => number) => setOf(D.map((x) => pt(x, f(x))))
  return {
    text: lines(`Fie $A = ${setOf(D)}$. Scrieți mulțimea $G_f$ pentru fiecare dintre funcțiile de mai jos (punctele ei formează reprezentarea grafică).`, `a) $f: A \\to ${R}$, $f(x) = ${u.t}$`, `b) $f: A \\to ${R}$, $f(x) = ${v.t}$`),
    solution: lines(`a) $G_f = ${G(u.f)}$`, `b) $G_f = ${G(v.f)}$`),
    noFig: true,
    verify: () => D.length === 5 && u.t !== v.t,
  }
}
/** p. 29, ex. 11 */
export function cmHasValue(rng: Rng): Made {
  const v = -int(rng, 1, 4), a = pick(rng, [2, 3, -2]), x0 = int(rng, -3, 3), b = v - a * x0, has = rng() < 0.65
  const D = asc([...some(rng, range(-5, 5).filter((x) => x !== x0), 3), ...(has ? [x0] : [x0 > 0 ? -6 : 6])])
  const m = pick(rng, [2, 3, 5]), j = int(rng, 1, 3)
  // -x√m = -j·m at x = j√m
  const sq = (c: number) => (c === 0 ? '0' : surd(c, 1, m)), E = asc([0, j, -j - 1, j + 2])
  const found = D.filter((x) => a * x + b === v)
  return {
    text: lines(`Stabiliți dacă există elemente $x$ din domeniu pentru care $f(x)$ ia valoarea indicată și, dacă există, determinați-le.`, `a) $${fD(D)}$, $f(x) = ${X([a, b])}$, $f(x) = ${v}$`, `b) $g: ${setOf(E.map(sq))} \\to ${R}$, $g(x) = -x\\sqrt{${m}}$, $g(x) = ${-j * m}$`),
    solution: lines(`a) $${X([a, b])} = ${v} \\Rightarrow x = ${frac(v - b, a)}$, ${has ? 'care este în domeniu.' : 'care nu este în domeniu, deci nu există astfel de elemente.'}`, `b) $-x\\sqrt{${m}} = ${-j * m} \\Rightarrow x = \\frac{${j * m}}{\\sqrt{${m}}} = ${sq(j)}$, care este în domeniu.`),
    noFig: true,
    verify: () => found.length === (has ? 1 : 0) && E.filter((c) => near(-(c * Math.sqrt(m)) * Math.sqrt(m), -j * m)).join() === String(j),
  }
}
/** p. 30, ex. 13 */
export function cmEqualPowers(rng: Rng): Made {
  const odd = 2 * int(rng, 1000, 1020) + 1, k = int(rng, 1, 5), yes = rng() < 0.6
  const v = int(rng, 0, 2)
  const c = [
    { D: [-1, 1], f: `|x|${sgn(k)}`, g: `x^2${sgn(yes ? k : -k)}`, F: (x: number) => Math.abs(x) + k, G: (x: number) => x * x + (yes ? k : -k) },
    { D: [-1, 0, 1], f: `x^{${odd}} - x${sgn(k)}`, g: yes ? `x^2 - |x|${sgn(k)}` : `x^2 - x${sgn(k)}`, F: (x: number) => x ** odd - x + k, G: (x: number) => x * x - (yes ? Math.abs(x) : x) + k },
    { D: [0, 1], f: fr(lin(1), 'x^2 + 1'), g: yes ? `x^{${odd}} - x + 1` : `x^{${odd}} + 1`, F: (x: number) => (x + 1) / (x * x + 1), G: (x: number) => x ** odd + 1 - (yes ? x : 0) },
  ][v]
  const eq = same(c.D.map(c.F), c.D.map(c.G))
  return {
    text: `Verificați dacă funcțiile $f, g: ${setOf(c.D)} \\to ${R}$, $f(x) = ${c.f}$ și $g(x) = ${c.g}$ sunt egale.`,
    solution: lines('Au același domeniu și același codomeniu; comparăm valorile:', ...c.D.map((x) => `$f(${x}) = ${c.F(x)}$, $g(${x}) = ${c.G(x)}$;`), eq ? 'Valorile coincid, deci $f = g$.' : 'Valorile nu coincid peste tot, deci $f \\ne g$.'),
    noFig: true,
    verify: () => eq === yes && c.D.every((x) => Number.isFinite(c.F(x))),
  }
}
/** p. 30, ex. 14 */
export function cmMixedSet(rng: Rng): Made {
  const n = int(rng, 2, 4), m = pick(rng, [2, 3, 5, 7]), q = pick(rng, [1, 2]), w = int(rng, 1, 3)
  const items = [
    { t: `-\\frac{${2 * n + 1}}{2}`, v: -(2 * n + 1) / 2, rat: true },
    { t: `-\\sqrt{${m}}`, v: -Math.sqrt(m), rat: false },
    { t: '0', v: 0, rat: true },
    { t: `${w}\\frac{1}{${q + 1}}`, v: w + 1 / (q + 1), rat: true },
    { t: `\\sqrt{${m + 1 === 4 ? 6 : m + 1}}`, v: Math.sqrt(m + 1 === 4 ? 6 : m + 1), rat: false },
  ]
  const kind = int(rng, 0, 2)
  const law = ['[x]', '\\begin{cases} -1, & x < 0 \\\\ 1, & x \\ge 0 \\end{cases}', `\\begin{cases} 1, & x \\in \\mathbb{Q} \\\\ 0, & x \\notin \\mathbb{Q} \\end{cases}`][kind]
  const F = (i: (typeof items)[number]) => (kind === 0 ? Math.floor(i.v) : kind === 1 ? (i.v < 0 ? -1 : 1) : i.rat ? 1 : 0)
  const image = asc(items.map(F))
  return {
    text: lines(`Fie funcția $f: ${setOf(items.map((i) => i.t))} \\to ${R}$, $f(x) = ${law}$${kind === 0 ? ', unde $[x]$ este partea întreagă a lui $x$' : ''}.`, 'Scrieți graficul funcției (punctele care îl reprezintă) și mulțimea valorilor ei.'),
    solution: lines(`$${items.map((i) => `f\\left(${i.t}\\right) = ${F(i)}`).join(',\\ ')}$`, `$G_f = \\left${setOf(items.map((i) => pt(i.t, F(i)))).replace('\\}', '\\right\\}')}$`, `$\\operatorname{Im} f = ${setOf(image)}$`),
    noFig: true,
    verify: () => items.every((i) => (kind === 0 ? F(i) <= i.v && i.v < F(i) + 1 : kind === 1 ? F(i) === (Math.sign(i.v) || 1) : F(i) === Number(i.rat))),
  }
}
/** p. 30, ex. 15 */
export function cmTwoSum(rng: Rng): Made {
  const u = nonZero(rng, -9, 9), v = nonZero(rng, -9, 9), h = 2 * int(rng, 0, 3) + 1, t = 2 * int(rng, 1, 5) + 1
  const m = pick(rng, [2, 3, 5]), a = int(rng, 1, 4), b = int(rng, 2, 6), k = int(rng, 1, 4), j = int(rng, 1, 4)
  const dec = `${Math.floor(h / 2)}{,}5`
  return {
    text: lines(`Se consideră funcția $s: ${R} \\times ${R} \\to ${R}$, $s(x;\\ y) = x + y$. Calculați:`, `a) $s(${u};\\ ${v})$`, `b) $s\\left(${dec};\\ -\\frac{${t}}{2}\\right)$`, `c) $s(${a} - \\sqrt{${m}};\\ -${b} + \\sqrt{${m}})$`, `d) $s\\left(\\frac{${k * m}}{\\sqrt{${m}}};\\ ${surd(j, 1, m)}\\right)$`),
    solution: lines(`a) $${u} + ${paren(v)} = ${u + v}$`, `b) $\\frac{${h}}{2} - \\frac{${t}}{2} = ${frac(h - t, 2)}$`, `c) $${a} - \\sqrt{${m}} - ${b} + \\sqrt{${m}} = ${a - b}$`, `d) $${surd(k, 1, m)} + ${surd(j, 1, m)} = ${surd(k + j, 1, m)}$`),
    noFig: true,
    verify: () => near(h / 2 - t / 2, (h - t) / 2) && near(a - Math.sqrt(m) - b + Math.sqrt(m), a - b) && near((k * m) / Math.sqrt(m) + j * Math.sqrt(m), (k + j) * Math.sqrt(m)),
  }
}
/** p. 30, ex. 16 */
export function cmTwoProduct(rng: Rng): Made {
  const u = nonZero(rng, -9, 9), v = nonZero(rng, -9, 9), m = pick(rng, [2, 3, 5, 7]), n = pick(rng, [11, 13]), k = int(rng, 2, 4)
  const c = int(rng, 2, 4), d = pick(rng, [2, 5, 7].filter((x) => c * c * 3 !== x * x))
  const top = c * c * 3 - d * d
  return {
    text: lines(`Se consideră funcția $p: ${R} \\times ${R} \\to ${R}$, $p(x;\\ y) = x \\cdot y$. Calculați:`, `a) $p(${u};\\ ${v})$`, `b) $p(\\sqrt{${m}};\\ -\\sqrt{${k * k * m}})$`, `c) $p(\\sqrt{${n}} - \\sqrt{${m}};\\ \\sqrt{${n}} + \\sqrt{${m}})$`, `d) $p\\left(${c} - \\frac{${d}}{\\sqrt{3}};\\ ${c}\\sqrt{3} + ${d}\\right)$`),
    solution: lines(`a) $${u} \\cdot ${paren(v)} = ${u * v}$`, `b) $-\\sqrt{${m} \\cdot ${k * k * m}} = ${-k * m}$`, `c) $(\\sqrt{${n}})^2 - (\\sqrt{${m}})^2 = ${n} - ${m} = ${n - m}$`, `d) $\\left(${c} - \\frac{${d}\\sqrt{3}}{3}\\right)(${c}\\sqrt{3} + ${d}) = ${c * c}\\sqrt{3} + ${c * d} - ${c * d} - \\frac{${d * d}\\sqrt{3}}{3} = ${surd(top, 3, 3)}$`),
    noFig: true,
    verify: () => near(Math.sqrt(m) * -Math.sqrt(k * k * m), -k * m) && near((Math.sqrt(n) - Math.sqrt(m)) * (Math.sqrt(n) + Math.sqrt(m)), n - m) && near((c - d / Math.sqrt(3)) * (c * Math.sqrt(3) + d), (top / 3) * Math.sqrt(3)),
  }
}

// ---------- Consolidare ----------

/** p. 30, ex. 17–18 */
export function cmCollinear(rng: Rng): Made {
  const a = pick(rng, [-3, -2, -1, 1, 2, 3]), p = int(rng, 1, 4), q = int(rng, 1, 5), b = nonZero(rng, -5, 5), s = a * a + 1
  const P = (x: number, y: number) => `(${x}, ${y})`
  const d = (k: number) => root(k * k * s)
  return {
    text: lines(`Se consideră funcțiile $f, g: ${setOf([-p, 0, q])} \\to ${R}$, $f(x) = ${X([a, 0])}$ și $g(x) = ${X([a, b])}$.`, 'a) Arătați că punctele graficului funcției $f$ sunt coliniare.', 'b) Arătați că punctele graficului lui $g$ sunt coliniare, pe o dreaptă paralelă cu cea de la a).'),
    solution: lines(`a) Punctele sunt $A${P(-p, -a * p)}$, $O(0, 0)$, $B${P(q, a * q)}$. Cu formula distanței: $AO = ${d(p)}$, $OB = ${d(q)}$, $AB = ${d(p + q)}$.`, 'Cum $AO + OB = AB$, punctele $A$, $O$, $B$ sunt coliniare.', `b) $g(x) = f(x) ${b < 0 ? '-' : '+'} ${Math.abs(b)}$, deci punctele lui $g$ se obțin din $A$, $O$, $B$ prin aceeași deplasare de ${Math.abs(b)} ${Math.abs(b) === 1 ? 'unitate' : 'unități'} ${b > 0 ? 'în sus' : 'în jos'}. Ele sunt coliniare, pe o dreaptă paralelă cu $AB$.`),
    noFig: true,
    verify: () => near(Math.hypot(p, a * p) + Math.hypot(q, a * q), Math.hypot(p + q, a * (p + q))),
  }
}
/** p. 30, ex. 19 */
export function cmPiecewiseSum(rng: Rng): Made {
  const k = int(rng, 1, 4), base = pick(rng, [2, 2, 3])
  // √(x + k) on {-k, 1 - k}, base^x on {1, 2, 3}
  const left = [-1, 0], D = [-1, 0, 1, 2, 3], c = D.map(() => int(rng, 1, 5))
  const F = (x: number) => (x <= 0 ? Math.sqrt(x + 1) * k : base ** x)
  const S = sum(D.map((x, i) => c[i] * F(x)))
  const term = (x: number, i: number) => `${c[i] === 1 ? '' : `${c[i]}`}f(${x})`
  return {
    text: lines(`Se consideră funcția $${fD(D)}$, $f(x) = \\begin{cases} ${cf(k)}\\sqrt{x + 1}, & x \\in ${setOf(left)} \\\\ ${base}^x, & x \\in ${setOf([1, 2, 3])} \\end{cases}$.`, `Calculați suma $S = ${D.map(term).join(' + ')}$.`),
    solution: lines(`$${D.map((x) => `f(${x}) = ${F(x)}`).join(',\\ ')}$`, `$S = ${D.map((x, i) => `${c[i]} \\cdot ${F(x)}`).join(' + ')} = ${S}$`),
    noFig: true,
    verify: () => S === c[1] * k + c[2] * base + c[3] * base * base + c[4] * base * base * base,
  }
}
/** p. 31, ex. 20 */
export function cmDiagramCompute(rng: Rng): Made {
  const D = asc([0, ...some(rng, range(1, 7), 4)])
  const B = range(1, 9)
  const half = 2 * int(rng, 1, 4), third = 3 * int(rng, 1, 3)
  const v = D.map((_, i) => (i === 2 ? half : i === 3 ? third : int(rng, 1, 9)))
  const [a, b, c, d, e] = D, [fa, fb, fc, fd, fe] = v
  const E = fa + fb * fe - fc / 2 + fd / 3
  return {
    text: lines('Diagrama alăturată descrie o funcție $f: A \\to B$.', 'a) Scrieți elementele domeniului de definiție.', 'b) Scrieți elementele codomeniului.', 'c) Reprezentați aceeași funcție printr-un tabel.', `d) Calculați $f(${a}) + f(${b}) \\cdot f(${e}) - f(${c}) : 2 + f(${d}) : 3$.`),
    solution: lines(`a) $A = ${setOf(D)}$.`, `b) $B = ${setOf(B)}$.`, `c) $${D.map((x, i) => `f(${x}) = ${v[i]}`).join(',\\ ')}$ (tabelul are pe primul rând valorile lui $x$, iar pe al doilea valorile $f(x)$).`, `d) $${fa} + ${fb} \\cdot ${fe} - ${fc} : 2 + ${fd} : 3 = ${E}$`),
    fig: diagrams([{ left: D.map(String), right: B.map(String), pairs: v.map((y, i) => [i, y - 1] as [number, number]), name: '' }], 1),
    verify: () => E === v[0] + v[1] * v[4] - half / 2 + third / 3 && Number.isInteger(E),
  }
}
/** p. 31, ex. 21 */
export function cmGraphFormula(rng: Rng): Made {
  const a = pick(rng, [1, 1, -1, 2]), x0 = int(rng, -1, 0), xs = range(x0, x0 + 3), b = a === 2 ? int(rng, -2, 0) : nonZero(rng, -2, 2)
  const h = int(rng, 2, 5), [i1, i2] = some(rng, [0, 1, 2, 3], 2)
  const ys = xs.map((x) => a * x + b), P = xs.map((x, i) => ({ n: 'ABCD'[i], at: [x, ys[i]] as Pt }))
  return {
    text: lines('În figura alăturată, punctele $A$, $B$, $C$, $D$ reprezintă graficul unei funcții numerice $f: X \\to Y$.', 'a) Scrieți elementele mulțimii $X$.', 'b) Scrieți elementele mulțimii $\\operatorname{Im} f$.', 'c) Descrieți funcția printr-un tabel.', 'd) Descrieți funcția printr-o formulă.', `e) Calculați $${h} \\cdot f(${xs[i1]}) + f(${xs[i2]})$.`),
    solution: lines(`a) $X = ${setOf(xs)}$`, `b) $\\operatorname{Im} f = ${setOf(asc(ys))}$`, `c) $${xs.map((x, i) => `f(${x}) = ${ys[i]}`).join(',\\ ')}$`, `d) La fiecare pas, $x$ crește cu 1, iar $f(x)$ ${a > 0 ? 'crește' : 'scade'} cu ${Math.abs(a)}, deci $f(x) = ${X([a, b])}$.`, `e) $${h} \\cdot ${paren(ys[i1])} + ${paren(ys[i2])} = ${h * ys[i1] + ys[i2]}$`),
    fig: cartesian(P),
    verify: () => P.every((p) => p.at[1] === a * p.at[0] + b),
  }
}
/** p. 31, ex. 22 a–c */
export function cmMinCodomain(rng: Rng): Made {
  const D = asc(some(rng, range(-3, 3), 4)), k = pick(rng, [2, 3]), m = int(rng, 1, 5)
  const lo = int(rng, -3, -1), hi = int(rng, 1, 3), c = pick(rng, [2, 3]), d = pick(rng, c === 2 ? [3, 5, 7] : [4, 5, 7]), a = int(rng, 1, 2), e = nonZero(rng, -3, 3)
  const A = range(lo, hi)
  const gv = D.map((x) => k * x * x - m), hv = A.map((x) => frac(a * x + e, c * x + d))
  return {
    text: lines('Determinați domeniul minim de valori $B$ pentru fiecare funcție.', `a) $${fD(D, 'B')}$, $f(x) = ${X([k, 0, -m])}$`, `b) $g: A \\to B$, $g(x) = ${fr(X([a, e]), X([c, d]))}$, unde $A = [${lo}, ${hi}] \\cap ${Z}$`),
    solution: lines('Domeniul minim de valori este mulțimea valorilor funcției.', `a) $B = ${setOf(asc(gv))}$`, `b) $A = ${setOf(A)}$, iar $${A.map((x, i) => `g(${x}) = ${hv[i]}`).join(',\\ ')}$.`, `$B = ${setOf([...new Set(hv)])}$`),
    noFig: true,
    verify: () => A.every((x) => c * x + d !== 0) && asc(gv).every((y) => D.some((x) => k * x * x - m === y)),
  }
}
/** p. 31, ex. 22 d */
export function cmMinCodomainPowers(rng: Rng): Made {
  const base = pick(rng, [2, 3, 4, 5]), count = base === 2 ? int(rng, 4, 7) : base === 3 ? int(rng, 4, 6) : int(rng, 3, 5), k = int(rng, 1, 4)
  const limit = int(rng, base ** (count - 1) + 1, base ** count - 1), n = range(0, count - 1), v = n.map((x) => x * (x + k))
  return {
    text: `Determinați domeniul minim de valori $B$ al funcției $f: \\{n \\in ${N} \\mid ${base}^n < ${limit}\\} \\to B$, $f(n) = n(${lin(k, 'n')})$.`,
    solution: lines(`Numerele naturale cu $${base}^n < ${limit}$ sunt $n \\in ${setOf(n)}$.`, `$${n.map((x) => `f(${x}) = ${v[x]}`).join(',\\ ')}$`, `$B = ${setOf(v)}$`),
    noFig: true,
    verify: () => range(0, 30).filter((x) => base ** x < limit).join() === n.join(),
  }
}
/** p. 31, ex. 23 a, b, d */
export function cmMaxDomain(rng: Rng): Made {
  const a = pick(rng, [2, 3, -2]), b = nonZero(rng, -5, 5), D = asc(some(rng, range(-4, 5), 4)), B = asc(D.map((x) => a * x + b))
  const c = int(rng, 1, 5), r = asc(some(rng, range(0, 5), 3)), C = r.map((x) => x * x + c), E = asc(r.flatMap((x) => [x, -x]))
  return {
    text: lines('Determinați domeniul maxim de definiție $A$ (mulțimea tuturor numerelor reale $x$ pentru care $g(x)$ aparține codomeniului).', `a) $g: A \\to ${setOf(B)}$, $g(x) = ${X([a, b])}$`, `b) $g: A \\to ${setOf(C)}$, $g(x) = ${X([1, 0, c])}$`),
    solution: lines(`a) Rezolvăm $${X([a, b])} = y$ pentru fiecare $y$: $${B.map((y) => `y = ${y} \\Rightarrow x = ${(y - b) / a}`).join(';\\ ')}$.`, `$A = ${setOf(D)}$`, `b) ${C.map((y) => `$x^2 = ${y - c}$`).join(', ')}.`, `$A = ${setOf(E)}$`),
    noFig: true,
    verify: () => range(-20, 20).filter((x) => B.includes(a * x + b)).join() === D.join() && range(-20, 20).filter((x) => C.includes(x * x + c)).join() === E.join(),
  }
}
/** p. 31, ex. 23 c */
export function cmMaxDomainFrac(rng: Rng): Made {
  const n = pick(rng, [12, 18, 20, 24, 30, 36]), div = range(1, n).filter((d) => n % d === 0)
  const D = asc(some(rng, div, int(rng, 4, 5))), B = asc(D.map((x) => n / x - 1))
  return {
    text: `Determinați domeniul maxim de definiție $A$ al funcției $g: A \\to ${setOf(B)}$, $g(x) = ${fr(`${n} - x`, 'x')}$.`,
    solution: lines(`$${fr(`${n} - x`, 'x')} = y \\Leftrightarrow ${n} - x = xy \\Leftrightarrow x = ${fr(n, 'y + 1')}$`, `$${B.map((y) => `y = ${y} \\Rightarrow x = ${n / (y + 1)}`).join(';\\ ')}$`, `$A = ${setOf(D)}$`),
    noFig: true,
    verify: () => range(1, 100).filter((x) => B.some((y) => n - x === x * y)).join() === D.join(),
  }
}
/** p. 31, ex. 24 */
export function cmValueInImage(rng: Rng): Made {
  const v = -int(rng, 1, 4)
  const r = int(rng, 1, 5), yesA = rng() < 0.5, c = r * r - v + (yesA ? 0 : 1)
  const D = [-2, -1, 0, 1], a = pick(rng, [2, 3]), b = int(rng, 1, 5), sb = (v - b) / a, inB = D.includes(sb)
  const lo = -int(rng, 2, 4), hi = int(rng, 1, 3), k = pick(rng, [4, 5]), x1 = int(rng, lo - 1, hi), e = v - k * x1, inC = x1 >= lo && x1 < hi
  const den = pick(rng, [2, 4]), num = -(2 * int(rng, 1, 3) + 1), open = rng() < 0.5
  // d): 4x + h = v at x = num/den, against the interval (num/den − shift, ∞)
  const m = 4, h = v - (m * num) / den, edge = open ? num : num - den, inD = !open
  return {
    text: lines(`Mulțimea valorilor unei funcții $f: A \\to B$ este $\\operatorname{Im} f = \\{f(x) \\mid x \\in A\\}$. Stabiliți pentru care dintre funcțiile de mai jos $${v} \\in \\operatorname{Im} f$.`, `a) $f: ${N} \\to ${R}$, $f(x) = x^2 - ${c}$`, `b) $${fD(D)}$, $f(x) = ${X([a, b])}$`, `c) $f: [${lo}, ${hi}) \\to ${R}$, $f(x) = ${X([k, e])}$`, `d) $f: \\left(${frac(edge, den)}, +\\infty\\right) \\to ${R}$, $f(x) = ${X([m, h])}$`),
    solution: lines(`a) $x^2 - ${c} = ${v} \\Rightarrow x^2 = ${v + c}$; ${yesA ? `$x = ${r} \\in ${N}$, deci da.` : `nu există $x \\in ${N}$, deci nu.`}`, `b) $x = ${frac(v - b, a)}$, deci ${da(inB)}.`, `c) $x = ${x1}$, deci ${da(inC)}.`, `d) $x = ${frac(num, den)}$, deci ${da(inD)}.`),
    noFig: true,
    verify: () => range(0, 100).some((x) => x * x - c === v) === yesA && D.some((x) => a * x + b === v) === inB && (k * x1 + e === v) && (num / den > edge / den) === inD && near(m * (num / den) + h, v),
  }
}
/** p. 31, ex. 25 */
export function cmIntegerPart(rng: Rng): Made {
  const k = int(rng, 2, 9), p = int(rng, 1, 6), m = pick(rng, [2, 3, 5, 7, 10, 11, 13, 17]), t = int(rng, 1, 9), u = int(rng, 1, 3)
  const d = 3 * int(rng, 1, 4) + 1
  const items = [
    { t: `${p}{,}${10 + t}`, v: p + (10 + t) / 100 },
    { t: frac(d, 3), v: d / 3 },
    { t: String(-k), v: -k },
    { t: `-\\frac{${10 * u + 1}}{10}`, v: -(10 * u + 1) / 10 },
    { t: `\\sqrt{${m}}`, v: Math.sqrt(m) },
  ]
  const F = items.map((i) => Math.floor(i.v)), I = asc([...F, int(rng, -5, 9)])
  return {
    text: lines(`Fie mulțimile $R = \\left\\{${items.map((i) => i.t).join(';\\ ')}\\right\\}$ și $I = ${setOf(I)}$.`, 'a) Descrieți printr-un tabel funcția $i: R \\to I$, $i(x) = [x]$ (partea întreagă a lui $x$).', 'b) Scrieți elementele mulțimii $G_i$.'),
    solution: lines(`a) $${items.map((i, j) => `i\\left(${i.t}\\right) = ${F[j]}`).join(',\\ ')}$`, `b) $G_i = \\left\\{${items.map((i, j) => pt(i.t, F[j])).join(';\\ ')}\\right\\}$`),
    noFig: true,
    verify: () => items.every((i, j) => F[j] <= i.v && i.v < F[j] + 1 && I.includes(F[j])),
  }
}
/** p. 31, ex. 26 */
export function cmFractionalPart(rng: Rng): Made {
  const a = int(rng, 2, 9), b = int(rng, 1, 9), c = int(rng, 1, 7), e = int(rng, 2, 9), g = int(rng, 1, 4)
  const h = int(rng, 1, 9)
  const items = [
    { t: `${a}{,}${b}`, v: a + b / 10, f: `0{,}${b}` },
    { t: `${c}\\frac{1}{2}`, v: c + 0.5, f: '0{,}5' },
    { t: String(e), v: e, f: '0' },
    { t: `-${g}{,}${h}`, v: -g - h / 10, f: `0{,}${10 - h}` },
    { t: '-\\frac{1}{3}', v: -1 / 3, f: '0{,}(6)' },
  ]
  const num = (s: string) => (s === '0{,}(6)' ? 2 / 3 : Number(s.replace('{,}', '.')))
  const F = [...new Set(items.map((i) => i.f))].sort((x, y) => num(x) - num(y))
  return {
    text: lines(`Fie mulțimile $R = \\left\\{${items.map((i) => i.t).join(';\\ ')}\\right\\}$ și $F = ${setOf(F)}$.`, 'a) Descrieți printr-un tabel funcția $z: R \\to F$, $z(x) = \\{x\\}$ (partea fracționară a lui $x$).', 'b) Scrieți elementele mulțimii $G_z$.'),
    solution: lines('$\\{x\\} = x - [x]$.', `a) $${items.map((i) => `z\\left(${i.t}\\right) = ${i.f}`).join(',\\ ')}$`, `b) $G_z = \\left\\{${items.map((i) => pt(i.t, i.f)).join(';\\ ')}\\right\\}$`),
    noFig: true,
    verify: () => items.every((i) => near(i.v - Math.floor(i.v), num(i.f))),
  }
}
/** p. 31, ex. 27 */
export function cmDivisors(rng: Rng): Made {
  const P = asc(some(rng, [4, 5, 7, 9, 11, 13, 17, 19], 5)), yes = rng() < 0.5
  const single = (x: number) => P.filter((d) => x % d === 0).length === 1
  const good = range(20, 99).filter(single), many = range(20, 99).filter((x) => P.filter((d) => x % d === 0).length >= 2), none = range(20, 99).filter((x) => P.every((d) => x % d))
  const M = shuffle(rng, yes ? some(rng, good, 4) : [...some(rng, good, 3), pick(rng, many.length && rng() < 0.6 ? many : none)])
  const dv = M.map((x) => P.filter((d) => x % d === 0))
  return {
    text: `Se consideră mulțimile $M = ${setOf(M)}$ și $N = ${setOf(P)}$. Verificați dacă asocierea „$x \\in M \\to y = f(x) \\in N$, unde $y$ este divizor al lui $x$” reprezintă o funcție definită pe $M$ cu valori în $N$.`,
    solution: lines('Căutăm divizorii din $N$ ai fiecărui element din $M$:', ...M.map((x, i) => `$${x}$: ${dv[i].length ? dv[i].map((d) => `$${d}$`).join(', ') : 'niciunul'};`), yes ? 'Fiecărui element din $M$ îi corespunde un singur element din $N$, deci este funcție.' : `Nu este funcție: $${M[dv.findIndex((d) => d.length !== 1)]}$ ${dv.find((d) => d.length !== 1)!.length ? 'are mai mulți divizori în $N$' : 'nu are niciun divizor în $N$'}.`),
    noFig: true,
    verify: () => M.every(single) === yes && new Set(M).size === 4,
  }
}
/** p. 32, ex. 28 */
export function cmSign(rng: Rng): Made {
  const a = int(rng, 1, 9), p = int(rng, 2, 9), q = pick(rng, [5, 7, 11].filter((x) => x !== p)), m = pick(rng, [2, 3, 5, 7]), k = int(rng, 1, 3)
  const items = shuffle(rng, [
    { t: String(-a), v: -a },
    { t: frac(p, q), v: p / q },
    { t: k === 1 ? '-\\pi' : `-${k}\\pi`, v: -k * Math.PI },
    { t: '0', v: 0 },
    { t: `\\sqrt{${m}}`, v: Math.sqrt(m) },
    { t: `${m} - \\sqrt{${m * m + k}}`, v: m - Math.sqrt(m * m + k) },
  ]).slice(0, 5)
  const F = items.map((i) => Math.sign(i.v))
  return {
    text: lines(`Se consideră mulțimile $A = \\left\\{${items.map((i) => i.t).join(';\\ ')}\\right\\}$ și $S = \\{-1;\\ 0;\\ 1\\}$.`, 'a) Descrieți printr-un tabel funcția $\\sigma: A \\to S$, $\\sigma(x) = \\begin{cases} -1, & x < 0 \\\\ 0, & x = 0 \\\\ 1, & x > 0 \\end{cases}$.', 'b) Scrieți elementele mulțimii $G_\\sigma$.'),
    solution: lines(`a) $${items.map((i, j) => `\\sigma\\left(${i.t}\\right) = ${F[j]}`).join(',\\ ')}$`, `b) $G_\\sigma = \\left\\{${items.map((i, j) => pt(i.t, F[j])).join(';\\ ')}\\right\\}$`),
    noFig: true,
    verify: () => items.every((i, j) => (F[j] === -1) === i.v < 0 && (F[j] === 1) === i.v > 0),
  }
}
/** p. 32, ex. 30 */
export function cmRootImage(rng: Rng): Made {
  const [p, q] = pick(rng, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 7], [5, 7]])
  const den = pick(rng, [5, 7]), w = pick(rng, den === 5 ? [34, 29, 31] : [51, 53, 58]), d = pick(rng, [12, 14, 16, 18, 22, 24, 26, 32]), m = pick(rng, [2, 3, 5, 7, 11, 13])
  const dec = (n: number, places: number) => (n / places).toFixed(places === 100 ? 2 : 1).replace('.', '{,}')
  const A = ['0', '1', `\\frac{${p * p}}{${q * q}}`, `1\\frac{${w - den * den}}{${den * den}}`, dec(d * d, 100), String(m)]
  const av = [0, 1, (p * p) / (q * q), w / (den * den), (d * d) / 100, m]
  const B = ['0', '1', frac(p, q), `\\frac{\\sqrt{${w}}}{${den}}`, dec(d, 10), `\\sqrt{${m}}`]
  const bv = [0, 1, p / q, Math.sqrt(w) / den, d / 10, Math.sqrt(m)]
  return {
    text: lines(`Se consideră mulțimea $A = \\left\\{${A.join(';\\ ')}\\right\\}$ și funcția $r: A \\to ${R}$, $r(x) = \\sqrt{x}$.`, 'a) Scrieți elementele mulțimii $B = \\{r(x) \\mid x \\in A\\}$ și calculați $\\mathbb{Q} \\cap B$.', 'b) Descrieți printr-o formulă o funcție $p: B \\to A$ care asociază fiecărui $r(x)$ numărul $x$.'),
    solution: lines(`a) $B = \\left\\{${B.join(';\\ ')}\\right\\}$`, `$\\mathbb{Q} \\cap B = \\left\\{0;\\ 1;\\ ${frac(p, q)};\\ ${dec(d, 10)}\\right\\}$`, 'b) $p(x) = x^2$'),
    noFig: true,
    verify: () => bv.every((y, i) => near(y * y, av[i])),
  }
}
/** p. 32, ex. 32 */
export function cmTrigDiagram(rng: Rng): Made {
  const tg = rng() < 0.5, fn = tg ? '\\operatorname{tg} x' : '\\sin x'
  const labels = tg ? ['√3/3', '1', '√3'] : ['1/2', '√2/2', '√3/2']
  const value: Record<string, number> = { '√3/3': Math.sqrt(3) / 3, '1': 1, '√3': Math.sqrt(3), '1/2': 0.5, '√2/2': Math.SQRT2 / 2, '√3/2': Math.sqrt(3) / 2 }
  const tex: Record<string, string> = { '√3/3': '\\frac{\\sqrt{3}}{3}', '1': '1', '√3': '\\sqrt{3}', '1/2': '\\frac{1}{2}', '√2/2': '\\frac{\\sqrt{2}}{2}', '√3/2': '\\frac{\\sqrt{3}}{2}' }
  const good = int(rng, 0, 2), wrong = shuffle(rng, [[1, 0, 2], [0, 2, 1], [2, 1, 0], [1, 2, 0], [2, 0, 1]])
  const list = [0, 1, 2].map((n) => {
    const left = shuffle(rng, [30, 45, 60]), right = shuffle(rng, labels), map = n === good ? [0, 1, 2] : wrong[n]
    return { left, right, pairs: left.map((a, i) => [i, right.indexOf(labels[map[[30, 45, 60].indexOf(a)]])] as [number, number]) }
  })
  return {
    text: `Se consideră mulțimea $U = \\{${shuffle(rng, [30, 45, 60]).map((a) => `${a}^\\circ`).join(';\\ ')}\\}$. Care dintre diagramele 1, 2, 3 descrie funcția $f: U \\to B$, $f(x) = ${fn}$, unde $B = \\{${shuffle(rng, labels).map((l) => tex[l]).join(';\\ ')}\\}$?`,
    solution: lines(tg ? '$\\operatorname{tg} 30^\\circ = \\frac{\\sqrt{3}}{3}$, $\\operatorname{tg} 45^\\circ = 1$, $\\operatorname{tg} 60^\\circ = \\sqrt{3}$.' : '$\\sin 30^\\circ = \\frac{1}{2}$, $\\sin 45^\\circ = \\frac{\\sqrt{2}}{2}$, $\\sin 60^\\circ = \\frac{\\sqrt{3}}{2}$.', `Răspuns: diagrama ${good + 1}.`),
    fig: diagrams(list.map((d, i) => ({ left: d.left.map((a) => `${a}°`), right: d.right, pairs: d.pairs, name: String(i + 1) })), 3),
    verify: () => list.every((d, n) => d.pairs.every(([i, j]) => near(value[d.right[j]], (tg ? Math.tan : Math.sin)((d.left[i] * Math.PI) / 180))) === (n === good)),
  }
}
/** p. 33, ex. 33 */
export function cmFractionSum(rng: Rng): Made {
  const k = int(rng, 4, 15), m = int(rng, 20, 120), u = int(rng, 30, 200), n = int(rng, 15, 90)
  const A = [[1, k], [m, 1], [u + 1, u]]
  const image = A.map(([x, y]) => x + y)
  return {
    text: lines(`Fie $I = \\left\\{\\frac{a}{b} \\ \\middle| \\ a, b \\in ${N}^*,\\ (a, b) = 1\\right\\}$ și funcția $f: I \\to ${N}$, $f\\left(\\frac{x}{y}\\right) = x + y$.`, `a) Determinați imaginile prin $f$ ale elementelor mulțimii $A = \\left\\{${A.map(([x, y]) => `\\frac{${x}}{${y}}`).join(';\\ ')}\\right\\}$.`, `b) Dați un exemplu de element $t \\in I$ cu numărătorul $1$ pentru care $f(t) = ${n}$.`),
    solution: lines(`a) $${A.map(([x, y], i) => `f\\left(\\frac{${x}}{${y}}\\right) = ${image[i]}`).join(',\\ ')}$`, `b) $f\\left(\\frac{1}{b}\\right) = 1 + b = ${n} \\Rightarrow b = ${n - 1}$, deci $t = \\frac{1}{${n - 1}}$.`),
    noFig: true,
    verify: () => A.every(([x, y]) => gcd(x, y) === 1) && 1 + (n - 1) === n && gcd(1, n - 1) === 1,
  }
}
/** p. 33, ex. 34 */
export function cmRationalDomain(rng: Rng): Made {
  const a = int(rng, 2, 5), b = nonZero(rng, -7, 7), c = nonZero(rng, -6, 6), k = int(rng, 2, 7)
  const r = -int(rng, 1, 7), s = int(rng, 1, 6), t = int(rng, 1, 3)
  const without = (l: number[]) => `D = ${R} \\setminus ${setOf(asc(l))}`
  const dens: ((x: number) => number)[] = [(x) => x + c, (x) => x * x - k * k, (x) => x * x - (r + s) * x + r * s, (x) => x * (x + t)]
  const roots = [[-c], [-k, k], [r, s], [-t, 0]]
  return {
    text: lines('Determinați domeniul maxim de definiție $D$ pentru fiecare funcție.', `a) $f: D \\to ${R}$, $f(x) = ${fr(X([a, b]), lin(c))}$`, `b) $f: D \\to ${R}$, $f(x) = ${fr(X([a, b]), X([1, 0, -k * k]))}$`, `c) $f: D \\to ${R}$, $f(x) = ${fr('x^3', X([1, -(r + s), r * s]))}$`, `d) $f: D \\to ${R}$, $f(x) = ${fr('x^2 - 1', `x(${lin(t)})`)}$`, `e) $f: D \\to \\mathbb{Q}$, $f(n) = ${fr(X([a, b], 'n'), 'n + |n|')}$, $D \\subset ${Z}$`),
    solution: lines('Numitorul trebuie să fie nenul.', `a) $x${sgn(c)} \\ne 0$, deci $${without(roots[0])}$.`, `b) $x^2 \\ne ${k * k}$, deci $${without(roots[1])}$.`, `c) $${X([1, -(r + s), r * s])} = (${lin(-r)})(${lin(-s)})$, deci $${without(roots[2])}$.`, `d) $x \\ne 0$ și $${lin(t)} \\ne 0$, deci $${without(roots[3])}$.`, `e) $n + |n| = 0$ pentru $n \\le 0$, deci $D = ${N}^*$.`),
    noFig: true,
    verify: () => dens.every((d, i) => range(-12, 12).filter((x) => d(x) === 0).join() === asc(roots[i]).join()) && range(-9, 9).every((n) => (n + Math.abs(n) !== 0) === n > 0),
  }
}
/** p. 33, ex. 35 */
export function cmLastDigitSum(rng: Rng): Made {
  const M = int(rng, 63, 398), m = pick(rng, [1, 1, 3, 7])
  const F = (x: number) => (m * x) % 10, full = Math.floor((M + 1) / 10), rest = range(full * 10, M)
  const tail = sum(rest.map(F)), S = full * 45 + tail
  return {
    text: lines(`Fie funcția $f: ${N} \\to ${N}$, $f(x)$ = ultima cifră a numărului natural $${m === 1 ? 'x' : `${m}x`}$.`, 'a) Determinați mulțimea $\\operatorname{Im} f = \\{f(x) \\mid x \\in \\mathbb{N}\\}$.', `b) Calculați suma $S = f(0) + f(1) + f(2) + \\ldots + f(${M})$.`),
    solution: lines(`a) Pentru $x = 0, 1, \\ldots, 9$ se obțin toate cifrele, apoi se repetă: $\\operatorname{Im} f = ${setOf(range(0, 9))}$.`, `b) Fiecare grupă de 10 numere consecutive, de la $0$ la $${full * 10 - 1}$, are suma $45$; sunt ${de(full)} grupe.`, rest.length ? `Rămân $${rest.map((x) => `f(${x})`).join(' + ')} = ${tail}$.` : '', `$S = ${full} \\cdot 45 + ${tail} = ${S}$`),
    noFig: true,
    verify: () => sum(range(0, M).map(F)) === S && new Set(range(0, 9).map(F)).size === 10,
  }
}
/** p. 33, ex. 36 */
export function cmPowerDigitSum(rng: Rng): Made {
  const a = pick(rng, [2, 3, 7, 8]), M = int(rng, 201, 2100)
  const cycle = [1, 2, 3, 4].map((n) => (a ** n) % 10), full = Math.floor(M / 4), rest = M % 4
  const tail = sum(cycle.slice(0, rest)), S = 1 + full * 20 + tail
  return {
    text: lines(`Fie funcția $f: ${N} \\to ${N}$, $f(n)$ = ultima cifră a numărului $${a}^n$.`, 'a) Determinați mulțimea $\\operatorname{Im} f$.', `b) Calculați suma $S = f(0) + f(1) + f(2) + \\ldots + f(${M})$.`),
    solution: lines(`$f(0) = 1$, iar pentru $n \\ge 1$ ultima cifră se repetă din 4 în 4: $${cycle.join(', ')}$.`, `a) $\\operatorname{Im} f = ${setOf(asc([1, ...cycle]))}$`, `b) De la $n = 1$ la $n = ${M}$ sunt ${de(full)} grupe complete, fiecare cu suma $20$${rest ? `, și încă ${rest === 1 ? 'un termen' : `${rest} termeni`} cu suma $${tail}$` : ''}.`, `$S = 1 + ${full} \\cdot 20 + ${tail} = ${S}$`),
    noFig: true,
    verify: () => {
      let u = 1, s = 0
      for (let n = 0; n <= M; n++) { s += u; u = (u * a) % 10 }
      return s === S
    },
  }
}
/** p. 33, ex. 38 */
export function cmEqualLastDigit(rng: Rng): Made {
  const u = (a: number, n: number) => (a ** (((n - 1) % 4) + 1)) % 10
  const yesA = rng() < 0.6, yesB = rng() < 0.6, k = int(rng, 1, 4)
  const gA = (n: number) => (yesA ? 5 + (-1) ** n : 5 - (-1) ** n), gB = (n: number) => 5 + 4 * (-1) ** (yesB ? n + 1 : n)
  const yesC = rng() < 0.65, gC = () => (yesC ? k : k + 1)
  const fC = (n: number) => u(6, n) - u(5, n) + k - 1
  const N8 = range(1, 8)
  return {
    text: lines(`Notăm cu $u(a)$ ultima cifră a numărului natural $a$. Stabiliți care dintre funcțiile $f, g: ${N}^* \\to ${Z}$ de mai jos sunt egale.`, `a) $f(n) = u(4^n)$ și $g(n) = 5 ${yesA ? '+' : '-'} (-1)^n$`, `b) $f(n) = u(9^n)$ și $g(n) = 5 + 4 \\cdot (-1)^{${yesB ? 'n + 1' : 'n'}}$`, `c) $f(n) = u(6^n) - u(5^n)${sgn(k - 1)}$ și $g(n) = ${gC()}$`),
    solution: lines(`a) $u(4^n)$ este $4$ pentru $n$ impar și $6$ pentru $n$ par; $g$ ia valorile $${gA(1)}$, respectiv $${gA(2)}$. Deci ${yesA ? '$f = g$' : '$f \\ne g$'}.`, `b) $u(9^n)$ este $9$ pentru $n$ impar și $1$ pentru $n$ par; $g$ ia valorile $${gB(1)}$, respectiv $${gB(2)}$. Deci ${yesB ? '$f = g$' : '$f \\ne g$'}.`, `c) $u(6^n) = 6$ și $u(5^n) = 5$, deci $f(n) = ${k}$. Deci ${yesC ? '$f = g$' : '$f \\ne g$'}.`),
    noFig: true,
    verify: () => N8.every((n) => u(4, n) === gA(n)) === yesA && N8.every((n) => u(9, n) === gB(n)) === yesB && N8.every((n) => fC(n) === gC()) === yesC,
  }
}
/** p. 33, ex. 39 */
export function cmEqualParams(rng: Rng): Made {
  const s = int(rng, -3, 0), D = range(0, 3).map((i) => s + 3 * i + int(rng, 0, 1))
  const k = pick(rng, [2, 3]), b = nonZero(rng, -6, 6), v = int(rng, 0, 2)
  if (v === 0) {
    const m = int(rng, 4, 15), n = int(rng, -4, -1)
    const c = m - 3 // k = 1 - n
    const kk = 1 - n
    return {
      text: `Determinați mulțimile $A$ și $B$ și numerele reale $m$ și $n$ pentru care funcțiile $f: A \\to ${R}$, $f(x) = ${kk}x + m - 3$, și $g: ${setOf(D)} \\to B$, $g(x) = (1 - n)x${sgn(c)}$, sunt egale.`,
      solution: lines(`Domeniile și codomeniile coincid: $A = ${setOf(D)}$, $B = ${R}$.`, `$${kk}x + m - 3 = (1 - n)x${sgn(c)}$ pentru orice $x \\in A$, deci $1 - n = ${kk}$ și $m - 3 = ${c}$.`, `$n = ${n}$, $m = ${m}$.`),
      noFig: true,
      verify: () => D.every((x) => kk * x + m - 3 === (1 - n) * x + c),
    }
  }
  if (v === 1) {
    const m = int(rng, 3, 7), slope = k * m - 5
    return {
      text: `Determinați mulțimile $A$ și $B$ și numerele reale $m$ și $n$ pentru care funcțiile $f: ${setOf(D)} \\to ${R}$, $f(x) = (${k}m - 5)x${sgn(b)}$, și $g: A \\to B$, $g(x) = ${cf(slope)}x - n$, sunt egale.`,
      solution: lines(`$A = ${setOf(D)}$, $B = ${R}$.`, `$${k}m - 5 = ${slope}$ și $-n = ${b}$, deci $m = ${m}$, $n = ${-b}$.`),
      noFig: true,
      verify: () => D.every((x) => (k * m - 5) * x + b === slope * x - -b),
    }
  }
  const E = [2, 4, 6, 8], e = -int(rng, 1, 5), m = int(rng, 1, 5), n = k === 2 ? int(rng, 1, 5) : int(rng, -5, -1), F = E.map((x) => k * x + e), c = e - n
  return {
    text: `Determinați mulțimile $A$ și $B$ și numerele reale $m$ și $n$ pentru care funcțiile $f: A \\to B$, $f(x) = ${k === 2 ? '2mx' : '3mx'}${sgn(c)} + n$, și $g: ${setOf(E)} \\to ${setOf(F)}$, $g(x) = ${X([k * m, e])}$, sunt egale.`,
    solution: lines(`$A = ${setOf(E)}$, $B = ${setOf(F)}$.`, `$${k}mx${sgn(c)} + n = ${X([k * m, e])}$ pentru orice $x \\in A$, deci $${k}m = ${k * m}$ și $n${sgn(c)} = ${e}$.`, `$m = ${m}$, $n = ${n}$.`),
    noFig: true,
    verify: () => E.every((x) => k * m * x + c + n === k * m * x + e),
  }
}
/** p. 33, ex. 40 */
export function cmEqualSymmetric(rng: Rng): Made {
  const k = int(rng, 2, 40), m = int(rng, 2, 30)
  return {
    text: lines(`Fie $a \\in ${R}$, $a > 0$, și funcțiile $f, g: \\{-a;\\ 0;\\ a\\} \\to ${R}$. Determinați $a$ astfel încât $f = g$, dacă:`, `a) $f(x) = |${k}x|$ și $g(x) = x^2$`, `b) $f(x) = ${m}x$ și $g(x) = x^3$`),
    solution: lines('$f(0) = g(0) = 0$ în ambele cazuri; mai trebuie egalitatea în $-a$ și în $a$.', `a) $${k}a = a^2$, cu $a > 0$, deci $a = ${k}$.`, `b) $${m}a = a^3 \\Rightarrow a^2 = ${m}$, deci $a = ${root(m)}$.`),
    noFig: true,
    verify: () => [-k, 0, k].every((x) => Math.abs(k * x) === x * x) && [-Math.sqrt(m), 0, Math.sqrt(m)].every((x) => near(m * x, x ** 3)),
  }
}

// ---------- Aprofundare ----------

/** p. 33, ex. 41–42 */
export function cmParamGraph(rng: Rng): Made {
  const r = int(rng, 2, 5), c = nonZero(rng, -6, 9), D = asc([1, r + 1, ...some(rng, range(2, 9).filter((x) => x !== r + 1), 2)])
  // 2m(m + 1) + c = 2m + 2r² + c  ⇔  m² = r²; only m = r keeps m + 1 in the domain
  const q = 2 * r * r + c, f = (x: number) => 2 * r * x + c
  return {
    text: `Determinați numărul real $m$ și scrieți graficul funcției $${fD(D)}$, $f(x) = 2mx${sgn(c)}$, știind că punctul $A(m + 1,\\ 2m${sgn(q)})$ aparține graficului funcției.`,
    solution: lines(`$f(m + 1) = 2m + ${paren(q)} \\Leftrightarrow 2m(m + 1)${sgn(c)} = 2m${sgn(q)} \\Leftrightarrow 2m^2 = ${q - c} \\Leftrightarrow m = \\pm ${r}$.`, `Abscisa $m + 1$ trebuie să fie în domeniu: pentru $m = ${-r}$ avem $m + 1 = ${1 - r} \\notin D$, deci $m = ${r}$.`, `$f(x) = ${X([2 * r, c])}$ și $G_f = ${setOf(D.map((x) => pt(x, f(x))))}$.`),
    noFig: true,
    verify: () => range(-20, 20).filter((m) => D.includes(m + 1) && 2 * m * (m + 1) + c === 2 * m + q).join() === String(r),
  }
}
/** p. 34, ex. 43 */
export function cmTwoPoints(rng: Rng): Made {
  const a = nonZero(rng, -4, 4), b = nonZero(rng, -7, 7), D = range(0, 4), k = int(rng, 1, 4), f = (x: number) => a * x + b
  return {
    text: `Determinați numerele reale $a$ și $b$, știind că punctele $A(0, ${b})$ și $B(${k}, ${f(k)})$ aparțin graficului funcției $${fD(D)}$, $f(x) = ax + b$. Scrieți apoi punctele graficului.`,
    solution: lines(`$f(0) = ${b} \\Rightarrow b = ${b}$.`, `$f(${k}) = ${f(k)} \\Rightarrow ${k === 1 ? '' : k}a${sgn(b)} = ${f(k)} \\Rightarrow a = ${a}$.`, `$G_f = ${setOf(D.map((x) => pt(x, f(x))))}$`),
    noFig: true,
    verify: () => (f(k) - f(0)) / k === a,
  }
}
/** p. 34, ex. 44 */
export function cmFormulaChoice(rng: Rng): Made {
  const D = pick(rng, [[-1, 1], [-1, 0, 1], [-2, 2], [-2, 0, 2]]), k = Math.abs(D[0]), c = pick(rng, [0, 1, -1, 4, 5])
  const sq = k * k
  const pool: { t: string; f: (x: number) => number }[] = [
    { t: `x^2${sgn(c - sq)}`, f: (x) => x * x + c - sq },
    { t: `${c === 0 ? '' : `${c} + `}x^3 - ${cf(sq)}x`, f: (x) => c + x ** 3 - sq * x },
    { t: `|x|${sgn(c - k)}`, f: (x) => Math.abs(x) + c - k },
    { t: `x${sgn(c)}`, f: (x) => x + c },
    { t: `-x^2${sgn(c + sq)}`, f: (x) => -x * x + c + sq },
    { t: `x^4 - ${cf(sq)}x^2${sgn(c)}`, f: (x) => x ** 4 - sq * x * x + c },
    { t: `x^2${sgn(c)}`, f: (x) => x * x + c },
    { t: `x^3${sgn(c)}`, f: (x) => x ** 3 + c },
  ]
  const fits = (p: (typeof pool)[number]) => D.every((x) => p.f(x) === c)
  const good = shuffle(rng, pool.filter(fits)), bad = shuffle(rng, pool.filter((p) => !fits(p)))
  const n = Math.min(good.length, int(rng, 1, 2)), L = shuffle(rng, [...good.slice(0, n), ...bad.slice(0, 4 - n)])
  const yes = L.flatMap((p, i) => (fits(p) ? [`${'abcd'[i]})`] : []))
  return {
    text: lines(`Care dintre formulele următoare descriu o funcție $f: ${setOf(D)} \\to \\{${c}\\}$?`, ...L.map((p, i) => `${'abcd'[i]}) $f(x) = ${p.t}$`)),
    solution: lines(`Fiecare valoare $f(x)$, cu $x \\in ${setOf(D)}$, trebuie să fie $${c}$.`, ...L.map((p, i) => `${'abcd'[i]}) $${D.map((x) => `f(${x}) = ${p.f(x)}`).join(',\\ ')}$: ${fits(p) ? 'convine' : 'nu convine'}.`), `Răspuns: ${yes.join(', ')}`),
    noFig: true,
    verify: () => yes.length === n && L.length === 4,
  }
}
/** p. 34, ex. 45 */
export function cmCountRelation(rng: Rng): Made {
  const e = 2 * int(rng, 1, 6), size = int(rng, 2, 9), s = int(rng, -3, 3), B = range(s, s + size - 1)
  const total = size * size
  return {
    text: lines(`Fie $B = ${setOf(B)}$.`, `a) Arătați că funcțiile $f: \\{-1;\\ 0;\\ 1\\} \\to B$ cu $f(x^{${e}}) = f(x)$, pentru orice $x$ din domeniu, sunt exact cele cu $f(-1) = f(1)$.`, 'b) Câte astfel de funcții există?'),
    solution: lines(`a) Pentru $x = 0$ și $x = 1$ avem $x^{${e}} = x$, deci relația este adevărată. Pentru $x = -1$: $(-1)^{${e}} = 1$, deci relația înseamnă $f(1) = f(-1)$.`, `b) $f(0)$ se poate alege în ${size} moduri, iar valoarea comună $f(-1) = f(1)$ tot în ${size} moduri: $${size} \\cdot ${size} = ${total}$ funcții.`),
    noFig: true,
    verify: () => {
      let n = 0
      for (const a of B) for (const b of B) for (const c of B) {
        const f = (x: number) => (x === -1 ? a : x === 0 ? b : c)
        if ([-1, 0, 1].every((x) => f(x ** e) === f(x))) n++
      }
      return n === total
    },
  }
}
/** p. 34, ex. 46 */
export function cmShiftArgument(rng: Rng): Made {
  const k = int(rng, 2, 5), s = nonZero(rng, -5, 5), a = nonZero(rng, -5, 5), b = nonZero(rng, -9, 9), t = int(rng, 200, 1500), v = k * t + s
  return {
    text: `Funcția $f: ${R} \\to ${R}$ verifică relația $f(${X([k, s])}) = ${X([a, b])}$, pentru orice $x \\in ${R}$. Calculați $f(${v})$.`,
    solution: lines(`$${X([k, s])} = ${v} \\Rightarrow x = ${t}$.`, `$f(${v}) = ${a} \\cdot ${t}${sgn(b)} = ${a * t + b}$`),
    noFig: true,
    verify: () => near(a * ((v - s) / k) + b, a * t + b),
  }
}
/** p. 34, ex. 47 */
export function cmSquareArgument(rng: Rng): Made {
  const a = int(rng, 2, 5), b = nonZero(rng, -7, 9), m = pick(rng, [2, 3, 5]), p = int(rng, 1, 3)
  const q = p + int(rng, 1, 3)
  const args = [1, m, p * p * (p === 1 ? 4 : 1), m * q * q]
  // √x of each argument as r√k
  const parts: [number, number][] = [[1, 1], [1, m], [p === 1 ? 2 : p, 1], [q, m]]
  const rat = 4 * b + a * (1 + parts[2][0]), irr = a * (1 + q)
  const val = (i: number) => {
    const [r, k] = parts[i]
    return k === 1 ? String(a * r + b) : `${surd(a * r, 1, k)}${sgn(b)}`
  }
  return {
    text: `Funcția $f: (0, +\\infty) \\to ${R}$ verifică relația $f(x^2) = ${X([a, b])}$, pentru orice $x > 0$. Calculați $${args.map((x) => `f(${x})`).join(' + ')}$.`,
    solution: lines(`Pentru $t > 0$, luăm $x = \\sqrt{t}$: $f(t) = ${a}\\sqrt{t}${sgn(b)}$.`, `$${args.map((x, i) => `f(${x}) = ${val(i)}`).join(',\\ ')}$`, `Suma este $${rat === 0 ? '' : `${rat} + `}${surd(irr, 1, m)}$.`),
    noFig: true,
    verify: () => near(sum(args.map((t) => a * Math.sqrt(t) + b)), rat + irr * Math.sqrt(m)),
  }
}
/** p. 34, ex. 48 a, b */
export function cmEqualModulus(rng: Rng): Made {
  const k = int(rng, 1, 9), y1 = rng() < 0.6, y2 = rng() < 0.6
  const D = range(-4, 4).map((i) => (i * k) / 4)
  const f = (x: number) => Math.abs(k - x) + Math.abs(k + x), g = (x: number) => Math.max(2 * k, x + k + (y1 ? 0 : 1))
  const h = (x: number) => Math.abs(k - x) - Math.abs(k + x), j = (x: number) => Math.min(-2 * x, 2 * k - (y2 ? 0 : 1))
  return {
    text: lines('Verificați dacă funcțiile următoare sunt egale.', `a) $f, g: [-${k}, ${k}] \\to ${R}$, $f(x) = |${k} - x| + |${k} + x|$ și $g(x) = \\max(${2 * k},\\ x + ${y1 ? k : k + 1})$`, `b) $u, v: [-${k}, ${k}] \\to ${R}$, $u(x) = |${k} - x| - |${k} + x|$ și $v(x) = \\min(-2x,\\ ${y2 ? 2 * k : 2 * k - 1})$`),
    solution: lines(`Pe $[-${k}, ${k}]$ avem $${k} - x \\ge 0$ și $${k} + x \\ge 0$.`, `a) $f(x) = ${k} - x + ${k} + x = ${2 * k}$. ${y1 ? `Cum $x + ${k} \\le ${2 * k}$, avem $g(x) = ${2 * k}$, deci $f = g$.` : `Dar $g(${k}) = ${2 * k + 1} \\ne ${2 * k}$, deci $f \\ne g$.`}`, `b) $u(x) = ${k} - x - ${k} - x = -2x$. ${y2 ? `Cum $-2x \\le ${2 * k}$, avem $v(x) = -2x$, deci $u = v$.` : `Dar $u(-${k}) = ${2 * k}$, iar $v(-${k}) = ${2 * k - 1}$, deci $u \\ne v$.`}`),
    noFig: true,
    verify: () => same(D.map(f), D.map(g)) === y1 && same(D.map(h), D.map(j)) === y2,
  }
}
/** p. 34, ex. 48 c–e */
export function cmEqualExpressions(rng: Rng): Made {
  const y1 = rng() < 0.6, y2 = rng() < 0.6, y3 = rng() < 0.4, k = int(rng, 1, 5), c = int(rng, 1, 7)
  const unit = range(1, 9).map((i) => i / 10), line = range(-5, 5)
  const f = (x: number) => Math.min(x, x * x), g = (x: number) => (y1 ? Math.max(x * x, x ** 3) : Math.max(x ** 3, x ** 4))
  const u = (x: number) => (y2 ? 2 * k * Math.abs(x) : 2 * k * x), v = (x: number) => (Math.sqrt(x * x) + k) ** 2 - Math.sqrt((x * x + k * k) ** 2)
  const s = (x: number) => x ** 3 - 3 * x * x + 2 * x + (y3 ? c : -c), t = (x: number) => x * (x - 1) * (x - 2) + c
  return {
    text: lines('Verificați dacă funcțiile din fiecare pereche sunt egale.', `a) $f, g: (0, 1) \\to ${R}$, $f(x) = \\min(x, x^2)$ și $g(x) = ${y1 ? '\\max(x^2, x^3)' : '\\max(x^3, x^4)'}$`, `b) $u, v: ${R} \\to ${R}$, $u(x) = ${y2 ? `${2 * k}|x|` : `${2 * k}x`}$ și $v(x) = \\left(\\sqrt{x^2} + ${k}\\right)^2 - \\sqrt{(x^2 + ${k * k})^2}$`, `c) $s, t: ${R} \\to ${R}$, $s(x) = x^3 - 3x^2 + 2x${sgn(y3 ? c : -c)}$ și $t(x) = x(x - 1)(x - 2) + ${c}$`),
    solution: lines(`a) Pe $(0, 1)$ avem $x^4 < x^3 < x^2 < x$, deci $f(x) = x^2$, iar $g(x) = ${y1 ? 'x^2' : 'x^3'}$. Deci ${y1 ? '$f = g$' : '$f \\ne g$'}.`, `b) $v(x) = (|x| + ${k})^2 - (x^2 + ${k * k}) = ${2 * k}|x|$. Deci ${y2 ? '$u = v$' : '$u \\ne v$ (diferă pentru $x < 0$)'}.`, `c) $t(x) = x^3 - 3x^2 + 2x + ${c}$. Deci ${y3 ? '$s = t$' : '$s \\ne t$'}.`),
    noFig: true,
    verify: () => same(unit.map(f), unit.map(g)) === y1 && same(line.map(u), line.map(v)) === y2 && same(line.map(s), line.map(t)) === y3,
  }
}
/** p. 34, ex. 49 */
export function cmFindConstants(rng: Rng): Made {
  const L = -int(rng, 1, 6), Rr = int(rng, 4, 12), k = int(rng, 2, 7), p = nonZero(rng, -6, 6)
  if (rng() < 0.5) {
    const s = int(rng, 1, 4), d = p - L
    return {
      text: `Determinați numerele reale $a$, $b$, $c$, $d$ pentru care funcțiile $f: [a, ${Rr}] \\to ${R}$, $f(x) = bx${sgn(p)}$, și $g: [${L}, ${lin(s, 'c')}] \\to ${R}$, $g(x) = ${k}x + a + d$, sunt egale.`,
      solution: lines(`Domeniile sunt egale: $a = ${L}$ și $c + ${s} = ${Rr}$, deci $c = ${Rr - s}$.`, `Legile coincid: $b = ${k}$ și $a + d = ${p}$, deci $d = ${d}$.`),
      noFig: true,
      verify: () => [L, Rr].every((x) => k * x + p === k * x + L + d) && Rr - s + s === Rr,
    }
  }
  const a = int(rng, 1, 5), b = int(rng, 4, 8), m = int(rng, 2, 4), c = nonZero(rng, -5, 5), t = int(rng, 2, 7)
  const left = 2 * a - t, right = 2 * b + 1, n = p + m * c
  return {
    text: `Determinați numerele reale $a$, $b$, $c$, $d$ pentru care funcțiile $f: [2a - ${t}, ${right}] \\to ${R}$, $f(x) = ${k}x - ${m}c${sgn(n)}$, și $g: [${left}, 2b + 1] \\to ${R}$, $g(x) = dx${sgn(p)}$, sunt egale.`,
    solution: lines(`Domeniile sunt egale: $2a - ${t} = ${left}$ și $2b + 1 = ${right}$, deci $a = ${a}$, $b = ${b}$.`, `Legile coincid: $d = ${k}$ și $-${m}c${sgn(n)} = ${p}$, deci $c = ${c}$.`),
    noFig: true,
    verify: () => left < right && [left, right].every((x) => k * x - m * c + n === k * x + p),
  }
}
/** p. 34, ex. 50 */
export function cmPiecewiseAbs(rng: Rng): Made {
  const c = int(rng, 1, 9), k = int(rng, 1, 3), n = pick(rng, [2, 3]), D = range(-n, n)
  const F = (x: number) => (x < 0 ? c - k * x : c + k * x), S = sum(D.map((x) => x * F(x)))
  return {
    text: lines(`Se consideră funcția $${fD(D)}$, $f(x) = \\begin{cases} ${c} - ${cf(k)}x, & x < 0 \\\\ ${c} + ${cf(k)}x, & x \\ge 0 \\end{cases}$.`, 'a) Descrieți corespondența $x \\to f(x)$ printr-o singură formulă.', 'b) Scrieți punctele graficului funcției.', `c) Calculați $S = ${D.map((x) => `${paren(x)} \\cdot f(${x})`).join(' + ')}$.`),
    solution: lines(`a) $f(x) = ${c} + ${cf(k)}|x|$`, `b) $G_f = ${setOf(D.map((x) => pt(x, F(x))))}$`, `c) $f(-x) = f(x)$, deci termenii cu $x$ și $-x$ se reduc: $S = ${S}$.`),
    noFig: true,
    verify: () => S === 0 && D.every((x) => F(x) === c + k * Math.abs(x)),
  }
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm30-functions', label: '', topic: 'Algebră', joins: 'viii-functions',
    forms: {
      1: [cmAllFunctions, cmDiagramsWhich, cmDiagramSets, cmTableFunction, cmGraphSets, cmIsFunction, cmAbsGraphs, cmHasValue, cmEqualPowers, cmMixedSet, cmTwoSum, cmTwoProduct],
      2: [cmCollinear, cmPiecewiseSum, cmDiagramCompute, cmGraphFormula, cmMinCodomain, cmMinCodomainPowers, cmMaxDomain, cmMaxDomainFrac, cmValueInImage, cmIntegerPart, cmFractionalPart, cmDivisors, cmSign, cmRootImage, cmTrigDiagram, cmFractionSum, cmRationalDomain, cmLastDigitSum, cmPowerDigitSum, cmEqualLastDigit, cmEqualParams, cmEqualSymmetric],
      3: [cmParamGraph, cmTwoPoints, cmFormulaChoice, cmCountRelation, cmShiftArgument, cmSquareArgument, cmEqualModulus, cmEqualExpressions, cmFindConstants, cmPiecewiseAbs],
    },
  },
]
