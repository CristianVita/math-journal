// Clubul matematicienilor VIII, part I, chapter I: the evaluation tests (pp. 33–34) and the portfolio sheet A1 (pp. 35–36).
// A short item of the sheet is one form; a problem of a test stays whole, with its sub-points. General proofs are skipped.
import { de, gcd, int, nonZero, pick, shuffle, type Rng } from './tex'
import type { Made } from './generators'
import { N, R, Z, cf, fr, lines, q, range, sgn, type Kind8 } from './alg8'
import { capT, choose, dec, mk, n, rt, tx } from './grade8cm2'

const L = (i: number) => 'abcdefgh'[i]
const items = (l: string[]) => l.map((t, i) => `${L(i)}) ${t}`)
const AF = (v: boolean) => (v ? 'adevărat (**A**)' : 'fals (**F**)')
const sum = (l: number[]) => l.reduce((s, v) => s + v, 0)

// ---------- sets ----------

/** p. 35, ex. 2a */
export function cmtMember(rng: Rng): Made {
  const k = int(rng, 6, 12), r = int(rng, 1, k - 1), truth = rng() < 0.5
  const m = k * int(rng, 5, 12) + r + (truth ? 0 : pick(rng, [1, -1]))
  const is = (m - r) % k === 0
  return {
    text: `Adevărat sau fals: numărul ${m} este element al mulțimii $A = \\{x \\mid x = ${k}k + ${r},\\ k \\in ${Z}\\}$.`,
    solution: lines(`Căutăm $k \\in ${Z}$ cu $${k}k + ${r} = ${m}$, adică $${k}k = ${m - r}$.`, is ? `$k = ${(m - r) / k} \\in ${Z}$, deci enunțul este ${AF(true)}.` : `${m - r} nu se divide cu ${k}, deci enunțul este ${AF(false)}.`),
    verify: () => is === range(-200, 200).some((t) => k * t + r === m),
  }
}

/** p. 35, ex. 2b */
export function cmtModCount(rng: Rng): Made {
  const c = int(rng, 4, 30), strict = rng() < 0.4, truth = rng() < 0.5
  const count = strict ? 2 * c - 1 : 2 * c + 1
  const said = truth ? count : pick(rng, [2 * c, strict ? 2 * c + 1 : 2 * c - 1, c])
  return {
    text: `Adevărat sau fals: mulțimea $A = \\{x \\in ${Z} \\mid |x| ${strict ? '<' : '\\le'} ${c}\\}$ are ${de(said)} elemente.`,
    solution: lines(`$|x| ${strict ? '<' : '\\le'} ${c}$ înseamnă $x \\in ${strict ? '(' : '['}-${c}, ${c}${strict ? ')' : ']'}$, deci $x$ merge de la $${strict ? 1 - c : -c}$ la $${strict ? c - 1 : c}$ (inclusiv 0).`, `Sunt $${count}$ numere întregi, deci enunțul este ${AF(said === count)}.`),
    verify: () => range(-100, 100).filter((x) => (strict ? Math.abs(x) < c : Math.abs(x) <= c)).length === count,
  }
}

/** p. 33, test 1, ex. 1 */
export function cmtListSet(rng: Rng): Made {
  const whole = int(rng, 1, 3), den = pick(rng, [2, 4, 5]), num = int(rng, 1, 2) * den + 1
  const s = pick(rng, [2, 3, 5, 7]), add = int(rng, 4, 6), h = den, t = num
  const els: { t: string; v: number; rat: string | null; neg?: boolean }[] = [
    { t: String(whole), v: whole, rat: String(whole) },
    { t: q(-num, den), v: -num / den, rat: q(-num, den) },
    { t: `\\sqrt{${s}}`, v: Math.sqrt(s), rat: null },
    { t: `${add} + \\sqrt{4}`, v: add + 2, rat: String(add + 2) },
    { t: '\\pi', v: Math.PI, rat: null },
    { t: '0', v: 0, rat: '0' },
    { t: `\\sqrt{${fr(t * t, h * h)}}`, v: t / h, rat: q(t, h) },
  ]
  const up = [...els].sort((a, b) => a.v - b.v)
  const rats = up.filter((e) => e.rat !== null)
  const minus = (e: (typeof els)[number]) => (e.v === 0 ? '0' : e.v < 0 ? e.t.slice(1) : e.t.includes('+') ? `-${add} - \\sqrt{4}` : `-${e.t}`)
  const both = els.filter((e) => els.some((o) => Math.abs(o.v + e.v) < 1e-9))
  return {
    text: lines(`Se consideră mulțimea $A = \\left\\{${shuffle(rng, els).map((e) => e.t).join(';\\ ')}\\right\\}$.`, ...items([
      `Scrieți elementele mulțimii $A \\cap \\mathbb{Q}$.`,
      `Ordonați crescător numerele din mulțimea $A$.`,
      `Scrieți elementele mulțimii $B = \\{x \\in ${R} \\mid -x \\in A\\}$.`,
      `Scrieți elementele mulțimii $C = \\{x \\in A \\mid -x \\in A\\}$.`,
    ])),
    solution: lines(...items([
      `$\\sqrt{4} = 2$ și $\\sqrt{${fr(t * t, h * h)}} = ${q(t, h)}$, deci $A \\cap \\mathbb{Q} = \\left\\{${rats.map((e) => e.rat).join(';\\ ')}\\right\\}$.`,
      `$${up.map((e) => e.t).join(' < ')}$.`,
      `$B$ conține opusele elementelor lui $A$: $B = \\left\\{${up.map(minus).join(';\\ ')}\\right\\}$.`,
      `Doar ${both.length === 1 ? 'numărul 0 are' : 'aceste numere au'} și opusul în $A$: $C = \\left\\{${both.map((e) => e.t).join(';\\ ')}\\right\\}$.`,
    ])),
    verify: () => both.every((e) => els.some((o) => Math.abs(o.v + e.v) < 1e-9)) && rats.length === 5 && up.every((e, i) => i === 0 || e.v > up[i - 1].v),
  }
}

