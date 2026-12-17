// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), geometry of part I, unit 3 "Perpendicularitate",
// photographed by the user on 28 November 2026 (`clasa6\Mate2000+ Consolidare (Paralela 45)\Partea I\Geometrie\3 Perpendicularitate`):
// lessons 3.1 "Drepte perpendiculare, oblice" (pp. 171–172), 3.3 "Distanța de la un punct la o dreaptă" (pp. 174–176),
// 3.4 "Mediatoarea unui segment, simetria față de o dreaptă" (pp. 178–180), Testele 1–3 (pp. 181–184) and the
// self-assessment test (pp. 185–186). No stars: the levels go by content. Every form joins `vi-lines-circle`
// (generators.ts, through PUISOR). Pages 168–170 and 177 were not photographed (theory).
// Skipped: constructions with the set square, measuring, filling in definitions, naming perpendiculars in drawn
// polygons and solids (3.2), the axes of symmetry of figures and letters, the proofs (3.1/19–20; Testul 2, IV.1;
// autoevaluare, V) and Testul 3, III (it needs the sum of the angles of a triangle, taught later).
import type { Made } from './generators'
import { onCircle, plane, type Fig, type Pt } from '../models/figure'
import { int, pick, shuffle, type Rng } from './tex'
import type { GradeKind } from './grade6book1'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const show = (tex: string) => `$$${tex}$$`
const deg = (n: number) => `${Number.isInteger(n) ? n : `${Math.floor(n)}{,}5`}^\\circ`
const ang = (s: string) => `\\angle ${s}`
const perp = (u: string, v: string) => `${u} \\perp ${v}`
/** A length given in tenths of a centimetre: 15 → 1,5. */
const cm = (t: number) => (t % 10 ? `${Math.floor(t / 10)}{,}${t % 10}` : `${t / 10}`)
const tenths = (rng: Rng, lo: number, hi: number) => (rng() < 0.5 ? int(rng, lo, hi) * 10 : int(rng, lo * 10, hi * 10))

/** Rays from O at the given directions (degrees, counterclockwise from east), as in grade6book5. */
function raysFig(dirs: Record<string, number>, o: { arcs?: string[]; right?: string[]; text?: [number, number, string][] } = {}): Fig {
  const base = Object.values(dirs).every((d) => d >= 0 && d <= 180)
  const w = 280, h = base ? 160 : 240
  const O: Pt = [140, base ? 135 : 120]
  const R = base ? 115 : 105
  const p: Record<string, Pt> = { O }
  for (const [n, d] of Object.entries(dirs)) p[n] = onCircle(O, R, d)
  // the letter O goes in the widest gap between the rays that holds no angle mark, so that no line crosses it
  const ds = [...new Set(Object.values(dirs).map((d) => ((d % 360) + 360) % 360))].sort((a, b) => a - b)
  const marked = [...(o.arcs ?? []), ...(o.right ?? [])].map((s) => [dirs[s[0]], dirs[s[2]]].map((d) => ((d % 360) + 360) % 360))
  const gaps = ds.map((d, i) => [d, i + 1 < ds.length ? ds[i + 1] : ds[0] + 360]).sort((u, v) => (v[1] - v[0]) - (u[1] - u[0]))
  const inside = (m: number, [a, b]: number[]) => (m >= a && m <= b) || (m + 360 >= a && m + 360 <= b)
  const free = gaps.find(([a, b]) => b - a >= 35 && !marked.some(([u, v]) => {
    const lo = Math.min(u, v), hi = Math.max(u, v), mid = hi - lo <= 180 ? (lo + hi) / 2 : (hi + lo + 360) / 2
    return inside(mid % 360, [a, b])
  })) ?? gaps[0]
  const [lx, ly] = onCircle(O, Math.min(40, Math.max(17, 11 / Math.sin((Math.min(free[1] - free[0], 180) * Math.PI) / 360))), (free[0] + free[1]) / 2)
  // the measures written inside the angles (between two directions), farther out in the narrow ones
  const t: NonNullable<Fig['t']> = (o.text ?? []).map(([u, v, s]) => {
    const [x, y] = onCircle(O, Math.abs(u - v) < 30 ? 82 : 62, (u + v) / 2)
    return { at: [x, y + 4] as Pt, s, size: 11 }
  })
  t.push({ at: [lx, ly + 5], s: 'O', italic: true, size: 14 })
  return { w, h, p, s: Object.keys(dirs).map((n) => `O-${n}`).join(' '), dot: Object.keys(dirs).join(' '), ang: o.arcs, ra: o.right, t, l: { O: '' } }
}

// ================= 3.1 Drepte perpendiculare, oblice =================

/** C, O, D collinear, OA ⊥ OB on one side (p. 171, ex. 6, fig. 11). */
export function perpSum(rng: Rng): Made {
  const a = int(rng, 15, 75)
  return {
    text: `Punctele $C$, $O$, $D$ sunt coliniare, în această ordine, iar punctele $A$ și $B$ sunt de aceeași parte a dreptei $CD$, astfel încât $${perp('OA', 'OB')}$ și $${ang('AOC')} = ${deg(a)}$. Calculați măsurile unghiurilor $BOD$ și $AOD$ și suma măsurilor unghiurilor $AOC$ și $BOD$.`,
    solution: lines(
      `Unghiul $COD$ este alungit, iar $${ang('AOB')} = 90^\\circ$:`,
      show(`${ang('BOD')} = 180^\\circ - ${ang('AOC')} - ${ang('AOB')} = 180^\\circ - ${deg(a)} - 90^\\circ = ${deg(90 - a)}`),
      `$${ang('AOD')} = 180^\\circ - ${deg(a)} = ${deg(180 - a)}$ (adiacente suplementare), iar $${ang('AOC')} + ${ang('BOD')} = ${deg(a)} + ${deg(90 - a)} = 90^\\circ$.`,
    ),
    fig: raysFig({ C: 180, D: 0, A: 180 - a, B: 90 - a }, { right: ['AOB'], arcs: ['AOC'] }),
    verify: () => a + 90 + (90 - a) === 180,
  }
}

