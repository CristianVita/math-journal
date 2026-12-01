// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), geometry of part I, unit 4 "Cercul", photographed by the
// user on 28 November 2026 (`clasa6\Mate2000+ Consolidare (Paralela 45)\Partea I\Geometrie\4 Cercul`): lessons 4.1 "Cercul,
// elemente în cerc" (pp. 190–191), 4.2 "Unghi la centru. Măsuri" (pp. 192–193), 4.3 "Pozițiile relative ale unei
// drepte față de un cerc. Pozițiile relative a două cercuri" (pp. 194–195), Testele 1–3 (pp. 196–198) and the
// self-assessment test (pp. 199–200). No stars: the levels go by content. Every form joins `vi-lines-circle`
// (generators.ts, through PUISOR). Pages 188–189 were not photographed (theory).
// Skipped: drawing, definitions to fill in, naming arcs and chords in a printed figure, the proofs (4.1/6, 7;
// Testul 1, IV.2b; autoevaluare, V).
import type { Made } from './generators'
import { onCircle, type Fig, type Pt } from '../models/figure'
import { int, pick, shuffle, type Rng } from './tex'
import type { GradeKind } from './grade6book1'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const show = (tex: string) => `$$${tex}$$`
const L = 'abcdefgh'
const deg = (n: number) => `${Number.isInteger(n) ? n : `${Math.floor(n)}{,}5`}^\\circ`
const ang = (s: string) => `\\angle ${s}`
const arc = (s: string) => `\\overset{\\frown}{${s}}`
const perp = (u: string, v: string) => `${u} \\perp ${v}`
/** A measure in minutes written as degrees and minutes: 49°16'. */
const dm = (min: number) => {
  const [d, m] = [Math.floor(min / 60), min % 60]
  return m ? `${d}^\\circ ${m}'` : `${d}^\\circ`
}
/** A length given in tenths of a centimetre: 15 → 1,5. */
const cm = (t: number) => (t % 10 ? `${Math.floor(t / 10)}{,}${t % 10}` : `${t / 10}`)
/** The arc from direction u to direction v, counterclockwise, in degrees. */
const ccw = (u: number, v: number) => (((v - u) % 360) + 360) % 360
/** The central angle that sees an arc: the arc itself, or 360° minus it. */
const central = (a: number) => (a <= 180 ? a : 360 - a)

/** A circle of centre O with points at the given directions (degrees, counterclockwise from east). */
function circleFig(dirs: Record<string, number>, o: { s?: string; ra?: string[] } = {}): Fig {
  const O: Pt = [110, 110], R = 85
  const p: Record<string, Pt> = { O }
  for (const [n, d] of Object.entries(dirs)) p[n] = onCircle(O, R, d)
  // the letter O goes in the widest gap between the segments from O
  const joined = (o.s ?? '').split(' ').flatMap((ch) => {
    const v = ch.split('-')
    return v.flatMap((x, i) => (x === 'O' ? [v[i - 1], v[i + 1]] : [])).filter((x) => x && dirs[x] !== undefined)
  }).map((n) => ((dirs[n] % 360) + 360) % 360).sort((a, b) => a - b)
  let label: Pt = [O[0] + 4, O[1] + 16]
  if (joined.length) {
    const gaps = joined.map((d, i) => [d, i + 1 < joined.length ? joined[i + 1] : joined[0] + 360]).sort((u, v) => (v[1] - v[0]) - (u[1] - u[0]))
    const [x, y] = onCircle(O, Math.min(40, Math.max(17, 11 / Math.sin((Math.min(gaps[0][1] - gaps[0][0], 180) * Math.PI) / 360))), (gaps[0][0] + gaps[0][1]) / 2)
    label = [x, y + 5]
  }
  return { w: 220, h: 220, p, c: [{ at: 'O', r: R }], s: o.s, ra: o.ra, dot: ['O', ...Object.keys(dirs)].join(' '), t: [{ at: label, s: 'O', italic: true, size: 14 }], l: { O: '' } }
}

// ================= 4.1 Cercul, elemente în cerc =================

