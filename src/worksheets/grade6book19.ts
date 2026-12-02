// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), part II, geometry, chapter "Triunghiul", unit 1,
// photographed by the user on 1 December 2026 (`clasa6\Mate2000+ Consolidare (Paralela 45)\Partea a II-a\Geometrie\
// 1 Triunghiul`): lessons 1.1 "Triunghi. Definiție. Elemente. Clasificare. Perimetrul" (pp. 149–151), 1.2 "Suma
// măsurilor unghiurilor unui triunghi. Unghi exterior" (pp. 153–155) and 1.3 "Construcția triunghiurilor.
// Inegalități între elementele triunghiului" (pp. 157–159). Levels by the stars: * → 1, ** → 2, *** and **** → 3.
// Every form joins `vi-triangle` (generators.ts, through PUISOR).
// Skipped: drawing and naming (1.1/1–7, 10–11), counting triangles in a figure (1.1/4), the colouring problem (1.1/25),
// the proofs (1.2/13–14, 17–19, 22–24, 26–27, 29; 1.3/19–22, 30–33, 37), the constructions with ruler and protractor
// (1.3/1–5, 15–18, 23) and 1.2/30 (a chain of bisectors).
import type { Made } from './generators'
import { plane, type Fig, type Pt } from '../models/figure'
import { frac, gcd, int, pick, shuffle, type Rng } from './tex'
import { pctTex, q, qAdd, qDec, qDiv, qKind, qMul, qTex, type Q } from './ratUtil'
import type { GradeKind } from './grade6book1'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const show = (tex: string) => `$$${tex}$$`
const deg = (n: number) => `${n}^\\circ`
const ang = (s: string) => `\\angle ${s}`
/** A length in tenths of a centimetre: 15 → 1{,}5. */
const cm = (t: number) => (t % 10 ? `${Math.floor(t / 10)}{,}${t % 10}` : `${t / 10}`)
/** A decimal number written the Romanian way. */
const num = (x: number) => String(Math.round(x * 100) / 100).replace('.', '{,}')
/** An angle given in minutes: 3509 → 58° 29′. */
const dm = (m: number) => (m % 60 ? `${Math.floor(m / 60)}^\\circ ${m % 60}'` : deg(m / 60))
/** An angle given in seconds: 62672 → 17° 24′ 32″. */
const dms = (s: number) => {
  const d = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60
  return `${d}^\\circ${m || r ? ` ${m}'` : ''}${r ? ` ${r}''` : ''}`
}
const valid = (a: number, b: number, c: number) => a + b > c && a + c > b && b + c > a
const NAMES = ['ABC', 'MNP', 'DEF', 'LMP', 'RST', 'XYZ', 'PQR', 'EFG']
const ordinal = ['a', 'b', 'c', 'd']
const parts = (l: string[]) => l.map((s, i) => `${ordinal[i]}) ${s}`).join('; ')

// ================= 1.1 Triunghi. Clasificare. Perimetrul =================

type Nature = [string, string]
/** One case of "stabiliți natura triunghiului" for the triangle named t (p. 149, ex. 8–9; p. 150, ex. 15). */
function natureCase(rng: Rng, kind: number, t: string): Nature {
  const [X, Y, Z] = t
  const XY = `${X}${Y}`, YZ = `${Y}${Z}`, XZ = `${X}${Z}`
  switch (kind) {
    case 0: {
      let a, b, c
      do { a = int(rng, 2, 12); b = int(rng, 2, 12); c = int(rng, 2, 12) } while (a === b || b === c || a === c || !valid(a, b, c))
      return [`$${XY} = ${a}$ cm, $${YZ} = ${b}$ cm, $${XZ} = ${c}$ cm`, `laturile au lungimi diferite două câte două, deci triunghiul este oarecare (scalen)`]
    }
    case 1: {
      let a, b
      do { a = int(rng, 2, 12); b = int(rng, 2, 12) } while (a === b || 2 * a <= b)
      return [`$${XY} = ${XZ} = ${a}$ cm și $${YZ} = ${b}$ cm`, `$${XY} = ${XZ}$, deci triunghiul este isoscel (cu baza $${YZ}$)`]
    }
    case 2: {
      const a = int(rng, 3, 15)
      return [`$${XY} = ${YZ} = ${XZ} = ${a}$ cm`, `toate laturile sunt congruente, deci triunghiul este echilateral`]
    }
    case 3: {
      const a = int(rng, 2, 12)
      return [`$${ang(X)} = 90^\\circ$, $${XY} = ${a}$ cm, $${XZ} = ${a}$ cm`, `are un unghi drept și două laturi congruente, deci triunghiul este dreptunghic isoscel`]
    }
    case 4: {
      const u = int(rng, 91, 170), a = int(rng, 2, 9)
      return [`$${ang(X)} = ${deg(u)}$, $${XY} = ${XZ} = ${a}$ cm`, `$${ang(X)}$ este obtuz și $${XY} = ${XZ}$, deci triunghiul este obtuzunghic isoscel`]
    }
    case 5: {
      let u, v, w
      do { u = int(rng, 20, 110); v = int(rng, 20, 110); w = 180 - u - v } while (w < 15)
      const kind = Math.max(u, v, w) === 90 ? 'dreptunghic' : Math.max(u, v, w) > 90 ? 'obtuzunghic' : 'ascuțitunghic'
      const iso = u === v || v === w || u === w ? ' isoscel' : ''
      return [`$${ang(X)} = ${deg(u)}$, $${ang(Y)} = ${deg(v)}$, $${ang(Z)} = ${deg(w)}$`, `${Math.max(u, v, w) < 90 ? 'toate unghiurile sunt ascuțite' : Math.max(u, v, w) === 90 ? 'are un unghi drept' : 'are un unghi obtuz'}, deci triunghiul este ${kind}${iso}`]
    }
    default: {
      // the same length in mm, cm and dm (p. 150, ex. 15 c)
      // a and b in millimetres
      const a = int(rng, 15, 60), same = rng() < 0.6
      let b = a
      if (!same) do b = int(rng, 15, 60); while (b === a || !valid(a, a, b))
      return [`$${XY} = ${cm(a)}$ cm, $${YZ} = ${num(b / 100)}$ dm și $${XZ} = ${a}$ mm`, same
        ? `$${YZ} = ${num(b / 100)}$ dm $= ${cm(b)}$ cm și $${XZ} = ${a}$ mm $= ${cm(a)}$ cm: toate laturile au $${cm(a)}$ cm, deci triunghiul este echilateral`
        : `$${YZ} = ${num(b / 100)}$ dm $= ${cm(b)}$ cm și $${XZ} = ${a}$ mm $= ${cm(a)}$ cm, deci $${XY} = ${XZ}$ și triunghiul este isoscel`]
    }
  }
}

/** The nature of a triangle in three cases (p. 149, ex. 8–9; p. 150, ex. 15). */
export function triNature(rng: Rng): Made {
  const t = pick(rng, NAMES)
  const kinds = shuffle(rng, [0, 1, 2, 3, 4, 5, 6]).slice(0, 3)
  const cs = kinds.map((k) => natureCase(rng, k, t))
  return {
    text: `Stabiliți natura triunghiului $${t}$ știind că: ${parts(cs.map((c) => c[0]))}.`,
    solution: lines(...cs.map((c, i) => `${ordinal[i]}) ${c[1][0].toUpperCase()}${c[1].slice(1)}.`)),
    noFig: true,
    verify: () => cs.length === 3,
  }
}

