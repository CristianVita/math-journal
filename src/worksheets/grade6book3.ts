// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), chapter 3 "Rapoarte și proporții", photographed by the user
// on 28 November 2026 (`clasa6\Mate2000+ Consolidare (Paralela 45)\Partea I\Algebra\3 Rapoarte si proportii`): lessons 3.1 Rapoarte
// (pp. 64–67), 3.2 Procente (pp. 68–72), 3.3 Proporții (pp. 72–78) and the tests of the chapter (pp. 81–86). Levels by
// the stars of the sections (* = 1, ** = 2, *** and **** = 3); the tests go by their content. Three kinds, each joined
// to an existing one: ratios to `vi-ratios` (grade6.ts), percents to `vi-percent` and proportions to `vi-proportion`
// (generators.ts). Every form names its page and exercise. Skipped: the filling in of definitions (p. 76, ex. 1), the
// pie chart (p. 70, ex. 21), what a label or a radio news means (p. 70, ex. 17, 19), the olympiad-like problems (p. 67,
// ex. 30, 31, 34–37; p. 71, ex. 29–31; p. 72, ex. 32, 33; p. 78, ex. 33–35).
import type { Made } from './generators'
import { de, frac, gcd, int, pick, poly, reduce, shuffle, type Rng } from './tex'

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
const show = (tex: string) => `$$${tex}$$`
const L = 'abcdefgh'
const round = (x: number) => Math.round(x * 1e6) / 1e6
/** A decimal number in a formula, with the Romanian comma: 2{,}75 */
const num = (x: number) => String(round(x)).replace('.', '{,}')
/** The same in plain text: 2,75 */
const txt = (x: number) => String(round(x)).replace('.', ',')
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b
const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0)
/** A big whole number with thin spaces: 1\,000\,000 */
const big = (n: number) => (Math.abs(n) < 10000 ? String(n) : String(n).replace(/\B(?=(\d{3})+$)/g, '\\,'))
/** The title of an alloy from its thousandths: 0{,}875 in a formula, 0,875 in the text. */
const title = (t: number) => `0{,}${String(t).padStart(3, '0')}`
const titleTxt = (t: number) => `0,${String(t).padStart(3, '0')}`
/** A coefficient before a letter: "" for 1. */
const cf = (k: number | string) => (String(k) === '1' ? '' : String(k))
/** p/q as written, then in lowest terms when it simplifies. */
const eqFrac = (p: number, q: number) =>
  q === 1 ? big(p) : `\\frac{${big(p)}}{${big(q)}}` + (reduce(p, q)[1] !== q ? ` = ${frac(p, q)}` : '')
/** "3 \cdot " before a number, nothing for 1. */
const times = (k: number) => (k === 1 ? '' : `${k} \\cdot `)
/** Does p/q have a finite decimal form? */
function finite(p: number, q: number) {
  let d = reduce(p, q)[1]
  while (d % 2 === 0) d /= 2
  while (d % 5 === 0) d /= 5
  return d === 1
}
/** A percent p/q, as a decimal when it has a finite one: 16\frac{2}{3}\% is written \frac{50}{3}\%. */
const pct = (p: number, q: number) => `${finite(p, q) ? num(p / q) : frac(p, q)}\\%`
/** Two numbers prime to each other, from 1 to max, different; with `less`, the first is the smaller. */
function coprime(rng: Rng, max: number, less = false): [number, number] {
  for (;;) {
    const p = int(rng, 1, max)
    const q = int(rng, 2, max)
    if (p === q || gcd(p, q) !== 1 || (less && p > q)) continue
    return [p, q]
  }
}
const PERIODIC: Record<string, string> = {
  '1/3': '0{,}(3)', '2/3': '0{,}(6)', '1/6': '0{,}1(6)', '5/6': '0{,}8(3)', '1/9': '0{,}(1)', '2/9': '0{,}(2)',
  '4/9': '0{,}(4)', '7/9': '0{,}(7)', '4/3': '1{,}(3)', '5/3': '1{,}(6)',
}
/** A ratio p/q (in lowest terms) written sometimes as a decimal number, with the line that turns it into a fraction. */
function ratioTex(rng: Rng, p: number, q: number): { tex: string; back: string } {
  const f = frac(p, q)
  if (q > 1 && finite(p, q) && rng() < 0.5) return { tex: num(p / q), back: `${num(p / q)} = ${f}` }
  const per = PERIODIC[`${p}/${q}`]
  if (per && rng() < 0.6) return { tex: per, back: `${per} = ${f}` }
  return { tex: f, back: '' }
}

// ================= 3.1 Rapoarte (pp. 64–67) =================

/** The values of three ratios: whole numbers, decimals, mixed numbers (p. 64, ex. 3). */
export function ratioValues(rng: Rng): Made {
  const [m, n] = coprime(rng, 9)
  const k = int(rng, 2, 15)
  const [a, b] = [m * k, n * k]
  let [c, d] = [int(rng, 2, 40), int(rng, 2, 40)]
  while (c === d || (c % 10 === 0 && d % 10 === 0)) d = int(rng, 2, 40)
  const mixed = () => {
    const q = pick(rng, [2, 3, 4, 5])
    const p = pick(rng, [1, 2, 3, 4].filter((x) => x < q && gcd(x, q) === 1))
    const w = int(rng, 1, 4)
    return { tex: `${w}\\frac{${p}}{${q}}`, n: w * q + p, q }
  }
  const x = mixed()
  let y = mixed()
  while (y.tex === x.tex) y = mixed()
  return {
    text: `Calculați valorile rapoartelor de numere: a) $${a}$ și $${b}$; b) $${num(c / 10)}$ și $${num(d / 10)}$; c) $${x.tex}$ și $${y.tex}$.`,
    solution: lines(
      'Raportul a două numere este câtul lor, scris ca fracție și simplificat:',
      `a) $${eqFrac(a, b)}$`,
      `b) $\\frac{${num(c / 10)}}{${num(d / 10)}} = ${eqFrac(c, d)}$ (am amplificat cu $10$)`,
      `c) $${x.tex} : ${y.tex} = \\frac{${x.n}}{${x.q}} \\cdot \\frac{${y.q}}{${y.n}} = ${frac(x.n * y.q, x.q * y.n)}$`,
    ),
    verify: () => near(a / b, m / n) && reduce(c, d)[0] * d === reduce(c, d)[1] * c && x.n > x.q && y.n > y.q,
  }
}

const UNIT_PAIRS: ((rng: Rng) => { a: string; b: string; conv: string; p: number; q: number })[] = [
  (rng) => { const a = int(rng, 5, 95), b = int(rng, 1, 20); return { a: `${a}\\text{ m}`, b: `${b}\\text{ km}`, conv: `${b}\\text{ km} = ${big(b * 1000)}\\text{ m}`, p: a, q: b * 1000 } },
  (rng) => { const a = int(rng, 2, 90), b = int(rng, 2, 40); return { a: `${a}\\text{ dm}`, b: `${num(b / 10)}\\text{ hm}`, conv: `${num(b / 10)}\\text{ hm} = ${big(b * 100)}\\text{ dm}`, p: a, q: b * 100 } },
  (rng) => { const a = int(rng, 2, 500), b = int(rng, 2, 60); return { a: `${a}\\text{ hg}`, b: `${b}\\text{ g}`, conv: `${a}\\text{ hg} = ${big(a * 100)}\\text{ g}`, p: a * 100, q: b } },
  (rng) => { const a = int(rng, 2, 40), b = int(rng, 10, 600); return { a: `${num(a / 10)}\\text{ dal}`, b: `${b}\\text{ dl}`, conv: `${num(a / 10)}\\text{ dal} = ${a * 10}\\text{ dl}`, p: a * 10, q: b } },
  (rng) => { const a = int(rng, 5, 500), b = int(rng, 1, 30); return { a: `${a}\\text{ m}^2`, b: `${b}\\text{ ha}`, conv: `${b}\\text{ ha} = ${big(b * 10000)}\\text{ m}^2`, p: a, q: b * 10000 } },
  (rng) => { const a = int(rng, 2, 50), b = int(rng, 2, 90); return { a: `${a}\\text{ kg}`, b: `${b}\\text{ dag}`, conv: `${a}\\text{ kg} = ${a * 100}\\text{ dag}`, p: a * 100, q: b } },
]

/** Ratios of quantities given in different units (p. 64, ex. 4). */
export function ratioUnits(rng: Rng): Made {
  const items = shuffle(rng, UNIT_PAIRS.map((_, i) => i)).slice(0, 3).map((i) => UNIT_PAIRS[i](rng))
  return {
    text: `Calculați valoarea raportului dintre: ${items.map((it, i) => `${L[i]}) $${it.a}$ și $${it.b}$`).join('; ')}.`,
    solution: lines(
      'Aducem cele două mărimi la aceeași unitate de măsură, apoi împărțim și simplificăm:',
      ...items.map((it, i) => `${L[i]}) $${it.conv}$, deci raportul este $${eqFrac(it.p, it.q)}$.`),
    ),
    verify: () => items.every((it) => it.p > 0 && it.q > 0),
  }
}

/** The precious metal in an alloy, or the alloy from its metal (p. 64, ex. 5, 8; test 1, I.2). */
export function alloyMetal(rng: Rng): Made {
  const t = pick(rng, [250, 375, 400, 500, 585, 600, 625, 750, 800, 875, 900, 920, 950])
  const unit = 1000 / gcd(t, 1000)
  const M = unit * int(rng, Math.max(1, Math.ceil(50 / unit)), Math.max(2, Math.floor(2000 / unit)))
  const g = (M * t) / 1000
  const metal = pick(rng, ['aur', 'argint', 'platină'])
  const pure = metal === 'platină' ? 'pură' : 'pur'
  const rule = 'Titlul unui aliaj este raportul dintre masa metalului prețios din aliaj și masa aliajului.'
  if (rng() < 0.5) {
    return {
      text: `Ce cantitate de ${metal} se află în ${M} g de aliaj cu titlul de ${titleTxt(t)}?`,
      solution: lines(rule, show(`\\frac{m}{${M}} = ${title(t)} \\Rightarrow m = ${title(t)} \\cdot ${M} = ${g}\\text{ g}`)),
      verify: () => g * 1000 === M * t,
    }
  }
  return {
    text: `Un aliaj de ${metal} are titlul de ${titleTxt(t)} și conține ${g} g de ${metal} ${pure}. Aflați masa aliajului.`,
    solution: lines(rule, show(`\\frac{${g}}{M} = ${title(t)} \\Rightarrow M = ${g} : ${title(t)} = ${M}\\text{ g}`)),
    verify: () => g * 1000 === M * t,
  }
}

/** The title of an alloy made by melting metals or alloys together (p. 64, ex. 6, 7). */
export function alloyTitle(rng: Rng): Made {
  if (rng() < 0.5) {
    for (;;) {
      const M = pick(rng, [50, 80, 100, 125, 200, 250, 400, 500, 800, 1000])
      const g = int(rng, 1, M - 1)
      if ((g * 1000) % M !== 0) continue
      const c = M - g
      return {
        text: `Se face un aliaj topind la un loc ${g} g de aur cu ${c} g de cupru. Care este titlul aliajului?`,
        solution: lines(
          'Titlul este raportul dintre masa aurului și masa aliajului:',
          show(`\\frac{${g}}{${g} + ${c}} = \\frac{${g}}{${M}} = ${title((g * 1000) / M)}`),
        ),
        verify: () => near(((g * 1000) / M) / 1000, g / (g + c)),
      }
    }
  }
  for (;;) {
    const m1 = 50 * int(rng, 2, 12)
    const m2 = 50 * int(rng, 1, 12)
    const T1 = 10 * int(rng, 30, 95)
    const all = m1 * T1 + 1000 * m2
    if (all % (m1 + m2) !== 0) continue
    const T = all / (m1 + m2)
    const a1 = (m1 * T1) / 1000
    return {
      text: `Se topesc la un loc ${m1} g de aliaj cu titlul de ${titleTxt(T1)} și ${m2} g de aur pur. Care va fi titlul noului aliaj obținut?`,
      solution: lines(
        'Aurul din primul aliaj:',
        show(`${title(T1)} \\cdot ${m1} = ${num(a1)}\\text{ g}`),
        `În noul aliaj sunt $${num(a1)} + ${m2} = ${num(a1 + m2)}$ g de aur, iar masa lui este $${m1} + ${m2} = ${m1 + m2}$ g. Titlul:`,
        show(`\\frac{${num(a1 + m2)}}{${m1 + m2}} = ${title(T)}`),
      ),
      verify: () => near(T / 1000, (a1 + m2) / (m1 + m2)) && T < 1000,
    }
  }
}

/** The salt in a solution of given concentration (p. 65, ex. 9; test 1, I.1). */
export function saltSolution(rng: Rng): Made {
  if (rng() < 0.5) {
    const p = int(rng, 3, 30)
    const m100 = int(rng, 50, 900)
    const M = m100 / 100
    return {
      text: `Concentrația de sare dintr-o soluție este de $\\frac{${p}}{100}$. Ce cantitate de sare se găsește în ${txt(M)} t de soluție?`,
      solution: lines(
        'Concentrația este raportul dintre masa sării și masa soluției, deci sarea este:',
        show(`\\frac{${p}}{100} \\cdot ${num(M)} = ${num((M * p) / 100)}\\text{ t} = ${num((m100 * p) / 10)}\\text{ kg}`),
      ),
      verify: () => near((M * p) / 100 * 1000, (m100 * p) / 10),
    }
  }
  const M = 50 * int(rng, 4, 40)
  const c = pick(rng, [5, 8, 10, 12, 15, 20, 25, 30, 35, 40])
  return {
    text: `O soluție de sare cu apă are masa de ${M} g și concentrația egală cu ${txt(c / 100)}. Câte grame de sare conține soluția?`,
    solution: lines(
      'Concentrația este raportul dintre masa sării și masa soluției:',
      show(`\\frac{s}{${M}} = ${num(c / 100)} \\Rightarrow s = ${num(c / 100)} \\cdot ${M} = ${num((M * c) / 100)}\\text{ g}`),
    ),
    verify: () => near(((M * c) / 100) / M, c / 100),
  }
}

