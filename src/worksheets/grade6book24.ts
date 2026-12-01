// Grade VI contest problems from Mate 2000+ Consolidare (Paralela 45), part II, geometry, chapter "Triunghiul":
// "Probleme pentru pregătirea concursurilor școlare" (p. 231), photographed by the user, read on 1 December 2026.
// All ten are proofs: the statement is kept, the points get new letters each time (`relabel`), the solution is the
// full proof (after the book's answers, p. 294–295). Registered as the contest type `vi-contest-triangle` (level 4).
// The book has two misprints, fixed after its answers: ex. 3 "D este piciorul perpendicularei din B pe AC" (the book
// swaps B and D), ex. 10 "∠BAC = 120°" (the book writes 90°, for which b and c are false).
import type { Made } from './generators'
import { shuffle, type Rng } from './tex'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const ang = (s: string) => `\\angle ${s}`
const tri = (s: string) => `\\triangle ${s}`
const POOL = 'ABCDEFGHIKLMNOPQRSTUVXYZ'.split('')

/** New letters for every point named in the formulas of the text and the solution (only inside $…$). */
function relabel(rng: Rng, text: string, solution: string): Made {
  const inMath = (s: string, f: (m: string) => string) => s.split('$').map((p, i) => (i % 2 ? f(p) : p)).join('$')
  const used = new Set<string>()
  inMath(text + ' ' + solution, (m) => { for (const c of m.replace(/\\[a-zA-Z]+/g, '').match(/[A-Z]/g) ?? []) used.add(c); return m })
  const pts = [...used]
  const to = shuffle(rng, [...POOL]).slice(0, pts.length)
  const map: Record<string, string> = {}
  pts.forEach((p, i) => { map[p] = to[i] })
  const swap = (m: string) => m.replace(/\\[a-zA-Z]+|[A-Z]/g, (t) => (t.length === 1 ? map[t] : t))
  return { text: inMath(text, swap), solution: inMath(solution, swap), noFig: true, verify: () => new Set(to).size === pts.length }
}

/** Ex. 1: isosceles ABC, D the midpoint of AC, the parallel through D to AB. */
export function contestTri1(rng: Rng): Made {
  return relabel(rng,
    `Fie un triunghi isoscel $ABC$ cu baza $BC$ și $D$ mijlocul laturii $AC$. Paralela prin $D$ la $AB$ intersectează latura $BC$ în punctul $E$ și bisectoarea unghiului $ABC$ în punctul $F$. Demonstrați că: a) triunghiurile $DEC$ și $ADE$ sunt isoscele; b) $AE \\perp BC$ și $BE \\equiv EC \\equiv EF$.`,
    lines(
      `a) $DE \\parallel AB$, deci $${ang('DEC')} \\equiv ${ang('ABC')}$ (unghiuri corespondente). Cum $${ang('ABC')} \\equiv ${ang('ACB')}$, rezultă $${ang('DEC')} \\equiv ${ang('DCE')}$, deci triunghiul $DEC$ este isoscel: $DE \\equiv DC$. Dar $DC \\equiv DA$, deci $DE \\equiv DA$ și triunghiul $ADE$ este isoscel.`,
      `b) Din $DA \\equiv DE$: $${ang('DAE')} \\equiv ${ang('DEA')}$. Dar $${ang('DEA')} \\equiv ${ang('EAB')}$ (alterne interne, $DE \\parallel AB$, secanta $AE$), deci $${ang('EAC')} \\equiv ${ang('EAB')}$: $AE$ este bisectoarea unghiului $BAC$. În triunghiul isoscel $ABC$, bisectoarea unghiului opus bazei este și înălțime și mediană: $AE \\perp BC$ și $BE \\equiv EC$.`,
      `$${ang('EFB')} \\equiv ${ang('FBA')}$ (alterne interne, $EF \\parallel AB$, secanta $BF$) și $${ang('FBA')} \\equiv ${ang('FBE')}$ ($BF$ bisectoare), deci triunghiul $EBF$ este isoscel: $EF \\equiv EB$. Așadar $BE \\equiv EC \\equiv EF$.`,
    ))
}

