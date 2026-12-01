// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), part II, geometry, chapter "Triunghiul", unit 1,
// photographed by the user on 1 December 2026 (`Partea a II-a\Geometrie\1 Triunghiul`): lessons 1.4 "Bisectoarele"
// (p. 162–163), 1.5 "Mediatoarele" (p. 165), 1.6 "Înălțimile" (p. 168–169), 1.7 "Medianele" (p. 170–172),
// 1.8 "Recapitulare prin teste" (Testele 1–3, p. 173–176) and the self-assessment test (p. 177). Levels by the stars;
// the tests by content. Every form joins `vi-triangle` (generators.ts, through PUISOR).
// Skipped: filling in definitions, the constructions with ruler, compass and set square, the proofs (1.4/6, 12–16, 18;
// 1.5/11, 13; 1.6/8, 11–12, 14 b–d, 15–20; 1.7/13, 15–25), true/false and matching items.
import type { Made } from './generators'
import { gcd, int, pick, shuffle, type Rng } from './tex'
import type { GradeKind } from './grade6book1'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const show = (tex: string) => `$$${tex}$$`
const deg = (n: number) => `${n}^\\circ`
const ang = (s: string) => `\\angle ${s}`
/** An angle given in minutes: 1470 → 24° 30′. */
const dm = (m: number) => (m % 60 ? `${Math.floor(m / 60)}^\\circ ${m % 60}'` : deg(m / 60))
const num = (x: number) => String(Math.round(x * 100) / 100).replace('.', '{,}')
const valid = (a: number, b: number, c: number) => a + b > c && a + c > b && b + c > a

// ================= 1.4 Bisectoarele =================

/** I the intersection of the bisectors; ∠IBC and ∠ICA give the angles (p. 162, ex. 3 b). */
export function bisIncenter(rng: Rng): Made {
  let b, c
  do { b = int(rng, 8, 50); c = int(rng, 8, 50) } while (2 * b + 2 * c >= 170 || b === c)
  return {
    text: `Fie $I$ punctul de intersecție a bisectoarelor triunghiului $ABC$. Dacă $${ang('IBC')} = ${deg(b)}$ și $${ang('ICA')} = ${deg(c)}$, calculați măsurile unghiurilor triunghiului $ABC$.`,
    solution: lines(
      `$BI$ și $CI$ sunt bisectoare: $${ang('ABC')} = 2 \\cdot ${deg(b)} = ${deg(2 * b)}$, $${ang('ACB')} = 2 \\cdot ${deg(c)} = ${deg(2 * c)}$.`,
      show(`${ang('BAC')} = 180^\\circ - ${deg(2 * b)} - ${deg(2 * c)} = ${deg(180 - 2 * b - 2 * c)}`),
    ),
    noFig: true,
    verify: () => 180 - 2 * b - 2 * c > 0,
  }
}

/** The bisector MQ of the angle NMP: half and double, with minutes (p. 162, ex. 4–5). */
export function bisHalves(rng: Rng): Made {
  const half = int(rng, 10, 80) * 60 + pick(rng, [0, 15, 20, 30, 40, 45])
  const whole = int(rng, 30, 160) * 60 + pick(rng, [0, 0, 30])
  let p, q
  do { p = int(rng, 20, 100) * 60 + int(rng, 1, 59); q = int(rng, 20, 100) * 60 + int(rng, 1, 59) } while (p + q > 170 * 60 || (180 * 60 - p - q) % 2)
  const r = 180 * 60 - p - q
  return {
    text: `a) Se consideră un triunghi $MNP$ și bisectoarea $MQ$ a unghiului $NMP$, unde punctul $Q$ se află între $N$ și $P$. Dacă $${ang('NMQ')} = ${dm(half)}$, calculați măsurile unghiurilor $QMP$ și $NMP$. b) Într-un alt triunghi $MNP$, cu bisectoarea $MQ$, dacă $${ang('NMP')} = ${dm(whole)}$, calculați măsurile unghiurilor $NMQ$ și $PMQ$. c) În triunghiul $PQR$, $RS$ este bisectoarea unghiului $PRQ$ ($S$ între $P$ și $Q$). Dacă $${ang('P')} = ${dm(p)}$ și $${ang('Q')} = ${dm(q)}$, calculați măsurile unghiurilor $PRQ$ și $PRS$.`,
    solution: lines(
      `a) $${ang('QMP')} = ${ang('NMQ')} = ${dm(half)}$, iar $${ang('NMP')} = 2 \\cdot ${dm(half)} = ${dm(2 * half)}$.`,
      `b) $${ang('NMQ')} = ${ang('PMQ')} = ${dm(whole)} : 2 = ${dm(whole / 2)}$.`,
      `c) $${ang('PRQ')} = 180^\\circ - ${dm(p)} - ${dm(q)} = 179^\\circ 60' - ${dm(p + q)} = ${dm(r)}$, iar $${ang('PRS')} = ${dm(r)} : 2 = ${dm(r / 2)}$.`,
    ),
    noFig: true,
    verify: () => 2 * half < 180 * 60 && r % 2 === 0,
  }
}

