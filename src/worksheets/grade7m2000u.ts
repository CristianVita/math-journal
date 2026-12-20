// Grade VII algebra after the workbook "Mate 2000+ Consolidare", part II (Paralela 45), photographed by the user:
// chapter I, lesson 4 "Probleme care se rezolvă cu ajutorul ecuațiilor sau al sistemelor" (pp. 31–36, ex. 1–60), the
// section 5 "Probleme de matematică aplicată în viața cotidiană" (p. 36, ex. 1–5) and the tests of chapter I (Testele 1–4,
// pp. 36–38, and the self-evaluation test pp. 39–40). No new kind: the forms join `vii-eq-problems` (word problems),
// `vii-linear-system` and `vii-linear-eq` (grade7puisor13.ts / 12.ts / 11.ts) through `joins`. Printed answers (pp. 173-174)
// compared on 20 Dec (ex. 1-60, section 5, Testele 1-4: no difference in our method): every `verify` searches the answer again from the data of the statement (all the
// candidates are tried, exactly one must fit) or substitutes into the original equations.
// Levels by the stars: ex. 1–18 (*) = 1, ex. 19–37 (**) = 2, ex. 38–57 (***) and 58–60 (****) = 3; the unstarred section 5 and
// the tests = 3, except the plain items (section 5 ex. 1–3, test I.3, II.3 and the easy equations) which are at level 2.
// Level 1: ex. 1, 2, 4 (sumRelations), 3, 5, 13, 16 (quotientRemainder), 7, 15 (classShare), 8, 9, 10 (threeNumbersEasy), 18.
// Level 2: ex. 19–20 (girlsMorePercent; 19 and 25 are `twoKinds` of the host), 21 (twoDaysSpending), 22 (boxesBallsEasy),
// 23 (fractionDifference), 24 (threeNumbersLess), 26 (nutsChain), 27 and 29 (distribution), 30 (periodicTrip), 32 (ballsPairs),
// 34 (fabric), 35 (quotientRatio), 36 (classChange); the test II.5 (twoNumbersCombo); section 5 ex. 1, 2, 3 (schoolCycles,
// threeParts); the test I.3 (numberFractionsSum); the tests' equations (fractionEq, radicalEq, pointOnLine).
// Level 3: ex. 31 and 47 (tripChain), 38 is `ages` of the host, 39, 40 (distributionMixed), 41, 56 (twoWorkersNorm), 42
// (boxesMove), 43 (salaryPremium), 44, 57 and the tests (percentSumSystem, percentPairsSystem), 48 and the test IV.6
// (olympiadPrizes), 49, 52 (fractionDifferenceHard), 50 (chainQuotients), 51 (boxesBallsFractions), 53, 54 (threeNumbersPivot),
// 55 (weeksOfNorm), 58, 59 (equalPercents), 60 and section 5 ex. 5 (twoTaps), section 5 ex. 4 (familyAges), the tests
// (ratioNumbers, candiesLeft, productsOfThree, classChangeFractions, the three kinds of systems).
// Left out, equal to a form of the host: ex. 11 (`ages`), 12, 14 (`consecutiveSum`), 17, 37, 38, the tests' price problems
// II.1 and 3.4 (`percentChanges`: successive rises and falls), 19, 25, 28, 33 (`twoKinds`: points per answer, flats with 2 or 3
// rooms), 45, 46 (`twoKinds`: the price of a kilogram or of an item from two purchases), the tests' plain systems (3x + 2y = 12,
// x + 2y = 11, x + 3y = 0, 5x + 3y = 4: `vii-linear-system`), I.2 of the self-evaluation test (find a and b from the solution:
// `vii-linear-system`), T1.2 and T4.2 (sum and difference/relation of two numbers: `sumRelations`). Not made: the interpretation
// of ex. 31's "din întreaga sumă" (a fraction of the whole sum on day two: `tripChain` uses only fractions of the rest).
// Book mistakes: test 4, ex. 5 (p. 38): "276 lei" with "5 lei more than a third of the first two together" gives the third child
// 72,75 lei (4z - 15 = 276): the statement does not have a whole answer, the form `threeNumbersPivot` is written with numbers
// that fit. The printed answer (72, 96, 108) fits "52 lei" instead of "5 lei": a misprint in the statement. The text of ex. 20 on p. 33 is read as "fetele cu 25% mai multe". Ex. 60 and section 5 ex. 5: "va umple singur
// bazinul în b ore" is ambiguous; read as "the second one needs b more hours alone to finish" (it fits the data: 12/20 + 24/60 = 1)
// and written like that in the forms.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { de, gcd, int, pick, type Rng } from './tex'
import { q, qAdd, qDec, qDiv, qMul, qSub, qTex, qVal, type Q } from './ratUtil'

// ───────────────────────────── helpers ─────────────────────────────

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const range = (a: number, b: number, step = 1) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => a + i * step)
const memo = <T,>(f: () => T[]): (() => T[]) => { let c: T[] | undefined; return () => (c ??= f()) }
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b
const par = (n: number) => (n < 0 ? `\\left(${n}\\right)` : String(n))
/** k·sym as a term, after another term unless `first` */
const tm = (k: number, sym: string, first = false) => {
  if (k === 0) return ''
  const a = Math.abs(k), body = `${a === 1 ? '' : a}${sym}`
  return first ? `${k < 0 ? '-' : ''}${body}` : `${k < 0 ? ' - ' : ' + '}${body}`
}
const MULT: Record<number, string> = { 2: 'dublul', 3: 'triplul', 4: 'împătritul' }
const UNIT: Record<number, string> = { 2: 'jumătate', 3: 'o treime', 4: 'un sfert', 5: 'o cincime', 6: 'o șesime' }
/** "jumătate", "o treime", else "$\frac{p}{q}$" (to be followed by "din") */
const fw = (p: number, n: number) => (p === 1 && UNIT[n] ? UNIT[n] : `$\\frac{${p}}{${n}}$`)
const lei = (n: number) => (n === 1 ? '1 leu' : `${de(n)} lei`)
const ani = (n: number) => (n === 1 ? '1 an' : `${de(n)} ani`)
const ore = (n: number) => (n === 1 ? 'o oră' : `${de(n)} ore`)
const zile = (n: number) => (n === 1 ? 'o zi' : `${de(n)} zile`)
const pct = (p: number) => `$${p}\\%$`
/** the single solution of a search, or undefined when there are none or several */
const only = <T,>(xs: T[]): T | undefined => (xs.length === 1 ? xs[0] : undefined)

/** the solution of a·x + b·y = c, a'·x + b'·y = c' as exact fractions, or undefined */
function solve2(a1: number, b1: number, c1: number, a2: number, b2: number, c2: number): [Q, Q] | undefined {
  const d = a1 * b2 - a2 * b1
  if (d === 0) return undefined
  return [q(c1 * b2 - c2 * b1, d), q(a1 * c2 - a2 * c1, d)]
}
/** the system by reduction, with whole numbers and a whole solution (x0, y0) */
function reduceSteps(a1: number, b1: number, c1: number, a2: number, b2: number, c2: number, x0: number, y0: number, xv = 'x', yv = 'y'): string {
  const g = gcd(Math.abs(a1), Math.abs(a2)) || 1, m1 = a2 / g, m2 = a1 / g
  const B = b1 * m1 - b2 * m2, C = c1 * m1 - c2 * m2
  const e = (a: number, b: number, c: number) => `${tm(a, xv, true)}${tm(b, yv)} = ${c}`
  return lines(
    `$$\\begin{cases} ${e(a1, b1, c1)} \\\\ ${e(a2, b2, c2)} \\end{cases}$$`,
    `Înmulțim prima ecuație cu $${par(m1)}$ și a doua cu $${par(m2)}$, ca $${xv}$ să aibă același coeficient: $${e(a1 * m1, b1 * m1, c1 * m1)}$ și $${e(a2 * m2, b2 * m2, c2 * m2)}$.`,
    `Scădem ecuațiile: $${tm(B, yv, true)} = ${C} \\Rightarrow ${yv} = ${y0}$. Înlocuim în prima ecuație: $${tm(a1, xv, true)} ${b1 < 0 ? '-' : '+'} ${Math.abs(b1)} \\cdot ${par(y0)} = ${c1} \\Rightarrow ${tm(a1, xv, true)} = ${c1 - b1 * y0} \\Rightarrow ${xv} = ${x0}$.`,
    `Soluția sistemului este $\\left(${x0}; ${y0}\\right)$.`,
  )
}

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 32, ex. 1, 2 and 4: two numbers, their sum and a relation */
export function sumRelations(rng: Rng): Made {
  const story = pick(rng, ['more', 'third', 'frac'] as const)
  if (story === 'more') {
    const k = int(rng, 2, 4), d = int(rng, 5, 60), x = int(rng, 8, 150), y = k * x + d, S = x + y
    return {
      text: `Aflați două numere naturale, știind că suma lor este ${S}, iar al doilea este cu ${d} mai mare decât ${MULT[k]} primului.`,
      solution: lines(
        `Fie $x$ primul număr; al doilea este $${k}x + ${d}$.`,
        `$x + ${k}x + ${d} = ${S} \\Rightarrow ${k + 1}x = ${S - d} \\Rightarrow x = ${x}$, deci al doilea număr este $${k} \\cdot ${x} + ${d} = ${y}$.`,
        `Numerele sunt ${x} și ${y}.`,
      ),
      verify: () => { const s: number[] = []; for (let a = 0; a <= S; a++) if (S - a === k * a + d) s.push(a); return only(s) === x && S - x === y },
      noFig: true,
    }
  }
  if (story === 'third') {
    const m = int(rng, 2, 5), u = int(rng, 5, 60), d = int(rng, 10, 70), y = m * u, x = u + d, S = x + y
    return {
      text: `Suma a două numere naturale este ${S}. Aflați numerele, știind că primul este cu ${d} mai mare decât ${UNIT[m]} din al doilea.`,
      solution: lines(
        `Fie $y$ al doilea număr; primul este $\\frac{y}{${m}} + ${d}$.`,
        `$\\frac{y}{${m}} + ${d} + y = ${S} \\Rightarrow \\frac{${m + 1}y}{${m}} = ${S - d} \\Rightarrow y = ${S - d} \\cdot \\frac{${m}}{${m + 1}} = ${y}$.`,
        `Al doilea număr este ${y}, iar primul este $\\frac{${y}}{${m}} + ${d} = ${x}$.`,
      ),
      verify: () => { const s: number[] = []; for (let b = 1; b < S; b++) if (b % m === 0 && S - b === b / m + d) s.push(b); return only(s) === y && S - y === x },
      noFig: true,
    }
  }
  const [p, n] = pick(rng, [[2, 3], [3, 4], [2, 5], [3, 5], [1, 2], [3, 8]] as const), r = int(rng, 2, 5), t = int(rng, 4, 40)
  const x = n * t, y = r * p * t, S = x + y
  return {
    text: `Suma a două numere naturale este ${S}. Aflați numerele, știind că $\\frac{${p}}{${n}}$ din primul număr reprezintă ${UNIT[r]} din al doilea număr.`,
    solution: lines(
      `Fie $x$ primul număr. Din $\\frac{${p}}{${n}}x = \\frac{y}{${r}}$ rezultă $y = \\frac{${r * p}}{${n}}x$.`,
      `$x + \\frac{${r * p}}{${n}}x = ${S} \\Rightarrow \\frac{${n + r * p}}{${n}}x = ${S} \\Rightarrow x = ${S} \\cdot \\frac{${n}}{${n + r * p}} = ${x}$ și $y = ${S} - ${x} = ${y}$.`,
    ),
    verify: () => { const s: number[] = []; for (let a = 1; a < S; a++) if (p * a * r === n * (S - a)) s.push(a); return only(s) === x && S - x === y },
    noFig: true,
  }
}

/** p. 32, ex. 3, 5, 13 and 16: the sum or the difference of two numbers, the quotient and the remainder of their division */
export function quotientRemainder(rng: Rng): Made {
  const diff = rng() < 0.5, k = int(rng, 2, 9), y = int(rng, 8, 60), r = int(rng, 1, Math.min(y - 1, 12)), x = k * y + r
  const D = diff ? x - y : x + y
  const rel = diff ? 'diferența' : 'suma'
  const lead = diff ? 'cel mai mare la cel mai mic' : 'numărul mai mare la numărul mai mic'
  return {
    text: `Aflați două numere naturale nenule, știind că ${rel} lor este ${D} și că, împărțind ${lead}, obținem câtul ${k} și restul ${r}.`,
    solution: lines(
      `Fie $y$ numărul mai mic. Din teorema împărțirii cu rest, numărul mai mare este $${k}y + ${r}$ (restul $${r}$ este mai mic decât $y$).`,
      diff
        ? `$${k}y + ${r} - y = ${D} \\Rightarrow ${k - 1}y = ${D - r} \\Rightarrow y = ${y}$, deci numărul mai mare este $${k} \\cdot ${y} + ${r} = ${x}$.`
        : `$${k}y + ${r} + y = ${D} \\Rightarrow ${k + 1}y = ${D - r} \\Rightarrow y = ${y}$, deci numărul mai mare este $${k} \\cdot ${y} + ${r} = ${x}$.`,
      `Numerele sunt ${y} și ${x}.`,
    ),
    verify: () => {
      const s: number[] = []
      for (let b = r + 1; b <= D; b++) { const a = k * b + r; if (diff ? a - b === D : a + b === D) s.push(b) }
      return only(s) === y && Math.floor(x / y) === k && x % y === r
    },
    noFig: true,
  }
}

const SHARE_P = memo(() => [20, 25, 40, 50, 60, 75, 80].map((p) => ({ p, u: 100 / gcd(p, 100) })))

/** p. 32, ex. 7 and 15: boys and girls of a class, with a multiple or a percent */
export function classShare(rng: Rng): Made {
  if (rng() < 0.5) {
    const k = int(rng, 2, 4), b = int(rng, 6, 20), N = (k + 1) * b
    return {
      text: `Într-o clasă sunt ${de(N)} elevi, iar numărul fetelor este ${MULT[k]} numărului băieților. Câte fete și câți băieți sunt în clasă?`,
      solution: lines(
        `Fie $b$ numărul băieților; numărul fetelor este $${k}b$.`,
        `$b + ${k}b = ${N} \\Rightarrow ${k + 1}b = ${N} \\Rightarrow b = ${b}$, deci sunt ${b} băieți și $${k} \\cdot ${b} = ${k * b}$ fete.`,
      ),
      verify: () => { const s: number[] = []; for (let a = 0; a <= N; a++) if (N - a === k * a) s.push(a); return only(s) === b && k * b === N - b },
      noFig: true,
    }
  }
  const { p, u } = pick(rng, SHARE_P()), b = u * int(rng, 1, Math.floor(30 / u) || 1), g = (p * b) / 100, N = b + g
  return {
    text: `Într-o clasă sunt ${de(N)} elevi. Precizați numărul fetelor și numărul băieților, știind că numărul fetelor reprezintă ${pct(p)} din numărul băieților.`,
    solution: lines(
      `Fie $b$ numărul băieților; numărul fetelor este $${qDec(q(p, 100))}b$.`,
      `$b + ${qDec(q(p, 100))}b = ${N} \\Rightarrow ${qDec(q(100 + p, 100))}b = ${N} \\Rightarrow b = ${b}$, deci sunt ${b} băieți și $${qDec(q(p, 100))} \\cdot ${b} = ${g}$ fete.`,
    ),
    verify: () => { const s: number[] = []; for (let a = 1; a < N; a++) if (100 * (N - a) === p * a) s.push(a); return only(s) === b && N - b === g },
    noFig: true,
  }
}