/** The perimeter from the semiperimeter, from relations between the sides, from lengths in mm, cm and dm (p. 150, ex. 12). */
export function triPerimeter(rng: Rng): Made {
  const s = int(rng, 25, 99)
  const [p, r] = pick(rng, [[3, 4], [1, 2], [3, 2], [5, 4], [2, 3], [4, 5]])
  const AB = r * 2 * int(rng, 1, 5), BC = (AB * p) / r, AC = (AB + BC) / 2
  const mm = int(rng, 15, 60), cmc = int(rng, 10, 40), dmc = int(rng, 10, 40)
  return {
    text: `Calculați perimetrul unui triunghi $ABC$ dacă: a) semiperimetrul este $${cm(s)}$ cm; b) $AB = ${AB}$ cm, $BC = ${frac(p, r)} \\cdot AB$, iar lungimea laturii $AC$ este media aritmetică a lungimilor laturilor $AB$ și $BC$; c) $AB = ${mm}$ mm, $BC = ${cm(cmc)}$ cm și $AC = ${num(dmc / 100)}$ dm.`,
    solution: lines(
      `a) $\\mathcal{P} = 2 \\cdot ${cm(s)} = ${cm(2 * s)}$ cm.`,
      `b) $BC = ${frac(p, r)} \\cdot ${AB} = ${BC}$ cm, $AC = \\frac{${AB} + ${BC}}{2} = ${num(AC)}$ cm, deci $\\mathcal{P} = ${AB} + ${BC} + ${num(AC)} = ${num(AB + BC + AC)}$ cm.`,
      `c) În centimetri: $AB = ${cm(mm)}$ cm, $AC = ${cm(dmc)}$ cm, deci $\\mathcal{P} = ${cm(mm)} + ${cm(cmc)} + ${cm(dmc)} = ${cm(mm + cmc + dmc)}$ cm.`,
    ),
    noFig: true,
    verify: () => Math.abs(AB + BC + AC - (AB + (AB * p) / r + (AB + (AB * p) / r) / 2)) < 1e-9,
  }
}

/** The sides from the perimeter, AC = AB + d and AB = k/m · BC (p. 150, ex. 13 a). */
export function triSidesFromPerimeter(rng: Rng): Made {
  const [k, m] = pick(rng, [[4, 5], [2, 3], [3, 4], [3, 5], [5, 6], [2, 5], [5, 7], [4, 7]])
  let u, d
  do { u = int(rng, 6, 25); d = int(rng, 2, 15) } while (!valid(k * u, m * u, k * u + d))
  const AB = k * u, BC = m * u, AC = AB + d, P = AB + BC + AC
  return {
    text: `Aflați lungimile laturilor unui triunghi $ABC$ știind că perimetrul triunghiului este de $${cm(P)}$ cm, $AC$ este cu $${cm(d)}$ cm mai mare decât $AB$ și $AB$ reprezintă $${frac(k, m)}$ din $BC$.`,
    solution: lines(
      `Împărțim $BC$ în ${m} părți egale: $AB$ are ${k} astfel de părți, iar $AC$ are ${k} părți și încă $${cm(d)}$ cm.`,
      show(`${m + 2 * k} \\text{ parti} + ${cm(d)} = ${cm(P)} \\Rightarrow \\text{o parte} = (${cm(P)} - ${cm(d)}) : ${m + 2 * k} = ${cm(u)}`),
      `$BC = ${m} \\cdot ${cm(u)} = ${cm(BC)}$ cm, $AB = ${k} \\cdot ${cm(u)} = ${cm(AB)}$ cm, $AC = ${cm(AB)} + ${cm(d)} = ${cm(AC)}$ cm.`,
    ),
    noFig: true,
    verify: () => AB * m === BC * k && AC - AB === d && valid(AB, BC, AC),
  }
}

/** The perimeter and three consecutive (even, odd) natural sides (p. 150, ex. 13 b). */
export function triConsecutive(rng: Rng): Made {
  const kind = pick(rng, ['naturale', 'pare', 'impare'] as const)
  const step = kind === 'naturale' ? 1 : 2
  let n
  do n = int(rng, 3, 45); while (kind === 'pare' && n % 2 || kind === 'impare' && n % 2 === 0 || n <= 2 * step)
  const P = 3 * n
  return {
    text: `Aflați lungimile laturilor unui triunghi știind că perimetrul său este de ${P} cm și lungimile laturilor sunt numere ${kind} consecutive.`,
    solution: lines(
      `Notăm laturile cu $x - ${step}$, $x$, $x + ${step}$ (în cm):`,
      show(`(x - ${step}) + x + (x + ${step}) = ${P} \\Rightarrow 3x = ${P} \\Rightarrow x = ${n}`),
      `Laturile au ${n - step} cm, ${n} cm și ${n + step} cm (și $${n - step} + ${n} > ${n + step}$, deci triunghiul există).`,
    ),
    noFig: true,
    verify: () => 3 * n === P && valid(n - step, n, n + step),
  }
}

/** A triangle with whole sides and a whole cevian: the base, the two sides from its ends, the foot's distance from the first end and the cevian. */
function cevianTriangle(rng: Rng): { base: number; left: number; right: number; foot: number; cev: number } {
  for (let i = 0; i < 20000; i++) {
    const base = int(rng, 5, 18), foot = int(rng, 1, base - 1), left = int(rng, 3, 18), right = int(rng, 3, 18)
    if (!valid(base, left, right)) continue
    const c2 = (left * left * (base - foot) + right * right * foot) / base - foot * (base - foot)
    const cev = Math.round(Math.sqrt(c2))
    if (c2 > 0 && Math.abs(cev * cev - c2) < 1e-9) return { base, left, right, foot, cev }
  }
  return { base: 8, left: 5, right: 5, foot: 4, cev: 3 }
}

/** The figure of a triangle with the cevian from `apex` to D on the side `s` (start, end). */
function cevianFig(c: ReturnType<typeof cevianTriangle>, s: string, e: string, apex: string): Fig {
  const x = (c.left * c.left - c.right * c.right + c.base * c.base) / (2 * c.base)
  const y = Math.sqrt(Math.max(c.left * c.left - x * x, 0))
  return plane({ [s]: [0, 0], [e]: [c.base, 0], [apex]: [x, y], D: [c.foot, 0] }, 240, { s: `${s}-${e}-${apex}-${s} ${apex}-D` })
}

/** D on AB; the perimeters of ACD, BCD, ABC give CD (p. 150, ex. 14). */
export function triPointOnSide(rng: Rng): Made {
  const c = cevianTriangle(rng)
  const pACD = c.left + c.foot + c.cev, pBCD = c.right + c.base - c.foot + c.cev, p = c.base + c.left + c.right
  return {
    text: `Se consideră un triunghi $ABC$ și un punct $D$ între $A$ și $B$. Calculați lungimea laturii $CD$ dacă perimetrele triunghiurilor $ACD$, $BCD$ și $ABC$ sunt egale cu ${pACD} cm, ${pBCD} cm și, respectiv, ${p} cm.`,
    solution: lines(
      `$D$ este între $A$ și $B$, deci $AD + DB = AB$. Adunăm perimetrele triunghiurilor $ACD$ și $BCD$:`,
      show(`\\mathcal{P}_{ACD} + \\mathcal{P}_{BCD} = (AC + AD + CD) + (BC + BD + CD) = \\mathcal{P}_{ABC} + 2 \\cdot CD`),
      show(`${pACD} + ${pBCD} = ${p} + 2 \\cdot CD \\Rightarrow CD = (${pACD + pBCD} - ${p}) : 2 = ${c.cev} \\text{ cm}`),
    ),
    fig: cevianFig(c, 'A', 'B', 'C'),
    verify: () => (pACD + pBCD - p) / 2 === c.cev,
  }
}

/** D on BC; the perimeters of ABD, ACD and AD give the perimeter of ABC (p. 150, ex. 17). */
export function triCevianPerimeter(rng: Rng): Made {
  const c = cevianTriangle(rng)
  const pABD = c.left + c.foot + c.cev, pACD = c.right + c.base - c.foot + c.cev, p = c.base + c.left + c.right
  return {
    text: `Se consideră un triunghi $ABC$ și un punct $D$ situat pe latura $BC$. Dacă $\\mathcal{P}_{ABD} = ${pABD}$ cm, $\\mathcal{P}_{ACD} = ${pACD}$ cm și $AD = ${c.cev}$ cm, aflați $\\mathcal{P}_{ABC}$.`,
    solution: lines(
      `$D$ este pe latura $BC$, deci $BD + DC = BC$:`,
      show(`\\mathcal{P}_{ABD} + \\mathcal{P}_{ACD} = (AB + BD + AD) + (AC + DC + AD) = \\mathcal{P}_{ABC} + 2 \\cdot AD`),
      show(`\\mathcal{P}_{ABC} = ${pABD} + ${pACD} - 2 \\cdot ${c.cev} = ${p} \\text{ cm}`),
    ),
    fig: cevianFig(c, 'B', 'C', 'A'),
    verify: () => pABD + pACD - 2 * c.cev === p,
  }
}