const SCALES: [number, number][] = [
  [1, 1000000], [1, 250000], [1, 20], [5, 1000000], [1, 500000], [1, 50000], [1, 2000000], [2, 500000], [1, 100000],
  [1, 25000], [1, 200], [1, 4000000], [3, 600000],
]

/** What 1 cm of a map is in kilometres, for four scales (p. 65, ex. 10). */
export function scaleTable(rng: Rng): Made {
  const sc = shuffle(rng, [...SCALES]).slice(0, 4)
  return {
    text: `Completați: pentru fiecare dintre scările ${sc.map(([a, n]) => `$${a} : ${big(n)}$`).join(', ')}, la $1$ cm pe desen corespund $\\ldots$ km în realitate.`,
    solution: lines(
      'Scara $a : n$ înseamnă că $a$ cm pe desen reprezintă $n$ cm în realitate, iar $1\\text{ km} = 100\\,000\\text{ cm}$.',
      ...sc.map(([a, n]) => show(`${a} : ${big(n)}: \\quad 1\\text{ cm} \\to ${a === 1 ? big(n) : `${big(n)} : ${a} = ${big(n / a)}`}\\text{ cm} = ${num(n / a / 100000)}\\text{ km}`)),
    ),
    verify: () => sc.every(([a, n]) => Number.isInteger(n / a)),
  }
}

/** The scale of a map from one distance, then two more distances (p. 65, ex. 11). */
export function mapScaleThree(rng: Rng): Made {
  const n = pick(rng, [1000000, 2000000, 2500000, 4000000, 5000000, 8000000, 10000000])
  const kpc = n / 100000
  const tenths = (lo: number, hi: number, avoid = -1) => {
    for (;;) {
      const d = int(rng, lo, hi)
      if (d !== avoid && Number.isInteger((d * kpc) / 10)) return d
    }
  }
  const d1 = tenths(15, 120)
  const d2 = tenths(10, 150, d1)
  const d3 = tenths(10, 150, d1)
  const [D1, D2, D3] = [d1, d2, d3].map((d) => (d * kpc) / 10)
  return {
    text: `Distanța dintre orașele $A$ și $B$ este de ${D1} km, iar pe o hartă ea măsoară ${txt(d1 / 10)} cm. a) Determinați scara hărții. b) Știind că distanța dintre orașele $A$ și $C$ este de ${D2} km, cât măsoară pe hartă această distanță? c) Știind că pe hartă distanța dintre orașele $A$ și $D$ este de ${txt(d3 / 10)} cm, calculați distanța reală.`,
    solution: lines(
      'Scara este raportul dintre distanța de pe hartă și distanța reală, măsurate cu aceeași unitate.',
      `a) $${D1}\\text{ km} = ${big(D1 * 100000)}\\text{ cm}$, deci $\\frac{${num(d1 / 10)}}{${big(D1 * 100000)}} = \\frac{1}{${big(n)}}$. Scara hărții este $1 : ${big(n)}$.`,
      `b) $${D2}\\text{ km} = ${big(D2 * 100000)}\\text{ cm}$, iar pe hartă: $${big(D2 * 100000)} : ${big(n)} = ${num(d2 / 10)}\\text{ cm}$.`,
      `c) $${num(d3 / 10)} \\cdot ${big(n)} = ${big((d3 * n) / 10)}\\text{ cm} = ${D3}\\text{ km}$.`,
    ),
    verify: () => near((D1 * 100000) / n, d1 / 10) && near((D2 * 100000) / n, d2 / 10) && Number.isInteger((d3 * n) / 10),
  }
}

/** Two ratios of the sides of a rectangle, or of the masses of two crates (p. 64, ex. 1, 2). */
export function rectangleRatio(rng: Rng): Made {
  const k = int(rng, 2, 8)
  if (rng() < 0.5) {
    const l = int(rng, 2, 15)
    const Lg = k * l
    return {
      text: `Lungimea unui dreptunghi este de ${Lg} m, iar lățimea de ${l} m. a) Aflați raportul dintre lungimea și lățimea dreptunghiului. De câte ori este mai mare lungimea decât lățimea? b) Aflați raportul dintre lățime și lungime. Ce parte din lungime este lățimea?`,
      solution: lines(
        `a) $\\frac{${Lg}}{${l}} = ${k}$: lungimea este de $${k}$ ori mai mare decât lățimea.`,
        `b) $\\frac{${l}}{${Lg}} = \\frac{1}{${k}}$: lățimea este $\\frac{1}{${k}}$ din lungime.`,
      ),
      verify: () => Lg === k * l,
    }
  }
  const m = int(rng, 5, 25)
  return {
    text: `O lădiță cu fructe cântărește ${m} kg. a) Cât va cântări o altă lădiță cu fructe, de ${k} ori mai grea decât prima? b) Care este raportul dintre masa primei lădițe și masa celei de-a doua? c) Care este raportul dintre masa celei de-a doua lădițe și masa primei lădițe?`,
    solution: lines(
      `a) $${k} \\cdot ${m} = ${k * m}$ kg.`,
      `b) $\\frac{${m}}{${k * m}} = \\frac{1}{${k}}$`,
      `c) $\\frac{${k * m}}{${m}} = ${k}$`,
    ),
    verify: () => (k * m) / m === k,
  }
}

/** a is k times b, b is p/q of c: five ratios (p. 65, ex. 12). */
export function ratioThree(rng: Rng): Made {
  const [p, q] = coprime(rng, 9, true)
  const k = int(rng, 2, 9)
  const ac = frac(k * p, q)
  return {
    text: `Numărul $a$ este de ${k} ori mai mare decât numărul $b$, iar $b$ este $\\frac{${p}}{${q}}$ din numărul $c$ (numerele sunt nenule). Aflați: a) raportul dintre $a$ și $b$; b) raportul dintre $a$ și $c$; c) raportul dintre $c$ și $b$; d) de câte ori este mai mare $c$ decât $b$; e) a câta parte din $a$ este $b$.`,
    solution: lines(
      `Din enunț, $a = ${k}b$ și $b = \\frac{${p}}{${q}}c$.`,
      `a) $\\frac{a}{b} = ${k}$`,
      `b) $a = ${k} \\cdot \\frac{${p}}{${q}}c = ${cf(ac)}c$, deci $\\frac{a}{c} = ${ac}$.`,
      `c) $\\frac{c}{b} = ${frac(q, p)}$`,
      `d) $c$ este de $${frac(q, p)}$ ori mai mare decât $b$.`,
      `e) $\\frac{b}{a} = \\frac{1}{${k}}$: $b$ este a ${k}-a parte din $a$.`,
    ),
    verify: () => near(k * (p / q), (k * p) / q) && near(1 / (p / q), q / p),
  }
}

const CHAINS: [string, string, string][] = [
  ['lungimea segmentului $AB$', 'lungimea segmentului $CD$', 'lungimea segmentului $EF$'],
  ['prețul unui caiet', 'prețul unui pix', 'prețul unei cărți'],
  ['vârsta Anei', 'vârsta lui Radu', 'vârsta bunicului'],
  ['masa unui măr', 'masa unei pere', 'masa unui pepene'],
  ['înălțimea Mariei', 'înălțimea lui Vlad', 'înălțimea tatălui'],
]

/** x : z and y : z given, x : y asked (p. 65, ex. 13). */
export function ratioChain(rng: Rng): Made {
  const [X, Y, Z] = pick(rng, CHAINS)
  const [a, b] = coprime(rng, 12, true)
  let [c, d] = coprime(rng, 12, true)
  while (c * b === a * d) [c, d] = coprime(rng, 12, true)
  return {
    text: `Raportul dintre ${X} și ${Z} este $\\frac{${a}}{${b}}$, iar raportul dintre ${Y} și ${Z} este $\\frac{${c}}{${d}}$. Aflați raportul dintre ${X} și ${Y}.`,
    solution: lines(
      `Notăm cu $x$ și $y$ cele două mărimi din întrebare, în ordine, și cu $z$ mărimea cu care sunt comparate amândouă. Atunci:`,
      show(`\\frac{x}{y} = \\frac{x}{z} : \\frac{y}{z} = \\frac{${a}}{${b}} : \\frac{${c}}{${d}} = \\frac{${a}}{${b}} \\cdot \\frac{${d}}{${c}} = ${frac(a * d, b * c)}`),
    ),
    verify: () => near(a / b / (c / d), reduce(a * d, b * c)[0] / reduce(a * d, b * c)[1]),
  }
}

/** A point on a segment: four ratios (p. 65, ex. 15). */
export function segmentRatios(rng: Rng): Made {
  const n = int(rng, 6, 30)
  const m = int(rng, 1, n - 1)
  const r = n - m
  return {
    text: `Se consideră un punct $M$ pe segmentul $AB$. Știind că $AB = ${n}$ cm și $AM = ${m}$ cm, calculați valorile rapoartelor: a) $\\frac{MB}{AM}$; b) $\\frac{MB}{AB}$; c) $\\frac{AM}{AB}$; d) $\\frac{AB}{MB}$.`,
    solution: lines(
      `$MB = AB - AM = ${n} - ${m} = ${r}$ cm.`,
      `a) $\\frac{MB}{AM} = ${eqFrac(r, m)}$; b) $\\frac{MB}{AB} = ${eqFrac(r, n)}$; c) $\\frac{AM}{AB} = ${eqFrac(m, n)}$; d) $\\frac{AB}{MB} = ${eqFrac(n, r)}$.`,
    ),
    verify: () => m + r === n,
  }
}

/** The ratios of the perimeters and of the areas of two squares (p. 65, ex. 16; p. 66, ex. 17). */
export function squaresRatios(rng: Rng): Made {
  if (rng() < 0.5) {
    const a = int(rng, 1, 15)
    let b = int(rng, 1, 15)
    while (b === a) b = int(rng, 1, 15)
    return {
      text: `Se consideră două pătrate cu lungimile laturilor de ${a} cm și, respectiv, ${b} cm. a) Calculați raportul perimetrelor pătratelor. b) Calculați raportul ariilor pătratelor.`,
      solution: lines(
        `a) $\\frac{P_1}{P_2} = \\frac{4 \\cdot ${a}}{4 \\cdot ${b}} = ${frac(a, b)}$`,
        `b) $\\frac{A_1}{A_2} = \\frac{${a}^2}{${b}^2} = ${eqFrac(a * a, b * b)}$`,
      ),
      verify: () => near((a * a) / (b * b), (a / b) ** 2),
    }
  }
  const [p, q] = coprime(rng, 10, true)
  return {
    text: `Raportul ariilor a două pătrate este $\\frac{${p * p}}{${q * q}}$. Calculați raportul perimetrelor pătratelor respective.`,
    solution: lines(
      'Notăm laturile cu $\\ell_1$ și $\\ell_2$:',
      show(`\\frac{\\ell_1^2}{\\ell_2^2} = \\frac{${p * p}}{${q * q}} = \\frac{${p}^2}{${q}^2} \\Rightarrow \\frac{\\ell_1}{\\ell_2} = \\frac{${p}}{${q}}`),
      show(`\\frac{P_1}{P_2} = \\frac{4\\ell_1}{4\\ell_2} = \\frac{${p}}{${q}}`),
    ),
    verify: () => near((p / q) ** 2, (p * p) / (q * q)),
  }
}

/** A salt solution loses water by boiling: the new concentration (p. 66, ex. 19). */
export function evaporation(rng: Rng): Made {
  for (;;) {
    const V = int(rng, 5, 40)
    const p = pick(rng, [2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25])
    const w = int(rng, 2, V - 2)
    const np = (V * p) / (V - w)
    if (!Number.isInteger(np) || np > 60) continue
    const s = (V * p) / 100
    return {
      text: `Într-un vas se află ${de(V)} litri de soluție de apă cu sare, având concentrația de ${p}%. Prin fierbere, după un timp s-au evaporat ${de(w)} litri de apă. Care este concentrația soluției rămase în vas?`,
      solution: lines(
        'Cantitatea de sare din vas nu se schimbă prin fierbere:',
        show(`\\frac{${p}}{100} \\cdot ${V} = ${num(s)}`),
        `În vas rămân $${V} - ${w} = ${V - w}$ litri de soluție, deci concentrația devine:`,
        show(`\\frac{${num(s)}}{${V - w}} = ${num(s / (V - w))} = ${np}\\%`),
      ),
      verify: () => near(s / (V - w), np / 100),
    }
  }
}

