// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), part II, chapter "Mulțimea numerelor raționale", unit 1,
// photographed by the user on 30 November 2026 (`…\Partea a II-a\Algebra\2 Multimea numerelor rationale\1.1`, `1.2`):
// the rational number, fractions and decimals, the integer and the fractional part (pp. 86–88), the number line,
// the opposite, the absolute value, comparing and ordering (pp. 91–94). Levels by the stars of the sections (* = 1,
// ** = 2, *** and **** = 3). One new kind, `vi-rationals`, registered on its own for grade VI. Every form names its
// page and exercise. Skipped: the proofs (p. 88, ex. 21–23; p. 93, ex. 18, 25; p. 94, ex. 30), reading the drawn
// axis (p. 92, ex. 12), examples to invent (p. 88, ex. 18; p. 93, ex. 21).
import type { Made } from './generators'
import { int, nonZero, pick, shuffle, type Rng } from './tex'
import { pctTex, q, qCmp, qDec, qFloor, qKind, qSub, qTex, type Q } from './ratUtil'

type Form = (rng: Rng) => Made
export interface GradeKind {
  id: string
  /** Romanian, shown in the interface (ignored when joining) */
  label: string
  topic: 'Algebră' | 'Geometrie'
  /** an existing kind the forms are appended to */
  joins?: string
  /** level 1 easy, 2 medium, 3 hard */
  forms: Record<1 | 2 | 3, Form[]>
}

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const range = (lo: number, hi: number) => (hi < lo ? [] : Array.from({ length: hi - lo + 1 }, (_, i) => lo + i))
const set = (xs: (number | string)[]) => (xs.length ? `\\{${xs.join('; ')}\\}` : '\\varnothing')
const Zs = '\\mathbb{Z}', Qs = '\\mathbb{Q}', Ns = '\\mathbb{N}'
const L = 'abcdefghijkl'
const items = (xs: string[]) => xs.map((t, i) => `${L[i]}) $${t}$`).join('; ')
const answers = (xs: string[]) => lines(...xs.map((t, i) => `${L[i]}) ${t}`))
const divisors = (v: number) => range(1, Math.abs(v)).filter((d) => v % d === 0)
/** a fraction written as given, not reduced: \frac{−6}{−9} keeps its signs */
const raw = (n: number, d: number) => `\\frac{${n}}{${d}}`
const sortQ = (xs: Q[]) => [...xs].sort(qCmp)
/** a fraction with a denominator of the wanted kind */
function fracOf(rng: Rng, kind: 'finita' | 'periodica simpla' | 'periodica mixta'): Q {
  const dens = { finita: [2, 4, 5, 8, 20, 25, 40, 50], 'periodica simpla': [3, 9, 11, 33, 27, 7], 'periodica mixta': [6, 12, 15, 18, 22, 30, 45, 44] }[kind]
  for (;;) {
    const d = pick(rng, dens), n = nonZero(rng, -3 * d, 3 * d)
    const f = q(n, d)
    if (f[1] !== 1 && qKind(f) === kind) return f
  }
}

/** The fraction of a decimal, with the rule of the book. `s` is the decimal without sign, as qDec writes it. */
function decToFrac(dec: string): string {
  const neg = dec.startsWith('-')
  const s = dec.replace('-', '').replace('{,}', ',')
  const [ip, rest] = s.split(',')
  const m = rest.match(/^(\d*)\((\d+)\)$/)
  const sg = neg ? '-' : ''
  if (!m) {
    const num = Number(ip + rest), den = 10 ** rest.length
    return `${sg}\\frac{${num}}{${den}} = ${qTex(q(neg ? -num : num, den))}`
  }
  const [, pre, per] = m
  const all = Number(ip + pre + per), notPer = Number(ip + pre)
  const den = Number('9'.repeat(per.length) + '0'.repeat(pre.length))
  return `${sg}\\frac{${all} - ${notPer}}{${den}} = ${sg}\\frac{${all - notPer}}{${den}} = ${qTex(q(neg ? notPer - all : all - notPer, den))}`
}

// ================= level 1: Înțelegere * =================

