// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), geometry of part I, unit 2 "Paralelism", photographed by
// the user on 28 November 2026 (`clasa6\Mate2000+ Consolidare (Paralela 45)\Partea I\Geometrie\2 Paralelism`): lessons 2.1
// "Drepte paralele, axioma paralelelor" (pp. 149–151), 2.2 "Criterii de paralelism. Unghiuri formate de două drepte
// paralele cu o secantă" (pp. 155–157), 2.3 "Aplicații practice în poligoane și corpuri geometrice" (pp. 160–161),
// the tests (pp. 162–164) and the self-assessment test (pp. 165–166). No stars: the levels go by content. Every form
// joins `vi-lines-circle` (generators.ts, through PUISOR). Pages 152–154 and 158–159 were not photographed.
// Skipped: constructions, definitions, naming parallels in drawn polygons and solids (2.3/2, 6–10), the proofs
// (2.1/15–17, 19–20; 2.2/4, 12, 15, 20–21) and the multi-line figures 2.2/7, 9–11 (fig. 8, 10, 11, 12).
import type { Made } from './generators'
import { plane, type Fig, type Pt } from '../models/figure'
import { int, pick, shuffle, gcd, type Rng } from './tex'
import type { GradeKind } from './grade6book1'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const show = (tex: string) => `$$${tex}$$`
const L = 'abcdefgh'
const deg = (n: number) => `${Number.isInteger(n) ? n : `${Math.floor(n)}{,}5`}^\\circ`
const ang = (s: string | number) => `\\angle ${s}`
/** A measure in minutes written as degrees and minutes: 49°16'. */
const dm = (min: number) => {
  const [d, m] = [Math.floor(min / 60), min % 60]
  return m ? `${d}^\\circ ${m}'` : `${d}^\\circ`
}
/** px + q, as in the book: 3x + 15, 2x − 10. */
const lin = (p: number, q: number, v = 'x') => {
  const px = p === 1 ? v : `${p}${v}`
  return q === 0 ? px : `${px} ${q > 0 ? '+' : '-'} ${Math.abs(q)}`
}
const linPlain = (p: number, q: number, v = 'x') => (q === 0 ? (p === 1 ? v : `${p}${v}`) : lin(p, q, v)).replace(/\\/g, '')

// ---------- two lines a, b cut by a secant c, the angles numbered as in the book (fig. 5–7, p. 155) ----------
// at a: 2 up left, 1 up right, 3 down left, 4 down right; at b: 6, 5, 7, 8 the same way.
// With the secant at θ from the lines, 1, 3, 5, 7 measure θ and 2, 4, 6, 8 measure 180° − θ.
type N8 = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
const ALL: N8[] = [1, 2, 3, 4, 5, 6, 7, 8]
const measure = (theta: number, k: number) => (k % 2 ? theta : 180 - theta)
const onA = (k: number) => k <= 4
const inner = (k: number) => k >= 3 && k <= 6
const left = (k: number) => [2, 3, 6, 7].includes(k)
const OPP: Record<number, N8> = { 1: 3, 3: 1, 2: 4, 4: 2, 5: 7, 7: 5, 6: 8, 8: 6 }
/** The name of the pair, or null when the two angles have none. */
function relation(i: number, j: number): string | null {
  if (onA(i) === onA(j)) return null
  const same = left(i) === left(j)
  if (inner(i) && inner(j)) return same ? 'interne de aceeași parte a secantei' : 'alterne interne'
  if (!inner(i) && !inner(j)) return same ? 'externe de aceeași parte a secantei' : 'alterne externe'
  return same ? 'corespondente' : null
}
const congruentPair = (i: number, j: number) => i % 2 === j % 2
const NAMED: [N8, N8][] = ALL.flatMap((i) => ALL.filter((j) => j > i && relation(i, j)).map((j) => [i, j] as [N8, N8]))
/** Why ∠i and ∠j are congruent or supplementary, for any two of the eight angles. */
function reason(i: number, j: number): string {
  const r = relation(i, j)
  const what = congruentPair(i, j) ? 'congruente' : 'suplementare'
  if (r) return `$${ang(i)}$ și $${ang(j)}$ sunt ${r}, deci ${what}`
  if (onA(i) === onA(j)) return OPP[i] === j ? `$${ang(i)}$ și $${ang(j)}$ sunt opuse la vârf` : `$${ang(i)}$ și $${ang(j)}$ sunt adiacente suplementare`
  return `$${ang(i)}$ e opus la vârf cu $${ang(OPP[i])}$, iar $${ang(OPP[i])}$ și $${ang(j)}$ sunt ${relation(OPP[i], j)}, deci $${ang(i)}$ și $${ang(j)}$ sunt ${what}`
}

