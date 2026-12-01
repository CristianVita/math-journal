// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), part II: "Teste de evaluare finală" (p. 246–250, Testele
// 1–4), photographed by the user, read on 1 December 2026. The tests are short items over the whole year; the items
// of a kind the lessons and the recap themes (grade6book25) did not give are here, each joined to the type of its
// subject, as in grade6book25: through PUISOR or through bookProportion (vi-proportion, vi-angles, vi-integers).
// Levels by content. The whole tests "as in the book" were refused by the user; the proofs (V.2) are skipped.
import type { Made } from './generators'
import { int, pick, shuffle, type Rng } from './tex'
import type { GradeKind } from './grade6book1'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const deg = (n: number) => `${n}^\\circ`
const ang = (s: string) => `\\angle ${s}`
const num = (x: number) => String(Math.round(x * 1000) / 1000).replace('.', '{,}')
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))
const fr = (p: number, q: number) => {
  const s = p * q < 0 ? '-' : ''
  const g = gcd(p, q), [a, b] = [Math.abs(p) / g, Math.abs(q) / g]
  return b === 1 ? `${s}${a}` : `${s}\\dfrac{${a}}{${b}}`
}
/** The divisors of k in Z, ascending. */
const zDivisors = (k: number) => {
  const d = Array.from({ length: k }, (_, i) => i + 1).filter((x) => k % x === 0)
  return [...d.map((x) => -x).reverse(), ...d]
}
const set = (xs: number[]) => (xs.length ? `\\{${xs.join(', ')}\\}` : '\\varnothing')

// ================= Numere întregi =================

/** (n² + k)/n ∈ Z, or (n² + n + k)/(n + 1) ∈ Z: the integer values of n (p. 246, T1 I.1; p. 247, T2 III.1). */
export function finIntFraction(rng: Rng): Made {
  const k = pick(rng, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15])
  if (rng() < 0.5) {
    const ns = zDivisors(k)
    return {
      text: `Determinați valorile întregi ale lui $n$ pentru care $\\dfrac{n^2 + ${k}}{n}$ este număr întreg.`,
      solution: lines(
        `$\\dfrac{n^2 + ${k}}{n} = n + \\dfrac{${k}}{n}$ ($n \\ne 0$), deci trebuie ca $n$ să fie divizor întreg al lui ${k}.`,
        `$n \\in ${set(ns)}$.`,
      ),
      noFig: true,
      verify: () => ns.every((n) => (n * n + k) % n === 0),
    }
  }
  const ns = zDivisors(k).map((d) => d - 1)
  return {
    text: `Determinați valorile întregi ale lui $n$ pentru care $\\dfrac{n^2 + n + ${k}}{n + 1}$ este număr întreg.`,
    solution: lines(
      `$\\dfrac{n^2 + n + ${k}}{n + 1} = \\dfrac{n(n + 1) + ${k}}{n + 1} = n + \\dfrac{${k}}{n + 1}$, deci $n + 1$ este divizor întreg al lui ${k}: $n + 1 \\in ${set(zDivisors(k))}$.`,
      `$n \\in ${set(ns)}$.`,
    ),
    noFig: true,
    verify: () => ns.every((n) => (n * n + n + k) % (n + 1) === 0),
  }
}

/** x = a·(−1)^n + b·(−1)^(n+1) + c·(−1)^(n+2): its values and an expression with moduli (p. 248, T2 V.1 b). */
export function finAlternating(rng: Rng): Made {
  const a = int(rng, 2, 7), b = int(rng, 2, 6), c = int(rng, 2, 6), m = int(rng, 2, 6)
  const s = a - b - c
  if (s === 0 || Math.abs(s) === 1) return finAlternating(rng)
  const E = (x: number) => Math.abs(x) - m * Math.abs(x - 1)
  const vals = [s, -s]
  return {
    text: `Fie $x = ${a} \\cdot (-1)^n + ${b} \\cdot (-1)^{n+1} - ${c} \\cdot (-1)^{n+2}$, $n \\in \\mathbb{N}$. Determinați valorile expresiei $E(x) = |x| - ${m} \\cdot |x - 1|$.`,
    solution: lines(
      `$(-1)^{n+1} = -(-1)^n$ și $(-1)^{n+2} = (-1)^n$, deci $x = (-1)^n \\cdot (${a} - ${b} - ${c}) = ${s} \\cdot (-1)^n$.`,
      `Pentru $n$ par, $x = ${s}$: $E = |${s}| - ${m} \\cdot |${s - 1}| = ${E(s)}$. Pentru $n$ impar, $x = ${-s}$: $E = |${-s}| - ${m} \\cdot |${-s - 1}| = ${E(-s)}$.`,
      `Valorile expresiei: ${vals.map(E).map((v) => `$${v}$`).join(' și ')}.`,
    ),
    noFig: true,
    verify: () => E(s) !== undefined,
  }
}

