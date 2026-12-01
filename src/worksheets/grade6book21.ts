// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), part II, geometry, chapter "Triunghiul", unit 2
// "Congruența triunghiurilor (1)", photographed by the user on 1 December 2026 (`Partea a II-a\Geometrie\1 Triunghiul\
// 2.1`–`2.4`): 2.1 "Congruența triunghiurilor oarecare" (p. 180–181), 2.2 "Criteriile de congruență" (p. 183),
// 2.3 "Metoda triunghiurilor congruente" (p. 185–187) and Testele 1–3 (p. 188–190). Levels by the stars, the tests
// by content. Every form joins `vi-triangle` (generators.ts, through PUISOR).
// The unit is mostly proofs (2.3/1–24, the tests' IV): only the computations are here — corresponding elements,
// the criteria applied to find a side or an angle, perimeters (2.1/9–10, 13, 16–17; 2.2/5, 11; 2.3/18; tests II).
import type { Made } from './generators'
import { int, pick, shuffle, type Rng } from './tex'
import type { GradeKind } from './grade6book1'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const deg = (n: number) => `${n}^\\circ`
const ang = (s: string) => `\\angle ${s}`
const dm = (m: number) => (m % 60 ? `${Math.floor(m / 60)}^\\circ ${m % 60}'` : deg(m / 60))
const tri = (s: string) => `\\triangle ${s}`
const valid = (a: number, b: number, c: number) => a + b > c && a + c > b && b + c > a
/** The sides [AB, BC, AC] reordered so that the larger side lies opposite the larger angle (BC opposite A, AC opposite B, AB opposite C). */
function orderByAngles(s: number[], angs: Record<string, number>): number[] {
  const sorted = [...s].sort((u, v) => u - v)
  const rank = (v: string) => Object.values(angs).filter((x) => x < angs[v]).length
  return [sorted[rank('C')], sorted[rank('A')], sorted[rank('B')]]
}
const SETS = ['MNP', 'DEF', 'PQR', 'XYZ', 'RST', 'QRH', 'PHD', 'STU']

/** A congruence: the letters of the first triangle in some order, matched to those of the second. */
function congruence(rng: Rng) {
  const second = pick(rng, SETS)
  const order = shuffle(rng, [0, 1, 2])
  const img: Record<string, string> = {}
  'ABC'.split('').forEach((v, i) => { img[v] = second[order[i]] })
  const shown = shuffle(rng, ['A', 'B', 'C'])
  return { img, left: shown.join(''), right: shown.map((v) => img[v]).join(''), second }
}

// ================= 2.1 Congruența triunghiurilor =================

/** From ΔABC ≡ ΔXYZ (letters in some order): the angles and the sides of the second (p. 180, ex. 9–10, 13). */
export function congCorrespond(rng: Rng): Made {
  const c = congruence(rng)
  let a, b
  do { a = int(rng, 20, 120); b = int(rng, 20, 120) } while (a + b > 165 || new Set([a, b, 180 - a - b]).size < 3)
  const angs: Record<string, number> = { A: a, B: b, C: 180 - a - b }
  let s: number[]
  do s = [int(rng, 2, 15), int(rng, 2, 15), int(rng, 2, 15)]; while (!valid(s[0], s[1], s[2]) || new Set(s).size < 3)
  s = orderByAngles(s, angs)
  const sides: Record<string, number> = { AB: s[0], BC: s[1], AC: s[2] }
  const im = (p: string) => p.split('').map((v) => c.img[v]).join('')
  return {
    text: `Știind că $${tri(c.left)} \\equiv ${tri(c.right)}$, $${ang('A')} = ${deg(a)}$, $${ang('B')} = ${deg(b)}$ și $AB = ${s[0]}$ cm, $BC = ${s[1]}$ cm, $AC = ${s[2]}$ cm, precizați măsurile unghiurilor și lungimile laturilor triunghiului $${c.second}$.`,
    solution: lines(
      `$${ang('C')} = 180^\\circ - ${deg(a)} - ${deg(b)} = ${deg(180 - a - b)}$.`,
      `Din scrierea $${tri(c.left)} \\equiv ${tri(c.right)}$, vârfurile se corespund în ordine: ${['A', 'B', 'C'].map((v) => `$${v} \\to ${c.img[v]}$`).join(', ')}.`,
      `Unghiurile: ${['A', 'B', 'C'].map((v) => `$${ang(c.img[v])} = ${ang(v)} = ${deg(angs[v])}$`).join(', ')}.`,
      `Laturile: ${['AB', 'BC', 'AC'].map((p) => `$${im(p)} = ${p} = ${sides[p]}$ cm`).join(', ')}.`,
    ),
    noFig: true,
    verify: () => angs.C > 0,
  }
}

