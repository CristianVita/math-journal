// Grade VII after the workbook "Mate 2000+ Consolidare" (Paralela 45), the last part of the first semester:
// pp. 151-153 "Modele de teste pentru evaluarea finala" (tests 1-2), pp. 154-155 "Teste recapitulative" (tests 1-4),
// pp. 156-157 "Probleme pentru performanta scolara si pregatirea olimpiadelor" (ex. 1-14).
// Kinds join the existing lessons (`joins`): the quadrilaterals (rhombus, parallelogram, trapezoid, areas, square,
// midline), the inscribed angle and the roots. The multiple-choice parts (Subiectul I and II of the models) became
// open exercises without the answers a)-d) (levels 2); the recapitulative tests and the olympiad problems are level 3
// (the ones with a direct calculation, level 2). Algebra of the tests is almost all covered by grade7m2000e/h/i;
// only what is new is written here (a sum of roots that is a power of a Pythagorean number, the sum of periodic roots).
// Left out: every pure proof (p. 152 ex. 4-6, p. 153 ex. 4, 6, p. 154 ex. 4, p. 155 ex. 4, 6, p. 156 ex. 3-5, 8, 9,
// p. 157 ex. 12-14), p. 151 test 1 II.4 (book mistake: AOB = 120 degrees gives 16 + 8√3, the answer d) 24 cm is for 60 degrees),
// p. 153 test 2 II.5 (the angle EAF is always 60 degrees, answer c): AEF is equilateral for any parallelogram). The proofs that
// have numeric variants became them: p. 156 ex. 1, 2, 6, 7, 10; p. 157 ex. 11. Each form names its page.
// Book mistakes: only p. 151 test 1 II.4 (above); the rest agrees with the answers pp. 200-203 (p. 156 ex. 2 needs AC perpendicular to BD for CM = (AB + CD) / 2, the statement has it).
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, pick, type Rng } from './tex'
import { close, lines } from './grade7puisor5'
import { foot, meet, mid, plane, type Fig, type Pt } from '../models/figure'

type Pts = Record<string, Pt>
type More = Omit<Fig, 'w' | 'h' | 'p'>
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
/** 12, 7{,}5 */
const fmt = (x: number) => {
  const r = Math.round(x * 100) / 100
  return Number.isInteger(r) ? `${r}` : `${r}`.replace('.', '{,}')
}
const ang = (s: string) => `\\angle ${s}`
const deg = (x: number) => `${fmt(x)}^\\circ`
const arc = (s: string) => `\\overset{\\frown}{${s}}`
const fr = (p: number, q: number) => {
  const g = gcd(p, q)
  return q / g === 1 ? `${p / g}` : `\\frac{${p / g}}{${q / g}}`
}
const sq3 = Math.sqrt(3)
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const angAt = (u: Pt, w: Pt, v: Pt) => {
  const t = Math.atan2(u[1] - w[1], u[0] - w[0]) - Math.atan2(v[1] - w[1], v[0] - w[0])
  const d = Math.abs((t * 180) / Math.PI) % 360
  return d > 180 ? 360 - d : d
}
const angOf = (p: Pts, n: string) => angAt(p[n[0]], p[n[1]], p[n[2]])
const polyArea = (pts: Pt[]) => Math.abs(pts.reduce((s, q, i) => { const r = pts[(i + 1) % pts.length]; return s + q[0] * r[1] - r[0] * q[1] }, 0)) / 2
const rad = (d: number) => (d * Math.PI) / 180
/** a plane figure at most about 130 px high and 170 px wide */
function draw(p: Pts, more: More = {}): Fig {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return plane(p, Math.round(clamp(20 + 125 / aspect, 48, 170)), more)
}
const circ = (r: number, dirs: Record<string, number>): Pts => {
  const p: Pts = { O: [0, 0] }
  for (const [n, d] of Object.entries(dirs)) p[n] = [r * Math.cos(rad(d)), r * Math.sin(rad(d))]
  return p
}
const TRIPLES: [number, number, number][] = []
for (let x = 3; x <= 60; x++) for (let y = 3; y <= 60; y++) { const z = Math.round(Math.hypot(x, y)); if (z * z === x * x + y * y) TRIPLES.push([x, y, z]) }
const triple = (rng: Rng, ok: (t: [number, number, number]) => boolean) => pick(rng, TRIPLES.filter(ok))
const rect = (a: number, b: number): Pts => ({ A: [0, 0], B: [a, 0], C: [a, b], D: [0, b] })
const sqr = (a: number) => rect(a, a)

// ───────────────────────────── rhombus ─────────────────────────────

/** p. 151, test 1, II.3; p. 153, test 2, II.2: a rhombus with a 120 degree angle and a diagonal */
export function rhombusDiag(rng: Rng): Made {
  const s = int(rng, 2, 30), v = pick(rng, [0, 1, 2])
  const given = ['ABC', 'ADC', 'BAD'][v], g = v === 2 ? 60 : 120
  const p: Pts = { A: [0, 0], B: [s / 2, (s * sq3) / 2], C: [1.5 * s, (s * sq3) / 2], D: [s, 0] }
  return {
    text: `În rombul $ABCD$ se cunosc $${ang(given)} = ${g}^\\circ$ și diagonala $BD = ${s}$ cm. Aflați lungimea laturii, perimetrul rombului și lungimea diagonalei $AC$.`,
    solution: lines(
      v === 2 ? '' : `Unghiurile alăturate ale rombului sunt suplementare: $${ang('BAD')} = 180^\\circ - ${g}^\\circ = 60^\\circ$.`,
      `Triunghiul $ABD$ este isoscel ($AB = AD$) și are un unghi de $60^\\circ$, deci este echilateral: $AB = AD = BD = ${s}$ cm.`,
      `$P_{ABCD} = 4 \\cdot ${s} = ${4 * s}$ cm.`,
      `Diagonalele rombului sunt perpendiculare și se înjumătățesc; $\\{O\\} = AC \\cap BD$, $OB = ${fmt(s / 2)}$ cm. Din teorema lui Pitagora în triunghiul $AOB$: $AO^2 = ${s}^2 - ${fmt(s / 2)}^2 = ${fmt((3 * s * s) / 4)}$, deci $AO = ${fmt(s / 2)}\\sqrt{3}$ cm și $AC = 2 \\cdot AO = ${s}\\sqrt{3}$ cm.`,
    ),
    verify: () => close(dist(p.A, p.B), s) && close(dist(p.A, p.D), s) && close(dist(p.B, p.D), s) && close(dist(p.A, p.C), s * sq3) && close(angOf(p, given), g) && close(dist(p.B, p.C), s),
    fig: draw(p, { s: 'A-B-C-D-A B-D A-C', ang: [given] }),
  }
}

/** p. 155, test 4, ex. 4 (numbers): the midpoints of the sides of a rectangle form a rhombus */
export function rectMidpoints(rng: Rng): Made {
  const [x, y, z] = triple(rng, (t) => t[0] <= 30 && t[1] <= 30)
  const [a, b] = rng() < 0.5 ? [2 * x, 2 * y] : [2 * y, 2 * x]
  const p = rect(a, b)
  p.M = mid(p.A, p.B); p.N = mid(p.B, p.C); p.P = mid(p.C, p.D); p.Q = mid(p.D, p.A)
  return {
    text: `Fie dreptunghiul $ABCD$ cu $AB = ${a}$ cm și $BC = ${b}$ cm, iar $M$, $N$, $P$, $Q$ mijloacele laturilor $AB$, $BC$, $CD$, respectiv $DA$. Aflați natura patrulaterului $MNPQ$, perimetrul și aria lui.`,
    solution: lines(
      '$MN$, $NP$, $PQ$ și $QM$ sunt linii mijlocii în triunghiurile $ABC$, $BCD$, $CDA$, respectiv $DAB$: $MN = PQ = AC : 2$ și $NP = QM = BD : 2$. Diagonalele dreptunghiului sunt congruente, $AC = BD$, deci cele patru laturi sunt congruente: $MNPQ$ este romb.',
      `$AC^2 = AB^2 + BC^2 = ${a}^2 + ${b}^2 = ${a * a + b * b}$, deci $AC = ${2 * z}$ cm și latura rombului este $${2 * z} : 2 = ${z}$ cm. $P_{MNPQ} = 4 \\cdot ${z} = ${4 * z}$ cm.`,
      `Cele patru triunghiuri din colțuri sunt dreptunghice, cu catetele $${fmt(a / 2)}$ cm și $${fmt(b / 2)}$ cm, fiecare cu aria $${fmt(a / 2)} \\cdot ${fmt(b / 2)} : 2 = ${fmt((a * b) / 8)}$ cm$^2$. $\\mathcal{A}_{MNPQ} = ${a} \\cdot ${b} - 4 \\cdot ${fmt((a * b) / 8)} = ${fmt((a * b) / 2)}$ cm$^2$.`,
    ),
    verify: () => [[p.M, p.N], [p.N, p.P], [p.P, p.Q], [p.Q, p.M]].every(([u, w]) => close(dist(u, w), z)) && close(polyArea([p.M, p.N, p.P, p.Q]), (a * b) / 2),
    fig: draw(p, { s: 'A-B-C-D-A M-N-P-Q-M' }),
  }
}

