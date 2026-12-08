// Grade VII algebra after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Algebra\2 Multimea numerelor reale (p. 14-38)`): lesson 2.9, the weighted arithmetic
// mean (pp. 32–33). One new kind, `vii-weighted-mean`. The lesson has no stars: the plain means (ex. 1, 3) are easy,
// the roots and the word problems (ex. 2, 4–10) medium, the unknown numbers and weights (ex. 11–13) hard.
// Each form names its exercise.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { de, gcd, int, pick, shuffle, type Rng } from './tex'
import { pctTex, q, qAdd, qDec, qMul, qVal, type Q } from './ratUtil'
import { L, chain, close, evalSum, lines, polyTex, collect, type Poly } from './grade7puisor5'

const MAP = 'Media aritmetică ponderată a numerelor $a_1, a_2, \\ldots, a_n$ cu ponderile $p_1, p_2, \\ldots, p_n$ este $m_{ap} = \\frac{a_1p_1 + a_2p_2 + \\ldots + a_np_n}{p_1 + p_2 + \\ldots + p_n}$.'
const finite = (d: number) => { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1 }
/** 3, 4 și 5 */
const list = (xs: string[]) => (xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(', ')} și ${xs[xs.length - 1]}`)
const sumQ = (xs: Q[]) => xs.reduce((s, x) => qAdd(s, x), q(0))
/** a decimal with comma for the text: 1,35 */
const dec = (x: Q) => qDec(x)

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 32, ex. 1 */
export function weightedNumbers(rng: Rng): Made {
  type It = { t: string; s: string; v: Q; r: string }
  const mk = (): It => {
    for (;;) {
      const n = pick(rng, [2, 2, 3])
      const style = pick(rng, ['int', 'dec', 'mix'])
      const xs: Q[] = Array.from({ length: n }, (_, i) =>
        style === 'int' || (style === 'mix' && i === 0) ? q(int(rng, 1, 12)) : q(int(rng, 1, 60), pick(rng, [10, 10, 100])))
      const ps = Array.from({ length: n }, () => int(rng, 1, 8))
      if (new Set(xs.map((x) => x.join('/'))).size < n || new Set(ps).size < 2) continue
      const S = ps.reduce((a, b) => a + b, 0)
      const N = sumQ(xs.map((x, i) => qMul(x, q(ps[i]))))
      const v = qMul(N, q(1, S))
      if (!finite(v[1]) || dec(v).length > 7) continue
      const t = `${list(xs.map((x) => `$${dec(x)}$`))} cu ponderile ${list(ps.map((p) => `$${p}$`))}`
      const prods = xs.map((x, i) => `${dec(x)} \\cdot ${ps[i]}`).join(' + ')
      const s = `m_{ap} = \\frac{${prods}}{${ps.join(' + ')}} = \\frac{${dec(N)}}{${S}} = ${dec(v)}`
      return { t, s, v, r: dec(v) }
    }
  }
  const its = [mk(), mk()]
  return {
    text: `Să se calculeze media aritmetică ponderată pentru: ${its.map((x, i) => `${L[i]}) ${x.t}`).join('; ')}.`,
    solution: lines(MAP, ...its.map((x, i) => `${L[i]}) $${x.s}$`)),
    verify: () => its.every((x) => close(qVal(x.v), Number(x.r.replace('{,}', '.')))),
  }
}

/** p. 32, ex. 3: the mean mark of a class, from a table */
export function classTable(rng: Rng): Made {
  for (;;) {
    const marks = shuffle(rng, [3, 4, 5, 6, 7, 8, 9, 10]).slice(0, int(rng, 5, 7)).sort((a, b) => a - b)
    const counts = marks.map(() => int(rng, 1, 8))
    const S = counts.reduce((a, b) => a + b, 0)
    if (S < 15 || S > 32) continue
    const N = marks.reduce((s, m, i) => s + m * counts[i], 0)
    const v = q(N, S)
    const head = `\\text{Nr. elevi} & ${counts.join(' & ')} \\\\ \\hline \\text{Nota} & ${marks.join(' & ')}`
    const table = `$$\\begin{array}{|c|${marks.map(() => 'c|').join('')}} \\hline ${head} \\\\ \\hline \\end{array}$$`
    const r = pctTex(v)
    return {
      text: `Să se calculeze nota medie pe clasă:\n\n${table}`,
      solution: lines(
        'Nota medie este media aritmetică ponderată a notelor, cu ponderile egale cu numărul de elevi care au luat fiecare notă.',
        `$m = \\frac{${marks.map((m, i) => `${m} \\cdot ${counts[i]}`).join(' + ')}}{${counts.join(' + ')}} = \\frac{${N}}{${S}} ${r}$`,
      ),
      verify: () => (r.startsWith('=') ? r === `= ${qDec(v)}` : Math.abs(N / S - Number(r.slice(8).replace('{,}', '.'))) < 0.006),
    }
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 32, ex. 2: means of roots */
export function radicalWeighted(rng: Rng): Made {
  type It = { t: string; s: string; r: string; v: number }
  const mk = (): It => {
    for (;;) {
      const m = pick(rng, [2, 3, 5]), n = int(rng, 2, 3)
      // each number: √(s²m), c√m, or c√m ± r
      const xs = Array.from({ length: n }, () => {
        const k = pick(rng, ['big', 'c', 'sum', 'neg'] as const)
        if (k === 'big') { const s = int(rng, 2, 5); return { w: `\\sqrt{${s * s * m}}`, p: [{ c: q(s), m }] as Poly } }
        const c = int(rng, 1, 4), cw = c === 1 ? '' : `${c}`
        if (k === 'c') return { w: `${cw}\\sqrt{${m}}`, p: [{ c: q(c), m }] as Poly }
        if (k === 'neg') return { w: `-${cw}\\sqrt{${m}}`, p: [{ c: q(-c), m }] as Poly }
        const r = int(rng, 1, 3)
        return { w: `${cw}\\sqrt{${m}} + ${r}`, p: [{ c: q(c), m }, { c: q(r), m: 1 }] as Poly }
      })
      const ps = Array.from({ length: n }, () => int(rng, 1, 6))
      if (new Set(xs.map((x) => x.w)).size < n || new Set(ps).size < 2) continue
      const S = ps.reduce((a, b) => a + b, 0)
      const tot = collect(xs.flatMap((x, i) => x.p.map((t) => ({ c: qMul(t.c, q(ps[i])), m: t.m }))))
      if (!tot.length) continue
      const res = tot.map((t) => ({ ...t, c: qMul(t.c, q(1, S)) }))
      if (res.some((t) => t.c[1] > 30)) continue
      const simp = xs.map((x, i) => {
        const w = polyTex(x.p)
        return x.p.length > 1 ? `${ps[i]}\\left(${w}\\right)` : `${ps[i]} \\cdot ${x.p[0].c[0] < 0 ? `\\left(${w}\\right)` : w}`
      }).join(' + ')
      const t = `${list(xs.map((x) => `$${x.w}$`))} cu ponderile ${list(ps.map((p) => `$${p}$`))}`
      // a sum with no common factor stays one fraction, as the book leaves it
      const g = tot.reduce((a, t) => gcd(a, Math.abs(t.c[0])), S)
      const s = `m_{ap} = ${chain(`\\frac{${simp}}{${S}}`, `\\frac{${polyTex(tot)}}{${S}}`, ...(tot.length > 1 && g === 1 ? [] : [polyTex(res)]))}`
      const v = xs.reduce((a, x, i) => a + ps[i] * x.p.reduce((b, t) => b + qVal(t.c) * Math.sqrt(t.m), 0), 0) / S
      return { t, s, r: polyTex(res), v }
    }
  }
  const its = [mk(), mk()]
  return {
    text: `Să se calculeze media aritmetică ponderată pentru: ${its.map((x, i) => `${L[i]}) ${x.t}`).join('; ')}.`,
    solution: lines(MAP, 'Scoatem întâi factorii de sub radicali și adunăm termenii asemenea de la numărător.', ...its.map((x, i) => `${L[i]}) $${x.s}$`)),
    verify: () => its.every((x) => close(x.v, evalSum(x.r))),
  }
}

/** p. 32, ex. 4, 7, 8; p. 33, ex. 9, 10: word problems */
export function meanProblems(rng: Rng): Made {
  type P = { text: string; prods: string; S: number; N: Q; unit: string; v: Q; check: number }
  const shapes: (() => P | null)[] = [
    // candies
    () => {
      const a = int(rng, 2, 9), b = int(rng, 2, 9), p = int(rng, 10, 30), r = int(rng, 10, 30)
      if (p === r || a === b) return null
      const N = q(a * p + b * r), v = q(a * p + b * r, a + b)
      return { text: `Dacă amestecăm $${a}$ kg de bomboane de $${p}$ lei/kg cu $${b}$ kg de bomboane de $${r}$ lei/kg, cu ce preț mediu trebuie vândut amestecul?`, prods: `${a} \\cdot ${p} + ${b} \\cdot ${r}`, S: a + b, N, unit: '\\text{ lei/kg}', v, check: (a * p + b * r) / (a + b) }
    },
    // the train
    () => {
      const a = int(rng, 1, 4), b = int(rng, 1, 4), p = 10 * int(rng, 4, 9), r = 10 * int(rng, 4, 9)
      if (p === r) return null
      const v = q(a * p + b * r, a + b)
      return { text: `Un tren a mers $${a}$ ${a === 1 ? 'oră' : 'ore'} cu $${p}$ km/h și $${b}$ ${b === 1 ? 'oră' : 'ore'} cu $${r}$ km/h. Cu ce viteză medie a mers trenul?`, prods: `${a} \\cdot ${p} + ${b} \\cdot ${r}`, S: a + b, N: q(a * p + b * r), unit: '\\text{ km/h}', v, check: (a * p + b * r) / (a + b) }
    },
    // chocolates
    () => {
      const a = int(rng, 2, 5), b = int(rng, 1, 3), p = q(int(rng, 18, 45), 10), r = q(int(rng, 18, 45), 10)
      if (qVal(p) === qVal(r)) return null
      const N = qAdd(qMul(p, q(a)), qMul(r, q(b))), v = qMul(N, q(1, a + b))
      return { text: `Un copil a cumpărat $${a}$ ciocolate cu $${dec(p)}$ lei bucata și ${b === 1 ? 'o ciocolată' : `$${b}$ ciocolate`} cu $${dec(r)}$ lei${b === 1 ? '' : ' bucata'}. Cât a dat în medie pe ciocolată?`, prods: `${a} \\cdot ${dec(p)} + ${b} \\cdot ${dec(r)}`, S: a + b, N, unit: '\\text{ lei}', v, check: (a * qVal(p) + b * qVal(r)) / (a + b) }
    },
    // heights
    () => {
      const n = int(rng, 18, 30), a = int(rng, 3, 9), b = int(rng, 3, 9), c = n - a - b
      const [h1, h2, h3] = shuffle(rng, [130, 135, 140, 145, 150, 155]).slice(0, 3).map((h) => q(h, 100))
      if (c < 2) return null
      const N = sumQ([qMul(h1, q(a)), qMul(h2, q(b)), qMul(h3, q(c))]), v = qMul(N, q(1, n))
      return { text: `Într-o clasă de ${de(n)} elevi, $${a}$ au $${dec(h1)}$ m, $${b}$ au $${dec(h2)}$ m, iar restul $${dec(h3)}$ m înălțime. Care este înălțimea medie a elevilor clasei?`, prods: `${a} \\cdot ${dec(h1)} + ${b} \\cdot ${dec(h2)} + ${c} \\cdot ${dec(h3)}`, S: n, N, unit: '\\text{ m}', v, check: (a * qVal(h1) + b * qVal(h2) + c * qVal(h3)) / n }
    },
    // minutes
    () => {
      const x = int(rng, 3, 8), y = int(rng, 4, 12), z = int(rng, 6, 15), k = int(rng, 2, 3), n = 2 + k
      if (x === y || y === z) return null
      const N = q(x + y + k * z), v = q(x + y + k * z, n)
      const nr = ['', '', 'două', 'trei'][k]
      return { text: `Un elev are de rezolvat ${['', '', '', '', 'patru', 'cinci'][n]} exerciții. A rezolvat primul exercițiu în $${x}$ minute, al doilea în $${y}$ minute și ultimele ${nr} în câte $${z}$ minute fiecare. Care a fost timpul mediu de rezolvare a unui exercițiu?`, prods: `${x} \\cdot 1 + ${y} \\cdot 1 + ${z} \\cdot ${k}`, S: n, N, unit: '\\text{ min}', v, check: (x + y + k * z) / n }
    },
  ]
  const order = shuffle(rng, shapes.map((_, i) => i))
  for (let tries = 0; ; tries++) {
    const p = shapes[order[tries % shapes.length]]()
    if (!p || !finite(p.v[1]) || dec(p.v).length > 8) continue
    const r = dec(p.v)
    return {
      text: p.text,
      solution: lines(
        'Media este o medie aritmetică ponderată: fiecare valoare se înmulțește cu ponderea ei (cantitatea, timpul, numărul de bucăți sau de elevi), iar suma se împarte la suma ponderilor.',
        `$m = \\frac{${p.prods}}{${p.S}} = \\frac{${dec(p.N)}}{${p.S}} = ${r}${p.unit}$`,
      ),
      verify: () => close(p.check, Number(r.replace('{,}', '.'))),
    }
  }
}

/** p. 32, ex. 5 and 6: the mark still needed */
export function neededMark(rng: Rng): Made {
  for (;;) {
    const n = int(rng, 3, 6), marks = Array.from({ length: n }, () => int(rng, 4, 10)).sort((a, b) => a - b)
    const M = int(rng, 6, 9), s = marks.reduce((a, b) => a + b, 0), x = M * (n + 1) - s
    if (x < 2 || x > 10) continue
    const ms = list(marks.map((m) => `$${m}$`))
    const text = rng() < 0.5
      ? `Ce notă trebuie să mai ia un elev care are notele ${ms}, dacă vrea să obțină media $${M}$?`
      : `Un elev are notele ${ms}. Ce notă îi mai trebuie pentru a obține media $${M}$?`
    return {
      text,
      solution: lines(
        `Cu nota $x$ elevul va avea $${n + 1}$ note, iar suma lor trebuie să fie $${M} \\cdot ${n + 1} = ${M * (n + 1)}$.`,
        `$${marks.join(' + ')} + x = ${M * (n + 1)} \\Rightarrow ${s} + x = ${M * (n + 1)} \\Rightarrow x = ${x}$, deci elevul are nevoie de nota $${x}$.`,
      ),
      verify: () => (s + x) / (n + 1) === M,
    }
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 33, ex. 11: the first number is k times the other */
export function multipleNumbers(rng: Rng): Made {
  for (;;) {
    const k = pick(rng, [2, 3, 4]), p = int(rng, 1, 7), r = int(rng, 1, 9), x = q(int(rng, 2, 60), pick(rng, [1, 10]))
    if (p === r) continue
    const m = qMul(x, q(k * p + r, p + r))
    if (!finite(m[1]) || dec(m).length > 6) continue
    const word = ['', '', 'dublul', 'triplul', 'împătritul'][k]
    const kx = qMul(x, q(k))
    return {
      text: `Aflați două numere dacă primul este ${word} celuilalt, iar media lor aritmetică ponderată cu ponderile $${p}$ și $${r}$ este $${dec(m)}$.`,
      solution: lines(
        `Fie $x$ al doilea număr; primul este $${k}x$.`,
        `$\\frac{${k}x \\cdot ${p} + x \\cdot ${r}}{${p} + ${r}} = ${dec(m)} \\Rightarrow ${k * p + r}x = ${dec(m)} \\cdot ${p + r} = ${dec(qMul(m, q(p + r)))} \\Rightarrow x = ${dec(x)}$`,
        `Numerele sunt $${dec(kx)}$ și $${dec(x)}$.`,
      ),
      verify: () => close((qVal(kx) * p + qVal(x) * r) / (p + r), qVal(m)),
    }
  }
}

/** p. 33, ex. 12: an unknown number with an unknown weight */
export function unknownWeight(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 1, 9), b = int(rng, 1, 9), c = int(rng, 2, 9), d = int(rng, 2, 9), x = int(rng, 2, 40)
    const num = a * (x + 1) + b * c + x * d, den = x + 1 + c + d
    if (num % den) continue
    const M = num / den
    const A = a + d - M, B = M * (1 + c + d) - a - b * c
    if (A === 0 || a === b) continue
    return {
      text: `Media aritmetică ponderată a numerelor $${a}$, $${b}$, $x$ cu ponderile $x + 1$, $${c}$, $${d}$ este $${M}$. Să se afle $x$.`,
      solution: lines(
        `$\\frac{${a}(x + 1) + ${b} \\cdot ${c} + x \\cdot ${d}}{x + 1 + ${c} + ${d}} = ${M}$`,
        `$${a}x + ${a} + ${b * c} + ${d}x = ${M}(x + ${1 + c + d}) \\Rightarrow ${a + d}x + ${a + b * c} = ${M}x + ${M * (1 + c + d)}$`,
        `$${A === 1 ? '' : A === -1 ? '-' : A}x = ${B} \\Rightarrow x = ${x}$`,
      ),
      verify: () => A * x === B && (a * (x + 1) + b * c + x * d) / (x + 1 + c + d) === M,
    }
  }
}

/** p. 33, ex. 13: the roots cancel */
export function rootUnknown(rng: Rng): Made {
  for (;;) {
    const m = pick(rng, [2, 3, 5, 7]), a = int(rng, 1, 9), b = int(rng, 1, 6), s = int(rng, 1, 4), c = int(rng, 1, 3), r = s * c
    const p = int(rng, 1, 5), M = int(rng, 2, 9), S = p + r + s
    const sx = M * S - p * a - r * b
    if (sx % s || r === p) continue
    const x = sx / s
    const cw = c === 1 ? '' : `${c}`
    return {
      text: `Aflați $x$ dacă media aritmetică ponderată a numerelor $${a}$, $${b} - \\sqrt{${m}}$ și $x + ${cw}\\sqrt{${m}}$ cu ponderile $${p}$, $${r}$ și $${s}$ este $${M}$.`,
      solution: lines(
        `$\\frac{${a} \\cdot ${p} + ${r}\\left(${b} - \\sqrt{${m}}\\right) + ${s}\\left(x + ${cw}\\sqrt{${m}}\\right)}{${p} + ${r} + ${s}} = ${M}$`,
        `$${p * a} + ${r * b} - ${r === 1 ? '' : r}\\sqrt{${m}} + ${s === 1 ? '' : s}x + ${s * c === 1 ? '' : s * c}\\sqrt{${m}} = ${M * S}$; radicalii se reduc.`,
        `$${s === 1 ? '' : s}x = ${M * S} - ${p * a + r * b} = ${sx} \\Rightarrow x = ${x}$`,
      ),
      verify: () => close((a * p + r * (b - Math.sqrt(m)) + s * (x + c * Math.sqrt(m))) / S, M),
    }
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-weighted-mean', label: 'Media aritmetică ponderată', topic: 'Algebră',
    forms: {
      1: [weightedNumbers, classTable],
      2: [radicalWeighted, meanProblems, neededMark],
      3: [multipleNumbers, unknownWeight, rootUnknown],
    },
  },
]