/** The figure: a and b across, the secant c at θ, a label (a number or an expression) at some of the eight angles. */
function secantFig(measured: number, labels: Partial<Record<number, string>>, names = ['a', 'b', 'c']): Fig {
  // drawn between 40° and 140°, so that the secant stays in the picture
  const theta = Math.min(130, Math.max(50, measured))
  const rad = (d: number) => (d * Math.PI) / 180
  const [ya, yb, cx] = [62, 142, 140]
  const dx = (y: number) => cx + ((102 - y) * Math.cos(rad(theta))) / Math.sin(rad(theta))
  const A: Pt = [dx(ya), ya], B: Pt = [dx(yb), yb]
  const T: Pt = [dx(8), 8], U: Pt = [dx(196), 196]
  const bis: Record<string, number> = { TR: theta / 2, TL: (theta + 180) / 2, BL: 180 + theta / 2, BR: 270 + theta / 2 }
  const posOf = (k: number) => (['TR', 'TL', 'BL', 'BR'] as const)[[1, 2, 3, 4].indexOf(((k - 1) % 4) + 1)]
  const t: NonNullable<Fig['t']> = Object.entries(labels).map(([k, s]) => {
    const at = onA(+k) ? A : B
    const long = s!.length > 2
    if (long) {
      // an expression: just above (or below) the line, beside the secant, written away from it
      const pos = posOf(+k), y = at[1] + (pos[0] === 'T' ? -7 : 15)
      const right = pos[1] === 'R'
      return { at: [dx(y) + (right ? 7 : -7), y] as Pt, s: s!, size: 11, anchor: right ? 'start' as const : 'end' as const }
    }
    const phi = rad(bis[posOf(+k)])
    // far enough from both sides of the angle: the narrower the angle, the farther out
    const half = (+k % 2 ? theta : 180 - theta) / 2
    const r = Math.min(long ? 44 : 26, (long ? 16 : 9) / Math.sin(rad(half)))
    const [x, y] = [at[0] + r * Math.cos(phi), at[1] - r * Math.sin(phi)]
    return { at: [x, y + 4] as Pt, s: s!, size: long ? 11 : 12, anchor: 'middle' as const }
  })
  t.push({ at: [272, ya - 5], s: names[0], italic: true, size: 13 }, { at: [272, yb - 5], s: names[1], italic: true, size: 13 })
  t.push({ at: [T[0] + (theta < 90 ? 8 : -14), T[1] + 12], s: names[2], italic: true, size: 13 })
  const p: Record<string, Pt> = { A1: [10, ya], A2: [280, ya], B1: [10, yb], B2: [280, yb], C1: T, C2: U }
  return { w: 290, h: 204, p, s: 'A1-A2 B1-B2 C1-C2', t, l: Object.fromEntries(Object.keys(p).map((n) => [n, ''])) }
}
const numbers = (): Partial<Record<number, string>> => Object.fromEntries(ALL.map((k) => [k, String(k)]))
const theta0 = (rng: Rng) => {
  let t: number
  do t = int(rng, 8, 31) * 5; while (t === 90)
  return t
}

// ================= 2.1 Drepte paralele =================

/** Parallel by transitivity, and a line that cuts one of the parallels (p. 150, ex. 9, 15; Testul 1, I). */
export function parRelations(rng: Rng): Made {
  const n = int(rng, 4, 5)
  const order = shuffle(rng, Array.from({ length: n }, (_, i) => i + 1))
  const facts = shuffle(rng, order.slice(1).map((v, i) => (rng() < 0.5 ? [order[i], v] : [v, order[i]])))
  const d = (i: number) => `d_${i}`
  const [x, y] = [order[0], order[n - 1]]
  const k = pick(rng, order.slice(1, -1)), m = pick(rng, order.filter((v) => v !== k))
  return {
    text: `Dreptele distincte ${order.map((i) => `$${d(i)}$`).join(', ')} sunt coplanare și $${facts.map(([u, v]) => `${d(u)} \\parallel ${d(v)}`).join('$, $')}$. a) Ce poziție au dreptele $${d(x)}$ și $${d(y)}$? b) O dreaptă $e$ intersectează dreapta $${d(k)}$. Ce poziție au dreptele $e$ și $${d(m)}$?`,
    solution: lines(
      `a) Relația de paralelism este tranzitivă: $${order.map(d).join(' \\parallel ')}$, deci $${d(x)} \\parallel ${d(y)}$.`,
      `b) Toate dreptele sunt paralele între ele. Dacă $e$ nu ar intersecta dreapta $${d(m)}$, atunci $e \\parallel ${d(m)}$ și $${d(m)} \\parallel ${d(k)}$, deci $e \\parallel ${d(k)}$, fals. Așadar $e$ și $${d(m)}$ sunt concurente (prin punctul comun al lui $e$ cu $${d(k)}$ nu pot trece două paralele la $${d(m)}$).`,
    ),
    verify: () => facts.length === n - 1 && k !== m,
  }
}

// ================= 2.2 Unghiuri formate de două drepte paralele cu o secantă =================

/** One of the eight angles given, the other seven (p. 155, ex. 6; p. 157, ex. 17). */
export function parEightAngles(rng: Rng): Made {
  const k = pick(rng, ALL)
  const minutes = rng() < 0.4
  const th = minutes ? int(rng, 20, 160) * 60 + int(rng, 1, 59) : theta0(rng) * 60
  const v = (j: number) => dm(j % 2 === k % 2 ? th : 10800 - th)
  const theta = Math.round(th / 60) === 90 ? 80 : Math.round(th / 60)
  const odd = k % 2 ? [1, 3, 5, 7] : [2, 4, 6, 8], even = k % 2 ? [2, 4, 6, 8] : [1, 3, 5, 7]
  return {
    text: `Dreptele paralele $a$ și $b$ sunt intersectate de secanta $c$, iar unghiurile formate sunt numerotate ca în figura alăturată. Știind că $${ang(k)} = ${v(k)}$, calculați măsurile celorlalte șapte unghiuri.`,
    solution: lines(
      `Unghiurile ${odd.map((j) => `$${ang(j)}$`).join(', ')} sunt congruente (opuse la vârf, alterne interne, alterne externe, corespondente): fiecare are $${v(k)}$.`,
      `Unghiurile ${even.map((j) => `$${ang(j)}$`).join(', ')} sunt suplementele lor: $180^\\circ - ${v(k)} = ${v(even[0])}$.`,
    ),
    fig: secantFig(k % 2 ? theta : 180 - theta, numbers()),
    verify: () => th > 0 && th < 10800 && measure(theta, 1) + measure(theta, 2) === 180,
  }
}

/** Name four pairs of the eight angles, then the second angle of each pair from one measure (p. 155, ex. 3; Testul 1, III; Testul 3, I). */
export function parPairNames(rng: Rng): Made {
  const pairs = shuffle(rng, NAMED).slice(0, 4).map((p) => shuffle(rng, p))
  const theta = theta0(rng)
  const k = pick(rng, ALL)
  const given = measure(theta, k)
  return {
    text: `Dreptele paralele $a$ și $b$ sunt intersectate de secanta $c$, iar unghiurile formate sunt numerotate ca în figură. a) Cum se numesc perechile de unghiuri ${pairs.map(([i, j]) => `$${ang(i)}$ și $${ang(j)}$`).join('; ')}? b) Știind că $${ang(k)} = ${deg(given)}$, aflați măsurile unghiurilor ${[...new Set(pairs.flat())].filter((j) => j !== k).map((j) => `$${ang(j)}$`).join(', ')}.`,
    solution: lines(
      `a) ${pairs.map(([i, j]) => `$${ang(i)}$ și $${ang(j)}$: ${relation(i, j)}`).join('; ')}.`,
      `b) Unghiurile ${[1, 3, 5, 7].map((j) => `$${ang(j)}$`).join(', ')} sunt congruente între ele, iar ${[2, 4, 6, 8].map((j) => `$${ang(j)}$`).join(', ')} sunt suplementele lor. Deci ${[...new Set(pairs.flat())].filter((j) => j !== k).map((j) => `$${ang(j)} = ${deg(measure(theta, j))}$`).join(', ')}.`,
    ),
    fig: secantFig(theta, numbers()),
    verify: () => pairs.every(([i, j]) => relation(i, j) !== null) && measure(theta, k) === given,
  }
}

