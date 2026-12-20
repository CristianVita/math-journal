// Grade VII after the workbook "Mate 2000+ Consolidare" (Paralela 45), photographed by the user: the self-evaluation tests
// that have no answers in the book and were left out of the earlier files, one form each (new file, so that the numbering
// of the forms already saved on worksheets does not change). All join an existing kind of "cu puișorul" through `joins`.
// - p. 20, III.2 (`telescopingSteps`, level 3, joins `vii-real-add-sub`): √(c·[Σ a/(k(k+a)) − Σ b/(k(k+b))]), the sums with
//   other steps than 1 telescope to 1 − 1/Q and 1 − 1/P. The book prints 74·77 and 77·80, which do not fit one progression
//   (the answer 1/20 comes out only with 1/75 and 1/80): the forms here use consistent terms.
// - p. 20, III.4 (`sumSquare`, level 3, joins `vii-square-roots`): c·Σ 1/(k(k+1)) over 1/(1+2+…+N) is (m·N)² (book: N = 2019).
// - p. 27, II.4 (`periodicProportion`, level 2, joins `vii-square-roots`): x/√A = √B/√C with periodic decimals A, B; the book
//   gives the four choices, the form asks for the value.
// - p. 28, III.3 (`powersOfBase`, level 3, joins `vii-real-mul-div`): c1·b^(2n+e+2) − c2·b^(2n+e+1) − c3·b^(2n+e) is the
//   square of an odd number (book: 6·3^(2n+4) − 12·3^(2n+3) − 9·3^(2n+2)).
// - p. 103, II.4 (`diagonalsRatio`, `sideDiagonalAngle`, level 2, joins `vii-rectangle`): 2·NP = MP gives ∢POQ = 120°; the
//   second form gives the angle between a side and a diagonal.
// Left out: p. 28 ex. 2 and 4 (digits a, b, c for which a root is rational: a search over digits, no formula to vary).
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, pick, type Rng } from './tex'
import { plane, type Pt } from '../models/figure'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const show = (t: string) => `$$${t}$$`
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b))
const rt = (n: number) => Math.round(Math.sqrt(n))
const isSq = (n: number) => n >= 0 && rt(n) * rt(n) === n
const frac = (n: number, d: number) => {
  const g = gcd(n, d)
  return d / g === 1 ? `${n / g}` : `\\frac{${n / g}}{${d / g}}`
}
const an = (s: string) => `\\sphericalangle ${s}`

// ───────────────────────────── p. 20, III.2 ─────────────────────────────

interface Tel { a: number; b: number; m: number; n: number; c: number }
/** a, b the steps; m, n the numbers of terms; c the factor under the root. A − B = 1/P − 1/Q, P = 1 + b·n, Q = 1 + a·m, and c(Q − P)/(PQ) is a square. */
const TEL: Tel[] = []
for (let a = 2; a <= 5; a++) for (let b = 2; b <= 5; b++) {
  if (a === b) continue
  for (let m = 4; m <= 45; m++) for (let n = 4; n <= 45; n++) {
    const Q = 1 + a * m, P = 1 + b * n
    if (Q <= P) continue
    for (const c of [2, 3, 5, 6, 7, 10]) {
      const N = c * (Q - P), D = P * Q, g = gcd(N, D)
      if (isSq(N / g) && isSq(D / g)) TEL.push({ a, b, m, n, c })
    }
  }
}
const TEL_BOOK = TEL.filter((t) => t.a === 3 && t.b === 2)

const telTerm = (s: number, i: number) => `\\frac{${s}}{${1 + (i - 1) * s} \\cdot ${1 + i * s}}`
const telSum = (s: number, m: number) => `${[1, 2, 3].map((i) => telTerm(s, i)).join(' + ')} + \\ldots + ${telTerm(s, m)}`
const telSteps = (s: number, m: number, name: string) =>
  `$${name} = \\left(1 - \\frac{1}{${1 + s}}\\right) + \\left(\\frac{1}{${1 + s}} - \\frac{1}{${1 + 2 * s}}\\right) + \\ldots + \\left(\\frac{1}{${1 + (m - 1) * s}} - \\frac{1}{${1 + m * s}}\\right) = 1 - \\frac{1}{${1 + m * s}}$`