/** MQ the bisector of NMP; ∠NMQ and ∠QPM give the angles (p. 162, ex. 7). */
export function bisTriangleAngles(rng: Rng): Made {
  let a, p
  do { a = int(rng, 10, 60); p = int(rng, 15, 100) } while (2 * a + p >= 170)
  const n = 180 - 2 * a - p
  return {
    text: `Fie triunghiul $MNP$ și $MQ$ bisectoarea unghiului $NMP$, unde punctul $Q$ se află între $N$ și $P$. Dacă $${ang('NMQ')} = ${deg(a)}$ și $${ang('QPM')} = ${deg(p)}$, calculați măsurile unghiurilor triunghiului $MNP$ și ale unghiurilor $MQN$ și $MQP$.`,
    solution: lines(
      `$${ang('NMP')} = 2 \\cdot ${deg(a)} = ${deg(2 * a)}$, $${ang('MPN')} = ${deg(p)}$, deci $${ang('MNP')} = 180^\\circ - ${deg(2 * a)} - ${deg(p)} = ${deg(n)}$.`,
      `În triunghiul $MQP$: $${ang('MQP')} = 180^\\circ - ${deg(a)} - ${deg(p)} = ${deg(180 - a - p)}$, iar $${ang('MQN')} = 180^\\circ - ${deg(180 - a - p)} = ${deg(a + p)}$ (unghi exterior triunghiului $MQP$).`,
    ),
    noFig: true,
    verify: () => n > 0 && 2 * a + p + n === 180,
  }
}

/** ∠BIC = 90° + ∠A / 2, both ways (p. 162, ex. 8, 11 b). */
export function bisBIC(rng: Rng): Made {
  const a = 2 * int(rng, 10, 80)
  const b = 2 * int(rng, 10, 40), bic = 180 - b
  const iso = rng() < 0.5
  return {
    text: `a) În triunghiul $ABC$, cu $${ang('BAC')} = ${deg(a)}$, se notează cu $I$ punctul de intersecție a bisectoarelor unghiurilor $ABC$ și $ACB$. Calculați măsura unghiului $BIC$. b) ${iso ? `Într-un triunghi $ABC$ cu $${ang('ABC')} = ${ang('ACB')}$, bisectoarele se intersectează în $I$ și $${ang('BIC')} = ${deg(bic)}$. Calculați măsura unghiului $BIA$.` : `Bisectoarele unghiurilor $B$ și $C$ ale triunghiului $ABC$ se intersectează în $I$, iar $${ang('BIC')} = ${deg(bic)}$. Calculați măsura unghiului $BAC$.`}`,
    solution: lines(
      `a) $${ang('IBC')} + ${ang('ICB')} = \\frac{${ang('B')} + ${ang('C')}}{2} = \\frac{180^\\circ - ${deg(a)}}{2} = ${deg((180 - a) / 2)}$, deci $${ang('BIC')} = 180^\\circ - ${deg((180 - a) / 2)} = ${deg(90 + a / 2)}$.`,
      iso
        ? `b) $${ang('IBC')} + ${ang('ICB')} = 180^\\circ - ${deg(bic)} = ${deg(b)}$ și cele două sunt egale, deci $${ang('IBC')} = ${deg(b / 2)}$, $${ang('ABC')} = ${ang('ACB')} = ${deg(b)}$ și $${ang('BAC')} = ${deg(180 - 2 * b)}$. În triunghiul $ABI$: $${ang('BIA')} = 180^\\circ - ${deg(b / 2)} - ${deg(90 - b)} = ${deg(90 + b / 2)}$ ($AI$ este și ea bisectoare, $${ang('BAI')} = ${deg(90 - b)}$).`
        : `b) $${ang('IBC')} + ${ang('ICB')} = 180^\\circ - ${deg(bic)} = ${deg(b)}$, deci $${ang('B')} + ${ang('C')} = ${deg(2 * b)}$ și $${ang('BAC')} = 180^\\circ - ${deg(2 * b)} = ${deg(180 - 2 * b)}$.`,
    ),
    noFig: true,
    verify: () => 90 + a / 2 < 180 && 180 - 2 * b > 0,
  }
}