/** Two angles of a pair given: are a and b parallel? (p. 155, ex. 5; p. 156, ex. 16). */
export function parIsParallel(rng: Rng): Made {
  const items = shuffle(rng, NAMED).slice(0, 4).map(([i, j]) => {
    const u = int(rng, 25, 155)
    const yes = rng() < 0.5
    const exact = congruentPair(i, j) ? u : 180 - u
    let w = exact
    if (!yes) w = congruentPair(i, j) && u !== 90 && rng() < 0.5 ? 180 - u : exact + pick(rng, [-3, -2, -1, 1, 2, 4])
    if (w === exact) w = exact + 1
    return { i, j, u, w: yes ? exact : w, yes }
  })
  return {
    text: `Dreptele $a$ și $b$ sunt intersectate de secanta $c$, iar unghiurile formate sunt numerotate ca în figură. Stabiliți, în fiecare caz, dacă dreptele $a$ și $b$ sunt paralele: ${items.map((it, n) => `${L[n]}) $${ang(it.i)} = ${deg(it.u)}$ și $${ang(it.j)} = ${deg(it.w)}$`).join('; ')}.`,
    solution: lines(...items.map((it, n) => {
      const r = relation(it.i, it.j)!
      const rule = congruentPair(it.i, it.j) ? `Unghiurile ${r} sunt congruente doar dacă $a \\parallel b$` : `Unghiurile ${r} sunt suplementare doar dacă $a \\parallel b$`
      const calc = congruentPair(it.i, it.j) ? `$${deg(it.u)} ${it.u === it.w ? '=' : '\\ne'} ${deg(it.w)}$` : `$${deg(it.u)} + ${deg(it.w)} = ${deg(it.u + it.w)}$`
      return `${L[n]}) $${ang(it.i)}$ și $${ang(it.j)}$ sunt ${r}. ${rule}: ${calc}, deci ${it.yes ? '$a \\parallel b$' : 'dreptele nu sunt paralele ($a \\cap b \\ne \\varnothing$)'}.`
    })),
    fig: secantFig(70, numbers()),
    verify: () => items.every((it) => it.yes === (congruentPair(it.i, it.j) ? it.u === it.w : it.u + it.w === 180)),
  }
}

/** Two angles of a pair written with x (p. 156, ex. 8; p. 157, ex. 19; Testele 1–3, II.1–2). */
export function parExprPair(rng: Rng): Made {
  if (rng() < 0.3) {
    for (;;) {
      const p = int(rng, 1, 4), q = int(rng, p + 1, 6), r = int(rng, 2, 15) * 5
      const x = (180 - r) / (p + q)
      if (!Number.isInteger(x) || p * x < 15 || q * x + r > 165) continue
      return {
        text: `Două dintre unghiurile formate de două drepte paralele cu o secantă $c$ au măsurile de $${p === 1 ? '' : p}x^\\circ$ și $(${lin(q, r)})^\\circ$. Determinați măsurile unghiurilor formate de dreptele paralele cu secanta $c$.`,
        solution: lines(
          'Oricare două dintre cele opt unghiuri sunt fie congruente, fie suplementare.',
          `Dacă ar fi congruente: $${p === 1 ? '' : p}x = ${lin(q, r)}$, deci $${q - p === 1 ? '' : q - p}x = -${r}$, imposibil. Deci sunt suplementare:`,
          show(`${p === 1 ? '' : p}x + ${lin(q, r)} = 180 \\Rightarrow ${p + q}x = ${180 - r} \\Rightarrow x = ${x}`),
          `Unghiurile au $${deg(p * x)}$ (patru dintre ele) și $${deg(q * x + r)}$ (celelalte patru).`,
        ),
        verify: () => p * x + q * x + r === 180,
      }
    }
  }
  for (;;) {
    const [i, j] = pick(rng, NAMED)
    const eq = congruentPair(i, j)
    const x = int(rng, 3, 30)
    const m1 = int(rng, 20, 160), m2 = eq ? m1 : 180 - m1
    const [p1, p2] = shuffle(rng, [1, 2, 3, 4, 5, 6, 7]).slice(0, 2)
    const [q1, q2] = [m1 - p1 * x, m2 - p2 * x]
    if (q1 === 0 || q2 === 0 || Math.abs(q1) > 60 || Math.abs(q2) > 60 || m1 === 90) continue
    const a = eq ? p1 - p2 : p1 + p2, b = eq ? q2 - q1 : 180 - q1 - q2
    if (a <= 0) continue
    const r = relation(i, j)!
    return {
      text: `Două drepte paralele formează cu o secantă o pereche de unghiuri ${r} cu măsurile de $(${lin(p1, q1)})^\\circ$ și $(${lin(p2, q2)})^\\circ$. Aflați valoarea lui $x$ și măsurile celor două unghiuri.`,
      solution: lines(
        `Unghiurile ${r} formate de două drepte paralele cu o secantă sunt ${eq ? 'congruente' : 'suplementare'}:`,
        show(eq ? `${lin(p1, q1)} = ${lin(p2, q2)} \\Rightarrow ${a === 1 ? '' : a}x = ${b} \\Rightarrow x = ${x}` : `${lin(p1, q1)} + ${lin(p2, q2)} = 180 \\Rightarrow ${a}x = ${b} \\Rightarrow x = ${x}`),
        `Unghiurile au $${deg(m1)}$ și $${deg(m2)}$.`,
      ),
      verify: () => a * x === b && p1 * x + q1 === m1 && p2 * x + q2 === m2,
    }
  }
}

