// Clubul matematicienilor, grade VIII, part I (Art Klett: Perianu, Fianu, Heuberger), lesson I.1 (pp. 10–15),
// photographed on 22 December 2026. Level by the band of the book: Exersare 1, Consolidare 2, Aprofundare 3.
// Proofs (ex. 27–31) are left out. All join 'viii-sets', after the forms it already has. Each form names its exercise.
import { gcd, int, nonZero, pick, root, shuffle, type Rng } from './tex'
import type { Made } from './generators'
import { N, R, X, Z, asc, fr, lines, q, range, setOf, sgn, show, type Kind8 } from './alg8'

const Q = '\\mathbb{Q}', DIV = '\\,\\vdots\\,', NOTIN = '\\notin'
const truth = (v: boolean) => (v ? 'adevărat' : 'fals')
const divisors = (n: number) => range(1, Math.abs(n)).filter((d) => n % d === 0)
const pm = (l: number[]) => `\\{${l.map((d) => `\\pm ${d}`).join(';\\ ')}\\}`
/** A long list that may break across lines. */
const long = (l: (number | string)[]) => (l.length ? `\\{${l.join(';\\allowbreak\\ ')}\\}` : '\\varnothing')
const isSquare = (n: number) => Number.isInteger(Math.sqrt(n))

// ---------- Exersare ----------

interface El { tex: string; v: number; nat: boolean; int: boolean; rat: boolean }
const whole = (tex: string, v: number): El => ({ tex, v, nat: v >= 0, int: true, rat: true })
const rat = (tex: string, v: number): El => ({ tex, v, nat: false, int: false, rat: true })
const irr = (tex: string, v: number): El => ({ tex, v, nat: false, int: false, rat: false })

/** p. 11, ex. 1 */
export function cmMixedSet(rng: Rng): Made {
  const k = int(rng, 2, 6), a = int(rng, 2, 9), s = pick(rng, [2, 3, 5, 6, 7]), t = pick(rng, [2, 3, 5, 7]), m = int(rng, 2, 7)
  const M = shuffle(rng, [
    whole('0', 0),
    whole(`-${fr(k * a, k)}`, -a),
    whole(`\\sqrt{${m * m}}`, m),
    rat(`-${a},(${t})`, -(a + t / 9)),
    rat(`\\sqrt{\\frac{1}{${m * m}}}`, 1 / m),
    irr(`-2\\sqrt{${s}}`, -2 * Math.sqrt(s)),
    irr(`${m} - \\sqrt{${s}}`, m - Math.sqrt(s)),
    irr('\\frac{\\pi}{2}', Math.PI / 2),
  ])
  const simple = new Map([[`-${fr(k * a, k)}`, `-${a}`], [`\\sqrt{${m * m}}`, `${m}`], [`\\sqrt{\\frac{1}{${m * m}}}`, `\\frac{1}{${m}}`]])
  const of = (p: (e: El) => boolean) => setOf(M.filter(p).map((e) => simple.get(e.tex) ?? e.tex))
  return {
    text: lines(`Fie mulțimea $M = ${setOf(M.map((e) => e.tex))}$. Scrieți, prin enumerarea elementelor, mulțimile:`, `a) $A = \\{x \\in M \\mid x \\in ${N}\\}$`, `b) $B = \\{x \\in M \\mid x \\in ${Z}\\}$`, `c) $C = \\{x \\in M \\mid x \\in ${Q}\\}$`, `d) $D = \\{x \\in M \\mid x ${NOTIN} ${Q}\\}$`, `e) $E = \\{x \\in M \\mid x < 0\\}$`),
    solution: lines(`Întâi aducem numerele la forma simplă: $-${fr(k * a, k)} = -${a}$, $\\sqrt{${m * m}} = ${m}$, $\\sqrt{\\frac{1}{${m * m}}} = \\frac{1}{${m}}$.`, show(`A = ${of((e) => e.nat)}`), show(`B = ${of((e) => e.int)}`), show(`C = ${of((e) => e.rat)}`), show(`D = ${of((e) => !e.rat)}`), show(`E = ${of((e) => e.v < 0)}`)),
    verify: () => M.filter((e) => e.nat).length === 2 && M.filter((e) => e.int).length === 3 && M.filter((e) => e.rat).length === 5,
  }
}