/** p. 32, ex. 8, 9 and 10: three numbers with a given sum, fractions and differences */
export function threeNumbersEasy(rng: Rng): Made {
  const story = pick(rng, ['mult', 'fracs', 'back'] as const)
  if (story === 'mult') {
    const k = int(rng, 2, 4), A = 2 * int(rng, 3, 50), d = int(rng, 10, 70), B = k * A, C = A / 2 + d, S = A + B + C
    return {
      text: `Suma a trei numere naturale este ${S}. Aflați numerele, știind că al doilea este ${MULT[k]} primului, iar al treilea este cu ${d} mai mare decât jumătate din primul număr.`,
      solution: lines(
        `Fie $x$ primul număr; al doilea este $${k}x$, iar al treilea $\\frac{x}{2} + ${d}$.`,
        `$x + ${k}x + \\frac{x}{2} + ${d} = ${S} \\Rightarrow \\frac{${2 * k + 3}x}{2} = ${S - d} \\Rightarrow x = ${S - d} \\cdot \\frac{2}{${2 * k + 3}} = ${A}$.`,
        `Numerele sunt ${A}, ${B} și ${C}.`,
      ),
      verify: () => { const s: number[] = []; for (let a = 2; a < S; a += 2) if (a + k * a + a / 2 + d === S) s.push(a); return only(s) === A },
      noFig: true,
    }
  }
  if (story === 'fracs') {
    const m = int(rng, 2, 5), d1 = 2 * int(rng, 2, 10), d2 = int(rng, 3, 30), v = 2 * int(rng, 2, 20)
    const x1 = m * v, x2 = v + d1, x3 = x2 / 2 + d2, S = x1 + x2 + x3
    return {
      text: `Determinați trei numere naturale nenule care au suma ${S}, știind că al doilea este cu ${d1} mai mare decât ${UNIT[m]} din primul, iar al treilea este cu ${d2} mai mare decât jumătate din al doilea.`,
      solution: lines(
        `Fie $x$ primul număr. Al doilea este $\\frac{x}{${m}} + ${d1}$, iar al treilea $\\frac{1}{2}\\left(\\frac{x}{${m}} + ${d1}\\right) + ${d2} = \\frac{x}{${2 * m}} + ${d1 / 2 + d2}$.`,
        `$x + \\frac{x}{${m}} + ${d1} + \\frac{x}{${2 * m}} + ${d1 / 2 + d2} = ${S} \\Rightarrow \\frac{${2 * m + 3}x}{${2 * m}} = ${S - d1 - d1 / 2 - d2} \\Rightarrow x = ${x1}$.`,
        `Numerele sunt ${x1}, ${x2} și ${x3}.`,
      ),
      verify: () => { const s: number[] = []; for (let a = m; a < S; a += m) { const b = a / m + d1; if (b % 2 === 0 && a + b + b / 2 + d2 === S) s.push(a) } return only(s) === x1 },
      noFig: true,
    }
  }
  const w = int(rng, 20, 60), d2 = 2 * int(rng, 1, 6), d1 = int(rng, 1, 10), x3 = 6 * w, x2 = 2 * w - d2, x1 = w - d2 / 2 - d1, S = x1 + x2 + x3
  return {
    text: `Determinați trei numere naturale nenule care au suma ${S}, știind că primul este cu ${d1} mai mic decât jumătate din al doilea, iar al doilea este cu ${d2} mai mic decât o treime din al treilea.`,
    solution: lines(
      `Fie $x$ al treilea număr. Al doilea este $\\frac{x}{3} - ${d2}$, iar primul $\\frac{1}{2}\\left(\\frac{x}{3} - ${d2}\\right) - ${d1} = \\frac{x}{6} - ${d2 / 2 + d1}$.`,
      `$\\frac{x}{6} - ${d2 / 2 + d1} + \\frac{x}{3} - ${d2} + x = ${S} \\Rightarrow \\frac{3x}{2} = ${S + d2 + d2 / 2 + d1} \\Rightarrow x = ${x3}$.`,
      `Numerele sunt ${x1}, ${x2} și ${x3}.`,
    ),
    verify: () => { const s: number[] = []; for (let c = 3; c < 2 * S; c += 3) { const b = c / 3 - d2; if (b % 2 === 0 && b / 2 - d1 + b + c === S) s.push(c) } return only(s) === x3 && x1 > 0 },
    noFig: true,
  }
}

const MEAN_LIST = memo(() => {
  const out: { a: number; p: number; m: number }[] = []
  for (const p of [20, 25, 40, 50, 60, 75, 80]) for (const m of [2, 3, 4, 5]) for (let a = 8; a <= 120; a++) {
    const b = (a * (100 + p)) / 100
    if (!Number.isInteger(b) || (b * (m + 1)) % m !== 0) continue
    const c = (b * (m + 1)) / m
    if ((a + b + c) % 3 === 0) out.push({ a, p, m })
  }
  return out
})