/** Interior (or exterior) angles on the same side, one a fraction of the other (Testul 1–2, II.4; autoevaluare, II.4). */
export function parRatio(rng: Rng): Made {
  if (rng() < 0.5) {
    for (;;) {
      const p = int(rng, 1, 7), q = int(rng, 2, 9)
      if (p === q || gcd(p, q) > 1 || (360 * q) % (p + q)) continue
      const A = (180 * q) / (p + q), B = 180 - A
      const ext = rng() < 0.3
      return {
        text: `Dreptele paralele $a$ și $b$ formează cu o secantă $d$ unghiurile ${ext ? 'externe' : 'interne'} de aceeași parte a secantei $A$ și $B$. Dacă $${ang('B')} = \\frac{${p}}{${q}} \\cdot ${ang('A')}$, aflați măsurile unghiurilor $A$ și $B$.`,
        solution: lines(
          `Unghiurile ${ext ? 'externe' : 'interne'} de aceeași parte a secantei sunt suplementare: $${ang('A')} + \\frac{${p}}{${q}} \\cdot ${ang('A')} = 180^\\circ$.`,
          show(`\\frac{${p + q}}{${q}} \\cdot ${ang('A')} = 180^\\circ \\Rightarrow ${ang('A')} = \\frac{180^\\circ \\cdot ${q}}{${p + q}} = ${deg(A)}, \\quad ${ang('B')} = 180^\\circ - ${deg(A)} = ${deg(B)}`),
        ),
        verify: () => Math.abs(B - (p / q) * A) < 1e-9 && Number.isInteger(2 * A),
      }
    }
  }
  for (;;) {
    const [i, j] = pick(rng, NAMED.filter(([u, v]) => !congruentPair(u, v)))
    const m = int(rng, 1, 5), n = int(rng, 1, 5)
    if (m === n || 180 % (m + n)) continue
    const k = 180 / (m + n)
    const theta = i % 2 ? m * k : n * k
    if (theta === 90) continue
    const o = pick(rng, ALL.filter((u) => u !== i && u !== j))
    return {
      text: `În figura alăturată, dreptele $a$ și $b$ sunt paralele. Dacă $${m === 1 ? '' : `\\frac{1}{${m}} \\cdot `}${ang(i)} = ${n === 1 ? '' : `\\frac{1}{${n}} \\cdot `}${ang(j)}$, atunci aflați măsura unghiului $${o}$.`,
      solution: lines(
        `${reason(i, j)}: $${ang(i)} + ${ang(j)} = 180^\\circ$. Notăm valoarea comună a rapoartelor cu $k$: $${ang(i)} = ${m === 1 ? '' : m}k$, $${ang(j)} = ${n === 1 ? '' : n}k$.`,
        show(`${m + n}k = 180^\\circ \\Rightarrow k = ${deg(k)}, \\quad ${ang(i)} = ${deg(m * k)}, \\quad ${ang(j)} = ${deg(n * k)}`),
        `${reason(o, i)}, deci $${ang(o)} = ${deg(measure(theta, o))}$.`,
      ),
      fig: secantFig(theta, numbers(), ['a', 'b', 'd']),
      verify: () => measure(theta, i) === m * k && measure(theta, j) === n * k,
    }
  }
}

/** One angle given, three others written with x, y, z (p. 157, ex. 18; Testele 1–3, II.3; autoevaluare, II.1–3). */
export function parThreeUnknowns(rng: Rng): Made {
  for (;;) {
    const theta = theta0(rng)
    const [k0, ...rest] = shuffle(rng, ALL).slice(0, 4)
    const vars = ['x', 'y', 'z']
    const exprs = rest.map((k, n) => {
      const m = measure(theta, k)
      if (n === 2 && rng() < 0.5) return { k, p: 1, q: 0, v: m, m }
      const p = int(rng, 2, 5)
      const v = int(rng, 5, Math.floor(m / p))
      return { k, p, q: m - p * v, v, m }
    })
    if (exprs.some((e) => Math.abs(e.q) > 60) || !rest.some((k) => onA(k) !== onA(k0))) continue
    const labels: Record<number, string> = { [k0]: `${measure(theta, k0)}°` }
    exprs.forEach((e, n) => { labels[e.k] = `${linPlain(e.p, e.q, vars[n])}°`.replace('°', e.q === 0 && e.p === 1 ? '' : '°') })
    return {
      text: `În figura alăturată, dreptele $a$ și $b$ sunt paralele, iar $c$ este o secantă. Unghiul marcat cu $${deg(measure(theta, k0))}$ și unghiurile marcate cu ${exprs.map((e, n) => `$${e.p === 1 && e.q === 0 ? vars[n] : `(${lin(e.p, e.q, vars[n])})^\\circ`}$`).join(', ')} sunt formate de paralele cu secanta. Analizând figura, determinați valorile lui $x$, $y$ și $z$.`,
      solution: lines(
        `Notăm unghiurile ca în figura obișnuită: la dreapta $a$, $${ang(2)}$ și $${ang(1)}$ deasupra, $${ang(3)}$ și $${ang(4)}$ dedesubt; la dreapta $b$, la fel, $${ang(6)}$, $${ang(5)}$, $${ang(7)}$, $${ang(8)}$. Unghiul dat este $${ang(k0)} = ${deg(measure(theta, k0))}$.`,
        ...exprs.map((e, n) => {
          if (e.p === 1 && e.q === 0) return `$${ang(e.k)}$: ${reason(e.k, k0)}, deci $${vars[n]} = ${e.m}$.`
          const how = congruentPair(e.k, k0) ?`$${lin(e.p, e.q, vars[n])} = ${measure(theta, k0)}$` : `$${lin(e.p, e.q, vars[n])} = 180 - ${measure(theta, k0)} = ${e.m}$`
          return `$${ang(e.k)}$: ${reason(e.k, k0)}. ${how}, deci $${vars[n]} = ${e.v}$.`
        }),
      ),
      fig: secantFig(theta, labels),
      verify: () => exprs.every((e) => e.p * e.v + e.q === measure(theta, e.k) && e.v > 0),
    }
  }
}

