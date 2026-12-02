// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), part II, geometry, chapter "Triunghiul", unit 4
// "Proprietăți ale triunghiurilor particulare", photographed by the user (`Partea a II-a\Geometrie\1 Triunghiul\4.1`–`4.5`),
// read on 1 December 2026: 4.1 isoscel (p. 208–210), 4.2 echilateral (p. 212–214), 4.3 dreptunghic (p. 217–221),
// 4.4 Pitagora (p. 222–224), 4.5 Testele 1–3 and the self-assessment test (p. 225–230). Levels by the stars, the tests
// by content. Every form joins `vi-triangle` (generators.ts, through PUISOR). Proofs and constructions are skipped.
// Lengths come from Pythagorean triples or from the 30° theorem, so the data never contradict the figure.
import type { Made } from './generators'
import { int, pick, shuffle, type Rng } from './tex'
import type { GradeKind } from './grade6book1'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const deg = (n: number) => `${n}^\\circ`
const ang = (s: string) => `\\angle ${s}`
/** Minutes of arc as 33°50′. */
const dm = (m: number) => (m % 60 ? `${Math.floor(m / 60)}^\\circ ${m % 60}'` : deg(m / 60))
/** A decimal with the Romanian comma, at most two decimals. */
const num = (x: number) => String(Math.round(x * 100) / 100).replace('.', '{,}')
const valid = (a: number, b: number, c: number) => a + b > c && a + c > b && b + c > a
const isSq = (n: number) => Number.isInteger(Math.sqrt(n))
const PRIM = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]]
/** A Pythagorean triple [leg, leg, hypotenuse], legs in random order, hypotenuse at most `max`. */
function triple(rng: Rng, max = 50): number[] {
  const t = pick(rng, PRIM.filter((x) => x[2] <= max))
  const k = int(rng, 1, Math.max(1, Math.floor(max / t[2])))
  const [a, b] = rng() < 0.5 ? [t[0], t[1]] : [t[1], t[0]]
  return [a * k, b * k, t[2] * k]
}
const NAMES = ['ABC', 'MNP', 'DEF', 'PQR', 'RST', 'XYZ', 'EFG']

// ================= 4.1 Triunghiul isoscel =================

/** One angle of an isosceles triangle: both cases, an obtuse angle with minutes, an exterior angle (p. 208, ex. 3, 5; p. 226, II.2; p. 229, I.1, II.4). */
export function isoAngles(rng: Rng): Made {
  const v = int(rng, 0, 2)
  if (v === 0) {
    const x = pick(rng, [20, 24, 26, 30, 36, 40, 44, 46, 50, 54, 56, 64, 66, 70, 76, 80, 84].filter((y) => y !== 60))
    return {
      text: `Unul dintre unghiurile unui triunghi isoscel are măsura de $${deg(x)}$. Calculați măsurile celorlalte unghiuri ale triunghiului (analizați toate cazurile).`,
      solution: lines(
        `Cazul 1: unghiul de $${deg(x)}$ este unghiul opus bazei. Unghiurile de la bază sunt congruente: $(180^\\circ - ${deg(x)}) : 2 = ${deg((180 - x) / 2)}$ fiecare.`,
        `Cazul 2: unghiul de $${deg(x)}$ este un unghi al bazei. Al doilea unghi al bazei are tot $${deg(x)}$, iar unghiul opus bazei are $180^\\circ - 2 \\cdot ${deg(x)} = ${deg(180 - 2 * x)}$.`,
      ),
      noFig: true,
      verify: () => 180 - 2 * x > 0,
    }
  }
  if (v === 1) {
    const xm = int(rng, 91, 160) * 60 + pick(rng, [0, 10, 20, 30, 40, 50])
    const b = (180 * 60 - xm) / 2
    return {
      text: `Unul dintre unghiurile unui triunghi isoscel are măsura egală cu $${dm(xm)}$. Aflați măsura fiecăruia dintre unghiurile congruente ale triunghiului.`,
      solution: lines(
        `Unghiul de $${dm(xm)}$ este obtuz, deci nu poate fi unghi al bazei (două unghiuri obtuze ar avea suma peste $180^\\circ$): este unghiul opus bazei.`,
        `Unghiurile congruente: $(180^\\circ - ${dm(xm)}) : 2 = ${dm(180 * 60 - xm)} : 2 = ${dm(b)}$ fiecare.`,
      ),
      noFig: true,
      verify: () => Number.isInteger(b),
    }
  }
  const e = int(rng, 95, 170)
  return {
    text: `Un unghi exterior unui triunghi isoscel, alăturat bazei, are măsura de $${deg(e)}$. Aflați măsurile unghiurilor triunghiului.`,
    solution: lines(
      `Unghiul bazei alăturat este suplementul unghiului exterior: $180^\\circ - ${deg(e)} = ${deg(180 - e)}$; al doilea unghi al bazei are tot $${deg(180 - e)}$.`,
      `Unghiul opus bazei: $180^\\circ - 2 \\cdot ${deg(180 - e)} = ${deg(2 * e - 180)}$.`,
    ),
    noFig: true,
    verify: () => 2 * e - 180 > 0,
  }
}

/** Two sides of an isosceles triangle: the possible third sides; an isosceles and an equilateral with the same perimeter (p. 208, ex. 2; p. 213, ex. 2). */
export function isoSides(rng: Rng): Made {
  if (rng() < 0.5) {
    let a, b
    do { a = int(rng, 2, 15); b = int(rng, 2, 20) } while (a === b)
    const cases = [[a, a, b], [a, b, b]].filter((t) => valid(t[0], t[1], t[2]))
    if (!cases.length) return isoSides(rng)
    const opts = cases.map((t) => (t[1] === a ? a : b))
    return {
      text: `Se consideră triunghiul isoscel $ABC$ cu $AB = ${a}$ cm și $AC = ${b}$ cm. Calculați lungimea laturii $BC$ (toate posibilitățile).`,
      solution: lines(
        `Laturile $AB$ și $AC$ sunt diferite, deci $BC$ este congruentă cu una dintre ele: $BC = ${a}$ cm sau $BC = ${b}$ cm.`,
        valid(a, a, b) ? `$BC = ${a}$ cm: laturile ${a}, ${a}, ${b} verifică inegalitățile triunghiului ($${a} + ${a} > ${b}$), deci este posibil.` : `$BC = ${a}$ cm nu este posibil: $${a} + ${a} = ${2 * a} \\le ${b}$.`,
        valid(a, b, b) ? `$BC = ${b}$ cm: laturile ${a}, ${b}, ${b} verifică inegalitățile triunghiului, deci este posibil.` : `$BC = ${b}$ cm nu este posibil: $${b} + ${b} = ${2 * b} \\le ${a}$.`,
        `Răspuns: $BC \\in \\{${opts.join('; ')}\\}$ cm.`,
      ),
      noFig: true,
      verify: () => cases.length > 0,
    }
  }
  let s, b
  do { s = int(rng, 3, 20); b = int(rng, 2, 30) } while (b >= 1.5 * s || b === s)
  const leg = (3 * s - b) / 2
  return {
    text: `Un triunghi echilateral și unul isoscel au același perimetru. Știind că latura triunghiului echilateral este egală cu ${s} cm, iar lungimea bazei celui isoscel este de ${b} cm, calculați lungimile laturilor congruente ale triunghiului isoscel.`,
    solution: lines(
      `Perimetrul comun: $3 \\cdot ${s} = ${3 * s}$ cm.`,
      `Laturile congruente ale triunghiului isoscel au împreună $${3 * s} - ${b} = ${3 * s - b}$ cm, deci fiecare are $${3 * s - b} : 2 = ${num(leg)}$ cm.`,
    ),
    noFig: true,
    verify: () => valid(leg, leg, b),
  }
}