/** OA ⊥ OC and OB ⊥ OD (p. 171, ex. 8, fig. 12). */
export function perpCross(rng: Rng): Made {
  const a = int(rng, 10, 80)
  return {
    text: `Se știe că $${perp('OA', 'OC')}$ și $${perp('OB', 'OD')}$, semidreapta $OB$ este în interiorul unghiului $AOD$, $OA$ este în interiorul unghiului $BOC$, iar $${ang('AOB')} = ${deg(a)}$. a) Calculați măsura unghiului $COD$ și suma $${ang('AOB')} + ${ang('COD')}$. b) Calculați măsurile unghiurilor $AOD$ și $BOC$. Ce observați?`,
    solution: lines(
      `Semidreapta $OB$ e în interiorul unghiului $AOD$, iar $OA$ în interiorul unghiului $BOC$: $${ang('AOD')} = ${ang('AOB')} + ${ang('BOD')} = ${deg(a)} + 90^\\circ = ${deg(a + 90)}$.`,
      `a) Unghiurile $AOD$, $DOC$ și $COA$ sunt în jurul punctului $O$: $${ang('COD')} = 360^\\circ - ${deg(a + 90)} - 90^\\circ = ${deg(180 - a)}$, deci $${ang('AOB')} + ${ang('COD')} = ${deg(a)} + ${deg(180 - a)} = 180^\\circ$.`,
      `b) $${ang('AOD')} = ${deg(a + 90)}$ și $${ang('BOC')} = ${ang('BOA')} + ${ang('AOC')} = ${deg(a)} + 90^\\circ = ${deg(a + 90)}$: unghiurile $AOD$ și $BOC$ sunt congruente.`,
    ),
    fig: raysFig({ A: 90 + a / 2, B: 90 - a / 2, C: 180 + a / 2, D: -a / 2 }, { right: ['AOC', 'BOD'] }),
    verify: () => a + 90 + 90 + (180 - a) === 360,
  }
}

/** OP ⊥ OM: the two positions of P (p. 172, ex. 15). */
export function perpAngleTwo(rng: Rng): Made {
  let m: number
  do m = int(rng, 12, 168); while (m === 90)
  const near = Math.abs(90 - m), far = m < 90 ? 90 + m : 270 - m
  return {
    text: `Fie $${ang('MON')}$ un unghi cu măsura de $${deg(m)}$. Se consideră un punct $P$, astfel încât dreptele $OP$ și $OM$ să fie perpendiculare. Calculați măsura unghiului $PON$ (studiați ambele poziții ale punctului $P$).`,
    solution: lines(
      `$${ang('MOP')} = 90^\\circ$.`,
      `Dacă $P$ și $N$ sunt de aceeași parte a dreptei $OM$: $${ang('PON')} = ${m < 90 ? `90^\\circ - ${deg(m)}` : `${deg(m)} - 90^\\circ`} = ${deg(near)}$.`,
      `Dacă $P$ și $N$ sunt de o parte și de alta a dreptei $OM$: ${m < 90 ? `$${ang('PON')} = 90^\\circ + ${deg(m)} = ${deg(far)}$` : `$90^\\circ + ${deg(m)} = ${deg(90 + m)} > 180^\\circ$, deci $${ang('PON')} = 360^\\circ - ${deg(90 + m)} = ${deg(far)}$`}.`,
    ),
    verify: () => near + 90 === m || m + near === 90 || near === m - 90,
  }
}

/** MO ⊥ OB inside the obtuse angle AOB (p. 172, ex. 16). */
export function perpObtuse(rng: Rng): Made {
  const a = int(rng, 95, 175)
  return {
    text: `Fie $${ang('AOB')}$ un unghi cu măsura de $${deg(a)}$. Se construiește semidreapta $OM$, astfel încât $${perp('MO', 'OB')}$ și $M \\in \\operatorname{Int}(${ang('AOB')})$. Calculați măsurile unghiurilor $MOA$ și $MOB$.`,
    solution: lines(
      `$${ang('MOB')} = 90^\\circ$, iar $OM$ este în interiorul unghiului $AOB$:`,
      show(`${ang('MOA')} = ${ang('AOB')} - ${ang('MOB')} = ${deg(a)} - 90^\\circ = ${deg(a - 90)}`),
    ),
    fig: raysFig({ B: 0, A: a, M: 90 }, { right: ['BOM'] }),
    verify: () => a - 90 > 0 && a - 90 < 90,
  }
}

/** OM ⊥ OA and ON ⊥ OB inside the obtuse angle AOB (p. 172, ex. 17). */
export function perpObtuseTwo(rng: Rng): Made {
  const a = int(rng, 95, 175)
  return {
    text: `Se consideră un unghi obtuz $AOB$ cu măsura de $${deg(a)}$. Se construiesc semidreptele $OM$ și $ON$, astfel încât $${perp('OM', 'OA')}$, $${perp('ON', 'OB')}$ și $M, N \\in \\operatorname{Int}(${ang('AOB')})$. Calculați măsurile unghiurilor $MOB$, $NOA$ și $MON$.`,
    solution: lines(
      `$${ang('MOB')} = ${ang('AOB')} - ${ang('AOM')} = ${deg(a)} - 90^\\circ = ${deg(a - 90)}$ și, la fel, $${ang('NOA')} = ${deg(a - 90)}$.`,
      show(`${ang('MON')} = ${ang('AOM')} - ${ang('AON')} = 90^\\circ - ${deg(a - 90)} = ${deg(180 - a)}`),
      `(Sau: $${ang('MON')} = ${ang('AOB')} - ${ang('NOA')} - ${ang('MOB')} = ${deg(a)} - 2 \\cdot ${deg(a - 90)} = ${deg(180 - a)}$.)`,
    ),
    fig: raysFig({ A: 0, B: a, M: 90, N: a - 90 }, { right: ['AOM', 'NOB'] }),
    verify: () => a - 2 * (a - 90) === 180 - a,
  }
}