/** Distances on drawings made at a scale (p. 66, ex. 21). */
export function scaleDrawing(rng: Rng): Made {
  const n1 = pick(rng, [50, 100, 200, 250, 420, 500, 1000])
  const d1 = int(rng, 5, 80)
  const n2 = pick(rng, [50, 100, 200, 250, 500, 1000])
  const dd = int(rng, 5, 80)
  const Lm = (dd * n2) / 1000
  const n3 = pick(rng, [100, 200, 250, 400, 500, 1000])
  const e1 = int(rng, 5, 40)
  let e2 = int(rng, 5, 40)
  while (e2 === e1) e2 = int(rng, 5, 40)
  const [r1, r2] = [(e1 * n3) / 1000, (e2 * n3) / 1000]
  return {
    text: `a) Scara unui desen este $1 : ${n1}$. Care este distanța reală (în metri) ce corespunde pe desen unei distanțe de ${txt(d1 / 10)} cm? b) Scara unui desen este $1 : ${n2}$. Care este distanța pe desen ce reprezintă o distanță reală de ${txt(Lm)} m? c) Un desen realizat la scară reprezintă două obiecte, $O_1$ și $O_2$. Obiectul $O_1$ are lungimea reală de ${txt(r1)} m, iar pe desen are lungimea de ${txt(e1 / 10)} cm; obiectul $O_2$ are pe desen lungimea de ${txt(e2 / 10)} cm. Care este scara desenului și care este lungimea reală a obiectului $O_2$?`,
    solution: lines(
      `a) $${num(d1 / 10)} \\cdot ${n1} = ${num((d1 * n1) / 10)}\\text{ cm} = ${num((d1 * n1) / 1000)}\\text{ m}$`,
      `b) $${num(Lm)}\\text{ m} = ${num(Lm * 100)}\\text{ cm}$, iar pe desen: $${num(Lm * 100)} : ${n2} = ${num(dd / 10)}\\text{ cm}$.`,
      `c) $${num(r1)}\\text{ m} = ${num(r1 * 100)}\\text{ cm}$ și $\\frac{${num(e1 / 10)}}{${num(r1 * 100)}} = \\frac{1}{${n3}}$, deci scara este $1 : ${n3}$. Lungimea reală a lui $O_2$: $${num(e2 / 10)} \\cdot ${n3} = ${num((e2 * n3) / 10)}\\text{ cm} = ${num(r2)}\\text{ m}$.`,
    ),
    verify: () => near((Lm * 100) / n2, dd / 10) && near(e1 / 10 / (r1 * 100), 1 / n3),
  }
}

const ALLOY_TITLES = [600, 620, 650, 700, 750, 800, 820, 825, 850, 875, 900, 920, 950]

/** The title of two or three alloys melted together (p. 66, ex. 22, 23). */
export function alloyMix(rng: Rng): Made {
  for (;;) {
    const n = rng() < 0.5 ? 2 : 3
    const ms = Array.from({ length: n }, () => int(rng, 2, 30))
    const ts = shuffle(rng, [...ALLOY_TITLES]).slice(0, n)
    const metal = sum(ms.map((m, i) => m * ts[i]))
    const M = sum(ms)
    if (metal % M !== 0) continue
    const T = metal / M
    const parts = ms.map((m, i) => `${m} g de aliaj cu titlul de ${titleTxt(ts[i])}`)
    return {
      text: `Se topesc la un loc ${parts.slice(0, -1).join(', ')} și ${parts[n - 1]}. Ce titlu va avea noul aliaj obținut?`,
      solution: lines(
        'Masa metalului prețios din fiecare aliaj este titlul înmulțit cu masa aliajului:',
        show(ms.map((m, i) => `${title(ts[i])} \\cdot ${m} = ${num((m * ts[i]) / 1000)}`).join(', \\quad ')),
        `În total sunt $${num(metal / 1000)}$ g de metal prețios în $${ms.join(' + ')} = ${M}$ g de aliaj, deci titlul este:`,
        show(`\\frac{${num(metal / 1000)}}{${M}} = ${title(T)}`),
      ),
      verify: () => near(T / 1000, metal / 1000 / M) && T < 1000,
    }
  }
}

const NAMES = ['Mihai', 'Ana', 'Radu', 'Ioana', 'Vlad', 'Maria', 'Andrei', 'Elena', 'Tudor', 'Sofia']

/** Problems solved in two months: the ratio does not depend on their number (p. 65, ex. 14). */
export function problemsRatio(rng: Rng): Made {
  const name = pick(rng, NAMES)
  const [p, q] = coprime(rng, 9, true)
  const t1 = int(rng, 3, 20)
  let t2 = int(rng, 3, 20)
  while (t2 === t1) t2 = int(rng, 3, 20)
  const [N1, N2] = [q * t1, q * t2]
  const part = (N: number) => {
    const s = (N * p) / q
    return show(`\\frac{${p}}{${q}} \\cdot ${N} = ${s}, \\quad ${N} - ${s} = ${N - s}, \\quad \\frac{${s}}{${N - s}} = ${frac(s, N - s)}`)
  }
  return {
    text: `${name} se pregătește pentru un concurs de matematică. Într-o lună rezolvă $\\frac{${p}}{${q}}$ din problemele pe care și le-a propus, iar în luna următoare, restul. Calculați raportul dintre numărul problemelor rezolvate în prima lună și numărul problemelor rămase pentru a doua lună, dacă ${name} avea de rezolvat: a) ${de(N1)} probleme; b) ${de(N2)} probleme. Ce observați?`,
    solution: lines(
      'a)', part(N1), 'b)', part(N2),
      `Raportul este același, $${frac(p, q - p)}$, oricâte probleme ar fi: în prima lună rezolvă ${p === 1 ? 'o parte' : `$${p}$ părți`} din $${q}$, iar în a doua, ${q - p === 1 ? 'cealaltă' : `celelalte $${q - p}$`}.`,
    ),
    verify: () => reduce(p * t1, (q - p) * t1).join() === reduce(p, q - p).join() && Number.isInteger((N2 * p) / q),
  }
}

/** How much of a second alloy gives a wanted title (p. 66, ex. 24). */
export function alloyFindMass(rng: Rng): Made {
  for (;;) {
    const [T2, T3, T1] = shuffle(rng, Array.from({ length: 46 }, (_, i) => 500 + 10 * i)).slice(0, 3).sort((a, b) => a - b)
    const m = int(rng, 5, 30)
    const x = (m * (T1 - T3)) / (T3 - T2)
    if (!Number.isInteger(x) || x > 200) continue
    return {
      text: `Dintr-un aliaj cu titlul de ${titleTxt(T1)} se iau ${m} g. Câte grame trebuie luate dintr-un alt aliaj, cu titlul de ${titleTxt(T2)}, pentru a se obține prin topire un nou aliaj cu titlul de ${titleTxt(T3)}?`,
      solution: lines(
        'Notăm cu $x$ masa (în grame) luată din al doilea aliaj. Metalul prețios din noul aliaj vine din cele două aliaje:',
        show(`${title(T1)} \\cdot ${m} + ${title(T2)} \\cdot x = ${title(T3)} \\cdot (${m} + x)`),
        show(`${num((m * T1) / 1000)} + ${num(T2 / 1000)}x = ${num((m * T3) / 1000)} + ${num(T3 / 1000)}x \\Rightarrow ${num((T3 - T2) / 1000)}x = ${num((m * (T1 - T3)) / 1000)} \\Rightarrow x = ${x}`),
        `Trebuie luate $${x}$ g din al doilea aliaj.`,
      ),
      verify: () => near((m * T1 + x * T2) / (m + x), T3),
    }
  }
}

/** An alloy melted with two alloys of equal masses: the mass of the new alloy (p. 66, ex. 25). */
export function alloyEqualMasses(rng: Rng): Made {
  for (;;) {
    const [T, T2, T3, T4] = shuffle(rng, Array.from({ length: 36 }, (_, i) => 600 + 10 * i)).slice(0, 4)
    const m = int(rng, 10, 60)
    const c = 2 * T4 - T2 - T3
    if (c === 0) continue
    const x = (m * (T - T4)) / c
    if (!Number.isInteger(x) || x <= 0 || x > 200) continue
    return {
      text: `Un aliaj cu masa de ${m} g și titlul de ${titleTxt(T)} se topește cu alte două aliaje de mase egale, unul cu titlul de ${titleTxt(T2)} și altul cu titlul de ${titleTxt(T3)}. Se obține un nou aliaj cu titlul de ${titleTxt(T4)}. Care este masa aliajului obținut?`,
      solution: lines(
        'Notăm cu $x$ masa (în grame) a fiecăruia dintre cele două aliaje. Metalul prețios se adună:',
        show(`${title(T)} \\cdot ${m} + ${title(T2)}x + ${title(T3)}x = ${title(T4)}(${m} + 2x)`),
        show(`${num((m * T) / 1000)} + ${num((T2 + T3) / 1000)}x = ${num((m * T4) / 1000)} + ${num((2 * T4) / 1000)}x \\Rightarrow ${num(Math.abs(c) / 1000)}x = ${num(Math.abs(m * (T - T4)) / 1000)} \\Rightarrow x = ${x}`),
        `Masa aliajului obținut este $${m} + 2 \\cdot ${x} = ${m + 2 * x}$ g.`,
      ),
      verify: () => near((m * T + x * (T2 + T3)) / (m + 2 * x), T4),
    }
  }
}

const CONC: [number, number][] = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10], [3, 20], [1, 20], [1, 8], [3, 8]]

/** Water added to a solution to lower its concentration (p. 66, ex. 26). */
export function dilution(rng: Rng): Made {
  for (;;) {
    const m = int(rng, 10, 200)
    const [a, b] = pick(rng, CONC)
    const [c, d] = pick(rng, CONC)
    if (c * b >= a * d) continue
    const s = (m * a) / b
    const M = (m * a * d) / (b * c)
    if (!Number.isInteger(round(s * 100)) || !Number.isInteger(round(M * 100))) continue
    return {
      text: `O soluție de sare (dizolvată în apă) cântărește ${m} g, iar concentrația ei este de $\\frac{${a}}{${b}}$. Câtă apă trebuie să adăugăm pentru a obține o soluție de concentrație $\\frac{${c}}{${d}}$?`,
      solution: lines(
        'Sarea din soluție:',
        show(`\\frac{${a}}{${b}} \\cdot ${m} = ${num(s)}\\text{ g}`),
        'Cantitatea de sare nu se schimbă când adăugăm apă. Noua soluție are masa $M$:',
        show(`\\frac{${num(s)}}{M} = \\frac{${c}}{${d}} \\Rightarrow M = ${num(s)} \\cdot \\frac{${d}}{${c}} = ${num(M)}\\text{ g}`),
        `Trebuie adăugate $${num(M)} - ${m} = ${num(M - m)}$ g de apă.`,
      ),
      verify: () => near(s / M, c / d) && M > m,
    }
  }
}

/** Two solutions mixed: the concentration of the mixture (p. 67, ex. 27). */
export function mixSolutions(rng: Rng): Made {
  const [a, b] = pick(rng, CONC)
  let [c, d] = pick(rng, CONC)
  while (c * b === a * d) [c, d] = pick(rng, CONC)
  const V1 = int(rng, 2, 20)
  const V2 = int(rng, 2, 20)
  const top = a * V1 * d + c * V2 * b
  const bottom = b * d
  return {
    text: `În două vase se află soluții de oțet cu apă. Concentrația soluției din primul vas este $\\frac{${a}}{${b}}$, iar a celei din al doilea vas este $\\frac{${c}}{${d}}$. Se amestecă ${de(V1)} litri de soluție din primul vas cu ${de(V2)} litri de soluție din al doilea vas. Care este concentrația soluției obținute?`,
    solution: lines(
      'Oțetul din fiecare cantitate de soluție:',
      show(`\\frac{${a}}{${b}} \\cdot ${V1} = ${frac(a * V1, b)}, \\quad \\frac{${c}}{${d}} \\cdot ${V2} = ${frac(c * V2, d)}`),
      `În total, $${frac(a * V1, b)} + ${frac(c * V2, d)} = ${frac(top, bottom)}$ litri de oțet în $${V1} + ${V2} = ${V1 + V2}$ litri de soluție:`,
      show(`${frac(top, bottom)} : ${V1 + V2} = ${frac(top, bottom * (V1 + V2))}`),
    ),
    verify: () => near(top / bottom / (V1 + V2), ((a / b) * V1 + (c / d) * V2) / (V1 + V2)),
  }
}

/** A ratio of the letters given, another one asked; or the other way round (p. 67, ex. 28, 29, 32). */
export function ratioGivenExpr(rng: Rng): Made {
  if (rng() < 0.6) {
    for (;;) {
      const [u, v] = coprime(rng, 9)
      const [p, q] = [int(rng, 1, 7), int(rng, 1, 7)]
      if (p === q) continue
      const [rn, rd] = reduce(p * u, q * v)
      const [al, be, ga, dl] = [int(rng, 1, 9), int(rng, 1, 9), int(rng, 1, 9), int(rng, 1, 9)]
      const top = al * u + be * v
      const bot = ga * u - dl * v
      if (bot <= 0) continue
      const r = ratioTex(rng, rn, rd)
      return {
        text: `Știind că $\\frac{${cf(p)}a}{${cf(q)}b} = ${r.tex}$, calculați $\\frac{${poly([[al, 'a'], [be, 'b']])}}{${poly([[ga, 'a'], [-dl, 'b']])}}$.`,
        solution: lines(
          r.back ? `$${r.back}$, deci:` : '',
          show(`\\frac{${cf(p)}a}{${cf(q)}b} = ${frac(rn, rd)} \\Rightarrow \\frac{a}{b} = ${frac(rn, rd)} \\cdot \\frac{${q}}{${p}} = ${frac(u, v)}`),
          `Notăm $a = ${cf(u)}k$ și $b = ${cf(v)}k$, cu $k \\ne 0$:`,
          show(`\\frac{${times(al)}${u}k + ${times(be)}${v}k}{${times(ga)}${u}k - ${times(dl)}${v}k} = \\frac{${top}k}{${bot}k} = ${frac(top, bot)}`),
        ),
        verify: () => near((rn / rd) * (q / p), u / v) && near((al * u + be * v) / (ga * u - dl * v), top / bot),
      }
    }
  }
  for (;;) {
    const [A, B] = coprime(rng, 9)
    const [m, n, u, v] = [int(rng, 1, 7), int(rng, 1, 7), int(rng, 1, 7), int(rng, 1, 7)]
    const den = u * A - v * B
    if (den <= 0 || (m * A + n * B) % den !== 0) continue
    const s = (m * A + n * B) / den
    if (s < 2 || s * u - m <= 0) continue
    const sq = Math.round(Math.sqrt(s))
    const sTex = sq * sq === s && sq > 1 && rng() < 0.5 ? `${sq}^2` : String(s)
    return {
      text: `Știind că $\\frac{${poly([[m, 'a'], [n, 'b']])}}{${poly([[u, 'a'], [-v, 'b']])}} = ${sTex}$, calculați $\\frac{a}{b}$.`,
      solution: lines(
        'Produsul extremilor este egal cu produsul mezilor:',
        show(`${poly([[m, 'a'], [n, 'b']])} = ${s}(${poly([[u, 'a'], [-v, 'b']])}) \\Rightarrow ${poly([[m, 'a'], [n, 'b']])} = ${poly([[s * u, 'a'], [-s * v, 'b']])}`),
        show(`${poly([[s * v + n, 'b']])} = ${poly([[s * u - m, 'a']])} \\Rightarrow \\frac{a}{b} = \\frac{${s * v + n}}{${s * u - m}} = ${frac(A, B)}`),
      ),
      verify: () => reduce(s * v + n, s * u - m).join() === reduce(A, B).join(),
    }
  }
}

