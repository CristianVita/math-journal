// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), part II, chapter "Mulțimea numerelor întregi", unit 2
// "Operații cu numere întregi (1)", photographed by the user on 30 November 2026 (`…\Partea a II-a\Algebra\
// 1 Multimea numerelor intregi\2.1`, `2.2`, `2.3`): adding and subtracting (pp. 22–24), the properties of addition
// (pp. 25–27). Levels by the stars of the sections (* = 1, ** = 2, *** and **** = 3). Every kind joins `vi-integers`
// (generators.ts, through `bookProportion`). Every form names its page and exercise. Skipped: the questions of
// theory (p. 22, ex. 1, 7–9; p. 23, ex. 13; p. 26, ex. 14; p. 27, ex. 18), examples to invent (p. 23, ex. 14;
// p. 26, ex. 7; p. 27, ex. 19), the proofs (p. 24, ex. 23, 26, 30; p. 27, ex. 24–25).
import type { Made } from './generators'
import { int, nonZero, pick, shuffle, type Rng } from './tex'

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
const range = (lo: number, hi: number) => (hi < lo ? [] : Array.from({ length: hi - lo + 1 }, (_, i) => lo + i))
const ord = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b)
const set = (xs: (number | string)[]) => (xs.length ? `\\{${xs.join(', ')}\\}` : '\\varnothing')
const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0)
const Z = '\\mathbb{Z}'
const L = 'abcdefghijkl'
/** +5, −3, 0 */
const sz = (n: number) => (n > 0 ? `+${n}` : `${n}`)
/** (+5), (−3), (0): a signed number in parentheses, as the book writes the terms of a sum */
const pz = (n: number) => `(${sz(n)})`
/** −3 in parentheses, 5 alone */
const par = (n: number) => (n < 0 ? `(${n})` : `${n}`)
const items = (xs: string[]) => xs.map((t, i) => `${L[i]}) $${t}$`).join('; ')
const answers = (xs: string[]) => lines(...xs.map((t, i) => `${L[i]}) $${t}$`))

// ================= sums with brackets, worked from the inside =================

/** A number, or a group of signed terms in brackets (0 none, 1 round, 2 square, 3 curly). */
type Ex = number | { t: { s: 1 | -1; e: Ex }[]; br: 0 | 1 | 2 | 3 }
const val = (e: Ex): number => (typeof e === 'number' ? e : sum(e.t.map(({ s, e: x }) => s * val(x))))
const depth = (e: Ex): number => (typeof e === 'number' ? 0 : 1 + Math.max(...e.t.map(({ e: x }) => depth(x))))
const OPEN = ['', '(', '[', '\\{'], CLOSE = ['', ')', ']', '\\}']
function tex(e: Ex, top = true): string {
  if (typeof e === 'number') return String(e)
  const body = e.t.map(({ s, e: x }, i) => {
    const t = typeof x === 'number' ? (x < 0 && (i > 0 || s < 0) ? `(${x})` : String(x)) : tex(x, false)
    return i === 0 ? (s < 0 ? `-${t}` : t) : `${s < 0 ? ' - ' : ' + '}${t}`
  }).join('')
  return top && e.br === 0 ? body : `${OPEN[e.br]}${body}${CLOSE[e.br]}`
}
/** The same expression with its deepest groups replaced by their values. */
function step(e: Ex): Ex {
  if (typeof e === 'number') return e
  const d = depth(e)
  if (d <= 1) return val(e)
  return { br: e.br, t: e.t.map(({ s, e: x }) => ({ s, e: typeof x !== 'number' && depth(x) === 1 ? val(x) : step(x) })) }
}
/** The chain of equalities from the expression to its value. */
function work(e: Ex): string {
  const out = [tex(e)]
  let cur = e
  while (typeof cur !== 'number' && depth(cur) > 1) {
    cur = step(cur)
    out.push(tex(cur))
  }
  if (typeof cur !== 'number') out.push(String(val(cur)))
  return [...new Set(out)].join(' = ')
}
const grp = (br: 0 | 1 | 2 | 3, ...t: [1 | -1, Ex][]): Ex => ({ br, t: t.map(([s, e]) => ({ s, e })) })
const rs = (rng: Rng): 1 | -1 => (rng() < 0.5 ? 1 : -1)
/** A group of n small numbers, signs at random. */
const flat = (rng: Rng, n: number, br: 0 | 1 | 2 | 3, lim = 9): Ex => grp(br, ...range(1, n).map((i) => [i === 1 ? 1 : rs(rng), nonZero(rng, -lim, lim)] as [1 | -1, Ex]))

/** The rule of adding two integers, said on the pair. */
function addRule(a: number, b: number): string {
  if (a === 0 || b === 0) return `$${pz(a)} + ${pz(b)} = ${a + b}$ ($0$ este element neutru)`
  if (Math.sign(a) === Math.sign(b)) return `$${pz(a)} + ${pz(b)} = ${a < 0 ? '-' : '+'}(${Math.abs(a)} + ${Math.abs(b)}) = ${sz(a + b)}$`
  const [big, small] = Math.abs(a) >= Math.abs(b) ? [a, b] : [b, a]
  return `$${pz(a)} + ${pz(b)} = ${a + b === 0 ? '' : big < 0 ? '-' : '+'}(${Math.abs(big)} - ${Math.abs(small)}) = ${sz(a + b)}$`
}