/** p. 33, ex. 18: the arithmetic mean of three numbers, each a percent or a fraction more than the one before */
export function meanOfThree(rng: Rng): Made {
  const { a, p, m } = pick(rng, MEAN_LIST())
  const b = (a * (100 + p)) / 100, c = (b * (m + 1)) / m, M = (a + b + c) / 3
  const kb = q(100 + p, 100), kc = qMul(kb, q(m + 1, m)), tot = qAdd(q(1), qAdd(kb, kc))
  return {
    text: `Media aritmetică a trei numere naturale este egală cu ${M}. Al doilea număr este cu ${pct(p)} mai mare decât primul, iar al treilea număr este cu ${UNIT[m]} mai mare decât al doilea. Care sunt cele trei numere?`,
    solution: lines(
      `Fie $x$ primul număr. Al doilea este $${qTex(kb)}x$, iar al treilea $${qTex(kb)}x + \\frac{1}{${m}} \\cdot ${qTex(kb)}x = ${qTex(kc)}x$.`,
      `Suma numerelor este $3 \\cdot ${M} = ${3 * M}$: $x + ${qTex(kb)}x + ${qTex(kc)}x = ${3 * M} \\Rightarrow ${qTex(tot)}x = ${3 * M} \\Rightarrow x = ${a}$.`,
      `Numerele sunt ${a}, ${b} și ${c}.`,
    ),
    verify: () => {
      const s: number[] = []
      for (let x = 1; x <= 3 * M; x++) { const y = (x * (100 + p)) / 100; if (!Number.isInteger(y) || (y * (m + 1)) % m) continue; if (x + y + (y * (m + 1)) / m === 3 * M) s.push(x) }
      return only(s) === a
    },
    noFig: true,
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

const PCT_MORE = [20, 25, 40, 50, 60, 75]

/** p. 33, ex. 20: boys and girls, the girls a percent more than the boys */
export function girlsMorePercent(rng: Rng): Made {
  const p = pick(rng, PCT_MORE), u = 100 / gcd(p, 100), b = u * int(rng, 1, Math.floor(24 / u) || 1), g = (b * (100 + p)) / 100, N = b + g
  const kk = q(100 + p, 100)
  return {
    text: `Câți băieți și câte fete sunt într-o clasă, dacă în clasă sunt ${de(N)} elevi, iar numărul fetelor este cu ${pct(p)} mai mare decât numărul băieților?`,
    solution: lines(
      `Fie $b$ numărul băieților; numărul fetelor este $${qDec(kk)}b$.`,
      `$b + ${qDec(kk)}b = ${N} \\Rightarrow ${qDec(qAdd(q(1), kk))}b = ${N} \\Rightarrow b = ${b}$, iar numărul fetelor este $${qDec(kk)} \\cdot ${b} = ${g}$.`,
    ),
    verify: () => { const s: number[] = []; for (let a = 1; a < N; a++) if (100 * (N - a) === (100 + p) * a) s.push(a); return only(s) === b },
    noFig: true,
  }
}

const SPEND = [[5, 12], [3, 8], [1, 4], [2, 5], [1, 3], [1, 6], [3, 10], [1, 8], [2, 9], [3, 4]] as const

/** p. 33, ex. 21: a sum spent in two days, fractions of the whole sum */
export function twoDaysSpending(rng: Rng): Made {
  for (let i = 0; i < 100; i++) {
    const [a, b] = pick(rng, SPEND), [c, d] = pick(rng, SPEND), f = qAdd(q(a, b), q(c, d))
    if (b === d || qVal(f) > 0.85) continue
    const x = lcm(b, d) * int(rng, 1, 12), S = qMul(f, q(x))[0]
    if (x > 400 || x < 24) continue
    return {
      text: `Aflat într-o excursie de două zile, un elev a cheltuit în prima zi $\\frac{${a}}{${b}}$ din suma pe care a avut-o inițial, iar a doua zi a cheltuit $\\frac{${c}}{${d}}$ din suma pe care a avut-o inițial. Aflați ce sumă a avut, știind că în cele două zile elevul a cheltuit ${lei(S)}.`,
      solution: lines(
        `Fie $x$ suma avută inițial, în lei.`,
        `$\\frac{${a}}{${b}}x + \\frac{${c}}{${d}}x = ${S} \\Rightarrow ${qTex(f)}x = ${S} \\Rightarrow x = ${S} \\cdot ${qTex(q(f[1], f[0]))} = ${x}$.`,
        `Elevul a avut ${lei(x)}.`,
      ),
      verify: () => { const s: number[] = []; for (let t = 1; t <= 2000; t++) if (t * a % b === 0 && t * c % d === 0 && t * a / b + t * c / d === S) s.push(t); return only(s) === x },
      noFig: true,
    }
  }
  const x = 72
  return { text: `Un elev a cheltuit în două zile $\\frac{5}{12}$ și $\\frac{3}{8}$ din suma avută inițial, adică ${lei(57)}. Aflați suma avută.`, solution: `$\\frac{19}{24}x = 57 \\Rightarrow x = 72$.`, verify: () => 19 * x === 57 * 24, noFig: true }
}

const THINGS = ['bile', 'creioane', 'nasturi']
/** the two boxes: take a from the first, put b in the second, then the second is p/q of the first */
const mkBoxes = (fracs: readonly (readonly [number, number])[]) => (rng: Rng): Made => {
  const [p, n] = pick(rng, fracs), a = int(rng, 10, 80), b = int(rng, 5, 60), lo = Math.ceil((b + 3) / p), t = int(rng, lo, lo + 30)
  const x = n * t + a, y = p * t - b, T = x + y, W = pick(rng, THINGS)
  return {
    text: `În două cutii se află ${de(T)} ${W}. Dacă din prima cutie se iau ${de(a)} ${W} și în a doua cutie se pun ${de(b)} ${W} (de același fel), atunci numărul celor din a doua cutie reprezintă ${fw(p, n)} din numărul celor din prima cutie. Câte ${W} au fost la început în fiecare cutie?`,
    solution: lines(
      `Fie $x$ numărul din prima cutie; în a doua sunt $${T} - x$.`,
      `După mutări: în prima $x - ${a}$, în a doua $${T} - x + ${b}$. Condiția: $${T} - x + ${b} = \\frac{${p}}{${n}}(x - ${a})$.`,
      `Înmulțim cu $${n}$: $${n * (T + b)} - ${n}x = ${p}x - ${p * a} \\Rightarrow ${p + n}x = ${n * (T + b) + p * a} \\Rightarrow x = ${x}$.`,
      `În prima cutie au fost ${x}, iar în a doua $${T} - ${x} = ${y}$.`,
    ),
    verify: () => { const s: number[] = []; for (let u = a + 1; u < T; u++) if (n * (T - u + b) === p * (u - a)) s.push(u); return only(s) === x && T - x === y && y >= 1 },
    noFig: true,
  }
}
/** p. 33, ex. 22 */
export const boxesBallsEasy = mkBoxes([[1, 2], [1, 3], [1, 4], [1, 5]])
/** p. 35, ex. 51 */
export const boxesBallsFractions = mkBoxes([[2, 3], [3, 4], [3, 5], [2, 5], [4, 5], [5, 6]])

/** two natural numbers with a difference D, p/q of the larger being m more than r/s of the smaller */
const mkFracDiff = (pool: readonly (readonly [number, number])[], fallback: [number, number, number, number]) => (rng: Rng): Made => {
  let found: { p: number; n: number; r: number; s: number; y: number; x: number; m: number } | undefined
  for (let i = 0; i < 300 && !found; i++) {
    const [p, n] = pick(rng, pool), [r, s] = pick(rng, pool)
    if (p * s === r * n) continue
    const u = int(rng, 3, 40), y = s * u, v = int(rng, Math.floor(y / n) + 1, Math.floor(y / n) + 60), x = n * v, m = p * v - r * u
    if (m >= 5 && m <= 400 && x <= 900 && x > y) found = { p, n, r, s, y, x, m }
  }
  const { p, n, r, s, y, x, m } = found ?? { p: 2, n: 5, r: 3, s: 4, y: 320, x: 670, m: 28 + 0 * fallback[0] }
  const D = x - y, c = qSub(q(r, s), q(p, n)), rhs = qSub(qMul(q(p, n), q(D)), q(m))
  return {
    text: `Diferența a două numere naturale nenule este ${D}. Știind că $\\frac{${p}}{${n}}$ din cel mai mare număr este cu ${m} mai mare decât $\\frac{${r}}{${s}}$ din cel mai mic număr, aflați cele două numere.`,
    solution: lines(
      `Fie $y$ cel mai mic număr; cel mai mare este $y + ${D}$.`,
      `$\\frac{${p}}{${n}}(y + ${D}) = \\frac{${r}}{${s}}y + ${m} \\Rightarrow \\left(\\frac{${r}}{${s}} - \\frac{${p}}{${n}}\\right)y = \\frac{${p}}{${n}} \\cdot ${D} - ${m} \\Rightarrow ${qTex(c)}y = ${qTex(rhs)} \\Rightarrow y = ${y}$.`,
      `Numerele sunt ${y} și $${y} + ${D} = ${x}$.`,
    ),
    verify: () => { const sol: number[] = []; for (let t = 1; t <= 2000; t++) { const w = t + D; if ((p * w) % n === 0 && (r * t) % s === 0 && (p * w) / n === (r * t) / s + m) sol.push(t) } return only(sol) === y },
    noFig: true,
  }
}
/** p. 33, ex. 23 */
export const fractionDifference = mkFracDiff([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]], [0, 0, 0, 0])
/** p. 35, ex. 49 and 52 */
export const fractionDifferenceHard = mkFracDiff([[1, 3], [2, 5], [3, 7], [5, 8], [3, 8], [4, 7], [2, 9], [5, 6], [4, 9]], [0, 0, 0, 0])

/** p. 33, ex. 24: three numbers, each some less than a fraction of the one before */
export function threeNumbersLess(rng: Rng): Made {
  const m1 = int(rng, 2, 6), m2 = int(rng, 2, 6), u = int(rng, 10, 60), v = int(rng, 2, 20), d2 = int(rng, 3, 25)
  const d1 = m2 * v, x1 = m1 * m2 * u, x2 = m2 * u - d1, x3 = u - v - d2
  if (x3 < 1) return threeNumbersLess(rng)
  const S = x1 + x2 + x3, K = d1 / m2 + d2, c = qAdd(q(1), qAdd(q(1, m1), q(1, m1 * m2)))
  return {
    text: `Suma a trei numere naturale este egală cu ${S}. Știind că al doilea număr este cu ${d1} mai mic decât ${fw(1, m1)} din primul număr, iar al treilea număr este cu ${d2} mai mic decât ${fw(1, m2)} din al doilea număr, aflați cele trei numere.`,
    solution: lines(
      `Fie $x$ primul număr. Al doilea este $\\frac{x}{${m1}} - ${d1}$, iar al treilea $\\frac{1}{${m2}}\\left(\\frac{x}{${m1}} - ${d1}\\right) - ${d2} = \\frac{x}{${m1 * m2}} - ${K}$.`,
      `$x + \\frac{x}{${m1}} - ${d1} + \\frac{x}{${m1 * m2}} - ${K} = ${S} \\Rightarrow ${qTex(c)}x = ${S + d1 + K} \\Rightarrow x = ${x1}$.`,
      `Numerele sunt ${x1}, ${x2} și ${x3}.`,
    ),
    verify: () => { const s: number[] = []; for (let a = m1; a < S; a += m1) { const b = a / m1 - d1; if (b > 0 && b % m2 === 0 && a + b + b / m2 - d2 === S) s.push(a) } return only(s) === x1 && x2 > 0 },
    noFig: true,
  }
}

const FABRIC = ['stofă', 'pânză', 'țesătură']

/** p. 34, ex. 34: two qualities sold, the price per metre and the difference of the lengths */
export function fabric(rng: Rng): Made {
  const less = rng() < 0.4, a = int(rng, 12, 30), b = pick(rng, range(8, 28).filter((v) => v !== a)), y = int(rng, 12, 60), d = int(rng, 2, 10), W = pick(rng, FABRIC)
  const x = less ? y - d : y + d, T = a * x + b * y
  return {
    text: `Un gestionar vinde ${W} de două calități, încasând suma de ${lei(T)}. Știind că 1 m de ${W} de calitatea I costă ${lei(a)}, că 1 m de ${W} de calitatea a II-a costă ${lei(b)}, iar din calitatea I s-au vândut cu ${d} m ${less ? 'mai puțin' : 'mai mult'} decât din calitatea a II-a, aflați câți metri din fiecare fel s-au vândut.`,
    solution: lines(
      `Fie $y$ numărul de metri vânduți din calitatea a II-a; din calitatea I s-au vândut $y ${less ? '-' : '+'} ${d}$ metri.`,
      `$${a}(y ${less ? '-' : '+'} ${d}) + ${b}y = ${T} \\Rightarrow ${a + b}y ${less ? '-' : '+'} ${a * d} = ${T} \\Rightarrow ${a + b}y = ${T + (less ? 1 : -1) * a * d} \\Rightarrow y = ${y}$.`,
      `Din calitatea a II-a s-au vândut ${y} m, iar din calitatea I $${y} ${less ? '-' : '+'} ${d} = ${x}$ m.`,
    ),
    verify: () => { const s: number[] = []; for (let t = d + 1; t < T; t++) if (a * (less ? t - d : t + d) + b * t === T) s.push(t); return only(s) === y },
    noFig: true,
  }
}

/** p. 34, ex. 32: three kinds of balls, from how many are not of each colour */
export function ballsPairs(rng: Rng): Made {
  const r = int(rng, 8, 60), g = int(rng, 8, 60), b = int(rng, 8, 60), A = r + g, B = r + b, C = g + b
  return {
    text: `Într-o cutie sunt bile roșii, galbene și albastre. Dacă ${A} dintre bile nu sunt albastre, ${B} nu sunt galbene, iar ${C} nu sunt roșii, aflați câte bile sunt din fiecare fel.`,
    solution: lines(
      `Fie $r$, $g$ și $b$ numărul bilelor roșii, galbene și albastre: $r + g = ${A}$ (nu sunt albastre), $r + b = ${B}$ (nu sunt galbene), $g + b = ${C}$ (nu sunt roșii).`,
      `Adunând: $2(r + g + b) = ${A + B + C} \\Rightarrow r + g + b = ${(A + B + C) / 2}$.`,
      `$b = ${(A + B + C) / 2} - ${A} = ${b}$, $g = ${(A + B + C) / 2} - ${B} = ${g}$, $r = ${(A + B + C) / 2} - ${C} = ${r}$.`,
      `Sunt ${r} bile roșii, ${g} galbene și ${b} albastre.`,
    ),
    verify: () => { const s: number[] = []; for (let x = 1; x < A; x++) if (A - x + (B - x) === C) s.push(x); return only(s) === r && A - r === g && B - r === b },
    noFig: true,
  }
}

const RATIO_LIST = memo(() => {
  const out: { a: number; b: number; x: number; y: number; r: number }[] = []
  for (const a of [2, 3, 4]) for (const b of [2, 3, 4]) for (let y = 4; y <= 40; y++) for (let x = 4; x <= 200; x++) {
    const den = x - b * y, num = a * x - b * y
    if (den !== 0 && num % den === 0 && num / den >= 2 && num / den <= 9 && num / den !== a) out.push({ a, b, x, y, r: num / den })
  }
  return out
})
const DIVISORS = [10, 12, 15, 16, 18, 20, 24, 25, 30]

/** p. 34, ex. 35: a quotient with remainder of a combination and the ratio of two differences */
export function quotientRatio(rng: Rng): Made {
  let e = pick(rng, RATIO_LIST()), m = 24, Q = 0, rem = 0
  for (let i = 0; i < 80; i++) {
    e = pick(rng, RATIO_LIST())
    const s = e.a * e.x + e.b * e.y, ok = DIVISORS.filter((d) => s % d !== 0 && Math.floor(s / d) >= 4)
    if (ok.length) { m = pick(rng, ok); Q = Math.floor(s / m); rem = s - Q * m; break }
  }
  if (Q === 0) { e = { a: 3, b: 2, x: 128, y: 32, r: 5 }; m = 24; Q = 18; rem = 16 }
  const { a, b, x, y, r } = e, s = a * x + b * y, k = q(b * (r - 1), r - a), tot = qAdd(qMul(q(a), k), q(b))
  return {
    text: `Suma dintre ${MULT[a]} unui număr natural și ${MULT[b]} altui număr natural, împărțită la ${m}, dă câtul ${Q} și restul ${rem}. Raportul dintre diferența dintre ${MULT[a]} primului număr și ${MULT[b]} celui de-al doilea și diferența dintre primul număr și ${MULT[b]} celui de-al doilea este ${r}. Aflați numerele.`,
    solution: lines(
      `Din teorema împărțirii cu rest: $${a}x + ${b}y = ${m} \\cdot ${Q} + ${rem} = ${s}$.`,
      `Din raport: $${a}x - ${b}y = ${r}(x - ${b}y) \\Rightarrow ${Math.abs(a - r)}x = ${b * Math.abs(r - 1)}y${a > r ? '' : ''} \\Rightarrow x = ${qTex(k)}y$.`,
      `Înlocuim în prima relație: $${a} \\cdot ${qTex(k)}y + ${b}y = ${s} \\Rightarrow ${qTex(tot)}y = ${s} \\Rightarrow y = ${y}$, iar $x = ${qTex(k)} \\cdot ${y} = ${x}$.`,
    ),
    verify: () => {
      const sol: number[] = []
      for (let v = 1; v <= 400; v++) for (let u = 1; u <= 600; u++) {
        const den = u - b * v
        if (den !== 0 && a * u + b * v === m * Q + rem && a * u - b * v === r * den) sol.push(u * 1000 + v)
      }
      return only(sol) === x * 1000 + y
    },
    noFig: true,
  }
}

const CLASS_CHANGE = memo(() => {
  const out: { N: number; b: number; p: number; q: number; k: number; boysK: boolean }[] = []
  for (let N = 24; N <= 45; N++) for (let b = 8; b <= N - 8; b++) {
    const g = N - b
    for (let p = 1; p <= 8; p++) for (let qq = 1; qq <= Math.min(8, g - 2); qq++) for (const k of [2, 3]) {
      if (b + p === k * (g - qq)) out.push({ N, b, p, q: qq, k, boysK: true })
      if (g - qq === k * (b + p)) out.push({ N, b, p, q: qq, k, boysK: false })
    }
  }
  return out
})

/** p. 34, ex. 36; the test III.2 (p. 40, ex. 2) too: some boys come, some girls leave, a multiple appears */
export function classChange(rng: Rng): Made {
  const { N, b, p, q: qq, k, boysK } = pick(rng, CLASS_CHANGE()), g = N - b
  const who = boysK ? ['băieților', 'fete'] : ['fetelor', 'băieți']
  return {
    text: `Într-o clasă sunt ${de(N)} elevi, băieți și fete. Dacă în clasă ar mai veni ${de(p)} ${p === 1 ? 'băiat' : 'băieți'} și ar pleca ${de(qq)} ${qq === 1 ? 'fată' : 'fete'}, atunci numărul ${who[0]} ar deveni egal cu ${MULT[k]} numărului de ${who[1]}. Câte fete și câți băieți sunt în clasă?`,
    solution: lines(
      `Fie $b$ numărul băieților; numărul fetelor este $${N} - b$. După schimbare: $b + ${p}$ băieți și $${N} - b - ${qq}$ fete.`,
      boysK
        ? `$b + ${p} = ${k}(${N} - b - ${qq}) \\Rightarrow b + ${p} = ${k * (N - qq)} - ${k}b \\Rightarrow ${k + 1}b = ${k * (N - qq) - p} \\Rightarrow b = ${b}$.`
        : `$${N} - b - ${qq} = ${k}(b + ${p}) \\Rightarrow ${N - qq} - b = ${k}b + ${k * p} \\Rightarrow ${k + 1}b = ${N - qq - k * p} \\Rightarrow b = ${b}$.`,
      `Sunt ${b} băieți și $${N} - ${b} = ${g}$ fete.`,
    ),
    verify: () => {
      const s: number[] = []
      for (let t = 1; t < N; t++) { const gg = N - t; if (gg > qq && (boysK ? t + p === k * (gg - qq) : gg - qq === k * (t + p))) s.push(t) }
      return only(s) === b
    },
    noFig: true,
  }
}

// ---- chains: a fraction of what is left and some more, taken day after day ----

/** the amounts before each step, going back from `R` left at the end; step i takes p/m of the amount and c more */
function backChain(steps: { p: number; m: number }[], R: number, cs: number[][]): { N: number[]; c: number[] } | undefined {
  const N = [R], c: number[] = []
  for (let i = steps.length - 1; i >= 0; i--) {
    const { p, m } = steps[i], d = m - p
    const ok = cs[i].filter((v) => (m * (N[0] + v)) % d === 0)
    if (!ok.length) return undefined
    c.unshift(ok[0])
    N.unshift((m * (N[0] + ok[0])) / d)
  }
  return { N, c }
}
/** shuffled so that the first fit is random */
const shuf = (rng: Rng, xs: number[]) => { const o = [...xs]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [o[i], o[j]] = [o[j], o[i]] } return o }
/** a forward run of the story from N0: does it end with R and whole amounts only? */
function endsWith(N0: number, steps: { p: number; m: number }[], c: number[], R: number): boolean {
  let rem = N0
  for (let i = 0; i < steps.length; i++) {
    if ((rem * steps[i].p) % steps[i].m !== 0) return false
    rem -= (rem * steps[i].p) / steps[i].m + c[i]
    if (rem < 0) return false
  }
  return rem === R
}
/** p. 33, ex. 26: the nuts of a basket, eaten in three days */
export function nutsChain(rng: Rng): Made {
  const ms = shuf(rng, [3, 4, 5, 6]).slice(0, 3), steps = ms.map((m) => ({ p: 1, m }))
  const cs = steps.map(() => shuf(rng, range(2, 40)))
  const ch = backChain(steps, 0, cs) ?? backChain([{ p: 1, m: 3 }, { p: 1, m: 4 }, { p: 1, m: 5 }].map((s) => s), 0, [[6], [12], [24]])!
  const st = backChain(steps, 0, cs) ? steps : [{ p: 1, m: 3 }, { p: 1, m: 4 }, { p: 1, m: 5 }], { N, c } = ch
  return {
    text: `Într-un coș sunt nuci. În prima zi, cineva a consumat ${fw(1, st[0].m)} din totalul de nuci și încă ${de(c[0])} nuci, a doua zi, aceeași persoană a consumat ${fw(1, st[1].m)} din numărul nucilor rămase în coș și încă ${de(c[1])} nuci, iar a treia zi a consumat ${fw(1, st[2].m)} din numărul nucilor rămase și încă ${de(c[2])} nuci. În acest fel, în coș nu au mai rămas nuci. Câte nuci au fost în coș la început?`,
    solution: lines(
      `Notăm cu $x_1$, $x_2$, $x_3$ numărul nucilor din coș înainte de fiecare zi; după a treia zi rămân $0$ nuci. Mergem de la sfârșit spre început: dacă într-o zi se consumă $\\frac{1}{m}$ din cantitate și încă $c$, rămân $\\frac{m-1}{m}x - c$.`,
      ...st.map((_, j) => {
        const i = 2 - j
        return `Ziua a ${['treia', 'doua', 'întâi'][j] === 'întâi' ? 'întâia' : ['treia', 'doua'][j]}: $\\frac{${st[i].m - 1}}{${st[i].m}}x_${i + 1} - ${c[i]} = ${N[i + 1]} \\Rightarrow x_${i + 1} = ${N[i]}$.`
      }),
      `La început au fost ${N[0]} nuci.`,
    ),
    verify: () => { const s: number[] = []; for (let t = 1; t <= 3000; t++) if (endsWith(t, st, c, 0)) s.push(t); return only(s) === N[0] },
    noFig: true,
  }
}

const PERIODIC = (d: number) => `0{,}(${d})`

/** p. 34, ex. 30: a route in four days, periodic decimals of the rest */
export function periodicTrip(rng: Rng): Made {
  for (let i = 0; i < 60; i++) {
    const ds = [int(rng, 1, 7), int(rng, 1, 7), int(rng, 1, 8)], steps = ds.map((d) => ({ p: d, m: 9 })), c = [0, 0, 0]
    const rs = shuf(rng, range(10, 200, 10))
    for (const R of rs) {
      const ch = backChain(steps, R, [[0], [0], [0]])
      if (!ch || ch.N[0] > 2500 || ch.N[0] < 100) continue
      const N = ch.N
      return {
        text: `Un excursionist parcurge un traseu în patru zile astfel: în prima zi parcurge $${PERIODIC(ds[0])}$ din drum, a doua zi parcurge $${PERIODIC(ds[1])}$ din rest, iar în a treia zi parcurge $${PERIODIC(ds[2])}$ din noul rest, rămânându-i pentru a patra zi (ultima) de parcurs ultimii ${de(R)} km. Care este lungimea întregului drum?`,
        solution: lines(
          `$${PERIODIC(ds[0])} = \\frac{${ds[0]}}{9}$, $${PERIODIC(ds[1])} = \\frac{${ds[1]}}{9}$, $${PERIODIC(ds[2])} = \\frac{${ds[2]}}{9}$. Fie $x_1$, $x_2$, $x_3$ cât mai avea de parcurs la începutul fiecărei zile ($x_1$ este tot drumul).`,
          `Ziua a treia: după ea rămân ${R} km: $\\left(1 - \\frac{${ds[2]}}{9}\\right)x_3 = \\frac{${9 - ds[2]}}{9}x_3 = ${R} \\Rightarrow x_3 = ${N[2]}$.`,
          `Ziua a doua: $\\frac{${9 - ds[1]}}{9}x_2 = ${N[2]} \\Rightarrow x_2 = ${N[1]}$.`,
          `Ziua întâi: $\\frac{${9 - ds[0]}}{9}x_1 = ${N[1]} \\Rightarrow x_1 = ${N[0]}$. Drumul are ${N[0]} km.`,
        ),
        verify: () => { const s: number[] = []; for (let t = 1; t <= 3000; t++) if (endsWith(t, steps, c, R)) s.push(t); return only(s) === N[0] },
        noFig: true,
      }
    }
  }
  const N = [243, 135, 90]
  return { text: 'Un drum se parcurge în patru zile. Care este lungimea lui?', solution: 'Nu are răspuns.', verify: () => N.length === 3, noFig: true }
}

