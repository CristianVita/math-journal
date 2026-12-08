// Grade VII geometry after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Geometrie\6 Cercul (p. 73-80)\6.4 Lungimea cercului si aria discului (p. 78-79)`,
// answers p. 128): lesson 6.4, the length of a circle, the area of a disc, the arc and the sector.
// One new kind, `vii-circle-length-area` (the older `vii-circle` of grade7.ts keeps its circle from a whole radius or
// diameter and its arc and sector from the radius; these forms go the other ways, as the book does). Levels by the
// book's stars: ex. 1–5 (*) at level 1; ex. 6–9, 12–14 (**) at level 2; the longest ** (ex. 10, 11, 15–18, with
// Pythagoras where the book's answers need it: ex. 10, 11, 18) at level 3.
// Left out: ex. 10 c) (what ECDB is: a proof); the evaluation tests on p. 79–80 (and the exercises of 6.3 on p. 78's
// facing page). Ex. 16 is literal in the book (radius R): here R is a number. Ex. 18 has no units in the book: here cm.
// Added: ex. 7 also asks the area inside the track; ex. 18 also with radii not in the ratio 1 : 3 (parts a, b only,
// since the angle is then not a school angle). No errors found in the book's answers (ex. 8: the radius is
// OB = OA − AB = 13,5 m, hence 27π m).
// Figures: drawn from the statement's numbers; none where the angle is asked (ex. 9: the drawing would show it), for
// the largest circle in a rectangle (ex. 13: the drawing gives the radius away) and for ex. 11 (two separate figures,
// the square's only link to the rhombus is its area). Each form names its exercise.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { frac, gcd, int, pick, reduce, root, rootParts, surd, type Rng } from './tex'
import { lines } from './grade7puisor5'
import { plane, type Fig, type Pt } from '../models/figure'

