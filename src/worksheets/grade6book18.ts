// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), part II, chapter "Mulțimea numerelor raționale", unit 3
// "Ecuații în Q. Probleme", photographed by the user on 30 November 2026 (`…\2 Multimea numerelor rationale\3.1`–
// `3.3`): equations in Q (pp. 126–128), problems solved with equations (pp. 131–132), everyday problems: bills,
// receipts, VAT (pp. 133–136). Levels by the stars of the sections (* = 1, ** = 2, *** and **** = 3). The forms join
// `vi-equations` (grade6.ts, through PUISOR). Every form names its page and exercise. Skipped: composing a problem
// (p. 132, ex. 23), the bills to copy (pp. 133–136, only the VAT computation is kept), the olympiad problems (p. 128,
// ex. 22–25).
import type { Made } from './generators'
import { int, nonZero, pick, shuffle, type Rng } from './tex'
import { pctTex, q, qAdd, qDec, qDiv, qMul, qPar, qSub, qTex, type Q } from './ratUtil'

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
const show = (t: string) => `$$${t}$$`
const range = (lo: number, hi: number) => (hi < lo ? [] : Array.from({ length: hi - lo + 1 }, (_, i) => lo + i))
const L = 'abcdefghijkl'
const items = (xs: string[]) => xs.map((t, i) => `${L[i]}) $${t}$`).join('; ')
const answers = (xs: string[]) => lines(...xs.map((t, i) => `${L[i]}) ${t}`))
const fr = (rng: Rng, dens = [2, 3, 4, 5, 6, 8, 10, 12]): Q => {
  for (;;) {
    const f = q(nonZero(rng, -15, 15), pick(rng, dens))
    if (f[1] !== 1) return f
  }
}
/** money with two decimals and a comma */
const lei = (v: number) => v.toFixed(2).replace('.', '{,}')

// ================= level 1: Înțelegere * =================

/** x + a = b, a − x = b with fractions (p. 127, ex. 10). */
export function qeSimple(rng: Rng): Made {
  const xs = range(1, 4).map((i) => ({ x: fr(rng), a: fr(rng), kind: i % 2 }))
  return {
    text: `Rezolvați ecuațiile: ${items(xs.map(({ x, a, kind }) => (kind ? `x + ${qPar(a)} = ${qTex(qAdd(x, a))}` : `${qTex(a)} - x = ${qTex(qSub(a, x))}`)))}.`,
    solution: answers(xs.map(({ x, a, kind }) => (kind
      ? `$x = ${qTex(qAdd(x, a))} - ${qPar(a)} = ${qTex(x)}$.`
      : `$x = ${qTex(a)} - ${qPar(qSub(a, x))} = ${qTex(x)}$.`))),
    verify: () => xs.every(({ x, a }) => qSub(qAdd(x, a), a)[0] === x[0]),
  }
}

/** ax + b = c with fractions and decimals (p. 127, ex. 11, 16). */
export function qeLinear(rng: Rng): Made {
  const xs = range(1, 3).map(() => {
    const a = fr(rng, [2, 3, 4, 5]), x = q(nonZero(rng, -12, 12), pick(rng, [1, 1, 2])), b = q(nonZero(rng, -40, 40), pick(rng, [4, 10]))
    return { a, x, b, c: qAdd(qMul(a, x), b) }
  })
  const dec = (f: Q) => ([1, 2, 4, 5, 10, 20, 25].includes(f[1]) ? qDec(f) : qTex(f))
  return {
    text: `Rezolvați ecuațiile: ${items(xs.map(({ a, b, c }) => `${qTex(a)}x ${b[0] < 0 ? '-' : '+'} ${dec(q(Math.abs(b[0]), b[1]))} = ${dec(c)}`))}.`,
    solution: answers(xs.map(({ a, b, c, x }) => `$${qTex(a)}x = ${qTex(c)} - ${qPar(b)} = ${qTex(qSub(c, b))}$, deci $x = ${qTex(qSub(c, b))} : ${qPar(a)} = ${qTex(x)}$.`)),
    verify: () => xs.every(({ a, b, c, x }) => qDiv(qSub(c, b), a)[0] === x[0]),
  }
}

