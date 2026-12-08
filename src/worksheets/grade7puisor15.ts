// Grade VII algebra after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Algebra\4 Elemente de organizare a datelor (p. 49-52)`): lesson 4.2, functional
// dependences shown by tables, diagrams and graphs (pp. 51–52), answers p. 124. One new kind, `vii-data` (the grade VI
// `vi-data` is left as it is). The pages have no stars, so the levels go by difficulty: a pie chart, a bar chart and a
// graph to read, the table of a uniform motion, tables of simple laws (level 1: ex. 3, 4, 5, 6, 13); the class mean
// from a graph, an inverse proportionality table, the set of values of a law (level 2: ex. 7, 9, 12); tables with
// radicals (square diagonal, height of an equilateral triangle) and a table filled both ways (level 3: ex. 10, 11, 14).
// Left out: ex. 1 and 2 (drawing the graph is the student's task), ex. 8 (the student's own family, no data). The charts
// the student reads are drawn as `fig` (pie, bars, points with dashed projections); the tables to be filled in are in
// the statement (KaTeX arrays), since their numbers are the exercise. Each form names its exercise.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import type { Fig, Pt } from '../models/figure'
import { de, gcd, int, pick, shuffle, type Rng } from './tex'
import { q, qDec, qTex, qVal, pctTex, type Q } from './ratUtil'
import { L, chain, close, lines, mulT, type Term } from './grade7puisor5'
import { barChart, pieChart } from './figures5'

const par = (v: number) => (v < 0 ? `(${v})` : `${v}`)
const setTex = (xs: number[]) => `\\{${xs.join('; ')}\\}`
const range = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
const finite = (d: number) => { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1 }
const num = (x: Q) => (finite(x[1]) ? qDec(x) : qTex(x))
const BLANK = '\\quad'
/** 3 + 2 = 5, or just 3 */
const addUp = (xs: number[]) => (xs.length === 1 ? String(xs[0]) : `${xs.join(' + ')} = ${sum(xs)}`)
/** $7$, $8$ și $12$ */
const andList = (xs: number[]) => xs.map((x) => `$${x}$`).join(', ').replace(/, (?=[^,]*$)/, ' și ')
const pupils =(n: number) => (n === 1 ? 'un elev' : `${de(n)} elevi`)
/** a table of two rows (head cell first), framed as in the book */
const arr = (rows: string[][]) =>
  `$$\\begin{array}{|c|${rows[0].slice(1).map(() => 'c|').join('')}} \\hline ${rows.map((r) => r.join(' & ')).join(' \\\\ \\hline ')} \\\\ \\hline \\end{array}$$`

/** points (x; y) of a graph, each with dashed lines to both axes, as in the book (p. 51, ex. 5 and 7) */
function dotGraph(xs: number[], ys: number[], xmax: number, xl: string, yl: string): Fig {
  const ymax = Math.max(...ys) + 1
  const w = Math.max(300, xmax * 26 + 90), h = Math.max(170, ymax * 20 + 60)
  const ox = 30, oy = h - 26, x1 = w - 8, y1 = 14
  const X = (v: number) => ox + (v * (x1 - 44 - ox)) / xmax
  const Y = (v: number) => oy - (v * (oy - y1 - 14)) / ymax
  const ticks: string[] = [], dash: string[] = []
  const t: NonNullable<Fig['t']> = [{ at: [ox - 5, oy + 14], s: '0', anchor: 'end', size: 10 }]
  for (let v = 1; v <= xmax; v++) { ticks.push(`M${X(v).toFixed(1)} ${oy - 3} V${oy + 3}`); t.push({ at: [X(v), oy + 14], s: String(v), size: 10 }) }
  for (let v = 1; v <= ymax; v++) { ticks.push(`M${ox - 3} ${Y(v).toFixed(1)} H${ox + 3}`); t.push({ at: [ox - 6, Y(v) + 4], s: String(v), anchor: 'end', size: 10 }) }
  const p: Record<string, Pt> = {}, l: Fig['l'] = {}
  xs.forEach((x, i) => {
    p[`P${i}`] = [X(x), Y(ys[i])]
    l[`P${i}`] = ''
    dash.push(`M${X(x).toFixed(1)} ${oy} V${Y(ys[i]).toFixed(1)} H${ox}`)
  })
  return {
    w, h, p, l,
    dot: Object.keys(p).join(' '),
    axes: { o: [ox, oy], x: [ox, x1], y: [oy, y1], xl, yl },
    path: [{ d: ticks.join(' ') }, { d: dash.join(' '), dashed: true }],
    t,
  }
}