/** a = 2^(n+2) − 2^(n+1) − 2^n and a/x = 4^m / 0,25 (p. 246, T1 I.2). */
export function finPowersFraction(rng: Rng): Made {
  const n = int(rng, 20, 2030), k = int(rng, 0, 6)
  // a = 2^n; 4^m / 0,25 = 2^(2m + 2); choose 2m + 2 = n − k ⇒ x = 2^k; need n − k even
  const e = n - k
  if (e % 2) return finPowersFraction(rng)
  const m = (e - 2) / 2
  return {
    text: `Dacă $a = 2^{${n + 2}} - 2^{${n + 1}} - 2^{${n}}$ și $\\dfrac{a}{x} = \\dfrac{4^{${m}}}{0{,}25}$, aflați numărul $x$.`,
    solution: lines(
      `$a = 2^{${n}} \\cdot (2^2 - 2 - 1) = 2^{${n}}$.`,
      `$\\dfrac{4^{${m}}}{0{,}25} = 4^{${m}} \\cdot 4 = 4^{${m + 1}} = 2^{${2 * m + 2}}$.`,
      `$x = a : 2^{${e}} = 2^{${n}} : 2^{${e}} = 2^{${k}}${k > 1 ? ` = ${2 ** k}` : k === 1 ? '' : ' = 1'}$.`,
    ),
    noFig: true,
    verify: () => 2 * m + 2 === e,
  }
}

// ================= Numere raționale =================

/** Four numbers in decreasing order with an unknown integer b in −b/10 (p. 246, T1 II.1). */
export function finOrderUnknown(rng: Rng): Made {
  // −p/q > −A > −b/10 > −B, with A, B decimals one tenth apart from the only possible b
  const b = int(rng, 11, 79)
  const A = (b - 1) / 10, B = (b + 1) / 10
  const q = pick(rng, [2, 4, 5])
  const p = Math.floor(A * q) - (Number.isInteger(A * q) ? 1 : 0)
  if (p <= 0 || gcd(p, q) !== 1) return finOrderUnknown(rng)
  return {
    text: `Știind că $b$ este un număr întreg și că numerele $-${fr(p, q)}$, $${num(-A)}$, $-\\dfrac{b}{10}$ și $${num(-B)}$ sunt scrise în ordine descrescătoare, aflați $b$.`,
    solution: lines(
      `$${num(-A)} > -\\dfrac{b}{10} > ${num(-B)}$, adică $${num(-A * 10)} > -b > ${num(-B * 10)}$, deci $${b - 1} < b < ${b + 1}$.`,
      `Singurul întreg dintre ${b - 1} și ${b + 1} este $b = ${b}$. Verificare: $-${fr(p, q)} = ${num(-p / q)} > ${num(-A)}$.`,
    ),
    noFig: true,
    verify: () => -p / q > -A,
  }
}

/** |a·x − b| − c = d: the sum of the rational solutions (p. 249, T4 II.1). */
export function finAbsSum(rng: Rng): Made {
  const a = int(rng, 2, 9), b = int(rng, -9, 9), c = int(rng, 1, 6), d = int(rng, 1, 9)
  if (b === 0) return finAbsSum(rng)
  const r = c + d
  const x1 = [b + r, a], x2 = [b - r, a]
  return {
    text: `Calculați suma numerelor raționale $x$ care verifică egalitatea $|${a}x ${b < 0 ? '+' : '-'} ${Math.abs(b)}| - ${c} = ${d}$.`,
    solution: lines(
      `$|${a}x ${b < 0 ? '+' : '-'} ${Math.abs(b)}| = ${r}$, deci $${a}x ${b < 0 ? '+' : '-'} ${Math.abs(b)} = ${r}$ sau $${a}x ${b < 0 ? '+' : '-'} ${Math.abs(b)} = -${r}$.`,
      `$x_1 = ${fr(x1[0], x1[1])}$, $x_2 = ${fr(x2[0], x2[1])}$; suma lor este $${fr(2 * b, a)}$.`,
    ),
    noFig: true,
    verify: () => x1[0] + x2[0] === 2 * b && r > 0,
  }
}

