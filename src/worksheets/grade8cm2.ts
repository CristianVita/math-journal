// Clubul matematicienilor VIII, part I, lesson I.2 (intervals), pp. 16–23; answers on pp. 207–208.
// Exersare = level 1, Consolidare = 2, Aprofundare = 3. Proofs (ex. 29, 31, 32) and "șapte stele" are skipped.
// Book error: ex. 34 gives the volume in cm³, the answer is written in m³.
import type { Fig } from '../models/figure'
import { de, gcd, int, nonZero, pick, shuffle, type Rng } from './tex'
import type { Made } from './generators'
import { N, R, X, Z, cf, fr, lines, q, range, setOf, sgn, show, type Kind8 } from './alg8'

/** An endpoint: its value and how it is written; null is infinity. */
export interface E { v: number; t: string }
export interface J { a: E | null; b: E | null; l: boolean; r: boolean }

export const n = (v: number): E => ({ v, t: String(v) })
export const f = (a: number, b: number): E => ({ v: a / b, t: q(a, b) })
export const rt = (k: number, s: number): E => ({ v: k * Math.sqrt(s), t: `${cf(k)}\\sqrt{${s}}` })
export const mk = (a: E | null, b: E | null, l: boolean, r: boolean): J => ({ a, b, l: !!a && l, r: !!b && r })
export const tx = (i: J) => {
  const a = i.a?.t ?? '-\\infty', b = i.b?.t ?? '+\\infty', big = `${a}${b}`.includes('frac')
  return `${big ? '\\left' : ''}${i.l ? '[' : '('}${a}, ${b}${big ? '\\right' : ''}${i.r ? ']' : ')'}`
}
const inside = (i: J, x: number) => (!i.a || x > i.a.v || (i.l && x === i.a.v)) && (!i.b || x < i.b.v || (i.r && x === i.b.v))
/** The intersection of two intervals that overlap in more than a point, or null when they do not meet. */
export function cap(u: J, v: J): J | null {
  const a = !u.a ? v.a : !v.a ? u.a : u.a.v >= v.a.v ? u.a : v.a
  const b = !u.b ? v.b : !v.b ? u.b : u.b.v <= v.b.v ? u.b : v.b
  if (a && b && a.v > b.v) return null
  const l = !!a && inside(u, a.v) && inside(v, a.v), r = !!b && inside(u, b.v) && inside(v, b.v)
  if (a && b && a.v === b.v && !(l && r)) return null
  return mk(a, b, l, r)
}
/** The union of two intervals that have common points. */
function cup(u: J, v: J): J {
  const a = !u.a || !v.a ? null : u.a.v <= v.a.v ? u.a : v.a
  const b = !u.b || !v.b ? null : u.b.v >= v.b.v ? u.b : v.b
  return mk(a, b, !!a && (inside(u, a.v) || inside(v, a.v)), !!b && (inside(u, b.v) || inside(v, b.v)))
}
export const capT = (u: J, v: J) => { const c = cap(u, v); return c ? (c.a && c.b && c.a.v === c.b.v ? `\\{${c.a.t}\\}` : tx(c)) : '\\varnothing' }
const cupT = (u: J, v: J) => {
  const meet = cap(u, v) !== null || (!!u.b && !!v.a && u.b.v === v.a.v && (u.r || v.l)) || (!!v.b && !!u.a && v.b.v === u.a.v && (v.r || u.l))
  return meet ? (cup(u, v).a || cup(u, v).b ? tx(cup(u, v)) : R) : `${tx(u)} \\cup ${tx(v)}`
}

/** Four different answers, the right one among them, on one row; returns the row and the letter of the right one. */
export function choose(rng: Rng, right: string, wrong: string[]): [string, string] {
  const all = shuffle(rng, [right, ...shuffle(rng, [...new Set(wrong)].filter((w) => w !== right)).slice(0, 3)])
  return [all.map((t, i) => `**${'ABCD'[i]}.** $${t}$`).join('  '), 'ABCD'[all.indexOf(right)]]
}
export const dec = (x: number) => String(Math.round(x * 1000) / 1000).replace('.', '{,}')
const RADS = [2, 3, 5, 6, 7, 10, 11]
const flip = (i: J, l = !i.l, r = !i.r) => mk(i.a, i.b, l, r)

// ---------- Exersare ----------

/** The number line with the interval in red; a full dot belongs to it, an empty one does not. */
export function axis(i: { a: number | null; b: number | null; l: boolean; r: boolean }): Fig {
  const w = 420, y = 30, x0 = 22, x1 = w - 40
  const ends = [i.a, i.b].filter((v): v is number => v !== null)
  const lo = Math.min(0, ...ends) - 2, hi = Math.max(0, ...ends) + 2
  const P = (v: number) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0)
  const from = i.a === null ? x0 - 10 : P(i.a), to = i.b === null ? x1 + 14 : P(i.b)
  const circle = (x: number, r: number, fill: string) => ({ d: `M${(x - r).toFixed(1)} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`, fill })
  const dot = (v: number, full: boolean) => circle(P(v), 4.5, full ? '#c62828' : '#fff')
  return {
    w, h: 60, p: {},
    path: [
      { d: `M${x0 - 12} ${y} L${w - 8} ${y}` },
      { d: `M${w - 8} ${y} l-8 -4 l0 8 Z`, fill: '#111' },
      { d: `M${from.toFixed(1)} ${y - 2} L${to.toFixed(1)} ${y - 2} L${to.toFixed(1)} ${y + 2} L${from.toFixed(1)} ${y + 2} Z`, fill: '#c62828' },
      ...(ends.includes(0) ? [] : [circle(P(0), 2, '#111')]),
      ...(i.a === null ? [] : [dot(i.a, i.l)]),
      ...(i.b === null ? [] : [dot(i.b, i.r)]),
    ],
    t: [...ends.map((v) => ({ at: [P(v), y + 20] as [number, number], s: String(v).replace('-', '−'), size: 13 })), ...(ends.includes(0) ? [] : [{ at: [P(0), y - 12] as [number, number], s: '0', size: 11 }])],
  }
}