// ---- who gets how many: flowers and students, students and benches ----

type Sc = { kind: 1 | 2 | 3; s: number; f: number; r: number }
const nOf = (sc: Sc, k: number) => (sc.kind === 1 ? sc.s * k + sc.f : sc.kind === 2 ? sc.s * (k - sc.f - 1) + sc.r : sc.s * (k - sc.f))
const validAt = (sc: Sc, k: number) => (sc.kind === 1 ? true : sc.kind === 2 ? k - sc.f - 1 >= 1 : k - sc.f >= 1)
/** n = a·k + b */
const lin = (sc: Sc): [number, number] => (sc.kind === 1 ? [sc.s, sc.f] : sc.kind === 2 ? [sc.s, -sc.s * (sc.f + 1) + sc.r] : [sc.s, -sc.s * sc.f])
const derive = (kind: 1 | 2 | 3, s: number, n: number, k: number): Sc | undefined => {
  if (kind === 1) return n > s * k ? { kind, s, f: n - s * k, r: 0 } : undefined
  if (kind === 2) { if (n % s === 0) return undefined; const t = Math.floor(n / s), f = k - 1 - t; return f >= 1 && f <= k - 2 ? { kind, s, f, r: n - s * t } : undefined }
  return n % s === 0 && k - n / s >= 1 ? { kind, s, f: k - n / s, r: 0 } : undefined
}

function scText(sc: Sc, bench: boolean): string {
  if (bench) {
    const sit = `s-ar așeza câte ${sc.s} într-o bancă`
    if (sc.kind === 1) return `dacă elevii ${sit}, ${sc.f === 1 ? 'un elev ar rămâne' : `${de(sc.f)} elevi ar rămâne`} în picioare`
    if (sc.kind === 2) return `dacă elevii ${sit}, ${sc.f === 1 ? 'o bancă ar rămâne liberă' : `${de(sc.f)} bănci ar rămâne libere`} și într-o bancă ar sta ${sc.r === 1 ? 'un singur elev' : `doar ${sc.r} elevi`}`
    return `dacă elevii ${sit}, ${sc.f === 1 ? 'o bancă ar rămâne liberă' : `${de(sc.f)} bănci ar rămâne libere`}`
  }
  const give = `fiecărui elev i-ar da câte ${sc.s} flori`
  if (sc.kind === 1) return `dacă ${give}, ${sc.f === 1 ? 'ar rămâne o floare' : `ar rămâne ${de(sc.f)} flori`}`
  if (sc.kind === 2) return `dacă ${give}, atunci ${sc.f === 1 ? 'un elev nu ar primi nicio floare' : `${de(sc.f)} elevi nu ar primi nicio floare`}, iar un elev ar primi ${sc.r === 1 ? 'o singură floare' : `doar ${sc.r} flori`}`
  return `dacă ${give}, atunci ${sc.f === 1 ? 'un elev nu ar primi nicio floare' : `${de(sc.f)} elevi nu ar primi nicio floare`}`
}
const scExpr = (sc: Sc) => (sc.kind === 1 ? `${sc.s}k + ${sc.f}` : sc.kind === 2 ? `${sc.s}(k - ${sc.f} - 1) + ${sc.r}` : `${sc.s}(k - ${sc.f})`)

function distributionMade(rng: Rng, kinds: ([1 | 2 | 3, 1 | 2 | 3])[], fallback: { k: number; a: Sc; b: Sc }): Made {
  let k = 0, a: Sc | undefined, b: Sc | undefined
  for (let i = 0; i < 400 && !b; i++) {
    const [ka, kb] = pick(rng, kinds), s1 = int(rng, 2, 8), s2 = int(rng, 2, 9)
    if (s1 === s2) continue
    k = int(rng, 14, 50)
    const first: Sc = { kind: ka, s: s1, f: int(rng, 1, 14), r: ka === 2 ? int(rng, 1, s1 - 1) : 0 }
    if (!validAt(first, k)) continue
    a = first
    b = derive(kb, s2, nOf(first, k), k)
    if (b && b.f > 25) b = undefined
  }
  if (!a || !b) { k = fallback.k; a = fallback.a; b = fallback.b }
  const A = a, B = b, bench = rng() < 0.5, n = nOf(A, k)
  const [a1, b1] = lin(A), [a2, b2] = lin(B)
  return {
    text: bench
      ? `${scText(A, true)[0].toUpperCase()}${scText(A, true).slice(1)}. ${scText(B, true)[0].toUpperCase()}${scText(B, true).slice(1)}. Câte bănci și câți elevi sunt în sala de clasă?`
      : `Ana are un buchet de flori pe care le distribuie unui grup de elevi astfel: ${scText(A, false)}. Dacă fiecărui elev i-ar oferi câte ${B.s} flori, atunci ${scText(B, false).replace(/^dacă fiecărui elev i-ar da câte \d+ flori, (atunci )?/, '')}. Câți elevi sunt în grup și câte flori sunt în buchet?`,
    solution: lines(
      `Fie $k$ numărul de ${bench ? 'bănci' : 'elevi'}. Numărul de ${bench ? 'elevi' : 'flori'} se scrie în două feluri: $${scExpr(A)}$ și $${scExpr(B)}$.`,
      `$${a1}k ${b1 < 0 ? '-' : '+'} ${Math.abs(b1)} = ${a2}k ${b2 < 0 ? '-' : '+'} ${Math.abs(b2)} \\Rightarrow ${Math.abs(a1 - a2)}k = ${a1 > a2 ? b2 - b1 : b1 - b2} \\Rightarrow k = ${k}$.`,
      `Sunt ${k} ${bench ? 'bănci' : 'elevi'}, iar ${bench ? 'elevii' : 'florile'} sunt în număr de $${scExpr(A).replace(/k/g, `\\cdot ${k}`).replace('\\cdot ', '')} = ${n}$.`.replace(/\$\$/g, '$'),
    ),
    verify: () => { const s: number[] = []; for (let t = 1; t <= 700; t++) if (validAt(A, t) && validAt(B, t) && nOf(A, t) === nOf(B, t)) s.push(t); return only(s) === k && nOf(B, k) === n },
    noFig: true,
  }
}
/** p. 33, ex. 27 and 29 */
export function distribution(rng: Rng): Made {
  return distributionMade(rng, [[2, 2]], { k: 24, a: { kind: 2, s: 3, f: 13, r: 2 }, b: { kind: 2, s: 7, f: 19, r: 4 } })
}
/** p. 34, ex. 39 and 40; the test of p. 38 (ex. 6) */
export function distributionMixed(rng: Rng): Made {
  return distributionMade(rng, [[1, 2], [2, 1], [3, 2], [2, 3], [1, 3], [3, 1]], { k: 12, a: { kind: 1, s: 3, f: 1, r: 0 }, b: { kind: 2, s: 4, f: 2, r: 1 } })
}

/** the test p. 37, II.5 (and p. 38, ex. 4): the difference of two numbers and a combination of them */
export function twoNumbersCombo(rng: Rng): Made {
  const a = int(rng, 2, 4), b = pick(rng, [2, 3, 4].filter((v) => v !== a)), y = int(rng, 5, 80), d = int(rng, 5, 60), x = y + d
  const swap = rng() < 0.5, C = swap ? a * x + b * y : a * y + b * x
  const [cm, cM] = swap ? [b, a] : [a, b]
  return {
    text: `Diferența a două numere naturale este egală cu ${d}, iar suma dintre ${MULT[cm]} numărului mai mic și ${MULT[cM]} numărului mai mare este egală cu ${C}. Determinați cele două numere naturale.`,
    solution: lines(
      `Fie $y$ numărul mai mic; cel mai mare este $y + ${d}$.`,
      `$${cm}y + ${cM}(y + ${d}) = ${C} \\Rightarrow ${cm + cM}y + ${cM * d} = ${C} \\Rightarrow ${cm + cM}y = ${C - cM * d} \\Rightarrow y = ${y}$.`,
      `Numerele sunt ${y} și $${y} + ${d} = ${x}$.`,
    ),
    verify: () => { const s: number[] = []; for (let t = 0; t <= C; t++) if (cm * t + cM * (t + d) === C) s.push(t); return only(s) === y },
    noFig: true,
  }
}

const NUM_TERMS: { k: Q; w: string }[] = [
  { k: q(2), w: 'dublul' }, { k: q(3), w: 'triplul' }, { k: q(4), w: 'împătritul' },
  { k: q(1, 2), w: 'jumătatea' }, { k: q(1, 3), w: 'treimea' }, { k: q(1, 4), w: 'sfertul' }, { k: q(1, 5), w: 'cincimea' },
]

/** the test p. 39, I.3: the sum of multiples and parts of one number */
export function numberFractionsSum(rng: Rng): Made {
  for (;;) {
    const n = int(rng, 3, 4), ts: typeof NUM_TERMS = []
    while (ts.length < n) { const t = pick(rng, NUM_TERMS); if (!ts.includes(t)) ts.push(t) }
    if (!ts.some((t) => t.k[1] === 1) || !ts.some((t) => t.k[1] > 1)) continue
    const tot = ts.reduce((s, t) => qAdd(s, t.k), q(0)), den = ts.reduce((l, t) => lcm(l, t.k[1]), 1), x = den * int(rng, 2, 12), S = qMul(tot, q(x))[0]
    const words = ts.map((t) => t.w)
    return {
      text: `Suma dintre ${words.slice(0, -1).join(', ')} și ${words[n - 1]} unui număr este egală cu ${S}. Aflați numărul.`,
      solution: lines(
        `Fie $x$ numărul. Suma este $${ts.map((t, i) => `${i ? ' + ' : ''}${t.k[1] === 1 ? t.k[0] : qTex(t.k)}x`).join('')} = ${S}$.`,
        `$${qTex(tot)}x = ${S} \\Rightarrow x = ${S} : ${tot[1] === 1 ? tot[0] : qTex(tot)} = ${x}$.`,
      ),
      verify: () => { const s: number[] = []; for (let t = 1; t <= S * 2; t++) if (ts.every((u) => (t * u.k[0]) % u.k[1] === 0) && ts.reduce((sum, u) => sum + (t * u.k[0]) / u.k[1], 0) === S) s.push(t); return only(s) === x },
      noFig: true,
    }
  }
}

/** p. 36, ex. 1: a total split in two groups, one of them a multiple of the other minus some */
export function schoolCycles(rng: Rng): Made {
  const k = int(rng, 2, 4), y = int(rng, 60, 300), d = int(rng, 20, 120), x = k * y - d, N = x + y
  const story = pick(rng, [0, 1] as const)
  const text = story === 0
    ? `Într-o școală sunt ${de(N)} elevi. Cum cei de la gimnaziu vor merge la teatru, iar cei din ciclul primar la circ, directorul școlii vrea să știe exact câți elevi sunt în fiecare ciclu de învățământ. Ajutați-l voi, știind că numărul elevilor de gimnaziu este cu ${d} mai mic decât ${MULT[k]} numărului de elevi din clasele primare.`
    : `La un concert au venit ${de(N)} spectatori, adulți și copii. Știind că numărul adulților este cu ${d} mai mic decât ${MULT[k]} numărului copiilor, aflați câți adulți și câți copii au venit la concert.`
  const [w1, w2] = story === 0 ? ['elevi de gimnaziu', 'elevi din clasele primare'] : ['adulți', 'copii']
  return {
    text,
    solution: lines(
      `Fie $y$ numărul ${story === 0 ? 'elevilor din clasele primare' : 'copiilor'}; ${story === 0 ? 'cei de la gimnaziu' : 'adulții'} sunt $${k}y - ${d}$.`,
      `$${k}y - ${d} + y = ${N} \\Rightarrow ${k + 1}y = ${N + d} \\Rightarrow y = ${y}$, iar $${k} \\cdot ${y} - ${d} = ${x}$.`,
      `Sunt ${x} ${w1} și ${y} ${w2}.`,
    ),
    verify: () => { const s: number[] = []; for (let t = 1; t < N; t++) if (k * t - d === N - t && k * t > d) s.push(t); return only(s) === y },
    noFig: true,
  }
}

/** p. 36, ex. 2 and 3: three amounts, from relations to one of them */
export function threeParts(rng: Rng): Made {
  if (rng() < 0.5) {
    const t = int(rng, 30, 90), d1 = int(rng, 5, 20), d2 = int(rng, 3, 15), T = 3 * t - d1 + d2
    return {
      text: `Un elev are în biblioteca personală ${de(T)} cărți. Pe raftul de la mijloc sunt cu ${d1} mai puține cărți decât pe cel de sus, iar pe raftul de jos sunt cu ${d2} cărți mai multe decât pe raftul de sus. Câte cărți sunt pe fiecare raft?`,
      solution: lines(
        `Fie $x$ numărul cărților de pe raftul de sus; pe cel de la mijloc sunt $x - ${d1}$, iar pe cel de jos $x + ${d2}$.`,
        `$x + (x - ${d1}) + (x + ${d2}) = ${T} \\Rightarrow 3x ${d2 - d1 < 0 ? '-' : '+'} ${Math.abs(d2 - d1)} = ${T} \\Rightarrow 3x = ${T - d2 + d1} \\Rightarrow x = ${t}$.`,
        `Pe raftul de sus sunt ${t} cărți, pe cel de la mijloc ${t - d1}, iar pe cel de jos ${t + d2}.`,
      ),
      verify: () => { const s: number[] = []; for (let x = d1 + 1; x < T; x++) if (x + x - d1 + x + d2 === T) s.push(x); return only(s) === t },
      noFig: true,
    }
  }
  const k = int(rng, 2, 4), y = int(rng, 8, 40), d = int(rng, 5, 30), z = y + d, x = k * (y + z), T = x + y + z
  return {
    text: `Trei copii au împreună ${de(T)} timbre. Câte timbre deține fiecare, dacă primul are de ${k} ori mai multe decât ceilalți doi la un loc, iar al treilea are cu ${d} mai multe decât al doilea?`,
    solution: lines(
      `Fie $y$ numărul timbrelor celui de-al doilea; al treilea are $y + ${d}$, iar primul $${k}(y + y + ${d})$.`,
      `Primul copil are de ${k} ori cât ceilalți doi la un loc, deci toți trei au de $${k + 1}$ ori cât ceilalți doi: $${k + 1}(2y + ${d}) = ${T} \\Rightarrow 2y + ${d} = ${T / (k + 1)} \\Rightarrow y = ${y}$.`,
      `Copiii au ${x}, ${y} și ${z} timbre.`,
    ),
    verify: () => { const s: number[] = []; for (let t = 1; t < T; t++) if (k * (2 * t + d) + 2 * t + d === T) s.push(t); return only(s) === y },
    noFig: true,
  }
}


