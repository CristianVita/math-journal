// Grade VII geometry after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Geometrie\5 Patrulaterul (p. 53-72)\5.6 Patratul (p. 61-62)`, answers p. 126):
// lesson 5.6, the square and its properties. One new kind, `vii-square`. Almost every exercise of the lesson is a
// proof, so the levels hold number versions of them, built on the property each proof uses, by the book's stars:
// level 1 (*): ex. 2 (the angles and the sides of a square), ex. 1 (a rhombus with a right angle), ex. 3 (a triangle
// on a side, outside; with ∡BEC = 90° it is the book's DB ∥ CE). Level 2 (**): ex. 4 (the bisector cuts a square
// off a rectangle), ex. 5 (AE = AD on the diagonal, as in the book), ex. 14 (the equilateral triangle outside, as in
// the book, and inside, after it), ex. 13 (the midpoints of a right triangle). Level 3 (***, and the harder forms of
// the ** ones): ex. 15 (the bisectors of a rectangle make a square: its diagonal is AB − BC), ex. 5 with any angle
// ∡ADE, ex. 14 with an isosceles triangle BE = BC of any angle (∡AEC is always 45°).
// Left out: ex. 6–12 and 16 (proofs, or "what must the triangle be"; their numbers would need Pythagoras or
// similar triangles), the evaluation tests on p. 63–64, and the end of 5.5 on p. 61. No Pythagoras: the lengths are
// sides and perimeters, the rest are angles. The book's answers checked: ex. 5 (45°, 67°30′, 135°, 22°30′) and ex. 14
// (15°, 75°, 30°; 45°, 30°, 105°) are right. Ex. 1 has no figure (a drawn rhombus would show the square); the others
// draw the square with their points. The forms built on ex. 3, 5 and 14 turn the square around (`turn`): the same
// exercise, with other letters.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { int, pick, type Rng } from './tex'
import { close, lines } from './grade7puisor5'
import { mid, plane, type Fig, type Pt } from '../models/figure'

type Pts = Record<string, Pt>
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
const ang = (s: string) => `\\angle ${s}`
/** 45^\circ, 67^\circ 30' */
const deg = (x: number) => {
  const r = Math.round(x * 2) / 2
  return Number.isInteger(r) ? `${r}^\\circ` : `${Math.floor(r)}^\\circ 30'`
}
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
/** the angle at the middle point, in degrees */
const angleAt = (p: Pts, n: string) => {
  const [u, w, v] = [p[n[0]], p[n[1]], p[n[2]]]
  const t = Math.atan2(u[1] - w[1], u[0] - w[0]) - Math.atan2(v[1] - w[1], v[0] - w[0])
  const d = Math.abs((t * 180) / Math.PI) % 360
  return d > 180 ? 360 - d : d
}
const rad = (x: number) => (x * Math.PI) / 180
/** a plane figure at most about 130 px high and 170 px wide */
function draw(p: Pts, more: Omit<Fig, 'w' | 'h' | 'p'> = {}): Fig {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return plane(p, Math.round(clamp(20 + 125 / aspect, 48, 170)), more)
}
const square = (s: number): Pts => ({ A: [0, 0], B: [s, 0], C: [s, s], D: [0, s] })

/** The square read from another vertex, or the other way round: `r` renames the book's letters A–D. */
const TURNS = ['ABCD', 'BCDA', 'CDAB', 'DABC', 'ADCB', 'DCBA', 'CBAD', 'BADC']
function turn(rng: Rng) {
  const q = pick(rng, TURNS)
  const m: Record<string, string> = { A: q[0], B: q[1], C: q[2], D: q[3] }
  const r = (s: string) => s.replace(/[ABCD]/g, (ch) => m[ch])
  const rename = (p: Pts): Pts => Object.fromEntries(Object.entries(p).map(([n, v]) => [r(n), v]))
  return { r, rename }
}