/** p. 33, test 2, ex. 2 */
export function cmtFractionSet(rng: Rng): Made {
  const d = pick(rng, [12, 18, 20, 24, 28, 36, 40, 44, 48, 50, 52, 56, 60, 72, 80, 84, 96, 100])
  const total = (d - 1) / 2, keep = (d - 2) / 2, cut = d / 2
  let m = 0
  while (((m + 1) * (m + 2)) / 2 <= cut) m++
  let rest = d
  while (rest % 2 === 0) rest /= 2
  while (rest % 5 === 0) rest /= 5
  // k/d has a finite expansion when the reduced denominator has only 2 and 5
  const finite = range(1, d - 1).filter((k) => {
    let r = d / gcd(k, d)
    while (r % 2 === 0) r /= 2
    while (r % 5 === 0) r /= 5
    return r === 1
  })
  const squares = range(1, d - 1).filter((k) => {
    const g = gcd(k, d), a = k / g, b = d / g
    return Number.isInteger(Math.sqrt(a)) && Number.isInteger(Math.sqrt(b))
  })
  const removed = [...range(1, m - 1), cut - (m * (m - 1)) / 2]
  return {
    text: lines(`Se consideră mulțimea $F = \\left\\{\\left.${fr('k', d)} \\ \\right|\\ k \\in ${N}^*,\\ k < ${d}\\right\\}$.`, ...items([
      'Calculați suma elementelor mulțimii $F$.',
      `Determinați numărul maxim de elemente care pot fi eliminate din $F$ astfel încât suma celor rămase să fie egală cu $${q(d - 2, 2)}$.`,
      'Câte numere din $F$ pot fi scrise ca fracții zecimale finite?',
      'Găsiți numerele din $F$ care sunt pătrate de numere raționale.',
    ])),
    solution: lines(...items([
      `$${fr(`1 + 2 + \\ldots + ${d - 1}`, d)} = ${fr(`${d - 1} \\cdot ${d}`, `2 \\cdot ${d}`)} = ${q(d - 1, 2)}$.`,
      `Suma elementelor eliminate este $${q(d - 1, 2)} - ${q(d - 2, 2)} = ${q(1, 2)} = ${fr(cut, d)}$, deci suma numărătorilor lor este ${cut}. Ca să fie cât mai multe, luăm numărători cât mai mici: $1 + 2 + \\ldots + ${m} = ${(m * (m + 1)) / 2} \\le ${cut} < ${((m + 1) * (m + 2)) / 2}$. Se pot elimina cel mult **${m}** elemente, de exemplu cele cu numărătorii $${removed.join(', ')}$.`,
      rest === 1 ? `$${d}$ are doar factorii 2 și 5, deci toate cele **${finite.length}** numere sunt zecimale finite.` : `Fracția ireductibilă trebuie să aibă la numitor doar factorii 2 și 5, deci $k$ se divide cu ${rest}: **${finite.length}** numere.`,
      squares.length ? `Fracția ireductibilă trebuie să aibă numărătorul și numitorul pătrate perfecte: $${squares.map((k) => `${fr(k, d)} = \\left(${q(Math.round(Math.sqrt(k / gcd(k, d))), Math.round(Math.sqrt(d / gcd(k, d))))}\\right)^2`).join(',\\ ')}$.` : 'Niciun element nu este pătratul unui număr rațional.',
    ])),
    verify: () => sum(range(1, d - 1)) / d === total && total - sum(removed) / d === keep && new Set(removed).size === m && removed.every((k) => k >= 1 && k < d) && finite.every((k) => Math.abs((k / d) * 1e6 - Math.round((k / d) * 1e6)) < 1e-6),
  }
}