/** p. 11, ex. 2 */
export function cmTruth(rng: Rng): Made {
  const m = int(rng, 1, 5), n = int(rng, m * m + 1, (m + 2) * (m + 2) - 1)
  const s = int(rng, 8, 30), sq = rng() < 0.5 ? s * s : s * s + int(rng, 1, 9)
  const k = int(rng, 4, 12), v = -(k + int(rng, -2, 2))
  const h = int(rng, 2, 5), c = int(rng, h * h + 1, (h + 1) * (h + 1) - 1)
  const p1 = Math.sqrt(n) > m && Math.sqrt(n) <= m + 1, p2 = isSquare(sq), p3 = Math.abs(v) <= k, p4 = !(Math.sqrt(c) > h && Math.sqrt(c) < h + 1)
  return {
    text: lines('Precizați valoarea de adevăr a propozițiilor:', `a) $${root(n)} \\in \\{x \\in ${R} \\mid ${m} < x \\le ${m + 1}\\}$`, `b) $${sq} \\in \\{x \\mid x = k^2,\\ k \\in ${N}\\}$`, `c) $${v} \\in \\{x \\in ${Z} \\mid |x| \\le ${k}\\}$`, `d) $\\sqrt{${c}} ${NOTIN} \\{x \\in ${R} \\mid ${h} < x < ${h + 1}\\}$`),
    solution: lines(`a) $\\sqrt{${n}}$ este între $\\sqrt{${m * m}} = ${m}$ și $\\sqrt{${(m + 2) ** 2}} = ${m + 2}$; ${n <= (m + 1) ** 2 ? 'nu depășește' : 'depășește'} $\\sqrt{${(m + 1) ** 2}} = ${m + 1}$: ${truth(p1)}.`, `b) ${p2 ? `$${sq} = ${s}^2$` : `$${s}^2 < ${sq} < ${s + 1}^2$, deci nu este pătrat perfect`}: ${truth(p2)}.`, `c) $|${v}| = ${-v}$: ${truth(p3)}.`, `d) $${h} < \\sqrt{${c}} < ${h + 1}$, deci numărul aparține mulțimii, iar propoziția este falsă.`),
    verify: () => p4 === false && p3 === (-v <= k),
  }
}

/** p. 11, ex. 4 */
export function cmWhichList(rng: Rng): Made {
  const b = pick(rng, [2, 3]), lo = int(rng, 1, 2), hi = lo + int(rng, 3, 4), from = b ** lo + int(rng, 0, b - 1), to = b ** hi + int(rng, 0, b - 1)
  const A = range(0, 12).filter((x) => b ** x > from && b ** x <= to)
  const p = int(rng, 2, 6), r = int(rng, p + 3, p + 7)
  const B = range(0, 20).filter((x) => x * x > p * p && x * x <= r * r)
  const opts = (L: number[]) => shuffle(rng, [L, [L[0] - 1, ...L], L.slice(0, -1)])
  const oa = opts(A), ob = opts(B), letter = (o: number[][], L: number[]) => 'ABC'[o.indexOf(L)]
  const row = (name: string, o: number[][]) => o.map((l, i) => `**${'ABC'[i]}.** $${name} = ${setOf(l)}$`).join('  ')
  return {
    text: lines(`Fie mulțimile $A = \\{x \\in ${N} \\mid ${from} < ${b}^x \\le ${to}\\}$ și $B = \\{x \\in ${N} \\mid ${p * p} < x^2 \\le ${r * r}\\}$. Alegeți, pentru fiecare, scrierea corectă prin enumerarea elementelor.`, `a) ${row('A', oa)}`, `b) ${row('B', ob)}`),
    solution: lines(`a) Puterile lui ${b} mai mari decât ${from} și cel mult ${to} sunt $${A.map((x) => `${b}^{${x}} = ${b ** x}`).join(',\\ ')}$, deci $A = ${setOf(A)}$: varianta ${letter(oa, A)}.`, `b) Din $${p}^2 < x^2 \\le ${r}^2$ rezultă $${p} < x \\le ${r}$, deci $B = ${setOf(B)}$: varianta ${letter(ob, B)}.`),
    verify: () => A.every((x) => b ** x > from && b ** x <= to) && B.length === r - p,
  }
}

/** p. 11–12, ex. 5 */
export function cmWhichProperty(rng: Rng): Made {
  const d = int(rng, 3, 9), n = int(rng, 6, 14), A = range(0, n).map((k) => d * k)
  const m = int(rng, 2, 6), s = int(rng, 1, m - 1)
  const good = `\\{${d}k \\mid k \\in ${N},\\ k \\le ${n}\\}`
  const oa = shuffle(rng, [good, `\\{${d}k \\mid k \\in ${Z},\\ k \\le ${n}\\}`, `\\{${d}k \\mid k \\in ${N},\\ k < ${n}\\}`])
  const goodB = `\\{${m}k + ${s} \\mid k \\in ${N}\\}`
  const ob = shuffle(rng, [goodB, `\\{${m}k + ${s} \\mid k \\in ${Z}\\}`, `\\{${m}k - ${m - s} \\mid k \\in ${N}\\}`])
  const row = (name: string, o: string[]) => o.map((t, i) => `**${'ABC'[i]}.** $${name} = ${t}$`).join('  ')
  const B = range(0, 3).map((k) => m * k + s)
  return {
    text: lines(`Pentru mulțimile $A = \\{0;\\ ${d};\\ ${2 * d};\\ \\ldots;\\ ${d * n}\\}$ și $B = \\{${B.join(';\\ ')};\\ \\ldots\\}$ alegeți scrierea corectă cu ajutorul unei proprietăți.`, `a) ${row('A', oa)}`, `b) ${row('B', ob)}`),
    solution: lines(`a) Elementele sunt multiplii lui ${d}, de la $${d} \\cdot 0$ la $${d} \\cdot ${n}$: varianta ${'ABC'[oa.indexOf(good)]}. Celelalte conțin și numere negative sau îl pierd pe ${d * n}.`, `b) Primul element este ${s} și apoi se adună ${m}: varianta ${'ABC'[ob.indexOf(goodB)]}. Cu $k \\in ${Z}$ apar numere negative, iar $${m}k - ${m - s}$ începe cu $-${m - s}$.`),
    verify: () => A.length === n + 1 && B[0] === s,
  }
}