/** Rewriting a congruence with ABC in order, and the corresponding sides (p. 180, ex. 2, 4; p. 189, II.1, II.4). */
export function congRewrite(rng: Rng): Made {
  const c = congruence(rng)
  const right = ['A', 'B', 'C'].map((v) => c.img[v]).join('')
  const pairs = ['AB', 'BC', 'AC'].map((p) => `$${p} \\equiv ${p.split('').map((v) => c.img[v]).join('')}$`)
  return {
    text: `Se știe că $${tri(c.left)} \\equiv ${tri(c.right)}$. a) Scrieți congruența începând cu $${tri('ABC')}$. b) Scrieți perechile de laturi congruente și perechile de unghiuri congruente.`,
    solution: lines(
      `Vârfurile se corespund în ordinea scrierii: ${c.left.split('').map((v) => `$${v} \\to ${c.img[v]}$`).join(', ')}.`,
      `a) $${tri('ABC')} \\equiv ${tri(right)}$.`,
      `b) Laturile: ${pairs.join(', ')}. Unghiurile: ${['A', 'B', 'C'].map((v) => `$${ang(v)} \\equiv ${ang(c.img[v])}$`).join(', ')}.`,
    ),
    noFig: true,
    verify: () => new Set(right).size === 3,
  }
}

/** ΔABC ≡ ΔACB: isosceles; ΔABC ≡ ΔBCA: equilateral — with the perimeter (p. 180, ex. 5, 7). */
export function congNature(rng: Rng): Made {
  let x, y
  do { x = int(rng, 3, 20); y = int(rng, 2, 30) } while (y >= 2 * x || y === x)
  const z = int(rng, 2, 25)
  const [first, second] = pick(rng, [['ACB', 'BCA'], ['ACB', 'CAB'], ['ACB', 'CBA']])
  return {
    text: `a) Triunghiul $ABC$ are $AB = ${x}$ cm și $BC = ${y}$ cm, iar $${tri('ABC')} \\equiv ${tri(first)}$. Ce fel de triunghi este $ABC$? Calculați-i perimetrul. b) Un triunghi $ABC$ are $AB = ${z}$ cm și $${tri('ABC')} \\equiv ${tri(first)} \\equiv ${tri(second)}$. Ce fel de triunghi este? Calculați-i perimetrul.`,
    solution: lines(
      `a) Din $${tri('ABC')} \\equiv ${tri('ACB')}$: $AB \\equiv AC$ (laturi corespunzătoare), deci triunghiul este isoscel cu baza $BC$ și $\\mathcal{P} = ${x} + ${x} + ${y} = ${2 * x + y}$ cm.`,
      `b) Din prima congruență $AB = AC$, iar din a doua ${second === 'BCA' || second === 'CAB' ? '$AB = BC$' : '$AB = CB$'}; deci toate laturile sunt congruente: triunghiul este echilateral și $\\mathcal{P} = 3 \\cdot ${z} = ${3 * z}$ cm.`,
    ),
    noFig: true,
    verify: () => valid(x, x, y),
  }
}