// ================= Proporții =================

/** a, b inversely proportional to p and q, with their product (p. 246, T1 II.2). */
export function finInverseProduct(rng: Rng): Made {
  let p, q
  do { p = int(rng, 2, 9); q = int(rng, 2, 9) } while (p >= q || gcd(p, q) !== 1)
  const k = int(rng, 2, 12)
  const a = q * k, b = p * k
  return {
    text: `Numerele $a$ și $b$ sunt invers proporționale cu ${p} și ${q}. Dacă produsul lor este ${a * b}, aflați diferența $a - b$ (numerele sunt pozitive).`,
    solution: lines(
      `$${p}a = ${q}b$, deci $\\dfrac{a}{${q}} = \\dfrac{b}{${p}} = k$: $a = ${q}k$, $b = ${p}k$.`,
      `$${p * q}k^2 = ${a * b}$, $k^2 = ${k * k}$, $k = ${k}$: $a = ${a}$, $b = ${b}$ și $a - b = ${a - b}$.`,
    ),
    noFig: true,
    verify: () => a * p === b * q,
  }
}

/** b/p = q/a and q/a = r/(a + c): the product bc (p. 248, T2 V.1 a). */
export function finChainRatios(rng: Rng): Made {
  const p = int(rng, 2, 9), q = int(rng, 2, 9), r = q + int(rng, 1, 6)
  return {
    text: `Știind că $\\dfrac{b}{${p}} = \\dfrac{${q}}{a}$ și $\\dfrac{${q}}{a} = \\dfrac{${r}}{a + c}$, calculați $bc$.`,
    solution: lines(
      `Din prima proporție: $ab = ${p * q}$, deci $b = \\dfrac{${p * q}}{a}$.`,
      `Din a doua: $${q}(a + c) = ${r}a$, deci $${q}c = ${r - q}a$ și $c = ${fr(r - q, q)}${(r - q) % q === 0 ? '' : ' \\cdot '}a$.`,
      `$bc = \\dfrac{${p * q}}{a} \\cdot ${fr(r - q, q)}${(r - q) % q === 0 ? '' : ' \\cdot '}a = ${p * (r - q)}$.`,
    ),
    noFig: true,
    verify: () => p * (r - q) > 0,
  }
}

// ================= Divizibilitate, mulțimi =================

/** (n + a) | m, (n − b) | (2n + c): products, largest values, sums (p. 250, T4 IV). */
export function finDivides(rng: Rng): Made {
  const m = pick(rng, [6, 8, 10, 12, 15, 18]), a = int(rng, 1, 2)
  const ns1 = Array.from({ length: m + 1 }, (_, n) => n).filter((n) => m % (n + a) === 0)
  const b = int(rng, 1, 4), c = int(rng, 1, 9)
  const k = 2 * b + c // 2n + c = 2(n − b) + k
  const ns2 = Array.from({ length: k + b + 1 }, (_, n) => n).filter((n) => n !== b && k % (n - b) === 0)
  const S = ns2.reduce((x, y) => x + y, 0)
  return {
    text: `a) Calculați produsul numerelor naturale $n$ pentru care $(n + ${a}) \\mid ${m}$. b) Calculați suma numerelor naturale $n$ pentru care $(n - ${b}) \\mid (2n + ${c})$.`,
    solution: lines(
      `a) $n + ${a}$ este divizor natural al lui ${m}, cel puțin ${a}: $n \\in ${set(ns1)}$, iar produsul este ${ns1.reduce((x, y) => x * y, 1)}.`,
      `b) $2n + ${c} = 2(n - ${b}) + ${k}$, deci $(n - ${b}) \\mid ${k}$, unde $n - ${b}$ este întreg, cel puțin $-${b}$: $n - ${b} \\in ${set(zDivisors(k).filter((d) => d >= -b))}$.`,
      `$n \\in ${set(ns2)}$, iar suma lor este ${S}.`,
    ),
    noFig: true,
    verify: () => ns2.every((n) => (2 * n + c) % (n - b) === 0),
  }
}