/** Ex. 2: two parallels, a secant, the bisectors of two interior angles on the same side. */
export function contestTri2(rng: Rng): Made {
  return relabel(rng,
    `Fie două drepte paralele $a$ și $b$. O dreaptă $c$ intersectează dreapta $a$ în punctul $A$ și dreapta $b$ în punctul $B$. Bisectoarele a două unghiuri interne și de aceeași parte a secantei $c$ se intersectează în punctul $C$. Din $C$ se construiesc perpendiculare pe $a$, $b$ și $c$, ale căror picioare sunt $H$, $K$, $M$. Demonstrați că: a) triunghiul $ABC$ este dreptunghic; b) $CH = CM = CK$; c) $AB = AH + BK$.`,
    lines(
      `a) Unghiurile interne de aceeași parte a secantei sunt suplementare, deci jumătățile lor au suma $90^\\circ$: $${ang('CAB')} + ${ang('CBA')} = 90^\\circ$ și $${ang('ACB')} = 180^\\circ - 90^\\circ = 90^\\circ$.`,
      `b) Triunghiurile dreptunghice $CHA$ și $CMA$ au ipotenuza $AC$ comună și $${ang('HAC')} \\equiv ${ang('MAC')}$, deci $${tri('CHA')} \\equiv ${tri('CMA')}$ (IU): $CH = CM$ și $AH = AM$. Analog $${tri('CMB')} \\equiv ${tri('CKB')}$ (IU): $CM = CK$ și $BM = BK$.`,
      `c) Unghiurile $CAB$ și $CBA$ sunt ascuțite, deci $M$ se află pe segmentul $AB$: $AB = AM + MB = AH + BK$.`,
    ))
}

/** Ex. 3 (corrected): isosceles ABC, M the midpoint of BC, P the reflection of M in AC, BD ⊥ AC. */
export function contestTri3(rng: Rng): Made {
  return relabel(rng,
    `Fie un triunghi isoscel $ABC$ cu baza $BC$, $M$ mijlocul laturii $BC$, $I$ piciorul perpendicularei din $M$ pe $AC$ și $P$ astfel încât punctul $I$ este pe segmentul $MP$ și $MI = IP$. Dacă $D$ este piciorul perpendicularei din $B$ pe $AC$, demonstrați că: a) $${ang('DPM')} \\equiv ${ang('BAM')}$; b) $MD \\perp AP$.`,
    lines(
      `a) $BD \\perp AC$ și $MI \\perp AC$, deci $BD \\parallel MI$; cum $M$ este mijlocul lui $BC$, $MI$ este linie mijlocie în triunghiul $BDC$ și $ID \\equiv IC$.`,
      `Triunghiurile $DIP$ și $CIM$ au $ID \\equiv IC$, $${ang('DIP')} = ${ang('CIM')} = 90^\\circ$ și $IP \\equiv IM$, deci $${tri('DIP')} \\equiv ${tri('CIM')}$ (LUL) și $${ang('DPM')} \\equiv ${ang('IMC')}$. În triunghiul dreptunghic $IMC$: $${ang('IMC')} = 90^\\circ - ${ang('C')}$.`,
      `În triunghiul isoscel $ABC$, mediana $AM$ este și bisectoare și înălțime, deci $${ang('BAM')} = ${ang('MAC')} = 90^\\circ - ${ang('C')}$ (în triunghiul $AMC$). Rezultă $${ang('DPM')} \\equiv ${ang('BAM')}$.`,
      `b) $AC$ este mediatoarea segmentului $MP$, deci $AM = AP$, triunghiul $AMP$ este isoscel și $${ang('CAP')} \\equiv ${ang('MAC')}$, adică $${ang('CAP')} = 90^\\circ - ${ang('C')}$.`,
      `$MI$ este mediatoarea segmentului $DC$, deci $MD = MC$ și $${ang('MDC')} \\equiv ${ang('MCD')}$. Fie $MD \\cap AP = \\{N\\}$; $${ang('ADN')} \\equiv ${ang('MDC')}$ (opuse la vârf), deci $${ang('ADN')} = ${ang('C')}$.`,
      `În triunghiul $AND$: $${ang('NAD')} + ${ang('ADN')} = 90^\\circ - ${ang('C')} + ${ang('C')} = 90^\\circ$, deci $${ang('AND')} = 90^\\circ$ și $MD \\perp AP$.`,
    ))
}