/** Mixed data on the two triangles: one angle in each, two sides and the perimeter (p. 189, II.2–3; p. 181, ex. 16). */
export function congMixed(rng: Rng): Made {
  const c = congruence(rng)
  let a, b
  do { a = int(rng, 20, 110); b = int(rng, 20, 110) } while (a + b > 165 || new Set([a, b, 180 - a - b]).size < 3)
  const angs: Record<string, number> = { A: a, B: b, C: 180 - a - b }
  let s: number[]
  do s = [int(rng, 2, 15), int(rng, 2, 15), int(rng, 2, 15)]; while (!valid(s[0], s[1], s[2]) || new Set(s).size < 3)
  s = orderByAngles(s, angs)
  const sides: Record<string, number> = { AB: s[0], BC: s[1], AC: s[2] }
  const P = s[0] + s[1] + s[2]
  const im = (p: string) => p.split('').map((v) => c.img[v]).join('')
  // given: ∠A in the first triangle, the image of B in the second; AB in the first, the image of BC in the second
  return {
    text: `Dacă $${tri(c.left)} \\equiv ${tri(c.right)}$, $${ang('A')} = ${deg(a)}$, $${ang(c.img.B)} = ${deg(b)}$, $AB = ${s[0]}$ cm, $${im('BC')} = ${s[1]}$ cm și perimetrul triunghiului $ABC$ este egal cu ${P} cm, calculați măsura unghiului $C$ și lungimea laturii $${im('AC')}$.`,
    solution: lines(
      `Vârfurile se corespund: ${['A', 'B', 'C'].map((v) => `$${v} \\to ${c.img[v]}$`).join(', ')}.`,
      `$${ang('B')} = ${ang(c.img.B)} = ${deg(b)}$, deci $${ang('C')} = 180^\\circ - ${deg(a)} - ${deg(b)} = ${deg(angs.C)}$.`,
      `$BC = ${im('BC')} = ${s[1]}$ cm, deci $AC = ${P} - ${s[0]} - ${s[1]} = ${s[2]}$ cm și $${im('AC')} = AC = ${sides.AC}$ cm.`,
    ),
    noFig: true,
    verify: () => P - s[0] - s[1] === s[2],
  }
}

/** ΔABC ≡ ΔA′B′C′ with sums of sides from both triangles (p. 181, ex. 17). */
export function congSumSides(rng: Rng): Made {
  let a, b, c
  do { a = int(rng, 3, 15); b = int(rng, 3, 15); c = int(rng, 3, 15) } while (!valid(a, b, c) || a === b)
  return {
    text: `Se consideră triunghiurile $ABC$ și $A'B'C'$, astfel încât $${tri('ABC')} \\equiv ${tri("A'B'C'")}$. Dacă $AB + A'B' = ${2 * a}$ cm, $AC + A'B' = ${a + b}$ cm și perimetrul triunghiului $A'B'C'$ este egal cu ${a + b + c} cm, calculați lungimile laturilor triunghiului $ABC$.`,
    solution: lines(
      `Din congruență, $A'B' = AB$, $A'C' = AC$, $B'C' = BC$, iar perimetrele sunt egale.`,
      `$2 \\cdot AB = ${2 * a}$, deci $AB = ${a}$ cm; $AC = ${a + b} - ${a} = ${b}$ cm; $BC = ${a + b + c} - ${a} - ${b} = ${c}$ cm.`,
    ),
    noFig: true,
    verify: () => valid(a, b, c),
  }
}

// ================= 2.2 Criteriile de congruență =================

