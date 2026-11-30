// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), chapter 4 "Proporționalitate și organizarea datelor",
// photographed by the user on 28 November 2026 (`clasa6\Mate2000+ Consolidare (Paralela 45)\Partea I\Algebra\4 Proportionalitate si organizarea datelor`):
// lessons 4.1–4.6 (pp. 90–114) and the chapter tests (pp. 115–120).
// Levels follow the stars of the workbook (* = 1, ** = 2, *** and **** = 3); tests without stars go by content.
// 4.1–4.2 join `vi-proportion`; 4.3, 4.5, 4.6 join `vi-ratios`; 4.4 becomes the new kind `vi-data`.
// Skipped: definitions to fill in (4.1/1, 4.2/1), pure verbal justifications (4.1/17-18), olympiad algebra proofs (4.1/29-30),
// measuring printed maps with a ruler (4.6/I.1-5), and open-ended "give an example" prompts (4.5/15).
import type { Made } from './generators'
import { onCircle, type Fig, type Pt } from '../models/figure'
import { barChart, pieChart, table } from './figures5'
import { de, frac, gcd, int, pick, reduce, shuffle, type Rng } from './tex'
import type { GradeKind } from './grade6book1'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const show = (tex: string) => `$$${tex}$$`
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b
const lcmAll = (xs: number[]) => xs.reduce((a, b) => lcm(a, b), 1)
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b))
const num = (x: number, math = true) => {
  const s = String(Math.round(x * 10000) / 10000)
  return math ? s.replace('.', '{,}') : s.replace('.', ',')
}
const cf = (k: number) => (k === 1 ? '' : String(k))
const fracEq = (p: number, q: number) => `\\frac{${p}}{${q}}${reduce(p, q)[1] !== q ? ` = ${frac(p, q)}` : ''}`
const range = (lo: number, hi: number) => (hi < lo ? [] : Array.from({ length: hi - lo + 1 }, (_, i) => lo + i))
const coprime = (rng: Rng, max = 9, proper = false): [number, number] => {
  for (;;) {
    const [a, b] = [int(rng, 1, max), int(rng, 2, max)]
    if (a !== b && gcd(a, b) === 1 && (!proper || a < b)) return [a, b]
  }
}
const L = 'abcdefgh'

/** Format a positive rational number (finite decimal, periodic decimal, or integer) as Romanian textbook notation. */
interface RatSpec { n: number; d: number; tex: string; text: string }
const PERIODIC_POOL: RatSpec[] = [
  { n: 1, d: 3, tex: '0{,}(3)', text: '0,(3)' },
  { n: 2, d: 3, tex: '0{,}(6)', text: '0,(6)' },
  { n: 1, d: 6, tex: '0{,}1(6)', text: '0,1(6)' },
  { n: 5, d: 6, tex: '0{,}8(3)', text: '0,8(3)' },
  { n: 4, d: 3, tex: '1{,}(3)', text: '1,(3)' },
  { n: 5, d: 3, tex: '1{,}(6)', text: '1,(6)' },
  { n: 1, d: 4, tex: '0{,}25', text: '0,25' },
  { n: 1, d: 2, tex: '0{,}5', text: '0,5' },
  { n: 1, d: 5, tex: '0{,}2', text: '0,2' },
  { n: 2, d: 5, tex: '0{,}4', text: '0,4' },
  { n: 3, d: 10, tex: '0{,}3', text: '0,3' },
  { n: 1, d: 8, tex: '0{,}125', text: '0,125' },
]

/** A line chart on integer x labels and y grid lines (for temperatures or scores). */
function lineChart(labels: string[], values: number[], step: number, o: { xl?: string; yl?: string } = {}): Fig {
  const w = Math.max(320, labels.length * 36 + 64)
  const h = 210
  const ox = 44, oy = h - 32, y1 = 20
  const top = Math.ceil(Math.max(...values) / step) * step
  const X = (i: number) => ox + 20 + i * ((w - ox - 36) / Math.max(1, labels.length - 1))
  const Y = (v: number) => oy - (v / top) * (oy - y1 - 12)
  const grid: string[] = []
  const t: NonNullable<Fig['t']> = []
  for (let v = step; v <= top; v += step) {
    grid.push(`M${ox} ${Y(v).toFixed(1)} L${w - 14} ${Y(v).toFixed(1)}`)
    t.push({ at: [ox - 6, Y(v) + 4], s: String(v), anchor: 'end', size: 10 })
  }
  t.push({ at: [ox - 6, oy + 4], s: '0', anchor: 'end', size: 10 })
  const pts: Pt[] = values.map((v, i) => [X(i), Y(v)])
  const p: Record<string, Pt> = {}
  const l: Fig['l'] = {}
  pts.forEach((pt, i) => {
    p[`P${i}`] = pt
    l[`P${i}`] = ''
    t.push({ at: [pt[0], oy + 15], s: labels[i], size: 10 })
    grid.push(`M${pt[0].toFixed(1)} ${oy} L${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`)
  })
  const polyPath = pts.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' ')
  return {
    w, h, p, l,
    dot: Object.keys(p).join(' '),
    axes: { o: [ox, oy], x: [ox, w - 8], y: [oy, y1], xl: o.xl, yl: o.yl },
    path: [
      { d: grid.join(' '), dashed: true },
      { d: polyPath },
    ],
    t,
  }
}

/** Horizontal bar chart (e.g., books borrowed per weekday or student marks). */
function hbarChart(labels: string[], values: number[], step: number, o: { xl?: string; yl?: string } = {}): Fig {
  const rowH = 26
  const oy = labels.length * rowH + 22
  const h = oy + 34
  const ox = 78, x1 = 310
  const top = Math.ceil(Math.max(...values) / step) * step
  const X = (v: number) => ox + (v / top) * (x1 - ox - 18)
  const grid: string[] = []
  const t: NonNullable<Fig['t']> = []
  for (let v = step; v <= top; v += step) {
    grid.push(`M${X(v).toFixed(1)} 16 L${X(v).toFixed(1)} ${oy}`)
    t.push({ at: [X(v), oy + 15], s: String(v), size: 10 })
  }
  t.push({ at: [ox, oy + 15], s: '0', size: 10 })
  const bars = values.map((v, i) => {
    const y = oy - (i + 1) * rowH + 6
    const bw = Math.max(2, X(v) - ox)
    t.push({ at: [ox - 6, y + 11], s: labels[i], anchor: 'end', size: 10 })
    return { d: `M${ox} ${y} h${bw.toFixed(1)} v14 h${(-bw).toFixed(1)} Z`, hatch: true }
  })
  return {
    w: x1 + 20, h, p: {},
    axes: { o: [ox, oy], x: [ox, x1 + 10], y: [oy, 10], xl: o.xl, yl: o.yl },
    path: [{ d: grid.join(' '), dashed: true }, ...bars],
    t,
  }
}

