// Clubul matematicienilor VIII, part I, lesson I.3 (inequations), pp. 27–31; answers on pp. 209–210.
// Exersare = level 1, Consolidare = 2, Aprofundare = 3. "Șapte stele" (ex. 27–29) is skipped.
// Book error: ex. 18 b answers 83 … 91, but 85 + 87 + 89 + 91 + 93 = 445 < 450 too.
import { de, gcd, int, nonZero, pick, shuffle, type Rng } from './tex'
import type { Made } from './generators'
import { FLIP, N, R, X, Z, cf, fr, holds, lines, q, range, setOf, sgn, show, type Kind8 } from './alg8'
import { axis, cap, capT, choose, dec, f, mk, n, rt, tx, type E, type J } from './grade8cm2'

type Rel = '<' | '\\le' | '>' | '\\ge'
const RELS: Rel[] = ['<', '\\le', '>', '\\ge']
const flip = (r: Rel) => FLIP[r] as Rel
/** The solutions of "x rel e". */
const sol = (rel: Rel, e: E): J => (rel === '<' || rel === '\\le' ? mk(null, e, false, rel === '\\le') : mk(e, null, rel === '\\ge', false))
/** ax + b rel 0, with a not 0: the relation and the value of x. */
const solve = (a: number, b: number, rel: Rel): [Rel, E] => [a < 0 ? flip(rel) : rel, f(-b, a)]
const solT = (a: number, b: number, rel: Rel) => tx(sol(...solve(a, b, rel)))
const dec4 = (x: number) => String(Math.round(x * 10000) / 10000).replace('.', '{,}')
const many = (k: number) => (k >= 20 ? `${k} de` : `${k}`)

// ---------- Exersare ----------

/** p. 27, ex. 1 */
export function cmIsSolution(rng: Rng): Made {
  const items = range(0, 3).map((i) => {
    const a = nonZero(rng, -7, 7), b = nonZero(rng, -9, 9), rel = pick(rng, RELS)
    const d = i < 2 ? 1 : pick(rng, [2, 3, 4, 5]), p = i < 2 ? nonZero(rng, -5, 5) : nonZero(rng, -7, 7)
    const x = q(p, d), value = q(a * p + b * d, d), yes = holds(rel, a * p + b * d, 0)
    return { text: `$x = ${x}$ este soluție a inecuației $${X([a, b])} ${rel} 0$`, why: `pentru $x = ${x}$ membrul stâng este $${value}$, iar $${value} ${rel} 0$ este ${yes ? 'adevărată' : 'falsă'}`, yes }
  })
  return {
    text: lines('Stabiliți valoarea de adevăr a propozițiilor:', ...items.map((p, i) => `${'abcd'[i]}) ${p.text};`)).replace(/;$/, '.'),
    solution: lines(...items.map((p, i) => `${'abcd'[i]}) ${p.yes ? 'Adevărat' : 'Fals'}: ${p.why}.`)),
    verify: () => items.length === 4,
  }
}

/** p. 27–28, ex. 2–3 */
export function cmSetChoice(rng: Rng): Made {
  const s = pick(rng, [2, 3, 5, 6, 7]), k = int(rng, 1, 4)
  const items = range(0, 2).map((i) => {
    const rel = pick(rng, RELS)
    if (i === 2) {
      // -sqrt(s) x + ks rel 0  <=>  x (flipped rel) k sqrt(s)
      const r = flip(rel), e = rt(k, s)
      const [row, letter] = choose(rng, tx(sol(r, e)), [tx(sol(rel, e)), tx(sol(r, rt(-k, s))), tx(sol(rel, rt(-k, s))), tx(sol(r, n(k * s)))])
      return { task: `-\\sqrt{${s}}x + ${k * s} ${rel} 0`, step: `-\\sqrt{${s}}x ${rel} -${k * s} \\Leftrightarrow x ${r} ${fr(k * s, `\\sqrt{${s}}`)} = ${e.t}`, right: tx(sol(r, e)), row, letter }
    }
    let a = nonZero(rng, -7, 7)
    const b = nonZero(rng, -12, 12)
    if (Math.abs(a) === 1) a *= 3
    const [r, e] = solve(a, b, rel), other = f(b, a)
    const [row, letter] = choose(rng, tx(sol(r, e)), [tx(sol(flip(r), e)), tx(sol(r, other)), tx(sol(flip(r), other)), tx(sol(r, f(a, -b))), tx(sol(flip(r), f(a, -b)))])
    return { task: `${X([a, b])} ${rel} 0`, step: `${X([a, 0])} ${rel} ${-b} \\Leftrightarrow x ${r} ${e.t}`, right: tx(sol(r, e)), row, letter }
  })
  return {
    text: lines('Pentru fiecare inecuație, alegeți mulțimea soluțiilor:', ...items.flatMap((p, i) => [`${'abc'[i]}) $${p.task}$`, p.row])),
    solution: lines('La împărțirea cu un număr negativ se schimbă sensul inegalității.', ...items.map((p, i) => `${'abc'[i]}) $${p.step}$, deci $S = ${p.right}$: varianta ${p.letter}.`)),
    verify: () => k * s > 0,
  }
}