// ================= level 1: Înțelegere * =================

/** Sums of two integers in parentheses (p. 22, ex. 2). */
export function iAddPairs(rng: Rng): Made {
  const ps = range(1, 6).map(() => [nonZero(rng, -40, 40), int(rng, -40, 40)] as [number, number])
  return {
    text: `Calculați: ${items(ps.map(([a, b]) => `${pz(a)} + ${pz(b)}`))}.`,
    solution: lines(
      'Numere de același semn: adunăm modulele și păstrăm semnul. Numere de semne diferite: scădem modulele și luăm semnul numărului cu modulul mai mare.',
      ...ps.map(([a, b], i) => `${L[i]}) ${addRule(a, b)}`),
    ),
    verify: () => ps.every(([a, b]) => a + b === b + a),
  }
}

/** Sums of three or four integers in parentheses (p. 22, ex. 3; p. 26, ex. 4). */
export function iAddMany(rng: Rng): Made {
  const ss = range(1, 4).map((i) => range(1, i % 2 ? 3 : 4).map(() => nonZero(rng, -120, 120)))
  return {
    text: `Calculați: ${items(ss.map((s) => s.map(pz).join(' + ')))}.`,
    solution: lines(
      'Adunăm separat numerele pozitive și numerele negative, apoi facem diferența modulelor.',
      ...ss.map((s, i) => {
        const p = s.filter((x) => x > 0), n = s.filter((x) => x < 0)
        return `${L[i]}) $${s.map(pz).join(' + ')} = ${p.length ? `(+${sum(p)})` : ''}${p.length && n.length ? ' + ' : ''}${n.length ? `(${sum(n)})` : ''} = ${sum(s)}$`
      }),
    ),
    verify: () => ss.every((s) => sum(s) === sum(s.filter((x) => x > 0)) + sum(s.filter((x) => x < 0))),
  }
}

/** Sums with absolute values (p. 22, ex. 4). */
export function iAddAbs(rng: Rng): Made {
  const [a, b, c, d, e, f] = range(1, 6).map(() => int(rng, 2, 30))
  const g = int(rng, 2, 12), h = int(rng, 2, 12)
  const xs: [string, string, number][] = [
    [`-${a} + |-${b}| + ${c}`, `-${a} + ${b} + ${c}`, -a + b + c],
    [`|+${d}| + (-${e}) + |-${f}|`, `${d} - ${e} + ${f}`, d - e + f],
    [`|${g} + ${h}| + (-${a + b})`, `${g + h} - ${a + b}`, g + h - a - b],
    [`-${c} + |-${d} + ${e}|`, `-${c} + ${Math.abs(e - d)}`, -c + Math.abs(e - d)],
    [`-${f} + |-${g} + ${h + d} - ${a}|`, `-${f} + ${Math.abs(-g + h + d - a)}`, -f + Math.abs(-g + h + d - a)],
  ]
  return {
    text: `Calculați: ${items(xs.map(([t]) => t))}.`,
    solution: lines('Calculăm întâi ce este în modul; modulul unui număr este numărul fără semn.', answers(xs.map(([t, s, v]) => `${t} = ${s} = ${v}`))),
    verify: () => xs.every(([, , v]) => Number.isInteger(v)),
  }
}

/** The table of a + (k) (p. 22, ex. 5). */
export function iAddTable(rng: Rng): Made {
  const k = nonZero(rng, -9, 9)
  const as = shuffle(rng, range(-20, 15)).slice(0, 9)
  const arr = (r2: string[]) => `\\begin{array}{|c|${'c|'.repeat(as.length)}}\\hline a & ${as.map(sz).join(' & ')} \\\\ \\hline a + ${pz(k)} & ${r2.join(' & ')} \\\\ \\hline\\end{array}`
  return {
    text: lines('Completați tabelul:', show(arr(as.map(() => '\\ ')))),
    solution: lines(`Fiecare număr din primul rând se adună cu $${k}$.`, show(arr(as.map((a) => sz(a + k))))),
    verify: () => as.every((a) => a + k - k === a),
  }
}

/** Subtractions: adding the opposite (p. 22, ex. 6; p. 23, ex. 12). */
export function iSubtract(rng: Rng): Made {
  const ps = range(1, 8).map((i) => [i === 1 ? 0 : int(rng, -200, 200), i === 2 ? 0 : nonZero(rng, -150, 150)] as [number, number])
  const tx = ([a, b]: [number, number], plain: boolean) => `${a} - ${b === 0 || (plain && b > 0) ? b : pz(b)}`
  const plain = ps.map(() => rng() < 0.4)
  return {
    text: `Efectuați: ${items(ps.map((p, i) => tx(p, plain[i])))}.`,
    solution: lines(
      'A scădea un număr întreg înseamnă a aduna opusul lui: $a - b = a + (-b)$.',
      answers(ps.map(([a, b], i) => `${tx([a, b], plain[i])} = ${a} + ${pz(-b)} = ${a - b}`)),
    ),
    verify: () => ps.every(([a, b]) => a - b === a + -b),
  }
}