/** p. 12, ex. 7 */
export function cmMembership(rng: Rng): Made {
  const a = int(rng, 2, 9), b = int(rng, 1, 9), c = pick(rng, range(2, 9).filter((x) => x !== a && gcd(x, a) === 1)), d = int(rng, 1, 9)
  const inA = (v: number) => v >= b && (v - b) % a === 0, inB = (v: number) => v >= d && (v - d) % c === 0
  const u = a * int(rng, 4, 12) + b + (rng() < 0.5 ? 0 : 1)
  const common = range(20, 200).filter((v) => v !== u && inA(v) && inB(v))
  const other = c * int(rng, 4, 12) + d + (rng() < 0.5 ? 0 : 1)
  const w = common.length && (rng() < 0.5 || other === u) ? pick(rng, common) : other === u ? u + c : other
  const why = (v: number, k: number, r: number, name: string) => ((v - r) % k === 0 ? `$${v} = ${k} \\cdot ${(v - r) / k} + ${r}$, deci $${v} \\in ${name}$` : `$${v} - ${r} = ${v - r}$ nu se împarte la ${k}, deci $${v} ${NOTIN} ${name}$`)
  return {
    text: lines(`Se consideră mulțimile $A = \\{${a}n + ${b} \\mid n \\in ${N}\\}$ și $B = \\{${c}n + ${d} \\mid n \\in ${N}\\}$. Stabiliți valoarea de adevăr a propozițiilor:`, `a) $${u} \\in A \\cup B$`, `b) $${w} \\in A \\cap B$`, `c) $${u} \\in A - B$`),
    solution: lines(`${why(u, a, b, 'A')}; ${why(u, c, d, 'B')}.`, `${why(w, a, b, 'A')}; ${why(w, c, d, 'B')}.`, `a) ${truth(inA(u) || inB(u))}; b) ${truth(inA(w) && inB(w))}; c) ${truth(inA(u) && !inB(u))}.`),
    verify: () => u > b && w > d,
  }
}

/** p. 12, ex. 8 */
export function cmFinite(rng: Rng): Made {
  const all = [
    () => { const a = int(rng, 50, 500); return { s: `\\{x \\in ${N} \\mid x \\le ${a}\\}`, f: true, why: `are ${a + 1} elemente` } },
    () => { const a = int(rng, 50, 500); return { s: `\\{x \\in ${Z} \\mid x \\le ${a}\\}`, f: false, why: 'conține toate numerele întregi negative' } },
    () => { const a = int(rng, 50, 500); return { s: `\\{x \\in ${Q} \\mid 0 \\le x \\le ${a}\\}`, f: false, why: 'între două numere raționale sunt o infinitate de numere raționale' } },
    () => { const a = int(rng, 100, 3000); return { s: `\\{x \\in ${N} \\mid x^2 \\le ${a}\\}`, f: true, why: `$x \\le ${Math.floor(Math.sqrt(a))}$` } },
    () => { const a = int(rng, 2, 9), b = nonZero(rng, -9, 9), c = int(rng, 30, 90); return { s: `\\{x \\in ${Z} \\mid ${X([a, b])} \\ge ${c}\\}`, f: false, why: `$x \\ge ${q(c - b, a)}$, fără margine superioară` } },
    () => { const a = int(rng, 100, 3000); return { s: `\\{x \\in ${Z} \\mid 2^x < ${a}\\}`, f: false, why: 'orice întreg negativ verifică inegalitatea' } },
    () => { const a = int(rng, 2, 9); return { s: `\\{x \\in ${Q} \\mid ${a}x \\in ${Z}\\}`, f: false, why: `conține toate fracțiile $\\frac{k}{${a}}$, $k \\in ${Z}$` } },
    () => { const a = int(rng, 30, 99); return { s: `\\{x \\in ${N} \\mid 2 \\le 3x + 1 \\le ${a}\\}`, f: true, why: `$1 \\le x \\le ${Math.floor((a - 1) / 3)}$` } },
  ]
  const L = shuffle(rng, all).slice(0, 4).map((f) => f())
  return {
    text: lines('Stabiliți dacă următoarele mulțimi sunt finite sau infinite:', ...L.map((e, i) => `${'abcd'[i]}) $${'ABCD'[i]} = ${e.s}$`)),
    solution: lines(...L.map((e, i) => `${'abcd'[i]}) ${e.f ? 'Finită' : 'Infinită'}: ${e.why}.`)),
    verify: () => L.length === 4,
  }
}

// ---------- Consolidare ----------

/** p. 12, ex. 9 */
export function cmImage(rng: Rng): Made {
  // (b^2)^lo < b^x <= (b^3)^hi, with a few x between them
  const b = pick(rng, [2, 3, 5]), hi = int(rng, 4, 12), lo = Math.floor((3 * hi - int(rng, 3, 8)) / 2), m = int(rng, 2, 5), t = nonZero(rng, -11, 11)
  const A = range(2 * lo + 1, 3 * hi), B = A.map((x) => m * x + t)
  return {
    text: `Scrieți prin enumerarea elementelor mulțimile $A = \\{x \\in ${N} \\mid ${b * b}^{${lo}} < ${b}^x \\le ${b ** 3}^{${hi}}\\}$ și $B = \\{${X([m, t])} \\mid x \\in A\\}$.`,
    solution: lines(`Scriem totul cu baza ${b}: $${b}^{${2 * lo}} < ${b}^x \\le ${b}^{${3 * hi}}$, deci $${2 * lo} < x \\le ${3 * hi}$.`, show(`A = ${setOf(A)}`), `Punem fiecare element în $${X([m, t])}$:`, show(`B = ${setOf(B)}`)),
    verify: () => A.length >= 3 && A.every((x) => x > 2 * lo && x <= 3 * hi) && B.length === A.length,
  }
}