/** p. 17–18, ex. 1, 3 */
export function cmAxis(rng: Rng): Made {
  const u = int(rng, -8, 5), v = u + int(rng, 2, 8), kind = pick(rng, ['both', 'both', 'left', 'right'])
  const a = kind === 'left' ? null : u, b = kind === 'right' ? null : v, l = a !== null && rng() < 0.5, r = b !== null && rng() < 0.5
  const I = mk(a === null ? null : n(a), b === null ? null : n(b), l, r)
  return {
    // the numbers are in the text too: the sheet tells exercises apart by their text
    text: `Pe axa numerelor ${a === null || b === null ? `este marcat numărul $${a ?? b}$` : `sunt marcate numerele $${a}$ și $${b}$`}. Scrieți intervalul $I$ reprezentat de porțiunea colorată cu roșu (un punct plin aparține intervalului, unul gol nu aparține).`,
    fig: axis({ a, b, l, r }),
    solution: lines(a === null ? 'Porțiunea roșie merge spre stânga oricât de departe: capătul din stânga este $-\\infty$.' : `Punctul din stânga este ${l ? 'plin' : 'gol'}, deci $${a}$ ${l ? 'aparține' : 'nu aparține'} intervalului.`, b === null ? 'Porțiunea roșie merge spre dreapta oricât de departe: capătul din dreapta este $+\\infty$.' : `Punctul din dreapta este ${r ? 'plin' : 'gol'}, deci $${b}$ ${r ? 'aparține' : 'nu aparține'} intervalului.`, show(`I = ${tx(I)}`)),
    verify: () => (a === null || b === null || a < b) && (a !== null || b !== null),
  }
}

/** p. 18, ex. 5–6 */
export function cmWords(rng: Rng): Made {
  const a = int(rng, -9, -1), b = a + int(rng, 2, 12), c = nonZero(rng, -9, 9), s = pick(rng, RADS), m = int(rng, 4, 20)
  const items: [string, J][] = shuffle(rng, [
    [`mulțimea numerelor reale mai mari decât $${a}$ și mai mici sau egale cu $${b}$`, mk(n(a), n(b), false, true)],
    [`mulțimea numerelor reale mai mari sau egale cu $${c}$`, mk(n(c), null, true, false)],
    [`mulțimea numerelor reale mai mici decât $${c}$`, mk(null, n(c), false, false)],
    ['mulțimea numerelor reale negative', mk(null, n(0), false, false)],
    [`mulțimea numerelor reale pozitive mai mici decât $${m}$`, mk(n(0), n(m), false, false)],
    [`mulțimea numerelor reale mai mari sau egale cu $\\sqrt{${s}}$ și mai mici decât $${m}$`, mk(rt(1, s), n(m), true, false)],
    [`intervalul închis la stânga în $${a}$ și nemărginit la dreapta`, mk(n(a), null, true, false)],
    [`intervalul nemărginit la stânga și închis la dreapta în $${b}$`, mk(null, n(b), false, true)],
  ] as [string, J][]).slice(0, 4)
  return {
    text: lines('Scrieți sub formă de interval:', ...items.map(([t], i) => `${'abcd'[i]}) ${t};`)).replace(/;$/, '.'),
    solution: lines('Capătul care aparține mulțimii primește paranteză dreaptă, iar lângă $\\infty$ paranteza este rotundă.', ...items.map(([, i], k) => `${'abcd'[k]}) $${tx(i)}$`)),
    verify: () => a < b && Math.sqrt(s) < m,
  }
}

/** p. 18, ex. 2, 4 */
export function cmRelations(rng: Rng): Made {
  const u = int(rng, -7, 0), v = int(rng, 1, 8), s = pick(rng, RADS), k = pick(rng, [2, 3, 4, 5]), p = k * int(rng, 1, 4) + int(rng, 1, k - 1), w = nonZero(rng, -8, 8), big = 2 + int(rng, 1, 2)
  const items: [string, J][] = shuffle(rng, [
    [`${u} \\le x < ${v}`, mk(n(u), n(v), true, false)],
    [`${v} \\ge x > ${u}`, mk(n(u), n(v), false, true)],
    [`-\\sqrt{${s}} < x \\le ${big}\\sqrt{${s}}`, mk(rt(-1, s), rt(big, s), false, true)],
    [`${q(p, k)} > x \\ge ${u}`, mk(n(u), f(p, k), true, false)],
    [`${w} > x`, mk(null, n(w), false, false)],
    [`-${big}\\sqrt{${s}} \\le x`, mk(rt(-big, s), null, true, false)],
    [`${q(-p, k)} \\ge x`, mk(null, f(-p, k), false, true)],
    [`${q(p, k)} < x`, mk(f(p, k), null, false, false)],
  ] as [string, J][]).slice(0, 4)
  return {
    text: lines('Scrieți sub formă de interval mulțimea numerelor reale $x$ care satisfac relația, apoi reprezentați fiecare interval pe axa numerelor:', ...items.map(([t], i) => `${'abcd'[i]}) $${t}$`)),
    solution: lines('Citim relația de la numărul cel mai mic spre cel mai mare; semnele $\\le$ și $\\ge$ dau paranteză dreaptă.', ...items.map(([, i], k2) => `${'abcd'[k2]}) $x \\in ${tx(i)}$`)),
    verify: () => u < v && p / k > u,
  }
}