/** Ex. 4: right triangle, D on the hypotenuse with AD = AB, the perpendicular from B on AD. */
export function contestTri4(rng: Rng): Made {
  return relabel(rng,
    `Fie un triunghi dreptunghic $ABC$ cu ipotenuza $BC$ și $AB < AC$ și fie punctul $D$ pe latura $BC$ astfel încât $AD = AB$. Perpendiculara din $B$ pe $AD$ intersectează pe $AD$ în punctul $E$ și pe $AC$ în punctul $F$. Demonstrați că: a) triunghiul $BFC$ este isoscel; b) punctul $C$ este egal depărtat de $AD$ și de paralela la $AB$ dusă prin $D$.`,
    lines(
      `a) Notăm $${ang('ABD')} = x$. Triunghiul $ABD$ este isoscel, deci $${ang('ADB')} = x$ și $${ang('BAD')} = 180^\\circ - 2x$.`,
      `În triunghiul dreptunghic $ABE$: $${ang('ABE')} = 90^\\circ - (180^\\circ - 2x) = 2x - 90^\\circ$, deci $${ang('FBC')} = ${ang('ABC')} - ${ang('ABF')} = x - (2x - 90^\\circ) = 90^\\circ - x$.`,
      `În triunghiul dreptunghic $ABC$: $${ang('FCB')} = 90^\\circ - x$. Așadar $${ang('FBC')} \\equiv ${ang('FCB')}$ și triunghiul $BFC$ este isoscel ($FB = FC$).`,
      `b) Fie $d$ paralela prin $D$ la $AB$ și $G$ un punct al ei, de aceeași parte a lui $BC$ ca $A$; $${ang('CDG')} \\equiv ${ang('CBA')}$ (corespondente), deci $${ang('CDG')} = x$.`,
      `Fie $K$ un punct pe semidreapta opusă semidreptei $DA$; $${ang('CDK')} \\equiv ${ang('ADB')}$ (opuse la vârf), deci $${ang('CDK')} = x$.`,
      `Semidreapta $DC$ este bisectoarea unghiului $GDK$, format de dreptele $d$ și $AD$, deci punctul $C$ este egal depărtat de cele două drepte.`,
    ))
}

/** Ex. 5: isosceles OAB, OD = AO on the extension of AO, the parallel through D to AB. */
export function contestTri5(rng: Rng): Made {
  return relabel(rng,
    `Fie un triunghi isoscel $OAB$ cu baza $AB$ și $D$ un punct astfel încât punctul $O$ aparține segmentului $AD$ și $OD = AO$. Paralela prin $D$ la $AB$ intersectează pe $OB$ în punctul $C$. Demonstrați că $${tri('OAB')} \\equiv ${tri('ODC')}$.`,
    lines(
      `$${ang('ODC')} \\equiv ${ang('OAB')}$ (alterne interne, $DC \\parallel AB$, secanta $AD$).`,
      `$${ang('DOC')} \\equiv ${ang('AOB')}$ (opuse la vârf) și $OD \\equiv OA$ (ipoteză).`,
      `Conform cazului ULU, $${tri('OAB')} \\equiv ${tri('ODC')}$.`,
    ))
}