/** OM ⊥ OA and ON ⊥ OB for an acute angle AOB: MON is congruent or supplementary to AOB (p. 172, ex. 18). */
export function perpAcute(rng: Rng): Made {
  const a = int(rng, 20, 80)
  const same = rng() < 0.5
  return {
    text: `Se consideră un unghi ascuțit $AOB$ cu măsura de $${deg(a)}$ și se construiesc $${perp('OM', 'OA')}$ și $${perp('ON', 'OB')}$, astfel încât punctele $M$ și $B$ să fie ${same ? 'de aceeași parte' : 'de o parte și de alta'} a dreptei $OA$, iar punctele $N$ și $A$ de aceeași parte a dreptei $OB$. a) Calculați măsura unghiului $MON$. b) Sunt unghiurile $AOB$ și $MON$ congruente sau suplementare?`,
    solution: same
      ? lines(
        `a) $${ang('NOA')} = ${ang('NOB')} - ${ang('AOB')} = 90^\\circ - ${deg(a)} = ${deg(90 - a)}$, iar $OA$ este în interiorul unghiului $MON$:`,
        show(`${ang('MON')} = ${ang('MOA')} + ${ang('AON')} = 90^\\circ + ${deg(90 - a)} = ${deg(180 - a)}`),
        `b) $${ang('AOB')} + ${ang('MON')} = ${deg(a)} + ${deg(180 - a)} = 180^\\circ$, deci unghiurile sunt suplementare.`,
      )
      : lines(
        `a) $${ang('NOA')} = 90^\\circ - ${deg(a)} = ${deg(90 - a)}$, iar $N$ e în interiorul unghiului drept $MOA$:`,
        show(`${ang('MON')} = ${ang('MOA')} - ${ang('NOA')} = 90^\\circ - ${deg(90 - a)} = ${deg(a)}`),
        `b) Unghiurile $AOB$ și $MON$ sunt congruente (au aceeași măsură).`,
      ),
    fig: raysFig({ A: 0, B: a, M: same ? 90 : -90, N: a - 90 }, { right: [same ? 'AOM' : 'MOA', 'NOB'] }),
    verify: () => (same ? 90 + (90 - a) : 90 - (90 - a)) === (same ? 180 - a : a),
  }
}

/** The bisectors of two adjacent supplementary angles; two adjacent complementary angles (p. 171, ex. 11; p. 172, ex. 13). */
export function perpBisectorsAdj(rng: Rng): Made {
  if (rng() < 0.3) {
    const a = int(rng, 10, 80)
    return {
      text: `Unghiurile $AOB$ și $BOC$ sunt adiacente, $${ang('AOB')} = ${deg(a)}$ și $${ang('BOC')} = ${deg(90 - a)}$. Ce puteți spune despre dreptele $AO$ și $CO$? Justificați.`,
      solution: lines(
        `Unghiurile sunt adiacente, deci $${ang('AOC')} = ${ang('AOB')} + ${ang('BOC')} = ${deg(a)} + ${deg(90 - a)} = 90^\\circ$.`,
        `Așadar $${perp('AO', 'CO')}$ (unghiurile adiacente complementare au laturile necomune perpendiculare).`,
      ),
      fig: raysFig({ A: 0, B: a, C: 90 }, { right: ['AOC'] }),
      verify: () => a + 90 - a === 90,
    }
  }
  let a: number
  do a = int(rng, 10, 80) * 2; while (a === 90)
  return {
    text: `Unghiurile $AOB$ și $BOC$ sunt adiacente suplementare și $${ang('AOB')} = ${deg(a)}$. Notăm cu $OM$ bisectoarea unghiului $AOB$ și cu $ON$ bisectoarea unghiului $BOC$. a) Calculați măsurile unghiurilor $MOB$, $BON$ și $MON$. b) Ce puteți spune despre dreptele $OM$ și $ON$? c) Calculați măsura unghiului $AON$.`,
    solution: lines(
      `a) $${ang('BOC')} = 180^\\circ - ${deg(a)} = ${deg(180 - a)}$, $${ang('MOB')} = ${deg(a)} : 2 = ${deg(a / 2)}$, $${ang('BON')} = ${deg(180 - a)} : 2 = ${deg((180 - a) / 2)}$.`,
      show(`${ang('MON')} = ${ang('MOB')} + ${ang('BON')} = ${deg(a / 2)} + ${deg((180 - a) / 2)} = 90^\\circ`),
      `b) $${perp('OM', 'ON')}$: bisectoarele a două unghiuri adiacente suplementare sunt perpendiculare.`,
      `c) $${ang('AON')} = ${ang('AOB')} + ${ang('BON')} = ${deg(a)} + ${deg((180 - a) / 2)} = ${deg(90 + a / 2)}$.`,
    ),
    fig: raysFig({ A: 0, B: a, C: 180, M: a / 2, N: (a + 180) / 2 }, { right: ['MON'] }),
    verify: () => a / 2 + (180 - a) / 2 === 90,
  }
}

/** P and Q midpoints of AM and BM: the distance from P to the perpendicular in Q (p. 172, ex. 14). */
export function perpMidpoints(rng: Rng): Made {
  let L: number, m: number
  do { L = int(rng, 3, 12) * 2; m = int(rng, 1, 2 * L - 1) * 2 } while (m === L || m === 2 * L)
  const P = m / 2, Q = (L + m) / 2
  const fig = plane({ A: [0, 0], B: [L, 0], M: [m, 0], P: [P, 0], Q: [Q, 0], T: [Q, L * 0.45] }, 260, { s: `A-${m > L ? 'M' : 'B'} Q-T`, ra: ['BQT'], l: { T: '' } })
  return {
    text: `Fie un segment $AB$ cu lungimea de $${L}$ cm și $M$ un punct pe dreapta $AB$, astfel încât $AM = ${m}$ cm${m > L ? ' și $B$ este între $A$ și $M$' : ''}. Dacă $P$ este mijlocul segmentului $AM$, iar $Q$ este mijlocul segmentului $BM$, calculați lungimile segmentelor $AP$, $BQ$ și distanța de la punctul $P$ la dreapta perpendiculară pe $AB$ în punctul $Q$.`,
    solution: lines(
      `$AP = ${m} : 2 = ${P}$ cm. ${m < L ? `$M$ este pe segmentul $AB$, $BM = ${L} - ${m} = ${L - m}$ cm` : `$BM = ${m} - ${L} = ${m - L}$ cm`}, deci $BQ = ${Math.abs(L - m) / 2}$ cm.`,
      `Perpendiculara în $Q$ pe $AB$ are piciorul $Q$, iar $P$ e pe dreapta $AB$, deci distanța cerută este $PQ$. Măsurând de la $A$: $AQ = ${m < L ? `AM + MQ = ${m} + ${(L - m) / 2}` : `AB + BQ = ${L} + ${(m - L) / 2}`} = ${Q}$ cm, deci`,
      show(`PQ = AQ - AP = ${Q} - ${P} = ${Q - P}\\text{ cm}`),
      `(Distanța este mereu jumătate din $AB$.)`,
    ),
    fig,
    verify: () => Q - P === L / 2,
  }
}

