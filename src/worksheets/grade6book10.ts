// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), part I, "Probleme date la concursuri școlare"
// (pp. 219–220, olympiads 2020–2024), photographed by the user on 28 November 2026. Only the problems that keep their
// idea with other numbers: 2, 8, 9, 12, 14 (geometry) and 10, 11 a), 13 (algebra). All at level 3. They join
// `vi-angles` and `vi-proportion` (generators.ts, through `bookProportion`) and `vi-sets`, `vi-gcd-lcm`,
// `vi-lines-circle` (through PUISOR). Skipped: the proofs and the one-off problems (1, 3–7, 11 b), 15, 16).
import type { Made } from './generators'
import { onCircle, type Fig, type Pt } from '../models/figure'
import { int, pick, shuffle, type Rng } from './tex'
import type { GradeKind } from './grade6book1'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const show = (tex: string) => `$$${tex}$$`
const deg = (n: number) => `${Number.isInteger(n) ? n : `${Math.floor(n)}{,}5`}^\\circ`
const ang = (s: string) => `\\angle ${s}`
const arc = (s: string) => `\\overset{\\frown}{${s}}`
const norm = (d: number) => ((d % 360) + 360) % 360
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b

/** Rays from O at the given directions (degrees, counterclockwise from east), as in grade6book5. */
function raysFig(dirs: Record<string, number>, o: { right?: string[] } = {}): Fig {
  const base = Object.values(dirs).every((d) => d >= 0 && d <= 180)
  const w = 280, h = base ? 160 : 240
  const O: Pt = [140, base ? 135 : 120]
  const R = base ? 115 : 105
  const p: Record<string, Pt> = { O }
  for (const [n, d] of Object.entries(dirs)) p[n] = onCircle(O, R, d)
  const ds = [...new Set(Object.values(dirs).map(norm))].sort((a, b) => a - b)
  const gaps = ds.map((d, i) => [d, i + 1 < ds.length ? ds[i + 1] : ds[0] + 360]).sort((u, v) => (v[1] - v[0]) - (u[1] - u[0]))
  const [lx, ly] = onCircle(O, Math.min(40, Math.max(17, 11 / Math.sin((Math.min(gaps[0][1] - gaps[0][0], 180) * Math.PI) / 360))), (gaps[0][0] + gaps[0][1]) / 2)
  return { w, h, p, s: Object.keys(dirs).map((n) => `O-${n}`).join(' '), dot: Object.keys(dirs).join(' '), ra: o.right, t: [{ at: [lx, ly + 5], s: 'O', italic: true, size: 14 }], l: { O: '' } }
}

// ================= Unghiuri (vi-angles) =================