/** The bisectors OM, ON of two angles AOB, BOC: adjacent or not (p. 163, ex. 17). */
export function bisMON(rng: Rng): Made {
  let a, b
  do { a = 2 * int(rng, 15, 85); b = 2 * int(rng, 15, 85) } while (a === b || a + b > 340 || Math.abs(a - b) < 10)
  const adj = (a + b) / 2, non = Math.abs(a - b) / 2
  return {
    text: `Se consideră unghiurile $AOB$ și $BOC$ astfel încât $${ang('AOB')} = ${deg(a)}$ și $${ang('BOC')} = ${deg(b)}$. Știind că semidreapta $OM$ este bisectoarea unghiului $AOB$ și semidreapta $ON$ este bisectoarea unghiului $BOC$, aflați măsura unghiului $MON$ în cazul în care: a) unghiurile $AOB$ și $BOC$ sunt adiacente; b) unghiurile $AOB$ și $BOC$ nu sunt adiacente.`,
    solution: lines(
      `$${ang('MOB')} = ${deg(a / 2)}$, $${ang('BON')} = ${deg(b / 2)}$.`,
      `a) $OB$ este între $OM$ și $ON$: $${ang('MON')} = ${deg(a / 2)} + ${deg(b / 2)} = ${deg(adj)}$.`,
      `b) Semidreptele $OA$ și $OC$ sunt de aceeași parte a lui $OB$: $${ang('MON')} = |${deg(a / 2)} - ${deg(b / 2)}| = ${deg(non)}$.`,
    ),
    noFig: true,
    verify: () => adj - non === Math.min(a, b),
  }
}

// ================= 1.5 Mediatoarele =================

/** The perpendicular bisector of BC meets AC in D: the perimeter of ABD (p. 165, ex. 12). */
export function medPerimeterABD(rng: Rng): Made {
  let ab, ac
  do { ab = int(rng, 3, 15); ac = int(rng, ab + 1, 24) } while (ac === ab)
  return {
    text: `În triunghiul ascuțitunghic $ABC$, $AB = ${ab}$ cm și $AC = ${ac}$ cm. Mediatoarea laturii $BC$ intersectează $AC$ în $D$. Calculați perimetrul triunghiului $ABD$.`,
    solution: lines(
      `$D$ este pe mediatoarea segmentului $BC$, deci este egal depărtat de capetele lui: $DB = DC$.`,
      show(`\\mathcal{P}_{ABD} = AB + AD + DB = AB + AD + DC = AB + AC = ${ab} + ${ac} = ${ab + ac} \\text{ cm}`),
    ),
    noFig: true,
    verify: () => ab < ac,
  }
}

/** A on the perpendicular bisector of BC (and B on that of AC): the nature and the perimeter (p. 165, ex. 7–8). */
export function medNature(rng: Rng): Made {
  let ab, bc
  do { ab = int(rng, 3, 20); bc = int(rng, 2, 30) } while (bc >= 2 * ab || bc === ab)
  const s = int(rng, 3, 25)
  return {
    text: `a) Vârful $A$ al triunghiului $ABC$ se află pe mediatoarea segmentului $BC$, $AB = ${ab}$ cm și $BC = ${bc}$ cm. Stabiliți natura triunghiului $ABC$ și calculați perimetrul lui. b) Vârfurile $A$ și $B$ ale triunghiului $ABC$ se află pe mediatoarele laturilor $BC$, respectiv $AC$, iar $AB = ${s}$ cm. Stabiliți natura triunghiului $ABC$ și calculați perimetrul lui.`,
    solution: lines(
      `a) $A$ este egal depărtat de $B$ și $C$: $AC = AB = ${ab}$ cm, deci triunghiul este isoscel (cu baza $BC$), iar $\\mathcal{P} = ${ab} + ${ab} + ${bc} = ${2 * ab + bc}$ cm.`,
      `b) $AB = AC$ (din $A$) și $BA = BC$ (din $B$), deci $AB = BC = CA = ${s}$ cm: triunghiul este echilateral și $\\mathcal{P} = 3 \\cdot ${s} = ${3 * s}$ cm.`,
    ),
    noFig: true,
    verify: () => valid(ab, ab, bc),
  }
}

