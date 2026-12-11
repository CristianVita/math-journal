// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), part I, "Teste recapitulative" (pp. 203–218, Testele 1–14),
// photographed by the user on 28 November 2026 (`clasa6\Mate2000+ Consolidare (Paralela 45)\Partea I\5 Teste
// recapitulative (p. 203-218)`). Only the items that the earlier forms do not already cover: angles around a point,
// chains of bisectors, consecutive angles, two concurrent lines, and three circle items. The levels go by content.
// The angle forms join `vi-angles` (generators.ts, through `bookProportion`), the circle forms `vi-lines-circle`
// (through PUISOR). Skipped: the algebra items (sets, divisibility, ratios, percentages, probabilities: already in
// grade6book1–4), segments and lines through points (grade V), drawings and proofs.
import type { Made } from './generators'
import { onCircle, plane, type Fig, type Pt } from '../models/figure'
import { int, pick, type Rng } from './tex'
import type { GradeKind } from './grade6book1'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const show = (tex: string) => `$$${tex}$$`
const deg = (n: number) => `${Number.isInteger(n) ? n : `${Math.floor(n)}{,}5`}^\\circ`
const ang = (s: string) => `\\angle ${s}`
const arc = (s: string) => `\\overset{\\frown}{${s}}`
/** px + q as in the book: 2x + 10, 3x − 25, x. */
const lin = (p: number, q: number) => {
  const px = p === 1 ? 'x' : `${p}x`
  return q === 0 ? px : `${px} ${q > 0 ? '+' : '-'} ${Math.abs(q)}`
}
const angTex = (p: number, q: number) => (q === 0 ? `${lin(p, 0)}^\\circ` : `(${lin(p, q)})^\\circ`)
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
/** n·x / d simplified: 6x, \frac{8x}{3}. */
const fx = (n: number, d: number) => {
  const g = gcd(n, d), [a, b] = [n / g, d / g]
  return b === 1 ? (a === 1 ? 'x' : `${a}x`) : `\\frac{${a === 1 ? '' : a}x}{${b}}`
}
const norm = (d: number) => ((d % 360) + 360) % 360
/** The angle between two directions, at most 180°. */
const between = (u: number, v: number) => {
  const d = norm(v - u)
  return d <= 180 ? d : 360 - d
}

/** Rays from O at the given directions (degrees, counterclockwise from east), as in grade6book5. */
function raysFig(dirs: Record<string, number>, o: { arcs?: string[]; right?: string[] } = {}): Fig {
  const base = Object.values(dirs).every((d) => d >= 0 && d <= 180)
  const w = 280, h = base ? 160 : 240
  const O: Pt = [140, base ? 135 : 120]
  const R = base ? 115 : 105
  const p: Record<string, Pt> = { O }
  for (const [n, d] of Object.entries(dirs)) p[n] = onCircle(O, R, d)
  const ds = [...new Set(Object.values(dirs).map(norm))].sort((a, b) => a - b)
  const marked = [...(o.arcs ?? []), ...(o.right ?? [])].map((s) => [dirs[s[0]], dirs[s[2]]].map(norm))
  const gaps = ds.map((d, i) => [d, i + 1 < ds.length ? ds[i + 1] : ds[0] + 360]).sort((u, v) => (v[1] - v[0]) - (u[1] - u[0]))
  const inside = (m: number, [a, b]: number[]) => (m >= a && m <= b) || (m + 360 >= a && m + 360 <= b)
  const free = gaps.find(([a, b]) => b - a >= 35 && !marked.some(([u, v]) => {
    const lo = Math.min(u, v), hi = Math.max(u, v), mid = hi - lo <= 180 ? (lo + hi) / 2 : (hi + lo + 360) / 2
    return inside(mid % 360, [a, b])
  })) ?? gaps[0]
  const [lx, ly] = onCircle(O, Math.min(40, Math.max(17, 11 / Math.sin((Math.min(free[1] - free[0], 180) * Math.PI) / 360))), (free[0] + free[1]) / 2)
  return { w, h, p, s: Object.keys(dirs).map((n) => `O-${n}`).join(' '), dot: Object.keys(dirs).join(' '), ang: o.arcs, ra: o.right, t: [{ at: [lx, ly + 5], s: 'O', italic: true, size: 14 }], l: { O: '' } }
}

// ================= Unghiuri (vi-angles) =================