/** The table of a, b, a + b and a − b, two of them given in each column (p. 23, ex. 10). */
export function iTableAB(rng: Rng): Made {
  const cols = range(1, 8).map(() => {
    const a = int(rng, -120, 120), b = int(rng, -120, 120)
    return { v: [a, b, a + b, a - b], given: pick(rng, [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3]]) }
  })
  const head = ['a', 'b', 'a + b', 'a - b']
  const arr = (full: boolean) => `\\begin{array}{|c|${'c|'.repeat(cols.length)}}\\hline ${head.map((h, r) => `${h} & ${cols.map((c) => (full || c.given.includes(r) ? String(c.v[r]) : '\\ ')).join(' & ')}`).join(' \\\\ \\hline ')} \\\\ \\hline\\end{array}`
  return {
    text: lines('Completați tabelul:', show(arr(false))),
    solution: lines(
      'Din $a$ și $a + b$ aflăm $b = (a + b) - a$; din $a$ și $a - b$ aflăm $b = a - (a - b)$; din $b$ și $a + b$ aflăm $a = (a + b) - b$; din $b$ și $a - b$ aflăm $a = (a - b) + b$.',
      show(arr(true)),
    ),
    verify: () => cols.every((c) => c.v[2] - c.v[0] === c.v[1] && c.v[0] - c.v[3] === c.v[1]),
  }
}

/** Quick sums with the properties of addition (p. 25, ex. 1; p. 26, ex. 5, 8). */
export function iQuick(rng: Rng): Made {
  const a = int(rng, 11, 199), b = int(rng, 11, 399)
  const r1 = 10 * int(rng, 3, 30), x1 = int(rng, 11, r1 - 11)
  const c = int(rng, 11, 99), d = int(rng, 11, 99)
  const r2 = 100 * int(rng, 2, 9), x2 = int(rng, 11, r2 - 11)
  const e = int(rng, 11, 199)
  const xs: [string, string, number][] = [
    [`-${a} + ${b} + ${a}`, `(-${a} + ${a}) + ${b} = 0 + ${b}`, b],
    [`${x1} + ${c} - ${r1 - x1}`, `${c} + (${x1} - ${r1 - x1})`, c + x1 - (r1 - x1)],
    [`${x2} + ${d} + ${r2 - x2}`, `(${x2} + ${r2 - x2}) + ${d} = ${r2} + ${d}`, r2 + d],
    [`-${e} + ${a} + (-${a})`, `-${e} + [${a} + (-${a})] = -${e} + 0`, -e],
    [`${r2} - ${x2} - ${r2 - x2 - c}`, `${r2} - (${x2} + ${r2 - x2 - c}) = ${r2} - ${r2 - c}`, c],
  ]
  return {
    text: `Folosind proprietățile de asociativitate și comutativitate, efectuați cât mai rapid: ${items(xs.map(([t]) => t))}.`,
    solution: answers(xs.map(([t, s, v]) => `${t} = ${s} = ${v}`)),
    verify: () => xs[1][2] === x1 + c - (r1 - x1) && xs[4][2] === r2 - x2 - (r2 - x2 - c),
  }
}

/** Expressions in a, b, c with given values (p. 26, ex. 3; p. 27, ex. 20). */
export function iABC(rng: Rng): Made {
  const a = nonZero(rng, -12, 12), b = nonZero(rng, -12, 12), c = nonZero(rng, -12, 12)
  const xs: [string, number, string][] = [
    ['[(a - b) + c] + (a + c)', a - b + c + a + c, `[(${a} - ${par(b)}) + ${par(c)}] + (${a} + ${par(c)})`],
    ['[(a - b) + (c - a)] + (b - c)', 0, `[(${a} - ${par(b)}) + (${c} - ${par(a)})] + (${b} - ${par(c)})`],
    ['[(a + b) + c] + [(a - b) + c]', 2 * a + 2 * c, `[(${a} + ${par(b)}) + ${par(c)}] + [(${a} - ${par(b)}) + ${par(c)}]`],
    ['[(c - a) - b] - a', c - 2 * a - b, `[(${c} - ${par(a)}) - ${par(b)}] - ${par(a)}`],
  ]
  return {
    text: `Se consideră numerele întregi: $a = ${a}$, $b = ${b}$, $c = ${c}$. Calculați: ${items(xs.map(([t]) => t))}.`,
    solution: answers(xs.map(([, v, s]) => `${s} = ${v}`)),
    verify: () => xs[0][1] === a - b + c + (a + c) && xs[3][1] === c - a - b - a,
  }
}