/** p. 20, III.2: the two sums with steps a and b telescope */
export function telescopingSteps(rng: Rng): Made {
  const { a, b, m, n, c } = rng() < 0.6 && TEL_BOOK.length > 0 ? pick(rng, TEL_BOOK) : pick(rng, TEL)
  const Q = 1 + a * m, P = 1 + b * n, N = c * (Q - P), D = P * Q, g = gcd(N, D)
  const rn = rt(N / g), rd = rt(D / g)
  return {
    text: lines('Calculați valoarea numărului:', show(`x = \\sqrt{${c}\\left[\\left(${telSum(a, m)}\\right) - \\left(${telSum(b, n)}\\right)\\right]}`)),
    solution: lines(
      `Descompunem fiecare termen: $\\frac{s}{k(k+s)} = \\frac{1}{k} - \\frac{1}{k+s}$, unde $s$ este pasul sumei. Termenii din mijloc se reduc doi câte doi.`,
      telSteps(a, m, 'A'),
      telSteps(b, n, 'B'),
      `$A - B = \\frac{1}{${P}} - \\frac{1}{${Q}} = \\frac{${Q} - ${P}}{${P} \\cdot ${Q}} = \\frac{${Q - P}}{${P * Q}}$.`,
      `$x^2 = ${c} \\cdot \\frac{${Q - P}}{${P * Q}} = ${frac(N, D)}$, deci $x = ${rd === 1 ? `${rn}` : `\\frac{${rn}}{${rd}}`}$.`,
    ),
    verify: () => {
      let A = 0, B = 0
      for (let i = 1; i <= m; i++) A += a / ((1 + (i - 1) * a) * (1 + i * a))
      for (let i = 1; i <= n; i++) B += b / ((1 + (i - 1) * b) * (1 + i * b))
      return A > B && near(Math.sqrt(c * (A - B)), rn / rd)
    },
    noFig: true,
  }
}

// ───────────────────────────── p. 20, III.4 ─────────────────────────────

/** p. 20, III.4: c·(1/(1·2) + … + 1/(N(N+1))) divided by 1/(1 + 2 + … + N) is (m·N)², c = 2m² */
export function sumSquare(rng: Rng): Made {
  const N = int(rng, 8, 2999), k = int(rng, 1, 3), c = 2 * k * k, T = (N * (N + 1)) / 2
  return {
    text: lines(
      'Arătați că numărul $x$ de mai jos este pătratul unui număr natural:',
      show(`x = \\frac{${c}\\left(\\frac{1}{1 \\cdot 2} + \\frac{1}{2 \\cdot 3} + \\frac{1}{3 \\cdot 4} + \\ldots + \\frac{1}{${N - 1} \\cdot ${N}} + \\frac{1}{${N} \\cdot ${N + 1}}\\right)}{\\frac{1}{1 + 2 + 3 + 4 + \\ldots + ${N}}}`),
    ),
    solution: lines(
      `Fiecare termen se descompune: $\\frac{1}{k(k+1)} = \\frac{1}{k} - \\frac{1}{k+1}$, deci suma din paranteză este $\\left(1 - \\frac{1}{2}\\right) + \\left(\\frac{1}{2} - \\frac{1}{3}\\right) + \\ldots + \\left(\\frac{1}{${N}} - \\frac{1}{${N + 1}}\\right) = 1 - \\frac{1}{${N + 1}} = \\frac{${N}}{${N + 1}}$.`,
      `Suma lui Gauss: $1 + 2 + 3 + \\ldots + ${N} = \\frac{${N} \\cdot ${N + 1}}{2} = ${T}$.`,
      `$x = ${c} \\cdot \\frac{${N}}{${N + 1}} : \\frac{1}{${T}} = ${c} \\cdot \\frac{${N}}{${N + 1}} \\cdot \\frac{${N} \\cdot ${N + 1}}{2} = ${c / 2} \\cdot ${N}^2 = ${k === 1 ? `${N}^2` : `${k}^2 \\cdot ${N}^2 = (${k} \\cdot ${N})^2 = ${k * N}^2`}$.`,
      `Deci $x = ${k * N}^2$ este pătratul numărului natural $${k * N}$.`,
    ),
    verify: () => {
      let S = 0, G = 0
      for (let i = 1; i <= N; i++) { S += 1 / (i * (i + 1)); G += i }
      const x = (c * S) / (1 / G)
      return Math.abs(x - (k * N) ** 2) < 1e-6 * (k * N) ** 2 && G === T
    },
    noFig: true,
  }
}

// ───────────────────────────── p. 27, II.4 ─────────────────────────────