/** p. 12, ex. 10 */
export function cmPattern(rng: Rng): Made {
  const d = int(rng, 1, 4), n = int(rng, 6, 9), A = range(1, n).map((k) => `\\frac{${k}}{${k + d}}`)
  const s = pick(rng, [2, 3, 5, 6, 7]), c = int(rng, 4, 6), B = range(1, c).map((k) => `${k === 1 ? '' : k}\\sqrt{${s}}`)
  return {
    text: `Scrieți cu ajutorul unei proprietăți comune elementelor mulțimile $A = ${setOf(A)}$ și $B = ${setOf(B)}$.`,
    solution: lines(`În $A$ numitorul este cu ${d} mai mare decât numărătorul:`, show(`A = \\left\\{\\frac{n}{n + ${d}} \\mid n \\in ${N},\\ 1 \\le n \\le ${n}\\right\\}`), `În $B$ sunt multiplii lui $\\sqrt{${s}}$:`, show(`B = \\{k\\sqrt{${s}} \\mid k \\in ${N},\\ 1 \\le k \\le ${c}\\}`)),
    verify: () => A.length === n && B.length === c,
  }
}

/** p. 12, ex. 11 */
export function cmProgression(rng: Rng): Made {
  const r = int(rng, 3, 9), a = int(rng, 1, r - 1), n = int(rng, 20, 60), last = a + r * n
  const sum = ((a + last) * (n + 1)) / 2, mean2 = a + last, inside = mean2 % 2 === 0 && (mean2 / 2 - a) % r === 0
  const mean = q(mean2, 2)
  return {
    text: lines(`Se consideră mulțimea $A = \\{${a};\\ ${a + r};\\ ${a + 2 * r};\\ \\ldots;\\ ${last}\\}$.`, 'a) Scrieți mulțimea cu ajutorul unei proprietăți comune elementelor sale.', 'b) Determinați cardinalul mulțimii $A$.', 'c) Stabiliți dacă media aritmetică a elementelor mulțimii aparține lui $A$.'),
    solution: lines(`a) $A = \\{${r}k + ${a} \\mid k \\in ${N},\\ k \\le ${n}\\}$.`, `b) $k$ ia valorile de la 0 la ${n}, deci $\\operatorname{card} A = ${n + 1}$.`, `c) Termenii egal depărtați de capete au aceeași sumă, $${a} + ${last} = ${a + last}$, deci media este $${mean}$. ${inside ? `$${mean} = ${r} \\cdot ${(mean2 / 2 - a) / r} + ${a}$, deci aparține lui $A$.` : `Nu este de forma $${r}k + ${a}$, deci nu aparține lui $A$.`}`),
    verify: () => sum === range(0, n).reduce((t, k) => t + r * k + a, 0),
  }
}

/** p. 12, ex. 12 */
export function cmTwoForms(rng: Rng): Made {
  const k = int(rng, 3, 9), m = 2 * k
  const nums = shuffle(rng, [m * int(rng, 12, 60) + k, k * (2 * int(rng, 12, 60)), m * int(rng, 12, 60) + k + int(rng, 1, k - 1)])
  const inA = (v: number) => (v - k) % m === 0, inB = (v: number) => v % k === 0
  return {
    text: lines(`Se consideră mulțimile $A = \\{x \\mid x = ${m}n + ${k},\\ n \\in ${Z}\\}$ și $B = \\{x \\mid x = ${k}n,\\ n \\in ${Z}\\}$.`, `a) Verificați care dintre numerele ${nums.join(', ')} aparțin mulțimii $A$ și care mulțimii $B$.`, 'b) Arătați că $A \\subset B$ și $B \\not\\subset A$.'),
    solution: lines(`a) În $A$ sunt numerele care dau restul ${k} la împărțirea cu ${m}, în $B$ multiplii lui ${k}.`, ...nums.map((v) => `$${v} = ${m} \\cdot ${Math.floor(v / m)}${sgn(v % m)}$: ${inA(v) ? 'aparține lui $A$' : 'nu aparține lui $A$'}, ${inB(v) ? 'aparține lui $B$' : 'nu aparține lui $B$'}.`), `b) $${m}n + ${k} = ${k}(2n + 1)$ este multiplu de ${k}, deci $A \\subset B$. Numărul $${m} = ${k} \\cdot 2$ este în $B$, dar dă restul 0 la împărțirea cu ${m}, deci nu este în $A$.`),
    verify: () => nums.filter(inA).length === 1 && nums.filter(inB).length === 2,
  }
}