/** The circumcentre: OA = OB = OC; in a right triangle the midpoint of the hypotenuse (p. 177, II.4; p. 170). */
export function medCircum(rng: Rng): Made {
  const r = int(rng, 2, 20)
  const h = 2 * int(rng, 3, 25)
  return {
    text: `a) Punctul $O$ este centrul cercului circumscris triunghiului $ABC$ și $AO = ${r}$ cm. Calculați $BO + CO$. b) Un triunghi dreptunghic are ipotenuza de ${h} cm. Aflați raza cercului circumscris lui și lungimea medianei corespunzătoare ipotenuzei.`,
    solution: lines(
      `a) Centrul cercului circumscris este egal depărtat de vârfuri: $BO = CO = AO = ${r}$ cm, deci $BO + CO = ${2 * r}$ cm.`,
      `b) Centrul cercului circumscris unui triunghi dreptunghic este mijlocul ipotenuzei, iar mediana corespunzătoare ipotenuzei are jumătate din ipotenuză: raza și mediana au $${h} : 2 = ${h / 2}$ cm.`,
    ),
    noFig: true,
    verify: () => h % 2 === 0,
  }
}

// ================= 1.6 Înălțimile =================

/** The heights MQ, NR meet in H; ∠MHR and ∠MNH give the angles (p. 168, ex. 9). */
export function htAngles(rng: Rng): Made {
  let p, n1
  do { p = int(rng, 30, 85); n1 = int(rng, 5, 60) } while (90 - n1 >= 90 || 180 - p - (90 - n1) >= 90 || 180 - p - (90 - n1) <= 0)
  const m = 90 - n1, n = 180 - p - m
  return {
    text: `Se consideră un triunghi ascuțitunghic $MNP$ și $MQ$, respectiv $NR$, înălțimi ale triunghiului. Dacă $MQ \\cap NR = \\{H\\}$, $${ang('MHR')} = ${deg(p)}$ și $${ang('MNH')} = ${deg(n1)}$, calculați măsurile unghiurilor triunghiului.`,
    solution: lines(
      `În triunghiul dreptunghic $MRH$: $${ang('HMR')} = 90^\\circ - ${deg(p)} = ${deg(90 - p)}$. În triunghiul dreptunghic $MQP$: $${ang('MPQ')} = 90^\\circ - ${ang('QMP')} = 90^\\circ - ${deg(90 - p)} = ${deg(p)}$.`,
      `În triunghiul dreptunghic $NRM$: $${ang('NMR')} = 90^\\circ - ${deg(n1)} = ${deg(m)}$.`,
      `Deci $${ang('M')} = ${deg(m)}$, $${ang('P')} = ${deg(p)}$, $${ang('N')} = 180^\\circ - ${deg(m)} - ${deg(p)} = ${deg(n)}$.`,
    ),
    noFig: true,
    verify: () => m + n + p === 180 && Math.max(m, n, p) < 90,
  }
}

/** H the orthocentre of an acute triangle: ∠BHC = 180° − ∠A, ∠CHE = ∠A, ∠BHC = k · ∠A (p. 168, ex. 13; p. 175, II.2; p. 177, I.4). */
export function htBHC(rng: Rng): Made {
  const a = int(rng, 30, 85), bhc = int(rng, 95, 150)
  const k = pick(rng, [2, 3, 4, 5])
  const a3 = 180 / (k + 1)
  return {
    text: `În triunghiul ascuțitunghic $ABC$, $BM$ și $CN$ sunt înălțimi ($M \\in AC$, $N \\in AB$), iar $H$ este ortocentrul. a) Știind că $${ang('BAC')} = ${deg(a)}$, calculați măsurile unghiurilor $BHC$ și $CHM$. b) Știind că $${ang('BHC')} = ${deg(bhc)}$, calculați măsura unghiului $BAC$. c) Dacă $${ang('BHC')} = ${k} \\cdot ${ang('BAC')}$, aflați măsura unghiului $BAC$.`,
    solution: lines(
      `În patrulaterul $ANHM$ unghiurile din $N$ și $M$ sunt drepte, deci $${ang('NHM')} = 360^\\circ - 90^\\circ - 90^\\circ - ${ang('A')} = 180^\\circ - ${ang('A')}$, iar $${ang('BHC')} = ${ang('NHM')}$ (opuse la vârf). Altfel: în triunghiul dreptunghic $CNA$, $${ang('NCA')} = 90^\\circ - ${ang('A')}$, iar în triunghiul dreptunghic $CMH$, $${ang('CHM')} = 90^\\circ - ${ang('HCM')} = ${ang('A')}$.`,
      `a) $${ang('BHC')} = 180^\\circ - ${deg(a)} = ${deg(180 - a)}$, $${ang('CHM')} = ${deg(a)}$.`,
      `b) $${ang('BAC')} = 180^\\circ - ${deg(bhc)} = ${deg(180 - bhc)}$.`,
      `c) $180^\\circ - ${ang('A')} = ${k} \\cdot ${ang('A')} \\Rightarrow ${k + 1} \\cdot ${ang('A')} = 180^\\circ \\Rightarrow ${ang('A')} = ${num(a3)}^\\circ$.`,
    ),
    noFig: true,
    verify: () => Math.abs((180 - a3) - k * a3) < 1e-9 && 180 - bhc < 90,
  }
}