/** a = 1 + 2 + … + n, b = m + 2m + … + mn: two ratios (p. 67, ex. 33). */
export function gaussRatio(rng: Rng): Made {
  const n = int(rng, 20, 2030)
  const m = int(rng, 2, 5)
  return {
    text: `Se consideră numerele $a = 1 + 2 + 3 + \\ldots + ${n}$ și $b = ${m} + ${2 * m} + ${3 * m} + \\ldots + ${m * n}$. Calculați: a) raportul dintre $a$ și $b$; b) raportul dintre suma și diferența numerelor $b$ și $a$.`,
    solution: lines(
      `Dăm factor comun pe $${m}$ în $b$:`,
      show(`b = ${m} \\cdot (1 + 2 + 3 + \\ldots + ${n}) = ${m}a`),
      `a) $\\frac{a}{b} = \\frac{a}{${m}a} = \\frac{1}{${m}}$`,
      `b) $\\frac{b + a}{b - a} = \\frac{${m}a + a}{${m}a - a} = \\frac{${m + 1}a}{${cf(m - 1)}a} = ${frac(m + 1, m - 1)}$`,
    ),
    verify: () => {
      const a = (n * (n + 1)) / 2
      return near((m * a + a) / (m * a - a), (m + 1) / (m - 1))
    },
  }
}

// ================= 3.2 Procente (pp. 68–72) =================

const PCTS = [2, 4, 5, 8, 10, 12, 15, 20, 24, 25, 30, 35, 40, 45, 48, 50, 55, 60, 64, 65, 70, 75, 80, 85, 90, 95, 96, 120, 125, 150]

/** Percents as irreducible fractions (p. 69, ex. 1). */
export function percentToFraction(rng: Rng): Made {
  const ps = shuffle(rng, [...PCTS]).slice(0, 5)
  return {
    text: `Exprimați sub formă de fracții ordinare ireductibile următoarele procente: ${ps.map((p, i) => `${L[i]}) $${p}\\%$`).join('; ')}.`,
    solution: lines('$p\\% = \\frac{p}{100}$, apoi simplificăm:', ...ps.map((p, i) => `${L[i]}) $${p}\\% = ${eqFrac(p, 100)}$`)),
    verify: () => ps.every((p) => near(reduce(p, 100)[0] / reduce(p, 100)[1], p / 100)),
  }
}

/** p% of a number, four times, one with a decimal percent (p. 69, ex. 2, 4). */
export function percentOfList(rng: Rng): Made {
  const items: { p: number; N: number }[] = []
  for (const p of shuffle(rng, [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 75, 80, 90]).slice(0, 3)) {
    const unit = 100 / gcd(p, 100)
    items.push({ p, N: unit * int(rng, 1, Math.floor(4000 / unit)) })
  }
  items.push({ p: pick(rng, [0.2, 0.25, 0.4, 0.5, 1.2, 1.5, 2.5]), N: 4 * int(rng, 5, 250) })
  const its = shuffle(rng, items)
  return {
    text: `Calculați: ${its.map((it, i) => `${L[i]}) $${num(it.p)}\\%$ din $${it.N}$`).join('; ')}.`,
    solution: lines(
      '$p\\%$ dintr-un număr înseamnă $\\frac{p}{100}$ din acel număr:',
      ...its.map((it, i) => `${L[i]}) $\\frac{${num(it.p)}}{100} \\cdot ${it.N} = ${num((it.p * it.N) / 100)}$`),
    ),
    verify: () => its.every((it) => near(((it.p * it.N) / 100) * 100, it.p * it.N)),
  }
}

/** A number from a percent of it, three times (p. 69, ex. 6; p. 70, ex. 7). */
export function percentFindWhole(rng: Rng): Made {
  const ps = shuffle(rng, [5, 10, 12, 15, 18, 20, 23, 25, 30, 40, 45, 60, 75, 80, 120, 150]).slice(0, 3)
  const items = ps.map((p) => {
    const unit = 100 / gcd(p, 100)
    const x = unit * int(rng, 1, Math.max(2, Math.floor(3000 / unit)))
    return { p, x, v: (p * x) / 100 }
  })
  return {
    text: `Aflați un număr $x$, știind că: ${items.map((it, i) => `${L[i]}) $${it.p}\\%$ din el este $${it.v}$`).join('; ')}.`,
    solution: lines(...items.map((it, i) => `${L[i]}) $\\frac{${it.p}}{100} \\cdot x = ${it.v} \\Rightarrow x = ${it.v} \\cdot \\frac{100}{${it.p}} = ${it.x}$`)),
    verify: () => items.every((it) => it.v * 100 === it.p * it.x),
  }
}

const PEOPLE: { text: (N: number, p: number) => string; part: string; rest: string }[] = [
  { text: (N, p) => `O societate comercială are ${de(N)} muncitori. Dintre aceștia, ${p}% sunt femei.`, part: 'Câte femei sunt în acea societate comercială?', rest: 'Câți bărbați sunt?' },
  { text: (N, p) => `O școală are ${de(N)} elevi. Dintre aceștia, ${p}% sunt fete.`, part: 'Câte fete sunt în școală?', rest: 'Câți băieți sunt?' },
  { text: (N, p) => `Într-o livadă sunt ${de(N)} pomi, iar ${p}% dintre ei sunt meri.`, part: 'Câți meri sunt în livadă?', rest: 'Câți pomi nu sunt meri?' },
  { text: (N, p) => `O bibliotecă are ${de(N)} cărți, iar ${p}% dintre ele sunt romane.`, part: 'Câte romane sunt în bibliotecă?', rest: 'Câte cărți nu sunt romane?' },
]

/** p% of a group of people or things, and the rest (p. 69, ex. 5). */
export function percentPeople(rng: Rng): Made {
  const ctx = pick(rng, PEOPLE)
  const p = pick(rng, [5, 10, 15, 20, 25, 30, 35, 40, 45, 55, 60, 65, 70, 75])
  const unit = 100 / gcd(p, 100)
  const N = unit * int(rng, Math.ceil(100 / unit), Math.floor(5000 / unit))
  const v = (p * N) / 100
  return {
    text: `${ctx.text(N, p)} a) ${ctx.part} b) ${ctx.rest}`,
    solution: lines(`a) $${p}\\% \\text{ din } ${N} = \\frac{${p}}{100} \\cdot ${N} = ${v}$`, `b) $${N} - ${v} = ${N - v}$`),
    verify: () => v * 100 === p * N,
  }
}

/** A number from what is left after taking p% away, or after adding p% (p. 70, ex. 8). */
export function percentAfterChange(rng: Rng): Made {
  const p = pick(rng, [4, 8, 10, 12, 15, 16, 20, 25, 30, 35, 40, 45, 60])
  const down = rng() < 0.6
  const f = down ? 100 - p : 100 + p
  const unit = 100 / gcd(f, 100)
  const x = unit * int(rng, Math.ceil(20 / unit), Math.floor(4000 / unit))
  const v = (x * f) / 100
  return {
    text: down
      ? `După ce se scade ${p}% dintr-un număr, se obține ${v}. Aflați numărul.`
      : `După ce se adaugă la un număr ${p}% din el, se obține ${v}. Aflați numărul.`,
    solution: show(`x ${down ? '-' : '+'} \\frac{${p}}{100}x = ${v} \\Rightarrow \\frac{${f}}{100}x = ${v} \\Rightarrow x = ${v} \\cdot \\frac{100}{${f}} = ${x}`),
    verify: () => v * 100 === x * f,
  }
}

/** The whole from a part given as a percent of it, in a story (p. 70, ex. 9, 10). */
export function percentPartStory(rng: Rng): Made {
  const p = pick(rng, [4, 5, 8, 10, 12, 15, 16, 19, 20, 24, 25, 30, 40, 45, 60, 75])
  const unit = 100 / gcd(p, 100)
  const T = unit * int(rng, Math.max(1, Math.ceil(20 / unit)), Math.max(2, Math.floor(800 / unit)))
  const part = (p * T) / 100
  const kind = int(rng, 0, 2)
  const text = [
    `După ce un călător a străbătut ${part} km, el a observat că a mers ${p}% din întregul drum. Câți kilometri are tot drumul?`,
    `Într-un aliaj se află ${part} kg de cositor. Știind că masa cositorului este ${p}% din masa aliajului, aflați masa aliajului.`,
    `${pick(rng, NAMES)} a citit ${de(part)} pagini dintr-o carte, adică ${p}% din numărul paginilor cărții. Câte pagini are cartea?`,
  ][kind]
  return {
    text,
    solution: lines(
      'Notăm întregul cu $x$:',
      show(`\\frac{${p}}{100} \\cdot x = ${part} \\Rightarrow x = ${part} \\cdot \\frac{100}{${p}} = ${T}`),
    ),
    verify: () => part * 100 === p * T,
  }
}

/** The salary before a bonus of p% (p. 70, ex. 11). */
export function percentBonus(rng: Rng): Made {
  const p = pick(rng, [5, 8, 10, 12, 15, 20, 25])
  const unit = 100 / gcd(100 + p, 100)
  const S = unit * int(rng, Math.ceil(2000 / unit), Math.floor(6000 / unit))
  const T = (S * (100 + p)) / 100
  return {
    text: `După ce a fost premiat cu ${p}% din salariul lunar, un muncitor a primit la sfârșitul lunii ${de(T)} lei. Aflați salariul lunar al muncitorului.`,
    solution: lines(
      'Notăm salariul cu $x$:',
      show(`x + \\frac{${p}}{100}x = ${T} \\Rightarrow \\frac{${100 + p}}{100}x = ${T} \\Rightarrow x = ${T} \\cdot \\frac{100}{${100 + p}} = ${S}`),
      `Salariul lunar este de ${de(S)} lei.`,
    ),
    verify: () => T * 100 === S * (100 + p),
  }
}

/** What percent a number is of another, three times, one with decimals (p. 70, ex. 12–15). */
export function percentWhatPercent(rng: Rng): Made {
  const items = shuffle(rng, [2, 4, 5, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75, 80, 120, 125, 150, 200, 250]).slice(0, 2).map((p) => {
    const unit = 100 / gcd(p, 100)
    const b = unit * int(rng, Math.max(1, Math.ceil(10 / unit)), Math.max(2, Math.floor(1000 / unit)))
    return { a: String((p * b) / 100), b: String(b), p, line: `\\frac{${(p * b) / 100}}{${b}} \\cdot 100\\% = ${p}\\%` }
  })
  const pd = pick(rng, [10, 20, 25, 40, 50, 75, 125, 150])
  const b10 = (100 / gcd(pd, 100)) * int(rng, 1, 12)
  const a10 = (pd * b10) / 100
  items.push({ a: num(a10 / 10), b: num(b10 / 10), p: pd, line: `\\frac{${num(a10 / 10)}}{${num(b10 / 10)}} \\cdot 100\\% = \\frac{${a10}}{${b10}} \\cdot 100\\% = ${pd}\\%` })
  const its = shuffle(rng, items)
  return {
    text: `Cât la sută reprezintă: ${its.map((it, i) => `${L[i]}) $${it.a}$ din $${it.b}$`).join('; ')}?`,
    solution: lines('Raportul celor două numere, înmulțit cu $100\\%$:', ...its.map((it, i) => `${L[i]}) $${it.line}$`)),
    verify: () => a10 * 100 === pd * b10,
  }
}

/** The VAT: its percent from two prices, or the prices with a given VAT (p. 70, ex. 16, 22). */
export function percentVAT(rng: Rng): Made {
  const r = pick(rng, [5, 9, 19, 20, 21])
  if (rng() < 0.5) {
    const P = int(rng, 2, 60) * (rng() < 0.5 ? 1 : 10) / (rng() < 0.3 ? 10 : 1)
    const Q = round((P * (100 + r)) / 100)
    const item = pick(rng, ['banane', 'mere', 'portocale', 'roșii', 'brânză', 'cireșe'])
    const lei = (x: number) => (Number.isInteger(x) ? `${de(x)} lei` : `${txt(x)} lei`)
    return {
      text: `Un kilogram de ${item} fără T.V.A. costă ${lei(P)}, iar cu T.V.A. costă ${lei(Q)}. Cât la sută reprezintă T.V.A.-ul din prețul fără T.V.A.?`,
      solution: lines(
        `T.V.A.-ul este $${num(Q)} - ${num(P)} = ${num(Q - P)}$ lei.`,
        show(`\\frac{${num(Q - P)}}{${num(P)}} \\cdot 100\\% = ${r}\\%`),
      ),
      verify: () => near(((Q - P) / P) * 100, r),
    }
  }
  const ps = shuffle(rng, [40, 50, 80, 120, 150, 200, 250, 300, 450, 550, 800, 1200, 4500, 54000]).slice(0, 3)
  return {
    text: `T.V.A.-ul este ${r}% din prețul fără T.V.A. Calculați T.V.A.-ul și prețul cu T.V.A. pentru produsele care costă, fără T.V.A.: ${ps.map((P, i) => `${L[i]}) ${de(P)} lei`).join('; ')}.`,
    solution: lines(...ps.map((P, i) => `${L[i]}) T.V.A.: $\\frac{${r}}{100} \\cdot ${P} = ${num((r * P) / 100)}$ lei; prețul cu T.V.A.: $${P} + ${num((r * P) / 100)} = ${num((P * (100 + r)) / 100)}$ lei.`)),
    verify: () => ps.every((P) => near((r * P) / 100 + P, (P * (100 + r)) / 100)),
  }
}

