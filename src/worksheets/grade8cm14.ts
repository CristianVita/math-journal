// Clubul matematicienilor VIII, part I, lesson III.01 (points, lines, planes), pp. 98–103; answers on pp. 225–226.
// Exersare = level 1, Consolidare = 2, Aprofundare = 3. Figures only for ex. 1, 8, 9 and 20, as in the book.
// Skipped: the drawing tasks (ex. 2–4), the general proofs (ex. 18, 21, 28, 35) and "șapte stele" (37–40).
// Book: ex. 36 a) asks for three collinear triples of {A, B, C, D, O, V}, but there are only two (AOC and BOD).
import { de, gcd, int, pick, root, rightTriangle, shuffle, type Rng } from './tex'
import type { Made } from './generators'
import type { Fig, Pt } from '../models/figure'
import type { Kind8 } from './alg8'

const L = (i: number) => 'abcdefghi'[i]
const items = (l: string[]) => l.map((t, i) => `${L(i)}) ${t}`)
const lines = (...t: string[]) => t.join('\n')
/** n different capital letters, in alphabetical order or shuffled. */
const letters = (rng: Rng, n: number, sorted = true) => {
  const out = shuffle(rng, [...'ABCDEFGHKLMNPQRSTUVXYZ']).slice(0, n)
  return sorted ? out.sort() : out
}
const C = (n: number, k: number) => {
  let r = 1
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i
  return n < k ? 0 : r
}
const AF = (v: boolean) => (v ? 'adevărată' : 'falsă')
const planes = (n: number) => (n === 1 ? '$1$ plan' : `$${n}$ ${n % 100 === 0 || n % 100 >= 20 ? 'de ' : ''}plane`)
const drepte = (n: number) => (n === 1 ? 'o dreaptă' : `$${n}$ ${n % 100 === 0 || n % 100 >= 20 ? 'de ' : ''}drepte`)

// ---------- coordinates, for the checks ----------

type V = [number, number, number]
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const zero = (v: V) => v.every((c) => Math.abs(c) < 1e-9)
const flat = (...p: V[]) => {
  // all the points in one plane
  for (let i = 1; i < p.length; i++) for (let j = i + 1; j < p.length; j++) {
    const n = cross(sub(p[i], p[0]), sub(p[j], p[0]))
    if (!zero(n)) return p.every((q) => Math.abs(dot(n, sub(q, p[0]))) < 1e-9)
  }
  return true
}
const near = (x: number, y: number) => Math.abs(x - y) < 1e-9
const inLine = (a: V, b: V, c: V) => zero(cross(sub(b, a), sub(c, a)))
type Rel = 'paralele' | 'concurente' | 'necoplanare'
const relation = (a: V, b: V, c: V, d: V): Rel => (!flat(a, b, c, d) ? 'necoplanare' : zero(cross(sub(b, a), sub(d, c))) ? 'paralele' : 'concurente')
const whole = (v: V): V => {
  const g = gcd(gcd(v[0], v[1]), v[2]) || 1
  const s = (v.find((c) => c !== 0) ?? 1) < 0 ? -g : g
  return [v[0] / s, v[1] / s, v[2] / s]
}
/** How many distinct lines the points determine. */
function countLines(p: V[]) {
  const found: V[][] = []
  for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) {
    if (!found.some(([a, b]) => inLine(a, b, p[i]) && inLine(a, b, p[j]))) found.push([p[i], p[j]])
  }
  return found.length
}
/** How many distinct planes the points determine (whole coordinates). */
function countPlanes(p: V[]) {
  const found = new Set<string>()
  for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) for (let k = j + 1; k < p.length; k++) {
    const n = whole(cross(sub(p[j], p[i]), sub(p[k], p[i])))
    if (!zero(n)) found.add(`${n} ${dot(n, p[i])}`)
  }
  return found.size
}
/** Points in general position: on the curve (t, t², t³) no three are collinear and no four coplanar. */
const general = (n: number): V[] => Array.from({ length: n }, (_, i) => [i + 1, (i + 1) ** 2, (i + 1) ** 3])
/** Scattered points, off the plane z = 0, with no accidental alignments. */
const scattered = (n: number): V[] => Array.from({ length: n }, (_, i) => [((i + 1) * 7919) % 1009, ((i + 1) ** 2 * 104729) % 997, (((i + 1) ** 3 * 1299709) % 983) + 1])
/** k points on a line that meets nothing else by accident. */
const onLine = (k: number): V[] => Array.from({ length: k }, (_, i) => [100 + 7 * i, -50 + 3 * i, 11 - 5 * i])

// ---------- figures ----------

/** A plane α drawn as a parallelogram, with points in it (y 65–95), above it or below it. */
function alphaFig(points: Record<string, Pt>, extra: Partial<Fig> = {}): Fig {
  const p: Record<string, Pt> = { q1: [8, 110], q2: [58, 55], q3: [208, 55], q4: [158, 110], ...points }
  const names = Object.keys(points)
  return {
    w: 216, h: 160, p,
    s: `q1-q2-q3-q4-q1${extra.s ? ` ${extra.s}` : ''}`,
    d: extra.d,
    // helper points (label '') get no dot
    dot: names.filter((n) => extra.l?.[n] !== '').join(' '),
    l: { q1: '', q2: '', q3: '', q4: '', ...Object.fromEntries(names.map((n) => [n, 'ne'])), ...extra.l },
    t: [{ at: [30, 104], s: 'α', italic: true, size: 14 }],
  }
}

// ---------- Exersare ----------

/** p. 99, ex. 1 (with figure) */
export function cmFoldedCard(rng: Rng): Made {
  const [A, B, C1, D, E, F] = letters(rng, 6, rng() < 0.5)
  const at: Record<string, V> = { [A]: [3, 0, 0], [B]: [3, 0, 5], [C1]: [0, 0, 5], [D]: [0, 0, 0], [E]: [0, 3, 5], [F]: [0, 3, 0] }
  const sides = [[A, B], [B, C1], [C1, D], [D, A], [C1, E], [E, F], [F, D]]
  const pairs = (r: Rel) => sides.flatMap((s, i) => sides.slice(i + 1).filter((t) => relation(at[s[0]], at[s[1]], at[t[0]], at[t[1]]) === r).map((t) => `$${s.join('')}$ și $${t.join('')}$`))
  const par = pairs('paralele'), skew = pairs('necoplanare')
  const good = pick(rng, [[A, C1, D, F], [B, C1, D, E], [A, B, E, D], [B, D, F, C1], [A, D, F, E], [A, B, C1, F]])
  const bad = shuffle(rng, [[A, B, C1, D], [C1, D, E, F], [A, B, E, F]]).slice(0, 2)
  const options = shuffle(rng, [good, ...bad])
  const fig: Fig = {
    w: 124, h: 182,
    p: { [A]: [20, 170], [B]: [10, 52], [C1]: [40, 12], [D]: [50, 130], [E]: [102, 10], [F]: [112, 128] },
    s: `${A}-${B}-${C1}-${D}-${A} ${C1}-${E}-${F}-${D}`,
    l: { [A]: 'sw', [B]: 'nw', [C1]: 'n', [D]: 's', [E]: 'ne', [F]: 'se' },
  }
  const list = (l: string[]) => l.join('; ')
  return {
    text: lines(`O foaie de carton dreptunghiulară este îndoită după o linie mijlocie a sa, obținându-se dreptunghiurile $${A}${B}${C1}${D}$ și $${D}${C1}${E}${F}$, aflate în plane diferite, ca în figură.`, ...items([
      'Scrieți toate perechile de drepte paralele formate de laturile acestor dreptunghiuri.',
      'Scrieți toate perechile de drepte necoplanare formate de laturile acestor dreptunghiuri.',
      `Care dintre grupele ${options.map((o) => `$\\{${o.join(', ')}\\}$`).join(', ')} este formată din puncte necoplanare?`,
    ])),
    solution: lines(...items([
      `$${A}${B} \\parallel ${C1}${D} \\parallel ${E}${F}$, $${B}${C1} \\parallel ${D}${A}$ și $${C1}${E} \\parallel ${F}${D}$; sunt $${par.length}$ perechi: ${list(par)}.`,
      `O latură dintr-un dreptunghi și una din celălalt sunt necoplanare dacă nu sunt nici paralele, nici concurente; sunt $${skew.length}$ perechi: ${list(skew)}.`,
      `$\\{${good.join(', ')}\\}$: trei dintre puncte sunt în planul unui dreptunghi, iar al patrulea nu aparține acelui plan.`,
    ])),
    fig,
    verify: () => par.length === 5 && skew.length === 6 && !flat(...good.map((n) => at[n])) && bad.every((b) => flat(...b.map((n) => at[n]))),
  }
}