/** roots t whose square t² = 900·I + 9·ab + c is the periodic decimal I,ab(c) with c ≠ 0 (t not a multiple of 3) */
const PERIODIC_ROOTS = Array.from({ length: 56 }, (_, i) => i + 4).filter((t) => t % 3 !== 0)
const FINITE_ROOTS = Array.from({ length: 89 }, (_, i) => i + 11).filter((u) => u % 10 !== 0)
interface Per { tex: string; conv: string; value: number }
function periodic(t: number): Per {
  const T = t * t, I = Math.floor(T / 900), R = T % 900, ab = Math.floor(R / 9), c = R % 9
  const abs = String(ab).padStart(2, '0')
  return {
    tex: `${I}{,}${abs}(${c})`,
    conv: `\\frac{${I * 1000 + ab * 10 + c} - ${I * 100 + ab}}{900} = \\frac{${T}}{900}`,
    value: I + ab / 100 + c / 900,
  }
}

/** p. 27, II.4: x / √A = √B / √C with periodic A and B, finite C */
export function periodicProportion(rng: Rng): Made {
  const ta = pick(rng, PERIODIC_ROOTS), tb = pick(rng, PERIODIC_ROOTS.filter((r) => r !== ta)), u = pick(rng, FINITE_ROOTS)
  const A = periodic(ta), B = periodic(tb), Ctex = `0{,}${String(u * u).padStart(4, '0')}`
  const num = ta * tb, den = 9 * u
  return {
    text: `Aflați valoarea lui $x$ din proporția $\\frac{x}{\\sqrt{${A.tex}}} = \\frac{\\sqrt{${B.tex}}}{\\sqrt{${Ctex}}}$.`,
    solution: lines(
      `Scriem zecimalele ca fracții: $${A.tex} = ${A.conv}$, $${B.tex} = ${B.conv}$ și $${Ctex} = \\frac{${u * u}}{10000}$.`,
      `$\\sqrt{${A.tex}} = \\sqrt{\\frac{${ta * ta}}{900}} = \\frac{${ta}}{30}$, $\\sqrt{${B.tex}} = \\frac{${tb}}{30}$, $\\sqrt{${Ctex}} = \\frac{${u}}{100}$.`,
      `$x = \\sqrt{${A.tex}} \\cdot \\frac{\\sqrt{${B.tex}}}{\\sqrt{${Ctex}}} = \\frac{${ta}}{30} \\cdot \\frac{${tb}}{30} : \\frac{${u}}{100} = \\frac{${ta} \\cdot ${tb} \\cdot 100}{900 \\cdot ${u}} = \\frac{${num}}{${den}}${frac(num, den) === `\\frac{${num}}{${den}}` ? '' : ` = ${frac(num, den)}`}$.`,
    ),
    verify: () => {
      const x = Math.sqrt(A.value) * Math.sqrt(B.value) / Math.sqrt((u * u) / 10000)
      return near(x, num / den) && near(x / Math.sqrt(A.value), Math.sqrt(B.value) / Math.sqrt((u * u) / 10000)) && near(A.value, (ta * ta) / 900) && near(B.value, (tb * tb) / 900)
    },
    noFig: true,
  }
}

// ───────────────────────────── p. 28, III.3 ─────────────────────────────

interface Pow { b: number; c1: number; c2: number; c3: number; s: number }
const POW: Pow[] = []
for (const b of [3, 5, 7]) for (let c1 = 2; c1 <= 12; c1++) for (let c2 = 2; c2 <= 15; c2++) for (let c3 = 2; c3 <= 15; c3++) {
  const v = c1 * b * b - c2 * b - c3
  if (v > 1 && isSq(v) && rt(v) % 2 === 1) POW.push({ b, c1, c2, c3, s: rt(v) })
}
const POW_THREE = POW.filter((p) => p.b === 3)