/** p. 13, ex. 13 */
export function cmEquationSets(rng: Rng): Made {
  const n = int(rng, 6, 14), x = int(rng, 2, 25), s = (n * (n + 1)) / 2
  const a = int(rng, 2, 9), c = a + int(rng, 2, 6), y = int(rng, 1, 12), b = int(rng, 1, 30), d = (c - a) * y - b
  const u = int(rng, -5, 8), v = nonZero(rng, -6, 6), m = int(rng, 2, 4), p = int(rng, 2, 5)
  return {
    text: lines('Scrieți, prin enumerarea elementelor, mulțimile:', `a) $A = \\{x \\in ${N} \\mid ${X([a, b])} = ${X([c, -d])}\\}$`, `b) $B = \\{(x, y) \\in ${R} \\times ${R} \\mid x + ${m}y = ${u + m * v},\\ ${p}x - y = ${p * u - v}\\}$`, `c) $C = \\{x \\in ${N} \\mid x + 2x + 3x + \\ldots + ${n}x = ${s * x}\\}$`),
    solution: lines(`a) $${c - a}x = ${b + d} \\Rightarrow x = ${y}$, deci $A = \\{${y}\\}$.`, `b) Din a doua ecuație $y = ${p}x${sgn(-(p * u - v))}$; înlocuim în prima și obținem $x = ${u}$, $y = ${v}$, deci $B = \\{(${u},\\ ${v})\\}$.`, `c) $x(1 + 2 + \\ldots + ${n}) = ${s * x} \\Rightarrow ${s}x = ${s * x} \\Rightarrow C = \\{${x}\\}$.`),
    verify: () => a * y + b === c * y - d && range(1, x).length === x && range(1, n).reduce((t, i) => t + i * x, 0) === s * x,
  }
}

/** p. 13, ex. 14 */
export function cmProductPairs(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 2, 6), b = int(rng, 2, 6), n = int(rng, 6, 30), c = n - a * b
    // xy - b x - a y = c  <=>  (x - a)(y - b) = n
    const pairs = divisors(n).flatMap((d) => [[d, n / d], [-d, -n / d]]).map(([s, t]) => [s + a, t + b]).filter(([x, y]) => x >= 0 && y >= 0).sort((p, r) => p[0] - r[0])
    if (pairs.length < 3 || pairs.length > 10 || c === 0) continue
    const list = pairs.map(([x, y]) => `(${x},\\ ${y})`)
    return {
      text: `Determinați elementele mulțimii $A = \\{(x, y) \\in ${N} \\times ${N} \\mid xy - ${b}x - ${a}y = ${c}\\}$.`,
      solution: lines(`Adunăm ${a * b} în ambii membri și dăm factor comun:`, show(`xy - ${b}x - ${a}y + ${a * b} = ${n} \\Leftrightarrow (x - ${a})(y - ${b}) = ${n}`), `$x - ${a} \\ge -${a}$ și $y - ${b} \\ge -${b}$; căutăm printre divizorii întregi ai lui ${n}:`, show(`A = ${long(list)}`)),
      verify: () => pairs.every(([x, y]) => x * y - b * x - a * y === c) && pairs.length === range(0, 80).reduce((t, x) => t + range(0, 80).filter((y) => x * y - b * x - a * y === c).length, 0),
    }
  }
}

/** p. 13, ex. 14 d) */
export function cmLinearPairs(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 2, 5), b = pick(rng, [3, 5, 7, 11].filter((t) => gcd(t, a) === 1)), n = int(rng, 30, 90)
    const pairs = range(0, Math.floor(n / a)).filter((x) => (n - a * x) % b === 0).map((x) => [x, (n - a * x) / b])
    if (pairs.length < 3 || pairs.length > 8) continue
    return {
      text: `Determinați elementele mulțimii $D = \\{(x, y) \\in ${N} \\times ${N} \\mid ${a}x + ${b}y = ${n}\\}$.`,
      solution: lines(`$y = ${fr(`${n} - ${a}x`, b)}$ trebuie să fie număr natural, deci $${a}x \\le ${n}$ și $${n} - ${a}x ${DIV} ${b}$.`, `Prima valoare potrivită este $x = ${pairs[0][0]}$, apoi $x$ crește din ${b} în ${b}:`, show(`D = ${long(pairs.map(([x, y]) => `(${x},\\ ${y})`))}`)),
      verify: () => pairs.every(([x, y]) => a * x + b * y === n && y >= 0),
    }
  }
}

/** p. 13, ex. 15 */
export function cmReducible(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 1, 9), m = int(rng, 2, 5), b = int(rng, 1, 9), p = Math.abs(m * a - b), k = pick(rng, [11, 21, 31, 51, 101])
    // a common divisor of n - a and mn - b divides m(n - a) - (mn - b) = b - ma, which is a prime
    if (![5, 7, 11, 13, 17, 19, 23].includes(p)) continue
    const first = a % p
    const sum = k * first + (p * k * (k - 1)) / 2, many = k >= 20 ? `${k} de` : `${k}`
    return {
      text: `Calculați suma celor mai mici ${many} numere naturale $n$ pentru care fracția $${fr(`n - ${a}`, `${m}n - ${b}`)}$ este reductibilă.`,
      solution: lines(`Un divizor comun $d$ al numerelor $n - ${a}$ și $${m}n - ${b}$ divide și $${m}(n - ${a}) - (${m}n - ${b}) = ${b - m * a}$, deci $d \\in \\{1;\\ ${p}\\}$.`, `Fracția se simplifică doar prin ${p}: $n - ${a} ${DIV} ${p}$, adică $n = ${p}k + ${first}$, $k \\in ${N}$.`, `Cele mai mici ${many} valori: $k = 0, 1, \\ldots, ${k - 1}$.`, show(`S = ${k} \\cdot ${first} + ${p} \\cdot ${fr(`${k - 1} \\cdot ${k}`, 2)} = ${sum}`)),
      verify: () => range(0, p * k + p).filter((n) => gcd(n - a, m * n - b) > 1).slice(0, k).reduce((t, n) => t + n, 0) === sum,
    }
  }
}