/** p. 100, ex. 5 */
export function cmSquareTriangle(rng: Rng): Made {
  const [A, B, C1, D] = letters(rng, 4)
  const M = pick(rng, ['M', 'N', 'P', 'S', 'T', 'V'].filter((n) => ![A, B, C1, D].includes(n)))
  const at: Record<string, V> = { [A]: [0, 0, 0], [B]: [4, 0, 0], [C1]: [4, 4, 0], [D]: [0, 4, 0], [M]: [2, 1, 3] }
  const skew = [[A + M, B + C1], [B + M, A + D], [A + M, C1 + D], [B + M, C1 + D], [A + M, B + D], [B + M, A + C1]]
  const meet = [[A + M, A + D], [B + M, B + C1], [A + M, A + C1], [A + M, B + M], [B + M, B + D]]
  const para = [[A + B, C1 + D], [A + D, B + C1]]
  const [s1, s2] = shuffle(rng, skew)
  const chosen = shuffle(rng, [s1, pick(rng, meet), rng() < 0.5 ? pick(rng, para) : s2])
  const rel = ([u, w]: string[]) => relation(at[u[0]], at[u[1]], at[w[0]], at[w[1]])
  const why = ([u, w]: string[]) => {
    const r = rel([u, w])
    if (r === 'paralele') return `sunt paralele, fiind laturi opuse ale pătratului`
    if (r === 'concurente') return `sunt concurente, au punctul comun $${[...u].find((n) => w.includes(n))}$`
    const skewLine = u.includes(M) ? u : w, other = skewLine === u ? w : u
    return `sunt necoplanare: $${other}$ este în planul pătratului, iar $${skewLine}$ înțeapă acest plan în $${[...skewLine].find((n) => n !== M)}$, care nu aparține dreptei $${other}$`
  }
  return {
    text: lines(`Pătratul $${A}${B}${C1}${D}$ și triunghiul $${A}${M}${B}$ se află în plane diferite. Stabiliți dacă următoarele drepte sunt paralele, concurente sau necoplanare:`, ...items(chosen.map(([u, w]) => `$${u}$ și $${w}$;`))),
    solution: lines(...items(chosen.map((p) => `$${p[0]}$ și $${p[1]}$ ${why(p)}.`))),
    noFig: true,
    verify: () => chosen.every((p) => why(p).startsWith(`sunt ${rel(p)}`)),
  }
}

/** p. 100, ex. 6 */
export function cmTrueFalse(rng: Rng): Made {
  const [A, B, C1] = letters(rng, 3)
  const [d, g] = shuffle(rng, ['a', 'b', 'd', 'g', 'h']).slice(0, 2)
  const pool: [string, boolean, string][] = [
    [`Oricare ar fi punctele distincte $${A}$ și $${B}$, ele sunt coliniare.`, true, 'prin două puncte trece o dreaptă'],
    [`Pentru orice dreaptă $${d}$ există două plane distincte $\\alpha$ și $\\beta$ astfel încât $${d} \\subset \\alpha$ și $${d} \\subset \\beta$.`, true, `alegem două puncte exterioare lui $${d}$, necoplanare cu ea`],
    [`Oricare ar fi trei puncte distincte $${A}$, $${B}$, $${C1}$, ele sunt coplanare.`, true, 'există mereu un plan care le conține'],
    [`Dacă punctele $${A}$, $${B}$, $${C1}$ sunt coplanare, atunci ele sunt coliniare.`, false, 'vârfurile unui triunghi sunt coplanare, dar necoliniare'],
    [`Dacă punctele $${A}$, $${B}$, $${C1}$ sunt coliniare, atunci ele sunt coplanare.`, true, 'orice plan care conține dreapta lor conține toate cele trei puncte'],
    [`Prin trei puncte distincte trece întotdeauna un singur plan.`, false, 'dacă punctele sunt coliniare, trec o infinitate de plane'],
    [`Orice patru puncte distincte sunt coplanare.`, false, 'vârfurile unui tetraedru nu sunt coplanare'],
    [`Dacă dreptele $${d}$ și $${g}$ nu au puncte comune, atunci ele sunt paralele.`, false, 'ele pot fi necoplanare'],
    [`Două drepte concurente determină un singur plan.`, true, 'punctul comun și câte un alt punct de pe fiecare sunt necoliniare'],
    [`Dacă două plane distincte au un punct comun, atunci au o dreaptă comună.`, true, 'planele distincte care se ating într-un punct sunt secante'],
    [`Dacă punctele distincte $${A}$ și $${B}$ aparțin planului $\\alpha$, atunci dreapta $${A}${B}$ este inclusă în $\\alpha$.`, true, 'este o proprietate fundamentală a planului'],
    [`Două drepte distincte din spațiu fără puncte comune determină întotdeauna un plan.`, false, 'dreptele necoplanare nu au puncte comune și nu determină un plan'],
  ]
  const chosen = shuffle(rng, pool).slice(0, 4)
  if (chosen.every((c) => c[1])) chosen[int(rng, 0, 3)] = pick(rng, pool.filter((c) => !c[1]))
  return {
    text: lines('Stabiliți care dintre următoarele propoziții sunt adevărate:', ...items(chosen.map((c) => c[0]))),
    solution: lines(...items(chosen.map((c) => `${c[1] ? 'Adevărată' : 'Falsă'}: ${c[2]}.`))),
    noFig: true,
    verify: () => chosen.every(([s, v]) => pool.find((p) => p[0] === s)![1] === v) && new Set(chosen.map((c) => c[0])).size === 4,
  }
}

/** p. 100, ex. 7 */
export function cmLinesCount(rng: Rng): Made {
  const n = int(rng, 4, 12), k = int(rng, 3, n - 1)
  const [A, B] = letters(rng, 2)
  const P = `${A}_1, ${A}_2, \\ldots, ${A}_{${n}}`
  const gen = n - k
  const total = C(n, 2) - C(k, 2) + 1
  return {
    text: lines(`Se consideră $${n}$ puncte distincte $${P}$. Prin câte drepte diferite pot fi unite, două câte două, dacă:`, ...items([
      'oricare trei dintre ele sunt necoliniare;',
      'toate sunt coliniare;',
      `exact $${k}$ dintre ele sunt pe o dreaptă $${B.toLowerCase()}$ și nu există alte trei puncte coliniare.`,
    ])),
    solution: lines(...items([
      `Fiecare pereche dă altă dreaptă: $\\dfrac{${n} \\cdot ${n - 1}}{2} = ${C(n, 2)}$${de(C(n, 2)).endsWith(' de') ? ' de' : ''} drepte.`,
      'Toate perechile dau aceeași dreaptă: o singură dreaptă.',
      `Cele $${C(k, 2)}$${de(C(k, 2)).endsWith(' de') ? ' de' : ''} perechi de pe dreapta $${B.toLowerCase()}$ dau o singură dreaptă: $${C(n, 2)} - ${C(k, 2)} + 1 = ${total}$${de(total).endsWith(' de') ? ' de' : ''} drepte.`,
    ])),
    noFig: true,
    verify: () => countLines(general(n)) === C(n, 2) && countLines(onLine(n)) === 1 && countLines([...onLine(k), ...general(gen)]) === total,
  }
}