/** p. 28, III.3: c1·b^(2n+e+2) − c2·b^(2n+e+1) − c3·b^(2n+e) = s²·b^(2n+e) with s odd */
export function powersOfBase(rng: Rng): Made {
  const { b, c1, c2, c3, s } = rng() < 0.7 ? pick(rng, POW_THREE) : pick(rng, POW)
  const e = pick(rng, [2, 4, 6]), v = s * s, h = e / 2
  const x = `2n+${e}`
  return {
    text: lines(
      `Se consideră numărul $a = ${c1} \\cdot ${b}^{2n+${e + 2}} - ${c2} \\cdot ${b}^{2n+${e + 1}} - ${c3} \\cdot ${b}^{${x}}$, unde $n \\in \\mathbb{N}$.`,
      'a) Arătați că $a$ este pătratul unui număr natural, pentru orice $n \\in \\mathbb{N}$.',
      'b) Arătați că $\\sqrt{a}$ este un număr natural impar, pentru orice $n \\in \\mathbb{N}$.',
    ),
    solution: lines(
      `a) Scoatem factor comun $${b}^{${x}}$: $a = ${c1} \\cdot ${b}^{${x}} \\cdot ${b}^2 - ${c2} \\cdot ${b}^{${x}} \\cdot ${b} - ${c3} \\cdot ${b}^{${x}} = ${b}^{${x}} \\cdot (${c1} \\cdot ${b * b} - ${c2} \\cdot ${b} - ${c3}) = ${b}^{${x}} \\cdot (${c1 * b * b} - ${c2 * b} - ${c3}) = ${b}^{${x}} \\cdot ${v}$.`,
      `Cum $${v} = ${s}^2$ și $${b}^{${x}} = (${b}^{n+${h}})^2$, obținem $a = ${s}^2 \\cdot (${b}^{n+${h}})^2 = (${s} \\cdot ${b}^{n+${h}})^2$, pătratul numărului natural $${s} \\cdot ${b}^{n+${h}}$.`,
      `b) $\\sqrt{a} = ${s} \\cdot ${b}^{n+${h}}$. Numerele $${s}$ și $${b}$ sunt impare, iar o putere a unui număr impar și produsul a două numere impare sunt impare, deci $\\sqrt{a}$ este număr natural impar, pentru orice $n$.`,
    ),
    verify: () => {
      for (let n = 0; n <= 8; n++) {
        const B = BigInt(b), k = BigInt(2 * n + e)
        const a = BigInt(c1) * B ** (k + 2n) - BigInt(c2) * B ** (k + 1n) - BigInt(c3) * B ** k
        const r = BigInt(s) * B ** BigInt(n + h)
        if (a !== r * r || r % 2n !== 1n || a <= 0n) return false
      }
      return true
    },
    noFig: true,
  }
}

// ───────────────────────────── p. 103, II.4 ─────────────────────────────

/** the rectangle v0 v1 v2 v3 with the sides w (v0v1) and h (v1v2) and its centre O */
function rectangle(nm: string[], w: number, h: number): Record<string, Pt> {
  return { [nm[0]]: [0, 0], [nm[1]]: [w, 0], [nm[2]]: [w, h], [nm[3]]: [0, h], O: [w / 2, h / 2] }
}
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
function angleAt(v: Pt, a: Pt, b: Pt): number {
  const u = [a[0] - v[0], a[1] - v[1]], w = [b[0] - v[0], b[1] - v[1]]
  return (Math.atan2(Math.abs(u[0] * w[1] - u[1] * w[0]), u[0] * w[0] + u[1] * w[1]) * 180) / Math.PI
}
const rectFig = (p: Record<string, Pt>, nm: string[], asked: string) =>
  plane(p, 220, { s: `${nm.join('-')}-${nm[0]} ${nm[0]}-${nm[2]} ${nm[1]}-${nm[3]}`, dot: 'O', ang: [asked] })