/** Four angles around O, the bisectors OM of AOB and ON of COD, MON and BOC given (problem 2, ONM Bacău 2024). */
export function olyMonAround(rng: Rng): Made {
  for (;;) {
    const b = int(rng, 20, 85) * 2, x = int(rng, 5, 85) * 2
    if (x >= b) continue
    const m = 180 - b / 2 + x / 2
    if (m >= 180 || m <= 90) continue
    const rest = 360 - b - x
    // AOB and COD are not given; any split draws the figure, both even so that the bisectors fall on whole degrees
    const lo = Math.max(12, rest - 178), hi = Math.min(178, rest - 12)
    if (lo > hi || rest % 2) continue
    const aob = 2 * int(rng, Math.ceil(lo / 2), Math.floor(hi / 2))
    const cod = rest - aob
    return {
      text: `Unghiurile $AOB$, $BOC$, $COD$ și $DOA$ sunt unghiuri în jurul punctului $O$. Semidreapta $OM$ este bisectoarea unghiului $AOB$ și semidreapta $ON$ este bisectoarea unghiului $COD$. a) Dacă $${ang('MON')} = ${deg(m)}$, $${ang('BOC')} = ${deg(b)}$, iar punctele $A$ și $D$ sunt interioare unghiului $MON$, calculați măsura unghiului $AOD$. b) Arătați că, dacă $${ang('BOC')} \\equiv ${ang('AOD')}$, atunci semidreptele $OM$ și $ON$ sunt semidrepte opuse.`,
      solution: lines(
        `a) Notăm $${ang('AOD')} = x$. Atunci $${ang('AOB')} + ${ang('COD')} = 360^\\circ - ${deg(b)} - x = ${360 - b}^\\circ - x$. Unghiul $MON$ care conține punctele $A$ și $D$ este format din jumătate din $AOB$, unghiul $AOD$ și jumătate din $COD$:`,
        show(`${ang('MON')} = \\frac{${ang('AOB')} + ${ang('COD')}}{2} + x = \\frac{${360 - b}^\\circ - x}{2} + x = ${deg((360 - b) / 2)} + \\frac{x}{2}`),
        show(`${deg((360 - b) / 2)} + \\frac{x}{2} = ${deg(m)} \\Rightarrow \\frac{x}{2} = ${deg(m - (360 - b) / 2)} \\Rightarrow ${ang('AOD')} = ${deg(x)}`),
        `b) Cu $${ang('AOD')} = ${ang('BOC')} = y$: $${ang('MON')} = \\frac{360^\\circ - 2y}{2} + y = 180^\\circ$, deci $OM$ și $ON$ sunt semidrepte opuse.`,
      ),
      fig: raysFig({ A: 90 + x / 2, D: 90 - x / 2, B: 90 + x / 2 + aob, C: 90 - x / 2 - cod }),
      verify: () => aob / 2 + x + cod / 2 === m && aob + b + cod + x === 360,
    }
  }
}

/** AOB given and BOC acute: the bisectors of AOC and BOC; OD opposite OC, BOC and AOD inversely proportional (problem 9). */
export function olyInverseAdj(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 20, 120)
    const [p, q] = pick(rng, [[2, 3], [3, 2], [1, 2], [2, 1], [3, 4], [4, 3], [2, 5], [3, 5], [1, 3]] as [number, number][])
    const c = (q * (180 - a)) / (p + q)
    if (!Number.isInteger(c) || c <= 5 || c >= 90 || a + c >= 180) continue
    const aod = 180 - a - c
    return {
      text: `Considerăm unghiurile adiacente $AOB$ și $BOC$, cu $${ang('AOB')} = ${deg(a)}$ și $${ang('BOC')}$ unghi ascuțit. a) Calculați măsura unghiului determinat de bisectoarele unghiurilor $AOC$ și $BOC$. b) Considerăm semidreapta $OD$ opusă semidreptei $OC$. Calculați măsurile unghiurilor $BOC$ și $AOD$, știind că acestea sunt invers proporționale cu numerele $${p}$ și $${q}$.`,
      solution: lines(
        `a) Notăm $${ang('BOC')} = c$ și cu $OE$, $OF$ bisectoarele unghiurilor $AOC$ și $BOC$. Atunci $${ang('COE')} = \\frac{${deg(a)} + c}{2}$ și $${ang('COF')} = \\frac{c}{2}$, deci $${ang('EOF')} = \\frac{${deg(a)} + c}{2} - \\frac{c}{2} = ${deg(a / 2)}$ (nu depinde de $c$).`,
        `b) Unghiul $COD$ este alungit: $${ang('AOD')} = 180^\\circ - ${deg(a)} - c = ${180 - a}^\\circ - c$. Invers proporționale: $${p} \\cdot ${ang('BOC')} = ${q} \\cdot ${ang('AOD')}$:`,
        show(`${p === 1 ? '' : p}c = ${q}(${180 - a}^\\circ - c) \\Rightarrow ${p + q}c = ${q * (180 - a)}^\\circ \\Rightarrow c = ${deg(c)}`),
        `$${ang('BOC')} = ${deg(c)}$ și $${ang('AOD')} = ${deg(aod)}$.`,
      ),
      fig: raysFig({ A: 0, B: a, C: a + c, D: a + c + 180 }),
      verify: () => p * c === q * aod && c < 90,
    }
  }
}

