// Clubul matematicienilor VIII, part II, lesson I.1 (the quadratic equation), pp. 13–18, ex. 1–31; answers pp. 135–136.
// Exersare (ex. 1–14) = level 1, Consolidare (ex. 15–31) = level 2; Aprofundare starts at ex. 39, so level 3 is empty here.
// Already covered elsewhere (not repeated): ex. 7 with whole or no roots (qdFormula), ex. 16 b sum and product (qdNumbers).
// Book error: p. 135, ex. 13 c (mx² − (m+1)x + 1 = 0) needs m ≠ 0 too, not only m ≠ 1.
import { de, gcd, int, nonZero, pick, rootParts, shuffle, surd, type Rng } from './tex'
import type { Made } from './generators'
import { plane, type Fig, type Pt } from '../models/figure'
import { R, X, asc, at, cf, fr, lin, lines, near, q, range, setOf, sgn, show, type Kind8, type P } from './alg8'

const L = (i: number) => 'abcdefgh'[i]
const items = (l: string[]) => l.map((t, i) => `${L(i)}) ${t}`)
const sq = (n: number) => Number.isInteger(Math.sqrt(n))
/** a number after a minus sign or a coefficient: in brackets when negative */
const br = (n: number) => (n < 0 ? `(${n})` : String(n))
const set = (l: number[]) => setOf(asc(l).map((v) => fracOf(v)))
/** A rational number (denominator up to 2520) written as a fraction. */
function fracOf(v: number): string {
  for (let d = 1; d <= 2520; d++) if (Math.abs(v * d - Math.round(v * d)) < 1e-7) return q(Math.round(v * d), d)
  return String(v)
}
/** The roots of ax² + bx + c, written and as values. */
function solve(a: number, b: number, c: number): { tex: string; vals: number[]; D: number } {
  const D = b * b - 4 * a * c
  if (D < 0) return { tex: '\\varnothing', vals: [], D }
  const vals = asc([(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)])
  if (sq(D)) {
    const s = Math.sqrt(D), r = [...new Set([(-b - s) / (2 * a), (-b + s) / (2 * a)])].sort((u, v) => u - v)
    return { tex: setOf(r.map(fracOf)), vals, D }
  }
  const [k, m] = rootParts(D)
  const g = gcd(gcd(b, k), 2 * a)
  let p = -b / g
  let d = (2 * a) / g
  const h = k / g
  if (d < 0) { d = -d; p = -p }
  const one = (sign: string) => {
    const top = `${p === 0 ? (sign === '-' ? '-' : '') : `${p} ${sign} `}${h === 1 ? '' : h}\\sqrt{${m}}`
    return d === 1 ? top : fr(top, d)
  }
  return { tex: `\\left\\{${one('-')};\\ ${one('+')}\\right\\}`, vals, D }
}
const delta = (a: number, b: number, c: number) => `\\Delta = ${br(b)}^2 - 4 \\cdot ${br(a)} \\cdot ${br(c)} = ${b * b - 4 * a * c}`
const eq = (p: P, v = 'x') => `${X(p, v)} = 0`
/** The solutions on the grid k/360, from −80 to 80, of f(x) = 0 (poles and 0/0 drop out by themselves). */
function grid(f: (x: number) => number): number[] {
  const out: number[] = []
  for (let k = -28800; k <= 28800; k++) if (Math.abs(f(k / 360)) < 1e-9) out.push(k / 360)
  return out
}
const sameSet = (a: number[], b: number[]) => {
  const u = asc(a), v = asc(b)
  return u.length === v.length && u.every((x, i) => near(x, v[i]))
}
const zero = (p: P, l: number[]) => l.every((x) => Math.abs(at(p, x)) < 1e-6)
const nice = (v: number) => Math.abs(v) <= 80 && Math.abs(v * 360 - Math.round(v * 360)) < 1e-7

// ---------- Exersare ----------

/** p. 13, ex. 1 */
export function cmCoefficients(rng: Rng): Made {
  const eqs: P[] = shuffle(rng, [
    [nonZero(rng, -9, 9), nonZero(rng, -13, 13), nonZero(rng, -11, 11)],
    [nonZero(rng, -9, 9), nonZero(rng, -15, 15), 0],
    [nonZero(rng, -9, 9), 0, nonZero(rng, -40, 40)],
    [nonZero(rng, -9, 9), 0, 0],
  ])
  const head = '| $ax^2 + bx + c = 0$ | $a$ | $b$ | $c$ |\n|---|---|---|---|'
  return {
    text: lines('Completați tabelul cu coeficienții fiecărei ecuații de gradul al doilea:', [head, ...eqs.map((p) => `| $${eq(p)}$ |  |  |  |`)].join('\n')),
    solution: lines('Comparăm fiecare ecuație cu $ax^2 + bx + c = 0$; termenul care lipsește are coeficientul 0.', [head, ...eqs.map((p) => `| $${eq(p)}$ | $${p[0]}$ | $${p[1]}$ | $${p[2]}$ |`)].join('\n')),
    verify: () => eqs.every(([a, b, c]) => near(at([a, b, c], 2), 4 * a + 2 * b + c) && a !== 0),
    noFig: true,
  }
}

/** p. 14, ex. 2 */
export function cmTruthValues(rng: Rng): Made {
  const made = range(0, 3).map(() => {
    for (;;) {
      const a = pick(rng, [1, 1, 2, 3, -2, 7]), x = nonZero(rng, -4, 5), b = nonZero(rng, -9, 9)
      const root = rng() < 0.5
      const c = -(a * x * x + b * x) + (root ? 0 : nonZero(rng, -3, 3))
      if (c === 0) continue
      const says = rng() < 0.6
      return { a, b, c, x, root, says }
    }
  })
  const k = pick(rng, [2, 3, 5, 6, 7, 10, 11]), m = int(rng, 2, 4), extra = rng() < 0.5 ? 0 : int(rng, 1, 3)
  const surdTex = `$x = \\sqrt{${k}}$ este soluție a ecuației $-${m}x^2 + ${m - 1 === 1 ? '' : m - 1}x\\sqrt{${k}} + ${k + extra} = 0$`
  const texts = [...made.map((t) => `$x = ${t.x}$ ${t.says ? 'este' : 'nu este'} soluție a ecuației $${eq([t.a, t.b, t.c])}$`), surdTex]
  const values = [...made.map((t) => t.root === t.says), extra === 0]
  return {
    text: lines('Stabiliți valoarea de adevăr a următoarelor propoziții:', ...texts.map((t, i) => `$P_${i + 1}$: ${t}${i < 4 ? ';' : '.'}`)),
    solution: lines('Înlocuim valoarea dată în membrul stâng și vedem dacă obținem 0.',
      ...made.map((t, i) => `$P_${i + 1}$: $${t.a === 1 ? '' : `${t.a} \\cdot `}${br(t.x)}^2 ${t.b < 0 ? '-' : '+'} ${Math.abs(t.b)} \\cdot ${br(t.x)}${sgn(t.c)} = ${at([t.a, t.b, t.c], t.x)}$, deci propoziția este ${values[i] ? 'adevărată' : 'falsă'}.`),
      `$P_5$: $-${m} \\cdot ${k} + ${m - 1 === 1 ? '' : `${m - 1} \\cdot `}${k} + ${k + extra} = ${extra}$, deci propoziția este ${values[4] ? 'adevărată' : 'falsă'}.`),
    verify: () => made.every((t, i) => (near(t.a * t.x * t.x + t.b * t.x + t.c, 0) === t.says) === values[i]) && near(-m * Math.sqrt(k) ** 2 + (m - 1) * Math.sqrt(k) * Math.sqrt(k) + k + extra, 0) === values[4],
    noFig: true,
  }
}

/** p. 14, ex. 3 */
export function cmDiscTable(rng: Rng): Made {
  const two = (): P => { for (;;) { const p = [nonZero(rng, -8, 8), nonZero(rng, -13, 13), nonZero(rng, -12, 12)]; if (p[1] ** 2 - 4 * p[0] * p[2] > 0) return p } }
  const none = (): P => { for (;;) { const p = [nonZero(rng, -6, 6), nonZero(rng, -9, 9), nonZero(rng, -12, 12)]; if (p[1] ** 2 - 4 * p[0] * p[2] < 0) return p } }
  const a = nonZero(rng, -3, 3), h = nonZero(rng, -5, 5)
  const eqs: P[] = shuffle(rng, [two(), none(), [a, 2 * a * h, a * h * h]])
  // −x² + s√r x + c, sometimes with a double root
  const r = pick(rng, [2, 3, 5]), double = rng() < 0.3
  const s = double ? 2 * nonZero(rng, -3, 3) : nonZero(rng, -6, 6), c = double ? -(r * s * s) / 4 : nonZero(rng, -15, 6)
  const D4 = s * s * r + 4 * c
  const sTex = `-x^2 ${s < 0 ? '-' : '+'} ${Math.abs(s) === 1 ? '' : Math.abs(s)}\\sqrt{${r}}x${sgn(c)} = 0`
  const count = (D: number) => (D > 0 ? 'două soluții reale distincte' : D === 0 ? 'o soluție reală (două soluții egale)' : 'nicio soluție reală')
  const head = '| Ecuația | Discriminantul $\\Delta$ | Numărul soluțiilor reale |\n|---|---|---|'
  const tex = [...eqs.map((p) => eq(p)), sTex]
  const Ds = [...eqs.map((p) => p[1] ** 2 - 4 * p[0] * p[2]), D4]
  return {
    text: lines('Completați tabelul: pentru fiecare ecuație calculați discriminantul și precizați numărul soluțiilor reale.', [head, ...tex.map((t) => `| $${t}$ |  |  |`)].join('\n')),
    solution: lines('Folosim $\\Delta = b^2 - 4ac$.', [head, ...tex.map((t, i) => `| $${t}$ | $\\Delta = ${Ds[i]}$ | ${count(Ds[i])} |`)].join('\n')),
    verify: () => {
      const fs = [...eqs.map((p) => (x: number) => at(p, x)), (x: number) => -x * x + s * Math.sqrt(r) * x + c]
      // Δ from three values of the polynomial; the vertex value tells the number of roots
      return fs.every((f, i) => {
        const C = f(0), A = (f(1) + f(-1)) / 2 - C, B = (f(1) - f(-1)) / 2
        return Math.abs(B * B - 4 * A * C - Ds[i]) < 1e-6
      })
    },
    noFig: true,
  }
}