// ── radicals c√m (c rational), for the tables of ex. 10 and 11 ──
const T = (c: Q | number, m = 1): Term => ({ c: typeof c === 'number' ? q(c) : c, m })
/** 5√2, √3, 1,5√3 (halves as decimals, as the book writes 0,5√3), \frac{8√3}{3} */
function rt(t: Term): string {
  const [n, d] = t.c
  const c = d === 1 ? String(n) : d === 2 ? qDec(t.c) : ''
  if (t.m === 1) return d === 1 || d === 2 ? c : qTex(t.c)
  const r = `\\sqrt{${t.m}}`
  if (d === 1 || d === 2) return n === 1 && d === 1 ? r : `${c}${r}`
  return `\\frac{${n === 1 ? '' : n}${r}}{${d}}`
}
const rv = (t: Term) => qVal(t.c) * Math.sqrt(t.m)
const tdiv = (t: Term, k: number): Term => ({ c: q(t.c[0], t.c[1] * k), m: t.m })

// ───────────────────────────── level 1 ─────────────────────────────

const PIE = [
  { intro: 'producția unei fabrici de panificație', items: ['pâine albă', 'cornuri', 'chifle', 'specialități', 'pâine integrală', 'covrigi'], unit: 'kg', of: 'producție',
    given: (k: number, x: string) => `fabrica produce ${k} kg de ${x} pe zi`, ask: (x: string) => `câte kg de ${x} produce` },
  { intro: 'suprafața cultivată a unei ferme', items: ['grâu', 'porumb', 'floarea-soarelui', 'legume', 'orz', 'rapiță'], unit: 'ha', of: 'suprafață',
    given: (k: number, x: string) => `ferma are ${k} ha cultivate cu ${x}`, ask: (x: string) => `câte hectare sunt cultivate cu ${x}` },
  { intro: 'cheltuielile lunare ale unei familii', items: ['mâncare', 'facturi', 'transport', 'haine', 'vacanțe', 'cărți'], unit: 'lei', of: 'cheltuieli',
    given: (k: number, x: string) => `familia cheltuiește lunar ${k} lei pe ${x}`, ask: (x: string) => `câți lei cheltuiește pe ${x}` },
]

/** p. 51, ex. 3: a pie chart with one percent unknown; then a part from another part */
export function pieRead(rng: Rng): Made {
  const ctx = pick(rng, PIE)
  let ps: number[]
  do { ps = [0, 0, 0].map(() => 5 * int(rng, 2, 9)); ps.push(100 - sum(ps)) } while (ps[3] < 10 || new Set(ps).size < 4)
  const names = shuffle(rng, [...ctx.items]).slice(0, 4)
  const i = int(rng, 0, 2), j = pick(rng, [0, 1, 2, 3].filter((k) => k !== i))
  const g = gcd(ps[i], ps[j]), t = (g / gcd(g, 100)) * int(rng, 1, 6) * pick(rng, [1, 1, 10])
  const ki = (ps[i] / g) * t, kj = (ps[j] / g) * t
  return {
    text: `Figura alăturată reprezintă ${ctx.intro}:\n\n${names.map((n, k) => `$${k === 3 ? 'x' : ps[k]}\\%$ din ${ctx.of} – ${n};`).join('\n\n')}\n\na) Aflați $x$. b) Dacă ${ctx.given(ki, names[i])}, ${ctx.ask(names[j])}?`,
    fig: pieChart(ps, ps.map((p, k) => (k === 3 ? 'x%' : `${p}%`)), ['', '', '', ''], []),
    solution: lines(
      `a) Întregul cerc reprezintă $100\\%$, deci $x = 100 - (${ps.slice(0, 3).join(' + ')}) = 100 - ${sum(ps.slice(0, 3))} = ${ps[3]}$, adică $${ps[3]}\\%$.`,
      `b) $${ps[i]}\\%$ înseamnă ${ki} ${ctx.unit}, deci $1\\%$ înseamnă $\\frac{${ki}}{${ps[i]}}$ ${ctx.unit}, iar $${ps[j]}\\%$ înseamnă $\\frac{${ki}}{${ps[i]}} \\cdot ${ps[j]} = ${kj}$ ${ctx.unit}.`,
    ),
    verify: () => sum(ps) === 100 && ps[3] >= 10 && close(kj, (ki * ps[j]) / ps[i]) && Number.isInteger(kj),
  }
}