// ================= 3.3 Distanța de la un punct la o dreaptă =================

/** A right triangle: the distances from the vertices to the legs (p. 175, ex. 3; autoevaluare, II.3). */
export function perpRightTriangle(rng: Rng): Made {
  const b = tenths(rng, 2, 9), c = tenths(rng, 2, 9)
  return {
    text: `În triunghiul $ABC$, $${ang('BAC')} = 90^\\circ$, $AB = ${cm(b)}$ cm, $AC = ${cm(c)}$ cm, iar $O$ este mijlocul segmentului $AB$. Aflați: a) distanța de la punctul $B$ la dreapta $AC$; b) distanța de la punctul $C$ la dreapta $AB$; c) distanța de la punctul $O$ la dreapta $AC$; d) distanța de la punctul $C$ la dreapta $OB$.`,
    solution: lines(
      `a) $${perp('BA', 'AC')}$, deci $A$ este piciorul perpendicularei din $B$ pe $AC$: $d(B, AC) = AB = ${cm(b)}$ cm.`,
      `b) $${perp('CA', 'AB')}$: $d(C, AB) = AC = ${cm(c)}$ cm.`,
      `c) $O \\in AB$ și $${perp('OA', 'AC')}$: $d(O, AC) = AO = ${cm(b)} : 2 = ${cm(b / 2)}$ cm.`,
      `d) Dreapta $OB$ este chiar dreapta $AB$, deci $d(C, OB) = AC = ${cm(c)}$ cm.`,
    ),
    fig: plane({ A: [0, 0], B: [b, 0], C: [0, c], O: [b / 2, 0] }, 200, { s: 'A-B-C-A', ra: ['BAC'], dot: 'O' }),
    verify: () => b > 0 && c > 0,
  }
}

/** Obliques from one point: the farther from the foot, the longer (p. 175, ex. 9; p. 176, ex. 10). */
export function oblicMatch(rng: Rng): Made {
  const SETS: [number, number[], number[]][] = [
    [12, [5, 9, 16, 35], [13, 15, 20, 37]], [24, [7, 10, 18, 32, 45], [25, 26, 30, 40, 51]], [40, [9, 30, 42, 75, 96], [41, 50, 58, 85, 104]],
    [15, [8, 20, 36], [17, 25, 39]], [20, [15, 21, 48], [25, 29, 52]], [16, [12, 30, 63], [20, 34, 65]], [30, [16, 40, 72], [34, 50, 78]],
  ]
  const [h, legs, hyps] = pick(rng, SETS)
  const idx = shuffle(rng, legs.map((_, i) => i)).slice(0, 3).sort((u, v) => u - v)
  const names = ['C', 'D', 'E']
  const told = shuffle(rng, idx.map((i) => hyps[i]))
  return {
    text: `Din punctul $A$, exterior dreptei $d$, se duce perpendiculara $AB$ pe $d$ ($B \\in d$), cu $AB = ${h}$ cm. Punctele $C$, $D$, $E$ ale dreptei $d$ sunt de aceeași parte a lui $B$, cu $BC = ${legs[idx[0]]}$ cm, $BD = ${legs[idx[1]]}$ cm și $BE = ${legs[idx[2]]}$ cm. Lungimile oblicelor $AC$, $AD$ și $AE$ sunt, într-o ordine oarecare, $${told.join('$ cm, $')}$ cm. a) Care este distanța de la punctul $A$ la dreapta $d$? b) Potriviți fiecărei oblice lungimea ei. c) Ordonați crescător unghiurile $ACB$, $ADB$, $AEB$.`,
    solution: lines(
      `a) $B$ este piciorul perpendicularei, deci $d(A, d) = AB = ${h}$ cm; orice oblică e mai lungă decât perpendiculara.`,
      `b) Cu cât o oblică este mai departe de piciorul perpendicularei, cu atât este mai lungă. Cum $BC < BD < BE$: $AC = ${hyps[idx[0]]}$ cm, $AD = ${hyps[idx[1]]}$ cm, $AE = ${hyps[idx[2]]}$ cm.`,
      `c) Cu cât oblica este mai departe de piciorul perpendicularei, cu atât unghiul ei cu dreapta $d$ este mai mic: $${ang('AEB')} < ${ang('ADB')} < ${ang('ACB')}$.`,
    ),
    fig: plane({ A: [0, h], B: [0, 0], ...Object.fromEntries(idx.map((i, n) => [names[n], [legs[i], 0] as Pt])) }, 260, { s: 'A-B A-C A-D A-E B-E', ra: ['ABC'] }),
    verify: () => idx.every((i) => legs[i] ** 2 + h * h === hyps[i] ** 2),
  }
}

// ================= 3.4 Mediatoarea, simetria =================

/** The perpendicular in the midpoint O of AB, D the reflection of C in O (p. 180, ex. 18). */
export function medSegment(rng: Rng): Made {
  const a = int(rng, 6, 16) * 5, c = int(rng, 5, 40)
  return {
    text: `Se construiește un segment $AB = ${cm(a)}$ cm și se notează cu $O$ mijlocul lui. Pe perpendiculara în $O$ pe $AB$ se ia un punct $C$, astfel încât $CO = ${cm(c)}$ cm, iar $D$ este simetricul punctului $C$ față de punctul $O$. a) Calculați lungimile segmentelor $AO$ și $CD$. b) Arătați că punctele $A$ și $B$ sunt simetrice față de dreapta $CD$. c) Aflați distanța de la punctul $A$ la dreapta $CD$.`,
    solution: lines(
      `a) $AO = ${cm(a)} : 2 = ${cm(a / 2)}$ cm. $O$ este mijlocul lui $CD$, deci $CD = 2 \\cdot ${cm(c)} = ${cm(2 * c)}$ cm.`,
      `b) Dreapta $CD$ trece prin mijlocul $O$ al segmentului $AB$ și este perpendiculară pe $AB$: este mediatoarea lui $AB$. Deci $A$ și $B$ sunt simetrice față de $CD$.`,
      `c) $${perp('AO', 'CD')}$, deci $d(A, CD) = AO = ${cm(a / 2)}$ cm.`,
    ),
    fig: plane({ A: [-a / 2, 0], B: [a / 2, 0], O: [0, 0], C: [0, c], D: [0, -c] }, 200, { s: 'A-B C-D', ra: ['BOC'] }),
    verify: () => (2 * c) / 2 === c,
  }
}