/** p. 14, ex. 4 */
export function cmIncomplete(rng: Rng): Made {
  const k = nonZero(rng, -6, 6), m = nonZero(rng, -9, 9)
  const n = pick(rng, [8, 12, 18, 20, 24, 27, 28, 32, 45, 48, 50, 63, 75]), a = int(rng, 2, 9)
  const [rk, rm] = rootParts(n)
  const p = pick(rng, [2, 3, 5, 6, 7, 8, 12, 18, 20]), u = int(rng, 1, 7)
  const [pk, pm] = rootParts(p)
  const t = int(rng, 2, 9), v = int(rng, 2, 60)
  const rootC = surd(u, pk * pm, pm), rootB = surd(-rk, a, rm)
  return {
    text: lines('Rezolvați următoarele ecuații de gradul al doilea incomplete:', ...items([
      `$${eq([k, k * m, 0])}$;`,
      `$${a}x^2 + \\sqrt{${n}}x = 0$;`,
      `$-${p}x^2 + ${u * u} = 0$;`,
      `$${t}x^2 + ${v} = 0$.`,
    ])),
    solution: lines('Dăm factor comun sau scoatem rădăcina pătrată.', ...items([
      `$${cf(k)}x(${lin(m)}) = 0$, deci $S = ${set([0, -m])}$.`,
      `$x(${a}x + \\sqrt{${n}}) = 0$, deci $x = 0$ sau $x = -${fr(`\\sqrt{${n}}`, a)} = ${rootB}$.`,
      `$x^2 = ${fr(u * u, p)}$, deci $x = \\pm ${rootC}$.`,
      `$x^2 = ${q(-v, t)} < 0$, deci $S = \\varnothing$.`,
    ])),
    verify: () => sameSet(grid((x) => k * x * x + k * m * x), [0, -m]) && near(a * (-rk * Math.sqrt(rm) / a) ** 2 + Math.sqrt(n) * (-rk * Math.sqrt(rm) / a), 0) && near(-p * (u * Math.sqrt(pm) / (pk * pm)) ** 2 + u * u, 0) && grid((x) => t * x * x + v).length === 0,
    noFig: true,
  }
}

/** p. 14, ex. 5 */
export function cmFactorMethod(rng: Rng): Made {
  for (;;) {
    const r = nonZero(rng, -9, 9), s = nonZero(rng, -9, 9), a = int(rng, 2, 6), t = nonZero(rng, -9, 9), u = nonZero(rng, -6, 6)
    if (r === s || r === -s || gcd(a, t) > 1 || u === -t / a || a * u === t) continue
    // (x − r)(x − s) and (ax + t)(x − u)
    const p1: P = [1, -r - s, r * s], p2: P = [a, t - a * u, -t * u]
    if (p2[1] === 0) continue
    const x2 = -t / a
    return {
      text: lines('Rezolvați ecuațiile folosind metoda descompunerii în factori:', ...items([`$${eq(p1)}$;`, `$${eq(p2)}$.`])),
      solution: lines('Scriem termenul din mijloc ca sumă de doi termeni, grupăm și dăm factor comun.',
        `a) $x^2 ${r > 0 ? '-' : '+'} ${cf(Math.abs(r))}x ${s > 0 ? '-' : '+'} ${cf(Math.abs(s))}x${sgn(r * s)} = 0 \\Leftrightarrow (${lin(-r)})(${lin(-s)}) = 0$, deci $S = ${set([r, s])}$.`,
        `b) $${a}x^2 ${t < 0 ? '-' : '+'} ${cf(Math.abs(t))}x ${a * u > 0 ? '-' : '+'} ${cf(Math.abs(a * u))}x${sgn(-t * u)} = 0 \\Leftrightarrow (${X([a, t])})(${lin(-u)}) = 0$, deci $S = ${set([x2, u])}$.`),
      verify: () => sameSet(grid((x) => at(p1, x)), [r, s]) && sameSet(grid((x) => at(p2, x)), [x2, u]),
      noFig: true,
    }
  }
}

/** p. 15, ex. 6 */
export function cmCompleteSquare(rng: Rng): Made {
  for (;;) {
    const h = nonZero(rng, -9, 9), d = int(rng, 1, 12), k = int(rng, 2, 3), e = nonZero(rng, -7, 7), g = int(rng, 1, 9), r = int(rng, -6, 8), s = int(rng, -7, 7)
    if (d === Math.abs(h) || g === Math.abs(e) || (r + s) % 2 === 0 || r * s === 0) continue
    const p1: P = [1, 2 * h, h * h - d * d], p2: P = [k * k, 2 * k * e, e * e - g * g], p3: P = [1, -r - s, r * s]
    const half = q(Math.abs(r + s), 2), sg = r + s > 0 ? '-' : '+', D = (r - s) ** 2
    return {
      text: lines('Rezolvați ecuațiile prin completarea pătratului unei sume sau al unei diferențe:', ...items([`$${eq(p1)}$;`, `$${eq(p2)}$;`, `$${eq(p3)}$.`])),
      solution: lines(...items([
        `$(${lin(h)})^2 - ${d * d} = 0 \\Leftrightarrow ${lin(h)} = \\pm ${d}$, deci $S = ${set([-h - d, -h + d])}$.`,
        `$(${X([k, e])})^2 - ${g * g} = 0 \\Leftrightarrow ${X([k, e])} = \\pm ${g}$, deci $S = ${set([(-g - e) / k, (g - e) / k])}$.`,
        `$\\left(x ${sg} ${half}\\right)^2 - ${q(D, 4)} = 0 \\Leftrightarrow x ${sg} ${half} = \\pm ${q(Math.abs(r - s), 2)}$, deci $S = ${set([r, s])}$.`,
      ])),
      verify: () => sameSet(grid((x) => at(p1, x)), [-h - d, -h + d]) && sameSet(grid((x) => at(p2, x)), [(-g - e) / k, (g - e) / k]) && sameSet(grid((x) => at(p3, x)), [r, s]),
      noFig: true,
    }
  }
}

/** p. 15, ex. 7 n–p */
export function cmIrrationalRoots(rng: Rng): Made {
  const one = (): P => {
    for (;;) {
      const p = [pick(rng, [1, 1, 2, 3, 4, -1]), nonZero(rng, -9, 9), nonZero(rng, -9, 9)], D = p[1] ** 2 - 4 * p[0] * p[2]
      if (D > 0 && !sq(D) && gcd(gcd(p[0], p[1]), p[2]) === 1) return p
    }
  }
  const eqs = [one(), one()]
  const sols = eqs.map(([a, b, c]) => solve(a, b, c))
  return {
    text: lines('Folosind formula de rezolvare a ecuației de gradul al doilea, determinați mulțimea soluțiilor (soluțiile sunt iraționale):', ...items(eqs.map((p, i) => `$${eq(p)}$${i ? '.' : ';'}`))),
    solution: lines('$x_{1,2} = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}$', ...items(eqs.map(([a, b, c], i) => `$${delta(a, b, c)}$, deci $S = ${sols[i].tex}$.`))),
    verify: () => eqs.every((p, i) => sols[i].vals.length === 2 && zero(p, sols[i].vals)),
    noFig: true,
  }
}

/** p. 15, ex. 8 */
export function cmEquality(rng: Rng): Made {
  for (;;) {
    const r = nonZero(rng, -9, 12), s = nonZero(rng, -9, 12), a = int(rng, 2, 3), t = nonZero(rng, -11, 11), u = nonZero(rng, -8, 8)
    if (r === s || r === -s || gcd(a, t) > 1 || near(t / a, u)) continue
    // x² + rs = (r+s)x and ax² = (au + t)x − ut  (roots u and t/a)
    const b = a * u + t, c = -u * t
    if (b === 0) continue
    const x1 = t / a
    return {
      text: lines('Determinați numerele reale $x$ care verifică egalitățile:', ...items([
        `$x^2 ${r * s < 0 ? '-' : '+'} ${Math.abs(r * s)} = ${cf(r + s)}x$;`,
        `$${X([b, c])} = ${a}x^2$.`,
      ])),
      solution: lines('Trecem toți termenii în același membru.', ...items([
        `$${eq([1, -r - s, r * s])}$, $\\Delta = ${(r - s) ** 2}$, deci $S = ${set([r, s])}$.`,
        `$${eq([a, -b, -c])}$, $\\Delta = ${b * b + 4 * a * c}$, deci $S = ${set([u, x1])}$.`,
      ])),
      verify: () => sameSet(grid((x) => x * x + r * s - (r + s) * x), [r, s]) && sameSet(grid((x) => b * x + c - a * x * x), [u, x1]),
      noFig: true,
    }
  }
}

/** p. 15, ex. 9 a–b, d–f */
export function cmStandardBrackets(rng: Rng): Made {
  for (;;) {
    const k = int(rng, 2, 5), p = nonZero(rng, -6, 6), m = nonZero(rng, -9, 9), h = int(rng, 2, 12)
    const k2 = int(rng, 2, 4), r = nonZero(rng, -6, 7), s = nonZero(rng, -6, 7), p2 = nonZero(rng, -5, 5), n = nonZero(rng, -9, 9)
    const u = pick(rng, range(1, h * h).filter((d) => (h * h) % d === 0 && d !== h && d <= 40)), sign = pick(rng, [1, -1])
    const r2 = sign * u, s2 = (-sign * h * h) / u
    const m2 = k2 * (r + s) - k2 * p2, q2 = k2 * r * s + n
    if (p === -m / k || m2 === 0 || q2 === 0 || r === s || !nice(s2) || r2 + s2 === 0) continue
    const x1 = -m / k
    return {
      text: lines('Aduceți ecuațiile la forma $ax^2 + bx + c = 0$ și rezolvați-le:', ...items([
        `$${k}x(${lin(-p)}) ${m < 0 ? '-' : '+'} ${cf(Math.abs(m))}x${sgn(-m * p)} = 0$;`,
        `$(x - ${h})(x + ${h}) = ${cf(r2 + s2)}x$;`,
        `$${k2}x(${lin(-p2)})${sgn(q2)} = ${X([m2, n])}$.`,
      ])),
      solution: lines(...items([
        `$${eq([k, m - k * p, -m * p])}$, deci $S = ${set([p, x1])}$.`,
        `$${eq([1, -r2 - s2, -h * h])}$, deci $S = ${set([r2, s2])}$.`,
        `$${eq([k2, -k2 * (r + s), k2 * r * s])}$, adică $${eq([1, -r - s, r * s])}$, deci $S = ${set([r, s])}$.`,
      ])),
      verify: () => sameSet(grid((x) => k * x * (x - p) + m * x - m * p), [p, x1]) && sameSet(grid((x) => (x - h) * (x + h) - (r2 + s2) * x), [r2, s2]) && sameSet(grid((x) => k2 * x * (x - p2) + q2 - (m2 * x + n)), [r, s]),
      noFig: true,
    }
  }
}

/** p. 15, ex. 9 c, g–i */
export function cmStandardFrac(rng: Rng): Made {
  for (;;) {
    const r = nonZero(rng, -5, 6), t = nonZero(rng, -9, 9), c = int(rng, 1, 9), d = int(rng, 1, 6)
    const r2 = nonZero(rng, -5, 6), j = int(rng, -4, 4), s = 3 * j + 2, p = r2 + j
    if (t % 2 === 0 || (r2 * s) % 2 !== 0 || p === 0 || near(r2, s / 3)) continue
    const f = 2 * r + t, e = 2 * c - 4 * d - r * t, qq = (-r2 * s) / 2
    if (f === 0 || e === 0 || qq === 0 || near(r, t / 2)) continue
    const x1 = t / 2, x2 = s / 3
    return {
      text: lines('Aduceți ecuațiile la forma $ax^2 + bx + c = 0$ și rezolvați-le:', ...items([
        `$${fr(`x^2 + ${c}`, 2)} - ${d} = ${fr(X([f, e]), 4)}$;`,
        `$${fr(`x(${lin(-p)})`, 2)} = ${fr(lin(qq), 3)}$.`,
      ])),
      solution: lines(...items([
        `Înmulțim cu 4: $2x^2 + ${2 * c} - ${4 * d} = ${X([f, e])}$, adică $${eq([2, -f, r * t])}$. Obținem $S = ${set([r, x1])}$.`,
        `Înmulțim cu 6: $3x(${lin(-p)}) = 2(${lin(qq)})$, adică $${eq([3, -3 * p - 2, -2 * qq])}$. Obținem $S = ${set([r2, x2])}$.`,
      ])),
      verify: () => sameSet(grid((x) => (x * x + c) / 2 - d - (f * x + e) / 4), [r, x1]) && sameSet(grid((x) => (x * (x - p)) / 2 - (x + qq) / 3), [r2, x2]),
      noFig: true,
    }
  }
}