/** Ex. 6: isosceles ABC, congruent triangles ABE and ACF built outside. */
export function contestTri6(rng: Rng): Made {
  return relabel(rng,
    `Fie un triunghi isoscel $ABC$ cu baza $BC$. Pe laturile $AB$ și $AC$ se construiesc triunghiurile congruente $ABE$ și $ACF$, neavând puncte interioare comune cu triunghiul inițial. Fie $BF \\cap CE = \\{O\\}$. Demonstrați că: a) $EF \\parallel BC$; b) $A$, $O$ și mijloacele segmentelor $BC$, $EF$ sunt puncte coliniare.`,
    lines(
      `Fie $M$ mijlocul lui $BC$ și $N$ mijlocul lui $EF$. Din $${tri('ABE')} \\equiv ${tri('ACF')}$: $AE \\equiv AF$, $BE \\equiv CF$, $${ang('BAE')} \\equiv ${ang('CAF')}$ și $${ang('ABE')} \\equiv ${ang('ACF')}$.`,
      `a) În triunghiul isoscel $ABC$, $AM$ este bisectoare și înălțime: $${ang('BAM')} \\equiv ${ang('CAM')}$, $AM \\perp BC$. Atunci $${ang('EAM')} = ${ang('EAB')} + ${ang('BAM')} = ${ang('FAC')} + ${ang('CAM')} = ${ang('FAM')}$, deci dreapta $AM$ este bisectoarea unghiului $EAF$.`,
      `Triunghiul $AEF$ este isoscel, deci bisectoarea $AM$ este și înălțime și mediană: $AM \\perp EF$ și $N \\in AM$. Din $AM \\perp EF$ și $AM \\perp BC$ rezultă $EF \\parallel BC$.`,
      `b) Triunghiurile $EBC$ și $FCB$ au $EB \\equiv FC$, $${ang('EBC')} = ${ang('EBA')} + ${ang('ABC')} = ${ang('FCA')} + ${ang('ACB')} = ${ang('FCB')}$ și latura $BC$ comună, deci $${tri('EBC')} \\equiv ${tri('FCB')}$ (LUL) și $${ang('ECB')} \\equiv ${ang('FBC')}$.`,
      `Triunghiul $OBC$ este isoscel, $OB = OC$, deci $O$ se află pe mediatoarea lui $BC$, adică pe dreapta $AM$. Așadar $A$, $O$, $M$, $N$ sunt coliniare.`,
    ))
}

/** Ex. 7: AD the bisector, parallels through B and C to AD. */
export function contestTri7(rng: Rng): Made {
  return relabel(rng,
    `Fie un triunghi $ABC$, $AD$ bisectoarea unghiului $BAC$ ($D \\in BC$), $E$ intersecția paralelei prin $B$ la $AD$ cu dreapta $AC$ și $F$ intersecția paralelei prin $C$ la $AD$ cu dreapta $AB$. Demonstrați că $${tri('AEF')} \\equiv ${tri('ABC')}$.`,
    lines(
      `$${ang('AEB')} \\equiv ${ang('DAC')}$ (corespondente, $BE \\parallel AD$, secanta $EC$) și $${ang('ABE')} \\equiv ${ang('BAD')}$ (alterne interne, secanta $AB$). Cum $${ang('BAD')} \\equiv ${ang('DAC')}$, triunghiul $ABE$ este isoscel: $AE \\equiv AB$.`,
      `Analog, $${ang('AFC')} \\equiv ${ang('BAD')}$ și $${ang('ACF')} \\equiv ${ang('DAC')}$, deci triunghiul $ACF$ este isoscel: $AF \\equiv AC$.`,
      `$E$ se află pe prelungirea lui $CA$, iar $F$ pe prelungirea lui $BA$, deci $${ang('EAF')} \\equiv ${ang('CAB')}$ (opuse la vârf). Conform cazului LUL, $${tri('AEF')} \\equiv ${tri('ABC')}$.`,
    ))
}

/** Ex. 8: D the intersection of the bisectors of B and C, parallels through C to BD and through B to CD. */
export function contestTri8(rng: Rng): Made {
  return relabel(rng,
    `Fie triunghiul $ABC$ și $D$ punctul de intersecție al bisectoarelor unghiurilor $ABC$ și $ACB$. Paralela prin $C$ la $BD$ intersectează $AB$ în punctul $E$, iar paralela prin $B$ la $CD$ intersectează $AC$ în punctul $F$. Demonstrați că $BE \\equiv CF$.`,
    lines(
      `$${ang('BEC')} \\equiv ${ang('ABD')}$ (corespondente, $CE \\parallel BD$, secanta $AE$) și $${ang('BCE')} \\equiv ${ang('DBC')}$ (alterne interne, secanta $BC$). Cum $${ang('ABD')} \\equiv ${ang('DBC')}$, triunghiul $BEC$ este isoscel: $BE \\equiv BC$.`,
      `Analog, triunghiul $CFB$ este isoscel: $CF \\equiv CB$.`,
      `Rezultă $BE \\equiv CF$.`,
    ))
}