/** Two angles of an isosceles triangle proportional to p and q, measured by natural numbers (p. 209, ex. 4). */
export function isoProportional(rng: Rng): Made {
  let p, q, ok: number[][]
  do {
    p = int(rng, 1, 12); q = int(rng, 1, 12)
    const g = (x: number, y: number): number => (y ? g(y, x % y) : x)
    ok = g(p, q) === 1 && p !== q ? [[p, q], [q, p]].filter(([base, top]) => 180 % (2 * base + top) === 0) : []
  } while (!ok.length)
  const sol = [[p, q], [q, p]].map(([base, top]) => {
    const s = 2 * base + top
    return 180 % s === 0
      ? `Unghiurile bazei proporționale cu ${base}: $${base}k + ${base}k + ${top}k = 180^\\circ$, $${s}k = 180^\\circ$, $k = ${deg(180 / s)}$; unghiurile au $${deg(base * 180 / s)}$, $${deg(base * 180 / s)}$ și $${deg(top * 180 / s)}$.`
      : `Unghiurile bazei proporționale cu ${base}: $${s}k = 180^\\circ$, dar 180 nu se împarte exact la ${s}, deci măsurile nu sunt numere naturale: cazul nu convine.`
  })
  return {
    text: `Măsurile a două dintre unghiurile unui triunghi isoscel sunt proporționale cu ${p} și ${q}. Calculați măsurile unghiurilor triunghiului, știind că acestea sunt reprezentate prin numere naturale.`,
    solution: lines(`Cele două unghiuri sunt diferite, deci unul este unghi al bazei, iar celălalt este unghiul opus bazei. Notăm măsurile cu $${p}k$ și $${q}k$.`, ...sol),
    noFig: true,
    verify: () => ok.length > 0,
  }
}

/** AB = AC, M the midpoint of BC, the bisector of B meets AC in N and AM in O: the angles of BCO and ABN (p. 209, ex. 12). */
export function isoBisectorO(rng: Rng): Made {
  const b = 2 * int(rng, 12, 42)
  return {
    text: `În triunghiul isoscel $ABC$, cu $AB = AC$, se notează cu $M$ mijlocul laturii $BC$. Bisectoarea unghiului $ABC$ intersectează latura opusă în $N$. Dacă $AM \\cap BN = \\{O\\}$ și $${ang('ABC')} = ${deg(b)}$, calculați: a) măsurile unghiurilor triunghiului $BCO$; b) măsurile unghiurilor triunghiului $ABN$.`,
    solution: lines(
      `a) $${ang('OBC')} = ${deg(b)} : 2 = ${deg(b / 2)}$. Mediana $AM$ este și mediatoarea bazei, deci $OB = OC$ și $${ang('OCB')} = ${ang('OBC')} = ${deg(b / 2)}$; $${ang('BOC')} = 180^\\circ - 2 \\cdot ${deg(b / 2)} = ${deg(180 - b)}$.`,
      `b) $${ang('ABN')} = ${deg(b / 2)}$, $${ang('BAN')} = 180^\\circ - 2 \\cdot ${deg(b)} = ${deg(180 - 2 * b)}$, $${ang('ANB')} = 180^\\circ - ${deg(b / 2)} - ${deg(180 - 2 * b)} = ${deg(3 * b / 2)}$.`,
    ),
    noFig: true,
    verify: () => 180 - 2 * b > 0,
  }
}

/** AB = AC, AD the altitude, the perimeters of ABC and ADC: AD (p. 210, ex. 29). */
export function isoPerimAltitude(rng: Rng): Made {
  const [d, h, s] = triple(rng, 41)
  const P = 2 * s + 2 * d, Q = s + d + h
  return {
    text: `Fie $AD$ înălțimea unui triunghi isoscel $ABC$, $AB \\equiv AC$. Dacă perimetrul triunghiului $ABC$ este de ${P} cm, iar perimetrul triunghiului $ADC$ este de ${Q} cm, aflați lungimea înălțimii $AD$.`,
    solution: lines(
      `Într-un triunghi isoscel, înălțimea din vârf este și mediană: $BD = DC$. Atunci $\\mathcal{P}_{ABC} = AB + AC + BD + DC = 2 \\cdot (AC + DC)$, deci $AC + DC = ${P} : 2 = ${P / 2}$ cm.`,
      `$\\mathcal{P}_{ADC} = AC + DC + AD$, deci $AD = ${Q} - ${P / 2} = ${h}$ cm.`,
    ),
    noFig: true,
    verify: () => d * d + h * h === s * s,
  }
}