/** p. 18, ex. 7 */
export function cmMemberMany(rng: Rng): Made {
  const items = range(0, 3).map(() => {
    const a = int(rng, -8, 1), b = a + int(rng, 2, 9), kind = pick(rng, ['both', 'left', 'right'])
    const I = mk(kind === 'left' ? null : n(a), kind === 'right' ? null : n(b), rng() < 0.5, rng() < 0.5)
    const x = pick(rng, [a, b, a - 1, a + 1, b + 1].filter((t) => (kind !== 'left' || t !== a) && (kind !== 'right' || t !== b))), neg = rng() < 0.4
    return { I, x, neg, yes: inside(I, x) !== neg }
  })
  return {
    text: lines('Stabiliți valoarea de adevăr a propozițiilor:', ...items.map((p, i) => `${'abcd'[i]}) $${p.x} ${p.neg ? '\\notin' : '\\in'} ${tx(p.I)}$`)),
    solution: lines(...items.map((p, i) => `${'abcd'[i]}) ${p.yes ? 'Adevărat' : 'Fals'}: $${p.x}$ ${inside(p.I, p.x) ? 'aparține' : 'nu aparține'} intervalului $${tx(p.I)}$.`)),
    verify: () => items.every((p) => p.yes === (inside(p.I, p.x) !== p.neg)),
  }
}

/** p. 19, ex. 8 */
export function cmPointOps(rng: Rng): Made {
  const a = int(rng, -7, -1), b = int(rng, 1, 8), c = int(rng, a + 1, b - 1)
  const set = (l: (number | string)[]) => setOf(l)
  const open = tx(mk(n(a), n(b), false, false)), lc = tx(mk(n(a), n(b), true, false)), rc = tx(mk(n(a), n(b), false, true)), cl = tx(mk(n(a), n(b), true, true))
  const items: [string, string, string[]][] = shuffle(rng, [
    [`(-\\infty, ${b}) \\cup \\{${b}\\}`, `(-\\infty, ${b}]`, [`(-\\infty, ${b})`, `(-\\infty, ${b + 1})`, `(-\\infty, ${b + 1}]`]],
    [`${open} \\cup \\{${a}\\}`, lc, [open, rc, cl]],
    [`${rc} \\cup \\{${a};\\ ${b}\\}`, cl, [lc, rc, open]],
    [`${open} \\cap \\{${c}\\}`, set([c]), [open, '\\varnothing', cl]],
    [`(-\\infty, ${b}) \\cap \\{${a};\\ ${b}\\}`, set([a]), [set([a, b]), set([b]), `(-\\infty, ${b})`]],
    [`[${a}, +\\infty) \\setminus \\{${a}\\}`, `(${a}, +\\infty)`, [`[${a}, +\\infty)`, `(${a - 1}, +\\infty)`, '\\varnothing']],
  ] as [string, string, string[]][]).slice(0, 3)
  const rows = items.map(([, right, wrong]) => choose(rng, right, wrong))
  return {
    text: lines('Efectuați operațiile, alegând răspunsul corect:', ...items.flatMap(([t], i) => [`${'abc'[i]}) $${t}$`, rows[i][0]])),
    solution: lines(...items.map(([t, right], i) => `${'abc'[i]}) $${t} = ${right}$: varianta ${rows[i][1]}.`)),
    verify: () => a < c && c < b,
  }
}

/** Intersections and unions of two intervals, with the answer chosen out of four. */
function pairChoice(rng: Rng, union: boolean, pair: () => [J, J]): Made {
  const items = range(0, 2).map(() => {
    const [u, v] = pair(), op = union ? cupT : capT, met = union ? cup(u, v) : cap(u, v)
    // a single point has no "other brackets" to offer as wrong answers
    const c = met && met.a && met.b && met.a.v === met.b.v ? null : met
    const right = op(u, v)
    const wrong = c ? [tx(flip(c, !c.l, c.r)), tx(flip(c, c.l, !c.r)), tx(flip(c)), tx(u), tx(v), union ? capT(u, v) : cupT(u, v), '\\varnothing'] : [tx(u), tx(v), cupT(u, v), '\\varnothing', R]
    // (-inf, +inf) is R written differently: not a wrong answer
    const [row, letter] = choose(rng, right, right === R ? wrong.filter((w) => w !== tx(mk(null, null, false, false))) : wrong)
    return { task: `${tx(u)} ${union ? '\\cup' : '\\cap'} ${tx(v)}`, right, row, letter, u, v }
  })
  return {
    text: lines(`Efectuați ${union ? 'reuniunile' : 'intersecțiile'} de intervale, alegând răspunsul corect:`, ...items.flatMap((p, i) => [`${'abc'[i]}) $${p.task}$`, p.row])),
    solution: lines('Reprezentăm cele două intervale pe aceeași axă.', ...items.map((p, i) => `${'abc'[i]}) $${p.task} = ${p.right}$: varianta ${p.letter}.`)),
    verify: () => items.every((p) => (union && !!p.u.b && !!p.v.a && p.u.b.v === p.v.a.v && !p.u.r && !p.v.l) || [p.u.a, p.u.b, p.v.a, p.v.b].filter((e): e is E => !!e).every((e) => { const c = union ? cup(p.u, p.v) : cap(p.u, p.v); const want = union ? inside(p.u, e.v) || inside(p.v, e.v) : inside(p.u, e.v) && inside(p.v, e.v); return (!!c && inside(c, e.v)) === want })),
  }
}

/** p. 19, ex. 9–10 */
export function cmChoice(rng: Rng): Made {
  return pairChoice(rng, rng() < 0.5, () => {
    const a = int(rng, -8, 1), c = a + int(rng, 2, 4), b = c + int(rng, 1, 4), d = b + int(rng, 1, 5)
    return [mk(n(a), n(b), rng() < 0.5, rng() < 0.5), mk(n(c), rng() < 0.25 ? null : n(d), rng() < 0.5, rng() < 0.5)]
  })
}

// ---------- Consolidare ----------

