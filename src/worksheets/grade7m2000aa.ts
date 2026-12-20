// Grade VII geometry after the workbook "Mate 2000+ Consolidare", part II (Paralela 45), photographed by the user:
// `Geometrie\09 Relatii metrice 1 Teorema inaltimii (p. 89-91)` (ex. 1–19), `10 … Teorema catetei (p. 92-95)`
// (ex. 1–31), `11 Recapitulare prin teste 1-4 (p. 95-96)` and `12 Test de autoevaluare (p. 97-98)`. All join the kind
// `vii-height-leg` of "cu puișorul" through `joins`. Levels by the stars of the book: * = 1, ** = 2, *** and **** = 3,
// the tests (no stars) = 3. Compared on 20 December with the printed answers (pp. 194–195; none for pp. 97–98).
// Left out: p. 90 ex. 1 (true / false about the projections, no numbers); p. 94 ex. 30 (a quadrilateral with two right
// angles whose areas ratio has one numerical set, 4√2/9, with no simple way to vary it); p. 97 I.1 and I.3, I.6, II.1,
// III.3 (the same exercise as heightTwoWays, the engine forms or plain Pythagoras of "cu puișorul"); p. 97 I.2
// (the same data as isoscelesTrapezoidArea of grade7puisor32) and II.3 (the leg of a right isosceles triangle).
// Possible book problems (not repaired): p. 94 ex. 26 d) prints 42√15, the distance is 21√15; p. 91 ex. 16 reads oddly (the projection of OA on AD equal to the
// height, 12 cm) but is consistent (side 15, area 180).
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { addExact, exact, exactTex, exactValue, gcd, int, pick, reduce, root, rootParts, type Exact, type Rng } from './tex'
import { foot, meet, plane, type Fig, type Pt } from '../models/figure'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const near = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
/** the angle at o is right */
const right = (a: Pt, o: Pt, b: Pt) => Math.abs((a[0] - o[0]) * (b[0] - o[0]) + (a[1] - o[1]) * (b[1] - o[1])) < 1e-7 * Math.max(1, dist(a, o) * dist(b, o))
function angleAt(v: Pt, a: Pt, b: Pt): number {
  const u = [a[0] - v[0], a[1] - v[1]], w = [b[0] - v[0], b[1] - v[1]]
  return (Math.atan2(Math.abs(u[0] * w[1] - u[1] * w[0]), u[0] * w[0] + u[1] * w[1]) * 180) / Math.PI
}
/** shoelace */
const areaOf = (...p: Pt[]) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0)) / 2
/** 12, 7{,}5 (at most four decimals) */
const f = (x: number) => {
  const r = Math.round(x * 1e4) / 1e4
  return Number.isInteger(r) ? `${r}` : `${r}`.replace('.', '{,}')
}
const sq = (n: number) => Math.round(Math.sqrt(n))
const isSq = (n: number) => Number.isInteger(n) && n >= 0 && sq(n) * sq(n) === n

/** c·√n */
const radEx = (c: number, n: number): Exact => { const [a, m] = rootParts(n); return exact(c * a, 1, m) }
const addAll = (...v: Exact[]) => v.reduce((s, x) => addExact(s, x), new Map() as Exact)
const scaleEx = (v: Exact, p: number, q = 1): Exact => new Map([...v].map(([r, [a, b]]) => [r, reduce(a * p, b * q)] as [number, [number, number]]))
/** r + √n in school form, r and n whole */
const sumRoot = (r: number, n: number) => exactTex(addExact(exact(r, 1), radEx(1, n)))

const an = (s: string) => `\\angle ${s}`
const cm2 = '\\text{ cm}^2'

// ───────────────────────────── the right triangle with the height ─────────────────────────────

type Nm = 'AB' | 'AC' | 'AD' | 'BC' | 'BD' | 'CD'
type Tri = Record<Nm, number>
const ORDER: Nm[] = ['BD', 'CD', 'BC', 'AB', 'AC', 'AD']
/** the letters of A (right angle), B, C, D, as in "MNPQ"; segment and triangle names come out in alphabetical order */
const nm = (lt: string, n: string) => [...n].map((c) => lt['ABCD'.indexOf(c)]).sort().join('')

const triOf = (BD: number, CD: number): Tri => ({ BD, CD, BC: BD + CD, AD: Math.sqrt(BD * CD), AB: Math.sqrt(BD * (BD + CD)), AC: Math.sqrt(CD * (BD + CD)) })

const PYS: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25]]
interface Py { u: number; v: number; w: number; k: number }
const cache = new Map<string, Py[]>()
/** BD = s·u², CD = s·v², with s = k/5: every length has at most one decimal; `dec`: s not whole */
function pyPool(dec: boolean, lo: number, hi: number, less = false): Py[] {
  const key = `${dec} ${lo} ${hi} ${less}`
  let p = cache.get(key)
  if (!p) {
    p = []
    for (const [u, v, w] of PYS) {
      if (less && u > v) continue
      for (let k = 1; k <= 600; k++) {
        const bc = (k * w * w) / 5
        if (bc < lo || bc > hi || dec === (k % 5 === 0)) continue
        p.push({ u, v, w, k })
      }
    }
    cache.set(key, p)
  }
  return p
}
const pyTri = ({ u, v, w, k }: Py): Tri => ({ BD: (k * u * u) / 5, CD: (k * v * v) / 5, AD: (k * u * v) / 5, BC: (k * w * w) / 5, AB: (k * u * w) / 5, AC: (k * v * w) / 5 })

/** the lengths of a triangle measured in coordinates: B(0,0), C(BC,0), A over D */
function checkTri(t: Tri): boolean {
  const B: Pt = [0, 0], C: Pt = [t.BC, 0], A: Pt = [t.BD, t.AD]
  return right(B, A, C) && near(dist(A, B), t.AB) && near(dist(A, C), t.AC) && near(t.BD + t.CD, t.BC) && near(t.AD * t.AD, t.BD * t.CD)
}

/** the drawing of the right triangle with its height (names only) */
function triFig(t: Tri, lt = 'ABCD', more: Omit<Fig, 'w' | 'h' | 'p'> = {}): Fig {
  const [A, B, C, D] = [...lt]
  return plane({ [B]: [0, 0], [C]: [t.BC, 0], [D]: [t.BD, 0], [A]: [t.BD, t.AD] }, 210, { s: `${A}-${B}-${C}-${A} ${A}-${D}`, ra: [`${A}${D}${C}`, `${B}${A}${C}`], ...more })
}
/** the same drawing with no numbers behind it, for exercises with several triangles */
const namesFig = (lt: string) => triFig(triOf(9, 16), lt)

/** the steps of the solution from the given lengths to the asked ones, by the theorems of the height and of the leg */
function derive(t: Tri, lt: string, given: Nm[], want: Nm[]): string[] {
  const N = (n: string) => nm(lt, n)
  const v = (n: Nm) => f(t[n])
  type Rule = { need: Nm[]; get: Nm; text: () => string }
  const plus = (get: Nm, a: Nm, b: Nm): Rule => ({ need: [a, b], get, text: () => `$${N(get)} = ${N(a)} + ${N(b)} = ${v(a)} + ${v(b)} = ${v(get)}$.` })
  const minus = (get: Nm, a: Nm, b: Nm): Rule => ({ need: [a, b], get, text: () => `$${N(get)} = ${N(a)} - ${N(b)} = ${v(a)} - ${v(b)} = ${v(get)}$.` })
  /** S² = x · y gives x = S² / y */
  const quot = (get: Nm, s: Nm, y: Nm, thm: string, x1: Nm, x2: Nm): Rule => ({
    need: [s, y], get,
    text: () => `Din teorema ${thm}, $${N(s)}^2 = ${N(x1)} \\cdot ${N(x2)}$, deci $${N(get)} = \\frac{${N(s)}^2}{${N(y)}} = \\frac{${f(t[s] * t[s])}}{${v(y)}} = ${v(get)}$.`,
  })
  const prod = (s: Nm, a: Nm, b: Nm, thm: string): Rule => ({
    need: [a, b], get: s,
    text: () => `Din teorema ${thm}, $${N(s)}^2 = ${N(a)} \\cdot ${N(b)} = ${v(a)} \\cdot ${v(b)} = ${f(t[a] * t[b])}$, deci $${N(s)} = ${v(s)}$.`,
  })
  const H = 'înălțimii', C = 'catetei'
  const rules: Rule[] = [
    plus('BC', 'BD', 'CD'), minus('CD', 'BC', 'BD'), minus('BD', 'BC', 'CD'),
    quot('BD', 'AD', 'CD', H, 'BD', 'CD'), quot('CD', 'AD', 'BD', H, 'BD', 'CD'),
    quot('BD', 'AB', 'BC', C, 'BD', 'BC'), quot('CD', 'AC', 'BC', C, 'CD', 'BC'),
    quot('BC', 'AB', 'BD', C, 'BD', 'BC'), quot('BC', 'AC', 'CD', C, 'CD', 'BC'),
    prod('AB', 'BD', 'BC', C), prod('AC', 'CD', 'BC', C), prod('AD', 'BD', 'CD', H),
  ]
  const known = new Set<Nm>(given)
  const done: Rule[] = []
  for (;;) {
    const r = rules.find((x) => !known.has(x.get) && x.need.every((n) => known.has(n)))
    if (!r) break
    known.add(r.get)
    done.push(r)
  }
  const used = new Set<Nm>(want)
  for (const r of [...done].reverse()) if (used.has(r.get)) r.need.forEach((n) => used.add(n))
  return done.filter((r) => used.has(r.get)).map((r) => r.text())
}