/** Vertical angles AOB and COD, OM the bisector of BOC: the angle DOM (Testul 14, A.6). */
export function recVertBis(rng: Rng): Made {
  const a = int(rng, 8, 80) * 2
  if (a === 90) return recVertBis(rng)
  const boc = 180 - a
  return {
    text: `Dreptele $AC$ și $BD$ se intersectează în punctul $O$, astfel încât unghiurile $AOB$ și $COD$ sunt opuse la vârf. Dacă $${ang('AOB')} = ${deg(a)}$ și semidreapta $OM$ este bisectoarea unghiului $BOC$, calculați măsura unghiului $DOM$.`,
    solution: lines(
      `Unghiurile $AOB$ și $BOC$ sunt adiacente suplementare: $${ang('BOC')} = 180^\\circ - ${deg(a)} = ${deg(boc)}$, deci $${ang('BOM')} = ${ang('MOC')} = ${deg(boc / 2)}$.`,
      `$${ang('COD')} = ${ang('AOB')} = ${deg(a)}$ (opuse la vârf), iar $OC$ este în interiorul unghiului $MOD$:`,
      show(`${ang('DOM')} = ${ang('MOC')} + ${ang('COD')} = ${deg(boc / 2)} + ${deg(a)} = ${deg(boc / 2 + a)}`),
    ),
    fig: raysFig({ A: 180, C: 0, B: 180 - a, D: 360 - a, M: (180 - a) / 2 }),
    verify: () => boc / 2 + a === 90 + a / 2,
  }
}

/** AOB and BOC adjacent supplementary, OM the bisector of BOC, AOM given (Testul 12, A.6). */
export function recBisAdjSupp(rng: Rng): Made {
  const m = int(rng, 95, 175)
  const boc = 360 - 2 * m, aob = 2 * m - 180
  return {
    text: `Unghiurile $AOB$ și $BOC$ sunt adiacente suplementare. Dacă semidreapta $OM$ este bisectoarea unghiului $BOC$ și $${ang('AOM')} = ${deg(m)}$, aflați măsurile unghiurilor $AOB$ și $BOC$.`,
    solution: lines(
      `Notăm $${ang('BOM')} = ${ang('MOC')} = x$. Unghiul $AOC$ este alungit: $${ang('AOM')} + ${ang('MOC')} = 180^\\circ$, deci $x = 180^\\circ - ${deg(m)} = ${deg(180 - m)}$.`,
      `$${ang('BOC')} = 2x = ${deg(boc)}$ și $${ang('AOB')} = 180^\\circ - ${deg(boc)} = ${deg(aob)}$.`,
    ),
    fig: raysFig({ A: 180, C: 0, B: boc, M: boc / 2 }),
    verify: () => aob + boc === 180 && aob + boc / 2 === m,
  }
}

/** AOB and BOC adjacent complementary, OM the bisector of AOB, BOC = k · AOM (Testul 13, A.3; Testul 3, 11). */
export function recAdjComp(rng: Rng): Made {
  const k = pick(rng, [1, 2, 3, 4, 7, 8, 10, 13, 16])
  const a = 180 / (k + 2), c = 90 - a
  return {
    text: `Se consideră unghiurile $AOB$ și $BOC$ adiacente complementare. Dacă semidreapta $OM$ este bisectoarea unghiului $AOB$ și $${ang('BOC')} = ${k === 1 ? '' : `${k} \\cdot `}${ang('AOM')}$, aflați măsurile unghiurilor $AOB$, $BOC$ și $MOC$.`,
    solution: lines(
      `Notăm $${ang('AOM')} = ${ang('MOB')} = x$. Atunci $${ang('AOB')} = 2x$ și $${ang('BOC')} = ${k === 1 ? '' : k}x$, iar $${ang('AOB')} + ${ang('BOC')} = 90^\\circ$:`,
      show(`${k + 2}x = 90^\\circ \\Rightarrow x = ${deg(90 / (k + 2))}`),
      `$${ang('AOB')} = ${deg(a)}$, $${ang('BOC')} = ${deg(c)}$, $${ang('MOC')} = ${deg(a / 2)} + ${deg(c)} = ${deg(a / 2 + c)}$.`,
    ),
    fig: raysFig({ A: 0, B: a, C: 90, M: a / 2 }, { right: ['AOC'] }),
    verify: () => Number.isInteger(2 * (a / 2)) && c === k * (a / 2),
  }
}