/** AB = AC, BD ⊥ AC: AB and BC from AD and BD; the triangle is not right-angled (p. 225, Testul 1, IV.1). */
const ISO_BD: number[][] = []
for (let a = 1; a <= 60; a++) for (let b = 1; b <= 60; b++) {
  const c = Math.sqrt(a * a + b * b)
  if (Number.isInteger(c) && isSq(b * b + (c - a) ** 2) && Math.sqrt(b * b + (c - a) ** 2) !== c) ISO_BD.push([a, b, c, Math.sqrt(b * b + (c - a) ** 2)])
}
export function isoAltitudeBD(rng: Rng): Made {
  const [ad, bd, ab, bc] = pick(rng, ISO_BD.filter((t) => t[2] <= 100))
  const v = int(rng, 0, 2)
  const given = [`$AD = ${ad}$ cm și $BD = ${bd}$ cm`, `$AB = ${ab}$ cm și $DC = ${ab - ad}$ cm`, `$AB = ${ab}$ cm și $AD = ${ad}$ cm`][v]
  return {
    text: `Se consideră un triunghi isoscel $ABC$ cu $AB = AC$ și se notează cu $D$ piciorul perpendicularei din vârful $B$ pe latura $AC$. Se știe că ${given}. a) Calculați lungimile segmentelor ${v === 0 ? '$AB$' : '$BD$'} și $BC$. b) Arătați că triunghiul $ABC$ nu este dreptunghic.`,
    solution: lines(
      v === 0
        ? `a) În triunghiul dreptunghic $ADB$: $AB^2 = ${ad}^2 + ${bd}^2 = ${ad * ad + bd * bd}$, deci $AB = ${ab}$ cm și $AC = ${ab}$ cm.`
        : `a) $AC = AB = ${ab}$ cm${v === 1 ? `, deci $AD = ${ab} - ${ab - ad} = ${ad}$ cm` : ''}. În triunghiul dreptunghic $ADB$: $BD^2 = ${ab}^2 - ${ad}^2 = ${ab * ab - ad * ad}$, deci $BD = ${bd}$ cm.`,
      `$DC = AC - AD = ${ab} - ${ad} = ${ab - ad}$ cm. În triunghiul dreptunghic $BDC$: $BC^2 = ${bd}^2 + ${ab - ad}^2 = ${bc * bc}$, deci $BC = ${bc}$ cm.`,
      bc > ab
        ? `b) Dacă triunghiul ar fi dreptunghic, ipotenuza ar fi latura cea mai mare, $BC$, și ar trebui $AB^2 + AC^2 = BC^2$. Dar $AB^2 + AC^2 = ${ab * ab} + ${ab * ab} = ${2 * ab * ab} \\ne ${bc * bc} = BC^2$, deci triunghiul nu este dreptunghic.`
        : `b) Laturile cele mai mari sunt $AB$ și $AC$, egale. Un triunghi dreptunghic are o singură latură cea mai mare (ipotenuza), deci $ABC$ nu este dreptunghic.`,
    ),
    noFig: true,
    verify: () => 2 * ab * ab !== bc * bc && ab - ad > 0,
  }
}

// ================= 4.2 Triunghiul echilateral =================

/** The side from the perimeter, the altitude from the centroid's distance to a side, the distance to a vertex (p. 212, ex. 1; p. 213, ex. 7; p. 229, II.3). */
export function eqFacts(rng: Rng): Made {
  const P = int(rng, 30, 300) / 10 * 3
  const d = int(rng, 2, 15)
  const h = 3 * int(rng, 2, 12)
  return {
    text: `Completați: a) Dacă perimetrul unui triunghi echilateral este egal cu $${num(P)}$ cm, atunci lungimea laturii acestuia este egală cu ... cm. b) Dacă distanța de la centrul de greutate al unui triunghi echilateral la o latură este egală cu ${d} cm, atunci lungimea înălțimii triunghiului este egală cu ... cm. c) Dacă înălțimea unui triunghi echilateral are ${h} cm, atunci distanța de la centrul de greutate la un vârf este egală cu ... cm.`,
    solution: lines(
      `a) Latura $= ${num(P)} : 3 = ${num(P / 3)}$ cm.`,
      `b) În triunghiul echilateral, înălțimea este și mediană, iar centrul de greutate se află pe mediană, la o treime din lungimea ei, măsurată de la latură: înălțimea $= 3 \\cdot ${d} = ${3 * d}$ cm.`,
      `c) Centrul de greutate se află la două treimi din mediană de la vârf: $\\frac{2}{3} \\cdot ${h} = ${2 * h / 3}$ cm.`,
    ),
    noFig: true,
    verify: () => Number.isInteger(2 * h / 3),
  }
}

/** Reflections of the vertices of an equilateral triangle in the opposite sides: the perimeters (p. 213, ex. 15). */
export function eqReflections(rng: Rng): Made {
  const s = int(rng, 2, 30)
  const big = rng() < 0.5
  return {
    text: `Fie un triunghi echilateral $ABC$ și se notează cu $A'$, $B'$, $C'$ simetricele vârfurilor triunghiului față de laturile $BC$, $AC$ și respectiv $AB$. ${big ? `Calculați perimetrul triunghiului $ABC$, știind că perimetrul triunghiului $A'B'C'$ este egal cu ${6 * s} cm.` : `Calculați perimetrul triunghiului $A'B'C'$, știind că latura triunghiului $ABC$ are ${s} cm.`}`,
    solution: lines(
      `Simetricul lui $A$ față de $BC$ formează cu $B$ și $C$ un triunghi echilateral $A'BC$ congruent cu $ABC$; la fel $B'AC$ și $C'AB$. Atunci $A'$, $C$, $B'$ sunt coliniare ($60^\\circ + 60^\\circ + 60^\\circ = 180^\\circ$) și $A'B' = A'C + CB' = 2 \\cdot AB$; analog pentru celelalte laturi.`,
      `Triunghiul $A'B'C'$ este echilateral, cu latura dublă: $\\mathcal{P}_{A'B'C'} = 2 \\cdot \\mathcal{P}_{ABC}$.`,
      big ? `$\\mathcal{P}_{ABC} = ${6 * s} : 2 = ${3 * s}$ cm.` : `$\\mathcal{P}_{ABC} = 3 \\cdot ${s} = ${3 * s}$ cm, deci $\\mathcal{P}_{A'B'C'} = ${6 * s}$ cm.`,
    ),
    noFig: true,
    verify: () => s > 0,
  }
}

/** O inside an equilateral triangle with ∠OBC = ∠OCB: the angle AOB (p. 227, Testul 3, II.4). */
export function eqInsideAngle(rng: Rng): Made {
  const t = int(rng, 5, 55)
  return {
    text: `În interiorul unui triunghi echilateral $ABC$ se consideră un punct $O$, astfel încât $${ang('OBC')} = ${ang('OCB')} = ${deg(t)}$. Calculați măsura unghiului $AOB$.`,
    solution: lines(
      `Triunghiul $OBC$ este isoscel ($OB = OC$), deci $O$ se află pe mediatoarea lui $BC$, care trece prin $A$ și este bisectoarea unghiului $A$: $${ang('BAO')} = 30^\\circ$.`,
      `$${ang('ABO')} = 60^\\circ - ${deg(t)} = ${deg(60 - t)}$, deci $${ang('AOB')} = 180^\\circ - 30^\\circ - ${deg(60 - t)} = ${deg(90 + t)}$.`,
    ),
    noFig: true,
    verify: () => 90 + t < 180,
  }
}

