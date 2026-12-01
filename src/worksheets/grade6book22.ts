// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), part II, geometry, chapter "Triunghiul", unit 3
// "Congruența triunghiurilor (2)", photographed by the user (`Partea a II-a\Geometrie\1 Triunghiul\3.1`–`3.3`), read on
// 1 December 2026: 3.1 "Congruența triunghiurilor dreptunghice" (p. 194–196), 3.2 "Proprietatea punctelor de pe
// bisectoare / mediatoare" (p. 196–200), 3.3 Testele 1–3 and the self-assessment test (p. 201–206). Levels by the stars,
// the tests by content. Every form joins `vi-triangle` (generators.ts, through PUISOR).
// The unit is mostly proofs: only the computations are here (3.1/1, 17 b; 3.2/8 c; Testul 1 II.1, III; Testul 2 II.3;
// Testul 3 II.1; autoevaluarea I.4, II.3, II.4, III). Lengths in right triangles come from Pythagorean triples, so the
// data never contradict each other (the pupils do not know Pythagoras yet, but the figure must exist).
import type { Made } from './generators'
import { int, pick, shuffle, type Rng } from './tex'
import type { GradeKind } from './grade6book1'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const deg = (n: number) => `${n}^\\circ`
const ang = (s: string) => `\\angle ${s}`
const tri = (s: string) => `\\triangle ${s}`
const valid = (a: number, b: number, c: number) => a + b > c && a + c > b && b + c > a
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20]]
/** A Pythagorean triple [leg, leg, hypotenuse], legs in random order, scaled so the hypotenuse stays at most `max`. */
function triple(rng: Rng, max = 30): number[] {
  const t = pick(rng, TRIPLES.filter((x) => x[2] <= max))
  const k = int(rng, 1, Math.max(1, Math.floor(max / t[2])))
  const [a, b] = rng() < 0.5 ? [t[0], t[1]] : [t[1], t[0]]
  return [a * k, b * k, t[2] * k]
}
const SETS = ['MNP', 'DEF', 'PQR', 'XYZ', 'RST', 'EFG', 'STU', 'IJK']

// ================= 3.1 Congruența triunghiurilor dreptunghice =================

type Case = 'CC' | 'CU' | 'IU' | 'IC' | 'UU'
/** Pairs of right triangles with two pieces of data each: congruent or not, and the case (p. 194, ex. 1; p. 201, I.1, I.3). */
export function rtCase(rng: Rng): Made {
  const cases = shuffle(rng, ['CC', 'CU', 'IU', 'IC', 'UU'] as Case[]).slice(0, 3)
  const sets = shuffle(rng, SETS)
  const parts = cases.map((k, i) => {
    const [M, N, P] = sets[i].split('')
    const [l1, l2, h] = triple(rng, 26)
    const t = int(rng, 20, 70)
    const [leg, legN, other, otherN] = rng() < 0.5 ? ['AB', M + N, 'AC', M + P] : ['AC', M + P, 'AB', M + N]
    const [angV, angN] = rng() < 0.5 ? ['B', N] : ['C', P]
    const data = k === 'CC' ? `$${leg} = ${legN} = ${l1}$ cm, $${other} = ${otherN} = ${l2}$ cm`
      : k === 'CU' ? `$${leg} = ${legN} = ${l1}$ cm, $${ang(angV)} = ${ang(angN)} = ${deg(t)}$`
        : k === 'IU' ? `$BC = ${N + P} = ${h}$ cm, $${ang(angV)} = ${ang(angN)} = ${deg(t)}$`
          : k === 'IC' ? `$BC = ${N + P} = ${h}$ cm, $${leg} = ${legN} = ${l1}$ cm`
            : `$${ang('B')} = ${ang(N)} = ${deg(t)}$, $${ang('C')} = ${ang(P)} = ${deg(90 - t)}$`
    const why = k === 'CC' ? 'catetele respectiv congruente' : k === 'CU' ? 'o catetă și un unghi ascuțit respectiv congruente'
      : k === 'IU' ? 'ipotenuza și un unghi ascuțit respectiv congruente' : k === 'IC' ? 'ipotenuza și o catetă respectiv congruente' : ''
    const letter = 'abc'[i]
    return {
      q: `${letter}) $${tri('ABC')}$ cu $${ang('A')} = 90^\\circ$ și $${tri(M + N + P)}$ cu $${ang(M)} = 90^\\circ$: ${data};`,
      a: k === 'UU'
        ? `${letter}) Doar unghiurile sunt congruente, nicio latură: triunghiurile nu sunt neapărat congruente (unul poate fi o „mărire” a celuilalt).`
        : `${letter}) Au ${why}, deci $${tri('ABC')} \\equiv ${tri(M + N + P)}$, cazul ${k}.`,
    }
  })
  return {
    text: `Precizați, în fiecare caz, dacă triunghiurile dreptunghice sunt sigur congruente și, dacă da, cazul de congruență. ${parts.map((p) => p.q).join(' ')}`.replace(/;$/, '.'),
    solution: lines(...parts.map((p) => p.a)),
    noFig: true,
    verify: () => parts.length === 3,
  }
}