/** Two triangles with three congruences in some order: the criterion and a side or an angle (p. 183, ex. 5, 7, 11). */
export function congCriterion(rng: Rng): Made {
  const c = congruence(rng)
  const im = (p: string) => p.split('').map((v) => c.img[v]).join('')
  const flip = (p: string) => (rng() < 0.5 ? p : p.split('').reverse().join(''))
  const kind = pick(rng, ['LUL', 'ULU', 'LLL'] as const)
  // the three hypotheses and what they give, with the vertex A between AB and AC
  const v = shuffle(rng, ['A', 'B', 'C'])
  const [X, Y, Z] = v
  const s1 = X + Y, s2 = X + Z, s3 = Y + Z
  const hyp = kind === 'LUL'
    ? [`${flip(s1)} \\equiv ${flip(im(s1))}`, `${ang(X)} \\equiv ${ang(c.img[X])}`, `${flip(s2)} \\equiv ${flip(im(s2))}`]
    : kind === 'ULU'
      ? [`${ang(X)} \\equiv ${ang(c.img[X])}`, `${flip(s1)} \\equiv ${flip(im(s1))}`, `${ang(Y)} \\equiv ${ang(c.img[Y])}`]
      : [`${flip(s1)} \\equiv ${flip(im(s1))}`, `${flip(s3)} \\equiv ${flip(im(s3))}`, `${flip(s2)} \\equiv ${flip(im(s2))}`]
  const askSide = kind !== 'LLL'
  const known = askSide ? int(rng, 2, 15) : int(rng, 20, 140)
  const given = askSide
    ? (kind === 'LUL' ? `$${s3} = ${known}$ cm` : `$${s2} = ${known}$ cm`)
    : `$${ang(X)} = ${deg(known)}$`
  const find = askSide ? (kind === 'LUL' ? im(s3) : im(s2)) : c.img[X]
  return {
    text: `Fie două triunghiuri notate $ABC$, respectiv $${c.second}$. Dacă $${hyp.join('$, $')}$ și ${given}, aflați ${askSide ? `lungimea laturii $${find}$` : `măsura unghiului $${find}$`}. Justificați.`,
    solution: lines(
      `Ipotezele dau ${kind === 'LUL' ? 'două laturi și unghiul cuprins între ele' : kind === 'ULU' ? 'o latură și unghiurile alăturate ei' : 'toate cele trei laturi'} respectiv congruente, deci, conform criteriului ${kind}, $${tri(X + Y + Z)} \\equiv ${tri(c.img[X] + c.img[Y] + c.img[Z])}$.`,
      askSide
        ? `Laturile corespunzătoare sunt congruente: $${find} = ${kind === 'LUL' ? s3 : s2} = ${known}$ cm.`
        : `Unghiurile corespunzătoare sunt congruente: $${ang(find)} = ${ang(X)} = ${deg(known)}$.`,
    ),
    noFig: true,
    verify: () => hyp.length === 3,
  }
}

// ================= 2.3 Metoda triunghiurilor congruente =================

/** OA = OB, MA = MB with M inside the angle: OM is the bisector (p. 186, ex. 18). */
export function congBisector(rng: Rng): Made {
  const m = int(rng, 10, 85) * 60 + pick(rng, [0, 0, 15, 20, 30, 40, 45])
  return {
    text: `Se consideră un unghi $XOY$, punctele $A$ pe semidreapta $OX$ și $B$ pe semidreapta $OY$, astfel încât $OA = OB$, și un punct $M$ interior unghiului, astfel încât $MA = MB$. Știind că $${ang('MOA')} = ${dm(m)}$, calculați măsura unghiului $AOB$.`,
    solution: lines(
      `Triunghiurile $MOA$ și $MOB$ au $OA \\equiv OB$, $MA \\equiv MB$ și latura $OM$ comună, deci $${tri('MOA')} \\equiv ${tri('MOB')}$ (LLL).`,
      `Rezultă $${ang('MOA')} \\equiv ${ang('MOB')}$, adică $OM$ este bisectoarea unghiului $AOB$, iar $${ang('AOB')} = 2 \\cdot ${dm(m)} = ${dm(2 * m)}$.`,
    ),
    noFig: true,
    verify: () => 2 * m < 180 * 60,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vi-book-congruence', label: 'Triunghiuri congruente: elemente corespunzătoare, criteriile (Mate 2000+)', topic: 'Geometrie', joins: 'vi-triangle',
    forms: {
      1: [congCorrespond, congRewrite, congNature],
      2: [congMixed, congCriterion, congBisector],
      3: [congSumSides],
    },
  },
]