const SQ = 'Pătratul are toate laturile congruente și toate unghiurile drepte; diagonalele lui sunt congruente, se înjumătățesc, sunt perpendiculare și sunt bisectoarele unghiurilor'

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 61, ex. 2, with numbers: the side, the angles made by the diagonals, the triangles at the centre */
export function squareBasics(rng: Rng): Made {
  const a = int(rng, 2, 40), v = pick(rng, ['P', 'three', 'two'] as const)
  const data = v === 'P' ? `perimetrul de ${4 * a} cm` : v === 'three' ? `$AB + BC + CD = ${3 * a}$ cm` : `$AB + BC = ${2 * a}$ cm`
  const side = v === 'P' ? `$AB = P_{ABCD} : 4 = ${4 * a} : 4 = ${a}$ cm.` : v === 'three' ? `$AB = BC = CD$, deci $AB = ${3 * a} : 3 = ${a}$ cm.` : `$AB = BC$, deci $AB = ${2 * a} : 2 = ${a}$ cm.`
  const half = pick(rng, ['BAC', 'DAC', 'ABD', 'CBD', 'BCA', 'DCA', 'ADB', 'CDB'])
  const right = pick(rng, ['AOB', 'BOC', 'COD', 'AOD'])
  const tri = pick(rng, ['AOB', 'BOC', 'COD', 'AOD'])
  const v4 = half[1]
  const per = v === 'P' ? '' : ` și perimetrul pătratului`
  const p = square(a)
  p.O = mid(p.A, p.C)
  return {
    text: `Pătratul $ABCD$ are ${data}, iar $\\{O\\} = AC \\cap BD$. Aflați: a) lungimea laturii $AB$${per}; b) măsurile unghiurilor $${half}$ și $${right}$; c) natura triunghiului $${tri}$.`,
    solution: lines(
      `${SQ}.`,
      `a) ${side}${v === 'P' ? '' : ` $P_{ABCD} = 4 \\cdot ${a} = ${4 * a}$ cm.`}`,
      `b) Diagonala este bisectoarea unghiului drept $${v4}$, deci $${ang(half)} = 90^\\circ : 2 = 45^\\circ$. Diagonalele sunt perpendiculare, deci $${ang(right)} = 90^\\circ$.`,
      `c) $O${tri[0]} = O${tri[2]}$ (diagonalele sunt congruente și se înjumătățesc) și $${ang(tri)} = 90^\\circ$, deci triunghiul $${tri}$ este dreptunghic isoscel.`,
    ),
    verify: () => close(angleAt(p, half), 45) && close(angleAt(p, right), 90) && close(dist(p.O, p[tri[0]]), dist(p.O, p[tri[2]])) && close(angleAt(p, tri), 90) && close(dist(p.A, p.B), a),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D', dot: 'O' }),
  }
}

/** p. 61, ex. 1, with numbers: a rhombus with a condition on its angles is a square */
export function rhombusSquare(rng: Rng): Made {
  const a = int(rng, 2, 30), v = pick(rng, ['CBD', 'ABC', 'BAC', 'ADB'] as const)
  const cond = {
    CBD: `$${ang('CBD')} = ${ang('BCD')} : 2$`,
    ABC: `$${ang('ABC')} = ${ang('BAD')}$`,
    BAC: `$${ang('BAC')} = ${ang('ABD')}$`,
    ADB: `$${ang('ADB')} = 45^\\circ$`,
  }[v]
  const why = {
    CBD: `Diagonala $BD$ este bisectoarea unghiului $ABC$: $${ang('CBD')} = ${ang('ABC')} : 2$. Din ipoteză $${ang('CBD')} = ${ang('BCD')} : 2$, deci $${ang('ABC')} = ${ang('BCD')}$. Unghiurile $ABC$ și $BCD$ sunt alăturate unei laturi, deci suplementare: $${ang('ABC')} = ${ang('BCD')} = 180^\\circ : 2 = 90^\\circ$.`,
    ABC: `Unghiurile $ABC$ și $BAD$ sunt alăturate laturii $AB$, deci suplementare; fiind congruente, $${ang('ABC')} = ${ang('BAD')} = 180^\\circ : 2 = 90^\\circ$.`,
    BAC: `Diagonalele rombului sunt bisectoarele unghiurilor: $${ang('BAC')} = ${ang('BAD')} : 2$ și $${ang('ABD')} = ${ang('ABC')} : 2$, deci $${ang('BAD')} = ${ang('ABC')}$. Fiind și suplementare (alăturate laturii $AB$), $${ang('BAD')} = ${ang('ABC')} = 90^\\circ$.`,
    ADB: `Diagonala $DB$ este bisectoarea unghiului $ADC$, deci $${ang('ADC')} = 2 \\cdot 45^\\circ = 90^\\circ$.`,
  }[v]
  const p = square(a)
  return {
    text: `Rombul $ABCD$ are latura $AB = ${a}$ cm și ${cond}. Aflați: a) măsurile unghiurilor rombului; b) natura patrulaterului $ABCD$; c) perimetrul lui $ABCD$.`,
    solution: lines(
      `a) ${why} Unghiurile opuse ale rombului sunt congruente, iar cele alăturate sunt suplementare, deci $${ang('A')} = ${ang('B')} = ${ang('C')} = ${ang('D')} = 90^\\circ$.`,
      `b) $ABCD$ este un romb cu un unghi drept, deci este pătrat.`,
      `c) $P_{ABCD} = 4 \\cdot AB = 4 \\cdot ${a} = ${4 * a}$ cm.`,
    ),
    verify: () => {
      const c = { CBD: angleAt(p, 'CBD') * 2 - angleAt(p, 'BCD'), ABC: angleAt(p, 'ABC') - angleAt(p, 'BAD'), BAC: angleAt(p, 'BAC') - angleAt(p, 'ABD'), ADB: angleAt(p, 'ADB') - 45 }[v]
      return close(c, 0) && ['DAB', 'ABC', 'BCD', 'CDA'].every((n) => close(angleAt(p, n), 90)) && close(4 * dist(p.A, p.B), 4 * a)
    },
    noFig: true,
  }
}