/** p. 100, ex. 8 (with figure) */
export function cmReadFigure(rng: Rng): Made {
  const [A, B, M, C1, D] = letters(rng, 5, false)
  const inside = [A, B, M]
  const at: Record<string, V> = { [A]: [0, 0, 0], [B]: [3, 1, 0], [M]: [5, 4, 0], [C1]: [2, 1, -3], [D]: [1, 3, 4] }
  const two = () => shuffle(rng, [A, B, M, C1, D]).slice(0, 2).sort()
  const three = () => shuffle(rng, [A, B, M, C1, D]).slice(0, 3).sort()
  interface S { tex: string; v: () => boolean; why: string }
  const point = (): S => {
    const X = pick(rng, [A, B, M, C1, D]), neg = rng() < 0.5, isIn = inside.includes(X)
    return { tex: `${X} ${neg ? '\\notin' : '\\in'} \\alpha`, v: () => (at[X][2] === 0) !== neg, why: `punctul $${X}$ ${isIn ? 'este' : 'nu este'} în planul $\\alpha$` }
  }
  const segment = (): S => {
    const [X, Y] = two(), neg = rng() < 0.3, isIn = inside.includes(X) && inside.includes(Y)
    return { tex: `${X}${Y} ${neg ? '\\not\\subset' : '\\subset'} \\alpha`, v: () => (at[X][2] === 0 && at[Y][2] === 0) !== neg, why: isIn ? `$${X}, ${Y} \\in \\alpha$, deci dreapta $${X}${Y}$ este inclusă în $\\alpha$` : `dreapta $${X}${Y}$ are un punct în afara lui $\\alpha$` }
  }
  const coll = (): S => {
    const t = three()
    return { tex: `${t.join(', ')} \\text{ sunt coliniare}`, v: () => inLine(at[t[0]], at[t[1]], at[t[2]]), why: 'cele trei puncte nu sunt pe aceeași dreaptă' }
  }
  const copl = (): S => {
    const t = three()
    return { tex: `${t.join(', ')} \\text{ sunt coplanare}`, v: () => flat(...t.map((n) => at[n])), why: 'orice trei puncte sunt coplanare' }
  }
  const chosen = shuffle(rng, [point(), point(), segment(), segment(), coll(), copl()])
    .filter((s, i, a) => a.findIndex((x) => x.tex === s.tex) === i)
  const above: Pt = [128, 28], below: Pt = [112, 138]
  return {
    text: lines(`În figură, punctele $${inside.slice().sort().join('$, $')}$ aparțin planului $\\alpha$, iar $${D}$ este deasupra și $${C1}$ dedesubtul lui. Oricare trei dintre punctele desenate sunt necoliniare. Stabiliți care dintre următoarele propoziții sunt adevărate:`, ...items(chosen.map((s) => `$${s.tex}$;`))),
    solution: lines(...items(chosen.map((s) => `Propoziția este ${AF(s.v())}: ${s.why}.`))),
    fig: alphaFig({ [A]: [65, 76], [B]: [98, 96], [M]: [170, 68], [D]: above, [C1]: below }),
    verify: () => chosen.length >= 3 && inside.every((n) => at[n][2] === 0) && at[C1][2] < 0 && at[D][2] > 0 && !inLine(at[A], at[B], at[M]) && !flat(at[A], at[B], at[M], at[C1]) && !flat(at[A], at[B], at[M], at[D]),
  }
}

/** p. 100, ex. 9 (with figure) */
export function cmPierce(rng: Rng): Made {
  const [A, B, C1, M] = letters(rng, 4, false)
  const at: Record<string, V> = { [M]: [3, 0, 0], [A]: [2, 0, 2], [B]: [1, 0, 4], [C1]: [0, 2, 0] }
  const [first, second] = rng() < 0.5 ? [A, B] : [B, A]
  const Q = pick(rng, [`${M}${second}${C1}`, `${M}${first}${C1}`])
  return {
    text: lines(`În figură, punctele $${A}$ și $${B}$ sunt exterioare planului $\\alpha$, $${C1} \\in \\alpha$ și $${first}${second} \\cap \\alpha = \\{${M}\\}$, iar $${C1}$ nu aparține dreptei $${A}${B}$.`, ...items([
      `Câte plane distincte determină punctele $${A}$, $${B}$, $${C1}$, $${M}$?`,
      `Arătați că $(${A}${B}${C1}) = (${Q})$.`,
      `Determinați $(${A}${B}${C1}) \\cap \\alpha$.`,
    ])),
    solution: lines(...items([
      `$${A}$, $${B}$, $${M}$ sunt coliniare, iar $${C1}$ este în afara dreptei lor: un singur plan.`,
      `$${M} \\in ${A}${B}$ și $${A}${B} \\subset (${A}${B}${C1})$, deci $${M} \\in (${A}${B}${C1})$; cele trei puncte necoliniare din $(${Q})$ sunt în $(${A}${B}${C1})$, deci planele coincid.`,
      `$${C1}$ și $${M}$ sunt în ambele plane, deci $(${A}${B}${C1}) \\cap \\alpha = ${C1}${M}$.`,
    ])),
    fig: alphaFig(
      { [B]: [112, 18], [A]: [124, 42], [M]: [144, 82], [C1]: [80, 90], u: [104, 2], r: [176, 146], k: [158, 110] },
      { s: `u-${M} k-r`, d: `${M}-k`, l: { u: '', r: '', k: '', [B]: 'e', [A]: 'e', [M]: 'e', [C1]: 'n' } },
    ),
    verify: () => countPlanes([at[A], at[B], at[C1], at[M]]) === 1 && inLine(at[A], at[B], at[M]) && [...Q].every((n) => flat(at[A], at[B], at[C1], at[n])) && at[M][2] === 0 && at[C1][2] === 0,
  }
}

/** p. 100, ex. 10 a), b) */
export function cmPlanesCount(rng: Rng): Made {
  const n = int(rng, 5, 10), k = int(rng, 4, n - 1)
  const [A] = letters(rng, 1)
  const total = C(n, 3) - C(k, 3) + 1
  const special: V[] = Array.from({ length: k }, (_, i) => [i + 1, (i + 1) ** 2, 0])
  const rest = scattered(n - k)
  return {
    text: lines(`Se consideră punctele $${A}_1, ${A}_2, \\ldots, ${A}_{${n}}$, oricare trei necoliniare. Câte plane diferite sunt determinate de câte trei dintre ele, dacă:`, ...items([
      'oricare patru dintre puncte sunt necoplanare;',
      `exact $${k}$ dintre puncte sunt coplanare (și nu există alte patru puncte coplanare)?`,
    ])),
    solution: lines(...items([
      `Fiecare grupă de trei puncte dă alt plan: $\\dfrac{${n} \\cdot ${n - 1} \\cdot ${n - 2}}{6} = ${C(n, 3)}$, adică ${planes(C(n, 3))}.`,
      `Cele $${C(k, 3)}$${de(C(k, 3)).endsWith(' de') ? ' de' : ''} grupe din cele $${k}$ puncte coplanare dau un singur plan: $${C(n, 3)} - ${C(k, 3)} + 1 = ${total}$, adică ${planes(total)}.`,
    ])),
    noFig: true,
    verify: () => countPlanes(general(n)) === C(n, 3) && countPlanes([...special, ...rest]) === total,
  }
}

/** p. 100, ex. 11; p. 101, ex. 12 */
export function cmThroughPoints(rng: Rng): Made {
  const [A, B, C1] = letters(rng, 3)
  const d = pick(rng, ['d', 'g', 'h', 'a'])
  const many = 'o infinitate'
  const pool: [string, string, string][] = [
    [`Câte drepte distincte conțin punctul $${A}$?`, many, 'prin fiecare alt punct din spațiu se obține o dreaptă'],
    [`Câte plane distincte conțin punctul $${A}$?`, many, 'oricare două alte puncte, necoliniare cu el, dau un plan'],
    [`Câte drepte conțin punctele distincte $${A}$ și $${B}$?`, 'una singură', 'prin două puncte distincte trece o singură dreaptă'],
    [`Câte plane distincte conțin punctele distincte $${A}$ și $${B}$?`, many, `toate planele care trec prin dreapta $${A}${B}$`],
    [`Câte plane conțin punctele distincte și coliniare $${A}$, $${B}$, $${C1}$?`, many, 'toate planele care conțin dreapta lor'],
    [`Câte plane conțin punctele necoliniare $${A}$, $${B}$, $${C1}$?`, 'unul singur', 'trei puncte necoliniare determină un plan'],
    [`Câte plane conțin o dreaptă $${d}$ și un punct $${A} \\notin ${d}$?`, 'unul singur', 'o dreaptă și un punct exterior determină un plan'],
    [`Câte plane conțin două drepte paralele distincte?`, 'unul singur', 'două drepte paralele determină un plan'],
    [`Câte plane conțin două drepte necoplanare?`, 'niciunul', 'prin definiție, nu există un plan care să le conțină'],
    [`Câte plane conțin o dreaptă $${d}$?`, many, 'planul se poate roti în jurul dreptei'],
    [`Câte paralele la dreapta $${d}$ trec prin punctul $${A} \\notin ${d}$?`, 'una singură', 'în spațiu paralela printr-un punct exterior este unică'],
  ]
  const chosen = shuffle(rng, pool).slice(0, 3)
  return {
    text: lines('Răspundeți la întrebări:', ...items(chosen.map((c) => c[0]))),
    solution: lines(...items(chosen.map((c) => `${c[1][0].toUpperCase()}${c[1].slice(1)}: ${c[2]}.`))),
    noFig: true,
    verify: () => new Set(chosen.map((c) => c[0])).size === 3 && chosen.every((c) => pool.find((p) => p[0] === c[0])![1] === c[1]),
  }
}