/** p. 156, ex. 6: AQMN is a rhombus, with numbers */
export function rhombusInIsosceles(rng: Rng): Made {
  const k = int(rng, 2, 25), h = (k * sq3) / 2
  const p: Pts = { A: [0, k], B: [-k * sq3, 0], C: [k * sq3, 0], N: [0, 0], M: [h, k / 2], P: [h, 0] }
  p.Q = meet(p.M, p.P, p.A, p.B)
  return {
    text: `În triunghiul isoscel $ABC$ cu $AB = AC = ${2 * k}$ cm și $${ang('BAC')} = 120^\\circ$, punctele $M$ și $N$ sunt mijloacele laturilor $AC$, respectiv $BC$. Perpendiculara din $M$ pe $BC$ ($P \\in BC$) intersectează dreapta $AB$ în punctul $Q$. Calculați lungimile $AN$ și $MN$, perimetrul patrulaterului $AQMN$ și măsura unghiului $QAN$.`,
    solution: lines(
      `Triunghiul $ABC$ este isoscel, deci mediana $AN$ este și bisectoare, și înălțime: $${ang('BAN')} = 60^\\circ$, $AN \\perp BC$, iar $${ang('B')} = (180^\\circ - 120^\\circ) : 2 = 30^\\circ$.`,
      `În triunghiul $ABN$, dreptunghic în $N$, cateta opusă unghiului de $30^\\circ$ este jumătate din ipotenuză: $AN = AB : 2 = ${k}$ cm.`,
      `$MN$ este linie mijlocie în triunghiul $ABC$: $MN = AB : 2 = ${k}$ cm și $MN \\parallel AB$, deci $MN \\parallel AQ$.`,
      `$AN \\perp BC$ și $MQ \\perp BC$, deci $AN \\parallel MQ$. Patrulaterul $AQMN$ are laturile opuse paralele: este paralelogram, cu $AQ = MN = ${k}$ cm și $QM = AN = ${k}$ cm. Cum $AN = MN$, este romb: $P_{AQMN} = 4 \\cdot ${k} = ${4 * k}$ cm.`,
      `$Q$ se află pe prelungirea lui $BA$, dincolo de $A$: $${ang('QAN')} = 180^\\circ - ${ang('BAN')} = 120^\\circ$.`,
    ),
    verify: () => close(dist(p.A, p.N), k) && close(dist(p.M, p.N), k) && close(dist(p.A, p.Q), k) && close(dist(p.Q, p.M), k) && close(angAt(p.Q, p.A, p.N), 120) && close(angOf(p, 'BAC'), 120),
    fig: draw(p, { s: 'A-B-C-A A-Q Q-P A-N M-N', ra: ['ANC', 'QPC'] }),
  }
}

/** p. 157, ex. 11: AME equilateral, the triangle is 120-30-30 */
export function isoscelesAME(rng: Rng): Made {
  const k = int(rng, 2, 25), h = (k * sq3) / 2
  const p: Pts = { A: [0, k], B: [-k * sq3, 0], C: [k * sq3, 0], D: [0, 0] }
  p.M = mid(p.A, p.B)
  p.E = meet(p.M, [p.M[0], p.M[1] + 1], p.A, p.C)
  return {
    text: `În triunghiul isoscel $ABC$, cu $AB = AC = ${2 * k}$ cm, $M$ este mijlocul laturii $AB$. Paralela prin $M$ la înălțimea $AD$ a triunghiului intersectează dreapta $AC$ în $E$. Știind că triunghiul $AME$ este echilateral, aflați: a) măsurile unghiurilor triunghiului $ABC$; b) lungimile $AE$ și $CE$; c) aria triunghiului $ABC$ și aria patrulaterului $AEMD$.`,
    solution: lines(
      `$${ang('AME')} = 60^\\circ$ și $ME \\parallel AD$, deci $${ang('BAD')} = ${ang('AME')} = 60^\\circ$ (alterne interne, secanta $AB$). Înălțimea $AD$ este și bisectoare: $${ang('BAC')} = 2 \\cdot 60^\\circ = 120^\\circ$, iar $${ang('B')} = ${ang('C')} = (180^\\circ - 120^\\circ) : 2 = 30^\\circ$.`,
      `$AE = AM = AB : 2 = ${k}$ cm (triunghiul $AME$ este echilateral). Cum $${ang('MAE')} = 60^\\circ = 180^\\circ - ${ang('BAC')}$, punctul $E$ este pe prelungirea lui $CA$, dincolo de $A$: $CE = CA + AE = ${2 * k} + ${k} = ${3 * k}$ cm.`,
      `În triunghiul $ABD$, dreptunghic în $D$, cu $${ang('B')} = 30^\\circ$: $AD = AB : 2 = ${k}$ cm. $AEMD$ este paralelogram ($ME \\parallel AD$, $MD \\parallel AC$ - linie mijlocie) cu $AE = EM$, deci romb de latură ${k} cm și unghi de $60^\\circ$: $\\mathcal{A}_{AEMD} = ${k} \\cdot ${k} \\cdot \\sin 60^\\circ = ${k * k}\\sqrt{3} : 2$ cm$^2$, adică jumătate din $\\mathcal{A}_{ABC} = \\dfrac{1}{2} \\cdot ${2 * k} \\cdot ${2 * k} \\cdot \\sin 120^\\circ = ${k * k}\\sqrt{3}$ cm$^2$.`,
    ),
    verify: () => {
      void h
      return close(dist(p.A, p.E), k) && close(dist(p.C, p.E), 3 * k) && close(dist(p.M, p.E), k) && close(angOf(p, 'BAC'), 120)
        && close(polyArea([p.A, p.E, p.M, p.D]), (k * k * sq3) / 2) && close(polyArea([p.A, p.B, p.C]), k * k * sq3)
    },
    fig: draw(p, { s: 'A-B-C-A C-A-E E-M M-D A-D' }),
  }
}

// ───────────────────────────── parallelogram ─────────────────────────────