/** p. 13, ex. 16 */
export function cmCommonElement(rng: Rng): Made {
  const [a, b, c] = shuffle(rng, [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24, 25, 27, 28, 30, 36, 40, 45]).slice(0, 3)
  const lcm = (x: number, y: number) => (x * y) / gcd(x, y), m = lcm(lcm(a, b), c)
  return {
    text: `Se consideră mulțimile $A = \\left\\{n \\in ${N} \\mid ${fr('n', a)} \\in ${N}\\right\\}$, $B = \\left\\{n \\in ${N} \\mid ${fr('n', b)} \\in ${N}\\right\\}$ și $C = \\left\\{n \\in ${N} \\mid ${fr('n', c)} \\in ${N}\\right\\}$. Aflați cel mai mic număr natural nenul din $A \\cap B \\cap C$.`,
    solution: lines(`$A$, $B$, $C$ sunt mulțimile multiplilor numerelor ${a}, ${b} și ${c}. Cel mai mic multiplu comun nenul este:`, show(`[${a},\\ ${b},\\ ${c}] = ${m}`)),
    verify: () => m % a === 0 && m % b === 0 && m % c === 0 && range(1, m - 1).every((n) => n % a || n % b || n % c),
  }
}

/** p. 13, ex. 18 */
export function cmQuotient(rng: Rng): Made {
  for (;;) {
    const a = pick(rng, [2, 3]), c = nonZero(rng, -5, 5), k = int(rng, 1, 3), r = pick(rng, [3, 5, 7, 11, 13, -3, -5, -7]), b = k * c + r
    if (b === 0 || gcd(a, c) !== 1) continue
    const A = asc(divisors(r).flatMap((d) => [d, -d]).filter((d) => (d - c) % a === 0).map((d) => (d - c) / a))
    if (!A.length) continue
    return {
      text: `Determinați elementele mulțimii $A = \\left\\{x \\in ${Z} \\mid ${fr(X([k * a, b]), X([a, c]))} \\in ${Z}\\right\\}$.`,
      solution: lines('Scoatem întregii din fracție:', show(`${fr(X([k * a, b]), X([a, c]))} = ${k} ${r < 0 ? '-' : '+'} ${fr(Math.abs(r), X([a, c]))}`), `$${X([a, c])}$ divide pe ${Math.abs(r)}:`, show(`${X([a, c])} \\in ${pm(divisors(r))}`), 'Păstrăm valorile pentru care $x$ este întreg:', show(`A = ${setOf(A)}`)),
      verify: () => A.join() === range(-60, 60).filter((x) => Number.isInteger((k * a * x + b) / (a * x + c))).join(),
    }
  }
}

/** p. 14, ex. 19 */
export function cmDigit(rng: Rng): Made {
  for (;;) {
    const d = pick(rng, [3, 6, 9, 12, 25]), h = int(rng, 1, 9), t = int(rng, 0, 9), u = int(rng, 0, 9)
    const pos = int(rng, 0, 2), shape = [h, t, u].map(String)
    shape[pos] = 'a'
    const value = (a: number) => Number(shape.join('').replace('a', String(a)))
    const list = range(pos === 0 ? 1 : 0, 9).filter((a) => value(a) % d === 0)
    if (!list.length || list.length > 4) continue
    const rest = [h, t, u].reduce((s, x, i) => s + (i === pos ? 0 : x), 0)
    const rule = d === 3 || d === 9 ? `Un număr se divide cu ${d} când suma cifrelor se divide cu ${d}: $a + ${rest} ${DIV} ${d}$.`
      : d === 25 ? 'Un număr se divide cu 25 când ultimele două cifre formează 00, 25, 50 sau 75.'
        : d === 6 ? 'Un număr se divide cu 6 când se divide cu 2 și cu 3.'
          : 'Un număr se divide cu 12 când se divide cu 3 și cu 4.'
    return {
      text: `Determinați elementele mulțimii $A = \\{a \\in \\{0;\\ 1;\\ 2;\\ \\ldots;\\ 9\\} \\mid \\overline{${shape.join('')}} ${DIV} ${d}\\}$.`,
      solution: lines(rule, `Numerele care convin: ${list.map(value).join(', ')}.`, show(`A = ${setOf(list)}`)),
      verify: () => list.every((a) => value(a) % d === 0),
    }
  }
}

