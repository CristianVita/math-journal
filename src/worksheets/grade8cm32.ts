// Clubul matematicienilor VIII, part II, lesson I.3 (the linear function), pp. 42–46 (ex. 32–63); answers on pp. 138–140.
// Consolidare = level 2, Aprofundare = 3. "Șapte stele" (64–72) are skipped; ex. 45 already exists (lfTwoLinesArea).
// Book errors: p. 139, ex. 52 d ends with A(−1/7, 23/7) instead of A(7/4, 11/4); ex. 55 b: the answer f(x) = x − 1
// does not fit the printed point B(1/a, (a−1)/a), which gives f(x) = (a−1)/(a+1)·(x+1); ex. 52 b prints "3a" for "3m".
import type { Fig, Pt } from '../models/figure'
import { de, frac, int, nonZero, paren, pick, poly, reduce, root, rootParts, shuffle, surd, type Rng } from './tex'
import type { Made } from './generators'
import { R, X, lin, lines, near, q, range, sgn, show, type Kind8 } from './alg8'

type L = [number, number] // [a, b]: ax + b
type Q = [number, number] // p / q
const F = (l: L, v = 'x') => X(l, v)
const pt = (a: number | string, b: number | string) => `(${a}, ${b})`
const val = (l: L, x: number) => l[0] * x + l[1]
const qv = ([p, s]: Q) => p / s
/** ax + b with fractions for coefficients. */
function rl(a: Q, b: Q, v = 'x'): string {
  const [p, s] = reduce(...a), [r, t] = reduce(...b)
  const first = p === 0 ? '' : s === 1 ? poly([[p, v]]) : `${frac(p, s)}${v}`
  const second = r === 0 ? '' : frac(r, t)
  if (!first) return second || '0'
  return second ? `${first}${second.startsWith('-') ? ' - ' + second.slice(1) : ' + ' + second}` : first
}
/** The line through two points with whole or fractional coordinates: slope and intercept. */
function through(x1: Q, y1: Q, x2: Q, y2: Q): [Q, Q] {
  const dx = reduce(x2[0] * x1[1] - x1[0] * x2[1], x1[1] * x2[1]), dy = reduce(y2[0] * y1[1] - y1[0] * y2[1], y1[1] * y2[1])
  const a = reduce(dy[0] * dx[1], dy[1] * dx[0])
  const b = reduce(y1[0] * a[1] * x1[1] - a[0] * x1[0] * y1[1], y1[1] * a[1] * x1[1])
  return [a, b]
}

// ---------- Consolidare ----------

/** p. 42, ex. 32 */
export function cmConcurrent(rng: Rng): Made {
  for (;;) {
    const x = int(rng, -3, 3), y = int(rng, -5, 5), S = shuffle(rng, [-4, -3, -2, -1, 1, 2, 3, 4, 5, 7]).slice(0, 3)
    const yes = rng() < 0.5, d = yes ? 0 : pick(rng, [-2, -1, 1, 2])
    const [f, g, h]: L[] = S.map((a, i) => [a, y - a * x + (i === 2 ? d : 0)])
    if (!f[1] || !g[1]) continue
    return {
      text: `Verificați dacă reprezentările grafice ale funcțiilor $f, g, h: ${R} \\to ${R}$, $f(x) = ${F(f)}$, $g(x) = ${F(g)}$ și $h(x) = ${F(h)}$ sunt trei drepte concurente.`,
      solution: lines('Aflăm intersecția graficelor lui $f$ și $g$:', show(`${F(f)} = ${F(g)} \\Rightarrow x = ${x}, \\quad f(${x}) = ${y}`), `$h(${x}) = ${val(h, x)}$${yes ? `, egal cu ${y}: cele trei drepte trec prin $M(${x}, ${y})$, deci sunt concurente.` : `, diferit de $${y}$: dreptele nu sunt concurente.`}`),
      noFig: true,
      verify: () => {
        const meet = (g[1] - f[1]) / (f[0] - g[0])
        return meet === x && (val(h, meet) === val(f, meet)) === yes
      },
    }
  }
}

/** p. 42, ex. 33 */
export function cmMeetAt(rng: Rng): Made {
  for (;;) {
    const m = nonZero(rng, -5, 5), n = nonZero(rng, -4, 4), x = m + 1, y = -3 * n + 2
    const [a, c] = shuffle(rng, [-3, -2, -1, 1, 2, 3]).slice(0, 2)
    const f: L = [a, y - a * x], g: L = [c, y - c * x]
    if (!f[1] || !g[1]) continue
    return {
      text: `Determinați numerele reale $m$ și $n$ pentru care reprezentările grafice ale funcțiilor $f, g: ${R} \\to ${R}$, $f(x) = ${F(f)}$ și $g(x) = ${F(g)}$, se intersectează în punctul $A(m + 1, -3n + 2)$.`,
      solution: lines('Rezolvăm ecuația $f(x) = g(x)$:', show(`${F(f)} = ${F(g)} \\Rightarrow x = ${x}, \\quad f(${x}) = ${y}`), show(`m + 1 = ${x} \\Rightarrow m = ${m}, \\qquad -3n + 2 = ${y} \\Rightarrow n = ${n}`)),
      noFig: true,
      verify: () => val(f, m + 1) === -3 * n + 2 && val(g, m + 1) === -3 * n + 2,
    }
  }
}

/** p. 42, ex. 34 */
export function cmFixedPoint(rng: Rng): Made {
  const x0 = nonZero(rng, -4, 4), y0 = int(rng, -6, 6), p = pick(rng, [1, 2, 3, -1, -2, 5]), s = nonZero(rng, -3, 3)
  // f_m(x) = (p·m + s)x + (−p·x0·m + y0 − s·x0)
  const slope = poly([[p, 'm'], [s, '']]), free = poly([[-p * x0, 'm'], [y0 - s * x0, '']])
  const freeTail = free === '0' ? '' : free.startsWith('-') ? ` - ${free.slice(1)}` : ` + ${free}`
  return {
    text: `Arătați că, oricare ar fi $m \\in ${R}$, graficele funcțiilor $f_m: ${R} \\to ${R}$, $f_m(x) = (${slope})x${freeTail}$, conțin un punct fix $M$ și aflați coordonatele lui.`,
    solution: lines('Grupăm termenii care îl conțin pe $m$:', show(`f_m(x) = m(${poly([[p, 'x'], [-p * x0, '']])}) ${poly([[s, 'x'], [y0 - s * x0, '']]).startsWith('-') ? '- ' + poly([[s, 'x'], [y0 - s * x0, '']]).slice(1).replace(/ ([+-]) /, (_, o) => (o === '+' ? ' + ' : ' - ')) : '+ ' + poly([[s, 'x'], [y0 - s * x0, '']])}`), `Valoarea nu depinde de $m$ când $${poly([[p, 'x'], [-p * x0, '']])} = 0$, adică $x = ${x0}$. Atunci $f_m(${x0}) = ${y0}$, deci $M(${x0}, ${y0})$.`),
    noFig: true,
    verify: () => [-7, 0, 2, 11].every((m) => (p * m + s) * x0 + (-p * x0 * m + y0 - s * x0) === y0),
  }
}