/** p. 28, ex. 4 */
export function cmWhichNumbers(rng: Rng): Made {
  for (;;) {
    const a = nonZero(rng, -6, 6), b = nonZero(rng, -15, 15), rel = pick(rng, RELS), not = rng() < 0.4, d = pick(rng, [2, 3, 5])
    const x0 = Math.round(-b / a)
    const list: [number, number][] = shuffle(rng, [[x0 - int(rng, 1, 3), 1], [x0 + int(rng, 1, 3), 1], [x0, 1], [d * x0 + pick(rng, [-1, 1]), d]] as [number, number][])
    const good = list.filter(([p, r]) => holds(rel, a * p + b * r, 0) !== not)
    if (!good.length || good.length === 4) continue
    return {
      text: `Care dintre numerele ${list.map(([p, r]) => `$${q(p, r)}$`).join(', ')} ${not ? '**nu** sunt' : 'sunt'} soluții ale inecuației $${X([a, b])} ${rel} 0$? Pot fi mai multe răspunsuri.`,
      solution: lines('Înlocuim pe rând:', ...list.map(([p, r]) => `- $x = ${q(p, r)}$: $${q(a * p + b * r, r)} ${rel} 0$ este ${holds(rel, a * p + b * r, 0) ? 'adevărată' : 'falsă'};`), `Răspuns: ${good.map(([p, r]) => `$${q(p, r)}$`).join(', ')}.`),
      verify: () => good.every(([p, r]) => holds(rel, (a * p) / r + b, 0) !== not),
    }
  }
}

/** p. 28, ex. 5–6 */
export function cmSolveBasic(rng: Rng): Made {
  const items = range(0, 2).map((i) => {
    for (;;) {
      const a = nonZero(rng, -7, 7), b = nonZero(rng, -20, 20), c = i === 0 ? 0 : nonZero(rng, -7, 7), d = i === 0 ? 0 : nonZero(rng, -20, 20), k = int(rng, 2, 4), rel = pick(rng, RELS)
      // i = 2: k(ax + b) rel cx + d
      const A = (i === 2 ? k * a : a) - c, B = (i === 2 ? k * b : b) - d
      if (A === 0) continue
      const left = i === 2 ? `${k}(${X([a, b])})` : X([a, b])
      return { task: `${left} ${rel} ${i === 0 ? '0' : X([c, d])}`, step: `${X([A, 0])} ${rel} ${-B}`, S: solT(A, B, rel), A, B }
    }
  })
  return {
    text: lines(`Rezolvați în $${R}$ inecuațiile:`, ...items.map((p, i) => `${'abc'[i]}) $${p.task}$`)),
    solution: lines('Trecem termenii cu $x$ într-un membru și numerele în celălalt; la împărțirea cu un număr negativ sensul se schimbă.', ...items.map((p, i) => `${'abc'[i]}) $${p.step}$, deci $S = ${p.S}$.`)),
    verify: () => items.every((p) => p.A !== 0),
  }
}

/** p. 28, ex. 7 */
export function cmWhichInequation(rng: Rng): Made {
  const e = nonZero(rng, -6, 6), rel = pick(rng, RELS), k = pick(rng, [2, 3, 5, 7, -2, -3])
  const left = rel === '<' || rel === '\\le', closed = rel === '\\le' || rel === '\\ge'
  // k(x - e) rel' 0 has the solutions "x rel e"
  const write = (r: Rel, at: number, m: number) => `${X([m, -m * at])} ${m < 0 ? flip(r) : r} 0`
  const other: Rel = rel === '<' ? '\\le' : rel === '\\le' ? '<' : rel === '>' ? '\\ge' : '>'
  const right = write(rel, e, k)
  const [row, letter] = choose(rng, right, [write(flip(rel), e, k), write(other, e, k), write(rel, -e, k), write(flip(rel), -e, k)])
  return {
    text: lines(`Pe axa numerelor, capătul marcat este $${e}$. Alegeți inecuația care are ca mulțime de soluții porțiunea colorată cu roșu (un punct plin aparține mulțimii, unul gol nu aparține).`, row),
    fig: axis({ a: left ? null : e, b: left ? e : null, l: closed, r: closed }),
    solution: lines(`Porțiunea roșie este $${tx(sol(rel, n(e)))}$, adică soluțiile sunt numerele cu $x ${rel} ${e}$.`, `Aceasta este inecuația $${right}$: varianta ${letter}.`),
    verify: () => range(-12, 12).every((x) => holds(k < 0 ? flip(rel) : rel, k * x - k * e, 0) === holds(rel, x, e)),
  }
}

// ---------- Consolidare ----------

/** p. 29, ex. 8 */
export function cmFractionSolution(rng: Rng): Made {
  const x0 = pick(rng, [-3, -2, -1, 1, 2])
  const items = range(0, 2).map(() => {
    for (;;) {
      const a = nonZero(rng, -7, 7), b = nonZero(rng, -12, 12), num = nonZero(rng, -5, 5), rel = pick(rng, RELS), den = a * x0 + b
      if (den === 0) continue
      return { a, b, num, rel, den, yes: holds(rel, num / den, 0) }
    }
  })
  return {
    text: lines(`Verificați dacă numărul $${x0}$ este soluție a fiecăreia dintre inecuațiile:`, ...items.map((p, i) => `${'abc'[i]}) $${fr(p.num, X([p.a, p.b]))} ${p.rel} 0$`)),
    solution: lines(`Înlocuim $x = ${x0}$:`, ...items.map((p, i) => `${'abc'[i]}) $${q(p.num, p.den)} ${p.rel} 0$ este ${p.yes ? 'adevărată, deci este soluție' : 'falsă, deci nu este soluție'}.`)),
    verify: () => items.every((p) => p.den === p.a * x0 + p.b),
  }
}