/** ΔABC ≡ ΔXYZ, right at A, letters in some order: the angles or the sides of the second triangle (p. 201, II.1; p. 203, II.1). */
export function rtCorrespond(rng: Rng): Made {
  const second = pick(rng, SETS)
  const order = shuffle(rng, [0, 1, 2])
  const img: Record<string, string> = {}
  'ABC'.split('').forEach((v, i) => { img[v] = second[order[i]] })
  const shown = shuffle(rng, ['A', 'B', 'C'])
  const left = shown.join(''), right = shown.map((v) => img[v]).join('')
  const im = (p: string) => p.split('').map((v) => img[v]).join('')
  const corr = `Vârfurile se corespund în ordinea scrierii: ${shown.map((v) => `$${v} \\to ${img[v]}$`).join(', ')}.`
  if (rng() < 0.5) {
    const b = int(rng, 15, 75)
    if (b === 45) return rtCorrespond(rng)
    return {
      text: `Triunghiul dreptunghic $ABC$ are $${ang('A')} = 90^\\circ$ și $${ang('B')} = ${deg(b)}$. Dacă $${tri(left)} \\equiv ${tri(right)}$, aflați măsurile unghiurilor triunghiului $${second}$. Care este ipotenuza lui?`,
      solution: lines(
        `$${ang('C')} = 90^\\circ - ${deg(b)} = ${deg(90 - b)}$.`,
        corr,
        `$${ang(img.A)} = 90^\\circ$, $${ang(img.B)} = ${deg(b)}$, $${ang(img.C)} = ${deg(90 - b)}$. Ipotenuza este latura opusă unghiului drept: $${im('BC')}$.`,
      ),
      noFig: true,
      verify: () => 90 - b > 0,
    }
  }
  const [ab, ac, bc] = triple(rng, 30)
  const P = ab + ac + bc
  return {
    text: `Triunghiul dreptunghic $ABC$ are $${ang('A')} = 90^\\circ$, $BC = ${bc}$ cm și $AC = ${ac}$ cm. Dacă $${tri(left)} \\equiv ${tri(right)}$ și perimetrul triunghiului $${second}$ este ${P} cm, aflați lungimile laturilor $${im('BC')}$, $${im('AC')}$ și $${im('AB')}$.`,
    solution: lines(
      corr,
      `Laturile corespunzătoare sunt congruente: $${im('BC')} = BC = ${bc}$ cm, $${im('AC')} = AC = ${ac}$ cm.`,
      `Perimetrele triunghiurilor congruente sunt egale, deci $AB = ${P} - ${bc} - ${ac} = ${ab}$ cm și $${im('AB')} = AB = ${ab}$ cm.`,
    ),
    noFig: true,
    verify: () => ab * ab + ac * ac === bc * bc,
  }
}