/** p. 151, test 1, II.2: the areas of the four triangles cut by the diagonals */
export function parallelogramAOB(rng: Rng): Made {
  const S = int(rng, 6, 80), fwd = rng() < 0.5
  const base: Pts = { A: [0, 0], B: [6, 0], C: [8, 4], D: [2, 4] }
  const f = Math.sqrt(S / 6)
  const p: Pts = Object.fromEntries(Object.entries(base).map(([n, q]) => [n, [q[0] * f, q[1] * f] as Pt]))
  p.O = mid(p.A, p.C)
  const cm2 = '\\text{ cm}^2'
  return {
    text: fwd
      ? `În paralelogramul $ABCD$, cu $\\{O\\} = AC \\cap BD$, aria triunghiului $AOB$ este egală cu $${S}${cm2}$. Aflați aria paralelogramului $ABCD$ și aria triunghiului $ABC$.`
      : `În paralelogramul $ABCD$, cu $\\{O\\} = AC \\cap BD$, aria paralelogramului este de $${4 * S}${cm2}$. Aflați aria triunghiului $AOB$ și aria triunghiului $ABD$.`,
    solution: lines(
      'Diagonalele paralelogramului se înjumătățesc, deci $AO = OC$ și $BO = OD$. Triunghiurile $AOB$, $BOC$, $COD$ și $DOA$ au bazele congruente și aceeași înălțime, deci au arii egale, iar suma lor este aria paralelogramului.',
      fwd
        ? `$\\mathcal{A}_{ABCD} = 4 \\cdot \\mathcal{A}_{AOB} = 4 \\cdot ${S} = ${4 * S}${cm2}$. Diagonala $AC$ împarte paralelogramul în două triunghiuri congruente: $\\mathcal{A}_{ABC} = ${4 * S} : 2 = ${2 * S}${cm2}$.`
        : `$\\mathcal{A}_{AOB} = ${4 * S} : 4 = ${S}${cm2}$. Diagonala $BD$ împarte paralelogramul în două triunghiuri congruente: $\\mathcal{A}_{ABD} = ${4 * S} : 2 = ${2 * S}${cm2}$.`,
    ),
    verify: () => close(polyArea([p.A, p.B, p.C, p.D]), 4 * S) && close(polyArea([p.A, p.O, p.B]), S) && close(polyArea([p.A, p.B, p.C]), 2 * S) && close(polyArea([p.A, p.B, p.D]), 2 * S),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D', dot: 'O' }),
  }
}

/** p. 153, test 2, II.3: BD perpendicular to AD in a parallelogram with an angle of 120 degrees */
export function parallelogramPerp(rng: Rng): Made {
  const k = int(rng, 2, 25)
  const p: Pts = { A: [0, 0], B: [k, k * sq3], C: [2 * k, k * sq3], D: [k, 0] }
  return {
    text: `În paralelogramul $ABCD$, diagonala $BD$ este perpendiculară pe latura $AD$, $${ang('ABC')} = 120^\\circ$ și $AB = ${2 * k}$ cm. Calculați perimetrul și aria paralelogramului.`,
    solution: lines(
      `Unghiurile alăturate ale paralelogramului sunt suplementare: $${ang('BAD')} = 180^\\circ - 120^\\circ = 60^\\circ$.`,
      `Triunghiul $ABD$ este dreptunghic în $D$, deci $${ang('ABD')} = 90^\\circ - 60^\\circ = 30^\\circ$ și $AD = AB : 2 = ${k}$ cm.`,
      `$BD^2 = AB^2 - AD^2 = ${4 * k * k} - ${k * k} = ${3 * k * k}$, deci $BD = ${k}\\sqrt{3}$ cm.`,
      `$BC = AD = ${k}$ cm și $CD = AB = ${2 * k}$ cm, deci $P_{ABCD} = 2 \\cdot (${2 * k} + ${k}) = ${6 * k}$ cm.`,
      `Cum $BD \\perp AD$, $BD$ este înălțimea corespunzătoare bazei $AD$: $\\mathcal{A}_{ABCD} = AD \\cdot BD = ${k} \\cdot ${k}\\sqrt{3} = ${k * k}\\sqrt{3}$ cm$^2$.`,
    ),
    verify: () => close(dist(p.A, p.B), 2 * k) && close(angOf(p, 'ABC'), 120) && close(angOf(p, 'ADB'), 90) && close(2 * (dist(p.A, p.B) + dist(p.A, p.D)), 6 * k) && close(polyArea([p.A, p.B, p.C, p.D]), k * k * sq3),
    fig: draw(p, { s: 'A-B-C-D-A B-D', ra: ['ADB'], ang: ['ABC'] }),
  }
}

/** p. 156, ex. 7: 3 BD = 2 AD and the angle ADB = 60, so AC = 2 AB */
export function parallelogramRatio(rng: Rng): Made {
  const k = int(rng, 2, 20)
  const p: Pts = { A: [0, 0], B: [2 * k, k * sq3], C: [5 * k, k * sq3], D: [3 * k, 0] }
  return {
    text: `În paralelogramul $ABCD$ se știe că $3 \\cdot BD = 2 \\cdot AD = ${6 * k}$ cm și $${ang('ADB')} = 60^\\circ$. Calculați lungimile $AB$ și $AC$ și verificați că $AC = 2 \\cdot AB$.`,
    solution: lines(
      `$BD = ${6 * k} : 3 = ${2 * k}$ cm și $AD = ${6 * k} : 2 = ${3 * k}$ cm. Fie $BE \\perp AD$, $E \\in AD$. În triunghiul $DBE$ (dreptunghic în $E$) avem $${ang('BDE')} = 60^\\circ$, deci $${ang('DBE')} = 30^\\circ$ și $DE = BD : 2 = ${k}$ cm; $BE^2 = ${4 * k * k} - ${k * k} = ${3 * k * k}$, adică $BE = ${k}\\sqrt{3}$ cm.`,
      `$AE = AD - DE = ${3 * k} - ${k} = ${2 * k}$ cm, iar $AB^2 = AE^2 + BE^2 = ${4 * k * k} + ${3 * k * k} = ${7 * k * k}$, deci $AB = ${k}\\sqrt{7}$ cm.`,
      `Fie $CF \\perp AD$, $F$ pe dreapta $AD$. $BCFE$ este dreptunghi, deci $EF = BC = ${3 * k}$ cm și $CF = BE = ${k}\\sqrt{3}$ cm; $AF = AE + EF = ${5 * k}$ cm. $AC^2 = AF^2 + CF^2 = ${25 * k * k} + ${3 * k * k} = ${28 * k * k}$, deci $AC = ${2 * k}\\sqrt{7}$ cm $= 2 \\cdot AB$.`,
    ),
    verify: () => close(3 * dist(p.B, p.D), 2 * dist(p.A, p.D)) && close(angOf(p, 'ADB'), 60) && close(dist(p.A, p.B), k * Math.sqrt(7)) && close(dist(p.A, p.C), 2 * dist(p.A, p.B)) && close(dist(p.A, p.D), 3 * k),
    fig: draw(p, { s: 'A-B-C-D-A B-D A-C', ang: ['ADB'] }),
  }
}

// ───────────────────────────── midline ─────────────────────────────

/** p. 154, test 1, ex. 4 and p. 155, test 3, ex. 6, with numbers: the midpoints of the sides of a quadrilateral */
export function varignon(rng: Rng): Made {
  const d1 = int(rng, 6, 40), same = rng() < 0.5, d2 = same ? d1 : int(rng, 6, 40)
  const th = rad(int(rng, 55, 125)), pa = d1 * (0.3 + 0.4 * rng()), pb = d2 * (0.3 + 0.4 * rng())
  const v: Pt = [Math.cos(th), Math.sin(th)]
  const p: Pts = { A: [-pa, 0], C: [d1 - pa, 0], B: [-pb * v[0], -pb * v[1]], D: [(d2 - pb) * v[0], (d2 - pb) * v[1]] }
  p.M = mid(p.A, p.B); p.N = mid(p.B, p.C); p.P = mid(p.C, p.D); p.Q = mid(p.D, p.A)
  const per = dist(p.M, p.N) + dist(p.N, p.P) + dist(p.P, p.Q) + dist(p.Q, p.M)
  return {
    text: `Fie $ABCD$ un patrulater convex cu $AC = ${d1}$ cm și $BD = ${d2}$ cm, iar $M$, $N$, $P$, $Q$ mijloacele laturilor $AB$, $BC$, $CD$, respectiv $DA$. Aflați natura patrulaterului $MNPQ$ și perimetrul lui.`,
    solution: lines(
      '$MN$ este linie mijlocie în triunghiul $ABC$: $MN \\parallel AC$ și $MN = AC : 2$. $PQ$ este linie mijlocie în triunghiul $ADC$: $PQ \\parallel AC$ și $PQ = AC : 2$. Deci $MN \\parallel PQ$ și $MN = PQ$: $MNPQ$ este paralelogram.',
      `La fel, $NP$ și $QM$ sunt linii mijlocii în triunghiurile $BCD$ și $BAD$: $NP = QM = BD : 2 = ${fmt(d2 / 2)}$ cm, iar $MN = PQ = AC : 2 = ${fmt(d1 / 2)}$ cm.`,
      same ? `Cum $AC = BD$, laturile alăturate $MN$ și $NP$ sunt congruente: $MNPQ$ este romb.` : '',
      `$P_{MNPQ} = 2 \\cdot (${fmt(d1 / 2)} + ${fmt(d2 / 2)}) = AC + BD = ${d1 + d2}$ cm.`,
    ),
    verify: () => close(per, d1 + d2) && close(dist(p.A, p.C), d1) && close(dist(p.B, p.D), d2) && (!same || close(dist(p.M, p.N), dist(p.N, p.P))),
    fig: draw(p, { s: 'A-B-C-D-A M-N-P-Q-M', d: 'A-C B-D' }),
  }
}