/** Two concurrent lines: the sum of two, then of three of the four angles (Testul 7, 11). */
export function recConcurrent(rng: Rng): Made {
  let s: number, t: number
  do { s = int(rng, 10, 170) * 2; t = int(rng, 185, 350) } while (s === 180 || 360 - t === 90 || s / 2 === 90)
  const u = s / 2, v = 360 - t
  return {
    text: `Se consideră două drepte $a$ și $b$ concurente în punctul $O$. Calculați măsura fiecărui unghi cu vârful în $O$, știind că: a) suma măsurilor a două dintre unghiuri este $${deg(s)}$; b) suma măsurilor a trei dintre unghiuri este $${deg(t)}$.`,
    solution: lines(
      'Două drepte concurente formează patru unghiuri: două perechi de unghiuri opuse la vârf (congruente), iar două unghiuri vecine sunt suplementare.',
      `a) Două unghiuri vecine au suma $180^\\circ \\ne ${deg(s)}$, deci cele două sunt opuse la vârf: fiecare are $${deg(s)} : 2 = ${deg(u)}$, iar celelalte două au $180^\\circ - ${deg(u)} = ${deg(180 - u)}$.`,
      `b) Suma tuturor celor patru unghiuri este $360^\\circ$, deci al patrulea are $360^\\circ - ${deg(t)} = ${deg(v)}$. Opusul lui la vârf are tot $${deg(v)}$, iar celelalte două au $180^\\circ - ${deg(v)} = ${deg(180 - v)}$.`,
    ),
    verify: () => 2 * u + 2 * (180 - u) === 360 && v > 0 && v < 180,
  }
}

/** Angles around O written with x; OD (or OE) opposite to OB (Testul 4, 11; Testul 12, A.9). */
export function recAround(rng: Rng): Made {
  if (rng() < 0.5) {
    for (;;) {
      const x = int(rng, 15, 70), p = int(rng, 1, 3), q = int(rng, 2, 4)
      const a = int(rng, 1, 6) * 5, b = (360 - (1 + p + q) * x - a) * -1
      const A = x + a, B = p * x, C = q * x - b
      if (b <= 0 || b > 60 || [A, B, C].some((m) => m <= 0 || m >= 180) || p === q) continue
      return {
        text: `Fie unghiurile $AOB$, $COB$ și $COA$ trei unghiuri în jurul unui punct $O$, astfel încât $${ang('AOB')} = ${angTex(1, a)}$, $${ang('COB')} = ${angTex(p, 0)}$ și $${ang('AOC')} = ${angTex(q, -b)}$. a) Aflați măsurile unghiurilor $AOB$, $BOC$ și $AOC$. b) Știind că $OD$ este semidreapta opusă semidreptei $OB$, calculați măsura unghiului $DOC$.`,
        solution: lines(
          'a) Suma măsurilor unghiurilor în jurul unui punct este $360^\\circ$:',
          show(`x + ${a} + ${lin(p, 0)} + ${lin(q, -b)} = 360 \\Rightarrow ${1 + p + q}x = ${360 - a + b} \\Rightarrow x = ${x}`),
          `$${ang('AOB')} = ${deg(A)}$, $${ang('BOC')} = ${deg(B)}$, $${ang('AOC')} = ${deg(C)}$.`,
          `b) Unghiul $BOD$ este alungit, iar $${ang('BOC')} < 180^\\circ$: $${ang('DOC')} = 180^\\circ - ${deg(B)} = ${deg(180 - B)}$.`,
        ),
        fig: raysFig({ A: 90, B: 90 - A, C: 90 + C, D: 270 - A }),
        verify: () => A + B + C === 360,
      }
    }
  }
  for (;;) {
    const x = int(rng, 20, 60), p1 = int(rng, 1, 3), p2 = int(rng, 2, 4)
    const c1 = int(rng, -4, 6) * 5, c2 = int(rng, -6, 4) * 5, c3 = int(rng, 1, 4) * 5
    const AOB = p1 * x + c1, BOC = p2 * x + c2, COD = x + c3, DOA = 360 - AOB - BOC - COD
    const c4 = DOA - x
    const s = BOC + COD
    if ([AOB, BOC, COD, DOA].some((m) => m <= 10 || m >= 180) || c4 === 0 || Math.abs(c4) > 40 || s === 180 || (c1 === 0 && c2 === 0)) continue
    const doe = s > 180 ? s - 180 : 180 - s
    const B = 90 - AOB, C = B - BOC, D = C - COD
    return {
      text: `Unghiurile $AOB$, $BOC$, $COD$ și $DOA$ sunt formate în jurul punctului $O$ și au măsurile $${ang('AOB')} = ${angTex(p1, c1)}$, $${ang('BOC')} = ${angTex(p2, c2)}$, $${ang('COD')} = ${angTex(1, c3)}$ și $${ang('DOA')} = ${angTex(1, c4)}$. Dacă $OE$ este semidreapta opusă semidreptei $OB$, aflați valoarea lui $x$ și măsura unghiului $DOE$.`,
      solution: lines(
        'Suma măsurilor unghiurilor în jurul unui punct este $360^\\circ$:',
        show(`${lin(p1, c1)} + ${lin(p2, c2)} + ${lin(1, c3)} + ${lin(1, c4)} = 360 \\Rightarrow ${p1 + p2 + 2}x = ${360 - c1 - c2 - c3 - c4} \\Rightarrow x = ${x}`),
        `$${ang('AOB')} = ${deg(AOB)}$, $${ang('BOC')} = ${deg(BOC)}$, $${ang('COD')} = ${deg(COD)}$, $${ang('DOA')} = ${deg(DOA)}$.`,
        s > 180
          ? `$${ang('BOC')} + ${ang('COD')} = ${deg(s)} > 180^\\circ$, deci semidreapta $OE$ este în interiorul unghiului $COD$: $${ang('DOE')} = ${deg(s)} - 180^\\circ = ${deg(doe)}$.`
          : `$${ang('BOC')} + ${ang('COD')} = ${deg(s)} < 180^\\circ$, deci semidreapta $OE$ este în interiorul unghiului $DOA$: $${ang('DOE')} = 180^\\circ - ${deg(s)} = ${deg(doe)}$.`,
      ),
      fig: raysFig({ A: 90, B, C, D, E: B + 180 }),
      verify: () => between(D, B + 180) === doe && AOB + BOC + COD + DOA === 360,
    }
  }
}