/** M₁ … M₆: which elements are natural, integer, rational (p. 86, ex. 1; p. 87, ex. 4). */
export function rClassify(rng: Rng): Made {
  const a = -int(rng, 1, 9), b = int(rng, 1, 9), k = int(rng, 2, 5)
  const p = pick(rng, [1, 2, 3, 5]), d = pick(rng, [7, 3, 9, 11])
  const per = `${int(rng, 1, 4)}{,}(${int(rng, 1, 9)})`
  const dec = `-${int(rng, 0, 4)}{,}${pick(rng, [5, 25, 2, 75])}`
  const el = shuffle(rng, [
    { t: String(a), kind: 'Z' }, { t: String(b), kind: 'N' }, { t: '0', kind: 'N' },
    { t: raw(k * d, d), kind: 'N', note: `$${raw(k * d, d)} = ${k}$` },
    { t: raw(p, d), kind: 'Q' }, { t: per, kind: 'Q' }, { t: dec, kind: 'Q' },
  ])
  const pick2 = (f: (k: string) => boolean) => set(el.filter((e) => f(e.kind)).map((e) => e.t))
  return {
    text: `Se consideră mulțimea $M = ${set(el.map((e) => e.t))}$. Scrieți elementele mulțimilor: $M_1 = \\{x \\in M \\mid x \\in ${Ns}\\}$; $M_2 = \\{x \\in M \\mid x \\in ${Zs}\\}$; $M_3 = \\{x \\in M \\mid x \\in ${Zs} \\setminus ${Ns}\\}$; $M_4 = \\{x \\in M \\mid x \\in ${Qs} \\setminus ${Zs}\\}$.`,
    solution: lines(
      `${el.filter((e) => e.note).map((e) => e.note).join('')}; toate elementele sunt numere raționale.`,
      `$M_1 = ${pick2((x) => x === 'N')}$`,
      `$M_2 = ${pick2((x) => x !== 'Q')}$`,
      `$M_3 = ${pick2((x) => x === 'Z')}$`,
      `$M_4 = ${pick2((x) => x === 'Q')}$`,
    ),
    verify: () => el.length === 7,
  }
}

/** Do the fractions represent the same rational number? (p. 87, ex. 3, 6). */
export function rSame(rng: Rng): Made {
  const groups = range(1, 3).map(() => {
    let base = q(nonZero(rng, -7, 7), int(rng, 2, 9))
    while (base[1] === 1) base = q(nonZero(rng, -7, 7), int(rng, 2, 9))
    const ks = shuffle(rng, range(-6, 6).filter((x) => x !== 0)).slice(0, 3)
    const fr = range(1, 3).map((i) => {
      const k = ks[i - 1]
      const off = i === 3 && rng() < 0.5 ? pick(rng, [1, -1]) : 0
      return [base[0] * k + off, base[1] * k] as [number, number]
    })
    return fr
  })
  const same = (a: number[], b: number[]) => a[0] * b[1] === a[1] * b[0]
  return {
    text: `Verificați dacă fracțiile următoare reprezintă același număr rațional: ${items(groups.map((g) => g.map(([n, d]) => raw(n, d)).join(';\\ ')))}.`,
    solution: lines(
      'Două fracții $\\frac{a}{b}$ și $\\frac{c}{d}$ reprezintă același număr rațional dacă $a \\cdot d = b \\cdot c$; mai simplu, le aducem la forma ireductibilă.',
      answers(groups.map((g) => {
        const ok = same(g[0], g[1]) && same(g[0], g[2])
        return `$${g.map(([n, d]) => `${raw(n, d)} = ${qTex(q(n, d))}`).join(';\\ ')}$: ${ok ? 'da' : 'nu'}.`
      })),
    ),
    verify: () => groups.every((g) => same(g[0], g[1])),
  }
}

/** Fractions written as decimals (p. 87, ex. 5, 7–9). */
export function rToDecimal(rng: Rng): Made {
  const fs = [fracOf(rng, 'finita'), fracOf(rng, 'finita'), fracOf(rng, 'periodica simpla'), fracOf(rng, 'periodica simpla'), fracOf(rng, 'periodica mixta'), fracOf(rng, 'periodica mixta')]
  const k = shuffle(rng, fs).map((f) => {
    const m = pick(rng, [1, 1, 2, 3, -1])
    return { f, n: f[0] * m, d: f[1] * m }
  })
  return {
    text: `Transformați următoarele fracții ordinare în fracții zecimale: ${items(k.map(({ n, d }) => raw(n, d)))}.`,
    solution: lines(
      'Simplificăm fracția, apoi împărțim numărătorul la numitor; când un rest se repetă, cifrele se repetă (perioada).',
      answers(k.map(({ f, n, d }) => `$${raw(n, d)} = ${raw(n, d) === qTex(f) ? '' : `${qTex(f)} = `}${qDec(f)}$`)),
    ),
    verify: () => k.every(({ f, n, d }) => f[0] * d === f[1] * n),
  }
}