/** p. 42, ex. 35 */
export function cmEqualFns(rng: Rng): Made {
  if (rng() < 0.5) {
    const m = nonZero(rng, -6, 6), n = nonZero(rng, -6, 6), k = nonZero(rng, -7, 7)
    const u = pick(rng, [1, -1]), a = u * m + 1 - u * 0, b = n + k
    // g(x) = (1 − m)x + n + k
    const A = 1 - m
    void a
    if (A !== 0 && b !== 0) {
      return {
        text: `Aflați numerele reale $m$ și $n$ pentru care funcțiile $f, g: ${R} \\to ${R}$, $f(x) = ${F([A, b])}$ și $g(x) = (1 - m)x + n${sgn(k)}$, sunt egale.`,
        solution: lines('Funcțiile au același domeniu și codomeniu; sunt egale dacă au aceiași coeficienți:', show(`1 - m = ${A} \\Rightarrow m = ${m}, \\qquad n${sgn(k)} = ${b} \\Rightarrow n = ${n}`)),
        noFig: true,
        verify: () => [0, 1].every((x) => val([A, b], x) === (1 - m) * x + n + k),
      }
    }
  }
  // f = c·n·x + 2m + n, g = (m + 2n − 1)x + d·n
  for (;;) {
    const c = int(rng, 3, 6), n = nonZero(rng, -5, 5), t = int(rng, 2, 4)
    const m = (c - 2) * n + 1, d = (2 * m + n) / n
    if (!Number.isInteger(d) || d === 0 || d === 1 || m === 0) continue
    void t
    return {
      text: `Aflați numerele reale $m$ și $n$, $n \\ne 0$, pentru care funcțiile $f, g: ${R} \\to ${R}$, $f(x) = ${c}nx + 2m + n$ și $g(x) = (m + 2n - 1)x + ${d === -1 ? '(-n)' : d < 0 ? `(${d}n)` : `${d}n`}$, sunt egale.`,
      solution: lines('Identificăm coeficienții:', show(`${c}n = m + 2n - 1 \\Rightarrow m = ${c - 2 === 1 ? '' : c - 2}n + 1`), show(`2m + n = ${d === -1 ? '-n' : `${d}n`} \\Rightarrow 2m = ${d - 1 === 1 ? '' : d - 1 === -1 ? '-' : d - 1}n \\Rightarrow n = ${n}, \\quad m = ${m}`)),
      noFig: true,
      verify: () => c * n === m + 2 * n - 1 && 2 * m + n === d * n,
    }
  }
}

/** p. 42, ex. 36 */
export function cmTwoCommon(rng: Rng): Made {
  const m = nonZero(rng, -5, 5), n = nonZero(rng, -5, 5), u = int(rng, 2, 3), v = pick(rng, [-5, -3, -1, 1, 3, 5]), k = int(rng, 2, 5)
  // f = mx + k·m + r, g = (u·n + v)x + 3n + s, with m = u·n + v and k·m + r = 3n + s
  const M = u * n + v, r = int(rng, -7, 7), s = k * M + r - 3 * n
  return {
    text: `Determinați numerele reale $m$ și $n$ pentru care graficele funcțiilor $f, g: ${R} \\to ${R}$, $f(x) = mx + ${k}m${sgn(r)}$ și $g(x) = (${u}n${sgn(v)})x + 3n${sgn(s)}$, au cel puțin două puncte comune.`,
    solution: lines('Două drepte cu cel puțin două puncte comune coincid, deci $f = g$:', show(`m = ${u}n${sgn(v)}, \\qquad ${k}m${sgn(r)} = 3n${sgn(s)}`), ...(u * k === 3 ? [] : [show(`${k}(${u}n${sgn(v)})${sgn(r)} = 3n${sgn(s)} \\Rightarrow n = ${n}, \\quad m = ${M}`)])),
    noFig: true,
    verify: () => {
      void m
      // solve the system again by elimination
      const n2 = (s - r - k * v) / (k * u - 3)
      return near(n2, n) && u * n2 + v === M
    },
  }
}