// ───────────────────────────── trapezoids ─────────────────────────────

/** p. 153, test 2, II.1: the midline and a base */
export function midlineBase(rng: Rng): Made {
  const m = int(rng, 6, 40), b = int(rng, 2, m - 1), g = 2 * m - b, askSmall = rng() < 0.5
  const p: Pts = { A: [0, 0], B: [g, 0], C: [0.3 * (g - b) + b, g / 3], D: [0.3 * (g - b), g / 3] }
  p.M = mid(p.A, p.D); p.N = mid(p.B, p.C)
  return {
    text: askSmall
      ? `Un trapez are linia mijlocie de ${m} cm, iar baza mare de ${g} cm. Aflați lungimea bazei mici.`
      : `Un trapez are linia mijlocie de ${m} cm, iar baza mică de ${b} cm. Aflați lungimea bazei mari.`,
    solution: lines(
      `Linia mijlocie a trapezului este media aritmetică a bazelor: $MN = \\dfrac{AB + CD}{2}$, deci $AB + CD = 2 \\cdot ${m} = ${2 * m}$ cm.`,
      askSmall ? `$CD = ${2 * m} - ${g} = ${b}$ cm.` : `$AB = ${2 * m} - ${b} = ${g}$ cm.`,
    ),
    verify: () => close(dist(p.M, p.N), m) && close(dist(p.A, p.B) + dist(p.C, p.D), 2 * m),
    fig: draw(p, { s: 'A-B-C-D-A M-N' }),
  }
}

/** p. 151, test 1, II.5: a right trapezoid with an angle of 45 degrees */
export function rightTrapezoid45(rng: Rng): Made {
  const h = int(rng, 4, 30), c = int(rng, 3, 30)
  const p: Pts = { A: [0, 0], B: [c + h, 0], C: [c, h], D: [0, h], E: [c, 0] }
  return {
    text: `În trapezul dreptunghic $ABCD$, cu $AB \\parallel CD$, $AB > CD$, $${ang('A')} = ${ang('D')} = 90^\\circ$ și $${ang('ABC')} = 45^\\circ$, se cunosc $AD = ${h}$ cm și $CD = ${c}$ cm. Aflați lungimea bazei mari $AB$ și aria trapezului.`,
    solution: lines(
      `Ducem $CE \\perp AB$, $E \\in AB$. $AECD$ este dreptunghi, deci $AE = CD = ${c}$ cm și $CE = AD = ${h}$ cm.`,
      `Triunghiul $BEC$ este dreptunghic în $E$ și $${ang('B')} = 45^\\circ$, deci $${ang('BCE')} = 45^\\circ$: este isoscel și $BE = CE = ${h}$ cm.`,
      `$AB = AE + EB = ${c} + ${h} = ${c + h}$ cm.`,
      `$\\mathcal{A}_{ABCD} = \\dfrac{(AB + CD) \\cdot AD}{2} = \\dfrac{(${c + h} + ${c}) \\cdot ${h}}{2} = ${fmt(((2 * c + h) * h) / 2)}$ cm$^2$.`,
    ),
    verify: () => close(angOf(p, 'ABC'), 45) && close(dist(p.A, p.B), c + h) && close(polyArea([p.A, p.B, p.C, p.D]), ((2 * c + h) * h) / 2),
    fig: draw(p, { s: 'A-B-C-D-A', d: 'C-E', ang: ['ABC'], ra: ['BAD'] }),
  }
}

/** p. 153, test 2, II.4: the diagonal AC perpendicular to BC in a right trapezoid */
export function perpDiagonalTrapezoid(rng: Rng): Made {
  const k = int(rng, 2, 20)
  const p: Pts = { A: [0, 0], B: [4 * k, 0], C: [3 * k, k * sq3], D: [0, k * sq3] }
  return {
    text: `În trapezul dreptunghic $ABCD$, cu $AB \\parallel CD$, $AB > CD$ și $${ang('A')} = ${ang('D')} = 90^\\circ$, diagonala $AC$ este perpendiculară pe latura $BC$. Dacă $${ang('ABC')} = 60^\\circ$ și $BC = ${2 * k}$ cm, aflați lungimile $AB$, $AC$, $AD$ și $CD$.`,
    solution: lines(
      `În triunghiul $ABC$, dreptunghic în $C$, $${ang('ABC')} = 60^\\circ$, deci $${ang('CAB')} = 30^\\circ$ și $BC = AB : 2$, adică $AB = 2 \\cdot ${2 * k} = ${4 * k}$ cm.`,
      `$AC^2 = AB^2 - BC^2 = ${16 * k * k} - ${4 * k * k} = ${12 * k * k}$, deci $AC = ${2 * k}\\sqrt{3}$ cm.`,
      `$AB \\parallel CD$, deci $${ang('ACD')} = ${ang('CAB')} = 30^\\circ$ (alterne interne). În triunghiul $ACD$, dreptunghic în $D$, cateta $AD$ este opusă unghiului de $30^\\circ$: $AD = AC : 2 = ${k}\\sqrt{3}$ cm.`,
      `$CD^2 = AC^2 - AD^2 = ${12 * k * k} - ${3 * k * k} = ${9 * k * k}$, deci $CD = ${3 * k}$ cm.`,
    ),
    verify: () => close(dist(p.B, p.C), 2 * k) && close(angOf(p, 'ACB'), 90) && close(angOf(p, 'ABC'), 60) && close(dist(p.C, p.D), 3 * k) && close(dist(p.A, p.D), k * sq3) && close(dist(p.A, p.C), 2 * k * sq3),
    fig: draw(p, { s: 'A-B-C-D-A A-C', ra: ['ACB', 'ADC'], ang: ['ABC'] }),
  }
}

/** p. 153, test 2, III.5: an isosceles trapezoid with AC perpendicular to BC and an angle of 120 degrees */
export function isoscelesTrapezoid120(rng: Rng): Made {
  const k = int(rng, 2, 30)
  const p: Pts = { A: [0, 0], B: [2 * k, 0], C: [1.5 * k, (k * sq3) / 2], D: [0.5 * k, (k * sq3) / 2] }
  return {
    text: `În trapezul isoscel $ABCD$, $AB \\parallel CD$, $AB > CD$, $AD = BC$, diagonala $AC$ este perpendiculară pe $BC$, $CD = ${k}$ cm și $${ang('ADC')} = 120^\\circ$. Calculați: a) măsurile unghiurilor $DAC$ și $CAB$; b) lungimile laturilor $AD$, $BC$ și $AB$; c) perimetrul trapezului.`,
    solution: lines(
      `$${ang('BAD')} = 180^\\circ - ${ang('ADC')} = 60^\\circ$ (unghiuri alăturate, $AB \\parallel CD$). Trapezul este isoscel, deci $${ang('ABC')} = ${ang('BAD')} = 60^\\circ$.`,
      `a) În triunghiul $ABC$, dreptunghic în $C$: $${ang('CAB')} = 90^\\circ - 60^\\circ = 30^\\circ$, deci $${ang('DAC')} = 60^\\circ - 30^\\circ = 30^\\circ$ (diagonala $AC$ este bisectoarea unghiului $BAD$).`,
      `b) $${ang('ACD')} = ${ang('CAB')} = 30^\\circ$ (alterne interne), deci triunghiul $ADC$ are $${ang('DAC')} = ${ang('ACD')}$ și este isoscel: $AD = CD = ${k}$ cm. $BC = AD = ${k}$ cm. În triunghiul $ABC$, cateta $BC$ este opusă unghiului de $30^\\circ$: $AB = 2 \\cdot BC = ${2 * k}$ cm.`,
      `c) $P_{ABCD} = AB + BC + CD + DA = ${2 * k} + ${k} + ${k} + ${k} = ${5 * k}$ cm.`,
    ),
    verify: () => close(angOf(p, 'ADC'), 120) && close(angOf(p, 'ACB'), 90) && close(angOf(p, 'DAC'), 30) && close(angOf(p, 'CAB'), 30) && close(dist(p.A, p.D), k) && close(dist(p.B, p.C), k)
      && close(dist(p.A, p.B) + dist(p.B, p.C) + dist(p.C, p.D) + dist(p.D, p.A), 5 * k),
    fig: draw(p, { s: 'A-B-C-D-A A-C', ra: ['ACB'], ang: ['ADC'] }),
  }
}