/** BC = a, AC = b, AB = c: collinear or not (p. 150, ex. 16). */
export function triCollinear(rng: Rng): Made {
  const names = ['a', 'b', 'c'], vertex = ['A', 'B', 'C'], seg = ['BC', 'AC', 'AB']
  const cases = shuffle(rng, [true, false]).map((col) => {
    let v: number[]
    if (col) {
      const x = int(rng, 2, 12), y = int(rng, 2, 12), big = int(rng, 0, 2)
      v = [0, 1, 2].map((i) => (i === big ? x + y : 0))
      const rest = [0, 1, 2].filter((i) => i !== big)
      v[rest[0]] = x; v[rest[1]] = y
    } else {
      do v = [int(rng, 2, 15), int(rng, 2, 15), int(rng, 2, 15)]; while (!valid(v[0], v[1], v[2]))
    }
    return v
  })
  const say = (v: number[]) => v.map((x, i) => `${names[i]} = ${x}$ cm`).map((s) => `$${s}`).join(', ')
  const why = (v: number[]) => {
    const big = v.indexOf(Math.max(...v)), rest = [0, 1, 2].filter((i) => i !== big)
    if (v[big] === v[rest[0]] + v[rest[1]]) {
      return `$${seg[rest[0]]} + ${seg[rest[1]]} = ${v[rest[0]]} + ${v[rest[1]]} = ${v[big]} = ${seg[big]}$, deci punctul $${vertex[big]}$ se află pe segmentul $${seg[big]}$: punctele $A$, $B$, $C$ sunt coliniare.`
    }
    return `Cea mai mare lungime, ${v[big]} cm, este mai mică decât suma celorlalte ($${v[rest[0]]} + ${v[rest[1]]} = ${v[rest[0]] + v[rest[1]]}$), deci niciun punct nu se află pe segmentul determinat de celelalte două: punctele nu sunt coliniare (formează un triunghi).`
  }
  return {
    text: `Dacă $BC = a$, $AC = b$, $AB = c$, stabiliți dacă punctele $A$, $B$, $C$ sunt coliniare în fiecare dintre cazurile: a) ${say(cases[0])}; b) ${say(cases[1])}.`,
    solution: lines(`a) ${why(cases[0])}`, `b) ${why(cases[1])}`),
    noFig: true,
    verify: () => cases.some((v) => Math.max(...v) * 2 === v[0] + v[1] + v[2]) && cases.some((v) => valid(v[0], v[1], v[2])),
  }
}

/** Sides directly proportional to p, q, r and the (semi)perimeter (p. 150, ex. 19). */
export function triProportional(rng: Rng): Made {
  let a, b, c
  do { a = int(rng, 2, 9); b = int(rng, a + 1, 10); c = int(rng, b + 1, 12) } while (c >= a + b || gcd(gcd(a, b), c) > 1)
  const k = int(rng, 2, 15), P = (a + b + c) * k
  const semi = P % 2 === 0 && rng() < 0.6
  return {
    text: `Lungimile laturilor unui triunghi sunt direct proporționale cu numerele ${a}, ${b}, ${c}, iar ${semi ? 'semiperimetrul' : 'perimetrul'} triunghiului este egal cu ${semi ? P / 2 : P} cm. Aflați lungimile laturilor triunghiului.`,
    solution: lines(
      semi ? `Perimetrul este $2 \\cdot ${P / 2} = ${P}$ cm.` : '',
      show(`\\frac{x}{${a}} = \\frac{y}{${b}} = \\frac{z}{${c}} = \\frac{x + y + z}{${a} + ${b} + ${c}} = \\frac{${P}}{${a + b + c}} = ${k}`),
      `Laturile au $x = ${a * k}$ cm, $y = ${b * k}$ cm, $z = ${c * k}$ cm.`,
    ),
    noFig: true,
    verify: () => (a + b + c) * k === P && valid(a * k, b * k, c * k),
  }
}

/** AB as a percent of AC (or of BC), AC as a percent or a fraction of BC, and the perimeter (p. 150, ex. 18; p. 159, ex. 28). */
export function triPercentSides(rng: Rng): Made {
  for (;;) {
    const styleB = rng() < 0.4
    const x = pick(rng, [20, 25, 40, 50, 60, 75, 80])
    let cAC: Q, acText: string
    if (styleB) {
      const [m, n] = pick(rng, [[5, 4], [4, 3], [3, 2], [5, 3], [6, 5], [7, 5], [5, 6], [4, 5]])
      cAC = q(n, m); acText = `${m}AC = ${n}BC`
    } else {
      const y = pick(rng, [50, 60, 75, 80, 120, 125, 150])
      cAC = q(y, 100); acText = `lungimea laturii $AC$ este ${y}% din lungimea laturii $BC$`
    }
    const cAB = styleB ? q(x, 100) : qMul(q(x, 100), cAC)
    const total = qAdd(qAdd(q(1), cAC), cAB)
    // BC must make AB and AC whole: a multiple of the denominators
    const lcm = (u: number, v: number) => (u * v) / gcd(u, v)
    const unit = lcm(cAC[1], cAB[1]), t = int(rng, 1, Math.max(1, Math.floor(160 / (unit * (total[0] / total[1])))))
    const BC = unit * t, AC = (BC * cAC[0]) / cAC[1], AB = (BC * cAB[0]) / cAB[1], P = AB + AC + BC
    if (!valid(AB, AC, BC) || BC < 4) continue
    const abText = styleB ? `$AB$ reprezintă ${x}% din $BC$` : `lungimea laturii $AB$ este ${x}% din lungimea laturii $AC$`
    return {
      text: styleB
        ? `Aflați lungimile laturilor unui triunghi $ABC$ cu perimetrul de ${P} cm, știind că ${abText} și $${acText}$.`
        : `Aflați lungimile laturilor triunghiului $ABC$, știind că perimetrul său este de ${P} cm, ${abText}, iar ${acText}.`,
      solution: lines(
        `Exprimăm laturile cu ajutorul lui $BC$: $AC = ${qTex(cAC)} \\cdot BC$${styleB ? '' : ` și $AB = ${frac(x, 100)} \\cdot AC = ${qTex(cAB)} \\cdot BC$`}${styleB ? `, $AB = ${frac(x, 100)} \\cdot BC = ${qTex(cAB)} \\cdot BC$` : ''}.`,
        show(`BC + ${qTex(cAC)} \\cdot BC + ${qTex(cAB)} \\cdot BC = ${P} \\Rightarrow ${qTex(total)} \\cdot BC = ${P} \\Rightarrow BC = ${BC} \\text{ cm}`),
        `$AC = ${qTex(cAC)} \\cdot ${BC} = ${AC}$ cm, $AB = ${qTex(cAB)} \\cdot ${BC} = ${AB}$ cm.`,
      ),
      noFig: true,
      verify: () => AB + AC + BC === P && qDiv(q(P), total)[0] === BC,
    }
  }
}

/** An isosceles triangle: the legs are d cm longer than the base and leg : base = r (p. 150, ex. 20). */
export function triIsoscelesRatio(rng: Rng): Made {
  const [p, r] = pick(rng, [[3, 2], [5, 4], [6, 5], [7, 4], [4, 3], [2, 1], [7, 5], [5, 3], [9, 5]])
  const t = int(rng, 2, 12), base = r * t, leg = p * t, d = leg - base
  const ratio = qDec(q(p, r))
  return {
    text: `Aflați perimetrul unui triunghi isoscel, știind că lungimea fiecăreia dintre laturile congruente este cu ${d} cm mai mare decât lungimea bazei, iar valoarea raportului celor două lungimi este $${ratio}$.`,
    solution: lines(
      `Notăm cu $b$ baza și cu $l$ latura congruentă: $\\frac{l}{b} = ${ratio} = ${frac(p, r)}$, deci $l = ${frac(p, r)} \\cdot b$.`,
      show(`l - b = ${d} \\Rightarrow ${frac(p - r, r)} \\cdot b = ${d} \\Rightarrow b = ${base} \\text{ cm}, \\ l = ${leg} \\text{ cm}`),
      `$\\mathcal{P} = ${base} + 2 \\cdot ${leg} = ${base + 2 * leg}$ cm.`,
    ),
    noFig: true,
    verify: () => leg * r === base * p && leg - base === d,
  }
}