/** AOB acute, OC ⊥ OA and OD ⊥ OB on B's side, OP the bisector of AOD, COP = AOB + d (problem 12, ONM Covasna). */
export function olyPerpBisector(rng: Rng): Made {
  const k = int(rng, 2, 14), x = 2 * k, d = 45 - 3 * k
  const dop = (x + 90) / 2
  return {
    text: `Unghiul $AOB$ este unghi ascuțit. În semiplanul determinat de dreapta $AO$ care conține punctul $B$ se consideră punctele $C$ și $D$, astfel încât $OC \\perp OA$, $OD \\perp OB$, iar $OP$ este bisectoarea unghiului $AOD$. Dacă $${ang('COP')} = ${ang('AOB')} + ${deg(d)}$, calculați măsurile unghiurilor $AOB$ și $DOP$.`,
    solution: lines(
      `Notăm $${ang('AOB')} = x$. Atunci $${ang('AOD')} = x + 90^\\circ$ și $${ang('AOP')} = ${ang('POD')} = \\frac{x + 90^\\circ}{2}$. Cum $x < 90^\\circ$, avem $${ang('AOP')} < 90^\\circ = ${ang('AOC')}$, deci $OP$ este în interiorul unghiului $AOC$:`,
      show(`${ang('COP')} = 90^\\circ - \\frac{x + 90^\\circ}{2} = 45^\\circ - \\frac{x}{2}`),
      show(`45^\\circ - \\frac{x}{2} = x + ${d}^\\circ \\Rightarrow \\frac{3x}{2} = ${45 - d}^\\circ \\Rightarrow x = ${deg(x)}`),
      `$${ang('AOB')} = ${deg(x)}$ și $${ang('DOP')} = \\frac{${deg(x)} + 90^\\circ}{2} = ${deg(dop)}$.`,
    ),
    fig: raysFig({ A: 0, B: x, C: 90, D: x + 90, P: dop }, { right: ['AOC', 'BOD'] }),
    verify: () => 45 - x / 2 === x + d && d > 0,
  }
}

/** Angles around O measuring c·k² (or c·k) for k = 1, …, n, and the last one a (problem 8, ONM Vâlcea 2020). */
export function olySquaresAround(rng: Rng): Made {
  for (;;) {
    const sq = rng() < 0.6
    const c = pick(rng, sq ? [1, 2, 3] : [3, 4, 5, 6, 7, 8, 9, 10, 12])
    const f = (k: number) => (sq ? c * k * k : c * k)
    const part = [0]
    while (part[part.length - 1] + f(part.length) < 360) part.push(part[part.length - 1] + f(part.length))
    const n = part.length - 1, a = 360 - part[n]
    if (n < 4 || a <= 0) continue
    const j = int(rng, 2, Math.min(4, n))
    // two rays OA_x, OA_y at 90° from each other (also through the last angle)
    const pairs: [number, number][] = []
    for (let u = 0; u <= n; u++) for (let v = u + 1; v <= n; v++) if ([90, 270].includes(part[v] - part[u])) pairs.push([u, v])
    const formula = sq ? `${c === 1 ? '' : `${c}`}k^2` : `${c}k`
    const fk = (k: number) => (sq ? `${c === 1 ? '' : `${c} \\cdot `}${k}^2` : `${c} \\cdot ${k}`)
    return {
      text: `În jurul punctului $O$ considerăm unghiurile $A_0OA_1$, $A_1OA_2$, $A_2OA_3$, …, $A_{n-1}OA_n$, $A_nOA_0$, astfel încât $${ang('A_{k-1}OA_k')} = ${formula}$ grade (pentru $k = 1, 2, \\ldots, n$), iar $${ang('A_nOA_0')} = a$ grade, cu $a > 0$. a) Calculați măsura unghiului $A_0OA_${j}$. b) Determinați valoarea maximă a lui $n$ și măsura unghiului $A_nOA_0$ pentru acest $n$.${pairs.length ? ' c) Arătați că există două semidrepte $OA_x$ și $OA_y$, astfel încât $OA_x \\perp OA_y$.' : ''}`,
      solution: lines(
        `a) Primele unghiuri au ${Array.from({ length: j }, (_, i) => `$${f(i + 1)}^\\circ$`).join(', ')}, deci $${ang(`A_0OA_${j}`)} = ${part[j]}^\\circ$${part[j] > 180 ? ` (unghiul propriu are $${360 - part[j]}^\\circ$)` : ''}.`,
        `b) Suma tuturor unghiurilor din jurul lui $O$ este $360^\\circ$, iar $a > 0$, deci $${Array.from({ length: Math.min(n, 4) }, (_, i) => fk(i + 1)).join(' + ')}${n > 4 ? ' + \\ldots + ' + fk(n) : ''} < 360$. Sumele parțiale sunt ${part.slice(1).map((s) => `$${s}$`).join(', ')}, iar următoarea ar fi $${part[n] + f(n + 1)} \\ge 360$. Deci $n = ${n}$ și $${ang(`A_${n}OA_0`)} = 360^\\circ - ${part[n]}^\\circ = ${deg(a)}$.`,
        pairs.length ? `c) Notăm cu $s_k$ suma primelor $k$ unghiuri: semidreapta $OA_k$ s-a rotit față de $OA_0$ cu $s_k$ grade. $s_${pairs[0][1]} - s_${pairs[0][0]} = ${part[pairs[0][1]]} - ${part[pairs[0][0]]} = ${part[pairs[0][1]] - part[pairs[0][0]]}$, deci $${ang(`A_${pairs[0][0]}OA_${pairs[0][1]}`)} = 90^\\circ$ și $OA_${pairs[0][0]} \\perp OA_${pairs[0][1]}$.` : '',
      ),
      verify: () => part[n] + a === 360 && part[n] + f(n + 1) >= 360 && pairs.every(([u, v]) => (part[v] - part[u]) % 90 === 0),
    }
  }
}