/** k(x + a) = b (p. 127, ex. 15). */
export function qeParen(rng: Rng): Made {
  const xs = range(1, 3).map(() => {
    const k = fr(rng, [2, 3, 4, 5, 7]), a = fr(rng, [2, 3, 5, 7, 9]), x = fr(rng, [2, 3, 4, 6])
    return { k, a, x, b: qMul(k, qAdd(x, a)) }
  })
  return {
    text: `Rezolvați ecuațiile: ${items(xs.map(({ k, a, b }) => `${qPar(k)}\\left(x ${a[0] < 0 ? '-' : '+'} ${qTex(q(Math.abs(a[0]), a[1]))}\\right) = ${qTex(b)}`))}.`,
    solution: answers(xs.map(({ k, a, b, x }) => `$x ${a[0] < 0 ? '-' : '+'} ${qTex(q(Math.abs(a[0]), a[1]))} = ${qTex(b)} : ${qPar(k)} = ${qTex(qDiv(b, k))}$, deci $x = ${qTex(x)}$.`)),
    verify: () => xs.every(({ k, a, b, x }) => qSub(qDiv(b, k), a)[0] === x[0]),
  }
}

/** A number thought of: double, add, divide, subtract (p. 132, ex. 14). */
export function qeThink(rng: Rng): Made {
  const x = q(int(rng, 10, 90), 10), a = q(int(rng, 1, 9), 10), d = q(pick(rng, [2, 4, 5, 8]), 10), s = q(int(rng, 500, 2500), 100)
  const r = qSub(qDiv(qAdd(qMul(q(2), x), a), d), s)
  return {
    text: `Alexandra se gândește la un număr. Adună dublul numărului cu $${qDec(a)}$. Rezultatul îl împarte la $${qDec(d)}$. Din noul rezultat scade $${qDec(s)}$ și obține $${qDec(r)}$. Care este numărul la care s-a gândit Alexandra?`,
    solution: lines(
      'Mergem înapoi, făcând operațiile inverse:',
      `$${qDec(r)} + ${qDec(s)} = ${qDec(qAdd(r, s))}$; $${qDec(qAdd(r, s))} \\cdot ${qDec(d)} = ${qDec(qMul(qAdd(r, s), d))}$; $${qDec(qMul(qAdd(r, s), d))} - ${qDec(a)} = ${qDec(qMul(q(2), x))}$; $${qDec(qMul(q(2), x))} : 2 = ${qDec(x)}$.`,
    ),
    verify: () => qDec(r).length < 12,
  }
}

// ================= level 2: Aplicare și exersare ** =================

/** |ax + b| = c and fractions in x (p. 127, ex. 12; p. 128, ex. 17). */
export function qeAbs(rng: Rng): Made {
  const a = int(rng, 2, 5), b = nonZero(rng, -9, 9), c = int(rng, 1, 12)
  const s1 = q(c - b, a), s2 = q(-c - b, a)
  const d = int(rng, 2, 4), e = nonZero(rng, -5, 5), f = int(rng, 1, 9)
  return {
    text: `Rezolvați în mulțimea numerelor raționale: a) $|${a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}| = ${c}$; b) $${d} \\cdot |x ${e < 0 ? '+' : '-'} ${Math.abs(e)}| - ${f} = ${f + d * 2}$.`,
    solution: answers([
      `$${a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${c}$ sau $${a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)} = -${c}$, deci $x \\in \\left\\{${qTex(s2)};\\ ${qTex(s1)}\\right\\}$.`,
      `$${d}|x ${e < 0 ? '+' : '-'} ${Math.abs(e)}| = ${2 * f + 2 * d}$, $|x ${e < 0 ? '+' : '-'} ${Math.abs(e)}| = ${qTex(q(2 * f + 2 * d, d))}$, deci $x \\in \\left\\{${qTex(qAdd(q(e), q(-(2 * f + 2 * d), d)))};\\ ${qTex(qAdd(q(e), q(2 * f + 2 * d, d)))}\\right\\}$.`,
    ]),
    verify: () => Math.abs(a * (s1[0] / s1[1]) + b) - c < 1e-9,
  }
}