/** p. 29, ex. 9 */
export function cmFractionSign(rng: Rng): Made {
  const items = range(0, 2).map(() => {
    const a = nonZero(rng, -6, 6), b = nonZero(rng, -9, 9), num = nonZero(rng, -6, 6), rel = pick(rng, RELS)
    // the fraction is never 0, so only the sign of the denominator matters
    const want: Rel = (rel === '>' || rel === '\\ge') === num > 0 ? '>' : '<'
    return { task: `${fr(num, X([a, b]))} ${rel} 0`, den: `${X([a, b])} ${want} 0`, S: solT(a, b, want), num }
  })
  return {
    text: lines(`Determinați $x \\in ${R}$ pentru care are loc fiecare inegalitate:`, ...items.map((p, i) => `${'abc'[i]}) $${p.task}$`)),
    solution: lines('Numărătorul este un număr nenul, deci fracția nu poate fi $0$, iar semnul ei depinde de semnul numitorului.', ...items.map((p, i) => `${'abc'[i]}) Numărătorul este ${p.num > 0 ? 'pozitiv' : 'negativ'}, deci $${p.den}$, adică $x \\in ${p.S}$.`)),
    verify: () => items.every((p) => p.num !== 0),
  }
}

/** p. 29, ex. 10 a–f */
export function cmBrackets(rng: Rng): Made {
  for (;;) {
    const k = int(rng, 2, 8), m = int(rng, 2, 8), a = int(rng, 2, 7), b = nonZero(rng, -7, 7), c = int(rng, 2, 4), d = nonZero(rng, -7, 7), e = nonZero(rng, -20, 20), g = nonZero(rng, -6, 6), rel = pick(rng, RELS)
    // k(ax + b) - m(cx + d) rel gx + e
    const A = k * a - m * c - g, B = k * b - m * d - e
    if (A === 0) continue
    return {
      text: `Rezolvați în $${R}$ inecuația $${k}(${X([a, b])}) - ${m}(${X([c, d])}) ${rel} ${X([g, e])}$.`,
      solution: lines('Desfacem parantezele:', show(`${X([k * a, k * b])} - ${m * c}x${sgn(-m * d)} ${rel} ${X([g, e])}`), show(`${X([A, 0])} ${rel} ${-B}`), show(`S = ${solT(A, B, rel)}`)),
      verify: () => k * (a * 1 + b) - m * (c + d) - (g + e) === A + B,
    }
  }
}

/** p. 29, ex. 10 g–h */
export function cmDenominators(rng: Rng): Made {
  for (;;) {
    const [m, p, s] = shuffle(rng, [2, 3, 4, 6]).slice(0, 3), L = [m, p, s].reduce((x, y) => (x * y) / gcd(x, y), 1)
    const a = int(rng, 1, 7), b = nonZero(rng, -7, 7), c = int(rng, 1, 7), d = nonZero(rng, -7, 7), e = int(rng, 1, 7), g = nonZero(rng, -7, 7), rel = pick(rng, RELS)
    // (ax + b)/m - (cx + d)/p rel (ex + g)/s
    const u = L / m, v = L / p, w = L / s, A = u * a - v * c - w * e, B = u * b - v * d - w * g
    if (A === 0) continue
    const times = (k: number, t: string) => (k === 1 ? `(${t})` : `${k}(${t})`)
    return {
      text: `Rezolvați în $${R}$ inecuația $${fr(X([a, b]), m)} - ${fr(X([c, d]), p)} ${rel} ${fr(X([e, g]), s)}$.`,
      solution: lines(`Înmulțim cu ${L}, numitorul comun:`, show(`${times(u, X([a, b]))} - ${times(v, X([c, d]))} ${rel} ${times(w, X([e, g]))}`), show(`${X([A, 0])} ${rel} ${-B}`), show(`S = ${solT(A, B, rel)}`)),
      verify: () => Math.abs((a + b) / m - (c + d) / p - (e + g) / s - (A + B) / L) < 1e-9,
    }
  }
}

/** p. 29, ex. 11 */
export function cmMakesSense(rng: Rng): Made {
  const a = int(rng, 2, 7), b = nonZero(rng, -15, 15), c = int(rng, 2, 7), d = nonZero(rng, -15, 15), e = int(rng, 2, 7), g = nonZero(rng, -15, 15)
  const items: [string, string, number, number, Rel][] = [
    [`\\sqrt{${X([a, b])}}`, `${X([a, b])} \\ge 0`, a, b, '\\ge'],
    [`\\sqrt{${X([-c, d])}}`, `${X([-c, d])} \\ge 0`, -c, d, '\\ge'],
    [fr(int(rng, 2, 9), `\\sqrt{${X([e, g])}}`), `${X([e, g])} > 0`, e, g, '>'],
  ]
  return {
    text: lines(`Determinați mulțimea valorilor $x \\in ${R}$ pentru care expresiile au sens:`, ...items.map(([t], i) => `${'abc'[i]}) $${t}$`)),
    solution: lines('Sub radical trebuie un număr pozitiv sau nul, iar la numitor radicalul nu poate fi $0$.', ...items.map(([, cond, x, y, rel], i) => `${'abc'[i]}) $${cond}$, deci $x \\in ${solT(x, y, rel)}$.`)),
    verify: () => items.every(([, , x, y]) => Math.abs(x * (-y / x) + y) < 1e-9),
  }
}