/** (an + b)/(cn + d) is irreducible for every n (p. 247, T2 III.2). */
export function finIrreducible(rng: Rng): Made {
  let a, b, c, d
  do { a = int(rng, 2, 9); c = int(rng, 2, 11); b = int(rng, 1, 15); d = int(rng, 1, 20) } while (Math.abs(a * d - b * c) !== 1 || a === c)
  const sgn = c * b - a * d
  return {
    text: `Arătați că fracția $\\dfrac{${a}n + ${b}}{${c}n + ${d}}$ este ireductibilă pentru orice $n \\in \\mathbb{N}$.`,
    solution: lines(
      `Fie $d'$ un divizor comun al numerelor $${a}n + ${b}$ și $${c}n + ${d}$. Atunci $d'$ divide $${c}(${a}n + ${b}) = ${a * c}n + ${b * c}$ și $${a}(${c}n + ${d}) = ${a * c}n + ${a * d}$.`,
      `$d'$ divide diferența lor: $${Math.max(b * c, a * d)} - ${Math.min(b * c, a * d)} = 1$, deci $d' = 1$ și fracția este ireductibilă.`,
    ),
    noFig: true,
    verify: () => Math.abs(sgn) === 1,
  }
}

/** A = {x ∈ Z | k/(x + s) ∈ Z}, B = {y ∈ Z | p < 2y + 1 ≤ q}: A ∩ B (p. 247, T2 III.3). */
export function finSetsIntersect(rng: Rng): Made {
  const k = pick(rng, [3, 5, 6, 7, 8, 10, 12]), s = int(rng, 1, 4)
  const p = -int(rng, 1, 7), q = int(rng, 3, 9)
  const A = zDivisors(k).map((d) => d - s)
  const B = Array.from({ length: 30 }, (_, i) => i - 15).filter((y) => p < 2 * y + 1 && 2 * y + 1 <= q)
  const I = A.filter((x) => B.includes(x))
  return {
    text: `Se consideră mulțimile $A = \\left\\{x \\in \\mathbb{Z} \\,\\middle|\\, \\dfrac{${k}}{x + ${s}} \\in \\mathbb{Z}\\right\\}$ și $B = \\{y \\in \\mathbb{Z} \\mid ${p} < 2y + 1 \\le ${q}\\}$. Determinați $A \\cap B$. Sunt mulțimile $A$ și $B$ disjuncte?`,
    solution: lines(
      `$x + ${s}$ este divizor întreg al lui ${k}: $x + ${s} \\in ${set(zDivisors(k))}$, deci $A = ${set(A)}$.`,
      `$${p} < 2y + 1 \\le ${q}$ dă $${p - 1} < 2y \\le ${q - 1}$, adică $${fr(p - 1, 2)} < y \\le ${fr(q - 1, 2)}$: $B = ${set(B)}$.`,
      `$A \\cap B = ${set(I)}$; mulțimile ${I.length ? 'nu sunt disjuncte' : 'sunt disjuncte'}.`,
    ),
    noFig: true,
    verify: () => B.length > 0,
  }
}

/** The probability that a number from {1, …, N} is prime (p. 249, T4 I.1). */
export function finPrimeProbability(rng: Rng): Made {
  const N = pick(rng, [10, 20, 25, 30, 40, 50, 60])
  const primes = Array.from({ length: N }, (_, i) => i + 1).filter((n) => n > 1 && Array.from({ length: n - 2 }, (_, i) => i + 2).every((d) => n % d))
  return {
    text: `Care este probabilitatea ca, alegând la întâmplare un număr din mulțimea $\\{1, 2, 3, \\ldots, ${N}\\}$, acesta să fie număr prim?`,
    solution: lines(
      `Numerele prime până la ${N}: ${primes.join(', ')}; sunt ${primes.length}.`,
      `$P = \\dfrac{${primes.length}}{${N}}${gcd(primes.length, N) > 1 ? ` = ${fr(primes.length, N)}` : ''}$.`,
    ),
    noFig: true,
    verify: () => primes.length > 0,
  }
}

// ================= Unghiuri, cerc =================