/** Interior, exterior or on the circle, from OA in cm, mm or a fraction (p. 190, ex. 2, 4, 5; Testul 3, II.3). */
export function cPointPos(rng: Rng): Made {
  const r = int(rng, 8, 60) // mm
  const names = shuffle(rng, ['A', 'B', 'C', 'D', 'E', 'F', 'G']).slice(0, 6).sort()
  const kinds = shuffle(rng, ['in', 'in', 'out', 'out', 'on', pick(rng, ['in', 'out', 'on'])])
  const items = names.map((n, i) => {
    const k = kinds[i]
    let v: number
    do v = k === 'on' ? r : k === 'in' ? int(rng, 0, r - 1) : int(rng, r + 1, 2 * r + 10); while (k === 'in' && v === 0 && rng() < 0.7)
    const forms: string[] = [`${cm(v)}\\text{ cm}`, `${v}\\text{ mm}`]
    for (const q of [2, 3, 4]) if ((v * q) % 10 === 0 && v * q > 0) forms.push(`\\frac{${(v * q) / 10}}{${q}}\\text{ cm}`)
    if (v % 100 === 0 && v > 0) forms.push(`${v / 100}\\text{ dm}`)
    return { n, k, v, tex: pick(rng, forms) }
  })
  const list = (k: string) => items.filter((it) => it.k === k).map((it) => `$${it.n}$`).join(', ') || 'niciunul'
  const rTex = rng() < 0.5 ? `${cm(r)}\\text{ cm}` : `${r}\\text{ mm}`
  return {
    text: `Se consideră cercul de centru $O$ și rază $r = ${rTex}$ și punctele ${names.map((n) => `$${n}$`).join(', ')}, astfel încât ${items.map((it) => `$O${it.n} = ${it.tex}$`).join(', ')}. Scrieți punctele: a) interioare cercului; b) exterioare cercului; c) care aparțin cercului; d) care aparțin discului de centru $O$ și rază $r$.`,
    solution: lines(
      `Transformăm totul în milimetri: $r = ${r}$ mm, ${items.map((it) => `$O${it.n} = ${it.v}$ mm`).join(', ')}. Un punct este interior dacă distanța până la centru e mai mică decât raza, exterior dacă e mai mare și pe cerc dacă e egală cu raza.`,
      `a) Interioare: ${list('in')}. b) Exterioare: ${list('out')}. c) Pe cerc: ${list('on')}.`,
      `d) Discul este format din cerc și interiorul lui: ${items.filter((it) => it.k !== 'out').map((it) => `$${it.n}$`).join(', ')}.`,
    ),
    verify: () => items.every((it) => (it.k === 'in' ? it.v < r : it.k === 'out' ? it.v > r : it.v === r)),
    noFig: true,
  }
}

/** Points that divide the circle into n congruent arcs (p. 192, ex. 1). */
export function cFiveArcs(rng: Rng): Made {
  const n = pick(rng, [4, 5, 6, 8, 9, 10, 12])
  const P = 'ABCDEFGHIJKL'.slice(0, n).split('')
  const a = 360 / n
  const k = int(rng, 2, Math.min(n - 1, 5))
  const big = a * k
  if (big === 180) return cFiveArcs(rng)
  return {
    text: `Punctele ${P.map((x) => `$${x}$`).join(', ')}, în această ordine, împart cercul $\\mathcal{C}(O, r)$ în ${n} arce congruente. Calculați: a) măsura unui arc; b) măsura arcului $${arc(`A${P[k]}`)}$ care conține punctul $B$; c) măsura unghiului la centru $AO${P[k]}$.`,
    solution: lines(
      `a) Măsura cercului este $360^\\circ$, deci fiecare arc are $360^\\circ : ${n} = ${deg(a)}$.`,
      `b) Arcul de la $A$ la $${P[k]}$ prin $B$ cuprinde ${k} arce: $${k} \\cdot ${deg(a)} = ${deg(big)}$.`,
      big <= 180
        ? `c) Unghiul la centru are măsura arcului mic corespunzător: $${ang(`AO${P[k]}`)} = ${deg(big)}$.`
        : `c) Arcul de $${deg(big)}$ este arc mare; arcul mic $A${P[k]}$ are $360^\\circ - ${deg(big)} = ${deg(360 - big)}$, deci $${ang(`AO${P[k]}`)} = ${deg(360 - big)}$.`,
    ),
    fig: circleFig(Object.fromEntries(P.map((x, i) => [x, 90 - i * a])), { s: `A-O-${P[k]}` }),
    verify: () => a * n === 360 && central(big) <= 180,
  }
}

/** The minor and major arc from the central angle, in degrees and minutes (Testul 3, II.2; autoevaluare, II.1, II.4). */
export function cArcFromAngle(rng: Rng): Made {
  const a = int(rng, 20, 170) * 60 + (rng() < 0.6 ? int(rng, 1, 59) : 0)
  const b = int(rng, 190, 340) * 60 + (rng() < 0.6 ? int(rng, 1, 59) : 0)
  return {
    text: `Punctele $A$, $B$, $C$, $D$ sunt pe cercul $\\mathcal{C}(O, r)$. a) Dacă $${ang('AOB')} = ${dm(a)}$, aflați măsura arcului mic și măsura arcului mare $AB$. b) Dacă măsura arcului mare $CD$ este $${dm(b)}$, aflați măsura arcului mic $CD$ și măsura unghiului la centru $COD$.`,
    solution: lines(
      `a) Arcul mic are măsura unghiului la centru: $${arc('AB')} = ${dm(a)}$. Arcul mare: $360^\\circ - ${dm(a)} = ${a % 60 ? `359^\\circ 60' - ${dm(a)} = ` : ''}${dm(21600 - a)}$.`,
      `b) Arcul mic $CD$: $360^\\circ - ${dm(b)} = ${dm(21600 - b)}$, iar $${ang('COD')} = ${dm(21600 - b)}$.`,
    ),
    verify: () => a < 10800 && b > 10800,
  }
}