const PAIRS: [Nm, Nm][] = [['BD', 'CD'], ['AD', 'BD'], ['AD', 'CD'], ['BC', 'BD'], ['BC', 'CD'], ['AB', 'BC'], ['AC', 'BC'], ['AB', 'BD'], ['AC', 'CD']]
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} și ${xs[xs.length - 1]}`)

/** `count` sub-exercises a), b), c): in each a right triangle with its height, two lengths given */
function subItems(rng: Rng, count: number, pairs: [Nm, Nm][], o: { dec: boolean; lt: string; area: boolean; unit: string }) {
  const rest = [...pairs], text: string[] = [], solution: string[] = [], tris: Tri[] = []
  let areaOk = true
  for (let i = 0; i < count; i++) {
    const pair = rest.splice(int(rng, 0, rest.length - 1), 1)[0]
    const t = pyTri(pick(rng, pyPool(o.dec, o.dec ? 6 : 10, 130)))
    const unit = o.unit || pick(rng, ['cm', 'dm'])
    const N = (n: string) => nm(o.lt, n)
    const unknown = ORDER.filter((n) => !pair.includes(n))
    const area = o.area && rng() < 0.6
    const asked = [...unknown.map((n) => `$${N(n)}$`), ...(area ? [`$\\mathcal{A}_{${N('ABC')}}$`] : [])]
    const letter = 'abc'[i]
    text.push(`${letter}) $${N(pair[0])} = ${f(t[pair[0]])}$ ${unit} și $${N(pair[1])} = ${f(t[pair[1]])}$ ${unit}. Calculați ${list(asked)}.`)
    const S = (t.BC * t.AD) / 2
    const need: Nm[] = area ? [...unknown, ...(['BC', 'AD'] as Nm[]).filter((n) => !pair.includes(n))] : unknown
    solution.push(`${letter}) ${derive(t, o.lt, pair, need).join(' ')}${area ? ` $\\mathcal{A}_{${N('ABC')}} = \\frac{${N('BC')} \\cdot ${N('AD')}}{2} = \\frac{${f(t.BC)} \\cdot ${f(t.AD)}}{2} = ${f(S)}$ ${unit}$^2$.` : ''}`)
    if (area) areaOk = areaOk && near(areaOf([0, 0], [t.BC, 0], [t.BD, t.AD]), S)
    tris.push(t)
  }
  return { text, solution, verify: () => areaOk && tris.every(checkTri) }
}

const intro = (lt: string) => `$${nm(lt, 'ABC')}$, $${an(lt[0])} = 90^\\circ$, $${nm(lt, 'AD')} \\perp ${nm(lt, 'BC')}$, $${lt[3]} \\in ${nm(lt, 'BC')}$`

// ───────────────────────────── teorema înălțimii, level 1 ─────────────────────────────

interface Dec { t: string; n: number; d: number }
const DECS: Dec[] = [
  { t: '0{,}25', n: 1, d: 4 }, { t: '0{,}5', n: 1, d: 2 }, { t: '0{,}75', n: 3, d: 4 }, { t: '0{,}(3)', n: 1, d: 3 }, { t: '0{,}(6)', n: 2, d: 3 },
  { t: '0{,}1(6)', n: 1, d: 6 }, { t: '0{,}8(3)', n: 5, d: 6 }, { t: '0{,}375', n: 3, d: 8 }, { t: '0{,}125', n: 1, d: 8 }, { t: '0{,}2', n: 1, d: 5 },
  { t: '0{,}4', n: 2, d: 5 }, { t: '0{,}6', n: 3, d: 5 }, { t: '1{,}5', n: 3, d: 2 }, { t: '0{,}(4)', n: 4, d: 9 }, { t: '0{,}(1)', n: 1, d: 9 },
  { t: '0{,}0(6)', n: 1, d: 15 },
]
const PROP: { i: number; j: number; inverse: boolean; u: number; v: number }[] = []
for (let i = 0; i < DECS.length; i++) for (let j = 0; j < DECS.length; j++) for (const inverse of [false, true]) {
  const a = DECS[i].n * DECS[j].d, b = DECS[j].n * DECS[i].d
  const [u, v] = inverse ? reduce(b, a) : reduce(a, b)
  if (i !== j && u !== v && u + v <= 40 && isSq(u * v)) PROP.push({ i, j, inverse, u, v })
}

/** p. 90 ex. 2 and 4: the projections proportional to two (periodic) decimals */
export function proportionalProjections(rng: Rng): Made {
  const { i, j, inverse, u, v } = pick(rng, PROP)
  const s = int(rng, 1, Math.floor(600 / (u + v))) / 5
  const BC = s * (u + v), BD = s * u, CD = s * v, h = s * sq(u * v)
  const height = rng() < 0.5
  const unit = pick(rng, ['cm', 'dm'])
  const [x, y] = [DECS[i], DECS[j]]
  const kind = inverse ? 'invers' : 'direct'
  return {
    text: `Fie $\\triangle ABC$, $${an('A')} = 90^\\circ$, $AD \\perp BC$, $D \\in BC$, cu $BC = ${f(BC)}$ ${unit}. Lungimile proiecțiilor catetelor $AB$, respectiv $AC$, pe ipotenuză sunt ${kind} proporționale cu numerele $${x.t}$ și $${y.t}$. ${height ? 'Calculați lungimea înălțimii corespunzătoare ipotenuzei.' : 'Determinați lungimile celor două proiecții.'}`,
    solution: lines(
      `$${x.t} = \\frac{${x.n}}{${x.d}}$ și $${y.t} = \\frac{${y.n}}{${y.d}}$.`,
      inverse
        ? `Invers proporționale: $BD \\cdot \\frac{${x.n}}{${x.d}} = CD \\cdot \\frac{${y.n}}{${y.d}}$, deci $\\frac{BD}{CD} = \\frac{${u}}{${v}}$.`
        : `Direct proporționale: $BD : \\frac{${x.n}}{${x.d}} = CD : \\frac{${y.n}}{${y.d}}$, deci $\\frac{BD}{CD} = \\frac{${u}}{${v}}$.`,
      `Fie $BD = ${u}k$ și $CD = ${v}k$. Atunci $BC = ${u + v}k = ${f(BC)}$, deci $k = ${f(s)}$, $BD = ${f(BD)}$ ${unit} și $CD = ${f(CD)}$ ${unit}.`,
      height ? `Din teorema înălțimii, $AD^2 = BD \\cdot CD = ${f(BD)} \\cdot ${f(CD)} = ${f(BD * CD)}$, deci $AD = ${f(h)}$ ${unit}.` : '',
    ),
    verify: () => {
      const p = x.n / x.d, q = y.n / y.d
      return near(BD + CD, BC) && (inverse ? near(BD * p, CD * q) : near(BD / p, CD / q)) && near(h * h, BD * CD) && checkTri(triOf(BD, CD))
    },
    fig: triFig(triOf(BD, CD)),
  }
}

const DIV = ['D', 'E', 'F', 'G', 'H']
const PRJ = ['M', 'N', 'P', 'Q', 'R', 'S']

/** p. 90 ex. 3: AC cut into equal parts, the points projected on BC: ratios of the projections */
export function equalPartsProjections(rng: Rng): Made {
  const n = int(rng, 4, 6)
  const on = ['A', ...DIV.slice(0, n - 1), 'C']
  const pr = [...PRJ.slice(0, n), 'C']
  const eq = on.slice(1).map((c, i) => `${on[i]}${c}`).join(' = ')
  const seg = () => { const i = int(rng, 0, n - 1); return [i, int(rng, i + 1, n)] }
  const name = ([i, j]: number[]) => (rng() < 0.3 ? pr[j] + pr[i] : pr[i] + pr[j])
  const asked: { a: number[]; b: number[]; s: string }[] = []
  const seen = new Set<string>()
  while (asked.length < 5) {
    const a = seg(), b = seg()
    const key = `${a} ${b}`
    if (`${a}` === `${b}` || seen.has(key)) continue
    seen.add(key)
    asked.push({ a, b, s: `\\frac{${name(a)}}{${name(b)}}` })
  }
  const A: Pt = [rng() < 0.5 ? 2.5 : 3.5, 6], B: Pt = [0, 0], C: Pt = [10, 0]
  const pts = on.map((_, i) => [A[0] + ((C[0] - A[0]) * i) / n, A[1] * (1 - i / n)] as Pt)
  const p: Record<string, Pt> = { A, B, C }
  on.slice(1, n).forEach((c, i) => { p[c] = pts[i + 1] })
  pr.slice(0, n).forEach((c, i) => { p[c] = [pts[i][0], 0] })
  const butLast = (xs: string[]) => `$${xs.slice(0, -1).join(', ')}$ și, respectiv, $${xs[xs.length - 1]}$`
  const val = (x: { a: number[]; b: number[] }) => reduce(x.a[1] - x.a[0], x.b[1] - x.b[0])
  const fr = ([a, b]: [number, number]) => (b === 1 ? `${a}` : `\\frac{${a}}{${b}}`)
  return {
    text: `Fie $\\triangle ABC$ și punctele ${butLast(on.slice(1, n))} pe latura $AC$ astfel încât $${eq}$. Punctele ${butLast(pr.slice(0, n))} sunt proiecțiile punctelor ${butLast(on.slice(0, n))} pe latura $BC$. Determinați valorile rapoartelor: ${asked.map((x) => `$${x.s}$`).join('; ')}.`,
    solution: lines(
      `Proiecțiile punctelor echidistante de pe $AC$ sunt puncte echidistante pe $BC$ (teorema paralelelor echidistante), deci $${pr.slice(1).map((c, i) => `${pr[i]}${c}`).join(' = ')} = x$.`,
      asked.map((x) => `$${x.s} = \\frac{${x.a[1] - x.a[0]}x}{${x.b[1] - x.b[0]}x} = ${fr(val(x))}$`).join('; ') + '.',
    ),
    verify: () => asked.every((x) => {
      const at = (i: number) => [pts[i][0], 0] as Pt
      const [a, b] = val(x)
      return near(dist(at(x.a[0]), at(x.a[1])) / dist(at(x.b[0]), at(x.b[1])), a / b)
    }),
    fig: plane(p, 240, { s: `A-B-C-A ${on.slice(0, n).map((c, i) => `${c}-${pr[i]}`).join(' ')}`, dot: on.slice(1, n).join(' ') }),
  }
}

const UNITS: Record<string, number> = { cm: 1, dm: 10, m: 100 }

/** p. 90 ex. 5–6: two lengths in different units: the height, a projection, the hypotenuse */
export function mixedUnits(rng: Rng): Made {
  let u: number, v: number
  do [u, v] = [int(rng, 1, 5), int(rng, 1, 5)]; while (u === v)
  const s = int(rng, 1, 8)
  const t = triOf(s * u * u, s * v * v)
  t.AD = s * u * v
  const pair = pick(rng, [['BD', 'CD'], ['AD', 'BD'], ['AD', 'CD']] as [Nm, Nm][])
  const want = (['BD', 'CD', 'AD', 'BC'] as Nm[]).filter((n) => !pair.includes(n))
  const u1 = pick(rng, ['cm', 'dm']), u2 = pick(rng, ['dm', 'm', 'cm'].filter((x) => x !== u1))
  const give = (n: Nm, un: string) => `$${n} = ${f(t[n] / UNITS[un])}$ ${un}`
  const conv = ([[pair[0], u1], [pair[1], u2]] as [Nm, string][]).filter(([, un]) => un !== 'cm').map(([n, un]) => `$${n} = ${f(t[n] / UNITS[un])}$ ${un} $= ${f(t[n])}$ cm`)
  return {
    text: `În $\\triangle ABC$, $${an('A')} = 90^\\circ$, $AD \\perp BC$, $D \\in BC$, se dau ${give(pair[0], u1)} și ${give(pair[1], u2)}. Calculați, în centimetri, lungimile segmentelor $${want[0]}$ și $${want[1]}$.`,
    solution: lines(
      `Transformăm în aceeași unitate de măsură: ${conv.join(', ')}.`,
      derive(t, 'ABCD', pair, want).join(' '),
      `Deci $${want[0]} = ${f(t[want[0]])}$ cm și $${want[1]} = ${f(t[want[1]])}$ cm.`,
    ),
    verify: () => checkTri(t) && near(t.BC, t.BD + t.CD) && near(t.AD, s * u * v),
    fig: triFig(t),
  }
}

// ───────────────────────────── teorema înălțimii, level 2 ─────────────────────────────

/** p. 91 ex. 7: rectangle, DE ⊥ AC (or BE ⊥ AC), AE and CE: the segment and the area */
export function rectangleFoot(rng: Rng): Made {
  let u: number, v: number
  do [u, v] = [int(rng, 1, 6), int(rng, 1, 6)]; while (u === v)
  const s = int(rng, 1, 5)
  const a = s * u * u, c = s * v * v, h = s * u * v
  const low = rng() < 0.5
  const V = low ? 'B' : 'D'
  const E: Pt = [a, 0], A: Pt = [0, 0], C: Pt = [a + c, 0]
  const B: Pt = low ? [a, -h] : [c, -h], D: Pt = low ? [c, h] : [a, h]
  const S = h * (a + c)
  return {
    text: `În dreptunghiul $ABCD$, $${V}E \\perp AC$, $E \\in AC$. Știind că $AE = ${a}$ cm și $CE = ${c}$ cm, calculați lungimea segmentului $${V}E$ și aria dreptunghiului $ABCD$.`,
    solution: lines(
      `$\\triangle A${V}C$ este dreptunghic în $${V}$, iar $${V}E$ este înălțimea din $${V}$. Din teorema înălțimii, $${V}E^2 = AE \\cdot EC = ${a} \\cdot ${c} = ${a * c}$, deci $${V}E = ${h}$ cm.`,
      `$AC = AE + EC = ${a + c}$ cm. Aria dreptunghiului este de două ori aria triunghiului $A${V}C$: $\\mathcal{A} = AC \\cdot ${V}E = ${a + c} \\cdot ${h} = ${S}$ $${cm2}$.`,
    ),
    verify: () => {
      const F = low ? B : D
      return right(A, F, C) && near(dist(F, E), h) && near(areaOf(A, B, C, D), S) && right(A, B, C) && right(B, C, D)
    },
    fig: plane({ A, B, C, D, E }, 230, { s: `A-B-C-D-A A-C ${V}-E`, ra: [`${V}EC`] }),
  }
}

/** p. 91 ex. 8: rhombus, OM ⊥ BC, BM and MC: OM and the area */
export function rhombusFoot(rng: Rng): Made {
  let u: number, v: number
  do [u, v] = [int(rng, 1, 6), int(rng, 1, 6)]; while (u === v)
  const s = int(rng, 1, 5)
  const bm = s * u * u, mc = s * v * v, om = s * u * v, BC = bm + mc, S = 2 * BC * om
  const ob = Math.sqrt(bm * BC), oc = Math.sqrt(mc * BC)
  const A: Pt = [0, oc], B: Pt = [ob, 0], C: Pt = [0, -oc], D: Pt = [-ob, 0], O: Pt = [0, 0]
  const M = foot(O, B, C)
  return {
    text: `În rombul $ABCD$, $AC \\cap BD = \\{O\\}$ și $OM \\perp BC$, $M \\in BC$. Dacă $BM = ${bm}$ cm și $MC = ${mc}$ cm, calculați lungimea segmentului $OM$ și aria rombului $ABCD$.`,
    solution: lines(
      `Diagonalele rombului sunt perpendiculare, deci $\\triangle BOC$ este dreptunghic în $O$, iar $OM$ este înălțimea din $O$. Din teorema înălțimii, $OM^2 = BM \\cdot MC = ${bm} \\cdot ${mc} = ${bm * mc}$, deci $OM = ${om}$ cm.`,
      `$BC = BM + MC = ${BC}$ cm. Diagonalele împart rombul în patru triunghiuri dreptunghice congruente, deci $\\mathcal{A} = 4 \\cdot \\frac{BC \\cdot OM}{2} = 2 \\cdot ${BC} \\cdot ${om} = ${S}$ $${cm2}$.`,
    ),
    verify: () => near(dist(B, M), bm) && near(dist(M, C), mc) && near(dist(O, M), om) && near(areaOf(A, B, C, D), S) && near(dist(A, B), dist(B, C)),
    fig: plane({ A, B, C, D, O, M }, 200, { s: 'A-B-C-D-A A-C B-D O-M', ra: ['AOB', 'OMC'], l: { O: 'nw' } }),
  }
}

const UV: [number, number][] = [[2, 1], [3, 1], [3, 2], [4, 1], [4, 3], [5, 2], [5, 3], [5, 4]]

/** p. 91 ex. 9: right trapezoid with perpendicular diagonals: a base from the height and the other base */
export function perpDiagonalsTrapezoid(rng: Rng): Made {
  const [u, v] = pick(rng, UV)
  const s = int(rng, 1, Math.max(1, Math.floor(90 / (u * u))))
  const big = s * u * u, small = s * v * v, h = s * u * v
  const fromSmall = rng() < 0.5
  const [G, g, X, x] = fromSmall ? ['CD', small, 'AB', big] : ['AB', big, 'CD', small]
  const n = (big - small) ** 2 + h * h
  const P = sumRoot(big + small + h, n), S = ((big + small) * h) / 2
  const A: Pt = [0, 0], B: Pt = [big, 0], C: Pt = [small, h], D: Pt = [0, h]
  return {
    text: `Trapezul dreptunghic $ABCD$, $AB \\parallel CD$, $AB > CD$, $${an('A')} = ${an('D')} = 90^\\circ$, are diagonalele perpendiculare. Dacă $AD = ${h}$ cm și $${G} = ${g}$ cm, calculați lungimea bazei $${X}$, perimetrul și aria trapezului.`,
    solution: lines(
      `Într-un trapez dreptunghic cu diagonalele perpendiculare, $AD^2 = AB \\cdot CD$ (triunghiurile $ADC$ și $BAD$ sunt asemenea). Deci $${X} = \\frac{AD^2}{${G}} = \\frac{${h * h}}{${g}} = ${x}$ cm.`,
      `Fie $CE \\perp AB$, $E \\in AB$. Atunci $CE = AD = ${h}$ cm și $EB = AB - CD = ${big - small}$ cm, deci $BC^2 = ${h * h} + ${(big - small) ** 2} = ${n}$, $BC = ${root(n)}$ cm.`,
      `$\\mathcal{P} = AB + BC + CD + AD = ${P}$ cm, $\\mathcal{A} = \\frac{(AB + CD) \\cdot AD}{2} = ${f(S)}$ $${cm2}$.`,
    ),
    verify: () => near(C[0] * (D[0] - B[0]) + C[1] * (D[1] - B[1]), 0) && near(areaOf(A, B, C, D), S) && near(dist(A, B) + dist(B, C) + dist(C, D) + dist(D, A), exactValue(addExact(exact(big + small + h, 1), radEx(1, n)))),
    fig: plane({ A, B, C, D }, 210, { s: 'A-B-C-D-A A-C B-D', ra: ['BAD', 'ADC'] }),
  }
}

/** p. 91 ex. 10: isosceles trapezoid with AC ⊥ AB, AM ⊥ BC: AM and the area */
export function isoscelesTrapezoidFoot(rng: Rng): Made {
  let u: number, v: number
  do [u, v] = [int(rng, 1, 5), int(rng, 2, 6)]; while (u >= v)
  const s = int(rng, 1, 4)
  const bm = s * u * u, cm = s * v * v, h = s * u * v, BC = bm + cm, AD = BC - 2 * bm, S = ((AD + BC) * h) / 2
  const A: Pt = [bm, h], B: Pt = [0, 0], C: Pt = [BC, 0], D: Pt = [BC - bm, h], M: Pt = [bm, 0]
  return {
    text: `În trapezul isoscel $ABCD$, $AD \\parallel BC$, $AD < BC$, $AB \\equiv DC$ și $AC \\perp AB$. Fie $AM \\perp BC$, $M \\in BC$, cu $BM = ${bm}$ cm și $CM = ${cm}$ cm. Calculați lungimea segmentului $AM$ și aria trapezului.`,
    solution: lines(
      `$\\triangle BAC$ este dreptunghic în $A$, iar $AM$ este înălțimea: $AM^2 = BM \\cdot CM = ${bm} \\cdot ${cm} = ${bm * cm}$, deci $AM = ${h}$ cm.`,
      `$BC = BM + CM = ${BC}$ cm. Trapezul fiind isoscel, $AD = BC - 2 \\cdot BM = ${BC} - ${2 * bm} = ${AD}$ cm.`,
      `$\\mathcal{A} = \\frac{(AD + BC) \\cdot AM}{2} = \\frac{(${AD} + ${BC}) \\cdot ${h}}{2} = ${f(S)}$ $${cm2}$.`,
    ),
    verify: () => right(B, A, C) && near(dist(A, B), dist(D, C)) && near(dist(A, M), h) && near(dist(A, D), AD) && near(areaOf(A, B, C, D), S),
    fig: plane({ A, B, C, D, M }, 230, { s: 'A-B-C-D-A A-C A-M', ra: ['AMC', 'BAC'] }),
  }
}

// ───────────────────────────── teorema înălțimii, level 3 ─────────────────────────────

/** BD : CD = p : q with p·q a square */
const RATIOS: [number, number][] = [[1, 4], [4, 9], [9, 16], [1, 9], [4, 25], [9, 25], [16, 25], [1, 16], [4, 1], [9, 4], [16, 9], [9, 1], [25, 9], [16, 1], [25, 16], [25, 4]]

/** the ratio of the projections as the books write it: a fraction, a mixed number or a decimal */
function ratioTex(rng: Rng, p: number, q: number): string {
  const styles: string[] = [`\\frac{BD}{CD} = \\frac{${p}}{${q}}`]
  if (Math.abs((p / q) * 1e4 - Math.round((p / q) * 1e4)) < 1e-9) styles.push(`\\frac{BD}{CD} = ${f(p / q)}`)
  if (q > p) styles.push(p === 1 ? `\\frac{CD}{BD} = ${q}` : `\\frac{CD}{BD} = ${Math.floor(q / p)}\\frac{${q % p}}{${p}}`)
  return pick(rng, styles)
}

/** p. 91 ex. 12, 14, p. 93 ex. 16 b)–18, tests 3–4 and autoevaluare I.4: the ratio of the projections and one more fact */
export function projectionRatio(rng: Rng): Made {
  const [p, q] = pick(rng, RATIOS)
  const x = int(rng, 1, 6)
  const t = triOf(p * x, q * x)
  const h = sq(p * q) * x
  t.AD = h
  const mode = pick(rng, ['BC', 'AD', 'DIFF', 'LIN'])
  const ratio = ratioTex(rng, p, q)
  const S = (t.BC * h) / 2
  const nice = isSq(p + q)
  let m = 1, n = 1
  while (mode === 'LIN' && (m * p - n * q <= 0 || m === n)) [m, n] = [int(rng, 2, 30), int(rng, 1, 3)]
  const lin = (m * p - n * q) * x
  const given = {
    BC: [`$BC = ${f(t.BC)}$ cm`, `$BC = BD + CD = ${p}x + ${q}x = ${p + q}x = ${t.BC}$`],
    AD: [`$AD = ${h}$ cm`, `Din teorema înălțimii, $AD^2 = BD \\cdot CD = ${p}x \\cdot ${q}x = ${p * q}x^2 = ${h * h}$, adică $${sq(p * q)}x = ${h}$`],
    DIFF: q > p
      ? [`$CD - BD = ${(q - p) * x}$ cm`, `$CD - BD = ${q}x - ${p}x = ${q - p}x = ${(q - p) * x}$`]
      : [`$BD - CD = ${(p - q) * x}$ cm`, `$BD - CD = ${p}x - ${q}x = ${p - q}x = ${(p - q) * x}$`],
    LIN: [`$${m === 1 ? '' : `${m} \\cdot `}BD - ${n === 1 ? '' : `${n} \\cdot `}CD = ${lin}$ cm`, `$${m} \\cdot ${p}x - ${n} \\cdot ${q}x = ${m * p - n * q}x = ${lin}$`],
  }[mode]!
  const all = mode === 'DIFF' || mode === 'LIN'
  const want: Nm[] = mode === 'BC' ? ['AD'] : mode === 'AD' ? ['BC'] : nice ? ['BD', 'CD', 'AB', 'AC', 'AD'] : ['BD', 'CD', 'BC', 'AD']
  const asked = all ? `${list(want.map((w) => `$${w}$`))}` : `$${want[0]}$ și $\\mathcal{A}_{ABC}$`
  return {
    text: `În $\\triangle ABC$, $${an('A')} = 90^\\circ$, $AD \\perp BC$, $D \\in BC$, se știe că $${ratio}$ și ${given[0]}. Calculați ${asked}.`,
    solution: lines(
      `Din raportul dat, notăm $BD = ${p}x$ și $CD = ${q}x$.`,
      `${given[1]}, deci $x = ${x}$. Atunci $BD = ${t.BD}$ cm și $CD = ${t.CD}$ cm.`,
      derive(t, 'ABCD', ['BD', 'CD'], want.filter((w) => w !== 'BD' && w !== 'CD')).join(' '),
      all ? '' : `$\\mathcal{A}_{ABC} = \\frac{BC \\cdot AD}{2} = \\frac{${t.BC} \\cdot ${h}}{2} = ${f(S)}$ $${cm2}$.`,
    ),
    verify: () => checkTri(t) && near(t.BD / t.CD, p / q) && near(t.AD, h) && (mode !== 'LIN' || near(m * t.BD - n * t.CD, lin)) && near(areaOf([0, 0], [t.BC, 0], [t.BD, h]), S),
    fig: triFig(t),
  }
}

/** p. 91 ex. 15: the angle between the height and the median from A */
export function heightMedianAngle(rng: Rng): Made {
  const al = pick(rng, [30, 45, 60])
  const m = 2 * int(rng, 3, 20)
  const BC = 2 * m
  const h = al === 30 ? radEx(m / 2, 3) : al === 45 ? radEx(m / 2, 2) : exact(m / 2, 1)
  const S = al === 30 ? radEx((m * m) / 2, 3) : al === 45 ? radEx((m * m) / 2, 2) : exact((m * m) / 2, 1)
  const rad = (al * Math.PI) / 180
  const B: Pt = [0, 0], C: Pt = [BC, 0], M: Pt = [m, 0]
  const D: Pt = [m - m * Math.sin(rad), 0], A: Pt = [D[0], m * Math.cos(rad)]
  const why = al === 30
    ? `În $\\triangle ADM$ dreptunghic în $D$, $${an('DAM')} = 30^\\circ$, deci $DM = \\frac{AM}{2} = ${m / 2}$ cm și $AD = \\sqrt{AM^2 - DM^2} = ${exactTex(h)}$ cm.`
    : al === 45
      ? `$\\triangle ADM$ este dreptunghic isoscel cu ipotenuza $AM = ${m}$ cm, deci $AD = \\frac{AM}{\\sqrt{2}} = ${exactTex(h)}$ cm.`
      : `În $\\triangle ADM$ dreptunghic în $D$, $${an('AMD')} = 90^\\circ - 60^\\circ = 30^\\circ$, deci $AD = \\frac{AM}{2} = ${exactTex(h)}$ cm.`
  return {
    text: `În triunghiul dreptunghic $ABC$, $${an('A')} = 90^\\circ$, ipotenuza este $BC = ${BC}$ cm. Unghiul dintre înălțimea și mediana duse din vârful $A$ are măsura de $${al}^\\circ$. Calculați lungimea înălțimii din $A$ și aria triunghiului $ABC$.`,
    solution: lines(
      `Mediana din vârful unghiului drept este jumătate din ipotenuză: $AM = \\frac{BC}{2} = ${m}$ cm.`,
      why,
      `$\\mathcal{A}_{ABC} = \\frac{BC \\cdot AD}{2} = ${exactTex(S)}$ $${cm2}$.`,
    ),
    verify: () => right(B, A, C) && near(dist(A, M), m) && near(angleAt(A, D, M), al) && near(dist(A, D), exactValue(h)) && near(areaOf(A, B, C), exactValue(S)),
    fig: plane({ A, B, C, D, M }, 240, { s: 'A-B-C-A A-D A-M', ra: ['ADC', 'BAC'], ang: ['DAM'] }),
  }
}

const RHOMB: [number, number][] = []
for (let h = 6; h <= 36; h++) for (let p = 2; p <= h; p++) if ((h * h) % (4 * p) === 0 && 2 * p !== h && p + (h * h) / (4 * p) <= 80) RHOMB.push([h, p])

/** p. 91 ex. 16: the height of the rhombus and the projection of OA on AD: perimeter and area */
export function rhombusProjection(rng: Rng): Made {
  const [h, p] = pick(rng, RHOMB)
  const a = p + (h * h) / (4 * p)
  const sin = h / a, cos = ((2 * p) / a) - 1
  const A: Pt = [0, 0], B: Pt = [a, 0], D: Pt = [a * cos, a * sin], C: Pt = [a + D[0], D[1]]
  const O: Pt = [C[0] / 2, C[1] / 2]
  const E = foot(O, A, D)
  return {
    text: `Înălțimea rombului $ABCD$ are lungimea de ${h} cm. Dacă $AC \\cap BD = \\{O\\}$, iar proiecția segmentului $OA$ pe dreapta $AD$ are lungimea de ${p} cm, calculați perimetrul și aria rombului.`,
    solution: lines(
      `Notăm latura cu $a$ și $OE \\perp AD$. În $\\triangle AOD$ dreptunghic în $O$, teorema catetei dă $OA^2 = AE \\cdot AD = ${p}a$ și $OD^2 = ED \\cdot AD = (a - ${p})a$.`,
      `Aria rombului este $2 \\cdot OA \\cdot OD$, dar și $a \\cdot h = ${h}a$. Deci $4 \\cdot OA^2 \\cdot OD^2 = ${h * h}a^2$, adică $4 \\cdot ${p}a \\cdot (a - ${p})a = ${h * h}a^2$.`,
      `$${4 * p}(a - ${p}) = ${h * h}$, deci $a - ${p} = ${(h * h) / (4 * p)}$ și $a = ${a}$ cm.`,
      `$\\mathcal{P} = 4 \\cdot ${a} = ${4 * a}$ cm și $\\mathcal{A} = ${a} \\cdot ${h} = ${a * h}$ $${cm2}$.`,
    ),
    verify: () => near(dist(B, C), a) && near(dist(C, D), a) && near(dist(A, E), p) && near(D[1], h) && near(areaOf(A, B, C, D), a * h),
    fig: plane({ A, B, C, D, O, E }, 230, { s: 'A-B-C-D-A A-C B-D O-E', ra: ['OEA'], l: { O: 's' } }),
  }
}

/** p. 91 ex. 17 and 19: the product of the areas of the two small triangles and BC */
export function areaProductHeight(rng: Rng): Made {
  const r = pick(rng, [2, 3, 5])
  const k = r === 2 ? int(rng, 2, 7) : 2 * int(rng, 1, 3)
  const m = int(rng, 2 * k, 2 * k + 8)
  const P = (k ** 4 * r * r) / 4, BC = radEx(m, r), h = radEx(k, r), S = (m * k * r) / 2
  const bc = exactValue(BC), hv = exactValue(h)
  const BD = (bc - Math.sqrt(Math.max(0, bc * bc - 4 * hv * hv))) / 2
  const B: Pt = [0, 0], C: Pt = [bc, 0], D: Pt = [BD, 0], A: Pt = [BD, hv]
  return {
    text: `În $\\triangle ABC$, $${an('A')} = 90^\\circ$, $AD \\perp BC$, $D \\in BC$, avem $\\mathcal{A}_{ABD} \\cdot \\mathcal{A}_{ADC} = ${P}$ $\\text{cm}^4$ și $BC = ${exactTex(BC)}$ cm. Calculați aria triunghiului $ABC$.`,
    solution: lines(
      `$\\mathcal{A}_{ABD} \\cdot \\mathcal{A}_{ADC} = \\frac{BD \\cdot AD}{2} \\cdot \\frac{DC \\cdot AD}{2} = \\frac{AD^2 \\cdot (BD \\cdot DC)}{4}$, iar din teorema înălțimii $BD \\cdot DC = AD^2$, deci produsul ariilor este $\\frac{AD^4}{4}$.`,
      `$AD^4 = 4 \\cdot ${P} = ${4 * P}$, deci $AD^2 = ${k * k * r}$ și $AD = ${exactTex(h)}$ cm.`,
      `$\\mathcal{A}_{ABC} = \\frac{BC \\cdot AD}{2} = \\frac{${exactTex(BC)} \\cdot ${exactTex(h)}}{2} = ${S}$ $${cm2}$.`,
    ),
    // the projections are the roots of x² − BC·x + AD², so they exist only if BC ≥ 2·AD
    verify: () => bc >= 2 * hv - 1e-9 && near(areaOf(A, B, D) * areaOf(A, D, C), P) && near(areaOf(A, B, C), S) && Math.abs((A[0] - B[0]) * (C[0] - A[0]) - (A[1] - B[1]) * A[1]) < 1e-4,
    fig: triFig(triOf(9, 16)),
  }
}

/** p. 91 ex. 18: the ratio of the projections and the area: the height */
export function ratioAreaHeight(rng: Rng): Made {
  const [p, q] = pick(rng, RATIOS)
  const x = int(rng, 1, 6)
  const r = sq(p * q), S = ((p + q) * r * x * x) / 2
  const t = triOf(p * x, q * x)
  const ratio = ratioTex(rng, p, q)
  return {
    text: `În triunghiul $ABC$ cu $${an('A')} = 90^\\circ$ se duce $AD \\perp BC$, $D \\in BC$. Știind că $${ratio}$ și că aria triunghiului $ABC$ este de $${f(S)}$ $\\text{cm}^2$, aflați lungimea înălțimii din vârful $A$.`,
    solution: lines(
      `Fie $BD = ${p}x$ și $CD = ${q}x$. Din teorema înălțimii, $AD^2 = BD \\cdot CD = ${p * q}x^2$, deci $AD = ${r}x$.`,
      `$\\mathcal{A}_{ABC} = \\frac{BC \\cdot AD}{2} = \\frac{${p + q}x \\cdot ${r}x}{2} = ${f(((p + q) * r) / 2)}x^2 = ${f(S)}$, deci $x^2 = ${x * x}$ și $x = ${x}$.`,
      `$AD = ${r} \\cdot ${x} = ${r * x}$ cm.`,
    ),
    verify: () => near(areaOf([0, 0], [t.BC, 0], [t.BD, t.AD]), S) && near(t.AD, r * x) && near(t.BD / t.CD, p / q),
    fig: triFig(t),
  }
}

// ───────────────────────────── teorema catetei, level 1 ─────────────────────────────

/** p. 92 ex. 1: three small cases: BC and BD; AB and BC; BD and AB */
export function twoGivenBasic(rng: Rng): Made {
  const s = subItems(rng, 3, [['BC', 'BD'], ['AB', 'BC'], ['AB', 'BD']], { dec: false, lt: 'ABCD', area: false, unit: 'cm' })
  return {
    text: lines(`Într-un triunghi dreptunghic ${intro('ABCD')}, se dau:`, ...s.text),
    solution: lines(...s.solution),
    verify: s.verify,
    fig: namesFig('ABCD'),
  }
}

/** p. 92 ex. 2: the two projections: area and perimeter */
export function projectionsAreaPerimeter(rng: Rng): Made {
  let u: number, v: number
  do [u, v] = [int(rng, 1, 5), int(rng, 1, 5)]; while (u === v)
  const s = int(rng, 1, 5)
  const p = s * u * u, q = s * v * v, h = s * u * v, BC = p + q
  const t = triOf(p, q)
  const P = addAll(exact(BC, 1), radEx(1, p * BC), radEx(1, q * BC)), S = (BC * h) / 2
  return {
    text: `Proiecțiile catetelor unui triunghi dreptunghic pe ipotenuză au lungimile de ${p} cm și, respectiv, ${q} cm. Calculați aria și perimetrul triunghiului.`,
    solution: lines(
      `Ipotenuza este $${p} + ${q} = ${BC}$ cm. Din teorema înălțimii, $h^2 = ${p} \\cdot ${q} = ${p * q}$, deci $h = ${h}$ cm și $\\mathcal{A} = \\frac{${BC} \\cdot ${h}}{2} = ${f(S)}$ $${cm2}$.`,
      `Din teorema catetei, catetele sunt $\\sqrt{${p} \\cdot ${BC}} = ${root(p * BC)}$ cm și $\\sqrt{${q} \\cdot ${BC}} = ${root(q * BC)}$ cm.`,
      `$\\mathcal{P} = ${exactTex(P)}$ cm.`,
    ),
    verify: () => checkTri(t) && near(t.AB + t.AC + t.BC, exactValue(P)) && near(areaOf([0, 0], [BC, 0], [p, h]), S),
    fig: triFig(t),
  }
}

/** p. 92 ex. 3: the median AM and ∠MAC = 30° (or ∠MAB = 30°) */
export function medianAngle30(rng: Rng): Made {
  const m = int(rng, 4, 30)
  const atC = rng() < 0.6
  const given = atC ? 'MAC' : 'MAB'
  const B: Pt = [0, 0], C: Pt = [2 * m, 0], M: Pt = [m, 0]
  const A: Pt = [atC ? m / 2 : (3 * m) / 2, (m * Math.sqrt(3)) / 2]
  const D: Pt = [A[0], 0]
  const P = addAll(exact(3 * m, 1), radEx(m, 3)), S = exact(m * m, 2, 3)
  const [short, long] = atC ? ['AB', 'AC'] : ['AC', 'AB']
  const ratio = atC ? '\\frac{1}{3}' : '3'
  return {
    text: `În $\\triangle ABC$, $${an('A')} = 90^\\circ$, mediana $AM$ corespunzătoare ipotenuzei $BC$ are lungimea de ${m} cm, iar $${an(given)} = 30^\\circ$. Fie $D$ proiecția lui $A$ pe $BC$. Calculați: a) raportul $\\frac{BD}{CD}$; b) aria și perimetrul triunghiului $ABC$.`,
    solution: lines(
      `$AM = \\frac{BC}{2} = MB = MC$, deci $BC = ${2 * m}$ cm. Din $\\triangle MA${atC ? 'C' : 'B'}$ isoscel, $${an(atC ? 'C' : 'B')} = 30^\\circ$, deci $${short} = \\frac{BC}{2} = ${m}$ cm.`,
      `$${long}^2 = BC^2 - ${short}^2 = ${4 * m * m} - ${m * m} = ${3 * m * m}$, deci $${long} = ${exactTex(radEx(m, 3))}$ cm.`,
      `a) Din teorema catetei, proiecția catetei $${short}$ este $\\frac{${short}^2}{BC} = \\frac{${m * m}}{${2 * m}} = ${f(m / 2)}$ cm, iar cealaltă este $${f((3 * m) / 2)}$ cm. Deci $\\frac{BD}{CD} = ${ratio}$.`,
      `b) $\\mathcal{A} = \\frac{${short} \\cdot ${long}}{2} = ${exactTex(S)}$ $${cm2}$ și $\\mathcal{P} = ${exactTex(P)}$ cm.`,
    ),
    verify: () => right(B, A, C) && near(dist(A, M), m) && near(angleAt(A, M, atC ? C : B), 30) && near(dist(B, D) / dist(C, D), atC ? 1 / 3 : 3) && near(areaOf(A, B, C), exactValue(S)) && near(dist(A, B) + dist(B, C) + dist(C, A), exactValue(P)),
    fig: plane({ A, B, C, D, M }, 230, { s: 'A-B-C-A A-D A-M', ra: ['ADC', 'BAC'], ang: [given] }),
  }
}

const FEET: { dc: number; ad: number; ac: number; ec: number }[] = []
for (const [x, y, z] of PYS.slice(2)) for (let k = 1; k <= 12; k++) if ((x * x * k * 10) % z === 0 && z * k <= 100) FEET.push({ dc: x * k, ad: y * k, ac: z * k, ec: (x * x * k) / z })

/** p. 92 ex. 4: isosceles triangle, DE ⊥ AC: from BC and EC the perimeter and the area */
export function isoscelesLegFoot(rng: Rng): Made {
  const { dc, ad, ac, ec } = pick(rng, FEET)
  const A: Pt = [0, ad], B: Pt = [-dc, 0], C: Pt = [dc, 0], D: Pt = [0, 0]
  const E = foot(D, A, C)
  const P = 2 * ac + 2 * dc, S = dc * ad
  return {
    text: `În triunghiul isoscel $ABC$, $AB \\equiv AC$, se consideră $AD \\perp BC$, $D \\in BC$, și $DE \\perp AC$, $E \\in AC$. Dacă $BC = ${2 * dc}$ cm și $EC = ${f(ec)}$ cm, calculați: a) perimetrul triunghiului; b) aria triunghiului.`,
    solution: lines(
      `Înălțimea din vârful triunghiului isoscel este și mediană: $DC = \\frac{BC}{2} = ${dc}$ cm.`,
      `a) În $\\triangle ADC$ dreptunghic în $D$, $DE$ este înălțime, deci $DC^2 = EC \\cdot AC$, adică $AC = \\frac{${dc * dc}}{${f(ec)}} = ${ac}$ cm. $\\mathcal{P} = 2 \\cdot ${ac} + ${2 * dc} = ${P}$ cm.`,
      `b) $AD^2 = AC^2 - DC^2 = ${ac * ac} - ${dc * dc} = ${ad * ad}$, deci $AD = ${ad}$ cm și $\\mathcal{A} = \\frac{${2 * dc} \\cdot ${ad}}{2} = ${S}$ $${cm2}$.`,
    ),
    verify: () => near(dist(E, C), ec) && right(D, E, C) && near(dist(A, B), dist(A, C)) && near(dist(A, B) + dist(A, C) + dist(B, C), P) && near(areaOf(A, B, C), S),
    fig: plane({ A, B, C, D, E }, 200, { s: 'A-B-C-A A-D D-E', ra: ['ADB', 'DEC'] }),
  }
}

/** p. 92 ex. 5: rectangle, BE ⊥ AC: from EC and AE the perimeter and the area */
export function rectangleFootDiagonal(rng: Rng): Made {
  let u: number, v: number
  do [u, v] = [int(rng, 1, 5), int(rng, 1, 5)]; while (u === v)
  const s = int(rng, 1, 6)
  const ae = s * u * u, ec = s * v * v, h = s * u * v, AC = ae + ec
  const A: Pt = [0, 0], B: Pt = [ae, h], C: Pt = [AC, 0], D: Pt = [ec, -h], E: Pt = [ae, 0]
  const P = scaleEx(addAll(radEx(1, ae * AC), radEx(1, ec * AC)), 2), S = AC * h
  return {
    text: `În dreptunghiul $ABCD$, $BE \\perp AC$, $E \\in AC$. Dacă $EC = ${ec}$ cm și $AE = ${ae}$ cm, calculați perimetrul și aria dreptunghiului.`,
    solution: lines(
      `$AC = AE + EC = ${AC}$ cm. În $\\triangle ABC$ dreptunghic în $B$, din teorema catetei: $AB^2 = AE \\cdot AC = ${ae * AC}$ și $BC^2 = EC \\cdot AC = ${ec * AC}$.`,
      `$AB = ${root(ae * AC)}$ cm, $BC = ${root(ec * AC)}$ cm și $\\mathcal{P} = 2 \\cdot (AB + BC) = ${exactTex(P)}$ cm.`,
      `Din teorema înălțimii, $BE^2 = AE \\cdot EC = ${ae * ec}$, deci $BE = ${h}$ cm, iar $\\mathcal{A} = AC \\cdot BE = ${S}$ $${cm2}$.`,
    ),
    verify: () => right(A, B, C) && right(B, E, C) && near(dist(E, C), ec) && near(2 * (dist(A, B) + dist(B, C)), exactValue(P)) && near(areaOf(A, B, C, D), S),
    fig: plane({ A, B, C, D, E }, 230, { s: 'A-B-C-D-A A-C B-E', ra: ['BEC'] }),
  }
}

const TRAP: [number, number][] = []
for (let u = 1; u <= 10; u++) for (let w = u + 1; w <= 26; w++) if (gcd(u, w) === 1 && isSq(u * (w - u))) TRAP.push([u, w])

/** p. 92 ex. 6: right trapezoid with AC ⊥ BC, the bases proportional to two numbers, AD given */
export function rightTrapezoidProportional(rng: Rng): Made {
  const [u, w] = pick(rng, TRAP)
  const r = sq(u * (w - u))
  const k = int(rng, 1, Math.max(1, Math.floor(48 / r)))
  const j = int(rng, 1, 4)
  const cd = u * k, ab = w * k, h = r * k, n = (w - u) * w * k * k
  const A: Pt = [0, 0], B: Pt = [ab, 0], C: Pt = [cd, h], D: Pt = [0, h]
  const S = ((ab + cd) * h) / 2, P = sumRoot(ab + cd + h, n)
  return {
    text: `Într-un trapez dreptunghic $ABCD$, $${an('A')} = ${an('D')} = 90^\\circ$, bazele $CD$ și $AB$ sunt direct proporționale cu ${u * j} și, respectiv, ${w * j}. Știind că $AC \\perp BC$ și $AD = ${h}$ cm, calculați aria și perimetrul trapezului.`,
    solution: lines(
      `Fie $CD = ${u}x$, $AB = ${w}x$ și $CE \\perp AB$, $E \\in AB$. Atunci $CE = AD = ${h}$ cm, $AE = CD = ${u}x$ și $EB = ${w - u}x$.`,
      `În $\\triangle ACB$ dreptunghic în $C$, teorema înălțimii dă $CE^2 = AE \\cdot EB$, adică $${h * h} = ${u * (w - u)}x^2$, deci $x = ${k}$. Atunci $CD = ${cd}$ cm și $AB = ${ab}$ cm.`,
      `$BC^2 = CE^2 + EB^2 = ${h * h} + ${(ab - cd) ** 2} = ${n}$, deci $BC = ${root(n)}$ cm.`,
      `$\\mathcal{A} = \\frac{(${ab} + ${cd}) \\cdot ${h}}{2} = ${f(S)}$ $${cm2}$ și $\\mathcal{P} = ${P}$ cm.`,
    ),
    verify: () => right(A, C, B) && near(areaOf(A, B, C, D), S) && near(dist(A, B) + dist(B, C) + dist(C, D) + dist(D, A), exactValue(addExact(exact(ab + cd + h, 1), radEx(1, n)))),
    fig: plane({ A, B, C, D }, 220, { s: 'A-B-C-D-A A-C', ra: ['BAD', 'ADC', 'ACB'] }),
  }
}

// ───────────────────────────── teorema catetei, level 2 ─────────────────────────────

/** p. 91 ex. 11, p. 92 ex. 7–8, p. 93 ex. 12–15: two cases with decimal lengths */
export function twoGivenDecimal(rng: Rng): Made {
  const lt = pick(rng, ['ABCD', 'MNPQ'])
  const s = subItems(rng, 2, PAIRS.filter(([a, b]) => !(a === 'BD' && b === 'CD')), { dec: true, lt, area: false, unit: pick(rng, ['cm', 'dm']) })
  return {
    text: lines(`În triunghiul dreptunghic ${intro(lt)}, se dau:`, ...s.text),
    solution: lines(...s.solution),
    verify: s.verify,
    fig: namesFig(lt),
  }
}

/** [a, c]: AB : BC = a : c, with c² − a² a square */
const RT: [number, number, number][] = [[3, 5, 4], [4, 5, 3], [5, 13, 12], [12, 13, 5]]

/** p. 92 ex. 9: a leg and the ratio of its projection to the hypotenuse */
export function ratioToHyp(rng: Rng): Made {
  const [a, c, b] = pick(rng, RT)
  const s = int(rng, 1, Math.max(1, Math.floor(200 / (c * c))))
  const swap = rng() < 0.5
  const lt = swap ? 'ACBD' : 'ABCD'
  const t: Tri = { AB: a * c * s, BC: c * c * s, BD: a * a * s, CD: b * b * s, AC: b * c * s, AD: a * b * s }
  const [L, Pj, L2, Pj2] = [nm(lt, 'AB'), nm(lt, 'BD'), nm(lt, 'AC'), nm(lt, 'CD')]
  return {
    text: `În $\\triangle ABC$, $${an('A')} = 90^\\circ$, $AD \\perp BC$, $D \\in BC$, se dau $${L} = ${t.AB}$ cm și $\\frac{${Pj}}{BC} = \\frac{${a * a}}{${c * c}}$. Calculați $${Pj}$, $${Pj2}$, $BC$, $${L2}$ și $AD$.`,
    solution: lines(
      `Din teorema catetei, $${L}^2 = ${Pj} \\cdot BC = \\frac{${a * a}}{${c * c}} \\cdot BC^2$, deci $${L} = \\frac{${a}}{${c}} \\cdot BC$ și $BC = \\frac{${c}}{${a}} \\cdot ${t.AB} = ${t.BC}$ cm.`,
      `$${Pj} = \\frac{${a * a}}{${c * c}} \\cdot ${t.BC} = ${t.BD}$ cm și $${Pj2} = BC - ${Pj} = ${t.CD}$ cm.`,
      `$${L2}^2 = ${Pj2} \\cdot BC = ${t.CD} \\cdot ${t.BC} = ${t.CD * t.BC}$, deci $${L2} = ${t.AC}$ cm.`,
      `$AD^2 = BD \\cdot CD = ${t.BD * t.CD}$, deci $AD = ${t.AD}$ cm.`,
    ),
    verify: () => checkTri(t) && near(t.BD / t.BC, (a * a) / (c * c)),
    fig: triFig(t, lt),
  }
}

const TRIP: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25]]

/** p. 93 ex. 10: the ratio of a leg to the hypotenuse and the difference of the projections */
export function ratioDifference(rng: Rng): Made {
  const [x, y, z] = pick(rng, TRIP)
  const s = int(rng, 1, Math.max(1, Math.floor(300 / (z * z))))
  const lt = pick(rng, ['EFGT', 'ABCD', 'MNPQ'])
  const N = (n: string) => nm(lt, n)
  const t: Tri = { AB: x * z * s, BC: z * z * s, AC: y * z * s, BD: x * x * s, CD: y * y * s, AD: x * y * s }
  const less = x < y
  const [G, S1] = less ? ['CD', 'BD'] : ['BD', 'CD']
  const d = Math.abs(y * y - x * x) * s
  const num = y * y - x * x
  return {
    text: `În triunghiul dreptunghic $${N('ABC')}$, $${an(lt[0])} = 90^\\circ$, $${N('AD')} \\perp ${N('BC')}$, $${lt[3]} \\in ${N('BC')}$, se știe că $\\frac{${N('AB')}}{${N('BC')}} = \\frac{${x}}{${z}}$ și că $${N(G)} - ${N(S1)} = ${d}$ cm. Calculați: a) lungimile laturilor $${N('AB')}$ și $${N('BC')}$; b) lungimile proiecțiilor $${N('BD')}$ și $${N('CD')}$ și lungimea catetei $${N('AC')}$.`,
    solution: lines(
      `Notăm $${N('AB')} = ${x}a$ și $${N('BC')} = ${z}a$. Din teorema catetei, $${N('BD')} = \\frac{${N('AB')}^2}{${N('BC')}} = \\frac{${x * x}a}{${z}}$, deci $${N('CD')} = ${N('BC')} - ${N('BD')} = \\frac{${y * y}a}{${z}}$.`,
      `$${N(G)} - ${N(S1)} = \\frac{${Math.abs(num)}a}{${z}} = ${d}$, deci $a = ${z * s}$.`,
      `a) $${N('AB')} = ${t.AB}$ cm și $${N('BC')} = ${t.BC}$ cm.`,
      `b) $${N('BD')} = ${t.BD}$ cm, $${N('CD')} = ${t.CD}$ cm și, din teorema catetei, $${N('AC')}^2 = ${t.CD} \\cdot ${t.BC} = ${t.CD * t.BC}$, deci $${N('AC')} = ${t.AC}$ cm.`,
    ),
    verify: () => checkTri(t) && near(t.AB / t.BC, x / z) && near(Math.abs(t.CD - t.BD), d),
    fig: triFig(t, lt),
  }
}

/** p. 93 ex. 11: the median equal to a leg */
export function medianEqualsLeg(rng: Rng): Made {
  const m = 2 * int(rng, 3, 30)
  const atB = rng() < 0.5
  const [L, L2, PL, PL2] = atB ? ['AB', 'AC', 'BD', 'CD'] : ['AC', 'AB', 'CD', 'BD']
  const B: Pt = [0, 0], C: Pt = [2 * m, 0], M: Pt = [m, 0]
  const A: Pt = [atB ? m / 2 : (3 * m) / 2, (m * Math.sqrt(3)) / 2]
  const D: Pt = [A[0], 0]
  const P = addAll(exact(3 * m, 1), radEx(m, 3)), S = exact(m * m, 2, 3)
  return {
    text: `În $\\triangle ABC$, $${an('A')} = 90^\\circ$, mediana $AM$, $M \\in BC$, este congruentă cu latura $${L}$. Știind că $AM = ${m}$ cm și $AD \\perp BC$, $D \\in BC$, calculați: a) lungimile proiecțiilor $BD$ și $CD$; b) lungimea catetei $${L2}$; c) perimetrul și aria triunghiului.`,
    solution: lines(
      `$AM = \\frac{BC}{2}$, deci $BC = ${2 * m}$ cm, iar $${L} = AM = ${m}$ cm.`,
      `a) Din teorema catetei, $${PL} = \\frac{${L}^2}{BC} = \\frac{${m * m}}{${2 * m}} = ${m / 2}$ cm și $${PL2} = BC - ${PL} = ${(3 * m) / 2}$ cm.`,
      `b) $${L2}^2 = ${PL2} \\cdot BC = ${(3 * m) / 2} \\cdot ${2 * m} = ${3 * m * m}$, deci $${L2} = ${exactTex(radEx(m, 3))}$ cm.`,
      `c) $\\mathcal{P} = ${exactTex(P)}$ cm și $\\mathcal{A} = \\frac{AB \\cdot AC}{2} = ${exactTex(S)}$ $${cm2}$.`,
    ),
    verify: () => right(B, A, C) && near(dist(A, M), dist(A, atB ? B : C)) && near(dist(atB ? B : C, D), m / 2) && near(areaOf(A, B, C), exactValue(S)) && near(dist(A, B) + dist(B, C) + dist(C, A), exactValue(P)),
    fig: plane({ A, B, C, D, M }, 230, { s: 'A-B-C-A A-D A-M', ra: ['ADC', 'BAC'] }),
  }
}

// ───────────────────────────── teorema catetei, level 3 ─────────────────────────────

/** p. 93 ex. 16 a), 17 and test 4 ex. 1 b): a linear relation between the projections and the hypotenuse */
export function linearProjections(rng: Rng): Made {
  const t = pyTri(pick(rng, pyPool(rng() < 0.5, 10, 120, true)))
  const byDiff = rng() < 0.35
  const m = int(rng, 2, 8), n = rng() < 0.7 ? 1 : int(rng, 1, m - 1)
  const Sm = m * t.BD + n * t.CD, d = t.CD - t.BD
  const d10 = Math.round(d * 10)
  const dTex = d10 % 10 !== 0 && rng() < 0.5 ? (() => { const [a, b] = reduce(d10, 10); return `\\frac{${a}}{${b}}` })() : f(d)
  const rel = byDiff ? `CD - BD = ${dTex}` : `${m === 1 ? '' : m}BD + ${n === 1 ? '' : n}CD = ${f(Sm)}`
  return {
    text: `În $\\triangle ABC$, $${an('A')} = 90^\\circ$, $AB < AC$, $AD \\perp BC$, $D \\in BC$, se dau $${rel}$ cm și $BC = ${f(t.BC)}$ cm. Calculați $BD$, $CD$, $AB$, $AC$ și $AD$.`,
    solution: lines(
      byDiff
        ? `$BD + CD = ${f(t.BC)}$ și $CD - BD = ${dTex}$, deci $2 \\cdot CD = ${f(t.BC)} + ${dTex} = ${f(t.BC + d)}$, $CD = ${f(t.CD)}$ cm și $BD = ${f(t.BD)}$ cm.`
        : `$CD = BC - BD = ${f(t.BC)} - BD$, deci $${m}BD + ${n} \\cdot (${f(t.BC)} - BD) = ${f(Sm)}$, adică $${m - n} \\cdot BD = ${f((m - n) * t.BD)}$. Rezultă $BD = ${f(t.BD)}$ cm și $CD = ${f(t.CD)}$ cm.`,
      derive(t, 'ABCD', ['BD', 'CD', 'BC'], ['AB', 'AC', 'AD']).join(' '),
    ),
    verify: () => {
      const BD = byDiff ? (t.BC - d) / 2 : (Sm - n * t.BC) / (m - n)
      return checkTri(t) && near(BD, t.BD) && t.AB < t.AC
    },
    fig: triFig(t),
  }
}

const INV: { x: Dec; y: Dec; u: number; w: number }[] = []
for (const x of DECS) for (const y of DECS) {
  const [u, w] = reduce(y.n * x.d, x.n * y.d)
  if (x !== y && u < w && w <= 12) INV.push({ x, y, u, w })
}

/** p. 93 ex. 19: the right trapezoid with AC ⊥ BC, the bases inversely proportional to two decimals, BC given */
export function rightTrapezoidInverse(rng: Rng): Made {
  const { x, y, u, w } = pick(rng, INV)
  const k = int(rng, 3, 15)
  const cd = u * k, ab = w * k, hn = u * (w - u), bn = (w - u) * w * k * k
  const AD = radEx(k, hn), BC = radEx(1, bn), AC = radEx(k, u * w)
  const P = addAll(exact(ab + cd, 1), AD, BC), S = scaleEx(radEx(k, hn), ab + cd, 2)
  const h = exactValue(AD)
  const A: Pt = [0, 0], B: Pt = [ab, 0], C: Pt = [cd, h], D: Pt = [0, h]
  return {
    text: `În trapezul dreptunghic $ABCD$, $${an('A')} = ${an('D')} = 90^\\circ$, $AB \\parallel CD$, $AB > CD$, avem $AC \\perp BC$ și $BC = ${exactTex(BC)}$ cm. Bazele $CD$ și $AB$ sunt invers proporționale cu numerele $${x.t}$ și, respectiv, $${y.t}$. Calculați: a) $CD$, $AB$ și diagonala $AC$; b) perimetrul și aria trapezului.`,
    solution: lines(
      `$${x.t} = \\frac{${x.n}}{${x.d}}$, $${y.t} = \\frac{${y.n}}{${y.d}}$ și $CD \\cdot \\frac{${x.n}}{${x.d}} = AB \\cdot \\frac{${y.n}}{${y.d}}$, deci $\\frac{CD}{AB} = \\frac{${u}}{${w}}$: $CD = ${u}x$, $AB = ${w}x$.`,
      `Fie $CE \\perp AB$, $E \\in AB$: $EB = AB - CD = ${w - u}x$. În $\\triangle ACB$ dreptunghic în $C$, $BC^2 = EB \\cdot AB = ${(w - u) * w}x^2 = ${bn}$, deci $x = ${k}$.`,
      `a) $CD = ${cd}$ cm, $AB = ${ab}$ cm, iar $AD^2 = CE^2 = AE \\cdot EB = ${cd} \\cdot ${ab - cd} = ${cd * (ab - cd)}$, deci $AD = ${exactTex(AD)}$ cm și $AC^2 = AE \\cdot AB = ${cd * ab}$, $AC = ${exactTex(AC)}$ cm.`,
      `b) $\\mathcal{P} = ${exactTex(P)}$ cm și $\\mathcal{A} = \\frac{(AB + CD) \\cdot AD}{2} = ${exactTex(S)}$ $${cm2}$.`,
    ),
    verify: () => right(A, C, B) && near(dist(B, C), exactValue(BC)) && near(cd * (x.n / x.d), ab * (y.n / y.d)) && near(dist(A, C), exactValue(AC)) && near(areaOf(A, B, C, D), exactValue(S)) && near(dist(A, B) + dist(B, C) + dist(C, D) + dist(D, A), exactValue(P)),
    fig: plane({ A, B, C, D }, 220, { s: 'A-B-C-D-A A-C', ra: ['BAD', 'ADC', 'ACB'] }),
  }
}

const BDP: { ad: number; bd: number; ab: number; am: number; h: number }[] = []
for (const [x, y, z] of TRIP) for (let s = 1; s <= 30; s++) {
  const ad = x * s, bd = y * s, ab = z * s
  if (ab <= 150 && (ad * ad) % ab === 0 && (ad * bd) % ab === 0 && ab * ab > 2 * ad * ad) BDP.push({ ad, bd, ab, am: (ad * ad) / ab, h: (ad * bd) / ab })
}

/** p. 93 ex. 20: isosceles trapezoid with BD ⊥ AD, BD and AB given */
export function isoscelesBdPerp(rng: Rng): Made {
  const { ad, bd, ab, am, h } = pick(rng, BDP)
  const cd = ab - 2 * am, P = ab + cd + 2 * ad, S = ((ab + cd) * h) / 2
  const A: Pt = [0, 0], B: Pt = [ab, 0], C: Pt = [ab - am, h], D: Pt = [am, h]
  return {
    text: `Fie $ABCD$ un trapez isoscel, $AB \\parallel CD$ și $AB > CD$. Știind că $BD \\perp AD$, $BD = ${bd}$ cm și $AB = ${ab}$ cm, calculați perimetrul și aria trapezului.`,
    solution: lines(
      `În $\\triangle ABD$ dreptunghic în $D$: $AD^2 = AB^2 - BD^2 = ${ab * ab} - ${bd * bd} = ${ad * ad}$, deci $AD = BC = ${ad}$ cm.`,
      `Fie $DM \\perp AB$, $M \\in AB$. Din teorema catetei, $AM = \\frac{AD^2}{AB} = ${am}$ cm, iar $DM = \\frac{AD \\cdot BD}{AB} = ${h}$ cm.`,
      `Trapezul fiind isoscel, $CD = AB - 2 \\cdot AM = ${cd}$ cm.`,
      `$\\mathcal{P} = AB + CD + 2 \\cdot AD = ${P}$ cm și $\\mathcal{A} = \\frac{(AB + CD) \\cdot DM}{2} = ${f(S)}$ $${cm2}$.`,
    ),
    verify: () => right(A, D, B) && near(dist(B, D), bd) && near(dist(B, C), ad) && near(dist(A, D), ad) && near(areaOf(A, B, C, D), S) && near(dist(C, D), cd),
    fig: plane({ A, B, C, D }, 230, { s: 'A-B-C-D-A B-D', ra: ['ADB'] }),
  }
}

/** p. 93 ex. 21 and p. 94 ex. 22: the right trapezoid with AC ⊥ BC and ∠B = 45° or 60° */
export function rightTrapezoidAcBc(rng: Rng): Made {
  const deg = pick(rng, [45, 60]), g = int(rng, 1, 9), r = pick(rng, [1, 3])
  // each length as [c, n], that is c·√n
  const L: Record<string, [number, number]> = deg === 45
    ? { PQ: [g, r], AD: [2 * g, r], CD: [2 * g, r], AB: [4 * g, r], AC: [2 * g, 2 * r], BC: [2 * g, 2 * r] }
    : { MN: [14 * g, r], AD: [4 * g, 3 * r], CD: [12 * g, r], AB: [16 * g, r], AC: [8 * g, 3 * r], BC: [8 * g, r], DIST: [7 * g, 3 * r] }
  const E = (k: string) => radEx(L[k][0], L[k][1])
  const t = (k: string) => exactTex(E(k))
  const val = (k: string) => exactValue(E(k))
  const P = addAll(E('AB'), E('BC'), E('CD'), E('AD'))
  const S = deg === 45 ? exact(6 * g * g * r, 1) : radEx(56 * g * g * r, 3)
  const ab = val('AB'), cd = val('CD'), h = val('AD')
  const A: Pt = [0, 0], B: Pt = [ab, 0], C: Pt = [cd, h], D: Pt = [0, h]
  const M: Pt = [0, h / 2], N: Pt = [(ab + cd) / 2, h / 2]
  const Pp = meet(M, N, A, C), Q = meet(M, N, B, D)
  const intro2 = `Se consideră trapezul dreptunghic $ABCD$, cu $AB \\parallel CD$, $AB > CD$, $${an('A')} = ${an('D')} = 90^\\circ$ și $${an('B')} = ${deg}^\\circ$, iar $AC \\perp BC$. Fie $MN$ linia mijlocie a trapezului, $M \\in AD$, $N \\in BC$.`
  const text = deg === 45
    ? `${intro2} Dacă $MN \\cap AC = \\{P\\}$, $MN \\cap BD = \\{Q\\}$ și $PQ = ${t('PQ')}$ cm, calculați: a) lungimile bazelor $AB$ și $CD$; b) lungimea diagonalei $AC$ și a înălțimii $AD$; c) perimetrul și aria trapezului.`
    : `${intro2} Știind că $MN = ${t('MN')}$ cm, calculați: a) lungimile bazelor $AB$ și $CD$; b) lungimea înălțimii $AD$ și a diagonalei $AC$; c) perimetrul și aria trapezului; d) distanța de la punctul $M$ la dreapta $BC$.`
  const solution = deg === 45
    ? lines(
      `$\\triangle ACB$ este dreptunghic isoscel, iar $${an('DCA')} = ${an('CAB')} = 45^\\circ$, deci și $\\triangle ADC$ este dreptunghic isoscel: $AD = DC = x$, $AC = x\\sqrt{2}$, $AB = AC\\sqrt{2} = 2x$.`,
      `$P$ și $Q$ sunt mijloacele diagonalelor, deci $PQ = \\frac{AB - CD}{2} = \\frac{x}{2} = ${t('PQ')}$ și $x = ${t('AD')}$.`,
      `a) $AB = ${t('AB')}$ cm și $CD = ${t('CD')}$ cm.`,
      `b) $AC = BC = ${t('AC')}$ cm și $AD = ${t('AD')}$ cm.`,
      `c) $\\mathcal{P} = ${exactTex(P)}$ cm și $\\mathcal{A} = \\frac{(AB + CD) \\cdot AD}{2} = ${exactTex(S)}$ $${cm2}$.`,
    )
    : lines(
      `$${an('CAB')} = 30^\\circ$, deci $BC = \\frac{AB}{2}$. Cum $${an('DCA')} = 30^\\circ$, $AD = \\frac{AC}{2}$. Notăm $BC = 2x$: $AB = 4x$, $AC = 2x\\sqrt{3}$, $AD = x\\sqrt{3}$, $CD = 3x$.`,
      `$MN = \\frac{AB + CD}{2} = \\frac{7x}{2} = ${t('MN')}$, deci $x = ${exactTex(radEx(4 * g, r))}$.`,
      `a) $AB = ${t('AB')}$ cm și $CD = ${t('CD')}$ cm. b) $AD = ${t('AD')}$ cm și $AC = ${t('AC')}$ cm.`,
      `c) $\\mathcal{P} = ${exactTex(P)}$ cm și $\\mathcal{A} = \\frac{(AB + CD) \\cdot AD}{2} = ${exactTex(S)}$ $${cm2}$.`,
      `d) $M$ fiind mijlocul lui $AD$, distanța de la $M$ la $BC$ este media distanțelor de la $A$ și de la $D$ la $BC$: distanța de la $A$ este $AC = ${t('AC')}$, iar cea de la $D$ este $\\frac{3}{4} \\cdot AC$. Obținem $\\frac{7}{8} \\cdot AC = ${t('DIST')}$ cm.`,
    )
  return {
    text,
    solution,
    verify: () => right(A, C, B) && near(angleAt(B, A, C), deg) && near(dist(B, C), val('BC')) && near(dist(A, C), val('AC'))
      && near(areaOf(A, B, C, D), exactValue(S)) && near(dist(A, B) + dist(B, C) + dist(C, D) + dist(D, A), exactValue(P))
      && (deg === 45 ? near(dist(Pp, Q), val('PQ')) : near(dist(M, N), val('MN')) && near(dist(M, foot(M, B, C)), val('DIST'))),
    fig: deg === 45
      ? plane({ A, B, C, D, M, N, P: Pp, Q }, 240, { s: 'A-B-C-D-A A-C B-D M-N', ra: ['BAD', 'ADC', 'ACB'], dot: 'P Q' })
      : plane({ A, B, C, D, M, N }, 240, { s: 'A-B-C-D-A A-C M-N', ra: ['BAD', 'ADC', 'ACB'] }),
  }
}

const QUAD: { a: number; b: number; c: number }[] = []
for (let b = 3; b <= 60; b++) for (let c = b + 1; c <= 100; c++) {
  const a2 = c * c - b * b
  if (isSq(a2) && c + b <= 150 && isSq(2 * b * (c - b)) && isSq(2 * b * (c + b))) QUAD.push({ a: sq(a2), b, c })
}

/** p. 94 ex. 23–24: a leg and the projection of the other one */
export function quadraticProjection(rng: Rng): Made {
  const { a, b, c } = pick(rng, QUAD)
  const lt = rng() < 0.5 ? 'ABCD' : 'ACBD'
  // in the roles of ABCD: AC = a, BD = 2b, CD = c − b
  const t: Tri = { BD: 2 * b, CD: c - b, BC: c + b, AC: a, AB: sq(2 * b * (c + b)), AD: sq(2 * b * (c - b)) }
  const N = (n: string) => nm(lt, n)
  const P = t.AB + t.AC + t.BC, S = (t.BC * t.AD) / 2
  const [p, q] = reduce(t.CD, t.BD)
  return {
    text: `În $\\triangle ABC$, $${an('A')} = 90^\\circ$, $AD \\perp BC$, $D \\in BC$, se dau $${N('AC')} = ${a}$ cm și $${N('BD')} = ${2 * b}$ cm. Calculați: a) lungimea catetei $${N('AB')}$ și a înălțimii $AD$; b) perimetrul și aria triunghiului $ABC$; c) valoarea raportului $\\frac{\\mathcal{A}_{${N('ACD')}}}{\\mathcal{A}_{${N('ABD')}}}$.`,
    solution: lines(
      `Notăm $${N('CD')} = x$. Din teorema catetei, $${N('AC')}^2 = ${N('CD')} \\cdot BC$, adică $x(x + ${2 * b}) = ${a * a}$, deci $x^2 + ${2 * b}x = ${a * a}$.`,
      `Adunăm $${b * b}$: $(x + ${b})^2 = ${a * a + b * b} = ${c}^2$, deci $x + ${b} = ${c}$ și $x = ${c - b}$. Deci $${N('CD')} = ${t.CD}$ cm și $BC = ${t.BC}$ cm.`,
      `a) $${N('AB')}^2 = ${N('BD')} \\cdot BC = ${t.BD * t.BC}$, deci $${N('AB')} = ${t.AB}$ cm; $AD^2 = BD \\cdot CD = ${t.BD * t.CD}$, deci $AD = ${t.AD}$ cm.`,
      `b) $\\mathcal{P} = ${P}$ cm și $\\mathcal{A} = \\frac{BC \\cdot AD}{2} = ${f(S)}$ $${cm2}$.`,
      `c) Triunghiurile au aceeași înălțime $AD$, deci $\\frac{\\mathcal{A}_{${N('ACD')}}}{\\mathcal{A}_{${N('ABD')}}} = \\frac{${N('CD')}}{${N('BD')}} = ${q === 1 ? p : `\\frac{${p}}{${q}}`}$.`,
    ),
    verify: () => checkTri(t) && near(t.AC * t.AC, t.CD * (t.CD + t.BD)),
    fig: triFig(t, lt),
  }
}

/** p. 94 ex. 25 and 27: the isosceles trapezoid with three equal sides and AC ⊥ BC */
export function isoscelesThreeEqual(rng: Rng): Made {
  const s = int(rng, 2, 15)
  const byMid = rng() < 0.5
  const AB = radEx(4 * s, 3), CD = radEx(2 * s, 3), h = 3 * s, AC = 6 * s
  const P = radEx(10 * s, 3), S = radEx(9 * s * s, 3), BCD = radEx(3 * s * s, 3)
  const cd = exactValue(CD), ab = exactValue(AB)
  const A: Pt = [0, 0], B: Pt = [ab, 0], C: Pt = [ab - cd / 2, h], D: Pt = [cd / 2, h]
  const E: Pt = [(A[0] + D[0]) / 2, h / 2], F: Pt = [(B[0] + C[0]) / 2, h / 2]
  const M = meet(E, F, A, C), N = meet(E, F, B, D)
  const given = byMid
    ? `linia mijlocie $EF$ intersectează diagonalele $AC$ și $BD$ în punctele $M$, respectiv $N$, cu $MN = ${exactTex(radEx(s, 3))}$ cm`
    : `$AB - CD = ${exactTex(CD)}$ cm`
  return {
    text: `Se consideră trapezul isoscel $ABCD$, $AB \\parallel CD$, $AB > CD$, cu $AD = DC = BC$ și $AC \\perp BC$, în care ${given}. Calculați: a) lungimile bazelor; b) lungimea diagonalei $AC$ și a înălțimii trapezului; c) perimetrul și aria trapezului; d) aria triunghiului $BCD$.`,
    solution: lines(
      `Fie $AD = DC = BC = x$. $\\triangle ADC$ este isoscel, deci $${an('DAC')} = ${an('DCA')} = ${an('CAB')}$, adică $AC$ este bisectoarea unghiului $A$. Cum trapezul e isoscel și $AC \\perp BC$, rezultă $${an('B')} = 60^\\circ$ și $AB = 2x$.`,
      byMid ? `$MN = \\frac{AB - CD}{2} = \\frac{x}{2}$, deci $x = ${exactTex(CD)}$.` : `$AB - CD = 2x - x = x$, deci $x = ${exactTex(CD)}$.`,
      `a) $CD = ${exactTex(CD)}$ cm și $AB = ${exactTex(AB)}$ cm.`,
      `b) $AC^2 = AB^2 - BC^2 = 3x^2$, deci $AC = ${AC}$ cm; înălțimea este $\\frac{AC \\cdot BC}{AB} = \\frac{AC}{2} = ${h}$ cm.`,
      `c) $\\mathcal{P} = 5x = ${exactTex(P)}$ cm și $\\mathcal{A} = \\frac{(AB + CD) \\cdot ${h}}{2} = ${exactTex(S)}$ $${cm2}$.`,
      `d) $\\mathcal{A}_{BCD} = \\frac{CD \\cdot ${h}}{2} = ${exactTex(BCD)}$ $${cm2}$.`,
    ),
    verify: () => right(A, C, B) && near(dist(A, D), cd) && near(dist(B, C), cd) && near(dist(M, N), exactValue(radEx(s, 3))) && near(dist(A, C), AC)
      && near(areaOf(A, B, C, D), exactValue(S)) && near(areaOf(B, C, D), exactValue(BCD)) && near(ab + 3 * cd, exactValue(P)),
    fig: byMid
      ? plane({ A, B, C, D, E, F, M, N }, 240, { s: 'A-B-C-D-A A-C B-D E-F', ra: ['ACB'], dot: 'M N' })
      : plane({ A, B, C, D }, 240, { s: 'A-B-C-D-A A-C', ra: ['ACB'] }),
  }
}

/** p. 95 ex. 29 and autoevaluare III.2: the height and the difference of the projections */
export function projectionDifference(rng: Rng): Made {
  const t = pyTri(pick(rng, pyPool(false, 10, 150, true)))
  const d = t.CD - t.BD
  const [long, short] = rng() < 0.5 ? ['CD', 'BD'] : ['BD', 'CD']
  const lt = long === 'CD' ? 'ABCD' : 'ACBD'
  const N = (n: string) => nm(lt, n)
  const P = t.AB + t.AC + t.BC, S = (t.BC * t.AD) / 2
  const given = rng() < 0.5 ? `$${short} = ${long} - ${d}$` : `$${long}$ este cu ${d} cm mai mare decât $${short}$`
  return {
    text: `În $\\triangle ABC$, $${an('A')} = 90^\\circ$, $AD \\perp BC$, $D \\in BC$, cu $AD = ${t.AD}$ cm, iar ${given}. Calculați: a) lungimile segmentelor $BD$ și $CD$; b) lungimile catetelor $AB$, $AC$ și a ipotenuzei $BC$; c) perimetrul și aria triunghiului $ABC$.`,
    solution: lines(
      `Notăm $${long} = x$, deci $${short} = x - ${d}$. Din teorema înălțimii, $x(x - ${d}) = ${t.AD * t.AD}$.`,
      `Adunăm $${f((d / 2) ** 2)}$: $(x - ${f(d / 2)})^2 = ${f(t.AD * t.AD + (d / 2) ** 2)} = ${f(t.BC / 2)}^2$, deci $x = ${f(t.BC / 2)} + ${f(d / 2)} = ${t.CD}$.`,
      `a) $${long} = ${t.CD}$ cm și $${short} = ${t.BD}$ cm.`,
      `b) $BC = ${t.BC}$ cm; din teorema catetei, $${N('AB')} = \\sqrt{${t.BD} \\cdot ${t.BC}} = ${t.AB}$ cm și $${N('AC')} = \\sqrt{${t.CD} \\cdot ${t.BC}} = ${t.AC}$ cm.`,
      `c) $\\mathcal{P} = ${P}$ cm și $\\mathcal{A} = \\frac{BC \\cdot AD}{2} = ${f(S)}$ $${cm2}$.`,
    ),
    verify: () => checkTri(t) && near(t.CD - t.BD, d) && near((t.CD - d / 2) ** 2, t.AD * t.AD + (d / 2) ** 2),
    fig: triFig(t, lt),
  }
}

/** p. 95 ex. 31: can a bar fit along the diagonal of a square garage */
export function garageDiagonal(rng: Rng): Made {
  const a = int(rng, 3, 12)
  const len = Math.floor(a * Math.SQRT2) + int(rng, 0, 1)
  const fits = len * len <= 2 * a * a
  const [obj, article] = pick(rng, [['o șină', 'ea'], ['o bară', 'ea'], ['o țeavă', 'ea'], ['o grindă', 'ea']])
  return {
    text: `Un garaj are baza în formă de pătrat cu latura de ${a} m. Se poate așeza în garaj, pe podea, ${obj} cu lungimea de ${len} m? Justificați.`,
    solution: lines(
      `Cel mai lung segment din pătrat este diagonala: $d^2 = ${a}^2 + ${a}^2 = ${2 * a * a}$, deci $d = ${a}\\sqrt{2}$ m.`,
      `Comparăm pătratele: $${len}^2 = ${len * len}$ și $d^2 = ${2 * a * a}$, deci $${len} ${fits ? '<' : '>'} ${a}\\sqrt{2}$.`,
      fits ? `Da, ${article} încape așezată pe diagonală.` : `Nu, ${article} este mai lungă decât diagonala.`,
    ),
    verify: () => fits === len <= Math.hypot(a, a),
    noFig: true,
  }
}

// ───────────────────────────── teste, level 3 ─────────────────────────────

/** p. 95–96, tests 1–4: three triangles with two lengths given each */
export function testItems(rng: Rng): Made {
  const lt = 'ABCD'
  const s = subItems(rng, 3, PAIRS, { dec: rng() < 0.6, lt, area: true, unit: '' })
  return {
    text: lines(`Într-un triunghi dreptunghic ${intro(lt)}, se dau:`, ...s.text),
    solution: lines(...s.solution),
    verify: s.verify,
    fig: namesFig(lt),
  }
}

/** p. 97 II.2: BC, AD and AB < AC: the projections */
export function sumProductProj(rng: Rng): Made {
  const t = pyTri(pick(rng, pyPool(false, 10, 150, true)))
  const d = t.CD - t.BD
  return {
    text: `Triunghiul $ABC$ are $${an('A')} = 90^\\circ$, $AD \\perp BC$, $D \\in BC$, $AB < AC$, $BC = ${t.BC}$ cm și $AD = ${t.AD}$ cm. Calculați lungimile segmentelor $CD$ și $BD$.`,
    solution: lines(
      `$BD + CD = ${t.BC}$ și, din teorema înălțimii, $BD \\cdot CD = AD^2 = ${t.AD * t.AD}$.`,
      `$(CD - BD)^2 = (CD + BD)^2 - 4 \\cdot BD \\cdot CD = ${t.BC * t.BC} - ${4 * t.AD * t.AD} = ${d * d}$. Cum $AB < AC$, $BD < CD$, deci $CD - BD = ${d}$.`,
      `$CD = \\frac{${t.BC} + ${d}}{2} = ${t.CD}$ cm și $BD = ${t.BD}$ cm.`,
    ),
    verify: () => checkTri(t) && t.AB < t.AC && near((t.BC - d) / 2 * ((t.BC + d) / 2), t.AD * t.AD),
    fig: triFig(t),
  }
}

const DIAG: { x: number; y: number; z: number; s: number }[] = []
for (const [x, y, z] of TRIP) for (let s = 1; s <= 60; s++) if ((x * x * s) % z === 0 && x * s <= 150 && z * s <= 250) DIAG.push({ x, y, z, s })

/** p. 97 II.4: rectangle, the projection of BC on the diagonal BD: CD */
export function rectangleProjectionDiag(rng: Rng): Made {
  const { x, y, z, s } = pick(rng, DIAG)
  const bc = x * s, cd = y * s, bd = z * s, pr = (bc * bc) / bd
  const A: Pt = [0, cd], B: Pt = [0, 0], C: Pt = [bc, 0], D: Pt = [bc, cd]
  const E = foot(C, B, D)
  const area = rng() < 0.5
  return {
    text: `În dreptunghiul $ABCD$, $BC = ${bc}$ cm, iar proiecția laturii $BC$ pe diagonala $BD$ are lungimea de ${pr} cm. Calculați lungimea laturii $CD$${area ? ' și aria dreptunghiului' : ''}.`,
    solution: lines(
      `Fie $CE \\perp BD$, $E \\in BD$, deci $BE = ${pr}$ cm. În $\\triangle BCD$ dreptunghic în $C$, teorema catetei dă $BC^2 = BE \\cdot BD$, deci $BD = \\frac{${bc * bc}}{${pr}} = ${bd}$ cm.`,
      `$CD^2 = BD^2 - BC^2 = ${bd * bd} - ${bc * bc} = ${cd * cd}$, deci $CD = ${cd}$ cm.`,
      area ? `$\\mathcal{A} = BC \\cdot CD = ${bc} \\cdot ${cd} = ${bc * cd}$ $${cm2}$.` : '',
    ),
    verify: () => near(dist(B, E), pr) && near(dist(C, D), cd) && right(B, E, C) && near(areaOf(A, B, C, D), bc * cd),
    // schematic: the real sides can be too unlike each other to be read
    fig: plane({ A: [0, 3], B: [0, 0], C: [4, 0], D: [4, 3], E: [2.56, 1.92] }, 160, { s: 'A-B-C-D-A B-D C-E', ra: ['BEC'] }),
  }
}

/** p. 97 III.1: the ratio of the projections and the perimeter: the area */
export function perimeterRatioArea(rng: Rng): Made {
  const [x, y, z] = pick(rng, TRIP)
  const a = int(rng, 1, Math.max(2, Math.floor(400 / (x + y + z))))
  const t: Tri = { AB: x * a, AC: y * a, BC: z * a, BD: (x * x * a) / z, CD: (y * y * a) / z, AD: (x * y * a) / z }
  const P = (x + y + z) * a, S = (x * y * a * a) / 2
  return {
    text: `Într-un triunghi dreptunghic, raportul lungimilor proiecțiilor catetelor pe ipotenuză este egal cu $\\frac{${x * x}}{${y * y}}$, iar perimetrul triunghiului este de ${P} cm. Calculați aria triunghiului.`,
    solution: lines(
      `Cu $\\frac{AB^2}{AC^2} = \\frac{BD \\cdot BC}{CD \\cdot BC} = \\frac{BD}{CD} = \\frac{${x * x}}{${y * y}}$, obținem $\\frac{AB}{AC} = \\frac{${x}}{${y}}$: $AB = ${x}k$, $AC = ${y}k$.`,
      `$BC^2 = AB^2 + AC^2 = ${x * x + y * y}k^2$, deci $BC = ${z}k$.`,
      `$\\mathcal{P} = ${x + y + z}k = ${P}$, deci $k = ${a}$. Atunci $AB = ${t.AB}$ cm, $AC = ${t.AC}$ cm și $\\mathcal{A} = \\frac{AB \\cdot AC}{2} = ${f(S)}$ $${cm2}$.`,
    ),
    verify: () => checkTri(t) && near(t.BD / t.CD, (x * x) / (y * y)) && near(t.AB + t.AC + t.BC, P) && near(areaOf([0, 0], [t.BC, 0], [t.BD, t.AD]), S),
    fig: triFig(t),
  }
}

/** p. 98 III.4: the height and the ratio of the legs: area and perimeter */
export function heightLegRatio(rng: Rng): Made {
  const [x, y, z] = pick(rng, TRIP)
  const j = int(rng, 1, Math.max(1, Math.floor(120 / (x * y))))
  const a = z * j
  const t: Tri = { AB: x * a, AC: y * a, BC: z * a, BD: x * x * j, CD: y * y * j, AD: x * y * j }
  const P = t.AB + t.AC + t.BC, S = (t.BC * t.AD) / 2
  return {
    text: `În $\\triangle ABC$, $${an('A')} = 90^\\circ$, înălțimea $AD = ${t.AD}$ cm, $D \\in BC$, iar $\\frac{AB}{AC} = \\frac{${x}}{${y}}$. Calculați aria și perimetrul triunghiului.`,
    solution: lines(
      `Fie $AB = ${x}k$ și $AC = ${y}k$. Atunci $BC^2 = AB^2 + AC^2 = ${z * z}k^2$, deci $BC = ${z}k$.`,
      `$AD = \\frac{AB \\cdot AC}{BC} = \\frac{${x * y}k}{${z}} = ${t.AD}$, deci $k = ${a}$.`,
      `$AB = ${t.AB}$ cm, $AC = ${t.AC}$ cm, $BC = ${t.BC}$ cm.`,
      `$\\mathcal{A} = \\frac{AB \\cdot AC}{2} = ${f(S)}$ $${cm2}$ și $\\mathcal{P} = ${P}$ cm.`,
    ),
    verify: () => checkTri(t) && near(t.AB / t.AC, x / y) && near(areaOf([0, 0], [t.BC, 0], [t.BD, t.AD]), S),
    fig: triFig(t),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-aa-height', label: 'Teorema înălțimii: proiecții, romburi, trapeze (Mate 2000+)', topic: 'Geometrie', joins: 'vii-height-leg',
    forms: {
      1: [proportionalProjections, equalPartsProjections, mixedUnits],
      2: [rectangleFoot, rhombusFoot, perpDiagonalsTrapezoid, isoscelesTrapezoidFoot],
      3: [projectionRatio, heightMedianAngle, rhombusProjection, areaProductHeight, ratioAreaHeight],
    },
  },
  {
    id: 'vii-m2000-aa-leg', label: 'Teorema catetei: catete, proiecții, trapeze (Mate 2000+)', topic: 'Geometrie', joins: 'vii-height-leg',
    forms: {
      1: [twoGivenBasic, projectionsAreaPerimeter, medianAngle30, isoscelesLegFoot, rectangleFootDiagonal, rightTrapezoidProportional],
      2: [twoGivenDecimal, ratioToHyp, ratioDifference, medianEqualsLeg],
      3: [linearProjections, rightTrapezoidInverse, isoscelesBdPerp, rightTrapezoidAcBc, quadraticProjection, isoscelesThreeEqual, projectionDifference, garageDiagonal],
    },
  },
  {
    id: 'vii-m2000-aa-tests', label: 'Recapitulare: teorema înălțimii și a catetei (Mate 2000+)', topic: 'Geometrie', joins: 'vii-height-leg',
    forms: { 1: [], 2: [], 3: [testItems, sumProductProj, rectangleProjectionDiag, perimeterRatioArea, heightLegRatio] },
  },
]