/** Finite, simple periodic or mixed periodic, from the denominator (p. 87, ex. 10). */
export function rKind(rng: Rng): Made {
  const fs = shuffle(rng, [fracOf(rng, 'finita'), fracOf(rng, 'periodica simpla'), fracOf(rng, 'periodica mixta'), fracOf(rng, 'finita'), fracOf(rng, 'periodica mixta')]).map((f) => {
    const m = pick(rng, [1, 3, 7])
    return { f: q(Math.abs(f[0]), f[1]), n: Math.abs(f[0]) * m, d: f[1] * m }
  })
  const fact = (d: number) => {
    const out: string[] = []
    for (let p = 2, x = d; x > 1; p++) {
      let e = 0
      while (x % p === 0) { x /= p; e++ }
      if (e) out.push(e === 1 ? `${p}` : `${p}^{${e}}`)
    }
    return out.join(' \\cdot ') || '1'
  }
  const word = { finita: 'fracție zecimală finită', 'periodica simpla': 'fracție periodică simplă', 'periodica mixta': 'fracție periodică mixtă' }
  return {
    text: `Folosind descompunerea în factori primi a numitorului, stabiliți în ce tip de fracție zecimală (finită, periodică simplă sau periodică mixtă) se transformă următoarele fracții: ${items(fs.map(({ n, d }) => raw(n, d)))}.`,
    solution: lines(
      'Aducem fracția la forma ireductibilă. Numitorul are doar factorii $2$ și $5$: fracție finită; nu are niciunul dintre ei: periodică simplă; are și $2$ sau $5$, și alți factori: periodică mixtă.',
      answers(fs.map(({ f, n, d }) => `$${raw(n, d) === qTex(f) ? raw(n, d) : `${raw(n, d)} = ${qTex(f)}`}$${fact(f[1]) === String(f[1]) ? '' : `, $${f[1]} = ${fact(f[1])}$`}: ${word[qKind(f)]} ($${qDec(f)}$).`)),
    ),
    verify: () => fs.every(({ f }) => (qKind(f) === 'finita') === !qDec(f).includes('(')),
  }
}

/** Decimals written as fractions (p. 87, ex. 11–13). */
export function rToFraction(rng: Rng): Made {
  const fs = [fracOf(rng, 'finita'), fracOf(rng, 'finita'), fracOf(rng, 'periodica simpla'), fracOf(rng, 'periodica simpla'), fracOf(rng, 'periodica mixta'), fracOf(rng, 'periodica mixta')]
  const ds = fs.map(qDec)
  return {
    text: `Scrieți sub formă de fracție ordinară următoarele numere raționale: ${items(ds)}.`,
    solution: lines(
      'Fracție finită: la numărător numărul fără virgulă, la numitor $10$, $100$, … Periodică: la numărător numărul fără virgulă minus ce nu este în perioadă, la numitor câte un $9$ pentru fiecare cifră din perioadă și câte un $0$ pentru fiecare zecimală dinaintea perioadei.',
      answers(ds.map((d) => `$${d} = ${decToFrac(d)}$`)),
    ),
    verify: () => fs.every((f) => qDec(f) === qDec(q(f[0], f[1]))),
  }
}

/** |x| and the opposite: complete (p. 91–92, ex. 4, 6). */
export function rAbs(rng: Rng): Made {
  const xs = [q(-int(rng, 1, 9)), fracOf(rng, 'periodica simpla'), fracOf(rng, 'finita'), q(-int(rng, 1, 7), int(rng, 2, 9)), fracOf(rng, 'periodica mixta')]
  const shown = xs.map((x, i) => (i === 1 || i === 4 ? qDec(x) : qTex(x)))
  return {
    text: `Completați spațiile punctate astfel încât să obțineți propoziții adevărate și scrieți opusul fiecărui număr: ${items(shown.map((s) => `|${s}| = \\ldots`))}.`,
    solution: lines(
      'Modulul unui număr rațional este distanța de la origine la punctul lui pe axă: numărul fără semn. Opusul se obține schimbând semnul.',
      answers(xs.map((x, i) => {
        const ab = q(Math.abs(x[0]), x[1])
        const op = q(-x[0], x[1])
        return i === 1 || i === 4 ? `$|${qDec(x)}| = ${qDec(ab)}$; opusul: $${qDec(op)}$` : `$|${qTex(x)}| = ${qTex(ab)}$; opusul: $${qTex(op)}$`
      })),
    ),
    verify: () => xs.length === 5,
  }
}