/** Two angles with respectively parallel sides (p. 156, ex. 12–13; p. 157, ex. 21). */
export function parSidesAngles(rng: Rng): Made {
  const k = pick(rng, [2, 3, 4, 5, 8, 9, 11])
  const d = int(rng, 2, 40) * 2
  const a = int(rng, 15, 85)
  return {
    text: `Unghiurile $AOB$ și $CMD$ au laturile respectiv paralele ($OA \\parallel MC$, $OB \\parallel MD$). Aflați măsurile celor două unghiuri, știind că: a) măsura unghiului $AOB$ este de ${k} ori mai mare decât măsura unghiului $CMD$; b) măsurile lor diferă cu $${deg(d)}$; c) ambele sunt ascuțite și $${ang('AOB')} = ${deg(a)}$.`,
    solution: lines(
      'Două unghiuri cu laturile respectiv paralele sunt congruente (dacă sunt amândouă ascuțite sau amândouă obtuze) sau suplementare (dacă unul e ascuțit și celălalt obtuz).',
      `a) Nu sunt congruente (unul e de ${k} ori mai mare), deci sunt suplementare: $${k}x + x = 180^\\circ$, $x = ${deg(180 / (k + 1))}$; $${ang('CMD')} = ${deg(180 / (k + 1))}$, $${ang('AOB')} = ${deg((180 * k) / (k + 1))}$.`,
      `b) Nu sunt congruente, deci sunt suplementare: $x + (x + ${d}^\\circ) = 180^\\circ$, deci unghiurile au $${deg((180 - d) / 2)}$ și $${deg((180 + d) / 2)}$.`,
      `c) Amândouă ascuțite, deci congruente: $${ang('CMD')} = ${deg(a)}$.`,
    ),
    verify: () => Number.isInteger((2 * 180) / (k + 1)) && d < 180,
  }
}

// ================= 2.3 Aplicații în triunghiuri; testele (IV) =================

/** A triangle from two of its angles in degrees, y up. */
function tri(b: number, c: number): Record<'A' | 'B' | 'C', Pt> {
  const r = (x: number) => (x * Math.PI) / 180
  const h = (Math.tan(r(b)) * Math.tan(r(c))) / (Math.tan(r(b)) + Math.tan(r(c)))
  return { B: [0, 0], C: [1, 0], A: [h / Math.tan(r(b)), h] }
}
const along = (P: Pt, Q: Pt, s: number): Pt => [P[0] + s * (Q[0] - P[0]), P[1] + s * (Q[1] - P[1])]

/** EF ∥ BC in a triangle: the angles at E and F, then the parallel through A (p. 160, ex. 3; Testul 3, IV.2). */
export function parTriangle(rng: Rng): Made {
  for (;;) {
    const b = int(rng, 7, 15) * 5, c = int(rng, 7, 15) * 5
    if (b === c || b + c > 140) continue
    const t = tri(b, c)
    const E = along(t.A, t.B, 0.45), F = along(t.A, t.C, 0.45)
    const fig = plane({ ...t, E, F }, 230, { s: 'A-B-C-A E-F' })
    if (rng() < 0.5) {
      return {
        text: `În triunghiul $ABC$, punctele $E \\in AB$ și $F \\in AC$ sunt astfel încât dreptele $BC$ și $EF$ sunt paralele. Dacă $${ang('ABC')} = ${deg(b)}$ și $${ang('AFE')} = ${deg(c)}$, calculați măsurile unghiurilor $ACB$, $BEF$, $AEF$ și $CFE$.`,
        solution: lines(
          `Secanta $AC$ formează cu paralelele $EF$ și $BC$ unghiurile corespondente $AFE$ și $ACB$: $${ang('ACB')} = ${deg(c)}$. La fel, cu secanta $AB$: $${ang('AEF')} = ${ang('ABC')} = ${deg(b)}$.`,
          `$${ang('BEF')} = 180^\\circ - ${ang('AEF')} = ${deg(180 - b)}$ și $${ang('CFE')} = 180^\\circ - ${ang('AFE')} = ${deg(180 - c)}$ (adiacente suplementare; sau interne de aceeași parte a secantei).`,
        ),
        fig,
        verify: () => b + c < 180,
      }
    }
    return {
      text: `În triunghiul $ABC$, dreptele $BC$ și $EF$ sunt paralele, cu $E \\in AB$ și $F \\in AC$, iar $${ang('AEF')} = ${deg(b)}$ și $${ang('AFE')} = ${deg(c)}$. a) Determinați măsurile unghiurilor $ABC$ și $ACB$. b) Construiți paralela prin punctul $A$ la dreapta $BC$ și calculați măsura unghiului $BAC$.`,
      solution: lines(
        `a) Unghiurile corespondente formate de paralelele $EF$ și $BC$: $${ang('ABC')} = ${ang('AEF')} = ${deg(b)}$, $${ang('ACB')} = ${ang('AFE')} = ${deg(c)}$.`,
        `b) Fie $MN$ paralela prin $A$ la $BC$, cu $M$ de partea lui $B$. Unghiurile alterne interne: $${ang('MAB')} = ${ang('ABC')} = ${deg(b)}$ și $${ang('NAC')} = ${ang('ACB')} = ${deg(c)}$. Unghiul $MAN$ e alungit:`,
        show(`${ang('BAC')} = 180^\\circ - ${deg(b)} - ${deg(c)} = ${deg(180 - b - c)}`),
      ),
      fig,
      verify: () => 180 - b - c > 0,
    }
  }
}