type Pts = Record<string, Pt>
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a))
/** 12, 7{,}5 */
const fmt = (x: number) => {
  const r = Math.round(x * 100) / 100
  return Number.isInteger(r) ? `${r}` : `${r}`.replace('.', '{,}')
}
/** the number a written value stands for */
const val = (s: string) => Number(s.replace('{,}', '.'))
const cm = '\\text{ cm}'
const cm2 = '\\text{ cm}^2'
const arc = (s: string) => `\\overset{\\frown}{${s}}`
/** c·π, with the coefficient written out: π, 12π, 2{,}25π, 6√3π */
const piT = (c: string) => (c === '1' ? '\\pi' : `${c}\\pi`)
/** (p/q)·π: 25π, \frac{25\pi}{6} */
const piFrac = (p: number, q: number) => {
  const [n, d] = reduce(p, q)
  return d === 1 ? piT(String(n)) : `\\frac{${n === 1 ? '' : n}\\pi}{${d}}`
}
/** x², with a decimal in brackets */
const sq = (x: string) => (/[{\\]/.test(x) ? `(${x})^2` : `${x}^2`)
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const polar = (r: number, deg: number, o: Pt = [0, 0]): Pt => [o[0] + r * Math.cos((deg * Math.PI) / 180), o[1] + r * Math.sin((deg * Math.PI) / 180)]
/** the area of a polygon (shoelace) */
const area = (...q: Pt[]) => Math.abs(q.reduce((s, p, i) => {
  const r = q[(i + 1) % q.length]
  return s + p[0] * r[1] - r[0] * p[1]
}, 0)) / 2

/** a plane figure about 130 px high at most and 180 px wide; `ext` are extra points the drawing reaches (arcs) */
function draw(p: Pts, more: Omit<Fig, 'w' | 'h' | 'p'> = {}, ext: Pt[] = []): Fig {
  const all = [...Object.values(p), ...ext, ...(more.c ?? []).flatMap((c) => {
    const [x, y] = typeof c.at === 'string' ? p[c.at] : c.at
    return [[x - c.r, y - c.r], [x + c.r, y + c.r]] as Pt[]
  })]
  const xs = all.map((q) => q[0]), ys = all.map((q) => q[1])
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return plane(p, Math.round(clamp(20 + 120 / aspect, 70, 180)), more)
}
/** the arc of centre c from `a` to `b`, counterclockwise as in mathematics (y up), in the figure's pixels */
function withArcs(fig: Fig, arcs: [string, string, string][]): Fig {
  const f = (x: number) => Math.round(x * 100) / 100
  const path = arcs.map(([c, a, b]) => {
    const [o, A, B] = [fig.p[c], fig.p[a], fig.p[b]]
    const r = f(dist(o, A))
    return { d: `M${f(A[0])} ${f(A[1])} A${r} ${r} 0 0 0 ${f(B[0])} ${f(B[1])}` }
  })
  return { ...fig, path: [...(fig.path ?? []), ...path] }
}

// ───────────────────────────── level 1 ─────────────────────────────

/** a radius in three ways: whole, with one decimal, k√m; [written, value, R² written] */
function radius(rng: Rng, v: 'int' | 'dec' | 'surd'): [string, number, string] {
  if (v === 'int') {
    const R = int(rng, 2, 30)
    return [`${R}`, R, `${R * R}`]
  }
  if (v === 'dec') {
    let t = int(rng, 3, 49)
    if (t % 10 === 0) t++
    return [fmt(t / 10), t / 10, fmt((t * t) / 100)]
  }
  const k = int(rng, 1, 7), m = pick(rng, [2, 3, 5, 6, 7])
  return [surd(k, 1, m), k * Math.sqrt(m), `${k * k * m}`]
}
/** 2R written: 2·(k√m) = 2k√m, 2·1,5 = 3 */
const twice = (R: string, value: number) => {
  const m = R.match(/^(\d*)\\sqrt\{(\d+)\}$/)
  return m ? surd(2 * Number(m[1] || 1), 1, Number(m[2])) : fmt(2 * value)
}

/** p. 78, ex. 1, 2 and 5 a), b): the length of a circle and the area of its disc, from the diameter or a radius
 * with a decimal or a root */
export function discFromRadius(rng: Rng): Made {
  const v = pick(rng, ['diam', 'dec', 'surd'] as const)
  if (v === 'diam') {
    const d = int(rng, 3, 40), R = d / 2
    return {
      text: `Aflați aria discului și lungimea cercului de diametru ${d} cm.`,
      solution: lines(
        `Raza este jumătate din diametru: $R = \\frac{${d}}{2} = ${fmt(R)}$ cm.`,
        `$\\mathcal{A} = \\pi R^2 = \\pi \\cdot ${sq(fmt(R))} = ${piT(fmt(R * R))}${cm2}$.`,
        `$L = 2\\pi R = 2\\pi \\cdot ${fmt(R)} = ${piT(`${d}`)}${cm}$.`,
      ),
      verify: () => near(val(fmt(R * R)) * Math.PI, Math.PI * (d / 2) ** 2) && near(d * Math.PI, 2 * Math.PI * R),
      noFig: true,
    }
  }
  const [R, Rv, R2] = radius(rng, v)
  const L = twice(R, Rv)
  return {
    text: `Calculați lungimea cercului și aria discului de rază $${R}$ cm.`,
    solution: lines(
      `$L = 2\\pi R = 2\\pi \\cdot ${R} = ${piT(L)}${cm}$.`,
      `$\\mathcal{A} = \\pi R^2 = \\pi \\cdot ${sq(R)} = ${piT(R2)}${cm2}$.`,
    ),
    verify: () => near(val(R2), Rv * Rv) && (v === 'surd' ? near(Number(L.match(/^(\d*)/)![1] || 1) * Math.sqrt(Number(L.match(/\{(\d+)\}/)![1])), 2 * Rv) : near(val(L), 2 * Rv)),
    noFig: true,
  }
}

/** p. 78, ex. 3 and 5 d): the length of a circle from the area of its disc */
export function lengthFromArea(rng: Rng): Made {
  const v = pick(rng, ['int', 'dec', 'surd'] as const)
  const [R, Rv, R2] = radius(rng, v)
  const L = twice(R, Rv)
  const rootStep = v === 'surd' && rootParts(val(R2))[1] > 1 ? ` = ${root(val(R2))}` : ` = ${R}`
  return {
    text: `Aflați lungimea cercului al cărui disc are aria de $${piT(R2)}${cm2}$.`,
    solution: lines(
      `$\\mathcal{A} = \\pi R^2$, deci $\\pi R^2 = ${piT(R2)} \\Rightarrow R^2 = ${R2} \\Rightarrow R = \\sqrt{${R2}}${rootStep}$ cm.`,
      `$L = 2\\pi R = 2\\pi \\cdot ${R} = ${piT(L)}${cm}$.`,
    ),
    verify: () => near(Math.sqrt(val(R2)), Rv) && near(2 * Math.PI * Math.sqrt(val(R2)), 2 * Rv * Math.PI),
    noFig: true,
  }
}

/** p. 78, ex. 4 and 5 c): the area of a disc from the length of its circle */
export function areaFromLength(rng: Rng): Made {
  const v = pick(rng, ['int', 'half', 'dec', 'surd'] as const)
  let R: string, Rv: number, R2: string
  if (v === 'half') {
    const t = 2 * int(rng, 1, 20) + 1
    ;[R, Rv, R2] = [fmt(t / 2), t / 2, fmt((t * t) / 4)]
  } else [R, Rv, R2] = radius(rng, v)
  const L = twice(R, Rv)
  return {
    text: `Aflați aria discului mărginit de cercul care are lungimea de $${piT(L)}${cm}$.`,
    solution: lines(
      `$L = 2\\pi R$, deci $2\\pi R = ${piT(L)} \\Rightarrow R = \\frac{${L}}{2} = ${R}$ cm.`,
      `$\\mathcal{A} = \\pi R^2 = \\pi \\cdot ${sq(R)} = ${piT(R2)}${cm2}$.`,
    ),
    verify: () => near(val(R2), Rv * Rv) && near((2 * Rv * Math.PI) ** 2 / (4 * Math.PI), Rv * Rv * Math.PI),
    noFig: true,
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

const ANGLES = [20, 24, 30, 36, 40, 45, 60, 72, 80, 90, 100, 108, 120, 135, 144, 150, 160]

/** a circle of centre O, the chord AB under an arc of u°, symmetric about the vertical */
function sectorFig(u: number, chord = false): Fig {
  const p: Pts = { O: [0, 0], A: polar(1, 90 + u / 2), B: polar(1, 90 - u / 2) }
  return draw(p, { s: `A-O-B${chord ? ' A-B' : ''}`, c: [{ at: 'O', r: 1 }], dot: 'O' })
}

/** p. 78, ex. 6 and 9: the length of a circle from an arc or a sector; the measure of the arc from the circle */
export function arcSector(rng: Rng): Made {
  const v = pick(rng, ['arc', 'sector', 'angleArc', 'angleSector'] as const)
  for (;;) {
    const R = int(rng, 2, 40), u = pick(rng, ANGLES)
    const arcL = (2 * R * u) / 360, sect = (R * R * u) / 360
    const useArc = v === 'arc' || v === 'angleArc'
    if (!Number.isInteger(useArc ? arcL : sect)) continue
    const head = `Într-un cerc de centru $O$ se consideră coarda $AB$.`
    if (v === 'arc' || v === 'sector') {
      const given = v === 'arc'
        ? `$${arc('AB')} = ${u}^\\circ$, iar lungimea arcului $${arc('AB')}$ este de $${piT(`${arcL}`)}${cm}$`
        : `$${arc('AB')} = ${u}^\\circ$, iar aria sectorului de cerc determinat de razele $OA$ și $OB$ este de $${piT(`${sect}`)}${cm2}$`
      return {
        text: `${head} Să se afle lungimea cercului, dacă ${given}.`,
        solution: v === 'arc'
          ? lines(
            `Lungimea arcului de ${u}° este $\\frac{2\\pi R \\cdot ${u}}{360}$, deci $\\frac{2\\pi R \\cdot ${u}}{360} = ${piT(`${arcL}`)}$.`,
            `Lungimea cercului: $L = 2\\pi R = \\frac{${piT(`${arcL}`)} \\cdot 360}{${u}} = ${piT(`${2 * R}`)}${cm}$.`,
          )
          : lines(
            `Aria sectorului de cerc este $\\frac{\\pi R^2 \\cdot ${u}}{360}$, deci $\\frac{\\pi R^2 \\cdot ${u}}{360} = ${piT(`${sect}`)} \\Rightarrow R^2 = \\frac{${sect} \\cdot 360}{${u}} = ${R * R} \\Rightarrow R = ${R}$ cm.`,
            `Lungimea cercului: $L = 2\\pi R = 2\\pi \\cdot ${R} = ${piT(`${2 * R}`)}${cm}$.`,
          ),
        verify: () => near((v === 'arc' ? (arcL * 360) / u : 2 * Math.sqrt((sect * 360) / u)), 2 * R),
        fig: sectorFig(u, true),
      }
    }
    const given = v === 'angleArc'
      ? `aria discului este de $${piT(`${R * R}`)}${cm2}$, iar lungimea arcului mic $${arc('AB')}$ este de $${piT(`${arcL}`)}${cm}$`
      : `lungimea cercului este de $${piT(`${2 * R}`)}${cm}$, iar aria sectorului de cerc corespunzător arcului mic $${arc('AB')}$ este de $${piT(`${sect}`)}${cm2}$`
    return {
      text: `${head} Să se afle măsura arcului mic $${arc('AB')}$, dacă ${given}.`,
      solution: v === 'angleArc'
        ? lines(
          `$\\pi R^2 = ${piT(`${R * R}`)} \\Rightarrow R^2 = ${R * R} \\Rightarrow R = ${R}$ cm.`,
          `Fie $u$ măsura arcului: $\\frac{2\\pi R \\cdot u}{360} = ${piT(`${arcL}`)} \\Rightarrow \\frac{${2 * R}u}{360} = ${arcL} \\Rightarrow u = \\frac{${arcL} \\cdot 360}{${2 * R}} = ${u}$, deci $${arc('AB')} = ${u}^\\circ$.`,
        )
        : lines(
          `$2\\pi R = ${piT(`${2 * R}`)} \\Rightarrow R = ${R}$ cm.`,
          `Fie $u$ măsura arcului: $\\frac{\\pi R^2 \\cdot u}{360} = ${piT(`${sect}`)} \\Rightarrow \\frac{${R * R}u}{360} = ${sect} \\Rightarrow u = \\frac{${sect} \\cdot 360}{${R * R}} = ${u}$, deci $${arc('AB')} = ${u}^\\circ$.`,
        ),
      verify: () => near(v === 'angleArc' ? (arcL * 360) / (2 * Math.sqrt(R * R)) : (sect * 360) / (R * R), u),
      noFig: true,
    }
  }
}

/** p. 78, ex. 7: the running track round a stadium, two straight sides and two semicircles */
export function stadiumTrack(rng: Rng): Made {
  const r = int(rng, 15, 45), a = int(rng, Math.max(50, Math.ceil(1.3 * r)), 150)
  const asks = pick(rng, ['len', 'area'] as const)
  const p: Pts = { A: [0, 2 * r], B: [a, 2 * r], C: [a, 0], D: [0, 0], E: [a + r, r], F: [-r, r] }
  const fig = trackArcs(draw(p, { s: 'A-B D-C', d: 'A-D B-C' }))
  const text = `În jurul unui stadion se află o pistă de atletism ca în figura alăturată. Știind că $BEC$ și $AFD$ sunt două semicercuri de rază ${r} m și că $AB = ${a}$ m, aflați ${asks === 'len' ? 'lungimea pistei' : 'aria suprafeței din interiorul pistei'}.`
  const perim = 2 * dist(p.A, p.B) + Math.PI * dist(p.B, p.C)
  if (asks === 'len') {
    return {
      text,
      solution: lines(
        `Pista este formată din segmentele $[AB]$ și $[DC]$, cu $DC = AB = ${a}$ m, și din cele două semicercuri, care au împreună lungimea unui cerc de rază ${r} m: $2\\pi \\cdot ${r} = ${2 * r}\\pi$ m.`,
        `Lungimea pistei: $2 \\cdot ${a} + ${2 * r}\\pi = (${2 * a} + ${2 * r}\\pi)\\text{ m}$.`,
      ),
      verify: () => near(perim, 2 * a + 2 * r * Math.PI),
      fig,
    }
  }
  return {
    text,
    solution: lines(
      `Suprafața este formată din dreptunghiul $ABCD$, cu $AB = ${a}$ m și $BC = 2 \\cdot ${r} = ${2 * r}$ m, și din două semidiscuri de rază ${r} m, care formează împreună un disc.`,
      `$\\mathcal{A}_{ABCD} = ${a} \\cdot ${2 * r} = ${2 * a * r}\\text{ m}^2$; $\\mathcal{A}_{\\text{disc}} = \\pi \\cdot ${r}^2 = ${r * r}\\pi\\text{ m}^2$.`,
      `Aria suprafeței: $(${2 * a * r} + ${r * r}\\pi)\\text{ m}^2$.`,
    ),
    verify: () => near(area(p.A, p.B, p.C, p.D) + Math.PI * (dist(p.B, p.C) / 2) ** 2, 2 * a * r + r * r * Math.PI),
    fig,
  }
}
/** the track's semicircles: centred on the middles of BC and AD, from C to B and from A to D */
function trackArcs(fig: Fig): Fig {
  const f = (x: number) => Math.round(x * 100) / 100
  const { A, B, C, D } = fig.p
  const r = f(dist(B, C) / 2)
  return {
    ...fig,
    path: [
      { d: `M${f(C[0])} ${f(C[1])} A${r} ${r} 0 0 0 ${f(B[0])} ${f(B[1])}` },
      { d: `M${f(A[0])} ${f(A[1])} A${r} ${r} 0 0 0 ${f(D[0])} ${f(D[1])}` },
    ],
  }
}

/** p. 78, ex. 8: the Ferris wheel, its circle and its seats */
export function ferrisWheel(rng: Rng): Made {
  for (;;) {
    const n = pick(rng, [8, 10, 12, 15, 16, 20, 24, 25]), s = int(rng, 2, 6)
    if ((100 * s) % n !== 0) continue
    const pc = (100 * s) / n
    if (pc >= 100) continue
    const k = pick(rng, [5, 10]), OA = int(rng, 8, 40)
    const AB = OA / k, R = OA - AB
    const p: Pts = { O: [0, R + AB], B: [0, AB], A: [0, 0], P: [-1.3 * R, 0], Q: [1.3 * R, 0] }
    return {
      text: `Într-un parc de distracții se află o roată cu ${n} cabine, ca în figura alăturată. Știind $OA = ${OA}$ m și $AB = OA : ${k}$, să se afle lungimea cercului roții și numărul de locuri, dacă în fiecare cabină sunt un număr de locuri egal cu ${pc}% din numărul cabinelor.`,
      solution: lines(
        `$AB = ${OA} : ${k} = ${fmt(AB)}$ m, deci raza roții este $OB = OA - AB = ${OA} - ${fmt(AB)} = ${fmt(R)}$ m.`,
        `Lungimea cercului roții: $L = 2\\pi \\cdot OB = 2\\pi \\cdot ${fmt(R)} = ${piT(fmt(2 * R))}\\text{ m}$.`,
        `În fiecare cabină sunt $\\frac{${pc}}{100} \\cdot ${n} = ${s}$ locuri, deci roata are $${n} \\cdot ${s} = ${n * s}$${n * s >= 20 ? ' de' : ''} locuri.`,
      ),
      verify: () => near(dist(p.O, p.B), R) && near(val(fmt(2 * R)), 2 * (OA - OA / k)) && (pc * n) / 100 === s,
      fig: draw(p, { s: 'O-A P-Q', c: [{ at: 'O', r: R }], dot: 'O B A', l: { P: '', Q: '', B: 'e', A: 's' } }),
    }
  }
}

/** p. 79, ex. 12–14: the circle inscribed in a square, the largest circle in a rectangle, a quarter of a circle */
export function squareCircle(rng: Rng): Made {
  const v = pick(rng, ['in', 'rect', 'quarter'] as const)
  if (v === 'in') {
    const a = int(rng, 2, 30), R = a / 2
    const p: Pts = { A: [0, 0], B: [a, 0], C: [a, a], D: [0, a], O: [R, R] }
    return {
      text: `Aflați aria discului și lungimea cercului înscris în pătratul $ABCD$ de latură ${a} cm.`,
      solution: lines(
        `Cercul înscris în pătrat are centrul $O$ în centrul pătratului și diametrul egal cu latura: $2R = AB = ${a}$ cm, deci $R = ${fmt(R)}$ cm.`,
        `$\\mathcal{A} = \\pi R^2 = \\pi \\cdot ${sq(fmt(R))} = ${piT(fmt(R * R))}${cm2}$; $L = 2\\pi R = ${piT(`${a}`)}${cm}$.`,
      ),
      verify: () => near(val(fmt(R * R)), (dist(p.A, p.B) / 2) ** 2),
      fig: draw(p, { s: 'A-B-C-D-A', c: [{ at: 'O', r: R }], dot: 'O' }),
    }
  }
  if (v === 'rect') {
    const l = int(rng, 2, 24), L = l + int(rng, 1, 16), R = l / 2
    const R2 = fmt(R * R)
    return {
      text: `În interiorul unui dreptunghi cu lățimea $l = ${l}$ cm și lungimea $L = ${L}$ cm se desenează un cerc de rază maximă. Aflați: a) aria discului; b) aria suprafeței din interiorul dreptunghiului și exteriorul cercului.`,
      solution: lines(
        `a) Diametrul cercului nu poate depăși lățimea dreptunghiului, deci cercul de rază maximă are diametrul $${l}$ cm, adică $R = ${fmt(R)}$ cm: $\\mathcal{A}_{\\text{disc}} = \\pi \\cdot ${sq(fmt(R))} = ${piT(R2)}${cm2}$.`,
        `b) $\\mathcal{A}_{\\text{dreptunghi}} = ${L} \\cdot ${l} = ${L * l}${cm2}$, deci aria cerută este $(${L * l} - ${piT(R2)})${cm2}$.`,
      ),
      verify: () => near(val(R2), (Math.min(l, L) / 2) ** 2) && L * l > Math.PI * R * R,
      noFig: true,
    }
  }
  const a = int(rng, 2, 30)
  const p: Pts = { A: [0, 0], B: [a, 0], C: [a, a], D: [0, a] }
  return {
    text: `În pătratul $ABCD$ de latură ${a} cm se înscrie un sfert de cerc de centru $A$ și rază ${a} cm. Calculați aria suprafeței din interiorul pătratului și exteriorul cercului.`,
    solution: lines(
      `Sfertul de cerc mărginește un sfert de disc de rază ${a} cm: $\\frac{\\pi \\cdot ${a}^2}{4} = ${piFrac(a * a, 4)}${cm2}$.`,
      `$\\mathcal{A}_{ABCD} = ${a}^2 = ${a * a}${cm2}$, deci aria cerută este $\\left(${a * a} - ${piFrac(a * a, 4)}\\right)${cm2}$.`,
    ),
    verify: () => near(area(p.A, p.B, p.C, p.D) - (Math.PI * a * a) / 4, a * a * (1 - Math.PI / 4)),
    fig: withArcs(draw(p, { s: 'A-B-C-D-A' }), [['A', 'B', 'D']]),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** right triangles with whole sides, legs up to 40, both ways round */
const TRIPLES: [number, number, number][] = []
for (let x = 3; x <= 40; x++) {
  for (let y = 3; y <= 40; y++) {
    const z = Math.round(Math.hypot(x, y))
    if (z * z === x * x + y * y && x !== y) TRIPLES.push([x, y, z])
  }
}

/** p. 78, ex. 10 a), b) and ex. 11: the disc round a rectangle; the square inscribed in a circle, as large as a rhombus */
export function rectangleInCircle(rng: Rng): Made {
  const [x, y, z] = pick(rng, TRIPLES)
  if (rng() < 0.5) {
    const R = z / 2
    const p: Pts = { A: [0, 0], B: [x, 0], C: [x, y], D: [0, y], O: [x / 2, y / 2] }
    return {
      text: `Fie dreptunghiul $ABCD$ cu $AB = ${x}$ cm și $BC = ${y}$ cm, înscris într-un cerc. a) Calculați aria dreptunghiului. b) Aflați aria discului și lungimea cercului.`,
      solution: lines(
        `a) $\\mathcal{A}_{ABCD} = AB \\cdot BC = ${x} \\cdot ${y} = ${x * y}${cm2}$.`,
        `b) $\\angle ABC = 90^\\circ$ este înscris în cerc, deci cuprinde un semicerc: $AC$ este diametru. Din teorema lui Pitagora în $\\triangle ABC$: $AC^2 = AB^2 + BC^2 = ${x * x} + ${y * y} = ${z * z}$, deci $AC = ${z}$ cm și $R = \\frac{AC}{2} = ${fmt(R)}$ cm.`,
        `$\\mathcal{A}_{\\text{disc}} = \\pi R^2 = \\pi \\cdot ${sq(fmt(R))} = ${piT(fmt(R * R))}${cm2}$; $L = 2\\pi R = ${piT(`${z}`)}${cm}$.`,
      ),
      verify: () => near(dist(p.A, p.C), z) && near(area(p.A, p.B, p.C, p.D), x * y) && near(val(fmt(R * R)), (dist(p.O, p.B)) ** 2),
      fig: draw(p, { s: 'A-B-C-D-A', c: [{ at: 'O', r: R }], dot: 'O' }),
    }
  }
  const k = pick(rng, TRIPLES.filter(([a, b, c]) => c <= 30 && gcd(a, b) === 1))
  const [h1, h2, side] = k
  const S = 2 * h1 * h2
  return {
    text: `Într-un cerc este înscris un pătrat de arie egală cu aria rombului care are latura de ${side} cm și o diagonală de ${2 * h1} cm. Să se calculeze aria discului.`,
    solution: lines(
      `Diagonalele rombului sunt perpendiculare și se înjumătățesc, deci formează cu o latură un triunghi dreptunghic cu ipotenuza de ${side} cm și o catetă de $${2 * h1} : 2 = ${h1}$ cm. Din teorema lui Pitagora, cealaltă catetă are $\\sqrt{${side * side} - ${h1 * h1}} = \\sqrt{${h2 * h2}} = ${h2}$ cm, deci cealaltă diagonală are ${2 * h2} cm.`,
      `Aria rombului: $\\frac{d_1 \\cdot d_2}{2} = \\frac{${2 * h1} \\cdot ${2 * h2}}{2} = ${S}${cm2}$, deci pătratul are $\\ell^2 = ${S}$.`,
      `Diagonala pătratului este diametrul cercului: $(2R)^2 = \\ell^2 + \\ell^2 = ${2 * S}$, deci $4R^2 = ${2 * S}$ și $R^2 = ${S / 2}$.`,
      `$\\mathcal{A}_{\\text{disc}} = \\pi R^2 = ${piT(`${S / 2}`)}${cm2}$.`,
    ),
    verify: () => {
      const l = Math.sqrt(S), d2 = 2 * Math.sqrt(side * side - h1 * h1)
      return near((2 * h1 * d2) / 2, S) && near(Math.PI * ((l * Math.SQRT2) / 2) ** 2, (S / 2) * Math.PI)
    },
    noFig: true,
  }
}

/** p. 79, ex. 15 and 17: the rhombus round a circle; the rhombus of 60° outside a sector */
export function rhombusCircle(rng: Rng): Made {
  if (rng() < 0.5) {
    const l = int(rng, 5, 40), r = int(rng, 1, Math.floor((l - 1) / 2))
    const sin = (2 * r) / l, cos = Math.sqrt(1 - sin * sin)
    const p: Pts = { A: [0, 0], B: [l, 0], D: [l * cos, l * sin], C: [l + l * cos, l * sin], O: [(l + l * cos) / 2, (l * sin) / 2] }
    return {
      text: `Într-un romb $ABCD$ cu perimetrul de ${4 * l} cm se construiește cercul tangent la laturile rombului. Știind că lungimea cercului este de $${piT(`${2 * r}`)}${cm}$, aflați aria rombului.`,
      solution: lines(
        `Latura rombului: $AB = ${4 * l} : 4 = ${l}$ cm. Raza cercului: $2\\pi R = ${piT(`${2 * r}`)} \\Rightarrow R = ${r}$ cm.`,
        `Centrul $O$ al cercului este la distanța $R$ de laturile opuse $AB$ și $CD$, deci distanța dintre ele (înălțimea rombului) este $h = 2R = ${2 * r}$ cm.`,
        `$\\mathcal{A}_{ABCD} = AB \\cdot h = ${l} \\cdot ${2 * r} = ${2 * l * r}${cm2}$.`,
      ),
      verify: () => near(area(p.A, p.B, p.C, p.D), 2 * l * r) && near(dist(p.A, p.D), l) && near(p.O[1], r),
      fig: draw(p, { s: 'A-B-C-D-A', c: [{ at: 'O', r }], dot: 'O' }),
    }
  }
  const a = int(rng, 2, 20)
  const p: Pts = { A: [0, 0], B: [a, 0], D: polar(a, 60), C: [a + a / 2, (a * Math.sqrt(3)) / 2] }
  const rh = surd(a * a, 2, 3), sec = piFrac(a * a, 6)
  return {
    text: `În rombul $ABCD$ se consideră sectorul de cerc de rază $AB$ și centrul $A$, cuprins între razele $AB$ și $AD$. Să se calculeze aria suprafeței cuprinse în interiorul rombului și în exteriorul sectorului de cerc, dacă $AB = ${a}$ cm și $\\angle A = 60^\\circ$.`,
    solution: lines(
      `$AB = AD$ și $\\angle A = 60^\\circ$, deci $\\triangle ABD$ este echilateral, iar diagonala $BD$ împarte rombul în două triunghiuri echilaterale congruente: $\\mathcal{A}_{ABCD} = 2 \\cdot \\frac{${a}^2\\sqrt{3}}{4} = ${rh}${cm2}$.`,
      `Aria sectorului de cerc: $\\frac{\\pi \\cdot ${a}^2 \\cdot 60}{360} = ${sec}${cm2}$.`,
      `Aria cerută: $\\left(${rh} - ${sec}\\right)${cm2}$.`,
    ),
    verify: () => near(area(p.A, p.B, p.C, p.D), (a * a * Math.sqrt(3)) / 2) && near(dist(p.C, p.D), a) && (a * a * Math.sqrt(3)) / 2 > (Math.PI * a * a) / 6,
    fig: withArcs(draw(p, { s: 'A-B-C-D-A' }), [['A', 'B', 'D']]),
  }
}

/** p. 79, ex. 16: the rhombus OBAC inscribed in a sector of 120° or 90°, the area left outside it */
export function sectorRhombus(rng: Rng): Made {
  const R = int(rng, 2, 20), u = pick(rng, [120, 90] as const)
  const side = u === 120 ? R : R / Math.SQRT2
  const p: Pts = { O: [0, 0], A: [0, R], B: polar(side, 90 + u / 2), C: polar(side, 90 - u / 2) }
  const ends: Pts = u === 120 ? {} : { M: polar(R, 90 + u / 2), N: polar(R, 90 - u / 2) }
  const [left, right] = u === 120 ? ['B', 'C'] : ['M', 'N']
  const rh = u === 120 ? surd(R * R, 2, 3) : frac(R * R, 2), sec = piFrac(R * R, u === 120 ? 3 : 4)
  return {
    text: `În sectorul de cerc de rază ${R} cm corespunzător unghiului la centru de $${u}^\\circ$ se înscrie rombul $OBAC$, $O$ fiind centrul cercului, $A$ aparține arcului de cerc, $B$ și $C$ aparțin celor două raze. Aflați aria suprafeței cuprinse în interiorul sectorului de cerc și exteriorul rombului.`,
    solution: lines(
      `Aria sectorului de cerc: $\\frac{\\pi \\cdot ${R}^2 \\cdot ${u}}{360} = ${sec}${cm2}$.`,
      u === 120
        ? `Diagonala $OA$ a rombului este bisectoarea unghiului $BOC$, deci $\\angle BOA = 60^\\circ$. Cum $OB = BA$, triunghiul $OBA$ este isoscel cu un unghi de $60^\\circ$, deci echilateral, cu latura $OA = ${R}$ cm. Rombul este format din două triunghiuri echilaterale: $\\mathcal{A}_{OBAC} = 2 \\cdot \\frac{${R}^2\\sqrt{3}}{4} = ${rh}${cm2}$.`
        : `Rombul $OBAC$ are $\\angle BOC = 90^\\circ$, deci este pătrat, cu diagonala $OA = ${R}$ cm: $\\mathcal{A}_{OBAC} = \\frac{OA^2}{2} = \\frac{${R * R}}{2} = ${rh}${cm2}$.`,
      `Aria cerută: $\\left(${sec} - ${rh}\\right)${cm2}$.`,
    ),
    verify: () => {
      const q = { ...p, ...ends }
      return near(dist(q.O, q.B), dist(q.B, q.A)) && near(dist(q.A, q.C), dist(q.O, q.C)) && near(dist(q.O, q.A), R)
        && near((Math.PI * R * R * u) / 360 - area(q.O, q.B, q.A, q.C), (Math.PI * R * R * u) / 360 - (u === 120 ? (R * R * Math.sqrt(3)) / 2 : (R * R) / 2))
    },
    fig: withArcs(draw({ ...p, ...ends }, { s: `${left}-O-${right} O-B-A-C-O`, l: u === 120 ? {} : { M: '', N: '' } }), [['O', right, left]]),
  }
}

/** p. 79, ex. 18: two circles tangent from outside and a common tangent AA′ */
export function tangentCircles(rng: Rng): Made {
  const full = rng() < 0.6
  let r: number, R: number
  if (full) {
    r = int(rng, 1, 12)
    R = 3 * r
  } else {
    do {
      r = int(rng, 1, 12)
      R = int(rng, r + 1, 25)
    } while (R === 3 * r)
  }
  const d = 2 * Math.sqrt(r * R), AA = root(4 * r * R)
  const [k, m] = rootParts(r * R)
  const trap = surd((r + R) * k, 1, m)
  const p: Pts = { A: [0, 0], "A'": [d, 0], O: [0, r], "O'": [d, R], M: [d, r] }
  const text = `Fie două cercuri $\\mathcal{C}_1(O, ${r})$ și $\\mathcal{C}_2(O', ${R})$ (lungimile în centimetri), tangente exterioare, și fie $AA'$ tangenta lor comună, $A \\in \\mathcal{C}_1$ și $A' \\in \\mathcal{C}_2$ fiind punctele de tangență. Calculați: a) lungimea lui $[AA']$; b) aria $OAA'O'$${full ? `; c) măsura $\\angle OO'A'$; d) aria suprafeței cuprinse în interiorul patrulaterului $OAA'O'$ și în exteriorul cercurilor` : ''}.`
  const base = [
    `a) Cercurile sunt tangente exterioare, deci $OO' = ${r} + ${R} = ${r + R}$ cm. Razele $OA$ și $O'A'$ sunt perpendiculare pe tangenta $AA'$, deci $OAA'O'$ este trapez dreptunghic. Fie $OM \\perp O'A'$, $M \\in [O'A']$: $OM = AA'$ și $O'M = ${R} - ${r} = ${R - r}$ cm.`,
    `Din teorema lui Pitagora în $\\triangle OMO'$: $AA'^2 = OM^2 = ${r + R}^2 - ${R - r}^2 = ${4 * r * R}$, deci $AA' = ${AA}$ cm.`,
    `b) $\\mathcal{A}_{OAA'O'} = \\frac{(OA + O'A') \\cdot AA'}{2} = \\frac{${r + R} \\cdot ${AA}}{2} = ${trap}${cm2}$.`,
  ]
  const sec = piFrac(11 * r * r, 6)
  return {
    text,
    solution: lines(
      ...base,
      ...(full ? [
        `c) În $\\triangle OMO'$ dreptunghic, cateta $O'M = ${R - r}$ cm este jumătate din ipotenuza $OO' = ${r + R}$ cm, deci $\\angle MOO' = 30^\\circ$ și $\\angle OO'A' = 60^\\circ$.`,
        `d) $OA \\parallel O'A'$, deci $\\angle AOO' = 180^\\circ - 60^\\circ = 120^\\circ$. Sectoarele de cerc din interiorul trapezului: $\\frac{\\pi \\cdot ${r}^2 \\cdot 120}{360} = ${piFrac(r * r, 3)}$ și $\\frac{\\pi \\cdot ${R}^2 \\cdot 60}{360} = ${piFrac(R * R, 6)}$, împreună $${sec}$.`,
        `Aria cerută: $\\left(${trap} - ${sec}\\right)${cm2}$.`,
      ] : []),
    ),
    verify: () => {
      const q = p as Record<string, Pt>
      const [k2, m2] = rootParts(4 * r * R)
      const ok = near(dist(q.O, q["O'"]), r + R) && near(dist(q.A, q["A'"]), k2 * Math.sqrt(m2))
        && near(area(q.O, q.A, q["A'"], q["O'"]), (r + R) * k * Math.sqrt(m))
      if (!full) return ok
      const u: Pt = [q.O[0] - q["O'"][0], q.O[1] - q["O'"][1]], w: Pt = [q["A'"][0] - q["O'"][0], q["A'"][1] - q["O'"][1]]
      const ang = (Math.abs(Math.atan2(u[0] * w[1] - u[1] * w[0], u[0] * w[0] + u[1] * w[1])) * 180) / Math.PI
      return ok && near(ang, 60) && near(area(q.O, q.A, q["A'"], q["O'"]) - (Math.PI * r * r) / 3 - (Math.PI * R * R) / 6, 4 * r * r * Math.sqrt(3) - (11 * Math.PI * r * r) / 6)
    },
    fig: draw(p, { s: "O-A-A'-O'-O", d: 'O-M', c: [{ at: 'O', r }, { at: "O'", r: R }], dot: "O O'", ra: ["OAA'", "AA'O'"] }),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-circle-length-area', label: 'Lungimea cercului și aria discului; arcul și sectorul de cerc', topic: 'Geometrie',
    forms: {
      1: [discFromRadius, lengthFromArea, areaFromLength],
      2: [arcSector, stadiumTrack, ferrisWheel, squareCircle],
      3: [rectangleInCircle, rhombusCircle, sectorRhombus, tangentCircles],
    },
  },
]