/** An arc as a percentage of the circle or of a semicircle (p. 192, ex. 6; p. 193, ex. 9; Testul 2, II.4). */
export function cPercentArc(rng: Rng): Made {
  const semi = rng() < 0.5
  const p = semi ? int(rng, 2, 38) * 5 : int(rng, 1, 19) * 5
  const m = ((semi ? 180 : 360) * p) / 100
  if (m === 180 || m === 360) return cPercentArc(rng)
  return {
    text: `Măsura unui arc $${arc('AB')}$ al cercului $\\mathcal{C}(O, r)$ reprezintă $${p}\\%$ din măsura ${semi ? 'unui semicerc' : 'cercului'}. Calculați măsura arcului și măsura unghiului la centru $AOB$.`,
    solution: lines(
      show(`${arc('AB')} = \\frac{${p}}{100} \\cdot ${semi ? 180 : 360}^\\circ = ${deg(m)}`),
      m < 180
        ? `Arcul este arc mic, deci $${ang('AOB')} = ${deg(m)}$.`
        : `Arcul este arc mare; arcul mic $AB$ are $360^\\circ - ${deg(m)} = ${deg(360 - m)}$, deci $${ang('AOB')} = ${deg(360 - m)}$.`,
    ),
    verify: () => central(m) > 0 && Number.isInteger(2 * m),
  }
}

/** The angle between the hands of a clock (p. 193, ex. 13; autoevaluare, II.2). */
export function cClock(rng: Rng): Made {
  const h = int(rng, 1, 11), half = rng() < 0.35
  const hour = 30 * h + (half ? 15 : 0), minute = half ? 180 : 0
  const d = Math.abs(hour - minute), a = central(d)
  if (a === 0) return cClock(rng)
  return {
    text: `Calculați ce unghi formează acele unui ceas care indică ora ${h}${half ? ':30' : ''}.`,
    solution: lines(
      'Cadranul este un cerc de $360^\\circ$ împărțit de cele 12 cifre în arce de $360^\\circ : 12 = 30^\\circ$; minutarul parcurge un arc de $6^\\circ$ pe minut, iar orarul $0{,}5^\\circ$ pe minut.',
      half
        ? `La ora ${h}:30 minutarul arată spre 6, iar orarul e la jumătatea drumului dintre ${h} și ${h + 1}: între ele sunt $${Math.floor(Math.abs(h - 5.5))}{,}5$ diviziuni, deci unghiul este $${Math.floor(Math.abs(h - 5.5))}{,}5 \\cdot 30^\\circ = ${deg(a)}$.`
        : `La ora ${h} minutarul arată spre 12, iar orarul spre ${h}: între ele sunt ${Math.min(h, 12 - h)} diviziuni, deci unghiul este $${Math.min(h, 12 - h)} \\cdot 30^\\circ = ${deg(a)}$.`,
    ),
    verify: () => a > 0 && a <= 180,
  }
}

/** A line and a circle from the distance to the centre (p. 194, ex. 2; p. 195, ex. 8). */
export function cLineCircle(rng: Rng): Made {
  const r = int(rng, 3, 15)
  const ds = shuffle(rng, [int(rng, r + 1, 2 * r + 3), 0, int(rng, 1, r - 1), r, pick(rng, [int(rng, r + 1, 2 * r + 3), int(rng, 1, r - 1)])])
  const pos = (d: number) => (d > r ? 'exterioară cercului' : d === r ? 'tangentă cercului' : `secantă cercului${d === 0 ? ' (trece prin centru)' : ''}`)
  return {
    text: `Se consideră un cerc de centru $O$ și raza de $${r}$ cm. Stabiliți poziția dreptei $d$ față de cerc, dacă distanța de la centrul cercului la dreapta $d$ este egală cu: ${ds.map((d, i) => `${L[i]}) $${d}$ cm`).join('; ')}.`,
    solution: lines(
      'Comparăm distanța de la centru la dreaptă cu raza: mai mare — dreaptă exterioară; egală — tangentă; mai mică — secantă.',
      ds.map((d, i) => `${L[i]}) $${d} ${d > r ? '>' : d === r ? '=' : '<'} ${r}$: dreapta este ${pos(d)}.`).join('\n\n'),
    ),
    verify: () => ds.includes(r) && ds.includes(0),
  }
}

type Pos = 'ext' | 'tanExt' | 'sec' | 'tanInt' | 'int' | 'conc'
const POS: Record<Pos, string> = { ext: 'exterioare', tanExt: 'tangente exterior', sec: 'secante', tanInt: 'tangente interior', int: 'interioare', conc: 'concentrice' }
function circlesWith(rng: Rng, k: Pos): [number, number, number] {
  const r1 = int(rng, 3, 9), r2 = int(rng, 1, r1 - (k === 'int' ? 2 : 1))
  const d = k === 'ext' ? r1 + r2 + int(rng, 1, 5) : k === 'tanExt' ? r1 + r2 : k === 'sec' ? int(rng, r1 - r2 + 1, r1 + r2 - 1) : k === 'tanInt' ? r1 - r2 : k === 'int' ? int(rng, 1, r1 - r2 - 1) : 0
  return [r1, r2, d]
}
const posOf = (r1: number, r2: number, d: number): Pos =>
  d === 0 ? 'conc' : d < r1 - r2 ? 'int' : d === r1 - r2 ? 'tanInt' : d < r1 + r2 ? 'sec' : d === r1 + r2 ? 'tanExt' : 'ext'