/** An isosceles triangle with a given perimeter and one side: the two cases (p. 150, ex. 21; p. 159, ex. 34). */
export function triIsoscelesTwoCases(rng: Rng): Made {
  let P, s
  do { P = int(rng, 10, 60); s = int(rng, 2, Math.floor(P / 2)) } while (3 * s === P)
  const legA = (P - s) / 2, okA = legA > 0 && s < 2 * legA
  const baseB = P - 2 * s, okB = baseB > 0 && baseB < 2 * s
  const check = (b: number, l: number, ok: boolean) => ok
    ? `$${num(b)} < ${num(l)} + ${num(l)}$, deci triunghiul există: laturile au $${num(l)}$ cm, $${num(l)}$ cm și $${num(b)}$ cm.`
    : b <= 0 ? 'baza ar avea lungimea negativă sau zero: cazul nu este posibil.' : `$${num(b)} \\geq ${num(l)} + ${num(l)}$: triunghiul nu există.`
  const both = okA && okB
  return {
    text: `Perimetrul unui triunghi isoscel este de ${P} cm. Aflați lungimile laturilor triunghiului, știind că una dintre ele are lungimea egală cu ${s} cm.`,
    solution: lines(
      `Cazul 1: latura de ${s} cm este baza. Laturile congruente au $(${P} - ${s}) : 2 = ${num(legA)}$ cm; ${check(s, legA, okA)}`,
      `Cazul 2: latura de ${s} cm este una dintre laturile congruente. Baza are $${P} - 2 \\cdot ${s} = ${baseB}$ cm; ${check(baseB, s, okB)}`,
      both ? 'Problema are două soluții.' : okA || okB ? 'Problema are o singură soluție.' : 'Problema nu are soluție.',
    ),
    noFig: true,
    verify: () => s + 2 * legA === P && baseB + 2 * s === P,
  }
}

/** An equilateral triangle: side : (the largest two-digit multiple of k) is a periodic decimal (p. 150, ex. 22). */
export function triEquilateralRatio(rng: Rng): Made {
  for (;;) {
    const k = int(rng, 6, 33), N = Math.floor(99 / k) * k
    if (N < 10) continue
    const side = int(rng, Math.ceil(N / 2), Math.floor((3 * N) / 2))
    const r = q(side, N)
    if (qKind(r) === 'finita' || qDec(r).length > 10) continue
    return {
      text: `Aflați perimetrul unui triunghi echilateral, știind că valoarea raportului dintre lungimea laturii (în cm) și cel mai mare număr natural de două cifre divizibil cu ${k} este $${qDec(r)}$.`,
      solution: lines(
        `Cel mai mare număr de două cifre divizibil cu ${k} este ${N} ($${N} = ${k} \\cdot ${N / k}$, iar $${N + k} > 99$).`,
        `$${qDec(r)} = ${qTex(r)}$, deci latura este $${qTex(r)} \\cdot ${N} = ${side}$ cm.`,
        `$\\mathcal{P} = 3 \\cdot ${side} = ${3 * side}$ cm.`,
      ),
      noFig: true,
      verify: () => side * r[1] === N * r[0] && N + k > 99,
    }
  }
}

/** How many isosceles triangles with natural sides have exactly one side longer than k (p. 151, ex. 23). */
export function triIsoscelesCount(rng: Rng): Made {
  const k = int(rng, 3, 8)
  const list: [number, number][] = []
  for (let l = 1; l <= k; l++) for (let b = k + 1; b < 2 * l; b++) list.push([l, b])
  return {
    text: `Câte triunghiuri isoscele cu laturile de lungimi numere naturale există, știind că oricare dintre ele are o singură latură de lungime mai mare ca ${k}?`,
    solution: lines(
      `Dacă laturile congruente ar fi mai mari ca ${k}, triunghiul ar avea două laturi mai mari ca ${k}. Deci laturile congruente au $l \\leq ${k}$, iar baza $b > ${k}$; din inegalitatea triunghiului, $b < 2l$.`,
      `Triunghiurile (latură, latură, bază) sunt: ${list.map(([l, b]) => `$(${l}, ${l}, ${b})$`).join(', ')}.`,
      `Există ${list.length} triunghiuri.`,
    ),
    noFig: true,
    verify: () => list.every(([l, b]) => l <= k && b > k && b < 2 * l) && list.length > 0,
  }
}

/** m·a = n·b = p·c and the perimeter: the sides and c as a percent of a + b (p. 151, ex. 24; p. 159, ex. 35). */
export function triRatioSides(rng: Rng): Made {
  for (;;) {
    const [m, n, p] = shuffle(rng, [2, 3, 4, 5, 6, 7]).slice(0, 3)
    const L = [m, n, p].reduce((u, v) => (u * v) / gcd(u, v))
    const [a0, b0, c0] = [L / m, L / n, L / p]
    if (!valid(a0, b0, c0) || a0 + b0 + c0 > 80) continue
    const t = int(rng, 1, Math.max(1, Math.floor(90 / (a0 + b0 + c0))))
    const [a, b, c] = [a0 * t, b0 * t, c0 * t], P = a + b + c
    const pct = q(c * 100, a + b)
    return {
      text: `Dacă $a$, $b$, $c$ reprezintă lungimile laturilor unui triunghi în care $${m}a = ${n}b = ${p}c$ și perimetrul este de ${P} cm, aflați lungimile laturilor și cât la sută reprezintă $c$ din $a + b$.`,
      solution: lines(
        `Notăm $${m}a = ${n}b = ${p}c = k$: $a = \\frac{k}{${m}}$, $b = \\frac{k}{${n}}$, $c = \\frac{k}{${p}}$. Aducem la numitorul ${L}: $a = \\frac{${a0}k}{${L}}$, $b = \\frac{${b0}k}{${L}}$, $c = \\frac{${c0}k}{${L}}$, deci laturile sunt direct proporționale cu ${a0}, ${b0}, ${c0}.`,
        show(`\\frac{a}{${a0}} = \\frac{b}{${b0}} = \\frac{c}{${c0}} = \\frac{${P}}{${a0 + b0 + c0}} = ${t} \\Rightarrow a = ${a}, \\ b = ${b}, \\ c = ${c} \\text{ (cm)}`),
        `$\\frac{c}{a + b} \\cdot 100 = \\frac{${c}}{${a + b}} \\cdot 100 ${pctTex(pct)}$, deci $c$ reprezintă ${pctTex(pct).startsWith('=') ? '' : 'aproximativ '}$${pctTex(pct).replace(/^(= |\\approx )/, '')}\\%$ din $a + b$.`,
      ),
      noFig: true,
      verify: () => m * a === n * b && n * b === p * c && valid(a, b, c),
    }
  }
}

// ================= 1.2 Suma unghiurilor. Unghi exterior =================

/** The third angle, in degrees, with minutes, and the other acute angle of a right triangle with seconds (p. 153, ex. 1, 3). */
export function angThird(rng: Rng): Made {
  let a, b
  do { a = int(rng, 25, 110); b = int(rng, 25, 110) } while (a + b > 165)
  let c, d
  do { c = int(rng, 30, 100) * 60 + int(rng, 1, 59); d = int(rng, 30, 100) * 60 + int(rng, 1, 59) } while (c + d > 170 * 60)
  const e = int(rng, 10, 80) * 3600 + int(rng, 1, 59) * 60 + int(rng, 1, 59)
  return {
    text: `a) Determinați măsura celui de-al treilea unghi al unui triunghi $ABC$, cunoscând $${ang('A')} = ${deg(a)}$ și $${ang('B')} = ${deg(b)}$. b) La fel, pentru $${ang('A')} = ${dm(c)}$ și $${ang('C')} = ${dm(d)}$. c) Unul dintre unghiurile ascuțite ale unui triunghi dreptunghic are măsura de $${dms(e)}$. Calculați măsura celuilalt unghi ascuțit.`,
    solution: lines(
      `a) $${ang('C')} = 180^\\circ - (${deg(a)} + ${deg(b)}) = ${deg(180 - a - b)}$.`,
      `b) $${ang('B')} = 180^\\circ - (${dm(c)} + ${dm(d)}) = 179^\\circ 60' - ${dm(c + d)} = ${dm(180 * 60 - c - d)}$.`,
      `c) Unghiurile ascuțite ale unui triunghi dreptunghic sunt complementare: $90^\\circ - ${dms(e)} = 89^\\circ 59' 60'' - ${dms(e)} = ${dms(90 * 3600 - e)}$.`,
    ),
    noFig: true,
    verify: () => 180 - a - b > 0 && 180 * 60 - c - d > 0 && 90 * 3600 - e > 0,
  }
}