/** p. 103, II.4: the diagonal is twice a side: the triangle of that side and O is equilateral */
export function diagonalsRatio(rng: Rng): Made {
  const nm = pick(rng, ['MNPQ', 'ABCD']).split(''), i = int(rng, 0, 3), j = int(rng, 0, 3), style = int(rng, 0, 2), s = int(rng, 3, 40)
  const d1 = nm[0] + nm[2], d2 = nm[1] + nm[3], first = rng() < 0.5 ? [d1, d2] : [d2, d1], diag = rng() < 0.5 ? d1 : d2
  const side = nm[i] + nm[(i + 1) % 4], asked = `${nm[j]}O${nm[(j + 1) % 4]}`, tri = `${nm[i]}O${nm[(i + 1) % 4]}`
  const ang = (j - i) % 2 === 0 ? 60 : 120
  const given = style === 0
    ? `$2 \\cdot ${side} = ${diag}$`
    : style === 1
      ? `$${side} = ${s}$ cm și $${diag} = ${2 * s}$ cm`
      : `latura $${side}$ este jumătate din diagonala $${diag}$`
  const k = s // the scale of the drawing in cm
  const [w, h] = i % 2 === 0 ? [k, k * Math.sqrt(3)] : [k * Math.sqrt(3), k]
  const p = rectangle(nm, w, h)
  const why = j === i
    ? `$${an(asked)} = ${an(tri)} = 60^\\circ$.`
    : (j - i) % 2 === 0
      ? `$${an(asked)} = ${an(tri)} = 60^\\circ$ (unghiuri opuse la vârf).`
      : `$${an(asked)} = 180^\\circ - ${an(tri)} = 180^\\circ - 60^\\circ = 120^\\circ$ (unghiuri adiacente suplementare).`
  return {
    text: `În dreptunghiul $${nm.join('')}$, $\\{O\\} = ${first[0]} \\cap ${first[1]}$. Știind că ${given}, aflați măsura unghiului $${asked}$.`,
    solution: lines(
      `Diagonalele dreptunghiului sunt congruente și se înjumătățesc: $O${nm[0]} = O${nm[1]} = O${nm[2]} = O${nm[3]} = \\frac{${diag}}{2}$. Cum $${side}$ este jumătate din diagonala $${diag}$, avem $${side} = O${nm[i]} = O${nm[(i + 1) % 4]}$.`,
      `Triunghiul $${tri}$ are toate laturile congruente, deci este echilateral: $${an(tri)} = 60^\\circ$.`,
      why,
      `Deci $${an(asked)} = ${ang}^\\circ$.`,
    ),
    verify: () => near(dist(p[nm[0]], p[nm[2]]), 2 * dist(p[nm[i]], p[nm[(i + 1) % 4]])) && near(dist(p[diag[0]], p[diag[1]]), 2 * dist(p[nm[i]], p[nm[(i + 1) % 4]]))
      && near(dist(p[nm[1]], p[nm[3]]), dist(p[nm[0]], p[nm[2]])) && near(angleAt(p.O, p[nm[j]], p[nm[(j + 1) % 4]]), ang)
      && (style !== 1 || near(dist(p[nm[i]], p[nm[(i + 1) % 4]]), s)),
    fig: rectFig(p, nm, asked),
  }
}

/** p. 103, II.4, related: the angle between a side and a diagonal is given, the angle between the diagonals is asked */
export function sideDiagonalAngle(rng: Rng): Made {
  const nm = pick(rng, ['MNPQ', 'ABCD']).split(''), i = int(rng, 0, 3), j = int(rng, 0, 3)
  const al = pick(rng, [20, 25, 30, 35, 40, 50, 55, 60, 65, 70])
  const d1 = nm[0] + nm[2], d2 = nm[1] + nm[3], first = rng() < 0.5 ? [d1, d2] : [d2, d1]
  const given = `${nm[(i + 1) % 4]}${nm[i]}${nm[(i + 2) % 4]}`, asked = `${nm[j]}O${nm[(j + 1) % 4]}`, tri = `${nm[i]}O${nm[(i + 1) % 4]}`
  const t = Math.tan((al * Math.PI) / 180)
  const [w, h] = i % 2 === 0 ? [1, t] : [t, 1]
  const p = rectangle(nm, w, h)
  const same = (j - i) % 2 === 0, ans = same ? 180 - 2 * al : 2 * al
  return {
    text: `În dreptunghiul $${nm.join('')}$, $\\{O\\} = ${first[0]} \\cap ${first[1]}$ și $${an(given)} = ${al}^\\circ$. Calculați măsura unghiului $${asked}$.`,
    solution: lines(
      `Diagonalele dreptunghiului sunt congruente și se înjumătățesc, deci $O${nm[i]} = O${nm[(i + 1) % 4]}$: triunghiul $${tri}$ este isoscel cu baza $${nm[i]}${nm[(i + 1) % 4]}$.`,
      `$${an(`O${nm[i]}${nm[(i + 1) % 4]}`)} = ${an(given)} = ${al}^\\circ$, deci $${an(tri)} = 180^\\circ - 2 \\cdot ${al}^\\circ = ${180 - 2 * al}^\\circ$.`,
      same
        ? `$${an(asked)}$ este ${j === i ? 'chiar acest unghi' : `opus la vârf cu $${an(tri)}$`}: $${an(asked)} = ${ans}^\\circ$.`
        : `$${an(asked)}$ și $${an(tri)}$ sunt unghiuri adiacente suplementare: $${an(asked)} = 180^\\circ - ${180 - 2 * al}^\\circ = ${ans}^\\circ$.`,
    ),
    verify: () => near(angleAt(p[nm[i]], p[nm[(i + 1) % 4]], p[nm[(i + 2) % 4]]), al) && near(angleAt(p.O, p[nm[j]], p[nm[(j + 1) % 4]]), ans)
      && near(dist(p[nm[0]], p[nm[2]]), dist(p[nm[1]], p[nm[3]])),
    fig: rectFig(p, nm, asked),
  }
}