/** Order rational numbers given in several ways (p. 92, ex. 7, 9). */
export function rOrder(rng: Rng): Made {
  const xs: Q[] = []
  while (xs.length < 7) {
    const f = rng() < 0.5 ? q(nonZero(rng, -30, 30), pick(rng, [2, 3, 4, 5, 6, 10])) : fracOf(rng, pick(rng, ['finita', 'periodica simpla', 'periodica mixta'] as const))
    if (!xs.some((y) => qCmp(y, f) === 0)) xs.push(f)
  }
  const shows = xs.map((x, i) => (i % 3 === 0 ? qDec(x) : i % 3 === 1 ? qTex(x) : `|${qDec(q(-x[0], x[1]))}|`))
  const real = xs.map((x, i) => (i % 3 === 2 ? q(Math.abs(x[0]), x[1]) : x))
  const ord = shows.map((s, i) => ({ s, v: real[i] })).sort((a, b) => qCmp(a.v, b.v))
  return {
    text: `Ordonați crescător următoarele numere raționale: $${shows.join(';\\ ')}$.`,
    solution: lines(
      'Scriem toate numerele ca fracții zecimale (modulele le calculăm întâi): ' + ord.map((o) => (o.s === qDec(o.v) ? `$${o.s}$` : `$${o.s} = ${qDec(o.v)}$`)).join(', ') + '.',
      `$${ord.map((o) => o.s).join(' < ')}$`,
    ),
    verify: () => ord.every((o, i) => i === 0 || qCmp(ord[i - 1].v, o.v) <= 0),
  }
}

/** Between which consecutive integers; three rationals between two numbers (p. 92, ex. 8, 10). */
export function rBetween(rng: Rng): Made {
  const xs = range(1, 4).map(() => fracOf(rng, pick(rng, ['finita', 'periodica simpla'] as const)))
  const a = -int(rng, 2, 6)
  return {
    text: `a) Scrieți perechile de numere întregi consecutive între care sunt cuprinse numerele: ${xs.map((x, i) => `${L[i]}') $${i % 2 ? qTex(x) : qDec(x)}$`).join('; ')}. b) Scrieți trei numere raționale cuprinse între $${a}$ și $${a + 1}$.`,
    solution: lines(
      ...xs.map((x, i) => `${L[i]}') $${qFloor(x)} < ${i % 2 ? qTex(x) : qDec(x)} < ${qFloor(x) + 1}$ (fiindcă $${qTex(x)} = ${qDec(x)}$)`),
      `b) De exemplu $${qDec(q(4 * a + 1, 4))}$, $${qDec(q(2 * a + 1, 2))}$ și $${qDec(q(4 * a + 3, 4))}$.`,
    ),
    verify: () => xs.every((x) => x[1] !== 1),
  }
}

// ================= level 2: Aplicare și exersare ** =================

/** The integer part and the fractional part (p. 88, ex. 15, 16, 19). */
export function rParts(rng: Rng): Made {
  const xs = [fracOf(rng, 'finita'), fracOf(rng, 'finita'), fracOf(rng, 'periodica simpla'), fracOf(rng, 'periodica mixta'), q(-int(rng, 1, 9), pick(rng, [2, 4, 5])), q(int(rng, 1, 30), pick(rng, [3, 7]))]
  const show2 = xs.map((x, i) => (i < 4 ? qDec(x) : qTex(x)))
  return {
    text: `Scrieți partea întreagă și partea fracționară a fiecăruia dintre numerele: ${items(show2)}.`,
    solution: lines(
      '$[x]$ este cel mai mare număr întreg mai mic sau egal cu $x$, iar $\\{x\\} = x - [x]$, cuprins între $0$ și $1$. Atenție la numerele negative: $[-1{,}17] = -2$.',
      answers(xs.map((x, i) => {
        const fl = qFloor(x), fr = qSub(x, q(fl))
        return `$[${show2[i]}] = ${fl}$, $\\{${show2[i]}\\} = ${show2[i]} - ${fl < 0 ? `(${fl})` : fl} = ${i < 4 ? qDec(fr) : qTex(fr)}$`
      })),
    ),
    verify: () => xs.every((x) => { const f = qSub(x, q(qFloor(x))); return f[0] >= 0 && f[0] < f[1] }),
  }
}