/** p. 15, ex. 10 */
export function cmRootGivesM(rng: Rng): Made {
  for (;;) {
    const a = pick(rng, [-3, -2, 2, 3, 4]), x0 = nonZero(rng, -5, 5), x1 = nonZero(rng, -6, 6), k = int(rng, 1, 3), n = nonZero(rng, -7, 7), m = nonZero(rng, -5, 5), y0 = pick(rng, [-2, -1, 1, 2])
    const b = -a * (x0 + x1), c = a * x0 * x1, c2 = -m * (k * y0 * y0 + n * y0), y1 = -n / k - y0
    if (x0 === x1 || b === 0 || c2 === 0 || near(y0, y1) || m === 1) continue
    const M = a + 1
    return {
      text: lines('Determinați numărul real $m$ pentru care ecuația are soluția indicată, apoi rezolvați ecuația:', ...items([
        `$(m - 1)x^2 ${b < 0 ? '-' : '+'} ${cf(Math.abs(b))}x${sgn(c)} = 0$, $${x0} \\in S$;`,
        `$${cf(k)}mx^2 ${n < 0 ? '-' : '+'} ${cf(Math.abs(n))}mx${sgn(c2)} = 0$, $${y0} \\in S$.`,
      ])),
      solution: lines('Înlocuim soluția în ecuație și aflăm $m$.', ...items([
        `$${x0 * x0 === 1 ? '' : `${x0 * x0} \\cdot `}(m - 1)${sgn(b * x0)}${sgn(c)} = 0 \\Rightarrow m = ${M}$. Ecuația $${eq([a, b, c])}$ are $S = ${set([x0, x1])}$.`,
        `$${cf(k * y0 * y0 + n * y0)}m${sgn(c2)} = 0 \\Rightarrow m = ${m}$. Ecuația $${eq([k * m, n * m, c2])}$ are $S = ${set([y0, y1])}$.`,
      ])),
      verify: () => sameSet(grid((x) => (M - 1) * x * x + b * x + c), [x0, x1]) && sameSet(grid((x) => k * m * x * x + n * m * x + c2), [y0, y1]),
      noFig: true,
    }
  }
}

/** p. 15, ex. 11 */
export function cmRootTwoM(rng: Rng): Made {
  for (;;) {
    const x0 = pick(rng, [-5, -3, -2, -1, 1, 2, 3, 5]), e = pick(rng, [1, 1, 2, -1]), m1 = int(rng, -7, 7), m2 = int(rng, -7, 7)
    if (m1 >= m2 || (e * (m1 + m2)) % x0 !== 0) continue
    // x² + pmx + em² + s, a root x0 → e(m − m1)(m − m2) = 0
    const p = (-e * (m1 + m2)) / x0, s = e * m1 * m2 - x0 * x0
    if (p === 0) continue
    const mid = `${p < 0 ? '-' : '+'} ${cf(Math.abs(p))}mx`
    const term = `${e < 0 ? '-' : '+'} ${cf(Math.abs(e))}m^2`
    return {
      text: `Determinați numărul real $m$, știind că $${x0}$ este soluție a ecuației $x^2 ${mid} ${term}${sgn(s)} = 0$.`,
      solution: lines(`Înlocuim $x = ${x0}$ și obținem o ecuație de gradul al doilea în $m$:`,
        show(`${x0 * x0} ${p * x0 < 0 ? '-' : '+'} ${cf(Math.abs(p * x0))}m ${term}${sgn(s)} = 0`),
        show(`${eq([e, p * x0, x0 * x0 + s], 'm')} \\Rightarrow m \\in ${setOf([m1, m2])}`)),
      verify: () => sameSet(grid((v) => x0 * x0 + p * v * x0 + e * v * v + s), [m1, m2]),
      noFig: true,
    }
  }
}

/** p. 15, ex. 12 */
export function cmSingle(rng: Rng): Made {
  const a = int(rng, 1, 5), b = nonZero(rng, -12, 12), k = nonZero(rng, -5, 5), h = nonZero(rng, -7, 7), c = pick(rng, [1, 2, 3, 4])
  // ax² + bx + m + k; −x² + 2hx + cm
  const m1 = [b * b - 4 * a * k, 4 * a], m2 = [-h * h, c]
  return {
    text: lines('Determinați numărul real $m$ în fiecare caz, știind că ecuația are o singură soluție (două soluții egale):', ...items([
      `$${a === 1 ? '' : a}x^2 ${b < 0 ? '-' : '+'} ${cf(Math.abs(b))}x + m${sgn(k)} = 0$;`,
      `$-x^2 ${h < 0 ? '-' : '+'} ${Math.abs(2 * h)}x + ${cf(c)}m = 0$.`,
    ])),
    solution: lines('Punem condiția $\\Delta = 0$.', ...items([
      `$\\Delta = ${b * b} - ${4 * a === 4 ? '4' : 4 * a}(m${sgn(k)}) = 0 \\Rightarrow m = ${q(m1[0], m1[1])}$.`,
      `$\\Delta = ${4 * h * h} + ${4 * c}m = 0 \\Rightarrow m = ${q(m2[0], m2[1])}$.`,
    ])),
    verify: () => {
      // the vertex of the parabola lies on the axis
      const u = m1[0] / m1[1], v = m2[0] / m2[1], x = -b / (2 * a)
      return near(a * x * x + b * x + u + k, 0) && near(-h * h + 2 * h * h + c * v, 0)
    },
    noFig: true,
  }
}

/** p. 15, ex. 13 */
export function cmDistinct(rng: Rng): Made {
  const a = int(rng, 1, 4), b = nonZero(rng, -10, 10), k = nonZero(rng, -6, 6), n = int(rng, 1, 12)
  const top = q(b * b - 4 * a * k, 4 * a), lim = (b * b - 4 * a * k) / (4 * a)
  return {
    text: lines('Determinați numerele reale $m$ pentru care ecuația are două soluții reale distincte:', ...items([
      `$${a === 1 ? '' : a}x^2 ${b < 0 ? '-' : '+'} ${cf(Math.abs(b))}x + m${sgn(k)} = 0$;`,
      `$mx^2 - (m + ${n})x + ${n} = 0$.`,
    ])),
    solution: lines('Punem condiția $\\Delta > 0$; la punctul b) ecuația trebuie să fie de gradul al doilea, deci și $m \\ne 0$.', ...items([
      `$\\Delta = ${b * b} - ${4 * a === 4 ? '4' : 4 * a}(m${sgn(k)}) > 0 \\Rightarrow m \\in \\left(-\\infty, ${top}\\right)$.`,
      `$\\Delta = (m + ${n})^2 - ${4 * n}m = (m - ${n})^2 > 0 \\Rightarrow m \\ne ${n}$. Așadar $m \\in ${R} \\setminus \\{0;\\ ${n}\\}$.`,
    ])),
    verify: () => [-20, -7.5, -1, 0, 0.5, 2, 5, lim - 0.01, lim + 0.01, 30, n, n + 0.5, -n].every((m) => {
      const x = -b / (2 * a), low = a * x * x + b * x + m + k
      if (!near(m, lim) && (low < 0) !== m < lim) return false
      const distinct = m !== 0 && (m + n) ** 2 - 4 * m * n > 0
      return distinct === (m !== 0 && m !== n)
    }),
    noFig: true,
  }
}

/** p. 15, ex. 14 */
export function cmNoReal(rng: Rng): Made {
  const b = nonZero(rng, -9, 9), a = int(rng, 2, 4), h = nonZero(rng, -6, 6), k = int(rng, 1, 5), g = nonZero(rng, -7, 7), c = int(rng, 1, 8)
  // −x² + bx + m < 0 always; ax² + 2ahx + km; mx² + 2gx − c
  const m1 = q(-b * b, 4), m2 = q(a * h * h, k), m3 = q(-g * g, c)
  return {
    text: lines('Determinați numerele reale $m$ pentru care ecuația nu are soluții reale:', ...items([
      `$-x^2 ${b < 0 ? '-' : '+'} ${cf(Math.abs(b))}x + m = 0$;`,
      `$${a}x^2 ${h < 0 ? '-' : '+'} ${Math.abs(2 * a * h)}x + ${cf(k)}m = 0$;`,
      `$mx^2 ${g < 0 ? '-' : '+'} ${Math.abs(2 * g)}x - ${c} = 0$.`,
    ])),
    solution: lines('Punem condiția $\\Delta < 0$.', ...items([
      `$\\Delta = ${b * b} + 4m < 0 \\Rightarrow m \\in \\left(-\\infty, ${m1}\\right)$.`,
      `$\\Delta = ${4 * a * a * h * h} - ${4 * a * k}m < 0 \\Rightarrow m \\in \\left(${m2}, +\\infty\\right)$.`,
      `$\\Delta = ${4 * g * g} + ${4 * c}m < 0 \\Rightarrow m \\in \\left(-\\infty, ${m3}\\right)$; pentru $m = 0$ ecuația este de gradul I și are soluție.`,
    ])),
    verify: () => [-0.01, 0.01].every((d) => {
      const u = -b * b / 4 + d, v = a * h * h / k + d, w = -g * g / c + d
      const x1 = b / 2, x2 = -h, x3 = -g / w
      return (-x1 * x1 + b * x1 + u < 0) === d < 0 && (a * x2 * x2 + 2 * a * h * x2 + k * v > 0) === d > 0 && (w * x3 * x3 + 2 * g * x3 - c < 0) === d < 0
    }),
    noFig: true,
  }
}

// ---------- Consolidare ----------

/** p. 16, ex. 15 a */
export function cmSquareMinus(rng: Rng): Made {
  for (;;) {
    const [k, word] = pick(rng, [[2, 'dublul numărului'], [3, 'triplul numărului'], [4, 'împătritul numărului'], [5, 'numărul înmulțit cu 5'], [6, 'numărul înmulțit cu 6'], [7, 'numărul înmulțit cu 7']] as const)
    const r = int(rng, k + 1, 25), s = k - r, n = -r * s
    if (n === 0) continue
    return {
      text: `Diferența dintre pătratul unui număr real și ${word} este ${n}. Aflați numărul.`,
      solution: lines('Notăm numărul cu $x$:', show(`x^2 - ${k}x = ${n} \\Leftrightarrow ${eq([1, -k, -n])}`), show(`\\Delta = ${k * k + 4 * n} \\Rightarrow x \\in ${set([r, s])}`)),
      verify: () => sameSet(grid((x) => x * x - k * x - n), [r, s]),
      noFig: true,
    }
  }
}