/** p. 61, ex. 3, with numbers: an isosceles triangle BEC outside the square (∡BEC = 90° gives DB ∥ CE) */
export function triangleOutside(rng: Rng): Made {
  const x = rng() < 0.3 ? 90 : 2 * int(rng, 20, 80), y = (180 - x) / 2
  const { r, rename } = turn(rng)
  const base = square(6)
  base.E = [6 + 3 / Math.tan(rad(x / 2)), 3]
  const p = rename(base)
  const par = x === 90 ? `; d) arătați că $${r('DB')} \\parallel ${r('CE')}$` : ''
  return {
    text: `În exteriorul pătratului $ABCD$ se construiește triunghiul isoscel $${r('BEC')}$ cu $${r('EB')} = ${r('EC')}$ și $${ang(r('BEC'))} = ${deg(x)}$. Aflați: a) $${ang(r('EBC'))}$; b) $${ang(r('ABE'))}$; c) $${ang(r('DBE'))}$${par}.`,
    solution: lines(
      `a) Triunghiul $${r('BEC')}$ este isoscel, deci $${ang(r('EBC'))} = ${ang(r('ECB'))} = \\frac{180^\\circ - ${deg(x)}}{2} = ${deg(y)}$.`,
      `b) $${ang(r('ABC'))} = 90^\\circ$ (unghi al pătratului), deci $${ang(r('ABE'))} = ${ang(r('ABC'))} + ${ang(r('CBE'))} = 90^\\circ + ${deg(y)} = ${deg(90 + y)}$.`,
      `c) Diagonala $${r('BD')}$ este bisectoarea unghiului $${r('ABC')}$, deci $${ang(r('DBC'))} = 45^\\circ$ și $${ang(r('DBE'))} = ${ang(r('DBC'))} + ${ang(r('CBE'))} = 45^\\circ + ${deg(y)} = ${deg(45 + y)}$.`,
      x === 90 ? `d) $${ang(r('DBC'))} = 45^\\circ = ${ang(r('BCE'))}$, iar acestea sunt unghiuri alterne interne pentru dreptele $${r('DB')}$ și $${r('CE')}$ cu secanta $${r('BC')}$, deci $${r('DB')} \\parallel ${r('CE')}$.` : '',
    ),
    verify: () => {
      const ok = close(angleAt(p, r('EBC')), y) && close(angleAt(p, r('ABE')), 90 + y) && close(angleAt(p, r('DBE')), 45 + y) && close(dist(p[r('B')], p.E), dist(p[r('C')], p.E))
      if (x !== 90) return ok
      const [b, d, c, e] = [p[r('B')], p[r('D')], p[r('C')], p.E]
      return ok && close((d[0] - b[0]) * (e[1] - c[1]) - (d[1] - b[1]) * (e[0] - c[0]), 0)
    },
    fig: draw(p, { s: `A-B-C-D-A ${r('B')}-E-${r('C')} ${r('B')}-${r('D')}` }),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 62, ex. 4, with numbers: the bisector of ∡BAD cuts the square ABEF off the rectangle */
export function bisectorSquare(rng: Rng): Made {
  const a = int(rng, 2, 25), k = int(rng, 1, 20), b = a + k, v = pick(rng, ['sides', 'P'] as const)
  const p: Pts = { A: [0, 0], B: [a, 0], C: [a, b], D: [0, b], E: [a, a], F: [0, a] }
  const intro = `În dreptunghiul $ABCD$ cu $AB < BC$ se duce bisectoarea $AE$ a unghiului $BAD$, $E \\in BC$, și $EF \\parallel CD$, $F \\in AD$.`
  const square = lines(
    `$${ang('BAE')} = 90^\\circ : 2 = 45^\\circ$, iar triunghiul $ABE$ este dreptunghic în $B$, deci $${ang('BEA')} = 45^\\circ$: triunghiul $ABE$ este isoscel și $BE = AB$.`,
    `$EF \\parallel CD \\parallel AB$ și $AF \\parallel BE$, deci $ABEF$ este paralelogram; are $${ang('B')} = 90^\\circ$ și $AB = BE$, deci este pătrat.`,
  )
  if (v === 'sides') {
    return {
      text: `${intro} Dacă $AB = ${a}$ cm și $BC = ${b}$ cm, aflați: a) natura patrulaterului $ABEF$; b) perimetrul lui $ABEF$; c) perimetrul patrulaterului $FECD$.`,
      solution: lines(
        `a) ${square}`,
        `b) $P_{ABEF} = 4 \\cdot AB = 4 \\cdot ${a} = ${4 * a}$ cm.`,
        `c) $FECD$ este dreptunghi, cu $FE = CD = ${a}$ cm și $EC = BC - BE = ${b} - ${a} = ${k}$ cm, deci $P_{FECD} = 2 \\cdot (${a} + ${k}) = ${2 * (a + k)}$ cm.`,
      ),
      verify: () => close(dist(p.A, p.E) ** 2, 2 * a * a) && close(dist(p.F, p.E), a) && close(dist(p.A, p.F), a) && close(2 * (dist(p.F, p.E) + dist(p.E, p.C)), 2 * (a + k)),
      fig: draw(p, { s: 'A-B-C-D-A A-E-F' }),
    }
  }
  const P = 2 * (a + b)
  return {
    text: `${intro} Dacă perimetrul dreptunghiului $ABCD$ este de ${P} cm și $EC = ${k}$ cm, aflați lungimile laturilor dreptunghiului și perimetrul patrulaterului $ABEF$.`,
    solution: lines(
      square,
      `$BC = BE + EC = AB + ${k}$, deci $P_{ABCD} = 2 \\cdot (AB + AB + ${k}) = 4 \\cdot AB + ${2 * k} = ${P}$, de unde $4 \\cdot AB = ${P - 2 * k}$ și $AB = ${a}$ cm.`,
      `$AB = CD = ${a}$ cm, $BC = AD = ${a} + ${k} = ${b}$ cm, iar $P_{ABEF} = 4 \\cdot ${a} = ${4 * a}$ cm.`,
    ),
    verify: () => close(dist(p.E, p.C), k) && close(2 * (dist(p.A, p.B) + dist(p.B, p.C)), P) && close(angleAt(p, 'BAE'), 45),
    fig: draw(p, { s: 'A-B-C-D-A A-E-F' }),
  }
}

/** p. 62, ex. 5: AE = AD on the diagonal AC (as in the book, with the side from the perimeter) */
export function diagonalPoint(rng: Rng): Made {
  const a = int(rng, 2, 40)
  const { r, rename } = turn(rng)
  const base = square(10)
  base.E = [10 / Math.SQRT2, 10 / Math.SQRT2]
  const p = rename(base)
  return {
    text: `Pătratul $ABCD$ are perimetrul de ${4 * a} cm. Pe diagonala $${r('AC')}$ se ia punctul $E$ astfel încât $${r('AE')} = ${r('AD')}$. Aflați: a) lungimea segmentului $${r('AE')}$; b) măsurile unghiurilor triunghiului $${r('ADE')}$; c) natura triunghiului $${r('BED')}$ și măsurile unghiurilor lui.`,
    solution: lines(
      `a) $${r('AE')} = ${r('AD')} = ${4 * a} : 4 = ${a}$ cm.`,
      `b) Diagonala $${r('AC')}$ este bisectoarea unghiului drept $${r('A')}$: $${ang(r('DAE'))} = 45^\\circ$. Triunghiul $${r('ADE')}$ este isoscel, deci $${ang(r('ADE'))} = ${ang(r('AED'))} = \\frac{180^\\circ - 45^\\circ}{2} = ${deg(67.5)}$.`,
      `c) Triunghiurile $${r('ADE')}$ și $${r('ABE')}$ sunt congruente (LUL: $${r('AD')} = ${r('AB')}$, $${ang(r('DAE'))} = ${ang(r('BAE'))} = 45^\\circ$, $${r('AE')}$ latură comună), deci $${r('DE')} = ${r('BE')}$: triunghiul $${r('BED')}$ este isoscel. $${ang(r('AEB'))} = ${ang(r('AED'))} = ${deg(67.5)}$, deci $${ang(r('DEB'))} = 2 \\cdot ${deg(67.5)} = 135^\\circ$ și $${ang(r('EDB'))} = ${ang(r('EBD'))} = \\frac{180^\\circ - 135^\\circ}{2} = ${deg(22.5)}$.`,
    ),
    verify: () => close(angleAt(p, r('ADE')), 67.5) && close(angleAt(p, r('AED')), 67.5) && close(angleAt(p, r('DEB')), 135) && close(angleAt(p, r('EDB')), 22.5) && close(dist(p[r('B')], p.E), dist(p[r('D')], p.E)),
    fig: draw(p, { s: `A-B-C-D-A ${r('A')}-${r('C')} ${r('D')}-E-${r('B')} ${r('B')}-${r('D')}` }),
  }
}

/** p. 62, ex. 14: the equilateral triangle BEC outside the square (as in the book), with the side given */
export function equilateralOutside(rng: Rng): Made {
  const a = int(rng, 2, 30)
  const { r, rename } = turn(rng)
  const base = square(10)
  base.E = [10 + 5 * Math.sqrt(3), 5]
  const p = rename(base)
  const pent = r('ABECD')
  return {
    text: `În exteriorul pătratului $ABCD$ cu latura de ${a} cm se construiește triunghiul echilateral $${r('BEC')}$. Aflați: a) măsurile unghiurilor triunghiului $${r('ADE')}$; b) măsurile unghiurilor triunghiului $${r('BDE')}$; c) perimetrul pentagonului $${pent}$.`,
    solution: lines(
      `a) $${ang(r('ABE'))} = ${ang(r('ABC'))} + ${ang(r('CBE'))} = 90^\\circ + 60^\\circ = 150^\\circ$ și $${r('AB')} = ${r('BC')} = ${r('BE')}$, deci triunghiul $${r('ABE')}$ este isoscel: $${ang(r('BAE'))} = ${ang(r('BEA'))} = \\frac{180^\\circ - 150^\\circ}{2} = 15^\\circ$. Atunci $${ang(r('EAD'))} = 90^\\circ - 15^\\circ = 75^\\circ$. La fel, triunghiul $${r('DCE')}$ este isoscel cu $${ang(r('DCE'))} = 150^\\circ$, deci $${ang(r('CDE'))} = 15^\\circ$ și $${ang(r('EDA'))} = 90^\\circ - 15^\\circ = 75^\\circ$. $${ang(r('AED'))} = 180^\\circ - 75^\\circ - 75^\\circ = 30^\\circ$.`,
      `b) $${ang(r('DBE'))} = ${ang(r('DBC'))} + ${ang(r('CBE'))} = 45^\\circ + 60^\\circ = 105^\\circ$ (diagonala $${r('BD')}$ este bisectoarea unghiului $${r('B')}$). $${ang(r('BED'))} = ${ang(r('BEA'))} + ${ang(r('AED'))} = 15^\\circ + 30^\\circ = 45^\\circ$, iar $${ang(r('BDE'))} = 180^\\circ - 105^\\circ - 45^\\circ = 30^\\circ$.`,
      `c) Toate laturile pentagonului sunt congruente cu latura pătratului: $P_{${pent}} = 5 \\cdot ${a} = ${5 * a}$ cm.`,
    ),
    verify: () => [['EAD', 75], ['EDA', 75], ['AED', 30], ['DBE', 105], ['BED', 45], ['BDE', 30]].every(([n, v]) => close(angleAt(p, r(n as string)), v as number)) && close(dist(p[r('B')], p.E), 10),
    fig: draw(p, { s: `A-B-C-D-A ${r('B')}-E-${r('C')} ${r('A')}-E-${r('D')} ${r('B')}-${r('D')}` }),
  }
}

/** after p. 62, ex. 14: the equilateral triangle BEC inside the square */
export function equilateralInside(rng: Rng): Made {
  const a = int(rng, 2, 30)
  const { r, rename } = turn(rng)
  const base = square(10)
  base.E = [10 - 5 * Math.sqrt(3), 5]
  const p = rename(base)
  return {
    text: `În interiorul pătratului $ABCD$ cu latura de ${a} cm se construiește triunghiul echilateral $${r('BEC')}$. Aflați: a) perimetrul triunghiului $${r('BEC')}$; b) măsurile unghiurilor triunghiului $${r('AED')}$; c) măsurile unghiurilor triunghiului $${r('BED')}$.`,
    solution: lines(
      `a) $${r('BE')} = ${r('EC')} = ${r('BC')} = ${a}$ cm, deci $P_{\\triangle ${r('BEC')}} = 3 \\cdot ${a} = ${3 * a}$ cm.`,
      `b) $${ang(r('ABE'))} = ${ang(r('ABC'))} - ${ang(r('EBC'))} = 90^\\circ - 60^\\circ = 30^\\circ$ și $${r('AB')} = ${r('BC')} = ${r('BE')}$, deci triunghiul $${r('ABE')}$ este isoscel: $${ang(r('BAE'))} = ${ang(r('BEA'))} = \\frac{180^\\circ - 30^\\circ}{2} = 75^\\circ$ și $${ang(r('EAD'))} = 90^\\circ - 75^\\circ = 15^\\circ$. La fel, triunghiul $${r('DCE')}$ este isoscel cu $${ang(r('DCE'))} = 30^\\circ$, deci $${ang(r('CDE'))} = ${ang(r('CED'))} = 75^\\circ$ și $${ang(r('EDA'))} = 15^\\circ$. $${ang(r('AED'))} = 180^\\circ - 15^\\circ - 15^\\circ = 150^\\circ$.`,
      `c) $${ang(r('EBD'))} =${ang(r('ABD'))} - ${ang(r('ABE'))} = 45^\\circ - 30^\\circ = 15^\\circ$ (diagonala $${r('BD')}$ este bisectoarea unghiului $${r('B')}$). $${ang(r('BED'))} = ${ang(r('BEC'))} + ${ang(r('CED'))} = 60^\\circ + 75^\\circ = 135^\\circ$, iar $${ang(r('BDE'))} = 180^\\circ - 15^\\circ - 135^\\circ = 30^\\circ$.`,
    ),
    verify: () => [['EAD', 15], ['EDA', 15], ['AED', 150], ['EBD', 15], ['BED', 135], ['BDE', 30]].every(([n, v]) => close(angleAt(p, r(n as string)), v as number)),
    fig: draw(p, { s: `A-B-C-D-A ${r('B')}-E-${r('C')} ${r('A')}-E-${r('D')} ${r('B')}-${r('D')}` }),
  }
}

/** p. 62, ex. 13, with numbers: the midpoints of the sides of a right triangle, AMPN a rectangle or a square */
export function midpointsSquare(rng: Rng): Made {
  const m = int(rng, 2, 20), v = pick(rng, ['eq', 'per', 'ne'] as const)
  let n = v === 'ne' ? int(rng, 2, 20) : m
  while (v === 'ne' && n === m) n = int(rng, 2, 20)
  const p: Pts = { A: [0, 0], B: [2 * m, 0], C: [0, 2 * n] }
  p.M = mid(p.A, p.B); p.N = mid(p.A, p.C); p.P = mid(p.B, p.C)
  const intro = `În triunghiul $ABC$ cu $${ang('A')} = 90^\\circ$ se consideră mijloacele $M$, $N$, $P$ ale laturilor $AB$, $AC$, $BC$.`
  const rectSteps = `$MP$ este linie mijlocie în triunghiul $ABC$: $MP \\parallel AC$ și $MP = AC : 2$; la fel, $PN \\parallel AB$ și $PN = AB : 2$. Deci $AMPN$ este paralelogram, iar $${ang('A')} = 90^\\circ$: $AMPN$ este dreptunghi, cu $AM = AB : 2$ și $AN = AC : 2$.`
  const fig = draw(p, { s: 'A-B-C-A M-P-N', ra: ['BAC'] })
  if (v === 'eq') {
    return {
      text: `${intro} Dacă $AB = AC = ${2 * m}$ cm, aflați natura și perimetrul patrulaterului $AMPN$.`,
      solution: lines(rectSteps, `$AM = AN = ${2 * m} : 2 = ${m}$ cm: dreptunghiul $AMPN$ are două laturi consecutive congruente, deci este pătrat. $P_{AMPN} = 4 \\cdot ${m} = ${4 * m}$ cm.`),
      verify: () => close(dist(p.A, p.M), m) && close(dist(p.M, p.P), m) && close(dist(p.P, p.N), m) && close(angleAt(p, 'MPN'), 90),
      fig,
    }
  }
  if (v === 'per') {
    return {
      text: `${intro} Triunghiul $ABC$ este isoscel, iar perimetrul patrulaterului $AMPN$ este de ${4 * m} cm. Aflați natura patrulaterului $AMPN$ și lungimile catetelor $AB$ și $AC$.`,
      solution: lines(rectSteps, `$AB = AC$, deci $AM = AN$: dreptunghiul $AMPN$ are două laturi consecutive congruente, deci este pătrat. $AM = ${4 * m} : 4 = ${m}$ cm, deci $AB = AC = 2 \\cdot ${m} = ${2 * m}$ cm.`),
      verify: () => close(4 * dist(p.A, p.M), 4 * m) && close(dist(p.A, p.B), 2 * m) && close(dist(p.A, p.C), 2 * m),
      fig,
    }
  }
  return {
    text: `${intro} Dacă $AB = ${2 * m}$ cm și $AC = ${2 * n}$ cm, aflați: a) natura și perimetrul patrulaterului $AMPN$; b) ce lungime ar trebui să aibă cateta $AC$, cu $AB$ neschimbat, pentru ca $AMPN$ să fie pătrat.`,
    solution: lines(
      `a) ${rectSteps} $AM = ${m}$ cm, $AN = ${n}$ cm, deci $AMPN$ este dreptunghi (nu pătrat) și $P_{AMPN} = 2 \\cdot (${m} + ${n}) = ${2 * (m + n)}$ cm.`,
      `b) Dreptunghiul $AMPN$ este pătrat când $AM = AN$, adică $AB = AC$: $AC = ${2 * m}$ cm.`,
    ),
    verify: () => close(2 * (dist(p.A, p.M) + dist(p.A, p.N)), 2 * (m + n)) && close(dist(p.M, p.P), n) && m !== n,
    fig,
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 62, ex. 15, with numbers: the bisectors of a rectangle make a square whose diagonal is AB − BC */
export function bisectorsOfRectangle(rng: Rng): Made {
  const W = int(rng, 4, 30), k = int(rng, 1, W - 1), Lg = W + k, v = pick(rng, ['sides', 'P'] as const)
  const p: Pts = { A: [0, 0], B: [Lg, 0], C: [Lg, W], D: [0, W], M: [Lg / 2, Lg / 2], N: [Lg - W / 2, W / 2], P: [Lg / 2, W - Lg / 2], Q: [W / 2, W / 2] }
  const P = 2 * (Lg + W)
  const intro = `În dreptunghiul $ABCD$ cu $AB > BC$, bisectoarele unghiurilor $A$ și $B$ se intersectează în $M$, ale unghiurilor $B$ și $C$ în $N$, ale unghiurilor $C$ și $D$ în $P$, iar ale unghiurilor $D$ și $A$ în $Q$.`
  const data = v === 'sides' ? `Dacă $AB = ${Lg}$ cm și $BC = ${W}$ cm, aflați natura patrulaterului $MNPQ$ și lungimile diagonalelor lui.` : `Dacă perimetrul dreptunghiului este de ${P} cm și $NQ = ${k}$ cm, aflați lungimile laturilor dreptunghiului și lungimea segmentului $MP$.`
  return {
    text: `${intro} ${data}`,
    solution: lines(
      `Bisectoarele fac cu laturile unghiuri de $45^\\circ$: triunghiurile $AMB$, $BNC$, $CPD$ și $DQA$ sunt dreptunghice isoscele, cu unghiurile drepte în $M$, $N$, $P$, $Q$. Unghiurile patrulaterului $MNPQ$ sunt aceste unghiuri sau opusele lor la vârf, deci $MNPQ$ este dreptunghi.`,
      `Triunghiurile $DQA$ și $BNC$ sunt congruente (ULU: $AD = BC$ și unghiurile de $45^\\circ$), deci $AQ = BN$. Cum $AM = BM$, rezultă $MQ = AM - AQ = BM - BN = MN$: dreptunghiul $MNPQ$ are două laturi consecutive congruente, deci este pătrat.`,
      `Fie $X$ și $Y$ mijloacele laturilor $AD$ și $BC$; $XY \\parallel AB$, $XY \\perp AD$ și $XY = AB$. În triunghiul dreptunghic isoscel $AQD$, mediana $QX$ este și înălțime, deci $Q \\in XY$ și $QX = AD : 2$ (mediana din unghiul drept este jumătate din ipotenuză). La fel, $N \\in XY$ și $NY = BC : 2$. Atunci $NQ = XY - QX - NY = AB - BC$.`,
      v === 'sides'
        ? `$NQ = ${Lg} - ${W} = ${k}$ cm, iar diagonalele pătratului sunt congruente: $MP = NQ = ${k}$ cm.`
        : `$AB - BC = ${k}$ și $AB + BC = ${P} : 2 = ${P / 2}$, deci $AB = (${P / 2} + ${k}) : 2 = ${Lg}$ cm și $BC = ${P / 2} - ${Lg} = ${W}$ cm. Diagonalele pătratului sunt congruente: $MP = NQ = ${k}$ cm.`,
    ),
    verify: () => {
      const sq = ['MN', 'NP', 'PQ', 'QM'].map((s) => dist(p[s[0]], p[s[1]]))
      return sq.every((s) => close(s, sq[0])) && close(angleAt(p, 'QMN'), 90) && close(dist(p.M, p.P), k) && close(dist(p.N, p.Q), k)
        && close(angleAt(p, 'MAB'), 45) && close(angleAt(p, 'NCB'), 45) && close(angleAt(p, 'PDC'), 45) && close(angleAt(p, 'QAD'), 45) && Lg < 2 * W
    },
    fig: draw(p, { s: 'A-B-C-D-A A-M-B C-P-D', d: 'M-P N-Q' }),
  }
}

/** after p. 62, ex. 14: the isosceles triangle BEC with BE = BC outside the square; ∡AEC is always 45° */
export function isoscelesOnSide(rng: Rng): Made {
  let x = 2 * int(rng, 10, 40)
  while (x === 60) x = 2 * int(rng, 10, 40)
  const y = (180 - x) / 2, z = (90 - x) / 2
  const { r, rename } = turn(rng)
  const base = square(10)
  base.E = [10 + 10 * Math.sin(rad(x)), 10 * Math.cos(rad(x))]
  const p = rename(base)
  return {
    text: `În exteriorul pătratului $ABCD$ se construiește triunghiul isoscel $${r('BEC')}$ cu $${r('BE')} = ${r('BC')}$ și $${ang(r('CBE'))} = ${deg(x)}$. Aflați: a) $${ang(r('BEC'))}$; b) măsurile unghiurilor triunghiului $${r('ABE')}$; c) $${ang(r('AEC'))}$; d) $${ang(r('DCE'))}$.`,
    solution: lines(
      `a) Triunghiul $${r('BEC')}$ este isoscel cu baza $${r('CE')}$: $${ang(r('BEC'))} = ${ang(r('BCE'))} = \\frac{180^\\circ - ${deg(x)}}{2} = ${deg(y)}$.`,
      `b) $${ang(r('ABE'))} = ${ang(r('ABC'))} + ${ang(r('CBE'))} = 90^\\circ + ${deg(x)} = ${deg(90 + x)}$, iar $${r('AB')} = ${r('BC')} = ${r('BE')}$, deci triunghiul $${r('ABE')}$ este isoscel: $${ang(r('BAE'))} = ${ang(r('BEA'))} = \\frac{180^\\circ - ${deg(90 + x)}}{2} = ${deg(z)}$.`,
      `c) $${ang(r('AEC'))} = ${ang(r('BEC'))} - ${ang(r('BEA'))} = ${deg(y)} - ${deg(z)} = 45^\\circ$.`,
      `d) $${ang(r('DCE'))} = ${ang(r('DCB'))} + ${ang(r('BCE'))} = 90^\\circ + ${deg(y)} = ${deg(90 + y)}$.`,
    ),
    verify: () => close(angleAt(p, r('BEC')), y) && close(angleAt(p, r('BAE')), z) && close(angleAt(p, r('BEA')), z) && close(angleAt(p, r('AEC')), 45) && close(angleAt(p, r('DCE')), 90 + y) && close(dist(p[r('B')], p.E), 10),
    fig: draw(p, { s: `A-B-C-D-A ${r('B')}-E-${r('C')} ${r('A')}-E` }),
  }
}

/** after p. 62, ex. 5: E on the diagonal AC with any angle ∡ADE; the triangle BED */
export function diagonalAngle(rng: Rng): Made {
  let x = int(rng, 10, 80)
  while (x === 45) x = int(rng, 10, 80)
  const { r, rename } = turn(rng)
  const t = (10 * Math.tan(rad(x))) / (1 + Math.tan(rad(x)))
  const base = square(10)
  base.E = [t, t]
  const p = rename(base)
  const aed = 135 - x
  const far = x > 45
  const deb = far ? 270 - 2 * x : 90 + 2 * x, edb = far ? x - 45 : 45 - x
  const cong = `Triunghiurile $${r('ADE')}$ și $${r('ABE')}$ sunt congruente (LUL: $${r('AD')} = ${r('AB')}$, $${ang(r('DAE'))} = ${ang(r('BAE'))} = 45^\\circ$, $${r('AE')}$ latură comună), deci $${r('DE')} = ${r('BE')}$ și triunghiul $${r('BED')}$ este isoscel; în plus $${ang(r('AEB'))} = ${ang(r('AED'))} = ${deg(aed)}$.`
  return {
    text: `În pătratul $ABCD$ se ia punctul $E$ pe diagonala $${r('AC')}$ astfel încât $${ang(r('ADE'))} = ${deg(x)}$. Aflați: a) $${ang(r('AED'))}$; b) natura triunghiului $${r('BED')}$; c) măsurile unghiurilor triunghiului $${r('BED')}$.`,
    solution: lines(
      `a) Diagonala $${r('AC')}$ este bisectoarea unghiului drept $${r('A')}$: $${ang(r('DAE'))} = 45^\\circ$, deci $${ang(r('AED'))} = 180^\\circ - 45^\\circ - ${deg(x)} = ${deg(aed)}$.`,
      `b) ${cong}`,
      far
        ? `c) $${ang(r('DEB'))} = ${ang(r('AED'))} + ${ang(r('AEB'))} = 2 \\cdot ${deg(aed)} = ${deg(deb)}$ și $${ang(r('EDB'))} = ${ang(r('EBD'))} = \\frac{180^\\circ - ${deg(deb)}}{2} = ${deg(edb)}$.`
        : `c) $${ang(r('DEC'))} = 180^\\circ - ${ang(r('AED'))} = 180^\\circ - ${deg(aed)} = ${deg(45 + x)}$ (unghiuri adiacente suplementare) și la fel $${ang(r('BEC'))} = ${deg(45 + x)}$, deci $${ang(r('DEB'))} = 2 \\cdot ${deg(45 + x)} = ${deg(deb)}$ și $${ang(r('EDB'))} = ${ang(r('EBD'))} = \\frac{180^\\circ - ${deg(deb)}}{2} = ${deg(edb)}$.`,
    ),
    verify: () => close(angleAt(p, r('ADE')), x) && close(angleAt(p, r('AED')), aed) && close(angleAt(p, r('DEB')), deb) && close(angleAt(p, r('EDB')), edb) && close(angleAt(p, r('EBD')), edb),
    fig: draw(p, { s: `A-B-C-D-A ${r('A')}-${r('C')} ${r('D')}-E-${r('B')} ${r('B')}-${r('D')}` }),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-square', label: 'Pătratul: laturi, diagonale, unghiuri', topic: 'Geometrie',
    forms: {
      1: [squareBasics, rhombusSquare, triangleOutside],
      2: [bisectorSquare, diagonalPoint, equilateralOutside, equilateralInside, midpointsSquare],
      3: [bisectorsOfRectangle, isoscelesOnSide, diagonalAngle],
    },
  },
]