/** p. 34, test 3, ex. 2 */
export function cmtPeriodicSet(rng: Rng): Made {
  const a = int(rng, 1, 3), b = int(rng, 7, 9)
  const pairs = range(a, b).flatMap((x) => range(x + 1, b).filter((y) => x + y === 10).map((y) => [x, y]))
  const [x, y] = pick(rng, pairs)
  return {
    text: lines(`Se consideră mulțimea $M = \\{\\overline{n{,}(n)} \\mid n \\in ${N},\\ ${a} \\le n \\le ${b}\\}$.`, ...items([
      'Arătați că, oricare ar fi $x \\in M$, numărul $9x$ este natural și divizibil cu 10.',
      'Dați exemplu de două numere diferite din $M$ a căror sumă este pătratul unui număr rațional pozitiv, notat cu $r$.',
      'Arătați că $r \\in M$.',
    ])),
    solution: lines(...items([
      `$\\overline{n{,}(n)} = n + ${fr('n', 9)} = ${fr('10n', 9)}$, deci $9x = 10n$, divizibil cu 10.`,
      `$${x}{,}(${x}) + ${y}{,}(${y}) = ${fr(`10 \\cdot ${x} + 10 \\cdot ${y}`, 9)} = ${fr(100, 9)} = \\left(${fr(10, 3)}\\right)^2$.`,
      `$r = ${fr(10, 3)} = 3{,}(3)$, care este în $M$ (pentru $n = 3$).`,
    ])),
    verify: () => range(a, b).every((v) => Math.abs(Number(`${v}.${String(v).repeat(12)}`) - (10 * v) / 9) < 1e-9) && x !== y && (10 * (x + y)) / 9 === 100 / 9 && a <= 3 && b >= 3,
  }
}

// ---------- intervals ----------

/** p. 35, ex. 3a */
export function cmtIntSum(rng: Rng): Made {
  const a = -int(rng, 2, 6), b = int(rng, 3, 9), l = rng() < 0.6, r = rng() < 0.6
  const list = range(l ? a : a + 1, r ? b : b - 1), s = sum(list)
  const [row, letter] = choose(rng, String(s), [a, b, 0, a + b, s + a, s + b, s + 1, -s].map(String))
  return {
    text: lines(`Suma numerelor întregi din intervalul $${l ? '[' : '('}${a}, ${b}${r ? ']' : ')'}$ este egală cu:`, row),
    solution: lines(`Numerele întregi din interval sunt $${list.join(', ').replace(/, /g, ';\\ ')}$.`, `Numerele opuse se reduc, iar suma este $${s}$. Răspuns corect: **${letter}**.`),
    verify: () => sum(range(-20, 20).filter((x) => (l ? x >= a : x > a) && (r ? x <= b : x < b))) === s,
  }
}

/** p. 35, ex. 2c */
export function cmtUnionTF(rng: Rng): Made {
  const a = -int(rng, 2, 9), b = int(rng, 2, 9), c = int(rng, a + 1, b - 1), truth = rng() < 0.5
  const right = `(-\\infty, ${b}]`
  const said = truth ? right : `[${a}, ${c}]`
  return {
    text: `Adevărat sau fals: $[${a}, ${b}] \\cup (-\\infty, ${c}] = ${said}$.`,
    solution: lines(`Cele două intervale au puncte comune (de la $${a}$ la $${c}$), iar reuniunea lor le cuprinde pe amândouă: $[${a}, ${b}] \\cup (-\\infty, ${c}] = ${right}$.`, `Enunțul este ${AF(truth)}. $[${a}, ${c}]$ este intersecția lor.`),
    verify: () => [a - 3, a, c, c + 0.5, b, b + 0.5].every((x) => ((x >= a && x <= b) || x <= c) === x <= b),
  }
}

/** p. 35, ex. 1c */
export function cmtRootsCap(rng: Rng): Made {
  const [s, t] = pick(rng, [[2, 5], [2, 3], [3, 2], [5, 2], [2, 7], [7, 3], [3, 5]])
  const a = int(rng, 2, 9), b = int(rng, 2, 9)
  const u = mk(null, rt(a, s), false, true), v = mk(rt(b, t), null, true, false)
  const meets = a * a * s > b * b * t
  return {
    text: `Calculați intersecția intervalelor $\\left(-\\infty, ${a}\\sqrt{${s}}\\right]$ și $\\left[${b}\\sqrt{${t}}, +\\infty\\right)$.`,
    solution: lines(`Comparăm capetele băgând factorii sub radical: $${a}\\sqrt{${s}} = \\sqrt{${a * a * s}}$ și $${b}\\sqrt{${t}} = \\sqrt{${b * b * t}}$.`, meets ? `Cum $\\sqrt{${b * b * t}} < \\sqrt{${a * a * s}}$, intersecția este $${capT(u, v)}$.` : `Cum $\\sqrt{${b * b * t}} > \\sqrt{${a * a * s}}$, intervalele nu au elemente comune: intersecția este $\\varnothing$.`),
    verify: () => meets === b * Math.sqrt(t) < a * Math.sqrt(s),
  }
}

/** p. 34, test 4, ex. 1 a–c */
export function cmtTwoSets(rng: Rng): Made {
  const c = int(rng, 2, 8), a = -int(rng, 1, c - 1), b = c + int(rng, 1, 6)
  const A = mk(n(a), n(b), true, true), B = mk(n(-c), n(c), true, true)
  return {
    text: lines(`Se consideră mulțimile $A = \\{x \\in ${R} \\mid ${a} \\le x \\le ${b}\\}$ și $B = \\{x \\in ${R} \\mid |x| \\le ${c}\\}$.`, ...items([
      `Determinați numărul de elemente ale mulțimii $A \\cap ${Z}$.`,
      'Scrieți mulțimile $A$ și $B$ sub formă de interval.',
      'Calculați $A \\cup B$, $A \\cap B$, $A \\setminus B$ și $B \\setminus A$.',
    ])),
    solution: lines(...items([
      `$A \\cap ${Z} = \\{${a}; ${a + 1}; \\ldots; ${b}\\}$ are $${b} - (${a}) + 1 = ${b - a + 1}$ elemente.`,
      `$A = ${tx(A)}$, $B = ${tx(B)}$.`,
      `$A \\cup B = [${-c}, ${b}]$, $A \\cap B = [${a}, ${c}]$, $A \\setminus B = (${c}, ${b}]$, $B \\setminus A = [${-c}, ${a})$.`,
    ])),
    verify: () => range(-30, 30).every((x) => {
      const p = x / 2, inA = p >= a && p <= b, inB = Math.abs(p) <= c
      return (inA || inB) === (p >= -c && p <= b) && (inA && inB) === (p >= a && p <= c) && (inA && !inB) === (p > c && p <= b) && (inB && !inA) === (p >= -c && p < a)
    }),
  }
}