const FAMILIES = ['Popescu', 'Ionescu', 'Georgescu', 'Stan', 'Dumitru', 'Marin', 'Tudor', 'Radu', 'Neagu', 'Barbu']

/** p. 51, ex. 4: the ages of the members of a family, as bars */
export function familyBars(rng: Rng): Made {
  const kids = shuffle(rng, range(2, 17)).slice(0, int(rng, 1, 3)).sort((a, b) => a - b)
  const adults = shuffle(rng, range(25, 85)).slice(0, int(rng, 2, 4)).sort((a, b) => a - b)
  const ages = [...kids, ...adults]
  const counts = ages.map((a) => (a < 18 ? int(rng, 1, 3) : int(rng, 1, 2)))
  const k = int(rng, 1, adults.length - 1), N = adults[k]
  const total = sum(counts), nk = sum(counts.slice(0, kids.length)), over = sum(counts.slice(kids.length + k))
  return {
    text: `Figura alăturată reprezintă vârstele membrilor familiei ${pick(rng, FAMILIES)}: pe axa orizontală sunt vârstele în ani, iar înălțimea fiecărei coloane este numărul de membri ai familiei care au acea vârstă. a) Câte persoane sunt în total? b) Câți copii (sub 18 ani) sunt în familie? c) Câte persoane au cel puțin ${N} de ani?`,
    fig: barChart(ages.map(String), counts, 1),
    solution: lines(
      `a) Adunăm înălțimile coloanelor: $${addUp(counts)}$ persoane.`,
      `b) Copiii sunt cei cu ${kids.length === 1 ? 'vârsta' : 'vârstele'} de ${andList(kids)} ani: $${addUp(counts.slice(0, kids.length))}$ ${nk === 1 ? 'copil' : 'copii'}.`,
      `c) Au cel puțin ${N} de ani cei cu ${adults.length - k === 1 ? 'vârsta' : 'vârstele'} de ${andList(adults.slice(k))} de ani: $${addUp(counts.slice(kids.length + k))}$ ${over === 1 ? 'persoană' : 'persoane'}.`,
    ),
    verify: () => total === nk + sum(counts.slice(kids.length)) && over === counts.filter((_, i) => ages[i] >= N).reduce((a, b) => a + b, 0) && nk === counts.filter((_, i) => ages[i] < 18).reduce((a, b) => a + b, 0),
  }
}

/** p. 51, ex. 5: the pupils of a school choir, by age, as points */
export function choirGraph(rng: Rng): Made {
  const ages = shuffle(rng, range(7, 14)).slice(0, int(rng, 3, 5)).sort((a, b) => a - b)
  const counts = ages.map(() => int(rng, 1, 8))
  const k = int(rng, 0, ages.length - 2), A = ages[k]
  const total = sum(counts), over = sum(counts.slice(k + 1))
  const what = pick(rng, ['corul școlii', 'echipa de dansuri a școlii', 'cercul de șah al școlii', 'clubul de robotică al școlii'])
  return {
    text: `În graficul alăturat sunt reprezentați elevii care fac parte din ${what}: pe axa absciselor este vârsta în ani, iar pe axa ordonatelor numărul de elevi care au acea vârstă. a) Câți elevi sunt în total? b) Câți elevi au peste ${A} ani?`,
    fig: dotGraph(ages, counts, 14, 'ani', 'nr. elevi'),
    solution: lines(
      `Din grafic citim perechile (vârstă; număr de elevi): ${ages.map((a, i) => `$(${a}; ${counts[i]})$`).join(', ')}.`,
      `a) În total sunt ${pupils(total)}: $${counts.join(' + ')} = ${total}$.`,
      `b) Peste ${A} ani au elevii de ${andList(ages.slice(k + 1))} ani, adică ${pupils(over)}: $${addUp(counts.slice(k + 1))}$.`,
    ),
    verify: () => over === counts.filter((_, i) => ages[i] > A).reduce((a, b) => a + b, 0) && over > 0 && over < total,
  }
}