/** AOB and AOC non-adjacent supplementary, complement of AOB = k · supplement of AOC (Testul 13, B.1). */
export function recNonAdjSupp(rng: Rng): Made {
  const k = pick(rng, [1, 2, 4, 5, 8, 9, 14, 17])
  const a = 90 / (k + 1), c = 180 - a
  return {
    text: `Se consideră două unghiuri $AOB$ și $AOC$ neadiacente suplementare. Se știe că măsura complementului unghiului $AOB$ este ${k === 1 ? 'egală cu măsura' : k === 2 ? 'dublul măsurii' : `de ${k} ori mai mare decât măsura`} suplementului unghiului $AOC$. a) Aflați măsurile unghiurilor $AOB$ și $AOC$. b) Dacă semidreapta $OM$ este bisectoarea unghiului $AOB$ și $ON$ este bisectoarea unghiului $AOC$, aflați măsura unghiului $MON$.`,
    solution: lines(
      `a) Notăm $${ang('AOB')} = x$. Unghiurile sunt suplementare, deci $${ang('AOC')} = 180^\\circ - x$, iar suplementul lui $AOC$ este $x$. Complementul lui $AOB$ este $90^\\circ - x$:`,
      show(`90^\\circ - x = ${k === 1 ? '' : k}x \\Rightarrow ${k + 1}x = 90^\\circ \\Rightarrow x = ${deg(a)}`),
      `$${ang('AOB')} = ${deg(a)}$, $${ang('AOC')} = ${deg(c)}$.`,
      `b) Unghiurile au latura comună $OA$ și sunt de aceeași parte a ei (neadiacente), deci $OB$ este în interiorul unghiului $AOC$. $${ang('AOM')} = ${deg(a / 2)}$, $${ang('AON')} = ${deg(c / 2)}$:`,
      show(`${ang('MON')} = ${ang('AON')} - ${ang('AOM')} = ${deg(c / 2)} - ${deg(a / 2)} = ${deg((c - a) / 2)}`),
    ),
    fig: raysFig({ A: 0, B: a, C: c, M: a / 2, N: c / 2 }),
    verify: () => 90 - a === k * (180 - c) && Number.isInteger(2 * (c - a) / 2),
  }
}