/** BC ∥ MN and AB ∥ NP inside the triangle MNP (p. 161, ex. 5). */
export function parTriangleTwo(rng: Rng): Made {
  for (;;) {
    const n = int(rng, 9, 15) * 5, p = int(rng, 9, 15) * 5
    if (n + p > 145) continue
    const s = pick(rng, [0.4, 0.45, 0.5, 0.55])
    const t = tri(n, p)
    const [M, N, P] = [t.A, t.B, t.C]
    const A = along(M, N, s), B = along(M, P, s), C = along(P, N, 1 - s)
    return {
      text: `În triunghiul $MNP$, punctele $A \\in MN$, $B \\in MP$ și $C \\in NP$ sunt astfel încât $BC \\parallel MN$, $AB \\parallel NP$ și $${ang('ABC')} = ${deg(n)}$. Calculați măsurile unghiurilor $BAN$, $BAM$, $MNP$, $BCN$ și $BCP$.`,
      solution: lines(
        `$AB \\parallel NC$ și $BC \\parallel NA$. Secanta $AB$ cu paralelele $BC$ și $MN$: $${ang('MAB')} = ${ang('ABC')} = ${deg(n)}$ (alterne interne), deci $${ang('BAM')} = ${deg(n)}$ și $${ang('BAN')} = 180^\\circ - ${deg(n)} = ${deg(180 - n)}$.`,
        `Secanta $MN$ cu paralelele $AB$ și $NP$: $${ang('MNP')} = ${ang('MAB')} = ${deg(n)}$ (corespondente).`,
        `Secanta $NP$ cu paralelele $MN$ și $BC$: $${ang('BCP')} = ${ang('MNP')} = ${deg(n)}$ (corespondente) și $${ang('BCN')} = 180^\\circ - ${deg(n)} = ${deg(180 - n)}$.`,
      ),
      fig: plane({ M, N, P, A, B, C }, 230, { s: 'M-N-P-M A-B-C' }),
      verify: () => Math.abs((B[1] - A[1]) - 0) < 1e-9 && n + p < 180,
    }
  }
}

/** A right angle AOB, C outside it with BOC the complement of OAB: AB ∥ OC (Testul 2, IV.1). */
export function parRightAngleX(rng: Rng): Made {
  const a = int(rng, 6, 13) * 5 - int(rng, 0, 1) * 2
  const r = (x: number) => (x * Math.PI) / 180
  const O: Pt = [0, 0], A: Pt = [Math.cos(r(a)), 0], B: Pt = [0, Math.sin(r(a))]
  const C: Pt = [0.9 * Math.cos(r(180 - a)), 0.9 * Math.sin(r(180 - a))]
  return {
    text: `Se consideră un unghi drept $AOB$ și un punct $C$ exterior unghiului $AOB$, astfel încât $${ang('OAB')} = ${deg(a)}$ și $${ang('BOC')} = ${deg(90 - a)}$. a) Calculați măsura unghiului $AOC$. b) Demonstrați că dreptele $AB$ și $OC$ sunt paralele. c) Determinați măsura unghiului $ABO$.`,
    solution: lines(
      `a) $OB$ este în interiorul unghiului $AOC$: $${ang('AOC')} = 90^\\circ + ${deg(90 - a)} = ${deg(180 - a)}$.`,
      `b) Cu secanta $OA$: $${ang('OAB')} + ${ang('AOC')} = ${deg(a)} + ${deg(180 - a)} = 180^\\circ$, iar unghiurile sunt interne de aceeași parte a secantei, deci $AB \\parallel OC$.`,
      `c) Cu secanta $OB$, unghiurile $ABO$ și $BOC$ sunt alterne interne, deci $${ang('ABO')} = ${ang('BOC')} = ${deg(90 - a)}$.`,
    ),
    fig: plane({ O, A, B, C }, 220, { s: 'A-O-B-A O-C', ra: ['AOB'] }),
    verify: () => a > 0 && a < 90,
  }
}

/** A parallelogram from its parallel sides, and the bisector of one angle (Testul 2, IV.2). */
export function parParallelogram(rng: Rng): Made {
  let t: number
  do t = int(rng, 8, 32) * 5; while (t === 90)
  const r = (x: number) => (x * Math.PI) / 180
  const N: Pt = [0, 0], P: Pt = [1.6, 0], M: Pt = [Math.cos(r(t)), Math.sin(r(t))], Q: Pt = [M[0] + 1.6, M[1]]
  return {
    text: `Punctele $M$, $N$, $P$, $Q$ sunt astfel încât $MN \\parallel PQ$, $NP \\parallel MQ$ și $${ang('MNP')} = ${deg(t)}$. a) Determinați măsurile unghiurilor $NMQ$ și $MQP$. b) Dacă $NR$ este bisectoarea unghiului $MNP$ și $R \\in MQ$, calculați măsura unghiului $MRN$.`,
    solution: lines(
      `a) Secanta $MN$ cu paralelele $MQ$ și $NP$: $${ang('NMQ')} + ${ang('MNP')} = 180^\\circ$ (interne de aceeași parte), deci $${ang('NMQ')} = ${deg(180 - t)}$. Secanta $MQ$ cu paralelele $MN$ și $PQ$: $${ang('MQP')} = 180^\\circ - ${ang('NMQ')} = ${deg(t)}$.`,
      `b) $${ang('RNP')} = ${deg(t)} : 2 = ${deg(t / 2)}$. Secanta $NR$ cu paralelele $MQ$ și $NP$: $${ang('MRN')} = ${ang('RNP')} = ${deg(t / 2)}$ (alterne interne).`,
    ),
    fig: plane({ M, N, P, Q }, 240, { s: 'M-N-P-Q-M' }),
    verify: () => t + (180 - t) === 180,
  }
}