/** 1 + (−2) + 3 + (−4) + … (p. 26, ex. 6, 9). */
export function iAlternating(rng: Rng): Made {
  const n = int(rng, 4, 9)
  const t1 = range(1, 2 * n).map((k) => (k % 2 ? k : -k))
  const m = 2 * int(rng, 3, 6)
  const t2 = range(1, 2 * m).map((k) => (k % 4 === 1 || k % 4 === 2 ? k : -k))
  return {
    text: `Folosind proprietățile adunării, calculați cât mai rapid: a) $${t1.map((x, i) => (i ? `+ ${pz(x)}` : `${x}`)).join(' ')}$; b) $${t2.map((x, i) => (i ? (x < 0 ? `- ${-x}` : `+ ${x}`) : `${x}`)).join(' ')}$.`,
    solution: lines(
      `a) Grupăm câte doi termeni: $[1 + (-2)] + [3 + (-4)] + \\ldots$; fiecare grupă dă $-1$ și sunt $${n}$ grupe, deci suma este $${-n}$.`,
      `b) Grupăm câte patru termeni: $(1 + 2 - 3 - 4) + (5 + 6 - 7 - 8) + \\ldots$; fiecare grupă dă $-4$ și sunt $${m / 2}$ grupe, deci suma este $${sum(t2)}$.`,
    ),
    verify: () => sum(t1) === -n && sum(t2) === -4 * (m / 2),
  }
}

/** The mean temperature of a day and the difference between the extremes (p. 26, ex. 10). */
export function iTemperatureDay(rng: Rng): Made {
  const hours = [1, 3, 4, 7, 9, 12, 16, 19, 20, 22]
  const ts = hours.map((h) => (h >= 9 && h <= 16 ? int(rng, -3, 9) : int(rng, -10, 2)))
  const r = ((sum(ts) % 10) + 10) % 10
  ts[9] -= r
  const mean = sum(ts) / 10
  const hi = Math.max(...ts), lo = Math.min(...ts)
  return {
    text: lines(
      'Tabelul următor redă temperatura înregistrată într-o zi la ore diferite:',
      show(`\\begin{array}{|l|${'c|'.repeat(10)}}\\hline \\text{Ora} & ${hours.join(' & ')} \\\\ \\hline \\text{Temperatura} & ${ts.map((t) => `${t}^\\circ`).join(' & ')} \\\\ \\hline\\end{array}`),
      'a) Calculați temperatura medie a zilei. b) Calculați diferența dintre cea mai ridicată și cea mai coborâtă temperatură din ziua respectivă.',
    ),
    solution: lines(
      `a) Suma temperaturilor: $${ts.map((t, i) => (i ? `+ ${pz(t)}` : `${t}`)).join(' ')} = ${sum(ts)}$; media: $${par(sum(ts))} : 10 = ${mean}^\\circ\\text{C}$.`,
      `b) $${hi} - ${par(lo)} = ${hi - lo}^\\circ\\text{C}$.`,
    ),
    verify: () => Number.isInteger(mean),
  }
}

// ================= level 2: Aplicare și exersare ** =================

/** The opposite of a sum not yet worked out (p. 23, ex. 11). */
export function iOppositeSum(rng: Rng): Made {
  const ss = range(1, 5).map((i) => range(1, i < 3 ? 2 : 3 + (i % 2)).map((j) => (j === 1 ? nonZero(rng, -200, 200) : nonZero(rng, -300, 300))))
  const w = (s: number[]) => s.map((x, i) => (i === 0 ? `${x}` : x < 0 ? ` - ${-x}` : ` + ${x}`)).join('')
  return {
    text: `Scrieți opusul fiecărei sume neefectuate: ${items([...ss.map(w), '-a + b', '-a - b - c'])}.`,
    solution: lines(
      'Opusul unei sume se obține schimbând semnul fiecărui termen: $-(a + b) = -a - b$.',
      answers([...ss.map((s) => `-(${w(s)}) = ${w(s.map((x) => -x))}`), '-(-a + b) = a - b', '-(-a - b - c) = a + b + c']),
    ),
    verify: () => ss.every((s) => sum(s) === -sum(s.map((x) => -x))),
  }
}

/** Long sums and differences of integers (p. 23, ex. 15, 17; p. 26, ex. 8). */
export function iChain(rng: Rng): Made {
  const es = range(1, 4).map((i) => {
    const n = i + 3
    return grp(0, ...range(1, n).map((j) => [j === 1 ? 1 : rs(rng), nonZero(rng, -40, 40)] as [1 | -1, Ex]))
  })
  return {
    text: `Calculați: ${items(es.map((e) => tex(e)))}.`,
    solution: lines(
      'Scriem scăderile ca adunări cu opusul, apoi adunăm separat numerele pozitive și numerele negative.',
      answers(es.map((e) => {
        if (typeof e === 'number') return ''
        const terms = e.t.map(({ s, e: x }) => s * (x as number))
        const p = sum(terms.filter((x) => x > 0)), n = sum(terms.filter((x) => x < 0))
        return `${tex(e)} = ${terms.map((x, i) => (i ? `+ ${pz(x)}` : `${x}`)).join(' ')} = ${n === 0 ? p : p === 0 ? n : `${p} + ${pz(n)}`}${n && p ? ` = ${p + n}` : ""}`
      })),
    ),
    verify: () => es.every((e) => typeof e !== 'number'),
  }
}