/** The relative position of two circles from r1, r2 and O1O2 (p. 195, ex. 3, 9; Testul 1, II.4; Testul 2, II.3). */
export function cTwoCircles(rng: Rng): Made {
  const kinds = shuffle(rng, ['ext', 'tanExt', 'sec', 'tanInt', 'int', 'conc'] as Pos[]).slice(0, 4)
  const rows = kinds.map((k) => circlesWith(rng, k))
  return {
    text: `Se consideră cercurile $\\mathcal{C}_1(O_1, r_1)$ și $\\mathcal{C}_2(O_2, r_2)$. Calculați suma și diferența razelor și stabiliți poziția relativă a cercurilor în fiecare caz: ${rows.map(([a, b, d], i) => `${L[i]}) $r_1 = ${a}$ cm, $r_2 = ${b}$ cm, $O_1O_2 = ${d}$ cm`).join('; ')}.`,
    solution: lines(
      'Comparăm distanța dintre centre cu $r_1 + r_2$ și cu $r_1 - r_2$: $d = 0$ — concentrice; $d < r_1 - r_2$ — interioare; $d = r_1 - r_2$ — tangente interior; $r_1 - r_2 < d < r_1 + r_2$ — secante; $d = r_1 + r_2$ — tangente exterior; $d > r_1 + r_2$ — exterioare.',
      rows.map(([a, b, d], i) => `${L[i]}) $r_1 + r_2 = ${a + b}$ cm, $r_1 - r_2 = ${a - b}$ cm, $O_1O_2 = ${d}$ cm: cercuri ${POS[posOf(a, b, d)]}.`).join('\n\n'),
    ),
    verify: () => rows.every((row, i) => posOf(...row) === kinds[i]),
    noFig: true,
  }
}

// ================= 4.2 Unghi la centru, arce =================

/** Two diameters AB and CD: the four minor arcs from one (p. 193, ex. 12). */
export function cMinorArcs(rng: Rng): Made {
  let a: number
  do a = int(rng, 4, 34) * 5; while (a === 90)
  return {
    text: `Pe un cerc de centru $O$ se consideră două diametre, $AB$ și $CD$. Dacă $${arc('AC')} = ${deg(a)}$, calculați măsura fiecărui arc mic care are capetele puncte aparținând mulțimii $\\{A, B, C, D\\}$ și măsura unghiului $BOC$.`,
    solution: lines(
      `$${ang('AOC')} = ${deg(a)}$, iar unghiurile $AOC$ și $BOD$ sunt opuse la vârf: $${arc('BD')} = ${deg(a)}$.`,
      `Unghiul $AOB$ este alungit: $${ang('BOC')} = 180^\\circ - ${deg(a)} = ${deg(180 - a)}$, deci $${arc('BC')} = ${arc('AD')} = ${deg(180 - a)}$.`,
      `Arcele $AB$ și $CD$ sunt semicercuri: $180^\\circ$.`,
    ),
    fig: circleFig({ A: 180, B: 0, C: 180 - a, D: 360 - a }, { s: 'A-O-B C-O-D' }),
    verify: () => a + (180 - a) === 180,
  }
}

/** A, B diametrically opposite, C and D on either side (p. 192, ex. 3; Testul 2, III). */
export function cDiamArcs(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 4, 34) * 5, b = int(rng, 4, 34) * 5
    if (a === b) continue
    const cod = 180 - a + b
    return {
      text: `Punctele $A$, $B$, $C$, $D$ sunt puncte ale unui cerc de centru $O$. Punctele $A$ și $B$ sunt diametral opuse, iar punctele $C$ și $D$ sunt de o parte și de alta a dreptei $AB$. Dacă arcele mici $${arc('AC')}$ și $${arc('BD')}$ au măsurile egale cu $${deg(a)}$, respectiv $${deg(b)}$, calculați măsurile unghiurilor $BOC$, $BOD$, $AOD$ și $COD$ și măsura arcului mare $BC$.`,
      solution: lines(
        `$${ang('AOC')} = ${deg(a)}$, iar $AOB$ este unghi alungit: $${ang('BOC')} = 180^\\circ - ${deg(a)} = ${deg(180 - a)}$. $${ang('BOD')} = ${arc('BD')} = ${deg(b)}$ și $${ang('AOD')} = 180^\\circ - ${deg(b)} = ${deg(180 - b)}$.`,
        cod > 180
          ? `$${ang('BOC')} + ${ang('BOD')} = ${deg(180 - a)} + ${deg(b)} = ${deg(cod)} > 180^\\circ$, deci $OB$ nu este în interiorul unghiului $COD$; în interiorul lui este $OA$: $${ang('COD')} = ${ang('COA')} + ${ang('AOD')} = ${deg(a)} + ${deg(180 - b)} = ${deg(360 - cod)}$.`
          : `$OB$ este în interiorul unghiului $COD$: $${ang('COD')} = ${ang('BOC')} + ${ang('BOD')} = ${deg(180 - a)} + ${deg(b)} = ${deg(cod)}$.`,
        `Arcul mare $BC$: $360^\\circ - ${deg(180 - a)} = ${deg(180 + a)}$.`,
      ),
      fig: circleFig({ A: 180, B: 0, C: 180 - a, D: -b }, { s: 'A-O-B C-O D-O' }),
      verify: () => central(ccw(-b, 180 - a)) === (cod > 180 ? 360 - cod : cod),
    }
  }
}