/** The reflection of a point: distances and the point on the axis (Testul 2, II.4). */
export function symDistance(rng: Rng): Made {
  const x = tenths(rng, 1, 6)
  const y = x + int(rng, 5, 40)
  return {
    text: `Punctul $A$ este situat la distanța de $${cm(x)}$ cm față de dreapta $d$, iar $A'$ este simetricul punctului $A$ față de dreapta $d$. Punctul $B$ al dreptei $d$ este astfel încât $AB = ${cm(y)}$ cm. Aflați: a) distanța de la punctul $A'$ la dreapta $d$; b) lungimea segmentului $AA'$; c) lungimea segmentului $A'B$.`,
    solution: lines(
      `Dreapta $d$ este mediatoarea segmentului $AA'$: îl taie în mijlocul $M$ și este perpendiculară pe el.`,
      `a) $d(A', d) = A'M = AM = ${cm(x)}$ cm.`,
      `b) $AA' = 2 \\cdot ${cm(x)} = ${cm(2 * x)}$ cm.`,
      `c) $B$ este pe mediatoarea lui $AA'$, deci e egal depărtat de capete: $A'B = AB = ${cm(y)}$ cm.`,
    ),
    fig: plane({ A: [0, x], M: [0, 0], P: [-1.2 * y, 0], Q: [1.2 * y, 0], B: [Math.sqrt(y * y - x * x), 0], "A'": [0, -x] }, 220, { s: "P-Q A-A' A-B-A'", ra: ['AMQ'], l: { P: '', Q: '' } }),
    verify: () => y > x,
  }
}

/** The right triangle PMN and the reflections of its vertices (p. 179, ex. 10). */
export function perpSymTriangle(rng: Rng): Made {
  const p = int(rng, 3, 12), n = int(rng, 2, 9)
  // the figure is drawn to scale: no leg more than 3 times the other, or the triangle is a sliver (asked 5 Dec 2026)
  if (Math.max(p, n) > 3 * Math.min(p, n)) return perpSymTriangle(rng)
  return {
    text: `În triunghiul $PMN$, $${ang('PMN')} = 90^\\circ$, $PM = ${p}$ cm și $MN = ${n}$ cm. Notăm cu $N'$ simetricul punctului $N$ față de dreapta $PM$, cu $P'$ simetricul punctului $P$ față de dreapta $MN$ și cu $M_1$ simetricul punctului $M$ față de punctul $N$. Calculați lungimile segmentelor $MN'$, $NN'$, $PP'$, $MM_1$ și $N'M_1$.`,
    solution: lines(
      `$${perp('NM', 'PM')}$, deci simetricul lui $N$ față de $PM$ este pe dreapta $MN$, de cealaltă parte a lui $M$: $MN' = MN = ${n}$ cm și $NN' = ${2 * n}$ cm.`,
      `La fel, $${perp('PM', 'MN')}$: $MP' = ${p}$ cm, $PP' = ${2 * p}$ cm.`,
      `$N$ este mijlocul lui $MM_1$: $MM_1 = ${2 * n}$ cm. Punctele $N'$, $M$, $N$, $M_1$ sunt coliniare, în această ordine: $N'M_1 = ${n} + ${2 * n} = ${3 * n}$ cm.`,
    ),
    // to scale, sized by the longer leg, so a tall triangle does not take half a page
    fig: plane({ P: [0, p], M: [0, 0], N: [n, 0] }, 20 + Math.round((160 * n) / Math.max(p, n)), { s: 'P-M-N-P', ra: ['PMN'] }),
    verify: () => 3 * n === n + 2 * n,
  }
}

/** a ⊥ b, reflections in both lines (p. 180, ex. 20). */
export function symPerpTwo(rng: Rng): Made {
  const p = tenths(rng, 1, 6), q = tenths(rng, 1, 6)
  const order = rng() < 0.5
  const [first, second, fp, sp] = order ? ['a', 'b', p, q] : ['b', 'a', q, p]
  const r = Math.max(p, q) * 1.6
  return {
    text: `Dreptele perpendiculare $a$ și $b$ se intersectează în punctul $O$, iar punctul $A$ este situat la distanța de $${cm(p)}$ cm de dreapta $a$ și la distanța de $${cm(q)}$ cm de dreapta $b$. Punctul $B$ este simetricul punctului $A$ față de dreapta $${first}$, iar punctul $C$ este simetricul punctului $B$ față de dreapta $${second}$. a) Calculați lungimile segmentelor $AB$ și $BC$. b) Aflați distanțele de la punctul $C$ la dreptele $a$ și $b$. c) Arătați că $C$ este simetricul punctului $A$ față de punctul $O$.`,
    solution: lines(
      `a) Dreapta $${first}$ este mediatoarea lui $AB$, deci $AB = 2 \\cdot ${cm(fp)} = ${cm(2 * fp)}$ cm, iar $B$ are aceeași distanță ca $A$ la dreapta $${second}$ (segmentul $AB$ e paralel cu $${second}$): $${cm(sp)}$ cm. Apoi $BC = 2 \\cdot ${cm(sp)} = ${cm(2 * sp)}$ cm.`,
      `b) $d(C, ${second}) = d(B, ${second}) = ${cm(sp)}$ cm și $d(C, ${first}) = d(B, ${first}) = d(A, ${first}) = ${cm(fp)}$ cm. Deci $d(C, a) = ${cm(p)}$ cm, $d(C, b) = ${cm(q)}$ cm.`,
      `c) $${first}$ este mediatoarea lui $AB$, deci $OA = OB$ și $${first}$ este bisectoarea unghiului $AOB$; $${second}$ este mediatoarea lui $BC$, deci $OB = OC$ și $${second}$ este bisectoarea unghiului $BOC$. Unghiul dintre $a$ și $b$ e drept, deci $${ang('AOC')} = 2 \\cdot 90^\\circ = 180^\\circ$: $A$, $O$, $C$ sunt coliniare și $OA = OC$, adică $O$ este mijlocul lui $AC$.`,
    ),
    // B and C are for the student to draw
    fig: plane({ A: [q, p], O: [0, 0], a1: [-r, 0], a2: [r, 0], b1: [0, -r], b2: [0, r] }, 220, {
      s: 'a1-a2 b1-b2', dot: 'A', l: { a1: '', a2: '', b1: '', b2: '' },
      t: [{ at: [r, 0.08 * r], s: 'a', italic: true, size: 13 }, { at: [0.08 * r, r], s: 'b', italic: true, size: 13 }],
    }),
    verify: () => fp + sp === p + q,
  }
}