/** p. 16, ex. 15 b */
export function cmPlusInverse(rng: Rng): Made {
  for (;;) {
    const [k, word] = pick(rng, [[1, 'inversul său'], [2, 'dublul inversului său'], [3, 'triplul inversului său']] as const)
    const u = int(rng, 1, 5), v = int(rng, 1, 6), sg = pick(rng, [1, 1, -1])
    if (gcd(u, v) > 1 || k * v * v === u * u) continue
    const x1 = (sg * u) / v, x2 = k / x1
    if (!nice(x2) || (v === 1 && u === 1)) continue
    const num = sg * (u * u + k * v * v), den = u * v
    const total = q(num, den)
    const g = gcd(num, den), A = den / g, B = -num / g, C = (k * den) / g
    return {
      text: `Suma dintre un număr real și ${word} este $${total}$. Aflați numărul.`,
      solution: lines(`Notăm numărul cu $x \\ne 0$: $x + ${fr(k, 'x')} = ${total}$.`, show(`${eq([A, B, C])} \\Rightarrow \\Delta = ${B * B - 4 * A * C} \\Rightarrow x \\in ${set([x1, x2])}`)),
      verify: () => sameSet(grid((x) => x + k / x - num / den), [x1, x2]),
      noFig: true,
    }
  }
}

/** p. 16, ex. 16 a */
export function cmDiffProduct(rng: Rng): Made {
  const a = int(rng, 2, 30), d = int(rng, 1, 15), b = a + d, p = a * b
  return {
    text: `Diferența a două numere reale este egală cu ${d}, iar produsul lor este ${p}. Aflați numerele.`,
    solution: lines(`Notăm numărul mai mic cu $x$; celălalt este $x + ${d}$:`, show(`x(x + ${d}) = ${p} \\Leftrightarrow ${eq([1, d, -p])} \\Rightarrow x \\in ${set([a, -b])}`), `Numerele sunt ${a} și ${b} sau $-${b}$ și $-${a}$.`),
    verify: () => sameSet(grid((x) => x * (x + d) - p), [a, -b]),
    noFig: true,
  }
}

/** p. 16, ex. 16 c */
export function cmInverseSum(rng: Rng): Made {
  for (;;) {
    const h = int(rng, 2, 9), p = nonZero(rng, -6, 12), D = h * h - p
    if (D <= 0 || sq(D)) continue
    const s = 2 * h, t = q(s, p), sol = solve(1, -s, p), [u, v] = sol.vals
    return {
      text: `Suma a două numere reale este ${s}, iar suma inverselor lor este $${t}$. Aflați numerele.`,
      solution: lines(`Notăm numerele cu $x$ și $y$. Cum $${fr(1, 'x')} + ${fr(1, 'y')} = ${fr('x + y', 'xy')}$, rezultă $xy = ${p}$.`, `Numerele sunt soluțiile ecuației $${eq([1, -s, p])}$:`, show(`\\Delta = ${4 * D} \\Rightarrow S = ${sol.tex}`)),
      verify: () => near(u + v, s) && near(1 / u + 1 / v, s / p),
      noFig: true,
    }
  }
}

/** p. 16, ex. 17 a–b */
export function cmSumSquaresNumbers(rng: Rng): Made {
  for (;;) {
    const a = int(rng, -9, 15), b = int(rng, -9, 15)
    if (a >= b || a === 0 || b === 0 || a === -b) continue
    const S = a * a + b * b, bySum = rng() < 0.5
    const s = a + b, d = b - a
    const P = a * b
    return {
      text: bySum
        ? `Suma a două numere reale este ${s}, iar suma pătratelor lor este ${S}. Aflați numerele.`
        : `Diferența a două numere reale este ${d}, iar suma pătratelor lor este ${S}. Aflați numerele.`,
      solution: bySum
        ? lines(`Din $x + y = ${s}$ rezultă $y = ${s} - x$:`, show(`x^2 + (${s} - x)^2 = ${S} \\Leftrightarrow ${eq([1, -s, P])} \\Rightarrow x \\in ${set([a, b])}`), `Numerele sunt $${a}$ și $${b}$.`)
        : lines(`Notăm numărul mai mic cu $x$; celălalt este $x + ${d}$:`, show(`x^2 + (x + ${d})^2 = ${S} \\Leftrightarrow ${eq([1, d, -P])} \\Rightarrow x \\in ${set([a, -b])}`), `Numerele sunt $${a}$ și $${b}$ sau $${-b}$ și $${-a}$.`),
      verify: () => (bySum ? sameSet(grid((x) => x * x + (s - x) ** 2 - S), [a, b]) : sameSet(grid((x) => x * x + (x + d) ** 2 - S), [a, -b])),
      noFig: true,
    }
  }
}

/** p. 16, ex. 17 c */
export function cmMeans(rng: Rng): Made {
  for (;;) {
    const k = int(rng, 1, 5), m = int(rng, 1, 6), n = int(rng, 2, 7)
    if (m >= n || (k * (m * m + n * n)) % 2 !== 0 || k * n * n > 80) continue
    const a = k * m * m, b = k * n * n, A = (a + b) / 2, G = k * m * n
    return {
      text: `Aflați două numere reale pozitive care au media aritmetică egală cu ${A} și media geometrică egală cu ${G}.`,
      solution: lines(`Avem $x + y = ${2 * A}$ și $xy = ${G}^2 = ${G * G}$, deci numerele sunt soluțiile ecuației:`, show(`${eq([1, -2 * A, G * G])} \\Rightarrow x \\in ${set([a, b])}`), `Numerele sunt ${a} și ${b}.`),
      verify: () => near((a + b) / 2, A) && near(Math.sqrt(a * b), G) && sameSet(grid((x) => x * (2 * A - x) - G * G), [a, b]),
      noFig: true,
    }
  }
}

/** p. 16, ex. 18 */
export function cmFamily(rng: Rng): Made {
  for (;;) {
    const v = int(rng, 4, 14), d = int(rng, 2, 8), e = int(rng, 1, 7), top = v * (v + d) - 2 * v - 2 * d - e
    if (top % 2 !== 0) continue
    const M = top / 2
    if (M < 20 || M > 38) continue
    const name = pick(rng, ['Ioana', 'Maria', 'Ana', 'Elena', 'Daria'])
    const mum = v + d + M, dad = mum + e
    const years = (n: number) => (n === 1 ? 'un an' : `${de(n)} ani`)
    return {
      text: `${name} are un frate cu ${years(d)} mai mare decât ea. Produsul vârstelor celor doi copii este egal cu suma vârstelor părinților. Știind că mama este cu ${years(e)} mai mică decât tata, iar la nașterea primului copil mama avea ${de(M)} ani, aflați vârstele celor patru membri ai familiei.`,
      solution: lines(`Notăm cu $v$ vârsta fetei. Fratele are $v + ${d}$, mama $v + ${d + M}$, iar tata $v + ${d + M + e}$ ani.`, show(`v(v + ${d}) = 2v + ${2 * d + 2 * M + e} \\Leftrightarrow ${eq([1, d - 2, -(2 * d + 2 * M + e)], 'v')}`), `Soluția pozitivă este $v = ${v}$. Vârstele sunt: ${name} ${de(v)} ani, fratele ${de(v + d)} ani, mama ${de(mum)} ani, tata ${de(dad)} ani.`),
      verify: () => sameSet(range(1, 100).filter((w) => w * (w + d) === w + d + M + (w + d + M + e)), [v]),
      noFig: true,
    }
  }
}

/** p. 16, ex. 19 */
export function cmStands(rng: Rng): Made {
  const n = int(rng, 8, 30), c = int(rng, 3, 20), s = int(rng, 3, 9)
  const T = n * (n + c) + 2 * s * n, b = c + 2 * s
  const fig: Fig = plane({ A: [0, 0], B: [12, 0], C: [12, 40], D: [0, 40], E: [16, 0], F: [84, 0], G: [84, 40], H: [16, 40], I: [88, 0], J: [100, 0], K: [100, 40], M: [88, 40] }, 220, {
    s: 'A-B-C-D-A E-F-G-H-E I-J-K-M-I',
    l: Object.fromEntries('ABCDEFGHIJKM'.split('').map((x) => [x, ''])),
    t: [{ at: [6, 25], s: String(s), anchor: 'middle' }, { at: [94, 25], s: String(s), anchor: 'middle' }],
  })
  return {
    text: `O tribună are ${de(T)} locuri pe scaune. În zonele laterale sunt câte ${s} scaune pe rând, ca în figura alăturată. În zona centrală, numărul de scaune de pe fiecare rând este cu ${c} mai mare decât numărul de rânduri. Aflați numărul de locuri din zona centrală.`,
    solution: lines('Notăm cu $n$ numărul de rânduri. Zona centrală are $n(n + ' + c + ')$ locuri, iar cele laterale $' + 2 * s + 'n$ locuri.', show(`n(n + ${c}) + ${2 * s}n = ${T} \\Leftrightarrow ${eq([1, b, -T], 'n')} \\Rightarrow n = ${n}`), `(soluția negativă nu convine). Zona centrală are $${n} \\cdot ${n + c} = ${n * (n + c)}$ locuri.`),
    verify: () => sameSet(range(1, 200).filter((k) => k * (k + c) + 2 * s * k === T), [n]),
    fig,
  }
}

/** p. 16, ex. 20 */
export function cmReunion(rng: Rng): Made {
  for (;;) {
    const d = int(rng, 2, 15), k = int(rng, 2, 6), a = int(rng, 10, 90)
    if ((k * (a + d)) % d !== 0) continue
    const n = (k * (a + d)) / d, P = a * n
    if (n < 12 || n > 80 || P % 10 !== 0) continue
    return {
      text: `Un grup de foști colegi vor să închirieze un restaurant pentru o reuniune, plătind în total ${de(P)} lei. În urma unor evenimente neprevăzute, ${k} persoane nu mai pot participa, ceea ce face ca prețul închirierii să crească cu ${de(d)} lei de persoană. Aflați numărul participanților la reuniune.`,
      solution: lines(`Notăm cu $n$ numărul inițial de persoane, $n > ${k}$:`, show(`${fr(P, `n - ${k}`)} - ${fr(P, 'n')} = ${d} \\Leftrightarrow ${eq([1, -k, -(P * k) / d], 'n')} \\Rightarrow n = ${n}`), `La reuniune participă $${n} - ${k} = ${n - k}$ persoane.`),
      verify: () => sameSet(range(k + 1, 500).filter((t) => Math.abs(P / (t - k) - P / t - d) < 1e-9), [n]),
      noFig: true,
    }
  }
}

/** p. 16, ex. 21–22 */
export function cmRectangle(rng: Rng): Made {
  const w = int(rng, 3, 15), k = int(rng, 2, 5), w2 = int(rng, 3, 20), d = int(rng, 1, 12)
  const A1 = k * w * w, A2 = w2 * (w2 + d), times = ['', '', 'dublul', 'triplul', 'împătritul', 'de 5 ori mai mare decât'][k]
  return {
    text: lines(...items([
      `Determinați dimensiunile unui dreptunghi care are lungimea ${k === 5 ? `de 5 ori mai mare decât lățimea` : `cât ${times} lățimii`} și aria de ${A1} cm².`,
      `Aria unui dreptunghi este egală cu ${A2} m², iar lățimea este cu ${d === 1 ? 'un metru' : `${de(d)} metri`} mai mică decât lungimea. Determinați perimetrul dreptunghiului.`,
    ])),
    solution: lines(...items([
      `$x \\cdot ${k}x = ${A1} \\Rightarrow x^2 = ${w * w} \\Rightarrow x = ${w}$. Dimensiunile sunt ${w} cm și ${k * w} cm.`,
      `$x(x + ${d}) = ${A2} \\Leftrightarrow ${eq([1, d, -A2])} \\Rightarrow x = ${w2}$ (lățimea este pozitivă). Lungimea este ${w2 + d} m, iar $P = 2(${w2} + ${w2 + d}) = ${2 * (2 * w2 + d)}$ m.`,
    ])),
    verify: () => sameSet(range(1, 300).filter((t) => t * k * t === A1), [w]) && sameSet(range(1, 300).filter((t) => t * (t + d) === A2), [w2]),
    noFig: true,
  }
}