/** The largest and the smallest numbers with digits (p. 23, ex. 16). */
export function iLargestSmallest(rng: Rng): Made {
  const k = int(rng, 2, 4)
  const big = Number('9876'.slice(0, k))
  const opts: [string, number][] = [
    ['o cifră', -9], ['2 cifre', -99], ['2 cifre diferite', -98], ['3 cifre', -999],
    ['3 cifre diferite', -987], ['4 cifre diferite', -9876], ['5 cifre', -99999], ['4 cifre', -9999],
  ]
  const ch = shuffle(rng, opts).slice(0, 4)
  return {
    text: `Aflați suma dintre cel mai mare număr întreg pozitiv format din $${k}$ cifre diferite și cel mai mic număr întreg negativ format din: ${ch.map(([w], i) => `${L[i]}) ${w}`).join('; ')}.`,
    solution: lines(
      `Cel mai mare număr pozitiv cu $${k}$ cifre diferite este $${big}$. Cel mai mic număr negativ cu un număr de cifre dat este opusul celui mai mare număr natural cu acele cifre.`,
      answers(ch.map(([, v]) => `${big} + ${pz(v)} = ${big + v}`)),
    ),
    verify: () => ch.every(([, v]) => v < 0),
  }
}

/** Is the equality true? (p. 23, ex. 18). */
export function iVerify(rng: Rng): Made {
  const es = range(1, 5).map((i) => (i % 2 ? flat(rng, int(rng, 3, 5), 0, 30) : grp(0, [1, int(rng, 10, 60)], [-1, flat(rng, 2, 1, 90)])))
  const shown = es.map((e) => (rng() < 0.5 ? val(e) : val(e) + pick(rng, [-2, -1, 1, 2, 10, -10])))
  return {
    text: `Verificați dacă: ${items(es.map((e, i) => `${tex(e)} = ${shown[i]}`))}.`,
    solution: answers(es.map((e, i) => `${work(e)}${val(e) === shown[i] ? '\\text{ (adevarat)}' : ` \\ne ${shown[i]}\\text{ (fals)}`}`)),
    verify: () => es.every((e) => Number.isInteger(val(e))),
  }
}

/** Removing the brackets: ( ), [ ], { } (p. 23, ex. 19; p. 27, ex. 17). */
export function iBrackets(rng: Rng): Made {
  const e1 = grp(0, [1, nonZero(rng, -9, 9)], [-1, grp(2, [1, int(rng, 1, 9)], [1, nonZero(rng, -9, -1)], [-1, int(rng, 1, 9)])])
  const e2 = grp(0, [1, int(rng, 1, 9)], [-1, grp(3, [1, int(rng, 1, 9)], [-1, grp(2, [1, int(rng, 1, 9)], [-1, nonZero(rng, -9, -1)])])], [-1, int(rng, 1, 9)])
  const e3 = grp(0, [1, int(rng, 10, 99)], [1, grp(3, [1, nonZero(rng, -9, -1)], [1, grp(2, [1, int(rng, 1, 9)], [-1, flat(rng, 2, 1)], [-1, flat(rng, 3, 1)])], [1, int(rng, 1, 9)])])
  const es = [e1, e2, e3]
  return {
    text: `Efectuați calculele: ${items(es.map((e) => tex(e)))}.`,
    solution: lines('Calculăm întâi parantezele rotunde, apoi cele pătrate, apoi acoladele.', answers(es.map(work))),
    verify: () => es.every((e) => Number.isInteger(val(e))),
  }
}

/** The opposite of x given by a calculation (p. 23, ex. 20). */
export function iOppositeX(rng: Rng): Made {
  const e1 = grp(0, [1, int(rng, 1, 20)], [1, nonZero(rng, -20, -1)], [-1, int(rng, 5, 40)], [-1, nonZero(rng, -30, -1)])
  const [a, b, c, d, f] = [int(rng, 2, 9), int(rng, 2, 9), int(rng, 2, 9), int(rng, 2, 9), int(rng, 2, 15)]
  const x2 = a - b + Math.abs(-c + d) - f
  return {
    text: `Scrieți opusul numărului $x$, știind că: a) $x = ${tex(e1)}$; b) $x = |-${a}| - |+${b}| + |-${c} + ${d}| + (-${f})$.`,
    solution: lines(
      `a) $x = ${work(e1)}$, deci opusul lui $x$ este $${-val(e1)}$.`,
      `b) $x = ${a} - ${b} + ${Math.abs(d - c)} - ${f} = ${x2}$, deci opusul lui $x$ este $${-x2}$.`,
    ),
    verify: () => x2 === a - b + Math.abs(d - c) - f,
  }
}

/** a + b and c known: a + (b + c) and the like (p. 26, ex. 11). */
export function iABSums(rng: Rng): Made {
  const s = nonZero(rng, -20, 20), c = nonZero(rng, -15, 15), a = nonZero(rng, -9, 9), t = nonZero(rng, -30, 30)
  const u = nonZero(rng, -20, 20), v = nonZero(rng, -150, 150)
  return {
    text: `a) Dacă $a + b = ${s}$ și $c = ${sz(c)}$, atunci calculați $a + (b + c)$. b) Dacă $a = ${a}$ și $b + c = ${t}$, atunci calculați $(a + b) + c$. c) Dacă $a + b = ${u}$ și $c + d = ${sz(v)}$, atunci calculați $(a + b) - (c + d)$.`,
    solution: lines(
      `a) Adunarea este asociativă: $a + (b + c) = (a + b) + c = ${s} + ${par(c)} = ${s + c}$.`,
      `b) $(a + b) + c = a + (b + c) = ${a} + ${par(t)} = ${a + t}$.`,
      `c) $(a + b) - (c + d) = ${u} - ${par(v)} = ${u - v}$.`,
    ),
    verify: () => s + c === c + s,
  }
}