/** The number from its parts (p. 88, ex. 17). */
export function rFromParts(rng: Rng): Made {
  const ps = range(1, 4).map((i) => [i === 4 ? 0 : nonZero(rng, -6, 6), q(int(rng, 1, 9), 10)] as [number, Q])
  return {
    text: `Scrieți numerele raționale $a$ pentru care: ${items(ps.map(([n, f]) => `[a] = ${n};\\ \\{a\\} = ${qDec(f)}`))}.`,
    solution: lines('$a = [a] + \\{a\\}$.', answers(ps.map(([n, f]) => `$a = ${n} + ${qDec(f)} = ${qDec(q(n * f[1] + f[0], f[1]))}$`))),
    verify: () => ps.length === 4,
  }
}

/** |x| equal to a rational (p. 93, ex. 14, 16). */
export function rAbsEq(rng: Rng): Made {
  const a = q(int(rng, 1, 9), int(rng, 2, 9)), b = q(int(rng, 1, 29), 10)
  const c = q(int(rng, 1, 19), 10)
  return {
    text: `Determinați $x \\in ${Qs}$, astfel încât: a) $|x| = ${qTex(a)}$; b) $|-x| = ${qDec(b)}$; c) $|x| = 0$; d) $|x| = -${qDec(c)}$.`,
    solution: answers([
      `$x \\in \\{-${qTex(a)};\\ ${qTex(a)}\\}$.`,
      `$|-x| = |x|$, deci $x \\in \\{-${qDec(b)};\\ ${qDec(b)}\\}$.`,
      '$x = 0$.',
      'Modulul nu poate fi negativ: nu există $x$.',
    ]),
    verify: () => a[0] > 0,
  }
}

/** k/(x + a) ∈ Z and the like (p. 88, ex. 20; p. 93, ex. 17). */
export function rIntegerFrac(rng: Rng): Made {
  const k = pick(rng, [6, 8, 10, 12, 15, 18, 20]), m = pick(rng, [3, 5, 7, 11]), a = int(rng, 1, 5)
  const b = pick(rng, [3, 5, 7]), c = int(rng, 1, 3)
  const A = divisors(k)
  const B = divisors(m).flatMap((d) => [d - a, -d - a]).sort((x, y) => x - y)
  const C = divisors(b).flatMap((d) => [d, -d]).filter((d) => (c - d) % 2 === 0).map((d) => (c - d) / 2).sort((x, y) => x - y)
  // b/(c − 2x): c − 2x divides b
  const C2 = divisors(b).flatMap((d) => [d, -d]).filter((d) => (c - d) % 2 === 0).map((d) => ({ d, x: (c - d) / 2 }))
  return {
    text: `Determinați valorile numărului întreg $x$ pentru care: a) $\\frac{${k}}{x} \\in ${Ns}$; b) $\\frac{${m}}{x + ${a}} \\in ${Zs}$; c) $\\frac{${b}}{${c} - 2x} \\in ${Zs}$.`,
    solution: answers([
      `$x$ este divizor natural al lui $${k}$: $x \\in ${set(A)}$.`,
      `$x + ${a}$ este divizor întreg al lui $${m}$: $x + ${a} \\in ${set(divisors(m).flatMap((d) => [-d, d]).sort((u, w) => u - w))}$, deci $x \\in ${set(B)}$.`,
      `$${c} - 2x$ este divizor întreg al lui $${b}$ ${C2.length ? `și dă $x$ întreg doar pentru ${C2.map((e) => `$${e.d}$`).join(', ')}` : ''}: $x \\in ${set(C)}$.`,
    ]),
    verify: () => B.every((x) => m % (x + a) === 0) && C.every((x) => b % (c - 2 * x) === 0),
  }
}