/** p. 156, ex. 2, with numbers: a trapezoid with perpendicular diagonals, E the midpoint of AC and EM parallel to BD */
export function trapezoidPerpDiagonals(rng: Rng): Made {
  const [c, d, r] = triple(rng, (t) => t[0] <= 24 && t[1] <= 24), k = pick(rng, [2, 3])
  const p: Pts = { A: [-k * c, 0], B: [0, -k * d], C: [c, 0], D: [0, d] }
  p.O = [0, 0]; p.E = mid(p.A, p.C)
  p.M = meet(p.E, [p.E[0] + (p.D[0] - p.B[0]), p.E[1] + (p.D[1] - p.B[1])], p.A, p.B)
  const AB = k * r, BD = (k + 1) * d
  return {
    text: `Trapezul $ABCD$, cu $AB \\parallel CD$ și $AB > CD$, are diagonalele perpendiculare, $AB = ${AB}$ cm, $CD = ${r}$ cm și $BD = ${BD}$ cm. Fie $E$ mijlocul diagonalei $AC$ și $M \\in AB$ astfel încât $EM \\parallel BD$. Calculați lungimile segmentelor $ME$ și $CM$.`,
    solution: lines(
      `Fie $\\{O\\} = AC \\cap BD$. Din $AB \\parallel CD$, triunghiurile $AOB$ și $COD$ sunt asemenea: $\\dfrac{AO}{OC} = \\dfrac{OB}{OD} = \\dfrac{AB}{CD} = ${k}$. Atunci $BD = OB + OD = ${k + 1} \\cdot OD$, deci $OD = ${BD} : ${k + 1} = ${d}$ cm și $OB = ${k * d}$ cm.`,
      `$AO = \\dfrac{${k}}{${k + 1}} \\cdot AC$ și $AE = \\dfrac{AC}{2}$, deci $\\dfrac{AE}{AO} = \\dfrac{${k + 1}}{${2 * k}}$. Din $EM \\parallel OB$, triunghiurile $AEM$ și $AOB$ sunt asemenea, cu același raport: $ME = OB \\cdot \\dfrac{${k + 1}}{${2 * k}} = ${k * d} \\cdot \\dfrac{${k + 1}}{${2 * k}} = ${fmt(BD / 2)}$ cm $= BD : 2$.`,
      `Același raport dă $AM = AB \\cdot \\dfrac{${k + 1}}{${2 * k}} = ${fmt((AB * (k + 1)) / (2 * k))}$ cm. $EM \\parallel BD$ și $BD \\perp AC$, deci $ME \\perp AC$; $E$ este mijlocul lui $AC$, deci $ME$ este mediatoarea lui $AC$ și $CM = AM = ${fmt((AB + r) / 2)}$ cm $= \\dfrac{AB + CD}{2}$.`,
    ),
    verify: () => close(dist(p.A, p.B), AB) && close(dist(p.C, p.D), r) && close(dist(p.B, p.D), BD) && close(dist(p.M, p.E), BD / 2) && close(dist(p.C, p.M), (AB + r) / 2) && close(dist(p.A, p.M), dist(p.C, p.M)),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D E-M M-C', dot: 'O E' }),
  }
}

// ───────────────────────────── areas ─────────────────────────────

/** p. 151, test 1, II.5 and p. 155, test 3, ex. 5; test 4, ex. 5: right trapezoids with an angle of 45 degrees, areas */
export function trapezoidAreas45(rng: Rng): Made {
  const h = int(rng, 3, 30), s = int(rng, 3, 30), g = s + h, v = rng() < 0.5 ? 0 : 1
  if (v === 0) {
    const p: Pts = { A: [0, 0], B: [s, 0], C: [g, h], D: [0, h] }
    return {
      text: `În trapezul dreptunghic $ABCD$, cu $AB \\parallel CD$, $AB < CD$, $${ang('A')} = ${ang('D')} = 90^\\circ$, se cunosc $AB = ${s}$ cm, $CD = ${g}$ cm și $${ang('BCD')} = 45^\\circ$. Calculați: a) înălțimea trapezului; b) aria trapezului $ABCD$.`,
      solution: lines(
        `Ducem $BE \\perp CD$, $E \\in CD$. $ABED$ este dreptunghi, deci $DE = AB = ${s}$ cm și $EC = CD - DE = ${g} - ${s} = ${h}$ cm.`,
        `Triunghiul $BEC$ este dreptunghic în $E$ și $${ang('C')} = 45^\\circ$, deci este isoscel: $BE = EC = ${h}$ cm. a) Înălțimea trapezului este $AD = BE = ${h}$ cm.`,
        `b) $\\mathcal{A}_{ABCD} = \\dfrac{(AB + CD) \\cdot AD}{2} = \\dfrac{(${s} + ${g}) \\cdot ${h}}{2} = ${fmt(((s + g) * h) / 2)}$ cm$^2$.`,
      ),
      verify: () => close(angOf(p, 'BCD'), 45) && close(dist(p.A, p.D), h) && close(polyArea([p.A, p.B, p.C, p.D]), ((s + g) * h) / 2),
      fig: draw(p, { s: 'A-B-C-D-A', ang: ['BCD'], ra: ['BAD'] }),
    }
  }
  const p: Pts = { A: [0, 0], B: [g, 0], C: [s, h], D: [0, h] }
  return {
    text: `În trapezul dreptunghic $ABCD$, cu $AB \\parallel CD$, $AB > CD$, $${ang('A')} = ${ang('D')} = 90^\\circ$, se cunosc $AB = ${g}$ cm, $CD = ${s}$ cm și $${ang('ABC')} = 45^\\circ$. Calculați: a) aria trapezului $ABCD$; b) aria triunghiului $BCD$.`,
    solution: lines(
      `Ducem $CE \\perp AB$, $E \\in AB$. $AECD$ este dreptunghi, deci $AE = CD = ${s}$ cm și $EB = AB - AE = ${g} - ${s} = ${h}$ cm.`,
      `Triunghiul $CEB$ este dreptunghic în $E$ și $${ang('B')} = 45^\\circ$, deci este isoscel: $CE = EB = ${h}$ cm $= AD$.`,
      `a) $\\mathcal{A}_{ABCD} = \\dfrac{(${g} + ${s}) \\cdot ${h}}{2} = ${fmt(((g + s) * h) / 2)}$ cm$^2$.`,
      `b) În triunghiul $BCD$, baza $CD = ${s}$ cm are înălțimea $${h}$ cm (distanța dintre dreptele paralele $AB$ și $CD$): $\\mathcal{A}_{BCD} = \\dfrac{${s} \\cdot ${h}}{2} = ${fmt((s * h) / 2)}$ cm$^2$.`,
    ),
    verify: () => close(angOf(p, 'ABC'), 45) && close(polyArea([p.A, p.B, p.C, p.D]), ((g + s) * h) / 2) && close(polyArea([p.B, p.C, p.D]), (s * h) / 2),
    fig: draw(p, { s: 'A-B-C-D-A B-D', ang: ['ABC'], ra: ['BAD'] }),
  }
}

