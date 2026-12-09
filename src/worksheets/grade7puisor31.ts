// Grade VII geometry after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Geometrie\7 Asemanarea triunghiurilor (p. 81-91)\7.4 Criterii de asemanare (p. 87-89)`,
// answers pp. 129–130): lesson 7.4, the criteria of similarity (U.U., L.U.L., L.L.L.). One new kind,
// `vii-similarity-criteria`. Levels by the book's stars: ex. 1 (*, the eight drawings, here with the numbers in the
// statement, split by criterion) at level 1; ex. 2, 3, 4, 5, 6, 8 (with ex. 10 as its L.L.L. variant), 9, 11, 12, 13
// (**) at level 2; ex. 15, 16–18, 19, 20, 21, 22 (***, the ones with numbers; Pythagoras and Heron where the book's
// answers need them) at level 3. p. 87 also holds the end of 7.3: only 7.4's exercises are used.
// Left out: ex. 7 (three right-triangle configurations solved with Pythagoras and radicals, chapter 8's metric
// relations more than the criteria), ex. 14 (the tangent–chord angle and radicals: BC = 3√5), ex. 10 as a proof
// (kept as the L.L.L. variant of ex. 8, asking the ratio of the bases), the proofs ex. 23–30, 32, 33, ex. 31 (a
// condition on two circles, a proof) and ex. 34 (yes/no questions on a construction, all proofs).
// Book data: in ex. 4 the given sides do not fit the given angles (a): ∡A = 70°, ∡B = 30° need BC/AC ≈ 1,88, the book
// has 15/12; b) and c) likewise), so the generated ex. 4 gives the congruent angles without degrees (any numeric
// angle fixes the shape and no whole sides fit it). The answer of ex. 15 names △DEC ∼ △ADB (it is △ADC, congruent to
// △ADB); no other errors in the answers checked (ex. 2, 3, 5, 9, 11–13, 15–18, 19–22).
// Figures: own `fig` on the forms with one configuration (points on lines, chords, circles); `noFig` where the two
// triangles are separate and only given by numbers (ex. 1 U.U. and L.L.L., ex. 4, ex. 6): drawing them is the
// student's task and an exact drawing would show whether they are similar. Each form names its exercise.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { frac, int, pick, shuffle, type Rng } from './tex'
import { close, lines } from './grade7puisor5'
import { along, plane, type Fig, type Pt } from '../models/figure'

type Pts = Record<string, Pt>
type More = Omit<Fig, 'w' | 'h' | 'p'>
/** a length as the book writes it: 3,5 */
const n = (x: number) => String(Math.round(x * 1e4) / 1e4).replace('.', '{,}')
const T = (s: string) => `\\triangle ${s}`
const ang = (s: string) => `\\angle ${s}`
const P = (s: string) => `\\mathcal{P}_{${s}}`
const Ar = (s: string) => `\\mathcal{A}_{${s}}`
const sim = (a: string, b: string) => `${T(a)} \\sim ${T(b)}`
const deg = (x: number) => `${x}^\\circ`
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
const dir = (t: number): Pt => [Math.cos((t * Math.PI) / 180), Math.sin((t * Math.PI) / 180)]
const scale = (k: number, p: Pt): Pt => [k * p[0], k * p[1]]
/** the angle at q of the triangle pqr, in degrees */
const angleAt = (p: Pt, q: Pt, r: Pt) => {
  const a = Math.atan2(p[1] - q[1], p[0] - q[0]) - Math.atan2(r[1] - q[1], r[0] - q[0])
  const x = Math.abs((a * 180) / Math.PI) % 360
  return x > 180 ? 360 - x : x
}
/** the angle (degrees) opposite side x in a triangle with sides x, y, z */
const lawAngle = (x: number, y: number, z: number) => (Math.acos((y * y + z * z - x * x) / (2 * y * z)) * 180) / Math.PI
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a))
const area = (a: Pt, b: Pt, c: Pt) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2
/** a/b as the book writes it, both written out, then simplified: \frac{8}{4} = 2 */
const ratio = (a: number, b: number) => {
  const s = `\\frac{${n(a)}}{${n(b)}}`
  const [p, q] = [Math.round(a * 2), Math.round(b * 2)]
  const r = frac(p, q)
  return r === `\\frac{${n(a)}}{${n(b)}}` ? s : `${s} = ${r}`
}

/** the vertices of a triangle with BC = a, CA = b, AB = c: B and C on the bottom line */
function tri(a: number, b: number, c: number): Record<'A' | 'B' | 'C', Pt> {
  const x = (c * c - b * b + a * a) / (2 * a)
  return { A: [x, Math.sqrt(Math.max(c * c - x * x, 0))], B: [0, 0], C: [a, 0] }
}
/** three sides that make a triangle which is not too flat */
const fair = (a: number, b: number, c: number) => a + b > 1.3 * c && a + c > 1.3 * b && b + c > 1.3 * a && Math.max(a, b, c) <= 2.5 * Math.min(a, b, c)
/** three different sides of a fair triangle, each from lo to hi */
function sides(rng: Rng, lo: number, hi: number): [number, number, number] {
  for (;;) {
    const s: [number, number, number] = [int(rng, lo, hi), int(rng, lo, hi), int(rng, lo, hi)]
    if (fair(...s) && new Set(s).size === 3) return s
  }
}
/** a plane figure about 140 px high at most and 220 px wide */
function draw(p: Pts, more: More = {}): Fig {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return plane(p, Math.round(clamp(20 + 135 / aspect, 120, 220)), more)
}
/** a ratio p/q (p < q) of small numbers */
const RATIOS: [number, number][] = [[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]
/** Pythagorean triples a² + b² = c² */
const TRIPLES: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]
/** triangles with whole sides and whole area (Heron), fair and with three different sides, up to 30 */
const HERON: [number, number, number, number][] = (() => {
  const out: [number, number, number, number][] = []
  for (let a = 4; a <= 30; a++) for (let b = a + 1; b <= 30; b++) for (let c = b + 1; c <= 30; c++) {
    if (!fair(a, b, c) || (a + b + c) % 2) continue
    const s = (a + b + c) / 2, q = s * (s - a) * (s - b) * (s - c), r = Math.round(Math.sqrt(q))
    if (r * r === q) out.push([a, b, c, r])
  }
  return out
})()

/** the side of triangle "XYZ" opposite its i-th vertex, its letters in order */
const side = (t: string, i: number) => [...t].filter((_, j) => j !== i).join('')

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 87, ex. 1 a), b), c), e): two angles of each triangle; similar or not (U.U.) */
export function anglesCriterion(rng: Rng): Made {
  const [t1, t2] = pick(rng, [['ABC', 'MNP'], ['ABC', 'DEF'], ['DEF', 'MNP'], ['MNP', 'RST']] as const)
  let a1: number[]
  do {
    const al = int(rng, 4, 20) * 5, be = int(rng, 4, 20) * 5
    a1 = [al, be, 180 - al - be]
  } while (a1[2] < 20 || new Set(a1).size < 3)
  const similar = rng() < 0.7
  let a2: number[]
  let perm = [0, 1, 2] // vertex j of t2 has the angle of vertex perm[j] of t1
  if (similar) {
    perm = shuffle(rng, [0, 1, 2])
    a2 = perm.map((i) => a1[i])
  } else {
    let x: number, y: number
    do { x = int(rng, 4, 20) * 5; y = 180 - a1[0] - x } while (y < 20 || [x, y].some((v) => a1.includes(v)) || x === y)
    a2 = shuffle(rng, [a1[0], x, y])
  }
  const g1 = shuffle(rng, [0, 1, 2]).slice(0, 2).sort(), g2 = shuffle(rng, [0, 1, 2]).slice(0, 2).sort()
  const r1 = [0, 1, 2].find((i) => !g1.includes(i))!, r2 = [0, 1, 2].find((i) => !g2.includes(i))!
  const given = (t: string, a: number[], g: number[]) => g.map((i) => `$${ang(t[i])} = ${deg(a[i])}$`).join(' și ')
  const third = (t: string, a: number[], g: number[], r: number) =>
    `În $${T(t)}$: $${ang(t[r])} = 180^\\circ - ${deg(a[g[0]])} - ${deg(a[g[1]])} = ${deg(a[r])}$.`
  // the vertex of t2 with the angle of vertex i of t1
  const image = (i: number) => t2[a2.indexOf(a1[i])]
  const t2s = [0, 1, 2].map(image).join('')
  return {
    text: `Fie $${T(t1)}$ cu ${given(t1, a1, g1)} și $${T(t2)}$ cu ${given(t2, a2, g2)}. Precizați dacă triunghiurile sunt asemenea și, în caz afirmativ, cazul de asemănare.`,
    solution: lines(
      third(t1, a1, g1, r1),
      third(t2, a2, g2, r2),
      similar
        ? `Unghiurile sunt respectiv congruente: $${[0, 1, 2].map((i) => `${ang(t1[i])} \\equiv ${ang(image(i))}`).join('$, $')}$. Două perechi de unghiuri congruente ajung: $${sim(t1, t2s)}$ (cazul U.U.).`
        : `$${T(t1)}$ are unghiurile de $${deg(a1[0])}$, $${deg(a1[1])}$, $${deg(a1[2])}$, iar $${T(t2)}$ are unghiurile de $${deg(a2[0])}$, $${deg(a2[1])}$, $${deg(a2[2])}$. Doar o pereche de unghiuri este congruentă, deci triunghiurile nu sunt asemenea.`,
    ),
    verify: () => {
      const same = [...a1].sort((x, y) => x - y).join() === [...a2].sort((x, y) => x - y).join()
      return same === similar && a1.reduce((s, x) => s + x) === 180 && a2.reduce((s, x) => s + x) === 180 &&
        (!similar || [0, 1, 2].every((j) => a2[j] === a1[perm[j]]))
    },
    noFig: true,
  }
}