/** p. 14, ex. 20 */
export function cmDigitPairs(rng: Rng): Made {
  for (;;) {
    const d = pick(rng, [15, 18, 36, 45]), h = int(rng, 1, 9), t = int(rng, 1, 9), tail = rng() < 0.5
    const value = (a: number, b: number) => (tail ? h * 1000 + t * 100 + a * 10 + b : h * 1000 + a * 100 + t * 10 + b)
    const name = tail ? `${h}${t}ab` : `${h}a${t}b`
    const pairs = range(0, 9).flatMap((a) => range(0, 9).filter((b) => value(a, b) % d === 0).map((b) => [a, b]))
    if (pairs.length < 3 || pairs.length > 8) continue
    const [x, y] = d === 15 ? [3, 5] : d === 18 ? [2, 9] : d === 36 ? [4, 9] : [5, 9]
    return {
      text: `Fie $U$ mulțimea cifrelor din baza 10. Determinați numărul de elemente al mulțimii $A = \\{(a, b) \\in U \\times U \\mid \\overline{${name}} ${DIV} ${d}\\}$.`,
      solution: lines(`$${d} = ${x} \\cdot ${y}$, cu ${x} și ${y} prime între ele, deci numărul trebuie să se dividă cu ${x} și cu ${y}.`, `Alegem întâi $b$ din condiția pentru ${x}, apoi $a$ din condiția pentru ${y}:`, show(`A = ${long(pairs.map(([a, b]) => `(${a},\\ ${b})`))}`), show(`\\operatorname{card} A = ${pairs.length}`)),
      verify: () => pairs.every(([a, b]) => value(a, b) % d === 0),
    }
  }
}

/** p. 14, ex. 21 */
export function cmDigitRoot(rng: Rng): Made {
  for (;;) {
    const k = pick(rng, [2, 3, 5, 6, 7]), h = int(rng, 1, 9), t = int(rng, 0, 9)
    const A = range(0, 9).filter((x) => { const n = h * 100 + x * 10 + t; return n % k === 0 && isSquare(n / k) })
    const lead = int(rng, 1, 9), B = range(0, 9).filter((x) => isSquare((lead * 10 + x) / k) || isSquare((lead * 10 + x) * k))
    if (!A.length || A.length > 3 || !B.length || B.length > 3) continue
    const name = `\\overline{${h}a${t}}`, nameB = `\\overline{${lead}a}`
    return {
      text: lines('Fie $U = \\{0;\\ 1;\\ 2;\\ \\ldots;\\ 9\\}$. Scrieți, prin enumerarea elementelor, mulțimile:', `a) $A = \\left\\{a \\in U \\mid \\sqrt{${fr(name, k)}} \\in ${N}\\right\\}$`, `b) $B = \\left\\{a \\in U \\mid \\sqrt{${fr(nameB, k)}} \\in ${Q}\\right\\}$`),
      solution: lines(`a) $${fr(name, k)}$ trebuie să fie pătrat perfect, adică $${name} = ${k} \\cdot p^2$: ${A.map((x) => { const n = h * 100 + x * 10 + t; return `$${n} = ${k} \\cdot ${Math.sqrt(n / k)}^2$` }).join(', ')}.`, show(`A = ${setOf(A)}`), `b) Rădăcina dintr-o fracție este rațională când $${nameB} \\cdot ${k}$ este pătrat perfect: ${B.map((x) => `$${lead * 10 + x} \\cdot ${k} = ${Math.sqrt((lead * 10 + x) * k)}^2$`).join(', ')}.`, show(`B = ${setOf(B)}`)),
      verify: () => B.every((x) => isSquare((lead * 10 + x) * k)) && A.every((x) => isSquare((h * 100 + x * 10 + t) / k)),
    }
  }
}

// ---------- Aprofundare ----------

/** p. 14, ex. 22 */
export function cmSquaresInProgression(rng: Rng): Made {
  for (;;) {
    const m = pick(rng, [3, 4, 5, 6, 7, 8]), r = int(rng, 1, m - 1), count = int(rng, 4, 6)
    const roots = range(0, 60).filter((k) => (k * k) % m === r && k * k >= r).slice(0, count)
    if (roots.length < count) continue
    return {
      text: lines(`Se consideră mulțimile $A = \\{${r};\\ ${r + m};\\ ${r + 2 * m};\\ ${r + 3 * m};\\ \\ldots\\}$ și $C = \\{k^2 \\mid k \\in ${N}\\}$.`, 'a) Scrieți mulțimea $A$ cu ajutorul unei proprietăți comune elementelor sale.', `b) Determinați cele mai mici ${count} elemente ale mulțimii $A \\cap C$.`),
      solution: lines(`a) $A = \\{${m}n + ${r} \\mid n \\in ${N}\\}$.`, `b) Căutăm pătratele care dau restul ${r} la împărțirea cu ${m}. Restul lui $k^2$ depinde doar de restul lui $k$; convin resturile $${setOf(range(0, m - 1).filter((t) => (t * t) % m === r))}$.`, show(`${setOf(roots.map((k) => k * k))}`)),
      verify: () => roots.every((k) => (k * k - r) % m === 0),
    }
  }
}

/** p. 14, ex. 23 */
export function cmPowerCount(rng: Rng): Made {
  const b = pick(rng, [2, 3, 5]), s = int(rng, 1, 3), n = int(rng, 2, b === 2 ? 9 : b === 3 ? 6 : 4), coef = b ** s - 1, card = coef * b ** n + 1
  return {
    text: `Determinați numărul natural $n$ pentru care mulțimea $A = \\{x \\in ${N} \\mid ${b}^n \\le x \\le ${b}^{n + ${s}}\\}$ are ${card % 100 === 0 || card % 100 >= 20 ? `${card} de` : card} elemente.`,
    solution: lines('Numerele naturale de la un capăt la altul, cu ambele capete, sunt diferența lor plus 1:', show(`${b}^{n + ${s}} - ${b}^n + 1 = ${card} \\Rightarrow ${b}^n(${b}^{${s}} - 1) = ${card - 1}`), show(`${coef > 1 ? `${b}^n = ${b ** n}` : `${b}^n = ${card - 1}`} \\Rightarrow n = ${n}`)),
    verify: () => range(b ** n, b ** (n + s)).length === card,
  }
}