// ---------- Consolidare ----------

/** p. 101, ex. 13 */
export function cmFourPoints(rng: Rng): Made {
  const P = letters(rng, 4)
  const at: Record<string, V> = { [P[0]]: [0, 0, 0], [P[1]]: [4, 0, 0], [P[2]]: [0, 4, 0], [P[3]]: [0, 0, 4] }
  const X = pick(rng, P)
  const faces = [3, 2, 1, 0].map((i) => P.filter((_, j) => j !== i))
  const through = shuffle(rng, faces.filter((f) => f.includes(X)))
  const name = (f: string[]) => `(${f.join('')})`
  const common = (f: string[], g: string[]) => f.filter((n) => g.includes(n)).join('')
  const e1 = common(through[0], through[1]), e2 = common(through[0], through[2])
  return {
    text: lines(`Fie punctele necoplanare $${P.join('$, $')}$.`, ...items([
      'Numiți toate planele diferite determinate de câte trei dintre cele patru puncte.',
      `Arătați că intersecția planelor $${through.map(name).join('$, $')}$ este punctul $${X}$.`,
    ])),
    solution: lines(...items([
      `$${faces.map(name).join('$, $')}$: sunt $4$ plane.`,
      `$${name(through[0])} \\cap ${name(through[1])} = ${e1}$ și $${name(through[0])} \\cap ${name(through[2])} = ${e2}$, deci intersecția celor trei plane este $${e1} \\cap ${e2} = \\{${X}\\}$.`,
    ])),
    noFig: true,
    verify: () => {
      // the only vertex in all three planes is X, and their normals are independent
      const n = through.map((f) => cross(sub(at[f[1]], at[f[0]]), sub(at[f[2]], at[f[0]])))
      return P.filter((q) => through.every((f) => flat(...f.map((m) => at[m]), at[q]))).join('') === X && Math.abs(dot(n[0], cross(n[1], n[2]))) > 0
    },
  }
}

/** p. 101, ex. 14 */
export function cmCoplanarLines(rng: Rng): Made {
  const [A, B, C1, D] = letters(rng, 4)
  const lines4 = [[A + C1, B + D], [A + B, C1 + D], [A + D, B + C1]]
  const [p, q, r] = shuffle(rng, lines4)
  // points in every kind of position, to look for a counterexample
  const box: V[] = [[0, 0, 0], [2, 0, 0], [0, 2, 0], [2, 2, 0], [0, 0, 2], [1, 1, 0], [3, 1, 0], [1, 2, 0], [2, 1, 2]]
  const copl = (at: Record<string, V>, [u, w]: string[]) => flat(at[u[0]], at[u[1]], at[w[0]], at[w[1]])
  const conc = (at: Record<string, V>, [u, w]: string[]) => relation(at[u[0]], at[u[1]], at[w[0]], at[w[1]]) === 'concurente'
  const paral = (at: Record<string, V>, [u, w]: string[]) => relation(at[u[0]], at[u[1]], at[w[0]], at[w[1]]) === 'paralele'
  const say = (x: string[], what: string) => `dreptele $${x[0]}$ și $${x[1]}$ sunt ${what}`
  const all = `dacă dreptele $${p[0]}$ și $${p[1]}$ sunt coplanare, atunci $${A}$, $${B}$, $${C1}$, $${D}$ sunt în același plan, deci și $${q[0]}$, $${q[1]}$`
  type T = (at: Record<string, V>) => boolean
  const pool: { s: string; v: boolean; why: string; from: T; to: T }[] = [
    { s: `Dacă ${say(p, 'coplanare')}, atunci și ${say(q, 'coplanare')}.`, v: true, why: all, from: (a) => copl(a, p), to: (a) => copl(a, q) },
    { s: `Dacă ${say(p, 'necoplanare')}, atunci și ${say(r, 'necoplanare')}.`, v: true, why: `dacă dreptele $${r[0]}$ și $${r[1]}$ ar fi coplanare, atunci toate cele patru puncte ar fi coplanare, deci și $${p[0]}$, $${p[1]}$, contradicție`, from: (a) => !copl(a, p), to: (a) => !copl(a, r) },
    { s: `Dacă ${say(q, 'necoplanare')}, atunci punctele $${A}$, $${B}$, $${C1}$, $${D}$ sunt necoplanare.`, v: true, why: 'în patru puncte coplanare orice două drepte sunt coplanare', from: (a) => !copl(a, q), to: (a) => !flat(a[A], a[B], a[C1], a[D]) },
    { s: `Dacă ${say(p, 'concurente')}, atunci ${say(q, 'paralele')}.`, v: false, why: `punctele pot fi alese în același plan astfel încât ipoteza să fie adevărată, dar dreptele $${q[0]}$ și $${q[1]}$ să nu fie paralele`, from: (a) => conc(a, p), to: (a) => paral(a, q) },
    { s: `Dacă ${say(p, 'coplanare')}, atunci ${say(q, 'concurente')}.`, v: false, why: `dreptele $${q[0]}$ și $${q[1]}$ pot fi și paralele`, from: (a) => copl(a, p), to: (a) => conc(a, q) },
  ]
  const [one, two] = shuffle(rng, pool).slice(0, 2)
  const holds = (c: { from: T; to: T }) => {
    for (const a of box) for (const b of box) for (const cc of box) for (const d of box) {
      if (new Set([a, b, cc, d]).size < 4) continue
      const at: Record<string, V> = { [A]: a, [B]: b, [C1]: cc, [D]: d }
      if ([[a, b, cc], [a, b, d], [a, cc, d], [b, cc, d]].some(([x, y, z]) => inLine(x, y, z))) continue
      if (c.from(at) && !c.to(at)) return false
    }
    return true
  }
  return {
    text: lines(`Fie punctele distincte $${A}$, $${B}$, $${C1}$, $${D}$, oricare trei necoliniare. Stabiliți valoarea de adevăr a propozițiilor:`, ...items([one.s, two.s])),
    solution: lines(...items([one, two].map((c) => `Propoziția este ${AF(c.v)}: ${c.why}.`))),
    noFig: true,
    verify: () => holds(one) === one.v && holds(two) === two.v,
  }
}

/** p. 101, ex. 15, 16 */
export function cmMinMaxPlanes(rng: Rng): Made {
  const n = int(rng, 4, 12)
  const [A] = letters(rng, 1)
  return {
    text: lines(`Fie punctele distincte $${A}_1, ${A}_2, \\ldots, ${A}_{${n}}$, care nu sunt toate coliniare. Aflați numărul minim și numărul maxim de plane diferite determinate de câte trei dintre ele.`),
    solution: lines(
      'Numărul minim este $1$: toate punctele sunt în același plan.',
      `Numărul maxim se obține când oricare patru puncte sunt necoplanare: $\\dfrac{${n} \\cdot ${n - 1} \\cdot ${n - 2}}{6} = ${C(n, 3)}$, adică ${planes(C(n, 3))}.`,
    ),
    noFig: true,
    verify: () => countPlanes(Array.from({ length: n }, (_, i) => [i, i * i, 0] as V)) === 1 && countPlanes(general(n)) === C(n, 3),
  }
}