/** A circle cut into sectors given by central angles in degrees (summing to 360), with labels inside/outside. */
function pieAnglesFig(angles: number[], names: string[], labels: string[], hatched: number[]): Fig {
  const r = 70
  const c: Pt = [115, 92]
  const pt = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`
  const start = angles.map((_, i) => angles.slice(0, i).reduce((s, a) => s + a, 0))
  const at = (deg: number) => onCircle(c, r, 90 - deg)
  const t: NonNullable<Fig['t']> = []
  angles.forEach((a, i) => {
    const mid = 90 - (start[i] + a / 2)
    const inside = onCircle(c, r * 0.56, mid)
    const outside = onCircle(c, r + 18, mid)
    if (names[i]) t.push({ at: [inside[0], inside[1] + 4], s: names[i], size: 11 })
    if (labels[i]) t.push({ at: [outside[0], outside[1] + 4], s: labels[i], size: 11 })
  })
  return {
    w: 230, h: 186, p: {},
    c: [{ at: c, r }],
    path: [
      ...hatched.map((i) => ({
        d: `M${pt(c)} L${pt(at(start[i]))} A${r} ${r} 0 ${angles[i] > 180 ? 1 : 0} 1 ${pt(at(start[i] + angles[i]))} Z`,
        hatch: true,
      })),
      { d: start.map((d) => `M${pt(c)} L${pt(at(d))}`).join(' ') },
    ],
    t,
  }
}

// ================= 4.1 Mărimi direct proporționale (joins vi-proportion) =================

/** Check whether a 2-row table is directly proportional and find k (p. 90, ex. 2). */
export function dpCheckTable(rng: Rng): Made {
  const xs = shuffle(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12]).slice(0, 5).sort((a, b) => a - b)
  const ok = rng() < 0.65
  const k = pick(rng, [2, 3, 4, 5, 6, 0.5, 1.5, 2.5])
  const ys = xs.map((x) => Math.round(x * k * 100) / 100)
  const badIdx = int(rng, 1, xs.length - 1)
  if (!ok) ys[badIdx] = ys[badIdx] + pick(rng, [1, 2, 3])
  const fig = table([
    ['x', ...xs.map((v) => num(v, false))],
    ['y', ...ys.map((v) => num(v, false))],
  ], { cell: 44, first: 42 })
  return {
    text: `Precizați argumentat dacă mărimile $x$ și $y$ ale căror valori sunt date în tabelul alăturat (unde pentru $x = ${num(xs[0])}$ avem $y = ${num(ys[0])}$) sunt direct proporționale și, în caz afirmativ, determinați coeficientul de proporționalitate $k = \\frac{y}{x}$.`,
    fig,
    solution: ok
      ? lines(
          'Calculăm raportul $\\frac{y}{x}$ pentru fiecare coloană:',
          show(xs.map((x, i) => `\\frac{${num(ys[i])}}{${num(x)}} = ${num(k)}`).join(',\\quad ')),
          `Toate rapoartele sunt egale, deci mărimile sunt direct proporționale, iar coeficientul de proporționalitate este $k = ${num(k)}$.`,
        )
      : lines(
          'Verificăm dacă rapoartele $\\frac{y}{x}$ sunt egale:',
          show(`\\frac{${num(ys[0])}}{${num(xs[0])}} = ${num(ys[0] / xs[0])}, \\quad \\text{dar} \\quad \\frac{${num(ys[badIdx])}}{${num(xs[badIdx])}} \\ne ${num(ys[0] / xs[0])}`),
          'Rapoartele nu sunt toate egale, deci mărimile nu sunt direct proporționale.',
        ),
    verify: () => (ok ? xs.every((x, i) => near(ys[i] / x, k)) : !near(ys[badIdx] / xs[badIdx], ys[0] / xs[0])),
  }
}

/** Fill in a directly proportional table with one given pair (p. 90, ex. 3). */
export function dpFillTable(rng: Rng): Made {
  const xs = shuffle(rng, [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15]).slice(0, 5).sort((a, b) => a - b)
  const k = pick(rng, [2, 3, 4, 5, 0.5, 1.5])
  const ys = xs.map((x) => Math.round(x * k * 100) / 100)
  const anchor = int(rng, 1, 3)
  // Keep one complete pair at `anchor`, and on each other column hide one cell
  const rowX = xs.map((x, i) => (i === anchor || i % 2 === 0 ? num(x, false) : '?'))
  const rowY = ys.map((y, i) => (i === anchor || i % 2 === 1 ? num(y, false) : '?'))
  const fig = table([['x', ...rowX], ['y', ...rowY]], { cell: 44, first: 42 })
  return {
    text: `Completați spațiile libere din tabelul alăturat, știind că $x$ și $y$ sunt mărimi direct proporționale (având perechea dată $x = ${num(xs[anchor])}$, $y = ${num(ys[anchor])}$).`,
    fig,
    solution: lines(
      `Din coloana completă avem raportul constant $\\frac{y}{x} = \\frac{${num(ys[anchor])}}{${num(xs[anchor])}} = ${num(k)}$, deci $y = ${num(k)}x$ și $x = \\frac{y}{${num(k)}}$.`,
      'Tabelul completat (perechile $(x, y)$):',
      xs.map((x, i) => `$(${num(x)},\\ ${num(ys[i])})$`).join(', '),
    ),
    verify: () => xs.every((x, i) => near(ys[i], k * x)),
  }
}

/** Ordered sets A and B directly proportional: find x and y (p. 90, ex. 4). */
export function dpOrderedSets(rng: Rng): Made {
  const [a, b, c] = shuffle(rng, [2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3)
  const k = int(rng, 2, 7)
  const [x, y, z] = [b * k, c * k, a * k]
  return {
    text: `Determinați $x$ și $y$, știind că mulțimile ordonate $A = (${a}, ${b}, ${c})$ și $B = (${z}, x, y)$ sunt direct proporționale.`,
    solution: lines(
      'Scriem șirul de rapoarte egale:',
      show(`\\frac{${a}}{${z}} = \\frac{${b}}{x} = \\frac{${c}}{y}`),
      show(`x = \\frac{${b} \\cdot ${z}}{${a}} = ${x}, \\quad y = \\frac{${c} \\cdot ${z}}{${a}} = ${y}`),
    ),
    verify: () => a * x === b * z && a * y === c * z,
  }
}

/** Two numbers directly proportional to p and q, given their product (p. 91, ex. 7). */
export function dpTwoProduct(rng: Rng): Made {
  const [p, q] = coprime(rng, 9)
  const k = int(rng, 2, 7)
  const [a, b] = [p * k, q * k]
  const prod = a * b
  return {
    text: `Aflați numerele naturale $a$ și $b$, știind că sunt direct proporționale cu ${p} și ${q}, iar produsul lor este ${prod}.`,
    solution: lines(
      `Notăm $\\frac{a}{${p}} = \\frac{b}{${q}} = k$, deci $a = ${cf(p)}k$ și $b = ${cf(q)}k$ ($k \\in \\mathbb{N}$).`,
      show(`${cf(p)}k \\cdot ${cf(q)}k = ${prod} \\Rightarrow ${p * q}k^2 = ${prod} \\Rightarrow k^2 = ${k * k} \\Rightarrow k = ${k}`),
      `Deci $a = ${a}$ și $b = ${b}$.`,
    ),
    verify: () => a * b === prod && a * q === b * p,
  }
}

/** Ordered (p, x, q) directly proportional to (y, r, s): find x+y and y-x (p. 91, ex. 9). */
export function dpThreePairSumDiff(rng: Rng): Made {
  const [p, x, q] = shuffle(rng, [2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3)
  const k = int(rng, 3, 14)
  const [y, r, s] = [p * k, x * k, q * k]
  return {
    text: `Numerele $${p}$, $x$, $${q}$ sunt direct proporționale cu numerele $y$, $${r}$, $${s}$. Calculați $x + y$ și $y - x$.`,
    solution: lines(
      'Din proporționalitatea directă:',
      show(`\\frac{${p}}{y} = \\frac{x}{${r}} = \\frac{${q}}{${s}} = \\frac{1}{${k}}`),
      show(`x = ${r} : ${k} = ${x}, \\quad y = ${p} \\cdot ${k} = ${y}`),
      show(`x + y = ${x + y}, \\quad y - x = ${y - x}`),
    ),
    verify: () => p * r === x * y && x * s === q * r,
  }
}

/** Three numbers directly proportional to p, q, r, given max - min or arithmetic mean (p. 91, ex. 12, 14). */
export function dpThreeDiffOrMean(rng: Rng): Made {
  const [p, q, r] = shuffle(rng, [2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).sort((a, b) => a - b)
  const useMean = rng() < 0.5
  const k = useMean ? 3 * int(rng, 2, 9) : int(rng, 3, 15)
  const [a, b, c] = [p * k, q * k, r * k]
  const given = useMean ? (a + b + c) / 3 : c - a
  return {
    text: useMean
      ? `Media aritmetică a trei numere este egală cu ${given}. Aflați numerele, știind că sunt direct proporționale cu ${p}, ${q} și ${r}.`
      : `Trei numere naturale sunt direct proporționale cu ${p}, ${q} și ${r}. Aflați numerele, știind că diferența dintre cel mai mare și cel mai mic este egală cu ${given}.`,
    solution: lines(
      `Notăm numerele cu $a = ${p}k$, $b = ${q}k$, $c = ${r}k$.`,
      useMean
        ? show(`\\frac{${p}k + ${q}k + ${r}k}{3} = ${given} \\Rightarrow ${p + q + r}k = ${3 * given} \\Rightarrow k = ${k}`)
        : show(`${r}k - ${p}k = ${given}${r - p === 1 ? '' : ` \\Rightarrow ${r - p}k = ${given}`} \\Rightarrow k = ${k}`),
      `Numerele sunt $a = ${a}$, $b = ${b}$ și $c = ${c}$.`,
    ),
    verify: () => (useMean ? (a + b + c) / 3 === given : c - a === given) && a / p === k && b / q === k && c / r === k,
  }
}

/** Three numbers directly proportional to p, q, r, given their product (p. 91, ex. 13). */
export function dpThreeProduct(rng: Rng): Made {
  const [p, q, r] = shuffle(rng, [1, 2, 3, 4, 5, 6]).slice(0, 3)
  const k = int(rng, 2, 5)
  const [a, b, c] = [p * k, q * k, r * k]
  const prod = a * b * c
  return {
    text: `Determinați numerele $a$, $b$ și $c$, știind că sunt direct proporționale cu ${p}, ${q} și ${r}, iar produsul lor este egal cu ${prod}.`,
    solution: lines(
      `Notăm $a = ${cf(p)}k$, $b = ${cf(q)}k$, $c = ${cf(r)}k$.`,
      show(`${cf(p)}k \\cdot ${cf(q)}k \\cdot ${cf(r)}k = ${prod} \\Rightarrow ${p * q * r}k^3 = ${prod} \\Rightarrow k^3 = ${k ** 3} \\Rightarrow k = ${k}`),
      `Deci $a = ${a}$, $b = ${b}$ și $c = ${c}$.`,
    ),
    verify: () => a * b * c === prod && a * q === b * p && b * r === c * q,
  }
}

/** a, b directly proportional to p and q: percentages and linear relation (p. 91, ex. 15). */
export function dpTwoPercentAndLinear(rng: Rng): Made {
  const [p, q] = pick(rng, [[5, 4], [4, 5], [2, 5], [5, 2], [4, 1], [5, 8], [8, 5], [2, 1]])
  const [m, n] = [int(rng, 2, 6), int(rng, 2, 6)]
  const k = int(rng, 4, 18)
  const [a, b] = [p * k, q * k]
  const S = m * a + n * b
  return {
    text: `Numerele $a$ și $b$ sunt direct proporționale cu ${p} și ${q}. Calculați: a) cât la sută din $a$ reprezintă $b$; b) cât la sută din $b$ reprezintă $a$; c) $a$ și $b$, știind că $${m}a + ${n}b = ${S}$.`,
    solution: lines(
      `Notăm $a = ${cf(p)}k$ și $b = ${cf(q)}k$ ($k \\ne 0$).`,
      `a) $\\frac{b}{a} \\cdot 100\\% = \\frac{${cf(q)}k}{${cf(p)}k} \\cdot 100\\% = ${num((q / p) * 100)}\\%$`,
      `b) $\\frac{a}{b} \\cdot 100\\% = \\frac{${cf(p)}k}{${cf(q)}k} \\cdot 100\\% = ${num((p / q) * 100)}\\%$`,
      `c) $${m} \\cdot ${cf(p)}k + ${n} \\cdot ${cf(q)}k = ${S} \\Rightarrow ${m * p + n * q}k = ${S} \\Rightarrow k = ${k}$, deci $a = ${a}$ și $b = ${b}$.`,
    ),
    verify: () => m * a + n * b === S && a * q === b * p,
  }
}

/** Two-digit number ab such that ab and ba are directly proportional to p and q (p. 91, ex. 16). */
export function dpTwoDigitReverse(rng: Rng): Made {
  const pairs: [number, number, number][] = []
  for (let ab = 12; ab <= 98; ab++) {
    const a = Math.floor(ab / 10), b = ab % 10
    if (b === 0 || a === b) continue
    const ba = 10 * b + a
    const [p, q] = reduce(ab, ba)
    // Check uniqueness for this (p, q)
    let count = 0
    for (let x = 10; x <= 99; x++) {
      const xa = Math.floor(x / 10), xb = x % 10
      if (xb === 0 || xa === xb) continue
      const rx = 10 * xb + xa
      if (x * q === rx * p) count++
    }
    if (count === 1 && p <= 15 && q <= 15) pairs.push([ab, p, q])
  }
  const [ab, p, q] = pick(rng, pairs)
  const ba = 10 * (ab % 10) + Math.floor(ab / 10)
  return {
    text: `Aflați numărul natural $\\overline{ab}$, știind că $\\overline{ab}$ și $\\overline{ba}$ sunt direct proporționale cu ${p} și ${q}.`,
    solution: lines(
      'Scriem proporția și trecem în baza 10:',
      show(`\\frac{\\overline{ab}}{${p}} = \\frac{\\overline{ba}}{${q}} \\Rightarrow ${q}(10a + b) = ${p}(10b + a)`),
      show(`${10 * q - p}a = ${10 * p - q}b \\Rightarrow \\frac{a}{b} = ${frac(10 * p - q, 10 * q - p)}`),
      `Cum $a$ și $b$ sunt cifre nenule, singura soluție este $a = ${Math.floor(ab / 10)}$, $b = ${ab % 10}$, adică $\\overline{ab} = ${ab}$.`,
    ),
    verify: () => ab * q === ba * p,
  }
}

/** x, y, z, m directly proportional to a, b, c, n: value of (x + py + qz)/(a + pb + qc) (p. 91, ex. 20). */
export function dpLinearRatioExpr(rng: Rng): Made {
  const [p, q] = [int(rng, 2, 7), int(rng, 2, 7)]
  const n = int(rng, 2, 8)
  const k = int(rng, 2, 9)
  const m = n * k
  return {
    text: `Calculați $\\frac{x + ${p}y + ${q}z}{a + ${p}b + ${q}c}$, știind că numerele $x$, $y$, $z$ și ${m} sunt direct proporționale cu numerele $a$, $b$, $c$ și, respectiv, ${n} ($a + ${p}b + ${q}c \\ne 0$).`,
    solution: lines(
      'Din proporționalitatea directă avem același raport:',
      show(`\\frac{x}{a} = \\frac{y}{b} = \\frac{z}{c} = \\frac{${m}}{${n}} = ${k}`),
      'Amplificăm al doilea raport cu ' + p + ', pe al treilea cu ' + q + ' și folosim șirul de rapoarte egale:',
      show(`\\frac{x}{a} = \\frac{${p}y}{${p}b} = \\frac{${q}z}{${q}c} = \\frac{x + ${p}y + ${q}z}{a + ${p}b + ${q}c} = ${k}`),
    ),
    verify: () => m / n === k,
  }
}

/** Three numbers directly proportional to repeating/finite decimals with known sum (p. 92, ex. 23–24). */
export function dpPeriodicSum(rng: Rng): Made {
  const specs = shuffle(rng, PERIODIC_POOL.slice(0, 8)).slice(0, 3)
  const D = lcmAll(specs.map((s) => s.d))
  const ws = specs.map((s) => (s.n * D) / s.d)
  const g = ws.reduce((a, b) => gcd(a, b))
  const m = int(rng, 2, 8)
  const [a, b, c] = ws.map((w) => (w / g) * m)
  const S = a + b + c
  return {
    text: `Suma a trei numere este ${S}. Aflați numerele, știind că sunt direct proporționale cu $${specs[0].tex}$, $${specs[1].tex}$ și, respectiv, $${specs[2].tex}$.`,
    solution: lines(
      'Transformăm zecimalele în fracții ordinare:',
      show(specs.map((s) => `${s.tex} = ${frac(s.n, s.d)}`).join(',\\quad ')),
      `Numerele sunt proporționale cu $${ws.join(', ')}$ (înmulțind cu ${D})${g === 1 ? '' : `, adică cu $${ws.map((w) => w / g).join(', ')}$`}:`,
      show(`${ws.map((w) => cf(w / g) + 'k').join(' + ')} = ${S} \\Rightarrow ${ws.reduce((s, w) => s + w / g, 0)}k = ${S} \\Rightarrow k = ${m}`),
      `Numerele sunt $a = ${a}$, $b = ${b}$ și $c = ${c}$.`,
    ),
    verify: () => a + b + c === S && near((a * specs[0].d) / specs[0].n, (b * specs[1].d) / specs[1].n),
  }
}

/** x, y, z directly proportional to (p1, p2, p3) and xy + yz + zx = m * xyz (p. 92, ex. 25). */
export function dpSumPairsXYZ(rng: Rng): Made {
  const [p, q, r] = pick(rng, [[3, 4, 6], [2, 3, 6], [2, 4, 4], [1, 2, 3], [2, 3, 4]])
  const m = int(rng, 2, 5)
  const numS = p * q + q * r + r * p
  const denS = m * p * q * r
  const [xn, xd] = reduce(p * numS, denS)
  const [yn, yd] = reduce(q * numS, denS)
  const [zn, zd] = reduce(r * numS, denS)
  return {
    text: `Determinați numerele pozitive $x$, $y$ și $z$, știind că sunt direct proporționale cu $${p}$, $${q}$ și, respectiv, $${r}$, iar $xy + yz + zx = ${m}xyz$.`,
    solution: lines(
      `Notăm $\\frac{x}{${p}} = \\frac{y}{${q}} = \\frac{z}{${r}} = k$, deci $x = ${cf(p)}k$, $y = ${cf(q)}k$, $z = ${cf(r)}k$ ($k > 0$).`,
      show(`(${p * q} + ${q * r} + ${r * p})k^2 = ${m * p * q * r}k^3 \\Rightarrow ${numS} = ${denS}k \\Rightarrow k = ${frac(numS, denS)}`),
      show(`x = ${frac(xn, xd)}, \\quad y = ${frac(yn, yd)}, \\quad z = ${frac(zn, zd)}`),
    ),
    verify: () => {
      const x = xn / xd, y = yn / yd, z = zn / zd
      return near(x * y + y * z + z * x, m * x * y * z)
    },
  }
}

/** a/p = b/q = r/c in natural numbers (p. 92, ex. 26). */
export function dpInverseTailNatural(rng: Rng): Made {
  const [p, q] = coprime(rng, 7)
  const r = pick(rng, [6, 8, 10, 12, 15, 18, 20, 24])
  const sols: [number, number, number][] = []
  for (let c = 1; c <= r; c++) {
    if (r % c !== 0) continue
    const k = r / c
    sols.push([p * k, q * k, c])
  }
  return {
    text: `Aflați numerele naturale $a$, $b$ și $c$, știind că verifică relația $\\frac{a}{${p}} = \\frac{b}{${q}} = \\frac{${r}}{c}$.`,
    solution: lines(
      `Deoarece $a, b \\in \\mathbb{N}$ și $(${p}, ${q}) = 1$, valoarea comună $k = \\frac{${r}}{c}$ trebuie să fie număr natural, deci $c$ este un divizor al lui ${r}.`,
      `Pentru fiecare divizor $c \\in \\{${sols.map((s) => s[2]).join(', ')}\\}$ obținem $(a, b, c)$:`,
      sols.map(([a, b, c]) => `$(${a},\\ ${b},\\ ${c})$`).join(', '),
    ),
    verify: () => sols.length >= 4 && sols.every(([a, b, c]) => a * q === b * p && b * c === q * r),
  }
}

/** (a+b)/s1 = (a+c)/s2 = (b+c)/s3 and linear relation (p. 92, ex. 27). */
export function dpPairwiseSums(rng: Rng): Made {
  for (;;) {
    const [a0, b0, c0] = [int(rng, 2, 7), int(rng, 2, 7), int(rng, 2, 7)]
    const [s1, s2, s3] = [a0 + b0, a0 + c0, b0 + c0]
    if (gcd(gcd(s1, s2), s3) !== 1) continue
    const k = int(rng, 2, 6)
    const [a, b, c] = [a0 * k, b0 * k, c0 * k]
    const A = 2024
    const B = int(rng, 2, 5)
    const C = Math.floor((A * a0 - B * b0) / c0) - 1
    const diff = A * a0 - B * b0 - C * c0
    if (diff <= 0 || C <= 0) continue
    const E = diff * k
    return {
      text: `Determinați numerele naturale $a$, $b$ și $c$, știind că $\\frac{a + b}{${s1}} = \\frac{a + c}{${s2}} = \\frac{b + c}{${s3}}$ și $\\frac{${A}a - ${B}b}{${C}c + ${E}} = 1$.`,
      solution: lines(
        `Notăm cu $k$ valoarea comună a primelor rapoarte: $a + b = ${s1}k$, $a + c = ${s2}k$, $b + c = ${s3}k$.`,
        `Adunând cele trei relații: $2(a + b + c) = ${s1 + s2 + s3}k \\Rightarrow a + b + c = ${a0 + b0 + c0}k$.`,
        `Scăzând pe rând câte o sumă: $a = ${a0}k$, $b = ${b0}k$, $c = ${c0}k$.`,
        `Din a doua condiție: $${A}a - ${B}b = ${C}c + ${E} \\Rightarrow ${diff}k = ${E} \\Rightarrow k = ${k}$.`,
        `Deci $a = ${a}$, $b = ${b}$ și $c = ${c}$.`,
      ),
      verify: () => (a + b) / s1 === k && (a + c) / s2 === k && (b + c) / s3 === k && A * a - B * b === C * c + E,
    }
  }
}

/** Two-digit number ab where ababab and bababa are directly proportional to p and q (p. 92, ex. 28). */
export function dpSixDigitReverse(rng: Rng): Made {
  const pairs: [number, number, number][] = []
  for (let ab = 12; ab <= 98; ab++) {
    const a = Math.floor(ab / 10), b = ab % 10
    if (b === 0 || a === b) continue
    const ba = 10 * b + a
    const [p, q] = reduce(ab, ba)
    let count = 0
    for (let x = 10; x <= 99; x++) {
      const xa = Math.floor(x / 10), xb = x % 10
      if (xb === 0 || xa === xb) continue
      if (x * q === (10 * xb + xa) * p) count++
    }
    if (count === 1 && p <= 12 && q <= 12) pairs.push([ab, p, q])
  }
  const [ab, p, q] = pick(rng, pairs)
  const ba = 10 * (ab % 10) + Math.floor(ab / 10)
  return {
    text: `Determinați numărul natural $\\overline{ab}$ ($b \\ne 0$), știind că numărul $\\overline{ababab}$ și răsturnatul său sunt direct proporționale cu numerele ${p} și, respectiv, ${q}.`,
    solution: lines(
      'Răsturnatul lui $\\overline{ababab}$ este $\\overline{bababa}$. Dăm factor comun $10101$:',
      show(`\\overline{ababab} = \\overline{ab} \\cdot 10101, \\quad \\overline{bababa} = \\overline{ba} \\cdot 10101`),
      `Simplificând raportul lor cu $10101$, obținem $\\frac{\\overline{ab}}{\\overline{ba}} = \\frac{${p}}{${q}}$, deci $${q}(10a + b) = ${p}(10b + a)$.`,
      `Singura pereche de cifre nenule este $a = ${Math.floor(ab / 10)}$, $b = ${ab % 10}$, adică $\\overline{ab} = ${ab}$.`,
    ),
    verify: () => ab * q === ba * p,
  }
}

// ================= 4.2 Mărimi invers proporționale (joins vi-proportion) =================

/** Check whether a 2-row table is inversely proportional and find xy = K (p. 94, ex. 2). */
export function ipCheckTable(rng: Rng): Made {
  const K = pick(rng, [24, 30, 36, 48, 60, 72, 90, 120])
  const divs = range(1, K).filter((d) => K % d === 0)
  const xs = shuffle(rng, divs).slice(0, 5).sort((a, b) => a - b)
  const ok = rng() < 0.65
  const ys = xs.map((x) => K / x)
  const badIdx = int(rng, 1, xs.length - 1)
  if (!ok) ys[badIdx] += pick(rng, [1, 2, 3])
  const fig = table([
    ['x', ...xs.map(String)],
    ['y', ...ys.map(String)],
  ], { cell: 44, first: 42 })
  return {
    text: `Precizați argumentat dacă mărimile $x$ și $y$ ale căror valori sunt date în tabelul alăturat (unde pentru $x = ${xs[0]}$ avem $y = ${ys[0]}$) sunt invers proporționale.`,
    fig,
    solution: ok
      ? lines(
          'Calculăm produsul $x \\cdot y$ pentru fiecare coloană:',
          show(xs.map((x, i) => `${x} \\cdot ${ys[i]} = ${K}`).join(',\\quad ')),
          `Toate produsele sunt egale cu ${K}, deci mărimile sunt invers proporționale.`,
        )
      : lines(
          'Verificăm produsele $x \\cdot y$:',
          show(`${xs[0]} \\cdot ${ys[0]} = ${xs[0] * ys[0]}, \\quad \\text{dar} \\quad ${xs[badIdx]} \\cdot ${ys[badIdx]} = ${xs[badIdx] * ys[badIdx]} \\ne ${xs[0] * ys[0]}`),
          'Produsele nu sunt egale, deci mărimile nu sunt invers proporționale.',
        ),
    verify: () => (ok ? xs.every((x, i) => x * ys[i] === K) : xs[badIdx] * ys[badIdx] !== xs[0] * ys[0]),
  }
}

/** Fill in an inversely proportional table (p. 94, ex. 3). */
export function ipFillTable(rng: Rng): Made {
  const K = pick(rng, [48, 60, 72, 90, 96, 120, 144, 180, 240])
  const divs = range(2, K / 2).filter((d) => K % d === 0)
  const xs = shuffle(rng, divs).slice(0, 5).sort((a, b) => a - b)
  const ys = xs.map((x) => K / x)
  const anchor = int(rng, 1, 3)
  const rowX = xs.map((x, i) => (i === anchor || i % 2 === 0 ? String(x) : '?'))
  const rowY = ys.map((y, i) => (i === anchor || i % 2 === 1 ? String(y) : '?'))
  const fig = table([['x', ...rowX], ['y', ...rowY]], { cell: 44, first: 42 })
  return {
    text: `Completați spațiile libere din tabelul alăturat, știind că $x$ și $y$ sunt mărimi invers proporționale (având perechea dată $x = ${xs[anchor]}$, $y = ${ys[anchor]}$).`,
    fig,
    solution: lines(
      `Din coloana completă, produsul constant este $x \\cdot y = ${xs[anchor]} \\cdot ${ys[anchor]} = ${K}$.`,
      'Perechile $(x, y)$ din tabel sunt:',
      xs.map((x, i) => `$(${x},\\ ${ys[i]})$`).join(', '),
    ),
    verify: () => xs.every((x, i) => x * ys[i] === K),
  }
}

/** Ordered sets A and B inversely proportional: find x and y (p. 94, ex. 4). */
export function ipOrderedSets(rng: Rng): Made {
  const K = pick(rng, [36, 48, 60, 72, 90, 120])
  const [a, b, c] = shuffle(rng, range(2, K / 2).filter((d) => K % d === 0)).slice(0, 3)
  const [z, x, y] = [K / a, K / b, K / c]
  return {
    text: `Determinați $x$ și $y$, știind că mulțimile ordonate $A = (${a}, ${b}, ${c})$ și $B = (${z}, x, y)$ sunt invers proporționale.`,
    solution: lines(
      'Produsele termenilor corespunzători sunt egale:',
      show(`${a} \\cdot ${z} = ${b} \\cdot x = ${c} \\cdot y = ${K}`),
      show(`x = ${K} : ${b} = ${x}, \\quad y = ${K} : ${c} = ${y}`),
    ),
    verify: () => a * z === K && b * x === K && c * y === K,
  }
}

/** Direct vs inverse proportionality in real situations (p. 94, ex. 5; Test 1, I.4; Test 3, I.3–4). */
export function ipDirectOrInverseFacts(rng: Rng): Made {
  const pool: { s: string; ans: 'direct' | 'invers'; why: string }[] = [
    { s: 'cantitatea cumpărată dintr-un produs și costul acesteia (la preț unitar constant)', ans: 'direct', why: 'cumpărând de $k$ ori mai mult, plătim de $k$ ori mai mult' },
    { s: 'numărul muncitorilor și numărul pieselor executate de ei într-un interval de timp dat (în același ritm)', ans: 'direct', why: 'mai mulți muncitori fac proporțional mai multe piese în același timp' },
    { s: 'numărul muncitorilor și timpul necesar pentru executarea unei lucrări (în același ritm)', ans: 'invers', why: 'dublând numărul muncitorilor, timpul se înjumătățește' },
    { s: 'viteza de deplasare și timpul necesar parcurgerii aceleiași distanțe', ans: 'invers', why: 'cu o viteză de $k$ ori mai mare, timpul este de $k$ ori mai mic' },
    { s: 'viteza și distanța parcursă într-un interval de timp constant', ans: 'direct', why: 'cu o viteză de $k$ ori mai mare, distanța este de $k$ ori mai mare' },
    { s: 'numărul robinetelor identice deschise și timpul de umplere a unui bazin', ans: 'invers', why: 'de $k$ ori mai multe robinete umplu bazinul de $k$ ori mai repede' },
    { s: 'lungimea și lățimea unui dreptunghi cu aria constantă', ans: 'invers', why: 'produsul $L \\cdot l = \\mathcal{A}$ este constant' },
  ]
  const picked = shuffle(rng, pool).slice(0, 4)
  return {
    text: `Precizați, pentru fiecare pereche de mărimi, dacă sunt direct proporționale sau invers proporționale: ${picked.map((p, i) => `${L[i]}) ${p.s}`).join('; ')}.`,
    solution: lines(
      ...picked.map((p, i) => `${L[i]}) **${p.ans} proporționale**: ${p.why}.`),
    ),
    verify: () => picked.length === 4,
  }
}

/** Two or three numbers inversely proportional to p, q (decimals or integers), given mean or difference (p. 94, ex. 7–8). */
export function ipTwoMeanOrThreeDiff(rng: Rng): Made {
  if (rng() < 0.5) {
    const [p, q] = pick(rng, [[0.25, 0.5], [0.2, 0.5], [0.25, 0.2], [0.5, 1.5], [3, 5], [2, 5]])
    const m = Math.round(p * 100), n = Math.round(q * 100)
    const g = gcd(m, n)
    const [u, v] = [n / g, m / g]
    const k = int(rng, 2, 12) * ((u + v) % 2 === 0 ? 1 : 2)
    const [a, b] = [u * k, v * k]
    const mean = (a + b) / 2
    return {
      text: `Determinați numerele $a$ și $b$, știind că sunt invers proporționale cu $${num(p)}$ și, respectiv, $${num(q)}$, iar media lor aritmetică este ${mean}.`,
      solution: lines(
        `Din proporționalitatea inversă, $${num(p)}a = ${num(q)}b$, deci $\\frac{a}{${u}} = \\frac{b}{${v}} = t$.`,
        show(`\\frac{${cf(u)}t + ${cf(v)}t}{2} = ${mean} \\Rightarrow ${u + v}t = ${2 * mean} \\Rightarrow t = ${k}`),
        `Deci $a = ${a}$ și $b = ${b}$.`,
      ),
      verify: () => near(p * a, q * b) && near((a + b) / 2, mean),
    }
  }
  const [p, q, r] = pick(rng, [[2, 5, 6], [2, 3, 6], [3, 4, 6], [2, 3, 4], [3, 5, 15]])
  const L3 = lcmAll([p, q, r])
  const [u, v, w] = [L3 / p, L3 / q, L3 / r]
  const k = int(rng, 2, 12)
  const [a, b, c] = [u * k, v * k, w * k]
  const diff = a - b
  return {
    text: `Aflați numerele naturale $a$, $b$ și $c$, știind că sunt invers proporționale cu ${p}, ${q} și, respectiv, ${r}, iar $a - b = ${diff}$.`,
    solution: lines(
      `Din proporționalitatea inversă: $${p}a = ${q}b = ${r}c = ${L3}t$, deci $a = ${u}t$, $b = ${v}t$, $c = ${w}t$.`,
      show(`${u}t - ${v}t = ${diff}${u - v === 1 ? '' : ` \\Rightarrow ${u - v}t = ${diff}`} \\Rightarrow t = ${k}`),
      `Numerele sunt $a = ${a}$, $b = ${b}$ și $c = ${c}$.`,
    ),
    verify: () => p * a === q * b && q * b === r * c && a - b === diff,
  }
}

/** Three numbers inversely proportional to integers/decimals, split N or given max (p. 95, ex. 11, 17, 20). */
export function ipSplitThree(rng: Rng): Made {
  const mode = int(rng, 0, 2)
  const specs = mode === 0
    ? [{ n: 2, d: 1, tex: '2' }, { n: 3, d: 1, tex: '3' }, { n: 6, d: 1, tex: '6' }]
    : shuffle(rng, PERIODIC_POOL.slice(0, 7)).slice(0, 3)
  // a * (n1/d1) = b * (n2/d2) = c * (n3/d3) = k => a = k * d1/n1
  const Nnum = lcmAll(specs.map((s) => s.n))
  const ws = specs.map((s) => (Nnum * s.d) / s.n)
  const g = ws.reduce((a, b) => gcd(a, b))
  const base = ws.map((w) => w / g)
  const m = int(rng, 2, 10)
  const [a, b, c] = base.map((u) => u * m)
  const S = a + b + c
  if (mode === 2) {
    // Triangle semiperimeter (p. 95, ex. 20) — check triangle inequality
    const mx = Math.max(a, b, c)
    if (2 * mx < S) {
      return {
        text: `Lungimile laturilor unui triunghi sunt invers proporționale cu numerele $${specs[0].tex}$, $${specs[1].tex}$ și, respectiv, $${specs[2].tex}$. Calculați lungimile laturilor triunghiului, știind că perimetrul acestuia este de ${de(S)} cm.`,
        solution: lines(
          `Numerele invers proporționale cu $${specs.map((s) => s.tex).join(', ')}$ sunt direct proporționale cu inversele lor: $${specs.map((s) => frac(s.d, s.n)).join(', ')}$, adică cu $${base.join(', ')}$.`,
          show(`${base.map((u) => cf(u) + 'k').join(' + ')} = ${S} \\Rightarrow ${base.reduce((s, u) => s + u, 0)}k = ${S} \\Rightarrow k = ${m}`),
          `Laturile triunghiului au lungimile ${a} cm, ${b} cm și ${c} cm.`,
        ),
        verify: () => a + b + c === S && 2 * mx < S,
      }
    }
  }
  return {
    text: `Împărțiți numărul ${S} în părți invers proporționale cu numerele $${specs[0].tex}$, $${specs[1].tex}$ și, respectiv, $${specs[2].tex}$.`,
    solution: lines(
      `Părțile sunt direct proporționale cu inversele numerelor date, adică cu $${base.join(', ')}$:`,
      show(`${base.map((u) => cf(u) + 'k').join(' + ')} = ${S} \\Rightarrow ${base.reduce((s, u) => s + u, 0)}k = ${S} \\Rightarrow k = ${m}`),
      `Părțile sunt $a = ${a}$, $b = ${b}$ și $c = ${c}$.`,
    ),
    verify: () => a + b + c === S && near((a * specs[0].n) / specs[0].d, (b * specs[1].n) / specs[1].d),
  }
}

/** x, y inversely proportional to p, q: homogeneous ratios (p. 95, ex. 12–13). */
export function ipHomogeneousRatio(rng: Rng): Made {
  const [p, q] = coprime(rng, 9)
  // px = qy => x = qk, y = pk
  const [al, be, ga, dl] = [int(rng, 2, 7), int(rng, 1, 6), int(rng, 1, 5), int(rng, 2, 6)]
  const top1 = al * q + be * p
  const bot1 = ga * q + dl * p
  const top2 = q * q + p * p
  const c2 = int(rng, 2, 10)
  const bot2 = c2 * p * q
  return {
    text: `Numerele $x$ și $y$ sunt invers proporționale cu $${p}$ și, respectiv, $${q}$. Calculați valorile rapoartelor: a) $\\frac{${al}x + ${cf(be)}y}{${cf(ga)}x + ${dl}y}$; b) $\\frac{x^2 + y^2}{${c2}xy}$.`,
    solution: lines(
      `Din $${p}x = ${q}y$ obținem $x = ${cf(q)}k$ și $y = ${cf(p)}k$ ($k \\ne 0$).`,
      `a) $\\frac{${al} \\cdot ${cf(q)}k + ${be} \\cdot ${cf(p)}k}{${ga} \\cdot ${cf(q)}k + ${dl} \\cdot ${cf(p)}k} = ${fracEq(top1, bot1)}$`,
      `b) $\\frac{${q * q}k^2 + ${p * p}k^2}{${c2} \\cdot ${p * q}k^2} = ${fracEq(top2, bot2)}$`,
    ),
    verify: () => near((al * q + be * p) / (ga * q + dl * p), top1 / bot1) && near((q * q + p * p) / (c2 * p * q), top2 / bot2),
  }
}

/** Angles around a point inversely proportional to 4 fractions/decimals (p. 95, ex. 15). */
export function ipAnglesAroundPoint(rng: Rng): Made {
  const pool: RatSpec[] = [
    { n: 1, d: 2, tex: '0{,}5', text: '0,5' },
    { n: 1, d: 3, tex: '0{,}(3)', text: '0,(3)' },
    { n: 1, d: 4, tex: '0{,}25', text: '0,25' },
    { n: 1, d: 6, tex: '0{,}1(6)', text: '0,1(6)' },
    { n: 1, d: 5, tex: '0{,}2', text: '0,2' },
    { n: 1, d: 8, tex: '0{,}125', text: '0,125' },
  ]
  for (;;) {
    const picked = shuffle(rng, pool).slice(0, 4)
    // All numerators are 1, so inverse weights are the denominators d
    const ws = picked.map((s) => s.d)
    const sum = ws.reduce((a, b) => a + b, 0)
    if (360 % sum !== 0) continue
    const k = 360 / sum
    const angs = ws.map((w) => w * k)
    return {
      text: `Se consideră patru unghiuri în jurul unui punct. Determinați măsurile acestor unghiuri, știind că sunt invers proporționale cu numerele $${picked[0].tex}$, $${picked[1].tex}$, $${picked[2].tex}$ și, respectiv, $${picked[3].tex}$.`,
      solution: lines(
        'Suma măsurilor unghiurilor în jurul unui punct este $360^\\circ$. Inversele numerelor date sunt:',
        show(picked.map((s) => `\\frac{1}{${s.tex}} = ${s.d}`).join(',\\quad ')),
        show(`(${ws.join(' + ')})k = 360^\\circ \\Rightarrow ${sum}k = 360^\\circ \\Rightarrow k = ${k}^\\circ`),
        `Măsurile unghiurilor sunt $${angs.map((a) => `${a}^\\circ`).join(',\\ ')}$ .`,
      ),
      verify: () => angs.reduce((a, b) => a + b, 0) === 360 && angs.every((a, i) => near(a * (picked[i].n / picked[i].d), k)),
    }
  }
}

/** Two numbers inversely proportional to p and q, given their gcd = d (p. 95, ex. 18). */
export function ipTwoFromGcd(rng: Rng): Made {
  const [p, q] = coprime(rng, 9)
  const d = int(rng, 5, 35)
  const [x, y] = [q * d, p * d]
  return {
    text: `Aflați numerele naturale $x$ și $y$, știind că sunt invers proporționale cu ${p} și, respectiv, ${q} și că cel mai mare divizor comun al lor este ${d}.`,
    solution: lines(
      `Din $${p}x = ${q}y$ cu $(${p}, ${q}) = 1$ rezultă $x = ${cf(q)}k$ și $y = ${cf(p)}k$ ($k \\in \\mathbb{N}^*$).`,
      `Atunci $(x, y) = (${cf(q)}k, ${cf(p)}k) = k(${q}, ${p}) = k \\cdot 1 = k$, deci $k = ${d}$.`,
      `Numerele sunt $x = ${x}$ și $y = ${y}$.`,
    ),
    verify: () => p * x === q * y && gcd(x, y) === d,
  }
}

/** Five numbers: first three d.p., last three i.p., given total mean (p. 95, ex. 23). */
export function ipFiveMixedMean(rng: Rng): Made {
  for (;;) {
    const [a0, b0, c0] = [int(rng, 2, 5), int(rng, 3, 6), int(rng, 4, 7)]
    const [p, q, r] = pick(rng, [[3, 4, 5], [2, 3, 6], [3, 4, 6], [2, 5, 10]])
    // c, d, e i.p. with p, q, r => c*p = d*q = e*r. Match c = c0 * t
    const L3 = lcmAll([p, q, r])
    const [u, v, w] = [L3 / p, L3 / q, L3 / r]
    const g = gcd(c0, u)
    const multA = u / g
    const multC = c0 / g
    const base = [a0 * multA, b0 * multA, c0 * multA, v * multC, w * multC]
    const sumBase = base.reduce((s, x) => s + x, 0)
    // Choose multiplier k so sumBase * k is divisible by 5
    const k = (5 / gcd(5, sumBase)) * int(rng, 1, 5)
    const vals = base.map((x) => x * k)
    const mean = vals.reduce((s, x) => s + x, 0) / 5
    if (mean > 250) continue
    return {
      text: `Media aritmetică a cinci numere este ${mean}. Aflați numerele, știind că primele trei numere sunt direct proporționale cu ${a0}, ${b0}, ${c0}, iar ultimele trei numere sunt invers proporționale cu ${p}, ${q} și, respectiv, ${r}.`,
      solution: lines(
        `Suma celor cinci numere este $5 \\cdot ${mean} = ${5 * mean}$.`,
        `Ultimele trei numere sunt direct proporționale cu $${u}, ${v}, ${w}$ (inversele lui $${p}, ${q}, ${r}$ amplificate cu ${L3}). Legând al treilea număr comun, cele cinci numere sunt proporționale cu $${base.join(', ')}$:`,
        show(`(${base.join(' + ')})t = ${5 * mean} \\Rightarrow ${sumBase}t = ${5 * mean} \\Rightarrow t = ${k}`),
        `Cele cinci numere sunt $${vals.join(', ')}$.`,
      ),
      verify: () => near(vals.reduce((s, x) => s + x, 0) / 5, mean) && vals[2] * p === vals[3] * q && vals[3] * q === vals[4] * r,
    }
  }
}

/** a, b, c > 0 i.p. with p, q, r and 1/(ab) + 1/(bc) + 1/(ac) = M (p. 96, ex. 26). */
export function ipReciprocalPairs(rng: Rng): Made {
  const [p, q, r] = pick(rng, [[3, 4, 5], [2, 3, 4], [2, 3, 5], [1, 2, 3], [2, 4, 5]])
  const k = int(rng, 1, 4)
  // a = m/p, b = m/q, c = m/r => 1/(ab) + 1/(bc) + 1/(ac) = (pq + qr + rp) / m^2
  // Pick M = (pq + qr + rp) / (k * k * t^2) or nicer: m = 1/k => M = k^2 * (pq + qr + rp)
  const S = p * q + q * r + r * p
  const M = k * k * S
  const [an, ad] = reduce(1, k * p)
  const [bn, bd] = reduce(1, k * q)
  const [cn, cd] = reduce(1, k * r)
  return {
    text: `Determinați numerele raționale pozitive $a$, $b$ și $c$, știind că sunt invers proporționale cu ${p}, ${q}, respectiv ${r} și verifică egalitatea $\\frac{1}{a \\cdot b} + \\frac{1}{b \\cdot c} + \\frac{1}{a \\cdot c} = ${M}$.`,
    solution: lines(
      `Notăm $${p}a = ${q}b = ${r}c = t$ ($t > 0$), deci $a = \\frac{t}{${p}}$, $b = \\frac{t}{${q}}$, $c = \\frac{t}{${r}}$.`,
      show(`\\frac{${p * q}}{t^2} + \\frac{${q * r}}{t^2} + \\frac{${r * p}}{t^2} = ${M} \\Rightarrow \\frac{${S}}{t^2} = ${M} \\Rightarrow t^2 = \\frac{1}{${k * k}} \\Rightarrow t = \\frac{1}{${k}}`),
      show(`a = ${frac(an, ad)}, \\quad b = ${frac(bn, bd)}, \\quad c = ${frac(cn, cd)}`),
    ),
    verify: () => near((ad * bd) / (an * bn) + (bd * cd) / (bn * cn) + (ad * cd) / (an * cn), M),
  }
}

/** a_1, ..., a_n i.p. with 2, 6, 12, ..., n(n+1), given sum = S (p. 96, ex. 29). */
export function ipTelescopingSeq(rng: Rng): Made {
  const n = int(rng, 6, 20)
  const m = int(rng, 1, 6)
  // sum_{i=1}^n 1/(i(i+1)) = n/(n+1); if k = m*(n+1), sum = m*n
  const S = m * n
  const K = m * (n + 1)
  return {
    text: `Determinați numerele $a_1, a_2, \\ldots, a_{${n}}$, știind că sunt invers proporționale cu numerele $1 \\cdot 2,\\ 2 \\cdot 3,\\ 3 \\cdot 4,\\ \\ldots,\\ ${n} \\cdot ${n + 1}$ și că suma lor este egală cu ${S}.`,
    solution: lines(
      `Notăm $1 \\cdot 2 \\cdot a_1 = 2 \\cdot 3 \\cdot a_2 = \\ldots = ${n} \\cdot ${n + 1} \\cdot a_{${n}} = k$. Atunci $a_i = \\frac{k}{i(i+1)} = k\\left(\\frac{1}{i} - \\frac{1}{i+1}\\right)$.`,
      'Adunând toate numerele, termenii intermediari se reduc:',
      show(`k\\left(1 - \\frac{1}{2} + \\frac{1}{2} - \\frac{1}{3} + \\ldots + \\frac{1}{${n}} - \\frac{1}{${n + 1}}\\right) = k \\cdot \\frac{${n}}{${n + 1}} = ${S}`),
      show(`k = ${S} \\cdot \\frac{${n + 1}}{${n}} = ${K} \\Rightarrow a_i = \\frac{${K}}{i(i+1)}`),
      `De exemplu, $a_1 = ${frac(K, 2)}$, $a_2 = ${frac(K, 6)}$, $\\ldots$, $a_{${n}} = ${frac(K, n * (n + 1))}$.`,
    ),
    verify: () => near(range(1, n).reduce((s, i) => s + K / (i * (i + 1)), 0), S),
  }
}

// ================= 4.3 Regula de trei simplă & 4.6 (joins vi-ratios) =================

/** Direct rule of three with two opposite questions (p. 98, ex. 1, 2, 3, 5, 6, 7, 9). */
export function r3DirectPair(rng: Rng): Made {
  const ctxs = [
    { aU: 'kg de lămâi', bU: 'litri de suc', verb: 'se obțin', from: 'Din' },
    { aU: 'm de stofă', bU: 'costume', verb: 'se confecționează', from: 'Din' },
    { aU: 'eșarfe', bU: 'lei', verb: 'se plătesc', from: 'Pentru' },
    { aU: 'caiete', bU: 'kg de hârtie', verb: 'se consumă', from: 'Pentru' },
    { aU: 'kg de semințe', bU: 'litri de ulei', verb: 'se obțin', from: 'Din' },
  ]
  for (;;) {
    const c = pick(rng, ctxs)
    const [p, q] = coprime(rng, 9)
    const g1 = int(rng, 2, 6), g2 = int(rng, 2, 8), g3 = int(rng, 2, 8)
    if (g2 === g1 || g3 === g1) continue
    const [a1, b1] = [p * g1, q * g1]
    const [a2, b2] = [p * g2, q * g2]
    const [a3, b3] = [p * g3, q * g3]
    if (b2 === a1 || a3 === b1) continue
    return {
      text: `${c.from} ${de(a1)} ${c.aU} ${c.verb} ${de(b1)} ${c.bU}. a) Câte ${c.aU} corespund la ${de(b2)} ${c.bU}? b) ${c.from} ${de(a3)} ${c.aU}, câte ${c.bU} ${c.verb}?`,
      solution: lines(
        'Mărimile sunt direct proporționale:',
        `a) $x = \\frac{${a1} \\cdot ${b2}}{${b1}} = ${a2}$`,
        `b) $y = \\frac{${a3} \\cdot ${b1}}{${a1}} = ${b3}$`,
      ),
      verify: () => a1 * b2 === b1 * a2 && a3 * b1 === a1 * b3,
    }
  }
}

/** Inverse rule of three with two questions: workers, fuel reserve, or speed/time (p. 98–99, ex. 4, 8, 10, 11, 12). */
export function r3InversePair(rng: Rng): Made {
  for (;;) {
    const n1 = int(rng, 4, 15)
    const d1 = int(rng, 6, 36)
    const K = n1 * d1
    const divs = range(2, K / 2).filter((d) => K % d === 0 && d !== n1 && d !== d1)
    if (divs.length < 2) continue
    const n2 = pick(rng, divs)
    const d3 = pick(rng, divs.filter((x) => x !== n2))
    const d2 = K / n2
    const n3 = K / d3
    const variant = int(rng, 0, 2)
    if (variant === 0) {
      return {
        text: `O lucrare este terminată în ${de(d1)} zile de ${de(n1)} muncitori. a) În câte zile ar fi terminată lucrarea de ${de(n2)} muncitori? b) De câți muncitori este nevoie pentru a termina lucrarea în ${de(d3)} zile?`,
        solution: lines(
          `Numărul de muncitori și timpul sunt mărimi invers proporționale ($${n1} \\cdot ${d1} = ${K}$):`,
          `a) $x = \\frac{${n1} \\cdot ${d1}}{${n2}} = ${d2}$ zile.`,
          `b) $y = \\frac{${n1} \\cdot ${d1}}{${d3}} = ${n3}$ muncitori.`,
        ),
        verify: () => n1 * d1 === n2 * d2 && n1 * d1 === n3 * d3,
      }
    }
    if (variant === 1) {
      const unit = 100
      return {
        text: `O pompă de benzină are o rezervă care îi ajunge pentru ${de(d1)} zile, dacă vinde zilnic ${de(n1 * unit)} litri. a) Pentru câte zile îi ajunge rezerva dacă vinde zilnic ${de(n2 * unit)} litri? b) Câți litri trebuie să vândă zilnic pentru ca rezerva să-i ajungă ${de(d3)} zile?`,
        solution: lines(
          'Consumul zilnic și numărul de zile sunt invers proporționale:',
          `a) $x = \\frac{${n1 * unit} \\cdot ${d1}}{${n2 * unit}} = ${d2}$ zile.`,
          `b) $y = \\frac{${n1 * unit} \\cdot ${d1}}{${d3}} = ${n3 * unit}$ litri.`,
        ),
        verify: () => n1 * d1 === n2 * d2 && n1 * d1 === n3 * d3,
      }
    }
    const vScale = 5
    return {
      text: `Un automobil parcurge o distanță în ${de(d1)} ore, mergând cu viteza de ${n1 * vScale} km/h. a) În câte ore parcurge aceeași distanță cu viteza de ${n2 * vScale} km/h? b) Cu ce viteză trebuie să meargă pentru a parcurge distanța în ${de(d3)} ore?`,
      solution: lines(
        'Viteza și timpul pe aceeași distanță sunt invers proporționale:',
        `a) $t = \\frac{${n1 * vScale} \\cdot ${d1}}{${n2 * vScale}} = ${d2}$ ore.`,
        `b) $v = \\frac{${n1 * vScale} \\cdot ${d1}}{${d3}} = ${n3 * vScale}$ km/h.`,
      ),
      verify: () => n1 * d1 === n2 * d2 && n1 * d1 === n3 * d3,
    }
  }
}

/** Tank emptied by pumps, with a second tank k times larger (p. 99, ex. 13). */
export function r3PumpsScaledTank(rng: Rng): Made {
  for (;;) {
    const t1 = pick(rng, [12, 18, 24, 30, 36, 48])
    const p2 = pick(rng, range(2, t1 / 2).filter((d) => t1 % d === 0))
    const m = int(rng, 2, 4)
    const totalWork = m * t1
    const t3 = pick(rng, range(4, totalWork).filter((d) => totalWork % d === 0 && totalWork / d >= 2))
    const p3 = totalWork / t3
    return {
      text: `Un rezervor este golit de o pompă în ${de(t1)} ore. a) În cât timp poate fi golit acest rezervor cu ajutorul a ${de(p2)} pompe identice? b) De câte pompe identice este nevoie pentru a goli în ${de(t3)} ore un rezervor cu volumul de ${m} ori mai mare?`,
      solution: lines(
        `a) Timpul este invers proporțional cu numărul de pompe: $${t1} : ${p2} = ${t1 / p2}$ ore.`,
        `b) Un rezervor de ${m} ori mai mare necesită de ${m} ori mai mult timp pentru o pompă: $${m} \\cdot ${t1} = ${totalWork}$ ore-pompă. În ${de(t3)} ore este nevoie de $${totalWork} : ${t3} = ${p3}$ pompe.`,
      ),
      verify: () => p2 * (t1 / p2) === t1 && p3 * t3 === m * t1,
    }
  }
}

/** Compound rule of three: workers, days, hours/day (p. 99, ex. 14, 16, 18). */
export function r3CompoundWorkers(rng: Rng): Made {
  for (;;) {
    const [w1, d1, h1] = [int(rng, 3, 8), int(rng, 6, 18), int(rng, 4, 8)]
    const total = w1 * d1 * h1
    const w2 = int(rng, 4, 12)
    const h2 = int(rng, 4, 10)
    if (w2 === w1 || total % (w2 * h2) !== 0) continue
    const d2 = total / (w2 * h2)
    if (d2 < 2 || d2 > 40) continue
    return {
      text: `Pentru a termina o lucrare, ${de(w1)} muncitori au nevoie de ${de(d1)} zile, lucrând câte ${h1} ore pe zi. În câte zile pot termina aceeași lucrare ${de(w2)} muncitori, lucrând câte ${h2} ore pe zi?`,
      solution: lines(
        'Calculăm numărul total de ore de muncă necesare:',
        show(`${w1} \\cdot ${d1} \\cdot ${h1} = ${total}\\text{ ore-muncitor}`),
        `Cei ${de(w2)} muncitori fac zilnic $${w2} \\cdot ${h2} = ${w2 * h2}$ ore-muncitor, deci termină lucrarea în:`,
        show(`${total} : ${w2 * h2} = ${d2}\\text{ zile}`),
      ),
      verify: () => w1 * d1 * h1 === w2 * d2 * h2,
    }
  }
}

/** Car stops on the way: find the new speed to arrive on time (p. 99, ex. 15). */
export function r3JourneyDelay(rng: Rng): Made {
  for (;;) {
    const v1 = pick(rng, [40, 45, 50, 60, 75, 80])
    const tTotal = int(rng, 8, 14)
    const t1 = int(rng, 3, tTotal - 4)
    const stop = int(rng, 1, 2)
    const remT = tTotal - t1 - stop
    if (remT < 2) continue
    const remDist = v1 * (tTotal - t1)
    if (remDist % remT !== 0) continue
    const v2 = remDist / remT
    if (v2 > 140) continue
    return {
      text: `Un automobil care merge cu viteza de ${v1} km/h urmează să parcurgă un drum în ${de(tTotal)} ore. După ${de(t1)} ore de mers, automobilul staționează ${stop === 1 ? 'o oră' : `${stop} ore`}. Cu ce viteză trebuie să își continue drumul pentru a ajunge la destinație la ora stabilită?`,
      solution: lines(
        `Distanța totală este $${v1} \\cdot ${tTotal} = ${v1 * tTotal}$ km. În primele ${de(t1)} ore a parcurs $${v1} \\cdot ${t1} = ${v1 * t1}$ km, deci mai are de parcurs $${remDist}$ km.`,
        `Timpul rămas până la ora stabilită este $${tTotal} - ${t1} - ${stop} = ${remT}$ ore.`,
        show(`v = \\frac{${remDist}}{${remT}} = ${v2}\\text{ km/h}`),
      ),
      verify: () => v1 * t1 + v2 * remT === v1 * tTotal && t1 + stop + remT === tTotal,
    }
  }
}

/** Cosmic speeds (4.6 II, p. 114): inverse proportionality between speed and travel time. */
export function r3CosmicSpeeds(rng: Rng): Made {
  const v1 = int(rng, 6, 10)
  const v2 = v1 + int(rng, 2, 6)
  const t1 = v2 * int(rng, 6, 15)
  const t2 = (v1 * t1) / v2
  const dest = pick(rng, ['planeta Mercur', 'planeta Venus', 'planeta Marte', 'Lună'])
  return {
    text: `Un vehicul spațial, care zboară cu viteza de ${v1} km/s, ajunge la ${dest} în ${de(t1)} zile. a) Ce tip de proporționalitate există între viteză și timpul de zbor? b) În câte zile ar ajunge la ${dest}, dacă ar zbura cu viteza de ${v2} km/s?`,
    solution: lines(
      'a) Pentru aceeași distanță, viteza și timpul de zbor sunt mărimi **invers proporționale**.',
      `b) $t = \\frac{${v1} \\cdot ${t1}}{${v2}} = ${t2}$ zile.`,
    ),
    verify: () => v1 * t1 === v2 * t2 && Number.isInteger(t2),
  }
}

/** Crew changes mid-job: part leave or crew grows by p% (p. 99, ex. 19–20). */
export function r3CrewChange(rng: Rng): Made {
  if (rng() < 0.5) {
    // Some workers leave after t1 days (ex. 19)
    for (;;) {
      const n1 = int(rng, 8, 16)
      const leave = int(rng, 2, n1 - 3)
      const rem = n1 - leave
      const d1 = int(rng, 4, 12)
      const dRem = int(rng, 4, 18)
      if ((rem * dRem) % n1 !== 0) continue
      const dTotal = d1 + (rem * dRem) / n1
      if (dTotal <= d1 + 1) continue
      return {
        text: `O echipă formată din ${de(n1)} muncitori poate termina o lucrare în ${de(dTotal)} zile. După ce echipa lucrează ${de(d1)} zile, ${de(leave)} muncitori sunt trimiși să lucreze în altă parte. În câte zile vor termina lucrarea muncitorii rămași?`,
        solution: lines(
          `Lucrarea întreagă cere $${n1} \\cdot ${dTotal} = ${n1 * dTotal}$ zile-muncitor. În primele ${de(d1)} zile s-au efectuat $${n1} \\cdot ${d1} = ${n1 * d1}$ zile-muncitor, deci mai rămân $${rem * dRem}$ zile-muncitor.`,
          `Rămân $${n1} - ${leave} = ${rem}$ muncitori, care termină restul în $${rem * dRem} : ${rem} = ${dRem}$ zile.`,
        ),
        verify: () => n1 * d1 + rem * dRem === n1 * dTotal,
      }
    }
  }
  // Crew increases by 50% (ex. 20)
  for (;;) {
    const n1 = 2 * int(rng, 2, 7)
    const n2 = (n1 * 3) / 2
    const d1 = int(rng, 2, 6)
    const dRem = 2 * int(rng, 2, 8)
    const dTotal = d1 + (n2 * dRem) / n1
    if (!Number.isInteger(dTotal) || (n1 * dTotal * 3) % 4 !== 0) continue
    const w75 = (n1 * dTotal * 3) / 4
    const days75 = w75 <= n1 * d1 ? w75 / n1 : d1 + (w75 - n1 * d1) / n2
    if (!Number.isInteger(days75)) continue
    return {
      text: `O lucrare poate fi terminată de ${de(n1)} muncitori în ${de(dTotal)} zile. După ${de(d1)} zile de lucru, numărul muncitorilor se mărește cu 50%. a) În câte zile se va efectua toată lucrarea? b) În câte zile se efectuează 75% din această lucrare?`,
      solution: lines(
        `Lucrarea întreagă înseamnă $${n1} \\cdot ${dTotal} = ${n1 * dTotal}$ zile-muncitor. După ${de(d1)} zile rămân $${n1 * dTotal - n1 * d1} = ${n2 * dRem}$ zile-muncitor, iar echipa are $${n1} + \\frac{50}{100} \\cdot ${n1} = ${n2}$ muncitori.`,
        `a) Restul durează $${n2 * dRem} : ${n2} = ${dRem}$ zile, deci toată lucrarea durează $${d1} + ${dRem} = ${d1 + dRem}$ zile.`,
        `b) $75\\%$ din lucrare înseamnă $\\frac{3}{4} \\cdot ${n1 * dTotal} = ${w75}$ zile-muncitor, care se efectuează în ${de(days75)} zile.`,
      ),
      verify: () => n1 * d1 + n2 * dRem === n1 * dTotal && Number.isInteger(days75),
    }
  }
}

/** Two crews work together for t1 hours, then one finishes alone in t2 hours (p. 100, ex. 21). */
export function r3TwoCrews(rng: Rng): Made {
  for (;;) {
    const T = int(rng, 8, 20)
    const t1 = int(rng, 4, T - 2)
    const t2 = int(rng, 4, 16)
    const rem = T - t1
    if ((T * t2) % rem !== 0) continue
    const bAlone = (T * t2) / rem
    if ((bAlone * T) % (bAlone - T) !== 0) continue
    const aAlone = (bAlone * T) / (bAlone - T)
    if (aAlone === bAlone) continue
    return {
      text: `Două echipe de muncitori, lucrând împreună, pot termina o lucrare în ${de(T)} ore. După ce au lucrat împreună ${de(t1)} ore, lucrarea a fost terminată de numai una dintre echipe în ${de(t2)} ore. În cât timp ar finaliza lucrarea fiecare echipă lucrând singură?`,
      solution: lines(
        `Lucrând împreună ${de(t1)} ore din ${de(T)}, cele două echipe au efectuat $\\frac{${t1}}{${T}}$ din lucrare, deci a mai rămas $\\frac{${rem}}{${T}}$ din lucrare.`,
        `Echipa rămasă termină $\\frac{${rem}}{${T}}$ din lucrare în ${de(t2)} ore, deci singură termină toată lucrarea în:`,
        show(`t_2 = ${t2} : \\frac{${rem}}{${T}} = ${bAlone}\\text{ ore}`),
        `Într-o oră, împreună fac $\\frac{1}{${T}}$, iar a doua echipă face $\\frac{1}{${bAlone}}$, deci prima echipă face $\\frac{1}{${T}} - \\frac{1}{${bAlone}} = \\frac{1}{${aAlone}}$ din lucrare:`,
        `Prima echipă ar termina singură în ${de(aAlone)} ore, iar a doua în ${de(bAlone)} ore.`,
      ),
      verify: () => near(t1 / T + t2 / bAlone, 1) && near(1 / aAlone + 1 / bAlone, 1 / T),
    }
  }
}

// ================= 4.4 Elemente de organizare a datelor (new kind vi-data) =================

/** Complete a table for y = kx, y = ax + b, or y = k/x and classify proportionality (p. 106–107, ex. 1–6). */
export function dataTableClassify(rng: Rng): Made {
  const mode = int(rng, 0, 2)
  if (mode === 0) {
    const k = pick(rng, [2, 3, 4, 5, 6, 7, 8, 9, 10, 12])
    const xs = pick(rng, [[1, 2, 3, 4, 5], [2, 3, 4, 5, 6], [1, 3, 5, 7, 9], [2, 4, 6, 8, 10], [1, 2, 4, 6, 8]])
    const ys = xs.map((x) => k * x)
    const fig = table([['x', ...xs.map(String)], ['y = ' + k + 'x', ...xs.map(() => '?')]], { cell: 42, first: 64 })
    return {
      text: `Completați tabelul următor pentru $y = ${k}x$ ($x \\in \\{${xs.join(', ')}\\}$) și precizați dacă valorile lui $y$ sunt direct proporționale cu valorile lui $x$.`,
      fig,
      solution: lines(
        `Valorile lui $y$ sunt: $${ys.join(', ')}$.`,
        `Pentru fiecare pereche, $\\frac{y}{x} = ${k}$ (constant), deci valorile lui $y$ sunt **direct proporționale** cu valorile lui $x$.`,
      ),
      verify: () => ys.every((y, i) => y / xs[i] === k),
    }
  }
  if (mode === 1) {
    const a = int(rng, 2, 6), b = int(rng, 1, 6)
    const xs = pick(rng, [[1, 2, 3, 4, 5], [2, 3, 4, 5, 6], [1, 2, 4, 5, 6], [1, 3, 4, 5, 7]])
    const ys = xs.map((x) => a * x + b)
    const fig = table([['x', ...xs.map(String)], [`y = ${a}x + ${b}`, ...xs.map(() => '?')]], { cell: 42, first: 84 })
    return {
      text: `Completați tabelul următor pentru $y = ${a}x + ${b}$ ($x \\in \\{${xs.join(', ')}\\}$) și verificați dacă valorile lui $y$ sunt direct sau invers proporționale cu valorile lui $x$.`,
      fig,
      solution: lines(
        `Valorile lui $y$ sunt: $${ys.join(', ')}$.`,
        `Avem $\\frac{${ys[0]}}{${xs[0]}} = ${num(ys[0] / xs[0])}$, dar $\\frac{${ys[1]}}{${xs[1]}} \\ne ${num(ys[0] / xs[0])}$, deci **nu** sunt direct proporționale.`,
        `Totodată, $${xs[0]} \\cdot ${ys[0]} = ${xs[0] * ys[0]} \\ne ${xs[1]} \\cdot ${ys[1]} = ${xs[1] * ys[1]}$, deci **nu** sunt nici invers proporționale.`,
      ),
      verify: () => ys[0] / xs[0] !== ys[1] / xs[1] && xs[0] * ys[0] !== xs[1] * ys[1],
    }
  }
  const K = pick(rng, [12, 18, 24, 30, 36, 40, 48, 60, 72, 84, 96, 120])
  const divs = range(1, K).filter((d) => K % d === 0)
  const xs = divs.slice(0, 6)
  const ys = xs.map((x) => K / x)
  const fig = table([['x', ...xs.map(String)], [`y = ${K} : x`, ...xs.map(() => '?')]], { cell: 40, first: 74 })
  return {
    text: `Completați tabelul următor pentru $y = \\frac{${K}}{x}$ (cu $x \\in \\{${xs.join(', ')}\\}$) și verificați dacă valorile lui $y$ sunt direct sau invers proporționale cu valorile lui $x$.`,
    fig,
    solution: lines(
      `Valorile lui $y$ sunt: $${ys.join(', ')}$.`,
      `Pentru fiecare coloană, produsul $x \\cdot y = ${K}$ este constant, deci valorile lui $y$ sunt **invers proporționale** cu valorile lui $x$.`,
    ),
    verify: () => xs.every((x, i) => x * ys[i] === K),
  }
}

/** Column bar chart of student marks: counts, percentage, class mean (p. 107, ex. 7; Test 1, III; Autoevaluare IV). */
export function dataMarksBarChart(rng: Rng): Made {
  const cls = pick(rng, ['a VI-a A', 'a VI-a B', 'a VI-a C', 'a VI-a D', 'a VI-a E'])
  const subj = pick(rng, ['matematică', 'istorie', 'geografie', 'biologie', 'fizică', 'engleză', 'franceză', 'informatică'])
  for (;;) {
    const notes = [4, 5, 6, 7, 8, 9, 10]
    const counts = notes.map((n) => (n === 4 || n === 10 ? int(rng, 1, 4) : int(rng, 2, 7)))
    const N = counts.reduce((s, c) => s + c, 0)
    const sum = notes.reduce((s, n, i) => s + n * counts[i], 0)
    if (!near(Math.round((sum / N) * 100) / 100, sum / N)) continue
    const cutoff = pick(rng, [6, 7, 8])
    const ci = notes.indexOf(cutoff)
    const atLeast = counts.slice(ci).reduce((s, c) => s + c, 0)
    const atMost = counts.slice(0, ci + 1).reduce((s, c) => s + c, 0)
    const pctIdx = int(rng, 1, 5)
    if (!Number.isInteger((counts[pctIdx] * 100) / N)) continue
    const pct = (counts[pctIdx] * 100) / N
    const fig = barChart(notes.map(String), counts, 1)
    return {
      text: `În diagrama cu coloane alăturată sunt reprezentate notele obținute de elevii clasei ${cls} la o lucrare de control la ${subj}. Calculați: a) câți elevi au luat cel puțin nota ${cutoff} și câți au luat cel mult nota ${cutoff}; b) ce procent din numărul elevilor au luat nota ${notes[pctIdx]}; c) media clasei la această lucrare.`,
      fig,
      solution: lines(
        `Numărul total de elevi este $${counts.join(' + ')} = ${N}$.`,
        `a) Cel puțin nota ${cutoff}: $${counts.slice(ci).join(' + ')} = ${atLeast}$ elevi; cel mult nota ${cutoff}: $${counts.slice(0, ci + 1).join(' + ')} = ${atMost}$ elevi.`,
        `b) Nota ${notes[pctIdx]}: $\\frac{${counts[pctIdx]}}{${N}} \\cdot 100\\% = ${pct}\\%$.`,
        `c) Media clasei: $\\frac{${notes.map((n, i) => `${n} \\cdot ${counts[i]}`).join(' + ')}}{${N}} = \\frac{${sum}}{${N}} = ${num(sum / N)}$.`,
      ),
      verify: () => atLeast + atMost - counts[ci] === N && Number.isInteger(pct),
    }
  }
}

/** Frequency table of semester averages by intervals (Autoevaluare I, p. 119; p. 108, ex. 9). */
export function dataAveragesTable(rng: Rng): Made {
  const cls = pick(rng, ['a VI-a A', 'a VI-a B', 'a VI-a C', 'a VI-a D', 'a VI-a E', 'a VII-a A', 'a VII-a B'])
  const subj = pick(rng, ['matematică', 'istorie', 'geografie', 'biologie', 'fizică', 'limba română'])
  const cols = ['3–3,99', '4–4,99', '5–5,99', '6–6,99', '7–7,99', '8–8,99', '9–9,99', '10']
  const counts = cols.map((_, i) => (i < 2 ? int(rng, 0, 2) : int(rng, 2, 8)))
  const total = counts.reduce((s, c) => s + c, 0)
  const below5 = counts[0] + counts[1]
  const ge7 = counts.slice(4).reduce((s, c) => s + c, 0)
  const above799 = counts.slice(5).reduce((s, c) => s + c, 0)
  const fig = table([['Medii', ...cols], ['Nr. elevi', ...counts.map((c) => (c === 0 ? '—' : String(c)))]], { cell: 48, first: 64 })
  return {
    text: `În tabelul de mai jos sunt prezentate mediile obținute de elevii clasei ${cls} la ${subj}. Aflați: a) numărul total al elevilor; b) numărul elevilor cu medii sub 5; c) numărul elevilor cu medii cel puțin egale cu 7; d) numărul elevilor cu medii peste 7,99.`,
    fig,
    solution: lines(
      `a) $${counts.filter((c) => c > 0).join(' + ')} = ${total}$ elevi.`,
      `b) Medii sub 5: $${counts[0]} + ${counts[1]} = ${below5}$ elevi.`,
      `c) Medii cel puțin egale cu 7: $${counts.slice(4).join(' + ')} = ${ge7}$ elevi.`,
      `d) Medii peste 7,99: $${counts.slice(5).join(' + ')} = ${above799}$ elevi.`,
    ),
    verify: () => total === counts.reduce((s, c) => s + c, 0) && ge7 - counts[4] === above799,
  }
}

/** Frequency table of students' favorite sport/activity (p. 106, ex. 1–2). */
export function dataSportFrequencyTable(rng: Rng): Made {
  const cls = pick(rng, ['a VI-a A', 'a VI-a B', 'a VI-a C', 'a VI-a D', 'a VI-a E'])
  const sports = shuffle(rng, ['Fotbal', 'Baschet', 'Volei', 'Înot', 'Handbal', 'Tenis', 'Gimnastică']).slice(0, 5)
  let counts = sports.map(() => int(rng, 3, 10))
  // one sport alone must be the most practiced
  while (counts.filter((c) => c === Math.max(...counts)).length > 1) counts = sports.map(() => int(rng, 3, 10))
  const total = counts.reduce((s, c) => s + c, 0)
  const mx = Math.max(...counts)
  const mostIdx = counts.indexOf(mx)
  const exact = (counts[0] * 1000) % total === 0
  const tenths = Math.round((counts[0] * 1000) / total) / 10
  const askIdx = int(rng, 0, sports.length - 1)
  const fig = table([['Sport preferat', ...sports], ['Număr elevi', ...counts.map(String)]], { cell: 52, first: 96 })
  return {
    text: `În urma unui sondaj realizat în rândul celor ${total} elevi ai clasei ${cls} privind sportul preferat, s-au înregistrat datele din tabelul alăturat. a) Care este cel mai practicat sport și câți elevi îl preferă? b) Câți elevi au ales ${sports[askIdx]}? c) Ce procent din totalul elevilor reprezintă cei care preferă ${sports[0]} (rotunjit la zecimi dacă este cazul)?`,
    fig,
    solution: lines(
      `a) Cel mai practicat sport este **${sports[mostIdx]}**, preferat de ${de(mx)} elevi.`,
      `b) Sportul **${sports[askIdx]}** a fost ales de ${de(counts[askIdx])} elevi.`,
      `c) Procentul pentru ${sports[0]}: $\\frac{${counts[0]}}{${total}} \\cdot 100\\% ${exact ? '=' : '\\approx'} ${num(tenths)}\\%$.`,
    ),
    verify: () => total === counts.reduce((s, c) => s + c, 0) && counts.filter((c) => c === mx).length === 1 && Math.abs(tenths - (counts[0] * 100) / total) <= 0.05 + 1e-9,
  }
}

/** Table of counts -> compute central angle (degrees) and percentage for a pie chart (p. 108, ex. 10; Test 2, IV). */
export function dataTableToPie(rng: Rng): Made {
  const lib = pick(rng, ['unei școli gimnaziale', 'unui liceu teoretic', 'unei biblioteci orășenești', 'unui club de lectură'])
  const labels = ['Albume', 'Manuale', 'Beletristică', 'Dicționare', 'Auxiliare']
  const pool = pick(rng, [
    [60, 100, 80, 20, 40],
    [90, 120, 60, 30, 60],
    [100, 75, 125, 150],
    [72, 108, 90, 54, 36],
  ])
  const mult = int(rng, 2, 10)
  const vals = pool.map((v) => v * mult)
  const total = vals.reduce((s, v) => s + v, 0)
  const usedLabels = labels.slice(0, vals.length)
  const angles = vals.map((v) => Math.round((v * 360) / total))
  const percents = vals.map((v) => Math.round((v * 100) / total))
  const fig = table([
    ['Tipul cărților', ...usedLabels, 'Total'],
    ['Număr cărți', ...vals.map(String), String(total)],
  ], { cell: 72, first: 90 })
  return {
    text: `Cele ${de(total)} cărți din fondul ${lib} sunt centralizate în tabelul următor. a) Calculați măsura unghiului la centru (în grade) corespunzător fiecărei categorii într-o diagramă circulară. b) Calculați ce procent din total reprezintă fiecare categorie (rotunjit la întreg dacă este cazul).`,
    fig,
    solution: lines(
      'Măsura arcului este direct proporțională cu numărul cărților ($m = \\frac{\\text{valoare}}{\\text{total}} \\cdot 360^\\circ$):',
      usedLabels.map((lb, i) => `- ${lb}: $\\frac{${vals[i]}}{${total}} \\cdot 360^\\circ = ${angles[i]}^\\circ$, procent $\\frac{${vals[i]}}{${total}} \\cdot 100\\% ${vals[i] * 100 % total === 0 ? '=' : '\\approx'} ${percents[i]}\\%$`).join('\n\n'),
    ),
    verify: () => vals.every((v) => Number.isInteger((v * 360) / total)),
  }
}

/** Pie chart with two given central angles: find percentages and remaining angle for 50% (p. 109, ex. 11). */
export function dataPieAnglesPercent(rng: Rng): Made {
  const [a1, a2] = pick(rng, [[54, 90], [36, 90], [72, 108], [60, 90], [45, 90], [36, 144]])
  const fig = pieAnglesFig([a1, a2, 360 - a1 - a2], ['I', 'II', ''], [`${a1}°`, `${a2}°`, ''], [0, 1])
  return {
    text: `În diagrama circulară alăturată, sectorul I are unghiul la centru de $${a1}^\\circ$, iar sectorul II are unghiul la centru de $${a2}^\\circ$. a) Calculați ce procent din suprafața circulară reprezintă sectorul I. b) Calculați ce procent reprezintă sectorul II. c) Ce măsură are unghiul la centru al unui sector care reprezintă $50\\%$ din diagramă?`,
    fig,
    solution: lines(
      `Cercul întreg are $360^\\circ$ și corespunde la $100\\%$.`,
      `a) $\\frac{${a1}^\\circ}{360^\\circ} \\cdot 100\\% = ${num((a1 * 100) / 360)}\\%$`,
      `b) $\\frac{${a2}^\\circ}{360^\\circ} \\cdot 100\\% = ${num((a2 * 100) / 360)}\\%$`,
      `c) $50\\%$ din $360^\\circ$ este $\\frac{50}{100} \\cdot 360^\\circ = 180^\\circ$.`,
    ),
    verify: () => a1 + a2 < 360,
  }
}

/** Pie chart with grades given in degrees and total number of students (p. 109, ex. 14). */
export function dataPieGradesToCounts(rng: Rng): Made {
  const cats = ['medii 5–6', 'medii 6–7', 'medii 7–8', 'medii 8–9', 'medii 9–10']
  for (;;) {
    const angs = pick(rng, [
      [54, 18, 10, 116, 162],
      [36, 72, 108, 90, 54],
      [40, 60, 100, 80, 80],
      [30, 60, 90, 120, 60],
    ])
    const mult = int(rng, 1, 5)
    const total = angs.every((a) => a % 10 === 0) ? 36 * mult * 5 : 180 * mult
    if (!angs.every((a) => (a * total) % 360 === 0)) continue
    const counts = angs.map((a) => (a * total) / 360)
    const fig = pieAnglesFig(angs, ['5–6', '6–7', '7–8', '8–9', '9–10'], angs.map((a) => `${a}°`), [0, 3])
    return {
      text: `Situația mediilor dintr-o școală cu ${de(total)} elevi este reprezentată în diagrama circulară alăturată, cu măsurile sectoarelor în grade: ${cats.map((c, i) => `${c} — $${angs[i]}^\\circ$`).join(', ')}. Calculați numărul elevilor din fiecare categorie.`,
      fig,
      solution: lines(
        `La $360^\\circ$ corespund ${de(total)} elevi, deci fiecărei categorii cu unghiul $\\alpha$ îi corespund $\\frac{\\alpha}{360^\\circ} \\cdot ${total}$ elevi:`,
        cats.map((c, i) => `- ${c}: $\\frac{${angs[i]}}{360} \\cdot ${total} = ${counts[i]}$ elevi`).join('\n\n'),
      ),
      verify: () => angs.reduce((s, a) => s + a, 0) === 360 && counts.reduce((s, c) => s + c, 0) === total,
    }
  }
}

/** Histogram of grouped grades: tallest bar, interval lookup, counts (p. 108, ex. 9). */
export function dataHistogram(rng: Rng): Made {
  const cls = pick(rng, ['a VI-a A', 'a VI-a B', 'a VI-a C', 'a VI-a D', 'a VII-a A', 'a VII-a B'])
  const subj = pick(rng, ['matematică', 'istorie', 'geografie', 'biologie', 'fizică', 'limba română'])
  const ranges = ['< 5', '5–6', '6–7', '7–8', '8–9', '9–10']
  for (;;) {
    const counts = ranges.map(() => int(rng, 2, 9))
    const mx = Math.max(...counts)
    if (counts.filter((c) => c === mx).length !== 1) continue
    const maxIdx = counts.indexOf(mx)
    const askIdx = int(rng, 1, 4)
    const fig = barChart(ranges, counts, 1)
    return {
      text: `În histograma alăturată sunt reprezentate mediile elevilor clasei ${cls} la ${subj} pe categorii. a) Ce categorie de medii are cei mai mulți elevi și câți elevi sunt în ea? b) Numărând de la stânga la dreapta, a câta coloană corespunde mediilor din categoria „${ranges[askIdx]}” și câți elevi reprezintă? c) Câți elevi sunt în total în clasă?`,
      fig,
      solution: lines(
        `a) Cea mai înaltă coloană este pentru „${ranges[maxIdx]}”, cu ${de(mx)} elevi.`,
        `b) Este a ${askIdx + 1}-a coloană și reprezintă ${de(counts[askIdx])} elevi.`,
        `c) Total: $${counts.join(' + ')} = ${counts.reduce((s, c) => s + c, 0)}$ elevi.`,
      ),
      verify: () => counts.length === 6,
    }
  }
}

/** Pie chart of favorite subjects with one missing percentage and one given count (Test 2, IV, p. 117). */
export function dataPieMissingSubject(rng: Rng): Made {
  const subPool = shuffle(rng, ['matematică', 'geografie', 'chimie', 'biologie', 'fizică', 'istorie', 'informatică', 'engleză'])
  const subjects = subPool.slice(0, 5)
  for (;;) {
    const [p1, p2, p3, p4] = [pick(rng, [15, 20, 25]), pick(rng, [10, 12.5, 15]), pick(rng, [15, 18.75, 20]), pick(rng, [6.25, 10, 12.5])]
    const p0 = 100 - p1 - p2 - p3 - p4
    if (p0 <= 20) continue
    const percs = [p0, p1, p2, p3, p4]
    const mult = int(rng, 1, 5)
    const total = percs.some((p) => !Number.isInteger(p)) ? 16 * 2 * mult : 20 * mult
    if (!percs.every((p) => Number.isInteger((p * total) / 100))) continue
    const counts = percs.map((p) => (p * total) / 100)
    const shortNames = subjects.map((s) => s.slice(0, 5) + '.')
    const fig = pieChart(percs, shortNames, ['?', `${num(p1, false)}%`, `${num(p2, false)}%`, `${num(p3, false)}%`, `${num(p4, false)}%`], [0, 2])
    return {
      text: `La un sondaj privind materia preferată s-au obținut datele din diagrama circulară alăturată (procentul pentru ${subjects[0]} lipsește). Știind că ${de(counts[4])} elevi preferă ${subjects[4]}, calculați: a) ce procent din elevi preferă ${subjects[0]}; b) câți elevi au participat la sondaj și câți preferă fiecare materie.`,
      fig,
      solution: lines(
        `a) $100\\% - (${[p1, p2, p3, p4].map((p) => `${num(p)}\\%`).join(' + ')}) = ${num(p0)}\\%$`,
        `b) Cei ${de(counts[4])} elevi reprezintă $${num(p4)}\\%$ din total, deci totalul este $${counts[4]} : \\frac{${num(p4)}}{100} = ${total}$ elevi.`,
        subjects.map((s, i) => `- ${s}: ${counts[i]} elevi`).join('\n\n'),
      ),
      verify: () => counts.reduce((s, c) => s + c, 0) === total,
    }
  }
}

/** Line chart of hourly temperatures (Test 2, III, p. 117). */
export function dataTemperatureLine(rng: Rng): Made {
  const city = pick(rng, ['Brașov', 'Sibiu', 'Cluj-Napoca', 'Iași', 'Craiova', 'Constanța', 'Timișoara', 'Suceava', 'Oradea', 'București'])
  const hours = ['8', '9', '10', '11', '12', '13', '14', '15', '16', '17']
  for (;;) {
    const peak = int(rng, 3, 6)
    const maxT = int(rng, 16, 26)
    const temps = hours.map((_, i) => maxT - Math.abs(i - peak) * int(rng, 1, 2) - (i === peak ? 0 : 1))
    // Keep strictly unique maximum
    temps[peak] = maxT
    const minT = Math.min(...temps)
    if (minT < 4 || temps.filter((t) => t === maxT).length > 1) continue
    const [hA, hB] = shuffle(rng, [0, 1, 2, 7, 8, 9]).slice(0, 2)
    const askHour = pick(rng, ['9', '10', '11', '14', '15', '16'])
    const askIdx = hours.indexOf(askHour)
    const diff = Math.abs(temps[hB] - temps[hA])
    const fig = lineChart(hours, temps, 2, { xl: 'Ora', yl: 'Temp.' })
    return {
      text: `La stația meteo din ${city}, temperaturile înregistrate între orele 8 și 17 sunt reprezentate în diagrama tip linie alăturată. Determinați: a) temperatura maximă și ora la care a fost atinsă; b) temperatura înregistrată la ora ${askHour}; c) diferența de temperatură dintre orele ${hours[hB]} și ${hours[hA]}.`,
      fig,
      solution: lines(
        `a) Temperatura maximă este $${maxT}^\\circ\\text{C}$, atinsă la ora ${hours[peak]}.`,
        `b) La ora ${askHour} temperatura a fost de $${temps[askIdx]}^\\circ\\text{C}$.`,
        `c) $|${temps[hB]} - ${temps[hA]}| = ${diff}^\\circ\\text{C}$.`,
      ),
      verify: () => temps[peak] === Math.max(...temps),
    }
  }
}

/** Horizontal bar chart of books borrowed on 5 weekdays (Test 3, IV, p. 118). */
export function dataBooksHorizontalChart(rng: Rng): Made {
  const month = pick(rng, ['octombrie', 'noiembrie', 'decembrie', 'ianuarie', 'februarie', 'martie', 'aprilie', 'mai'])
  const week = int(rng, 1, 4)
  const days = ['Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri']
  for (;;) {
    const vals = days.map(() => 10 * int(rng, 2, 10))
    const sum = vals.reduce((s, v) => s + v, 0)
    if (sum % 5 !== 0) continue
    const mean = sum / 5
    const dists = vals.map((v) => Math.abs(v - mean))
    const best = Math.min(...dists)
    if (dists.filter((d) => d === best).length !== 1) continue
    const nearDay = days[dists.indexOf(best)]
    if (!Number.isInteger((vals[0] * 100) / vals[3])) continue
    const pct = (vals[0] * 100) / vals[3]
    const fig = hbarChart(days, vals, 20, { xl: 'Nr. cărți', yl: 'Ziua' })
    return {
      text: `În diagrama cu bare orizontale alăturată este reprezentat numărul cărților împrumutate la biblioteca școlii în săptămâna a ${week}-a a lunii ${month}. a) Calculați media cărților împrumutate zilnic. b) În ce zi au împrumutat elevii un număr de cărți cel mai apropiat de medie? c) Cât la sută reprezintă cărțile împrumutate luni din cele împrumutate joi?`,
      fig,
      solution: lines(
        `a) Media zilnică: $\\frac{${vals.join(' + ')}}{5} = \\frac{${sum}}{5} = ${mean}$ cărți.`,
        `b) Cel mai apropiat număr de ${mean} este ${vals[dists.indexOf(best)]}, în ziua de **${nearDay}**.`,
        `c) $\\frac{${vals[0]}}{${vals[3]}} \\cdot 100\\% = ${pct}\\%$.`,
      ),
      verify: () => near(mean, sum / 5) && Number.isInteger(pct),
    }
  }
}

/** Two angles in a semi-circle pie diagram with given ratio x/y = p/q (p. 109, ex. 12). */
export function dataSemicircleRatio(rng: Rng): Made {
  const [p, q] = pick(rng, [[2, 3], [1, 2], [1, 3], [1, 4], [2, 7], [4, 5], [1, 5], [3, 7]])
  const k = 180 / (p + q)
  const [x, y] = [p * k, q * k]
  const fig = pieAnglesFig([x, y, 180], ['x°', 'y°', ''], ['', '', '180°'], [0, 1])
  return {
    text: `În diagrama circulară alăturată, două sectoare alcătuiesc împreună o jumătate de cerc ($180^\\circ$), iar raportul dintre măsurile lor $x^\\circ$ și $y^\\circ$ este $\\frac{${p}}{${q}}$. Calculați valorile lui $x$ și $y$.`,
    fig,
    solution: lines(
      `Cele două unghiuri au suma $180^\\circ$, iar $x = ${cf(p)}k$, $y = ${cf(q)}k$:`,
      show(`${cf(p)}k + ${cf(q)}k = 180 \\Rightarrow ${p + q}k = 180 \\Rightarrow k = ${k}`),
      `Deci $x = ${x}$ și $y = ${y}$ (adică $${x}^\\circ$ și $${y}^\\circ$).`,
    ),
    verify: () => x + y === 180 && x * q === y * p,
  }
}

/** Vertical bar chart of a survey with N total respondents (p. 110, ex. 15). */
export function dataSurveyBars(rng: Rng): Made {
  const topic = pick(rng, [
    'activitățile extrașcolare preferate',
    'sportul preferat',
    'destinația excursiei tematice',
    'meniul cantinei școlare',
    'proiectul ecologic al școlii',
    'profesia dorită în viitor',
  ])
  const opts = ['a)', 'b)', 'c)', 'd)', 'e)']
  for (;;) {
    const raw = [int(rng, 1, 3), int(rng, 3, 6), int(rng, 5, 9), int(rng, 2, 5), int(rng, 1, 4)]
    const sum = raw.reduce((s, v) => s + v, 0)
    const mult = int(rng, 1, 8)
    if ((600 * mult) % sum !== 0) continue
    const N = 600 * mult
    const k = N / sum
    const counts = raw.map((v) => v * k)
    const ps = raw.map((v) => v * 10)
    const fig = barChart(opts, ps, 20)
    return {
      text: `La un sondaj privind ${topic} au răspuns ${de(N)} elevi, iar repartiția răspunsurilor este prezentată în diagrama cu bare verticale alăturată (înălțimile sunt proporționale cu numărul de elevi). Calculați câți elevi au ales fiecare dintre variantele a)–e).`,
      fig,
      solution: lines(
        `Adunăm înălțimile barelor: $${ps.join(' + ')} = ${sum * 10}$.`,
        `Fiecărei unități de pe grafic îi corespund $${N} : ${sum * 10} = ${k / 10}$ elevi:`,
        opts.map((o, i) => `${o} $${ps[i]} \\cdot ${num(k / 10)} = ${counts[i]}$ elevi`).join('; ') + '.',
      ),
      verify: () => counts.reduce((s, c) => s + c, 0) === N,
    }
  }
}

// ================= 4.5 Probabilități (joins vi-ratios) =================

/** Urn with 4 colours of balls: four probability questions including "A or B" (p. 112, ex. 1, 6). */
export function probUrnUnion(rng: Rng): Made {
  const cols: [string, string][] = [['albe', 'albă'], ['roșii', 'roșie'], ['negre', 'neagră'], ['galbene', 'galbenă']]
  const cs = cols.map(() => int(rng, 3, 14))
  const total = cs.reduce((s, c) => s + c, 0)
  return {
    text: `Într-un sac sunt ${cs[0]} bile albe, ${cs[1]} bile roșii, ${cs[2]} bile negre și ${cs[3]} bile galbene. Care este probabilitatea ca, extrăgând o bilă la întâmplare, aceasta să fie: a) albă; b) roșie; c) neagră sau galbenă; d) albă, roșie sau galbenă?`,
    solution: lines(
      `Numărul total de cazuri posibile este $${cs.join(' + ')} = ${total}$.`,
      `a) $${fracEq(cs[0], total)}$`,
      `b) $${fracEq(cs[1], total)}$`,
      `c) $${fracEq(cs[2] + cs[3], total)}$`,
      `d) $${fracEq(cs[0] + cs[1] + cs[3], total)}$`,
    ),
    verify: () => total === cs.reduce((s, c) => s + c, 0),
  }
}

/** Balls numbered 1..N: compare chances of perfect square vs prime (p. 112, ex. 5). */
export function probSquareVsPrime(rng: Rng): Made {
  const N = int(rng, 15, 36)
  const isP = (n: number) => n > 1 && range(2, Math.floor(Math.sqrt(n))).every((d) => n % d !== 0)
  const sq = range(1, N).filter((v) => Number.isInteger(Math.sqrt(v)))
  const pr = range(1, N).filter(isP)
  return {
    text: `O urnă conține ${de(N)} bile identice numerotate de la 1 la ${N}. Din urnă se extrage la întâmplare o bilă. Care șansă este mai mare: să extragem o bilă numerotată cu un pătrat perfect sau o bilă numerotată cu un număr prim?`,
    solution: lines(
      `Pătratele perfecte de la 1 la ${N} sunt $${sq.join(', ')}$ (${sq.length} cazuri favorabile), deci $p_1 = ${fracEq(sq.length, N)}$.`,
      `Numerele prime de la 1 la ${N} sunt $${pr.join(', ')}$ (${pr.length} cazuri favorabile), deci $p_2 = ${fracEq(pr.length, N)}$.`,
      `Deoarece $${pr.length} > ${sq.length}$, șansa mai mare este să extragem un **număr prim**.`,
    ),
    verify: () => pr.length > sq.length,
  }
}

/** Probability that random digit x makes a number divisible by 2, 3, 4 or 9 (p. 112, ex. 10). */
export function probDigitDivisible(rng: Rng): Made {
  const a = int(rng, 1, 8), b = int(rng, 0, 9)
  const d1 = pick(rng, [2, 5])
  const d2 = pick(rng, [3, 4, 9])
  const ok1 = range(0, 9).filter((x) => (100 * a + 10 * b + x) % d1 === 0)
  const ok2 = range(0, 9).filter((x) => (100 * a + 10 * b + x) % d2 === 0)
  return {
    text: `Determinați probabilitatea ca, înlocuind la întâmplare cifra $x$ (din cele 10 cifre): a) numărul $\\overline{${a}${b}x}$ să fie divizibil cu ${d1}; b) numărul $\\overline{${a}${b}x}$ să fie divizibil cu ${d2}.`,
    solution: lines(
      'Sunt 10 cifre posibile ($0, 1, \\ldots, 9$).',
      `a) ${ok1.length === 1 ? 'Cifra potrivită este' : 'Cifrele potrivite sunt'} $\\{${ok1.join(', ')}\\}$ (${ok1.length === 1 ? 'un caz' : `${ok1.length} cazuri`}): $p = ${fracEq(ok1.length, 10)}$.`,
      `b) ${ok2.length === 1 ? 'Cifra potrivită este' : 'Cifrele potrivite sunt'} $\\{${ok2.join(', ')}\\}$ (${ok2.length === 1 ? 'un caz' : `${ok2.length} cazuri`}): $p = ${fracEq(ok2.length, 10)}$.`,
    ),
    verify: () => ok1.length >= 1 && ok2.length >= 1,
  }
}

/** Probability of an event not happening (p. 113, ex. 17, 20) and drawing without replacement (p. 113, ex. 18). */
export function probComplementOrSecondDraw(rng: Rng): Made {
  if (rng() < 0.5) {
    const p = int(rng, 12, 65)
    return {
      text: `Într-un depozit, ${p}% dintre produse sunt de categoria I (sau într-un eveniment probabilitatea realizării este ${p}%). Care este probabilitatea ca, alegând la întâmplare un produs, acesta să nu fie de categoria I?`,
      solution: lines(
        `Probabilitatea evenimentului contrar este $100\\% - ${p}\\% = ${100 - p}\\% = ${fracEq(100 - p, 100)}$.`,
      ),
      verify: () => p + (100 - p) === 100,
    }
  }
  const r = int(rng, 4, 12), v = int(rng, 3, 10)
  const total = r + v
  return {
    text: `Într-o urnă sunt ${de(r)} bile roșii și ${de(v)} bile verzi. Se extrage o bilă și se constată că este verde. Bila nu se mai pune în urnă. Care este probabilitatea ca, extrăgând o nouă bilă, aceasta să fie tot verde?`,
    solution: lines(
      `După prima extragere, în urnă rămân ${de(r)} bile roșii și $${v} - 1 = ${v - 1}$ bile verzi, adică $${total - 1}$ bile în total.`,
      show(`p = ${fracEq(v - 1, total - 1)}`),
    ),
    verify: () => v - 1 >= 2 && r + (v - 1) === total - 1,
  }
}

/** Set of angle measures: probability of null, acute, right, obtuse, straight (p. 113, ex. 21). */
export function probAngleTypes(rng: Rng): Made {
  const pool = [0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 180]
  const chosen = shuffle(rng, pool.filter((a) => a !== 0 && a !== 90 && a !== 180)).slice(0, 6)
  const M = [0, 90, 180, ...chosen].sort((a, b) => a - b)
  const n = M.length
  const acute = M.filter((a) => a > 0 && a < 90).length
  const obtuse = M.filter((a) => a > 90 && a < 180).length
  return {
    text: `Se consideră mulțimea $M = \\{${M.map((a) => `${a}^\\circ`).join(', ')}\\}$. Calculați probabilitatea ca, alegând la întâmplare un element din $M$, acesta să reprezinte măsura unui unghi: a) nul; b) ascuțit; c) drept; d) obtuz; e) alungit.`,
    solution: lines(
      `Mulțimea are ${n} elemente (cazuri posibile).`,
      `a) Nul ($0^\\circ$): $p = \\frac{1}{${n}}$`,
      `b) Ascuțit (între $0^\\circ$ și $90^\\circ$, ${acute} unghiuri): $p = ${fracEq(acute, n)}$`,
      `c) Drept ($90^\\circ$): $p = \\frac{1}{${n}}$`,
      `d) Obtuz (între $90^\\circ$ și $180^\\circ$, ${obtuse} unghiuri): $p = ${fracEq(obtuse, n)}$`,
      `e) Alungit ($180^\\circ$): $p = \\frac{1}{${n}}$`,
    ),
    verify: () => 1 + acute + 1 + obtuse + 1 === n,
  }
}

/** Two dice: probability of a double or sum < S (p. 113, ex. 22, 24). */
export function probTwoDice(rng: Rng): Made {
  if (rng() < 0.4) {
    return {
      text: 'Se aruncă simultan două zaruri obișnuite. Care este probabilitatea să se obțină o dublă (același număr pe ambele fețe)?',
      solution: lines(
        'Există $6 \\cdot 6 = 36$ rezultate posibile $(a, b)$, cu $a, b \\in \\{1, 2, 3, 4, 5, 6\\}$.',
        'Dublele sunt $(1,1), (2,2), (3,3), (4,4), (5,5), (6,6)$ — 6 cazuri favorabile:',
        show('p = \\frac{6}{36} = \\frac{1}{6}'),
      ),
      verify: () => true,
    }
  }
  const S = int(rng, 5, 11)
  const fav = range(1, 6).flatMap((a) => range(1, 6).filter((b) => a + b < S).map((b) => [a, b]))
  return {
    text: `Se aruncă două zaruri obișnuite. Care este probabilitatea ca suma punctelor de pe fețele apărute să fie mai mică decât ${S}?`,
    solution: lines(
      'Există $6 \\cdot 6 = 36$ perechi posibile $(a, b)$.',
      `Perechile cu $a + b < ${S}$ sunt în număr de ${fav.length}, deci:`,
      show(`p = ${fracEq(fav.length, 36)}`),
    ),
    verify: () => fav.length >= 6 && fav.length < 36,
  }
}

/** Choosing 2 students from a class: probability both are girls (p. 113, ex. 23). */
export function probTwoStudents(rng: Rng): Made {
  const b = int(rng, 8, 15)
  const f = int(rng, 8, 16)
  const n = b + f
  const fav = (f * (f - 1)) / 2
  const tot = (n * (n - 1)) / 2
  return {
    text: `Într-o clasă sunt ${de(b)} băieți și ${de(f)} fete. Diriginta dorește să aleagă la întâmplare 2 elevi pentru consiliul elevilor. Care este probabilitatea ca amândoi elevii aleși să fie fete?`,
    solution: lines(
      `În total sunt ${n} elevi. Numărul de perechi posibile de 2 elevi este $\\frac{${n} \\cdot ${n - 1}}{2} = ${tot}$.`,
      `Numărul de perechi formate doar din fete este $\\frac{${f} \\cdot ${f - 1}}{2} = ${fav}$.`,
      show(`p = ${fracEq(fav, tot)}`),
    ),
    verify: () => fav < tot && Number.isInteger(fav) && Number.isInteger(tot),
  }
}

/** Urn pigeonhole + probability: not blue + minimum draws to guarantee a blue ball (p. 113, ex. 25). */
export function probPigeonholeUrn(rng: Rng): Made {
  const w = int(rng, 6, 16)
  const bl = int(rng, 3, 10)
  const total = w + bl
  return {
    text: `Într-o urnă sunt ${de(w)} bile albe și ${de(bl)} bile albastre. a) Care este probabilitatea ca, extrăgând o bilă, aceasta să nu fie albastră? b) Câte bile trebuie să extragem (fără a privi) pentru a fi siguri că am extras cel puțin o bilă albastră?`,
    solution: lines(
      `a) A nu fi albastră înseamnă a fi albă: $p = ${fracEq(w, total)}$.`,
      `b) În cel mai nefavorabil caz extragem mai întâi toate cele ${de(w)} bile albe; următoarea bilă este sigur albastră, deci trebuie extrase **${w + 1} bile**.`,
    ),
    verify: () => w + bl === total,
  }
}

/** Book with 2N pages: probability right-hand page is even / divisible by d (p. 113, ex. 27). */
export function probBookPages(rng: Rng): Made {
  const half = int(rng, 80, 180)
  const pages = 2 * half
  const d = pick(rng, [7, 9, 11, 13, 15, 17, 19])
  // Right-hand pages are odd: 1, 3, ..., 2*half - 1. Multiples of odd d among odd <= pages:
  const fav = range(1, half).filter((k) => (2 * k - 1) % d === 0).length
  return {
    text: `Alexandru deschide la întâmplare o carte care are ${de(pages)} pagini (numerotate de la 1 la ${pages}, cu paginile impare pe partea dreaptă). a) Care este probabilitatea ca numărul paginii din dreapta să fie par? b) Care este probabilitatea ca, alegând la întâmplare una dintre paginile din dreapta, numărul ei să fie divizibil cu ${d}?`,
    solution: lines(
      'a) Orice pagină din dreapta are număr impar, deci evenimentul este imposibil: $p = 0$.',
      `b) Pe partea dreaptă sunt ${de(half)} pagini (numerele impare de la 1 la ${pages - 1}). Dintre ele, sunt divizibile cu ${d} un număr de ${fav} pagini:`,
      show(`p = ${fracEq(fav, half)}`),
    ),
    verify: () => fav >= 3 && fav < half,
  }
}

/** Probability from a mark frequency table (p. 113, ex. 26). */
export function probMarksTable(rng: Rng): Made {
  const cls = pick(rng, ['a VI-a A', 'a VI-a B', 'a VI-a C', 'a VI-a D', 'a VI-a E'])
  const subj = pick(rng, ['matematică', 'istorie', 'geografie', 'biologie', 'fizică', 'engleză'])
  const notes = [10, 9, 8, 7, 6, 5]
  const counts = notes.map(() => int(rng, 2, 8))
  const total = counts.reduce((s, c) => s + c, 0)
  const ask = pick(rng, [6, 7, 8, 9])
  const idx = notes.indexOf(ask)
  const ge = counts.slice(0, idx + 1).reduce((s, c) => s + c, 0)
  const fig = table([['Nota', ...notes.map(String)], ['Nr. elevi', ...counts.map(String)]], { cell: 38, first: 64 })
  return {
    text: `Notele obținute de cei ${total} elevi ai clasei ${cls} la lucrarea scrisă la ${subj} sunt centralizate în tabelul alăturat. a) Care este probabilitatea ca, alegând un elev la întâmplare, acesta să fi avut nota ${ask}? b) Care este probabilitatea să fi avut cel puțin nota ${ask}?`,
    fig,
    solution: lines(
      `Totalul elevilor este $${counts.join(' + ')} = ${total}$.`,
      `a) Nota ${ask} au luat-o ${de(counts[idx])} elevi: $p = ${fracEq(counts[idx], total)}$.`,
      `b) Cel puțin nota ${ask} au luat $${counts.slice(0, idx + 1).join(' + ')} = ${ge}$ elevi: $p = ${fracEq(ge, total)}$.`,
    ),
    verify: () => ge >= counts[idx] && total === counts.reduce((s, c) => s + c, 0),
  }
}

// ================= the kinds =================

export const KINDS: GradeKind[] = [
  {
    id: 'vi-book-proportional', label: 'Mărimi direct și invers proporționale (Mate 2000+)', topic: 'Algebră', joins: 'vi-proportion',
    forms: {
      1: [dpCheckTable, dpFillTable, dpOrderedSets, dpTwoProduct, dpThreePairSumDiff, ipCheckTable, ipFillTable, ipOrderedSets, ipDirectOrInverseFacts, ipTwoMeanOrThreeDiff],
      2: [dpThreeDiffOrMean, dpThreeProduct, dpTwoPercentAndLinear, dpTwoDigitReverse, dpLinearRatioExpr, ipSplitThree, ipHomogeneousRatio, ipAnglesAroundPoint, ipTwoFromGcd],
      3: [dpPeriodicSum, dpSumPairsXYZ, dpInverseTailNatural, dpPairwiseSums, dpSixDigitReverse, ipFiveMixedMean, ipReciprocalPairs, ipTelescopingSeq],
    },
  },
  {
    id: 'vi-book-r3-prob', label: 'Regula de trei simplă și probabilități (Mate 2000+)', topic: 'Algebră', joins: 'vi-ratios',
    forms: {
      1: [r3DirectPair, r3InversePair, probUrnUnion, probSquareVsPrime],
      2: [r3PumpsScaledTank, r3CosmicSpeeds, probDigitDivisible, probComplementOrSecondDraw],
      3: [r3CompoundWorkers, r3JourneyDelay, r3CrewChange, r3TwoCrews, probAngleTypes, probTwoDice, probTwoStudents, probPigeonholeUrn, probBookPages, probMarksTable],
    },
  },
  {
    id: 'vi-data', label: 'Organizarea datelor: tabele, frecvențe, diagrame', topic: 'Algebră',
    forms: {
      1: [dataTableClassify, dataMarksBarChart, dataAveragesTable, dataSportFrequencyTable],
      2: [dataTableToPie, dataPieAnglesPercent, dataPieGradesToCounts, dataHistogram, dataPieMissingSubject],
      3: [dataTemperatureLine, dataBooksHorizontalChart, dataSemicircleRatio, dataSurveyBars],
    },
  },
]