/** p. 36, ex. 4 */
export function cmtModSets(rng: Rng): Made {
  const k = int(rng, 2, 3)
  // A = {|kx + s| ≤ m'}: ends chosen whole
  const lo = -int(rng, 2, 5), hi = lo + int(rng, 3, 7)
  const s = -(k * (lo + hi)) / 2, rad = (k * (hi - lo)) / 2
  if (!Number.isInteger(s) || !Number.isInteger(rad) || s === 0) return cmtModSets(rng)
  const d = int(rng, 2, 3), e = nonZero(rng, -4, 4), c = int(rng, lo - 3, hi - 1), f = c + int(rng, 2, 6)
  if (c === lo || f === hi || f <= lo) return cmtModSets(rng)
  const u = (c + e) / d, v = (f + e) / d
  if (!Number.isInteger(u) || !Number.isInteger(v)) return cmtModSets(rng)
  const A = mk(n(lo), n(hi), true, true), B = mk(n(c), n(f), false, true)
  const inA = (x: number) => Math.abs(k * x + s) <= rad
  const inB = (x: number) => (x + e) / d > u && (x + e) / d <= v
  const union = mk(n(Math.min(lo, c)), n(Math.max(hi, f)), lo < c, true)
  const inter = mk(n(Math.max(lo, c)), n(Math.min(hi, f)), c < lo, true)
  const aOnly = [lo <= c ? `[${lo}, ${c}]` : '', hi > f ? `(${f}, ${hi}]` : ''].filter(Boolean).join(' \\cup ') || '\\varnothing'
  const bOnly = [c < lo ? `(${c}, ${lo})` : '', f > hi ? `(${hi}, ${f}]` : ''].filter(Boolean).join(' \\cup ') || '\\varnothing'
  const has = (t: string, x: number) => t !== '\\varnothing' && t.split(' \\cup ').some((p) => {
    const [a, b] = p.slice(1, -1).split(', ').map(Number)
    return (p[0] === '[' ? x >= a : x > a) && (p.endsWith(']') ? x <= b : x < b)
  })
  return {
    text: `Se dau mulțimile $A = \\{x \\in ${R} \\mid |${k}x${sgn(s)}| \\le ${rad}\\}$ și $B = \\left\\{x \\in ${R} \\ \\middle|\\ ${u} < ${fr(`x${sgn(e)}`, d)} \\le ${v}\\right\\}$. Calculați $A \\cup B$, $A \\cap B$, $A \\setminus B$ și $B \\setminus A$.`,
    solution: lines(
      `$|${k}x${sgn(s)}| \\le ${rad} \\iff ${-rad} \\le ${k}x${sgn(s)} \\le ${rad}$, deci $A = ${tx(A)}$.`,
      `$${u} < ${fr(`x${sgn(e)}`, d)} \\le ${v} \\iff ${u * d} < x${sgn(e)} \\le ${v * d}$, deci $B = ${tx(B)}$.`,
      `$A \\cup B = ${tx(union)}$, $A \\cap B = ${tx(inter)}$, $A \\setminus B = ${aOnly}$, $B \\setminus A = ${bOnly}$.`,
    ),
    verify: () => range(-80, 80).every((t) => {
      const x = t / 4, a = inA(x), b = inB(x)
      return has(tx(union), x) === (a || b) && has(tx(inter), x) === (a && b) && has(aOnly, x) === (a && !b) && has(bOnly, x) === (b && !a)
    }),
  }
}

/** p. 33, test 1, ex. 2 */
export function cmtAbsM(rng: Rng): Made {
  const m = int(rng, 3, 40), rel = rng() < 0.7 ? '\\le' : '<'
  const count = rel === '<' ? 2 * m - 1 : 2 * m + 1
  const b = q(1, m)
  return {
    text: lines(`Se consideră mulțimea $M = \\{x \\in ${R} \\mid |x| ${rel} ${m}\\}$.`, ...items([
      'Scrieți mulțimea $M$ sub formă de interval.',
      `Determinați numărul elementelor mulțimii $M \\cap ${Z}$.`,
      `Determinați cel mai mare număr real pozitiv $b$ pentru care, oricare ar fi $x \\in (-b, b) \\setminus \\{0\\}$, avem $${fr(1, 'x')} \\notin M$.`,
    ])),
    solution: lines(...items([
      `$M = ${rel === '<' ? `(${-m}, ${m})` : `[${-m}, ${m}]`}$.`,
      `Numerele întregi din $M$ sunt în număr de $${count}$.`,
      `$${fr(1, 'x')} \\notin M$ înseamnă $\\left|${fr(1, 'x')}\\right| ${rel === '<' ? '\\ge' : '>'} ${m}$, adică $|x| ${rel === '<' ? '\\le' : '<'} ${b}$. Intervalul $(-b, b)$ trebuie să respecte asta, deci cel mai mare $b$ este $${b}$.`,
    ])),
    verify: () => {
      const inM = (v: number) => (rel === '<' ? Math.abs(v) < m : Math.abs(v) <= m)
      return range(-99, 99).filter((t) => t !== 0).every((t) => !inM(1 / ((t / 100) / m))) && inM(1 / (1.01 / m))
    },
  }
}