/** p. 14, ex. 24 */
export function cmTelescoping(rng: Rng): Made {
  const n = int(rng, 8, 99), k = 2
  const sum = q(n, n + 1), prod = q(2, (n + 1) * (n + 2))
  return {
    text: lines(`Se dau mulțimile $A = \\left\\{${fr(1, 'n(n + 1)')} \\mid n \\in ${N}^*,\\ n \\le ${n}\\right\\}$ și $B = \\left\\{${fr('n', 'n + 2')} \\mid n \\in ${N}^*,\\ n \\le ${n}\\right\\}$.`, 'a) Stabiliți câte elemente are fiecare mulțime.', 'b) Comparați suma elementelor mulțimii $A$ cu produsul elementelor mulțimii $B$.'),
    solution: lines(`a) Fiecare valoare a lui $n$ dă alt element, deci $\\operatorname{card} A = \\operatorname{card} B = ${n}$.`, `b) Folosim $${fr(1, 'n(n + 1)')} = ${fr(1, 'n')} - ${fr(1, 'n + 1')}$:`, show(`S = 1 - ${fr(1, n + 1)} = ${sum}`), 'În produs se simplifică factorii de la numărător cu cei de la numitor:', show(`P = ${fr(1, 3)} \\cdot ${fr(2, 4)} \\cdot ${fr(3, 5)} \\cdot \\ldots \\cdot ${fr(n, n + 2)} = ${fr('1 \\cdot 2', `${n + 1} \\cdot ${n + 2}`)} = ${prod}`), 'Deci $S > P$.'),
    verify: () => Math.abs(range(1, n).reduce((t, i) => t * (i / (i + k)), 1) - 2 / ((n + 1) * (n + 2))) < 1e-12 && n / (n + 1) > 2 / ((n + 1) * (n + 2)),
  }
}

/** p. 14, ex. 25 */
export function cmMultiplesRange(rng: Rng): Made {
  const m = int(rng, 3, 9), start = int(rng, 11, 60), c = int(rng, 8, 30)
  const first = Math.ceil(start / m), lo = m * (first + c - 1), hi = lo + m - 1
  return {
    text: `Se consideră mulțimile $A = \\{x \\in ${N} \\mid ${start} \\le x \\le a\\}$ și $B = \\{x \\in ${N} \\mid x ${DIV} ${m}\\}$. Determinați numerele naturale $a$ pentru care mulțimea $A \\cap B$ are ${c >= 20 ? `${c} de` : c} elemente.`,
    solution: lines(`Primul multiplu al lui ${m} mai mare sau egal cu ${start} este $${m} \\cdot ${first} = ${m * first}$.`, `Al ${c}-lea este $${m} \\cdot ${first + c - 1} = ${lo}$, iar următorul este ${lo + m}.`, `Deci $${lo} \\le a < ${lo + m}$:`, show(`a \\in ${setOf(range(lo, hi))}`)),
    verify: () => [lo - 1, lo, hi, hi + 1].map((a) => range(start, a).filter((x) => x % m === 0).length).join() === [c - 1, c, c, c + 1].join(),
  }
}

/** p. 14, ex. 26 */
export function cmDigitCount(rng: Rng): Made {
  const d = int(rng, 1, 9), h = int(rng, 2, 9), e = int(rng, 1, 9), lim = 100 * h + e
  const count = range(0, lim - 1).filter((n) => String(n).includes(String(d))).length
  // full hundreds 0 … h - 1, then h00 … lim - 1
  const full = h > d ? (h - 1) * 19 + 100 : h * 19
  const tail = h === d ? e : d < e ? 1 : 0
  return {
    text: `Aflați câte numere naturale mai mici decât ${lim} au cel puțin o cifră egală cu ${d}.`,
    solution: lines(`Într-o sută care nu începe cu ${d} sunt 19 numere cu cifra ${d} (10 cu ea la zeci, 10 la unități, unul numărat de două ori).`, h > d ? `Din primele ${h} sute, una începe cu ${d} și are toate cele 100 de numere: $${h - 1} \\cdot 19 + 100 = ${full}$.` : `În primele ${h} sute: $${h} \\cdot 19 = ${full}$.`, `De la ${100 * h} la ${lim - 1}: ${h === d ? `toate încep cu ${d}, deci ${tail}` : tail ? `doar ${100 * h + d}` : 'niciunul'}.`, show(`${full} + ${tail} = ${count}`)),
    verify: () => full + tail === count,
  }
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm-sets', joins: 'viii-sets', label: '', topic: 'Algebră', forms: {
      1: [cmMixedSet, cmTruth, cmWhichList, cmWhichProperty, cmMembership, cmFinite],
      2: [cmImage, cmPattern, cmProgression, cmTwoForms, cmEquationSets, cmProductPairs, cmLinearPairs, cmReducible, cmCommonElement, cmQuotient, cmDigit, cmDigitPairs, cmDigitRoot],
      3: [cmSquaresInProgression, cmPowerCount, cmTelescoping, cmMultiplesRange, cmDigitCount],
    },
  },
]