/** p. 19, ex. 11 */
export function cmTruthRadical(rng: Rng): Made {
  const k = pick(rng, [3, 4, 5, 7]), p = k * int(rng, 3, 9) + int(rng, 1, k - 1), x = Math.floor(p / k) + pick(rng, [0, 1])
  const s = pick(rng, RADS), m = int(rng, 1, 4)
  let [a, b] = shuffle(rng, RADS).slice(0, 2)
  const ka = int(rng, 2, 6), kb = int(rng, 2, 6)
  if (ka * ka * a > (ka + kb) ** 2 * b) [a, b] = [b, a]
  const z = int(rng, 2, 9), t = pick(rng, RADS), w = f(int(rng, 5, 40), pick(rng, [4, 7, 9])), h = int(rng, 2, 4)
  const P: [string, boolean, string][] = [
    [`${x} \\in \\left(-\\infty, ${q(p, k)}\\right]`, x <= p / k, `$${q(p, k)} = ${Math.floor(p / k)} + ${q(p % k, k)}$, deci $${x} ${x <= p / k ? '<' : '>'} ${q(p, k)}$.`],
    [`\\sqrt{${s}} \\notin (-\\infty, ${m})`, Math.sqrt(s) >= m, `comparăm $\\sqrt{${s}}$ cu $${m} = \\sqrt{${m * m}}$: $\\sqrt{${s}} ${Math.sqrt(s) < m ? '<' : '>'} ${m}$.`],
    [`${z}\\sqrt{${t}} \\in (${ka}\\sqrt{${a}}, ${ka + kb}\\sqrt{${b}})`, z * Math.sqrt(t) > ka * Math.sqrt(a) && z * Math.sqrt(t) < (ka + kb) * Math.sqrt(b), `introducem factorii sub radical: $\\sqrt{${z * z * t}}$ față de $(\\sqrt{${ka * ka * a}}, \\sqrt{${(ka + kb) ** 2 * b}})$.`],
    [`${w.t} \\in [${h}, +\\infty)`, w.v >= h, `$${w.t} ${w.v > h ? '>' : w.v < h ? '<' : '='} ${h}$.`],
  ]
  return {
    text: lines('Precizați valoarea de adevăr a propozițiilor:', ...P.map(([t2], i) => `${'abcd'[i]}) $${t2}$`)),
    solution: lines(...P.map(([, yes, why], i) => `${'abcd'[i]}) ${yes ? 'Adevărat' : 'Fals'}: ${why}`)),
    verify: () => (x <= p / k) === (x * k <= p),
  }
}

/** p. 19, ex. 12–13 */
export function cmExtremes(rng: Rng): Made {
  const k = pick(rng, [3, 4, 7, 10, 12]), p = k * int(rng, 1, 5) + int(rng, 1, k - 1), s = pick(rng, [2, 3, 5, 7, 11]), c = int(rng, 2, 5), u = int(rng, -9, -2), v = int(rng, 2, 9)
  const low = Math.floor(-p / k) + 1, high = Math.ceil(p / k) - 1, out = Math.floor(c * Math.sqrt(s)) + 1
  const items: [string, string, number, J, 'min' | 'max', boolean][] = [
    ['cel mai mic număr întreg care aparține intervalului', `$${q(-p, k)}$ este între $${low - 1}$ și $${low}$, deci`, low, mk(f(-p, k), n(v), false, true), 'min', true],
    ['cel mai mare număr întreg care aparține intervalului', `$${q(p, k)}$ este între $${high}$ și $${high + 1}$, deci`, high, mk(n(u), f(p, k), true, false), 'max', true],
    ['cel mai mic număr întreg care nu aparține intervalului', `$${c}\\sqrt{${s}} = \\sqrt{${c * c * s}}$, deci`, out, mk(null, rt(c, s), false, true), 'min', false],
    ['cel mai mare număr întreg care nu aparține intervalului', `intervalul conține numerele mai mari decât $${u}$, nu și pe $${u}$, deci`, u, mk(n(u), null, false, false), 'max', false],
  ]
  return {
    text: lines('Precizați:', ...items.map(([t, , , i], k2) => `${'abcd'[k2]}) ${t} $${tx(i)}$;`)).replace(/;$/, '.'),
    solution: lines(...items.map(([, why, x], k2) => `${'abcd'[k2]}) ${why} numărul este $${x}$.`)),
    verify: () => items.every(([, , x, i, m, yes]) => inside(i, x) === yes && inside(i, x + (m === 'min' ? -1 : 1)) !== yes),
  }
}

/** p. 20, ex. 14–15 */
export function cmChoiceRadical(rng: Rng): Made {
  return pairChoice(rng, rng() < 0.5, () => {
    const s = pick(rng, [2, 3, 5, 7]), k = int(rng, 1, 3), m = int(rng, 1, 3), d = pick(rng, [2, 3, 5]), p = d * int(rng, 0, 1) + int(rng, 1, d - 1)
    const lo = pick(rng, [rt(-k, s), f(-p, d)]), mid = f(p, d + 6), hi = rt(k + m, s)
    return pick(rng, [
      [mk(null, hi, false, rng() < 0.5), mk(lo, null, rng() < 0.5, false)],
      [mk(lo, hi, rng() < 0.5, rng() < 0.5), mk(mid, null, rng() < 0.5, false)],
      [mk(lo, mid, rng() < 0.5, rng() < 0.5), mk(mid, hi, rng() < 0.5, rng() < 0.5)],
    ] as [J, J][])
  })
}

/** kx - s, over c. */
const inMod = (k: number, s: number, c: number) => (c === 1 ? X([k, -s]) : fr(X([k, -s]), c))

/** p. 20, ex. 16 */
export function cmModulusLe(rng: Rng): Made {
  for (;;) {
    const k = int(rng, 2, 5), s = nonZero(rng, -9, 9), c = pick(rng, [1, 2, 3, 4]), d = int(rng, 1, 6), strict = rng() < 0.5
    if (gcd(gcd(k, s), c) !== 1) continue
    const M = c * d, I = mk(f(s - M, k), f(s + M, k), !strict, !strict), rel = strict ? '<' : '\\le'
    return {
      text: `Scrieți sub formă de interval mulțimea $A = \\left\\{x \\in ${R} \\;\\middle|\\; \\left|${inMod(k, s, c)}\\right| ${rel} ${d}\\right\\}$ și reprezentați-o pe axa numerelor.`,
      solution: lines(`Folosim $|y| ${rel} a \\Leftrightarrow -a ${rel} y ${rel} a$${c === 1 ? '' : `, apoi înmulțim cu ${c}`}:`, show(`-${M} ${rel} ${X([k, -s])} ${rel} ${M} \\Leftrightarrow ${s - M} ${rel} ${k}x ${rel} ${s + M}`), show(`A = ${tx(I)}`)),
      verify: () => [I.a!.v, I.b!.v].every((x) => Math.abs(Math.abs((k * x - s) / c) - d) < 1e-9),
    }
  }
}