// ================= Cercul (vi-lines-circle) =================

/** Diameters AB, CD, EF with OE the bisector of AOC, G the midpoint of the arc AD (problem 14, ONM Argeș 2020). */
export function olyCircleBis(rng: Rng): Made {
  let e: number
  do e = int(rng, 10, 80); while (e === 45)
  const O: Pt = [110, 110], R = 85
  const dirs: Record<string, number> = { A: 180, B: 0, C: 180 - 2 * e, D: 360 - 2 * e, E: 180 - e, F: 360 - e, G: 270 - e }
  const p: Record<string, Pt> = { O }
  for (const [n, d] of Object.entries(dirs)) p[n] = onCircle(O, R, d)
  // the letter O in the widest gap between the radii that holds no right-angle mark: BOC, or DOF when e > 45°
  const [gap, mid] = e <= 45 ? [180 - 2 * e, 90 - e] : [e, 360 - 1.5 * e]
  const labelO = onCircle(O, Math.min(40, Math.max(17, 11 / Math.sin((gap * Math.PI) / 360))), mid)
  const fig: Fig = { w: 220, h: 220, p, c: [{ at: 'O', r: R }], s: 'A-O-B C-O-D E-O-F O-G', ra: ['EOG'], dot: 'O A B C D E F G', t: [{ at: [labelO[0], labelO[1] + 5] as Pt, s: 'O', italic: true, size: 14 }], l: { O: '' } }
  return {
    text: `În cercul $\\mathcal{C}(O, r)$ se consideră două diametre $AB$ și $CD$. Construim diametrul $EF$, astfel încât semidreapta $OE$ este bisectoarea unghiului $AOC$. Arătați că raza $OG$, unde $G$ este mijlocul arcului mic $${arc('AD')}$, este perpendiculară pe $EF$. Dacă măsura arcului $${arc('AE')}$ este $${deg(e)}$, calculați măsura unghiului $GOD$.`,
    solution: lines(
      `Notăm $${ang('AOC')} = 2t$; $OE$ este bisectoare, deci $${ang('AOE')} = t$. Unghiul $COD$ este alungit: $${ang('AOD')} = 180^\\circ - 2t$, iar $OG$ este bisectoarea lui (mijlocul arcului $AD$): $${ang('AOG')} = 90^\\circ - t$.`,
      `$OA$ este în interiorul unghiului $EOG$: $${ang('EOG')} = t + 90^\\circ - t = 90^\\circ$, deci $OG \\perp EF$.`,
      `$${arc('AE')} = ${deg(e)}$ înseamnă $t = ${deg(e)}$, deci $${ang('GOD')} = ${ang('AOG')} = 90^\\circ - ${deg(e)} = ${deg(90 - e)}$.`,
    ),
    fig,
    verify: () => e + (90 - e) === 90,
  }
}