/** p. 154, test 1, ex. 5: the area of a triangle in a square and the distance from C to EF */
export function squareCEF(rng: Rng): Made {
  const [m, n, z] = triple(rng, (t) => t[1] < 2 * t[0] && (2 * t[0] * t[0] + t[0] * t[1]) % t[2] === 0 && t[0] <= 30)
  const s = 2 * m, S = m * m + (m * n) / 2, dd = (2 * S) / z
  const p: Pts = { ...sqr(s), E: [m, 0], F: [0, n] }
  return {
    text: `Fie $ABCD$ un pătrat în care $E$ este mijlocul laturii $AB$, iar $F \\in AD$ astfel încât $AF = ${n}$ cm și $AE = ${m}$ cm. a) Calculați aria triunghiului $CEF$. b) Dacă $EF = ${z}$ cm, calculați distanța de la punctul $C$ la dreapta $EF$.`,
    solution: lines(
      `$AB = 2 \\cdot AE = ${s}$ cm, deci latura pătratului este $${s}$ cm, iar $FD = ${s} - ${n} = ${s - n}$ cm.`,
      `a) Scădem din aria pătratului ariile triunghiurilor dreptunghice $AEF$, $EBC$ și $FDC$: $\\mathcal{A}_{AEF} = \\dfrac{${m} \\cdot ${n}}{2} = ${fmt((m * n) / 2)}$, $\\mathcal{A}_{EBC} = \\dfrac{${m} \\cdot ${s}}{2} = ${m * s / 2}$, $\\mathcal{A}_{FDC} = \\dfrac{${s - n} \\cdot ${s}}{2} = ${fmt(((s - n) * s) / 2)}$ (în cm$^2$).`,
      `$\\mathcal{A}_{CEF} = ${s * s} - ${fmt((m * n) / 2)} - ${m * s / 2} - ${fmt(((s - n) * s) / 2)} = ${fmt(S)}$ cm$^2$.`,
      `b) Distanța $d$ de la $C$ la $EF$ este înălțimea din $C$ a triunghiului $CEF$ pe baza $EF$: $\\mathcal{A}_{CEF} = \\dfrac{EF \\cdot d}{2}$, deci $d = \\dfrac{2 \\cdot ${fmt(S)}}{${z}} = ${fmt(dd)}$ cm.`,
    ),
    verify: () => close(polyArea([p.C, p.E, p.F]), S) && close(dist(p.E, p.F), z) && close(foot(p.C, p.E, p.F).reduce((a, b, i) => a + (b - p.C[i]) ** 2, 0), dd * dd),
    fig: draw(p, { s: 'A-B-C-D-A E-F E-C F-C' }),
  }
}

/** p. 154, test 2, ex. 5: the area of BOC gives the area of the parallelogram and the distance from B to AC */
export function parallelogramBOC(rng: Rng): Made {
  let c = int(rng, 3, 30), h = int(rng, 2, 20)
  while ((c * h) % 2) h = int(rng, 2, 20)
  const S = (c * h) / 2
  const p: Pts = { A: [-c, 0], B: [c * 0.3, -h], C: [c, 0], D: [-c * 0.3, h], O: [0, 0] }
  return {
    text: `În paralelogramul $ABCD$, cu $\\{O\\} = AC \\cap BD$, aria triunghiului $BOC$ este de $${S}\\text{ cm}^2$, iar $AC = ${2 * c}$ cm. a) Aflați aria paralelogramului $ABCD$. b) Calculați distanța de la punctul $B$ la diagonala $AC$.`,
    solution: lines(
      `a) Diagonalele se înjumătățesc, deci triunghiurile $AOB$, $BOC$, $COD$, $DOA$ au aceeași arie. $\\mathcal{A}_{ABCD} = 4 \\cdot ${S} = ${4 * S}\\text{ cm}^2$.`,
      `b) $OC = AC : 2 = ${c}$ cm. Distanța $d$ de la $B$ la $AC$ este înălțimea triunghiului $BOC$ pe baza $OC$: $\\mathcal{A}_{BOC} = \\dfrac{OC \\cdot d}{2}$, deci $d = \\dfrac{2 \\cdot ${S}}{${c}} = ${h}$ cm.`,
    ),
    verify: () => close(polyArea([p.B, p.O, p.C]), S) && close(polyArea([p.A, p.B, p.C, p.D]), 4 * S) && close(Math.abs(p.B[1]), h) && close(dist(p.A, p.C), 2 * c),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D', dot: 'O' }),
  }
}

// ───────────────────────────── square ─────────────────────────────

/** p. 153, test 2, II.6, with numbers: an equilateral triangle on a side of a square */
export function squareEquilateral(rng: Rng): Made {
  const a = int(rng, 2, 30)
  const p: Pts = { ...sqr(a), E: [a + (a * sq3) / 2, a / 2] }
  return {
    text: `Pe latura $BC$ a pătratului $ABCD$, de lungime ${a} cm, se construiește în exteriorul pătratului triunghiul echilateral $BCE$. Calculați: a) $${ang('ABE')}$ și $${ang('AEB')}$; b) $${ang('AEC')}$; c) perimetrul pentagonului $ABECD$.`,
    solution: lines(
      `a) $${ang('ABE')} = ${ang('ABC')} + ${ang('CBE')} = 90^\\circ + 60^\\circ = 150^\\circ$. Triunghiul $ABE$ este isoscel ($AB = BC = BE$), deci $${ang('AEB')} = (180^\\circ - 150^\\circ) : 2 = 15^\\circ$.`,
      `b) Semidreapta $EA$ este în interiorul unghiului $BEC$: $${ang('AEC')} = ${ang('BEC')} - ${ang('AEB')} = 60^\\circ - 15^\\circ = 45^\\circ$.`,
      `c) $P_{ABECD} = AB + BE + EC + CD + DA = 5 \\cdot ${a} = ${5 * a}$ cm.`,
    ),
    verify: () => close(angOf(p, 'ABE'), 150) && close(angOf(p, 'AEB'), 15) && close(angOf(p, 'AEC'), 45) && close(dist(p.B, p.E), a) && close(dist(p.C, p.E), a),
    fig: draw(p, { s: 'A-B-E-C-D-A B-C A-E', ang: ['AEC'] }),
  }
}

/** p. 156, ex. 1, with numbers: the angles BAE and DAF add up to 45 degrees */
export function squareAngle45(rng: Rng): Made {
  const x = int(rng, 5, 40), y = 45 - x
  const p: Pts = { ...sqr(1), E: [1, Math.tan(rad(x))], F: [Math.tan(rad(y)), 1] }
  return {
    text: `Pe laturile $BC$ și $DC$ ale pătratului $ABCD$ se iau punctele $E$, respectiv $F$, astfel încât $${ang('BAE')} = ${x}^\\circ$ și $${ang('DAF')} = ${y}^\\circ$. Aflați măsurile unghiurilor $EAF$ și $AEF$.`,
    solution: lines(
      `$${ang('EAF')} = 90^\\circ - ${x}^\\circ - ${y}^\\circ = 45^\\circ$.`,
      `Rotim triunghiul $ADF$ cu $90^\\circ$ în jurul lui $A$, astfel încât $D$ să ajungă în $B$; $F$ ajunge în $F'$, pe dreapta $BC$, de cealaltă parte a lui $B$ față de $E$ (pentru că $DF \\perp AD$ devine $BF' \\perp AB$). Atunci $AF' = AF$ și $${ang('BAF\'')} = ${ang('DAF')} = ${y}^\\circ$.`,
      `$${ang('EAF\'')} = ${ang('EAB')} + ${ang('BAF\'')} = ${x}^\\circ + ${y}^\\circ = 45^\\circ = ${ang('EAF')}$. Triunghiurile $AEF$ și $AEF'$ au $AE$ comună, $AF = AF'$ și unghiurile dintre ele congruente: sunt congruente (L.U.L.), deci $${ang('AEF')} = ${ang('AEF\'')}$.`,
      `Punctele $E$, $B$, $F'$ sunt coliniare, deci $${ang('AEF\'')} = ${ang('AEB')} = 90^\\circ - ${x}^\\circ = ${90 - x}^\\circ$. Așadar $${ang('AEF')} = ${90 - x}^\\circ$.`,
    ),
    verify: () => close(angOf(p, 'BAE'), x) && close(angOf(p, 'DAF'), y) && close(angOf(p, 'EAF'), 45) && close(angOf(p, 'AEF'), 90 - x),
    fig: draw(p, { s: 'A-B-C-D-A A-E A-F E-F', ang: ['BAE', 'DAF'] }),
  }
}