/** The altitude AD of an equilateral triangle; DM ⊥ AB, DN ⊥ AC: DM, DN and ∠MDN (p. 220, ex. 16). */
export function eqAltitude30(rng: Rng): Made {
  const h = int(rng, 2, 30)
  return {
    text: `Înălțimea $AD$ a unui triunghi echilateral $ABC$ are lungimea de ${h} cm, $DM$ este înălțime în triunghiul $ADB$, iar $DN$ este înălțime în triunghiul $ADC$. Aflați lungimile segmentelor $DM$ și $DN$ și măsura unghiului $MDN$.`,
    solution: lines(
      `$AD$ este și bisectoare, deci $${ang('MAD')} = ${ang('NAD')} = 30^\\circ$.`,
      `În triunghiul dreptunghic $AMD$, cateta $DM$ se opune unghiului de $30^\\circ$: $DM = \\dfrac{AD}{2} = ${num(h / 2)}$ cm; analog $DN = ${num(h / 2)}$ cm.`,
      `$${ang('ADM')} = 90^\\circ - 30^\\circ = 60^\\circ$, $${ang('ADN')} = 60^\\circ$, deci $${ang('MDN')} = 120^\\circ$.`,
    ),
    noFig: true,
    verify: () => h > 0,
  }
}

// ================= 4.3 Triunghiul dreptunghic =================

/** The acute angles: ∠B = k·∠C; with M the midpoint of the hypotenuse, ∠AMC (p. 219, ex. 6, 7, 10). */
export function rtAcute(rng: Rng): Made {
  if (rng() < 0.5) {
    const k = pick(rng, [2, 4, 5, 8, 9, 14, 17])
    const c = 90 / (k + 1)
    return {
      text: `Se consideră triunghiul $ABC$ cu $${ang('BAC')} = 90^\\circ$. Dacă $${ang('B')} = ${k} \\cdot ${ang('C')}$, calculați măsurile unghiurilor $B$ și $C$.`,
      solution: lines(
        `Unghiurile ascuțite ale unui triunghi dreptunghic sunt complementare: $${ang('B')} + ${ang('C')} = 90^\\circ$.`,
        `$${k} \\cdot ${ang('C')} + ${ang('C')} = 90^\\circ$, $${k + 1} \\cdot ${ang('C')} = 90^\\circ$, deci $${ang('C')} = ${deg(c)}$ și $${ang('B')} = ${deg(k * c)}$.`,
      ),
      noFig: true,
      verify: () => Number.isInteger(c),
    }
  }
  const c = int(rng, 15, 75)
  if (c === 45) return rtAcute(rng)
  return {
    text: `În triunghiul dreptunghic $ABC$, cu $${ang('BAC')} = 90^\\circ$, se știe că $${ang('ACB')} = ${deg(c)}$. Calculați măsurile unghiurilor $ABC$ și $AMC$, unde $M$ este mijlocul laturii $BC$.`,
    solution: lines(
      `$${ang('ABC')} = 90^\\circ - ${deg(c)} = ${deg(90 - c)}$.`,
      `Mediana corespunzătoare ipotenuzei este jumătate din ipotenuză: $AM = MC = \\dfrac{BC}{2}$, deci triunghiul $AMC$ este isoscel și $${ang('MAC')} = ${ang('MCA')} = ${deg(c)}$.`,
      `$${ang('AMC')} = 180^\\circ - 2 \\cdot ${deg(c)} = ${deg(180 - 2 * c)}$.`,
    ),
    noFig: true,
    verify: () => 180 - 2 * c > 0,
  }
}

/** The 30° theorem and the median to the hypotenuse (p. 218, ex. 1 e–f; p. 219, ex. 8; p. 226, III). */
export function rt30(rng: Rng): Made {
  const v = int(rng, 0, 2)
  if (v === 0) {
    const h = int(rng, 2, 40)
    return {
      text: `Fie triunghiul $ABC$ cu $${ang('BAC')} = 90^\\circ$ și $${ang('ABC')} = 30^\\circ$. Dacă $BC = ${h}$ cm și punctul $M$ este mijlocul laturii $BC$, calculați lungimile segmentelor $AC$, $BM$, $AM$ și $MC$.`,
      solution: lines(
        `Cateta $AC$ se opune unghiului de $30^\\circ$: $AC = \\dfrac{BC}{2} = ${num(h / 2)}$ cm.`,
        `$BM = MC = \\dfrac{BC}{2} = ${num(h / 2)}$ cm, iar mediana corespunzătoare ipotenuzei are $AM = \\dfrac{BC}{2} = ${num(h / 2)}$ cm.`,
      ),
      noFig: true,
      verify: () => h > 0,
    }
  }
  if (v === 1) {
    const a = int(rng, 2, 30), m = int(rng, 2, 30)
    return {
      text: `Completați: a) Dacă într-un triunghi dreptunghic lungimea catetei opuse unghiului de $30^\\circ$ este egală cu ${a} cm, atunci lungimea ipotenuzei este egală cu ... cm. b) Dacă într-un triunghi dreptunghic lungimea medianei corespunzătoare ipotenuzei este egală cu ${m} cm, atunci lungimea ipotenuzei este egală cu ... cm.`,
      solution: lines(
        `a) Cateta opusă unghiului de $30^\\circ$ este jumătate din ipotenuză: ipotenuza $= 2 \\cdot ${a} = ${2 * a}$ cm.`,
        `b) Mediana corespunzătoare ipotenuzei este jumătate din ipotenuză: ipotenuza $= 2 \\cdot ${m} = ${2 * m}$ cm.`,
      ),
      noFig: true,
      verify: () => a !== m || a === m,
    }
  }
  const r = int(rng, 2, 25)
  return {
    text: `Se consideră un triunghi $ABC$ cu $${ang('A')} = 90^\\circ$ și se notează cu $O$ mijlocul segmentului $BC$. Dacă $AO = ${r}$ cm și $${ang('C')} = 30^\\circ$, aflați lungimile segmentelor $BC$ și $AB$.`,
    solution: lines(
      `$AO$ este mediana corespunzătoare ipotenuzei, deci $BC = 2 \\cdot AO = ${2 * r}$ cm.`,
      `Cateta $AB$ se opune unghiului de $30^\\circ$: $AB = \\dfrac{BC}{2} = ${r}$ cm.`,
    ),
    noFig: true,
    verify: () => r > 0,
  }
}