/** C = {|x| : x = a/b}, D = {|a| + |b|} (p. 92, ex. 11; p. 86, ex. 2). */
export function rQuotSet(rng: Rng): Made {
  const A = shuffle(rng, range(-5, 5).filter((x) => x !== 0)).slice(0, 3)
  const B = shuffle(rng, [-7, -5, -3, -2, 1, 2, 3, 5, 7]).slice(0, 3)
  const C: Q[] = []
  for (const a of A) for (const b of B) { const v = q(Math.abs(a), Math.abs(b)); if (!C.some((c) => qCmp(c, v) === 0)) C.push(v) }
  const D = [...new Set(A.flatMap((a) => B.map((b) => Math.abs(a) + Math.abs(b))))].sort((x, y) => x - y)
  return {
    text: `Se consideră mulțimile $A = ${set(A)}$ și $B = ${set(B)}$. Scrieți elementele mulțimilor: a) $C = \\{|x| \\mid x = \\frac{a}{b},\\ a \\in A,\\ b \\in B\\}$; b) $D = \\{|a| + |b| \\mid a \\in A,\\ b \\in B\\}$.`,
    solution: answers([
      `Luăm toate perechile $(a, b)$ și scriem fiecare număr o singură dată: $C = ${set(sortQ(C).map(qTex))}$.`,
      `$D = ${set(D)}$.`,
    ]),
    verify: () => C.length <= 9,
  }
}

// ================= level 3: Aprofundare și performanță ***, Supermate **** =================

/** The n-th decimal and the sum of the first decimals (p. 88, ex. 24). */
export function rNthDigit(rng: Rng): Made {
  const f = fracOf(rng, 'periodica mixta')
  const g = q(Math.abs(f[0]) % f[1] || 1, f[1])
  const dec = qDec(g)
  const m = dec.replace('{,}', ',').match(/,(\d*)\((\d+)\)/)!
  const pre = m[1], per = m[2]
  const N = int(rng, 100, 2030), K = int(rng, 50, 120)
  const digit = (i: number) => (i <= pre.length ? Number(pre[i - 1]) : Number(per[(i - pre.length - 1) % per.length]))
  const sumK = range(1, K).reduce((s, i) => s + digit(i), 0)
  const full = Math.floor((K - pre.length) / per.length), left = (K - pre.length) % per.length
  return {
    text: `Se consideră numărul rațional $${qTex(g)}$. a) Scrieți fracția zecimală corespunzătoare. b) Scrieți a $${N}$-a zecimală a acestei fracții. c) Calculați suma primelor $${K}$ zecimale ale fracției.`,
    solution: lines(
      `a) $${qTex(g)} = ${dec}$.`,
      `b) Zecimale înaintea perioadei: $${pre.length}$; cifre în perioadă: $${per.length}$. $${N} - ${pre.length} = ${N - pre.length}$, iar $${N - pre.length} = ${per.length} \\cdot ${Math.floor((N - pre.length) / per.length)} + ${(N - pre.length) % per.length}$, deci zecimala este $${digit(N)}$.`,
      `c) ${pre.length ? `Zecimalele dinaintea perioadei dau $${[...pre].map(Number).reduce((s, x) => s + x, 0)}$; ` : ''}urmează $${full}$ perioade întregi (suma cifrelor perioadei este $${[...per].map(Number).reduce((s, x) => s + x, 0)}$)${left ? ` și încă $${left}$ cifre` : ''}. Suma este $${sumK}$.`,
    ),
    verify: () => per.length >= 1 && digit(1) === Number(dec.replace('{,}', ',').split(',')[1][0]),
  }
}

/** The natural n for which n/a < b/c, and the like (p. 93, ex. 20, 23). */
export function rIneqN(rng: Rng): Made {
  const a = pick(rng, [2, 3, 5]), b = int(rng, 3, 13), c = pick(rng, [4, 7, 9])
  const S1 = range(0, 200).filter((n) => n * c < b * a)
  const p = int(rng, 2, 4), r = int(rng, 1, 2), s = pick(rng, [6, 8, 10])
  const lim = int(rng, 2, 4)
  // A = (p n + r) / s ; smallest n with A > 2/5 ; sum of n with A < lim
  const n1 = range(0, 100).find((n) => 5 * (p * n + r) > 2 * s)!
  const S2 = range(0, 200).filter((n) => p * n + r < lim * s)
  return {
    text: `a) Determinați numerele naturale $n$ pentru care $\\frac{n}{${a}} < \\frac{${b}}{${c}}$. b) Se consideră numărul rațional $A = \\frac{${p}n + ${r}}{${s}}$, unde $n \\in ${Ns}$. Determinați cel mai mic număr natural $n$ astfel încât $A > \\frac{2}{5}$ și calculați suma tuturor numerelor naturale $n$ pentru care $A < ${lim}$.`,
    solution: lines(
      `a) Aducem la același numitor: $${c}n < ${a * b}$, deci $n < \\frac{${a * b}}{${c}}$: $n \\in ${set(S1)}$.`,
      `b) $5(${p}n + ${r}) > 2 \\cdot ${s}$, adică $${5 * p}n > ${2 * s - 5 * r}$: cel mai mic $n$ este $${n1}$.`,
      `$${p}n + ${r} < ${lim * s}$, adică $${p}n < ${lim * s - r}$: $n \\in ${set(S2)}$, cu suma $${S2.reduce((t, x) => t + x, 0)}$.`,
    ),
    verify: () => S1.length > 0 && S2.length > 0,
  }
}