/** p. 101, ex. 17 */
export function cmPlaneAndApex(rng: Rng): Made {
  const k = int(rng, 4, 9)
  const P = letters(rng, k + 1, false)
  const S = P.pop()!
  const names = P.sort().join('$, $')
  const lmax = C(k + 1, 2), pmax = C(k, 2) + 1
  const spread: V[] = Array.from({ length: k }, (_, i) => [i + 1, (i + 1) ** 2, 0])
  const straight: V[] = Array.from({ length: k }, (_, i) => [i, 2 * i, 0])
  const apex: V = [0, 1, 7]
  return {
    text: lines(`Punctele distincte $${names}$ aparțin planului $\\alpha$, iar $${S} \\notin \\alpha$.`, ...items([
      `Aflați numărul minim și numărul maxim de drepte determinate de toate cele $${k + 1}$ puncte.`,
      `Aflați numărul minim și numărul maxim de plane determinate de câte trei dintre aceste puncte.`,
    ])),
    solution: lines(...items([
      `Minim: cele $${k}$ puncte din $\\alpha$ sunt coliniare, deci avem o dreaptă prin ele și $${k}$ drepte prin $${S}$, adică ${drepte(k + 1)}. Maxim: oricare trei puncte necoliniare, $\\dfrac{${k + 1} \\cdot ${k}}{2} = ${lmax}$, adică ${drepte(lmax)}.`,
      `Minim: punctele din $\\alpha$ sunt coliniare, deci există un singur plan. Maxim: oricare trei puncte din $\\alpha$ necoliniare; avem $\\alpha$ și câte un plan cu $${S}$ pentru fiecare pereche: $1 + ${C(k, 2)} = ${pmax}$, adică ${planes(pmax)}.`,
    ])),
    noFig: true,
    verify: () => countLines([...straight, apex]) === k + 1 && countLines([...spread, apex]) === lmax && countPlanes([...straight, apex]) === 1 && countPlanes([...spread, apex]) === pmax,
  }
}