/** The monthly spending of a family, by percents (p. 70, ex. 21). */
export function percentBudget(rng: Rng): Made {
  for (;;) {
    const ps = Array.from({ length: 5 }, () => int(rng, 3, 30))
    const last = 100 - sum(ps)
    if (last < 3) continue
    const all = [...ps, last]
    const I = 100 * int(rng, 30, 120)
    const names = ['chiria', 'transportul', 'hrana', 'îmbrăcămintea', 'energia electrică', 'diverse cheltuieli']
    const vs = all.map((p) => (p * I) / 100)
    return {
      text: `Venitul lunar net al unei familii este ${de(I)} lei, iar cheltuielile lunare sunt: ${all.map((p, i) => `${p}% ${names[i]}`).join(', ')}. Calculați suma cheltuită pentru fiecare.`,
      solution: lines(
        ...all.map((p, i) => `${names[i][0].toUpperCase()}${names[i].slice(1)}: $\\frac{${p}}{100} \\cdot ${I} = ${vs[i]}$ lei.`),
        `Verificare: $${vs.join(' + ')} = ${sum(vs)}$ lei.`,
      ),
      verify: () => sum(vs) === I && sum(all) === 100,
    }
  }
}

/** The whole from the number who took part, a percent of it (p. 70, ex. 20). */
export function percentParticipants(rng: Rng): Made {
  const p = pick(rng, [5, 10, 15, 20, 25, 40, 45, 60, 75, 80, 85, 90])
  const unit = 100 / gcd(p, 100)
  const T = unit * int(rng, Math.ceil(100 / unit), Math.floor(3000 / unit))
  const n = (p * T) / 100
  const text = pick(rng, [
    `${p}% din elevii unei școli participă la o manifestare sportivă. Câți elevi are școala, dacă la manifestare au participat ${de(n)} elevi?`,
    `${p}% dintre locuitorii unui sat au venit la serbarea satului. Câți locuitori are satul, dacă la serbare au venit ${de(n)} oameni?`,
    `La o excursie au mers ${de(n)} elevi, adică ${p}% din elevii unei școli. Câți elevi are școala?`,
  ])
  return {
    text,
    solution: show(`\\frac{${p}}{100} \\cdot x = ${n} \\Rightarrow x = ${n} \\cdot \\frac{100}{${p}} = ${T}`),
    verify: () => n * 100 === p * T,
  }
}

/** p% of a number with a decimal result, four times (p. 70, ex. 18). */
export function percentDecimals(rng: Rng): Made {
  const items = shuffle(rng, [15, 40, 145, 2.1, 12.5, 7, 35, 0.5, 125, 3.5, 6, 18]).slice(0, 4).map((p) => ({ p, N: int(rng, 11, 999) }))
  return {
    text: `Completați: ${items.map((it, i) => `${L[i]}) $${num(it.p)}\\%$ din $${it.N}$ este egal cu $\\ldots$`).join('; ')}.`,
    solution: lines(...items.map((it, i) => `${L[i]}) $\\frac{${num(it.p)}}{100} \\cdot ${it.N} = ${num((it.p * it.N) / 100)}$`)),
    verify: () => items.every((it) => near(((it.p * it.N) / 100) / it.N, it.p / 100)),
  }
}

/** A price after a discount, after a raise, after both (p. 71, ex. 23; test 1, IV.1). */
export function percentPriceChanges(rng: Rng): Made {
  const [thing, short] = pick(rng, [['O bicicletă', 'bicicleta'], ['O trotinetă', 'trotineta'], ['Un televizor', 'televizorul'], ['Un laptop', 'laptopul'], ['O tabletă', 'tableta']])
  const P = 20 * int(rng, 10, 100)
  const p = pick(rng, [5, 10, 15, 20, 25, 30])
  const q = pick(rng, [5, 10, 15, 20, 25])
  const r = pick(rng, [10, 20, 25, 30])
  const a = (P * (100 - p)) / 100
  const b = (P * (100 + q)) / 100
  const c = (b * (100 - r)) / 100
  return {
    text: `${thing} costă ${de(P)} lei. a) Cât va costa ${short} după o reducere de ${p}%? b) Cât va costa ${short} după o scumpire cu ${q}%? c) Cât va costa ${short} dacă, după o scumpire cu ${q}%, se aplică o reducere de ${r}%?`,
    solution: lines(
      `a) $${P} - \\frac{${p}}{100} \\cdot ${P} = ${P} - ${num((P * p) / 100)} = ${num(a)}$ lei`,
      `b) $${P} + \\frac{${q}}{100} \\cdot ${P} = ${P} + ${num((P * q) / 100)} = ${num(b)}$ lei`,
      `c) După scumpire costă $${num(b)}$ lei, iar reducerea se calculează din noul preț: $${num(b)} - \\frac{${r}}{100} \\cdot ${num(b)} = ${num(b)} - ${num((b * r) / 100)} = ${num(c)}$ lei.`,
    ),
    verify: () => near(c, (P * (100 + q) * (100 - r)) / 10000),
  }
}

/** The deposit that grows to a given sum after a year (p. 71, ex. 24). */
export function percentDeposit(rng: Rng): Made {
  const r = pick(rng, [3, 4, 5, 6, 7, 8, 10, 12])
  const unit = 100 / gcd(100 + r, 100)
  const D = unit * int(rng, Math.ceil(500 / unit), Math.floor(20000 / unit))
  const S = (D * (100 + r)) / 100
  return {
    text: `O bancă acordă o dobândă anuală de ${r}%. Ce sumă trebuie depusă la bancă, astfel încât după un an suma să fie de ${de(S)} lei?`,
    solution: lines(
      'Notăm cu $x$ suma depusă. După un an, la ea se adaugă dobânda:',
      show(`x + \\frac{${r}}{100}x = ${big(S)} \\Rightarrow \\frac{${100 + r}}{100}x = ${big(S)} \\Rightarrow x = ${big(S)} \\cdot \\frac{100}{${100 + r}} = ${big(D)}`),
      `Trebuie depuși ${de(D)} lei.`,
    ),
    verify: () => S * 100 === D * (100 + r),
  }
}

/** After a raise: the old price, the discount back to it, two raises instead (p. 71, ex. 25). */
export function percentRaiseBack(rng: Rng): Made {
  const p = pick(rng, [10, 20, 25, 30, 40, 50, 60, 100])
  const unit = 100 / gcd(100 + p, 100)
  const P = unit * int(rng, Math.ceil(100 / unit), Math.floor(8000 / unit))
  const S = (P * (100 + p)) / 100
  const [p1, p2] = shuffle(rng, [5, 10, 15, 20, 25, 30]).slice(0, 2)
  const prod = (100 + p1) * (100 + p2)
  return {
    text: `După o scumpire cu ${p}%, un obiect costă ${de(S)} lei. a) Calculați cât a costat obiectul înainte de scumpire. b) Cu cât la sută trebuie ieftinit obiectul pentru a ajunge la prețul inițial? c) Cu cât la sută ar fi crescut prețul inițial dacă, în locul scumpirii cu ${p}%, ar fi fost două scumpiri succesive, cu ${p1}% și cu ${p2}%?`,
    solution: lines(
      `a) $\\frac{${100 + p}}{100}x = ${big(S)} \\Rightarrow x = ${big(S)} \\cdot \\frac{100}{${100 + p}} = ${big(P)}$ lei`,
      `b) Ieftinirea este de $${big(S)} - ${big(P)} = ${big(S - P)}$ lei, adică $\\frac{${big(S - P)}}{${big(S)}} \\cdot 100\\% = ${pct(100 * (S - P), S)}$ din prețul nou.`,
      `c) După prima scumpire prețul este $\\frac{${100 + p1}}{100}$ din cel inițial, iar după a doua, $\\frac{${100 + p2}}{100}$ din acesta:`,
      show(`\\frac{${100 + p1}}{100} \\cdot \\frac{${100 + p2}}{100} = \\frac{${big(prod)}}{10\\,000} = ${num(prod / 10000)}`),
      `Prețul ar fi crescut cu $${num((prod - 10000) / 100)}\\%$.`,
    ),
    verify: () => S * 100 === P * (100 + p) && near(prod / 10000 - 1, ((100 + p1) / 100) * ((100 + p2) / 100) - 1),
  }
}

/** a is p% of b: b as a percent of a, a as a percent of a + b (p. 71, ex. 26). */
export function percentOfEachOther(rng: Rng): Made {
  const p = pick(rng, [4, 5, 10, 20, 25, 30, 40, 50, 60, 75, 80])
  const unit = 100 / gcd(p, 100)
  const B = unit * int(rng, 1, Math.floor(2000 / unit))
  const A = (p * B) / 100
  return {
    text: `Numărul $a$ reprezintă ${p}% din numărul $b$. a) Cât la sută din numărul $a$ reprezintă numărul $b$? b) Cât la sută reprezintă $a$ din $a + b$? c) Aflați $a$, dacă $b = ${B}$.`,
    solution: lines(
      show(`a = \\frac{${p}}{100}b \\Rightarrow b = \\frac{100}{${p}}a`),
      `a) $\\frac{b}{a} \\cdot 100\\% = \\frac{100}{${p}} \\cdot 100\\% = ${pct(10000, p)}$`,
      `b) $\\frac{a}{a + b} = \\frac{\\frac{${p}}{100}b}{\\frac{${100 + p}}{100}b} = ${eqFrac(p, 100 + p)}$, iar $${frac(p, 100 + p)} \\cdot 100\\% = ${pct(100 * p, 100 + p)}$.`,
      `c) $a = \\frac{${p}}{100} \\cdot ${B} = ${A}$`,
    ),
    verify: () => A * 100 === p * B && near((A / (A + B)) * 100, (100 * p) / (100 + p)),
  }
}

/** A raise and a discount by the same percent (p. 71, ex. 27). */
export function percentUpDown(rng: Rng): Made {
  const p = pick(rng, [5, 10, 15, 20, 25, 30, 40, 50])
  const upFirst = rng() < 0.6
  const prod = (100 + p) * (100 - p)
  const unit = 10000 / gcd(prod, 10000)
  const P = unit * int(rng, Math.max(1, Math.ceil(200 / unit)), Math.max(2, Math.floor(20000 / unit)))
  const S = (P * prod) / 10000
  const [first, second] = upFirst ? ['se scumpește', 'se ieftinește'] : ['se ieftinește', 'se scumpește']
  return {
    text: `Un obiect ${first} cu ${p}% și apoi ${second} cu ${p}%, prețul obiectului ajungând la ${de(S)} lei. a) Care a fost prețul inițial al obiectului? b) Cât la sută din prețul inițial reprezintă prețul actual al obiectului?`,
    solution: lines(
      `Fiecare schimbare înmulțește prețul de dinainte cu $\\frac{${100 + p}}{100}$, respectiv cu $\\frac{${100 - p}}{100}$:`,
      `a) $\\frac{${100 + p}}{100} \\cdot \\frac{${100 - p}}{100} \\cdot x = ${big(S)} \\Rightarrow \\frac{${big(prod)}}{10\\,000}x = ${big(S)} \\Rightarrow x = ${big(P)}$ lei`,
      `b) $\\frac{${big(S)}}{${big(P)}} \\cdot 100\\% = ${num(prod / 100)}\\%$ (prețul a scăzut, nu a revenit la cel inițial).`,
    ),
    verify: () => S * 10000 === P * prod,
  }
}

/** Two raises in a row: the first price, the price between, the first as a percent of the last (test 3, IV.2; p. 71, ex. 28). */
export function percentTwoRaises(rng: Rng): Made {
  const [q1, q2] = [pick(rng, [5, 10, 15, 20, 25, 50]), pick(rng, [5, 10, 15, 20, 25, 50])]
  const prod = (100 + q1) * (100 + q2)
  const unit = 10000 / gcd(prod, 10000)
  const P = unit * int(rng, Math.max(1, Math.ceil(100 / unit)), Math.max(2, Math.floor(20000 / unit)))
  const S = (P * prod) / 10000
  const mid = (P * (100 + q1)) / 100
  return {
    text: `După două măriri consecutive de preț, prima de ${q1}% și a doua de ${q2}%, un obiect costă ${de(S)} lei. Calculați: a) prețul inițial al obiectului; b) prețul după prima mărire; c) ce procent din prețul final reprezintă prețul inițial.`,
    solution: lines(
      `a) $\\frac{${100 + q1}}{100} \\cdot \\frac{${100 + q2}}{100} \\cdot x = ${big(S)} \\Rightarrow \\frac{${big(prod)}}{10\\,000}x = ${big(S)} \\Rightarrow x = ${big(P)}$ lei`,
      `b) $\\frac{${100 + q1}}{100} \\cdot ${big(P)} = ${num(mid)}$ lei`,
      `c) $\\frac{${big(P)}}{${big(S)}} \\cdot 100\\% = ${pct(100 * P, S)}$`,
    ),
    verify: () => S * 10000 === P * prod && near((mid * (100 + q2)) / 100, S),
  }
}

// ================= 3.3 Proporții (pp. 72–78) and the tests (pp. 81–86) =================