/** p. 34, test 4, ex. 1 d */
export function cmtModSubset(rng: Rng): Made {
  const p = int(rng, 2, 6), s = nonZero(rng, -5, 5), r = int(rng, 2, 5), t = int(rng, 2, 7), c = int(rng, 1, 6)
  const lo = (s - t * r) / p, hi = (s + t * r) / p
  const truth = lo <= -c && c <= hi
  return {
    text: `Fie $B = \\{x \\in ${R} \\mid |x| \\le ${c}\\}$ și $C = \\left\\{x \\in ${R} \\ \\middle|\\ \\left|${fr(`${p}x${sgn(-s)}`, r)}\\right| \\le ${t}\\right\\}$. Stabiliți dacă $B \\subset C$.`,
    solution: lines(`$B = [${-c}, ${c}]$.`, `$\\left|${fr(`${p}x${sgn(-s)}`, r)}\\right| \\le ${t} \\iff |${p}x${sgn(-s)}| \\le ${t * r} \\iff ${-t * r} \\le ${p}x${sgn(-s)} \\le ${t * r}$, deci $C = \\left[${q(s - t * r, p)}, ${q(s + t * r, p)}\\right]$.`, truth ? '$[' + `${-c}, ${c}]$ este cuprins în $C$, deci $B \\subset C$ este **adevărat**.` : `Capătul $${lo > -c ? -c : c}$ al lui $B$ nu este în $C$, deci $B \\subset C$ este **fals**.`),
    verify: () => truth === range(-4 * c, 4 * c).every((k) => Math.abs((p * (k / 4) - s) / r) <= t),
  }
}

// ---------- inequalities ----------

/** p. 35, ex. 1d */
export function cmtLinFill(rng: Rng): Made {
  const a = int(rng, 2, 7), b = int(rng, 2, 9), k = int(rng, 1, 5), d = int(rng, 2, 5)
  const c = k * d + 1, e = d * int(rng, 3, 7)
  const rel = pick(rng, ['<', '\\le'])
  // -(a/b) x - c/e  rel  0
  const x0 = q(-c * b, e * a)
  const [l, r] = x0.includes('frac') ? ['\\left', '\\right'] : ['', '']
  const sol = rel === '<' ? `${l}(${x0}, +\\infty${r})` : `${l}[${x0}, +\\infty${r})`
  return {
    text: `Determinați mulțimea soluțiilor reale ale inecuației $-${fr(a, b)}x - ${fr(c, e)} ${rel} 0$.`,
    solution: lines(`$-${fr(a, b)}x ${rel} ${fr(c, e)}$. Înmulțim cu $-${fr(b, a)}$ (număr negativ, semnul se schimbă): $x ${rel === '<' ? '>' : '\\ge'} ${x0}$.`, `$S = ${sol}$.`),
    verify: () => {
      const z = (-c * b) / (e * a), ok = (x: number) => (rel === '<' ? -(a / b) * x - c / e < 0 : -(a / b) * x - c / e <= 1e-12)
      return ok(z + 0.01) && !ok(z - 0.01)
    },
  }
}

/** p. 35, ex. 2d */
export function cmtIneqTF(rng: Rng): Made {
  const x = -int(rng, 1, 5), a = int(rng, 2, 5), b = int(rng, 1, 3), c = int(rng, 1, 7), d = int(rng, 2, 5), e = int(rng, 1, 9)
  const value = a * (b * x - c) - d * (e - x)
  const rel = pick(rng, ['<', '>'])
  const truth = rel === '<' ? value < 0 : value > 0
  if (value === 0) return cmtIneqTF(rng)
  return {
    text: `Adevărat sau fals: $x = ${x}$ este soluție a inecuației $${a}(${cf(b)}x - ${c}) - ${d}(${e} - x) ${rel} 0$.`,
    solution: lines(`Înlocuim: $${a} \\cdot (${b === 1 ? '' : `${b} \\cdot `}(${x}) - ${c}) - ${d} \\cdot (${e} - (${x})) = ${value}$.`, `$${value} ${rel} 0$ este ${truth ? 'adevărat' : 'fals'}, deci enunțul este ${AF(truth)}.`),
    verify: () => truth === (rel === '<' ? a * (b * x - c) < d * (e - x) : a * (b * x - c) > d * (e - x)),
  }
}