/** Ex. 9: isosceles ABC, E on AC, F on the extension of BA with AF = AE. */
export function contestTri9(rng: Rng): Made {
  return relabel(rng,
    `Se consideră triunghiul $ABC$ isoscel, cu baza $BC$. Fie punctele $E$ pe segmentul $AC$ și $F$ pe semidreapta $BA$ astfel încât punctul $A$ aparține segmentului $BF$ și $AF \\equiv AE$. Demonstrați că $EF \\perp BC$.`,
    lines(
      `$${ang('FAE')}$ este unghi exterior triunghiului $ABC$: $${ang('FAE')} = ${ang('B')} + ${ang('C')} = 2 \\cdot ${ang('B')}$.`,
      `Triunghiul $AEF$ este isoscel, deci $${ang('AFE')} = (180^\\circ - 2 \\cdot ${ang('B')}) : 2 = 90^\\circ - ${ang('B')}$.`,
      `Fie $EF \\cap BC = \\{G\\}$. În triunghiul $BFG$: $${ang('FGB')} = 180^\\circ - ${ang('B')} - (90^\\circ - ${ang('B')}) = 90^\\circ$, deci $EF \\perp BC$.`,
    ))
}

/** Ex. 10 (corrected, ∠BAC = 120°): D the midpoint of AB, DE ⊥ BC, F on AC, the bisector of CFE. */
export function contestTri10(rng: Rng): Made {
  return relabel(rng,
    `Fie un triunghi isoscel $ABC$ cu baza $BC$ și cu $${ang('BAC')} = 120^\\circ$. Notăm cu $D$ mijlocul segmentului $AB$, cu $E$ piciorul perpendicularei din $D$ pe $BC$, cu $F$ intersecția dreptei $ED$ cu dreapta $AC$ și cu $H$ intersecția bisectoarei unghiului $CFE$ cu dreapta $BC$. Demonstrați că: a) $2AF = AC$; b) $BF \\perp FC$; c) $DH \\parallel AC$.`,
    lines(
      `a) Fie $AM \\perp BC$, $M \\in BC$; în triunghiul isoscel, $AM$ este și bisectoare: $${ang('BAM')} = ${ang('MAC')} = 60^\\circ$. $DE \\perp BC$, deci $DE \\parallel AM$.`,
      `$${ang('FDA')} \\equiv ${ang('DAM')}$ (alterne interne, secanta $AB$) și $${ang('DFA')} \\equiv ${ang('MAC')}$ (corespondente, secanta $FC$), deci $${ang('FDA')} = ${ang('DFA')} = 60^\\circ$ și triunghiul $AFD$ este echilateral: $AF = AD = \\dfrac{AB}{2} = \\dfrac{AC}{2}$, adică $2AF = AC$.`,
      `b) $DF = DA = DB$, deci triunghiul $BDF$ este isoscel; $${ang('BDF')} = 180^\\circ - 60^\\circ = 120^\\circ$, deci $${ang('BFD')} = 30^\\circ$ și $${ang('BFC')} = ${ang('BFD')} + ${ang('DFA')} = 30^\\circ + 60^\\circ = 90^\\circ$: $BF \\perp FC$.`,
      `c) $${ang('CFE')} = ${ang('AFD')} = 60^\\circ$, deci $${ang('DFH')} = 30^\\circ$ și $${ang('BFH')} = 30^\\circ + 30^\\circ = 60^\\circ$. În triunghiul dreptunghic $BFC$, $${ang('C')} = 30^\\circ$, deci $${ang('FBC')} = 60^\\circ$: triunghiul $BFH$ este echilateral și $HB = HF$.`,
      `Din $DB = DF$ și $HB = HF$, dreapta $DH$ este mediatoarea segmentului $BF$, deci $DH \\perp BF$. Cum și $AC \\perp BF$, rezultă $DH \\parallel AC$.`,
    ))
}

export const CONTEST_TRIANGLE = [contestTri1, contestTri2, contestTri3, contestTri4, contestTri5, contestTri6, contestTri7, contestTri8, contestTri9, contestTri10]