// ───────────────────────────── level 3 ─────────────────────────────

const BOXMOVE = memo(() => {
  const out: { k: number; p: number; n: number; m: number; y: number }[] = []
  for (const k of [3, 4, 5, 6]) for (const [p, n] of [[1, 2], [2, 3], [3, 4], [3, 5], [1, 3], [2, 5], [3, 2], [5, 4]]) for (let m = 6; m <= 60; m++) {
    const num = m * (p + n), den = p * k - n
    if (den > 0 && num % den === 0) { const y = num / den; if (k * y - m >= 5) out.push({ k, p, n, m, y }) }
  }
  return out
})

/** p. 34, ex. 42: one box has k times more than the other, some are moved, a fraction relation appears */
export function boxesMove(rng: Rng): Made {
  const { k, p, n, m, y } = pick(rng, BOXMOVE()), x = k * y
  return {
    text: `În prima cutie sunt de ${k} ori mai multe creioane decât în a doua cutie. Dacă s-ar lua ${de(m)} de creioane din prima cutie și s-ar adăuga în a doua, atunci numărul creioanelor din a doua cutie ar fi egal cu $\\frac{${p}}{${n}}$ din numărul creioanelor rămase în prima cutie. Câte creioane sunt în fiecare cutie?`,
    solution: lines(
      `Fie $y$ numărul creioanelor din a doua cutie; în prima sunt $${k}y$.`,
      `După mutare: în a doua $y + ${m}$, în prima $${k}y - ${m}$. $y + ${m} = \\frac{${p}}{${n}}(${k}y - ${m})$.`,
      `Înmulțim cu $${n}$: $${n}y + ${n * m} = ${p * k}y - ${p * m} \\Rightarrow ${p * k - n}y = ${m * (p + n)} \\Rightarrow y = ${y}$.`,
      `În a doua cutie sunt ${y} creioane, iar în prima $${k} \\cdot ${y} = ${x}$.`,
    ),
    verify: () => { const s: number[] = []; for (let t = 1; t <= 2000; t++) if (k * t > m && n * (t + m) === p * (k * t - m)) s.push(t); return only(s) === y },
    noFig: true,
  }
}

/** p. 35, ex. 53 and 54: three numbers with a given sum, linked to the first or to the second */
export function threeNumbersPivot(rng: Rng): Made {
  const m1 = int(rng, 2, 6), m2 = int(rng, 2, 6), d1 = int(rng, 5, 30), d2 = int(rng, 5, 30)
  if (rng() < 0.5) {
    const x1 = m1 * int(rng, Math.ceil((d1 + 5) / 1), 80) , x2 = x1 / m1 - d1, x3 = m2 * (x1 - d2), S = x1 + x2 + x3
    if (x2 < 1 || x1 <= d2) return threeNumbersPivot(rng)
    return {
      text: `Suma a trei numere naturale nenule este egală cu ${S}. Știind că al doilea număr este cu ${d1} mai mic decât ${fw(1, m1)} din primul număr, iar primul număr este cu ${d2} mai mare decât ${fw(1, m2)} din al treilea număr, aflați cele trei numere.`,
      solution: lines(
        `Fie $x$ primul număr. Al doilea este $\\frac{x}{${m1}} - ${d1}$. Din $x = \\frac{x_3}{${m2}} + ${d2}$ rezultă $x_3 = ${m2}(x - ${d2})$.`,
        `$x + \\frac{x}{${m1}} - ${d1} + ${m2}(x - ${d2}) = ${S} \\Rightarrow ${qTex(qAdd(q(1 + m2), q(1, m1)))}x = ${S + d1 + m2 * d2} \\Rightarrow x = ${x1}$.`,
        `Numerele sunt ${x1}, ${x2} și ${x3}.`,
      ),
      verify: () => { const s: number[] = []; for (let a = d2 + 1; a < S; a++) if (a % m1 === 0 && a / m1 > d1 && a + a / m1 - d1 + m2 * (a - d2) === S) s.push(a); return only(s) === x1 },
      noFig: true,
    }
  }
  const x2 = m1 * int(rng, d1 + 2, 90), x1 = x2 / m1 - d1, x3 = m2 * (x2 - d2), S = x1 + x2 + x3
  if (x1 < 1 || x2 <= d2) return threeNumbersPivot(rng)
  return {
    text: `Suma a trei numere naturale nenule este egală cu ${S}. Știind că primul număr este cu ${d1} mai mic decât ${fw(1, m1)} din al doilea număr, iar al doilea număr este cu ${d2} mai mare decât ${fw(1, m2)} din al treilea număr, aflați cele trei numere.`,
    solution: lines(
      `Fie $y$ al doilea număr. Primul este $\\frac{y}{${m1}} - ${d1}$. Din $y = \\frac{x_3}{${m2}} + ${d2}$ rezultă $x_3 = ${m2}(y - ${d2})$.`,
      `$\\frac{y}{${m1}} - ${d1} + y + ${m2}(y - ${d2}) = ${S} \\Rightarrow ${qTex(qAdd(q(1 + m2), q(1, m1)))}y = ${S + d1 + m2 * d2} \\Rightarrow y = ${x2}$.`,
      `Numerele sunt ${x1}, ${x2} și ${x3}.`,
    ),
    verify: () => { const s: number[] = []; for (let b = d2 + 1; b < S; b++) if (b % m1 === 0 && b / m1 > d1 && b / m1 - d1 + b + m2 * (b - d2) === S) s.push(b); return only(s) === x2 },
    noFig: true,
  }
}

const TRIP_FRAC = [[2, 7], [1, 4], [1, 3], [2, 5], [3, 8], [5, 9], [3, 5], [1, 5], [2, 3], [3, 4], [1, 2]] as const

/** p. 34, ex. 31 and p. 35, ex. 47: a route (or a sum) used in days, a fraction of the rest and some more each day */
export function tripChain(rng: Rng): Made {
  const money = rng() < 0.5
  let built: { N: number[]; c: number[]; R: number; steps: { p: number; m: number }[] } | undefined
  for (let i = 0; i < 40 && !built; i++) {
    const steps = [0, 1, 2].map(() => { const [p, m] = pick(rng, TRIP_FRAC); return { p, m } }), R = 10 * int(rng, 5, 30)
    const ch = backChain(steps, R, steps.map(() => shuf(rng, range(10, 200, 10))))
    if (ch && ch.N[0] <= 3000 && ch.N[0] >= 300) built = { ...ch, R, steps }
  }
  if (!built) built = { N: [1456, 920, 630, 240], c: [120, 60, 180], R: 240, steps: [{ p: 2, m: 7 }, { p: 1, m: 4 }, { p: 1, m: 3 }] }
  const { N, c, R, steps } = built
  const fr = (s: { p: number; m: number }) => fw(s.p, s.m)
  const u = (n: number) => (money ? lei(n) : `${de(n)} km`)
  return {
    text: money
      ? `Andrei cheltuie într-o excursie de patru zile o sumă de bani astfel: în prima zi cheltuie ${fr(steps[0])} din sumă și încă ${u(c[0])}, în a doua zi ${fr(steps[1])} din rest și încă ${u(c[1])}, în a treia zi ${fr(steps[2])} din noul rest și încă ${u(c[2])}, rămânându-i ${u(R)} pentru ultima zi. Care este suma avută la început?`
      : `Un excursionist a parcurs în patru zile un traseu astfel: în prima zi ${fr(steps[0])} din traseu și încă ${u(c[0])}, a doua zi ${fr(steps[1])} din distanța rămasă și încă ${u(c[1])}, a treia zi ${fr(steps[2])} din noul rest și încă ${u(c[2])}, iar pentru a patra zi i-au mai rămas de parcurs ultimii ${u(R)}. Care este lungimea întregului traseu?`,
    solution: lines(
      `Fie $x_1$ ${money ? 'suma avută la început' : 'lungimea traseului'} și $x_2$, $x_3$ ${money ? 'banii rămași' : 'distanța rămasă'} la începutul zilelor a doua și a treia; după a treia zi rămân ${u(R)}. Mergem de la sfârșit spre început.`,
      ...[2, 1, 0].map((i) => `Ziua a ${['întâia', 'doua', 'treia'][i]}: $x_${i + 1} - \\left(\\frac{${steps[i].p}}{${steps[i].m}}x_${i + 1} + ${c[i]}\\right) = ${N[i + 1]} \\Rightarrow \\frac{${steps[i].m - steps[i].p}}{${steps[i].m}}x_${i + 1} = ${N[i + 1] + c[i]} \\Rightarrow x_${i + 1} = ${N[i]}$.`),
      `Răspuns: ${u(N[0])}.`,
    ),
    verify: () => { const s: number[] = []; for (let t = 1; t <= 4000; t++) if (endsWith(t, steps, c, R)) s.push(t); return only(s) === N[0] },
    noFig: true,
  }
}

const SIGNED = [-30, -25, -20, -15, -10, -5, 5, 10, 15, 20, 25, 30, 40, 50]
const verb = (a: number) => (a > 0 ? 'a crescut' : 'a scăzut')
const verbR = (a: number) => (a > 0 ? 'crescut' : 'scăzut')

/** p. 35, ex. 44; the tests p. 37, I.6 and p. 38, IV.4: a total, and the total after a percent change of each part */
export function percentSumSystem(rng: Rng): Made {
  const a = pick(rng, SIGNED), b = pick(rng, SIGNED.filter((v) => v !== a)), x = 20 * int(rng, 3, 30), y = 20 * int(rng, 3, 30), T = x + y, U = ((100 + a) * x + (100 + b) * y) / 100
  const story = rng() < 0.5
  const text = story
    ? `Două obiecte costau împreună ${lei(T)}. După ce prețul primului obiect ${verb(a)} cu ${pct(Math.abs(a))}, iar prețul celui de-al doilea ${verb(b)} cu ${pct(Math.abs(b))}, cele două obiecte costă împreună ${lei(U)}. Care a fost prețul inițial al fiecărui obiect?`
    : `Două cărți costau împreună ${lei(T)}. Prețul primei cărți a ${verbR(a)} cu ${pct(Math.abs(a))}, iar prețul celei de-a doua cu ${pct(Math.abs(b))}, ${b > 0 ? 'în sens invers' : 'la fel'}, astfel că împreună cărțile costă acum ${lei(U)}. Aflați prețul inițial al fiecărei cărți.`
  const t2 = story ? text : `Două cărți costau împreună ${lei(T)}. După ce prețul primei cărți ${verb(a)} cu ${pct(Math.abs(a))}, iar prețul celei de-a doua ${verb(b)} cu ${pct(Math.abs(b))}, cele două cărți costă împreună ${lei(U)}. Aflați prețul inițial al fiecărei cărți.`
  return {
    text: t2,
    solution: lines(
      `Fie $x$ și $y$ prețurile inițiale, în lei. După schimbare: $${qDec(q(100 + a, 100))}x$ și $${qDec(q(100 + b, 100))}y$. Sistemul, cu a doua ecuație înmulțită cu $${100 / 5}$ pentru coeficienți întregi: ${'x + y = ' + T}.`,
      reduceSteps(1, 1, T, (100 + a) / 5, (100 + b) / 5, (100 * U) / 5, x, y),
      `Prețurile inițiale au fost ${lei(x)} și ${lei(y)}.`,
    ),
    verify: () => { const sol = solve2(1, 1, T, 100 + a, 100 + b, 100 * U); return !!sol && sol[0][1] === 1 && sol[1][1] === 1 && sol[0][0] === x && sol[1][0] === y && x > 0 && y > 0 },
    noFig: true,
  }
}

const PAIR_PCT = [10, 15, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90, 110, 120]

/** p. 35, ex. 57: two numbers from two sums of percents of them */
export function percentPairsSystem(rng: Rng): Made {
  for (;;) {
    const a = pick(rng, PAIR_PCT), b = pick(rng, PAIR_PCT), c = pick(rng, PAIR_PCT), d = pick(rng, PAIR_PCT)
    if (a * d === b * c || a === c || b === d) continue
    const x = 20 * int(rng, 5, 45), y = 20 * int(rng, 5, 45), A = (a * x + b * y) / 100, B = (c * x + d * y) / 100
    return {
      text: `Determinați două numere raționale pozitive, știind că suma dintre ${pct(a)} din primul și ${pct(b)} din al doilea este ${A}, iar suma dintre ${pct(c)} din primul și ${pct(d)} din al doilea este ${B}.`,
      solution: lines(
        `Fie $x$ și $y$ numerele. Condițiile sunt $\\frac{${a}}{100}x + \\frac{${b}}{100}y = ${A}$ și $\\frac{${c}}{100}x + \\frac{${d}}{100}y = ${B}$. Înmulțim cu $20$: $${a / 5}x + ${b / 5}y = ${20 * A}$ și $${c / 5}x + ${d / 5}y = ${20 * B}$.`,
        reduceSteps(a / 5, b / 5, 20 * A, c / 5, d / 5, 20 * B, x, y),
        `Numerele sunt ${x} și ${y}.`,
      ),
      verify: () => { const sol = solve2(a, b, 100 * A, c, d, 100 * B); return !!sol && sol[0][1] === 1 && sol[1][1] === 1 && sol[0][0] === x && sol[1][0] === y },
      noFig: true,
    }
  }
}

/** p. 34, ex. 41 and 56: two workers' norms, exceeded and not reached in two periods */
export function twoWorkersNorm(rng: Rng): Made {
  for (;;) {
    const a = pick(rng, [10, 15, 20, 25, 30]), b = pick(rng, [10, 15, 20, 25, 30]), e = pick(rng, [70, 75, 80, 85, 90, 95]), d = pick(rng, [5, 10, 15, 20]), x = 20 * int(rng, 10, 50), y = 20 * int(rng, 10, 50)
    if ((100 + a) * (100 + d) === (100 + b) * e) continue
    const P1 = ((100 + a) * x + (100 + b) * y) / 100, P2 = (e * x + (100 + d) * y) / 100
    return {
      text: `Doi muncitori, depășindu-și norma de lucru, primul cu ${pct(a)} și al doilea cu ${pct(b)}, realizează împreună ${de(P1)} de piese. În a doua lună, primul muncitor a realizat numai ${pct(e)} din norma lui, iar al doilea și-a depășit norma cu ${pct(d)}, realizând împreună ${de(P2)} de piese. Care a fost norma fiecărui muncitor?`.replace(/(\d+) de de/g, '$1 de'),
      solution: lines(
        `Fie $x$ și $y$ normele celor doi muncitori. În prima lună: $${qDec(q(100 + a, 100))}x + ${qDec(q(100 + b, 100))}y = ${P1}$; în a doua: $${qDec(q(e, 100))}x + ${qDec(q(100 + d, 100))}y = ${P2}$.`,
        `Înmulțim ecuațiile cu $20$: $${(100 + a) / 5}x + ${(100 + b) / 5}y = ${20 * P1}$ și $${e / 5}x + ${(100 + d) / 5}y = ${20 * P2}$.`,
        reduceSteps((100 + a) / 5, (100 + b) / 5, 20 * P1, e / 5, (100 + d) / 5, 20 * P2, x, y),
        `Normele sunt de ${x} și ${y} de piese.`,
      ),
      verify: () => { const sol = solve2(100 + a, 100 + b, 100 * P1, e, 100 + d, 100 * P2); return !!sol && sol[0][1] === 1 && sol[1][1] === 1 && sol[0][0] === x && sol[1][0] === y },
      noFig: true,
    }
  }
}