/** p. 101, ex. 19 */
export function cmPencil(rng: Rng): Made {
  const [O, P] = letters(rng, 2, false)
  const [d, g, h] = shuffle(rng, ['a', 'b', 'c', 'd', 'g', 'h', 'm', 'n']).slice(0, 3).sort()
  const o: V = [0, 0, 0], p: V = [1, 1, 1], dirs: V[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
  const x = pick(rng, [g, h])
  return {
    text: lines(`Dreptele $${d}$, $${g}$, $${h}$ trec prin punctul $${O}$ și nu sunt coplanare, iar punctul $${P}$ nu aparține niciuneia dintre ele și nici planelor determinate de câte două dintre drepte.`, ...items([
      `Care este dreapta comună planelor $(${P}, ${d})$, $(${P}, ${g})$ și $(${P}, ${h})$?`,
      `Câte plane determină dreptele $${d}$, $${g}$, $${h}$ luate două câte două?`,
      `Determinați $(${d}, ${x}) \\cap (${P}, ${x})$.`,
    ])),
    solution: lines(...items([
      `Fiecare dintre cele trei plane conține punctele $${O}$ și $${P}$, deci dreapta comună este $${O}${P}$.`,
      `$(${d}, ${g})$, $(${d}, ${h})$, $(${g}, ${h})$: sunt $3$ plane.`,
      `Ambele plane conțin dreapta $${x}$ și sunt distincte, deci intersecția este dreapta $${x}$.`,
    ])),
    noFig: true,
    verify: () => dirs.every((u) => !inLine(o, u, p)) && countPlanes([o, ...dirs]) === 4 && !flat(o, ...dirs) && !flat(o, dirs[0], dirs[1], p),
  }
}

/** p. 101, ex. 20 (with figure) */
export function cmFillIn(rng: Rng): Made {
  const [A, B, C1] = letters(rng, 3)
  const S = pick(rng, ['V', 'S', 'M', 'P', 'T'].filter((n) => ![A, B, C1].includes(n)))
  const at: Record<string, V> = { [A]: [0, 0, 0], [B]: [3, 1, 0], [C1]: [1, 4, 0], [S]: [1, 1, 5] }
  const alpha = '\\alpha'
  const both = (x: string, y: string) => `punctele $${x}$ și $${y}$ sunt în ambele mulțimi`
  const items9: [string, string, string[], string][] = [
    [`(${S}${A}${B}) \\cap (${C1}${B}${S})`, `${S}${B}`, [S, B], both(S, B)],
    [`(${S}${B}${C1}) \\cap ${alpha}`, `${B}${C1}`, [B, C1], both(B, C1)],
    [`${S}${B} \\cap ${alpha}`, `\\{${B}\\}`, [B], `$${S} \\notin \\alpha$, deci singurul punct comun este $${B}$`],
    [`${A}${C1} \\cap ${alpha}`, `${A}${C1}`, [A, C1], `$${A}, ${C1} \\in \\alpha$, deci toată dreapta este în plan`],
    [`(${S}${A}${B}) \\cap ${alpha}`, `${A}${B}`, [A, B], both(A, B)],
    [`(${B}${A}${C1}) \\cap ${alpha}`, alpha, [A, B, C1], `trei puncte necoliniare din $\\alpha$ determină chiar planul $\\alpha$`],
    [`(${B}${A}${C1}) \\cup ${A}${B}`, alpha, [A, B, C1], `$${A}${B} \\subset (${B}${A}${C1})$, iar acesta este planul $\\alpha$`],
    [`${A}${S} \\cap ${alpha}`, `\\{${A}\\}`, [A], `$${S} \\notin \\alpha$, deci singurul punct comun este $${A}$`],
    [`(${S}${A}${C1}) \\cap (${C1}${B}${A})`, `${A}${C1}`, [A, C1], both(A, C1)],
  ]
  const chosen = shuffle(rng, items9).slice(0, 5)
  return {
    text: lines(`În figură, punctele $${A}$, $${B}$, $${C1}$ (necoliniare) sunt în planul $\\alpha$, iar $${S}$ este exterior planului. Completați:`, ...items(chosen.map((c) => `$${c[0]} = \\ldots$`))),
    solution: lines(...items(chosen.map((c) => `$${c[0]} = ${c[1]}$: ${c[3]}.`))),
    fig: alphaFig({ [A]: [78, 96], [B]: [96, 72], [C1]: [152, 82], [S]: [118, 20] }),
    verify: () => !flat(at[A], at[B], at[C1], at[S]) && chosen.every(([q, , pts]) => {
      // the points of the figure that lie in the answer are those with the stated names
      const sets = [...q.matchAll(/\(([A-Z]{3})\)|([A-Z]{2})|(\\alpha)/g)].map((m) => (m[3] ? [A, B, C1] : [...(m[1] ?? m[2])]))
      const inside = (x: string, s: string[]) => (s.length === 2 ? inLine(at[s[0]], at[s[1]], at[x]) : flat(...s.map((n) => at[n]), at[x]))
      const found = [A, B, C1, S].filter((x) => (q.includes('\\cup') ? inside(x, sets[0]) : sets.every((s) => inside(x, s))))
      return found.slice().sort().join('') === pts.slice().sort().join('')
    }),
  }
}

/** p. 101, ex. 22 */
export function cmNameLines(rng: Rng): Made {
  const P = letters(rng, 4)
  const at: Record<string, V> = { [P[0]]: [0, 0, 0], [P[1]]: [4, 0, 0], [P[2]]: [0, 4, 0], [P[3]]: [0, 0, 4] }
  const X = pick(rng, P)
  const [E, F] = shuffle(rng, P).slice(0, 2).sort()
  const Y = pick(rng, P)
  const others = (l: string[]) => P.filter((n) => !l.includes(n))
  const through = others([X]).map((n) => [X, n].sort().join(''))
  const [G, H] = others([E, F])
  const face = shuffle(rng, P).slice(0, 3).sort()
  const planesY = [0, 1, 2, 3].map((i) => P.filter((_, j) => j !== i)).filter((f) => f.includes(Y)).map((f) => `(${f.join('')})`)
  return {
    text: lines(`Se dau punctele necoplanare $${P.join('$, $')}$.`, ...items([
      `Scrieți trei drepte determinate de câte două dintre aceste puncte, care conțin punctul $${X}$.`,
      `Scrieți trei drepte coplanare situate în planul $(${face.join('')})$.`,
      `Scrieți planele determinate de aceste puncte a căror intersecție este dreapta $${E}${F}$.`,
      `Scrieți trei plane a căror intersecție este punctul $${Y}$.`,
    ])),
    solution: lines(...items([
      `$${through.join('$, $')}$ (ele sunt coplanare două câte două, dar nu toate trei).`,
      `$${face[0]}${face[1]}$, $${face[0]}${face[2]}$, $${face[1]}${face[2]}$.`,
      `$(${[E, F, G].sort().join('')})$ și $(${[E, F, H].sort().join('')})$.`,
      `$${planesY.join('$, $')}$.`,
    ])),
    noFig: true,
    verify: () => !flat(...P.map((n) => at[n])) && through.every((s) => s.includes(X)) && !flat(at[X], ...others([X]).map((n) => at[n])) && planesY.length === 3 && planesY.every((s) => s.includes(Y)) && G !== H,
  }
}

/** p. 102, ex. 23 */
export function cmSubsets(rng: Rng): Made {
  const n = int(rng, 4, 9), k = pick(rng, [2, 3, 4].filter((v) => v < n))
  const P = letters(rng, n)
  const set = `\\{${P.join(', ')}\\}`
  const count = C(n, k)
  const [A, B, C1, D] = shuffle(rng, P).slice(0, 4)
  const subsets = (rest: number[], need: number, start: number): number => (need === 0 ? 1 : rest.slice(start).reduce((s, _, i) => s + subsets(rest, need - 1, start + i + 1), 0))
  return {
    text: lines(`Fie mulțimea de puncte $\\mathcal{M} = ${set}$.`, ...items([
      `Determinați numărul submulțimilor lui $\\mathcal{M}$ care au câte $${k}$ puncte.`,
      `Arătați că, dacă punctele din $\\{${[A, B, C1].join(', ')}\\}$ și din $\\{${[A, B, D].join(', ')}\\}$ sunt coliniare, atunci $${A}$, $${B}$, $${C1}$, $${D}$ sunt coliniare.`,
    ])),
    solution: lines(...items([
      `$${count}$${de(count).endsWith(' de') ? ' de' : ''} submulțimi.`,
      `$${C1} \\in ${A}${B}$ și $${D} \\in ${A}${B}$, deoarece dreapta determinată de $${A}$ și $${B}$ este unică; deci toate cele patru puncte sunt pe dreapta $${A}${B}$.`,
    ])),
    noFig: true,
    verify: () => subsets(Array.from({ length: n }, (_, i) => i), k, 0) === count,
  }
}

/** p. 102, ex. 24, 25 */
export function cmAllOrTwo(rng: Rng): Made {
  const [A, B, C1, D, E] = letters(rng, 5)
  const M = `\\{${[A, B, C1, D, E].join(', ')}\\}`
  // counterexamples: two lines through a point; three points on a line and two points outside its plane
  const cross2: V[] = [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [0, 2, 0]]
  const lineAndTwo: V[] = [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [0, 0, 1]]
  const pool = [
    { s: `Dacă orice submulțime cu trei elemente a lui $\\mathcal{M}$ este formată din puncte coliniare, atunci toate cele cinci puncte sunt coliniare.`, v: true, why: `toate punctele sunt pe dreapta $${A}${B}$` },
    { s: `Dacă două submulțimi cu trei elemente ale lui $\\mathcal{M}$ sunt formate din puncte coliniare, atunci cele cinci puncte sunt coliniare.`, v: false, why: `contraexemplu: $${A}$, $${B}$, $${C1}$ pe o dreaptă și $${A}$, $${D}$, $${E}$ pe altă dreaptă` },
    { s: `Dacă orice submulțime cu patru elemente a lui $\\mathcal{M}$ este formată din puncte coplanare, atunci toate cele cinci puncte sunt coplanare.`, v: true, why: 'dacă toate sunt coliniare este evident; altfel trei puncte necoliniare dau un plan care conține, pe rând, fiecare alt punct' },
    { s: `Dacă două submulțimi cu patru elemente ale lui $\\mathcal{M}$ sunt formate din puncte coplanare, atunci cele cinci puncte sunt coplanare.`, v: false, why: `contraexemplu: $${A}$, $${B}$, $${C1}$ coliniare, iar $${D}$ și $${E}$ astfel încât $${A}$, $${B}$, $${D}$, $${E}$ sunt necoplanare` },
  ]
  const chosen = shuffle(rng, pool).slice(0, 2)
  return {
    text: lines(`Se consideră mulțimea de puncte $\\mathcal{M} = ${M}$. Stabiliți dacă sunt adevărate propozițiile și justificați:`, ...items(chosen.map((c) => c.s))),
    solution: lines(...items(chosen.map((c) => `Propoziția este ${AF(c.v)}: ${c.why}.`))),
    noFig: true,
    verify: () => chosen.every((c) => {
      const i = pool.indexOf(pool.find((p) => p.s === c.s)!)
      if (i === 1) return !c.v && inLine(cross2[0], cross2[1], cross2[2]) && inLine(cross2[0], cross2[3], cross2[4]) && !inLine(cross2[0], cross2[1], cross2[3])
      if (i === 3) return !c.v && [3, 4].every((j) => flat(...lineAndTwo.slice(0, 3), lineAndTwo[j])) && !flat(...lineAndTwo)
      return c.v
    }),
  }
}

/** p. 102, ex. 26 */
export function cmEqualSides(rng: Rng): Made {
  const [A, B, C1, D] = letters(rng, 4)
  const [a, b, c] = rightTriangle(rng, 65)
  return {
    text: lines(`Punctele necoplanare $${A}$, $${B}$, $${C1}$, $${D}$ sunt astfel încât $${D}${A} = ${D}${C1} = ${a}$ cm, $${D}${B} = ${b}$ cm și $\\sphericalangle ${A}${D}${B} = \\sphericalangle ${B}${D}${C1} = 90^\\circ$. Arătați că $${A}${B} = ${C1}${B}$ și calculați lungimea lor.`),
    solution: lines(
      `$\\triangle ${A}${D}${B} \\equiv \\triangle ${C1}${D}${B}$ (cazul L.U.L.: $${D}${A} = ${D}${C1}$, latura $${D}${B}$ comună, unghiuri egale), deci $${A}${B} = ${C1}${B}$.`,
      `În $\\triangle ${A}${D}${B}$, dreptunghic în $${D}$: $${A}${B} = \\sqrt{${a}^2 + ${b}^2} = ${c}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const d: V = [0, 0, 0], u: V = [a, 0, 0], w: V = [0, a, 0], v: V = [0, 0, b]
      return !flat(d, u, v, w) && near(Math.hypot(...sub(u, v)), c) && near(Math.hypot(...sub(w, v)), c)
    },
  }
}

/** p. 102, ex. 27 */
export function cmOppositeSides(rng: Rng): Made {
  const [A, B, C1, D] = letters(rng, 4)
  const [a, b, c] = rightTriangle(rng, 65)
  return {
    text: lines(`Punctele necoplanare $${A}$, $${B}$, $${C1}$, $${D}$ sunt astfel încât $${A}${D} = ${B}${C1} = ${a}$ cm, $${B}${D} = ${b}$ cm și $\\sphericalangle ${A}${D}${B} = \\sphericalangle ${C1}${B}${D} = 90^\\circ$. Arătați că $${A}${B} = ${C1}${D}$ și calculați lungimea lor.`),
    solution: lines(
      `$\\triangle ${A}${D}${B} \\equiv \\triangle ${C1}${B}${D}$ (cazul L.U.L.: $${A}${D} = ${C1}${B}$, latura $${B}${D}$ comună, unghiuri egale), deci $${A}${B} = ${C1}${D}$.`,
      `În $\\triangle ${A}${D}${B}$, dreptunghic în $${D}$: $${A}${B} = \\sqrt{${a}^2 + ${b}^2} = ${c}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const d: V = [0, 0, 0], v: V = [b, 0, 0], u: V = [0, a, 0], w: V = [b, 0, a]
      return !flat(d, v, u, w) && dot(sub(u, d), sub(v, d)) === 0 && dot(sub(w, v), sub(d, v)) === 0 && near(Math.hypot(...sub(u, v)), c) && near(Math.hypot(...sub(w, d)), c)
    },
  }
}

/** p. 100, ex. 10 c) */
export function cmPlanesWithLine(rng: Rng): Made {
  const n = int(rng, 5, 10), k = int(rng, 3, n - 2)
  const [A] = letters(rng, 1)
  const d = pick(rng, ['d', 'g', 'h', 'a', 'b'])
  const m = n - k
  const total = C(m, 3) + k * C(m, 2) + m
  const rest = scattered(m)
  return {
    text: lines(`Se consideră $${n}$ puncte $${A}_1, ${A}_2, \\ldots, ${A}_{${n}}$, dintre care exact $${k}$ sunt pe dreapta $${d}$, și nu există alte trei puncte coliniare. Un plan care conține dreapta $${d}$ trece printr-un singur punct din afara ei, iar un plan care nu conține $${d}$ trece prin cel mult trei dintre puncte. Câte plane diferite determină aceste puncte?`),
    solution: lines(
      `Plane care conțin dreapta $${d}$: câte unul pentru fiecare dintre cele $${m}$ puncte din afara ei, deci $${m}$.`,
      `Plane cu un punct de pe $${d}$ și două din afară: $${k} \\cdot ${C(m, 2)} = ${k * C(m, 2)}$. Plane cu trei puncte din afara dreptei: $${C(m, 3)}$.`,
      `În total: $${m} + ${k * C(m, 2)} + ${C(m, 3)} = ${total}$, adică ${planes(total)}.`,
    ),
    noFig: true,
    verify: () => countPlanes([...onLine(k), ...rest]) === total,
  }
}

// ---------- Aprofundare ----------

/** p. 102, ex. 29 */
export function cmThreeAngles(rng: Rng): Made {
  const [O, X, Y, Z] = rng() < 0.5 ? ['O', 'X', 'Y', 'Z'] : letters(rng, 4, false)
  const kind = int(rng, 0, 3)
  let a: number, b: number, c: number
  if (kind === 0) {
    // round the point: the three add up to 360°
    a = int(rng, 95, 150)
    b = int(rng, 95, 150)
    c = 360 - a - b
  } else if (kind === 1) {
    a = int(rng, 20, 80)
    b = int(rng, 20, 80)
    c = a + b
  } else {
    a = int(rng, 80, 130)
    b = int(rng, 80, 130)
    do c = int(rng, 80, 140)
    while (a + b + c >= 355 || a + b + c <= 250)
  }
  const [x, y, z] = shuffle(rng, [a, b, c])
  const sum = x + y + z, big = Math.max(x, y, z)
  const flatCase = sum === 360 || 2 * big === sum
  return {
    text: lines(`Semidreptele $${O}${X}$, $${O}${Y}$, $${O}${Z}$ formează unghiurile $\\sphericalangle ${X}${O}${Y} = ${x}^\\circ$, $\\sphericalangle ${Y}${O}${Z} = ${y}^\\circ$ și $\\sphericalangle ${Z}${O}${X} = ${z}^\\circ$. Stabiliți dacă punctele $${O}$, $${X}$, $${Y}$, $${Z}$ sunt coplanare.`),
    solution: lines(
      'Semidreptele sunt în același plan doar dacă una dintre măsuri este suma celorlalte două sau dacă suma celor trei este $360^\\circ$.',
      sum === 360 ? `$${x}^\\circ + ${y}^\\circ + ${z}^\\circ = 360^\\circ$: unghiurile acoperă planul în jurul lui $${O}$, deci punctele sunt coplanare.`
        : 2 * big === sum ? `$${big}^\\circ$ este suma celorlalte două măsuri, deci punctele sunt coplanare.`
          : `$${x}^\\circ + ${y}^\\circ + ${z}^\\circ = ${sum}^\\circ \\neq 360^\\circ$ și nicio măsură nu este suma celorlalte două, deci punctele sunt necoplanare.`,
    ),
    noFig: true,
    verify: () => {
      const [p, q, r] = [x, y, z].map((v) => Math.cos((v * Math.PI) / 180))
      const gram = 1 - p * p - q * q - r * r + 2 * p * q * r
      return flatCase ? Math.abs(gram) < 1e-9 : gram > 1e-6
    },
  }
}

/** p. 102, ex. 30 */
export function cmSurdTriangle(rng: Rng): Made {
  const [A, B, C1] = letters(rng, 3)
  const [p, q] = shuffle(rng, [2, 3, 5, 6, 7, 10, 11, 13]).slice(0, 2).sort((u, v) => u - v)
  const big = Math.sqrt(p * q), sum = Math.sqrt(p) + Math.sqrt(q)
  const ks = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((k) => k + big > sum && k < Math.max(big, sum) && k + sum > big)
  const k = ks.length ? pick(rng, ks) : 1
  const AC = `${root(p)} + ${root(q)}`, BC = root(p * q)
  const sides: [string, number, string][] = [[`${A}${B}`, k, String(k)], [`${B}${C1}`, big, BC], [`${A}${C1}`, sum, AC]]
  const [s, m, l] = sides.slice().sort((u, v) => u[1] - v[1])
  return {
    text: lines(`Fie punctele $${A}$, $${B}$, $${C1}$ astfel încât $${A}${B} = ${k}$ cm, $${B}${C1} = ${BC}$ cm și $${A}${C1} = ${AC}$ cm. Arătați că punctele $${A}$, $${B}$, $${C1}$ determină un plan.`),
    solution: lines(
      `Comparăm: $${s[0]} < ${m[0]} < ${l[0]}$ (cu aproximație, $${AC} \\approx ${sum.toFixed(2).replace('.', '{,}')}$ și $${BC} \\approx ${big.toFixed(2).replace('.', '{,}')}$).`,
      `$${s[0]} + ${m[0]} = ${s[2]} + ${m[2]} > ${l[2]} = ${l[0]}$, deci punctele sunt necoliniare și determină un plan.`,
    ),
    noFig: true,
    verify: () => k + big > sum + 1e-9 && k + sum > big + 1e-9 && big + sum > k + 1e-9,
  }
}

/** p. 102, ex. 31 */
export function cmAbsSide(rng: Rng): Made {
  const [A, B, C1] = letters(rng, 3)
  const a = int(rng, 2, 9)
  let b = int(rng, 3, 14)
  if (b === a) b += 1
  const m = int(rng, -9, 9) || 2
  const big = a + b, small = Math.abs(a - b)
  const xs = [m - big, m - small, m + small, m + big].sort((u, v) => u - v)
  const abs = m > 0 ? `|x - ${m}|` : `|x + ${-m}|`
  return {
    text: lines(`Fie punctele $${A}$, $${B}$, $${C1}$ astfel încât $${A}${B} = ${a}$ cm, $${B}${C1} = ${b}$ cm și $${A}${C1} = ${abs}$ cm. Aflați valorile lui $x \\in \\mathbb{R}$ pentru care punctele nu determină un plan.`),
    solution: lines(
      `Punctele nu determină un plan dacă sunt coliniare: $${A}${C1} = ${A}${B} + ${B}${C1} = ${big}$ sau $${A}${C1} = |${B}${C1} - ${A}${B}| = ${small}$.`,
      `$${abs} = ${big}$ sau $${abs} = ${small}$, deci $x \\in \\{${xs.join(', ')}\\}$.`,
    ),
    noFig: true,
    verify: () => {
      const bad: number[] = []
      for (let x = -40; x <= 40; x++) {
        const c = Math.abs(x - m)
        if (c > 0 && (a + b === c || a + c === b || b + c === a)) bad.push(x)
      }
      return bad.join() === xs.join()
    },
  }
}

/** p. 102, ex. 32 */
export function cmTrapezoid(rng: Rng): Made {
  const [A, B, C1, D] = rng() < 0.5 ? ['A', 'B', 'C', 'D'] : ['M', 'N', 'P', 'Q']
  const E = 'E'
  const u = int(rng, 2, 8)
  // AE = e·u, AD = d·u with e > d; BC is whole in both cases when CE is a multiple of e² − d²
  const [d, e] = pick(rng, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5]])
  const t = int(rng, 1, 3)
  const AD = d * u, AE = e * u, CE = (t * (e * e - d * d)) / gcd(e * e - d * d, d)
  const fmtN = (v: number) => (Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100).replace('.', '{,}'))
  const BC1 = (CE * AD) / (AE - AD), BC2 = (CE * AD) / (AE + AD)
  // the trapezoid: AB parallel to CD, E the meeting point of AD and BC
  const measure = (ED: number) => {
    const c: Pt = [CE * 0.6, CE * 0.8]
    const k = AE / ED
    const bb: Pt = [c[0] * k, c[1] * k]
    return Math.hypot(bb[0] - c[0], bb[1] - c[1])
  }
  return {
    text: lines(`Trapezul $${A}${B}${C1}${D}$, cu $${A}${B} \\parallel ${C1}${D}$, are latura neparalelă $${A}${D}$ inclusă în planul $\\alpha$. Dreapta $${C1}${B}$ intersectează planul $\\alpha$ în punctul $${E}$.`, ...items([
      `Arătați că punctele $${E}$, $${A}$, $${D}$ sunt coliniare.`,
      `Dacă $${A}${D} = ${AD}$ cm, $${A}${E} = ${AE}$ cm și $${C1}${E} = ${CE}$ cm, calculați $${B}${C1}$ în cazurile: i) $${D} \\in (${A}${E})$; ii) $${A} \\in (${D}${E})$.`,
    ])),
    solution: lines(...items([
      `Planul trapezului și $\\alpha$ au în comun dreapta $${A}${D}$; $${E}$ este în ambele plane, deci $${E} \\in ${A}${D}$.`,
      `Cu teorema lui Thales ($${A}${B} \\parallel ${D}${C1}$): $\\dfrac{${E}${B}}{${E}${C1}} = \\dfrac{${E}${A}}{${E}${D}}$.`,
    ]),
    `i) $${E}${D} = ${AE} - ${AD} = ${AE - AD}$ cm, $${E}${B} = \\dfrac{${CE} \\cdot ${AE}}{${AE - AD}} = ${fmtN((CE * AE) / (AE - AD))}$ cm, deci $${B}${C1} = ${E}${B} - ${E}${C1} = ${fmtN(BC1)}$ cm.`,
    `ii) $${E}${D} = ${AE} + ${AD} = ${AE + AD}$ cm, $${E}${B} = \\dfrac{${CE} \\cdot ${AE}}{${AE + AD}} = ${fmtN((CE * AE) / (AE + AD))}$ cm, deci $${B}${C1} = ${E}${C1} - ${E}${B} = ${fmtN(BC2)}$ cm.`,
    ),
    noFig: true,
    verify: () => Number.isInteger(BC1) && Number.isInteger(BC2) && Math.abs(measure(AE - AD) - BC1) < 1e-9 && Math.abs(measure(AE + AD) - BC2) < 1e-9,
  }
}