const mark = (l: Record<string, Pt>) => Object.fromEntries(Object.keys(l).map((n) => [n, '' as const]))

/** p. 16, ex. 23 */
export function cmFlag(rng: Rng): Made {
  for (;;) {
    const h = int(rng, 4, 30), d = int(rng, 1, h - 2)
    if ((h * (h - d)) % (2 * h - d) !== 0) continue
    const p = (h * (h - d)) / (2 * h - d)
    if (p < 1 || p / h < 0.2) continue
    const AB = h - d, AC = 2 * h - d, u = h / 30
    const ticks: Record<string, Pt> = {
      q: [AB + h / 2, -u], r: [AB + h / 2, u], v: [AC - u, h / 2], w: [AC + u, h / 2],
    }
    const pts: Record<string, Pt> = { A: [0, 0], B: [AB, 0], C: [AC, 0], F: [AC, h], P: [AB, p], O: [-h / 6, 0], M: [AC + h / 5, h], N: [AC + h / 5, h - h / 9], K: [AC, h - h / 9] }
    const fig = plane({ ...pts, ...ticks }, 230, {
      s: 'O-C-F-A B-P F-M-N-K q-r v-w',
      ra: ['ABP', 'ACF'],
      l: { ...mark({ ...pts, ...ticks }), A: 's', B: 's', C: 's' },
      t: [{ at: [AB + h / 30, p / 2], s: `${p} m`, anchor: 'start', size: 11 }],
    })
    const P = p
    return {
      text: `În figura alăturată, distanța dintre punctele $B$ și $C$ este cu ${d === 1 ? 'un metru' : `${de(d)} metri`} mai mare decât distanța dintre punctele $A$ și $B$, iar stâlpul din $B$ are înălțimea de ${P === 1 ? 'un metru' : `${de(P)} metri`}. Aflați la ce înălțime se află steagul, știind că aceasta este egală cu distanța de la $B$ la $C$.`,
      solution: lines(`Notăm $BC = x$. Atunci $AB = x - ${d}$, $AC = 2x - ${d}$, iar stâlpul din $B$ este paralel cu cel din $C$.`, 'Din asemănarea triunghiurilor:', show(`${fr(P, `x - ${d}`)} = ${fr('x', `2x - ${d}`)} \\Leftrightarrow ${eq([1, -(d + 2 * P), P * d])} \\Rightarrow x \\in ${set([h, (P * d) / h])}`), `Cum $x > ${d}$, steagul se află la înălțimea de ${h} m.`),
      verify: () => near(P / (h - d), h / (2 * h - d)) && (P * d) / h < d,
      fig,
    }
  }
}

/** p. 16, ex. 24 */
export function cmLegsRelation(rng: Rng): Made {
  for (;;) {
    const base = pick(rng, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]]), m = int(rng, 1, 6)
    const [x, y, c] = base.map((v) => v * m), k = int(rng, 1, 3), t = y - k * x
    if (t <= 0 || (x * y) % 2 !== 0 || y > 160) continue
    const A = (x * y) / 2
    const other = k === 1 ? 'lungimea celeilalte catete' : `${k === 2 ? 'dublul' : 'triplul'} lungimii celeilalte catete`
    return {
      text: `Determinați lungimea ipotenuzei unui triunghi dreptunghic, știind că aria triunghiului este egală cu ${A} m², iar lungimea unei catete este cu ${t === 1 ? 'un metru' : `${de(t)} metri`} mai mare decât ${other}.`,
      solution: lines(`Notăm catetele cu $x$ și $${cf(k)}x + ${t}$:`, show(`${fr(`x(${cf(k)}x + ${t})`, 2)} = ${A} \\Leftrightarrow ${eq([k, t, -2 * A])} \\Rightarrow x = ${x}`), `(soluția negativă nu convine). Catetele au ${x} m și ${y} m, iar ipotenuza $\\sqrt{${x}^2 + ${y}^2} = ${c}$ m.`),
      verify: () => sameSet(range(1, 200).filter((u) => u * (k * u + t) === 2 * A), [x]) && x * x + y * y === c * c,
      noFig: true,
    }
  }
}

const TRIPLES = [[5, 12, 13], [8, 15, 17], [7, 24, 25], [9, 40, 41], [6, 8, 10], [12, 35, 37], [20, 21, 29], [9, 12, 15], [11, 60, 61], [16, 30, 34], [10, 24, 26], [15, 36, 39], [28, 45, 53], [33, 56, 65], [16, 63, 65], [36, 77, 85], [13, 84, 85], [39, 80, 89]] as const

/** p. 16, ex. 25 a */
export function cmSidesLinear(rng: Rng): Made {
  for (;;) {
    const [x, b, c] = pick(rng, TRIPLES), k = int(rng, 1, 3), m = b - k * x, n = c - k * x
    if (n + m <= 0 || m === 0 || n === 0) continue
    const B = X([k, m]), C = X([k, n])
    return {
      text: `Un triunghi dreptunghic are lungimile laturilor de $x$ cm, $${B}$ cm și $${C}$ cm, unde $x > 0$ este un număr real, iar ipotenuza este latura de $${C}$ cm. Calculați perimetrul și aria triunghiului.`,
      solution: lines('Aplicăm teorema lui Pitagora:', show(`x^2 + (${B})^2 = (${C})^2 \\Leftrightarrow ${eq([1, -2 * k * (n - m), -(n * n - m * m)])} \\Rightarrow x = ${x}`), `Laturile au ${x} cm, ${b} cm și ${c} cm, deci $P = ${x + b + c}$ cm, iar $\\mathcal{A} = ${fr(`${x} \\cdot ${b}`, 2)} = ${(x * b) / 2}$ cm².`),
      verify: () => sameSet(range(1, 300).filter((u) => u * u + (k * u + m) ** 2 === (k * u + n) ** 2 && k * u + m > 0), [x]),
      noFig: true,
    }
  }
}

/** p. 16, ex. 25 b */
export function cmCircumcircle(rng: Rng): Made {
  const [u, v, w] = pick(rng, TRIPLES), j = pick(rng, u > 20 ? [1] : [1, 2, 3]), x = u * j, p = (v - u) * j, r = (w - u) * j, c = w * j
  return {
    text: `Un triunghi dreptunghic are lungimile laturilor de $x$ cm, $x + ${p}$ cm și $x + ${r}$ cm, unde $x > 0$ este un număr real. Calculați aria cercului circumscris triunghiului.`,
    solution: lines(`Ipotenuza este $x + ${r}$:`, show(`x^2 + (x + ${p})^2 = (x + ${r})^2 \\Leftrightarrow ${eq([1, 2 * (p - r), p * p - r * r])} \\Rightarrow x = ${x}`), `Ipotenuza are ${c} cm, iar raza cercului circumscris este jumătate din ea: $R = ${q(c, 2)}$ cm.`, show(`\\mathcal{A} = \\pi R^2 = ${c % 2 === 0 ? `${(c / 2) ** 2}\\pi` : fr(`${c * c}\\pi`, 4)}\\text{ cm}^2`)),
    verify: () => sameSet(range(1, 300).filter((t) => t * t + (t + p) ** 2 === (t + r) ** 2), [x]) && x + r === c,
    noFig: true,
  }
}

/** p. 17, ex. 26 */
export function cmFence(rng: Rng): Made {
  for (;;) {
    const h = int(rng, 4, 14), d = int(rng, 2, h * h - 1)
    if (sq(d) || h >= 3 * Math.sqrt(d) || (h - Math.sqrt(d)) < 1.5) continue
    const F = 4 * h, A = 2 * (h * h - d), Lg = h + Math.sqrt(d), w = 2 * h - 2 * Math.sqrt(d)
    const num = (v: number) => v.toFixed(2).replace('.', '{,}')
    const [k, m] = rootParts(d)
    const rt = `${k === 1 ? '' : k}\\sqrt{${m}}`
    const pts: Record<string, Pt> = { A: [0, 0], B: [60, 0], C: [60, 30], D: [0, 30], E: [60, -5], G: [66, -5], H: [66, 35], I: [60, 35] }
    const fig = plane(pts, 200, { s: 'A-B-C-D-A E-G-H-I-E', hatch: ['E-G-H-I'], l: mark(pts) })
    return {
      text: `Un teren dreptunghiular a fost amenajat lângă un zid de cărămidă (ca în figura alăturată). Gardul care împrejmuiește celelalte trei laturi are lungimea totală de ${de(F)} metri, iar latura de-a lungul zidului este mai scurtă decât cele perpendiculare pe zid. Aflați dimensiunile terenului, cu o aproximație de cel mult 1 cm, știind că aria lui este de ${de(A)} metri pătrați.`,
      solution: lines('Notăm cu $L$ lungimea laturilor perpendiculare pe zid și cu $l$ latura paralelă cu zidul. Avem $2L + l = ' + F + '$ și $L \\cdot l = ' + A + '$.', show(`L(${F} - 2L) = ${A} \\Leftrightarrow ${eq([1, -F / 2, A / 2], 'L')} \\Rightarrow L = ${h} \\pm ${rt}`), `Pentru $L = ${h} - ${rt}$ obținem $l > L$, deci nu convine. Rămâne $L = ${h} + ${rt} \\approx ${num(Lg)}$ m și $l = ${2 * h} - ${2 * k}\\sqrt{${m}} \\approx ${num(w)}$ m.`),
      verify: () => near(2 * Lg + w, F) && near(Lg * w, A) && w < Lg && F - 2 * (h - Math.sqrt(d)) > h - Math.sqrt(d),
      fig,
    }
  }
}

/** a text beside the segment PQ, on the side away from G */
function label(P: Pt, Q: Pt, G: Pt, s: string, size: number) {
  const M: Pt = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2]
  let n: Pt = [-(Q[1] - P[1]), Q[0] - P[0]]
  const len = Math.hypot(n[0], n[1])
  n = [n[0] / len, n[1] / len]
  if (n[0] * (M[0] - G[0]) + n[1] * (M[1] - G[1]) < 0) n = [-n[0], -n[1]]
  const anchor = n[0] > 0.45 ? 'start' as const : n[0] < -0.45 ? 'end' as const : 'middle' as const
  return { at: [M[0] + n[0] * size * 0.06, M[1] + n[1] * size * 0.06 - size * 0.015] as Pt, s, anchor, size: 11 }
}
/** room for the labels around a drawing: two empty points */
const frame = (pts: Pt[], pad: number): Record<string, Pt> => ({
  y: [Math.min(...pts.map((p) => p[0])) - pad * 1.6, Math.min(...pts.map((p) => p[1])) - pad],
  z: [Math.max(...pts.map((p) => p[0])) + pad * 1.6, Math.max(...pts.map((p) => p[1])) + pad],
})
const span = (pts: Pt[]) => Math.max(Math.max(...pts.map((p) => p[0])) - Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1])) - Math.min(...pts.map((p) => p[1])))