/** (x − a)/p + (x + b)/r = … with the common denominator (p. 128, ex. 17). */
export function qeFractions(rng: Rng): Made {
  for (;;) {
    const p = pick(rng, [2, 3, 4]), r = pick(rng, [3, 5, 6].filter((v) => v !== p)), a = int(rng, 1, 6), b = int(rng, 1, 6)
    const x = nonZero(rng, -12, 12)
    const rhs = q((x - a) * r + (x + b) * p, p * r)
    const m = p * r
    const k = r + p, c = -a * r + b * p
    if (rhs[1] === 1 && Math.abs(rhs[0]) > 50) continue
    return {
      text: `Rezolvați ecuația: $\\frac{x - ${a}}{${p}} + \\frac{x + ${b}}{${r}} = ${qTex(rhs)}$.`,
      solution: lines(
        `Înmulțim ambii membri cu $${m}$: $${r}(x - ${a}) + ${p}(x + ${b}) = ${qTex(qMul(rhs, q(m)))}$.`,
        show(`${k}x ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${qTex(qMul(rhs, q(m)))} \\Rightarrow ${k}x = ${qTex(qSub(qMul(rhs, q(m)), q(c)))} \\Rightarrow x = ${x}`),
      ),
      verify: () => (x - a) * r + (x + b) * p === k * x + c,
    }
  }
}

/** Two taps fill a pool (p. 132, ex. 17). */
export function qeTaps(rng: Rng): Made {
  const [a, b] = pick(rng, [[12, 15], [6, 12], [10, 15], [4, 12], [3, 6], [20, 30], [12, 24], [6, 3]])
  const t = q(a * b, a + b)
  return {
    text: `Un bazin poate fi umplut cu apă de două robinete. Primul robinet poate să umple bazinul în $${a}$ ore, iar al doilea în $${b}$ ore. Calculați în cât timp se umple bazinul dacă sunt deschise ambele robinete.`,
    solution: lines(
      `Într-o oră, primul umple $\\frac{1}{${a}}$ din bazin, iar al doilea $\\frac{1}{${b}}$. Împreună: $\\frac{1}{${a}} + \\frac{1}{${b}} = ${qTex(q(a + b, a * b))}$ din bazin pe oră.`,
      `Timpul: $1 : ${qTex(q(a + b, a * b))} = ${qTex(t)}$ ore${t[1] !== 1 ? ` (adică $${qDec(t)}$ ore)` : ''}.`,
    ),
    verify: () => qMul(t, q(a + b, a * b))[0] === 1,
  }
}

/** A price down then up by p%; benches and pupils (p. 132, ex. 15, 18). */
export function qePercentBenches(rng: Rng): Made {
  const p = pick(rng, [10, 20, 25]), P = 100 * int(rng, 2, 9)
  const final = P * (1 - p / 100) * (1 + p / 100)
  const b = int(rng, 8, 16), k = int(rng, 1, 4)
  const pupils = 2 * b + k
  // 3 per bench: (pupils)/3 benches occupied, b − pupils/3 free
  const free = b - pupils / 3
  const ok = Number.isInteger(pupils / 3) && free > 0
  const B = ok ? b : 15, K = ok ? k : 3, Pu = 2 * B + K, F = B - Pu / 3
  return {
    text: `a) Prețul unui obiect a scăzut cu $${p}\\%$ și după un timp a crescut cu $${p}\\%$. Știind că după mărire obiectul costă $${lei(final)}$ lei, determinați prețul inițial. b) Dacă în fiecare bancă a unei clase se așează câte $2$ elevi, atunci $${K}$ elevi rămân în picioare. Dacă se așează câte $3$ elevi într-o bancă, atunci rămân $${F}$ bănci libere. Calculați câte bănci și câți elevi sunt în clasă.`,
    solution: answers([
      `Prețul inițial $x$ devine $x \\cdot ${qDec(q(100 - p, 100))}$, apoi $x \\cdot ${qDec(q(100 - p, 100))} \\cdot ${qDec(q(100 + p, 100))} = ${qDec(q((100 - p) * (100 + p), 10000))}x$. Din $${qDec(q((100 - p) * (100 + p), 10000))}x = ${lei(final)}$ rezultă $x = ${P}$ lei.`,
      `Fie $b$ numărul băncilor: $2b + ${K} = 3(b - ${F})$, deci $b = ${3 * F + K}$ bănci și $${2 * (3 * F + K) + K}$ elevi.`,
    ]),
    verify: () => 2 * B + K === 3 * (B - F),
  }
}