/** A chain of bisectors: OM1 of AOB, OM2 of AOM1, …; M1OMk given (Testul 12, A.3). */
export function recBisChain(rng: Rng): Made {
  const k = pick(rng, [2, 3, 3, 4, 4])
  const den = 2 ** k, num = 2 ** (k - 1) - 1
  const tMax = Math.floor(179 / den)
  const t = int(rng, Math.max(1, Math.ceil(20 / den)), tMax)
  const a = den * t, v = num * t
  const idx = Array.from({ length: k }, (_, i) => i + 1)
  return {
    text: `Se consideră un unghi $AOB$. ${idx.map((i) => `$OM_${i}$ este bisectoarea unghiului $${i === 1 ? 'AOB' : `AOM_${i - 1}`}$`).join(', ')}. Dacă măsura unghiului $M_1OM_${k}$ este egală cu $${deg(v)}$, aflați măsura unghiului $AOB$.`,
    solution: lines(
      `Notăm $${ang('AOB')} = x$. Fiecare bisectoare înjumătățește unghiul: ${idx.map((i) => `$${ang(`AOM_${i}`)} = \\frac{x}{${2 ** i}}$`).join(', ')}.`,
      `$OM_${k}$ este în interiorul unghiului $AOM_1$, deci`,
      show(`${ang(`M_1OM_${k}`)} = \\frac{x}{2} - \\frac{x}{${den}} = \\frac{${num === 1 ? '' : num}x}{${den}} = ${deg(v)} \\Rightarrow x = ${deg(a)}`),
    ),
    verify: () => (a * num) / den === v && a < 180,
  }
}

/** n angles in degrees, natural numbers, around a point or on a straight angle (Testul 11, B.1). */
export function recConsecutive(rng: Rng): Made {
  const [S, n] = pick(rng, [[360, 3], [360, 5], [360, 9], [180, 3], [180, 5], [180, 8], [180, 9], [360, 15], [180, 15]] as [number, number][])
  const m = (S - (n * (n - 1)) / 2) / n
  const lo = Math.floor(S / n), hi = Math.ceil(S / n)
  const where = S === 360 ? 'formate în jurul unui punct' : 'adiacente, care formează împreună un unghi alungit,'
  return {
    text: `Măsurile a ${n} unghiuri ${where} sunt exprimate în grade prin numere naturale nenule, iar suma lor este $${S}^\\circ$. Calculați: a) valoarea maximă posibilă a măsurii celui mai mic dintre aceste unghiuri; b) valoarea minimă posibilă a măsurii celui mai mare dintre aceste unghiuri; c) măsurile celor ${n} unghiuri, știind că sunt exprimate prin numere naturale consecutive.`,
    solution: lines(
      `a) Cel mai mic unghi nu depășește media: $${n} \\cdot (\\text{cel mai mic}) \\le ${S}$, deci cel mai mic este cel mult $${S} : ${n}${S % n ? ` = ${Math.floor(S / n)}{,}\\ldots` : ''}$, adică cel mult $${deg(lo)}$${S % n ? '' : ' (când toate sunt egale)'}.`,
      `b) La fel, cel mai mare este cel puțin media: cel puțin $${deg(hi)}$.`,
      `c) Notăm cu $m$ cel mai mic: $m + (m + 1) + \\ldots + (m + ${n - 1}) = ${n}m + ${(n * (n - 1)) / 2} = ${S}$, deci $m = ${m}$: unghiurile au $${deg(m)}$, …, $${deg(m + n - 1)}$${n <= 5 ? ` (${Array.from({ length: n }, (_, i) => `$${deg(m + i)}$`).join(', ')})` : ''}.`,
    ),
    verify: () => Number.isInteger(m) && n * m + (n * (n - 1)) / 2 === S,
  }
}

/** A straight angle cut into n angles, all but the first consecutive; the angle of two bisectors given (Testul 13, A.4). */
export function recStraightConsec(rng: Rng): Made {
  for (;;) {
    const p = int(rng, 2, 4), q = p + 2 * int(rng, 1, 3), m = int(rng, 5, 30)
    const A = (i: number) => m + i - 2
    let V = (A(p) + A(q)) / 2
    for (let i = p + 1; i < q; i++) V += A(i)
    const used = Array.from({ length: q - 1 }, (_, i) => A(i + 2)).reduce((s, x) => s + x, 0)
    if (used >= 175 || !Number.isInteger(V)) continue
    const r = int(rng, p, q)
    const cm = q - p, K = V - cm * m
    return {
      text: `Un unghi alungit se împarte în $n$ unghiuri adiacente, notate $A_1, A_2, A_3, \\ldots, A_n$, în această ordine. Măsurile unghiurilor, cu excepția primului, sunt exprimate în grade prin numere naturale consecutive ($A_2$, $A_3$, … cresc cu câte $1^\\circ$). Dacă măsura unghiului format de bisectoarele unghiurilor $A_${p}$ și $A_${q}$ este egală cu $${deg(V)}$, atunci aflați măsura unghiului $A_${r}$.`,
      solution: lines(
        `Notăm $A_2 = m$; atunci $A_i = m + (i - 2)$ pentru $i \\ge 2$. Unghiul bisectoarelor cuprinde jumătate din $A_${p}$, unghiurile dintre ele și jumătate din $A_${q}$:`,
        show(`\\frac{A_${p} + A_${q}}{2} + ${Array.from({ length: q - p - 1 }, (_, i) => `A_${p + 1 + i}`).join(' + ')} = ${deg(V)}`),
        show(`\\frac{${A(p) - m === 0 ? 'm' : `m + ${A(p) - m}`} + m + ${A(q) - m}}{2} + ${Array.from({ length: q - p - 1 }, (_, i) => `(m + ${A(p + 1 + i) - m})`).join(' + ')} = ${cm}m + ${K} = ${V} \\Rightarrow m = ${m}`),
        `Deci $A_${r} = ${m} + ${r - 2} = ${deg(A(r))}$.`,
      ),
      fig: straightSketch(p, q),
      verify: () => cm * m + K === V && A(r) > 0,
    }
  }
}