/** Proportions made from one ratio by amplifying and simplifying (p. 76, ex. 2, 3). */
export function propAmplify(rng: Rng): Made {
  const g = int(rng, 2, 6)
  const [u, v] = coprime(rng, 9)
  const [p, q] = [g * u, g * v]
  const [k1, k2] = shuffle(rng, [2, 3, 4, 5]).slice(0, 2)
  const kd = pick(rng, [0.2, 0.5, 0.6, 1.2, 1.5, 2.5])
  const divs = [2, 3, 4, 5, 6].filter((d) => g % d === 0).slice(0, 2)
  return {
    text: `Fie raportul $\\frac{${p}}{${q}}$. Formați proporții obținute din acest raport: a) amplificând cu ${k1}, cu ${k2} și cu ${txt(kd)}; b) simplificând cu ${divs.join(' și cu ')}.`,
    solution: lines(
      'Amplificând sau simplificând un raport, valoarea lui nu se schimbă, deci raportul nou formează o proporție cu cel dat:',
      `a) $\\frac{${p}}{${q}} = \\frac{${p * k1}}{${q * k1}}$; $\\frac{${p}}{${q}} = \\frac{${p * k2}}{${q * k2}}$; $\\frac{${p}}{${q}} = \\frac{${num(p * kd)}}{${num(q * kd)}}$`,
      `b) ${divs.map((d) => `$\\frac{${p}}{${q}} = \\frac{${p / d}}{${q / d}}$`).join('; ')}`,
    ),
    verify: () => near((p * kd) / (q * kd), p / q) && divs.every((d) => p % d === 0 && q % d === 0),
  }
}

/** Which pairs of ratios make a proportion (p. 76, ex. 4, 5). */
export function propCheck(rng: Rng): Made {
  const make = (yes: boolean, dec: boolean) => {
    const [a, b] = coprime(rng, 9)
    const k = dec ? pick(rng, [0.25, 0.5, 0.75, 1.5, 2.5]) : int(rng, 2, 6)
    let [c, d] = [a * k, b * k]
    if (!yes) c = rng() < 0.5 ? c + 1 : c * 2
    return { a, b, c, d }
  }
  const items = shuffle(rng, [make(true, false), make(true, true), make(false, rng() < 0.5)])
  const is = (it: { a: number; b: number; c: number; d: number }) => near(it.a * it.d, it.b * it.c)
  return {
    text: `Utilizând proprietatea fundamentală a proporțiilor, stabiliți care dintre următoarele perechi de rapoarte pot forma o proporție: ${items.map((it, i) => `${L[i]}) $\\frac{${it.a}}{${it.b}}$ și $\\frac{${num(it.c)}}{${num(it.d)}}$`).join('; ')}.`,
    solution: lines(
      'Două rapoarte formează o proporție dacă produsul extremilor este egal cu produsul mezilor:',
      ...items.map((it, i) => `${L[i]}) $${it.a} \\cdot ${num(it.d)} = ${num(it.a * it.d)}$, $${it.b} \\cdot ${num(it.c)} = ${num(it.b * it.c)}$: ${is(it) ? 'formează o proporție.' : 'nu formează o proporție.'}`),
    ),
    verify: () => items.filter(is).length === 2,
  }
}

/** A proportion from four given numbers, three times (p. 76, ex. 6). */
export function propFromFour(rng: Rng): Made {
  const make = (half: boolean) => {
    for (;;) {
      const x = half ? (2 * int(rng, 1, 6) + 1) / 2 : int(rng, 1, 12)
      const z = int(rng, 1, 12)
      const m = int(rng, 2, 6)
      const [y, w] = [z * m, x * m]
      if (new Set([x, y, z, w]).size < 4) continue
      return { x, y, z, w, shown: shuffle(rng, [x, y, z, w]) }
    }
  }
  const items = [make(false), make(false), make(true)]
  return {
    text: `Formați câte o proporție cu numerele: ${items.map((it, i) => `${L[i]}) ${it.shown.map((n) => `$${num(n)}$`).join(', ')}`).join('; ')}.`,
    solution: lines(
      'Căutăm două produse egale: cele două numere ale unui produs devin extremii, iar celelalte două, mezii.',
      ...items.map((it, i) => `${L[i]}) $${num(it.x)} \\cdot ${num(it.y)} = ${num(it.z)} \\cdot ${num(it.w)} = ${num(it.x * it.y)}$, deci $\\frac{${num(it.x)}}{${num(it.z)}} = \\frac{${num(it.w)}}{${num(it.y)}}$`),
    ),
    verify: () => items.every((it) => near(it.x * it.y, it.z * it.w)),
  }
}

/** The ratio of two numbers and one of them: the other one (p. 76, ex. 8). */
export function ratioLargest(rng: Rng): Made {
  const [p, q] = coprime(rng, 9, true)
  const t = int(rng, 2, 15)
  const big1 = rng() < 0.5
  const known = big1 ? q * t : p * t
  const other = big1 ? p * t : q * t
  return {
    text: `Raportul a două numere este $\\frac{${p}}{${q}}$. Cel mai ${big1 ? 'mare' : 'mic'} dintre numere este ${known}. Calculați celălalt număr.`,
    solution: big1
      ? lines('Raportul este subunitar, deci numărul cel mic este la numărător:', show(`\\frac{x}{${known}} = \\frac{${p}}{${q}} \\Rightarrow x = \\frac{${known} \\cdot ${p}}{${q}} = ${other}`))
      : lines('Raportul este subunitar, deci numărul cel mare este la numitor:', show(`\\frac{${known}}{x} = \\frac{${p}}{${q}} \\Rightarrow x = \\frac{${known} \\cdot ${q}}{${p}} = ${other}`)),
    verify: () => (big1 ? other * q === known * p : known * q === other * p),
  }
}

/** Two numbers from their ratio and their sum or difference (p. 76, ex. 9, 10; p. 77, ex. 13). */
export function ratioDiffSum(rng: Rng): Made {
  const [p, q] = coprime(rng, 9, true)
  const t = int(rng, 2, 20)
  const isSum = rng() < 0.5
  const val = isSum ? (p + q) * t : (q - p) * t
  const r = ratioTex(rng, p, q)
  return {
    text: `Raportul a două numere este $${r.tex}$, iar ${isSum ? 'suma' : 'diferența'} lor este ${val}. Calculați numerele.`,
    solution: lines(
      r.back ? `$${r.back}$.` : '',
      `Numerele sunt $${cf(p)}k$ și $${q}k$, pentru un număr $k$:`,
      show(`${q}k ${isSum ? '+' : '-'} ${cf(p)}k = ${val} \\Rightarrow ${cf(isSum ? p + q : q - p)}k = ${val} \\Rightarrow k = ${t}`),
      `Numerele sunt $${p * t}$ și $${q * t}$.`,
    ),
    verify: () => (isSum ? p * t + q * t : q * t - p * t) === val,
  }
}

/** The unknown term of four proportions, in every place (p. 76, ex. 11, 12). */
export function propUnknown(rng: Rng): Made {
  const make = (pos: number, dec: boolean) => {
    const [a, b] = coprime(rng, 9)
    const s = dec ? int(rng, 1, 9) / 10 : int(rng, 1, 5)
    let t = int(rng, 2, 8)
    while (t === s) t = int(rng, 2, 8)
    const ns = [a * s, b * s, a * t, b * t]
    const x = ns[pos]
    const shown = ns.map((n, i) => (i === pos ? 'x' : num(n)))
    const [i1, i2] = pos === 0 || pos === 3 ? [1, 2] : [0, 3]
    const other = ns[3 - pos]
    return {
      tex: `\\frac{${shown[0]}}{${shown[1]}} = \\frac{${shown[2]}}{${shown[3]}}`,
      line: `x = \\frac{${num(ns[i1])} \\cdot ${num(ns[i2])}}{${num(other)}} = ${num(x)}`,
      x, ns,
    }
  }
  const pos = shuffle(rng, [0, 1, 2, 3])
  const items = pos.map((p, i) => make(p, i === 3))
  return {
    text: `Aflați termenul necunoscut din următoarele proporții: ${items.map((it, i) => `${L[i]}) $${it.tex}$`).join('; ')}.`,
    solution: lines(
      'Un extrem este egal cu produsul mezilor împărțit la celălalt extrem; un mez este egal cu produsul extremilor împărțit la celălalt mez.',
      ...items.map((it, i) => `${L[i]}) $${it.line}$`),
    ),
    verify: () => items.every((it) => near(it.ns[0] * it.ns[3], it.ns[1] * it.ns[2])),
  }
}

/** Derived proportions with the same terms, and by amplifying or simplifying (p. 77, ex. 14; self-test, IV). */
export function propDerived(rng: Rng): Made {
  const [a, b] = coprime(rng, 9)
  const m = pick(rng, [4, 6, 8, 9, 10, 12])
  const [c, d] = [a * m, b * m]
  const k = int(rng, 2, 6)
  // a divisor smaller than m, so that the simplified ratio is not the first one again
  const s = pick(rng, [2, 3, 4, 5, 6].filter((x) => m % x === 0 && x < m))
  return {
    text: `Se consideră proporția $\\frac{${a}}{${b}} = \\frac{${c}}{${d}}$. Scrieți proporții derivate: a) amplificând primul raport cu ${k}; b) simplificând al doilea raport cu ${s}; c) schimbând mezii între ei; d) schimbând extremii între ei; e) inversând rapoartele.`,
    solution: lines(
      `a) $\\frac{${a * k}}{${b * k}} = \\frac{${c}}{${d}}$`,
      `b) $\\frac{${a}}{${b}} = \\frac{${c / s}}{${d / s}}$`,
      `c) $\\frac{${a}}{${c}} = \\frac{${b}}{${d}}$`,
      `d) $\\frac{${d}}{${b}} = \\frac{${c}}{${a}}$`,
      `e) $\\frac{${b}}{${a}} = \\frac{${d}}{${c}}$`,
      'Fiecare este o proporție: produsul extremilor rămâne egal cu produsul mezilor.',
    ),
    verify: () => a * d === b * c && c % s === 0 && d % s === 0,
  }
}

/** x/y given: four ratios of expressions in x and y (p. 77, ex. 15; test 1, III; test 2, II.1). */
export function propXYGiven(rng: Rng): Made {
  const [p, q] = coprime(rng, 9, true)
  const [al, be, ga, dl, ep] = [int(rng, 2, 5), int(rng, 2, 5), int(rng, 2, 5), int(rng, 2, 5), int(rng, 2, 5)]
  return {
    text: `Se știe că $\\frac{x}{y} = \\frac{${p}}{${q}}$. Calculați: a) $\\frac{${al}x}{${be}y}$; b) $\\frac{x + y}{y}$; c) $\\frac{x}{y - x}$; d) $\\frac{${ga}x + ${dl}y}{${ep}y}$.`,
    solution: lines(
      `Notăm $x = ${cf(p)}k$ și $y = ${q}k$, cu $k \\ne 0$:`,
      `a) $\\frac{${al} \\cdot ${p}k}{${be} \\cdot ${q}k} = ${eqFrac(al * p, be * q)}$`,
      `b) $\\frac{${cf(p)}k + ${q}k}{${q}k} = ${eqFrac(p + q, q)}$`,
      `c) $\\frac{${cf(p)}k}{${q}k - ${cf(p)}k} = ${eqFrac(p, q - p)}$`,
      `d) $\\frac{${ga} \\cdot ${p}k + ${dl} \\cdot ${q}k}{${ep} \\cdot ${q}k} = ${eqFrac(ga * p + dl * q, ep * q)}$`,
    ),
    verify: () => near((ga * p + dl * q) / (ep * q), (ga * (p / q) + dl) / ep),
  }
}

/** Two numbers from their ratio and a linear relation (p. 77, ex. 19; test 2, II.4). */
export function propSystem(rng: Rng): Made {
  const [q, p] = coprime(rng, 9, true)
  const t = int(rng, 2, 15)
  const d = (p - q) * t
  let r: [number, number]
  let m = 0
  let t2 = 0
  for (;;) {
    r = coprime(rng, 9)
    m = int(rng, 2, 4)
    t2 = int(rng, 1, 10)
    if (m * r[0] - r[1] > 0) break
  }
  const [p2, q2] = r
  const e = (m * p2 - q2) * t2
  return {
    text: `Aflați două numere $x$ și $y$, știind că: a) $x - y = ${d}$ și $\\frac{x}{y} = \\frac{${p}}{${q}}$; b) $${m}x - y = ${e}$ și $\\frac{x}{y} = \\frac{${p2}}{${q2}}$.`,
    solution: lines(
      `a) $x = ${p}k$, $y = ${cf(q)}k$: $${p}k - ${cf(q)}k = ${d}${p - q === 1 ? '' : ` \\Rightarrow ${cf(p - q)}k = ${d}`} \\Rightarrow k = ${t}$, deci $x = ${p * t}$ și $y = ${q * t}$.`,
      `b) $x = ${cf(p2)}k$, $y = ${cf(q2)}k$: $${m * p2}k - ${cf(q2)}k = ${e}${m * p2 - q2 === 1 ? '' : ` \\Rightarrow ${cf(m * p2 - q2)}k = ${e}`} \\Rightarrow k = ${t2}$, deci $x = ${p2 * t2}$ și $y = ${q2 * t2}$.`,
    ),
    verify: () => p * t - q * t === d && m * p2 * t2 - q2 * t2 === e,
  }
}