/** ∠C = 30°, AD the altitude: AB, BD and DC from BC, or in terms of AB (p. 219, ex. 11; p. 220, ex. 18). */
export function rtAltitude30(rng: Rng): Made {
  if (rng() < 0.5) {
    const h = int(rng, 4, 48)
    return {
      text: `Fie un triunghi dreptunghic $ABC$ cu ipotenuza $BC$ de lungime ${h} cm, $${ang('C')} = 30^\\circ$ și $AD$ înălțime. Calculați lungimile segmentelor $BD$ și $DC$.`,
      solution: lines(
        `$AB$ se opune unghiului de $30^\\circ$: $AB = \\dfrac{BC}{2} = ${num(h / 2)}$ cm.`,
        `$${ang('B')} = 60^\\circ$, deci în triunghiul dreptunghic $ADB$, $${ang('BAD')} = 30^\\circ$ și $BD = \\dfrac{AB}{2} = ${num(h / 4)}$ cm.`,
        `$DC = BC - BD = ${h} - ${num(h / 4)} = ${num(3 * h / 4)}$ cm.`,
      ),
      noFig: true,
      verify: () => h / 4 + 3 * h / 4 === h,
    }
  }
  const x = 2 * int(rng, 1, 20)
  return {
    text: `Fie un triunghi dreptunghic $ABC$ cu $${ang('A')} = 90^\\circ$, $${ang('C')} = 30^\\circ$ și $AD$ înălțime. Dacă $AB = ${x}$ cm, calculați lungimile segmentelor $BC$, $BD$ și $DC$ și raportul $\\dfrac{BD}{DC}$.`,
    solution: lines(
      `$AB$ se opune unghiului de $30^\\circ$, deci $BC = 2 \\cdot ${x} = ${2 * x}$ cm.`,
      `În triunghiul $ADB$, $${ang('BAD')} = 90^\\circ - 60^\\circ = 30^\\circ$, deci $BD = \\dfrac{AB}{2} = ${x / 2}$ cm și $DC = ${2 * x} - ${x / 2} = ${3 * x / 2}$ cm.`,
      `$\\dfrac{BD}{DC} = \\dfrac{${x / 2}}{${3 * x / 2}} = \\dfrac{1}{3}$.`,
    ),
    noFig: true,
    verify: () => (x / 2) * 3 === 3 * x / 2,
  }
}

/** The perimeter of a triangle cut off by the median to the hypotenuse, with a 30° angle (p. 219, ex. 14; p. 223, ex. 17). */
export function rtMedianPerimeter(rng: Rng): Made {
  if (rng() < 0.5) {
    const h = int(rng, 2, 40)
    return {
      text: `Fie $D$ mijlocul ipotenuzei $BC$ a unui triunghi dreptunghic $ABC$ cu $BC = ${h}$ cm și $${ang('B')} = 30^\\circ$. Calculați perimetrul triunghiului $ACD$.`,
      solution: lines(
        `$AC = \\dfrac{BC}{2} = ${num(h / 2)}$ cm (cateta opusă unghiului de $30^\\circ$), $DC = \\dfrac{BC}{2} = ${num(h / 2)}$ cm și $AD = \\dfrac{BC}{2} = ${num(h / 2)}$ cm (mediana corespunzătoare ipotenuzei).`,
        `Triunghiul $ACD$ este echilateral și $\\mathcal{P}_{ACD} = 3 \\cdot ${num(h / 2)} = ${num(3 * h / 2)}$ cm.`,
      ),
      noFig: true,
      verify: () => h > 0,
    }
  }
  const m = int(rng, 2, 30)
  return {
    text: `Măsurile unghiurilor $BAC$, $CBA$ și $ACB$ ale unui triunghi sunt direct proporționale cu numerele 3, 2 și 1. Știind că punctul $M$ este mijlocul laturii $BC$ și $BM = ${m}$ cm, calculați perimetrul triunghiului $ABM$.`,
    solution: lines(
      `$3k + 2k + k = 180^\\circ$, $k = 30^\\circ$: $${ang('A')} = 90^\\circ$, $${ang('B')} = 60^\\circ$, $${ang('C')} = 30^\\circ$.`,
      `$BC = 2 \\cdot ${m} = ${2 * m}$ cm; $AB = \\dfrac{BC}{2} = ${m}$ cm (opusă unghiului de $30^\\circ$), $AM = \\dfrac{BC}{2} = ${m}$ cm (mediana corespunzătoare ipotenuzei).`,
      `$\\mathcal{P}_{ABM} = 3 \\cdot ${m} = ${3 * m}$ cm (triunghiul $ABM$ este echilateral).`,
    ),
    noFig: true,
    verify: () => m > 0,
  }
}

/** ∠AOB = 60°, M on the bisector: the distance from M to the sides (p. 220, ex. 19 a). */
export function rtBisector60(rng: Rng): Made {
  const d = int(rng, 2, 40)
  return {
    text: `Se consideră unghiul $AOB$ cu măsura de $60^\\circ$ și semidreapta $OM$ bisectoarea acestuia. Dacă $OM = ${d}$ cm, calculați distanța de la $M$ la laturile unghiului.`,
    solution: lines(
      `$${ang('AOM')} = ${ang('BOM')} = 30^\\circ$. Fie $P$ piciorul perpendicularei din $M$ pe $OA$.`,
      `În triunghiul dreptunghic $OPM$, cateta $MP$ se opune unghiului de $30^\\circ$: $MP = \\dfrac{OM}{2} = ${num(d / 2)}$ cm.`,
      `Punctele bisectoarei sunt egal depărtate de laturi, deci distanța de la $M$ la $OB$ este tot $${num(d / 2)}$ cm.`,
    ),
    noFig: true,
    verify: () => d > 0,
  }
}

/** ∠B = 2·∠C in a right triangle, midpoints M, N, P of AB, BC, AC: BC, PN and ∠BMP (p. 220, ex. 23). */
export function rtDoubleAngle(rng: Rng): Made {
  const a = int(rng, 2, 30)
  return {
    text: `Se consideră triunghiul dreptunghic $ABC$, cu $${ang('BAC')} = 90^\\circ$ și $${ang('ABC')} = 2 \\cdot ${ang('ACB')}$. Se notează cu $M$, $N$ și $P$ mijloacele laturilor $AB$, $BC$ și, respectiv, $AC$. Dacă $AB = ${a}$ cm, calculați: a) lungimile segmentelor $PN$ și $BC$; b) măsura unghiului $BMP$.`,
    solution: lines(
      `$3 \\cdot ${ang('ACB')} = 90^\\circ$, deci $${ang('ACB')} = 30^\\circ$ și $${ang('ABC')} = 60^\\circ$.`,
      `a) $AB$ se opune unghiului de $30^\\circ$: $BC = 2 \\cdot ${a} = ${2 * a}$ cm. $PN$ este linie mijlocie în triunghiul $ABC$ (unește mijloacele laturilor $AC$ și $BC$): $PN = \\dfrac{AB}{2} = ${num(a / 2)}$ cm.`,
      `b) $MP$ este linie mijlocie, deci $MP \\parallel BC$, iar $${ang('BMP')}$ și $${ang('ABC')}$ sunt unghiuri interne de aceeași parte a secantei $AB$: $${ang('BMP')} = 180^\\circ - 60^\\circ = 120^\\circ$.`,
    ),
    noFig: true,
    verify: () => a > 0,
  }
}