/** Temperatures that change, a lift that goes up and down (p. 26, ex. 12, 13). */
export function iStory(rng: Rng): Made {
  const t0 = int(rng, -9, 2), up = int(rng, 2, 6), down = int(rng, 3, 9)
  const f0 = int(rng, 2, 8)
  const moves = range(1, 5).map((i) => (i % 2 ? -int(rng, 1, 3) : int(rng, 2, 5)))
  const word = (m: number) => (m < 0 ? `coboară ${-m === 1 ? 'un etaj' : `${-m} etaje`}` : `urcă ${m} etaje`)
  return {
    text: `a) Pe $1$ decembrie, la ora $8$, s-a înregistrat temperatura de $${t0}^\\circ\\text{C}$. Pe $2$ decembrie, la aceeași oră, temperatura a fost cu $${up}^\\circ\\text{C}$ mai mare, iar pe $3$ decembrie cu $${down}^\\circ\\text{C}$ mai mică decât pe $2$ decembrie. Calculați temperatura de pe $3$ decembrie. b) Un lift pornește de la etajul $${f0 + 3}$, ${moves.map(word).join(', ')}. La ce etaj se află acum liftul?`,
    solution: lines(
      `a) $${t0} + ${up} - ${down} = ${t0 + up - down}^\\circ\\text{C}$.`,
      `b) $${f0 + 3}${moves.map((m) => (m < 0 ? ` - ${-m}` : ` + ${m}`)).join('')} = ${f0 + 3 + sum(moves)}$: liftul este la ${f0 + 3 + sum(moves) === 0 ? 'parter' : `etajul $${f0 + 3 + sum(moves)}$`}.`,
    ),
    verify: () => f0 + 3 + sum(moves) >= 0,
  }
}

/** The x cancels: x + (…) − (… + x) (p. 27, ex. 16). */
export function iCancelX(rng: Rng): Made {
  const g1 = flat(rng, 3, 1), g2 = flat(rng, 3, 0)
  const k = val(g1) - val(g2)
  const g2t = tex(g2)
  const b = int(rng, 2, 20), c = int(rng, 5, 30), d = int(rng, 2, 9)
  const k2 = -b - c + d
  return {
    text: `Efectuați: a) $x + ${tex(g1)} - (${g2t} + x)$; b) $-${b} - (x + ${c}) - (-${d} - x)$.`,
    solution: lines(
      `a) Desființăm parantezele: o paranteză precedată de $-$ își schimbă toate semnele.`,
      show(`x + ${val(g1) < 0 ? `(${val(g1)})` : val(g1)} - ${par(val(g2))} - x = ${k}`),
      `b) $-${b} - x - ${c} + ${d} + x = ${k2}$`,
    ),
    verify: () => k === val(g1) - val(g2) && k2 === -b - c + d,
  }
}

/** Four integers with signs changed (p. 27, ex. 20). */
export function iSignedValues(rng: Rng): Made {
  const [a, b, c, d] = range(1, 4).map(() => nonZero(rng, -9, 9))
  const pats = shuffle(rng, [
    [1, 1, 1, 1], [1, 1, -1, -1], [1, -1, 1, 1], [1, -1, -1, 1], [1, -1, -1, -1], [-1, 1, 1, -1], [-1, -1, 1, 1], [-1, -1, -1, -1], [-1, 1, -1, 1],
  ]).slice(0, 5)
  const names = ['a', 'b', 'c', 'd'], vs = [a, b, c, d]
  const w = (p: number[]) => p.map((s, i) => `${i === 0 ? (s < 0 ? '-' : '') : s < 0 ? ' - ' : ' + '}${names[i]}`).join('')
  const ww = (p: number[]) => p.map((s, i) => `${i === 0 ? (s < 0 ? '-' : '') : s < 0 ? ' - ' : ' + '}${par(vs[i])}`).join('')
  return {
    text: `Știind că $a = ${a}$, $b = ${b}$, $c = ${c}$ și $d = ${d}$, calculați: ${items(pats.map(w))}.`,
    solution: answers(pats.map((p) => `${w(p)} = ${ww(p)} = ${sum(p.map((s, i) => s * vs[i]))}`)),
    verify: () => pats.length === 5,
  }
}

// ================= level 3: Aprofundare și performanță ***, Supermate **** =================