/** AB and CD diameters, BOC given: arcs through named points (Testul 2, IV.1). */
export function cTwoDiamNamed(rng: Rng): Made {
  const t = int(rng, 6, 34) * 5
  if (t === 90) return cTwoDiamNamed(rng)
  return {
    text: `Pe un cerc de centru $O$, punctele $A$ și $B$, respectiv $C$ și $D$, sunt diametral opuse, iar $${ang('BOC')} = ${deg(t)}$. Punctul $M$ este pe arcul mic $BC$, iar punctul $N$ pe arcul mic $AC$. Calculați măsurile arcelor: a) $${arc('BMC')}$; b) $${arc('ANC')}$; c) $${arc('BCD')}$; d) $${arc('ADB')}$.`,
    solution: lines(
      `a) $${arc('BMC')}$ este arcul mic $BC$: $${deg(t)}$.`,
      `b) $${ang('AOC')} = 180^\\circ - ${deg(t)} = ${deg(180 - t)}$ (unghiul $AOB$ e alungit), deci $${arc('ANC')} = ${deg(180 - t)}$.`,
      `c) $${arc('BCD')} = ${arc('BC')} + ${arc('CD')} = ${deg(t)} + 180^\\circ = ${deg(180 + t)}$ ($CD$ e diametru).`,
      `d) $${arc('ADB')}$ este semicercul care conține $D$: $180^\\circ$.`,
    ),
    fig: circleFig({ B: 0, C: t, A: 180, D: 180 + t, M: t / 2, N: (t + 180) / 2 }, { s: 'A-O-B C-O-D' }),
    verify: () => ccw(0, t) === t && ccw(0, 180 + t) === 180 + t,
  }
}

/** C and D symmetric about the diameter AB (Testul 2, IV.2). */
export function cSymDiam(rng: Rng): Made {
  const t = int(rng, 10, 80)
  const cd = 2 * t
  return {
    text: `Se consideră un cerc $\\mathcal{C}(O, r)$, cu $r = ${cm(int(rng, 10, 40))}$ cm. Punctele $C$ și $D$ sunt situate pe cerc și sunt simetrice față de diametrul $AB$, iar $${ang('AOC')} = ${deg(t)}$. Calculați: a) măsura unghiului la centru $BOC$; b) măsura unghiului $COD$; c) măsura arcului $${arc('CDB')}$.`,
    solution: lines(
      `a) Unghiul $AOB$ este alungit: $${ang('BOC')} = 180^\\circ - ${deg(t)} = ${deg(180 - t)}$.`,
      `b) $AB$ este mediatoarea segmentului $CD$, deci și bisectoarea unghiului $COD$: $${ang('AOD')} = ${ang('AOC')} = ${deg(t)}$ și $${ang('COD')} = ${deg(cd)}$${cd === 180 ? ' ($C$ și $D$ sunt diametral opuse)' : ''}.`,
      `c) Arcul $CDB$ trece prin $A$ și $D$: $${arc('CA')} + ${arc('AD')} + ${arc('DB')} = ${deg(t)} + ${deg(t)} + ${deg(180 - t)} = ${deg(180 + t)}$.`,
    ),
    fig: circleFig({ A: 180, B: 0, C: 180 - t, D: 180 + t }, { s: 'A-O-B C-O-D' }),
    verify: () => t + t + 180 - t === 180 + t,
  }
}

/** OC ⊥ OB and the arcs (p. 193, ex. 15; Testul 3, IV.2; autoevaluare, II.3). */
export function cPerpArcs(rng: Rng): Made {
  if (rng() < 0.5) {
    const t = int(rng, 10, 80)
    if (t === 45 && rng() < 0.5) return cPerpArcs(rng)
    return {
      text: `Pe un cerc de centru $O$ se consideră punctele $A$, $B$, $C$, astfel încât $${ang('AOB')} = ${deg(t)}$ și $${perp('OC', 'OB')}$. a) Dacă punctul $B$ este interior unghiului $AOC$, calculați măsurile arcelor mici $AB$, $BC$ și $AC$. b) Dacă punctul $B$ este exterior unghiului $AOC$, calculați măsurile arcelor mari $AB$, $BC$ și $AC$.`,
      solution: lines(
        `a) $${arc('AB')} = ${deg(t)}$, $${arc('BC')} = 90^\\circ$, iar $${ang('AOC')} = ${deg(t)} + 90^\\circ = ${deg(90 + t)}$, deci $${arc('AC')} = ${deg(90 + t)}$.`,
        `b) Acum $A$ și $C$ sunt de aceeași parte a dreptei $OB$: $${ang('AOC')} = 90^\\circ - ${deg(t)} = ${deg(90 - t)}$. Arcele mari: $AB$: $360^\\circ - ${deg(t)} = ${deg(360 - t)}$; $BC$: $360^\\circ - 90^\\circ = 270^\\circ$; $AC$: $360^\\circ - ${deg(90 - t)} = ${deg(270 + t)}$.`,
      ),
      fig: circleFig({ B: 0, A: t, C: -90 }, { s: 'A-O-B O-C', ra: ['BOC'] }),
      verify: () => t + 90 <= 180 && 90 - t > 0,
    }
  }
  const t = int(rng, 10, 80)
  return {
    text: `Pe cercul de centru $O$, punctele $A$ și $B$ sunt diametral opuse, punctele $C$ și $D$ sunt de aceeași parte a dreptei $AB$, $${ang('BOC')} = ${deg(t)}$ și $${perp('DO', 'CO')}$. Aflați măsurile arcelor: a) $${arc('ADC')}$; b) $${arc('DCB')}$; c) $${arc('DAB')}$; d) $${arc('ABC')}$.`,
    solution: lines(
      `$${ang('AOC')} = 180^\\circ - ${deg(t)} = ${deg(180 - t)}$ și $${ang('AOD')} = ${ang('AOC')} - ${ang('COD')} = ${deg(180 - t)} - 90^\\circ = ${deg(90 - t)}$.`,
      `a) $${arc('ADC')} = ${arc('AD')} + ${arc('DC')} = ${deg(90 - t)} + 90^\\circ = ${deg(180 - t)}$.`,
      `b) $${arc('DCB')} = 90^\\circ + ${deg(t)} = ${deg(90 + t)}$.`,
      `c) $${arc('DAB')} = ${arc('DA')} + 180^\\circ = ${deg(270 - t)}$.`,
      `d) $${arc('ABC')}$ trece prin $B$ pe semicercul fără $C$ și $D$: $180^\\circ + ${deg(t)} = ${deg(180 + t)}$.`,
    ),
    fig: circleFig({ A: 180, B: 0, C: t, D: t + 90 }, { s: 'A-O-B C-O-D', ra: ['COD'] }),
    verify: () => ccw(t, 180) === 180 - t && ccw(0, t + 90) === 90 + t,
  }
}