/** Three numbers: sum, quotient, part of the first (p. 132, ex. 13, 19). */
export function qeThree(rng: Rng): Made {
  const k = pick(rng, [3, 5, 9, 15]), u = int(rng, 1, k - 1), first = k * 9 * int(rng, 2, 8)
  const second = first / 3, third = (first * u) / k
  const S = first + second + third
  const m = int(rng, 28, 45), d = int(rng, 3, 9)
  return {
    text: `a) Suma a trei numere este $${S}$. Câtul dintre al doilea și primul este $\\frac{1}{3}$, iar al treilea număr reprezintă $\\frac{${u}}{${k}}$ din primul. Aflați cele trei numere. b) Mama are $${m}$ de ani, iar fiica are $${d}$ ani. Cât la sută din vârsta mamei reprezintă vârsta fiicei?`,
    solution: answers([
      `Fie $x$ primul număr: $x + \\frac{x}{3} + \\frac{${u}x}{${k}} = ${S}$. Aducem la același numitor și obținem $x = ${first}$, al doilea $${second}$, al treilea $${third}$.`,
      `$\\frac{${d}}{${m}} \\cdot 100\\% ${pctTex(q(d * 100, m))}\\%$.`,
    ]),
    verify: () => first + first / 3 + (first * u) / k === S,
  }
}

/** The VAT of 20% on a bill (pp. 133–134). */
export function qeVat(rng: Rng): Made {
  const rows = range(1, 3).map(() => ({ q: int(rng, 10, 600), p: int(rng, 1000, 5000) / 10000 }))
  const r2 = (v: number) => Math.round(v * 100) / 100
  const vals = rows.map((r) => r2(r.q * r.p))
  const tot = r2(vals.reduce((s, v) => s + v, 0))
  const tva = r2(tot * 0.2)
  return {
    text: lines(
      'O factură are rândurile de mai jos (cantitatea și prețul unitar, fără TVA). Calculați valoarea fiecărui rând (rotunjită la a doua zecimală), totalul fără TVA, TVA-ul de $20\\%$ și totalul de plată.',
      show(`\\begin{array}{|c|c|c|}\\hline \\text{Rand} & \\text{Cantitate} & \\text{Pret unitar (lei)} \\\\ \\hline ${rows.map((r, i) => `${i + 1} & ${r.q} & ${String(r.p).replace('.', '{,}')}`).join(' \\\\ \\hline ')} \\\\ \\hline\\end{array}`),
    ),
    solution: lines(
      ...rows.map((r, i) => `Rândul ${i + 1}: $${r.q} \\cdot ${String(r.p).replace('.', '{,}')} \\approx ${lei(vals[i])}$ lei.`),
      `Total fără TVA: $${lei(tot)}$ lei; TVA: $\\frac{20}{100} \\cdot ${lei(tot)} \\approx ${lei(tva)}$ lei; total de plată: $${lei(r2(tot + tva))}$ lei.`,
    ),
    verify: () => tot > 0,
  }
}

// ================= level 3: Aprofundare și performanță ***, Supermate **** =================