/** hours as the book writes them: 1,5 h; 2 h 45 min */
const hours = (t: Q) => (t[1] === 4 ? `${Math.floor(t[0] / 4)}\\ \\text{h}\\ ${(t[0] % 4) * 15}\\ \\text{min}` : `${qDec(t)}\\ \\text{h}`)
const TIMES: Q[] = [q(1, 2), q(1), q(5, 4), q(3, 2), q(2), q(9, 4), q(5, 2), q(11, 4), q(3), q(7, 2), q(4), q(9, 2), q(5)]

/** p. 51, ex. 6: the table time – distance of a car at a constant speed */
export function motionTable(rng: Rng): Made {
  const v = pick(rng, [40, 45, 50, 60, 65, 70, 75, 80, 90])
  const ts = shuffle(rng, [...TIMES]).slice(0, int(rng, 5, 6)).sort((a, b) => qVal(a) - qVal(b))
  // which cells are given: the time (true) or the distance; at least two of each
  let giv: boolean[]
  do giv = ts.map(() => rng() < 0.5); while (giv.filter(Boolean).length < 2 || giv.filter((g) => !g).length < 2)
  const ds = ts.map((t) => q(v * t[0], t[1]))
  const row1 = ['t', ...ts.map((t, i) => (giv[i] ? hours(t) : BLANK))]
  const row2 = ['d', ...ds.map((d, i) => (giv[i] ? BLANK : `${num(d)}\\ \\text{km}`))]
  const veh = pick(rng, ['un automobil', 'un autocar', 'un camion', 'o motocicletă'])
  return {
    text: `Tabelul de mai jos arată distanța $d$ parcursă în timpul $t$ de ${veh} care circulă cu viteza constantă de $${v}$ km/h. Completați tabelul cu valorile lipsă.\n\n${arr([row1, row2])}`,
    solution: lines(
      `La viteză constantă, distanța este direct proporțională cu timpul: $d = ${v} \\cdot t$ (km), iar $t = d : ${v}$ (ore).`,
      ...ts.map((t, i) => (giv[i]
        ? `Pentru $t = ${hours(t)}${t[1] === 4 ? ` = ${qDec(t)}\\ \\text{h}` : ''}$: $d = ${v} \\cdot ${qDec(t)} = ${num(ds[i])}\\ \\text{km}$.`
        : `Pentru $d = ${num(ds[i])}\\ \\text{km}$: $t = ${num(ds[i])} : ${v} = ${qDec(t)}\\ \\text{h}${t[1] === 4 ? ` = ${hours(t)}` : ''}$.`)),
    ),
    verify: () => ts.every((t, i) => close(qVal(ds[i]), v * qVal(t))) && ds.every((d) => finite(d[1])),
  }
}