/** The angle between the height AH and the bisector AI: |∠B − ∠C| / 2 (p. 177, II.3). */
export function htHAI(rng: Rng): Made {
  let b, c
  do { b = int(rng, 20, 85); c = int(rng, 20, 85) } while (b === c || (b - c) % 2 || b + c < 95)
  const a = 180 - b - c
  return {
    text: `În triunghiul $ABC$ cu $${ang('ABC')} = ${deg(b)}$ și $${ang('ACB')} = ${deg(c)}$ se construiesc înălțimea $AH$ ($H \\in BC$) și bisectoarea $AI$ ($I \\in BC$). Calculați măsura unghiului $HAI$.`,
    solution: lines(
      `$${ang('BAC')} = 180^\\circ - ${deg(b)} - ${deg(c)} = ${deg(a)}$, deci $${ang('BAI')} = ${num(a / 2)}^\\circ$.`,
      `În triunghiul dreptunghic $ABH$: $${ang('BAH')} = 90^\\circ - ${deg(b)} = ${deg(90 - b)}$.`,
      show(`${ang('HAI')} = |${ang('BAI')} - ${ang('BAH')}| = |${num(a / 2)}^\\circ - ${deg(90 - b)}| = ${deg(Math.abs(b - c) / 2)}`),
    ),
    noFig: true,
    verify: () => Math.abs(Math.abs(a / 2 - (90 - b)) - Math.abs(b - c) / 2) < 1e-9,
  }
}

/** The heights AD, the perpendiculars in B and C to BC meet AC in E and AB in F: ∠AEB and ∠CFB (p. 175, IV.1). */
export function htParallels(rng: Rng): Made {
  let b, c
  do { b = int(rng, 30, 85); c = int(rng, 30, 85) } while (b + c <= 95 || b === c)
  return {
    text: `În triunghiul ascuțitunghic $ABC$, $AD$ este înălțimea corespunzătoare laturii $BC$, $D \\in BC$. Se notează cu $E$ intersecția perpendicularei în punctul $B$ pe dreapta $BC$ cu dreapta $AC$ și cu $F$ intersecția perpendicularei în punctul $C$ pe dreapta $BC$ cu dreapta $AB$. a) Justificați că $EB \\parallel AD \\parallel FC$. b) Dacă $${ang('ACB')} = ${deg(c)}$, calculați măsura unghiului $AEB$. c) Dacă $${ang('ABC')} = ${deg(b)}$, calculați măsura unghiului $CFB$.`,
    solution: lines(
      `a) Dreptele $EB$, $AD$, $FC$ sunt toate perpendiculare pe $BC$, deci sunt paralele.`,
      `b) În triunghiul dreptunghic $EBC$ ($${ang('EBC')} = 90^\\circ$): $${ang('AEB')} = ${ang('CEB')} = 90^\\circ - ${deg(c)} = ${deg(90 - c)}$.`,
      `c) În triunghiul dreptunghic $FCB$: $${ang('CFB')} = 90^\\circ - ${deg(b)} = ${deg(90 - b)}$.`,
    ),
    noFig: true,
    verify: () => 90 - b > 0 && 90 - c > 0,
  }
}

// ================= 1.7 Medianele =================

/** The centroid divides each median 2 : 1 (p. 171, ex. 7; p. 174, IV.2; p. 172, ex. 14). */
export function medCentroid(rng: Rng): Made {
  const ae = 3 * int(rng, 2, 15), gd = int(rng, 2, 15), bg = 2 * int(rng, 2, 15), ge = int(rng, 2, 15)
  return {
    text: `Medianele $AE$, $BF$, $CD$ ale triunghiului $ABC$ sunt concurente în $G$. Calculați: a) $AG$ și $GE$, dacă $AE = ${ae}$ cm; b) $CD$, dacă $GD = ${gd}$ cm; c) $GF$ și $BF$, dacă $BG = ${bg}$ cm; d) $GA$, dacă $GE = ${ge}$ cm.`,
    solution: lines(
      `Centrul de greutate se află pe fiecare mediană la două treimi de vârf și o treime de bază.`,
      `a) $AG = \\frac{2}{3} \\cdot ${ae} = ${(2 * ae) / 3}$ cm, $GE = \\frac{1}{3} \\cdot ${ae} = ${ae / 3}$ cm.`,
      `b) $CD = 3 \\cdot GD = ${3 * gd}$ cm.`,
      `c) $GF = BG : 2 = ${bg / 2}$ cm, $BF = ${bg} + ${bg / 2} = ${(3 * bg) / 2}$ cm.`,
      `d) $GA = 2 \\cdot GE = ${2 * ge}$ cm.`,
    ),
    noFig: true,
    verify: () => ae % 3 === 0 && bg % 2 === 0,
  }
}