/** p. 87, ex. 1 d), g), h): two segments crossing at O; the vertical angles and the sides around them (L.U.L.) */
export function verticalSAS(rng: Rng): Made {
  let p: number, q: number, u: number, v: number
  do { [p, q] = shuffle(rng, pick(rng, RATIOS)); u = int(rng, 2, 7); v = int(rng, 2, 7) } while (u === v || Math.max(p, q) * Math.max(u, v) > 30)
  const mode = pick(rng, ['straight', 'crossed', 'none'] as const)
  const OA = p * u, OB = p * v
  let OD = q * (mode === 'crossed' ? v : u), OC = q * (mode === 'crossed' ? u : v)
  if (mode === 'none') OC += pick(rng, [-1, 1, 2])
  const w = int(rng, 55, 80)
  const O: Pt = [0, 0], A = scale(OA, dir(90 + w / 2)), B = scale(OB, dir(90 - w / 2))
  const D = scale(-OD, dir(90 + w / 2)), C = scale(-OC, dir(90 - w / 2))
  const r1 = `\\frac{OA}{OD} = ${ratio(OA, OD)}`, r2 = `\\frac{OB}{OC} = ${ratio(OB, OC)}`
  const r3 = `\\frac{OA}{OC} = ${ratio(OA, OC)}`, r4 = `\\frac{OB}{OD} = ${ratio(OB, OD)}`
  const eq = (x: number, y: number, z: number, t: number) => x * t === y * z
  return {
    text: `Segmentele $[AD]$ și $[BC]$ se intersectează în punctul $O$, cu $OA = ${OA}$ cm, $OB = ${OB}$ cm, $OC = ${OC}$ cm și $OD = ${OD}$ cm. Precizați dacă triunghiurile $AOB$ și $DOC$ sunt asemenea și, în caz afirmativ, cazul de asemănare.`,
    solution: lines(
      `$${ang('AOB')} \\equiv ${ang('DOC')}$ (unghiuri opuse la vârf). Comparăm laturile care formează aceste unghiuri.`,
      mode === 'straight'
        ? `$${r1}$ și $${r2}$, deci $\\frac{OA}{OD} = \\frac{OB}{OC}$ și $${sim('AOB', 'DOC')}$ (cazul L.U.L.).`
        : mode === 'crossed'
          ? `$${r3}$ și $${r4}$, deci $\\frac{OA}{OC} = \\frac{OB}{OD}$ și $${sim('AOB', 'COD')}$ (cazul L.U.L.).`
          : `$${r1}$, $${r2}$, iar $${r3}$, $${r4}$: în nicio ordine laturile care formează unghiurile congruente nu sunt proporționale, deci triunghiurile nu sunt asemenea.`,
    ),
    verify: () => {
      const s1 = [dist(A, B), OA, OB].sort((x, y) => x - y), s2 = [dist(D, C), OD, OC].sort((x, y) => x - y)
      const prop = near(s1[0] * s2[1], s1[1] * s2[0]) && near(s1[0] * s2[2], s1[2] * s2[0])
      const claimed = mode === 'straight' ? eq(OA, OD, OB, OC) : mode === 'crossed' ? eq(OA, OC, OB, OD) : !eq(OA, OD, OB, OC) && !eq(OA, OC, OB, OD)
      return claimed && prop === (mode !== 'none') && near(angleAt(A, O, B), angleAt(D, O, C))
    },
    fig: draw({ A, B, C, D, O }, { s: 'A-B A-D B-C D-C' }),
  }
}

interface Sss { t1: string; t2: string; s1: number[]; s2: number[]; corr: number[]; similar: boolean; k: [number, number] }
/** two triangles by their sides: s1[i], s2[j] opposite vertex i of t1, j of t2; vertex i of t1 ↔ vertex corr[i] of t2 */
function sss(rng: Rng, similar: boolean): Sss {
  const [t1, t2] = pick(rng, [['ABC', 'DEF'], ['ABC', 'MNP'], ['MNP', 'RST']] as const)
  for (;;) {
    const base = sides(rng, 2, 9)
    let [p, q] = shuffle(rng, pick(rng, RATIOS))
    if (Math.max(...base) * Math.max(p, q) > 40) continue
    if (rng() < 0.3 && p * 2 <= 9) [p, q] = [p, p * 2]
    const corr = shuffle(rng, [0, 1, 2])
    const s1 = base.map((x) => p * x), s2 = [0, 0, 0]
    corr.forEach((j, i) => { s2[j] = q * base[i] })
    if (!similar) {
      const j = int(rng, 0, 2)
      s2[j] += pick(rng, [-1, 1])
      const a = [...s1].sort((x, y) => x - y), b = [...s2].sort((x, y) => x - y)
      if (!fair(b[0], b[1], b[2]) || new Set(s2).size < 3 || (a[0] * b[1] === a[1] * b[0] && a[0] * b[2] === a[2] * b[0])) continue
    }
    return { t1, t2, s1, s2, corr, similar, k: [p, q] }
  }
}
/** the sides of a triangle in the statement, in a random order and with their letters in a random order */
function sideList(rng: Rng, t: string, s: number[]) {
  return shuffle(rng, [0, 1, 2]).map((i) => {
    const nm = side(t, i)
    return `$${rng() < 0.4 ? nm[1] + nm[0] : nm} = ${s[i]}$ cm`
  }).join(', ')
}
/** the solution's comparison of the sides, smallest with smallest */
function sssCompare(d: Sss) {
  const o1 = [0, 1, 2].sort((x, y) => d.s1[x] - d.s1[y]), o2 = [0, 1, 2].sort((x, y) => d.s2[x] - d.s2[y])
  return {
    o1, o2,
    text: `Ordonăm crescător laturile: $${o1.map((i) => `${side(d.t1, i)} = ${d.s1[i]}`).join(' < ')}$ și $${o2.map((j) => `${side(d.t2, j)} = ${d.s2[j]}`).join(' < ')}$ (în cm). Rapoartele laturilor corespunzătoare: $${o1.map((i, r) => `\\frac{${side(d.t1, i)}}{${side(d.t2, o2[r])}} = ${ratio(d.s1[i], d.s2[o2[r]])}`).join('$, $')}$.`,
  }
}