/** p. 20, ex. 17 */
export function cmModulusGe(rng: Rng): Made {
  for (;;) {
    const k = int(rng, 2, 5), s = nonZero(rng, -9, 9), c = pick(rng, [1, 2, 3, 4]), d = int(rng, 1, 6), strict = rng() < 0.5
    if (gcd(gcd(k, s), c) !== 1) continue
    const M = c * d, I = mk(null, f(s - M, k), false, !strict), K = mk(f(s + M, k), null, !strict, false), rel = strict ? '>' : '\\ge', inv = strict ? '<' : '\\le'
    return {
      text: `Scrieți ca reuniune de două intervale mulțimea $A = \\left\\{x \\in ${R} \\;\\middle|\\; \\left|${inMod(k, s, c)}\\right| ${rel} ${d}\\right\\}$ și reprezentați-o pe axa numerelor.`,
      solution: lines(`Folosim $|y| ${rel} a \\Leftrightarrow y ${inv} -a$ sau $y ${rel} a$${c === 1 ? '' : `, după ce înmulțim cu ${c}`}:`, show(`${X([k, -s])} ${inv} -${M} \\text{ sau } ${X([k, -s])} ${rel} ${M}`), show(`A = ${tx(I)} \\cup ${tx(K)}`)),
      verify: () => [I.b!.v, K.a!.v].every((x) => Math.abs(Math.abs((k * x - s) / c) - d) < 1e-9),
    }
  }
}

/** p. 20, ex. 18–19 */
export function cmLength(rng: Rng): Made {
  const c = int(rng, 2, 6), p = nonZero(rng, -7, 7), u = int(rng, -4, 2), v = u + int(rng, 1, 6)
  const k = int(rng, 2, 5), m = int(rng, 1, 9), y = int(rng, -8, 0), z = y + int(rng, 2, 11)
  const A = mk(n(c * u - p), n(c * v - p), false, true), B = mk(f(m - z, k), f(m - y, k), false, false)
  return {
    text: lines('Scrieți mulțimile ca intervale mărginite și calculați lungimea fiecărui interval:', `a) $A = \\left\\{x \\in ${R} \\;\\middle|\\; ${u} < ${fr(`x${sgn(p)}`, c)} \\le ${v}\\right\\}$`, `b) $B = \\{x \\in ${R} \\mid ${m} - ${k}x \\in (${y}, ${z})\\}$`),
    solution: lines('Lungimea unui interval este diferența dintre capătul din dreapta și cel din stânga.', `a) $${c * u} < x${sgn(p)} \\le ${c * v}$, deci $A = ${tx(A)}$, iar $l(A) = ${c * (v - u)}$.`, `b) $${y} < ${m} - ${k}x < ${z} \\Leftrightarrow ${y - m} < -${k}x < ${z - m}$; la împărțirea cu $-${k}$ se schimbă sensul, deci $B = ${tx(B)}$, iar $l(B) = ${q(z - y, k)}$.`),
    verify: () => Math.abs(m - k * B.a!.v - z) < 1e-9 && Math.abs(B.b!.v - B.a!.v - (z - y) / k) < 1e-9,
  }
}

/** p. 21, ex. 20 */
export function cmUnbounded(rng: Rng): Made {
  const k = int(rng, 2, 6), b = nonZero(rng, -9, 9), c = nonZero(rng, -12, 12)
  const a = int(rng, 2, 6), p = nonZero(rng, -7, 7), m = int(rng, 2, 5), d = int(rng, 1, 7), e = int(rng, 1, 4)
  const h = int(rng, 2, 6), g = int(rng, 1, 9), w = nonZero(rng, -9, 9)
  // (ax + p)/m >= d - ex
  const A = mk(null, f(c - b, k), false, false), B = mk(f(m * d - p, a + m * e), null, true, false), C = mk(f(g - w, h), null, false, false)
  return {
    text: lines('Arătați că fiecare dintre mulțimile următoare este un interval nemărginit:', `a) $A = \\{x \\in ${R} \\mid ${X([k, b])} < ${c}\\}$`, `b) $B = \\left\\{x \\in ${R} \\;\\middle|\\; ${fr(X([a, p]), m)} \\ge ${d} - ${cf(e)}x\\right\\}$`, `c) $C = \\{x \\in ${R} \\mid ${g} - ${h}x \\in (-\\infty, ${w})\\}$`),
    solution: lines(`a) $${k}x < ${c - b}$, deci $A = ${tx(A)}$.`, `b) Înmulțim cu ${m}: $${X([a, p])} \\ge ${m * d} - ${m * e}x \\Leftrightarrow ${a + m * e}x \\ge ${m * d - p}$, deci $B = ${tx(B)}$.`, `c) $${g} - ${h}x < ${w} \\Leftrightarrow -${h}x < ${w - g}$; împărțim la $-${h}$ și schimbăm sensul: $C = ${tx(C)}$.`),
    verify: () => Math.abs((a * B.a!.v + p) / m - (d - e * B.a!.v)) < 1e-9 && Math.abs(g - h * C.a!.v - w) < 1e-9,
  }
}