/** The parallel through B to OA, then BA the bisector of OBC; or PQ the bisector of MPR with MN ∥ PQ (Testul 1, IV). */
export function parBisectorTest(rng: Rng): Made {
  if (rng() < 0.5) {
    const a = int(rng, 6, 30) * 2 + pick(rng, [0, 0, 1]) * 2
    return {
      text: `Se construiește un unghi $AOB$ cu măsura de $${deg(a)}$ și, prin punctul $B$, paralela la dreapta $OA$, pe care se iau punctele $C$ și $D$, astfel încât $C \\in \\operatorname{Int}(${ang('AOB')})$, iar $D \\in \\operatorname{Ext}(${ang('AOB')})$. a) Calculați măsurile unghiurilor $OBC$ și $OBD$. b) Dacă $BA$ este bisectoarea unghiului $OBC$, determinați măsura unghiului $OAB$.`,
      solution: lines(
        `a) Secanta $OB$ cu paralelele $OA$ și $CD$: $${ang('OBC')} + ${ang('AOB')} = 180^\\circ$ (interne de aceeași parte), deci $${ang('OBC')} = ${deg(180 - a)}$; $${ang('OBD')} = ${ang('AOB')} = ${deg(a)}$ (alterne interne).`,
        `b) $${ang('ABC')} = ${deg(180 - a)} : 2 = ${deg((180 - a) / 2)}$. Secanta $AB$ cu paralelele $OA$ și $BC$: $${ang('OAB')} = ${ang('ABC')} = ${deg((180 - a) / 2)}$ (alterne interne).`,
      ),
      verify: () => a > 0 && a < 180,
    }
  }
  const t = int(rng, 30, 70)
  const r = (x: number) => (x * Math.PI) / 180
  const P: Pt = [0, 0], N: Pt = [Math.cos(r(t)), Math.sin(r(t))].map((v) => v * 1.4) as Pt, R: Pt = [-0.45 * Math.cos(r(t)), -0.45 * Math.sin(r(t))]
  // MN parallel to PQ (the x-axis) and NMP = MPQ = t: M on the line y = N's
  const M: Pt = [N[1] / Math.tan(r(180 - t)), N[1]], Q: Pt = [-0.9, 0]
  return {
    text: `Dreapta $PN$ este secantă dreptelor paralele $MN$ și $PQ$, punctele $N$, $P$ și $R$ sunt coliniare, în această ordine, $PQ$ este bisectoarea unghiului $MPR$ și $${ang('MNP')} = ${deg(t)}$. a) Determinați măsurile unghiurilor $QPR$ și $MPN$. b) Demonstrați că $${ang('NMP')} \\equiv ${ang('MNP')}$.`,
    solution: lines(
      `a) Secanta $NR$ cu paralelele $MN$ și $PQ$: $${ang('QPR')} = ${ang('MNP')} = ${deg(t)}$ (corespondente). $PQ$ este bisectoare, deci $${ang('MPQ')} = ${deg(t)}$ și $${ang('MPN')} = 180^\\circ - 2 \\cdot ${deg(t)} = ${deg(180 - 2 * t)}$.`,
      `b) Secanta $MP$ cu paralelele $MN$ și $PQ$: $${ang('NMP')} = ${ang('MPQ')} = ${deg(t)}$ (alterne interne), deci $${ang('NMP')} \\equiv ${ang('MNP')}$.`,
    ),
    fig: plane({ M, N, P, Q, R }, 220, { s: 'M-N N-P-R M-P P-Q', ang: ['MNP'] }),
    verify: () => 180 - 2 * t > 0,
  }
}

/** Two secants through one point of a parallel (Testul 2, III; Testul 3, III). */
export function parTwoSecants(rng: Rng): Made {
  const r = (x: number) => (x * Math.PI) / 180
  if (rng() < 0.5) {
    const t = int(rng, 20, 70)
    const R: Pt = [0, 0], dM = 180 - t, dN = 90 - t
    const M: Pt = [Math.cos(r(dM)) / Math.sin(r(dM)), 1], N: Pt = [Math.cos(r(dN)) / Math.sin(r(dN)), 1]
    const S: Pt = [-0.35 * M[0], -0.35], P: Pt = [Math.min(M[0], 0) - 0.5, 0], Q: Pt = [Math.max(N[0], 0) + 0.5, 0]
    return {
      text: `Punctul $R$ este pe dreapta $PQ$, între $P$ și $Q$, $MN \\parallel PQ$, $${ang('MRN')} = 90^\\circ$, iar $S$ este pe semidreapta opusă semidreptei $RM$. Dacă $${ang('QRS')} = ${deg(t)}$, calculați măsurile unghiurilor $NMR$, $NRQ$, $PRS$ și $NRS$.`,
      solution: lines(
        `$${ang('MRP')} = ${ang('QRS')} = ${deg(t)}$ (opuse la vârf). Secanta $MR$ cu paralelele $MN$ și $PQ$: $${ang('NMR')} = ${ang('MRP')} = ${deg(t)}$ (alterne interne).`,
        `$${ang('NRQ')} = 180^\\circ - ${ang('MRP')} - ${ang('MRN')} = ${deg(90 - t)}$, $${ang('PRS')} = 180^\\circ - ${deg(t)} = ${deg(180 - t)}$, $${ang('NRS')} = 180^\\circ - ${ang('MRN')} = 90^\\circ$.`,
      ),
      fig: plane({ M, N, P, Q, R, S }, 230, { s: 'M-N P-Q M-R-S N-R', ra: ['MRN'] }),
      verify: () => t + 90 + (90 - t) === 180,
    }
  }
  for (;;) {
    const e = int(rng, 20, 70), d = int(rng, 30, 80)
    if (e + d > 150) continue
    const B: Pt = [0, 0]
    const E: Pt = [-Math.cos(r(e)) / Math.sin(r(e)), 1], D: Pt = [Math.cos(r(d)) / Math.sin(r(d)), 1]
    const A: Pt = [Math.min(E[0], 0) - 0.4, 0], C: Pt = [Math.max(D[0], 0) + 0.4, 0]
    return {
      text: `Dreptele $BE$ și $BD$ sunt secante pentru dreptele paralele $AC$ și $DE$, cu $B$ între $A$ și $C$. Dacă $${ang('ABE')} = ${deg(e)}$ și $${ang('BDE')} = ${deg(d)}$, calculați măsurile unghiurilor $BED$, $CBD$, $DBE$ și $CBE$.`,
      solution: lines(
        `Secanta $BE$: $${ang('BED')} = ${ang('ABE')} = ${deg(e)}$ (alterne interne). Secanta $BD$: $${ang('CBD')} = ${ang('BDE')} = ${deg(d)}$ (alterne interne).`,
        `Unghiul $ABC$ e alungit: $${ang('DBE')} = 180^\\circ - ${deg(e)} - ${deg(d)} = ${deg(180 - e - d)}$ și $${ang('CBE')} = 180^\\circ - ${deg(e)} = ${deg(180 - e)}$.`,
      ),
      fig: plane({ A, B, C, D, E }, 230, { s: 'A-C E-D E-B-D', ang: ['ABE', 'BDE'] }),
      verify: () => 180 - e - d > 0,
    }
  }
}