// ================= Testele =================

/** MN ∥ d, O the midpoint of MN, four points of d seen from O (Testul 1, II). */
export function perpParallelD(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 20, 44), o = 90 + int(rng, 10, 60)
    const [P90, P2a, Pa, Po] = shuffle(rng, ['A', 'B', 'C', 'D'])
    const at: Record<string, number> = { [P90]: 90, [P2a]: 2 * a, [Pa]: a, [Po]: o }
    if (new Set(Object.values(at)).size < 4) continue
    const r = (x: number) => (x * Math.PI) / 180
    const pts: Record<string, Pt> = { M: [-1.6, 0], N: [1.6, 0], O: [0, 0] }
    for (const [k, v] of Object.entries(at)) pts[k] = [Math.cos(r(v)) / Math.sin(r(v)), -1]
    const xs = Object.values(at).map((v) => Math.cos(r(v)) / Math.sin(r(v)))
    pts.e1 = [Math.min(...xs, -1.6) - 0.3, -1]; pts.e2 = [Math.max(...xs, 1.6) + 0.3, -1]
    return {
      text: `Dreptele $MN$ și $d$ sunt paralele, punctul $O$ este mijlocul segmentului $MN$, iar punctele $A$, $B$, $C$, $D$ aparțin dreptei $d$, astfel încât ${['A', 'B', 'C', 'D'].map((k) => `$${ang(`${k}ON`)} = ${deg(at[k])}$`).join(', ')}. a) Care dintre punctele $A$, $B$, $C$, $D$ se află pe mediatoarea segmentului $MN$? b) Pe care dintre dreptele $OA$, $OB$, $OC$, $OD$ este perpendiculară dreapta $d$? c) Ce segment reprezintă distanța de la punctul $O$ la dreapta $d$? d) Care semidreaptă este bisectoarea unghiului $${P2a}ON$?`,
      solution: lines(
        `a) Mediatoarea segmentului $MN$ este perpendiculara pe $MN$ în mijlocul $O$. Doar $${ang(`${P90}ON`)} = 90^\\circ$, deci $${P90}$ este pe mediatoare.`,
        `b) $${perp(`O${P90}`, 'MN')}$ și $MN \\parallel d$, deci $${perp('d', `O${P90}`)}$.`,
        `c) $${P90}$ este piciorul perpendicularei din $O$ pe $d$: distanța este $O${P90}$.`,
        `d) Toate punctele sunt de aceeași parte a dreptei $MN$, iar $${ang(`${Pa}ON`)} = ${deg(a)} = ${deg(2 * a)} : 2$, deci $O${Pa}$ este bisectoarea unghiului $${P2a}ON$.`,
      ),
      fig: plane(pts, 260, { s: `M-N e1-e2 ${['A', 'B', 'C', 'D'].map((k) => `O-${k}`).join(' ')}`, ra: [`${P90}ON`], l: { e1: '', e2: '' }, t: [{ at: [pts.e2[0], -0.92], s: 'd', italic: true, size: 13 }] }),
      verify: () => at[Pa] * 2 === at[P2a] && at[P90] === 90,
    }
  }
}

/** A straight angle AOE, OC ⊥ OA and OD ⊥ OB on one side (Testul 1, III). */
export function perpStraightRatio(rng: Rng): Made {
  let b: number, cond: string, how: string
  if (rng() < 0.5) {
    const k = pick(rng, [1, 2, 4, 5, 8, 9])
    b = 90 / (k + 1)
    cond = k === 1 ? `$${ang('AOB')} = ${ang('DOE')}$` : `măsura unghiului $AOB$ este ${k === 2 ? 'jumătate' : `a ${k}-a parte`} din măsura unghiului $DOE$`
    how = `$${ang('DOE')} = ${k === 1 ? '' : k}x$, deci $x + ${k === 1 ? '' : k}x = 90^\\circ$, $x = ${deg(b)}$`
  } else {
    const d = int(rng, 1, 7) * 10
    b = (90 - d) / 2
    cond = `măsura unghiului $DOE$ este cu $${deg(d)}$ mai mare decât măsura unghiului $AOB$`
    how = `$${ang('DOE')} = x + ${deg(d)}$, deci $2x + ${deg(d)} = 90^\\circ$, $x = ${deg(b)}$`
  }
  return {
    text: `Se consideră un unghi alungit $AOE$ și, în același semiplan determinat de dreapta $AO$, semidreptele $OB$, $OC$ și $OD$, astfel încât $${perp('OC', 'OA')}$ și $${perp('OD', 'OB')}$. Dacă ${cond}, calculați măsurile unghiurilor $AOB$, $DOE$, $AOD$ și $BOE$.`,
    solution: lines(
      `Notăm $${ang('AOB')} = x$. Atunci $${ang('AOD')} = ${ang('AOB')} + ${ang('BOD')} = x + 90^\\circ$ și $${ang('DOE')} = 180^\\circ - (x + 90^\\circ) = 90^\\circ - x$, adică $${ang('AOB')} + ${ang('DOE')} = 90^\\circ$.`,
      `${how}.`,
      `$${ang('AOB')} = ${deg(b)}$, $${ang('DOE')} = ${deg(90 - b)}$, $${ang('AOD')} = ${deg(90 + b)}$, $${ang('BOE')} = 180^\\circ - ${deg(b)} = ${deg(180 - b)}$.`,
    ),
    fig: raysFig({ A: 0, B: b, C: 90, D: b + 90, E: 180 }, { right: ['AOC', 'BOD'] }),
    verify: () => Number.isInteger(2 * b) && b > 0 && b < 90,
  }
}