/** C = {x + y | x ∈ A, y ∈ B} (p. 24, ex. 21). */
export function iSetSum(rng: Rng): Made {
  const a = int(rng, 2, 5), b = int(rng, 0, 3), c = int(rng, 2, 4), d = int(rng, 1, 3)
  const A = range(-a + 1, b), B = range(-c + 1, d)
  const C = ord(A.flatMap((x) => B.map((y) => x + y)))
  const U = ord([...A, ...B]), I = A.filter((x) => B.includes(x)), AC = A.filter((x) => C.includes(x))
  return {
    text: `Se consideră mulțimile $A = \\{x \\in ${Z} \\mid -${a} < x \\le ${b}\\}$, $B = \\{y \\in ${Z} \\mid -${c} < y \\le ${d}\\}$, $C = \\{x + y \\mid x \\in A \\text{ si } y \\in B\\}$. a) Scrieți mulțimile prin enumerarea elementelor. b) Calculați $A \\cup B$, $A \\cap B$ și $A \\cap C$.`,
    solution: lines(
      `a) $A = ${set(A)}$, $B = ${set(B)}$. Cea mai mică sumă este $${A[0]} + ${par(B[0])} = ${C[0]}$, cea mai mare $${b} + ${d} = ${b + d}$, și se obțin toate numerele dintre ele: $C = ${set(C)}$.`,
      `b) $A \\cup B = ${set(U)}$; $A \\cap B = ${set(I)}$; $A \\cap C = ${set(AC)}$.`,
    ),
    verify: () => C.length === C[C.length - 1] - C[0] + 1,
  }
}

/** The sum of the integers from −(n − 1) to n, and of their absolute values (p. 24, ex. 22; p. 27, ex. 21). */
export function iSymRange(rng: Rng): Made {
  const n = int(rng, 50, 2030), m = int(rng, 20, 999)
  return {
    text: `a) Se consideră mulțimea $M = \\{a \\in ${Z} \\mid -${n - 1} \\le a \\le ${n}\\}$. Calculați suma elementelor mulțimii $M$ și arătați că suma valorilor absolute ale elementelor ei este un pătrat perfect. b) Calculați suma tuturor elementelor mulțimilor $M_1 = \\{x \\in ${Z}_+ \\mid -${m} \\le x \\le ${m}\\}$ și $M_2 = \\{x \\in ${Z}_- \\mid -${m} \\le x \\le ${m}\\}$.`,
    solution: lines(
      `a) Numerele opuse se reduc două câte două: $(-${n - 1} + ${n - 1}) + \\ldots + (-1 + 1) + 0 + ${n} = ${n}$.`,
      `Suma modulelor: $2(1 + 2 + \\ldots + ${n - 1}) + ${n} = ${n - 1} \\cdot ${n} + ${n} = ${n} \\cdot ${n} = ${n}^2$, pătrat perfect.`,
      `b) $1 + 2 + \\ldots + ${m} = \\frac{${m} \\cdot ${m + 1}}{2} = ${(m * (m + 1)) / 2}$, iar suma elementelor lui $M_2$ este $${-(m * (m + 1)) / 2}$.`,
    ),
    verify: () => (n - 1) * n + n === n * n,
  }
}

/** Consecutive integers with a given sum, one more negative than positive (p. 24, ex. 24). */
export function iConsecSum(rng: Rng): Made {
  const k = int(rng, 3, 12)
  const xs = range(-k, k - 1)
  return {
    text: `Suma mai multor numere întregi consecutive este $-${k}$. Scrieți numerele, știind că cele negative sunt mai multe cu unul decât cele pozitive.`,
    solution: lines(
      'Dacă sunt $p$ numere pozitive și $p + 1$ negative, consecutive, ele sunt $-(p + 1), \\ldots, -1, 0, 1, \\ldots, p$ (cu tot cu $0$, care nu este nici pozitiv, nici negativ). Opusele se reduc și rămâne $-(p + 1)$.',
      `$-(p + 1) = -${k}$, deci $p = ${k - 1}$: numerele sunt $${xs.join(', ')}$.`,
    ),
    verify: () => sum(xs) === -k,
  }
}

/** The subsets of three elements with a negative sum (p. 24, ex. 25). */
export function iTriples(rng: Rng): Made {
  const A = shuffle(rng, [...shuffle(rng, range(-6, -1)).slice(0, 2), ...shuffle(rng, range(0, 6)).slice(0, 4)])
  const tr: number[][] = []
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) for (let k = j + 1; k < 6; k++) tr.push(ord([A[i], A[j], A[k]]))
  const neg = tr.filter((t) => sum(t) < 0)
  return {
    text: `Se consideră mulțimea $A = \\{${A.join(', ')}\\}$. Scrieți toate submulțimile mulțimii $A$ formate din câte trei elemente a căror sumă să fie un număr negativ.`,
    solution: lines(
      'O sumă negativă cere măcar un număr negativ; încercăm pe rând submulțimile care conțin numerele negative.',
      neg.length ? `${neg.map((t) => `$${set(t)}$ (suma $${sum(t)}$)`).join(', ')}.` : 'Nu există astfel de submulțimi.',
    ),
    verify: () => neg.every((t) => sum(t) < 0),
  }
}