/** p. 157, ex. 10: a point on the diagonal of a square, EA : EC = 1 : m */
export function squareDiagonalPoint(rng: Rng): Made {
  const s = int(rng, 3, 30), m = pick(rng, [2, 3, 4])
  const p: Pts = { ...sqr(s) }
  p.E = [s / (m + 1), s / (m + 1)]
  return {
    text: `Pe diagonala $AC$ a pătratului $ABCD$ se ia un punct $E$ astfel încât $\\dfrac{EA}{EC} = \\dfrac{1}{${m}}$. Dacă $AE = \\dfrac{${s}\\sqrt{2}}{${m + 1}}$ cm, determinați aria și perimetrul pătratului $ABCD$, precum și aria triunghiului $ABE$.`,
    solution: lines(
      `Din $\\dfrac{EA}{EC} = \\dfrac{1}{${m}}$ avem $EC = ${m} \\cdot EA$, deci $AC = EA + EC = ${m + 1} \\cdot EA = ${s}\\sqrt{2}$ cm.`,
      `Diagonala unui pătrat de latură $l$ este $l\\sqrt{2}$, deci $l = ${s}$ cm. $P_{ABCD} = 4 \\cdot ${s} = ${4 * s}$ cm și $\\mathcal{A}_{ABCD} = ${s}^2 = ${s * s}$ cm$^2$.`,
      `Triunghiurile $ABE$ și $ABC$ au aceeași înălțime din $B$, iar bazele lor sunt $AE = AC : ${m + 1}$ și $AC$: $\\mathcal{A}_{ABE} = \\dfrac{1}{${m + 1}} \\cdot \\mathcal{A}_{ABC} = \\dfrac{1}{${m + 1}} \\cdot ${fmt((s * s) / 2)} = ${fr(s * s, 2 * (m + 1))}$ cm$^2$.`,
    ),
    verify: () => close(dist(p.A, p.E), (s * Math.SQRT2) / (m + 1)) && close(dist(p.E, p.C), m * dist(p.A, p.E)) && close(polyArea([p.A, p.B, p.E]), (s * s) / (2 * (m + 1))),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-E', dot: 'E' }),
  }
}

// ───────────────────────────── circle ─────────────────────────────

/** p. 154, test 1, ex. 6: the arcs of a circle proportional to four numbers */
export function arcsProportional(rng: Rng): Made {
  let q: number[]
  for (;;) {
    q = [int(rng, 2, 9), int(rng, 2, 9), int(rng, 2, 9), int(rng, 2, 9)]
    const S = q[0] + q[1] + q[2] + q[3]
    if (360 % S === 0 && new Set(q).size >= 3) break
  }
  const S = q[0] + q[1] + q[2] + q[3], u = 360 / S
  const [a, b, c, d] = q.map((x) => x * u)
  const p = circ(1, { A: 90, B: 90 + a, C: 90 + a + b, D: 90 + a + b + c })
  const angles: [string, string, number, string][] = [['DAB', 'BCD', (b + c) / 2, `${fmt(b)}^\\circ + ${fmt(c)}^\\circ`], ['ABC', 'CDA', (c + d) / 2, `${fmt(c)}^\\circ + ${fmt(d)}^\\circ`], ['BCD', 'DAB', (d + a) / 2, `${fmt(d)}^\\circ + ${fmt(a)}^\\circ`], ['CDA', 'ABC', (a + b) / 2, `${fmt(a)}^\\circ + ${fmt(b)}^\\circ`]]
  return {
    text: `Pe cercul de centru $O$ se consideră punctele $A$, $B$, $C$ și $D$ (în această ordine), astfel încât arcele $${arc('AB')}$, $${arc('BC')}$, $${arc('CD')}$ și $${arc('DA')}$ sunt direct proporționale cu numerele ${q.join(', ')}. Calculați: a) măsurile arcelor $${arc('AB')}$, $${arc('BC')}$, $${arc('CD')}$, $${arc('DA')}$; b) măsurile unghiurilor $${ang('DAB')}$, $${ang('ABC')}$, $${ang('BCD')}$, $${ang('CDA')}$ ale patrulaterului $ABCD$.`,
    solution: lines(
      `a) Cele patru arce formează cercul, deci măsurile lor însumează $360^\\circ$. Suma numerelor este $${q.join(' + ')} = ${S}$, iar o parte este $360^\\circ : ${S} = ${u}^\\circ$.`,
      `$${arc('AB')} = ${q[0]} \\cdot ${u}^\\circ = ${deg(a)}$, $${arc('BC')} = ${q[1]} \\cdot ${u}^\\circ = ${deg(b)}$, $${arc('CD')} = ${q[2]} \\cdot ${u}^\\circ = ${deg(c)}$, $${arc('DA')} = ${q[3]} \\cdot ${u}^\\circ = ${deg(d)}$.`,
      'b) Măsura unui unghi înscris în cerc este jumătate din măsura arcului cuprins între laturile sale (arcul care nu conține vârful unghiului):',
      angles.map(([n, , v, sum]) => `$${ang(n)} = \\dfrac{${sum}}{2} = ${deg(v)}$`).join('; ') + '.',
    ),
    verify: () => close(a + b + c + d, 360) && angles.every(([n, , v]) => close(angOf(p, n), v)) && close(angAt(p.A, p.O, p.B), a > 180 ? 360 - a : a),
    fig: plane(p, 170, { c: [{ at: 'O', r: 1 }], dot: 'O', s: 'A-B-C-D-A' }),
  }
}

/** p. 155, test 2, ex. 6: angles inversely proportional to numbers, the perpendicular from C meets the circle again */
export function anglesInverse(rng: Rng): Made {
  let q: number[]
  for (;;) {
    q = [int(rng, 2, 9), int(rng, 2, 9), int(rng, 2, 9)]
    const S = q[0] + q[1] + q[2], mx = Math.max(...q)
    if (180 % S === 0 && 2 * mx < S && new Set(q).size === 3) break
  }
  const S = q[0] + q[1] + q[2], u = 180 / S
  const [A, B, C] = q.map((x) => x * u)
  const p = circ(1, { A: 90, B: 90 + 2 * C, C: 90 + 2 * C + 2 * A })
  const n: Pt = [-(p.B[1] - p.A[1]), p.B[0] - p.A[0]], nl = Math.hypot(...n), un: Pt = [n[0] / nl, n[1] / nl]
  const dc = p.C[0] * un[0] + p.C[1] * un[1]
  p.E = [p.C[0] - 2 * dc * un[0], p.C[1] - 2 * dc * un[1]]
  p.D = foot(p.C, p.A, p.B)
  return {
    text: `Triunghiul $ABC$ este înscris în cercul de centru $O$, iar măsurile unghiurilor $A$, $B$ și $C$ sunt invers proporționale cu numerele $\\dfrac{1}{${q[0]}}$, $\\dfrac{1}{${q[1]}}$, respectiv $\\dfrac{1}{${q[2]}}$. Fie $CD \\perp AB$, $D \\in AB$, și $\\{E\\} = CD \\cap \\mathcal{C}(O, R)$, $E \\neq C$. Calculați: a) măsurile unghiurilor $A$, $B$ și $C$; b) măsurile unghiurilor $AEB$ și $ABE$.`,
    solution: lines(
      `a) $${ang('A')} \\cdot \\dfrac{1}{${q[0]}} = ${ang('B')} \\cdot \\dfrac{1}{${q[1]}} = ${ang('C')} \\cdot \\dfrac{1}{${q[2]}}$, deci unghiurile sunt direct proporționale cu $${q[0]}$, $${q[1]}$, $${q[2]}$. Suma este $180^\\circ$: o parte este $180^\\circ : ${S} = ${u}^\\circ$, deci $${ang('A')} = ${deg(A)}$, $${ang('B')} = ${deg(B)}$, $${ang('C')} = ${deg(C)}$.`,
      `b) Triunghiul este ascuțit, deci $D$ este între $A$ și $B$, iar $E$ este pe arcul $AB$ care nu îl conține pe $C$. Patrulaterul $AEBC$ este înscris în cerc: $${ang('AEB')} = 180^\\circ - ${ang('C')} = 180^\\circ - ${deg(C)} = ${deg(180 - C)}$.`,
      `Unghiurile $ABE$ și $ACE$ sunt înscrise în același arc $AE$: $${ang('ABE')} = ${ang('ACE')} = ${ang('ACD')}$. În triunghiul $ACD$, dreptunghic în $D$: $${ang('ACD')} = 90^\\circ - ${ang('A')} = 90^\\circ - ${deg(A)} = ${deg(90 - A)}$. Deci $${ang('ABE')} = ${deg(90 - A)}$.`,
    ),
    verify: () => close(angOf(p, 'BAC') + angOf(p, 'ABC') + angOf(p, 'ACB'), 180) && close(angOf(p, 'BAC'), A) && close(angOf(p, 'ACB'), C) && close(angOf(p, 'AEB'), 180 - C) && close(angOf(p, 'ABE'), 90 - A) && close(Math.hypot(...p.E), 1),
    fig: draw(p, { c: [{ at: 'O', r: 1 }], s: 'A-B-C-A C-E', dot: 'O', ra: ['CDA'] }),
  }
}