/** p. 35, ex. 3b */
export function cmtShiftSet(rng: Rng): Made {
  const c = nonZero(rng, -5, 5), a = -int(rng, 2, 6), b = int(rng, 0, 4)
  const right = `[${a + c}, ${b + c}]`
  const [row, letter] = choose(rng, right, [`(${a + c}, ${b + c})`, `[${a - c}, ${b - c}]`, `\\{${a + c}, ${b + c}\\}`, `\\{${range(a + c + 1, b + c).join(', ')}\\}`, `[${a}, ${b}]`])
  return {
    text: lines(`Mulțimea $A = \\{x \\in ${R} \\mid ${a} \\le x${sgn(-c)} \\le ${b}\\}$ este egală cu:`, row),
    solution: lines(`Adunăm $${c}$ în toți membrii: $${a + c} \\le x \\le ${b + c}$, deci $A = ${right}$. Răspuns corect: **${letter}**.`),
    verify: () => range(-60, 60).every((t) => { const x = t / 4; return (x - c >= a && x - c <= b) === (x >= a + c && x <= b + c) }),
  }
}

/** p. 35, ex. 3c */
export function cmtFracSign(rng: Rng): Made {
  const k = int(rng, 2, 9), a = int(rng, 3, 15), b = nonZero(rng, -40, 40)
  const x0 = q(-b, a)
  const [l, r] = x0.includes('frac') ? ['\\left', '\\right'] : ['', '']
  const right = `${l}(-\\infty, ${x0}${r})`
  const opp = q(b, a)
  const [row, letter] = choose(rng, right, [`${l}(${x0}, +\\infty${r})`, `${l}(-\\infty, ${x0}${r}]`, `\\left(-\\infty, ${opp}\\right)`, `\\left[${x0}, +\\infty\\right)`])
  return {
    text: lines(`Mulțimea soluțiilor inecuației $-${fr(k, `${a}x${sgn(b)}`)} \\ge 0$ este:`, row),
    solution: lines(`Fracția $${fr(k, `${a}x${sgn(b)}`)}$ are numărătorul pozitiv, iar $-${fr(k, `${a}x${sgn(b)}`)} \\ge 0$ cere ca numitorul să fie negativ (nu poate fi 0).`, `$${a}x${sgn(b)} < 0 \\iff x < ${x0}$, deci $S = ${right}$. Răspuns corect: **${letter}**.`),
    verify: () => { const z = -b / a; return -k / (a * (z - 1) + b) >= 0 && -k / (a * (z + 1) + b) < 0 },
  }
}

/** p. 35, ex. 3d */
export function cmtAverage(rng: Rng): Made {
  const m = int(rng, 80, 92), need = int(rng, 90, 99)
  const s = 4 * m - need
  const a = int(rng, m - 5, m + 4), b = int(rng, m - 4, m + 5), c = s - a - b
  if (c < 60 || c > 100) return cmtAverage(rng)
  const who = pick(rng, ['Elena', 'Ilinca', 'Maria', 'Ana'])
  const [row, letter] = choose(rng, String(need), [need + 2, need - 2, need + 4, need - 4, m, 100].filter((v) => v <= 100).map(String))
  return {
    text: lines(`Pentru a primi un certificat, ${who} trebuie să obțină o medie de cel puțin ${de(m)} puncte la patru teste. La primele trei a primit ${a}, ${b}, respectiv ${de(c)} puncte. Punctajul minim pe care trebuie să îl obțină la ultimul test este:`, row),
    solution: lines(`Notăm cu $x$ punctajul de la ultimul test: $${fr(`${a} + ${b} + ${c} + x`, 4)} \\ge ${m}$.`, `$${s} + x \\ge ${4 * m}$, deci $x \\ge ${need}$. Răspuns corect: **${letter}**.`),
    verify: () => (a + b + c + need) / 4 >= m && (a + b + c + need - 1) / 4 < m,
  }
}

/** p. 33, test 2, ex. 1 */
export function cmtPeriodicTest(rng: Rng): Made {
  const w = int(rng, 1, 3), per = pick(rng, [9, 18, 27, 36, 45, 54, 63, 72])
  // −w,(per) = −(99w + per)/99
  const num = 99 * w + per, g = gcd(num, 99), P = num / g, D = 99 / g
  const v = -P / D
  const b = 2 * w + 1 > 0 ? w : 1
  const sol = Math.abs(v + b) < 0.25
  // 2(x+3) − q > 3x + 3/D
  const bound = q(6 * D + P - 3, D)
  const sq = v * v, ints = range(-200, 200).filter((x) => Math.abs(x + 1) <= sq)
  const [l, r] = bound.includes('frac') ? ['\\left', '\\right'] : ['', '']
  return {
    text: lines(`Se consideră numărul $q = -${w}{,}(${String(per).padStart(2, '0')})$.`, ...items([
      `Scrieți numărul $q$ ca fracție ireductibilă.`,
      `Verificați dacă $q$ este soluție a inecuației $|x + ${b}| < ${fr(1, 4)}$.`,
      `Determinați mulțimea $\\{n \\in ${Z} \\mid n \\le q < n + 1\\} \\cup \\{m \\in ${Z} \\mid m \\le -q < m + 1\\}$.`,
      `Rezolvați inecuația $2(x + 3) - q > 3x + ${fr(3, D)}$.`,
      `Determinați suma soluțiilor întregi ale inecuației $|x + 1| \\le q^2$.`,
    ])),
    solution: lines(...items([
      `$q = -${fr(`${w} \\cdot 99 + ${per}`, 99)} = -${fr(num, 99)} = -${fr(P, D)}$.`,
      `$|q + ${b}| = ${q(Math.abs(b * D - P), D)}$, care ${sol ? 'este' : 'nu este'} mai mic decât $${fr(1, 4)}$, deci $q$ ${sol ? 'este' : 'nu este'} soluție.`,
      `$${-w - 1} \\le q < ${-w}$ și $${w} \\le -q < ${w + 1}$, deci mulțimea este $\\{${-w - 1};\\ ${w}\\}$.`,
      `$2x + 6 + ${fr(P, D)} > 3x + ${fr(3, D)} \\iff x < ${bound}$, deci $S = ${l}(-\\infty, ${bound}${r})$.`,
      `$q^2 = ${q(P * P, D * D)}$, iar $-q^2 - 1 \\le x \\le q^2 - 1$. Soluțiile întregi sunt de la $${ints[0]}$ la $${ints[ints.length - 1]}$, cu suma $${sum(ints)}$.`,
    ])),
    verify: () => Math.abs(v + w + per / 99) < 1e-9 && Math.floor(v) === -w - 1 && Math.floor(-v) === w && 2 * ((6 * D + P - 3) / D - 0.01 + 3) - v > 3 * ((6 * D + P - 3) / D - 0.01) + 3 / D,
  }
}