/** The least and the largest sum of five consecutive integers (p. 24, ex. 27). */
export function iConsecFive(rng: Rng): Made {
  const a = int(rng, 2, 9), b = int(rng, 4, 12), c = int(rng, 2, 9), d = int(rng, 4, 9)
  const s5 = (lo: number) => 5 * lo + 10
  return {
    text: `Calculați cea mai mică și apoi cea mai mare sumă a cinci numere întregi consecutive dacă se știe că: a) fiecare termen al sumei este strict mai mare decât $-${a}$ și mai mic sau egal cu $${b}$; b) unul dintre numere este $-${c}$; c) valoarea absolută a fiecărui termen al sumei este strict mai mică decât $${d}$.`,
    solution: lines(
      `a) Cea mai mică: $${range(-a + 1, -a + 5).map(par).join(' + ')} = ${s5(-a + 1)}$; cea mai mare: $${range(b - 4, b).map(par).join(' + ')} = ${s5(b - 4)}$.`,
      `b) Cea mai mică, când $-${c}$ este ultimul: $${s5(-c - 4)}$; cea mai mare, când $-${c}$ este primul: $${s5(-c)}$.`,
      `c) Termenii sunt între $-${d - 1}$ și $${d - 1}$: cea mai mică sumă $${s5(-d + 1)}$, cea mai mare $${s5(d - 5)}$.`,
    ),
    verify: () => sum(range(-a + 1, -a + 5)) === s5(-a + 1) && -d + 5 <= d - 1,
  }
}

/** Alternating sums up to a big number (p. 24, ex. 28; p. 27, ex. 22, 23). */
export function iAltSum(rng: Rng): Made {
  const n = int(rng, 20, 1015)
  const N = 2 * n
  return {
    text: `Calculați: a) $1 - 2 + 3 - 4 + \\ldots + ${N - 1} - ${N}$; b) $-1 + 2 - 3 + 4 - \\ldots - ${N - 1} + ${N}$; c) $2 - 4 + 6 - 8 + \\ldots + ${2 * N - 2} - ${2 * N}$.`,
    solution: lines(
      `a) Grupăm câte doi termeni: $(1 - 2) + (3 - 4) + \\ldots + (${N - 1} - ${N})$; sunt $${n}$ paranteze, fiecare egală cu $-1$, deci suma este $${-n}$.`,
      `b) Este opusa sumei de la a): $${n}$.`,
      `c) Fiecare termen este dublul celui de la a), deci suma este $2 \\cdot (${-n}) = ${-2 * n}$.`,
    ),
    verify: () => n * -1 === -n,
  }
}

/** Gauss sums with signs (p. 27, ex. 15). */
export function iGauss(rng: Rng): Made {
  const n = int(rng, 20, 150), m = n + int(rng, 1, 5)
  const k = int(rng, 20, 150)
  const g = (x: number) => (x * (x + 1)) / 2
  const ev = 2 * Math.floor(n / 2)
  return {
    text: `Efectuați: a) $(1 + 2 + 3 + \\ldots + ${n}) + (-1 - 2 - 3 - \\ldots - ${m})$; b) $-${k} - ${k - 1} - ${k - 2} - \\ldots - 1 + 0 + 1 + 2 + \\ldots + ${k - 2} + ${k - 1}$; c) $(2 + 4 + 6 + \\ldots + ${ev}) + (-1 - 3 - 5 - \\ldots - ${ev - 1})$.`,
    solution: lines(
      `a) Termenii de la $1$ la $${n}$ se reduc cu opusele lor; rămâne $${m - n > 1 ? `${range(n + 1, m).map((x) => `-${x}`).join(' ')} = ` : ''}${-(g(m) - g(n))}$.`,
      `b) Se reduc numerele opuse de la $-${k - 1}$ la $${k - 1}$; rămâne $-${k}$.`,
      `c) Grupăm $(2 - 1) + (4 - 3) + \\ldots + (${ev} - ${ev - 1})$: $${ev / 2}$ paranteze egale cu $1$, deci suma este $${ev / 2}$.`,
    ),
    verify: () => g(n) - g(m) === -sum(range(n + 1, m)),
  }
}

/** The result does not depend on x (p. 24, ex. 29). */
export function iNoX(rng: Rng): Made {
  const k = int(rng, 2, 5), a = int(rng, 2, 9), b = int(rng, 5, 30), c = int(rng, 2, 9), d = int(rng, 2, 12)
  const r = -a + b - k * (c - d)
  return {
    text: `Arătați că rezultatul calculului nu depinde de valoarea lui $x$: $${k}x - ${a} + ${b} - ${k}(${c} - ${d} + x)$.`,
    solution: lines(
      show(`${k}x - ${a} + ${b} - ${k}(${c} - ${d} + x) = ${k}x - ${a} + ${b} - ${k * c} + ${k * d} - ${k}x = ${r}`),
      `Termenii cu $x$ se reduc, deci rezultatul este $${r}$ pentru orice $x$.`,
    ),
    verify: () => [0, 3, -7].every((x) => k * x - a + b - k * (c - d + x) === r),
  }
}

// ================= the kinds =================

export const KINDS: GradeKind[] = [
  {
    id: 'vi-book-int-add', label: 'Adunarea și scăderea numerelor întregi (culegerea Mate 2000+)', topic: 'Algebră', joins: 'vi-integers',
    forms: {
      1: [iAddPairs, iAddMany, iAddAbs, iAddTable, iSubtract, iTableAB, iQuick, iABC, iAlternating, iTemperatureDay],
      2: [iOppositeSum, iChain, iLargestSmallest, iVerify, iBrackets, iOppositeX, iABSums, iStory, iCancelX, iSignedValues],
      3: [iSetSum, iSymRange, iConsecSum, iTriples, iConsecFive, iAltSum, iGauss, iNoX],
    },
  },
]

export { work, tex, grp, flat, val, type Ex }