// ================= Algebră =================

/** Three sports, inclusion and exclusion (problem 10, ONM Covasna). */
export function olyThreeSports(rng: Rng): Made {
  const [S1, S2, S3] = shuffle(rng, [['înot', 'înoată'], ['gimnastică', 'fac gimnastică'], ['baschet', 'joacă baschet']] as [string, string][])
  for (;;) {
    const all = int(rng, 1, 6), ab = int(rng, 1, 6), ac = int(rng, 1, 6), bc = int(rng, 0, 6)
    const a = int(rng, 2, 12), b = int(rng, 2, 12), c = int(rng, 2, 12)
    const A = a + ab + ac + all, B = b + ab + bc + all, C = c + ac + bc + all
    const N = a + b + c + ab + ac + bc + all
    if (N < 25 || N > 45) continue
    const AB = ab + all, AC = ac + all, BC = bc + all
    return {
      text: `Într-o clasă sportivă sunt ${N} de elevi. Fiecare dintre ei practică cel puțin un sport: ${S1[0]}, ${S2[0]}, ${S3[0]}. Se știe că ${A} ${S1[1].replace(/^fac /, 'fac ')}, ${B} ${S2[1]}, ${C} ${S3[1]}, ${AB} practică ${S1[0]} și ${S2[0]}, ${AC} practică ${S1[0]} și ${S3[0]}, iar ${BC} practică ${S2[0]} și ${S3[0]}. a) Câți copii practică toate cele trei sporturi? b) Determinați numărul elevilor care practică doar ${S1[0]}, doar ${S2[0]}, respectiv doar ${S3[0]}.`,
      solution: lines(
        'a) Adunând numerele celor care practică fiecare sport, cei cu două sporturi sunt numărați de două ori, iar cei cu trei sporturi de trei ori. Scăzând perechile, cei cu trei sporturi au fost scăzuți de trei ori, deci trebuie adunați o dată:',
        show(`${N} = ${A} + ${B} + ${C} - ${AB} - ${AC} - ${BC} + x \\Rightarrow x = ${all}`),
        `${all} elevi practică toate cele trei sporturi.`,
        `b) Doar ${S1[0]}: $${A} - ${AB} - ${AC} + ${all} = ${a}$; doar ${S2[0]}: $${B} - ${AB} - ${BC} + ${all} = ${b}$; doar ${S3[0]}: $${C} - ${AC} - ${BC} + ${all} = ${c}$.`,
      ),
      verify: () => A + B + C - AB - AC - BC + all === N,
    }
  }
}