/** p. 29, ex. 12 */
export function cmDouble(rng: Rng): Made {
  const k = int(rng, 2, 7), b = nonZero(rng, -9, 9), u = int(rng, -12, 3), v = u + int(rng, 3, 15)
  const a = int(rng, 2, 5), c = nonZero(rng, -7, 7), m = pick(rng, [2, 3, 4]), p = int(rng, 1, 7), r = int(rng, 1, 7), s = pick(rng, [2, 3, 4]), t = pick(rng, [2, 3, 4])
  // u <= b - kx < v   and   -p/s <= (ax + c)/m < r/t
  const A = mk(f(b - v, k), f(b - u, k), false, true), B = mk(f(-p * m - c * s, a * s), f(r * m - c * t, a * t), true, false)
  return {
    text: lines(`Determinați valorile reale ale lui $x$ care verifică relațiile:`, `a) $${u} \\le ${b} - ${k}x < ${v}$`, `b) $${q(-p, s)} \\le ${fr(X([a, c]), m)} < ${q(r, t)}$`),
    solution: lines(`a) Scădem ${b} din fiecare membru: $${u - b} \\le -${k}x < ${v - b}$. Împărțim la $-${k}$ și schimbăm sensurile: $x \\in ${tx(A)}$.`.replace(`Scădem -${-b} din`, `Adunăm ${-b} la`), `b) Înmulțim cu ${m}: $${q(-p * m, s)} \\le ${X([a, c])} < ${q(r * m, t)}$, apoi aducem la forma $x \\in ${tx(B)}$.`),
    verify: () => Math.abs(b - k * A.b!.v - u) < 1e-9 && Math.abs((a * B.a!.v + c) / m + p / s) < 1e-9 && Math.abs((a * B.b!.v + c) / m - r / t) < 1e-9,
  }
}

/** p. 29, ex. 13 */
export function cmModulusSolve(rng: Rng): Made {
  for (;;) {
    const k = int(rng, 2, 9), b = int(rng, 1, 9), c = pick(rng, [2, 3, 6]), d = int(rng, 1, 7), strict = rng() < 0.5, rel = strict ? '<' : '\\le'
    if (gcd(gcd(k, b), c) !== 1) continue
    const M = c * d, I = mk(f(b - M, k), f(b + M, k), !strict, !strict)
    return {
      text: `Determinați mulțimea soluțiilor inecuației $\\left|${fr(`${b} - ${k}x`, -c)}\\right| ${rel} ${d}$.`,
      solution: lines(`$|-y| = |y|$, deci numitorul $-${c}$ se poate lua cu plus: $|${b} - ${k}x| ${rel} ${M}$.`, show(`-${M} ${rel} ${k}x - ${b} ${rel} ${M} \\Leftrightarrow ${b - M} ${rel} ${k}x ${rel} ${b + M}`), show(`S = ${tx(I)}`)),
      verify: () => [I.a!.v, I.b!.v].every((x) => Math.abs(Math.abs((b - k * x) / -c) - d) < 1e-9),
    }
  }
}

/** p. 29, ex. 14 */
export function cmSimultaneous(rng: Rng): Made {
  const one = () => {
    for (;;) {
      const a = int(rng, 2, 9), c = int(rng, 2, 9), b = nonZero(rng, -12, 12), d = nonZero(rng, -12, 12), rel = pick(rng, ['\\le', '\\le', '\\ge', '>'] as Rel[])
      if (a === c) continue
      return { task: `${X([a, b])} ${rel} ${X([c, d])}`, I: sol(...solve(a - c, b - d, rel)), A: a - c, B: b - d, rel }
    }
  }
  const u = one(), v = one(), S = capT(u.I, v.I)
  return {
    text: `Determinați valorile reale ale lui $x$ care verifică simultan inegalitățile $${u.task}$ și $${v.task}$.`,
    solution: lines(`Din prima: $x \\in ${tx(u.I)}$.`, `Din a doua: $x \\in ${tx(v.I)}$.`, 'Luăm numerele comune, adică intersecția:', show(`S = ${S}`)),
    verify: () => { const c = cap(u.I, v.I); return range(-60, 60).every((x) => (holds(u.rel, u.A * x + u.B, 0) && holds(v.rel, v.A * x + v.B, 0)) === (!!c && (!c.a || x > c.a.v || (c.l && x === c.a.v)) && (!c.b || x < c.b.v || (c.r && x === c.b.v)))) },
  }
}