/** Three angles with a given sum: the sum of their complements; parallels and a secant with 5x (p. 246, T1 I.3, II.3; p. 247, T2 II.3). */
export function finAnglesQuick(rng: Rng): Made {
  const s = 10 * int(rng, 3, 8)
  const k = pick(rng, [2, 3, 4, 5, 6])
  const e = k * int(rng, 5, Math.floor(170 / k))
  const ext = rng() < 0.5
  const x = ext ? (180 - e) / k : e / k
  if (!Number.isInteger(x) || e === 90) return finAnglesQuick(rng)
  return {
    text: `a) Suma măsurilor a trei unghiuri ascuțite este $${deg(s)}$. Calculați suma măsurilor complementelor celor trei unghiuri. b) Două drepte paralele formează cu o secantă o pereche de unghiuri ${ext ? 'externe de aceeași parte a secantei' : 'corespondente'}, cu măsurile de $${k}x$, respectiv $${deg(e)}$. Aflați $x$.`,
    solution: lines(
      `a) $(90^\\circ - a) + (90^\\circ - b) + (90^\\circ - c) = 270^\\circ - (a + b + c) = 270^\\circ - ${deg(s)} = ${deg(270 - s)}$.`,
      ext
        ? `b) Unghiurile externe de aceeași parte a secantei sunt suplementare: $${k}x = 180^\\circ - ${deg(e)} = ${deg(180 - e)}$, deci $x = ${deg(x)}$.`
        : `b) Unghiurile corespondente sunt congruente: $${k}x = ${deg(e)}$, deci $x = ${deg(x)}$.`,
    ),
    noFig: true,
    verify: () => x > 0,
  }
}

/** The position of two circles from the radii and the distance between the centres; the major arc (p. 248, T3 II.3; p. 250, T4 II.3). */
export function finCircles(rng: Rng): Made {
  const r1 = int(rng, 2, 10), r2 = r1 + int(rng, 1, 8)
  const kind = int(rng, 0, 4)
  const d = [r1 + r2, r2 - r1, r1 + r2 + int(rng, 1, 6), int(rng, r2 - r1 + 1, r1 + r2 - 1), int(rng, 0, Math.max(0, r2 - r1 - 1))][kind]
  const verdict = ['tangente exterior', 'tangente interior', 'exterioare', 'secante', 'interioare (unul în interiorul celuilalt)'][kind]
  const t = int(rng, 20, 170)
  return {
    text: `a) Se consideră cercurile $\\mathcal{C}_1(O_1, r_1)$ și $\\mathcal{C}_2(O_2, r_2)$. Dacă $r_1 = ${r1}$ cm, $r_2 = ${r2}$ cm și $O_1O_2 = ${d}$ cm, precizați poziția cercurilor. b) Punctele $M$ și $N$ aparțin unui cerc de centru $O$. Dacă $${ang('MON')} = ${deg(t)}$, aflați măsura arcului mare $\\overset{\\frown}{MN}$.`,
    solution: lines(
      `a) $r_1 + r_2 = ${r1 + r2}$ cm, $r_2 - r_1 = ${r2 - r1}$ cm. ${kind === 0 ? `$O_1O_2 = r_1 + r_2$` : kind === 1 ? `$O_1O_2 = r_2 - r_1$` : kind === 2 ? `$O_1O_2 > r_1 + r_2$` : kind === 3 ? `$r_2 - r_1 < O_1O_2 < r_1 + r_2$` : `$O_1O_2 < r_2 - r_1$`}, deci cercurile sunt ${verdict}.`,
      `b) Arcul mic $MN$ are măsura unghiului la centru, $${deg(t)}$, deci arcul mare are $360^\\circ - ${deg(t)} = ${deg(360 - t)}$.`,
    ),
    noFig: true,
    verify: () => d >= 0,
  }
}

// ================= Triunghiul =================

/** Quick facts: the bisector of the right angle's neighbour, the centroid, the altitude of a right isosceles triangle (p. 248, T3 I.1–2; p. 249, T4 I.3). */
export function finTriangleFacts(rng: Rng): Made {
  const t = int(rng, 23, 44), g = int(rng, 2, 12), h = int(rng, 1, g), m = int(rng, 3, 30) / 2
  return {
    text: `Completați: a) Bisectoarea unghiului $N$ al triunghiului dreptunghic $MNP$, cu $${ang('M')} = 90^\\circ$, formează cu ipotenuza $NP$ un unghi cu măsura de $${deg(t)}$. Măsura unghiului $P$ este egală cu ... . b) Dacă $M$ și $N$ sunt mijloacele laturilor $BC$ și $AC$ ale unui triunghi $ABC$, $AM \\cap BN = \\{G\\}$, $GM = ${g}$ cm și $BG = ${2 * h}$ cm, atunci $AM - BN = $ ... . c) Triunghiul $DEF$ este dreptunghic isoscel, cu $${ang('D')} = 90^\\circ$, și $DQ \\perp EF$. Dacă $DQ = ${num(m)}$ cm, atunci ipotenuza are lungimea ... .`,
    solution: lines(
      `a) $${ang('N')} = 2 \\cdot ${deg(t)} = ${deg(2 * t)}$, deci $${ang('P')} = 90^\\circ - ${deg(2 * t)} = ${deg(90 - 2 * t)}$.`,
      `b) $G$ este centrul de greutate: $AM = 3 \\cdot GM = ${3 * g}$ cm, $BN = \\dfrac{3}{2} \\cdot BG = ${3 * h}$ cm, deci $AM - BN = ${3 * g - 3 * h}$ cm.`,
      `c) În triunghiul dreptunghic isoscel, înălțimea $DQ$ este și mediană, iar mediana corespunzătoare ipotenuzei este jumătate din ipotenuză: $EF = 2 \\cdot ${num(m)} = ${num(2 * m)}$ cm.`,
    ),
    noFig: true,
    verify: () => 90 - 2 * t > 0,
  }
}