/** Angles around O proportional to p, q, r; D the reflection of B in O (Testul 1, IV.1). */
export function cAroundProp(rng: Rng): Made {
  for (;;) {
    const [p, q, r] = [int(rng, 1, 7), int(rng, 1, 7), int(rng, 1, 7)]
    const s = p + q + r
    if (360 % s || (p === q && q === r)) continue
    const k = 360 / s
    const [a, b, c] = [p * k, q * k, r * k]
    if (Math.max(a, b, c) >= 180) continue
    return {
      text: `Unghiurile $AOB$, $BOC$ și $COA$ din jurul punctului $O$ au măsurile direct proporționale cu numerele $${p}$, $${q}$, respectiv $${r}$. Un cerc de centru $O$ intersectează laturile unghiurilor în punctele $A$, $B$, respectiv $C$. Se notează cu $D$ simetricul punctului $B$ față de punctul $O$. Aflați: a) măsurile unghiurilor $AOB$, $BOC$ și $AOC$; b) măsura arcului mic $CD$; c) măsura arcului mare $CD$.`,
      solution: lines(
        `a) Suma unghiurilor din jurul unui punct este $360^\\circ$: $${p === 1 ? '' : p}k + ${q === 1 ? '' : q}k + ${r === 1 ? '' : r}k = 360^\\circ$, $k = ${deg(k)}$. Deci $${ang('AOB')} = ${deg(a)}$, $${ang('BOC')} = ${deg(b)}$, $${ang('AOC')} = ${deg(c)}$.`,
        `b) $B$, $O$, $D$ sunt coliniare ($BD$ e diametru): $${ang('COD')} = 180^\\circ - ${ang('BOC')} = ${deg(180 - b)}$, deci arcul mic $CD$ are $${deg(180 - b)}$.`,
        `c) Arcul mare $CD$: $360^\\circ - ${deg(180 - b)} = ${deg(180 + b)}$.`,
      ),
      fig: circleFig({ A: 90, B: 90 - a, C: 90 - a - b, D: 270 - a }, { s: 'A-O B-O-D C-O' }),
      verify: () => a + b + c === 360 && central(ccw(270 - a, 90 - a - b)) === 180 - b,
    }
  }
}

/** The perpendicular bisector of a chord cuts the arcs in their midpoints (p. 193, ex. 10). */
export function cMediatorArc(rng: Rng): Made {
  const a = int(rng, 10, 85) * 2
  return {
    text: `Fie $A$ și $B$ două puncte pe cercul $\\mathcal{C}(O, r)$, astfel încât $${arc('AB')} = ${deg(a)}$ (arcul mic). Mediatoarea segmentului $AB$ intersectează arcul mare $AB$ în punctul $C$ și arcul mic $AB$ în punctul $D$. Calculați măsurile unghiurilor $AOD$ și $AOC$ și măsura arcului mare $AB$.`,
    solution: lines(
      `$OA = OB$ (raze), deci $O$ este pe mediatoarea lui $AB$; mediatoarea este dreapta $CD$, care trece prin $O$, iar $CD$ este diametru. Triunghiul $AOB$ fiind isoscel, mediatoarea este și bisectoarea unghiului $AOB$:`,
      show(`${ang('AOD')} = ${deg(a)} : 2 = ${deg(a / 2)}, \\quad ${ang('AOC')} = 180^\\circ - ${deg(a / 2)} = ${deg(180 - a / 2)}`),
      `Arcul mare $AB$: $360^\\circ - ${deg(a)} = ${deg(360 - a)}$.`,
    ),
    fig: circleFig({ D: 270, C: 90, A: 270 - a / 2, B: 270 + a / 2 }, { s: 'A-B C-O-D A-O-B' }),
    verify: () => a / 2 + 180 - a / 2 === 180,
  }
}