/** p. 29, ex. 15 */
export function cmFewNaturals(rng: Rng): Made {
  const lim = int(rng, 15, 90), sum = int(rng, 20, 90)
  const max = Math.ceil((2 * lim) / 3) - 1, count = Math.ceil((12 * sum) / 13)
  return {
    text: lines(`a) Suma dintre un număr natural și jumătatea lui este mai mică decât $${lim}$. Aflați valorile posibile ale numărului.`, `b) Aflați câte numere naturale au proprietatea că suma dintre sfertul, treimea și jumătatea lor este mai mică decât $${sum}$.`),
    solution: lines(`a) $n + ${fr('n', 2)} < ${lim} \\Leftrightarrow 3n < ${2 * lim}$, deci $n \\in \\{0;\\ 1;\\ \\ldots;\\ ${max}\\}$.`, `b) $${fr('n', 4)} + ${fr('n', 3)} + ${fr('n', 2)} < ${sum} \\Leftrightarrow 13n < ${12 * sum}$, deci $n \\le ${count - 1}$: sunt ${many(count)} numere (cu tot cu $0$).`),
    verify: () => 3 * max < 2 * lim && 3 * (max + 1) >= 2 * lim && 13 * (count - 1) < 12 * sum && 13 * count >= 12 * sum,
  }
}

/** p. 30, ex. 16 */
export function cmDwarfs(rng: Rng): Made {
  for (;;) {
    const a0 = int(rng, 8, 22), n0 = 3 * a0 + int(rng, 1, 14), S = a0 + 7 * n0 + 21
    const ok = range(1, 99).filter((a) => (S - 21 - a) % 7 === 0 && (S - 21 - a) / 7 > 3 * a), a = Math.max(...ok), young = (S - 21 - a) / 7
    return {
      text: `Albă ca Zăpada și cei șapte pitici au împreună $${S}$ de ani. Vârstele piticilor sunt numere naturale consecutive, iar cel mai mic pitic are mai mult decât triplul vârstei Albei ca Zăpada. Aflați vârsta maximă pe care o poate avea Albă ca Zăpada.`.replace(/\$(\d*0[1-9]|\d*1\d)\$ de ani/, '$$$1$$ ani'),
      solution: lines('Notăm cu $a$ vârsta ei și cu $n$ vârsta celui mai mic pitic:', show(`a + n + (n + 1) + \\ldots + (n + 6) = ${S} \\Rightarrow a + 7n = ${S - 21}`), `Din $n > 3a$ rezultă $${S - 21} > a + 21a = 22a$, deci $a < ${q(S - 21, 22)}$.`, `În plus, $${S - 21} - a$ trebuie să fie divizibil cu 7. Cea mai mare valoare este $a = ${a}$ (piticii au de la ${young} la ${de(young + 6)} ani).`),
      verify: () => ok.length > 0 && a + 7 * young + 21 === S && young > 3 * a,
    }
  }
}

/** p. 30, ex. 17 */
export function cmContest(rng: Rng): Made {
  const Q = pick(rng, [20, 25, 30, 40, 50]), p = pick(rng, [3, 4, 5]), m = pick(rng, [1, 2]), T = 5 * int(rng, Math.ceil((p * Q) / 15), Math.floor((p * Q) / 6))
  const w = Math.floor((p * Q - T) / (p + m))
  return {
    text: `La un concurs sunt $${Q}$ de întrebări. Un răspuns corect aduce $${p}$ puncte, iar unul greșit scade $${m}$ ${m === 1 ? 'punct' : 'puncte'}. Pentru calificare sunt necesare cel puțin $${T}$ ${de(T).endsWith(' de') ? 'de ' : ''}puncte. Un elev răspunde la toate întrebările. Care este numărul maxim de răspunsuri greșite cu care se califică?`,
    solution: lines('Notăm cu $n$ numărul răspunsurilor greșite; cele corecte sunt $' + `${Q} - n` + '$.', show(`${p}(${Q} - n) - ${cf(m)}n \\ge ${T} \\Leftrightarrow ${p + m}n \\le ${p * Q - T} \\Leftrightarrow n \\le ${q(p * Q - T, p + m)}`), `Cel mult ${de(w)} răspunsuri greșite.`),
    verify: () => p * (Q - w) - m * w >= T && p * (Q - w - 1) - m * (w + 1) < T,
  }
}

/** p. 30, ex. 18 */
export function cmConsecutive(rng: Rng): Made {
  const k = pick(rng, [3, 4, 5]), S = 10 * int(rng, 30, 400), T = 10 * int(rng, 20, 90), half = (k * (k - 1)) / 2
  const first = Math.ceil((S - half) / k)
  // k consecutive odd numbers from 2m + 1: k(2m + k) < T
  const m = Math.ceil((T - k * k) / (2 * k)) - 1, odd = range(0, k - 1).map((i) => 2 * (m + i) + 1)
  return {
    text: lines(`a) Determinați cele mai mici ${k} numere naturale consecutive cu suma cel puțin egală cu $${S}$.`, `b) Aflați cele mai mari ${k} numere naturale impare consecutive cu suma mai mică decât $${T}$.`),
    solution: lines(`a) $n + (n + 1) + \\ldots + (n + ${k - 1}) = ${k}n + ${half} \\ge ${S}$, deci $n \\ge ${q(S - half, k)}$. Numerele sunt ${range(first, first + k - 1).join(', ')}.`, `b) Cu primul număr $2n + 1$, suma este $${2 * k}n + ${k * k} < ${T}$, deci $n < ${q(T - k * k, 2 * k)}$. Cel mai mare $n$ este ${m}: numerele sunt ${odd.join(', ')}.`),
    verify: () => k * first + half >= S && k * (first - 1) + half < S && odd.reduce((a, b) => a + b, 0) < T && odd.reduce((a, b) => a + b + 2, 0) >= T,
  }
}