/** x/y from a proportion with expressions in x and y (p. 77, ex. 21; test 2, II.2). */
export function propFromEquation(rng: Rng): Made {
  for (;;) {
    const [a, b] = coprime(rng, 9)
    const [m, n, u, v] = [int(rng, 1, 6), int(rng, 0, 6), int(rng, 0, 6), int(rng, 1, 6)]
    if (m * v === n * u || (n === 0 && u === 0)) continue
    const [P, Q] = reduce(m * a + n * b, u * a + v * b)
    const cx = Q * m - P * u
    const cy = P * v - Q * n
    if (cx === 0) continue
    const top = poly([[m, 'x'], [n, 'y']])
    const bot = poly([[u, 'x'], [v, 'y']])
    return {
      text: `Știind că $\\frac{${top}}{${bot}} = ${frac(P, Q)}$, calculați $\\frac{x}{y}$.`,
      solution: lines(
        'Produsul extremilor este egal cu produsul mezilor:',
        show(`${cf(Q)}(${top}) = ${cf(P)}(${bot}) \\Rightarrow ${poly([[Q * m, 'x'], [Q * n, 'y']])} = ${poly([[P * u, 'x'], [P * v, 'y']])}`),
        show(`${poly([[cx, 'x']])} = ${poly([[cy, 'y']])} \\Rightarrow \\frac{x}{y} = \\frac{${Math.sign(cx) * cy}}{${Math.abs(cx)}} = ${frac(a, b)}`),
      ),
      verify: () => reduce(cy, cx).join() === reduce(a, b).join(),
    }
  }
}

/** x from three proportions, with derived proportions (p. 77, ex. 24). */
export function propDerivedFindX(rng: Rng): Made {
  let q1 = 0
  let d1 = 0
  do {
    q1 = int(rng, 2, 9)
    d1 = int(rng, 1, 4)
  } while (gcd(q1, d1) !== 1)
  const p1 = q1 + d1
  const t1 = int(rng, 1, 6)
  const [x1, a1] = [q1 * t1, d1 * t1]
  const [p2, q2] = coprime(rng, 9, true)
  const t2 = int(rng, 1, 6)
  const [x2, a2] = [p2 * t2, (q2 - p2) * t2]
  const b = int(rng, 2, 9)
  const e = int(rng, 2, 5)
  const t3 = int(rng, 1, 8)
  const [c, x3, a3] = [b + e, b * t3, e * t3]
  return {
    text: `Folosind proporții derivate, aflați $x$ din: a) $\\frac{x + ${a1}}{x} = \\frac{${p1}}{${q1}}$; b) $\\frac{x}{x + ${a2}} = \\frac{${p2}}{${q2}}$; c) $\\frac{x}{${b}} = \\frac{x + ${a3}}{${c}}$.`,
    solution: lines(
      `a) Din $\\frac{a}{b} = \\frac{c}{d}$ rezultă $\\frac{a - b}{b} = \\frac{c - d}{d}$:`,
      show(`\\frac{x + ${a1} - x}{x} = \\frac{${p1} - ${q1}}{${q1}} \\Rightarrow \\frac{${a1}}{x} = \\frac{${d1}}{${q1}} \\Rightarrow x = \\frac{${a1} \\cdot ${q1}}{${d1}} = ${x1}`),
      'b) Inversăm rapoartele, apoi procedăm ca la a):',
      show(`\\frac{x + ${a2}}{x} = \\frac{${q2}}{${p2}} \\Rightarrow \\frac{${a2}}{x} = \\frac{${q2 - p2}}{${p2}} \\Rightarrow x = \\frac{${a2} \\cdot ${p2}}{${q2 - p2}} = ${x2}`),
      `c) Din $\\frac{a}{b} = \\frac{c}{d}$ rezultă $\\frac{a}{b} = \\frac{c - a}{d - b}$:`,
      show(`\\frac{x}{${b}} = \\frac{x + ${a3} - x}{${c} - ${b}} = \\frac{${a3}}{${e}} \\Rightarrow x = \\frac{${b} \\cdot ${a3}}{${e}} = ${x3}`),
    ),
    verify: () => (x1 + a1) * q1 === p1 * x1 && x2 * q2 === p2 * (x2 + a2) && x3 * c === b * (x3 + a3),
  }
}

/** The set of the numbers x that make a proportion with three given numbers (p. 77, ex. 20). */
export function propFourthSet(rng: Rng): Made {
  const [a, b, c] = shuffle(rng, Array.from({ length: 12 }, (_, i) => i + 1)).slice(0, 3).sort((x, y) => x - y)
  const vals: [number, number, string][] = [[a * b, c, `x \\cdot ${c} = ${a} \\cdot ${b}`], [a * c, b, `x \\cdot ${b} = ${a} \\cdot ${c}`], [b * c, a, `x \\cdot ${a} = ${b} \\cdot ${c}`]]
  const xs = [...new Map(vals.map(([n, d]) => [n / d, frac(n, d)])).entries()].sort((u, v) => u[0] - v[0]).map(([, t]) => t)
  return {
    text: `Determinați mulțimea $M$ a numerelor raționale $x$ pentru care $x$, $${a}$, $${b}$ și $${c}$ sunt termenii unei proporții.`,
    solution: lines(
      'Produsul extremilor este egal cu produsul mezilor, deci $x$ înmulțit cu unul dintre numere dă produsul celorlalte două:',
      ...vals.map(([n, d, l]) => show(`${l} \\Rightarrow x = ${frac(n, d)}`)),
      show(`M = \\left\\{${xs.join(', ')}\\right\\}`),
    ),
    verify: () => vals.every(([n, d]) => near((n / d) * d, n)),
  }
}

/** x from a proportion with a fraction expression (p. 77, ex. 17 a). */
export function propFractionExpr(rng: Rng): Made {
  for (;;) {
    const a10 = int(rng, 5, 30)
    const b2 = 2 * int(rng, 1, 5) + 1
    const q = pick(rng, [3, 4, 5, 6])
    const p = pick(rng, [1, 2, 3, 4, 5].filter((x) => x < q && gcd(x, q) === 1))
    const w = int(rng, 1, 3)
    const dn = b2 * q - 2 * (w * q + p)
    if (dn <= 0) continue
    const dd = 2 * q
    const [r, s] = pick(rng, [[5, 24], [5, 12], [3, 8], [2, 9], [5, 18], [7, 12], [1, 6], [3, 4], [2, 3]])
    const [fn, fd] = reduce(dn, dd)
    const [sn, sd] = [fn * fn, fd * fd]
    const [Rn, Rd] = reduce(sn * s, sd * r)
    const [xn, xd] = reduce(a10 * Rn, 10 * Rd)
    return {
      text: `Aflați $x$ din proporția: $\\frac{x}{${num(a10 / 10)}} = \\frac{\\left(${num(b2 / 2)} - ${w}\\frac{${p}}{${q}}\\right)^2}{\\frac{${r}}{${s}}}$.`,
      solution: lines(
        'Calculăm întâi raportul din dreapta:',
        show(`${num(b2 / 2)} - ${w}\\frac{${p}}{${q}} = \\frac{${b2}}{2} - \\frac{${w * q + p}}{${q}} = ${frac(dn, dd)}`),
        show(`\\left(${frac(fn, fd)}\\right)^2 = ${frac(sn, sd)}, \\quad ${frac(sn, sd)} : \\frac{${r}}{${s}} = ${frac(sn, sd)} \\cdot \\frac{${s}}{${r}} = ${frac(Rn, Rd)}`),
        show(`\\frac{x}{${num(a10 / 10)}} = ${frac(Rn, Rd)} \\Rightarrow x = ${num(a10 / 10)} \\cdot ${frac(Rn, Rd)} = ${frac(xn, xd)}`),
      ),
      verify: () => near(xn / xd, (a10 / 10) * ((b2 / 2 - (w + p / q)) ** 2 / (r / s))),
    }
  }
}

/** The product of two terms from a proportion, and a ratio of four letters (p. 77, ex. 16; test 1, II.1). */
export function propProduct(rng: Rng): Made {
  let p100 = int(rng, 2, 99)
  let q100 = int(rng, 2, 99)
  if (rng() < 0.5) p100 = 10 * int(rng, 1, 9)
  if (rng() < 0.5) q100 = 10 * int(rng, 1, 9)
  const prod = p100 * q100
  let K = 1
  while (!Number.isInteger(round((prod * K) / 10000))) K *= 10
  const K2 = int(rng, 2, 30)
  return {
    text: `a) Știind că $\\frac{a}{${num(p100 / 100)}} = \\frac{${num(q100 / 100)}}{b}$, calculați $${big(K)}ab$. b) Știind că $\\frac{x}{y} = \\frac{z}{t}$, calculați $${K2} - \\frac{xt}{yz}$.`,
    solution: lines(
      'Produsul extremilor este egal cu produsul mezilor:',
      `a) $a \\cdot b = ${num(p100 / 100)} \\cdot ${num(q100 / 100)} = ${num(prod / 10000)}$, deci $${big(K)}ab = ${big(round((prod * K) / 10000))}$.`,
      `b) $x \\cdot t = y \\cdot z$, deci $\\frac{xt}{yz} = 1$ și $${K2} - 1 = ${K2 - 1}$.`,
    ),
    verify: () => Number.isInteger(round((prod * K) / 10000)) && near(prod / 10000, (p100 / 100) * (q100 / 100)),
  }
}

/** A row of equal ratios with a sum of two or of three of the numbers (test 1, IV.2). */
export function seriesPartial(rng: Rng): Made {
  const [p, q, r] = shuffle(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3)
  const [k1, k2, k3] = [int(rng, 2, 12), int(rng, 2, 12), int(rng, 2, 12)]
  const [S1, S2, S3] = [(p + q) * k1, (q + r) * k2, (p + q + r) * k3]
  const nums = (k: number) => `$a = ${p * k}$, $b = ${q * k}$, $c = ${r * k}$`
  return {
    text: `Se consideră șirul de rapoarte egale $\\frac{a}{${p}} = \\frac{b}{${q}} = \\frac{c}{${r}}$. Calculați numerele $a$, $b$ și $c$, știind că: a) $a + b = ${S1}$; b) $b + c = ${S2}$; c) $a + b + c = ${S3}$.`,
    solution: lines(
      `Notăm valoarea comună a rapoartelor cu $k$: $a = ${cf(p)}k$, $b = ${cf(q)}k$, $c = ${cf(r)}k$.`,
      `a) $${cf(p + q)}k = ${S1} \\Rightarrow k = ${k1}$: ${nums(k1)}.`,
      `b) $${cf(q + r)}k = ${S2} \\Rightarrow k = ${k2}$: ${nums(k2)}.`,
      `c) $${cf(p + q + r)}k = ${S3} \\Rightarrow k = ${k3}$: ${nums(k3)}.`,
    ),
    verify: () => S1 === p * k1 + q * k1 && S2 === q * k2 + r * k2 && S3 === (p + q + r) * k3,
  }
}

/** True or false: what follows from a proportion (test 3, I). */
export function propTruth(rng: Rng): Made {
  const m = int(rng, 2, 9)
  let n = int(rng, 2, 9)
  while (n === m) n = int(rng, 2, 9)
  // checked on the proportion 3m/5m = 6m/10m, whose terms are all larger than m
  const [a, b, c, d] = [3 * m, 5 * m, 6 * m, 10 * m]
  const st: { tex: string; ok: boolean; holds: boolean; why: string }[] = [
    { tex: `\\frac{a + ${m}}{b + ${m}} = \\frac{c}{d}`, ok: false, holds: near((a + m) / (b + m), c / d), why: `Fals: pentru $\\frac{1}{2} = \\frac{2}{4}$ obținem $\\frac{${1 + m}}{${2 + m}} \\ne \\frac{1}{2}$.` },
    { tex: `\\frac{a - ${m}}{b - ${m}} = \\frac{c}{d}`, ok: false, holds: near((a - m) / (b - m), c / d), why: `Fals: pentru $\\frac{${m + 1}}{${2 * m + 2}} = \\frac{1}{2}$ obținem $\\frac{1}{${m + 2}} \\ne \\frac{1}{2}$.` },
    { tex: `\\frac{${m}a}{${m}b} = \\frac{${n}c}{${n}d}`, ok: true, holds: near((m * a) / (m * b), (n * c) / (n * d)), why: `Adevărat: simplificând cu $${m}$, respectiv cu $${n}$, obținem proporția dată.` },
    { tex: `\\frac{${m}a}{${n}b} = \\frac{${m}c}{${n}d}`, ok: true, holds: near((m * a) / (n * b), (m * c) / (n * d)), why: `Adevărat: amândouă rapoartele sunt egale cu $\\frac{${m}}{${n}} \\cdot \\frac{a}{b}$.` },
    { tex: '\\frac{a + c}{b + d} = \\frac{c}{d}', ok: true, holds: near((a + c) / (b + d), c / d), why: 'Adevărat: cu $a = bk$ și $c = dk$, $\\frac{bk + dk}{b + d} = k = \\frac{c}{d}$.' },
    { tex: `\\frac{${m}a}{${n}b} = \\frac{${n}c}{${m}d}`, ok: false, holds: near((m * a) / (n * b), (n * c) / (m * d)), why: `Fals: pentru $a = b = c = d = 1$ obținem $\\frac{${m}}{${n}} \\ne \\frac{${n}}{${m}}$.` },
    { tex: '\\frac{a}{c} = \\frac{b}{d}', ok: true, holds: near(a / c, b / d), why: 'Adevărat: am schimbat mezii între ei, iar produsele $ad$ și $bc$ rămân aceleași.' },
    { tex: '\\frac{a}{b} = \\frac{a + c}{d}', ok: false, holds: near(a / b, (a + c) / d), why: 'Fals: pentru $a = b = c = d = 1$ obținem $1 \\ne 2$.' },
  ]
  let pickd = shuffle(rng, st).slice(0, 4)
  while (pickd.every((s) => s.ok) || pickd.every((s) => !s.ok)) pickd = shuffle(rng, st).slice(0, 4)
  return {
    text: `Dacă $\\frac{a}{b} = \\frac{c}{d}$ este o proporție (cu $a$, $b$, $c$, $d$ numere naturale nenule), stabiliți dacă afirmațiile sunt adevărate (A) sau false (F): ${pickd.map((s, i) => `${i + 1}. $${s.tex}$ este o proporție${s.tex.includes(`a - ${m}`) ? `, pentru $a > ${m}$ și $b > ${m}$` : ''}`).join('; ')}.`,
    solution: lines(...pickd.map((s, i) => `${i + 1}. ${s.why}`)),
    verify: () => st.every((s) => s.ok === s.holds),
  }
}