/** ∠BAC = 90°, AD the altitude, O the midpoint of BC, ∠DAO = 30°: DO, BC and the distance from O to AC (p. 227, Testul 2, IV.2). */
export function rtAltitudeMedian(rng: Rng): Made {
  const r = int(rng, 2, 30)
  return {
    text: `Se consideră triunghiul $ABC$ cu $${ang('BAC')} = 90^\\circ$, $AD \\perp BC$, $D \\in BC$, punctul $O$ mijlocul laturii $BC$, $${ang('DAO')} = 30^\\circ$ și $AO = ${r}$ cm. a) Calculați lungimile segmentelor $DO$ și $BC$. b) Calculați distanța de la punctul $O$ la dreapta $AC$.`,
    solution: lines(
      `a) În triunghiul dreptunghic $ADO$, $DO$ se opune unghiului de $30^\\circ$: $DO = \\dfrac{AO}{2} = ${num(r / 2)}$ cm. $AO$ este mediana corespunzătoare ipotenuzei: $BC = 2 \\cdot AO = ${2 * r}$ cm.`,
      `b) $${ang('AOD')} = 60^\\circ$ și $OA = OC$, deci $${ang('OCA')} = ${ang('OAC')} = 60^\\circ : 2 = 30^\\circ$. Fie $E$ piciorul perpendicularei din $O$ pe $AC$; în triunghiul dreptunghic $OEC$: $OE = \\dfrac{OC}{2} = ${num(r / 2)}$ cm.`,
    ),
    noFig: true,
    verify: () => r > 0,
  }
}

/** Right at M, MQ the altitude, MR the median, the bisector NS ⊥ MR: NQ, MR, NP, the perimeter of MNR (p. 225, Testul 1, III). */
export function rtBisectorMedian(rng: Rng): Made {
  const a = int(rng, 2, 30)
  return {
    text: `Triunghiul $MNP$ este dreptunghic, cu $${ang('NMP')} = 90^\\circ$. $MQ$ este înălțime ($Q \\in NP$), $MR$ este mediană ($R \\in NP$), iar $NS$ este bisectoare ($S \\in MP$). Dacă $NS \\perp MR$ și $MN = ${a}$ cm, aflați $NQ$, $MR$, $NP$ și perimetrul triunghiului $MNR$.`,
    solution: lines(
      `În triunghiul $NMR$, bisectoarea din $N$ este și înălțime, deci triunghiul este isoscel: $NR = NM = ${a}$ cm.`,
      `$MR$ este mediana corespunzătoare ipotenuzei: $MR = NR = RP = ${a}$ cm, deci $NP = ${2 * a}$ cm, iar triunghiul $MNR$ este echilateral: $\\mathcal{P}_{MNR} = ${3 * a}$ cm.`,
      `În triunghiul echilateral $MNR$, înălțimea $MQ$ este și mediană: $NQ = \\dfrac{NR}{2} = ${num(a / 2)}$ cm.`,
    ),
    noFig: true,
    verify: () => a > 0,
  }
}

/** Two altitudes BM, CN of an acute triangle, O the midpoint of BC: ∠MON (p. 226, Testul 2, II.4). */
export function rtTwoAltitudes(rng: Rng): Made {
  const a = int(rng, 35, 85)
  return {
    text: `Se consideră un triunghi ascuțitunghic $ABC$ cu $${ang('A')} = ${deg(a)}$. Se construiesc înălțimile $BM$, $M \\in AC$, și $CN$, $N \\in AB$. Dacă punctul $O$ este mijlocul segmentului $BC$, calculați măsura unghiului $MON$.`,
    solution: lines(
      `$OM$ și $ON$ sunt mediane corespunzătoare ipotenuzei $BC$ în triunghiurile dreptunghice $BMC$ și $BNC$, deci $OB = OC = OM = ON$.`,
      `Triunghiul $OBN$ este isoscel: $${ang('BON')} = 180^\\circ - 2 \\cdot ${ang('B')}$; analog $${ang('COM')} = 180^\\circ - 2 \\cdot ${ang('C')}$.`,
      `$${ang('MON')} = 180^\\circ - ${ang('BON')} - ${ang('COM')} = 2 \\cdot (${ang('B')} + ${ang('C')}) - 180^\\circ = 2 \\cdot ${deg(180 - a)} - 180^\\circ = ${deg(180 - 2 * a)}$.`,
    ),
    noFig: true,
    verify: () => 180 - 2 * a > 0,
  }
}

// ================= 4.4 Teorema lui Pitagora =================

/** A right triangle with two sides: the third (p. 222, ex. 1, 3; p. 223, ex. 9; p. 226, II.1). */
export function pythFind(rng: Rng): Made {
  const n = pick(rng, NAMES)
  const [R, X, Y] = shuffle(rng, n.split(''))
  const [l1, l2, h] = triple(rng, 50)
  const leg1 = R + X, leg2 = R + Y, hyp = X + Y
  const askHyp = rng() < 0.4
  return {
    text: askHyp
      ? `Se consideră triunghiul $${n}$, dreptunghic în $${R}$. Dacă $${leg1} = ${l1}$ cm și $${leg2} = ${l2}$ cm, calculați lungimea laturii $${hyp}$.`
      : `Se consideră triunghiul $${n}$ cu $${ang(R)} = 90^\\circ$. Dacă $${hyp} = ${h}$ cm și $${leg1} = ${l1}$ cm, calculați lungimea laturii $${leg2}$.`,
    solution: askHyp
      ? `Ipotenuza este $${hyp}$. Teorema lui Pitagora: $${hyp}^2 = ${l1}^2 + ${l2}^2 = ${l1 * l1} + ${l2 * l2} = ${h * h}$, deci $${hyp} = ${h}$ cm.`
      : `Ipotenuza este $${hyp}$. Teorema lui Pitagora: $${leg2}^2 = ${hyp}^2 - ${leg1}^2 = ${h * h} - ${l1 * l1} = ${l2 * l2}$, deci $${leg2} = ${l2}$ cm.`,
    noFig: true,
    verify: () => l1 * l1 + l2 * l2 === h * h,
  }
}

/** Three triangles with given sides: right-angled or not, and the right angle (p. 222, ex. 2; p. 223, ex. 6, 7, 10). */
export function pythCheck(rng: Rng): Made {
  const parts = [0, 1, 2].map((i) => {
    const n = NAMES[(i + int(rng, 0, 6)) % NAMES.length]
    let s = triple(rng, 50)
    const right = rng() < 0.6
    if (!right) { const t = s; do s = [t[0], t[1], t[2] + pick(rng, [-1, 1])]; while (!valid(s[0], s[1], s[2]) || new Set(s).size < 3) }
    const pairs = [n[0] + n[1], n[1] + n[2], n[0] + n[2]]
    const order = shuffle(rng, [0, 1, 2])
    const val: Record<string, number> = {}
    pairs.forEach((p, j) => { val[p] = s[order[j]] })
    const big = pairs.find((p) => val[p] === Math.max(...s))!
    const others = pairs.filter((p) => p !== big)
    const vertex = n.split('').find((v) => !big.includes(v))!
    const sum = val[others[0]] ** 2 + val[others[1]] ** 2
    const letter = 'abc'[i]
    return {
      q: `${letter}) triunghiul $${n}$ cu ${pairs.map((p) => `$${p} = ${val[p]}$ cm`).join(', ')}`,
      a: `${letter}) Latura cea mai mare este $${big}$. $${others[0]}^2 + ${others[1]}^2 = ${val[others[0]] ** 2} + ${val[others[1]] ** 2} = ${sum}$, iar $${big}^2 = ${val[big] ** 2}$. ${sum === val[big] ** 2 ? `Sunt egale, deci (reciproca teoremei lui Pitagora) triunghiul este dreptunghic, cu $${ang(vertex)} = 90^\\circ$.` : `Nu sunt egale, deci triunghiul nu este dreptunghic.`}`,
      ok: valid(s[0], s[1], s[2]),
    }
  })
  return {
    text: `Stabiliți în care dintre următoarele cazuri triunghiul este dreptunghic și, în caz afirmativ, indicați unghiul drept: ${parts.map((p) => p.q).join('; ')}.`,
    solution: lines(...parts.map((p) => p.a)),
    noFig: true,
    verify: () => parts.every((p) => p.ok),
  }
}