/** a law y = f(x) with its writing and the worked substitution */
interface Law { tex: string; f: (x: number) => number; step: (x: number) => string }
function law(rng: Rng, kind: number): Law {
  const c = pick(rng, [-1, 1]) * int(rng, 1, 5)
  const sg = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`)
  switch (kind) {
    case 0: { const a = int(rng, 1, 5); return { tex: `${a} - |x|`, f: (x) => a - Math.abs(x), step: (x) => `${a} - |${x}| = ${a} - ${Math.abs(x)}` } }
    case 1: return { tex: `|x| ${sg(c)}`, f: (x) => Math.abs(x) + c, step: (x) => `|${x}| ${sg(c)} = ${Math.abs(x)} ${sg(c)}` }
    case 2: return { tex: `x^2 ${sg(c)}`, f: (x) => x * x + c, step: (x) => `${par(x)}^2 ${sg(c)} = ${x * x} ${sg(c)}` }
    case 3: { const a = int(rng, 1, 9); return { tex: `${a} - x^2`, f: (x) => a - x * x, step: (x) => `${a} - ${par(x)}^2 = ${a} - ${x * x}` } }
    case 4: return { tex: `|x ${sg(c)}|`, f: (x) => Math.abs(x + c), step: (x) => `|${x} ${sg(c)}| = |${x + c}|` }
    default: {
      const a = pick(rng, [-1, 1]) * int(rng, 2, 5), b = int(rng, -6, 6)
      const lin = b === 0 ? `${a}x` : `${a}x ${sg(b)}`
      return { tex: lin, f: (x) => a * x + b, step: (x) => `${a} \\cdot ${par(x)}${b === 0 ? '' : ` ${sg(b)}`} = ${a * x}${b === 0 ? '' : ` ${sg(b)}`}` }
    }
  }
}

/** p. 52, ex. 13: complete the tables of two laws */
export function lawTables(rng: Rng): Made {
  const [k1, k2] = shuffle(rng, [0, 1, 2, 3, 4, 5]).slice(0, 2)
  const parts = [k1, k2].map((k) => {
    const lo = int(rng, -3, -1), n = int(rng, 5, 6)
    const xs = shuffle(rng, range(lo, lo + n)).slice(0, 5).sort((a, b) => a - b)
    return { L: law(rng, k), xs }
  })
  return {
    text: `Completați tabelele următoarelor dependențe funcționale:\n\n${parts.map((p, i) => `${L[i]}) ${arr([['x', ...p.xs.map(String)], [`y = ${p.L.tex}`, ...p.xs.map(() => BLANK)]])}`).join('\n\n')}`,
    solution: lines(
      'Înlocuim pe rând fiecare valoare a lui $x$ în legea de corespondență.',
      ...parts.map((p, i) => `${L[i]}) ${p.xs.map((x) => `$x = ${x}$: $y = ${p.L.step(x)} = ${p.L.f(x)}$`).join('; ')}. Pe al doilea rând al tabelului: $${p.xs.map((x) => p.L.f(x)).join('; ')}$.`),
    ),
    verify: () => parts.every((p) => p.xs.every((x) => {
      const s = p.L.step(x).replace(/\\cdot/g, '*').replace(/\|([^|]+)\|/g, 'Math.abs($1)').replace(/\(?(-?\d+)\)?\^2/g, '($1)**2').split(' = ').pop()!
      return Function(`return ${s}`)() === p.L.f(x)
    })),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 51, ex. 7: the marks of a class as points: the number of pupils, above a mark, the class mean */
export function marksGraph(rng: Rng): Made {
  const marks = shuffle(rng, range(3, 10)).slice(0, int(rng, 5, 7)).sort((a, b) => a - b)
  const counts = marks.map(() => int(rng, 1, 6))
  const k = int(rng, 1, marks.length - 2), M = marks[k]
  const N = sum(counts), S = sum(marks.map((m, i) => m * counts[i])), over = sum(counts.slice(k + 1))
  const subj = pick(rng, ['matematică', 'fizică', 'limba română', 'istorie', 'geografie', 'biologie', 'chimie', 'engleză'])
  return {
    text: `Graficul alăturat reprezintă notele luate la un test de ${subj} de elevii clasei a VII-a ${pick(rng, ['A', 'B', 'C', 'D'])}. Pe axa ordonatelor este reprezentat numărul de elevi care au luat aceeași notă, iar pe axa absciselor nota obținută. a) Câți elevi sunt în clasă? b) Câți elevi au luat peste ${M}? c) Care este media pe clasă?`,
    fig: dotGraph(marks, counts, 10, 'nota', 'nr. elevi'),
    solution: lines(
      `Din grafic citim perechile (notă; număr de elevi): ${marks.map((m, i) => `$(${m}; ${counts[i]})$`).join(', ')}.`,
      `a) În clasă sunt ${pupils(N)}: $${counts.join(' + ')} = ${N}$.`,
      `b) Peste ${M} au luat elevii cu ${k + 2 === marks.length ? 'nota' : 'notele'} ${andList(marks.slice(k + 1))}, adică ${pupils(over)}: $${addUp(counts.slice(k + 1))}$.`,
      `c) Media este media aritmetică ponderată a notelor: $m = \\frac{${marks.map((m, i) => `${m} \\cdot ${counts[i]}`).join(' + ')}}{${N}} = \\frac{${S}}{${N}} ${pctTex(q(S, N))}$.`,
    ),
    verify: () => close(S / N, sum(marks.map((m, i) => m * counts[i])) / sum(counts)) && over > 0 && over < N,
  }
}

const INVERSE = [
  { what: 'numărul $e$ de exerciții rezolvate pe zi și numărul $z$ de zile în care își va termina tema un elev', ask: 'câte exerciții are tema în total', total: (P: number) => `tema are în total ${de(P)} exerciții`, r1: 'e', r2: 'z' },
  { what: 'numărul $p$ de pagini citite pe zi și numărul $z$ de zile în care un elev citește o carte', ask: 'câte pagini are cartea', total: (P: number) => `cartea are ${de(P)} pagini`, r1: 'p', r2: 'z' },
  { what: 'numărul $m$ de muncitori și numărul $z$ de zile în care aceștia termină o lucrare (toți muncitorii lucrează la fel)', ask: 'în câte zile ar termina lucrarea un singur muncitor', total: (P: number) => `un singur muncitor ar termina lucrarea în ${de(P)} zile`, r1: 'm', r2: 'z' },
]

/** p. 52, ex. 9: an inverse proportionality table with one full column */
export function inverseTable(rng: Rng): Made {
  const ctx = pick(rng, INVERSE)
  const P = pick(rng, [48, 60, 72, 84, 90, 96, 108, 120, 144, 160, 180, 200, 240])
  const divs = range(2, P / 2).filter((d) => P % d === 0)
  const es = shuffle(rng, divs).slice(0, int(rng, 5, 6))
  // column 0 full; the others: the first row (true) or the second one given, both at least once
  let giv: boolean[]
  do giv = es.map(() => rng() < 0.5); while (giv.slice(1).every(Boolean) || giv.slice(1).every((g) => !g))
  const row1 = [ctx.r1, ...es.map((e, i) => (i === 0 || giv[i] ? String(e) : BLANK))]
  const row2 = [ctx.r2, ...es.map((e, i) => (i === 0 || !giv[i] ? String(P / e) : BLANK))]
  return {
    text: `Tabelul de mai jos reprezintă dependența dintre ${ctx.what}. Aflați ${ctx.ask} și completați valorile lipsă din tabel.\n\n${arr([row1, row2])}`,
    solution: lines(
      `Produsul $${ctx.r1} \\cdot ${ctx.r2}$ este același pentru fiecare coloană (mărimile sunt invers proporționale). Din coloana completă: $${ctx.r1} \\cdot ${ctx.r2} = ${es[0]} \\cdot ${P / es[0]} = ${P}$, deci ${ctx.total(P)}.`,
      es.slice(1).map((e, i) => (giv[i + 1] ? `$${ctx.r2} = ${P} : ${e} = ${P / e}$` : `$${ctx.r1} = ${P} : ${P / e} = ${e}$`)).join('; ') + '.',
    ),
    verify: () => new Set(es).size === es.length && es.every((e) => Number.isInteger(P / e) && e * (P / e) === P),
  }
}

/** p. 52, ex. 12: the set B of the values of a law on a set A */
export function lawImage(rng: Rng): Made {
  const kind = pick(rng, [0, 1, 2, 3, 5, 5])
  const Lw = law(rng, kind)
  const lo = int(rng, -4, 0)
  const A = shuffle(rng, range(lo, lo + 6)).slice(0, int(rng, 4, 6)).sort((a, b) => a - b)
  const ys = A.map((x) => Lw.f(x)), B = [...new Set(ys)].sort((a, b) => a - b)
  const dup = B.length < ys.length
  return {
    text: `Se consideră o dependență funcțională între mulțimile $A = ${setTex(A)}$ și $B$, dată prin legea de corespondență $y = ${Lw.tex}$, $x \\in A$, $y \\in B$. Determinați elementele mulțimii $B$.`,
    solution: lines(
      'Mulțimea $B$ este formată din valorile lui $y$ obținute pentru fiecare $x \\in A$.',
      A.map((x) => `$x = ${x}$: $y = ${Lw.step(x)} = ${Lw.f(x)}$`).join('; ') + '.',
      `${dup ? 'Valorile care se repetă se scriu o singură dată, deci ' : 'Deci '}$B = ${setTex(B)}$.`,
    ),
    verify: () => A.every((x) => B.includes(Lw.f(x))) && B.every((y) => A.some((x) => Lw.f(x) === y)),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 52, ex. 10: the table side – diagonal of a square, d = l√2 */
export function squareTable(rng: Rng): Made {
  type Cell = { l: Term; d: Term; givenL: boolean }
  const gens: (() => Cell)[] = [
    () => { const a = int(rng, 2, 12); return { l: T(a), d: T(a, 2), givenL: true } },
    () => { const b = int(rng, 2, 9); return { l: T(b, 2), d: T(2 * b), givenL: true } },
    () => { const c = int(rng, 2, 9), m = pick(rng, [3, 5]); return { l: T(c, m), d: T(c, 2 * m), givenL: true } },
    () => { const e = int(rng, 2, 12); return { l: T(e), d: T(e, 2), givenL: false } },
    () => { const f = 2 * int(rng, 2, 8); return { l: T(f / 2, 2), d: T(f), givenL: false } },
    () => { const g = 2 * int(rng, 1, 6), m = pick(rng, [3, 5]); return { l: T(g / 2, 2 * m), d: T(g, m), givenL: false } },
  ]
  let cells: Cell[]
  do cells = shuffle(rng, range(0, 5)).slice(0, 4).map((i) => gens[i]())
  while (cells.every((c) => c.givenL) || cells.every((c) => !c.givenL) || new Set(cells.map((c) => rt(c.l))).size < 4)
  const row1 = ['l\\ (\\text{cm})', ...cells.map((c) => (c.givenL ? rt(c.l) : BLANK))]
  const row2 = ['d\\ (\\text{cm})', ...cells.map((c) => (c.givenL ? BLANK : rt(c.d)))]
  return {
    text: `Formula diagonalei unui pătrat, $d = l\\sqrt{2}$, este o dependență funcțională. Folosiți formula pentru completarea tabelului următor.\n\n${arr([row1, row2])}`,
    solution: lines(
      'Dacă se cunoaște latura, $d = l\\sqrt{2}$; dacă se cunoaște diagonala, $l = \\frac{d}{\\sqrt{2}} = \\frac{d\\sqrt{2}}{2}$.',
      ...cells.map((c) => {
        if (c.givenL) return `$l = ${rt(c.l)}$ cm: $d = ${rt(c.l)} \\cdot \\sqrt{2} = ${rt(c.d)}$ cm.`
        const Y = mulT(c.d, T(1, 2))
        return `$d = ${rt(c.d)}$ cm: $l = \\frac{${rt(c.d)}}{\\sqrt{2}} = \\frac{${rt(c.d)} \\cdot \\sqrt{2}}{2} = \\frac{${rt(Y)}}{2} = ${rt(c.l)}$ cm.`
      }),
    ),
    verify: () => cells.every((c) => close(rv(c.d), rv(c.l) * Math.SQRT2) && rt(mulT(c.l, T(1, 2))) === rt(c.d) && rt(tdiv(mulT(c.d, T(1, 2)), 2)) === rt(c.l)),
  }
}

/** p. 52, ex. 11: the table side – height of an equilateral triangle, h = l√3/2 */
export function equilateralTable(rng: Rng): Made {
  type Cell = { l: Term; h: Term; givenL: boolean }
  const gens: (() => Cell)[] = [
    () => { const a = int(rng, 1, 10); return { l: T(2 * a), h: T(a, 3), givenL: true } },
    () => { const a = 2 * int(rng, 1, 6) + 1; return { l: T(a), h: T(q(a, 2), 3), givenL: true } },
    () => { const c = int(rng, 1, 12); return { l: T(c, 3), h: T(q(3 * c, 2)), givenL: true } },
    () => { const h = int(rng, 1, 12); return { l: tdiv(T(2 * h, 3), 3), h: T(h), givenL: false } },
    () => { const c = q(int(rng, 1, 16), 2); return { l: T(qVal(c) * 2), h: T(c, 3), givenL: false } },
  ]
  let cells: Cell[]
  do cells = shuffle(rng, range(0, 4)).slice(0, int(rng, 4, 5)).map((i) => gens[i]())
  while (cells.every((c) => c.givenL) || cells.every((c) => !c.givenL) || new Set(cells.map((c) => rt(c.l))).size < cells.length)
  const row1 = ['l\\ (\\text{cm})', ...cells.map((c) => (c.givenL ? rt(c.l) : BLANK))]
  const row2 = ['h\\ (\\text{cm})', ...cells.map((c) => (c.givenL ? BLANK : rt(c.h)))]
  return {
    text: `Completați tabelul următor știind că $l$ și $h$ sunt latura, respectiv înălțimea unui triunghi echilateral.\n\n${arr([row1, row2])}`,
    solution: lines(
      'Înălțimea triunghiului echilateral este $h = \\frac{l\\sqrt{3}}{2}$; de aici $l = \\frac{2h}{\\sqrt{3}} = \\frac{2h\\sqrt{3}}{3}$.',
      ...cells.map((c) => {
        if (c.givenL) return `$l = ${rt(c.l)}$ cm: $h = \\frac{${rt(c.l)} \\cdot \\sqrt{3}}{2} = \\frac{${rt(mulT(c.l, T(1, 3)))}}{2} = ${rt(c.h)}$ cm.`
        const Y = mulT(mulT(c.h, T(2)), T(1, 3))
        return `$h = ${rt(c.h)}$ cm: $l = ${chain(`\\frac{2 \\cdot ${rt(c.h)}}{\\sqrt{3}}`, `\\frac{2 \\cdot ${rt(c.h)} \\cdot \\sqrt{3}}{3}`, `\\frac{${rt(Y)}}{3}`, rt(c.l))}$ cm.`
      }),
    ),
    verify: () => cells.every((c) => close(rv(c.h), (rv(c.l) * Math.sqrt(3)) / 2) && rt(tdiv(mulT(c.l, T(1, 3)), 2)) === rt(c.h) && rt(tdiv(mulT(mulT(c.h, T(2)), T(1, 3)), 3)) === rt(c.l)),
  }
}

/** p. 52, ex. 14: a table of y = ax + b with some x and some y given */
export function linearBothWays(rng: Rng): Made {
  const a = pick(rng, [-1, 1]) * int(rng, 2, 5), b = pick(rng, [-1, 1]) * int(rng, 1, 7)
  const lin = `${a}x ${b < 0 ? `- ${-b}` : `+ ${b}`}`
  const xs = shuffle(rng, range(-4, 6)).slice(0, int(rng, 4, 5)).sort((m, n) => m - n)
  let giv: boolean[]
  do giv = xs.map(() => rng() < 0.5); while (giv.filter(Boolean).length < 2 || giv.filter((g) => !g).length < 2)
  const ys = xs.map((x) => a * x + b)
  const row1 = ['x', ...xs.map((x, i) => (giv[i] ? String(x) : BLANK))]
  const row2 = [`y = ${lin}`, ...ys.map((y, i) => (giv[i] ? BLANK : String(y)))]
  return {
    text: `Completați tabelul următoarei dependențe funcționale:\n\n${arr([row1, row2])}`,
    solution: lines(
      'Unde se cunoaște $x$, îl înlocuim în lege; unde se cunoaște $y$, rezolvăm ecuația în $x$.',
      ...xs.map((x, i) => (giv[i]
        ? `$x = ${x}$: $y = ${a} \\cdot ${par(x)} ${b < 0 ? `- ${-b}` : `+ ${b}`} = ${ys[i]}$.`
        : `$y = ${ys[i]}$: $${lin} = ${ys[i]} \\Rightarrow ${a}x = ${ys[i]} ${b < 0 ? `+ ${-b}` : `- ${b}`} \\Rightarrow ${a}x = ${ys[i] - b} \\Rightarrow x = ${x}$.`)),
      `Deci $x \\in ${setTex(xs)}$ și $y \\in ${setTex(ys)}$.`,
    ),
    verify: () => xs.every((x, i) => (ys[i] - b) / a === x && a * x + b === ys[i]),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-data', label: 'Dependențe funcționale: tabele, diagrame, grafice', topic: 'Algebră',
    forms: {
      1: [pieRead, familyBars, choirGraph, motionTable, lawTables],
      2: [marksGraph, inverseTable, lawImage],
      3: [squareTable, equilateralTable, linearBothWays],
    },
  },
]