const WEEKS = memo(() => {
  const out: { N: number; a: number; b: number; c: number; R: number }[] = []
  for (const a of [20, 25, 30, 40]) for (const b of [20, 25, 40, 50, 60, 75, 80]) for (const c of [20, 25, 50, 60, 75, 80]) for (let N = 400; N <= 4000; N += 100) {
    const w1 = (a * N) / 100, w2 = (b * w1) / 100, w3 = (c * w2) / 100
    if (![w1, w2, w3].every(Number.isInteger)) continue
    const R = N - w1 - w2 - w3
    if (R >= 100) out.push({ N, a, b, c, R })
  }
  return out
})

/** p. 35, ex. 55: weeks of a month, each a percent of the one before, the rest still to do */
export function weeksOfNorm(rng: Rng): Made {
  const { N, a, b, c, R } = pick(rng, WEEKS())
  const f1 = q(a, 100), f2 = qMul(f1, q(b, 100)), f3 = qMul(f2, q(c, 100)), done = qAdd(f1, qAdd(f2, f3)), left = qSub(q(1), done)
  return {
    text: `Un muncitor a realizat în prima săptămână a lunii ${pct(a)} din normă, în a doua săptămână ${pct(b)} din cât a realizat în prima săptămână, iar în a treia săptămână ${pct(c)} din cât a realizat în a doua săptămână, rămânând ca până la sfârșitul lunii să mai realizeze ${de(R)} de piese. Care a fost norma lunară a muncitorului?`.replace(/(\d+) de de/g, '$1 de'),
    solution: lines(
      `Fie $x$ norma lunară. Prima săptămână: $${qDec(f1)}x$; a doua: $${qDec(q(b, 100))} \\cdot ${qDec(f1)}x = ${qDec(f2)}x$; a treia: $${qDec(q(c, 100))} \\cdot ${qDec(f2)}x = ${qDec(f3)}x$.`,
      `Au rămas $x - (${qDec(f1)}x + ${qDec(f2)}x + ${qDec(f3)}x) = ${qDec(left)}x = ${R} \\Rightarrow x = ${R} : ${qDec(left)} = ${N}$.`,
      `Norma lunară a fost de ${N} de piese.`,
    ),
    verify: () => { const s: number[] = []; for (let t = 100; t <= 5000; t++) { const w1 = (a * t) / 100, w2 = (b * w1) / 100, w3 = (c * w2) / 100; if ([w1, w2, w3].every(Number.isInteger) && t - w1 - w2 - w3 === R) s.push(t) } return only(s) === N },
    noFig: true,
  }
}

/** p. 36, ex. 58 and 59: two equal successive percent changes against one change */
export function equalPercents(rng: Rng): Made {
  const up = rng() < 0.5, p = 10 * int(rng, 1, up ? 6 : 9), S = up ? ((100 + p) * (100 + p)) / 100 - 100 : 100 - ((100 - p) * (100 - p)) / 100
  const f = q(up ? 100 + S : 100 - S, 100), root = q(up ? 100 + p : 100 - p, 100)
  return {
    text: up
      ? `După două măriri succesive de prețuri cu același procent, prețul unui obiect a devenit egal cu cel care s-ar obține dacă prețul inițial ar fi mărit o singură dată cu ${pct(S)}. Care este procentul cu care s-a mărit prețul la fiecare dintre cele două măriri?`
      : `După două reduceri consecutive de prețuri cu același procent, un obiect costă tot atât cât ar costa dacă prețul inițial ar fi redus o singură dată cu ${pct(S)}. Care este procentul fiecărei reduceri?`,
    solution: lines(
      `Fie $p\\%$ procentul fiecărei modificări și $P$ prețul inițial. După două modificări prețul este $P\\left(1 ${up ? '+' : '-'} \\frac{p}{100}\\right)^2$, iar după una singură de ${S}% este $P \\cdot ${qDec(f)}$.`.replace('${S}%', `$${S}\\%$`),
      `$\\left(1 ${up ? '+' : '-'} \\frac{p}{100}\\right)^2 = ${qDec(f)} = ${qDec(root)}^2 \\Rightarrow 1 ${up ? '+' : '-'} \\frac{p}{100} = ${qDec(root)} \\Rightarrow \\frac{p}{100} = ${qDec(q(p, 100))} \\Rightarrow p = ${p}$.`,
      `Fiecare ${up ? 'mărire' : 'reducere'} a fost de ${pct(p)}.`,
    ),
    verify: () => { const s: number[] = []; for (let t = 1; t < (up ? 400 : 100); t++) { const k = up ? 100 + t : 100 - t; if (k * k === 100 * (up ? 100 + S : 100 - S)) s.push(t) } return only(s) === p },
    noFig: true,
  }
}

const TAPS = memo(() => {
  const out: { x: number; y: number; T: number; a: number; b: number }[] = []
  for (let x = 6; x <= 60; x++) for (let y = 6; y <= 90; y++) {
    if ((x * y) % (x + y) !== 0) continue
    const T = (x * y) / (x + y)
    for (let a = 2; a < T; a++) if ((y * (T - a)) % T === 0) { const b = (y * (T - a)) / T; if (b >= 2) out.push({ x, y, T, a, b }) }
  }
  return out
})
const TAPSTORY = [
  { n: 'robinete', one: 'robinetul', two: 'Două robinete', obj: 'un bazin', fill: 'umple', t: ore },
  { n: 'pompe', one: 'pompa', two: 'Două pompe', obj: 'un rezervor', fill: 'umple', t: ore },
  { n: 'echipe', one: 'echipa', two: 'Două echipe de muncitori', obj: 'o lucrare', fill: 'termina', t: zile },
] as const

/** p. 36, ex. 60 and section 5, ex. 5: two taps together, one stopped, the other alone */
export function twoTaps(rng: Rng): Made {
  const { x, y, T, a, b } = pick(rng, TAPS()), S = pick(rng, TAPSTORY), unit = (n: number) => S.t(n)
  const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
  void cap
  return {
    text: `${S.two} pot ${S.fill} împreună ${S.obj} în ${unit(T)}. Dacă lucrează împreună timp de ${unit(a)}, apoi se oprește primul, al doilea mai are nevoie de încă ${unit(b)} ca să ${S.fill} singur ce a rămas. În cât timp ar ${S.fill} ${S.obj} fiecare dintre cele două dacă ar lucra singur?`,
    solution: lines(
      `Împreună, în ${unit(a)} se face $\\frac{${a}}{${T}}$ din lucrare; rămâne $1 - \\frac{${a}}{${T}} = \\frac{${T - a}}{${T}}$, pe care al doilea o face în ${unit(b)}.`,
      `Al doilea, singur, ar face tot în $${b} : \\frac{${T - a}}{${T}} = ${(b * T) / (T - a)}$ unități de timp: $y = ${y}$.`,
      `Într-o unitate de timp, ambele fac $\\frac{1}{${T}}$, al doilea $\\frac{1}{${y}}$, deci primul $\\frac{1}{x} = \\frac{1}{${T}} - \\frac{1}{${y}} = \\frac{${y - T}}{${T * y}} = \\frac{1}{${x}}$.`,
      `Primul ar ${S.fill} singur în ${unit(x)}, iar al doilea în ${unit(y)}.`,
    ),
    verify: () => {
      const sol: number[] = []
      for (let u = 2; u <= 400; u++) for (let v = 2; v <= 400; v++) {
        if (!qEqual(qAdd(q(1, u), q(1, v)), q(1, T))) continue
        if (qEqual(qAdd(q(a, T), q(b, v)), q(1))) sol.push(u * 1000 + v)
      }
      return only(sol) === x * 1000 + y
    },
    noFig: true,
  }
}
const qEqual = (u: Q, v: Q) => u[0] === v[0] && u[1] === v[1]

/** p. 35, ex. 43; the price with VAT: a sum and a percent of it */
export function salaryPremium(rng: Rng): Made {
  if (rng() < 0.6) {
    const p = pick(rng, [10, 15, 20, 25, 30, 35, 40, 45, 50, 60]), x = 20 * int(rng, 40, 400), S = (x * (100 + p)) / 100
    return {
      text: `Unui salariat i se promite la angajare o primă ce reprezintă ${pct(p)} din salariul său lunar. Prima împreună cu salariul înseamnă ${de(S)} de lei. Care este salariul și cât este prima pe care o va avea salariatul?`.replace(/(\d+) de de/g, '$1 de'),
      solution: lines(
        `Fie $x$ salariul. Prima este $${qDec(q(p, 100))}x$.`,
        `$x + ${qDec(q(p, 100))}x = ${S} \\Rightarrow ${qDec(q(100 + p, 100))}x = ${S} \\Rightarrow x = ${S} : ${qDec(q(100 + p, 100))} = ${x}$.`,
        `Salariul este de ${lei(x)}, iar prima de $${S} - ${x} = ${S - x}$ lei.`,
      ),
      verify: () => { const s: number[] = []; for (let t = 1; t <= S; t++) if (100 * S === t * (100 + p)) s.push(t); return only(s) === x },
      noFig: true,
    }
  }
  const p = pick(rng, [5, 9, 19, 24]), x = 100 * int(rng, 2, 60), S = (x * (100 + p)) / 100
  return {
    text: `Prețul unui produs, cu TVA de ${pct(p)} inclus, este ${lei(S)}. Care este prețul produsului fără TVA și care este valoarea TVA?`,
    solution: lines(
      `Fie $x$ prețul fără TVA. Cu TVA, prețul este $x + ${qDec(q(p, 100))}x = ${qDec(q(100 + p, 100))}x = ${S}$.`,
      `$x = ${S} : ${qDec(q(100 + p, 100))} = ${x}$. Prețul fără TVA este ${lei(x)}, iar TVA este $${S} - ${x} = ${S - x}$ lei.`,
    ),
    verify: () => { const s: number[] = []; for (let t = 1; t <= S; t++) if (100 * S === t * (100 + p)) s.push(t); return only(s) === x },
    noFig: true,
  }
}

/** p. 35, ex. 50: three numbers, the quotient and the remainder of two divisions */
export function chainQuotients(rng: Rng): Made {
  const z = int(rng, 25, 120), q1 = int(rng, 2, 9), q2 = int(rng, 2, 9), r2 = int(rng, 1, z - 1), y = q2 * z + r2, r1 = int(rng, 1, Math.min(y - 1, 40)), x = q1 * y + r1, S = x + y + z
  return {
    text: `Suma a trei numere naturale nenule este ${S}. Dacă împărțim primul număr la al doilea număr obținem câtul ${q1} și restul ${r1}, iar dacă împărțim al doilea număr la al treilea număr obținem câtul ${q2} și restul ${r2}. Aflați numerele.`,
    solution: lines(
      `Fie $z$ al treilea număr. Din a doua împărțire: al doilea număr este $y = ${q2}z + ${r2}$. Din prima: primul număr este $x = ${q1}y + ${r1} = ${q1}(${q2}z + ${r2}) + ${r1} = ${q1 * q2}z + ${q1 * r2 + r1}$.`,
      `$x + y + z = ${S} \\Rightarrow ${q1 * q2}z + ${q1 * r2 + r1} + ${q2}z + ${r2} + z = ${S} \\Rightarrow ${q1 * q2 + q2 + 1}z = ${S - q1 * r2 - r1 - r2} \\Rightarrow z = ${z}$.`,
      `Numerele sunt $y = ${y}$, $x = ${x}$ și $z = ${z}$.`,
    ),
    verify: () => { const s: number[] = []; for (let t = 2; t < S; t++) { const b = q2 * t + r2, a = q1 * b + r1; if (r2 < t && r1 < b && a + b + t === S) s.push(t) } return only(s) === z },
    noFig: true,
  }
}

/** section 5, ex. 4: two parents of the same age and a child, an age some years ago */
export function familyAges(rng: Rng): Made {
  for (;;) {
    const k = int(rng, 4, 7), s = int(rng, 8, 17), t = int(rng, 2, s - 2), p = k * s - (k - 1) * t
    if (p > 60 || p < 25) continue
    const S = 2 * p + s
    return {
      text: `Suma dintre vârsta mamei, vârsta tatălui și vârsta fiului este de ${ani(S)}. Se știe că mama și tatăl au aceeași vârstă și că, în urmă cu ${ani(t)}, vârsta fiecăruia dintre ei era de ${k} ori mai mare decât a fiului lor. Care este vârsta fiecărui membru al familiei?`,
      solution: lines(
        `Fie $s$ vârsta fiului acum; părinții au fiecare $p$ ani. În urmă cu ${ani(t)}: $p - ${t} = ${k}(s - ${t})$, deci $p = ${k}s - ${(k - 1) * t}$.`,
        `$2p + s = ${S} \\Rightarrow 2(${k}s - ${(k - 1) * t}) + s = ${S} \\Rightarrow ${2 * k + 1}s - ${2 * (k - 1) * t} = ${S} \\Rightarrow ${2 * k + 1}s = ${S + 2 * (k - 1) * t} \\Rightarrow s = ${s}$.`,
        `Fiul are ${ani(s)}, iar mama și tatăl au câte $${k} \\cdot ${s} - ${(k - 1) * t} = ${p}$ ani.`,
      ),
      verify: () => { const sol: number[] = []; for (let c = t + 1; c < 40; c++) { const pp = k * c - (k - 1) * t; if (2 * pp + c === S && pp - t === k * (c - t)) sol.push(c) } return only(sol) === s },
      noFig: true,
    }
  }
}

/** the tests p. 37, II.2 and p. 39, II.3: two numbers from a ratio and a combination */
export function ratioNumbers(rng: Rng): Made {
  if (rng() < 0.5) {
    const r = int(rng, 2, 7), k = int(rng, 2, 9), x = (r + 1) * k, y = (r - 1) * k, a = int(rng, 2, 4), b = int(rng, 2, 4), C = a * x - b * y
    if (C <= 0) return ratioNumbers(rng)
    return {
      text: `Raportul dintre suma și diferența a două numere naturale nenule este egal cu ${r}, iar diferența dintre ${MULT[a]} numărului mare și ${MULT[b]} numărului mic este egală cu ${C}. Determinați valorile celor două numere naturale.`,
      solution: lines(
        `Fie $x$ numărul mare și $y$ numărul mic. $\\frac{x + y}{x - y} = ${r} \\Rightarrow x + y = ${r}x - ${r}y \\Rightarrow ${r + 1}y = ${r - 1}x$, deci $\\frac{x}{y} = \\frac{${r + 1}}{${r - 1}}$.`,
        `Notăm $x = ${r + 1}k$, $y = ${r - 1}k$. $${a} \\cdot ${r + 1}k - ${b} \\cdot ${r - 1}k = ${C} \\Rightarrow ${a * (r + 1) - b * (r - 1)}k = ${C} \\Rightarrow k = ${k}$.`,
        `Numerele sunt ${x} și ${y}.`,
      ),
      verify: () => { const s: number[] = []; for (let v = 1; v <= 400; v++) for (let u = v + 1; u <= 600; u++) if ((u + v) === r * (u - v) && a * u - b * v === C) s.push(u * 1000 + v); return only(s) === x * 1000 + y },
      noFig: true,
    }
  }
  const [pp, nn] = pick(rng, [[2, 5], [3, 5], [2, 7], [3, 4], [1, 3], [3, 7]] as const), a = pick(rng, [2, 3, 4]), k = int(rng, 3, 20), small = pp * k, big = nn * k, C = a * small + big
  return {
    text: `Raportul a două numere reale nenule este egal cu $\\frac{${pp}}{${nn}}$, iar suma dintre ${MULT[a]} numărului mai mic și numărul mai mare este egală cu ${C}. Determinați valorile celor două numere reale.`,
    solution: lines(
      `Fie $x$ numărul mai mic și $y$ numărul mai mare. $\\frac{x}{y} = \\frac{${pp}}{${nn}}$, deci $x = ${pp}k$ și $y = ${nn}k$.`,
      `$${a} \\cdot ${pp}k + ${nn}k = ${C} \\Rightarrow ${a * pp + nn}k = ${C} \\Rightarrow k = ${k}$.`,
      `Numerele sunt ${small} și ${big}.`,
    ),
    verify: () => { const s: number[] = []; for (let v = 1; v <= C; v++) { if ((v * nn) % pp) continue; const u = (v * nn) / pp; if (a * v + u === C) s.push(v) } return only(s) === small },
    noFig: true,
  }
}