/** p. 34, test 3, ex. 1 */
export function cmtRootTest(rng: Rng): Made {
  const s = pick(rng, [11, 13, 19, 21, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97])
  const k = Math.floor(Math.sqrt(s)), two = dec(Math.floor(Math.sqrt(s) * 100) / 100)
  const t = Math.floor(2 * Math.sqrt(s)), c = int(rng, 1, 3)
  const x1 = q(c + s, 4), x2 = q(c - s, 4)
  const d = two.split('{,}')[1].padEnd(2, '0')
  return {
    text: lines(`Se consideră numărul $a = \\sqrt{${s}}$.`, ...items([
      `Determinați numărul natural $n$ cu $n < a < n + 1$.`,
      'Determinați primele două zecimale ale numărului $a$.',
      `Scrieți cel mai mic număr întreg din mulțimea $A = \\{x \\in ${R} \\mid |x| \\le a\\}$.`,
      `Arătați că $a$ este soluție a inecuației $2x - ${t} > 0$.`,
      `Determinați numerele raționale $x$ pentru care $|4x - ${c}| = a^2$.`,
    ])),
    solution: lines(...items([
      `$${k * k} < ${s} < ${(k + 1) ** 2}$, deci $${k} < a < ${k + 1}$: $n = ${k}$.`,
      `$${k}{,}${d}^2 \\le ${s} < ${dec((k * 100 + Number(d) + 1) / 100)}^2$, deci primele două zecimale sunt **${d[0]}** și **${d[1]}**.`,
      `$A = [-a, a]$ și $${-k - 1} < -a < ${-k}$, deci cel mai mic întreg din $A$ este $${-k}$.`,
      `$2a = \\sqrt{${4 * s}} > \\sqrt{${t * t}} = ${t}$, deci $2a - ${t} > 0$.`,
      `$a^2 = ${s}$, deci $4x - ${c} = ${s}$ sau $4x - ${c} = -${s}$: $x = ${x1}$ sau $x = ${x2}$.`,
    ])),
    verify: () => Math.floor(Math.sqrt(s)) === k && 2 * Math.sqrt(s) > t && Math.abs(Math.abs(4 * ((c + s) / 4) - c) - s) < 1e-9 && Math.abs(Math.abs(4 * ((c - s) / 4) - c) - s) < 1e-9,
  }
}

/** p. 34, test 4, ex. 1 e */
export function cmtSquaresIneq(rng: Rng): Made {
  const [a, b, c] = shuffle(rng, range(1, 7)).slice(0, 3).sort((x, y) => x - y)
  const lo = -int(rng, 2, 6), hi = int(rng, 3, 9), m = int(rng, 1, 5)
  const s = a + b + c
  return {
    text: lines(`Fie $S$ mulțimea soluțiilor reale ale inecuației $(x - ${a})^2 + (x - ${b})^2 + (x - ${c})^2 \\le (x + ${a})^2 + (x + ${b})^2 + (x + ${c})^2$.`, `Arătați că mulțimile $A \\cap S$ și $B \\cap S$ sunt nevide, unde $A = [${lo}, ${hi}]$ și $B = \\{x \\in ${R} \\mid |x| \\le ${m}\\}$.`),
    solution: lines(`Desfacem pătratele: termenii $3x^2$ și $${a * a + b * b + c * c}$ apar în ambii membri și se reduc.`, `Rămâne $${-2 * s}x \\le ${2 * s}x \\iff 0 \\le ${4 * s}x \\iff x \\ge 0$, deci $S = [0, +\\infty)$.`, `$A \\cap S = [0, ${hi}]$ și $B \\cap S = [0, ${m}]$, deci ambele sunt nevide.`),
    verify: () => [-3, -0.5, 0, 0.5, 4].every((x) => ((x - a) ** 2 + (x - b) ** 2 + (x - c) ** 2 <= (x + a) ** 2 + (x + b) ** 2 + (x + c) ** 2) === x >= 0) && lo < 0,
  }
}