/** Three congruent angles around O, AOM = k · BOM (Testul 3, IV.1). */
export function perpThreeEqual(rng: Rng): Made {
  const k = rng() < 0.4 ? 3 : pick(rng, [1, 2, 4, 5, 7, 9, 11, 14, 19, 23])
  const bm = 120 / (k + 1), am = 120 - bm
  const mon = bm + 60
  return {
    text: `Unghiurile $AOB$, $BOC$ și $COA$ sunt trei unghiuri congruente în jurul punctului $O$, iar punctul $M$ este în interiorul unghiului $AOB$, astfel încât $${ang('AOM')} = ${k === 1 ? '' : `${k} \\cdot `}${ang('BOM')}$. Semidreapta $ON$ este bisectoarea unghiului $BOC$. a) Calculați măsurile unghiurilor $AOM$ și $MON$. b) Stabiliți dacă $${perp('MO', 'AO')}$ și dacă $${perp('OM', 'ON')}$.`,
    solution: lines(
      `Fiecare unghi are $360^\\circ : 3 = 120^\\circ$. Notăm $${ang('BOM')} = x$: $${k + 1 === 2 ? '2' : k + 1}x = 120^\\circ$, $x = ${deg(bm)}$.`,
      `a) $${ang('AOM')} = ${deg(am)}$; $${ang('BON')} = 120^\\circ : 2 = 60^\\circ$ și $${ang('MON')} = ${ang('MOB')} + ${ang('BON')} = ${deg(bm)} + 60^\\circ = ${deg(mon)}$.`,
      `b) ${am === 90 ? `$${ang('AOM')} = 90^\\circ$, deci $${perp('MO', 'AO')}$; $${ang('MON')} = 90^\\circ$, deci $${perp('OM', 'ON')}$.` : `$${ang('AOM')} = ${deg(am)} \\ne 90^\\circ$ și $${ang('MON')} = ${deg(mon)} \\ne 90^\\circ$, deci niciuna dintre perechi nu e de drepte perpendiculare.`}`,
    ),
    fig: raysFig({ A: 90, B: 210, C: 330, M: 90 + am, N: 270 }, am === 90 ? { right: ['AOM', 'MON'] } : {}),
    verify: () => Number.isInteger(bm) && am === k * bm,
  }
}

/** AOB and COD right angles, AOC + BOC given; the bisectors of AOC and BOD (Testul 3, IV.2). */
export function perpRightPair(rng: Rng): Made {
  const s = int(rng, 5, 40) * 2
  const T = 90 + 2 * s
  return {
    text: `Unghiurile $AOB$ și $COD$ sunt unghiuri drepte, semidreapta $OA$ este în interiorul unghiului $BOC$, iar $OC$ în interiorul unghiului $AOD$, și $${ang('AOC')} + ${ang('BOC')} = ${deg(T)}$. a) Determinați măsurile unghiurilor $AOC$ și $BOD$. b) Demonstrați că bisectoarele unghiurilor $AOC$ și $BOD$ sunt semidrepte opuse.`,
    solution: lines(
      `a) $${ang('BOC')} = ${ang('BOA')} + ${ang('AOC')} = 90^\\circ + ${ang('AOC')}$, deci $2 \\cdot ${ang('AOC')} + 90^\\circ = ${deg(T)}$ și $${ang('AOC')} = ${deg(s)}$.`,
      `Unghiurile $AOB$, $BOD$, $DOC$, $COA$ sunt în jurul punctului $O$: $${ang('BOD')} = 360^\\circ - 90^\\circ - 90^\\circ - ${deg(s)} = ${deg(180 - s)}$.`,
      `b) Fie $OM$ și $ON$ bisectoarele: $${ang('MOC')} = ${deg(s / 2)}$, $${ang('DON')} = ${deg((180 - s) / 2)}$. Atunci $${ang('MON')} = ${ang('MOC')} + ${ang('COD')} + ${ang('DON')} = ${deg(s / 2)} + 90^\\circ + ${deg((180 - s) / 2)} = 180^\\circ$, deci $OM$ și $ON$ sunt semidrepte opuse.`,
    ),
    fig: raysFig({ D: 0, C: 90, A: 90 + s, B: 180 + s }, { right: ['AOB', 'DOC'] }),
    verify: () => s / 2 + 90 + (180 - s) / 2 === 180,
  }
}

/** Is OA ⊥ OY? Two points at equal angles from the sides of XOY (Testul 3, II.1). */
export function perpBisectorCheck(rng: Rng): Made {
  for (;;) {
    const m = int(rng, 25, 85)
    const yes = rng() < 0.5
    const t = yes ? 2 * m - 90 : int(rng, 5, m - 5)
    if (t <= 0 || t >= m || (!yes && 2 * m - t === 90)) continue
    const x = 2 * m - t
    return {
      text: `Un unghi $XOY$ are măsura egală cu $${deg(2 * m)}$, semidreapta $OM$ este bisectoarea lui, iar punctele $A$ și $B$ sunt interioare unghiurilor $XOM$, respectiv $YOM$, astfel încât $${ang('AOX')} = ${ang('BOY')} = ${deg(t)}$. a) Calculați măsurile unghiurilor $AOY$, $BOX$ și $AOB$. b) Stabiliți dacă $${perp('OA', 'OY')}$ și dacă $${perp('OB', 'OX')}$. c) Este $OM$ bisectoarea unghiului $AOB$?`,
      solution: lines(
        `a) $${ang('AOY')} = ${ang('XOY')} - ${ang('AOX')} = ${deg(2 * m)} - ${deg(t)} = ${deg(x)}$, la fel $${ang('BOX')} = ${deg(x)}$, iar $${ang('AOB')} = ${deg(2 * m)} - 2 \\cdot ${deg(t)} = ${deg(2 * m - 2 * t)}$.`,
        `b) ${x === 90 ? `Unghiurile $AOY$ și $BOX$ sunt drepte: $${perp('OA', 'OY')}$ și $${perp('OB', 'OX')}$.` : `$${deg(x)} \\ne 90^\\circ$: dreptele $OA$ și $OY$ sunt oblice, la fel $OB$ și $OX$.`}`,
        `c) $${ang('AOM')} = ${deg(m)} - ${deg(t)} = ${deg(m - t)}$ și $${ang('MOB')} = ${deg(m - t)}$, deci da.`,
      ),
      fig: raysFig({ X: 0, Y: 2 * m, M: m, A: t, B: 2 * m - t }, x === 90 ? { right: ['AOY', 'XOB'] } : { arcs: ['XOA', 'BOY'] }),
      verify: () => (x === 90) === yes && 2 * (m - t) === 2 * m - 2 * t,
    }
  }
}