/** p. 30, ex. 19 */
export function cmTriangleSides(rng: Rng): Made {
  const a = int(rng, 7, 20), b = a + int(rng, 5, 20), k = pick(rng, [2, 3, 4, 5]), c = int(rng, 1, k - 1)
  const lo = Math.floor((b - a - c) / k) + 1, hi = Math.ceil((a + b - c) / k) - 1
  return {
    text: `Determinați numerele naturale $n$ pentru care există un triunghi cu laturile de lungimi $${a}$, $${b}$ și $${X([k, c], 'n')}$.`,
    solution: lines('Fiecare latură este mai mică decât suma celorlalte două și mai mare decât diferența lor:', show(`${b - a} < ${X([k, c], 'n')} < ${a + b} \\Leftrightarrow ${b - a - c} < ${k}n < ${a + b - c}`), show(`n \\in ${setOf(range(lo, hi))}`)),
    verify: () => range(0, 80).filter((v) => k * v + c > b - a && k * v + c < a + b).join() === range(lo, hi).join(),
    noFig: true,
  }
}

// ---------- Aprofundare ----------

/** u without the bounded interval v: what is left of u on each side of v. */
const minus = (u: J, v: J) => [capT(u, mk(null, v.a, false, !v.l)), capT(u, mk(v.b, null, !v.r, false))].filter((t) => t !== '\\varnothing').join(' \\cup ') || '\\varnothing'

/** p. 30, ex. 20 */
export function cmSetsFromInequations(rng: Rng): Made {
  const c = nonZero(rng, -4, 4), r = int(rng, 3, 8), k = int(rng, 2, 5), s = nonZero(rng, -7, 7), t = int(rng, 1, 4)
  // A: |x - c| < r    B: |(kx - s)/t| <= d
  let d = 1
  while ((s + t * d) / k <= c + r - 2 * r) d++
  const lo = f(s - t * d, k), hi = f(s + t * d, k)
  const A = mk(n(c - r), n(c + r), false, false), B = mk(lo, hi, true, true)
  const inB = (x: number) => Math.abs(k * x - s) <= t * d, ints = range(-40, 40).filter(inB)
  return {
    text: `Fie $A$ mulțimea soluțiilor inecuației $|x${sgn(-c)}| < ${r}$ și $B$ mulțimea soluțiilor inecuației $\\left|${t === 1 ? X([k, -s]) : fr(X([k, -s]), t)}\\right| \\le ${d}$. Scrieți $A$ și $B$ ca intervale și determinați $A \\cap B$, $A \\setminus B$, $B \\setminus A$, $A \\cap ${N}$, $B \\cap ${Z}$.`,
    solution: lines(show(`A = ${tx(A)}, \\qquad B = ${tx(B)}`), show(`A \\cap B = ${capT(A, B)}`), show(`A \\setminus B = ${minus(A, B)}, \\qquad B \\setminus A = ${minus(B, A)}`), show(`A \\cap ${N} = ${setOf(range(Math.max(0, c - r + 1), c + r - 1))}, \\qquad B \\cap ${Z} = ${setOf(ints)}`)),
    verify: () => lo.v < hi.v && ints.every((x) => x >= lo.v && x <= hi.v),
  }
}

/** p. 30, ex. 21 */
export function cmFindParameter(rng: Rng): Made {
  const c = int(rng, 2, 6), a1 = c - int(rng, 2, 9), s = nonZero(rng, -6, 6), p = nonZero(rng, -15, 15), q2 = s * (c - a1) - p
  const m = int(rng, 2, 7), bb = int(rng, 2, 15), a3 = nonZero(rng, -9, 9), r = int(rng, 3, 11)
  return {
    text: lines('Determinați numărul real $a$ în fiecare caz:', `a) mulțimea soluțiilor inecuației $ax${sgn(p)} < ${X([c, -q2])}$ este intervalul $(${s}, +\\infty)$;`, `b) mulțimea soluțiilor inecuației $${fr(int(rng, 2, 9), `ax - ${bb}`)} < 0$ este intervalul $\\left(${q(-bb, m)}, +\\infty\\right)$;`, `c) mulțimea soluțiilor inecuației $|2x - a| < ${r}$ este intervalul $(${q(a3 - r, 2)}, ${q(a3 + r, 2)})$.`),
    solution: lines(`a) $(a - ${c})x < ${-q2 - p}$. Soluțiile sunt numerele mai mari decât ceva doar dacă $a - ${c} < 0$; atunci $x > ${fr(-q2 - p, `a - ${c}`)} = ${s}$, deci $a = ${a1}$.`, `b) Fracția are numărător pozitiv, deci $ax - ${bb} < 0$. Pentru $a < 0$: $x > ${fr(bb, 'a')}$, iar $${fr(bb, 'a')} = ${q(-bb, m)}$ dă $a = ${-m}$.`, `c) $|2x - a| < ${r} \\Leftrightarrow x \\in \\left(${fr(`a - ${r}`, 2)}, ${fr(`a + ${r}`, 2)}\\right)$, deci $a = ${a3}$.`),
    verify: () => a1 < c && (-q2 - p) / (a1 - c) === s,
  }
}