/** p. 34, test 4, ex. 2 */
export function cmtRental(rng: Rng): Made {
  const day = 10 * int(rng, 9, 18), tenth = int(rng, 11, 24), km = int(rng, 150, 320), dist = 10 * int(rng, 8, 20)
  const euro = int(rng, 90, 140), big = pick(rng, [50, 60, 80, 100, 150])
  const price = dec(tenth / 10), pay = (day * 10 + tenth * km) / 10, trip = (day * 10 + tenth * 2 * dist) / 10, money = (euro * 48) / 10
  const max = Math.floor((big * 48 - day * 10) / tenth)
  const who = pick(rng, [['Andrei', 'Bianca'], ['Matei', 'Daria'], ['Vlad', 'Ioana']])
  return {
    text: lines(`Compania de închirieri de automobile *Sun* are un tarif de ${de(day)} lei pe zi plus $${price}$ lei pe kilometru parcurs.`, ...items([
      `${who[0]} a închiriat o mașină pentru o zi și a parcurs ${km} km. Cât trebuie să plătească?`,
      `${who[1]} primește ${de(euro)} euro pentru deplasare (1 euro = $4{,}8$ lei). Verificați dacă îi ajung banii pentru a închiria o zi o mașină cu care să meargă într-un oraș aflat la ${dist} km și să se întoarcă.`,
      'Scrieți o inecuație de forma $ax + b \\le s$, unde $x$ este numărul de kilometri parcurși într-o zi, pentru ca închirierea să coste cel mult $s$ lei.',
      `Determinați distanța maximă, un număr întreg de kilometri, care poate fi parcursă într-o zi cu ${de(big)} euro.`,
    ])),
    solution: lines(...items([
      `$${day} + ${price} \\cdot ${km} = ${dec(pay)}$ lei.`,
      `Drumul dus-întors are ${2 * dist} km: $${day} + ${price} \\cdot ${2 * dist} = ${dec(trip)}$ lei. ${who[1]} primește $${euro} \\cdot 4{,}8 = ${dec(money)}$ lei, deci banii ${money >= trip ? 'ajung' : 'nu ajung'}.`,
      `$${price}x + ${day} \\le s$.`,
      `$s = ${big} \\cdot 4{,}8 = ${dec((big * 48) / 10)}$, deci $${price}x + ${day} \\le ${dec((big * 48) / 10)} \\iff x \\le ${dec(Math.floor(((big * 48 - day * 10) / tenth) * 100) / 100)}${(big * 48 - day * 10) % tenth ? '\\ldots' : ''}$. Distanța maximă este de **${max} km**.`,
    ])),
    verify: () => day * 10 + tenth * max <= big * 48 && day * 10 + tenth * (max + 1) > big * 48 && max > 0,
  }
}

/** p. 36, ex. 5 */
export function cmtTelescope(rng: Rng): Made {
  const m = int(rng, 10, 60), last = 2 * m + 1
  const upper = pick(rng, [['\\left(' + fr(1, 2) + ', 1\\right)', 0.5, 1], ['\\left(0, ' + fr(1, 2) + '\\right)', 0, 0.5], ['\\left(' + fr(3, 4) + ', 1\\right)', 0.75, 1]] as [string, number, number][])
  const value = (2 * m) / last, inside = value > upper[1] && value < upper[2]
  return {
    text: `Se consideră numărul $a = ${fr(2, '1 \\cdot 3')} + ${fr(2, '3 \\cdot 5')} + \\ldots + ${fr(2, `${last - 2} \\cdot ${last}`)}$. Stabiliți dacă $a \\in ${upper[0]}$.`,
    solution: lines(`Fiecare termen se desface în diferență: $${fr(2, 'k(k + 2)')} = ${fr(1, 'k')} - ${fr(1, 'k + 2')}$.`, `$a = \\left(1 - ${fr(1, 3)}\\right) + \\left(${fr(1, 3)} - ${fr(1, 5)}\\right) + \\ldots + \\left(${fr(1, last - 2)} - ${fr(1, last)}\\right) = 1 - ${fr(1, last)} = ${q(2 * m, last)}$.`, `Deci $a$ **${inside ? 'aparține' : 'nu aparține'}** intervalului.`),
    verify: () => Math.abs(range(0, m - 1).reduce((s, i) => s + 2 / ((2 * i + 1) * (2 * i + 3)), 0) - value) < 1e-9,
  }
}

export const KINDS: Kind8[] = [
  { id: 'viii-cm-test-sets', joins: 'viii-sets', label: '', topic: 'Algebră', forms: { 1: [cmtMember, cmtModCount], 2: [cmtListSet, cmtPeriodicSet], 3: [cmtFractionSet] } },
  { id: 'viii-cm-test-intervals', joins: 'viii-intervals', label: '', topic: 'Algebră', forms: { 1: [cmtIntSum, cmtUnionTF, cmtRootsCap], 2: [cmtTwoSets, cmtModSets], 3: [cmtAbsM, cmtModSubset] } },
  { id: 'viii-cm-test-ineq', joins: 'viii-inequality', label: '', topic: 'Algebră', forms: { 1: [cmtLinFill, cmtIneqTF, cmtShiftSet], 2: [cmtFracSign, cmtAverage, cmtRootTest, cmtTelescope], 3: [cmtPeriodicTest, cmtSquaresIneq, cmtRental] } },
]