/** Ratios between arcs; the central angle COD (autoevaluare, IV). */
export function cArcRatio(rng: Rng): Made {
  for (;;) {
    const u = int(rng, 3, 12) * 10, v = int(rng, 2, 12) * 10
    const [p, q] = pick(rng, [[2, 3], [3, 2], [1, 2], [2, 1], [3, 4], [4, 3], [1, 3], [3, 5], [5, 3]] as [number, number][])
    if ((p * u) % q) continue
    const ad = (p * u) / q
    const w = 360 - u - v - ad
    if (w < 20 || w === 180) continue
    const right = u === 90
    return {
      text: `Pe cercul $\\mathcal{C}(O, r)$ se iau, în această ordine, punctele $A$, $B$, $C$, $D$, astfel încât $${ang('AOB')} = ${deg(u)}$, $${arc('BC')} = ${deg(v)}$ și $${p === 1 ? '' : `${p} \\cdot `}${arc('AB')} = ${q === 1 ? '' : `${q} \\cdot `}${arc('AD')}$ (arcele care nu conțin alte puncte dintre cele patru). Calculați: a) măsura arcului $${arc('AD')}$; b) măsura unghiului la centru $COD$.`,
      solution: lines(
        `a) $${arc('AB')} = ${ang('AOB')} = ${deg(u)}$${right ? ` ($${perp('OA', 'OB')}$)` : ''}, deci $${arc('AD')} = \\frac{${p} \\cdot ${deg(u)}}{${q}} = ${deg(ad)}$.`,
        `b) Cele patru arce acoperă cercul: $${arc('CD')} = 360^\\circ - ${deg(u)} - ${deg(v)} - ${deg(ad)} = ${deg(w)}$.`,
        w < 180 ? `Arcul $CD$ este arc mic, deci $${ang('COD')} = ${deg(w)}$.` : `Arcul $CD$ este arc mare, deci unghiul la centru $COD$ are $360^\\circ - ${deg(w)} = ${deg(360 - w)}$.`,
      ),
      fig: circleFig({ A: 90, B: 90 - u, C: 90 - u - v, D: 90 + ad }, { s: 'A-O-B C-O-D', ra: right ? ['AOB'] : [] }),
      verify: () => u + v + ad + w === 360 && p * u === q * ad,
    }
  }
}

// ================= 4.3 Poziții relative; testele =================

/** Circles with diameters MP and PN; equal circles at P and Q (p. 191, ex. 11; Testul 1, IV.2a). */
export function cTwoDiameters(rng: Rng): Made {
  if (rng() < 0.5) {
    const a = int(rng, 4, 16) * 10, p = int(rng, 1, a / 10 - 1) * 10
    return {
      text: `Desenați un segment $MN$ cu lungimea de $${cm(a)}$ cm și un punct $P$ pe segment, cu $MP = ${cm(p)}$ cm. Se construiesc cercurile $\\mathcal{C}_1$ de diametru $MP$ și $\\mathcal{C}_2$ de diametru $NP$. a) Aflați razele celor două cercuri. b) Aflați distanța dintre centrele cercurilor. c) Ce poziție au cercurile?`,
      solution: lines(
        `a) $PN = ${cm(a)} - ${cm(p)} = ${cm(a - p)}$ cm; $r_1 = ${cm(p)} : 2 = ${cm(p / 2)}$ cm, $r_2 = ${cm(a - p)} : 2 = ${cm((a - p) / 2)}$ cm.`,
        `b) Centrele sunt mijloacele $O_1$ și $O_2$ ale segmentelor $MP$ și $NP$: $O_1O_2 = O_1P + PO_2 = ${cm(p / 2)} + ${cm((a - p) / 2)} = ${cm(a / 2)}$ cm (jumătate din $MN$).`,
        `c) $O_1O_2 = r_1 + r_2$, deci cercurile sunt tangente exterior (în punctul $P$).`,
      ),
      verify: () => p / 2 + (a - p) / 2 === a / 2,
      noFig: true,
    }
  }
  for (;;) {
    const a = int(rng, 4, 20) * 5, s = int(rng, 1, 9) * 5
    const pq = a - 2 * s
    if (pq <= 0) continue
    const k = posOf(s, s, pq)
    return {
      text: `Se consideră un segment $MN$ cu lungimea de $${cm(a)}$ cm și punctele $P$ și $Q$ situate pe segmentul $MN$, astfel încât $MP = NQ = ${cm(s)}$ cm. Ce poziție au cercurile $\\mathcal{C}_1(P, r_1 = MP)$ și $\\mathcal{C}_2(Q, r_2 = NQ)$?`,
      solution: lines(
        `$PQ = MN - MP - NQ = ${cm(a)} - 2 \\cdot ${cm(s)} = ${cm(pq)}$ cm, iar $r_1 + r_2 = ${cm(2 * s)}$ cm.`,
        `$${cm(pq)} ${pq > 2 * s ? '>' : pq === 2 * s ? '=' : '<'} ${cm(2 * s)}$${pq < 2 * s ? ' și $PQ > r_1 - r_2 = 0$' : ''}, deci cercurile sunt ${POS[k]}.`,
      ),
      verify: () => ['ext', 'tanExt', 'sec'].includes(k),
      noFig: true,
    }
  }
}