/** Four adjacent angles of a straight angle in a given ratio; AO ⊥ DO and DO ⊥ EO (Testul 1, IV.1). */
export function perpFourAdjacent(rng: Rng): Made {
  for (;;) {
    const s = pick(rng, [5, 6, 9, 10, 15, 18])
    const p = int(rng, 1, s - 2), q = int(rng, 1, s - p - 1), r = s - p - q
    if (p === q && q === r) continue
    const x = 90 / s
    const [a, b, c, d] = [p * x, q * x, r * x, s * x]
    if (![a, b, c].every(Number.isInteger)) continue
    const frac = (n: number) => (n === 1 ? '' : `\\frac{1}{${n}} \\cdot `)
    const cond = p === 1
      ? `$${ang('AOB')} = ${frac(q)}(${ang('BOC')}) = ${frac(r)}(${ang('COD')}) = ${frac(s)}(${ang('DOE')})$`
      : `măsurile lor sunt direct proporționale cu numerele $${p}$, $${q}$, $${r}$ și $${s}$`
    return {
      text: `Se consideră un unghi alungit $AOE$ și, în același semiplan determinat de dreapta $AO$, unghiurile adiacente $AOB$, $BOC$, $COD$ și $DOE$, ale căror măsuri verifică relația: ${cond}. a) Calculați măsurile unghiurilor $AOB$, $BOC$, $COD$ și $DOE$. b) Arătați că $${perp('AO', 'DO')}$. c) Arătați că $${perp('DO', 'EO')}$.`,
      solution: lines(
        `a) Notăm cu $k$ valoarea comună: $${ang('AOB')} = ${p === 1 ? '' : p}k$, $${ang('BOC')} = ${q === 1 ? '' : q}k$, $${ang('COD')} = ${r === 1 ? '' : r}k$, $${ang('DOE')} = ${s}k$. Suma lor este $180^\\circ$:`,
        show(`${2 * s}k = 180^\\circ \\Rightarrow k = ${deg(x)}`),
        `$${ang('AOB')} = ${deg(a)}$, $${ang('BOC')} = ${deg(b)}$, $${ang('COD')} = ${deg(c)}$, $${ang('DOE')} = ${deg(d)}$.`,
        `b) $${ang('AOD')} = ${deg(a)} + ${deg(b)} + ${deg(c)} = 90^\\circ$, deci $${perp('AO', 'DO')}$.`,
        `c) $${ang('DOE')} = 90^\\circ$, deci $${perp('DO', 'EO')}$.`,
      ),
      fig: raysFig({ A: 0, B: a, C: a + b, D: 90, E: 180 }, { right: ['AOD', 'DOE'] }),
      verify: () => a + b + c === 90 && d === 90,
    }
  }
}

/** Five angles around O with x; EO ⊥ AO or DO ⊥ CO (Testul 2, IV.2). */
export function perpAroundX(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 4, 12) * 5, c = int(rng, 2, 12) * 5, e = int(rng, 8, 20) * 5
    const x1 = (270 - a - c - e) / 2, x2 = 90 - c, aoe = 180 - a + c - e
    if (!Number.isInteger(x1) || x1 < 10 || x1 + c >= 180 || x2 < 10 || aoe < 20 || aoe >= 180) continue
    return {
      text: `În jurul punctului $O$ se consideră unghiurile $AOB$, $BOC$, $COD$, $DOE$ și $EOA$, astfel încât $${ang('AOB')} = ${deg(a)}$, $${ang('BOC')} = x$, $${ang('COD')} = x + ${deg(c)}$, $${ang('DOE')} = ${deg(e)}$. a) Aflați valoarea lui $x$, știind că $${perp('EO', 'AO')}$. b) Aflați măsura unghiului $AOE$, știind că $${perp('DO', 'CO')}$.`,
      solution: lines(
        `Suma unghiurilor din jurul unui punct este $360^\\circ$.`,
        `a) $${ang('EOA')} = 90^\\circ$: $${deg(a)} + x + x + ${deg(c)} + ${deg(e)} + 90^\\circ = 360^\\circ$, deci $2x = ${deg(2 * x1)}$ și $x = ${deg(x1)}$.`,
        `b) $${ang('COD')} = 90^\\circ$: $x + ${deg(c)} = 90^\\circ$, $x = ${deg(x2)}$. Atunci $${ang('AOE')} = 360^\\circ - ${deg(a)} - ${deg(x2)} - 90^\\circ - ${deg(e)} = ${deg(aoe)}$.`,
      ),
      // two drawings side by side, a) with EO ⊥ AO and b) with DO ⊥ CO, each with its right angle marked
      fig: (() => {
        const draw = (x: number, right: string, tag: string) => {
          const B = 90 - a, C = B - x, D = C - x - c, E = D - e
          const f = raysFig({ A: 90, B, C, D, E }, { right: [right], text: [[90, B, `${a}°`], [B, C, 'x'], [C, D, `x + ${c}°`], [D, E, `${e}°`]] })
          f.t!.push({ at: [8, 16], s: tag, size: 12, anchor: 'start' })
          return f
        }
        return { ...draw(x1, 'EOA', 'a)'), detail: draw(x2, 'COD', 'b)') }
      })(),
      verify: () => a + 2 * x1 + c + e + 90 === 360 && a + x2 + 90 + e + aoe === 360,
    }
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vi-book-perp', label: 'Drepte perpendiculare, distanța, mediatoarea, simetria (Mate 2000+)', topic: 'Geometrie', joins: 'vi-lines-circle',
    forms: {
      1: [perpSum, perpAngleTwo, perpObtuse, perpBisectorCheck, perpRightTriangle, oblicMatch, medSegment, symDistance, perpSymTriangle],
      2: [perpCross, perpObtuseTwo, perpAcute, perpBisectorsAdj, perpMidpoints, perpParallelD, perpStraightRatio, perpThreeEqual, perpRightPair],
      3: [perpFourAdjacent, perpAroundX, symPerpTwo],
    },
  },
]