/** The exterior angles from two angles, and the angles from two exterior angles (p. 153, ex. 4–5; p. 154, ex. 20). */
export function angExterior(rng: Rng): Made {
  let a, b
  do { a = int(rng, 25, 100); b = int(rng, 25, 100) } while (a + b > 160)
  const c = 180 - a - b
  let e1, e2
  do { e1 = int(rng, 60, 170); e2 = int(rng, 60, 170) } while (e1 + e2 <= 190 || e1 === e2)
  const u = 180 - e1, v = 180 - e2, w = 180 - u - v
  return {
    text: `a) Se consideră triunghiul $ABC$ cu $${ang('A')} = ${deg(a)}$ și $${ang('B')} = ${deg(b)}$. Calculați măsura unghiului $C$ și măsurile unghiurilor exterioare ale triunghiului $ABC$. b) Două dintre unghiurile exterioare ale unui triunghi au măsurile de $${deg(e1)}$ și $${deg(e2)}$. Calculați măsurile unghiurilor triunghiului.`,
    solution: lines(
      `a) $${ang('C')} = 180^\\circ - ${deg(a)} - ${deg(b)} = ${deg(c)}$. Un unghi exterior este suplementul unghiului alăturat: unghiurile exterioare au $${deg(180 - a)}$ (în $A$), $${deg(180 - b)}$ (în $B$) și $${deg(180 - c)}$ (în $C$), câte două în fiecare vârf (opuse la vârf, deci congruente).`,
      `b) Unghiurile alăturate lor au $180^\\circ - ${deg(e1)} = ${deg(u)}$ și $180^\\circ - ${deg(e2)} = ${deg(v)}$, iar al treilea $180^\\circ - ${deg(u)} - ${deg(v)} = ${deg(w)}$.`,
    ),
    noFig: true,
    verify: () => w > 0 && c > 0,
  }
}

/** ∠B given and ∠C = k · ∠A (p. 153, ex. 7). */
export function angRatio(rng: Rng): Made {
  let A, k, B
  do { A = int(rng, 10, 50); k = int(rng, 2, 5); B = 180 - A * (k + 1) } while (B < 10)
  return {
    text: `În triunghiul $ABC$ se știe că $${ang('ABC')} = ${deg(B)}$ și $${ang('ACB')} = ${k} \\cdot ${ang('BAC')}$. Calculați măsurile unghiurilor triunghiului.`,
    solution: lines(
      show(`${ang('BAC')} + ${k} \\cdot ${ang('BAC')} = 180^\\circ - ${deg(B)} = ${deg(180 - B)} \\Rightarrow ${k + 1} \\cdot ${ang('BAC')} = ${deg(180 - B)}`),
      `$${ang('BAC')} = ${deg(A)}$, $${ang('ACB')} = ${k} \\cdot ${deg(A)} = ${deg(k * A)}$.`,
    ),
    noFig: true,
    verify: () => A + B + k * A === 180,
  }
}

const lin = (a: number, b: number) => `${a === 1 ? '' : a}x^\\circ${b ? ` ${b > 0 ? '+' : '-'} ${deg(Math.abs(b))}` : ''}`

/** The angles as expressions of x (p. 153, ex. 8). */
export function angLinear(rng: Rng): Made {
  for (;;) {
    const x = int(rng, 8, 30)
    const a = [int(rng, 1, 5), int(rng, 1, 5), int(rng, 1, 5)]
    const b = [int(rng, -4, 4) * 5, int(rng, -4, 4) * 5, 0]
    b[2] = 180 - x * (a[0] + a[1] + a[2]) - b[0] - b[1]
    if (Math.abs(b[2]) > 30 || b[2] % 5) continue
    const angles = a.map((k, i) => k * x + b[i])
    if (angles.some((v) => v <= 0)) continue
    const order = shuffle(rng, [0, 1, 2])
    const names = ['MNP', 'MPN', 'PMN']
    return {
      text: `Calculați măsurile unghiurilor unui triunghi $MNP$, știind că $${ang(names[0])} = ${lin(a[order[0]], b[order[0]])}$, $${ang(names[1])} = ${lin(a[order[1]], b[order[1]])}$ și $${ang(names[2])} = ${lin(a[order[2]], b[order[2]])}$.`,
      solution: lines(
        show(`${order.map((i) => `(${lin(a[i], b[i])})`).join(' + ')} = 180^\\circ \\Rightarrow ${a[0] + a[1] + a[2]}x ${b[0] + b[1] + b[2] >= 0 ? '+' : '-'} ${Math.abs(b[0] + b[1] + b[2])} = 180 \\Rightarrow x = ${x}`),
        `$${ang(names[0])} = ${deg(angles[order[0]])}$, $${ang(names[1])} = ${deg(angles[order[1]])}$, $${ang(names[2])} = ${deg(angles[order[2]])}$.`,
      ),
      noFig: true,
      verify: () => angles.reduce((s, v) => s + v, 0) === 180,
    }
  }
}

/** The angles directly proportional to three numbers, and the nature of the triangle (p. 153, ex. 11). */
export function angProportional(rng: Rng): Made {
  const all: number[][] = []
  for (let a = 1; a <= 12; a++) for (let b = a; b <= 12; b++) for (let c = b; c <= 15; c++) {
    if (180 % (a + b + c) === 0 && !(a === b && b === c) && gcd(gcd(a, b), c) === 1) all.push([a, b, c])
  }
  const t = shuffle(rng, [...pick(rng, all)])
  const k = 180 / (t[0] + t[1] + t[2])
  const v = t.map((x) => x * k), big = Math.max(...v)
  const kind = big === 90 ? 'dreptunghic' : big > 90 ? 'obtuzunghic' : 'ascuțitunghic'
  return {
    text: `Aflați măsurile unghiurilor unui triunghi, știind că ele sunt direct proporționale cu numerele ${t.join(', ')}. Precizați natura triunghiului.`,
    solution: lines(
      show(`\\frac{x}{${t[0]}} = \\frac{y}{${t[1]}} = \\frac{z}{${t[2]}} = \\frac{180^\\circ}{${t[0] + t[1] + t[2]}} = ${deg(k)}`),
      `Unghiurile au $${deg(v[0])}$, $${deg(v[1])}$ și $${deg(v[2])}$, deci triunghiul este ${kind}${new Set(v).size < 3 ? ' isoscel' : ''}.`,
    ),
    noFig: true,
    verify: () => v[0] + v[1] + v[2] === 180,
  }
}

/** One angle d1° more than a second, the third d2° less than k times the second (p. 153, ex. 12). */
export function angRelations(rng: Rng): Made {
  for (;;) {
    const B = int(rng, 15, 60), k = int(rng, 2, 3), d1 = int(rng, 5, 40)
    const d2 = (k + 2) * B + d1 - 180
    const A = B + d1, C = k * B - d2
    if (d2 <= 0 || d2 > 60 || C <= 0) continue
    return {
      text: `Măsura unui unghi al unui triunghi este cu $${deg(d1)}$ mai mare decât măsura unui al doilea unghi, iar măsura celui de-al treilea este cu $${deg(d2)}$ mai mică decât de ${k === 2 ? 'două' : 'trei'} ori măsura unghiului al doilea. Aflați măsurile unghiurilor triunghiului.`,
      solution: lines(
        `Notăm cu $x$ măsura unghiului al doilea: celelalte au $x + ${deg(d1)}$ și $${k}x - ${deg(d2)}$.`,
        show(`(x + ${d1}) + x + (${k}x - ${d2}) = 180 \\Rightarrow ${k + 2}x = ${180 - d1 + d2} \\Rightarrow x = ${B}`),
        `Unghiurile au $${deg(A)}$, $${deg(B)}$ și $${deg(C)}$.`,
      ),
      noFig: true,
      verify: () => A + B + C === 180,
    }
  }
}