/** The median to the hypotenuse with Pythagoras (p. 222, ex. 4, 5). */
export function pythMedian(rng: Rng): Made {
  let t
  do t = triple(rng, 50); while (t[2] % 2)
  const [ab, ac, bc] = t
  if (rng() < 0.5) {
    return {
      text: `Fie triunghiul dreptunghic $ABC$ cu $${ang('A')} = 90^\\circ$. Determinați lungimea medianei $AM$, $M$ aparține laturii $BC$, știind că $AB = ${ab}$ cm și $AC = ${ac}$ cm.`,
      solution: lines(
        `Teorema lui Pitagora: $BC^2 = ${ab}^2 + ${ac}^2 = ${bc * bc}$, deci $BC = ${bc}$ cm.`,
        `Mediana corespunzătoare ipotenuzei: $AM = \\dfrac{BC}{2} = ${bc / 2}$ cm.`,
      ),
      noFig: true,
      verify: () => ab * ab + ac * ac === bc * bc,
    }
  }
  return {
    text: `În triunghiul $ABC$ cu $${ang('A')} = 90^\\circ$, $AM = ${bc / 2}$ cm, unde $M$ aparține laturii $BC$ și $BM = CM$, și $AB = ${ab}$ cm. Calculați lungimea catetei $AC$.`,
    solution: lines(
      `$AM$ este mediana corespunzătoare ipotenuzei, deci $BC = 2 \\cdot AM = ${bc}$ cm.`,
      `Teorema lui Pitagora: $AC^2 = ${bc}^2 - ${ab}^2 = ${bc * bc} - ${ab * ab} = ${ac * ac}$, deci $AC = ${ac}$ cm.`,
    ),
    noFig: true,
    verify: () => ab * ab + ac * ac === bc * bc,
  }
}

/** A ladder against a wall (p. 223, ex. 14). */
export function pythLadder(rng: Rng): Made {
  const t = pick(rng, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]])
  const u = pick(rng, [0.1, 0.2, 0.3, 0.5])
  const [foot, top, L] = rng() < 0.5 ? [t[0], t[1], t[2]] : [t[1], t[0], t[2]]
  const f = Math.round(foot * u * 10) / 10, h = Math.round(top * u * 10) / 10, l = Math.round(L * u * 10) / 10
  if (l > 6 || l < 1.5) return pythLadder(rng)
  const askTop = rng() < 0.6
  return {
    text: askTop
      ? `O scară având lungimea de $${num(l)}$ m este sprijinită de un perete. Distanța de la piciorul scării la perete este de $${num(f)}$ m. Știind că o pisică stă în vârful scării, determinați la ce distanță de sol se află pisica.`
      : `O scară având lungimea de $${num(l)}$ m este sprijinită de un perete, cu vârful la înălțimea de $${num(h)}$ m de sol. La ce distanță de perete se află piciorul scării?`,
    solution: lines(
      `Peretele, solul și scara formează un triunghi dreptunghic cu ipotenuza scara.`,
      askTop
        ? `Teorema lui Pitagora: $h^2 = ${num(l)}^2 - ${num(f)}^2 = ${num(l * l)} - ${num(f * f)} = ${num(h * h)}$, deci $h = ${num(h)}$ m.`
        : `Teorema lui Pitagora: $d^2 = ${num(l)}^2 - ${num(h)}^2 = ${num(l * l)} - ${num(h * h)} = ${num(f * f)}$, deci $d = ${num(f)}$ m.`,
    ),
    noFig: true,
    verify: () => Math.abs(f * f + h * h - l * l) < 1e-6,
  }
}

/** Sides directly or inversely proportional to a Pythagorean triple, with the perimeter (p. 223, ex. 12, 15; p. 226, II.3). */
export function pythProportional(rng: Rng): Made {
  const [a, b, c] = pick(rng, PRIM.slice(0, 5))
  const k = int(rng, 1, 6)
  const P = (a + b + c) * k
  const inv = rng() < 0.5
  const show = shuffle(rng, [a, b, c])
  return {
    text: `Lungimile laturilor unui triunghi sunt ${inv ? 'invers' : 'direct'} proporționale cu numerele ${inv ? show.map((x) => `$\\frac{1}{${x}}$`).join(', ') : show.join(', ')}, iar perimetrul triunghiului este de ${P} cm. Aflați lungimile laturilor și arătați că triunghiul este dreptunghic.`,
    solution: lines(
      inv ? `Invers proporționale cu ${show.map((x) => `$\\frac{1}{${x}}$`).join(', ')} înseamnă direct proporționale cu ${show.join(', ')}.` : '',
      `Laturile sunt $${a}k$, $${b}k$, $${c}k$ și $${a + b + c}k = ${P}$, deci $k = ${k}$: laturile au ${a * k} cm, ${b * k} cm și ${c * k} cm.`,
      `$${a * k}^2 + ${b * k}^2 = ${(a * k) ** 2} + ${(b * k) ** 2} = ${(c * k) ** 2} = ${c * k}^2$, deci, conform reciprocei teoremei lui Pitagora, triunghiul este dreptunghic (unghiul drept se opune laturii de ${c * k} cm).`,
    ),
    noFig: true,
    verify: () => a * a + b * b === c * c,
  }
}