/** p. 17, ex. 27 a */
export function cmFigParallel(rng: Rng): Made {
  for (;;) {
    const x = int(rng, 4, 15), j = int(rng, 1, x - 2), b = int(rng, 5, 24)
    if ((x * (x - j)) % b !== 0) continue
    const k = (x * (x - j)) / b
    // the short piece must have room for its label
    if (k < 2 || k > 15 || (x - j) / (x - j + b) < 0.28) continue
    const base = x - j + b, side = x + k, ang = (38 * Math.PI) / 180
    const P: Pt = [0, 0], Rr: Pt = [base, 0], T: Pt = [side * Math.cos(ang), side * Math.sin(ang)]
    const Q: Pt = [x - j, 0], N: Pt = [Rr[0] + ((T[0] - Rr[0]) * b) / base, (T[1] * b) / base]
    const all = [P, Rr, T]
    const s = span(all), G: Pt = [(P[0] + Rr[0] + T[0]) / 3, T[1] / 3]
    const pts: Record<string, Pt> = { P, R: Rr, T, Q, N, ...frame(all, s * 0.09) }
    const fig = plane(pts, 250, {
      s: 'P-R-T-P Q-N', dot: 'Q N', l: { y: '', z: '', P: 'sw', Q: 's', R: 'se', T: 'n', N: 'ne' },
      t: [label(P, T, G, `x + ${k} cm`, s), label(P, Q, G, `x − ${j} cm`, s), label(Q, Rr, G, `${b} cm`, s), label(Q, N, P, 'x cm', s)],
    })
    return {
      text: `În figura alăturată, $QN \\parallel PT$, $PT = x + ${k}$ cm, $QN = x$ cm, $PQ = x - ${j}$ cm și $QR = ${b}$ cm. Aflați numărul real $x$.`,
      solution: lines('Din teorema fundamentală a asemănării:', show(`${fr('x', `x + ${k}`)} = ${fr(b, `x - ${j} + ${b}`)} \\Leftrightarrow ${eq([1, -j, -b * k])} \\Rightarrow x = ${x}`), '(soluția negativă nu convine).'),
      verify: () => near(Math.hypot(N[0] - Q[0], N[1] - Q[1]), x) && sameSet(range(j + 1, 200).filter((u) => u * (u - j + b) === b * (u + k)), [x]),
      fig,
    }
  }
}

/** p. 17, ex. 27 b */
export function cmFigCross(rng: Rng): Made {
  const x = int(rng, 4, 14), e = int(rng, 1, 6), f = e + pick(rng, [-1, 1, 2, 3, 4]), k = pick(rng, [2, 3])
  const ff = Math.max(1, f)
  const OC = x + e, CD = x + ff, OD = Math.max(OC, CD) * 1.25
  const a = 18 * Math.PI / 180
  const C: Pt = [OC * Math.cos(a), OC * Math.sin(a)]
  const cosO = (OC * OC + OD * OD - CD * CD) / (2 * OC * OD)
  const dd = a - Math.acos(cosO)
  const D: Pt = [OD * Math.cos(dd), OD * Math.sin(dd)]
  const A: Pt = [-k * C[0], -k * C[1]], B: Pt = [-k * D[0], -k * D[1]], O: Pt = [0, 0]
  const all = [A, B, C, D], s = span(all)
  const GL: Pt = [(A[0] + B[0]) / 3, (A[1] + B[1]) / 3], GS: Pt = [(C[0] + D[0]) / 3, (C[1] + D[1]) / 3]
  const big = X([k - 1, k * e + x]), side = X([k + 1, k * ff - x])
  const pts: Record<string, Pt> = { A, B, C, D, O, ...frame(all, s * 0.13) }
  const fig = plane(pts, 270, {
    s: 'A-C B-D A-B C-D', dot: 'O', l: { y: '', z: '' },
    t: [label(O, C, GS, `x + ${e} cm`, s), label(C, D, GS, `x + ${ff} cm`, s), label(O, A, GL, `${big} cm`, s), label(A, B, GL, `${side} cm`, s)],
  })
  const P: P = [2, (k + 1) * e + k * ff - x - ((k - 1) * ff + k * e + x), -x * (e + ff)]
  return {
    text: `În figura alăturată, $AB \\parallel CD$, $AC \\cap BD = \\{O\\}$, $OC = x + ${e}$ cm, $CD = x + ${ff}$ cm, $OA = ${big}$ cm și $AB = ${side}$ cm. Aflați numărul real $x$.`,
    solution: lines('Triunghiurile sunt asemenea, deci laturile corespunzătoare sunt proporționale:', show(`${fr(side, `x + ${ff}`)} = ${fr(big, `x + ${e}`)}`), show(`(${side})(x + ${e}) = (${big})(x + ${ff}) \\Leftrightarrow ${eq(P)} \\Rightarrow x = ${x}`), '(soluția negativă nu convine).'),
    verify: () => near(Math.hypot(A[0], A[1]), (k - 1) * x + k * e + x) && near(Math.hypot(A[0] - B[0], A[1] - B[1]), (k + 1) * x + k * ff - x) && sameSet(grid((u) => ((k + 1) * u + k * ff - x) * (u + e) - ((k - 1) * u + k * e + x) * (u + ff)).filter((u) => u > 0), [x]),
    fig,
  }
}

/** p. 17, ex. 27 c */
export function cmFigAltitude(rng: Rng): Made {
  for (;;) {
    const [u, v, h] = pick(rng, [[4, 9, 6], [9, 16, 12], [16, 25, 20], [2, 8, 4], [3, 12, 6], [4, 16, 8], [8, 18, 12], [5, 20, 10], [1, 4, 2], [12, 27, 18], [18, 32, 24], [2, 18, 6], [7, 28, 14], [6, 24, 12]])
    const flip = rng() < 0.4, x = flip ? v : u, y = flip ? u : v, k = int(rng, 1, 3), m = int(rng, 2, 6)
    const c = h - m * x, j = y - k * x
    if (c >= 0 || m * m <= k || k * x >= m * h) continue
    const H = X([m, c]), Y = X([k, j])
    const P: Pt = [0, 0], D: Pt = [x, 0], C: Pt = [x + y, 0], B: Pt = [x, h]
    const all = [P, C, B], s = span(all), G: Pt = [x, h / 3]
    const pts: Record<string, Pt> = { A: P, D, C, B, ...frame(all, s * 0.09) }
    const fig = plane(pts, 260, {
      s: 'A-C-B-A B-D', ra: ['ABC', 'ADB'], dot: 'D', l: { y: '', z: '', A: 'sw', D: 's', C: 'se', B: 'n' },
      t: [label(P, D, G, 'x cm', s), label(D, C, G, `${Y} cm`, s), { at: [x + s * 0.02, h * 0.3], s: `${H} cm`, anchor: 'start', size: 11 }],
    })
    return {
      text: `În figura alăturată, triunghiul $ABC$ este dreptunghic în $B$, iar $BD \\perp AC$. Se știe că $AD = x$ cm, $DC = ${Y}$ cm și $BD = ${H}$ cm. Aflați numărul real $x$.`,
      solution: lines('Din teorema înălțimii:', show(`(${H})^2 = x(${Y}) \\Leftrightarrow ${eq([m * m - k, 2 * m * c - j, c * c])}`), show(`x \\in ${set([x, (c * c) / ((m * m - k) * x)])}`), `Înălțimea $${H}$ trebuie să fie pozitivă, deci $x = ${x}$.`),
      verify: () => near((m * x + c) ** 2, x * (k * x + j)) && m * ((c * c) / ((m * m - k) * x)) + c < 0 && x * y === h * h,
      fig,
    }
  }
}

/** p. 17, ex. 27 d */
export function cmFigSemicircle(rng: Rng): Made {
  for (;;) {
    const [u, v, w] = pick(rng, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25]]), n = int(rng, 1, 4)
    const flip = rng() < 0.5, a = (flip ? v : u) * n, b = (flip ? u : v) * n, c = w * n
    if (c % 2 !== 0 || c > 60) continue
    const p = int(rng, 1, 3)
    if (a % p !== 0) continue
    const x = a / p, k = int(rng, 1, 4), s = int(rng, 1, 3), r = b - k * x, t = c / 2 - s * x
    const A2 = p * p + k * k - 4 * s * s, B2 = 2 * k * r - 8 * s * t, C2 = r * r - 4 * t * t
    if (x < 2 || A2 === 0) continue
    const other = -B2 / A2 - x
    // the other root must give a length that is not positive
    if (!(near(other, x) === false && (p * other <= 0 || k * other + r <= 0 || s * other + t <= 0)) || !near(C2 / A2, other * x)) continue
    const Rr = c / 2
    const A: Pt = [-Rr, 0], B: Pt = [Rr, 0], O: Pt = [0, 0], C: Pt = [-Rr + (a * a) / c, (a * b) / c]
    const all: Pt[] = [A, B, [0, Rr]], sp = c, G: Pt = [C[0] / 3, C[1] / 3]
    const AC = X([p, 0]), CB = X([k, r]), OB = X([s, t])
    const pts: Record<string, Pt> = { A, B, C, O, T: [0, Rr], ...frame(all, sp * 0.08) }
    const flat = plane(pts, 260, {
      s: 'A-B-C-A', dot: 'O', l: { y: '', z: '', T: '', A: 'sw', B: 'se', O: 's', C: 'n' },
      t: [label(A, C, G, `${AC} cm`, sp), label(C, B, G, `${CB} cm`, sp), label(O, B, C, `${OB} cm`, sp)],
    })
    // the right angle is what the pupil must notice, so only the arc is drawn
    const pa = flat.p.A, pb = flat.p.B, rad = (pb[0] - pa[0]) / 2
    const fig: Fig = { ...flat, path: [{ d: `M${pa[0].toFixed(1)} ${pa[1].toFixed(1)} A${rad.toFixed(1)} ${rad.toFixed(1)} 0 0 1 ${pb[0].toFixed(1)} ${pb[1].toFixed(1)}` }] }
    return {
      text: `În figura alăturată, punctul $C$ se află pe semicercul de diametru $AB$ și centru $O$, $AC = ${AC}$ cm, $BC = ${CB}$ cm și $OB = ${OB}$ cm. Aflați numărul real $x$.`,
      solution: lines(`Unghiul înscris în semicerc este drept, iar diametrul este $2(${OB})$. Din teorema lui Pitagora:`, show(`(${AC})^2 + (${CB})^2 = 4(${OB})^2 \\Leftrightarrow ${eq([A2, B2, C2].map((n) => (A2 < 0 ? -n : n)))}`), show(`x \\in ${set([x, other])}`), `Lungimile trebuie să fie pozitive, deci $x = ${x}$.`),
      verify: () => near((p * x) ** 2 + (k * x + r) ** 2, (2 * (s * x + t)) ** 2) && near(Math.hypot(C[0] - A[0], C[1]), p * x) && near(Math.hypot(C[0], C[1]), Rr),
      fig,
    }
  }
}

/** p. 17, ex. 28 a */
export function cmRatioLinear(rng: Rng): Made {
  for (;;) {
    const qq = nonZero(rng, -6, 6), y1 = int(rng, -7, 9), y2 = int(rng, -7, 9), r = y1 + y2 + 1 - qq, p = y1 * y2 - r * qq
    if (y1 === y2 || y1 === qq || y2 === qq || p === 0 || r === 0) continue
    return {
      text: `Rezolvați ecuația $${fr(lin(p, 'y'), lin(-qq, 'y'))} = -y${sgn(r)}$.`,
      solution: lines(`Condiție: $y \\ne ${qq}$.`, show(`${lin(p, 'y')} = (${r} - y)(${lin(-qq, 'y')}) \\Leftrightarrow ${eq([1, -y1 - y2, y1 * y2], 'y')}`), show(`S = ${set([y1, y2])}`)),
      verify: () => sameSet(grid((y) => (y + p) / (y - qq) - (r - y)), [y1, y2]),
      noFig: true,
    }
  }
}