/** A sketch without values (asked 11 Dec 2026): the straight angle cut into q + 1 equal-looking angles A₁ … Aₙ,
 *  the bisectors of A_p and A_q dashed, with an arc for the angle between them. Equal angles give nothing away. */
function straightSketch(p: number, q: number): Fig {
  const n = q + 1, step = 180 / n, R = 125
  const O: Pt = [150, 145]
  const sub = (s: string) => s.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[+d])
  const pts: Record<string, Pt> = { O }
  for (let i = 0; i <= n; i++) pts[`P${i}`] = onCircle(O, R, i * step)
  // the bisectors stop short of the names, which sit on the same direction further out
  pts.X = onCircle(O, 88, (p - 0.5) * step)
  pts.Y = onCircle(O, 88, (q - 0.5) * step)
  const l: Fig['l'] = { O: 's', X: '', Y: '' }
  for (let i = 0; i <= n; i++) l[`P${i}`] = ''
  const t = Array.from({ length: n }, (_, i) => {
    const [x, y] = onCircle(O, 108, (i + 0.5) * step)
    return { at: [x, y + 4] as Pt, s: i + 1 === n ? 'Aₙ' : sub(`A${i + 1}`), size: 12 }
  })
  return { w: 300, h: 165, p: pts, l, s: `P0-O-P${n} ${Array.from({ length: n - 1 }, (_, i) => `O-P${i + 1}`).join(' ')}`, d: 'O-X O-Y', ang: ['XOY'], t }
}

/** Four angles around O with relations between them; the angle of two bisectors (Testul 14, A.4). */
export function recFourProp(rng: Rng): Made {
  for (;;) {
    const k = int(rng, 2, 4), d = int(rng, 1, 8) * 10
    const [p, q] = pick(rng, [[5, 3], [3, 5], [4, 3], [3, 4], [5, 4], [2, 3], [3, 2], [5, 2], [7, 3]] as [number, number][])
    const t = ((360 - d) * q) / (q * (2 + k) + p * k)
    if (!Number.isInteger(t) || (p * k * t) % q) continue
    const AOD = t, COD = k * t, BOC = t + d, AOB = (p * k * t) / q
    if ([AOD, COD, BOC, AOB].some((x) => x <= 0 || x >= 180)) continue
    const res = (AOB + AOD) / 2
    return {
      text: `Fie unghiurile $AOB$, $BOC$, $COD$ și $DOA$ în jurul punctului $O$, astfel încât măsura unghiului $AOD$ este ${k === 2 ? 'jumătate' : k === 3 ? 'o treime' : 'un sfert'} din măsura unghiului $COD$ și măsura unghiului $BOC$ este cu $${deg(d)}$ mai mare decât măsura unghiului $AOD$. Dacă măsurile unghiurilor $AOB$ și $COD$ sunt direct proporționale cu numerele $${p}$ și $${q}$, aflați măsurile celor patru unghiuri și măsura unghiului determinat de bisectoarele unghiurilor $AOB$ și $AOD$.`,
      solution: lines(
        `Notăm $${ang('AOD')} = x$. Atunci $${ang('COD')} = ${k}x$, $${ang('BOC')} = x + ${d}^\\circ$, iar $\\frac{${ang('AOB')}}{${p}} = \\frac{${k}x}{${q}}$, deci $${ang('AOB')} = ${fx(p * k, q)}$.`,
        show(`x + ${k}x + x + ${d} + ${fx(p * k, q)} = 360 \\Rightarrow ${fx(q * (2 + k) + p * k, q)} = ${360 - d} \\Rightarrow x = ${t}`),
        `$${ang('AOD')} = ${deg(AOD)}$, $${ang('COD')} = ${deg(COD)}$, $${ang('BOC')} = ${deg(BOC)}$, $${ang('AOB')} = ${deg(AOB)}$.`,
        `Unghiurile $AOB$ și $AOD$ sunt adiacente (latura comună $OA$), deci unghiul bisectoarelor lor este $\\frac{${ang('AOB')} + ${ang('AOD')}}{2} = \\frac{${deg(AOB)} + ${deg(AOD)}}{2} = ${deg(res)}$.`,
      ),
      fig: raysFig({ A: 90, B: 90 - AOB, C: 90 - AOB - BOC, D: 90 + AOD }),
      verify: () => AOD + COD + BOC + AOB === 360 && q * AOB === p * COD,
    }
  }
}

