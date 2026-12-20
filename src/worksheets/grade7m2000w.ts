// Grade VII algebra after the workbook "Mate 2000+ Consolidare" (Paralela 45), part II, photographed by the user:
// chapter II, lesson 2 "Dependența funcțională, reprezentarea prin tabele, diagrame și grafice" (pp. 53–55, ex. 1–20)
// and lesson 3 "Elemente de statistică matematică" (pp. 56–61, ex. 1–13). Compared with the printed answers (pp. 177–180):
// they agree, except ex. 19 p. 178, where the book gives 3^4 functional relations and ignores "onto" (36). Every `verify` recomputes the answer by a different way than the solution (enumeration of the sets, brute force over
// all functions, exact fractions, sorted lists). Levels by the stars: lesson 2: ex. 1–6 = 1, 7–10 = 2, 11–20 = 3
// (*** and ****); lesson 3 is all * (level 1); the grouped mean and the unknown frequency are put at level 2, being
// harder than the rest of the lesson.
// Two kinds, appended to existing ones through `joins`: `vii-m2000-w-data` -> `vii-data` (tables, diagrams, medians,
// frequencies) and `vii-m2000-w-mean` -> `vii-weighted-mean` (the means of unions of groups, grouped data).
// Lesson 2: ex. 1 (which diagrams are functional relations, as pairs), 3 (table of y = ax), 4–6 (area, distance, circle),
// the worked example 2 p. 53 (rectangle of perimeter P), 7 (squares), 9 and 12 (what B must contain), 10 (|x|),
// 11 and 16 (a relation between two sets, is it functional), 14 (set of values of x^2 + 1), 15 (table of 2x - 5),
// 18–20 (number of functional relations: all, onto, one-to-one; checked by brute force).
// Lesson 3: ex. 1–5 (means of classes, ages, corrections), 6–7 (median), 8 (circular diagram: the angles), 9–12 (grouped
// frequency tables: modal class, percent, cumulative, and the mean from the class midpoints), 13 (series of marks:
// mean, mode, median).
// Left out: ex. 2 p. 54 and 8, 17 p. 54–55 (the student builds the diagrams, graphs and the rule himself), the drawing
// of the histograms and polygons of frequencies (ex. 9–13 p. 60–61: the drawing is the student's task, only the numbers
// read from the same tables are asked), 8 and 13 p. 55 (the same as `tableOfLaw`: y = -x, the table of a law).
// Book mistakes: none found. (Ex. 2 p. 60 is cut at the edge of the photo, it is read as: 10 students up by one point,
// 7 by two, one down by one, the mean from 8 to 9, how many students.)
// Figures: none, the charts to build are the student's task and the tables are in the statement.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { de, int, pick, shuffle, type Rng } from './tex'
import { q, qAdd, qDec, qDiv, qMul, qSub, qVal } from './ratUtil'
import { lines } from './grade7puisor5'