/** The remainders of n at a, b, c fall short of the divisor by the same k (problem 13, ONM Constanța). */
export function olyRemainders(rng: Rng): Made {
  for (;;) {
    const ds = pick(rng, [[3, 4, 5], [2, 3, 5], [4, 5, 6], [3, 5, 7], [2, 5, 7], [4, 6, 9], [3, 4, 7], [5, 6, 8], [6, 8, 10]])
    const k = int(rng, 1, Math.min(...ds) - 1)
    const L = ds.reduce(lcm)
    const m = pick(rng, [2, 3, 4])
    const M = m * L
    const rems = Array.from({ length: m }, (_, i) => (i + 1) * L - k)
    return {
      text: `Resturile împărțirilor unui număr natural $n$ la ${ds.join(', ').replace(/, (\d+)$/, ' și $1')} sunt ${ds.map((d) => d - k).join(', ').replace(/, (\d+)$/, ', respectiv $1')}. Aflați resturile posibile ale împărțirii numărului $n$ la ${M}.`,
      solution: lines(
        `Fiecare rest este cu ${k} mai mic decât împărțitorul, deci $n + ${k}$ se împarte exact la ${ds.join(', ').replace(/, (\d+)$/, ' și $1')}, adică la $[${ds.join(', ')}] = ${L}$: $n + ${k} = ${L}q$.`,
        `Cum $${M} = ${m} \\cdot ${L}$, scriem $q = ${m}t + s$, cu $s \\in \\{${Array.from({ length: m }, (_, i) => i).join(', ')}\\}$: $n = ${M}t + ${L}s - ${k}$. Pentru $s = 0$, $n = ${M}(t - 1) + ${M - k}$.`,
        `Resturile posibile la ${M}: ${rems.map((r) => `$${r}$`).join(', ')}.`,
      ),
      verify: () => rems.every((r) => ds.every((d) => r % d === d - k)) && M % L === 0,
    }
  }
}

/** a : p = b : q = c : r = d : s and the sum of the squares (problem 11 a), ONM Bistrița-Năsăud). */
export function olyRatioSquares(rng: Rng): Made {
  for (;;) {
    const u = Array.from({ length: 4 }, () => int(rng, 1, 7))
    if (new Set(u).size < 3) continue
    const t = int(rng, 1, 3)
    const names = ['a', 'b', 'c', 'd']
    // one ratio written with a coefficient, as 4b/13 in the book: g·x_i / u_i, so x_i = u_i·k/g and k = g·t
    const i = int(rng, 0, 3), g = pick(rng, [2, 3, 4])
    if (u[i] % g === 0 || u[i] === 1) continue
    const coef = names.map((_, j) => (j === i ? u[j] : g * u[j])) // x_j = coef_j · t
    const Q = coef.reduce((s, x) => s + x * x, 0)
    if (Q * t * t > 2500) continue
    const kk = (c: number) => (c === 1 ? '' : c)
    const shown = names.map((n, j) => (j === i ? `\\frac{${g}${n}}{${u[j]}}` : `\\frac{${n}}{${u[j]}}`)).join(' = ')
    return {
      text: `Știind că $${shown}$ și că $a^2 + b^2 + c^2 + d^2 = ${Q * t * t}$, aflați numerele naturale $a$, $b$, $c$ și $d$.`,
      solution: lines(
        `Notăm valoarea comună a rapoartelor cu $k$: ${names.map((n, j) => (j === i ? `$${n} = \\frac{${kk(u[j])}k}{${g}}$` : `$${n} = ${kk(u[j])}k$`)).join(', ')}. Ca $${names[i]}$ să fie natural, $k$ se împarte la ${g}: $k = ${g}m$, deci ${names.map((n, j) => `$${n} = ${kk(coef[j])}m$`).join(', ')}.`,
        show(`${coef.map((x) => `${kk(x * x)}m^2`).join(' + ')} = ${Q}m^2 = ${Q * t * t} \\Rightarrow m^2 = ${t * t} \\Rightarrow m = ${t}`),
        `${names.map((n, j) => `$${n} = ${coef[j] * t}$`).join(', ')}.`,
      ),
      verify: () => coef.reduce((s, x) => s + (x * t) ** 2, 0) === Q * t * t && (u[i] * g * t) % g === 0,
    }
  }
}