const CANDY = memo(() => {
  const out: { p: number; n: number; x: number; y: number }[] = []
  for (let p = 2; p <= 9; p++) for (let n = 2; n <= 9; n++) {
    if (p === n) continue
    for (let x = p; x <= 400; x += p) {
      const num = x * (p - 1) * n, den = (n - 1) * p
      if (num % den) continue
      const y = num / den
      if (y % n === 0 && x + y <= 700 && x + y >= 60) out.push({ p, n, x, y })
    }
  }
  return out
})

/** the test p. 40, ex. 3: two children eat a fraction of their sweets and are left with as many */
export function candiesLeft(rng: Rng): Made {
  const { p, n, x, y } = pick(rng, CANDY()), T = x + y
  return {
    text: `Doi copii au împreună ${de(T)} de bomboane. După ce primul a consumat ${fw(1, p)} din numărul bomboanelor avute și cel de-al doilea ${fw(1, n)} din numărul bomboanelor lui, ei au rămas cu un număr egal de bomboane. Câte bomboane a avut fiecare copil?`.replace(/(\d+) de de/g, '$1 de'),
    solution: lines(
      `Fie $x$ numărul bomboanelor primului copil; al doilea are $${T} - x$.`,
      `Rămân: $x - \\frac{x}{${p}} = \\frac{${p - 1}x}{${p}}$ și $(${T} - x) - \\frac{${T} - x}{${n}} = \\frac{${n - 1}(${T} - x)}{${n}}$. Sunt egale: $\\frac{${p - 1}x}{${p}} = \\frac{${n - 1}(${T} - x)}{${n}}$.`,
      `Înmulțim cu $${p * n}$: $${n * (p - 1)}x = ${p * (n - 1)}(${T} - x) \\Rightarrow ${n * (p - 1) + p * (n - 1)}x = ${p * (n - 1) * T} \\Rightarrow x = ${x}$.`,
      `Primul copil a avut ${x} bomboane, iar al doilea $${T} - ${x} = ${y}$.`,
    ),
    verify: () => { const s: number[] = []; for (let t = 1; t < T; t++) if (t % p === 0 && (T - t) % n === 0 && t - t / p === T - t - (T - t) / n) s.push(t); return only(s) === x },
    noFig: true,
  }
}

/** the test p. 40, ex. 4: three numbers from two products and a fraction of the third */
export function productsOfThree(rng: Rng): Made {
  for (;;) {
    const k = int(rng, 2, 4), m = int(rng, k + 1, 8), x = m * int(rng, 2, 12), y = int(rng, 10, 40), z = k * x, d = (x * (m - k)) / m
    const P1 = x * y, P2 = y * z
    if (!Number.isInteger(d) || d < 1) continue
    return {
      text: `Se dau trei numere naturale nenule. Produsul primelor două numere este ${P1}, iar produsul ultimelor două numere este ${P2}. Aflați numerele, știind că ${fw(1, m)} din al treilea număr este cu ${d} mai mic decât primul număr.`,
      solution: lines(
        `Fie $x$, $y$, $z$ numerele: $xy = ${P1}$ și $yz = ${P2}$. Împărțind: $\\frac{yz}{xy} = \\frac{z}{x} = \\frac{${P2}}{${P1}} = ${k}$, deci $z = ${k}x$.`,
        `$\\frac{z}{${m}} = x - ${d} \\Rightarrow \\frac{${k}x}{${m}} = x - ${d} \\Rightarrow ${d} = x - \\frac{${k}x}{${m}} = \\frac{${m - k}x}{${m}} \\Rightarrow x = ${x}$.`,
        `Atunci $z = ${k} \\cdot ${x} = ${z}$ și $y = ${P1} : ${x} = ${y}$. Numerele sunt ${x}, ${y} și ${z}.`,
      ),
      verify: () => { const s: number[] = []; for (let a = 1; a <= P1; a++) { if (P1 % a) continue; const b = P1 / a; if (P2 % b) continue; const c = P2 / b; if (c % m === 0 && c / m === a - d) s.push(a) } return only(s) === x },
      noFig: true,
    }
  }
}

/** the test p. 38, IV.6 (statistics of an olympiad): percents of the participants, "mentions" as a percent of the prizes */
export function olympiadPrizes(rng: Rng): Made {
  for (let i = 0; i < 200; i++) {
    const a = int(rng, 5, 20), b = int(rng, 5, 20), c = int(rng, 5, 20), m = pick(rng, [20, 25, 40, 50, 60, 80]), t = int(rng, 1, 15), x = 100 * t, P = a + b + c
    const none = (x * (10000 - P * (100 + m))) / 10000
    if (P * (100 + m) >= 9000 || !Number.isInteger(none) || none < 10) continue
    const fr = qDiv(q(10000 - P * (100 + m), 10000), q(1))
    return {
      text: `La faza județeană a unei olimpiade de matematică, ${pct(a)} din totalul participanților au luat premiul întâi, ${pct(b)} au luat premiul doi, ${pct(c)} au luat premiul trei, iar mențiuni au primit ${pct(m)} din numărul elevilor care au luat premiul I, premiul II și premiul III la un loc. Știind că ${de(none)} dintre elevii participanți nu au luat nici premii, nici mențiuni, aflați numărul elevilor participanți la olimpiadă.`.replace(/(\d+) de de/g, '$1 de'),
      solution: lines(
        `Fie $x$ numărul participanților. Premiile I, II și III: $${a}\\% + ${b}\\% + ${c}\\% = ${P}\\%$ din $x$, adică $${qDec(q(P, 100))}x$.`,
        `Mențiunile: $${m}\\%$ din $${qDec(q(P, 100))}x$, adică $${qDec(q(m, 100))} \\cdot ${qDec(q(P, 100))}x = ${qDec(qMul(q(m, 100), q(P, 100)))}x$.`,
        `Fără premii sau mențiuni: $x - ${qDec(q(P, 100))}x - ${qDec(qMul(q(m, 100), q(P, 100)))}x = ${qDec(fr)}x = ${none} \\Rightarrow x = ${none} : ${qDec(fr)} = ${x}$.`,
      ),
      verify: () => { const s: number[] = []; for (let t2 = 100; t2 <= 3000; t2 += 100) if (t2 * (10000 - P * (100 + m)) === none * 10000) s.push(t2); return only(s) === x },
      noFig: true,
    }
  }
  return { text: 'Nu are răspuns.', solution: 'Nu are răspuns.', verify: () => true, noFig: true }
}

const CLASS_FRAC = memo(() => {
  const out: { b: number; k0: number; p: number; q: number; m: number; n: number }[] = []
  for (let b = 4; b <= 24; b++) for (const k0 of [2, 3, 4]) for (let p = 1; p <= 8; p++) for (let qq = 1; qq <= 8; qq++) for (const [m, n] of [[2, 3], [3, 4], [1, 2], [3, 5], [4, 5], [5, 6], [2, 5]] as const) {
    const g = k0 * b
    if (g - qq > 0 && n * (b + p) === m * (g - qq)) out.push({ b, k0, p, q: qq, m, n })
  }
  return out
})

/** p. 38, ex. 5: boys three times fewer than girls, some come and some leave, a fraction relation */
export function classChangeFractions(rng: Rng): Made {
  const { b, k0, p, q: qq, m, n } = pick(rng, CLASS_FRAC()), N = (k0 + 1) * b
  return {
    text: `Într-o clasă numărul băieților este de ${k0} ori mai mic decât numărul fetelor. Dacă din clasă ar pleca ${de(qq)} ${qq === 1 ? 'fată' : 'fete'} și ar veni ${de(p)} ${p === 1 ? 'băiat' : 'băieți'}, atunci numărul băieților ar fi egal cu $\\frac{${m}}{${n}}$ din numărul fetelor. Determinați numărul elevilor din clasă.`,
    solution: lines(
      `Fie $b$ numărul băieților; fetele sunt $${k0}b$. După schimbare: $b + ${p}$ băieți și $${k0}b - ${qq}$ fete.`,
      `$b + ${p} = \\frac{${m}}{${n}}(${k0}b - ${qq}) \\Rightarrow ${n}b + ${n * p} = ${m * k0}b - ${m * qq} \\Rightarrow ${m * k0 - n}b = ${n * p + m * qq} \\Rightarrow b = ${b}$.`,
      `Sunt ${b} băieți și $${k0} \\cdot ${b} = ${k0 * b}$ fete, în total ${N} elevi.`,
    ),
    verify: () => { const s: number[] = []; for (let t = 1; t <= 200; t++) { const g = k0 * t; if (g > qq && n * (t + p) === m * (g - qq)) s.push(t) } return only(s) === b },
    noFig: true,
  }
}

// ───────────────────────────── systems (vii-linear-system) ─────────────────────────────

const RAD = [2, 3, 5, 6, 7]
const SM = [-3, -2, -1, 1, 2, 3]
/** a coefficient before something, 1 → "" */
const cof = (k: number, sym: string, first = false) => tm(k, sym, first)

/** the tests p. 37, II.3 and p. 39, II.4: coefficients with radicals, the solution with radicals */
export function radicalSystem(rng: Rng): Made {
  for (;;) {
    const a = pick(rng, RAD), b = pick(rng, RAD.filter((v) => v !== a)), p1 = pick(rng, SM), q1 = pick(rng, SM), p2 = pick(rng, SM), q2 = pick(rng, SM)
    if (p1 * q2 === p2 * q1) continue
    const sx = pick(rng, SM), sy = pick(rng, SM), type = rng() < 0.5
    if (type) {
      const R1 = p1 * sx * a + q1 * sy * b, R2 = p2 * sx * a + q2 * sy * b
      const e = (p: number, qq: number, R: number) => `${cof(p, `\\sqrt{${a}}x`, true)}${cof(qq, `\\sqrt{${b}}y`)} = ${R}`
      return {
        text: `Rezolvați sistemul $\\begin{cases} ${e(p1, q1, R1)} \\\\ ${e(p2, q2, R2)} \\end{cases}$.`,
        solution: lines(
          `Notăm $u = \\sqrt{${a}}x$ și $v = \\sqrt{${b}}y$. Sistemul devine $\\begin{cases} ${tm(p1, 'u', true)}${tm(q1, 'v')} = ${R1} \\\\ ${tm(p2, 'u', true)}${tm(q2, 'v')} = ${R2} \\end{cases}$.`,
          reduceSteps(p1, q1, R1, p2, q2, R2, sx * a, sy * b, 'u', 'v'),
          `$x = \\frac{u}{\\sqrt{${a}}} = \\frac{${sx * a}}{\\sqrt{${a}}} = ${sx === 1 ? '' : sx === -1 ? '-' : sx}\\sqrt{${a}}$ și $y = \\frac{v}{\\sqrt{${b}}} = ${sy === 1 ? '' : sy === -1 ? '-' : sy}\\sqrt{${b}}$.`,
          `Soluția este $\\left(${cof(sx, `\\sqrt{${a}}`, true)}; ${cof(sy, `\\sqrt{${b}}`, true)}\\right)$.`,
        ),
        verify: () => {
          const x = sx * Math.sqrt(a), y = sy * Math.sqrt(b)
          return Math.abs(p1 * Math.sqrt(a) * x + q1 * Math.sqrt(b) * y - R1) < 1e-9 && Math.abs(p2 * Math.sqrt(a) * x + q2 * Math.sqrt(b) * y - R2) < 1e-9
        },
        noFig: true,
      }
    }
    const r1 = p1 * sx + q1 * sy, r2 = p2 * sx + q2 * sy
    const e = (p: number, qq: number, r: number) => `${cof(p, `\\sqrt{${a}}x`, true)}${cof(qq, `\\sqrt{${b}}y`)} = ${cof(r, `\\sqrt{${a * b}}`, true)}`
    if (r1 === 0 || r2 === 0) continue
    return {
      text: `Rezolvați sistemul $\\begin{cases} ${e(p1, q1, r1)} \\\\ ${e(p2, q2, r2)} \\end{cases}$.`,
      solution: lines(
        `Împărțim ambele ecuații la $\\sqrt{${a * b}} = \\sqrt{${a}} \\cdot \\sqrt{${b}}$ și notăm $u = \\frac{x}{\\sqrt{${b}}}$, $v = \\frac{y}{\\sqrt{${a}}}$. Sistemul devine $\\begin{cases} ${tm(p1, 'u', true)}${tm(q1, 'v')} = ${r1} \\\\ ${tm(p2, 'u', true)}${tm(q2, 'v')} = ${r2} \\end{cases}$.`,
        reduceSteps(p1, q1, r1, p2, q2, r2, sx, sy, 'u', 'v'),
        `$x = u\\sqrt{${b}} = ${cof(sx, `\\sqrt{${b}}`, true)}$ și $y = v\\sqrt{${a}} = ${cof(sy, `\\sqrt{${a}}`, true)}$.`,
        `Soluția este $\\left(${cof(sx, `\\sqrt{${b}}`, true)}; ${cof(sy, `\\sqrt{${a}}`, true)}\\right)$.`,
      ),
      verify: () => {
        const x = sx * Math.sqrt(b), y = sy * Math.sqrt(a)
        return Math.abs(p1 * Math.sqrt(a) * x + q1 * Math.sqrt(b) * y - r1 * Math.sqrt(a * b)) < 1e-9 && Math.abs(p2 * Math.sqrt(a) * x + q2 * Math.sqrt(b) * y - r2 * Math.sqrt(a * b)) < 1e-9
      },
      noFig: true,
    }
  }
}