// ───────────────────────────── p. 19, I.5 and p. 27, I.6 (variants the earlier files could not reach) ─────────────────────────────

/** p. 19, I.5: x = sqrt(2(1 + 2 + … + n) − c), c natural, 2(1 + … + n) − c a square (book: n = 80, c = 6399, x = 9) */
export function doubledSumMinus(rng: Rng): Made {
  let n = 0, mm = 0, c = 0
  for (let i = 0; i < 400; i++) {
    n = int(rng, 30, 150)
    mm = int(rng, 2, 25)
    c = n * (n + 1) - mm * mm
    if (c >= 100) break
  }
  if (c < 100) { n = 80; mm = 9; c = 6399 }
  return {
    text: lines('Calculați:', show(`x = \\sqrt{2(1 + 2 + 3 + \\ldots + ${n}) - ${c}}`)),
    solution: lines(
      show(`1 + 2 + \\ldots + ${n} = \\frac{${n} \\cdot ${n + 1}}{2}, \\text{ deci } 2(1 + 2 + \\ldots + ${n}) = ${n} \\cdot ${n + 1} = ${n * (n + 1)}`),
      show(`x = \\sqrt{${n * (n + 1)} - ${c}} = \\sqrt{${mm * mm}} = ${mm}`),
    ),
    verify: () => {
      let s = 0
      for (let k = 1; k <= n; k++) s += k
      return c >= 1 && 2 * s - c === mm * mm && isSq(2 * s - c)
    },
    noFig: true,
  }
}

/** p. 27, I.6 with a larger root: the general term (p + k)/(p·k) = 1/k + 1/p; K = p·s² terms, x = s (book: p = 7, s = 6, K = 252) */
export function harmonicRootLarge(rng: Rng): Made {
  const p = pick(rng, [3, 5, 7, 11, 13]), s = int(rng, 6, 12), K = p * s * s
  return {
    text: lines('Calculați:', show(`x = \\sqrt{\\frac{${p + 1}}{${p}} + \\frac{${p + 2}}{${2 * p}} + \\frac{${p + 3}}{${3 * p}} + \\ldots + \\frac{${p + K}}{${K * p}} - \\left(1 + \\frac{1}{2} + \\frac{1}{3} + \\ldots + \\frac{1}{${K}}\\right)}`)),
    solution: lines(
      `Termenul general este $\\frac{${p} + k}{${p}k} = \\frac{1}{k} + \\frac{1}{${p}}$, pentru $k = 1, 2, \\ldots, ${K}$. Suma lor este $\\left(1 + \\frac{1}{2} + \\ldots + \\frac{1}{${K}}\\right) + ${K} \\cdot \\frac{1}{${p}}$.`,
      show(`x = \\sqrt{\\frac{${K}}{${p}}} = \\sqrt{${s * s}} = ${s}`),
    ),
    verify: () => {
      let sum = 0
      for (let k = 1; k <= K; k++) sum += (p + k) / (p * k) - 1 / k
      return near(Math.sqrt(sum), s) && K === p * s * s
    },
    noFig: true,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-x-telescoping', label: 'Sume telescopice cu radical (Mate 2000+)', topic: 'Algebră', joins: 'vii-real-add-sub',
    forms: { 1: [], 2: [], 3: [telescopingSteps] },
  },
  {
    id: 'vii-m2000-x-squares', label: 'Pătrate perfecte și rădăcini din zecimale (Mate 2000+)', topic: 'Algebră', joins: 'vii-square-roots',
    forms: { 1: [], 2: [periodicProportion], 3: [sumSquare, doubledSumMinus, harmonicRootLarge] },
  },
  {
    id: 'vii-m2000-x-powers', label: 'Puteri ale lui 3 și pătrate perfecte (Mate 2000+)', topic: 'Algebră', joins: 'vii-real-mul-div',
    forms: { 1: [], 2: [], 3: [powersOfBase] },
  },
  {
    id: 'vii-m2000-x-rectangle', label: 'Dreptunghiul: diagonalele și unghiul dintre ele (Mate 2000+)', topic: 'Geometrie', joins: 'vii-rectangle',
    forms: { 1: [], 2: [diagonalsRatio, sideDiagonalAngle], 3: [] },
  },
]