// ================= Cercul (vi-lines-circle) =================

/** Two secant circles: the segment AB cut on O1O2 (Testul 11, A.7). */
export function recSecantSegment(rng: Rng): Made {
  for (;;) {
    const r1 = int(rng, 2, 9), r2 = rng() < 0.4 ? r1 : int(rng, 2, 9)
    const d = int(rng, Math.max(r1, r2) + 1, r1 + r2 - 1)
    if (d >= r1 + r2) continue
    const ab = r1 + r2 - d
    const fig = plane({ 'O₁': [0, 0], 'O₂': [d, 0], A: [d - r2, 0], B: [r1, 0] }, 260, { c: [{ at: [0, 0], r: r1 }, { at: [d, 0], r: r2 }], s: 'O₁-O₂', dot: 'O₁ O₂ A B' })
    return {
      text: `Cercurile $\\mathcal{C}_1(O_1, ${r1}\\text{ cm})$ și $\\mathcal{C}_2(O_2, ${r2}\\text{ cm})$ au distanța dintre centre $O_1O_2 = ${d}$ cm. Segmentul $O_1O_2$ intersectează cercul $\\mathcal{C}_2$ în punctul $A$ și cercul $\\mathcal{C}_1$ în punctul $B$. a) Ce poziție au cele două cercuri? b) Calculați lungimea segmentului $AB$.`,
      solution: lines(
        `a) $${Math.abs(r1 - r2)} < ${d} < ${r1 + r2}$, adică $|r_1 - r_2| < O_1O_2 < r_1 + r_2$: cercurile sunt secante.`,
        `b) $O_1B = ${r1}$ cm și $O_2A = ${r2}$ cm (raze), deci $O_1A = ${d} - ${r2} = ${d - r2}$ cm. Punctele sunt în ordinea $O_1$, $A$, $B$, $O_2$:`,
        show(`AB = O_1B - O_1A = ${r1} - ${d - r2} = ${ab}\\text{ cm}`),
      ),
      fig,
      verify: () => ab > 0 && d - r2 > 0 && d - r2 < r1,
    }
  }
}

/** Radii written with x: tangent circles (Testul 7, 6; p. 195, ex. 10). */
export function recTangentX(rng: Rng): Made {
  for (;;) {
    const x0 = int(rng, 2, 9), p = int(rng, 2, 5), s = int(rng, 1, p - 1), q = int(rng, -3, 5)
    const r1 = p * x0 + q, r2 = s * x0
    if (r1 <= 0 || r1 === r2 || q === 0) continue
    const inner = rng() < 0.6
    const d = inner ? Math.abs(r1 - r2) : r1 + r2
    // all natural x with positive radii and the same position
    const sols: number[] = []
    for (let x = 1; x <= 60; x++) {
      const a = p * x + q, b = s * x
      if (a > 0 && b > 0 && (inner ? Math.abs(a - b) === d : a + b === d)) sols.push(x)
    }
    if (!sols.includes(x0)) continue
    const eqs = inner
      ? [`${lin(p - s, q)} = ${d} \\Rightarrow x = ${(d - q) / (p - s)}`, `${lin(p - s, q)} = -${d} \\Rightarrow x = ${(-d - q) / (p - s)}`]
      : [`${lin(p + s, q)} = ${d} \\Rightarrow x = ${(d - q) / (p + s)}`]
    return {
      text: `Se dau cercurile $\\mathcal{C}_1(O_1, r_1 = ${lin(p, q)})$ și $\\mathcal{C}_2(O_2, r_2 = ${lin(s, 0)})$, cu lungimile în centimetri și $x$ număr natural. Aflați valoarea lui $x$, știind că $O_1O_2 = ${d}$ cm și că cercurile sunt tangente ${inner ? 'interior' : 'exterior'}.`,
      solution: lines(
        inner ? `Tangente interior: distanța dintre centre este diferența razelor, $|r_1 - r_2| = ${d}$, unde $r_1 - r_2 = ${lin(p - s, q)}$.` : `Tangente exterior: $r_1 + r_2 = ${d}$, adică $${lin(p + s, q)} = ${d}$.`,
        ...eqs.map((e) => show(e)),
        `Convine doar un număr natural pentru care ambele raze sunt pozitive: $x = ${sols.join('$ sau $x = ')}$ (razele $${sols.map((x) => `${p * x + q}$ cm și $${s * x}`).join('$ cm; $')}$ cm).`,
      ),
      verify: () => sols.length >= 1 && (inner ? Math.abs(r1 - r2) === d : r1 + r2 === d),
      noFig: true,
    }
  }
}