/** A triangle with whole sides, an even side BC and a whole median from A to it. */
function medianTriangle(rng: Rng): { bc: number; ab: number; ac: number; m: number } {
  for (let i = 0; i < 20000; i++) {
    const bc = 2 * int(rng, 3, 12), ab = int(rng, 3, 20), ac = int(rng, 3, 20)
    if (!valid(ab, ac, bc) || ab === ac) continue
    const m2 = (2 * ab * ab + 2 * ac * ac - bc * bc) / 4
    const m = Math.round(Math.sqrt(m2))
    if (m2 > 0 && m * m === m2) return { bc, ab, ac, m }
  }
  return { bc: 10, ab: 8, ac: 6, m: 5 }
}

/** The median AD and the perimeters of ABD, ACD, ABC (p. 170, problema 2; p. 175, II.4). */
export function medPerimeters(rng: Rng): Made {
  const t = medianTriangle(rng), h = t.bc / 2
  const pABD = t.ab + h + t.m, pACD = t.ac + h + t.m, p = t.ab + t.ac + t.bc
  const askAB = rng() < 0.5
  return {
    text: askAB
      ? `Punctul $M$ este mijlocul laturii $BC$ a triunghiului $ABC$. Dacă $BC = ${t.bc}$ cm, perimetrul triunghiului $ABM$ este egal cu ${pABD} cm, perimetrul triunghiului $ACM$ este egal cu ${pACD} cm și perimetrul triunghiului $ABC$ este egal cu ${p} cm, aflați lungimile laturilor $AB$ și $AC$ și a medianei $AM$.`
      : `Segmentul $AD$ este mediana corespunzătoare laturii $BC$ a unui triunghi $ABC$ ($D \\in BC$). Știind că $\\mathcal{P}_{ABD} = ${pABD}$ cm, $\\mathcal{P}_{ACD} = ${pACD}$ cm, $\\mathcal{P}_{ABC} = ${p}$ cm și $BC = ${t.bc}$ cm, calculați lungimea segmentului $AD$.`,
    solution: askAB
      ? lines(
        `$BM = MC = ${h}$ cm. Din perimetre: $AB + AM = ${pABD - h}$, $AC + AM = ${pACD - h}$ și $AB + AC = ${p - t.bc}$.`,
        `Scăzând primele două: ${pABD >= pACD ? `$AB - AC = ${pABD - pACD}$` : `$AC - AB = ${pACD - pABD}$`}. Cu $AB + AC = ${p - t.bc}$: $AB = ${t.ab}$ cm, $AC = ${t.ac}$ cm, iar $AM = ${pABD - h} - ${t.ab} = ${t.m}$ cm.`,
      )
      : lines(
        `$BD = DC = ${h}$ cm. Adunăm perimetrele triunghiurilor $ABD$ și $ACD$:`,
        show(`(AB + BD + AD) + (AC + DC + AD) = \\mathcal{P}_{ABC} + 2 \\cdot AD \\Rightarrow ${pABD} + ${pACD} = ${p} + 2 \\cdot AD \\Rightarrow AD = ${t.m} \\text{ cm}`),
      ),
    noFig: true,
    verify: () => pABD + pACD - p === 2 * t.m,
  }
}

/** The medians AM, BN with AG and GN given (p. 172, ex. 14 a). */
export function medTwoMedians(rng: Rng): Made {
  const ag = 2 * int(rng, 2, 15), gn = int(rng, 2, 15)
  return {
    text: `Fie $AM$ și $BN$ medianele unui triunghi $ABC$ și $G$ centrul de greutate al triunghiului. Se știe că $AG = ${ag}$ cm și $GN = ${gn}$ cm. Calculați lungimile segmentelor $GM$, $AM$, $BG$, $BN$.`,
    solution: lines(
      `$G$ împarte fiecare mediană în raportul $2 : 1$ de la vârf.`,
      `$GM = AG : 2 = ${ag / 2}$ cm, $AM = ${ag} + ${ag / 2} = ${(3 * ag) / 2}$ cm; $BG = 2 \\cdot GN = ${2 * gn}$ cm, $BN = ${2 * gn} + ${gn} = ${3 * gn}$ cm.`,
      gn === ag / 2 ? `Observăm că $AG = BG$ și $GM = GN$, deci triunghiurile $ABG$ și $MNG$ sunt isoscele.` : '',
    ),
    noFig: true,
    verify: () => ag % 2 === 0,
  }
}