// ───────────────────────────── roots ─────────────────────────────

/** p. 153, test 2, III.1 and p. 155, test 4, ex. 2: a sum of two powers that is a perfect square times a Pythagorean number */
export function sqrtEvenNatural(rng: Rng): Made {
  const [a0, b0] = pick(rng, [[3, 4], [5, 12], [8, 15], [7, 24], [20, 21]])
  const [a, b] = rng() < 0.5 ? [a0, b0] : [b0, a0]
  const c = Math.round(Math.hypot(a, b))
  return {
    text: `Se consideră numărul $x = ${a}^{2n} \\cdot ${b * b}^{n+1} + ${b}^{2n} \\cdot ${a * a}^{n+1}$, unde $n \\in \\mathbb{N}^*$. Arătați că $\\sqrt{x}$ este număr natural par, oricare ar fi $n \\in \\mathbb{N}^*$.`,
    solution: lines(
      `$${b * b} = ${b}^2$ și $${a * a} = ${a}^2$, deci $${b * b}^{n+1} = ${b}^{2n+2}$ și $${a * a}^{n+1} = ${a}^{2n+2}$.`,
      `$x = ${a}^{2n} \\cdot ${b}^{2n} \\cdot ${b}^2 + ${b}^{2n} \\cdot ${a}^{2n} \\cdot ${a}^2 = (${a} \\cdot ${b})^{2n} \\cdot (${b * b} + ${a * a}) = ${a * b}^{2n} \\cdot ${c * c} = \\left(${a * b}^n \\cdot ${c}\\right)^2$.`,
      `$\\sqrt{x} = ${a * b}^n \\cdot ${c}$ este număr natural. Cum $${a * b}$ este par, $${a * b}^n$ este par, deci și produsul $${a * b}^n \\cdot ${c}$ este par, pentru orice $n \\in \\mathbb{N}^*$.`,
    ),
    verify: () => [1, 2, 3].every((n) => {
      const N = BigInt(n), x = BigInt(a) ** (2n * N) * BigInt(b * b) ** (N + 1n) + BigInt(b) ** (2n * N) * BigInt(a * a) ** (N + 1n)
      const r = BigInt(a * b) ** N * BigInt(c)
      return r * r === x && r % 2n === 0n
    }),
    noFig: true,
  }
}

/** p. 155, test 3, ex. 1: a sum of roots of quotients with a periodic decimal in the denominator */
export function periodicSumRoots(rng: Rng): Made {
  const w = int(rng, 1, 4), n = int(rng, 4, 8)
  const N = (k: number) => 9 * w + k
  const term = (k: number) => `\\sqrt{\\dfrac{${N(k)}}{${w}{,}(${k})}}`
  return {
    text: `Arătați că numărul $x = ${term(1)} + ${term(2)} + ${term(3)} + \\ldots + ${term(n)}$ este natural și calculați-l.`,
    solution: lines(
      `Un număr zecimal periodic simplu se scrie ca fracție: $${w}{,}(k) = ${w} + \\dfrac{k}{9} = \\dfrac{9 \\cdot ${w} + k}{9} = \\dfrac{${9 * w} + k}{9}$.`,
      `Numărătorul fiecărei fracții este tocmai $${9 * w} + k$: $\\dfrac{${N(1)}}{${w}{,}(1)} = ${N(1)} : \\dfrac{${N(1)}}{9} = 9$ și la fel pentru fiecare $k$ (de la $1$ la $${n}$). Deci fiecare termen este $\\sqrt{9} = 3$.`,
      `Suma are $${n}$ termeni: $x = ${n} \\cdot 3 = ${3 * n}$, număr natural.`,
    ),
    verify: () => {
      let s = 0
      for (let k = 1; k <= n; k++) s += Math.sqrt(N(k) / (w + k / 9))
      return close(s, 3 * n)
    },
    noFig: true,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-r-rhombus', label: 'Rombul: teste și probleme de olimpiadă (Mate 2000+)', topic: 'Geometrie', joins: 'vii-rhombus',
    forms: { 1: [], 2: [rhombusDiag, rectMidpoints], 3: [rhombusInIsosceles, isoscelesAME] },
  },
  {
    id: 'vii-m2000-r-parallelogram', label: 'Paralelogramul: teste și probleme de olimpiadă (Mate 2000+)', topic: 'Geometrie', joins: 'vii-parallelogram',
    forms: { 1: [], 2: [parallelogramAOB, parallelogramPerp], 3: [parallelogramRatio] },
  },
  {
    id: 'vii-m2000-r-midline', label: 'Linia mijlocie: teste recapitulative (Mate 2000+)', topic: 'Geometrie', joins: 'vii-midline-centroid',
    forms: { 1: [], 2: [varignon], 3: [] },
  },
  {
    id: 'vii-m2000-r-trapezoid', label: 'Trapezul: teste și probleme de olimpiadă (Mate 2000+)', topic: 'Geometrie', joins: 'vii-trapezoid',
    forms: { 1: [], 2: [rightTrapezoid45, perpDiagonalTrapezoid], 3: [isoscelesTrapezoid120, trapezoidPerpDiagonals] },
  },
  {
    id: 'vii-m2000-r-trapezoid-midline', label: 'Linia mijlocie în trapez: teste (Mate 2000+)', topic: 'Geometrie', joins: 'vii-trapezoid-midline',
    forms: { 1: [], 2: [midlineBase], 3: [] },
  },
  {
    id: 'vii-m2000-r-areas', label: 'Arii: teste recapitulative (Mate 2000+)', topic: 'Geometrie', joins: 'vii-quad-areas',
    forms: { 1: [], 2: [], 3: [trapezoidAreas45, squareCEF, parallelogramBOC] },
  },
  {
    id: 'vii-m2000-r-square', label: 'Pătratul: teste și probleme de olimpiadă (Mate 2000+)', topic: 'Geometrie', joins: 'vii-square',
    forms: { 1: [], 2: [squareEquilateral], 3: [squareAngle45, squareDiagonalPoint] },
  },
  {
    id: 'vii-m2000-r-inscribed', label: 'Unghiul înscris: teste recapitulative (Mate 2000+)', topic: 'Geometrie', joins: 'vii-inscribed-angle',
    forms: { 1: [], 2: [arcsProportional], 3: [anglesInverse] },
  },
  {
    id: 'vii-m2000-r-roots', label: 'Radicali: puteri și zecimale periodice (Mate 2000+, teste)', topic: 'Algebră', joins: 'vii-square-roots',
    forms: { 1: [], 2: [], 3: [sqrtEvenNatural, periodicSumRoots] },
  },
]