/** Equal exterior angles ABE = ACF: the triangle is isosceles; D the midpoint of BC (p. 248, T2 IV). */
export function finExteriorEqual(rng: Rng): Made {
  const e = int(rng, 92, 178)
  const b = 180 - e, a = 180 - 2 * b
  const V = shuffle(rng, ['ABC', 'MNP', 'DEF', 'RST'])[0]
  const [A, B, C] = V.split('')
  const D = A === 'D' ? 'Q' : 'D'
  return {
    text: `Unghiurile exterioare triunghiului $${V}$ cu vârfurile în $${B}$ și $${C}$ au măsurile egale cu $${deg(e)}$ fiecare. Dacă punctul $${D}$ este mijlocul segmentului $${B}${C}$, aflați măsurile unghiurilor $${A}${B}${D}$, $${A}${D}${C}$ și $${B}${A}${C}$.`,
    solution: lines(
      `Unghiurile interioare din $${B}$ și $${C}$ sunt suplementele unghiurilor exterioare: $${ang(B)} = ${ang(C)} = 180^\\circ - ${deg(e)} = ${deg(b)}$; triunghiul este isoscel, cu baza $${B}${C}$. $${ang(A + B + D)} = ${ang(B)} = ${deg(b)}$.`,
      `$${ang(B + A + C)} = 180^\\circ - 2 \\cdot ${deg(b)} = ${deg(a)}$.`,
      `În triunghiul isoscel, mediana $${A}${D}$ este și înălțime: $${ang(A + D + C)} = 90^\\circ$.`,
    ),
    noFig: true,
    verify: () => a > 0,
  }
}

export const KINDS: GradeKind[] = [
  { id: 'vi-book-final-integers', label: 'Teste finale: numere întregi', topic: 'Algebră', joins: 'vi-integers', forms: { 1: [], 2: [finIntFraction], 3: [finAlternating, finPowersFraction] } },
  { id: 'vi-book-final-rationals', label: 'Teste finale: numere raționale', topic: 'Algebră', joins: 'vi-rationals', forms: { 1: [], 2: [finOrderUnknown, finAbsSum], 3: [] } },
  { id: 'vi-book-final-proportion', label: 'Teste finale: proporții', topic: 'Algebră', joins: 'vi-proportion', forms: { 1: [], 2: [finInverseProduct], 3: [finChainRatios] } },
  { id: 'vi-book-final-gcd', label: 'Teste finale: divizibilitate', topic: 'Algebră', joins: 'vi-gcd-lcm', forms: { 1: [], 2: [finIrreducible], 3: [finDivides] } },
  { id: 'vi-book-final-sets', label: 'Teste finale: mulțimi', topic: 'Algebră', joins: 'vi-sets', forms: { 1: [], 2: [finSetsIntersect], 3: [] } },
  { id: 'vi-book-final-data', label: 'Teste finale: probabilități', topic: 'Algebră', joins: 'vi-data', forms: { 1: [finPrimeProbability], 2: [], 3: [] } },
  { id: 'vi-book-final-angles', label: 'Teste finale: unghiuri', topic: 'Geometrie', joins: 'vi-angles', forms: { 1: [finAnglesQuick], 2: [], 3: [] } },
  { id: 'vi-book-final-circle', label: 'Teste finale: cercul', topic: 'Geometrie', joins: 'vi-lines-circle', forms: { 1: [finCircles], 2: [], 3: [] } },
  { id: 'vi-book-final-triangle', label: 'Teste finale: triunghiul', topic: 'Geometrie', joins: 'vi-triangle', forms: { 1: [finTriangleFacts, finExteriorEqual], 2: [], 3: [] } },
]