/** M the midpoint of the semicircle AB, N of the arc BM, P on the arc AM: PON and BOM inversely proportional (Testul 14, A.2). */
export function recArcMid(rng: Rng): Made {
  const [p, q] = pick(rng, [[5, 6], [6, 5], [3, 4], [5, 4], [6, 7], [9, 10], [10, 9], [5, 3], [7, 6]] as [number, number][])
  const pon = (90 * q) / p
  if (!Number.isInteger(pon) || pon <= 45 || pon >= 135) return recArcMid(rng)
  const mp = pon - 45
  const O: Pt = [110, 110], R = 85
  const pts: Record<string, Pt> = { O }
  const dirs: Record<string, number> = { A: 180, B: 0, M: 90, N: 45, P: 45 + pon }
  for (const [n, d] of Object.entries(dirs)) pts[n] = onCircle(O, R, d)
  const fig: Fig = { w: 220, h: 220, p: pts, c: [{ at: 'O', r: R }], s: 'A-O-B O-M O-N O-P', dot: 'O A B M N P', t: [{ at: [O[0] + 4, O[1] + 18], s: 'O', italic: true, size: 14 }], l: { O: '' } }
  return {
    text: `Se consideră un cerc $\\mathcal{C}(O, r)$ și punctele $A$ și $B$ diametral opuse. Se notează cu $M$ mijlocul unuia dintre arcele $${arc('AB')}$ și cu $N$ mijlocul arcului mic $${arc('BM')}$. Dacă $P$ este un punct situat pe arcul mic $${arc('AM')}$, astfel încât măsurile unghiurilor $PON$ și $BOM$ sunt invers proporționale cu numerele $${p}$ și $${q}$, aflați măsura arcului mic $${arc('MP')}$.`,
    solution: lines(
      `Arcul $AB$ este semicerc ($180^\\circ$), iar $M$ este mijlocul lui: $${ang('BOM')} = 90^\\circ$. $N$ este mijlocul arcului $BM$: $${ang('MON')} = 45^\\circ$.`,
      `Invers proporționale: $${p} \\cdot ${ang('PON')} = ${q} \\cdot ${ang('BOM')} = ${q * 90}^\\circ$, deci $${ang('PON')} = ${deg(pon)}$.`,
      `$OM$ este în interiorul unghiului $PON$: $${ang('POM')} = ${deg(pon)} - 45^\\circ = ${deg(mp)}$, deci $${arc('MP')} = ${deg(mp)}$.`,
    ),
    fig,
    verify: () => p * pon === q * 90 && mp > 0 && mp < 90,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vi-book-rec-angles', label: 'Unghiuri: probleme din testele recapitulative (Mate 2000+)', topic: 'Geometrie', joins: 'vi-angles',
    forms: {
      1: [recVertBis, recBisAdjSupp, recAdjComp, recConcurrent],
      2: [recAround, recNonAdjSupp, recBisChain, recConsecutive],
      3: [recStraightConsec, recFourProp],
    },
  },
  {
    id: 'vi-book-rec-circle', label: 'Cercul: probleme din testele recapitulative (Mate 2000+)', topic: 'Geometrie', joins: 'vi-lines-circle',
    forms: {
      1: [recSecantSegment],
      2: [recTangentX],
      3: [recArcMid],
    },
  },
]