/** The bisector of an angle of a triangle and parallels through the vertices (autoevaluare, III–V). */
export function parTriangleBis(rng: Rng): Made {
  const v = int(rng, 0, 2)
  if (v === 0) {
    const b = int(rng, 15, 45) * 2, c = int(rng, 6, 16) * 5
    if (b + c > 160) return parTriangleBis(rng)
    return {
      text: `Fie triunghiul $ABC$ și $BD$ bisectoarea unghiului $ABC$, $D \\in AC$. Se construiesc $DE \\parallel AB$, $E \\in BC$, și $EF \\parallel AC$, $F \\in AB$. Dacă $${ang('ABC')} = ${deg(b)}$ și $${ang('ACB')} = ${deg(c)}$, calculați măsurile unghiurilor $DEC$, $BEF$ și $BDE$.`,
      solution: lines(
        `Secanta $BC$ cu paralelele $DE$ și $AB$: $${ang('DEC')} = ${ang('ABC')} = ${deg(b)}$ (corespondente).`,
        `Secanta $BC$ cu paralelele $EF$ și $AC$: $${ang('BEF')} = ${ang('BCA')} = ${deg(c)}$ (corespondente).`,
        `Secanta $BD$ cu paralelele $DE$ și $AB$: $${ang('BDE')} = ${ang('ABD')} = ${deg(b)} : 2 = ${deg(b / 2)}$ (alterne interne).`,
      ),
      noFig: true,
      verify: () => b + c < 180,
    }
  }
  if (v === 1) {
    const a = int(rng, 15, 60) * 2
    return {
      text: `Bisectoarea unghiului $A$ al triunghiului $ABC$ intersectează latura $BC$ în punctul $M$. Paralela prin $B$ la $AM$ intersectează dreapta $AC$ în $B'$, iar paralela prin $C$ la $AM$ intersectează dreapta $AB$ în $C'$. Dacă $${ang('A')} = ${deg(a)}$, calculați măsurile unghiurilor $ABB'$, $AB'B$, $ACC'$ și $AC'C$.`,
      solution: lines(
        `$${ang('BAM')} = ${ang('MAC')} = ${deg(a)} : 2 = ${deg(a / 2)}$.`,
        `Paralelele $BB'$ și $AM$: cu secanta $AB$, $${ang("ABB'")} = ${ang('BAM')} = ${deg(a / 2)}$ (alterne interne); cu secanta $AC$, $${ang("AB'B")} = ${ang('MAC')} = ${deg(a / 2)}$ (corespondente).`,
        `Paralelele $CC'$ și $AM$: cu secanta $AC$, $${ang("ACC'")} = ${ang('MAC')} = ${deg(a / 2)}$ (alterne interne); cu secanta $AB$, $${ang("AC'C")} = ${ang('BAM')} = ${deg(a / 2)}$ (corespondente).`,
      ),
      noFig: true,
      verify: () => a < 180,
    }
  }
  const b = int(rng, 10, 45) * 2, c = int(rng, 10, 45) * 2
  if (b + c > 160 || b === c) return parTriangleBis(rng)
  return {
    text: `În triunghiul $ABC$, bisectoarea unghiului $B$ intersectează paralela prin punctul $A$ la $BC$ în punctul $D$, iar bisectoarea unghiului $C$ intersectează aceeași paralelă în punctul $E$. Dacă $${ang('ABC')} = ${deg(b)}$ și $${ang('ACB')} = ${deg(c)}$, calculați măsurile unghiurilor $ADB$ și $AEC$.`,
    solution: lines(
      `Secanta $BD$ cu paralelele $AD$ și $BC$: $${ang('ADB')} = ${ang('DBC')} = ${deg(b)} : 2 = ${deg(b / 2)}$ (alterne interne).`,
      `Secanta $CE$ cu paralelele $AE$ și $BC$: $${ang('AEC')} = ${ang('ECB')} = ${deg(c)} : 2 = ${deg(c / 2)}$ (alterne interne).`,
    ),
    noFig: true,
    verify: () => b + c < 180,
  }
}

/** AM ∥ OB ∥ CN inside the angle AOC of two adjacent angles (Testul 3, IV.1). */
export function parAdjacentParallel(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 95, 165), c = int(rng, 95, 165)
    const aoc = 360 - a - c
    if (aoc < 20 || aoc > 170) continue
    const n = int(rng, 10, 150)
    if (n <= 0 || n >= 180) continue
    return {
      text: `Unghiurile $AOB$ și $BOC$ sunt adiacente. În interiorul unghiului $AOC$ se consideră semidreptele $AM$ și $CN$, astfel încât $AM \\parallel OB$ și $CN \\parallel OB$. a) Demonstrați că $AM \\parallel CN$. b) Dacă $${ang('OAM')} = ${deg(a)}$ și $${ang('OCN')} = ${deg(c)}$, calculați măsura unghiului $AOC$. c) Dacă $${ang('ACN')} = ${deg(n)}$, calculați măsura unghiului $CAM$.`,
      solution: lines(
        'a) $AM \\parallel OB$ și $OB \\parallel CN$, deci $AM \\parallel CN$ (tranzitivitate).',
        `b) Secanta $OA$ cu paralelele $AM$ și $OB$: $${ang('AOB')} = 180^\\circ - ${deg(a)} = ${deg(180 - a)}$. Secanta $OC$: $${ang('BOC')} = 180^\\circ - ${deg(c)} = ${deg(180 - c)}$. Deci $${ang('AOC')} = ${deg(180 - a)} + ${deg(180 - c)} = ${deg(aoc)}$.`,
        `c) Secanta $AC$ cu paralelele $AM$ și $CN$: $${ang('CAM')} + ${ang('ACN')} = 180^\\circ$ (interne de aceeași parte), deci $${ang('CAM')} = ${deg(180 - n)}$.`,
      ),
      verify: () => 180 - a + 180 - c === aoc,
    }
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vi-book-parallel', label: 'Drepte paralele, unghiuri formate cu o secantă (Mate 2000+)', topic: 'Geometrie', joins: 'vi-lines-circle',
    forms: {
      1: [parRelations, parEightAngles, parPairNames, parIsParallel],
      2: [parExprPair, parRatio, parThreeUnknowns, parSidesAngles, parTriangle, parTriangleTwo, parRightAngleX, parParallelogram, parBisectorTest, parTwoSecants],
      3: [parTriangleBis, parAdjacentParallel],
    },
  },
]