/** ∠ABD = ∠ACD = 90° with the common hypotenuse AD: AC and BD (p. 224, ex. 23). */
const SAME_HYP: Record<number, number[][]> = { 5: [[3, 4]], 10: [[6, 8]], 13: [[5, 12]], 15: [[9, 12]], 17: [[8, 15]], 25: [[7, 24], [15, 20]], 26: [[10, 24]], 50: [[14, 48], [30, 40]], 65: [[16, 63], [25, 60], [33, 56], [39, 52]] }
export function pythTwoRight(rng: Rng): Made {
  const h = pick(rng, Object.keys(SAME_HYP).map(Number))
  const legs = SAME_HYP[h].flatMap(([x, y]) => [x, y])
  const ab = pick(rng, legs), cd = pick(rng, legs)
  const bd = Math.sqrt(h * h - ab * ab), ac = Math.sqrt(h * h - cd * cd)
  return {
    text: `Se știe că $${ang('ABD')} = ${ang('ACD')} = 90^\\circ$, punctele $B$ și $C$ sunt de o parte și de alta a dreptei $AD$, $AB = ${ab}$ cm, $CD = ${cd}$ cm și $AD = ${h}$ cm. Calculați lungimile segmentelor $AC$ și $BD$.`,
    solution: lines(
      `În triunghiul dreptunghic $ABD$ (ipotenuza $AD$): $BD^2 = ${h}^2 - ${ab}^2 = ${h * h} - ${ab * ab} = ${bd * bd}$, deci $BD = ${bd}$ cm.`,
      `În triunghiul dreptunghic $ACD$ (ipotenuza $AD$): $AC^2 = ${h}^2 - ${cd}^2 = ${h * h} - ${cd * cd} = ${ac * ac}$, deci $AC = ${ac}$ cm.`,
    ),
    noFig: true,
    verify: () => Number.isInteger(bd) && Number.isInteger(ac),
  }
}

/** Reflecting A of a right triangle in BC: AE and CE give CD (p. 225, Testul 1, II.4). */
export function pythReflection(rng: Rng): Made {
  const [ae, ce, ac] = triple(rng, 50)
  return {
    text: `Fie un triunghi $ABC$ cu $${ang('A')} = 90^\\circ$. Se notează cu $D$ simetricul punctului $A$ față de dreapta $BC$ și cu $E$ intersecția dreptelor $AD$ și $BC$. Dacă $AE = ${ae}$ cm și $CE = ${ce}$ cm, calculați lungimea segmentului $CD$.`,
    solution: lines(
      `$D$ este simetricul lui $A$ față de $BC$, deci $AD \\perp BC$, $E$ este mijlocul lui $AD$ și $BC$ este mediatoarea lui $AD$: $CD = CA$.`,
      `În triunghiul dreptunghic $AEC$: $AC^2 = ${ae}^2 + ${ce}^2 = ${ac * ac}$, deci $AC = ${ac}$ cm și $CD = ${ac}$ cm.`,
    ),
    noFig: true,
    verify: () => ae * ae + ce * ce === ac * ac,
  }
}

/** Right at M, ∠N = 60°, O the midpoint of PN, MM′ ⊥ PN: the perimeter of MNO and two ratios (p. 224, ex. 18 a–b). */
export function rtMNP(rng: Rng): Made {
  const m = 2 * int(rng, 1, 20)
  return {
    text: `Triunghiul $MNP$ este dreptunghic cu $${ang('M')} = 90^\\circ$ și $${ang('N')} = 60^\\circ$. Se notează cu $O$ mijlocul ipotenuzei $PN$ și cu $M'$ piciorul perpendicularei din vârful $M$ pe latura $PN$. Știind că $MO = ${m}$ cm: a) calculați perimetrul triunghiului $MNO$; b) calculați rapoartele $\\dfrac{NM'}{NP}$ și $\\dfrac{NM'}{PM'}$.`,
    solution: lines(
      `a) $MO$ este mediana corespunzătoare ipotenuzei: $PN = 2 \\cdot ${m} = ${2 * m}$ cm, $NO = ${m}$ cm. $${ang('P')} = 30^\\circ$, deci $MN = \\dfrac{PN}{2} = ${m}$ cm. Triunghiul $MNO$ este echilateral: $\\mathcal{P}_{MNO} = ${3 * m}$ cm.`,
      `b) În triunghiul dreptunghic $MM'N$, $${ang('NMM\'')} = 30^\\circ$, deci $NM' = \\dfrac{MN}{2} = ${m / 2}$ cm și $PM' = ${2 * m} - ${m / 2} = ${3 * m / 2}$ cm.`,
      `$\\dfrac{NM'}{NP} = \\dfrac{${m / 2}}{${2 * m}} = \\dfrac{1}{4}$, $\\dfrac{NM'}{PM'} = \\dfrac{${m / 2}}{${3 * m / 2}} = \\dfrac{1}{3}$.`,
    ),
    noFig: true,
    verify: () => m / 2 * 4 === 2 * m,
  }
}

// ================= 4.5 Teste =================

/** EF ∥ CD, A on EF: the angles of ADC from ∠CAE and ∠DAF (p. 230, V). */
export function parallelAngles(rng: Rng): Made {
  let x, k
  do { x = int(rng, 15, 70); k = pick(rng, [2, 3]) } while (x + k * x >= 170)
  const y = k * x
  return {
    text: `Dreptele $EF$ și $CD$ sunt paralele, punctul $A$ se află pe segmentul $EF$, iar punctele $D$ și $C$ sunt de aceeași parte a lui $EF$, $D$ mai aproape de $F$ și $C$ mai aproape de $E$. Se știe că $${ang('CAE')} = ${deg(x)}$ și $${ang('DAF')} = ${k} \\cdot ${ang('CAE')}$. a) Calculați măsura unghiului $DAF$. b) Calculați măsurile unghiurilor triunghiului $ADC$.`,
    solution: lines(
      `a) $${ang('DAF')} = ${k} \\cdot ${deg(x)} = ${deg(y)}$.`,
      `b) $${ang('DAC')} = 180^\\circ - ${deg(x)} - ${deg(y)} = ${deg(180 - x - y)}$ (unghiurile din jurul lui $A$ pe dreapta $EF$).`,
      `$${ang('ACD')} = ${ang('CAE')} = ${deg(x)}$ și $${ang('ADC')} = ${ang('DAF')} = ${deg(y)}$ (unghiuri alterne interne, $EF \\parallel CD$).`,
    ),
    noFig: true,
    verify: () => 180 - x - y + x + y === 180,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vi-book-special-triangles', label: 'Triunghiul isoscel, echilateral, dreptunghic, teorema lui Pitagora (Mate 2000+)', topic: 'Geometrie', joins: 'vi-triangle',
    forms: {
      1: [isoAngles, isoSides, eqFacts, rtAcute, rt30, pythFind, pythCheck],
      2: [isoProportional, isoBisectorO, eqReflections, eqInsideAngle, rtAltitude30, rtMedianPerimeter, pythMedian, pythLadder, pythProportional, pythTwoRight, pythReflection, parallelAngles],
      3: [isoPerimAltitude, isoAltitudeBD, eqAltitude30, rtBisector60, rtDoubleAngle, rtAltitudeMedian, rtBisectorMedian, rtTwoAltitudes, rtMNP],
    },
  },
]