/** p. 30, ex. 22 */
export function cmHandball(rng: Rng): Made {
  for (;;) {
    const na = pick(rng, [20, 25, 30]), nd = pick(rng, [25, 30, 40].filter((v) => v !== na))
    const A = range(1, 4).map(() => int(rng, Math.ceil(na * 0.55), Math.floor(na * 0.9))), D = range(1, 2).map(() => int(rng, Math.ceil(nd * 0.55), Math.floor(nd * 0.9)))
    const sa = A.reduce((a, b) => a + b, 0), sd = D[0] + D[1]
    // (sd + x)/(3 nd) > sa/(4 na)
    const x = Math.floor((3 * nd * sa) / (4 * na) - sd) + 1
    if (x < 1 || x > nd) continue
    return {
      text: `Ana aruncă la poartă în 4 serii de câte $${na}$ de aruncări și înscrie ${A.join(', ')} goluri. Bianca aruncă în 3 serii de câte $${nd}$ de aruncări; în primele două înscrie ${D[0]} și ${D[1]} goluri. Care este numărul minim de goluri pe care trebuie să le înscrie Bianca în a treia serie, ca procentajul ei de reușite să fie mai mare decât al Anei?`,
      solution: lines(`Ana: $${fr(sa, 4 * na)}$ din aruncări. Bianca, cu $x$ goluri în ultima serie: $${fr(`${sd} + x`, 3 * nd)}$.`, show(`${fr(`${sd} + x`, 3 * nd)} > ${q(sa, 4 * na)} \\Leftrightarrow x > ${q(3 * nd * sa - 4 * na * sd, 4 * na)}`), `Cel puțin $${x}$ goluri.`),
      verify: () => (sd + x) * 4 * na > sa * 3 * nd && (sd + x - 1) * 4 * na <= sa * 3 * nd,
    }
  }
}

/** p. 31, ex. 23 */
export function cmConcentration(rng: Rng): Made {
  for (;;) {
    const ms = pick(rng, [120, 160, 200, 240, 250, 300, 400]), pc = pick(rng, [10, 12.5, 15, 16, 20, 25]), md = (ms * pc) / 100, t = int(rng, 3, 8)
    if (!Number.isInteger(md) || t >= pc) continue
    const x = Math.floor(((md * 100) / t - ms) * 100 + 1e-7) / 100
    return {
      text: lines(`Concentrația unei soluții este $c = ${fr('m_d', 'm_s')} \\cdot 100$ (în procente), unde $m_d$ este masa substanței dizolvate, iar $m_s$ masa soluției. Se dizolvă $${md}$ g de zahăr în $${ms - md}$ g de apă.`, 'a) Calculați concentrația soluției.', `b) Câtă apă se mai poate adăuga (în grame, cu două zecimale exacte) astfel încât concentrația să fie de cel puțin $${t}\\%$?`),
      solution: lines(`a) $m_s = ${md} + ${ms - md} = ${ms}$ g, deci $c = ${fr(md, ms)} \\cdot 100 = ${dec(pc)}$, adică $${dec(pc)}\\%$.`, `b) Cu încă $y$ grame de apă: $${fr(md, `${ms} + y`)} \\cdot 100 \\ge ${t} \\Leftrightarrow ${md * 100} \\ge ${t}(${ms} + y) \\Leftrightarrow y \\le ${q(md * 100 - t * ms, t)}$.`, `Se pot adăuga cel mult $${dec(x)}$ g de apă.`),
      verify: () => (md * 100) / (ms + x) >= t - 1e-9 && (md * 100) / (ms + x + 0.02) < t,
    }
  }
}

/** p. 31, ex. 24 */
export function cmBulbs(rng: Rng): Made {
  // prices in bani, consumption in ten-thousandths of a leu per hour
  const p1 = 10 * int(rng, 50, 90), p2 = 100 * int(rng, 25, 60), c1 = 10 * int(rng, 14, 22), c2 = 5 * int(rng, 4, 9), poles = 20 * int(rng, 60, 200), hours = int(rng, 6, 11)
  const d = c1 - c2, need = (p2 - p1) * 100, h = Math.floor(need / d) + 1
  const saved = (hours * 365 * poles * d) / 10000, target = 10000 * Math.max(1, Math.round(saved / 10000) + pick(rng, [-1, 0, 1]))
  return {
    text: lines(`Un bec obișnuit costă $${dec(p1 / 100)}$ lei și consumă energie de $${dec4(c1 / 10000)}$ lei pe oră. Un bec LED costă $${dec(p2 / 100)}$ de lei și consumă energie de $${dec4(c2 / 10000)}$ lei pe oră.`, 'a) După câte ore de funcționare becul LED devine mai avantajos (preț plus energie)?', `b) Un oraș are $${poles}$ de stâlpi cu câte un bec, aprinși câte $${hours}$ ore pe zi. Se economisesc într-un an (365 de zile) mai mult de $${target}$ de lei la energie, folosind becuri LED?`),
    solution: lines(`a) $${dec(p2 / 100)} + ${dec4(c2 / 10000)}n < ${dec(p1 / 100)} + ${dec4(c1 / 10000)}n \\Leftrightarrow ${dec4(d / 10000)}n > ${dec((p2 - p1) / 100)}$, deci de la $n = ${h}$ ore.`, `b) Economia este $${hours} \\cdot 365 \\cdot ${poles} \\cdot (${dec4(c1 / 10000)} - ${dec4(c2 / 10000)}) = ${dec(saved)}$ lei.`, `${saved > target ? 'Da' : 'Nu'}: $${dec(saved)} ${saved > target ? '>' : saved < target ? '<' : '='} ${target}$.`),
    verify: () => p2 * 100 + c2 * h < p1 * 100 + c1 * h && p2 * 100 + c2 * (h - 1) >= p1 * 100 + c1 * (h - 1),
  }
}