/** p. 21, ex. 21 */
export function cmCardinal(rng: Rng): Made {
  const p = int(rng, 2, 6), m = int(rng, 4, 12), u = int(rng, 3, 9), v = int(rng, 2, 9), h = int(rng, 4, 11), s = nonZero(rng, -6, 6), k = int(rng, 2, 6)
  return {
    text: lines('Determinați cardinalul mulțimii $X$ în fiecare caz:', `a) $X = \\{x \\in ${N} \\mid x \\in (-${p}, ${m})\\}$`, `b) $X = \\{x \\in ${Z} \\mid x \\in [-${u}, ${v}]\\}$`, `c) $X = \\{x \\in ${Z}^* \\mid |x| < ${h}\\}$`, `d) $X = \\left\\{x \\in ${Z} \\;\\middle|\\; -1 < ${fr(`x${sgn(-s)}`, k)} < 1\\right\\}$`),
    solution: lines(`a) $X = \\{0;\\ 1;\\ \\ldots;\\ ${m - 1}\\}$, $\\operatorname{card} X = ${m}$.`, `b) Numerele de la $-${u}$ la $${v}$, cu tot cu $0$: $\\operatorname{card} X = ${u} + ${v} + 1 = ${u + v + 1}$.`, `c) $X = \\{\\pm 1;\\ \\ldots;\\ \\pm ${h - 1}\\}$, $\\operatorname{card} X = ${2 * (h - 1)}$.`, `d) $-${k} < x${sgn(-s)} < ${k} \\Leftrightarrow ${s - k} < x < ${s + k}$, $\\operatorname{card} X = ${2 * k - 1}$.`),
    verify: () => range(-30, 30).filter((x) => x !== 0 && Math.abs(x) < h).length === 2 * (h - 1) && range(-30, 30).filter((x) => Math.abs((x - s) / k) < 1).length === 2 * k - 1,
  }
}

/** p. 21, ex. 22 */
export function cmModulusOps(rng: Rng): Made {
  const c = int(rng, -4, 4), r = int(rng, 3, 7), k = int(rng, 2, 4)
  const left = int(rng, c - r + 1, c + r - 1), r2 = int(rng, Math.floor((c + r - left) / 2) + 1, 8), c2 = left + r2
  const A = mk(n(c - r), n(c + r), false, false), B = mk(n(left), n(c2 + r2), true, true), nat = range(Math.max(0, left), c2 + r2)
  return {
    text: lines(`Se dau mulțimile $A = \\{x \\in ${R} \\mid |${c === 0 ? '-x' : `-x${sgn(c)}`}| < ${r}\\}$ și $B = \\{x \\in ${R} \\mid |${X([k, -k * c2])}| \\le ${k * r2}\\}$.`, `Scrieți $A$ și $B$ ca intervale și determinați $A \\cap B$, $A \\setminus B$, $B \\setminus A$, $B \\cap ${N}$.`).replace('|-x|', '|x|'),
    solution: lines(show(`A = ${tx(A)}, \\qquad B = ${tx(B)}`), show(`A \\cap B = ${tx(cap(A, B)!)}, \\quad A \\setminus B = ${tx(mk(n(c - r), n(left), false, false))}`), show(`B \\setminus A = ${tx(mk(n(c + r), n(c2 + r2), true, true))}`), show(`B \\cap ${N} = ${setOf(nat)}`)),
    verify: () => left > c - r && left < c + r && c2 + r2 > c + r && nat.length > 0,
  }
}

/** p. 21, ex. 23 */
export function cmEqualSets(rng: Rng): Made {
  const c = nonZero(rng, -6, 6), d = int(rng, 2, 9), p = nonZero(rng, -7, 7)
  return {
    text: `Determinați $m, n \\in ${R}$, știind că $\\{x \\in ${R} \\mid |x${sgn(-c)}| \\le ${d}\\} = \\{x \\in ${R} \\mid x${sgn(p)} \\in [m, n]\\}$.`,
    solution: lines(show(`|x${sgn(-c)}| \\le ${d} \\Leftrightarrow x \\in [${c - d}, ${c + d}]`), show(`x${sgn(p)} \\in [m, n] \\Leftrightarrow x \\in [m${sgn(-p)}, n${sgn(-p)}]`), `Intervalele sunt egale când au aceleași capete: $m = ${c - d + p}$, $n = ${c + d + p}$.`),
    verify: () => Math.abs(c - d + p - p - c) === d && Math.abs(c + d + p - p - c) === d,
  }
}

/** p. 21, ex. 24 */
export function cmFindEnds(rng: Rng): Made {
  const a = int(rng, -9, -3), b = int(rng, 2, 7), c = a + int(rng, 1, 2), d = b - 1, p = b + int(rng, 1, 4), e = int(rng, a + 1, b - 1)
  const items: [string, string][] = shuffle(rng, [
    [`[m, +\\infty) \\cup [0, ${p}] = [${a}, +\\infty)`, `m = ${a}`],
    [`[m, n] \\cap [m, ${p}] = [${a}, ${b}]`, `m = ${a},\\ n = ${b}`],
    [`[m, n] \\cup (${c}, ${d}) = [${a}, ${b}]`, `m = ${a},\\ n = ${b}`],
    [`[m, ${p}] \\cap (${a}, n) = [${e}, ${b})`, `m = ${e},\\ n = ${b}`],
    [`(m, n] \\cap [${a - int(rng, 1, 5)}, n) = (${a}, ${b})`, `m = ${a},\\ n = ${b}`],
  ] as [string, string][]).slice(0, 3)
  return {
    text: lines(`Determinați numerele reale $m$ și $n$, știind că:`, ...items.map(([t], i) => `${'abc'[i]}) $${t}$`)),
    solution: lines('Comparăm capetele din stânga între ele, apoi pe cele din dreapta.', ...items.map(([, s], i) => `${'abc'[i]}) $${s}$`)),
    verify: () => a < c && d < b && b < p && a < e && e < b && c < d,
  }
}