/** A percent of the distance on the axis, with decimals (p. 94, ex. 27). */
export function rAxisPercent(rng: Rng): Made {
  const at = -int(rng, 5, 95)
  const a = q(at, 10)
  const len = pick(rng, [10, 12, 15, 18, 20, 25])
  const b = q(at + len * 10, 10)
  const toO = q(-a[0], a[1])
  const mid = q(at + 5 * len, 10)
  return {
    text: `Pe axa numerelor se consideră punctele $A$ și $B$ de coordonate $${qDec(a)}$ și, respectiv, $${qDec(b)}$. Se parcurge distanța de la $A$ la $B$. a) Calculați ce procent din distanță s-a parcurs în momentul trecerii prin punctul $O$ (originea axei). b) Ce coordonată ar trebui să aibă un punct $M$ situat pe axă pentru ca procentul parcurs din distanță în momentul trecerii prin $M$ să fie $50\\%$?`,
    solution: lines(
      `$AB = ${qDec(b)} - (${qDec(a)}) = ${len}$.`,
      `a) $AO = ${qDec(toO)}$, iar $\\frac{${qDec(toO)}}{${len}} \\cdot 100 ${pctTex(q(toO[0] * 100, toO[1] * len))}$, deci s-a parcurs ${pctTex(q(toO[0] * 100, toO[1] * len)).startsWith('=') ? '' : 'aproximativ '}$${pctTex(q(toO[0] * 100, toO[1] * len)).replace(/^(= |\\approx )/, '')}\\%$ din distanță.`,
      `b) $M$ este mijlocul lui $AB$: coordonata lui este $${qDec(a)} + ${len / 2 === Math.floor(len / 2) ? len / 2 : String(len / 2).replace('.', '{,}')} = ${qDec(mid)}$.`,
    ),
    verify: () => qCmp(mid, q(at + at + len * 10, 20)) === 0,
  }
}

/** x/y with |x| < k and |y| = m, ordered (p. 93, ex. 19). */
export function rXY(rng: Rng): Made {
  const k = int(rng, 2, 3), m = int(rng, 2, 4)
  const xs = range(-k + 1, k - 1), ys = [-m, m]
  const vals: Q[] = []
  for (const x of xs) for (const y of ys) { const v = q(x, y); if (!vals.some((u) => qCmp(u, v) === 0)) vals.push(v) }
  const desc = sortQ(vals).reverse()
  return {
    text: `Se consideră numerele întregi $x$ și $y$ astfel încât $|x| < ${k}$ și $|y| = ${m}$. a) Determinați numerele $x$ și $y$. b) Ordonați descrescător numerele raționale de forma $\\frac{x}{y}$.`,
    solution: lines(
      `a) $x \\in ${set(xs)}$, $y \\in ${set(ys)}$.`,
      `b) Valorile distincte ale lui $\\frac{x}{y}$: $${desc.map(qTex).join(' > ')}$.`,
    ),
    verify: () => desc.length === 2 * (k - 1) + 1,
  }
}

// ================= the kinds =================

export const KINDS: GradeKind[] = [
  {
    id: 'vi-rationals', label: 'Numere raționale: fracții zecimale, axa, modulul, compararea', topic: 'Algebră',
    forms: {
      1: [rClassify, rSame, rToDecimal, rKind, rToFraction, rAbs, rOrder, rBetween],
      2: [rParts, rFromParts, rAbsEq, rIntegerFrac, rQuotSet],
      3: [rNthDigit, rIneqN, rAxisPercent, rXY],
    },
  },
]