/** The angles are three consecutive naturals, evens or multiples of d (p. 154, ex. 15). */
export function angConsecutive(rng: Rng): Made {
  const d = pick(rng, [1, 2, 3, 4, 5, 6, 10, 12, 15, 20])
  const what = d === 1 ? 'trei numere naturale consecutive' : d === 2 ? 'trei numere pare consecutive' : `trei multipli consecutivi ai lui ${d}`
  const t = pick(rng, ['ABC', 'MNP', 'DEF', 'RST'])
  return {
    text: `Determinați măsurile unghiurilor triunghiului $${t}$, știind că acestea sunt exprimate (în grade) prin ${what}.`,
    solution: lines(
      `Notăm măsurile cu $x - ${d}$, $x$, $x + ${d}$:`,
      show(`(x - ${d}) + x + (x + ${d}) = 180 \\Rightarrow 3x = 180 \\Rightarrow x = 60`),
      `Unghiurile au $${deg(60 - d)}$, $60^\\circ$ și $${deg(60 + d)}$.`,
    ),
    noFig: true,
    verify: () => 60 % d === 0,
  }
}

/** The exterior angle ACD and the difference ∠A − ∠B (p. 154, ex. 21). */
export function angExtDiff(rng: Rng): Made {
  let A, B
  do { B = int(rng, 10, 80); A = int(rng, B + 2, 150) } while (A + B >= 175 || (A - B) % 2)
  const e = A + B, d = A - B
  return {
    text: `Fie un triunghi $ABC$ și unghiul $ACD$ exterior triunghiului. Dacă $${ang('ACD')} = ${deg(e)}$ și $${ang('A')} - ${ang('B')} = ${deg(d)}$, calculați măsurile unghiurilor triunghiului.`,
    solution: lines(
      `Din teorema unghiului exterior, $${ang('A')} + ${ang('B')} = ${ang('ACD')} = ${deg(e)}$, iar $${ang('A')} - ${ang('B')} = ${deg(d)}$.`,
      show(`${ang('A')} = (${e} + ${d}) : 2 = ${deg(A)}, \\quad ${ang('B')} = ${e} - ${A} = ${deg(B)}, \\quad ${ang('C')} = 180^\\circ - ${deg(e)} = ${deg(180 - e)}`),
    ),
    noFig: true,
    verify: () => A + B === e && A - B === d,
  }
}

/** An isosceles triangle with one exterior angle: at the apex or at the base (p. 154, ex. 16). */
export function angIsoscelesExterior(rng: Rng): Made {
  const e = 2 * int(rng, 20, 87)
  const baseOk = e > 90
  return {
    text: `Fie $MNP$ un triunghi isoscel cu $MN = MP$. Unul dintre unghiurile exterioare ale triunghiului are măsura de $${deg(e)}$. Aflați măsurile unghiurilor triunghiului (studiați toate cazurile).`,
    solution: lines(
      `Cazul 1: unghiul exterior are vârful în $M$. Atunci $${ang('M')} = 180^\\circ - ${deg(e)} = ${deg(180 - e)}$ și $${ang('N')} = ${ang('P')} = ${deg(e)} : 2 = ${deg(e / 2)}$ (teorema unghiului exterior).`,
      baseOk
        ? `Cazul 2: unghiul exterior are vârful în $N$ (sau în $P$). Atunci $${ang('N')} = ${ang('P')} = 180^\\circ - ${deg(e)} = ${deg(180 - e)}$ și $${ang('M')} = 180^\\circ - 2 \\cdot ${deg(180 - e)} = ${deg(2 * e - 180)}$.`
        : `Cazul 2: unghiul exterior are vârful în $N$ (sau în $P$). Atunci $${ang('N')} = ${ang('P')} = 180^\\circ - ${deg(e)} = ${deg(180 - e)}$, iar $2 \\cdot ${deg(180 - e)} \\geq 180^\\circ$: cazul nu este posibil.`,
      e === 120 ? 'În ambele cazuri triunghiul este echilateral.' : '',
    ),
    noFig: true,
    verify: () => (180 - e) + e / 2 + e / 2 === 180 && (!baseOk || 2 * (180 - e) + (2 * e - 180) === 180),
  }
}

/** A direction in the plane's coordinates (y up), in degrees. */
const dir = (p: Pt, deg: number, r: number): Pt => [p[0] + r * Math.cos((deg * Math.PI) / 180), p[1] + r * Math.sin((deg * Math.PI) / 180)]
/** A point at distance r from p on the bisector of the angle between the rays p→u and p→v (for a label). */
function between(p: Pt, u: Pt, v: Pt, r: number): Pt {
  const unit = (w: Pt): Pt => {
    const l = Math.hypot(w[0] - p[0], w[1] - p[1])
    return [(w[0] - p[0]) / l, (w[1] - p[1]) / l]
  }
  const a = unit(u), b = unit(v), s: Pt = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(s[0], s[1]) || 1
  // in a narrow angle the label goes farther out, clear of the two sides (l / 2 is the cosine of half the angle)
  const sinHalf = Math.sqrt(Math.max(0, 1 - (l / 2) ** 2))
  const k = Math.min(2.2, Math.max(1, 0.6 / Math.max(sinHalf, 0.01)))
  return [p[0] + (k * r * s[0]) / l, p[1] + (k * r * s[1]) / l]
}
/** The triangle B(0, 0), C(L, 0), A above, from the angles at B and C (plane coordinates, y up). */
function triangleByAngles(b: number, c: number, L = 100): { A: Pt; B: Pt; C: Pt } {
  const a = 180 - b - c
  const BA = (L * Math.sin((c * Math.PI) / 180)) / Math.sin((a * Math.PI) / 180)
  return { A: dir([0, 0], b, BA), B: [0, 0], C: [L, 0] }
}

/** Two exterior angles as expressions of x and the angle B in a figure (p. 154, ex. 25 a). */
export function angFigureX(rng: Rng): Made {
  for (;;) {
    const x = int(rng, 3, 9), B = int(rng, 7, 12) * 5, Aint = int(rng, 45, 90)
    const Cint = 180 - B - Aint
    if (Cint < 40) continue
    const extA = 180 - Aint, extC = 180 - Cint
    const p1 = int(rng, 4, Math.floor(extA / x) - 1), p2 = int(rng, 4, 25)
    const q1 = extA - p1 * x, q2 = extC - p2 * x
    if (q1 <= 0 || q1 > 60 || q2 === 0 || Math.abs(q2) > 60 || p1 === p2 && q1 === q2) continue
    const { A, B: Bp, C } = triangleByAngles(B, Cint)
    const X = dir(A, B, 35), Y: Pt = [C[0] + 45, 0]
    // the labels: inside the angle at B, in the exterior angles at A and C
    const fig = plane({ A, B: Bp, C, x: X, y: Y }, 280, {
      s: 'B-A-x B-C-y A-C', ang: ['CBA', 'xAC', 'ACy'],
      t: [
        { at: between(Bp, C, A, 22), s: `${B}°`, size: 11 },
        { at: between(A, X, C, 14), anchor: 'start', s: `${p1 === 1 ? '' : p1}x° + ${q1}°`, size: 11 },
        { at: between(C, A, Y, 14), anchor: 'start', s: `${p2 === 1 ? '' : p2}x° ${q2 > 0 ? '+' : '−'} ${Math.abs(q2)}°`, size: 11 },
      ],
    })
    return {
      text: `În figura alăturată, punctele $B$, $A$, $x$ sunt coliniare, la fel $B$, $C$, $y$, iar $${ang('ABC')} = ${deg(B)}$, $${ang('xAC')} = ${lin(p1, q1)}$ și $${ang('ACy')} = ${lin(p2, q2)}$. Calculați-l pe $x$.`,
      solution: lines(
        `Unghiurile $xAC$ și $ACy$ sunt exterioare triunghiului $ABC$: $${ang('xAC')} = ${ang('B')} + ${ang('C')}$ și $${ang('ACy')} = ${ang('A')} + ${ang('B')}$. Adunându-le: $${ang('xAC')} + ${ang('ACy')} = (${ang('A')} + ${ang('B')} + ${ang('C')}) + ${ang('B')} = 180^\\circ + ${deg(B)} = ${deg(180 + B)}$.`,
        show(`${p1 + p2}x ${q1 + q2 >= 0 ? '+' : '-'} ${Math.abs(q1 + q2)} = ${180 + B} \\Rightarrow x = ${x}`),
        `Atunci $${ang('xAC')} = ${deg(extA)}$, $${ang('ACy')} = ${deg(extC)}$, iar unghiurile triunghiului sunt $${ang('A')} = ${deg(Aint)}$, $${ang('B')} = ${deg(B)}$, $${ang('C')} = ${deg(Cint)}$.`,
      ),
      fig,
      verify: () => p1 * x + q1 + p2 * x + q2 === 180 + B,
    }
  }
}