/** p. 21, ex. 25 */
export function cmFindInterval(rng: Rng): Made {
  const p = int(rng, -8, -2), s = p + int(rng, 1, 3), q2 = s + int(rng, 2, 5), t = q2 + int(rng, 1, 4)
  const c = int(rng, -6, 0), e = c + int(rng, 1, 3), d = e + int(rng, 2, 4), g = d + int(rng, 1, 4)
  const J1 = mk(n(p), n(q2), false, true), I = mk(n(s), n(t), true, false), J2 = mk(n(c), n(d), false, true), K = mk(n(e), n(g), false, false)
  return {
    text: lines('Determinați, în fiecare caz, intervalul $I$ care îndeplinește ambele condiții:', `a) $I \\cup ${tx(J1)} = ${cupT(I, J1)}$ și $I \\cap ${tx(J1)} = ${capT(I, J1)}$`, `b) $I \\cap ${tx(J2)} = ${capT(K, J2)}$ și $I \\cup ${tx(J2)} = ${cupT(K, J2)}$`),
    solution: lines('Capetele intervalului $I$ sunt cele care apar în reuniune sau în intersecție și nu vin de la intervalul dat.', `a) $I = ${tx(I)}$`, `b) $I = ${tx(K)}$`),
    verify: () => p < s && s < q2 && q2 < t && c < e && e < d && d < g,
  }
}

/** p. 21, ex. 26 */
export function cmIntegerEnds(rng: Rng): Made {
  const k = int(rng, 2, 9), m = int(rng, -8, 4), w = int(rng, -8, 8), p = int(rng, 1, 4), c = p + int(rng, 1, 3), d = c + int(rng, 1, 3), h = d + int(rng, 1, 3)
  return {
    text: lines('Determinați numerele întregi $a$ și $b$ astfel încât:', `a) $(a, b) \\cap ${N} = \\{${k}\\}$`, `b) $[a, b] \\cap ${Z} = \\{${m};\\ ${m + 1}\\}$`, `c) $(a, b) \\cap ${Z} = \\{${w}\\}$`, `d) $[${p}, a] \\cap [b, ${h}] = [${c}, ${d}]$`),
    solution: lines(`a) $${k}$ este singurul număr natural din interval, deci $a = ${k - 1}$, $b = ${k + 1}$.`, `b) Capetele aparțin intervalului: $a = ${m}$, $b = ${m + 1}$.`, `c) Capetele nu aparțin: $a = ${w - 1}$, $b = ${w + 1}$.`, `d) $a = ${d}$, $b = ${c}$.`),
    verify: () => k >= 2 && p < c && c < d && d < h,
  }
}

// ---------- Aprofundare ----------

/** p. 21, ex. 27 */
export function cmBetween(rng: Rng): Made {
  const c = nonZero(rng, -8, 8), L = int(rng, -6, 4), H = L + int(rng, 4, 12)
  const u = int(rng, -5, 1), v = u + int(rng, 3, 8), s = u + v, w = v - u
  return {
    text: lines(`Determinați $m, n \\in ${R}$, știind că:`, `a) $[m, n] \\subset \\{x \\in ${R} \\mid ${L} \\le x${sgn(c)} \\le ${H}\\}$ și $\\{${L - c};\\ ${H - c}\\} \\subset [m, n]$`, `b) $\\{${u};\\ ${v}\\} \\subset [m, n] \\subset \\{x \\in ${R} \\mid |${X([2, -s])}| \\le ${w}\\}$`),
    solution: lines(`a) Mulțimea din dreapta este $[${L - c}, ${H - c}]$. Intervalul $[m, n]$ este inclus în ea și îi conține ambele capete, deci $m = ${L - c}$, $n = ${H - c}$.`, `b) $|${X([2, -s])}| \\le ${w} \\Leftrightarrow ${s - w} \\le 2x \\le ${s + w} \\Leftrightarrow x \\in [${u}, ${v}]$. La fel, $m = ${u}$, $n = ${v}$.`),
    verify: () => s - w === 2 * u && s + w === 2 * v,
  }
}

/** p. 21, ex. 28 */
export function cmEvenSum(rng: Rng): Made {
  const k = int(rng, 6, 60), lo = k * k - k + 1, hi = k * k + k + 1, sum = k ** 3 + k
  return {
    text: `Calculați suma numerelor pare din intervalul $[${lo}, ${hi}]$.`,
    solution: lines(`Primul număr par este $${lo + 1}$, iar ultimul $${hi - 1}$. Sunt $\\frac{${hi - 1} - ${lo + 1}}{2} + 1 = ${k}$ numere pare.`, show(`S = \\frac{${k} \\cdot (${lo + 1} + ${hi - 1})}{2} = ${sum}`)),
    verify: () => range(lo, hi).filter((x) => x % 2 === 0).reduce((a, x) => a + x, 0) === sum,
  }
}