/** p. 102, ex. 33; p. 103, ex. 34 */
export function cmPlaneMeets(rng: Rng): Made {
  const [A, B, C1, D] = letters(rng, 4)
  const [M, N, P, G] = shuffle(rng, ['M', 'N', 'P', 'Q', 'S', 'T', 'R', 'K', 'E', 'F', 'G'].filter((n) => ![A, B, C1, D].includes(n))).slice(0, 4)
  const mid = (a: V, b: V): V => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
  const at: Record<string, V> = { [A]: [0, 0, 0], [B]: [12, 0, 0], [C1]: [0, 12, 0], [D]: [0, 0, 12] }
  at[M] = mid(at[A], at[C1])
  at[N] = mid(at[B], at[D])
  at[P] = mid(at[B], at[C1])
  at[G] = [4, 4, 0]
  const cases: { p: string; q: string; line: string; why: string }[] = [
    { p: D + B + M, q: D + N + A, line: B + D, why: `$${N} \\in ${B}${D}$, deci $(${D}${N}${A}) = (${A}${B}${D})$; punctele $${B}$, $${D}$ sunt comune` },
    { p: D + B + M, q: D + C1 + P, line: B + D, why: `$${P} \\in ${B}${C1}$, deci $(${D}${C1}${P}) = (${B}${C1}${D})$; punctele $${B}$, $${D}$ sunt comune` },
    { p: B + D + M, q: A + C1 + N, line: M + N, why: `$${M} \\in ${A}${C1}$ și $${N} \\in ${B}${D}$, deci $${M}$, $${N}$ sunt în ambele plane` },
    { p: D + P + A, q: D + B + M, line: D + G, why: `$${A}${P}$ și $${B}${M}$ sunt mediane în $\\triangle ${A}${B}${C1}$; punctul lor de intersecție $${G}$ (centrul de greutate) și $${D}$ sunt comune` },
  ]
  const chosen = shuffle(rng, cases).slice(0, 3)
  return {
    text: lines(`Fie punctele necoplanare $${A}$, $${B}$, $${C1}$, $${D}$ și $${M}$, $${N}$, $${P}$ mijloacele segmentelor $${A}${C1}$, $${B}${D}$, respectiv $${B}${C1}$. Determinați dreapta de intersecție a planelor:`, ...items(chosen.map((c) => `$(${c.p})$ și $(${c.q})$;`))),
    solution: lines(...items(chosen.map((c) => `${c.why}. Intersecția este dreapta $${c.line}$.`))),
    noFig: true,
    verify: () => chosen.every((c) => {
      const on = (s: string, n: string) => flat(...[...s].map((m) => at[m]), at[n])
      return [...c.line].every((n) => on(c.p, n) && on(c.q, n)) && !flat(...[...c.p + c.q].map((m) => at[m]))
    }),
  }
}