/** The number of divisors of k · a^p · b^q, a < b primes, in every case (Testul 14 recapitulativ, B.3, p. 218). */
export function olyDivisorCases(rng: Rng): Made {
  const [k, fk] = pick(rng, [[45, { 3: 2, 5: 1 }], [12, { 2: 2, 3: 1 }], [18, { 2: 1, 3: 2 }], [20, { 2: 2, 5: 1 }], [50, { 2: 1, 5: 2 }], [63, { 3: 2, 7: 1 }], [28, { 2: 2, 7: 1 }], [75, { 3: 1, 5: 2 }]] as [number, Record<number, number>][])
  let p: number, q: number
  do { p = int(rng, 1, 5); q = int(rng, 1, 5) } while (p === q)
  const P = Object.keys(fk).map(Number)
  const primesBelow = (n: number) => [2, 3, 5, 7].filter((x) => x < n)
  const fact = (e: Record<number, number>) => Object.entries(e).filter(([, v]) => v > 0).map(([b, v]) => (v === 1 ? b : `${b}^{${v}}`)).join(' \\cdot ')
  const count = (e: Record<number, number>, extra: number[]) => [...Object.values(e), ...extra].reduce((s, v) => s * (v + 1), 1)
  type Case = { cond: string; tex: string; n: number }
  const cases: Case[] = []
  const add = (ea: number | null, eb: number | null) => {
    const e = { ...fk }
    const extra: number[] = []
    if (ea) e[ea] = (e[ea] ?? 0) + p; else extra.push(p)
    if (eb) e[eb] = (e[eb] ?? 0) + q; else extra.push(q)
    const parts = [fact(e), ...(ea ? [] : [`a^{${p}}`]), ...(eb ? [] : [`b^{${q}}`])]
    const cond = ea && eb ? `$a = ${ea}$, $b = ${eb}$` : ea ? `$a = ${ea}$, $b \\notin \\{${P.join(', ')}\\}$` : eb ? `$a \\notin \\{${P.join(', ')}\\}$, $b = ${eb}$` : `$a, b \\notin \\{${P.join(', ')}\\}$`
    cases.push({ cond, tex: parts.join(' \\cdot '), n: count(e, extra) })
  }
  add(null, null)
  for (const x of P) add(x, null)
  for (const y of P) if (primesBelow(y).some((z) => !P.includes(z))) add(null, y)
  for (const x of P) for (const y of P) if (x < y) add(x, y)
  return {
    text: `Determinați numărul divizorilor naturali ai numărului $${k} \\cdot a^${p} \\cdot b^${q}$, știind că $a$ și $b$ sunt numere prime, cu $a < b$. Analizați toate cazurile posibile.`,
    solution: lines(
      `$${k} = ${fact(fk)}$. Un număr $p_1^{e_1} \\cdot p_2^{e_2} \\cdot \\ldots$ (descompus în factori primi) are $(e_1 + 1)(e_2 + 1) \\ldots$ divizori. Exponenții se schimbă doar când $a$ sau $b$ este unul dintre factorii primi ai lui ${k}.`,
      ...cases.map((c) => `${c.cond}: numărul este $${c.tex}$ și are $${c.n}$ divizori.`),
    ),
    verify: () => cases.length >= 3 && cases.every((c) => c.n > 0),
  }
}

type Form = (rng: Rng) => Made
const only3 = (forms: Form[]): Record<1 | 2 | 3, Form[]> => ({ 1: [], 2: [], 3: forms })
export const KINDS: GradeKind[] = [
  { id: 'vi-book-oly-angles', label: 'Unghiuri: probleme de concurs (Mate 2000+)', topic: 'Geometrie', joins: 'vi-angles', forms: only3([olyMonAround, olyInverseAdj, olyPerpBisector, olySquaresAround]) },
  { id: 'vi-book-oly-circle', label: 'Cercul: probleme de concurs (Mate 2000+)', topic: 'Geometrie', joins: 'vi-lines-circle', forms: only3([olyCircleBis]) },
  { id: 'vi-book-oly-sets', label: 'Mulțimi: probleme de concurs (Mate 2000+)', topic: 'Algebră', joins: 'vi-sets', forms: only3([olyThreeSports]) },
  { id: 'vi-book-oly-gcd', label: 'C.m.m.m.c.: probleme de concurs (Mate 2000+)', topic: 'Algebră', joins: 'vi-gcd-lcm', forms: only3([olyRemainders, olyDivisorCases]) },
  { id: 'vi-book-oly-prop', label: 'Proporții: probleme de concurs (Mate 2000+)', topic: 'Algebră', joins: 'vi-proportion', forms: only3([olyRatioSquares]) },
]