/** p. 17, ex. 28 b, i */
export function cmSquareDen(rng: Rng): Made {
  for (;;) {
    const a = nonZero(rng, -5, 5), t1 = pick(rng, [2, 3, 4, 5, -3, -4, -5]), b = nonZero(rng, -5, 5), u = nonZero(rng, -6, 6), v = nonZero(rng, -6, 6)
    const sumT = -(u + v), prod = u * v
    if (u === v || sumT === 0 || prod === 0) continue
    const s = q(1 + t1, t1 * t1), t2 = -t1 / (1 + t1)
    const x1 = [t1 - a, t2 - a], x2 = [u - b, v - b]
    const c1: P = [1, 2 * a, a * a], c2: P = [1, 2 * b, b * b]
    return {
      text: lines('Rezolvați ecuațiile:', ...items([
        `$${fr(1, X(c1))} + ${fr(1, lin(a))} = ${s}$;`,
        `$${prod < 0 ? '' : '-'}${fr(Math.abs(prod), X(c2))} ${sumT < 0 ? '+' : '-'} ${fr(Math.abs(sumT), lin(b))} = 1$.`,
      ])),
      solution: lines('Numitorul pătratic este pătratul unui binom; notăm binomul cu $t$.', ...items([
        `$t = ${lin(a)} \\ne 0$: $${fr(1, 't^2')} + ${fr(1, 't')} = ${s} \\Rightarrow t \\in ${set([t1, t2])}$, deci $S = ${set(x1)}$.`,
        `$t = ${lin(b)} \\ne 0$: ecuația devine $${eq([1, sumT, prod], 't')}$, deci $t \\in ${set([u, v])}$ și $S = ${set(x2)}$.`,
      ])),
      verify: () => sameSet(grid((x) => 1 / (x + a) ** 2 + 1 / (x + a) - (1 + t1) / (t1 * t1)), x1) && sameSet(grid((x) => -prod / (x + b) ** 2 - sumT / (x + b) - 1), x2),
      noFig: true,
    }
  }
}

/** p. 17, ex. 28 c, d, f */
export function cmSumFractions(rng: Rng): Made {
  const one = () => {
    for (;;) {
      const a = int(rng, 1, 8), b = int(rng, -8, 8), p = nonZero(rng, -6, 6), r = nonZero(rng, -6, 6), x1 = int(rng, -10, 12)
      if (b === -a || x1 === a || x1 === -b) continue
      const num = p * (x1 + b) + r * (x1 - a), den = (x1 - a) * (x1 + b)
      if (num === 0) continue
      const g = gcd(num, den), tn = (num / g) * (den < 0 ? -1 : 1), td = Math.abs(den / g)
      if (td > 24 || Math.abs(tn) > 12) continue
      const x2 = (td * (p + r)) / tn - (b - a) - x1
      if (!nice(x2) || near(x2, a) || near(x2, -b) || near(x1, x2)) continue
      return { a, b, p, r, tn, td, x1, x2 }
    }
  }
  const [A, B] = [one(), one()]
  const left = (c: typeof A) => `${c.p < 0 ? '-' : ''}${fr(Math.abs(c.p), lin(-c.a))} ${c.r < 0 ? '-' : '+'} ${fr(Math.abs(c.r), lin(c.b))}`
  const sol = (c: typeof A) => {
    const P: P = [c.tn, c.tn * (c.b - c.a) - c.td * (c.p + c.r), -c.tn * c.a * c.b - c.td * (c.p * c.b - c.r * c.a)]
    const g = gcd(gcd(P[0], P[1]), P[2]) * (P[0] < 0 ? -1 : 1)
    return `$x \\notin ${set([c.a, -c.b])}$. După aducerea la același numitor: $${eq(P.map((v) => v / g))}$, deci $S = ${set([c.x1, c.x2])}$.`
  }
  return {
    text: lines('Rezolvați ecuațiile:', ...items([A, B].map((c, i) => `$${left(c)} = ${q(c.tn, c.td)}$${i ? '.' : ';'}`))),
    solution: lines('Punem condițiile de existență și aducem la același numitor.', ...items([sol(A), sol(B)])),
    verify: () => [A, B].every((c) => sameSet(grid((x) => c.p / (x - c.a) + c.r / (x + c.b) - c.tn / c.td), [c.x1, c.x2])),
    noFig: true,
  }
}

/** p. 17, ex. 28 e, 29 f */
export function cmProportion(rng: Rng): Made {
  for (;;) {
    const d = int(rng, 1, 3), k = int(rng, 1, 3), a = d + k, c = nonZero(rng, -6, 6), f = nonZero(rng, -6, 6), r = int(rng, -7, 7), s = int(rng, -7, 7)
    if (c === f || r === s || [r, s].some((x) => x === -c || x === -f)) continue
    const u = -k * (r + s) - a * f + d * c, top = k * r * s - u * f
    if (top % (f - c) !== 0) continue
    const e = top / (f - c), b = e + u
    // the second proportion has no real solution
    const g = int(rng, 1, 4), h = nonZero(rng, -7, 7), i = nonZero(rng, -7, 7), j = nonZero(rng, -5, 5), m = nonZero(rng, -5, 5)
    if (j === m) continue
    const P2: P = [g - 1, g * m + h - j - i, h * m - i * j]
    const D2 = P2[1] ** 2 - 4 * P2[0] * P2[2]
    if (g === 1 || D2 >= 0 || h === g * j || i === m || b === a * c || e === d * f || Math.abs(b) > 60 || Math.abs(e) > 60) continue
    return {
      text: lines('Rezolvați în mulțimea numerelor reale ecuațiile:', ...items([
        `$${fr(X([a, b]), lin(c))} = ${fr(X([d, e]), lin(f))}$;`,
        `$${fr(X([g, h]), lin(j))} = ${fr(X([1, i]), lin(m))}$.`,
      ])),
      solution: lines('Aplicăm proprietatea fundamentală a proporțiilor.', ...items([
        `$x \\notin ${set([-c, -f])}$: $(${X([a, b])})(${lin(f)}) = (${X([d, e])})(${lin(c)}) \\Leftrightarrow ${eq([1, -r - s, r * s])}$, deci $S = ${set([r, s])}$.`,
        `$x \\notin ${set([-j, -m])}$: $${eq(P2)}$, $\\Delta = ${D2} < 0$, deci $S = \\varnothing$.`,
      ])),
      verify: () => sameSet(grid((x) => (a * x + b) / (x + c) - (d * x + e) / (x + f)), [r, s]) && grid((x) => (g * x + h) / (x + j) - (x + i) / (x + m)).length === 0,
      noFig: true,
    }
  }
}

/** p. 17, ex. 28 g */
export function cmMixedDenA(rng: Rng): Made {
  for (;;) {
    const a = nonZero(rng, -9, 9), k = nonZero(rng, -9, 12), D = a * a - 4 * (k - a)
    if (k === a || D <= 0) continue
    const sol = solve(1, a, k - a)
    if (sol.vals.some((x) => near(x, 0) || near(x, -a))) continue
    return {
      text: `Rezolvați în $${R}$ ecuația $${k < 0 ? '-' : ''}${fr(Math.abs(k), `x(${lin(a)})`)} + ${fr(1, lin(a))} = ${fr(1, 'x')} - 1$.`,
      solution: lines(`Condiții: $x \\notin ${set([0, -a])}$. Înmulțim cu $x(${lin(a)})$:`, show(`${k} + x = (${lin(a)}) - x(${lin(a)}) \\Leftrightarrow ${eq([1, a, k - a])}`), show(`\\Delta = ${D} \\Rightarrow S = ${sol.tex}`)),
      verify: () => sol.vals.length === 2 && sol.vals.every((x) => near(k / (x * (x + a)) + 1 / (x + a), 1 / x - 1)),
      noFig: true,
    }
  }
}

/** p. 17, ex. 28 h */
export function cmMixedDenB(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 1, 7), b = int(rng, 1, 7), n = int(rng, 1, 5), p = int(rng, 1, 3), r = int(rng, -6, 6), s = int(rng, -6, 6)
    const qq = -p * (r + s) + p * b - n, m = n * a - qq * b - p * r * s
    if (r === s || m === 0 || qq === 0 || [r, s].some((x) => x === -a || x === b) || Math.abs(m) > 60 || Math.abs(qq) > 20) continue
    // the fraction on the right must not reduce
    if (p * -a + qq === 0) continue
    return {
      text: `Rezolvați în $${R}$ ecuația $${m < 0 ? '-' : ''}${fr(Math.abs(m), X([1, a - b, -a * b]))} - ${fr(n, lin(-b))} = ${fr(X([p, qq]), lin(a))}$.`,
      solution: lines(`$${X([1, a - b, -a * b])} = (${lin(a)})(${lin(-b)})$, deci $x \\notin ${set([-a, b])}$. Înmulțim cu numitorul comun:`, show(`${m} - ${cf(n)}(${lin(a)}) = (${X([p, qq])})(${lin(-b)}) \\Leftrightarrow ${eq([1, -r - s, r * s])}`), show(`S = ${set([r, s])}`)),
      verify: () => sameSet(grid((x) => m / (x * x + (a - b) * x - a * b) - n / (x - b) - (p * x + qq) / (x + a)), [r, s]),
      noFig: true,
    }
  }
}

/** p. 17, ex. 29 a–c */
export function cmSquaresZero(rng: Rng): Made {
  for (;;) {
    const k = int(rng, 2, 7), a = nonZero(rng, -9, 9), j = int(rng, 2, 4), c = int(rng, 2, 6), e = nonZero(rng, -9, 9), f = int(rng, 2, 6), g = nonZero(rng, -9, 9)
    if (gcd(k, a) > 1 || gcd(c, e) > 1 || gcd(f, g) > 1 || e * f === g * c) continue
    const r = a / k
    return {
      text: lines('Rezolvați în mulțimea numerelor reale ecuațiile:', ...items([
        `$(${X([k, -a])})^2 + (${j * a} - ${j * k}x)^2 = 0$;`,
        `$(${X([k, -a])})^2 + \\left(${q(a, k)} - x\\right)^2 = 0$;`,
        `$(${X([c, -e])})^2 + (${X([f, -g])})^2 = 0$.`,
      ])),
      solution: lines('O sumă de pătrate este 0 doar dacă fiecare termen este 0.', ...items([
        `Ambele paranteze se anulează pentru $x = ${q(a, k)}$, deci $S = ${setOf([q(a, k)])}$.`,
        `Ambele paranteze se anulează pentru $x = ${q(a, k)}$, deci $S = ${setOf([q(a, k)])}$.`,
        `Prima paranteză cere $x = ${q(e, c)}$, a doua $x = ${q(g, f)}$; valorile sunt diferite, deci $S = \\varnothing$.`,
      ])),
      verify: () => sameSet(grid((x) => (k * x - a) ** 2 + (j * a - j * k * x) ** 2).filter((x) => near(x, r)), grid((x) => k * x - a)) && near((k * r - a) ** 2 + (a / k - r) ** 2, 0) && !near(e / c, g / f) && (c * (g / f) - e) ** 2 > 0,
      noFig: true,
    }
  }
}