/** p. 103, ex. 36 */
export function cmSquareApex(rng: Rng): Made {
  const [A, B, C1, D] = rng() < 0.5 ? ['A', 'B', 'C', 'D'] : ['M', 'N', 'P', 'Q']
  const S = pick(rng, ['V', 'S', 'T'])
  const [E, F, O] = ['E', 'F', 'O']
  const at: Record<string, V> = { [A]: [0, 0, 0], [B]: [2, 0, 0], [C1]: [2, 2, 0], [D]: [0, 2, 0], [O]: [1, 1, 0], [S]: [1, 1, 3], [E]: [1, 0, 0], [F]: [1, 2, 0] }
  const M = [A, B, C1, D, O, S]
  const quads = [[S, E, O, F], [S, A, O, C1], [S, B, O, D], [S, A, B, C1], [A, E, F, D], [S, A, B, O], [S, O, A, B], [A, B, O, E], [S, E, F, A], [S, C1, D, F], [A, E, O, S], [B, C1, F, E]]
  const chosen = shuffle(rng, quads).slice(0, 3)
  const eq = (q: string[]) => flat(...q.map((n) => at[n]))
  const triples: string[][] = []
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) for (let k = j + 1; k < 6; k++) if (inLine(at[M[i]], at[M[j]], at[M[k]])) triples.push([M[i], M[j], M[k]])
  return {
    text: lines(`Fie pătratul $${A}${B}${C1}${D}$ cu centrul $${O}$, punctul $${S}$ exterior planului său și $${E}$, $${F}$ mijloacele laturilor $[${A}${B}]$, respectiv $[${C1}${D}]$. Se consideră mulțimea $\\mathcal{M} = \\{${M.join(', ')}\\}$.`, ...items([
      'Scrieți toate grupele de trei puncte coliniare din $\\mathcal{M}$. Câte grupe de trei puncte necoliniare are $\\mathcal{M}$?',
      `Stabiliți care dintre următoarele grupe sunt formate din puncte coplanare: ${chosen.map((q) => `$\\{${q.join(', ')}\\}$`).join(', ')}.`,
      `Verificați dacă $(${S}${A}${C1}) \\cap (${S}${B}${D}) = (${S}${B}${D}) \\cap (${S}${E}${F})$.`,
    ])),
    solution: lines(...items([
      `Coliniare: $${triples.map((t) => `\\{${t.join(', ')}\\}`).join('$ și $')}$ (diagonalele se taie în $${O}$). Sunt $20$ de grupe de trei puncte, deci $20 - ${triples.length} = ${20 - triples.length}$ sunt formate din puncte necoliniare.`,
      chosen.map((q) => `$\\{${q.join(', ')}\\}$: ${eq(q) ? 'coplanare' : 'necoplanare'}`).join('; ') + '.',
      `$${O} \\in ${E}${F}$, deci ambele intersecții sunt dreapta $${S}${O}$: relația este adevărată.`,
    ])),
    noFig: true,
    verify: () => triples.length === 2 && chosen.every((q) => {
      const n = cross(sub(at[q[1]], at[q[0]]), sub(at[q[2]], at[q[0]]))
      return zero(n) || eq(q) === (Math.abs(dot(n, sub(at[q[3]], at[q[0]]))) < 1e-9)
    }) && [S, O].every((n) => flat(at[S], at[A], at[C1], at[n]) && flat(at[S], at[B], at[D], at[n]) && flat(at[S], at[E], at[F], at[n])),
  }
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm-points', label: 'Puncte, drepte, plane', topic: 'Geometrie',
    forms: {
      1: [cmFoldedCard, cmSquareTriangle, cmTrueFalse, cmLinesCount, cmReadFigure, cmPierce, cmPlanesCount, cmThroughPoints],
      2: [cmFourPoints, cmCoplanarLines, cmMinMaxPlanes, cmPlaneAndApex, cmPencil, cmFillIn, cmNameLines, cmSubsets, cmAllOrTwo, cmEqualSides, cmOppositeSides, cmPlanesWithLine],
      3: [cmThreeAngles, cmSurdTriangle, cmAbsSide, cmTrapezoid, cmPlaneMeets, cmSquareApex],
    },
  },
]