/** Three numbers from a row of equal ratios with coefficients and a sum (p. 78, ex. 25, 27). */
export function seriesWeighted(rng: Rng): Made {
  if (rng() < 0.5) {
    for (;;) {
      const co = [int(rng, 1, 6), int(rng, 1, 6), int(rng, 1, 6)]
      const ms = [int(rng, 2, 7), int(rng, 2, 7), int(rng, 2, 7)]
      if (co.every((x, i) => x === ms[i]) || co.every((x) => x === 1)) continue
      const l = co.reduce(lcm)
      const k = l * int(rng, 1, 4)
      const vs = co.map((c, i) => (ms[i] * k) / c)
      const S = sum(vs)
      if (S > 1000) continue
      const coef = co.map((c, i) => frac(ms[i], c))
      const [sn, sd] = co.reduce<[number, number]>((acc, c, i) => reduce(acc[0] * c + ms[i] * acc[1], acc[1] * c), [0, 1])
      return {
        text: `Aflați numerele $a$, $b$, $c$, știind că $\\frac{${cf(co[0])}a}{${ms[0]}} = \\frac{${cf(co[1])}b}{${ms[1]}} = \\frac{${cf(co[2])}c}{${ms[2]}}$ și $a + b + c = ${S}$.`,
        solution: lines(
          'Notăm valoarea comună a rapoartelor cu $k$:',
          show(`a = ${cf(coef[0])}k, \\quad b = ${cf(coef[1])}k, \\quad c = ${cf(coef[2])}k`),
          show(`\\left(${coef.join(' + ')}\\right)k = ${S} \\Rightarrow ${cf(frac(sn, sd))}k = ${S} \\Rightarrow k = ${k}`),
          `Deci $a = ${vs[0]}$, $b = ${vs[1]}$, $c = ${vs[2]}$.`,
        ),
        verify: () => near((sn / sd) * k, S) && vs.every((v) => Number.isInteger(v)),
      }
    }
  }
  const [p, q, r] = shuffle(rng, [2, 3, 4, 5, 6, 7, 9, 11]).slice(0, 3)
  const [al, be] = [int(rng, 1, 4), int(rng, 2, 4)]
  const k = int(rng, 1, 12)
  const c = p + al * q + be * r
  const S = c * k
  return {
    text: `Aflați numerele $x$, $y$, $z$, știind că $\\frac{x}{${p}} = \\frac{y}{${q}} = \\frac{z}{${r}}$ și $${poly([[1, 'x'], [al, 'y'], [be, 'z']])} = ${S}$.`,
    solution: lines(
      `Notăm valoarea comună a rapoartelor cu $k$: $x = ${p}k$, $y = ${q}k$, $z = ${r}k$.`,
      show(`${p}k + ${al === 1 ? '' : `${al} \\cdot `}${q}k + ${be} \\cdot ${r}k = ${S} \\Rightarrow ${c}k = ${S} \\Rightarrow k = ${k}`),
      `Deci $x = ${p * k}$, $y = ${q * k}$, $z = ${r * k}$.`,
    ),
    verify: () => p * k + al * q * k + be * r * k === S,
  }
}

/** The sum of the numerators of equal ratios from the sum of the denominators (p. 78, ex. 28, 29). */
export function seriesK(rng: Rng): Made {
  const K = int(rng, 2, 12)
  const S = int(rng, 20, 200)
  const k2 = int(rng, 2, 15)
  const [M, Mtex] = pick(rng, [[100, '10^2'], [32, '2^5'], [27, '3^3'], [25, '5^2'], [64, '4^3'], [49, '7^2']] as [number, string][])
  return {
    text: `a) Știind că $\\frac{x}{a} = \\frac{y}{b} = \\frac{z}{c} = \\frac{t}{d} = ${K}$, calculați $x + y + z + t$, dacă $a + b + c + d = ${S}$. b) Se dă $\\frac{x}{a} = \\frac{y}{b} = \\frac{z}{c} = \\frac{t}{d} = \\frac{u}{e} = ${k2}$. Calculați $${Mtex} - \\frac{x + y + z + t + u}{a + b + c + d + e}$.`,
    solution: lines(
      'Într-un șir de rapoarte egale, raportul dintre suma numărătorilor și suma numitorilor are aceeași valoare:',
      `a) $\\frac{x + y + z + t}{a + b + c + d} = ${K} \\Rightarrow x + y + z + t = ${K} \\cdot ${S} = ${K * S}$`,
      `b) $\\frac{x + y + z + t + u}{a + b + c + d + e} = ${k2}$, deci $${Mtex} - ${k2} = ${M} - ${k2} = ${M - k2}$.`,
    ),
    verify: () => K * S > 0 && M - k2 !== 0,
  }
}

/** Angles around a point, or of a triangle, proportional to given numbers (p. 75, the solved problem). */
export function seriesAngles(rng: Rng): Made {
  const tri = rng() < 0.4
  const total = tri ? 180 : 360
  const n = tri ? 3 : 5
  for (;;) {
    const cs = Array.from({ length: n }, () => int(rng, 1, 9))
    const s = sum(cs)
    if (total % s !== 0 || new Set(cs).size < n - 1) continue
    const k = total / s
    const names = 'abcde'.slice(0, n).split('')
    const chain = cs.map((c, i) => `\\frac{${names[i]}}{${c}}`).join(' = ')
    return {
      text: tri
        ? `Măsurile unghiurilor unui triunghi, exprimate în grade, sunt $a$, $b$ și $c$. Aflați aceste măsuri, știind că $${chain}$.`
        : `În jurul unui punct $O$ se consideră cinci unghiuri, cu măsurile exprimate în grade $a$, $b$, $c$, $d$ și $e$. Calculați măsurile acestor unghiuri, știind că $${chain}$.`,
      solution: lines(
        tri ? 'Suma măsurilor unghiurilor unui triunghi este $180^\\circ$:' : 'Suma măsurilor unghiurilor în jurul unui punct este $360^\\circ$:',
        show(`${chain} = \\frac{${names.join(' + ')}}{${cs.join(' + ')}} = \\frac{${total}^\\circ}{${s}} = ${k}^\\circ`),
        `Deci ${cs.map((c, i) => `$${names[i]} = ${c} \\cdot ${k}^\\circ = ${c * k}^\\circ$`).join(', ')}.`,
      ),
      verify: () => sum(cs.map((c) => c * k)) === total,
    }
  }
}

/** Three natural numbers in a row of equal ratios: the smallest, a ratio, a percent, a sum (p. 78, ex. 31). */
export function seriesNatural(rng: Rng): Made {
  for (;;) {
    const [p, q, r] = shuffle(rng, [2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3)
    if (gcd(gcd(p, q), r) !== 1) continue
    const [al, be, ga] = [int(rng, 1, 4), int(rng, 1, 4), int(rng, 2, 4)]
    if (al * q - be * p <= 0) continue
    const S = 3 * int(rng, 5, 100)
    const k = S / 3
    const mx = Math.max(p, q, r)
    const rest = p + q + r - mx
    return {
      text: `Fie $x$, $y$, $z$ trei numere naturale nenule, astfel încât $\\frac{x}{${p}} = \\frac{y}{${q}} = \\frac{z}{${r}}$. a) Găsiți cele mai mici numere de acest fel. b) Calculați $\\frac{${poly([[al, 'y'], [-be, 'x']])}}{${ga}x}$. c) Cât la sută reprezintă cel mai mare dintre numere din suma celorlalte două? d) Dacă $\\frac{x}{${p}} + \\frac{y}{${q}} + \\frac{z}{${r}} = ${S}$, aflați cele trei numere.`,
      solution: lines(
        `Notăm valoarea comună a rapoartelor cu $k$: $x = ${p}k$, $y = ${q}k$, $z = ${r}k$, cu $k$ natural nenul.`,
        `a) Pentru $k = 1$: $x = ${p}$, $y = ${q}$, $z = ${r}$.`,
        `b) $\\frac{${al === 1 ? '' : `${al} \\cdot `}${q}k - ${be === 1 ? '' : `${be} \\cdot `}${p}k}{${ga} \\cdot ${p}k} = ${eqFrac(al * q - be * p, ga * p)}$`,
        `c) Cel mai mare este numărul cu $${mx}k$: $\\frac{${mx}k}{${rest}k} \\cdot 100\\% = ${pct(100 * mx, rest)}$.`,
        `d) Fiecare raport este egal cu $k$, deci $3k = ${S}$, $k = ${k}$: $x = ${p * k}$, $y = ${q * k}$, $z = ${r * k}$.`,
      ),
      verify: () => near(p * k / p + q * k / q + r * k / r, S),
    }
  }
}

/** a/b from a proportion, then a ratio of second-degree expressions (p. 78, ex. 32). */
export function ratioQuadratic(rng: Rng): Made {
  for (;;) {
    const [u, v] = coprime(rng, 9)
    if (v === 2 * u) continue
    const p = int(rng, 2, 6)
    const [q, r] = [int(rng, 1, 9), int(rng, 1, 9)]
    if (q === r) continue
    const [m, n] = reduce(p * u + q * v, p * u + r * v)
    const top = v * v - u * u
    const bot = 2 * u * u - 3 * u * v + v * v
    const A = poly([[p, 'a'], [q, 'b']])
    const B = poly([[p, 'a'], [r, 'b']])
    return {
      text: `Știind că $\\frac{${A}}{${B}} = ${frac(m, n)}$, calculați $\\frac{b^2 - a^2}{2a^2 - 3ab + b^2}$.`,
      solution: lines(
        'Produsul extremilor este egal cu produsul mezilor:',
        show(`${cf(n)}(${A}) = ${cf(m)}(${B}) \\Rightarrow ${poly([[n * p - m * p, 'a']])} = ${poly([[m * r - n * q, 'b']])} \\Rightarrow \\frac{a}{b} = ${frac(u, v)}`),
        `Notăm $a = ${cf(u)}k$ și $b = ${cf(v)}k$, cu $k \\ne 0$:`,
        show(`\\frac{${v * v}k^2 - ${u * u}k^2}{${2 * u * u}k^2 - ${3 * u * v}k^2 + ${v * v}k^2} = \\frac{${top}}{${bot}} = ${frac(top, bot)}`),
      ),
      verify: () => bot !== 0 && reduce(m * r - n * q, n * p - m * p).join() === reduce(u, v).join(),
    }
  }
}

/** A proportion gives another one with combinations of its terms (p. 78, ex. 30). */
export function propShow(rng: Rng): Made {
  for (;;) {
    const [al, be, ga, dl] = [int(rng, 1, 13), int(rng, 1, 9), int(rng, 1, 13), int(rng, 1, 9)]
    if (al * dl === be * ga) continue
    const top = (x: string, y: string) => poly([[al, x], [be, y]])
    const bot = (x: string, y: string) => poly([[ga, x], [dl, y]])
    const kTop = poly([[al, 'k'], [be, '']])
    const kBot = poly([[ga, 'k'], [dl, '']])
    return {
      text: `Se dă proporția $\\frac{a}{b} = \\frac{c}{d}$, cu numere nenule. Arătați că $\\frac{${top('a', 'b')}}{${bot('a', 'b')}} = \\frac{${top('c', 'd')}}{${bot('c', 'd')}}$ este o proporție.`,
      solution: lines(
        'Notăm cu $k$ valoarea comună a rapoartelor: $a = bk$ și $c = dk$. Atunci:',
        show(`\\frac{${top('bk', 'b')}}{${bot('bk', 'b')}} = \\frac{b(${kTop})}{b(${kBot})} = \\frac{${kTop}}{${kBot}}`),
        show(`\\frac{${top('dk', 'd')}}{${bot('dk', 'd')}} = \\frac{d(${kTop})}{d(${kBot})} = \\frac{${kTop}}{${kBot}}`),
        'Cele două rapoarte au aceeași valoare, deci formează o proporție.',
      ),
      verify: () => near((al * 2 + be * 3) / (ga * 2 + dl * 3), (al * 4 + be * 6) / (ga * 4 + dl * 6)),
    }
  }
}

// ================= the kinds =================

export const KINDS: GradeKind[] = [
  {
    id: 'vi-book-ratios', label: 'Rapoarte (culegerea Mate 2000+)', topic: 'Algebră', joins: 'vi-ratios',
    forms: {
      1: [ratioValues, ratioUnits, alloyMetal, alloyTitle, saltSolution, scaleTable, mapScaleThree, rectangleRatio],
      2: [ratioThree, ratioChain, segmentRatios, squaresRatios, evaporation, scaleDrawing, alloyMix, problemsRatio],
      3: [alloyFindMass, alloyEqualMasses, dilution, mixSolutions, ratioGivenExpr, gaussRatio],
    },
  },
  {
    id: 'vi-book-percent', label: 'Procente (culegerea Mate 2000+)', topic: 'Algebră', joins: 'vi-percent',
    forms: {
      1: [percentToFraction, percentOfList, percentFindWhole, percentPeople, percentAfterChange, percentPartStory],
      2: [percentBonus, percentWhatPercent, percentVAT, percentBudget, percentParticipants, percentDecimals],
      3: [percentPriceChanges, percentDeposit, percentRaiseBack, percentOfEachOther, percentUpDown, percentTwoRaises],
    },
  },
  {
    id: 'vi-book-proportion', label: 'Proporții (culegerea Mate 2000+)', topic: 'Algebră', joins: 'vi-proportion',
    forms: {
      1: [propAmplify, propCheck, propFromFour, ratioLargest, ratioDiffSum, propUnknown, propDerived, propXYGiven],
      2: [propSystem, propFromEquation, propDerivedFindX, propFourthSet, propFractionExpr, propProduct, seriesPartial, propTruth],
      3: [seriesWeighted, seriesK, seriesAngles, seriesNatural, ratioQuadratic, propShow],
    },
  },
]