/** G the centroid of ABC, G′ that of BCG: GG′ / AD (p. 171, ex. 12). */
export function medTwoCentroids(rng: Rng): Made {
  const ad = 9 * int(rng, 1, 6)
  return {
    text: `Se consideră un triunghi $ABC$ și se notează cu $D$ mijlocul laturii $BC$. Dacă $G$ este centrul de greutate al triunghiului $ABC$, iar $G'$ este centrul de greutate al triunghiului $BCG$, calculați raportul $\\frac{GG'}{AD}$ și lungimea segmentului $GG'$ pentru $AD = ${ad}$ cm.`,
    solution: lines(
      `$GD$ este mediană și în triunghiul $BCG$, deci $G' \\in GD$ și $G'D = \\frac{1}{3} GD$, $GG' = \\frac{2}{3} GD$.`,
      `Cum $GD = \\frac{1}{3} AD$, avem $GG' = \\frac{2}{3} \\cdot \\frac{1}{3} AD = \\frac{2}{9} AD$, deci $\\frac{GG'}{AD} = \\frac{2}{9}$.`,
      `Pentru $AD = ${ad}$ cm: $GG' = \\frac{2}{9} \\cdot ${ad} = ${(2 * ad) / 9}$ cm.`,
    ),
    noFig: true,
    verify: () => ad % 9 === 0,
  }
}

// ================= 1.8 Teste =================

/** An exterior angle of e° and: a right angle, an angle of t°, two congruent angles (p. 174, IV.1). */
export function testExterior(rng: Rng): Made {
  let e, t
  do { e = 2 * int(rng, 46, 85); t = int(rng, 15, 80) } while (e === 120 || 180 - e + t >= 180 || t === 180 - e || t === 90)
  const i = 180 - e
  return {
    text: `Determinați măsurile unghiurilor unui triunghi, știind că un unghi exterior are măsura egală cu $${deg(e)}$ și triunghiul are: a) un unghi drept; b) un unghi cu măsura de $${deg(t)}$; c) două unghiuri congruente.`,
    solution: lines(
      `Unghiul triunghiului alăturat unghiului exterior are $180^\\circ - ${deg(e)} = ${deg(i)}$, iar celelalte două au împreună $${deg(e)}$ (teorema unghiului exterior).`,
      `a) Unghiul drept este unul dintre celelalte două: unghiurile au $${deg(i)}$, $90^\\circ$ și $${deg(e - 90)}$.`,
      `b) Unghiurile au $${deg(i)}$, $${deg(t)}$ și $${deg(e - t)}$.`,
      `c) Fie celelalte două sunt congruente: $${deg(i)}$, $${deg(e / 2)}$, $${deg(e / 2)}$; fie unul dintre ele este congruent cu unghiul de $${deg(i)}$: $${deg(i)}$, $${deg(i)}$, $${deg(e - i)}$.`,
    ),
    noFig: true,
    verify: () => e - 90 > 0 && e - t > 0 && e - i > 0,
  }
}

/** The bisectors of B and C meet in I: ∠ABI, ∠BCI, ∠BIC and the sides of BIC in order (p. 175, IV.2). */
export function testBisBIC(rng: Rng): Made {
  let a, b
  do { a = 2 * int(rng, 10, 60); b = 2 * int(rng, 10, 60) } while (a + b >= 170 || b === 180 - a - b)
  const c = 180 - a - b, bic = 90 + a / 2
  const angs: [string, number][] = [['B', b / 2], ['C', c / 2], ['I', bic]]
  const side: Record<string, string> = { B: 'CI', C: 'BI', I: 'BC' }
  const order = [...angs].sort((u, v) => u[1] - v[1])
  return {
    text: `Bisectoarele unghiurilor $B$ și $C$ ale triunghiului $ABC$ se intersectează în punctul $I$. Dacă $${ang('BAC')} = ${deg(a)}$ și $${ang('ABC')} = ${deg(b)}$: a) calculați măsurile unghiurilor $ABI$, $BCI$ și $BIC$; b) scrieți în ordine crescătoare lungimile laturilor triunghiului $BIC$.`,
    solution: lines(
      `a) $${ang('ACB')} = 180^\\circ - ${deg(a)} - ${deg(b)} = ${deg(c)}$. $${ang('ABI')} = ${deg(b / 2)}$, $${ang('BCI')} = ${deg(c / 2)}$, $${ang('BIC')} = 180^\\circ - ${deg(b / 2)} - ${deg(c / 2)} = ${deg(bic)}$.`,
      `b) În triunghiul $BIC$: $${order.map(([n, v]) => `${ang(n === 'I' ? 'BIC' : n === 'B' ? 'IBC' : 'ICB')} = ${deg(v)}`).join(' < ')}$, iar unghiului mai mare i se opune latura mai mare: $${order.map(([n]) => side[n]).join(' < ')}$.`,
    ),
    noFig: true,
    verify: () => b / 2 + c / 2 + bic === 180,
  }
}