/** A radius written with x: tangent and exterior lines (p. 195, ex. 5). */
export function cParamLine(rng: Rng): Made {
  for (;;) {
    const p = int(rng, 2, 5), q = int(rng, 1, 9), x0 = int(rng, 1, 8)
    const d1 = p * x0 + q, d2 = int(rng, q + 2 * p, q + 12 * p)
    if ((d2 - q) % p === 0 && rng() < 0.5) continue
    const max = Math.ceil((d2 - q) / p) - 1
    if (max < 0) continue
    return {
      text: `Fie cercul de centru $O$ și raza egală cu $(${p}x + ${q})$ cm, unde $x$ este un număr natural. a) Se știe că distanța de la centrul cercului la dreapta $d$ este de $${d1}$ cm. Aflați numărul $x$ pentru care dreapta $d$ este tangentă cercului. b) Se știe că distanța de la centrul cercului la dreapta $e$ este de $${d2}$ cm. Aflați cea mai mare valoare a lui $x$ pentru care dreapta $e$ este exterioară cercului.`,
      solution: lines(
        `a) Tangentă: distanța este egală cu raza, $${p}x + ${q} = ${d1}$, $${p}x = ${d1 - q}$, $x = ${x0}$.`,
        `b) Exterioară: raza este mai mică decât distanța, $${p}x + ${q} < ${d2}$, adică $${p}x < ${d2 - q}$, $x < ${(d2 - q) % p ? `\\frac{${d2 - q}}{${p}}` : (d2 - q) / p}$. Cea mai mare valoare naturală: $x = ${max}$ (raza $${p * max + q}$ cm $< ${d2}$ cm).`,
      ),
      verify: () => p * max + q < d2 && p * (max + 1) + q >= d2,
    }
  }
}

/** Two circles with the distance or a radius written with x (Testul 3, IV.1; p. 195, ex. 10). */
export function cParamCircles(rng: Rng): Made {
  if (rng() < 0.5) {
    const r1 = int(rng, 3, 9), r2 = int(rng, 1, r1 - 1), c = int(rng, 1, 6)
    const lo = c + r1 - r2 + 1, hi = c + r1 + r2 - 1
    return {
      text: `Se consideră cercurile $\\mathcal{C}_1(O_1, r_1)$ și $\\mathcal{C}_2(O_2, r_2)$, cu $r_1 = ${r1}$ cm, $r_2 = ${r2}$ cm și $O_1O_2 = (x - ${c})$ cm. Determinați valorile numărului natural $x$ pentru care cercurile sunt: a) concentrice; b) secante; c) tangente interior; d) tangente exterior.`,
      solution: lines(
        `$r_1 + r_2 = ${r1 + r2}$ cm, $r_1 - r_2 = ${r1 - r2}$ cm.`,
        `a) $O_1O_2 = 0$: $x - ${c} = 0$, $x = ${c}$.`,
        `b) $${r1 - r2} < x - ${c} < ${r1 + r2}$, adică $${lo - 1} < x < ${hi + 1}$: $x \\in \\{${Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).join(', ')}\\}$.`,
        `c) $x - ${c} = ${r1 - r2}$, $x = ${c + r1 - r2}$.`,
        `d) $x - ${c} = ${r1 + r2}$, $x = ${c + r1 + r2}$.`,
      ),
      verify: () => posOf(r1, r2, lo - c) === 'sec' && posOf(r1, r2, hi - c) === 'sec',
      noFig: true,
    }
  }
  for (;;) {
    const r2 = int(rng, 2, 9), d = int(rng, 3, 15)
    if (d <= r2) continue
    return {
      text: `Se consideră două cercuri $\\mathcal{C}_1(O_1, x\\text{ cm})$ și $\\mathcal{C}_2(O_2, ${r2}\\text{ cm})$. Aflați-l pe $x$, știind că distanța dintre centrele celor două cercuri este de $${d}$ cm și că cercurile sunt: a) tangente interior; b) tangente exterior.`,
      solution: lines(
        `a) Tangente interior: distanța dintre centre este diferența razelor. Cum $${d} > ${r2}$, cercul $\\mathcal{C}_1$ este cel mare: $x - ${r2} = ${d}$, $x = ${d + r2}$.`,
        `b) Tangente exterior: $x + ${r2} = ${d}$, $x = ${d - r2}$.`,
      ),
      verify: () => posOf(d + r2, r2, d) === 'tanInt' && posOf(Math.max(d - r2, r2), Math.min(d - r2, r2), d) === 'tanExt',
      noFig: true,
    }
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vi-book-circle', label: 'Cercul: unghi la centru, arce, poziții relative (Mate 2000+)', topic: 'Geometrie', joins: 'vi-lines-circle',
    forms: {
      1: [cPointPos, cFiveArcs, cArcFromAngle, cPercentArc, cClock, cLineCircle, cTwoCircles, cMinorArcs],
      2: [cDiamArcs, cTwoDiamNamed, cSymDiam, cPerpArcs, cAroundProp, cMediatorArc, cTwoDiameters, cParamLine],
      3: [cParamCircles, cArcRatio],
    },
  },
]