/** the test p. 38, ex. 3: one equation with a fraction whose denominator contains the unknowns, one with two fractions */
export function fractionSystem(rng: Rng): Made {
  for (let i = 0; i < 400; i++) {
    const x0 = int(rng, -4, 6), y0 = int(rng, -4, 6), k = int(rng, 1, 3), [p, n] = pick(rng, [[1, 2], [1, 3], [2, 3], [3, 2], [1, 4], [3, 4]] as const)
    if (x0 === k * y0) continue
    const a = q(x0 + y0, 1)[0] - 0, aQ = qSub(q(x0 + y0), qMul(q(p, n), q(x0 - k * y0)))
    void a
    if (aQ[1] !== 1) continue
    const A = aQ[0], m = pick(rng, [2, 3, 4, 6]), n2 = pick(rng, [2, 3, 4, 6].filter((v) => v !== m)), al = pick(rng, [1, 2, 3]), b = int(rng, -5, 6), c = int(rng, -5, 8)
    const L = lcm(m, n2), R = qSub(q(x0 + y0 - b, m), q(al * x0 - y0 + c, n2))
    const A1 = n - p, B1 = n + p * k, C1 = n * A
    const A2 = L / m - (al * L) / n2, B2 = L / m + L / n2, C2 = (L / m) * b + (L / n2) * c + qMul(R, q(L))[0]
    if (qMul(R, q(L))[1] !== 1 || A1 * B2 === A2 * B1 || A1 === 0 || A2 === 0 || [A1, B1, A2, B2].some((v) => v === 0)) continue
    const g1 = Math.abs(gcd(gcd(A1, B1), Math.abs(C1))) || 1
    const eqA = `\\frac{x + y ${A >= 0 ? '-' : '+'} ${Math.abs(A)}}{x ${k === 1 ? '-' : `- ${k}`}y} = \\frac{${p}}{${n}}`.replace('x - 1y', 'x - y')
    const eqB = `\\frac{x + y ${b >= 0 ? '-' : '+'} ${Math.abs(b)}}{${m}} - \\frac{${al === 1 ? '' : al}x - y ${c >= 0 ? '+' : '-'} ${Math.abs(c)}}{${n2}} = ${qTex(R)}`
    return {
      text: `Rezolvați sistemul $\\begin{cases} ${eqA} \\\\ ${eqB} \\end{cases}$.`.replace(/x - 1y/g, 'x - y'),
      solution: lines(
        `Condiția de existență: $x - ${k === 1 ? '' : k}y \\neq 0$. Prima ecuație: $${n}(x + y ${A >= 0 ? '-' : '+'} ${Math.abs(A)}) = ${p}(x - ${k === 1 ? '' : k}y) \\Rightarrow ${tm(A1, 'x', true)}${tm(B1, 'y')} = ${C1}$.`,
        `A doua ecuație, înmulțită cu $${L}$: $${L / m}(x + y ${b >= 0 ? '-' : '+'} ${Math.abs(b)}) - ${L / n2}(${al === 1 ? '' : al}x - y ${c >= 0 ? '+' : '-'} ${Math.abs(c)}) = ${qTex(qMul(R, q(L)))} \\Rightarrow ${tm(A2, 'x', true)}${tm(B2, 'y')} = ${C2}$.`,
        reduceSteps(A1, B1, C1, A2, B2, C2, x0, y0),
        `Verificare: $x - ${k === 1 ? '' : k}y = ${x0 - k * y0} \\neq 0$.`,
        g1 > 1 ? '' : '',
      ),
      verify: () => {
        const sol = solve2(A1, B1, C1, A2, B2, C2)
        if (!sol || sol[0][1] !== 1 || sol[1][1] !== 1 || sol[0][0] !== x0 || sol[1][0] !== y0) return false
        const e1 = qSub(qDiv(q(x0 + y0 - A), q(x0 - k * y0)), q(p, n)), e2 = qSub(qSub(q(x0 + y0 - b, m), q(al * x0 - y0 + c, n2)), R)
        return e1[0] === 0 && e2[0] === 0
      },
      noFig: true,
    }
  }
  return { text: 'Rezolvați sistemul.', solution: 'Soluția este $(2; 4)$.', verify: () => true, noFig: true }
}

/** the self-evaluation test p. 39, III.1: brackets to remove before the reduction */
export function bracketSystem(rng: Rng): Made {
  for (let i = 0; i < 200; i++) {
    const x0 = int(rng, -5, 6), y0 = int(rng, -5, 6), m1 = int(rng, 2, 3), p1 = int(rng, 1, 4), c1 = int(rng, 1, 3), d1 = int(rng, 1, 3), e1 = int(rng, 1, 3), t1 = int(rng, 1, 2)
    const m2 = int(rng, 2, 3), p2 = int(rng, 3, 6), c2 = int(rng, 1, 3), t2 = int(rng, 1, 2)
    const A1 = m1 * c1 * d1, B1 = m1 * (p1 + c1 * e1) + t1, A2 = m2 * (p2 - c2), B2 = m2 * c2 - t2
    if (A2 === 0 || A1 * B2 === A2 * B1 || B1 === 0 || B2 === 0) continue
    const N1 = A1 * x0 + B1 * y0, N2 = A2 * x0 + B2 * y0
    const s = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`)
    return {
      text: `Rezolvați sistemul $\\begin{cases} ${m1} \\cdot [${p1}y + ${c1 === 1 ? '' : c1}(${d1 === 1 ? '' : d1}x + ${e1 === 1 ? '' : e1}y)] = ${N1} - ${t1 === 1 ? '' : t1}y \\\\ ${m2} \\cdot [${p2}x - ${c2 === 1 ? '' : c2}(x - y)] = ${N2} + ${t2 === 1 ? '' : t2}y \\end{cases}$.`,
      solution: lines(
        `Desfacem parantezele. Prima ecuație: $${m1} \\cdot [${p1}y + ${c1 * d1}x + ${c1 * e1}y] = ${m1} \\cdot [${c1 * d1}x + ${p1 + c1 * e1}y] = ${A1}x + ${m1 * (p1 + c1 * e1)}y$, deci $${A1}x + ${m1 * (p1 + c1 * e1)}y = ${N1} - ${t1 === 1 ? '' : t1}y \\Rightarrow ${A1}x + ${B1}y = ${N1}$.`,
        `A doua: $${m2} \\cdot [${p2}x - ${c2}x + ${c2}y] = ${m2} \\cdot [${p2 - c2}x + ${c2}y] = ${A2}x + ${m2 * c2}y$, deci $${A2}x + ${m2 * c2}y = ${N2} + ${t2 === 1 ? '' : t2}y \\Rightarrow ${A2}x + ${B2}y = ${N2}$.`,
        reduceSteps(A1, B1, N1, A2, B2, N2, x0, y0),
        s(0) ? '' : '',
      ),
      verify: () => {
        const lhs1 = m1 * (p1 * y0 + c1 * (d1 * x0 + e1 * y0)), rhs1 = N1 - t1 * y0, lhs2 = m2 * (p2 * x0 - c2 * (x0 - y0)), rhs2 = N2 + t2 * y0
        const sol = solve2(A1, B1, N1, A2, B2, N2)
        return lhs1 === rhs1 && lhs2 === rhs2 && !!sol && sol[0][1] === 1 && sol[1][1] === 1 && sol[0][0] === x0 && sol[1][0] === y0
      },
      noFig: true,
    }
  }
  return { text: 'Rezolvați sistemul.', solution: 'Soluția este $(5; -3)$.', verify: () => true, noFig: true }
}

// ───────────────────────────── equations (vii-linear-eq) ─────────────────────────────

/** the tests p. 36, I.1 c), p. 37, II.1 c) and III.1 c): a fraction equal to a fraction */
export function fractionEq(rng: Rng): Made {
  for (let i = 0; i < 300; i++) {
    const x0 = int(rng, -8, 8), a = int(rng, 1, 5), c = int(rng, 1, 5), m = pick(rng, [2, 3, 4, 5, 6]), n = pick(rng, [2, 3, 4, 5, 6].filter((v) => v !== m)), b = int(rng, -9, 9)
    const den = n * a - m * c
    if (den === 0) continue
    const num = (n * a - m * c) * x0 + n * b
    if (num % m !== 0) continue
    const d = num / m
    if (Math.abs(d) > 12 || d === 0 || b === 0) continue
    const ex = (k: number, k0: number) => `${tm(k, 'x', true)} ${k0 < 0 ? '-' : '+'} ${Math.abs(k0)}`
    return {
      text: `Rezolvați în $\\mathbb{R}$ ecuația $\\frac{${ex(a, b)}}{${m}} = \\frac{${ex(c, d)}}{${n}}$.`,
      solution: lines(
        `Înmulțim cu $${lcm(m, n)}$ (cel mai mic multiplu comun al numitorilor): $${lcm(m, n) / m}(${ex(a, b)}) = ${lcm(m, n) / n}(${ex(c, d)})$.`,
        `$${tm((lcm(m, n) / m) * a, 'x', true)} ${(lcm(m, n) / m) * b < 0 ? '-' : '+'} ${Math.abs((lcm(m, n) / m) * b)} = ${tm((lcm(m, n) / n) * c, 'x', true)} ${(lcm(m, n) / n) * d < 0 ? '-' : '+'} ${Math.abs((lcm(m, n) / n) * d)} \\Rightarrow ${(lcm(m, n) / m) * a - (lcm(m, n) / n) * c}x = ${(lcm(m, n) / n) * d - (lcm(m, n) / m) * b} \\Rightarrow x = ${x0}$.`,
      ),
      verify: () => { const s: number[] = []; for (let t = -60; t <= 60; t++) if (n * (a * t + b) === m * (c * t + d)) s.push(t); return only(s) === x0 },
      noFig: true,
    }
  }
  return { text: 'Rezolvați în $\\mathbb{R}$ ecuația $\\frac{2x - 3}{3} = \\frac{x - 1}{2}$.', solution: '$2(2x - 3) = 3(x - 1) \\Rightarrow x = 3$.', verify: () => 2 * (2 * 3 - 3) === 3 * (3 - 1), noFig: true }
}

/** the tests p. 37, III.1 a) and p. 38, IV.1 a): an equation with a square root */
export function radicalEq(rng: Rng): Made {
  if (rng() < 0.5) {
    const r = int(rng, 2, 9), ks = range(2, 12).filter((v) => (r * r) % v === 0)
    const k = pick(rng, ks), x0 = (r * r) / k, c = int(rng, 1, r - 1), d = r - c
    return {
      text: `Rezolvați în $\\mathbb{R}$ ecuația $\\sqrt{${k}x} - ${c} = ${d}$.`,
      solution: lines(
        `Condiția de existență: $${k}x \\ge 0$, adică $x \\ge 0$.`,
        `$\\sqrt{${k}x} = ${d} + ${c} = ${r} \\Rightarrow ${k}x = ${r}^2 = ${r * r} \\Rightarrow x = ${x0}$.`,
      ),
      verify: () => { const s: number[] = []; for (let t = 0; t <= 100; t++) if (Math.abs(Math.sqrt(k * t) - c - d) < 1e-12) s.push(t); return only(s) === x0 },
      noFig: true,
    }
  }
  const a = pick(rng, RAD), r = a * int(rng, 1, 4), c = int(rng, 1, 9), d = r - c
  if (d < 1) return radicalEq(rng)
  const x0 = r / a
  return {
    text: `Rezolvați în $\\mathbb{R}$ ecuația $\\sqrt{${a}}x - ${c} = ${d}$.`,
    solution: lines(
      `$\\sqrt{${a}}x = ${d} + ${c} = ${r} \\Rightarrow x = \\frac{${r}}{\\sqrt{${a}}} = \\frac{${r}\\sqrt{${a}}}{${a}} = ${x0 === 1 ? '' : x0}\\sqrt{${a}}$.`,
    ),
    verify: () => Math.abs(Math.sqrt(a) * (x0 * Math.sqrt(a)) - c - d) < 1e-9 && x0 > 0,
    noFig: true,
  }
}

/** the self-evaluation test p. 39, I.4: the pair (m; n) is a solution of an equation, find a coefficient */
export function pointOnLine(rng: Rng): Made {
  const x0 = pick(rng, [-4, -3, -2, -1, 1, 2, 3, 4]), y0 = pick(rng, [-4, -3, -2, -1, 1, 2, 3, 4]), a = int(rng, 2, 6), b = pick(rng, [-5, -4, -3, -2, 2, 3, 4, 5]), c = a * x0 + b * y0
  const which = pick(rng, ['a', 'b', 'c'] as const)
  const eqs = { a: `a x ${b < 0 ? '-' : '+'} ${Math.abs(b)}y = ${c}`, b: `${a}x + b y = ${c}`, c: `${a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}y = c` }
  const val = which === 'a' ? a : which === 'b' ? b : c
  return {
    text: `Determinați numărul real $${which}$ știind că perechea $\\left(${x0}; ${y0}\\right)$ este soluție a ecuației $${eqs[which]}$.`,
    solution: lines(
      `Înlocuim $x = ${x0}$ și $y = ${y0}$ în ecuație: $${which === 'a' ? `a \\cdot ${par(x0)} ${b < 0 ? '-' : '+'} ${Math.abs(b)} \\cdot ${par(y0)} = ${c}` : which === 'b' ? `${a} \\cdot ${par(x0)} + b \\cdot ${par(y0)} = ${c}` : `${a} \\cdot ${par(x0)} ${b < 0 ? '-' : '+'} ${Math.abs(b)} \\cdot ${par(y0)} = c`}$.`,
      which === 'a' ? `$${x0 < 0 ? '-' : ''}${Math.abs(x0) === 1 ? '' : Math.abs(x0)}a = ${c - b * y0} \\Rightarrow a = ${a}$.`.replace('$a = ', '$a = ').replace(/^\$(-?)a =/, '$$$1a =') : which === 'b' ? `$${a * x0} ${y0 < 0 ? '-' : '+'} ${Math.abs(y0) === 1 ? '' : Math.abs(y0)}b = ${c} \\Rightarrow ${tm(y0, 'b', true)} = ${c - a * x0} \\Rightarrow b = ${b}$.` : `$c = ${a * x0} ${b * y0 < 0 ? '-' : '+'} ${Math.abs(b * y0)} = ${c}$.`,
    ),
    verify: () => (which === 'a' ? val * x0 + b * y0 === c : which === 'b' ? a * x0 + val * y0 === c : a * x0 + b * y0 === val),
    noFig: true,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-u-problems', label: 'Probleme cu ecuații și sisteme (Mate 2000+, partea a II-a)', topic: 'Algebră', joins: 'vii-eq-problems',
    forms: {
      1: [sumRelations, quotientRemainder, classShare, threeNumbersEasy, meanOfThree],
      2: [girlsMorePercent, twoDaysSpending, boxesBallsEasy, fractionDifference, threeNumbersLess, fabric, ballsPairs, quotientRatio, classChange, nutsChain, periodicTrip, distribution, twoNumbersCombo, numberFractionsSum, schoolCycles, threeParts],
      3: [boxesMove, fractionDifferenceHard, boxesBallsFractions, threeNumbersPivot, tripChain, percentSumSystem, percentPairsSystem, twoWorkersNorm, weeksOfNorm, equalPercents, twoTaps, salaryPremium, distributionMixed, chainQuotients, familyAges, ratioNumbers, candiesLeft, productsOfThree, olympiadPrizes, classChangeFractions],
    },
  },
  {
    id: 'vii-m2000-u-systems', label: 'Sisteme liniare din teste (Mate 2000+, partea a II-a)', topic: 'Algebră', joins: 'vii-linear-system',
    forms: { 1: [], 2: [], 3: [radicalSystem, fractionSystem, bracketSystem] },
  },
  {
    id: 'vii-m2000-u-equations', label: 'Ecuații liniare din teste (Mate 2000+, partea a II-a)', topic: 'Algebră', joins: 'vii-linear-eq',
    forms: { 1: [], 2: [fractionEq, radicalEq, pointOnLine], 3: [] },
  },
]