/** The acute angle between the lines of the heights from B and C of an isosceles triangle (p. 155, ex. 28). */
export function angHeightsIsosceles(rng: Rng): Made {
  const a = 2 * int(rng, 10, 44)
  return {
    text: `Unghiul ascuțit format de dreptele care conțin înălțimile din vârfurile $B$ și $C$ ale triunghiului isoscel $ABC$ ($AB = AC$) are măsura de $${deg(a)}$. Determinați măsurile unghiurilor triunghiului.`,
    solution: lines(
      `Fie $BE$ și $CF$ înălțimile ($E \\in AC$, $F \\in AB$) și $H$ punctul de intersecție al dreptelor lor. În triunghiul dreptunghic $ABE$, $${ang('ABE')} = 90^\\circ - ${ang('A')}$ (când $${ang('A')}$ este ascuțit), iar în triunghiul dreptunghic $BFH$, $${ang('BHF')} = 90^\\circ - ${ang('ABE')} = ${ang('A')}$. Deci unghiul ascuțit dintre cele două drepte este egal cu $${ang('A')}$ sau, când $${ang('A')}$ este obtuz, cu suplementul lui.`,
      `Cazul 1: $${ang('A')} = ${deg(a)}$ (triunghi ascuțitunghic): $${ang('B')} = ${ang('C')} = (180^\\circ - ${deg(a)}) : 2 = ${deg((180 - a) / 2)}$.`,
      `Cazul 2: $${ang('A')} = 180^\\circ - ${deg(a)} = ${deg(180 - a)}$ (triunghi obtuzunghic, înălțimile cad în afara triunghiului): $${ang('B')} = ${ang('C')} = ${deg(a)} : 2 = ${deg(a / 2)}$.`,
    ),
    noFig: true,
    verify: () => a + (180 - a) === 180 && (180 - a) + a === 180,
  }
}

// ================= 1.3 Inegalități între elementele triunghiului =================

const opposite = (t: string, side: string) => t.split('').find((v) => !side.includes(v))!

/** The angles in order from the sides, for two triangles (p. 157, ex. 7; p. 158, ex. 10). */
export function ineqOrderAngles(rng: Rng): Made {
  const one = () => {
    const t = pick(rng, NAMES)
    let s: number[]
    do s = [int(rng, 2, 20), int(rng, 2, 20), int(rng, 2, 20)]; while (new Set(s).size < 3 || !valid(s[0], s[1], s[2]))
    const sides = [t[0] + t[1], t[1] + t[2], t[0] + t[2]]
    const order = [0, 1, 2].sort((i, j) => s[i] - s[j])
    return {
      t, given: sides.map((n, i) => `$${n} = ${s[i]}$ cm`).join(', '),
      sol: `$${order.map((i) => `${sides[i]}`).join(' < ')}$, iar unei laturi mai mari i se opune un unghi mai mare: $${order.map((i) => `${ang(opposite(t, sides[i]))}`).join(' < ')}$.`,
    }
  }
  const a = one(), b = one()
  return {
    text: `Scrieți unghiurile triunghiurilor în ordine crescătoare a măsurilor acestora: a) triunghiul $${a.t}$ cu ${a.given}; b) triunghiul $${b.t}$ cu ${b.given}.`,
    solution: lines(`a) ${a.sol}`, `b) ${b.sol}`),
    noFig: true,
    verify: () => true,
  }
}

/** The sides in order from two angles (p. 157, ex. 8; p. 158, ex. 11–12). */
export function ineqOrderSides(rng: Rng): Made {
  const t = pick(rng, NAMES)
  const cases = [0, 1, 2].map(() => {
    let v: number[]
    do { v = [int(rng, 15, 120), int(rng, 15, 120)]; v.push(180 - v[0] - v[1]) } while (v[2] < 10 || new Set(v).size < 3)
    const which = shuffle(rng, [0, 1, 2])
    const order = [0, 1, 2].sort((i, j) => v[i] - v[j])
    const side = (i: number) => t.split('').filter((_, j) => j !== i).join('')
    return {
      given: `$${ang(t[which[0]])} = ${deg(v[which[0]])}$, $${ang(t[which[1]])} = ${deg(v[which[1]])}$`,
      sol: `$${ang(t[which[2]])} = 180^\\circ - ${deg(v[which[0]])} - ${deg(v[which[1]])} = ${deg(v[which[2]])}$; $${order.map((i) => ang(t[i])).join(' < ')}$, deci $${order.map(side).join(' < ')}$ (unghiului mai mare i se opune latura mai mare).`,
      v,
    }
  })
  return {
    text: `Indicați ordinea crescătoare a lungimilor laturilor unui triunghi $${t}$, știind că: ${parts(cases.map((c) => c.given))}.`,
    solution: lines(...cases.map((c, i) => `${ordinal[i]}) ${c.sol}`)),
    noFig: true,
    verify: () => cases.every((c) => c.v[0] + c.v[1] + c.v[2] === 180),
  }
}

/** Which data give a triangle: the triangle inequality and the sum of the angles (p. 159, ex. 24, 27). */
export function ineqExists(rng: Rng): Made {
  const t = pick(rng, NAMES), [X, Y, Z] = t
  const kinds = shuffle(rng, [0, 1, 2, 3]).slice(0, 3)
  const cs = kinds.map((k) => {
    if (k === 0) {
      const a = int(rng, 2, 9), b = int(rng, 2, 9), c = a + b + int(rng, 0, 3)
      return [`$${X}${Y} = ${a}$ cm, $${Y}${Z} = ${b}$ cm, $${X}${Z} = ${c}$ cm`, a + b === c
        ? `$${a} + ${b} = ${c}$, deci latura $${X}${Z}$ nu este mai mică decât suma celorlalte două (punctele ar fi coliniare): triunghiul nu există`
        : `$${a} + ${b} = ${a + b} < ${c}$, deci latura $${X}${Z}$ nu este mai mică decât suma celorlalte două: triunghiul nu există`]
    }
    if (k === 1) {
      let a, b, c
      do { a = int(rng, 2, 12); b = int(rng, 2, 12); c = int(rng, 2, 15) } while (!valid(a, b, c))
      const big = Math.max(a, b, c)
      return [`$${X}${Y} = ${a}$ cm, $${Y}${Z} = ${b}$ cm, $${X}${Z} = ${c}$ cm`, `cea mai mare latură, ${big} cm, este mai mică decât suma celorlalte două (${a + b + c - big} cm), deci triunghiul există`]
    }
    if (k === 2) {
      const u = int(rng, 70, 120), v = int(rng, 181 - u, 140)
      return [`$${ang(X)} = ${deg(u)}$, $${ang(Y)} = ${deg(v)}$`, `$${deg(u)} + ${deg(v)} = ${deg(u + v)} \\geq 180^\\circ$, iar suma unghiurilor unui triunghi este $180^\\circ$: triunghiul nu există`]
    }
    const a = int(rng, 2, 9), b = int(rng, 2, 9)
    return [`$${X}${Y} = ${a}$ cm, $${ang(X)} = 180^\\circ$, $${X}${Z} = ${b}$ cm`, `un unghi al triunghiului este mai mic decât $180^\\circ$ (cu $${ang(X)} = 180^\\circ$, punctele ar fi coliniare): triunghiul nu există`]
  })
  return {
    text: `Stabiliți dacă există un triunghi $${t}$ astfel încât: ${parts(cs.map((c) => c[0]))}. Justificați.`,
    solution: lines(...cs.map((c, i) => `${ordinal[i]}) ${c[1][0].toUpperCase()}${c[1].slice(1)}.`)),
    noFig: true,
    verify: () => cs.length === 3,
  }
}