/** A perpendicular on the bisector of angle O at M meets the sides in A and B: the perimeter of AOB (p. 195, ex. 17 b; p. 205, II.3). */
export function rtPerpBisector(rng: Rng): Made {
  const [am, om, oa] = triple(rng, 30)
  const proof = `Triunghiurile dreptunghice $OMA$ și $OMB$ au cateta $OM$ comună și $${ang('AOM')} \\equiv ${ang('BOM')}$ ($OM$ e bisectoare), deci $${tri('OMA')} \\equiv ${tri('OMB')}$ (CU). Rezultă $MA = MB$ și $OA = OB$.`
  if (rng() < 0.5) {
    return {
      text: `O perpendiculară pe bisectoarea unui unghi $O$ intersectează laturile unghiului în $A$ și $B$, iar bisectoarea în $M$. Dacă $AM = ${am}$ cm și $OA = ${oa}$ cm, calculați perimetrul triunghiului $AOB$.`,
      solution: lines(proof, `$\\mathcal{P}_{AOB} = OA + OB + AM + MB = 2 \\cdot ${oa} + 2 \\cdot ${am} = ${2 * oa + 2 * am}$ cm.`),
      noFig: true,
      verify: () => am * am + om * om === oa * oa,
    }
  }
  const p = proof.replace(/A/g, '#').replace(/B/g, 'C').replace(/#/g, 'B').replace(/M/g, 'A')
  return {
    text: `Se consideră un unghi $O$ și $OA$ bisectoarea acestuia. Perpendiculara în punctul $A$ pe bisectoarea $OA$ intersectează laturile unghiului în punctele $B$ și $C$. Dacă $BC = ${2 * am}$ cm și $CO = ${oa}$ cm, calculați perimetrul triunghiului $OBC$.`,
    solution: lines(p, `$\\mathcal{P}_{OBC} = OB + OC + BC = ${oa} + ${oa} + ${2 * am} = ${2 * oa + 2 * am}$ cm.`),
    noFig: true,
    verify: () => am * am + om * om === oa * oa,
  }
}

/** AB with O on it, AO/AB given, C and D on opposite sides, ∠OAC = ∠OBD = 90°, AC = OB, BD = AO (p. 202, Testul 2, II.3). */
export function rtSegmentRatio(rng: Rng): Made {
  const [ao, ob, co] = triple(rng, 30)
  const ab = ao + ob
  const g = gcd(ao, ab)
  return {
    text: `Se consideră un segment $AB = ${ab}$ cm, un punct $O$ pe segmentul $AB$ astfel încât $\\dfrac{AO}{AB} = \\dfrac{${ao / g}}{${ab / g}}$ și două puncte $C$ și $D$ de o parte și de alta a dreptei $AB$ astfel încât $${ang('OAC')} = ${ang('OBD')} = 90^\\circ$. Dacă $AC = ${ob}$ cm, $BD = ${ao}$ cm și $CO = ${co}$ cm, aflați: a) lungimile segmentelor $AO$ și $OB$; b) perimetrul triunghiului $OBD$.`,
    solution: lines(
      `a) $AO = \\dfrac{${ao / g}}{${ab / g}} \\cdot ${ab} = ${ao}$ cm, iar $OB = ${ab} - ${ao} = ${ob}$ cm.`,
      `b) Triunghiurile dreptunghice $CAO$ și $OBD$ au $AC = OB = ${ob}$ cm și $AO = BD = ${ao}$ cm, deci $${tri('CAO')} \\equiv ${tri('OBD')}$ (CC). Rezultă $OD = CO = ${co}$ cm.`,
      `$\\mathcal{P}_{OBD} = OB + BD + OD = ${ob} + ${ao} + ${co} = ${ob + ao + co}$ cm.`,
    ),
    noFig: true,
    verify: () => ao * ao + ob * ob === co * co,
  }
}

// ================= 3.2 Bisectoarea și mediatoarea =================

/** M on the bisector of xOy, MA ⊥ Ox, MB ⊥ Oy: the equal distances, OB, the perimeter or the angles (p. 197, ex. 1). */
export function bisDistance(rng: Rng): Made {
  const setup = `Punctul $M$ se află pe bisectoarea unghiului $xOy$, $MA \\perp Ox$ ($A \\in Ox$) și $MB \\perp Oy$ ($B \\in Oy$).`
  const proof = `Triunghiurile dreptunghice $OAM$ și $OBM$ au ipotenuza $OM$ comună și $${ang('AOM')} \\equiv ${ang('BOM')}$, deci $${tri('OAM')} \\equiv ${tri('OBM')}$ (IU).`
  if (rng() < 0.5) {
    const [ma, oa] = triple(rng, 30)
    return {
      text: `${setup} Dacă $MA = ${ma}$ cm și $OA = ${oa}$ cm, aflați $MB$, $OB$ și perimetrul patrulaterului $OAMB$.`,
      solution: lines(proof, `Rezultă $MB = MA = ${ma}$ cm (punctele bisectoarei sunt egal depărtate de laturi) și $OB = OA = ${oa}$ cm.`, `$\\mathcal{P}_{OAMB} = 2 \\cdot ${oa} + 2 \\cdot ${ma} = ${2 * oa + 2 * ma}$ cm.`),
      noFig: true,
      verify: () => ma > 0,
    }
  }
  const u = int(rng, 50, 80)
  return {
    text: `${setup} Dacă $${ang('AMO')} = ${deg(u)}$, aflați măsurile unghiurilor $BMO$, $AMB$ și $xOy$.`,
    solution: lines(
      proof,
      `Rezultă $${ang('BMO')} = ${ang('AMO')} = ${deg(u)}$, deci $${ang('AMB')} = 2 \\cdot ${deg(u)} = ${deg(2 * u)}$.`,
      `În triunghiul $OAM$: $${ang('AOM')} = 90^\\circ - ${deg(u)} = ${deg(90 - u)}$, deci $${ang('xOy')} = 2 \\cdot ${deg(90 - u)} = ${deg(180 - 2 * u)}$.`,
    ),
    noFig: true,
    verify: () => 180 - 2 * u > 0,
  }
}

/** A point on the perpendicular bisector of a segment: equal distances to the ends, perimeters (p. 205, I.4). */
export function medPerimeter(rng: Rng): Made {
  if (rng() < 0.5) {
    let s, x
    do { s = int(rng, 2, 20); x = int(rng, 2, 20) } while (!valid(x, x, s) || x === s)
    const P = 2 * x + s
    return {
      text: `Se consideră triunghiul $ABC$ al cărui perimetru este egal cu ${P} cm. Dacă $BC = ${s}$ cm și vârful $A$ al triunghiului este situat pe mediatoarea laturii $BC$, aflați lungimea segmentului $AB$.`,
      solution: lines(
        `$A$ se află pe mediatoarea lui $BC$, deci este egal depărtat de capetele segmentului: $AB = AC$.`,
        `$AB + AC = ${P} - ${s} = ${P - s}$ cm, deci $AB = ${P - s} : 2 = ${x}$ cm.`,
      ),
      noFig: true,
      verify: () => (P - s) / 2 === x,
    }
  }
  let m, s
  do { m = int(rng, 2, 25); s = int(rng, 2, 30) } while (!valid(m, m, s) || m === s)
  return {
    text: `Punctul $M$ se află pe mediatoarea segmentului $AB$, dar nu pe segmentul $AB$. Dacă $MA = ${m}$ cm și $AB = ${s}$ cm, aflați $MB$ și perimetrul triunghiului $MAB$. Ce fel de triunghi este $MAB$?`,
    solution: lines(
      `Punctele mediatoarei sunt egal depărtate de capetele segmentului: $MB = MA = ${m}$ cm.`,
      `$\\mathcal{P}_{MAB} = ${m} + ${m} + ${s} = ${2 * m + s}$ cm; triunghiul $MAB$ este isoscel, cu baza $AB$.`,
    ),
    noFig: true,
    verify: () => valid(m, m, s),
  }
}

/** AB < AC, the perpendicular bisector of BC meets AC in D: the perimeter of ABD is AB + AC (3.2, the property applied). */
export function medPerimeterD(rng: Rng): Made {
  let a, b, c
  do { a = int(rng, 3, 20); b = int(rng, 3, 25); c = int(rng, 3, 25) } while (!valid(a, b, c) || a >= c)
  return {
    text: `În triunghiul $ABC$ se știe că $AB = ${a}$ cm, $BC = ${b}$ cm și $AC = ${c}$ cm. Mediatoarea laturii $BC$ intersectează latura $AC$ în punctul $D$. Calculați perimetrul triunghiului $ABD$.`,
    solution: lines(
      `$D$ se află pe mediatoarea lui $BC$, deci $DB = DC$.`,
      `$\\mathcal{P}_{ABD} = AB + AD + DB = AB + AD + DC = AB + AC = ${a} + ${c} = ${a + c}$ cm.`,
    ),
    noFig: true,
    verify: () => a < c,
  }
}

/** AB < AC, AD the bisector, E on AC with AE = AB: DE = BD and the perimeters of ABC and DEC (p. 198, ex. 8 c). */
export function bisPerimeters(rng: Rng): Made {
  let a, b, c
  do { a = int(rng, 3, 20); b = int(rng, 3, 25); c = int(rng, 4, 25) } while (!valid(a, b, c) || a >= c)
  return {
    text: `În triunghiul $ABC$, $AD$ este bisectoarea unghiului $A$ ($D \\in BC$), iar $E$ se află pe segmentul $AC$ astfel încât $AE \\equiv AB$. Dacă $AB = ${a}$ cm, $BC = ${b}$ cm și $AC = ${c}$ cm, aflați perimetrele triunghiurilor $ABC$ și $DEC$.`,
    solution: lines(
      `$\\mathcal{P}_{ABC} = ${a} + ${b} + ${c} = ${a + b + c}$ cm.`,
      `Triunghiurile $ABD$ și $AED$ au $AB \\equiv AE$, $${ang('BAD')} \\equiv ${ang('EAD')}$ și latura $AD$ comună, deci $${tri('ABD')} \\equiv ${tri('AED')}$ (LUL) și $DE = BD$.`,
      `$EC = AC - AE = ${c} - ${a} = ${c - a}$ cm.`,
      `$\\mathcal{P}_{DEC} = DE + DC + EC = BD + DC + EC = BC + EC = ${b} + ${c - a} = ${b + c - a}$ cm.`,
    ),
    noFig: true,
    verify: () => b + c - a > 0,
  }
}

/** The bisectors of B and C meet in I: ∠BAI and ∠BIC (p. 205, II.4). */
export function bisIncenter(rng: Rng): Made {
  if (rng() < 0.5) {
    const a = 2 * int(rng, 15, 70)
    return {
      text: `Se consideră un triunghi $ABC$ cu $${ang('A')} = ${deg(a)}$. Bisectoarele unghiurilor $B$ și $C$ se întâlnesc în punctul $I$. Aflați măsurile unghiurilor $BAI$ și $BIC$.`,
      solution: lines(
        `Bisectoarele unui triunghi sunt concurente, deci $AI$ este bisectoarea unghiului $A$: $${ang('BAI')} = ${deg(a)} : 2 = ${deg(a / 2)}$.`,
        `$${ang('B')} + ${ang('C')} = 180^\\circ - ${deg(a)} = ${deg(180 - a)}$, deci $${ang('IBC')} + ${ang('ICB')} = ${deg(180 - a)} : 2 = ${deg((180 - a) / 2)}$.`,
        `$${ang('BIC')} = 180^\\circ - ${deg((180 - a) / 2)} = ${deg(90 + a / 2)}$.`,
      ),
      noFig: true,
      verify: () => 90 + a / 2 < 180,
    }
  }
  let b, c
  do { b = 2 * int(rng, 10, 60); c = 2 * int(rng, 10, 60) } while (b + c > 160 || b === c)
  const a = 180 - b - c
  return {
    text: `În triunghiul $ABC$, $${ang('B')} = ${deg(b)}$ și $${ang('C')} = ${deg(c)}$. Bisectoarele unghiurilor $B$ și $C$ se întâlnesc în punctul $I$. Aflați măsurile unghiurilor $BIC$ și $BAI$.`,
    solution: lines(
      `$${ang('IBC')} = ${deg(b / 2)}$, $${ang('ICB')} = ${deg(c / 2)}$, deci $${ang('BIC')} = 180^\\circ - ${deg(b / 2)} - ${deg(c / 2)} = ${deg(180 - (b + c) / 2)}$.`,
      `$${ang('A')} = 180^\\circ - ${deg(b)} - ${deg(c)} = ${deg(a)}$. Bisectoarele sunt concurente, deci $AI$ este bisectoarea unghiului $A$ și $${ang('BAI')} = ${deg(a / 2)}$.`,
    ),
    noFig: true,
    verify: () => a > 0 && a % 2 === 0,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vi-book-congruence-right', label: 'Triunghiuri dreptunghice congruente, bisectoarea și mediatoarea (Mate 2000+)', topic: 'Geometrie', joins: 'vi-triangle',
    forms: {
      1: [rtCase, rtCorrespond, bisDistance, medPerimeter],
      2: [rtSegmentRatio, medPerimeterD, bisPerimeters, bisIncenter],
      3: [rtPerpBisector],
    },
  },
]