/** p. 31, ex. 25 */
export function cmPrinting(rng: Rng): Made {
  const A0 = 100 * int(rng, 10, 30), B0 = A0 + 100 * int(rng, 10, 40), a = 25 * int(rng, 7, 12), b = a - 2 * int(rng, 10, 45)
  const x = Math.floor(((B0 - A0) * 100) / (a - b)) + 1
  return {
    text: `Pentru tipărirea unor broșuri, firma A cere $${A0}$ de lei plus $${dec(a / 100)}$ lei pe broșură, iar firma B cere $${B0}$ de lei plus $${dec(b / 100)}$ lei pe broșură. De la câte broșuri în sus este mai ieftină firma B?`,
    solution: lines(show(`${B0} + ${dec(b / 100)}n < ${A0} + ${dec(a / 100)}n \\Leftrightarrow ${dec((a - b) / 100)}n > ${B0 - A0}`), `Cel puțin $${x}$ broșuri.`.replace(/\$(\d+)\$ broșuri/, (_, k) => `$${k}$ ${Number(k) % 100 === 0 || Number(k) % 100 >= 20 ? 'de ' : ''}broșuri`)),
    verify: () => B0 * 100 + b * x < A0 * 100 + a * x && B0 * 100 + b * (x - 1) >= A0 * 100 + a * (x - 1),
  }
}

/** p. 31, ex. 26 */
export function cmRental(rng: Rng): Made {
  const flat = 10 * int(rng, 20, 30), base = 10 * int(rng, 4, 8), rate = int(rng, 28, 45)
  const dist = shuffle(rng, range(4, 12)).slice(0, 4).map((v) => 10 * v), sorted = [...dist].sort((x, y) => x - y)
  const km = [2 * dist.reduce((a, b) => a + b, 0), 2 * (sorted[2] + sorted[3]), 2 * (sorted[0] + sorted[1] + sorted[2])]
  const cost = km.map((k) => base + (rate * k) / 100)
  const vs = (v: number) => (v < flat ? '<' : v > flat ? '>' : '=')
  return {
    text: lines(`Pentru o săptămână, firma Confort închiriază o mașină cu $${flat}$ de euro, fără limită de kilometri. Firma Buget cere $${base}$ de euro plus $${dec(rate / 100)}$ euro pe kilometru. Patru localități se află la ${dist.join(' km, ')} km de hotel, în direcții diferite; fiecare drum este dus-întors.`, 'a) Care firmă este mai ieftină pentru a vizita toate cele patru localități?', 'b) Care firmă este mai ieftină în cel mai lung traseu cu două localități?', 'c) Există trei localități pentru care firma Buget este mai ieftină?'),
    solution: lines(`Pentru $n$ kilometri, la Buget se plătesc $${base} + ${dec(rate / 100)}n$ euro.`, `a) $n = ${km[0]}$: $${dec(cost[0])} ${vs(cost[0])} ${flat}$, deci ${cost[0] < flat ? 'Buget' : cost[0] > flat ? 'Confort' : 'costă la fel'}.`, `b) $n = 2 \\cdot (${sorted[3]} + ${sorted[2]}) = ${km[1]}$: $${dec(cost[1])} ${vs(cost[1])} ${flat}$, deci ${cost[1] < flat ? 'Buget' : cost[1] > flat ? 'Confort' : 'costă la fel'}.`, `c) Cel mai scurt traseu cu trei localități are $${km[2]}$ km: $${dec(cost[2])} ${vs(cost[2])} ${flat}$, deci ${cost[2] < flat ? 'da' : 'nu'}.`),
    verify: () => km[2] < km[0] && km[1] < km[0],
  }
}

export const KINDS: Kind8[] = [
  { id: 'viii-cm-inequality', joins: 'viii-inequality', label: '', topic: 'Algebră', forms: {
    1: [cmIsSolution, cmSetChoice, cmWhichNumbers, cmSolveBasic, cmWhichInequation],
    2: [cmFractionSolution, cmFractionSign, cmBrackets, cmDenominators, cmMakesSense, cmDouble, cmModulusSolve, cmSimultaneous, cmFewNaturals, cmDwarfs, cmContest, cmConsecutive, cmTriangleSides],
    3: [cmSetsFromInequations, cmFindParameter, cmHandball, cmConcentration, cmBulbs, cmPrinting, cmRental],
  } },
]