/** An isosceles triangle with one angle of a°: the two cases, the angles and the sides in order (p. 158, ex. 9). */
export function ineqIsoscelesOrder(rng: Rng): Made {
  let a
  do a = 2 * int(rng, 10, 44); while (a === 60)
  const M1 = 180 - 2 * a, NP2 = (180 - a) / 2
  const order = (M: number, N: number) => M > N
    ? `$${ang('N')} = ${ang('P')} < ${ang('M')}$, deci $MN = MP < NP$`
    : `$${ang('M')} < ${ang('N')} = ${ang('P')}$, deci $NP < MN = MP$`
  return {
    text: `În triunghiul isoscel $MNP$, cu $${ang('N')} = ${ang('P')}$, se știe că măsura unuia dintre unghiurile triunghiului este egală cu $${deg(a)}$. a) Scrieți unghiurile triunghiului în ordine crescătoare. b) Scrieți laturile triunghiului în ordine crescătoare.`,
    solution: lines(
      `Cazul 1: $${ang('N')} = ${ang('P')} = ${deg(a)}$, $${ang('M')} = 180^\\circ - 2 \\cdot ${deg(a)} = ${deg(M1)}$: ${order(M1, a)}.`,
      `Cazul 2: $${ang('M')} = ${deg(a)}$, $${ang('N')} = ${ang('P')} = (180^\\circ - ${deg(a)}) : 2 = ${deg(NP2)}$: ${order(a, NP2)}.`,
      'Laturile se ordonează la fel ca unghiurile opuse lor.',
    ),
    noFig: true,
    verify: () => M1 + 2 * a === 180 && a + 2 * NP2 === 180,
  }
}

/** {x ∈ ℕ | a, b, x are the sides of a triangle} (p. 159, ex. 26). */
export function ineqSetX(rng: Rng): Made {
  const a = int(rng, 2, 14), b = int(rng, 2, 14)
  const lo = Math.abs(a - b) + 1, hi = a + b - 1
  const list = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)
  return {
    text: `Determinați mulțimea $\\{x \\in \\mathbb{N} \\mid ${a}, ${b}, x \\text{ sunt lungimile laturilor unui triunghi}\\}$ și numărul elementelor ei.`,
    solution: lines(
      `Lungimea unei laturi este mai mare decât modulul diferenței și mai mică decât suma celorlalte două: $|${a} - ${b}| < x < ${a} + ${b}$, adică $${lo - 1} < x < ${a + b}$.`,
      `Mulțimea este $\\{${list.join(', ')}\\}$ și are ${list.length} ${list.length === 1 ? 'element' : list.length >= 20 ? 'de elemente' : 'elemente'}.`,
    ),
    noFig: true,
    verify: () => list.every((x) => valid(a, b, x)) && !valid(a, b, lo - 1) && !valid(a, b, hi + 1),
  }
}

/** The sums of the sides two by two give the sides (p. 159, ex. 29). */
export function ineqPairSums(rng: Rng): Made {
  let a, b, c
  do { a = int(rng, 3, 20); b = int(rng, 3, 20); c = int(rng, 3, 20) } while (!valid(a, b, c) || new Set([a, b, c]).size < 3)
  const sums = shuffle(rng, [a + b, b + c, a + c])
  const half = (a + b + c)
  return {
    text: `Adunând lungimile a câte două laturi ale unui triunghi se obțin dimensiunile ${sums[0]} cm, ${sums[1]} cm și ${sums[2]} cm. Aflați lungimile laturilor triunghiului.`,
    solution: lines(
      `Fiecare latură apare de două ori în cele trei sume: $2(a + b + c) = ${sums.join(' + ')} = ${2 * half}$, deci $a + b + c = ${half}$ cm.`,
      `Laturile sunt $${half} - ${sums[0]} = ${half - sums[0]}$ cm, $${half} - ${sums[1]} = ${half - sums[1]}$ cm și $${half} - ${sums[2]} = ${half - sums[2]}$ cm.`,
    ),
    noFig: true,
    verify: () => sums.reduce((s, x) => s + x, 0) === 2 * half,
  }
}

/** Whole sides, AB = m and BC = n small: the possible AC (p. 159, ex. 36). */
export function ineqNatural(rng: Rng): Made {
  const m = int(rng, 4, 15), n = pick(rng, [1, 1, 2, 3])
  const list = Array.from({ length: 2 * n - 1 }, (_, i) => m - n + 1 + i)
  return {
    text: `Laturile unui triunghi $ABC$ sunt exprimate prin numere naturale. Aflați ${n === 1 ? 'lungimea laturii' : 'lungimile posibile ale laturii'} $AC$, știind că $AB = ${m}$ cm și $BC = ${n}$ cm.`,
    solution: lines(
      show(`|AB - BC| < AC < AB + BC \\Rightarrow ${m - n} < AC < ${m + n}`),
      n === 1
        ? `Singurul număr natural cuprins strict între ${m - 1} și ${m + 1} este ${m}, deci $AC = ${m}$ cm (triunghiul este isoscel, $AB = AC$).`
        : `$AC \\in \\{${list.join(', ')}\\}$ (cm).`,
    ),
    noFig: true,
    verify: () => list.every((x) => valid(m, n, x)) && !valid(m, n, m - n) && !valid(m, n, m + n),
  }
}

/** The figure: D, B, C collinear, the exterior angle ABD and ∠BAC; the angles and the sides in order (p. 158, ex. 13). */
export function ineqFigure(rng: Rng): Made {
  let e, a
  do { e = int(rng, 20, 32) * 5; a = int(rng, 6, 24) * 5 } while (e - a < 15 || a === 180 - e || e - a === 180 - e || a === e - a)
  const B = 180 - e, C = e - a
  const { A, B: Bp, C: Cp } = triangleByAngles(B, C)
  const D: Pt = [-40, 0]
  const vals: [string, number][] = [['A', a], ['B', B], ['C', C]]
  const order = [...vals].sort((u, v) => u[1] - v[1])
  const side: Record<string, string> = { A: 'BC', B: 'AC', C: 'AB' }
  const fig = plane({ A, B: Bp, C: Cp, D }, 280, {
    s: 'D-B-C-A-B', ang: ['ABD', 'BAC'],
    t: [
      { at: between(Bp, D, A, 18), s: `${e}°`, size: 11 },
      { at: between(A, Bp, Cp, 20), s: `${a}°`, size: 11 },
    ],
  })
  return {
    text: `În figura alăturată, punctele $D$, $B$, $C$ sunt coliniare, $${ang('ABD')} = ${deg(e)}$ și $${ang('BAC')} = ${deg(a)}$. a) Scrieți unghiurile triunghiului $ABC$ în ordine crescătoare. b) Scrieți laturile triunghiului $ABC$ în ordine crescătoare.`,
    solution: lines(
      `$${ang('ABC')} = 180^\\circ - ${deg(e)} = ${deg(B)}$ (unghiuri adiacente suplementare), iar din teorema unghiului exterior $${ang('ACB')} = ${deg(e)} - ${deg(a)} = ${deg(C)}$.`,
      `a) $${order.map(([n]) => ang(n)).join(' < ')}$.`,
      `b) Unghiului mai mare i se opune latura mai mare: $${order.map(([n]) => side[n]).join(' < ')}$.`,
    ),
    fig,
    verify: () => a + B + C === 180,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vi-book-triangle', label: 'Triunghiul: perimetrul, unghiurile, inegalitățile (Mate 2000+)', topic: 'Geometrie', joins: 'vi-triangle',
    forms: {
      1: [triNature, triPerimeter, angThird, angExterior, ineqOrderAngles, ineqOrderSides, ineqExists],
      2: [triSidesFromPerimeter, triConsecutive, triPointOnSide, triCevianPerimeter, triCollinear, triProportional, angRatio, angLinear, angProportional, angRelations, angConsecutive, angExtDiff, ineqIsoscelesOrder, ineqSetX, ineqPairSums, ineqNatural, ineqFigure],
      3: [triPercentSides, triIsoscelesRatio, triIsoscelesTwoCases, triEquilateralRatio, triIsoscelesCount, triRatioSides, angIsoscelesExterior, angFigureX, angHeightsIsosceles],
    },
  },
]