/** ax = mx + b − cm, discussed after m (p. 128, ex. 18). */
export function qeParam(rng: Rng): Made {
  const a = int(rng, 2, 6), c = int(rng, 2, 5)
  return {
    text: `Dacă $m$ este un număr natural dat, rezolvați în $\\mathbb{Q}$ ecuația: $${a}x = mx + ${a * c} - ${c}m$.`,
    solution: lines(
      `Grupăm: $${a}x - mx = ${c}(${a} - m)$, adică $(${a} - m) \\cdot x = ${c}(${a} - m)$.`,
      `Dacă $m = ${a}$, ecuația devine $0 \\cdot x = 0$, adevărată pentru orice $x$: $S = \\mathbb{Q}$.`,
      `Dacă $m \\ne ${a}$, împărțim la $${a} - m$ și obținem $x = ${c}$.`,
    ),
    verify: () => [0, 1, 7].every((m) => m === a || a * c === m * c + a * c - c * m),
  }
}

/** 1/x − 1/y = 1/k in nonzero naturals (p. 128, ex. 21). */
export function qeUnitFractions(rng: Rng): Made {
  const k = int(rng, 2, 12)
  // 1/x − 1/y = 1/k ⇔ (k − x)(k + y) = −k²  ⇔ x < k, y = kx/(k − x)
  const sols = range(1, k - 1).filter((x) => (k * x) % (k - x) === 0).map((x) => [x, (k * x) / (k - x)])
  return {
    text: `Determinați pe $x$ și $y$ numere naturale nenule pentru care $\\frac{1}{x} - \\frac{1}{y} = \\frac{1}{${k}}$.`,
    solution: lines(
      `$\\frac{1}{x} > \\frac{1}{${k}}$, deci $x < ${k}$. Din ecuație, $y = \\frac{${k}x}{${k} - x}$.`,
      `Încercăm $x \\in \\{${range(1, k - 1).join(', ')}\\}$: ${sols.length === 1 ? 'singura soluție este' : 'soluțiile sunt'} ${sols.map(([x, y]) => `$(${x}, ${y})$`).join(', ')}.`,
    ),
    verify: () => sols.every(([x, y]) => k * (y - x) === x * y) && sols.length > 0,
  }
}

/** A group: men, women and children (p. 132, ex. 20); x/5 = y/15 = z/25 (ex. 21). */
export function qeGroup(rng: Rng): Made {
  const w = int(rng, 4, 12), extra = int(rng, 2, 10)
  const men = 2 * w, kids = 2 * w + extra, T = w + men + kids
  const [p, r, s] = shuffle(rng, [2, 3, 4, 5, 7]).slice(0, 3), k = int(rng, 1, 3)
  const S = p * 5 * k + r * 15 * k + s * 25 * k
  return {
    text: `a) Un grup de $${T}$ de excursioniști este format din copii, femei și bărbați. Bărbații sunt de două ori mai mulți decât femeile, iar dublul numărului de femei este cu $${extra}$ mai mic decât numărul copiilor. Aflați numărul copiilor, femeilor și bărbaților din grup. b) Determinați numărul rațional reprezentat de fiecare dintre fracțiile $\\frac{x}{5}, \\frac{y}{15}, \\frac{z}{25}$ (unde $x, y, z \\in \\mathbb{N}^*$), știind că $${p}x + ${r}y + ${s}z = ${S}$.`,
    solution: answers([
      `Fie $f$ femeile: $f + 2f + (2f + ${extra}) = ${T}$, deci $5f = ${T - extra}$, $f = ${w}$; bărbați $${men}$, copii $${kids}$.`,
      `Notăm valoarea comună cu $t$: $x = 5t$, $y = 15t$, $z = 25t$, deci $(${p * 5} + ${r * 15} + ${s * 25})t = ${S}$ și $t = ${k}$.`,
    ]),
    verify: () => w + men + kids === T && (p * 5 + r * 15 + s * 25) * k === S,
  }
}

// ================= the kinds =================

export const KINDS: GradeKind[] = [
  {
    id: 'vi-book-rat-eq', label: 'Ecuații în Q și probleme (culegerea Mate 2000+)', topic: 'Algebră', joins: 'vi-equations',
    forms: {
      1: [qeSimple, qeLinear, qeParen, qeThink],
      2: [qeAbs, qeFractions, qeTaps, qePercentBenches, qeThree, qeVat],
      3: [qeParam, qeUnitFractions, qeGroup],
    },
  },
]