/** BE the bisector of ABC, BF that of ABE, FD ⊥ BC meets BE in G (p. 176, IV.1). */
export function testBisFD(rng: Rng): Made {
  let x, y
  do { x = 2 * int(rng, 8, 20); y = int(rng, x + 10, x + 80) } while (90 + x - y <= 5 || x + y >= 170)
  const B = 2 * x, C = y - x, A = 180 - x - y
  return {
    text: `În triunghiul $ABC$, $BE$ este bisectoarea unghiului $ABC$, $E \\in AC$, și $BF$ este bisectoarea unghiului $ABE$, $F \\in AE$. Dacă $FD \\perp BC$, $D \\in BC$, $FD \\cap BE = \\{G\\}$, $${ang('EBC')} = ${deg(x)}$ și $${ang('AEB')} = ${deg(y)}$, calculați măsurile unghiurilor triunghiurilor: a) $BFE$; b) $GFE$; c) $ABC$.`,
    solution: lines(
      `$${ang('ABE')} = ${ang('EBC')} = ${deg(x)}$, deci $${ang('ABC')} = ${deg(B)}$ și $${ang('FBE')} = ${deg(x / 2)}$.`,
      `a) $${ang('BEF')} = ${ang('AEB')} = ${deg(y)}$, $${ang('FBE')} = ${deg(x / 2)}$, $${ang('BFE')} = 180^\\circ - ${deg(y)} - ${deg(x / 2)} = ${deg(180 - y - x / 2)}$.`,
      `b) În triunghiul dreptunghic $BDG$: $${ang('BGD')} = 90^\\circ - ${deg(x)} = ${deg(90 - x)}$, iar $${ang('FGE')} = ${ang('BGD')}$ (opuse la vârf). În triunghiul $GFE$: $${ang('GEF')} = ${deg(y)}$, $${ang('FGE')} = ${deg(90 - x)}$, $${ang('GFE')} = 180^\\circ - ${deg(y)} - ${deg(90 - x)} = ${deg(90 + x - y)}$.`,
      `c) $${ang('AEB')}$ este exterior triunghiului $BEC$: $${ang('ACB')} = ${deg(y)} - ${deg(x)} = ${deg(C)}$; $${ang('ABC')} = ${deg(B)}$, $${ang('BAC')} = 180^\\circ - ${deg(B)} - ${deg(C)} = ${deg(A)}$.`,
    ),
    noFig: true,
    verify: () => A + B + C === 180 && A > 0 && C > 0,
  }
}

/** The acute angles of a right triangle inversely proportional to p and q (p. 175, II.1). */
export function testInverse(rng: Rng): Made {
  const all: [number, number][] = []
  for (let p = 1; p <= 9; p++) for (let q = p + 1; q <= 10; q++) if (gcd(p, q) === 1 && 90 % (p + q) === 0) all.push([p, q])
  const [p, q] = shuffle(rng, [...pick(rng, all)]) as [number, number]
  const k = 90 / (p + q)
  return {
    text: `Măsurile unghiurilor ascuțite ale unui triunghi dreptunghic sunt invers proporționale cu ${p} și ${q}. Aflați aceste măsuri.`,
    solution: lines(
      `Invers proporționale cu ${p} și ${q} înseamnă direct proporționale cu $\\frac{1}{${p}}$ și $\\frac{1}{${q}}$, adică cu ${q} și ${p}. Unghiurile ascuțite au împreună $90^\\circ$:`,
      show(`\\frac{x}{${q}} = \\frac{y}{${p}} = \\frac{90^\\circ}{${p + q}} = ${deg(k)}`),
      `Unghiurile au $${deg(q * k)}$ și $${deg(p * k)}$.`,
    ),
    noFig: true,
    verify: () => q * k * p === p * k * q && (p + q) * k === 90,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vi-book-triangle-lines', label: 'Bisectoare, mediatoare, înălțimi, mediane în triunghi (Mate 2000+)', topic: 'Geometrie', joins: 'vi-triangle',
    forms: {
      1: [bisIncenter, bisHalves, medNature, medCircum, medCentroid],
      2: [bisTriangleAngles, bisBIC, medPerimeterABD, htAngles, htBHC, htParallels, medPerimeters, medTwoMedians, testInverse],
      3: [bisMON, htHAI, medTwoCentroids, testExterior, testBisBIC, testBisFD],
    },
  },
]