/** p. 17, ex. 29 d–e, 30 a */
export function cmConsecutive(rng: Rng): Made {
  for (;;) {
    const r = int(rng, 2, 15), k = int(rng, 1, 3), m = int(rng, 1, 9), u = int(rng, -5, 6), v = int(rng, -5, 6)
    const h = 3 + u + v, c = 5 - h * h - 2 * u * v
    if (u >= v || h === 0 || c === 0 || Math.abs(c) > 60) continue
    const N = r * r + (r + k) ** 2
    return {
      text: lines('Rezolvați în mulțimea numerelor reale ecuațiile:', ...items([
        `$x^2 + (x + ${k})^2 = ${N}$;`,
        `$x^2 + (x + ${m})^2 = (x + ${2 * m})^2$;`,
        `$x^2 + (x + 1)^2 + (x + 2)^2 = (${lin(h)})^2${sgn(c)}$.`,
      ])),
      solution: lines('Desfacem parantezele și aducem la forma $ax^2 + bx + c = 0$.', ...items([
        `$${eq([1, k, (k * k - N) / 2])}$, deci $S = ${set([r, -r - k])}$.`,
        `$${eq([1, -2 * m, -3 * m * m])}$, deci $S = ${set([-m, 3 * m])}$.`,
        `$${eq([1, -u - v, u * v])}$, deci $S = ${set([u, v])}$.`,
      ])),
      verify: () => sameSet(grid((x) => x * x + (x + k) ** 2 - N), [r, -r - k]) && sameSet(grid((x) => x * x + (x + m) ** 2 - (x + 2 * m) ** 2), [-m, 3 * m]) && sameSet(grid((x) => x * x + (x + 1) ** 2 + (x + 2) ** 2 - (x + h) ** 2 - c), [u, v]),
      noFig: true,
    }
  }
}

/** p. 17, ex. 30 b, h */
export function cmExcludedRoot(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 1, 6), b = nonZero(rng, -6, 6), r = int(rng, -7, 8), c = b + a - 2 * r, d = a * (2 * r - b)
    const t = int(rng, -6, 7), n = int(rng, 1, 9), k = 3 - t, m = n - 1 + t
    if (d === 0 || c === a || c === 0 || r === -a || r === -c || r === 0 || t === 0 || t === -1 || k <= 0 || m <= 0) continue
    return {
      text: lines('Rezolvați în $' + R + '$ ecuațiile:', ...items([
        `$${fr('x', lin(a))} + ${fr(lin(-b), lin(c))} = ${fr(d, `(${lin(a)})(${lin(c)})`)}$;`,
        `$${fr(1, 'x')} - ${fr(k, 'x + 1')} + ${fr(m, 'x^2 + x')} = ${fr(`x(x - 1) + ${n}`, 'x^2 + x')}$.`,
      ])),
      solution: lines(...items([
        `$x \\notin ${set([-a, -c])}$: $x(${lin(c)}) + (${lin(-b)})(${lin(a)}) = ${d} \\Leftrightarrow ${eq([2, c + a - b, -a * b - d])}$. Soluțiile sunt $${set([r, -a])}$, dar $${-a}$ nu respectă condițiile, deci $S = ${set([r])}$.`,
        `$x \\notin ${set([0, -1])}$: $x + 1 - ${cf(k)}x + ${m} = x(x - 1) + ${n} \\Leftrightarrow ${eq([1, k - 2, n - m - 1])}$. Soluțiile sunt $${set([t, -1])}$, dar $-1$ nu convine, deci $S = ${set([t])}$.`,
      ])),
      verify: () => sameSet(grid((x) => x / (x + a) + (x - b) / (x + c) - d / ((x + a) * (x + c))), [r]) && sameSet(grid((x) => 1 / x - k / (x + 1) + m / (x * x + x) - (x * (x - 1) + n) / (x * x + x)), [t]),
      noFig: true,
    }
  }
}

/** p. 17, ex. 30 c–d */
export function cmConjugateQuad(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 1, 7), k = int(rng, 1, 3), b = nonZero(rng, -6, 6), r = int(rng, -6, 7)
    const dropped = rng() < 0.4
    const s = dropped ? pick(rng, [a, -a]) : int(rng, -6, 7)
    const m = a - a * k + b + (1 + k) * (r + s), n = -a * b - (1 + k) * r * s
    if (r === s || r === a || r === -a || (!dropped && (s === a || s === -a)) || m === 0 || n === 0 || Math.abs(m) > 40 || Math.abs(n) > 80) continue
    const sols = dropped ? [r] : [r, s]
    return {
      text: `Rezolvați în $${R}$ ecuația $${fr('x', lin(-a))} + ${fr(X([k, b]), lin(a))} = ${fr(X([m, n]), `x^2 - ${a * a}`)}$.`,
      solution: lines(`Condiții: $x \\ne \\pm ${a}$. Numitorul comun este $x^2 - ${a * a}$:`, show(`x(x + ${a}) + (${X([k, b])})(x - ${a}) = ${X([m, n])} \\Leftrightarrow ${eq([1, -r - s, r * s])}`), dropped ? `Soluțiile sunt $${set([r, s])}$, dar $${s}$ nu respectă condițiile, deci $S = ${set([r])}$.` : `$S = ${set(sols)}$, ambele valori respectă condițiile.`),
      verify: () => sameSet(grid((x) => x / (x - a) + (k * x + b) / (x + a) - (m * x + n) / (x * x - a * a)), sols),
      noFig: true,
    }
  }
}

/** p. 17, ex. 30 e–f */
export function cmConjugateLinear(rng: Rng): Made {
  for (;;) {
    const k = int(rng, 2, 5), a = int(rng, 1, 9), drop = rng() < 0.5, b = int(rng, 1, 7), m = nonZero(rng, -12, 12)
    const c = drop ? pick(rng, [2 * a, -2 * a]) : nonZero(rng, -20, 20)
    if (gcd(k, a) > 1 || (!drop && Math.abs(c) === 2 * a) || Math.abs(m) === 2 || !nice(c / (2 * k)) || !nice((2 * b) / m)) continue
    const x1 = c / (2 * k), x2 = (2 * b) / m
    const empty = near(Math.abs(x1), a / k)
    return {
      text: lines('Rezolvați în $' + R + '$ ecuațiile:', ...items([
        `$${fr(1, `${k}x - ${a}`)} + ${fr(1, `${k}x + ${a}`)} = ${c < 0 ? '-' : ''}${fr(Math.abs(c), `${k * k}x^2 - ${a * a}`)}$;`,
        `$${fr(1, `${b} - x`)} + ${fr(1, `${b} + x`)} = ${m < 0 ? '-' : ''}${fr(`${Math.abs(m) === 1 ? '' : Math.abs(m)}x`, `${b * b} - x^2`)}$.`,
      ])),
      solution: lines(...items([
        `$x \\ne \\pm ${q(a, k)}$. Numitorul comun este $${k * k}x^2 - ${a * a}$: $${2 * k}x = ${c} \\Rightarrow x = ${q(c, 2 * k)}$. ${empty ? 'Valoarea nu respectă condițiile, deci $S = \\varnothing$.' : `Deci $S = ${setOf([q(c, 2 * k)])}$.`}`,
        `$x \\ne \\pm ${b}$. Numitorul comun este $${b * b} - x^2$: $${2 * b} = ${cf(m)}x \\Rightarrow x = ${q(2 * b, m)}$, deci $S = ${setOf([q(2 * b, m)])}$.`,
      ])),
      verify: () => sameSet(grid((x) => 1 / (k * x - a) + 1 / (k * x + a) - c / (k * k * x * x - a * a)), empty ? [] : [x1]) && sameSet(grid((x) => 1 / (b - x) + 1 / (b + x) - (m * x) / (b * b - x * x)), [x2]),
      noFig: true,
    }
  }
}

/** p. 17, ex. 30 g */
export function cmNoSolution(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 2, 9), b = int(rng, 2, 9), drop = rng() < 0.6, c = drop ? a : int(rng, -6, 12), x = a + b - c
    if (a === b || c === 0 || (!drop && [a, -a, b, -b].includes(x))) continue
    const sols = drop ? [] : [x]
    return {
      text: `Rezolvați în $${R}$ ecuația $${fr(lin(a), `x^2 - ${a * a}`)} - ${fr(lin(-b), `x^2 - ${b * b}`)} = ${fr(lin(c), `(x - ${a})(x + ${b})`)}$.`,
      solution: lines(`Condiții: $x \\ne \\pm ${a}$, $x \\ne \\pm ${b}$. Simplificăm fracțiile din stânga:`, show(`${fr(1, `x - ${a}`)} - ${fr(1, `x + ${b}`)} = ${fr(a + b, `(x - ${a})(x + ${b})`)}`), `Rezultă $${lin(c)} = ${a + b}$, deci $x = ${x}$. ${drop ? 'Valoarea nu respectă condițiile, deci $S = \\varnothing$.' : `Deci $S = ${set([x])}$.`}`),
      verify: () => sameSet(grid((t) => (t + a) / (t * t - a * a) - (t - b) / (t * t - b * b) - (t + c) / ((t - a) * (t + b))), sols),
      noFig: true,
    }
  }
}

/** p. 18, ex. 31 */
export function cmLongSquares(rng: Rng): Made {
  const n = 10 * int(rng, 5, 200), k = int(rng, 1, 3), r = rng() < 0.5 ? 0 : nonZero(rng, -3, 3)
  const extra = -2 * k * n * (n + 1) * r
  const term = (s: string, i: number) => `(x ${s} ${k * i})^2`
  const side = (s: string) => `${term(s, 1)} + ${term(s, 2)} + \\ldots + ${term(s, n)}`
  return {
    text: lines('Rezolvați ecuația:', show(`${side('-')} = ${side('+')}${sgn(extra)}`)),
    solution: lines('Grupăm termenii de același rang: $(x - t)^2 - (x + t)^2 = -4tx$. Suma celor $t$ este $' + `${cf(k)}${k === 1 ? '' : '\\cdot '}(1 + 2 + \\ldots + ${n}) = ${(k * n * (n + 1)) / 2}` + '$, deci ecuația devine:', show(`-${2 * k * n * (n + 1)}x = ${extra} \\Rightarrow x = ${r}`)),
    verify: () => {
      let s = 0
      for (let i = 1; i <= n; i++) s += (r - k * i) ** 2 - (r + k * i) ** 2
      return s === extra
    },
    noFig: true,
  }
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm28-quadratic', label: '', topic: 'Algebră', joins: 'viii-quadratic',
    forms: {
      1: [cmCoefficients, cmTruthValues, cmDiscTable, cmIncomplete, cmFactorMethod, cmCompleteSquare, cmIrrationalRoots, cmEquality, cmStandardBrackets, cmStandardFrac, cmRootGivesM, cmRootTwoM, cmSingle, cmDistinct, cmNoReal],
      2: [cmSquareMinus, cmPlusInverse, cmDiffProduct, cmInverseSum, cmSumSquaresNumbers, cmMeans, cmFamily, cmStands, cmReunion, cmRectangle, cmFlag, cmLegsRelation, cmSidesLinear, cmCircumcircle, cmFence, cmFigParallel, cmFigCross, cmFigAltitude, cmFigSemicircle, cmRatioLinear, cmSquareDen, cmSumFractions, cmProportion, cmMixedDenA, cmMixedDenB, cmSquaresZero, cmConsecutive, cmExcludedRoot, cmConjugateQuad, cmConjugateLinear, cmNoSolution, cmLongSquares],
      3: [],
    },
  },
]