/** p. 87, ex. 1 f): the three sides of each triangle (L.L.L.) */
export function sidesCriterion(rng: Rng): Made {
  const d = sss(rng, rng() < 0.7)
  const c = sssCompare(d)
  const t2s = [0, 1, 2].map((i) => d.t2[c.o2[c.o1.indexOf(i)]]).join('')
  return {
    text: `Fie $${T(d.t1)}$ cu ${sideList(rng, d.t1, d.s1)} și $${T(d.t2)}$ cu ${sideList(rng, d.t2, d.s2)}. Precizați dacă triunghiurile sunt asemenea; în caz afirmativ, scrieți asemănarea, cazul și raportul de asemănare.`,
    solution: lines(
      c.text,
      d.similar
        ? `Rapoartele sunt egale, deci laturile sunt respectiv proporționale: $${sim(d.t1, t2s)}$ (cazul L.L.L.; vârfurile corespunzătoare se opun laturilor corespunzătoare), cu raportul de asemănare $${frac(d.k[0], d.k[1])}$.`
        : 'Rapoartele nu sunt egale, deci laturile nu sunt proporționale: triunghiurile nu sunt asemenea.',
    ),
    verify: () => {
      const a = [...d.s1].sort((x, y) => x - y), b = [...d.s2].sort((x, y) => x - y)
      const prop = a[0] * b[1] === a[1] * b[0] && a[0] * b[2] === a[2] * b[0]
      if (prop !== d.similar) return false
      if (!d.similar) return true
      // the angles at corresponding vertices are equal
      return [0, 1, 2].every((i) => {
        const j = d.t2.indexOf(t2s[i])
        return near(lawAngle(d.s1[i], d.s1[(i + 1) % 3], d.s1[(i + 2) % 3]), lawAngle(d.s2[j], d.s2[(j + 1) % 3], d.s2[(j + 2) % 3]))
      })
    },
    noFig: true,
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 87, ex. 2: E on AB, F on AC with AE/AC = AF/AB: the triangle AEF ∼ ACB (L.U.L.) */
export function antiparallelSide(rng: Rng): Made {
  let p: number, q: number, b: number, c: number, m: number
  for (;;) {
    ;[p, q] = pick(rng, RATIOS)
    b = int(rng, 2, 8); c = int(rng, 2, 8); m = int(rng, 2, 9)
    if (b !== c && p * c < q * b && p * b < q * c && fair(q * b, q * c, q * m) && q * Math.max(b, c, m) <= 40 && q * b - p * c >= 1 && q * c - p * b >= 1) break
  }
  const AB = q * b, AC = q * c, BC = q * m, AE = p * c, AF = p * b, EF = p * m, EB = AB - AE, FC = AC - AF
  const t = tri(BC, AC, AB)
  const E = along(t.A, t.B, AE / AB), F = along(t.A, t.C, AF / AC)
  return {
    text: `În $${T('ABC')}$, $E \\in [AB]$, $F \\in [AC]$ astfel încât $AB = ${AB}$ cm, $AC = ${AC}$ cm, $EF = ${EF}$ cm, $EB = ${EB}$ cm și $FC = ${FC}$ cm. Aflați $BC$.`,
    solution: lines(
      `$AE = AB - EB = ${AB} - ${EB} = ${AE}$ cm și $AF = AC - FC = ${AC} - ${FC} = ${AF}$ cm.`,
      `$\\frac{AE}{AC} = ${ratio(AE, AC)}$ și $\\frac{AF}{AB} = ${ratio(AF, AB)}$, iar $${ang('EAF')} \\equiv ${ang('CAB')}$ (unghi comun), deci $${sim('AEF', 'ACB')}$ (cazul L.U.L.).`,
      `Atunci $\\frac{EF}{CB} = ${frac(p, q)}$, deci $BC = ${frac(q, p)} \\cdot ${EF} = ${BC}$ cm.`,
    ),
    verify: () => close(dist(E, F), EF) && close(dist(E, t.B), EB) && close(dist(F, t.C), FC) && close(dist(t.B, t.C) * p, EF * q),
    fig: draw({ ...t, E, F }, { s: 'A-B-C-A E-F' }),
  }
}

/** p. 87, ex. 3: two concurrent lines, an angle at each end (U.U.): the perimeters */
export function verticalAAPerimeters(rng: Rng): Made {
  let u: number, v: number, w: number, p: number, q: number
  do { [u, v, w] = sides(rng, 2, 9); [p, q] = shuffle(rng, pick(rng, RATIOS)) } while (Math.max(p, q) * Math.max(u, v, w) > 40 || Math.max(p, q) < 2)
  // triangle ABE: AB = pu, BE = pv, AE = pw
  const AB = p * u, BE = p * v, AE = p * w
  const first = rng() < 0.5
  // first: ∡BEA ≡ ∡BCD, A ↔ D, E ↔ C: DB = qu, BC = qv, DC = qw; second: ∡BAE ≡ ∡BCD, A ↔ C, E ↔ D: CB = qu, BD = qv, CD = qw
  const BD = q * (first ? u : v), BC = q * (first ? v : u), CD = q * w
  const phi = lawAngle(AE, AB, BE) // ∡ABE
  const B: Pt = [0, 0], A: Pt = [-AB, 0], D: Pt = [BD, 0], E = scale(BE, dir(180 - phi)), C = scale(-BC, dir(180 - phi))
  const intro = `Fie dreptele concurente $a$ și $b$, $a \\cap b = \\{B\\}$, $A, D \\in a$, $B \\in [AD]$, $E, C \\in b$, $B \\in [EC]$.`
  const pa = AB + BE + AE, pb = BC + BD + CD
  return {
    text: first
      ? `${intro} Dacă $AB = ${AB}$ cm, $BE = ${BE}$ cm, $${ang('BEA')} \\equiv ${ang('BCD')}$, $BD = ${BD}$ cm și $CD = ${CD}$ cm, aflați perimetrele triunghiurilor $ABE$ și $BCD$.`
      : `${intro} Dacă $AB = ${AB}$ cm, $AE = ${AE}$ cm, $${ang('BAE')} \\equiv ${ang('BCD')}$, $BD = ${BD}$ cm și $CD = ${CD}$ cm, aflați perimetrele triunghiurilor $ABE$ și $BCD$.`,
    solution: first
      ? lines(
        `$${ang('ABE')} \\equiv ${ang('DBC')}$ (opuse la vârf) și $${ang('BEA')} \\equiv ${ang('BCD')}$, deci $${sim('ABE', 'DBC')}$ (cazul U.U.): $\\frac{AB}{DB} = \\frac{BE}{BC} = \\frac{AE}{DC}$.`,
        `$\\frac{AB}{DB} = ${ratio(AB, BD)}$, deci $BC = ${n(BE)} \\cdot ${frac(q, p)} = ${BC}$ cm și $AE = ${CD} \\cdot ${frac(p, q)} = ${AE}$ cm.`,
        `$${P('ABE')} = ${AB} + ${BE} + ${AE} = ${pa}$ cm, $${P('BCD')} = ${BC} + ${BD} + ${CD} = ${pb}$ cm.`,
      )
      : lines(
        `$${ang('ABE')} \\equiv ${ang('CBD')}$ (opuse la vârf) și $${ang('BAE')} \\equiv ${ang('BCD')}$, deci $${sim('ABE', 'CBD')}$ (cazul U.U.): $\\frac{AB}{CB} = \\frac{BE}{BD} = \\frac{AE}{CD}$.`,
        `$\\frac{AE}{CD} = ${ratio(AE, CD)}$, deci $BC = ${AB} \\cdot ${frac(q, p)} = ${BC}$ cm și $BE = ${BD} \\cdot ${frac(p, q)} = ${BE}$ cm.`,
        `$${P('ABE')} = ${AB} + ${BE} + ${AE} = ${pa}$ cm, $${P('BCD')} = ${BC} + ${BD} + ${CD} = ${pb}$ cm.`,
      ),
    verify: () => close(dist(A, E), AE) && close(dist(D, C), CD) &&
      near(first ? angleAt(B, E, A) : angleAt(B, A, E), angleAt(B, C, D)) && close(pa * q, pb * p),
    fig: draw({ A, B, C, D, E }, { s: 'A-D E-C A-E D-C' }),
  }
}

/** p. 87, ex. 4: two pairs of congruent angles (U.U.); a side of each triangle from the other one */
export function congruentAnglesSides(rng: Rng): Made {
  const t1 = 'ABC', t2 = pick(rng, ['MNP', 'DEF'])
  let base: number[], p: number, q: number
  do { base = sides(rng, 2, 9); [p, q] = shuffle(rng, pick(rng, RATIOS)) } while (Math.max(p, q) * Math.max(...base) > 40)
  const sg = shuffle(rng, [0, 1, 2]) // vertex i of t1 ↔ vertex sg[i] of t2
  const s1 = base.map((x) => p * x), s2 = [0, 0, 0]
  sg.forEach((j, i) => { s2[j] = q * base[i] })
  const [K, S2, S3] = shuffle(rng, [0, 1, 2]) // K known in both, S2 known in t1, S3 known in t2
  const g = shuffle(rng, [0, 1, 2]).slice(0, 2).sort()
  const rest = [0, 1, 2].find((i) => !g.includes(i))!
  const im = [0, 1, 2].map((i) => t2[sg[i]]).join('')
  const nm1 = (i: number) => side(t1, i), nm2 = (i: number) => side(t2, sg[i]) // the side of t2 that matches side i of t1
  const givens = shuffle(rng, [`$${nm1(K)} = ${s1[K]}$ cm`, `$${nm1(S2)} = ${s1[S2]}$ cm`]).concat(shuffle(rng, [`$${nm2(K)} = ${s2[sg[K]]}$ cm`, `$${nm2(S3)} = ${s2[sg[S3]]}$ cm`]))
  const ans1 = (s2[sg[S3]] * p) / q, ans2 = (s1[S2] * q) / p
  return {
    text: `Fie $${T(t1)}$ și $${T(t2)}$ cu $${g.map((i) => `${ang(t1[i])} \\equiv ${ang(t2[sg[i]])}`).join('$ și $')}$. Aflați $${nm1(S3)}$ și $${nm2(S2)}$ dacă ${givens.slice(0, 3).join(', ')} și ${givens[3]}.`,
    solution: lines(
      `Suma unghiurilor unui triunghi este $180^\\circ$, deci și $${ang(t1[rest])} \\equiv ${ang(t2[sg[rest]])}$. Așadar $${sim(t1, im)}$ (cazul U.U.).`,
      `Laturile opuse unghiurilor congruente sunt proporționale: $${[0, 1, 2].map((i) => `\\frac{${nm1(i)}}{${nm2(i)}}`).join(' = ')}$.`,
      `$\\frac{${nm1(K)}}{${nm2(K)}} = ${ratio(s1[K], s2[sg[K]])}$, deci $${nm1(S3)} = ${frac(p, q)} \\cdot ${s2[sg[S3]]} = ${n(ans1)}$ cm și $${nm2(S2)} = ${frac(q, p)} \\cdot ${s1[S2]} = ${n(ans2)}$ cm.`,
    ),
    verify: () => {
      const a1 = [0, 1, 2].map((i) => lawAngle(s1[i], s1[(i + 1) % 3], s1[(i + 2) % 3]))
      const a2 = [0, 1, 2].map((j) => lawAngle(s2[j], s2[(j + 1) % 3], s2[(j + 2) % 3]))
      return [0, 1, 2].every((i) => near(a1[i], a2[sg[i]])) && close(ans1, s1[S3]) && close(ans2, s2[sg[S2]])
    },
    noFig: true,
  }
}

/** p. 87, ex. 5: two concurrent lines, the sides around the vertical angles proportional (L.U.L.) */
export function verticalSASSide(rng: Rng): Made {
  let u: number, v: number, w: number, p: number, q: number
  do { [u, v, w] = sides(rng, 2, 9); [p, q] = shuffle(rng, pick(rng, RATIOS)) } while (Math.max(p, q) * Math.max(u, v, w) > 40 || Math.max(p, q) < 2)
  const AB = p * u, AC = p * v, BC = p * w, AD = q * u, AE = q * v, DE = q * w
  const back = rng() < 0.4
  const phi = lawAngle(BC, AB, AC) // ∡BAC
  const A: Pt = [0, 0], B: Pt = [-AB, 0], E: Pt = [AE, 0], C = scale(AC, dir(180 - phi)), D = scale(-AD, dir(180 - phi))
  return {
    text: `Fie $a \\cap b = \\{A\\}$ și $B, E \\in a$, $A \\in [BE]$, $C, D \\in b$, $A \\in [CD]$. Dacă $AB = ${AB}$ cm, $AC = ${AC}$ cm, ${back ? `$DE = ${DE}$ cm` : `$BC = ${BC}$ cm`}, $AD = ${AD}$ cm și $AE = ${AE}$ cm, aflați ${back ? '$BC$' : '$DE$'}.`,
    solution: lines(
      `$\\frac{AB}{AD} = ${ratio(AB, AD)}$ și $\\frac{AC}{AE} = ${ratio(AC, AE)}$, iar $${ang('BAC')} \\equiv ${ang('DAE')}$ (opuse la vârf).`,
      `Deci $${sim('BAC', 'DAE')}$ (cazul L.U.L.) și $\\frac{BC}{DE} = ${frac(p, q)}$.`,
      back ? `$BC = ${frac(p, q)} \\cdot ${DE} = ${BC}$ cm.` : `$DE = ${frac(q, p)} \\cdot ${BC} = ${DE}$ cm.`,
    ),
    verify: () => close(dist(B, C), BC) && close(dist(D, E), DE) && near(angleAt(B, A, C), angleAt(D, A, E)),
    fig: draw({ A, B, C, D, E }, { s: 'B-E C-D B-C D-E' }),
  }
}

/** p. 87, ex. 6: the sides of two triangles (L.L.L.): the pairs of congruent angles */
export function sidesAnglePairs(rng: Rng): Made {
  const d = sss(rng, true)
  const c = sssCompare(d)
  const pairs = c.o1.map((i, r) => `${ang(d.t1[i])} \\equiv ${ang(d.t2[c.o2[r]])}`)
  return {
    text: `Fie $${T(d.t1)}$ și $${T(d.t2)}$ cu ${sideList(rng, d.t1, d.s1)}, ${sideList(rng, d.t2, d.s2)}. Căutați perechile de unghiuri congruente.`,
    solution: lines(
      c.text,
      'Rapoartele sunt egale, deci triunghiurile sunt asemenea (cazul L.L.L.). În triunghiuri asemenea, unghiurile opuse laturilor proporționale sunt congruente.',
      `$${pairs.join('$, $')}$.`,
    ),
    verify: () => c.o1.every((i, r) => {
      const j = c.o2[r]
      return near(lawAngle(d.s1[i], d.s1[(i + 1) % 3], d.s1[(i + 2) % 3]), lawAngle(d.s2[j], d.s2[(j + 1) % 3], d.s2[(j + 2) % 3]))
    }),
    noFig: true,
  }
}

/** a trapezoid ABCD (AB ∥ DC) with △ABD ∼ △BDC: AB = p²t, BD = pqt, DC = q²t, AD = p·r, BC = q·r */
function trapSim(rng: Rng) {
  for (;;) {
    const [p, q] = pick(rng, [[1, 2], [1, 2], [2, 3], [3, 4], [3, 5]] as [number, number][])
    const t = p === 1 ? int(rng, 2, 6) : p === 2 ? int(rng, 1, 3) : 1
    const AB = p * p * t, BD = p * q * t, DC = q * q * t
    const r = int(rng, 2, 40) / (p === 1 && rng() < 0.4 ? 2 : 1)
    const AD = p * r, BC = q * r
    if (AD <= Math.abs(BD - AB) * 1.2 + 0.5 || AD >= (AB + BD) * 0.85) continue
    const bx = (BD * BD + DC * DC - BC * BC) / (2 * DC), h = Math.sqrt(BD * BD - bx * bx)
    const A: Pt = [bx - AB, h], B: Pt = [bx, h], C: Pt = [DC, 0], D: Pt = [0, 0]
    if (!(h > 0.3 * DC) || A[0] < -0.25 * DC || bx > 1.15 * DC || AB === DC || DC > 50) continue
    return { p, q, AB, BD, DC, AD, BC, A, B, C, D }
  }
}

/** p. 88, ex. 8 (L.U.L.) and ex. 10 (L.L.L.): the quadrilateral is a trapezoid */
export function trapezoidSimilar(rng: Rng): Made {
  const z = trapSim(rng)
  const k = frac(z.p, z.q)
  const sss = rng() < 0.4
  const fig = draw({ A: z.A, B: z.B, C: z.C, D: z.D }, { s: 'A-B-C-D-A B-D' })
  const parallel = `Atunci $${ang('ABD')} \\equiv ${ang('BDC')}$; sunt unghiuri alterne interne formate de dreptele $AB$ și $DC$ cu secanta $BD$, deci $AB \\parallel DC$. Cum $AB \\ne DC$, $ABCD$ este trapez.`
  if (sss) {
    return {
      text: `Patrulaterul $ABCD$ are $AB = ${n(z.AB)}$ cm, $BC = ${n(z.BC)}$ cm, $DB = ${n(z.BD)}$ cm, $DC = ${n(z.DC)}$ cm și $AD = ${n(z.AD)}$ cm. Arătați că triunghiurile $ABD$ și $BDC$ sunt asemenea, că $ABCD$ este trapez și aflați raportul bazelor $\\frac{AB}{DC}$.`,
      solution: lines(
        `$\\frac{AB}{BD} = ${ratio(z.AB, z.BD)}$, $\\frac{BD}{DC} = ${ratio(z.BD, z.DC)}$, $\\frac{AD}{BC} = ${ratio(z.AD, z.BC)}$: laturile sunt proporționale, deci $${sim('ABD', 'BDC')}$ (cazul L.L.L.).`,
        parallel,
        `$\\frac{AB}{DC} = \\frac{AB}{BD} \\cdot \\frac{BD}{DC} = ${k} \\cdot ${k} = ${frac(z.p * z.p, z.q * z.q)}$.`,
      ),
      verify: () => close(dist(z.A, z.D), z.AD) && close(z.A[1], z.B[1]) && close(z.AB * z.q * z.q, z.DC * z.p * z.p),
      fig,
    }
  }
  return {
    text: `În patrulaterul $ABCD$ se cunosc $AD = ${n(z.AD)}$ cm, $AB = ${n(z.AB)}$ cm, $DB = ${n(z.BD)}$ cm și $BC = ${n(z.BC)}$ cm. Dacă $${ang('DAB')} \\equiv ${ang('DBC')}$, arătați că $ABCD$ este trapez și calculați lungimea lui $DC$.`,
    solution: lines(
      `$\\frac{AB}{BD} = ${ratio(z.AB, z.BD)}$ și $\\frac{AD}{BC} = ${ratio(z.AD, z.BC)}$, iar $${ang('DAB')} \\equiv ${ang('DBC')}$, deci $${sim('ABD', 'BDC')}$ (cazul L.U.L.).`,
      `$\\frac{BD}{DC} = \\frac{AB}{BD} = ${k}$, deci $DC = ${frac(z.q, z.p)} \\cdot ${n(z.BD)} = ${n(z.DC)}$ cm.`,
      parallel,
    ),
    verify: () => close(dist(z.A, z.D), z.AD) && close(z.A[1], z.B[1]) && near(angleAt(z.D, z.A, z.B), angleAt(z.D, z.B, z.C)) && close(dist(z.D, z.C), z.DC),
    fig,
  }
}

/** p. 88, ex. 9: the trapezoid with AB·DC = BD²: △ABD ∼ △BDC (L.U.L.), the other leg and the perimeter */
export function trapezoidPerimeter(rng: Rng): Made {
  const z = trapSim(rng)
  const per = z.AB + z.BC + z.DC + z.AD
  return {
    text: `Aflați perimetrul trapezului $ABCD$, $AB \\parallel CD$, dacă se cunosc $AB = ${n(z.AB)}$ cm, $DB = ${n(z.BD)}$ cm, $AD = ${n(z.AD)}$ cm și $DC = ${n(z.DC)}$ cm.`,
    solution: lines(
      `$${ang('ABD')} \\equiv ${ang('BDC')}$ (alterne interne, $AB \\parallel CD$, secanta $BD$).`,
      `$\\frac{AB}{BD} = ${ratio(z.AB, z.BD)}$ și $\\frac{BD}{DC} = ${ratio(z.BD, z.DC)}$, deci $${sim('ABD', 'BDC')}$ (cazul L.U.L.).`,
      `Atunci $\\frac{AD}{BC} = ${frac(z.p, z.q)}$, deci $BC = ${frac(z.q, z.p)} \\cdot ${n(z.AD)} = ${n(z.BC)}$ cm.`,
      `$${P('ABCD')} = ${n(z.AB)} + ${n(z.BC)} + ${n(z.DC)} + ${n(z.AD)} = ${n(per)}$ cm.`,
    ),
    verify: () => close(dist(z.B, z.C), z.BC) && close(dist(z.A, z.D), z.AD) && close(dist(z.A, z.B) + dist(z.B, z.C) + dist(z.C, z.D) + dist(z.D, z.A), per),
    fig: draw({ A: z.A, B: z.B, C: z.C, D: z.D }, { s: 'A-B-C-D-A B-D' }),
  }
}

/** p. 88, ex. 11: an antiparallel CD to BE in triangle ABE (U.U.): the perimeter of CDEB */
export function antiparallelPerimeter(rng: Rng): Made {
  let u: number, v: number, w: number, p: number, q: number
  for (;;) {
    ;[u, v, w] = sides(rng, 2, 9)
    ;[p, q] = pick(rng, RATIOS)
    if (q * Math.max(u, v, w) <= 40 && p * u < q * v - 0.5 && p * v < q * u - 0.5 && p * u >= 2 && p * v >= 2) break
  }
  // △ACD ∼ △AEB, C ↔ E, D ↔ B: AC = pu, AD = pv, CD = pw; AE = qu, AB = qv, EB = qw
  const AC = p * u, AD = p * v, CD = p * w, AE = q * u, AB = q * v, EB = q * w, CB = AB - AC, DE = AE - AD
  const phi = lawAngle(CD, AC, AD)
  const A: Pt = [0, 0], B: Pt = [AB, 0], C: Pt = [AC, 0], E = scale(AE, dir(phi)), D = scale(AD, dir(phi))
  const first = rng() < 0.5
  const per = CD + DE + EB + CB
  return {
    text: `În $${T('ABE')}$ prin $C \\in [AB]$ se duce o antiparalelă $CD$ la $BE$ ($${ang('ACD')} \\equiv ${ang('AEB')}$), $D \\in [AE]$. Aflați perimetrul patrulaterului $CDEB$ dacă $AC = ${AC}$ cm, $AD = ${AD}$ cm, $CD = ${CD}$ cm și ${first ? `$CB = ${CB}$ cm` : `$BE = ${EB}$ cm`}.`,
    solution: lines(
      `$${ang('ACD')} \\equiv ${ang('AEB')}$ și $${ang('CAD')} \\equiv ${ang('EAB')}$ (unghi comun), deci $${sim('ACD', 'AEB')}$ (cazul U.U.): $\\frac{AC}{AE} = \\frac{AD}{AB} = \\frac{CD}{EB}$.`,
      first
        ? `$AB = AC + CB = ${AC} + ${CB} = ${AB}$ cm, deci raportul este $\\frac{AD}{AB} = ${ratio(AD, AB)}$. Atunci $AE = ${frac(q, p)} \\cdot ${AC} = ${AE}$ cm și $EB = ${frac(q, p)} \\cdot ${CD} = ${EB}$ cm.`
        : `Raportul este $\\frac{CD}{EB} = ${ratio(CD, EB)}$. Atunci $AE = ${frac(q, p)} \\cdot ${AC} = ${AE}$ cm și $AB = ${frac(q, p)} \\cdot ${AD} = ${AB}$ cm, deci $CB = ${AB} - ${AC} = ${CB}$ cm.`,
      `$DE = AE - AD = ${AE} - ${AD} = ${DE}$ cm, iar $${P('CDEB')} = CD + DE + EB + BC = ${CD} + ${DE} + ${EB} + ${CB} = ${per}$ cm.`,
    ),
    verify: () => close(dist(C, D), CD) && close(dist(E, B), EB) && near(angleAt(A, C, D), angleAt(A, E, B)) &&
      close(dist(C, D) + dist(D, E) + dist(E, B) + dist(B, C), per),
    fig: draw({ A, B, C, D, E }, { s: 'A-B-E-A C-D' }),
  }
}

/** p. 88, ex. 12: ∡ABD ≡ ∡ACB, D on AC (U.U., the common angle A) */
export function commonAngleAA(rng: Rng): Made {
  let p: number, q: number, s: number, m: number
  for (;;) {
    ;[p, q] = pick(rng, RATIOS.filter(([x]) => x > 1 || rng() < 0.5))
    s = int(rng, 1, 4); m = int(rng, 2, 12)
    if (q * q * s <= 50 && q * m <= 45 && fair(q * m, q * q * s, p * q * s)) break
  }
  const AD = p * p * s, AB = p * q * s, AC = q * q * s, BC = q * m, BD = p * m, DC = AC - AD
  const t = tri(BC, AC, AB)
  const D = along(t.A, t.C, AD / AC)
  const per = rng() < 0.5
  return {
    text: `În $${T('ABC')}$ se duce $BD$, $D \\in [AC]$, astfel încât $${ang('ABD')} \\equiv ${ang('ACB')}$. Dacă $AB = ${AB}$ cm, $AD = ${AD}$ cm și $BC = ${BC}$ cm, aflați ${per ? 'perimetrul triunghiului $BDC$' : 'lungimile segmentelor $AC$, $DC$ și $BD$'}.`,
    solution: lines(
      `$${ang('ABD')} \\equiv ${ang('ACB')}$ și $${ang('BAD')} \\equiv ${ang('CAB')}$ (unghi comun), deci $${sim('ABD', 'ACB')}$ (cazul U.U.): $\\frac{AB}{AC} = \\frac{AD}{AB} = \\frac{BD}{CB}$.`,
      `$\\frac{AD}{AB} = ${ratio(AD, AB)}$, deci $AC = ${frac(q, p)} \\cdot ${AB} = ${AC}$ cm și $BD = ${frac(p, q)} \\cdot ${BC} = ${BD}$ cm.`,
      `$DC = AC - AD = ${AC} - ${AD} = ${DC}$ cm.`,
      per ? `$${P('BDC')} = BD + DC + BC = ${BD} + ${DC} + ${BC} = ${BD + DC + BC}$ cm.` : '',
    ),
    verify: () => close(dist(t.B, D), BD) && near(angleAt(t.A, t.B, D), angleAt(t.A, t.C, t.B)) && close(dist(D, t.C), DC),
    fig: draw({ ...t, D }, { s: 'A-B-C-A B-D' }),
  }
}

/** p. 88, ex. 13: two chords AC, BD crossing at E: △ABE ∼ △DCE (U.U., inscribed angles) */
export function chordsTriangles(rng: Rng): Made {
  let u: number, v: number, w: number, k: number
  for (;;) {
    ;[u, v, w] = sides(rng, 2, 9)
    k = pick(rng, [2, 2, 3, 1.5, 2.5])
    if (k * w <= 30 && Number.isInteger(k * u) && Number.isInteger(k * v) && Number.isInteger(k * w)) break
  }
  // △DCE: DE = u, EC = v, CD = w; △ABE = k · △DCE, A ↔ D, B ↔ C: AE = k u, BE = k v, AB = k w
  const DE = u, EC = v, CD = w, AE = k * u, BE = k * v, AB = k * w
  const phi = lawAngle(CD, DE, EC)
  const E: Pt = [0, 0], D = scale(DE, dir(90 + phi / 2)), C = scale(EC, dir(90 - phi / 2))
  const A = scale(-AE / EC, C), B = scale(-BE / DE, D)
  // the circle through A, B, C
  const [ax, ay] = A, [bx, by] = B, [cx, cy] = C
  const dd = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
  const ox = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / dd
  const oy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / dd
  const O: Pt = [ox, oy], R = dist(O, A)
  const per = AB + AE + BE
  return {
    text: `Două coarde $AC$ și $BD$ ale unui cerc se intersectează în punctul $E$. Dacă $AB = ${n(AB)}$ cm, $CD = ${CD}$ cm, $DE = ${DE}$ cm și $EC = ${EC}$ cm, arătați că $${sim('ABE', 'DCE')}$ și aflați perimetrul $${T('ABE')}$.`,
    solution: lines(
      `$${ang('BAC')} \\equiv ${ang('BDC')}$ (unghiuri înscrise care cuprind același arc $BC$) și $${ang('AEB')} \\equiv ${ang('DEC')}$ (opuse la vârf), deci $${sim('ABE', 'DCE')}$ (cazul U.U.).`,
      `$\\frac{AB}{DC} = \\frac{AE}{DE} = \\frac{BE}{CE}$, cu $\\frac{AB}{DC} = ${ratio(AB, CD)}$.`,
      `$AE = ${n(k)} \\cdot ${DE} = ${n(AE)}$ cm, $BE = ${n(k)} \\cdot ${EC} = ${n(BE)}$ cm, iar $${P('ABE')} = ${n(AB)} + ${n(AE)} + ${n(BE)} = ${n(per)}$ cm.`,
    ),
    verify: () => close(dist(O, D), R) && close(dist(A, B), AB) && close(dist(A, B) + dist(A, E) + dist(B, E), per),
    fig: plane({ A, B, C, D, E }, 170, { s: 'A-C B-D A-B D-C', c: [{ at: O, r: R }] }),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 88, ex. 16–18: the sides from A doubled past B and C (L.U.L.): the big triangle's perimeter and area (Heron) */
export function extendedSides(rng: Rng): Made {
  let a: number, b: number, c: number, S: number, m: number
  for (;;) {
    const h = pick(rng, HERON)
    const o = shuffle(rng, [0, 1, 2])
    ;[a, b, c] = o.map((i) => h[i]); S = h[3]
    m = rng() < 0.8 ? 2 : 3
    if (m * b - c >= 2 && m * c - b >= 2 && m * Math.max(b, c) <= 60) break
  }
  const names = pick(rng, [['A', 'B', 'C', 'D', 'E'], ['M', 'N', 'P', 'R', 'T']])
  const [X, Y, Z, U, V] = names // △XYZ; V on ray XY beyond Y, U on ray XZ beyond Z
  const BE = m * b - c, CD = m * c - b, AD = m * c, AE = m * b, DE = m * a
  const t = tri(a, b, c)
  const pA = t.A, pD = along(t.A, t.C, AD / b), pE = along(t.A, t.B, AE / c)
  const s = (a + b + c) / 2
  const big = `${X}${U}${V}`
  const asks = rng() < 0.5
  return {
    text: `Fie $${T(X + Y + Z)}$ cu $${X}${Y} = ${c}$ cm, $${Y}${Z} = ${a}$ cm, $${X}${Z} = ${b}$ cm și $${V} \\in (${X}${Y}$, $${U} \\in (${X}${Z}$, $${Y} \\in [${X}${V}]$, $${Z} \\in [${X}${U}]$, $${Y}${V} = ${BE}$ cm, $${Z}${U} = ${CD}$ cm. Aflați ${asks ? `aria $${T(big)}$ și perimetrul $${T(big)}$` : `lungimea $${U}${V}$ și aria patrulaterului $${Y}${Z}${U}${V}$`}.`,
    solution: lines(
      `$${X}${U} = ${X}${Z} + ${Z}${U} = ${b} + ${CD} = ${AD}$ cm și $${X}${V} = ${X}${Y} + ${Y}${V} = ${c} + ${BE} = ${AE}$ cm.`,
      `$\\frac{${X}${Y}}{${X}${U}} = ${ratio(c, AD)}$, $\\frac{${X}${Z}}{${X}${V}} = ${ratio(b, AE)}$ și $${ang(Y + X + Z)} \\equiv ${ang(U + X + V)}$ (unghi comun), deci $${sim(X + Y + Z, X + U + V)}$ (cazul L.U.L.), cu raportul $\\frac{1}{${m}}$.`,
      `$${U}${V} = ${m} \\cdot ${Y}${Z} = ${m} \\cdot ${a} = ${DE}$ cm${asks ? ` și $${P(big)} = ${AD} + ${AE} + ${DE} = ${AD + AE + DE}$ cm` : ''}.`,
      `Aria $${T(X + Y + Z)}$, cu formula lui Heron: $p = \\frac{${a} + ${b} + ${c}}{2} = ${s}$, $${Ar(X + Y + Z)} = \\sqrt{${s} \\cdot ${s - a} \\cdot ${s - b} \\cdot ${s - c}} = ${S}$ cm².`,
      `Raportul ariilor a două triunghiuri asemenea este pătratul raportului de asemănare: $${Ar(big)} = ${m * m} \\cdot ${S} = ${m * m * S}$ cm²${asks ? '' : `, deci $${Ar(Y + Z + U + V)} = ${Ar(big)} - ${Ar(X + Y + Z)} = ${m * m * S} - ${S} = ${(m * m - 1) * S}$ cm²`}.`,
    ),
    verify: () => close(area(pA, pD, pE), m * m * S) && close(area(t.A, t.B, t.C), S) && close(dist(pD, pE), DE) &&
      close(dist(t.C, pD), CD) && close(dist(t.B, pE), BE),
    fig: draw({ [X]: pA, [Y]: t.B, [Z]: t.C, [U]: pD, [V]: pE }, { s: `${X}-${V}-${U}-${X} ${Y}-${Z}` }),
  }
}

/** p. 88, ex. 15: the isosceles triangle, its height AD and DE ⊥ AC: △DEC ∼ △ADC (U.U.) */
export function isoscelesFoot(rng: Rng): Made {
  let x: number, y: number, z: number
  do {
    const [a, b, c] = pick(rng, [[3, 4, 5], [7, 24, 25]] as [number, number, number][])
    const k = c === 25 ? 1 : int(rng, 1, 5)
    ;[x, y] = rng() < 0.5 ? [a * k, b * k] : [b * k, a * k]
    z = c * k
  } while (y < 0.6 * x) // DC = x, AD = y, AC = z: not too flat
  const BC = 2 * x
  const t = { A: [0, y] as Pt, B: [-x, 0] as Pt, C: [x, 0] as Pt, D: [0, 0] as Pt }
  const E = along(t.C, t.A, (x * x) / (z * z)) // EC = DC²/AC
  const DE = (x * y) / z, EC = (x * x) / z, per = DE + EC + x
  const asksSides = rng() < 0.4
  return {
    text: `În $${T('ABC')}$ isoscel, $AB = AC = ${z}$ cm, $AD \\perp BC$, $BC = ${BC}$ cm, se duce $DE \\perp AC$, $E \\in [AC]$. Aflați ${asksSides ? '$AD$, $DE$ și $EC$' : `$AD$ și $${P('DEC')}$`}.`,
    solution: lines(
      `Înălțimea din vârful triunghiului isoscel este și mediană: $DC = \\frac{${BC}}{2} = ${x}$ cm. Din teorema lui Pitagora în $${T('ADC')}$: $AD = \\sqrt{${z}^2 - ${x}^2} = \\sqrt{${z * z - x * x}} = ${y}$ cm.`,
      `$${ang('DEC')} \\equiv ${ang('ADC')}$ (drepte) și $${ang('C')}$ comun, deci $${sim('DEC', 'ADC')}$ (cazul U.U.), cu raportul $\\frac{DC}{AC} = ${ratio(x, z)}$.`,
      asksSides
        ? `$DE = ${frac(x, z)} \\cdot AD = ${frac(x, z)} \\cdot ${y} = ${n(DE)}$ cm și $EC = ${frac(x, z)} \\cdot DC = ${frac(x, z)} \\cdot ${x} = ${n(EC)}$ cm.`
        : `$${P('ADC')} = ${y} + ${x} + ${z} = ${x + y + z}$ cm, deci $${P('DEC')} = ${frac(x, z)} \\cdot ${x + y + z} = ${n(per)}$ cm.`,
    ),
    verify: () => close(dist(t.A, t.C), z) && close(dist(t.D, E), DE) && close(dist(E, t.C), EC) && near(angleAt(t.D, E, t.C), 90),
    fig: draw({ ...t, E }, { s: 'A-B-C-A A-D D-E', ra: ['ADC', 'DEC'], l: { D: 's' } }),
  }
}

/** p. 88, ex. 19: the inner common tangent of two exterior circles (U.U.), Pythagoras for the tangent segments */
export function tangentCircles(rng: Rng): Made {
  let x: number, y: number, z: number, a: number, b: number
  do {
    ;[x, y, z] = pick(rng, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [8, 15, 17], [12, 5, 13]] as [number, number, number][])
    a = int(rng, 1, 4); b = int(rng, 1, 4)
  } while (a === b || z * (a + b) > 60)
  // r = xa, r' = xb; OM = za, O'M = zb; AM = ya, BM = yb
  const r1 = x * a, r2 = x * b, d = z * (a + b), AB = y * (a + b)
  const al = (Math.acos(x / z) * 180) / Math.PI
  const O: Pt = [0, 0], O2: Pt = [d, 0], M: Pt = [z * a, 0]
  const A = scale(r1, dir(al)), B: Pt = [d - r2 * Math.cos((al * Math.PI) / 180), -r2 * Math.sin((al * Math.PI) / 180)]
  return {
    text: `Fie două cercuri exterioare de centre $O$ și $O'$, de raze $${r1}$ cm și $${r2}$ cm, și fie o tangentă comună interioară care le atinge în $A$ și $B$ și intersectează $OO'$ în $M$. Aflați $AB$, dacă $OO' = ${d}$ cm.`,
    solution: lines(
      `$OA \\perp AB$ și $O'B \\perp AB$ (raze în punctele de tangență), iar $${ang('AMO')} \\equiv ${ang("BMO'")}$ (opuse la vârf), deci $${sim('OAM', "O'BM")}$ (cazul U.U.).`,
      `$\\frac{OM}{O'M} = \\frac{OA}{O'B} = ${ratio(r1, r2)}$ și $OM + O'M = ${d}$ cm, deci $OM = \\frac{${a}}{${a + b}} \\cdot ${d} = ${z * a}$ cm și $O'M = ${z * b}$ cm.`,
      `Din teorema lui Pitagora în $${T('OAM')}$: $AM = \\sqrt{${z * a}^2 - ${r1}^2} = ${y * a}$ cm; la fel $BM = \\sqrt{${z * b}^2 - ${r2}^2} = ${y * b}$ cm.`,
      `$AB = AM + MB = ${y * a} + ${y * b} = ${AB}$ cm.`,
    ),
    verify: () => close(dist(A, B), AB) && close(dist(O, A), r1) && close(dist(O2, B), r2) && near(angleAt(O, A, M), 90) && near(angleAt(O2, B, M), 90),
    fig: draw({ O, "O'": O2, A, B, M }, { s: "O-A O'-B A-B O-O'", c: [{ at: 'O', r: r1 }, { at: "O'", r: r2 }], dot: "O O'", ra: ['OAM', "O'BM"] }),
  }
}

/** p. 88, ex. 20: the right triangle and the distance from a point of a leg to the hypotenuse (U.U.) */
export function rightTriangleDistance(rng: Rng): Made {
  let a: number, b: number, c: number, k: number, j: number
  do {
    const tr = pick(rng, TRIPLES.slice(0, 3))
    ;[a, b] = rng() < 0.5 ? [tr[0], tr[1]] : [tr[1], tr[0]]
    c = tr[2]; k = int(rng, 1, 6); j = int(rng, 1, 4)
  } while (c * k > 60 || j * c >= k * b)
  const AB = a * k, BC = b * k, AC = c * k, CD = c * j, DE = a * j, EC = b * j
  const B: Pt = [0, 0], A: Pt = [0, AB], C: Pt = [BC, 0], D: Pt = [BC - CD, 0], E = along(C, A, EC / AC)
  return {
    text: `Fie triunghiul dreptunghic $ABC$ cu $${ang('B')} = 90^\\circ$, $AB = ${AB}$ cm, $BC = ${BC}$ cm și $D \\in [BC]$ astfel încât $CD = ${CD}$ cm. Calculați: a) lungimea lui $[AC]$; b) $d(D, AC)$; c) perimetrul $${T('DEC')}$, știind că $E \\in AC$ astfel încât $DE \\perp AC$.`,
    solution: lines(
      `a) Din teorema lui Pitagora: $AC = \\sqrt{${AB}^2 + ${BC}^2} = \\sqrt{${AC * AC}} = ${AC}$ cm.`,
      `b) Fie $DE \\perp AC$, $E \\in AC$; $d(D, AC) = DE$. $${ang('DEC')} \\equiv ${ang('ABC')}$ (drepte) și $${ang('C')}$ comun, deci $${sim('DEC', 'ABC')}$ (cazul U.U.): $\\frac{DE}{AB} = \\frac{EC}{BC} = \\frac{DC}{AC} = ${ratio(CD, AC)}$. $DE = ${frac(j, k)} \\cdot ${AB} = ${DE}$ cm.`,
      `c) $EC = ${frac(j, k)} \\cdot ${BC} = ${EC}$ cm, deci $${P('DEC')} = ${DE} + ${EC} + ${CD} = ${DE + EC + CD}$ cm.`,
    ),
    verify: () => close(dist(D, E), DE) && near(angleAt(D, E, C), 90) && close(dist(A, C), AC),
    fig: draw({ A, B, C, D, E }, { s: 'A-B-C-A D-E', ra: ['ABC', 'DEC'] }),
  }
}

/** p. 88, ex. 21: the circumradius of an isosceles triangle: the diameter through the vertex (U.U.) */
export function circumradiusIsosceles(rng: Rng): Made {
  let x: number, h: number, l: number
  do {
    const tr = pick(rng, TRIPLES.slice(0, 3))
    const k = int(rng, 1, 4)
    ;[x, h] = rng() < 0.5 ? [tr[0] * k, tr[1] * k] : [tr[1] * k, tr[0] * k]
    l = tr[2] * k
  } while (l > 40 || h < 0.6 * x)
  const R = (l * l) / (2 * h), AD = (l * l) / h
  const t = { A: [0, h] as Pt, B: [-x, 0] as Pt, C: [x, 0] as Pt, M: [0, 0] as Pt }
  const O: Pt = [0, h - R], D: Pt = [0, h - AD]
  const tex = (p: number, q: number) => {
    const f = frac(p, q)
    const dec = Math.round((p / q) * 1e4) / 1e4
    return f.includes('frac') && Math.abs(dec - p / q) < 1e-12 ? `${f} = ${n(dec)}` : f
  }
  return {
    text: `Să se afle raza cercului circumscris triunghiului $ABC$ dacă $AB = ${l}$ cm, $AC = ${l}$ cm, $BC = ${2 * x}$ cm.`,
    solution: lines(
      `Fie $M$ mijlocul lui $[BC]$: în triunghiul isoscel, $AM \\perp BC$ și $BM = ${x}$ cm. Din teorema lui Pitagora în $${T('AMB')}$: $AM = \\sqrt{${l}^2 - ${x}^2} = ${h}$ cm.`,
      `Centrul cercului circumscris este pe mediatoarea $AM$. Fie $[AD]$ diametrul; $${ang('ABD')} = 90^\\circ$ (unghi înscris într-un semicerc).`,
      `$${ang('AMB')} \\equiv ${ang('ABD')}$ (drepte) și $${ang('BAD')}$ comun, deci $${sim('AMB', 'ABD')}$ (cazul U.U.): $\\frac{AM}{AB} = \\frac{AB}{AD}$, deci $AD = \\frac{AB^2}{AM} = ${ratio(l * l, h)}$ cm.`,
      `$R = \\frac{AD}{2} = ${tex(l * l, 2 * h)}$ cm.`,
    ),
    verify: () => close(dist(O, t.B), R) && close(dist(O, t.A), R) && close(dist(O, t.C), R) && near(angleAt(t.A, t.B, D), 90),
    fig: draw({ ...t, O, D }, { s: 'A-B-C-A A-D B-D', c: [{ at: 'O', r: R }], dot: 'O', ra: ['AMB'], l: { O: 'e', M: 'se' } }),
  }
}

/** p. 89, ex. 22: the inradius of an isosceles triangle (U.U. with the radius to a side) */
export function inradiusIsosceles(rng: Rng): Made {
  let x: number, h: number, l: number
  do {
    const tr = pick(rng, TRIPLES.slice(0, 3))
    const k = int(rng, 1, 4)
    ;[x, h] = rng() < 0.5 ? [tr[0] * k, tr[1] * k] : [tr[1] * k, tr[0] * k]
    l = tr[2] * k
  } while (l > 40 || h < 0.6 * x)
  const r = (x * h) / (l + x)
  const t = { A: [-x, 0] as Pt, C: [x, 0] as Pt, B: [0, h] as Pt, M: [0, 0] as Pt }
  const I: Pt = [0, r], Tt = along(t.B, t.A, (h * (h - r)) / (l * l)) // BT = BM·BI/BA (△BTI ∼ △BMA)
  const tex = (p: number, q: number) => {
    const f = frac(p, q)
    const dec = Math.round((p / q) * 1e4) / 1e4
    return f.includes('frac') && Math.abs(dec - p / q) < 1e-12 ? `${f} = ${n(dec)}` : f
  }
  return {
    text: `Să se afle raza cercului înscris în triunghiul $ABC$ dacă $AB = ${l}$ cm, $BC = ${l}$ cm, $AC = ${2 * x}$ cm.`,
    solution: lines(
      `Fie $M$ mijlocul lui $[AC]$: în triunghiul isoscel, $BM \\perp AC$ și $AM = ${x}$ cm. Din teorema lui Pitagora în $${T('BMA')}$: $BM = \\sqrt{${l}^2 - ${x}^2} = ${h}$ cm.`,
      `Centrul $I$ al cercului înscris este pe bisectoarea $BM$, iar $IM = r$. Fie $T$ punctul de tangență cu $AB$: $IT \\perp AB$, $IT = r$, $BI = ${h} - r$.`,
      `$${ang('BTI')} \\equiv ${ang('BMA')}$ (drepte) și $${ang('TBI')} \\equiv ${ang('MBA')}$ (comun), deci $${sim('BTI', 'BMA')}$ (cazul U.U.): $\\frac{IT}{AM} = \\frac{BI}{BA}$, adică $\\frac{r}{${x}} = \\frac{${h} - r}{${l}}$.`,
      `$${l}r = ${x * h} - ${x}r$, deci $${l + x}r = ${x * h}$ și $r = ${tex(x * h, l + x)}$ cm.`,
    ),
    verify: () => {
      // the incenter from the sides: I = (a·A + b·B + c·C)/(a + b + c), with a = BC, b = CA, c = AB
      const a = l, b = 2 * x, c = l, s = a + b + c
      const inc: Pt = [(a * t.A[0] + b * t.B[0] + c * t.C[0]) / s, (a * t.A[1] + b * t.B[1] + c * t.C[1]) / s]
      return close(inc[1], r) && close(Math.abs(inc[0]), 0) && close(area(t.A, t.B, t.C), (r * s) / 2) && close(dist(I, Tt), r) && near(angleAt(t.B, Tt, I), 90)
    },
    fig: draw({ ...t, I, T: Tt }, { s: 'A-B-C-A B-M I-T', c: [{ at: 'I', r }], dot: 'I', ra: ['BMA', 'BTI'], l: { I: 'e', M: 's' } }),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-similarity-criteria', label: 'Criteriile de asemănare a triunghiurilor', topic: 'Geometrie',
    forms: {
      1: [anglesCriterion, verticalSAS, sidesCriterion],
      2: [antiparallelSide, verticalAAPerimeters, congruentAnglesSides, verticalSASSide, sidesAnglePairs, trapezoidSimilar, trapezoidPerimeter, antiparallelPerimeter, commonAngleAA, chordsTriangles],
      3: [extendedSides, isoscelesFoot, tangentCircles, rightTriangleDistance, circumradiusIsosceles, inradiusIsosceles],
    },
  },
]