/** p. 22, ex. 30 */
export function cmSumBelongs(rng: Rng): Made {
  const k = int(rng, 8, 99), step = pick(rng, [1, 2]), last = step === 1 ? k : 2 * k - 1
  const num = k, den = step === 1 ? k + 1 : 2 * k + 1, v = num / den
  const lo = step === 1 ? pick(rng, [f(1, 2), f(51, 100), f(9, 10), f(19, 20)]) : pick(rng, [f(1, 4), f(2, 5), f(12, 25), f(1, 2)])
  const hi = step === 1 ? pick(rng, [f(9, 10), f(19, 20), f(99, 100), f(11, 10)].filter((e) => e.v > lo.v)) : pick(rng, [f(49, 100), f(1, 2), f(3, 4)].filter((e) => e.v > lo.v))
  const I = mk(lo, hi, true, rng() < 0.5), yes = inside(I, v)
  const first = step === 1 ? `${fr(1, '1 \\cdot 2')} + ${fr(1, '2 \\cdot 3')}` : `${fr(1, '1 \\cdot 3')} + ${fr(1, '3 \\cdot 5')}`
  return {
    text: `Stabiliți dacă numărul $a = ${first} + \\ldots + ${fr(1, `${last} \\cdot ${last + step}`)}$ aparține intervalului $${tx(I)}$.`,
    solution: lines(`Descompunem fiecare termen: $${fr(1, `k(k + ${step})`)} = ${step === 1 ? '' : `${fr(1, 2)}\\left(`}${fr(1, 'k')} - ${fr(1, `k + ${step}`)}${step === 1 ? '' : '\\right)'}$. Termenii se reduc:`, show(`a = ${step === 1 ? '' : `${fr(1, 2)}\\left(`}1 - ${fr(1, last + step)}${step === 1 ? '' : '\\right)'} = ${q(num, den)}`), `${yes ? 'Numărul aparține' : 'Numărul nu aparține'} intervalului $${tx(I)}$.`),
    verify: () => Math.abs(range(0, k - 1).reduce((s, i) => s + 1 / ((1 + step * i) * (1 + step * (i + 1))), 0) - v) < 1e-9,
  }
}

/** p. 22, ex. 33 */
export function cmOhm(rng: Rng): Made {
  const res = pick(rng, [20, 25, 40, 50]), u = 5 * int(rng, 40, 45), v = u + 5 * int(rng, 1, 4)
  return {
    text: `Legea lui Ohm spune că $I = \\frac{U}{R}$, unde $I$ este intensitatea curentului (în amperi), $U$ tensiunea (în volți) și $R$ rezistența (în ohmi). Un aparat are rezistența de $${res}$ de ohmi, iar tensiunea variază între $${u}$ V și $${v}$ V. Determinați intervalul în care ia valori intensitatea curentului.`,
    solution: lines(`Din $${u} \\le U \\le ${v}$ și $U = ${res} \\cdot I$, împărțind la $${res}$:`, show(`I \\in [${dec(u / res)};\\ ${dec(v / res)}] \\text{ (amperi)}`)),
    verify: () => u < v,
  }
}

/** p. 22, ex. 34 */
export function cmGas(rng: Rng): Made {
  const k = int(rng, 12, 40), t = 5 * int(rng, 1, 6), w = t + 5 * int(rng, 2, 8), lo = k * (t + 273.15), hi = k * (w + 273.15)
  return {
    text: `Volumul unui gaz, măsurat în cm³, este de ${de(k)} ori mai mare decât temperatura lui absolută $T$, măsurată în kelvini, unde $T = t + 273{,}15$, iar $t$ este temperatura în grade Celsius. Temperatura variază de la $${t}$ °C la $${w}$ °C. Determinați intervalul în care ia valori volumul gazului.`,
    solution: lines(`Temperatura absolută: $${dec(t + 273.15)} \\le T \\le ${dec(w + 273.15)}$.`, `Înmulțim cu $${k}$:`, `$V \\in [${dec(lo)};\\ ${dec(hi)}]$ (cm³).`),
    verify: () => Math.abs(hi - lo - k * (w - t)) < 1e-6,
  }
}

/** p. 22, ex. 35 */
export function cmCommission(rng: Rng): Made {
  const base = 10 * int(rng, 3, 8), pc = pick(rng, [20, 30, 40, 50]), a = 50 * int(rng, 3, 8), b = 100 * int(rng, 15, 30), price = 100 * int(rng, 20, 60), add = 100 * int(rng, 4, 14)
  const c = (v: number) => base + (pc * v) / 100
  return {
    text: lines(`Un vânzător de mașini primește, pentru fiecare mașină vândută, un comision de $${base}$ de euro plus $${pc}\\%$ din suma adăugată peste prețul cerut de proprietar. Suma adăugată este între $${a}$ de euro și $${b}$ de euro.`, `a) O mașină pentru care proprietarul cere $${price}$ de euro se vinde cu $${price + add}$ de euro. Calculați comisionul.`, 'b) Determinați intervalul în care ia valori comisionul pentru o vânzare.'),
    solution: lines(`a) Suma adăugată este $${price + add} - ${price} = ${add}$, deci comisionul este $${base} + ${pc}\\% \\cdot ${add} = ${c(add)}$ euro.`, `b) Din $${a} \\le v \\le ${b}$ rezultă $${(pc * a) / 100} \\le ${pc}\\% \\cdot v \\le ${(pc * b) / 100}$, deci comisionul este în intervalul $[${c(a)}, ${c(b)}]$.`),
    verify: () => Number.isInteger(c(a)) && Number.isInteger(c(b)) && Number.isInteger(c(add)) && a < b,
  }
}

/** p. 22, ex. 36 */
export function cmGenes(rng: Rng): Made {
  const bac = 100 * int(rng, 1, 5), p = 5 * int(rng, 2, 5), P = 10 * int(rng, 10, 25), g = int(rng, 3, 7), G = g + int(rng, 2, 5), pc = pick(rng, [45, 55, 60, 65, 75, 80])
  const lo = (bac * p * g * pc) / 100, hi = (bac * P * G * pc) / 100
  return {
    text: `Într-o cultură sunt $${bac}$ de bacterii. Fiecare bacterie are un număr de plasmide din intervalul $[${p}, ${P}]$, iar fiecare plasmidă are de la $${g}$ la $${G}$ gene. Numai $${pc}\\%$ dintre gene sunt funcționale. Determinați numărul minim și numărul maxim de gene funcționale din cultură.`,
    solution: lines(`Minimul se obține cu cele mai mici valori: $${bac} \\cdot ${p} \\cdot ${g} = ${bac * p * g}$ gene, iar $${pc}\\%$ din ele înseamnă $${lo}$.`, `Maximul se obține cu cele mai mari valori: $${bac} \\cdot ${P} \\cdot ${G} = ${bac * P * G}$ gene, iar $${pc}\\%$ din ele înseamnă $${hi}$.`),
    verify: () => Number.isInteger(lo) && Number.isInteger(hi) && lo < hi,
  }
}

export const KINDS: Kind8[] = [
  { id: 'viii-cm-intervals', joins: 'viii-intervals', label: '', topic: 'Algebră', forms: {
    1: [cmAxis, cmWords, cmRelations, cmMemberMany, cmPointOps, cmChoice],
    2: [cmTruthRadical, cmExtremes, cmChoiceRadical, cmModulusLe, cmModulusGe, cmLength, cmUnbounded, cmCardinal, cmModulusOps, cmEqualSets, cmFindEnds, cmFindInterval, cmIntegerEnds],
    3: [cmBetween, cmEvenSum, cmSumBelongs, cmOhm, cmGas, cmCommission, cmGenes],
  } },
]