/** The grid of a drawing of the line through A and B, whole coordinates. */
function lineGraph(A: [number, number], B: [number, number]): Fig {
  const x0 = Math.min(-2, A[0] - 1, B[0] - 1), x1 = Math.max(2, A[0] + 1, B[0] + 1), y0 = Math.min(-2, A[1] - 1, B[1] - 1), y1 = Math.max(2, A[1] + 1, B[1] + 1)
  const u = Math.min(24, 260 / Math.max(x1 - x0, y1 - y0))
  const P = (x: number, y: number): Pt => [(x - x0 + 0.5) * u, (y1 - y + 0.5) * u]
  const o = P(0, 0), w = (x1 - x0 + 1) * u, h = (y1 - y0 + 1) * u
  const seg = (a: Pt, b: Pt) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)}`
  const grid = [...range(x0, x1).filter((x) => x).map((x) => seg(P(x, y0), P(x, y1))), ...range(y0, y1).filter((y) => y).map((y) => seg(P(x0, y), P(x1, y)))].join(' ')
  // the line, cut where it leaves the grid
  const a = (B[1] - A[1]) / (B[0] - A[0]), b = A[1] - a * A[0]
  const xs = [(y0 - b) / a, (y1 - b) / a].sort((p, r) => p - r)
  const from = Math.max(x0, xs[0]), to = Math.min(x1, xs[1])
  return {
    w, h, p: { A: P(...A), B: P(...B) }, l: { A: a > 0 ? 'nw' as const : 'ne' as const, B: a > 0 ? 'nw' as const : 'ne' as const }, dot: 'A B',
    axes: { o, x: [0, w], y: [h, 0], xl: 'x', yl: 'y' },
    path: [{ d: grid, dashed: true }, { d: seg(P(from, a * from + b), P(to, a * to + b)) }],
    t: [...range(x0, x1).filter((x) => x).map((x) => ({ at: [P(x, 0)[0], o[1] + 12] as Pt, s: String(x), size: 9 })), ...range(y0, y1).filter((y) => y).map((y) => ({ at: [o[0] - 3, P(0, y)[1] + 3] as Pt, s: String(y), size: 9, anchor: 'end' as const }))],
  }
}

/** p. 42–43, ex. 37 */
export function cmReadLine(rng: Rng): Made {
  for (;;) {
    const s = pick(rng, [1, 2, 3]), p = nonZero(rng, -4, 4), x1 = int(rng, -3, 3), y1 = int(rng, -2, 4)
    const A: [number, number] = [x1, y1], B: [number, number] = [x1 + s, y1 + p]
    if (Math.abs(B[0]) > 6 || B[1] < -4 || B[1] > 6) continue
    const [a, b] = through([x1, 1], [y1, 1], [B[0], 1], [B[1], 1])
    const k = pick(rng, [-12, -9, -8, -6, 6, 8, 9, 12, 15, 18])
    const fk: Q = reduce(a[0] * k * b[1] + b[0] * a[1], a[1] * b[1])
    return {
      text: lines(`Reprezentarea grafică a funcției $f: ${R} \\to ${R}$, $f(x) = ax + b$, este dreapta $AB$ din desen.`, 'a) Determinați funcția $f$.', `b) Calculați $f(${k})$.`),
      solution: lines(`Din desen: $A${pt(...A)}$ și $B${pt(...B)}$.`, show(`a = \\frac{${B[1]} - ${paren(A[1])}}{${B[0]} - ${paren(A[0])}} = ${frac(...a)}, \\qquad b = ${A[1]} - a \\cdot ${paren(A[0])} = ${frac(...b)}`), show(`\\text{a) } f(x) = ${rl(a, b)}`), show(`\\text{b) } f(${k}) = ${frac(...fk)}`)),
      fig: lineGraph(A, B),
      verify: () => near(qv(a) * A[0] + qv(b), A[1]) && near(qv(a) * B[0] + qv(b), B[1]) && near(qv(fk), qv(a) * k + qv(b)),
    }
  }
}

/** p. 43, ex. 38 */
export function cmChooseFn(rng: Rng): Made {
  const a = nonZero(rng, -4, 4), b = int(rng, -6, 6), [x1, x2] = shuffle(rng, range(-4, 5)).slice(0, 2)
  const l: L = [a, b]
  const wrong: L[] = shuffle(rng, ([[a, b + 2], [-a, b], [a + 1, b - x1], [a, val(l, x1) - a * x1 + 1], [-a, val(l, x1) + a * x1], [a + 2, val(l, x2) - (a + 2) * x2]] as L[]))
  const seen = new Set([F(l)]), others: L[] = []
  for (const w of wrong) if (w[0] !== 0 && !seen.has(F(w)) && others.length < 3) { seen.add(F(w)); others.push(w) }
  const options = shuffle(rng, [l, ...others])
  const good = 'ABCD'[options.indexOf(l)]
  return {
    text: lines(`Alegeți răspunsul corect. Funcția de gradul întâi $f: ${R} \\to ${R}$ al cărei grafic conține punctele $A${pt(x1, val(l, x1))}$ și $B${pt(x2, val(l, x2))}$ este:`, options.map((o, i) => `${'ABCD'[i]}) $f(x) = ${F(o)}$`).join(';  ')),
    solution: lines('Verificăm în fiecare variantă ambele puncte; numai una le conține pe amândouă.', show(`f(${x1}) = ${val(l, x1)}, \\qquad f(${x2}) = ${val(l, x2)}`), `Răspuns corect: **${good}**, $f(x) = ${F(l)}$.`),
    noFig: true,
    verify: () => options.filter((o) => val(o, x1) === val(l, x1) && val(o, x2) === val(l, x2)).length === 1 && others.length === 3,
  }
}

/** p. 43, ex. 39 g, h (and 38 d) */
export function cmFractionPoints(rng: Rng): Made {
  for (;;) {
    const x1 = reduce(nonZero(rng, -7, 7), pick(rng, [2, 3, 4])), x2 = reduce(nonZero(rng, -7, 7), pick(rng, [2, 3, 5]))
    if (qv(x1) === qv(x2)) continue
    const a = reduce(nonZero(rng, -6, 6), pick(rng, [1, 1, 2, 3])), b = reduce(int(rng, -7, 7), pick(rng, [1, 1, 2]))
    const at = (x: Q): Q => reduce(a[0] * x[0] * b[1] + b[0] * a[1] * x[1], a[1] * x[1] * b[1])
    const y1 = at(x1), y2 = at(x2)
    if (y1[1] > 12 || y2[1] > 12) continue
    const [sa, sb] = through(x1, y1, x2, y2)
    const P = (n: string, x: Q, y: Q) => `${n}\\left(${frac(...x)}, ${frac(...y)}\\right)`
    return {
      text: `Determinați funcția $f: ${R} \\to ${R}$, $f(x) = ax + b$, al cărei grafic conține punctele $${P('A', x1, y1)}$ și $${P('B', x2, y2)}$.`,
      solution: lines('Punem condițiile $f(x_A) = y_A$ și $f(x_B) = y_B$, apoi scădem ecuațiile:', show(`\\begin{cases} ${x1[0] < 0 ? '-' : ''}${frac(Math.abs(x1[0]), x1[1])}a + b = ${frac(...y1)} \\\\ ${x2[0] < 0 ? '-' : ''}${frac(Math.abs(x2[0]), x2[1])}a + b = ${frac(...y2)} \\end{cases}`.replace(/([ {-])1a \+/g, '$1a +')), show(`a = ${frac(...sa)}, \\qquad b = ${frac(...sb)}, \\qquad f(x) = ${rl(sa, sb)}`)),
      noFig: true,
      verify: () => near(qv(sa) * qv(x1) + qv(sb), qv(y1)) && near(qv(sa) * qv(x2) + qv(sb), qv(y2)),
    }
  }
}

/** p. 44, ex. 40–41 */
export function cmPointsOnMN(rng: Rng): Made {
  const l: L = [nonZero(rng, -4, 4), nonZero(rng, -7, 7)]
  const [x1, x2] = shuffle(rng, range(-2, 5)).slice(0, 2)
  const xs = shuffle(rng, range(-7, 8).filter((x) => x !== x1 && x !== x2)).slice(0, 4)
  const on = shuffle(rng, [true, false, pick(rng, [true, false]), pick(rng, [true, false])])
  const ys = xs.map((x, i) => val(l, x) + (on[i] ? 0 : pick(rng, [-2, -1, 1, 2])))
  return {
    text: lines(`Fie punctele $M${pt(x1, val(l, x1))}$ și $N${pt(x2, val(l, x2))}$. Stabiliți valoarea de adevăr a propozițiilor:`, xs.map((x, i) => `${'abcd'[i]}) $${'ABCD'[i]}${pt(x, ys[i])} \\in MN$`).join(';  ')),
    solution: lines('Dreapta $MN$ este graficul funcției $f(x) = ax + b$ care trece prin $M$ și $N$:', show(`f(x) = ${F(l)}`), ...xs.map((x, i) => `${'abcd'[i]}) $f(${x}) = ${val(l, x)}$: **${on[i] ? 'adevărat' : 'fals'}**;`)),
    noFig: true,
    verify: () => xs.every((x, i) => ((ys[i] - val(l, x1)) * (x2 - x1) === (val(l, x2) - val(l, x1)) * (x - x1)) === on[i]),
  }
}

/** p. 44, ex. 42 e, f */
export function cmThreeParam(rng: Rng): Made {
  const k = pick(rng, [-3, -2, 2, 3]), c = nonZero(rng, -5, 5), v = pick(rng, ['m', 'n']), yes = rng() < 0.5
  const d = yes ? 0 : pick(rng, [-2, -1, 1, 2])
  const xs: L[] = shuffle(rng, [[1, 0], [1, pick(rng, [-3, -2, 2, 3])], [-2, nonZero(rng, -2, 2)], [3, pick(rng, [-1, 1, 2])], [-1, nonZero(rng, -3, 3)]] as L[]).slice(0, 3)
  const ys: L[] = xs.map(([p, r], i) => [k * p, k * r + c + (i === 2 ? d : 0)])
  const P = (i: number) => `${'ABC'[i]}(${F(xs[i], v)}, ${F(ys[i], v)})`
  return {
    text: `Există o funcție de gradul întâi al cărei grafic să conțină punctele $${P(0)}$, $${P(1)}$ și $${P(2)}$, oricare ar fi $${v} \\in ${R}$?`,
    solution: lines(`Pentru punctele $A$ și $B$ observăm că ordonata este legată de abscisă prin $y = ${F([k, c])}$ (se verifică direct în $A$ și $B$).`, `Pentru $C$: $${paren(k)} \\cdot (${F(xs[2], v)})${sgn(c)} = ${F([k * xs[2][0], k * xs[2][1] + c], v)}$, iar ordonata lui $C$ este $${F(ys[2], v)}$.`, yes ? `Deci există: $f(x) = ${F([k, c])}$.` : 'Cum cele două expresii diferă, **nu există** o astfel de funcție.'),
    noFig: true,
    verify: () => [0.3, 2.7, -4.1].every((t) => {
      const [A, B, C] = xs.map((x, i) => [val(x, t), val(ys[i], t)])
      return near((B[0] - A[0]) * (C[1] - A[1]), (B[1] - A[1]) * (C[0] - A[0])) === yes
    }),
  }
}

/** p. 44, ex. 43 */
export function cmPointOnAB(rng: Rng): Made {
  for (;;) {
    const a: Q = reduce(nonZero(rng, -5, 5), pick(rng, [2, 3, 5])), m = nonZero(rng, -6, 6), k = pick(rng, [2, 3, -2, -3]), t = nonZero(rng, -9, 9)
    const x1 = int(rng, -6, 2), x2 = x1 + a[1] * int(rng, 1, 2), y1 = int(rng, -6, 8)
    if (a[1] === 1 || Math.abs(qv(a) - k) < 1e-9) continue
    const y2 = y1 + (a[0] * (x2 - x1)) / a[1]
    const [sa, sb] = through([x1, 1], [y1, 1], [x2, 1], [y2, 1])
    // C(m, k·m + t) on the line
    const T = reduce(sa[0] * m * sb[1] + sb[0] * sa[1], sa[1] * sb[1])
    if (T[1] !== 1 || T[0] - k * m !== t) {
      const need = T[1] === 1 ? T[0] - k * m : NaN
      if (!Number.isInteger(need) || need === 0 || Math.abs(need) > 25) continue
    }
    const free = T[0] - k * m
    return {
      text: `Se consideră punctele $A${pt(x1, y1)}$ și $B${pt(x2, y2)}$. Aflați numărul real $m$ pentru care $C(m, ${F([k, free], 'm')}) \\in AB$.`,
      solution: lines('Dreapta $AB$ este graficul funcției:', show(`f(x) = ${rl(sa, sb)}`), show(`f(m) = ${F([k, free], 'm')} \\Rightarrow ${rl(sa, sb, 'm')} = ${F([k, free], 'm')} \\Rightarrow m = ${m}`)),
      noFig: true,
      verify: () => (y2 - y1) * (m - x1) === (k * m + free - y1) * (x2 - x1),
    }
  }
}

/** p. 44, ex. 44 */
export function cmOriginDistance(rng: Rng): Made {
  for (;;) {
    const x1 = int(rng, -5, 6), y1 = int(rng, -5, 6), x2 = int(rng, -5, 6), y2 = int(rng, -5, 6)
    const cross = Math.abs(x1 * y2 - x2 * y1), n = (x2 - x1) ** 2 + (y2 - y1) ** 2
    if (cross === 0 || n === 0) continue
    const [k, r] = rootParts(n)
    if (r > 26) continue
    const d = surd(cross, k * r, r)
    return {
      text: `În sistemul de coordonate $xOy$ se consideră punctele $A${pt(x1, y1)}$ și $B${pt(x2, y2)}$. Determinați aria triunghiului $AOB$ și distanța de la origine la dreapta $AB$.`,
      solution: lines('Aria se obține din dreptunghiul care încadrează triunghiul (sau cu formula cu coordonate):', show(`\\mathcal{A}_{AOB} = \\frac{|${x1} \\cdot ${paren(y2)} - ${paren(x2)} \\cdot ${paren(y1)}|}{2} = ${q(cross, 2)}`), show(`AB = \\sqrt{(${x2} - ${paren(x1)})^2 + (${y2} - ${paren(y1)})^2} = ${root(n)}`), show(`d(O, AB) = \\frac{2 \\cdot \\mathcal{A}_{AOB}}{AB} = \\frac{${cross}}{${root(n)}}${d === `\\frac{${cross}}{${root(n)}}` ? '' : ` = ${d}`}`)),
      noFig: true,
      verify: () => {
        // the foot of the perpendicular from O
        const t = -(x1 * (x2 - x1) + y1 * (y2 - y1)) / n
        const h = Math.hypot(x1 + t * (x2 - x1), y1 + t * (y2 - y1))
        return near(h, (cross * Math.sqrt(r)) / (k * r)) && near((h * Math.sqrt(n)) / 2, cross / 2)
      },
    }
  }
}

/** p. 44, ex. 46 a */
export function cmEquilateral(rng: Rng): Made {
  const k = int(rng, 1, 9), c = int(rng, -5, 5)
  // y = c, y = ±√3(x − s) + c + k√3
  const s = int(rng, -4, 4)
  const tail = (sign: 1 | -1) => {
    const lead = sign === 1 ? 'x\\sqrt{3}' : '-x\\sqrt{3}'
    const r = k - sign * s
    const rad = r === 0 ? '' : ` ${r < 0 ? '-' : '+'} ${surd(Math.abs(r), 1, 3)}`
    return `${lead}${rad}${sgn(c)}`
  }
  return {
    text: `Arătați că graficele funcțiilor $f, g, h: ${R} \\to ${R}$, $f(x) = ${c}$, $g(x) = ${tail(1)}$ și $h(x) = ${tail(-1)}$, formează un triunghi echilateral și calculați aria lui.`,
    solution: lines('Aflăm vârfurile triunghiului, intersectând graficele două câte două:', show(`B(${s - k}, ${c}), \\quad C(${s + k}, ${c}), \\quad A(${s}, ${c === 0 ? surd(k, 1, 3) : `${c} + ${surd(k, 1, 3)}`})`), show(`BC = ${2 * k}, \\qquad AB = AC = \\sqrt{${k}^2 + (${surd(k, 1, 3)})^2} = ${2 * k}`), show(`\\mathcal{A} = \\frac{${2 * k}^2\\sqrt{3}}{4} = ${surd(k * k, 1, 3)}`)),
    noFig: true,
    verify: () => {
      const g = (x: number) => Math.sqrt(3) * x + (k - s) * Math.sqrt(3) + c, h = (x: number) => -Math.sqrt(3) * x + (k + s) * Math.sqrt(3) + c
      const top = k * Math.sqrt(3) + c
      return near(g(s - k), c) && near(h(s + k), c) && near(g(s), top) && near(h(s), top) && near(Math.hypot(k, top - c), 2 * k)
    },
  }
}

/** p. 44, ex. 46 b */
export function cmSquare(rng: Rng): Made {
  const k = int(rng, 1, 9), c = int(rng, -5, 5), s = int(rng, -4, 4)
  // |x − s| + |y − c| = k
  const ls: L[] = [[1, c + k - s], [-1, c + k + s], [1, c - k - s], [-1, c - k + s]]
  return {
    text: `Arătați că graficele funcțiilor $f, g, h, t: ${R} \\to ${R}$, $f(x) = ${F(ls[0])}$, $g(x) = ${F(ls[1])}$, $h(x) = ${F(ls[2])}$ și $t(x) = ${F(ls[3])}$, formează un pătrat și calculați aria lui.`,
    solution: lines('Vârfurile sunt intersecțiile graficelor vecine:', show(`A(${s}, ${c + k}), \\quad B(${s + k}, ${c}), \\quad C(${s}, ${c - k}), \\quad D(${s - k}, ${c})`), show(`AB = BC = CD = DA = ${surd(k, 1, 2)}, \\qquad AC = BD = ${2 * k}`), 'Un romb cu diagonalele congruente este pătrat.', show(`\\mathcal{A} = (${surd(k, 1, 2)})^2 = ${2 * k * k}`)),
    noFig: true,
    verify: () => val(ls[0], s) === c + k && val(ls[1], s) === c + k && val(ls[1], s + k) === c && val(ls[2], s + k) === c && val(ls[2], s) === c - k && val(ls[3], s) === c - k && val(ls[3], s - k) === c && val(ls[0], s - k) === c,
  }
}

/** p. 44, ex. 47 */
export function cmPerpendicular(rng: Rng): Made {
  const [p, s] = pick(rng, [[1, 1], [2, 1], [1, 2], [3, 1], [1, 3], [3, 2], [2, 3], [4, 1], [3, 4], [5, 2]])
  const sign = pick(rng, [1, -1]), x0 = int(rng, -3, 3), y0 = int(rng, -4, 4), yes = rng() < 0.65
  const a: Q = [sign * p, s], c: Q = yes ? [-sign * s, p] : pick(rng, ([[-sign * p, s], [-sign * s, p + 1]] as Q[]).filter((m) => m[0] * a[0] !== -m[1] * a[1]))
  const free = (m: Q): Q => reduce(y0 * m[1] - m[0] * x0, m[1])
  const bf = free(a), bg = free(c)
  // a point on each line, at a whole distance along Ox
  const [dx, ex] = [s, reduce(...c)[1]]
  const [dy, ey] = [(a[0] * dx) / a[1], (c[0] * ex) / c[1]]
  const AB = dx * dx + dy * dy, AC = ex * ex + ey * ey, BC = (ex - dx) ** 2 + (ey - dy) ** 2
  return {
    text: `Stabiliți dacă graficele funcțiilor $f, g: ${R} \\to ${R}$, $f(x) = ${rl(a, bf)}$ și $g(x) = ${rl(c, bg)}$, sunt drepte perpendiculare.`,
    solution: lines(`Cele două grafice se intersectează în $A(${x0}, ${y0})$. Luăm $B(${x0 + dx}, ${y0 + dy}) \\in G_f$ și $C(${x0 + ex}, ${y0 + ey}) \\in G_g$.`, show(`AB^2 = ${AB}, \\quad AC^2 = ${AC}, \\quad BC^2 = ${BC}`), yes ? `Cum $${AB} + ${AC} = ${BC}$, din reciproca teoremei lui Pitagora $AB \\perp AC$: dreptele **sunt perpendiculare**.` : `Cum $${AB} + ${AC} = ${AB + AC} \\ne ${BC}$, triunghiul nu are unghiul drept în $A$: dreptele **nu sunt perpendiculare**.`),
    noFig: true,
    verify: () => near(qv(a) * qv(c), -1) === yes && (AB + AC === BC) === yes && near(qv(a) * (x0 + dx) + qv(bf), y0 + dy) && near(qv(c) * (x0 + ex) + qv(bg), y0 + ey),
  }
}

const money = (n: number) => `${de(n)} euro`
const dec = (x: number) => String(Math.round(x * 1000) / 1000).replace('.', '{,}')

/** p. 44–45, ex. 48 */
export function cmSalary(rng: Rng): Made {
  for (;;) {
    const [p, s] = pick(rng, [[2, 4], [2.5, 5], [3, 5], [2, 5], [4, 6], [1.5, 3], [3, 8]])
    const B = pick(rng, [800, 900, 1000, 1100, 1200]), eq = pick(rng, [10000, 12000, 16000, 20000, 24000, 30000]), A = B + Math.round(((s - p) * eq) / 100)
    const sales = pick(rng, [6000, 8000, 10000, 12000, 14000, 16000, 18000, 22000, 26000, 36000])
    if (sales === eq) continue
    const va = A + (p * sales) / 100, vb = B + (s * sales) / 100
    if (!Number.isInteger(va) || !Number.isInteger(vb) || A % 50) continue
    const better = va > vb ? 'Magenta' : 'Indigo'
    return {
      text: lines(`Iulia vrea să se angajeze ca agent de vânzări. Compania Magenta îi oferă un salariu fix de ${money(A)} pe lună și un comision de $${dec(p)}\\%$ din vânzările lunare. Compania Indigo îi oferă un salariu fix de ${money(B)} pe lună și un comision de $${dec(s)}\\%$ din vânzări.`, 'a) Scrieți funcțiile $f, g: [0, +\\infty) \\to \\mathbb{R}$ care dau salariul la Magenta, respectiv la Indigo, în funcție de vânzările lunare $x$ (în euro).', `b) Iulia vinde lunar produse de ${money(sales)}. La ce companie câștigă mai mult?`, 'c) Pentru ce valoare a vânzărilor cele două salarii sunt egale?'),
      solution: lines(show(`\\text{a) } f(x) = ${dec(p / 100)}x + ${A}, \\qquad g(x) = ${dec(s / 100)}x + ${B}`), show(`\\text{b) } f(${sales}) = ${va}, \\qquad g(${sales}) = ${vb}`), `Alege compania **${better}**.`, show(`\\text{c) } ${dec(p / 100)}x + ${A} = ${dec(s / 100)}x + ${B} \\Rightarrow ${dec((s - p) / 100)}x = ${A - B} \\Rightarrow x = ${eq}`)),
      noFig: true,
      verify: () => near(A + (p / 100) * eq, B + (s / 100) * eq) && (better === 'Magenta') === (A + (p / 100) * sales > B + (s / 100) * sales),
    }
  }
}

/** p. 45, ex. 49 */
export function cmFuel(rng: Rng): Made {
  for (;;) {
    const c = pick(rng, [5, 6, 7.5, 8, 9]), m = 40 * int(rng, 10, 20), full = (c * m) / 100, v = pick(rng, [60, 80, 90, 100, 120])
    const rest = int(rng, 5, 12), d = ((full - rest) * 100) / c, mins = (d * 60) / v
    if (!Number.isInteger(full) || full < 30 || full > 80 || !Number.isInteger(d) || d <= 0 || !Number.isInteger(mins)) continue
    const h0 = int(rng, 6, 10), m0 = 5 * int(rng, 0, 11), end = h0 * 60 + m0 + mins
    if (end >= 24 * 60) continue
    const hm = (t: number) => `${Math.floor(t / 60)}.${String(t % 60).padStart(2, '0')}`
    return {
      text: lines(`Alma conduce pe autostradă cu viteza constantă de ${de(v)} km/h. La intrarea pe autostradă are ${de(full)} litri de benzină în rezervor, iar mașina consumă $${dec(c)}$ litri la 100 de km.`, 'a) Aflați numărul maxim $m$ de kilometri pe care îi poate parcurge cu benzina din rezervor.', 'b) Scrieți funcția $f: [0, m] \\to \\mathbb{R}$ care dă numărul de litri rămași în rezervor după $x$ kilometri.', `c) Indicatorul de rezervă se aprinde când în rezervor mai sunt ${de(rest)} litri. Alma a intrat pe autostradă la ora ${hm(h0 * 60 + m0)}. La ce oră se aprinde indicatorul?`),
      solution: lines(show(`\\text{a) } m = \\frac{${full} \\cdot 100}{${dec(c)}} = ${m}`), show(`\\text{b) } f(x) = ${full} - ${dec(c / 100)}x`), show(`\\text{c) } f(x) = ${rest} \\Rightarrow x = ${d}`), `Drumul durează $${d} : ${v}$ ore, adică ${Math.floor(mins / 60)} h ${mins % 60} min, deci indicatorul se aprinde la ora **${hm(end)}**.`),
      noFig: true,
      verify: () => near(full - (c / 100) * m, 0) && near(full - (c / 100) * ((v * (end - h0 * 60 - m0)) / 60), rest),
    }
  }
}

/** p. 45, ex. 50 */
export function cmMarket(rng: Rng): Made {
  for (;;) {
    const p = int(rng, 15, 60) / 10, b = 500 * int(rng, 2, 5), d = 1000 * int(rng, 3, 8), a = Math.round(b * p + d * p) // demand a − bp, supply −c + dp
    const c = 1000 * int(rng, 2, 6), A = a - c, sold = Math.round(d * p - c)
    if (A <= 0 || A % 1000 || sold <= 0) continue
    const money = Math.round(sold * p)
    return {
      text: lines(`La un eveniment sportiv, cererea de pahare cu răcoritoare este $C(p) = ${A} - ${b}p$, iar oferta este $O(p) = -${c} + ${d}p$, unde $p$ este prețul unui pahar, în lei.`, 'a) Aflați prețul de echilibru $p_0$, pentru care $C(p_0) = O(p_0)$.', 'b) Câte pahare se vând la prețul de echilibru și ce sumă se încasează?'),
      solution: lines(show(`\\text{a) } ${A} - ${b}p = -${c} + ${d}p \\Rightarrow ${b + d}p = ${A + c} \\Rightarrow p_0 = ${dec(p)}`), show(`\\text{b) } C(p_0) = ${A} - ${b} \\cdot ${dec(p)} = ${sold}`), show(`${sold} \\cdot ${dec(p)} = ${money}`), `Se vând ${de(sold)} pahare și se încasează ${de(money)} lei.`),
      noFig: true,
      verify: () => near(A - b * p, -c + d * p) && near(sold, A - b * p) && near(money, sold * p),
    }
  }
}

// ---------- Aprofundare ----------

/** p. 45, ex. 51 */
export function cmEqualIntercepts(rng: Rng): Made {
  const x = nonZero(rng, -7, 7), y = nonZero(rng, -7, 7)
  const ls = ([[1, y - x], [-1, y + x]] as L[]).filter((l) => l[1] !== 0)
  return {
    text: `Determinați funcțiile de gradul întâi $f: ${R} \\to ${R}$ al căror grafic trece prin $M${pt(x, y)}$ și intersectează axele de coordonate în două puncte distincte, situate la aceeași distanță de origine.`,
    solution: lines('Fie $f(x) = ax + b$, cu $a \\ne 0$. Graficul taie axele în $A\\left(-\\dfrac{b}{a}, 0\\right)$ și $B(0, b)$.', '$OA = OB$ și $A \\ne B$ dau $b \\ne 0$ și $|a| = 1$.', ...[1, -1].map((a) => {
      const b = y - a * x
      return `Pentru $a = ${a}$: $b = ${b}$${b === 0 ? ', nu convine (graficul trece prin origine).' : `, deci $f(x) = ${F([a, b])}$.`}`
    })),
    noFig: true,
    verify: () => ls.every((l) => val(l, x) === y && Math.abs(-l[1] / l[0]) === Math.abs(l[1]) && l[1] !== 0) && ls.length === [y - x, y + x].filter((b) => b !== 0).length,
  }
}

/** p. 45, ex. 52 a, b */
export function cmParamMeet(rng: Rng): Made {
  const x0 = nonZero(rng, -5, 5), y0 = nonZero(rng, -6, 6), k = pick(rng, [2, 3, -2, -3]), s = nonZero(rng, -5, 5), c = pick(rng, [-3, -2, -1, 1, 2, 3, 4])
  // f(x) = (k·m + s)x + y0 − (k·m + s)x0; g(x) = c·x + y0 − c·x0
  const g: L = [c, y0 - c * x0]
  const bm = poly([[-k * x0, 'm'], [y0 - s * x0, '']])
  const tail = bm.startsWith('-') ? ` - ${bm.slice(1)}` : ` + ${bm}`
  const special = q(c - s, k)
  return {
    text: `Determinați punctele de intersecție a graficelor funcțiilor $f, g: ${R} \\to ${R}$, $f(x) = (${poly([[k, 'm'], [s, '']])})x${tail}$ și $g(x) = ${F(g)}$, unde $m \\in ${R}$ (discutați după $m$).`,
    solution: lines('Ecuația $f(x) = g(x)$ se scrie:', show(`(${poly([[k, 'm'], [s - c, '']])})(x ${x0 < 0 ? '+' : '-'} ${Math.abs(x0)}) = 0`), `Dacă $m = ${special}$, atunci $f = g$, iar graficele coincid (toate punctele dreptei $y = ${F(g)}$ sunt comune).`, `Dacă $m \\ne ${special}$, atunci $x = ${x0}$, iar graficele au un singur punct comun, $A(${x0}, ${y0})$.`),
    noFig: true,
    verify: () => [-3, 0, 1, 8].every((m) => (k * m + s) * x0 - k * x0 * m + y0 - s * x0 === y0 && val(g, x0) === y0) && near(k * ((c - s) / k) + s, c),
  }
}

/** p. 45, ex. 52 c, d */
export function cmPiecewise(rng: Rng): Made {
  for (;;) {
    const t = int(rng, -2, 3), a: L = [nonZero(rng, -3, 3), int(rng, -6, 8)], b: L = [nonZero(rng, -3, 3), int(rng, -8, 6)], g: L = [pick(rng, [-5, -3, -2, 2, 3, 5]), int(rng, -6, 8)]
    if (a[0] === g[0] || b[0] === g[0] || (a[0] === b[0] && a[1] === b[1])) continue
    const cands = [a, b].map((l) => reduce(g[1] - l[1], l[0] - g[0]))
    const ok = [qv(cands[0]) < t, qv(cands[1]) >= t]
    if (!ok[0] && !ok[1]) continue
    const Y = (x: Q): Q => reduce(g[0] * x[0] + g[1] * x[1], x[1])
    const points = cands.filter((_, i) => ok[i]).map((x) => [x, Y(x)] as const)
    const P = (x: Q, y: Q) => `\\left(${frac(...x)}, ${frac(...y)}\\right)`
    return {
      text: `Determinați punctele de intersecție a graficelor funcțiilor $f, g: ${R} \\to ${R}$, $f(x) = \\begin{cases} ${F(a)}, & x < ${t} \\\\ ${F(b)}, & x \\ge ${t} \\end{cases}$ și $g(x) = ${F(g)}$.`,
      solution: lines('Rezolvăm $f(x) = g(x)$ pe fiecare ramură și păstrăm numai soluțiile din intervalul ramurii.', ...[a, b].map((l, i) => `Pentru $x ${i === 0 ? '<' : '\\ge'} ${t}$: $${F(l)} = ${F(g)}$, deci $x = ${frac(...cands[i])}$, ${ok[i] ? 'care convine' : 'care nu convine'}.`), show(`G_f \\cap G_g = \\left\\{${points.map(([x, y]) => P(x, y)).join(';\\ ')}\\right\\}`)),
      noFig: true,
      verify: () => points.every(([x, y]) => near(val(qv(x) < t ? a : b, qv(x)), qv(y)) && near(val(g, qv(x)), qv(y))) && points.length === ok.filter(Boolean).length,
    }
  }
}

/** p. 45, ex. 53 */
export function cmNoOx(rng: Rng): Made {
  const k = pick(rng, [-9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9])
  const inner = pick(rng, ['x - a', 'x + a'])
  const s = inner === 'x - a' ? -1 : 1
  return {
    text: `Determinați numărul real $a$ știind că graficul funcției $f: ${R} \\to ${R}$, $f(x) = ax ${k > 0 ? '-' : '+'} ${Math.abs(k)}(${inner})$, nu intersectează axa absciselor. Scrieți apoi legea funcției.`,
    solution: lines(show(`f(x) = (a ${k > 0 ? '-' : '+'} ${Math.abs(k)})x ${-k * s > 0 ? '+' : '-'} ${Math.abs(k)}a`), `Dacă $a \\ne ${k}$, ecuația $f(x) = 0$ are soluție. Deci $a = ${k}$, iar $f(x) = ${-k * s * k}$, funcție constantă nenulă.`, `Graficul este paralela la $Ox$ prin $(0, ${-k * s * k})$.`),
    noFig: true,
    verify: () => [-10, 0, 3, 17].every((x) => k * x - k * (x + s * k) === -k * s * k) && -k * s * k !== 0,
  }
}

/** p. 46, ex. 54 */
export function cmMeans(rng: Rng): Made {
  for (;;) {
    const r = pick(rng, [2, 3, 5, 6, 7]), p = int(rng, 1, 4), s = int(rng, 1, 5), u = int(rng, -4, 6)
    if (p * p * r <= s * s) continue
    const k = 2 * p * s, t = p * p * r + s * s - k * u
    const rr = `\\sqrt{${r}}`, big = surd(p, 1, r)
    const arg = (sign: string) => (u === 0 ? (sign === '+' ? rr : `-${rr}`) : `${u} ${sign} ${rr}`)
    return {
      text: `Fie $f: ${R} \\to ${R}$, $f(x) = ${F([k, t])}$. Determinați media aritmetică și media geometrică a numerelor $a = \\sqrt{f\\left(${arg('+')}\\right)}$ și $b = \\sqrt{f\\left(${arg('-')}\\right)}$.`,
      solution: lines(show(`f\\left(${arg('+')}\\right) = ${p * p * r + s * s} + ${surd(k, 1, r)} = (${big} + ${s})^2 \\Rightarrow a = ${big} + ${s}`), show(`f\\left(${arg('-')}\\right) = (${big} - ${s})^2 \\Rightarrow b = ${big} - ${s}`), show(`m_a = \\frac{a + b}{2} = ${big}, \\qquad m_g = \\sqrt{ab} = \\sqrt{${p * p * r} - ${s * s}} = ${root(p * p * r - s * s)}`)),
      noFig: true,
      verify: () => {
        const a = Math.sqrt(k * (u + Math.sqrt(r)) + t), b = Math.sqrt(k * (u - Math.sqrt(r)) + t)
        return near((a + b) / 2, p * Math.sqrt(r)) && near(Math.sqrt(a * b), Math.sqrt(p * p * r - s * s))
      },
    }
  }
}

/** p. 46, ex. 55 */
export function cmLetterPoints(rng: Rng): Made {
  const k = pick(rng, [-4, -3, -2, -1, 1, 2, 3, 4, 5]), t = nonZero(rng, -9, 9), c = pick(rng, [1, 2, 3, -1, -2])
  const y = (v: Q) => (v[0] === 1 && v[1] === 1 ? 'a' : poly([[v[0], 'a']]))
  const x1 = y([c, 1]), x2 = y([-c, 1])
  const y1 = poly([[k * c, 'a'], [t, '']]), y2 = poly([[-k * c, 'a'], [t, '']])
  return {
    text: `Determinați funcția $f: ${R} \\to ${R}$, $f(x) = mx + n$, al cărei grafic conține punctele $A(${x1}, ${y1})$ și $B(${x2}, ${y2})$, unde $a \\ne 0$.`,
    solution: lines(show(`\\begin{cases} m \\cdot ${paren(x1)} + n = ${y1} \\\\ m \\cdot ${paren(x2)} + n = ${y2} \\end{cases}`), 'Adunând ecuațiile, obținem $n$; scăzându-le, obținem $m$:', show(`n = ${t}, \\qquad m = ${k}, \\qquad f(x) = ${F([k, t])}`)),
    noFig: true,
    verify: () => [1, -2, 5].every((a) => val([k, t], c * a) === k * c * a + t && val([k, t], -c * a) === -k * c * a + t),
  }
}

/** p. 46, ex. 56–57 */
export function cmSelfValue(rng: Rng): Made {
  for (;;) {
    const a = nonZero(rng, -5, 5), b = int(rng, -7, 7), c = pick(rng, [-4, -3, -2, 2, 3, 4]), x0 = int(rng, -3, 3)
    // f(x) = ax + b + c·f(x0)
    const v = reduce(a * x0 + b, 1 - c)
    const free = reduce(b * v[1] + c * v[0], v[1])
    if (v[0] === 0 || v[1] > 6) continue
    return {
      text: lines(`Funcția $f: ${R} \\to ${R}$ verifică relația $f(x) = ${F([a, b])} ${c < 0 ? '-' : '+'} ${Math.abs(c)}f(${x0})$, oricare ar fi $x \\in ${R}$.`, `a) Calculați $f(${x0})$.`, 'b) Determinați legea de corespondență a funcției $f$.'),
      solution: lines(`a) Pentru $x = ${x0}$:`, show(`f(${x0}) = ${a * x0 + b} ${c < 0 ? '-' : '+'} ${Math.abs(c)}f(${x0}) \\Rightarrow f(${x0}) = ${frac(...v)}`), show(`\\text{b) } f(x) = ${rl([a, 1], free)}`)),
      noFig: true,
      verify: () => near(a * x0 + qv(free), qv(v)) && [0, 2, -5].every((x) => near(a * x + qv(free), a * x + b + c * qv(v))),
    }
  }
}

/** p. 46, ex. 58 */
export function cmShifted(rng: Rng): Made {
  const a = nonZero(rng, -5, 5), b = nonZero(rng, -9, 9), s = nonZero(rng, -4, 4), d = nonZero(rng, -4, 4)
  const f: L = [a, b - a * s]
  return {
    text: lines(`Funcția $f: ${R} \\to ${R}$ verifică relația $f(${lin(s)}) = ${F([a, b])}$, oricare ar fi $x \\in ${R}$.`, 'a) Calculați $f(0)$.', `b) Calculați $f(${lin(d, 't')})$, unde $t \\in ${R}$.`, 'c) Deduceți legea de corespondență a funcției $f$.'),
    solution: lines(`a) Alegem $x = ${-s}$: $f(0) = ${val([a, b], -s)}$.`, `b) Alegem $x = ${lin(d - s, 't')}$: $f(${lin(d, 't')}) = ${F([a, a * (d - s) + b], 't')}$.`, `c) Notând $u = ${lin(s)}$, adică $x = ${lin(-s, 'u')}$, obținem $f(x) = ${F(f)}$.`),
    noFig: true,
    verify: () => [0, 3, -2].every((x) => val(f, x + s) === val([a, b], x)) && val(f, 0) === val([a, b], -s) && val(f, 7 + d) === a * 7 + a * (d - s) + b,
  }
}

/** p. 46, ex. 59 */
export function cmComposed(rng: Rng): Made {
  const k = pick(rng, [2, 3, 4, -2]), s = nonZero(rng, -5, 5), a = rng() < 0.15 ? 0 : nonZero(rng, -6, 6), b = nonZero(rng, -7, 7)
  // f(kx + s) = ax + b
  const m = reduce(a, k), n = reduce(b * k - a * s, k)
  return {
    text: `Determinați legea de corespondență a funcției $f: ${R} \\to ${R}$ știind că $f(${F([k, s])}) = ${F([a, b])}$, oricare ar fi $x \\in ${R}$.`,
    solution: lines(`Notăm $t = ${F([k, s])}$, deci $x = \\dfrac{${lin(-s, 't')}}{${k}}$.`, show(a === 0 ? `f(t) = ${b}` : `f(t) = ${a === 1 ? '' : a === -1 ? '-' : `${a} \\cdot `}\\frac{${lin(-s, 't')}}{${k}}${sgn(b)} = ${rl(m, n, 't')}`), show(`f(x) = ${rl(m, n)}`)),
    noFig: true,
    verify: () => [0, 2, -3, 7].every((x) => near(qv(m) * (k * x + s) + qv(n), a * x + b)),
  }
}

/** p. 46, ex. 60–61 */
export function cmSymmetry(rng: Rng): Made {
  const s = nonZero(rng, -9, 9), k = nonZero(rng, -9, 9), odd = rng() < 0.5
  if (!odd) {
    return {
      text: `Fie $f: ${R} \\to ${R}$, $f(x) = (m${sgn(-s)})x${sgn(k)}$, unde $m \\in ${R}$. Determinați $m$ știind că există $t \\in ${R}^{*}$ astfel încât $f(-t) = f(t)$.`,
      solution: lines(show(`f(-t) = f(t) \\Leftrightarrow -(m${sgn(-s)})t${sgn(k)} = (m${sgn(-s)})t${sgn(k)} \\Leftrightarrow 2(m${sgn(-s)})t = 0`), `Cum $t \\ne 0$, rezultă $m = ${s}$.`),
      noFig: true,
      verify: () => [-20, -1, 0, 4, s].every((m) => (((m - s) * -3 + k === (m - s) * 3 + k) === (m === s))),
    }
  }
  return {
    text: `Fie $f: ${R} \\to ${R}$, $f(x) = ${F([k, 0])} + n${sgn(-s)}$, unde $n \\in ${R}$. Determinați $n$ știind că $f(-t) = -f(t)$, oricare ar fi $t \\in ${R}$.`,
    solution: lines(show(`f(-t) + f(t) = 2(n${sgn(-s)}) = 0 \\Rightarrow n = ${s}`), `Atunci $f(x) = ${F([k, 0])}$.`),
    noFig: true,
    verify: () => [-20, -1, 0, 4, s].every((n) => ((-k * 3 + n - s === -(k * 3 + n - s)) === (n === s))),
  }
}

/** p. 46, ex. 62 */
export function cmAntisymmetric(rng: Rng): Made {
  for (;;) {
    const a = pick(rng, [-7, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7]), b = nonZero(rng, -9, 9)
    const r = reduce(-b, a)
    if (r[1] === 1) continue
    const R0 = frac(...r)
    return {
      text: lines(`Fie $f: ${R} \\to ${R}$, $f(x) = ${F([a, b])}$.`, 'a) Determinați punctul de intersecție a graficului funcției $f$ cu axa absciselor.', `b) Arătați că $f\\left(${R0} - t\\right) = -f\\left(${R0} + t\\right)$, oricare ar fi $t \\in ${R}$.`),
      solution: lines(show(`\\text{a) } f(x) = 0 \\Rightarrow x = ${R0}, \\quad G_f \\cap Ox = \\left\\{A\\left(${R0}, 0\\right)\\right\\}`), show(`\\text{b) } f\\left(${R0} - t\\right) = ${poly([[-a, 't']])}, \\qquad f\\left(${R0} + t\\right) = ${poly([[a, 't']])}`), 'Cele două valori sunt opuse.'),
      noFig: true,
      verify: () => [1, -4, 2.5].every((t) => near(a * (qv(r) - t) + b, -(a * (qv(r) + t) + b))),
    }
  }
}

/** p. 46, ex. 63 */
export function cmAngle(rng: Rng): Made {
  const th = pick(rng, [30, 45, 60]), k = int(rng, -8, 8)
  // slope ±tan θ through M(k, 0): a = ±√r / q
  const [r, den] = th === 30 ? [3, 3] : th === 45 ? [1, 1] : [3, 1]
  const tg = surd(1, den, r)
  const fx = (sign: 1 | -1) => {
    const lead = th === 45 ? (sign > 0 ? 'x' : '-x') : `${sign > 0 ? '' : '-'}${th === 30 ? '\\frac{\\sqrt{3}}{3}' : '\\sqrt{3}'}x`
    if (k === 0) return lead
    const c = -sign * k // c·√r / den
    return `${lead} ${c < 0 ? '-' : '+'} ${surd(Math.abs(c), den, r)}`
  }
  return {
    text: `Determinați funcțiile de gradul întâi al căror grafic ${k === 0 ? 'conține originea' : `intersectează axa $Ox$ în punctul $M(${k}, 0)$`} și formează cu axa $Ox$ un unghi cu măsura de $${th}^{\\circ}$.`,
    solution: lines(`Fie $f(x) = ax + b$. Tangenta unghiului ascuțit format cu $Ox$ este $|a|$, deci $|a| = \\operatorname{tg} ${th}^{\\circ} = ${tg}$.`, `Din $f(${k}) = 0$ rezultă $b = ${k === 0 ? '0' : `-${paren(k)}a`}$.`, show(`f(x) = ${fx(1)} \\quad \\text{sau} \\quad f(x) = ${fx(-1)}`)),
    noFig: true,
    verify: () => [1, -1].every((s) => {
      const a = (s * Math.sqrt(r)) / den
      return near(Math.abs((Math.atan(a) * 180) / Math.PI), th) && near(a * k + (-s * k * Math.sqrt(r)) / den, 0)
    }),
  }
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm32-function', label: '', topic: 'Algebră', joins: 'viii-function',
    forms: {
      1: [],
      2: [cmConcurrent, cmMeetAt, cmFixedPoint, cmEqualFns, cmTwoCommon, cmReadLine, cmChooseFn, cmFractionPoints, cmPointsOnMN, cmThreeParam, cmPointOnAB, cmOriginDistance, cmEquilateral, cmSquare, cmPerpendicular, cmSalary, cmFuel, cmMarket],
      3: [cmEqualIntercepts, cmParamMeet, cmPiecewise, cmNoOx, cmMeans, cmLetterPoints, cmSelfValue, cmShifted, cmComposed, cmSymmetry, cmAntisymmetric, cmAngle],
    },
  },
]