const range = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
const uniq = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b)
const par = (v: number) => (v < 0 ? `(${v})` : `${v}`)
const setTex = (xs: (number | string)[]) => `\\{${xs.join('; ')}\\}`
const andList = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} și ${xs[xs.length - 1]}`)
const num = (x: number) => String(Math.round(x * 10000) / 10000).replace('.', '{,}')
/** a table framed as in the book, the first cell of each row is its head */
const arr = (rows: string[][]) =>
  `$$\\begin{array}{|c|${rows[0].slice(1).map(() => 'c|').join('')}} \\hline ${rows.map((r) => r.join(' & ')).join(' \\\\ \\hline ')} \\\\ \\hline \\end{array}$$`
const lin = (a: number, b: number, v = 'x') => {
  const t = a === 1 ? v : a === -1 ? `-${v}` : `${a}${v}`
  return b === 0 ? t : b < 0 ? `${t} - ${-b}` : `${t} + ${b}`
}
/** a search that gives up after `tries` and uses a fixed instance, so that a constant rng cannot hang the loop */
function search<T>(tries: number, make: () => T | null, fallback: () => T): T {
  for (let i = 0; i < tries; i++) {
    const r = make()
    if (r) return r
  }
  return fallback()
}
/** n whole parts of `total`, each a positive multiple of `step` */
function split(rng: Rng, total: number, n: number, step: number): number[] {
  const units = total / step
  const cuts = shuffle(rng, range(1, units - 1)).slice(0, n - 1).sort((a, b) => a - b)
  return [...cuts, units].map((c, i) => (c - (i ? cuts[i - 1] : 0)) * step)
}
/** every tuple of length n over m values, as arrays of indices */
function* tuples(n: number, m: number): Generator<number[]> {
  const t = new Array(n).fill(0)
  for (;;) {
    yield [...t]
    let i = n - 1
    while (i >= 0 && t[i] === m - 1) t[i--] = 0
    if (i < 0) return
    t[i]++
  }
}
const finite = (d: number) => { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1 }
const ageTex = (months: number) => {
  const y = Math.floor(months / 12), m = months % 12
  const ani = y === 1 ? '1 an' : `${y} ani`
  return m === 0 ? ani : `${ani} și ${m === 1 ? 'o lună' : `${m} luni`}`
}
const sorted = (xs: number[]) => [...xs].sort((a, b) => a - b)
const interval = (lo: number, loStrict: boolean, hi: number, hiStrict: boolean, nonZero = false) =>
  range(lo + (loStrict ? 1 : 0), hi - (hiStrict ? 1 : 0)).filter((x) => !nonZero || x !== 0)
const ineq = (lo: number, loStrict: boolean, hi: number, hiStrict: boolean) => `${lo} ${loStrict ? '<' : '\\leq'} x ${hiStrict ? '<' : '\\leq'} ${hi}`
const setB = (dom: string, lo: number, ls: boolean, hi: number, hs: boolean) => `\\{x \\in ${dom} \\mid ${ineq(lo, ls, hi, hs)}\\}`

// ───────────────────────────── lesson 2, level 1 ─────────────────────────────

/** p. 54, ex. 3: the table of y = a·x on a set of numbers */
export function tableOfLaw(rng: Rng): Made {
  const a = pick(rng, [2, 3, 4, 5, -2, -3])
  const xs = uniq(shuffle(rng, range(-5, 6)).slice(0, int(rng, 4, 6)))
  const ys = xs.map((x) => a * x)
  return {
    text: `Fie mulțimea $A = ${setTex(xs)}$. Reprezentați printr-un tabel dependența funcțională $x \\to y$, unde $y = ${a} \\cdot x$.`,
    solution: lines(
      `Pentru fiecare $x \\in A$ calculăm $y = ${a} \\cdot x$: ${xs.map((x) => `$${a} \\cdot ${par(x)} = ${a * x}$`).join(', ')}.`,
      arr([['x', ...xs.map(String)], ['y', ...ys.map(String)]]),
    ),
    verify: () => xs.length === ys.length && xs.every((x, i) => ys[i] === a * x),
    noFig: true,
  }
}

/** p. 54, ex. 4, 5, 6: the table of a law taken from a formula or a story */
export function contextTable(rng: Rng): Made {
  const vs = uniq(shuffle(rng, range(2, 9)).slice(0, int(rng, 4, 6)))
  const kind = pick(rng, ['square', 'cyclist', 'circle', 'cube'] as const)
  const speed = int(rng, 4, 15)
  const head = vs.map((v) => `$${v}$`)
  let text: string, row1: string[], row2: string[], how: string, ok: boolean
  if (kind === 'square') {
    text = `Formula de calcul a ariei pătratului, $A = l^2$, este o dependență funcțională. Reprezentați această dependență prin tabel pentru valorile laturii de ${andList(vs.map((v) => `$${v}$ m`))}.`
    row1 = ['l \\text{ (m)}', ...vs.map(String)]
    row2 = ['A = l^2 \\text{ (m}^2\\text{)}', ...vs.map((v) => String(v * v))]
    how = `$A = l^2$: ${vs.map((v) => `$${v}^2 = ${v * v}$`).join(', ')}.`
    ok = vs.every((v, i) => Number(row2[i + 1]) === v ** 2)
  } else if (kind === 'cube') {
    text = `Formula de calcul a volumului cubului, $V = l^3$, este o dependență funcțională. Reprezentați această dependență prin tabel pentru muchiile de ${andList(vs.map((v) => `$${v}$ cm`))}.`
    row1 = ['l \\text{ (cm)}', ...vs.map(String)]
    row2 = ['V = l^3 \\text{ (cm}^3\\text{)}', ...vs.map((v) => String(v ** 3))]
    how = `$V = l^3$: ${vs.map((v) => `$${v}^3 = ${v ** 3}$`).join(', ')}.`
    ok = vs.every((v, i) => Number(row2[i + 1]) === v * v * v)
  } else if (kind === 'cyclist') {
    text = `Un biciclist merge cu viteza medie de $${speed}$ km pe oră. Scrieți dependența funcțională dedusă din problemă și distanțele parcurse în ${andList(vs.map((v) => `$${v}$ h`))}, cu ajutorul unui tabel.`
    row1 = ['t \\text{ (h)}', ...vs.map(String)]
    row2 = ['d = ' + speed + 't \\text{ (km)}', ...vs.map((v) => String(speed * v))]
    how = `Distanța este egală cu viteza înmulțită cu timpul: $d = ${speed} \\cdot t$. ${vs.map((v) => `$${speed} \\cdot ${v} = ${speed * v}$`).join(', ')}.`
    ok = vs.every((v, i) => Number(row2[i + 1]) === vs.slice(0, 0).concat(Array(speed).fill(v)).reduce((s, x) => s + x, 0))
  } else {
    text = `Dependența funcțională dintre raza $r$ a unui cerc și aria sa este dată de formula $A = \\pi r^2$. Reprezentați printr-un tabel această dependență pentru valorile razei de ${andList(vs.map((v) => `$${v}$ m`))}.`
    row1 = ['r \\text{ (m)}', ...vs.map(String)]
    row2 = ['A = \\pi r^2 \\text{ (m}^2\\text{)}', ...vs.map((v) => `${v * v}\\pi`)]
    how = `$A = \\pi r^2$: ${vs.map((v) => `$\\pi \\cdot ${v}^2 = ${v * v}\\pi$`).join(', ')}.`
    ok = vs.every((v, i) => row2[i + 1] === `${v * v}\\pi`)
  }
  void head
  return { text, solution: lines(how, arr([row1, row2])), verify: () => ok, noFig: true }
}

/** p. 54, ex. 1: which of the relations (given by arrows) are functional */
export function whichFunctional(rng: Rng): Made {
  const A = uniq(shuffle(rng, range(1, 9)).slice(0, 4))
  const B = ['a', 'b', 'c', 'd']
  const nOk = int(rng, 1, 2)
  const kinds = shuffle(rng, [...Array(nOk).fill('ok'), ...Array(4 - nOk).fill(0).map(() => pick(rng, ['missing', 'double']))] as string[])
  const rels: [number, string][][] = kinds.map((k) => {
    const pairs: [number, string][] = A.map((x) => [x, pick(rng, B)])
    if (k === 'missing') pairs.splice(int(rng, 0, 3), 1)
    if (k === 'double') {
      const i = int(rng, 0, 3)
      pairs.splice(i, 0, [A[i], B.filter((b) => b !== pairs[i][1])[int(rng, 0, 2)]])
    }
    return pairs
  })
  const isFunc = (pairs: [number, string][]) => A.every((x) => new Set(pairs.filter((p) => p[0] === x).map((p) => p[1])).size === 1)
  const why = (pairs: [number, string][]) => {
    const miss = A.filter((x) => pairs.every((p) => p[0] !== x))
    const dbl = A.filter((x) => new Set(pairs.filter((p) => p[0] === x).map((p) => p[1])).size > 1)
    return miss.length ? `elementul $${miss[0]}$ nu are corespondent` : dbl.length ? `elementului $${dbl[0]}$ îi corespund două elemente` : 'fiecărui element din $A$ îi corespunde exact un element din $B$'
  }
  return {
    text: `Fie $A = ${setTex(A)}$ și $B = ${setTex(B)}$. Relațiile $R_1$, $R_2$, $R_3$, $R_4$ de la $A$ la $B$ sunt date prin săgeți:\n\n${rels.map((r, i) => `$R_${i + 1}$: ${r.map(([x, y]) => `$${x} \\to ${y}$`).join(', ')}`).join('\n\n')}\n\nCare dintre ele reprezintă o relație funcțională de la $A$ la $B$?`,
    solution: lines(
      'O relație este funcțională dacă oricărui element din $A$ îi corespunde un singur element din $B$.',
      ...rels.map((r, i) => `$R_${i + 1}$: ${why(r)}, deci ${isFunc(r) ? 'este' : 'nu este'} funcțională.`),
      `Sunt funcționale: ${rels.map((r, i) => (isFunc(r) ? `$R_${i + 1}$` : '')).filter(Boolean).join(', ')}.`,
    ),
    verify: () => rels.map(isFunc).every((f, i) => f === (kinds[i] === 'ok')) && rels.some(isFunc) && rels.some((r) => !isFunc(r)),
    noFig: true,
  }
}

/** p. 53, worked example 2: the sides of a rectangle of given perimeter */
export function rectangleLaw(rng: Rng): Made {
  const P = 2 * int(rng, 8, 24), h = P / 2
  const ls = uniq(shuffle(rng, range(1, h - 1)).slice(0, 4))
  return {
    text: `Perimetrul unui dreptunghi este egal cu $${P}$ m. a) Exprimați lungimea dreptunghiului în funcție de lățime. b) Calculați lungimea în cazurile în care lățimea ia valorile ${andList(ls.map((l) => `$${l}$ m`))} și scrieți datele într-un tabel.`,
    solution: lines(
      `a) $\\mathcal{P} = 2(L + l) \\Leftrightarrow 2(L + l) = ${P} \\Leftrightarrow L + l = ${h} \\Leftrightarrow L = ${h} - l$.`,
      `b) ${ls.map((l) => `pentru $l = ${l}$: $L = ${h} - ${l} = ${h - l}$`).join('; ')}.`,
      arr([['l \\text{ (m)}', ...ls.map(String)], ['L \\text{ (m)}', ...ls.map((l) => String(h - l))]]),
    ),
    verify: () => ls.every((l) => l > 0 && h - l > 0 && 2 * (h - l + l) === P),
    noFig: true,
  }
}

// ───────────────────────────── lesson 2, level 2 ─────────────────────────────

/** p. 54, ex. 7: y = x^2, which elements of B are values */
export function squareValues(rng: Rng): Made {
  const lo = -int(rng, 2, 4), hi = int(rng, 1, 3)
  const A = range(lo, hi)
  const imgs = uniq(A.map((x) => x * x))
  const extras = uniq(shuffle(rng, [2, 3, 5, 6, 7, 8, 10, 11]).filter((e) => e < Math.max(...imgs) + 4).slice(0, 2))
  const B = uniq([...imgs, ...extras])
  const unused = B.filter((b) => !A.some((x) => x * x === b))
  return {
    text: `Fie mulțimile $A = ${setTex(A)}$ și $B = ${setTex(B)}$. Scrieți tabelul dependenței funcționale $x \\to y$, unde $y = x^2$, și precizați care elemente ale lui $B$ nu corespund niciunui element din $A$.`,
    solution: lines(
      `${A.map((x) => `$(${x})^2 = ${x * x}$`).join(', ')}.`,
      arr([['x', ...A.map(String)], ['y = x^2', ...A.map((x) => String(x * x))]]),
      `Valorile lui $y$ sunt $${setTex(imgs)}$. Elementele lui $B$ care nu corespund niciunui $x$: $${setTex(unused)}$.`,
    ),
    verify: () => unused.length >= 1 && unused.every((b) => A.every((x) => x * x !== b)) && imgs.every((v) => B.includes(v)) && unused.length === B.length - imgs.length,
    noFig: true,
  }
}

/** p. 55, ex. 9: A = {x in Z* | -p < x < q}, y = x + b: what must B contain */
export function mustContain(rng: Rng): Made {
  const p = int(rng, 3, 6), r = int(rng, 3, 6), b = pick(rng, [1, 2, 3, 4, -1, -2, -3])
  const A = interval(-p, true, r, true, true)
  const ys = A.map((x) => x + b)
  return {
    text: `Fie $A = ${setB('\\mathbb{Z}^*', -p, true, r, true)}$ și o mulțime $B$. Se stabilește o dependență funcțională de la $A$ la $B$ prin regula $x \\to y$, unde $y = ${lin(1, b)}$. Ce elemente trebuie să conțină mulțimea $B$?`,
    solution: lines(
      `$x \\in \\mathbb{Z}^*$ și $${-p} < x < ${r}$, deci $A = ${setTex(A)}$ (fără $0$).`,
      `Pentru fiecare $x \\in A$ calculăm $y = ${lin(1, b)}$: ${A.map((x, i) => `$${x} \\to ${ys[i]}$`).join(', ')}.`,
      `$B$ trebuie să conțină cel puțin elementele $${setTex(ys)}$.`,
    ),
    verify: () => ys.length === A.length && !A.includes(0) && A.every((x, i) => ys[i] - x === b) && A.length === p + r - 2,
    noFig: true,
  }
}

/** p. 55, ex. 10: y = |x - c|, which elements of B correspond */
export function absImages(rng: Rng): Made {
  const c = pick(rng, [0, 0, 1, 2, -1])
  const A = uniq(shuffle(rng, range(-4, 4)).slice(0, int(rng, 4, 5)))
  const ys = A.map((x) => Math.abs(x - c))
  const top = Math.max(...ys) + int(rng, 1, 2)
  const B = range(0, top)
  const used = B.filter((b) => ys.includes(b))
  return {
    text: `Fie mulțimile $A = ${setTex(A)}$ și $B = ${setTex(B)}$. Se stabilește o dependență funcțională de la $A$ la $B$ după regula $x \\to y$, unde $y = |${lin(1, -c)}|$. Care dintre elementele lui $B$ corespund acestei relații funcționale? Reprezentați relația într-un tabel.`,
    solution: lines(
      A.map((x) => `$|${par(x)} ${c < 0 ? '+' : '-'} ${par(Math.abs(c))}| = ${Math.abs(x - c)}$`).join(', ') + '.',
      arr([['x', ...A.map(String)], ['y', ...ys.map(String)]]),
      `Elementele lui $B$ care corespund: $${setTex(used)}$.`,
    ),
    verify: () => used.every((u) => A.some((x) => Math.abs(x - c) === u)) && used.length === uniq(ys).length && ys.every((y) => B.includes(y)),
    noFig: true,
  }
}

// ───────────────────────────── lesson 2, level 3 ─────────────────────────────

/** p. 55, ex. 11 and 16: is the rule a functional relation from A to B */
export function relationCheck(rng: Rng): Made {
  const want = rng() < 0.5
  const gen = () => {
    const al = -int(rng, 1, 4), ah = int(rng, 2, 5), bl = -int(rng, 2, 5), bh = int(rng, 2, 6)
    const als = rng() < 0.5, ahs = rng() < 0.5, bls = rng() < 0.5, bhs = rng() < 0.5
    const a = pick(rng, [1, 1, -1, -1, 2, -2]), b = int(rng, -2, 2)
    const A = interval(al, als, ah, ahs)
    if (A.length < 4) return null
    const inB = (y: number) => (bls ? y > bl : y >= bl) && (bhs ? y < bh : y <= bh)
    const ok = A.every((x) => inB(a * x + b))
    if (ok !== want) return null
    return { al, ah, bl, bh, als, ahs, bls, bhs, a, b }
  }
  const P = search(80, gen, () => ({ al: -3, ah: 4, bl: -4, bh: 4, als: false, ahs: true, bls: true, bhs: false, a: 1, b: 1 }))
  const { al, ah, bl, bh, als, ahs, bls, bhs, a, b } = P
  const A = interval(al, als, ah, ahs), B = interval(bl, bls, bh, bhs)
  const ys = A.map((x) => a * x + b)
  const bad = A.filter((_, i) => !B.includes(ys[i]))
  const law = lin(a, b)
  return {
    text: `Între mulțimile $A = ${setB('\\mathbb{Z}', al, als, ah, ahs)}$ și $B = ${setB('\\mathbb{Z}', bl, bls, bh, bhs)}$ se stabilește regula $x \\to y$, unde $y = ${law}$. Stabiliți dacă este o relație funcțională de la $A$ la $B$ și, în caz afirmativ, reprezentați-o printr-un tabel.`,
    solution: lines(
      `$A = ${setTex(A)}$, $B = ${setTex(B)}$.`,
      `Valorile lui $y = ${law}$: ${A.map((x, i) => `$${x} \\to ${ys[i]}$`).join(', ')}.`,
      bad.length
        ? `Pentru $x = ${bad[0]}$ se obține $y = ${a * bad[0] + b} \\notin B$, deci regula nu definește o dependență funcțională de la $A$ la $B$.`
        : lines('Toate valorile lui $y$ aparțin lui $B$, deci este o dependență funcțională.', arr([['x', ...A.map(String)], ['y', ...ys.map(String)]])),
    ),
    verify: () => {
      const inB = (y: number) => (bls ? y > bl : y >= bl) && (bhs ? y < bh : y <= bh)
      return A.every((x) => (als ? x > al : x >= al) && (ahs ? x < ah : x <= ah)) && (bad.length === 0) === A.every((x) => inB(a * x + b))
    },
    noFig: true,
  }
}

/** p. 55, ex. 12: A = {x in Z* | -p <= x < q}, y = c - a x: what B must contain */
export function mustContainNeg(rng: Rng): Made {
  const p = int(rng, 3, 6), r = int(rng, 3, 6), c = int(rng, 2, 8), a = pick(rng, [1, 1, 2, 3])
  const A = interval(-p, false, r, true, true)
  const ys = A.map((x) => c - a * x)
  const law = a === 1 ? `${c} - x` : `${c} - ${a}x`
  return {
    text: `Fie $A = ${setB('\\mathbb{Z}^*', -p, false, r, true)}$ și o mulțime $B$. De la $A$ la $B$ se stabilește o relație funcțională după regula $x \\to y$, unde $y = ${law}$. Ce elemente conține $B$ în mod obligatoriu?`,
    solution: lines(
      `$A = ${setTex(A)}$ (numerele întregi nenule de la $${-p}$ inclusiv până la $${r}$ exclusiv).`,
      `${A.map((x, i) => `$${c} - ${a === 1 ? '' : `${a} \\cdot `}${par(x)} = ${ys[i]}$`).join(', ')}.`,
      `$B$ conține în mod obligatoriu elementele $${setTex(uniq(ys))}$.`,
    ),
    verify: () => A.length === p + r - 1 && !A.includes(0) && ys.every((y, i) => y + a * A[i] === c),
    noFig: true,
  }
}

/** p. 55, ex. 14: the set of values of y = a x^2 + b */
export function quadraticValueSet(rng: Rng): Made {
  const a = pick(rng, [1, 1, 2, -1]), b = int(rng, -3, 3)
  const lo = -int(rng, 2, 4), hi = int(rng, 1, 4)
  const A = range(lo, hi)
  const ys = A.map((x) => a * x * x + b)
  const vals = uniq(ys)
  const law = `${a === 1 ? '' : a === -1 ? '-' : a}x^2${b === 0 ? '' : b < 0 ? ` - ${-b}` : ` + ${b}`}`
  return {
    text: `Fie dependența funcțională $x \\to y$ de la mulțimea $A = ${setTex(A)}$ la $\\mathbb{Z}$, dată prin formula $y = ${law}$. Determinați mulțimea valorilor pe care le poate lua $y$ și scrieți dependența într-un tabel. Câte elemente are mulțimea valorilor?`,
    solution: lines(
      `${A.map((x, i) => `$x = ${x}$: $y = ${a === 1 ? '' : a === -1 ? '-' : `${a} \\cdot `}${par(x)}^2${b === 0 ? '' : b < 0 ? ` - ${-b}` : ` + ${b}`} = ${ys[i]}$`).join('; ')}.`,
      arr([['x', ...A.map(String)], ['y', ...ys.map(String)]]),
      `Mulțimea valorilor lui $y$ este $${setTex(vals)}$, adică $${vals.length}$ elemente (valorile egale se scriu o singură dată).`,
    ),
    verify: () => {
      const s = new Set<number>()
      for (const x of A) s.add(a * Math.pow(x, 2) + b)
      return s.size === vals.length && vals.every((v) => s.has(v)) && vals.length < A.length
    },
    noFig: true,
  }
}

/** p. 55, ex. 15: the table of y = ax - b on a set of whole numbers, the negative values */
export function tableLinear(rng: Rng): Made {
  const a = int(rng, 2, 4), b = int(rng, 1, 9)
  const xs = uniq(shuffle(rng, range(1, 12)).slice(0, int(rng, 5, 7)))
  const ys = xs.map((x) => a * x - b)
  const neg = ys.filter((y) => y < 0)
  return {
    text: `Fie mulțimea $A = ${setTex(xs)}$. Prezentați printr-un tabel dependența funcțională $x \\to y$ dintre mulțimea $A$ și $\\mathbb{Z}$ dată prin regula $y = ${a}x - ${b}$. Câte dintre valorile lui $y$ sunt numere negative și care este suma tuturor valorilor?`,
    solution: lines(
      `${xs.map((x, i) => `$${a} \\cdot ${x} - ${b} = ${ys[i]}$`).join(', ')}.`,
      arr([['x', ...xs.map(String)], ['y', ...ys.map(String)]]),
      `Valori negative: $${neg.length}$${neg.length ? ` (${neg.map((y) => `$${y}$`).join(', ')})` : ''}. Suma valorilor: $${ys.map(par).join(' + ')} = ${sum(ys)}$.`,
    ),
    verify: () => ys.every((y, i) => (y + b) / a === xs[i]) && neg.length === ys.filter((y) => y < 0).length && sum(ys) === a * sum(xs) - b * xs.length,
    noFig: true,
  }
}

/** p. 55, ex. 18: how many functional relations between two sets */
export function countRelations(rng: Rng): Made {
  const n = int(rng, 2, 4), m = int(rng, 2, 4)
  const A = range(1, n), B = 'abcd'.slice(0, m).split('')
  const brute = (from: number, to: number) => { let c = 0; for (const t of tuples(from, to)) if (t.length === from) c++; return c }
  const mn = m ** n, nm = n ** m
  return {
    text: `Dacă mulțimea $A$ are $n$ elemente și mulțimea $B$ are $m$ elemente, atunci există $m^n$ relații funcționale de la $A$ la $B$. Pentru $A = ${setTex(A)}$ și $B = ${setTex(B)}$ calculați numărul relațiilor funcționale de la $A$ la $B$ și al celor de la $B$ la $A$.`,
    solution: lines(
      `De la $A$ la $B$: fiecare dintre cele $${n}$ elemente ale lui $A$ poate avea ca imagine oricare dintre cele $${m}$ elemente ale lui $B$, deci $${m}^${n} = ${mn}$ relații.`,
      `De la $B$ la $A$: fiecare dintre cele $${m}$ elemente ale lui $B$ poate avea ca imagine oricare dintre cele $${n}$ elemente ale lui $A$, deci $${n}^${m} = ${nm}$ relații.`,
    ),
    verify: () => brute(n, m) === mn && brute(m, n) === nm,
    noFig: true,
  }
}

/** p. 55, ex. 19: how many functional relations with every element of B used (onto) */
export function surjectiveCount(rng: Rng): Made {
  const [n, m] = pick(rng, [[4, 3], [4, 2], [5, 2], [3, 2], [5, 3], [3, 3]] as const)
  const A = uniq(shuffle(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n)), B = 'abc'.slice(0, m).split('')
  const C = (k: number): number => (k === 0 ? 1 : (C(k - 1) * (m - k + 1)) / k)
  let count = 0
  for (const t of tuples(n, m)) if (new Set(t).size === m) count++
  let ie = 0
  for (let k = 0; k <= m; k++) ie += (k % 2 ? -1 : 1) * C(k) * (m - k) ** n
  return {
    text: `Se dau mulțimile $A = ${setTex(A)}$ și $B = ${setTex(B)}$. Câte relații funcționale de la $A$ la $B$ există astfel încât fiecare element din $B$ să corespundă cel puțin unui element din $A$?`,
    solution: lines(
      `Numărul tuturor relațiilor funcționale de la $A$ la $B$ este $${m}^${n} = ${m ** n}$.`,
      `Scădem relațiile în care cel puțin un element din $B$ nu este folosit: ${m === 2 ? `două elemente lipsesc câte una singură, în $2 \\cdot 1^${n} = 2$ relații (toate valorile egale cu $a$ sau toate egale cu $b$)` : `se exclud cele în care lipsește un element, apoi se adaugă cele în care lipsesc două (principiul includerii și excluderii): $${m ** n} - ${m} \\cdot ${m - 1}^${n}${m === 3 ? ` + 3 \\cdot 1^${n}` : ''}$`}.`,
      `Rezultat: $${ie}$ relații.`,
    ),
    verify: () => count === ie && count > 0,
    noFig: true,
  }
}

/** p. 55, ex. 20: how many relations send distinct elements to distinct elements */
export function injectiveCount(rng: Rng): Made {
  const n = int(rng, 2, 4), m = int(rng, n + 1, 5)
  const A = uniq(shuffle(rng, [2, 4, 6, 8, 10, 12]).slice(0, n)), B = uniq(shuffle(rng, [1, 3, 5, 7, 9, 11, 13]).slice(0, m))
  let count = 0
  for (const t of tuples(n, m)) if (new Set(t).size === n) count++
  let prod = 1
  for (let i = 0; i < n; i++) prod *= m - i
  return {
    text: `Se dau mulțimile $A = ${setTex(A)}$ și $B = ${setTex(B)}$. Câte relații funcționale de la $A$ la $B$ există astfel încât oricăror două elemente diferite din $A$ să le corespundă două elemente diferite din $B$?`,
    solution: lines(
      `Primul element din $A$ poate avea ${m} imagini, al doilea doar ${m - 1} (nu poate lua aceeași imagine), ${n > 2 ? `al treilea ${m - 2}` : ''}${n > 3 ? `, al patrulea ${m - 3}` : ''}.`,
      `Numărul relațiilor: $${Array.from({ length: n }, (_, i) => m - i).join(' \\cdot ')} = ${prod}$.`,
    ),
    verify: () => count === prod,
    noFig: true,
  }
}

// ───────────────────────────── lesson 3, level 1 (data kind) ─────────────────────────────

/** p. 60, ex. 6: the median of an odd number of weights */
export function medianOdd(rng: Rng): Made {
  const n = pick(rng, [7, 9, 11])
  const xs = Array.from({ length: n }, () => int(rng, 52, 74))
  const s = sorted(xs), med = s[(n - 1) / 2]
  return {
    text: `Măsurând greutatea unui grup de ${n} elevi s-au obținut următoarele date, în kilograme: ${xs.join(', ')}. Determinați greutatea medie a unui elev din grupul considerat, cu ajutorul medianei.`,
    solution: lines(
      `Ordonăm crescător datele: ${s.join(', ')}.`,
      `Numărul datelor este impar, $${n}$, deci mediana este valoarea din mijloc, a ${(n + 1) / 2}-a: $${med}$ kg.`,
      `Greutatea medie a unui elev este $${med}$ kg.`,
    ),
    verify: () => xs.filter((x) => x < med).length <= (n - 1) / 2 && xs.filter((x) => x > med).length <= (n - 1) / 2 && xs.includes(med),
    noFig: true,
  }
}

/** p. 60, ex. 7: the median of an even number of heights */
export function medianEven(rng: Rng): Made {
  const n = pick(rng, [6, 8, 10])
  const cs = Array.from({ length: n }, () => int(rng, 160, 190))
  const s = sorted(cs), lo = s[n / 2 - 1], hi = s[n / 2]
  const f2 = (c: number) => `${Math.floor(c / 100)}{,}${String(c % 100).padStart(2, '0')}`
  const med = qDec(q(lo + hi, 200))
  return {
    text: `Măsurând înălțimea unui grup de ${n} elevi s-au obținut următoarele rezultate, în metri: ${cs.map((c) => `$${f2(c)}$`).join('; ')}. Determinați înălțimea medie a unui elev din grupul considerat, cu ajutorul medianei.`,
    solution: lines(
      `Ordonăm crescător: ${s.map((c) => `$${f2(c)}$`).join('; ')}.`,
      `Numărul datelor este par, deci mediana este media aritmetică a celor două valori din mijloc, a ${n / 2}-a și a ${n / 2 + 1}-a: $\\frac{${f2(lo)} + ${f2(hi)}}{2} = ${med}$ m.`,
    ),
    verify: () => cs.filter((c) => c <= lo).length >= n / 2 && cs.filter((c) => c >= hi).length >= n / 2 && cs.filter((c) => c < lo).length < n / 2 && cs.filter((c) => c > hi).length < n / 2,
    noFig: true,
  }
}

const CIRCLE_ITEMS: [string, string[]][] = [
  ['absolvenți ai unui colegiu', ['doresc să urmeze Politehnica', 'doresc să studieze dreptul', 'doresc să studieze medicina', 'doresc să studieze matematica', 'doresc să studieze economia']],
  ['elevi ai unei școli', ['preferă fotbalul', 'preferă baschetul', 'preferă handbalul', 'preferă înotul', 'preferă tenisul']],
  ['participanți la o excursie', ['aleg muntele', 'aleg marea', 'aleg un oraș vechi', 'aleg o stațiune balneară', 'aleg delta']],
]
/** p. 59 and 60, ex. 8: the angles of a circular diagram */
export function circleAngles(rng: Rng): Made {
  const T = pick(rng, [100, 200, 250, 400, 500]), k = int(rng, 4, 5)
  const [who, items] = pick(rng, CIRCLE_ITEMS)
  const cs = split(rng, T, k, 5)
  const its = shuffle(rng, items).slice(0, k)
  const ang = cs.map((c) => q(c * 360, T)), pct = cs.map((c) => q(c * 100, T))
  return {
    text: `Dintre cei ${de(T)} ${who}, ${andList(cs.map((c, i) => `$${c}$ ${its[i]}`))}. Reprezentați aceste date sub forma unei diagrame circulare: calculați măsura unghiului la centru al fiecărui sector și procentul corespunzător.`,
    solution: lines(
      `Un sector cu $n$ elemente are măsura $\\frac{n}{${T}} \\cdot 360^\\circ$ și procentul $\\frac{n}{${T}} \\cdot 100\\%$.`,
      ...cs.map((c, i) => `${its[i]}: $\\frac{${c}}{${T}} \\cdot 360^\\circ = ${qDec(ang[i])}^\\circ$ ($${qDec(pct[i])}\\%$).`),
      `Verificare: suma unghiurilor este $360^\\circ$.`,
    ),
    verify: () => sum(cs) === T && Math.abs(ang.reduce((s, a) => s + qVal(a), 0) - 360) < 1e-9 && Math.abs(pct.reduce((s, a) => s + qVal(a), 0) - 100) < 1e-9 && cs.every((c, i) => Math.abs(qVal(ang[i]) - (c / T) * 360) < 1e-9),
    noFig: true,
  }
}

const GROUP_CTX = [
  { head: 'Talia (cm)', who: 'elevi', n: 'Nr. elevi', what: 'după talie', lo: [140, 160], w: [3, 4, 5], unit: 'cm' },
  { head: 'Greutatea (kg)', who: 'sportivi', n: 'Nr. sportivi', what: 'după greutate', lo: [55, 75], w: [3, 4, 5], unit: 'kg' },
]
/** p. 60, ex. 9–11: a grouped frequency table, modal class, percent, cumulative */
export function groupedClasses(rng: Rng): Made {
  const c = pick(rng, GROUP_CTX)
  const T = pick(rng, [100, 200, 250, 400]), k = 6, w = pick(rng, c.w), lo0 = int(rng, c.lo[0], c.lo[1])
  const f = search(60, () => {
    const g = split(rng, T, k, 5)
    return g.filter((x) => x === Math.max(...g)).length === 1 && Math.min(...g) >= 10 ? g : null
  }, () => [10, 20, 40, 15, 10, T - 95])
  const cls = f.map((_, i) => [lo0 + i * w, lo0 + i * w + w - 1])
  const mx = Math.max(...f), mi = f.indexOf(mx)
  const j = int(rng, 1, 3), upTo = cls[j][1], cum = sum(f.slice(0, j + 1))
  const pct = q(mx * 100, T)
  return {
    text: `Distribuția a ${de(T)} ${c.who} ${c.what} este dată în tabelul de mai jos. ${'Determinați clasa modală (cea cu frecvența cea mai mare), ce procent din total reprezintă ea și câți dintre ei au '}${c.head.startsWith('Talia') ? 'talia' : 'greutatea'} de cel mult $${upTo}$ ${c.unit}. (Histograma și poligonul frecvențelor se construiesc pe baza acestui tabel.)\n\n${arr([[`\\text{${c.head}}`, ...cls.map(([a, b]) => `\\text{${a}-${b}}`)], [`\\text{${c.n}}`, ...f.map(String)]])}`,
    solution: lines(
      `Clasa modală este cea cu frecvența cea mai mare, $${mx}$: ${cls[mi][0]}–${cls[mi][1]} ${c.unit}.`,
      `Procentul: $\\frac{${mx}}{${T}} \\cdot 100\\% = ${qDec(pct)}\\%$.`,
      `Cel mult $${upTo}$ ${c.unit} au cei din primele ${j + 1} clase: $${f.slice(0, j + 1).join(' + ')} = ${cum}$ ${c.who}.`,
    ),
    verify: () => sum(f) === T && f.filter((x) => x === mx).length === 1 && cls[mi][0] === lo0 + mi * w && cum === f.filter((_, i) => cls[i][1] <= upTo).reduce((s, x) => s + x, 0) && Math.abs(qVal(pct) - (mx / T) * 100) < 1e-9,
    noFig: true,
  }
}

/** p. 61, ex. 13: a series of marks with frequencies: mean, mode, median */
export function gradesSeries(rng: Rng): Made {
  const N = pick(rng, [20, 25, 32, 40, 50])
  const m0 = pick(rng, [1, 4, 4, 5]), marks = range(m0, 10)
  const cnt = search(80, () => {
    const g = split(rng, N, marks.length, 1)
    return g.filter((x) => x === Math.max(...g)).length === 1 ? g : null
  }, () => marks.map((_, i) => (i === 3 ? N - (marks.length - 1) : 1)))
  const S = sum(cnt.map((c, i) => c * marks[i]))
  const mean = q(S, N)
  const list = marks.flatMap((g, i) => Array(cnt[i]).fill(g)) as number[]
  const mode = marks[cnt.indexOf(Math.max(...cnt))]
  const med = N % 2 ? q(list[(N - 1) / 2]) : q(list[N / 2 - 1] + list[N / 2], 2)
  const cum = marks.map((_, i) => sum(cnt.slice(0, i + 1)))
  const medAt = N % 2 ? `a ${(N + 1) / 2}-a` : `a ${N / 2}-a și a ${N / 2 + 1}-a`
  return {
    text: `Situația notelor la matematică ale unei clase de ${de(N)} elevi este dată în tabelul următor.\n\n${arr([['\\text{Nota}', ...marks.map(String)], ['\\text{Nr. elevi}', ...cnt.map(String)]])}\n\nDeterminați media, moda și mediana seriei de note. (Histograma și poligonul frecvențelor se construiesc pe baza tabelului.)`,
    solution: lines(
      `Media: $\\frac{${marks.map((g, i) => `${g} \\cdot ${cnt[i]}`).join(' + ')}}{${N}} = \\frac{${S}}{${N}} = ${qDec(mean)}$.`,
      `Moda (valoarea cu frecvența cea mai mare) este nota $${mode}$, apărută de $${Math.max(...cnt)}$ ori.`,
      `Numărul datelor este ${N % 2 ? 'impar' : 'par'}; după ordonarea notelor, mediana este ${N % 2 ? 'valoarea de pe locul' : 'media valorilor de pe locurile'} ${medAt}. Frecvențele cumulate: ${marks.map((g, i) => `până la nota ${g}: ${cum[i]}`).join('; ')}. Mediana este $${qDec(med)}$.`,
    ),
    verify: () => list.length === N && Math.abs(list.reduce((s, x) => s + x, 0) / N - qVal(mean)) < 1e-9 && finite(mean[1]) && cnt.filter((c) => c === Math.max(...cnt)).length === 1 && Math.abs(qVal(med) - (N % 2 ? list[(N - 1) / 2] : (list[N / 2 - 1] + list[N / 2]) / 2)) < 1e-9,
    noFig: true,
  }
}

// ───────────────────────────── lesson 3 (mean kind) ─────────────────────────────

/** p. 59, ex. 1: the new mean of a class after some marks changed */
export function meanShift(rng: Rng): Made {
  const P = search(200, () => {
    const n = int(rng, 20, 40), m = int(rng, 6, 9), a = int(rng, 2, 4), b = int(rng, 3, 8)
    const d = 2 * a + b - 1
    const nm = q(m * n + d, n)
    return finite(nm[1]) && qVal(nm) <= 10 ? { n, m, a, b, d } : null
  }, () => ({ n: 30, m: 8, a: 2, b: 6, d: 9 }))
  const { n, m, a, b, d } = P
  const mean = q(m * n + d, n)
  return {
    text: `Într-o clasă sunt ${de(n)} elevi. Media clasei la matematică pe primul semestru al anului a fost $${m}$. Pe semestrul al II-lea, ${a} elevi și-au mărit media cu câte două puncte, ${b} cu câte un punct, un elev a scăzut cu un punct, iar ceilalți și-au păstrat media de pe primul semestru. Calculați media de pe semestrul al II-lea.`,
    solution: lines(
      `Suma mediilor pe semestrul I: $${n} \\cdot ${m} = ${n * m}$.`,
      `Modificarea sumei: $${a} \\cdot 2 + ${b} \\cdot 1 - 1 = ${d}$.`,
      `Suma pe semestrul al II-lea: $${n * m} + ${d} = ${n * m + d}$, deci media este $\\frac{${n * m + d}}{${n}} = ${qDec(mean)}$.`,
    ),
    verify: () => Math.abs(qVal(mean) - (m + (2 * a + b - 1) / n)) < 1e-9 && finite(mean[1]),
    noFig: true,
  }
}

/** p. 60, ex. 2: the size of the class from the rise of the mean */
export function classSize(rng: Rng): Made {
  const P = search(300, () => {
    const dm = pick(rng, [1, 1, 2]), m1 = int(rng, 6, 8), b = int(rng, 5, 12), a = int(rng, 6, 12)
    if ((a + 2 * b - 1) % dm) return null
    const n = (a + 2 * b - 1) / dm
    return n >= a + b + 3 ? { dm, m1, a, b, n } : null
  }, () => ({ dm: 1, m1: 8, a: 10, b: 7, n: 23 }))
  const { dm, m1, a, b, n } = P
  return {
    text: `Media la matematică a unei clase pe semestrul I a fost $${m1}$, iar pe al doilea $${m1 + dm}$. Creșterea mediei s-a datorat faptului că ${a} elevi au urcat cu câte un punct, ${b} elevi au urcat cu câte două puncte, un singur elev a scăzut cu un punct, iar ceilalți și-au păstrat media de pe semestrul I. Câți elevi sunt în clasă?`,
    solution: lines(
      `Suma mediilor crește cu $${a} \\cdot 1 + ${b} \\cdot 2 - 1 = ${a + 2 * b - 1}$.`,
      `Cu $n$ elevi, creșterea sumei este $n \\cdot (${m1 + dm} - ${m1}) = ${dm}n$, deci $${dm}n = ${a + 2 * b - 1}$ și $n = ${n}$.`,
      `În clasă sunt $${n}$ elevi.`,
    ),
    verify: () => n * (m1 + dm) === n * m1 + a + 2 * b - 1 && n > a + b + 1,
    noFig: true,
  }
}

/** p. 60, ex. 3: the mean age of a class from the means of girls and boys */
export function meanAge(rng: Rng): Made {
  const P = search(300, () => {
    const u = int(rng, 3, 8), g = u * pick(rng, [1, 2, 3]), b = u * pick(rng, [1, 1, 2]), mg = 12 * int(rng, 15, 17) + int(rng, 0, 11), mb = 12 * int(rng, 15, 17) + int(rng, 0, 11)
    return mg !== mb && (g * mg + b * mb) % (g + b) === 0 ? { g, b, mg, mb } : null
  }, () => ({ g: 24, b: 12, mg: 197, mb: 203 }))
  const { g, b, mg, mb } = P
  const mc = (g * mg + b * mb) / (g + b)
  return {
    text: `Într-o clasă a X-a de liceu sunt ${de(g)} fete și ${de(b)} băieți. Media vârstei fetelor este de ${ageTex(mg)}, iar cea a băieților este de ${ageTex(mb)}. Care este vârsta medie a elevilor acestei clase?`,
    solution: lines(
      `Transformăm în luni: fetele $${mg}$ luni, băieții $${mb}$ luni.`,
      `Media: $\\frac{${g} \\cdot ${mg} + ${b} \\cdot ${mb}}{${g + b}} = \\frac{${g * mg + b * mb}}{${g + b}} = ${mc}$ luni, adică ${ageTex(mc)}.`,
    ),
    verify: () => Number.isInteger(mc) && Math.abs(mc * (g + b) - (g * mg + b * mb)) < 1e-9 && mc > Math.min(mg, mb) && mc < Math.max(mg, mb),
    noFig: true,
  }
}

/** p. 60, ex. 4: the number of girls and boys from the means */
export function girlsBoys(rng: Rng): Made {
  const P = search(400, () => {
    const g = int(rng, 8, 24), b = int(rng, 8, 24), mg = 12 * int(rng, 15, 17) + int(rng, 0, 11), mb = 12 * int(rng, 15, 17) + int(rng, 0, 11)
    if (mg === mb || (g * mg + b * mb) % (g + b)) return null
    return { g, b, mg, mb, mc: (g * mg + b * mb) / (g + b) }
  }, () => ({ g: 21, b: 14, mg: 194, mb: 199, mc: 196 }))
  const { g, b, mg, mb, mc } = P
  const N = g + b
  return {
    text: `Într-o clasă a X-a de liceu sunt ${de(N)} elevi. Media vârstei fetelor este de ${ageTex(mg)}, iar a băieților de ${ageTex(mb)}. Câți băieți și câte fete sunt în clasă, știind că media vârstei elevilor clasei este de ${ageTex(mc)}?`,
    solution: lines(
      `În luni: fete $${mg}$, băieți $${mb}$, clasa $${mc}$. Notăm cu $f$ numărul fetelor; sunt $${N} - f$ băieți.`,
      `$${mg}f + ${mb}(${N} - f) = ${N} \\cdot ${mc} \\Rightarrow ${mg - mb}f = ${N * mc - N * mb} \\Rightarrow f = ${g}$.`,
      `Sunt $${g}$ fete și $${b}$ băieți.`,
    ),
    verify: () => g + b === N && g * mg + b * mb === N * mc && g > 0 && b > 0,
    noFig: true,
  }
}

/** p. 60, ex. 5: the mean after some marks are raised */
export function examCorrection(rng: Rng): Made {
  const P = search(300, () => {
    const n = int(rng, 40, 90), cm = int(rng, 560, 920), r = int(rng, 8, 30)
    const exact = (cm * n + 100 * r) / n
    if (Math.abs(exact - Math.floor(exact) - 0.5) < 1e-6 || exact > 1000) return null
    return { n, cm, r }
  }, () => ({ n: 62, cm: 766, r: 22 }))
  const { n, cm, r } = P
  const f2 = (c: number) => `${Math.floor(c / 100)}{,}${String(c % 100).padStart(2, '0')}`
  const newC = Math.round((cm * n + 100 * r) / n)
  return {
    text: `Un profesor a corectat la examenul de evaluare națională ${n} de lucrări. Media notelor obținute a fost $${f2(cm)}$. În urma confruntării cu profesorul corector de la a doua corectare, el a decis să ridice nota cu un punct la ${r} de lucrări. Care este noua medie (rotunjită la sutimi)?`,
    solution: lines(
      `Suma notelor crește cu $${r} \\cdot 1 = ${r}$, deci media crește cu $\\frac{${r}}{${n}}$.`,
      `Noua medie: $${f2(cm)} + \\frac{${r}}{${n}} \\approx ${f2(cm)} + ${num(Math.round((r / n) * 10000) / 10000)} \\approx ${f2(newC)}$.`,
    ),
    verify: () => Math.abs(newC - ((cm * n + 100 * r) / n)) <= 0.5 + 1e-9 && newC > cm,
    noFig: true,
  }
}

/** p. 60, ex. 9–12 and p. 57: the mean of a grouped series from the midpoints of the classes */
export function groupedMean(rng: Rng): Made {
  const c = pick(rng, GROUP_CTX)
  const N = pick(rng, [20, 25, 40, 50, 100]), k = int(rng, 4, 6), w = pick(rng, [4, 6, 10]), lo0 = int(rng, c.lo[0], c.lo[1])
  const f = split(rng, N, k, 1)
  const cls = f.map((_, i) => [lo0 + i * w, lo0 + i * w + w - 1])
  const mids = cls.map(([a, b]) => q(a + b, 2))
  const S = mids.reduce((s, md, i) => qAdd(s, qMul(md, q(f[i]))), q(0))
  const mean = qDiv(S, q(N))
  return {
    text: `Distribuția a ${de(N)} ${c.who} ${c.what} este dată în tabelul următor. Calculați valoarea medie, folosind mijlocul fiecărei clase.\n\n${arr([[`\\text{${c.head}}`, ...cls.map(([a, b]) => `\\text{${a}-${b}}`)], [`\\text{${c.n}}`, ...f.map(String)]])}`,
    solution: lines(
      `Mijloacele claselor: ${cls.map(([a, b], i) => `$\\frac{${a} + ${b}}{2} = ${qDec(mids[i])}$`).join(', ')}.`,
      `Media: $\\frac{${mids.map((md, i) => `${qDec(md)} \\cdot ${f[i]}`).join(' + ')}}{${N}} = \\frac{${qDec(S)}}{${N}} = ${qDec(mean)}$ ${c.unit}.`,
    ),
    verify: () => sum(f) === N && Math.abs(qVal(mean) - cls.reduce((s, [a, b], i) => s + ((a + b) / 2) * f[i], 0) / N) < 1e-9 && finite(mean[1]),
    noFig: true,
  }
}

/** p. 61, ex. 13 turned around: a missing frequency from the mean */
export function unknownFrequency(rng: Rng): Made {
  const P = search(300, () => {
    const T = pick(rng, [20, 25, 40, 50]), marks = range(5, 10), gi = int(rng, 1, 4), g = marks[gi]
    const x = int(rng, 2, 8)
    const rest = split(rng, T - x, marks.length - 1, 1)
    const cnt = [...rest.slice(0, gi), x, ...rest.slice(gi)]
    if (rest.some((v) => v < 1)) return null
    if (sum(cnt.map((c, i) => c * marks[i])) === g * T) return null
    return { T, marks, g, gi, x, cnt }
  }, () => ({ T: 20, marks: range(5, 10), g: 7, gi: 2, x: 3, cnt: [2, 3, 3, 5, 4, 3] }))
  const { T, marks, g, gi, x, cnt } = P
  const S = sum(cnt.map((c, i) => c * marks[i]))
  const mean = q(S, T)
  const S0 = sum(cnt.map((c, i) => (i === gi ? 0 : c * marks[i]))), N0 = T - x
  return {
    text: `La o teză, notele unei clase au fost cele din tabel, unde $x$ este numărul elevilor cu nota $${g}$. Știind că media notelor clasei este $${qDec(mean)}$, aflați $x$.\n\n${arr([['\\text{Nota}', ...marks.map(String)], ['\\text{Nr. elevi}', ...cnt.map((c, i) => (i === gi ? 'x' : String(c)))]])}`,
    solution: lines(
      `Numărul elevilor este $${N0} + x$ și suma notelor $${S0} + ${g}x$.`,
      `$\\frac{${S0} + ${g}x}{${N0} + x} = ${qDec(mean)} \\Rightarrow ${S0} + ${g}x = ${qDec(qMul(mean, q(N0)))} + ${qDec(mean)}x \\Rightarrow ${qDec(qSub(q(g), mean))}x = ${qDec(qSub(qMul(mean, q(N0)), q(S0)))}$.`,
      `Deci $x = ${x}$.`,
    ),
    verify: () => {
      const xx = qDiv(qSub(qMul(mean, q(N0)), q(S0)), qSub(q(g), mean))
      return xx[1] === 1 && xx[0] === x && finite(mean[1]) && x >= 2 && sum(cnt) === T
    },
    noFig: true,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-w-data', label: 'Dependențe funcționale și statistică (Mate 2000+)', topic: 'Algebră', joins: 'vii-data',
    forms: {
      1: [tableOfLaw, contextTable, whichFunctional, rectangleLaw, medianOdd, medianEven, circleAngles, groupedClasses, gradesSeries],
      2: [squareValues, mustContain, absImages],
      3: [relationCheck, mustContainNeg, quadraticValueSet, tableLinear, countRelations, surjectiveCount, injectiveCount],
    },
  },
  {
    id: 'vii-m2000-w-mean', label: 'Media aritmetică în statistică (Mate 2000+)', topic: 'Algebră', joins: 'vii-weighted-mean',
    forms: {
      1: [meanShift, classSize, meanAge, girlsBoys, examCorrection],
      2: [groupedMean, unknownFrequency],
      3: [],
    },
  },
]
