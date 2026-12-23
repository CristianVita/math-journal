// Clubul matematicienilor VIII, part I, lessons III.4 (the right circular cylinder and cone, pp. 113–115) and III.8
// (sections parallel to the bases, frustums, pp. 132–136); answers on pp. 228 and 232–233.
// Exersare = level 1, Consolidare = 2, Aprofundare = 3. Skipped: III.4 ex. 1 (examples), 18–19 and III.8 26–28
// (șapte stele), the pure proofs (III.8 ex. 3 a–b; ex. 11 and 24 keep only what is computed).
// Figures only where the book has one: III.4 ex. 12, 13, 15; III.8 ex. 3, 12.
// Book errors: III.8 ex. 1c is 7/8 (p. 232 says 7/11); III.4 ex. 12 asks cone : uncovered cone = 3/2 (p. 228 says 2/3).
import type { Kind8 } from './alg8'
import type { Made } from './generators'
import { along3, type Fig, type P3, type Pt } from '../models/figure'
import { PYR4, pyr4 } from '../models/data/shapes'
import { roundSection, solidSketch } from './figures'
import { frac, gcd, int, pick, rightTriangle, root, rootParts, shuffle, surd, type Rng } from './tex'

const lines = (...l: string[]) => l.filter(Boolean).join('\n\n')
const close = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))
/** (p/q)·π */
const pi = (p: number, q = 1) => {
  const v = frac(p, q)
  return v === '1' ? '\\pi' : `${v}\\pi`
}
/** p / (q·π) in lowest terms. */
const overPi = (p: number, q = 1) => {
  const g = gcd(p, q)
  const [n, d] = [p / g, q / g]
  return `\\frac{${n}}{${d === 1 ? '' : d}\\pi}`
}
/** A decimal with a comma. */
const dec = (x: number) => String(Number(x.toFixed(4))).replace('.', '{,}')
/** k + l√m, written out. */
const plusSurd = (k: number, l: number, m: number) => `${k} + ${surd(l, 1, m)}`

// ---------- coordinates, for the checks ----------
const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const norm = (a: P3) => Math.sqrt(dot(a, a))
const dist = (a: P3, b: P3) => norm(sub(a, b))
const triArea = (a: P3, b: P3, c: P3) => norm(cross(sub(b, a), sub(c, a))) / 2
/** The angle of two lines, in degrees. */
const angle = (u: P3, v: P3) => (Math.acos(Math.min(1, Math.abs(dot(u, v)) / (norm(u) * norm(v)))) * 180) / Math.PI
const onRing = (r: number, deg: number, z = 0): P3 => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180), z]
/** The regular triangle of side a. */
const triangle = (a: number, z = 0): P3[] => [[0, 0, z], [a, 0, z], [a / 2, (a * Math.sqrt(3)) / 2, z]]
const square = (a: number, z = 0): P3[] => [[0, 0, z], [a, 0, z], [a, a, z], [0, a, z]]
/** The length of a flat closed polygon. */
const perimeter = (p: P3[]) => p.reduce((s, q, i) => s + dist(q, p[(i + 1) % p.length]), 0)

// ---------- figures ----------
const xy = (c: Pt, r: number, deg: number): Pt => [c[0] + r * Math.cos((deg * Math.PI) / 180), c[1] - r * Math.sin((deg * Math.PI) / 180)]
const xyz = (q: Pt) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`

/** The ice cream cone, tip down, with the line where the glaze ends. */
function iceCone(t: number): Fig {
  const rx = 40, ry = 9, h = 140, m = 16
  const cx = m + rx, top = m + ry, tip = top + h
  return {
    w: 2 * cx, h: tip + m,
    p: { V: [cx, tip], A: [m, top], B: [m + 2 * rx, top], C: [cx - rx * t, tip - h * t], D: [cx + rx * t, tip - h * t], O: [cx, top], Q: [cx, tip - h * t] },
    l: { O: '', Q: '', C: 'w', D: 'e', V: 's' },
    s: 'A-V-B', e: [{ at: 'O', rx, ry }, { at: 'Q', rx: rx * t, ry: ry * t, back: true }],
  }
}

/** The cone with the sector of its lateral development, as in the book. */
function sectorCone(): Fig {
  const g = 92, V: Pt = [102, 102]
  const B = xy(V, g, -60), A = xy(V, g, -120), E = xy(V, g, 150), O: Pt = [V[0], B[1]]
  const rx = B[0] - V[0]
  return {
    w: 204, h: Math.ceil(B[1] + 26),
    p: { V, A, B, O },
    l: { V: 'w', A: 'w', B: 'e', O: 'se' },
    s: 'V-A V-B', d: 'A-B V-O', dot: 'O', e: [{ at: 'O', rx, ry: 11, back: true }],
    path: [
      { d: `M${xyz(V)} L${xyz(E)} A${g} ${g} 0 1 1 ${xyz(B)} Z`, fill: 'none' },
      { d: `M${xyz(xy(V, 13, 150))} A13 13 0 1 1 ${xyz(xy(V, 13, -60))}` },
    ],
    t: [{ at: [V[0] + 24, V[1] - 6], s: 'α°', size: 13 }, { at: [V[0] + 34, V[1] + 40], s: 'g', italic: true, size: 14 }],
  }
}

/** The cylinder with the stair that goes once round it. */
function stairCylinder(): Fig {
  const rx = 42, ry = 10, h = 125, m = 14
  const cx = m + rx, top = m + ry, bottom = top + h
  const turn = (from: number, to: number) => Array.from({ length: 19 }, (_, i) => {
    const t = from + ((to - from) * i) / 18
    return `${i ? 'L' : 'M'}${xyz([cx + rx * Math.sin(t), bottom - (h * t) / (2 * Math.PI) + ry * Math.cos(t)])}`
  }).join(' ')
  return {
    w: 2 * cx, h: bottom + ry + m,
    p: { O: [cx, bottom], "O'": [cx, top], A: [cx, bottom + ry], B: [cx, top + ry], C: [m, top], D: [m + 2 * rx, top], E: [m, bottom], F: [m + 2 * rx, bottom] },
    l: { O: '', "O'": '', A: 's', B: 'n', C: '', D: '', E: '', F: '' },
    s: 'C-E D-F A-B', e: [{ at: 'O', rx, ry, back: true }, { at: "O'", rx, ry }],
    path: [{ d: turn(0, Math.PI) }, { d: turn(Math.PI, 2 * Math.PI), dashed: true }],
  }
}

/** The square pyramid cut by a plane parallel to the base. */
function cutPyramid(): Fig {
  const base = pyr4(10, 12) as Record<string, P3>
  const p: Record<string, P3> = { ...base }
  for (const n of ['A', 'B', 'C', 'D']) p[n + "'"] = along3(base.V, base[n], 0.55)
  return solidSketch(p, PYR4, 170, { seg: "A'-B' B'-C' C'-D' D'-A'", l: { "A'": 'w', "B'": 'e', "C'": 'e', "D'": 'w' } })
}

/** The frustum inside its cone, and beside it the development of its lateral surface. */
function frustumDevelopment(): Fig {
  const fig = roundSection(5, 2.5, 4.3, 'cut')
  const R = 110, r = 55, V: Pt = [8, 128]
  const B = xy(V, R, -10), B1 = xy(V, R, 55), C = xy(V, r, -10), C1 = xy(V, r, 55)
  fig.detail = {
    w: 130, h: 160,
    p: { V, B, "B'": C, B1, "B1'": C1 },
    l: { V: 'w', B: 'se', "B'": 's', B1: 'ne', "B1'": 'n' },
    d: "V-B' V-B1'",
    path: [{ d: `M${xyz(B)} A${R} ${R} 0 0 0 ${xyz(B1)} L${xyz(C1)} A${r} ${r} 0 0 1 ${xyz(C)} Z`, fill: 'none' }],
  }
  return fig
}

// ================= III.4: cylinder and cone =================

/** p. 114, ex. 2 */
export function cmConeAngle(rng: Rng): Made {
  const alpha = pick(rng, [60, 72, 90, 120, 144, 150, 180, 216, 240, 270])
  const u = 360 / gcd(alpha, 360), g = u * int(rng, 1, Math.max(2, Math.floor(36 / u)))
  const R = (alpha * g) / 360
  return {
    text: `Un con circular drept are raza bazei $R = ${R}$ cm și generatoarea $G = ${g}$ cm. Aflați măsura unghiului la centru al sectorului de cerc obținut prin desfășurarea suprafeței laterale a conului.`,
    solution: lines('Lungimea arcului sectorului este egală cu lungimea cercului bazei: $\\frac{\\pi G \\alpha}{180} = 2\\pi R$.', `Deci $\\alpha = 360^\\circ \\cdot \\frac{R}{G} = 360^\\circ \\cdot \\frac{${R}}{${g}} = ${alpha}^\\circ$.`),
    verify: () => close((2 * Math.PI * g * alpha) / 360, 2 * Math.PI * R),
    noFig: true,
  }
}

const PARTS: [number, string][] = [[2, 'jumătate din'], [3, 'o treime din'], [4, 'un sfert din'], [5, 'o cincime din']]

/** p. 114, ex. 3 */
export function cmConeRatio(rng: Rng): Made {
  const [k, words] = pick(rng, PARTS)
  const first = rng() < 0.5
  const alpha = pick(rng, [90, 120, 180, 216])
  const ratio = first ? frac(1, k) : String(k)
  return {
    text: `Unghiurile la centru ale desfășurărilor suprafețelor laterale a două conuri circulare drepte au aceeași măsură, de $${alpha}^\\circ$, iar generatoarea ${first ? 'primului con' : 'celui de-al doilea con'} este egală cu ${words} generatoarea ${first ? 'celui de-al doilea' : 'primului'}. Aflați raportul $\\frac{R_1}{R_2}$ dintre razele bazelor celor două conuri.`,
    solution: lines(`Din $\\alpha = 360^\\circ \\cdot \\frac{R}{G}$ și unghiurile egale rezultă $\\frac{R_1}{G_1} = \\frac{R_2}{G_2}$.`, `Atunci $\\frac{R_1}{R_2} = \\frac{G_1}{G_2} = ${ratio}$.`),
    verify: () => {
      const g1 = first ? 60 : 60 * k, g2 = first ? 60 * k : 60
      return close((alpha * g1) / 360 / ((alpha * g2) / 360), first ? 1 / k : k)
    },
    noFig: true,
  }
}

/** p. 114, ex. 4 */
export function cmUnrolledRadius(rng: Rng): Made {
  const a = 2 * int(rng, 6, 30)
  let b = 2 * int(rng, 6, 30)
  if (b === a) b += 2
  const [x, y] = [Math.min(a, b), Math.max(a, b)]
  return {
    text: `Desfășurarea suprafeței laterale a unui cilindru circular drept este un dreptunghi cu laturile de $${x}$ cm și $${y}$ cm. Aflați raza bazei cilindrului.`,
    solution: lines('Una dintre laturile dreptunghiului este lungimea cercului bazei, $2\\pi R$, iar cealaltă este generatoarea. Sunt două posibilități.', `Dacă $2\\pi R = ${x}$, atunci $R = ${overPi(x, 2)}$ cm; dacă $2\\pi R = ${y}$, atunci $R = ${overPi(y, 2)}$ cm.`),
    verify: () => close(2 * Math.PI * (x / 2 / Math.PI), x) && close(2 * Math.PI * (y / 2 / Math.PI), y),
    noFig: true,
  }
}

/** p. 114, ex. 5 */
export function cmSameAreaCylinders(rng: Rng): Made {
  const [p, q] = pick(rng, [[2, 1], [3, 1], [4, 1], [5, 1], [3, 2], [4, 3], [5, 2], [5, 3], [5, 4], [7, 2], [7, 4], [9, 4]])
  return {
    text: `Raportul dintre generatoarele a doi cilindri circulari drepți este $\\frac{G_1}{G_2} = ${frac(p, q)}$, iar desfășurările suprafețelor lor laterale au aceeași arie. Aflați raportul $\\frac{R_1}{R_2}$ dintre razele bazelor.`,
    solution: lines('Din $2\\pi R_1 G_1 = 2\\pi R_2 G_2$ rezultă $R_1 G_1 = R_2 G_2$.', `Deci $\\frac{R_1}{R_2} = \\frac{G_2}{G_1} = ${frac(q, p)}$.`),
    verify: () => close(2 * Math.PI * q * p, 2 * Math.PI * p * q) && close(q / p, 1 / (p / q)),
    noFig: true,
  }
}

/** p. 114, ex. 6 */
export function cmSameAreaCones(rng: Rng): Made {
  const [p, q] = pick(rng, [[2, 1], [3, 1], [4, 1], [5, 1], [3, 2], [4, 3], [5, 2], [5, 3], [5, 4], [7, 3], [6, 5], [7, 5]])
  return {
    text: `Raportul dintre ariile bazelor a două conuri circulare drepte este $\\frac{\\mathcal{A}_1}{\\mathcal{A}_2} = ${frac(p * p, q * q)}$, iar desfășurările suprafețelor lor laterale au aceeași arie. Aflați raportul $\\frac{G_1}{G_2}$ dintre generatoarele conurilor.`,
    solution: lines(`Din $\\frac{\\pi R_1^2}{\\pi R_2^2} = ${frac(p * p, q * q)}$ rezultă $\\frac{R_1}{R_2} = ${frac(p, q)}$.`, `Ariile laterale sunt egale: $\\pi R_1 G_1 = \\pi R_2 G_2$, deci $\\frac{G_1}{G_2} = \\frac{R_2}{R_1} = ${frac(q, p)}$.`),
    verify: () => {
      const [R1, R2, G1, G2] = [p, q, q * 10, p * 10]
      return close((R1 * R1) / (R2 * R2), (p * p) / (q * q)) && close(R1 * G1, R2 * G2) && close(G1 / G2, q / p)
    },
    noFig: true,
  }
}

/** p. 114, ex. 7 */
export function cmSectorFromDisc(rng: Rng): Made {
  const [k, words] = pick(rng, [...PARTS, [6, 'o șesime din'] as [number, string]])
  const d = int(rng, 6, 48)
  const alpha = 360 / k
  return {
    text: `Dintr-un disc cu raza de $${d}$ cm decupăm un sector circular care reprezintă suprafața laterală a unui con circular drept, astfel încât raza bazei conului să fie ${words} raza discului. Determinați măsura unghiului la centru al acestui sector.`,
    solution: lines(`Raza discului devine generatoarea conului: $G = ${d}$ cm, iar $R = ${frac(d, k)}$ cm.`, `$\\alpha = 360^\\circ \\cdot \\frac{R}{G} = ${alpha}^\\circ$.`),
    verify: () => close((2 * Math.PI * d * alpha) / 360, (2 * Math.PI * d) / k),
    noFig: true,
  }
}

/** p. 114, ex. 8 */
export function cmLargestRadius(rng: Rng): Made {
  const a = int(rng, 20, 90), b = a - int(rng, 1, 8)
  const R = Math.floor(a / (2 * Math.PI))
  return {
    text: `Dintr-o coală dreptunghiulară de hârtie cu dimensiunile de $${a}$ cm $\\times ${b}$ cm vrem să decupăm suprafața laterală a unui cilindru circular drept a cărui rază să fie un număr natural de centimetri. Care este cea mai mare rază posibilă?`,
    solution: lines(`Lungimea cercului bazei, $2\\pi R$, trebuie să încapă pe o latură a colii, cel mult pe cea de $${a}$ cm: $2\\pi R \\le ${a}$.`, `Deoarece $2\\pi \\cdot ${R} < ${a} < 2\\pi \\cdot ${R + 1}$, cea mai mare rază este de $${R}$ cm.`),
    verify: () => 2 * Math.PI * R <= a && 2 * Math.PI * (R + 1) > Math.max(a, b),
    noFig: true,
  }
}

/** p. 114, ex. 9: the positive case only, with the paper that is left */
export function cmCutCylinder(rng: Rng): Made {
  const R = int(rng, 2, 8), g = 4 * R + pick(rng, [0, 0, 1, 2, 3, 4])
  const L = Math.ceil(2 * Math.PI * R) + 2 * R + int(rng, 0, 6)
  return {
    text: lines(`O coală dreptunghiulară de hârtie are dimensiunile de $${L}$ cm $\\times ${g}$ cm. Din ea decupăm suprafața laterală și cele două baze ale unui cilindru circular drept cu raza $R = ${R}$ cm și generatoarea $G = ${g}$ cm.`, 'a) Explicați cum putem proceda.', 'b) Aflați aria hârtiei rămase nefolosită.'),
    solution: lines(`a) Suprafața laterală este un dreptunghi de $2\\pi R = ${2 * R}\\pi$ cm pe $${g}$ cm; $${2 * R}\\pi \\approx ${dec(Math.round(628 * R) / 100)} < ${L}$. Rămâne o fâșie lată de $${L} - ${2 * R}\\pi \\ge ${2 * R}$ cm, în care încap, una sub alta, cele două discuri cu diametrul de $${2 * R}$ cm ($${4 * R} \\le ${g}$).`, `b) $\\mathcal{A} = ${L} \\cdot ${g} - 2\\pi \\cdot ${R} \\cdot ${g} - 2 \\cdot \\pi \\cdot ${R}^2 = (${L * g} - ${2 * R * (g + R)}\\pi)$ cm².`),
    verify: () => L - 2 * Math.PI * R >= 2 * R && g >= 4 * R && close(L * g - 2 * Math.PI * R * g - 2 * Math.PI * R * R, L * g - 2 * R * (g + R) * Math.PI),
    noFig: true,
  }
}

/** p. 114, ex. 10 */
export function cmTwoSheets(rng: Rng): Made {
  const b = 2 * int(rng, 6, 20), a = b + 2 * int(rng, 1, 10)
  return {
    text: `Din două coli identice, de dimensiuni $${a}$ cm $\\times ${b}$ cm, confecționăm suprafețele laterale a doi cilindri, înfășurând prima coală pe lățime și pe cea de a doua pe lungime. Determinați raportul dintre raza celui mai mare cilindru și raza celui mai mic.`,
    solution: lines(`Cercul bazei are lungimea egală cu latura înfășurată: $2\\pi R_1 = ${a}$ și $2\\pi R_2 = ${b}$.`, `$\\frac{R_1}{R_2} = \\frac{${a}}{${b}} = ${frac(a, b)}$.`),
    verify: () => close(a / (2 * Math.PI) / (b / (2 * Math.PI)), a / b),
    noFig: true,
  }
}

/** p. 114, ex. 11 */
export function cmDiagonalUnrolled(rng: Rng): Made {
  const [a, b, d] = rightTriangle(rng, 65, 6)
  return {
    text: `Desfășurarea suprafeței laterale a unui cilindru circular drept este un dreptunghi cu o latură de $${a}$ cm și cu diagonala de $${d}$ cm. Aflați aria bazei cilindrului.`,
    solution: lines(`Cealaltă latură a dreptunghiului este $\\sqrt{${d}^2 - ${a}^2} = ${b}$ cm. Oricare latură poate fi lungimea cercului bazei.`, `Dacă $2\\pi R = ${a}$, atunci $R = ${overPi(a, 2)}$ și $\\mathcal{A}_b = \\pi R^2 = ${overPi(a * a, 4)}$ cm².`, `Dacă $2\\pi R = ${b}$, atunci $\\mathcal{A}_b = ${overPi(b * b, 4)}$ cm².`),
    verify: () => close(Math.hypot(a, b), d) && [a, b].every((s) => close(Math.PI * (s / (2 * Math.PI)) ** 2, (s * s) / (4 * Math.PI))),
    noFig: true,
  }
}

/** p. 114, ex. 12 */
export function cmIceCream(rng: Rng): Made {
  const [p, q] = pick(rng, [[2, 3], [1, 2], [3, 4], [3, 5], [2, 5], [4, 5], [5, 6], [3, 7], [4, 7], [5, 8]])
  return {
    text: `Un cornet de înghețată în formă de con circular drept are partea de sus glazurată cu ciocolată, ca în figură. Generatoarea conului rămas neacoperit este $${frac(p, q)}$ din generatoarea cornetului. Aflați raportul dintre raza cornetului și raza conului rămas neacoperit.`,
    solution: lines('Conul neacoperit este asemenea cu tot cornetul (secțiune paralelă cu baza).', `$\\frac{R}{r} = \\frac{G}{g} = ${frac(q, p)}$.`),
    verify: () => {
      const tip: P3 = [0, 0, 0], rim: P3 = [3, 0, 4]
      const cut = along3(tip, rim, p / q)
      return close(rim[0] / cut[0], q / p) && close(dist(tip, cut) / dist(tip, rim), p / q)
    },
    fig: iceCone(p / q),
  }
}

/** p. 115, ex. 13 a */
export function cmFourAngles(rng: Rng): Made {
  const R = 3 * int(rng, 1, 12)
  const list = shuffle(rng, [90, 120, 135, 150, 180, 216, 240, 270]).slice(0, 4)
  return {
    text: lines(`În figură este reprezentată desfășurarea suprafeței laterale a unui con circular drept; sectorul de cerc are unghiul la centru de $\\alpha^\\circ$. Știind că $R = ${R}$ cm, calculați lungimea generatoarei când:`, list.map((a, i) => `${'abcd'[i]}) $\\alpha = ${a}^\\circ$`).join('; ') + '.'),
    solution: lines('Din $\\alpha = 360 \\cdot \\frac{R}{G}$ rezultă $G = \\frac{360 \\cdot R}{\\alpha}$.', list.map((a, i) => `${'abcd'[i]}) $G = ${frac(360 * R, a)}$ cm`).join('; ') + '.'),
    verify: () => list.every((a) => close((2 * Math.PI * ((360 * R) / a) * a) / 360, 2 * Math.PI * R)),
    fig: sectorCone(),
  }
}

/** p. 115, ex. 13 b */
export function cmSectorArea(rng: Rng): Made {
  const k = int(rng, 3, 9), t = int(rng, 1, k - 1)
  const S = 3 * t * k
  const g1 = pick(rng, Array.from({ length: S }, (_, i) => i + 1).filter((g) => S % g === 0 && g * g > S))
  const R1 = S / g1
  return {
    text: lines(`În figură este reprezentată desfășurarea suprafeței laterale a unui con circular drept. Știind că aria sectorului de cerc este $${S}\\pi$ cm², calculați aria bazei conului când:`, `a) $G = ${g1}$ cm; b) $G = ${surd(k, 1, 3)}$ cm.`),
    solution: lines('Aria sectorului este aria laterală a conului, $\\pi R G$.', `a) $R = \\frac{${S}}{${g1}} = ${R1}$ cm, deci $\\mathcal{A}_b = ${pi(R1 * R1)}$ cm².`, `b) $R = \\frac{${S}}{${surd(k, 1, 3)}} = ${surd(t, 1, 3)}$ cm, deci $\\mathcal{A}_b = ${pi(3 * t * t)}$ cm².`),
    verify: () => close(Math.PI * R1 * g1, S * Math.PI) && close(Math.PI * (t * Math.sqrt(3)) * (k * Math.sqrt(3)), S * Math.PI) && close(Math.PI * (t * Math.sqrt(3)) ** 2, 3 * t * t * Math.PI),
    fig: sectorCone(),
  }
}

/** p. 115, ex. 14 */
export function cmInscribedSheet(rng: Rng): Made {
  const b = int(rng, 3, 16), a = b + int(rng, 1, 10)
  const [k, m] = rootParts(a * a + b * b)
  const rho = surd(k, 2, m), S = a * b
  return {
    text: `Dintr-un disc cu raza de $${rho}$ cm decupăm un dreptunghi cu vârfurile pe cerc, pe care îl înfășurăm până când obținem suprafața laterală a unui cilindru circular drept. Dacă această suprafață laterală are aria de $${S}$ cm², aflați raza bazei cilindrului.`,
    solution: lines(`Fie $L > \\ell$ laturile dreptunghiului. Diagonala lui este un diametru: $L^2 + \\ell^2 = ${a * a + b * b}$, iar $L \\cdot \\ell = ${S}$.`, `$(L + \\ell)^2 = ${(a + b) ** 2}$ și $(L - \\ell)^2 = ${(a - b) ** 2}$, deci $L = ${a}$ cm și $\\ell = ${b}$ cm.`, `Cercul bazei are lungimea $L$ sau $\\ell$: $R = ${overPi(a, 2)}$ cm sau $R = ${overPi(b, 2)}$ cm.`),
    verify: () => {
      const radius = (k * Math.sqrt(m)) / 2
      return close((a / 2) ** 2 + (b / 2) ** 2, radius ** 2) && [[a, b], [b, a]].every(([c, g]) => close(2 * Math.PI * (c / (2 * Math.PI)) * g, S))
    },
    noFig: true,
  }
}

/** p. 115, ex. 15 */
export function cmStair(rng: Rng): Made {
  const r10 = int(rng, 30, 120), r = r10 / 10
  const c = (628 * r10) / 1000
  const L = Math.ceil(c) + int(rng, 8, 25)
  const H = Math.ceil(Math.sqrt(L * L - c * c))
  return {
    text: `O clădire are forma unui cilindru circular drept cu raza de $${dec(r)}$ m. De jur împrejurul clădirii se construiește o scară exterioară de lungime minimă, care face o singură rotație, de la punctul $A$ la punctul $B$ aflat pe aceeași generatoare (ca în figură). Știind că lungimea scării nu depășește $${L}$ m, arătați că generatoarea cilindrului nu depășește $${H}$ m. Folosiți $\\pi \\approx 3{,}14$.`,
    solution: lines('Desfășurăm suprafața laterală: scara de lungime minimă este diagonala dreptunghiului cu laturile $2\\pi R$ și $G$.', `$2\\pi R \\approx 2 \\cdot 3{,}14 \\cdot ${dec(r)} = ${dec(c)}$ m.`, `$G^2 \\le ${L}^2 - ${dec(c)}^2 = ${dec(L * L - c * c)} < ${H * H} = ${H}^2$, deci $G < ${H}$ m.`),
    verify: () => Math.hypot(2 * 3.14 * r, H) >= L && Math.hypot(2 * 3.14 * r, Math.sqrt(L * L - c * c)) <= L + 1e-9,
    fig: stairCylinder(),
  }
}

const PATH: [number, number][] = [[120, 1], [180, 2], [240, 3]]

/** p. 115, ex. 16 */
export function cmShortPath(rng: Rng): Made {
  const [alpha, m] = pick(rng, PATH)
  const g = int(rng, 4, 30)
  const AB = surd(g, 1, m)
  return {
    text: `Desfășurarea suprafeței laterale a unui con circular drept este un sector de cerc cu unghiul la centru de $${alpha}^\\circ$, iar $A$ și $B$ sunt două puncte diametral opuse de pe cercul bazei. Știind că generatoarea conului este de $${g}$ cm, aflați lungimea celui mai scurt drum dintre $A$ și $B$ pe suprafața laterală a conului.`,
    solution: lines(`După desfășurare, arcul dintre $A$ și $B$ este jumătate din arcul sectorului, deci $\\angle AVB = ${alpha / 2}^\\circ$, iar $VA = VB = ${g}$ cm.`, alpha === 120 ? `Triunghiul $VAB$ este echilateral, deci $AB = ${AB}$ cm.` : alpha === 180 ? `Triunghiul $VAB$ este dreptunghic isoscel, deci $AB = ${AB}$ cm.` : `În triunghiul isoscel $VAB$ cu unghiul de $120^\\circ$, înălțimea din $V$ formează cu laturile $VA$ și $VB$ unghiuri de $60^\\circ$, deci $AB = ${AB}$ cm.`, 'Drumul căutat este segmentul $AB$.'),
    verify: () => close(dist(onRing(g, 0), onRing(g, alpha / 2)), g * Math.sqrt(m)),
    noFig: true,
  }
}

/** p. 115, ex. 17 */
export function cmShortPathBack(rng: Rng): Made {
  const [alpha, m] = pick(rng, PATH)
  const g = 6 * int(rng, 1, 6)
  const R = (alpha * g) / 360
  return {
    text: lines(`Desfășurarea suprafeței laterale a unui con circular drept este un sector de cerc cu raza de $${g}$ cm, iar $A$ și $B$ sunt două puncte diametral opuse de pe cercul bazei. Știind că lungimea celui mai scurt drum dintre $A$ și $B$ pe suprafața laterală este de $${surd(g, 1, m)}$ cm, aflați:`, 'a) măsura unghiului la centru al sectorului de cerc;', 'b) raza bazei conului.'),
    solution: lines(`a) În desfășurare $VA = VB = ${g}$ cm și $AB = ${surd(g, 1, m)}$ cm, deci $\\angle AVB = ${alpha / 2}^\\circ$ (${m === 1 ? 'triunghi echilateral' : m === 2 ? 'reciproca teoremei lui Pitagora' : 'triunghi isoscel cu unghiul de la vârf obtuz'}). Unghiul sectorului este dublul lui: $${alpha}^\\circ$.`, `b) $R = \\frac{\\alpha \\cdot G}{360} = \\frac{${alpha} \\cdot ${g}}{360} = ${R}$ cm.`),
    verify: () => close(dist(onRing(g, 0), onRing(g, alpha / 2)), g * Math.sqrt(m)) && close((2 * Math.PI * g * alpha) / 360, 2 * Math.PI * R),
    noFig: true,
  }
}

// ================= III.8: sections parallel to the bases, Exersare =================

/** p. 133, ex. 1 */
export function cmPrismCut(rng: Rng): Made {
  const a = int(rng, 6, 30), h = int(rng, 1, a - 1)
  return {
    text: lines(`Se consideră prisma triunghiulară regulată $ABCA'B'C'$, cu fețele laterale pătrate. Un plan paralel cu bazele intersectează muchiile $AA'$, $BB'$ și $CC'$ în punctele $A''$, $B''$, respectiv $C''$. Se știe că $AB = ${a}$ cm și $AA'' = ${h}$ cm.`, "a) Calculați raportul ariilor triunghiurilor $A'B'C'$ și $A''B''C''$.", "b) Calculați raportul dintre aria unei fețe laterale a prismei $ABCA''B''C''$ și aria unei fețe laterale a prismei $A'B'C'A''B''C''$.", "c) Calculați raportul dintre suma lungimilor tuturor muchiilor prismei $ABCA''B''C''$ și suma lungimilor tuturor muchiilor prismei $A'B'C'A''B''C''$."),
    solution: lines("a) Secțiunea este un triunghi congruent cu baza, deci raportul este $1$.", `b) $AA' = AB = ${a}$, deci $A''A' = ${a - h}$ cm. Raportul ariilor este $\\frac{${a} \\cdot ${h}}{${a} \\cdot ${a - h}} = ${frac(h, a - h)}$.`, `c) $\\frac{6 \\cdot ${a} + 3 \\cdot ${h}}{6 \\cdot ${a} + 3 \\cdot ${a - h}} = ${frac(6 * a + 3 * h, 9 * a - 3 * h)}$.`),
    verify: () => {
      const sum = (lo: number, hi: number) => perimeter(triangle(a, lo)) + perimeter(triangle(a, hi)) + triangle(a, lo).reduce((s, q, i) => s + dist(q, triangle(a, hi)[i]), 0)
      return close(triArea(...(triangle(a, a) as [P3, P3, P3])), triArea(...(triangle(a, h) as [P3, P3, P3]))) && close(sum(0, h) / sum(h, a), (6 * a + 3 * h) / (9 * a - 3 * h))
    },
    noFig: true,
  }
}

/** p. 133, ex. 2 */
export function cmSquarePrismCut(rng: Rng): Made {
  const k = int(rng, 1, 4), H = (k + 1) * int(rng, 1, 8), h = (k * H) / (k + 1)
  const a = pick(rng, [h, int(rng, 3, 20), int(rng, 3, 20)])
  const [c, m] = rootParts(a * a + h * h)
  const P = m === 2 ? surd(2 * c + a, 1, 2) : m === 1 ? plusSurd(2 * c, a, 2) : `${surd(2 * c, 1, m)} + ${surd(a, 1, 2)}`
  return {
    text: lines(`Prisma patrulateră regulată $ABCDA'B'C'D'$ se secționează cu planul $(EFG)$, paralel cu planul $(ABC)$, unde $E \\in (AA')$, $F \\in (BB')$, $G \\in (CC')$. Se știe că $AB = ${a}$ cm, $AA' = ${H}$ cm și $AE = ${k === 1 ? '' : k}A'E$.`, 'a) Calculați aria patrulaterului $ABCD$.', 'b) Calculați perimetrul patrulaterului $ABFE$.', 'c) Calculați perimetrul triunghiului $BEG$.'),
    solution: lines(`a) $\\mathcal{A}_{ABCD} = ${a}^2 = ${a * a}$ cm².`, `b) Din $AE + A'E = ${H}$ rezultă $AE = ${h}$ cm. $ABFE$ este dreptunghi: $P = 2 \\cdot (${a} + ${h}) = ${2 * (a + h)}$ cm.`, `c) $BE = BG = \\sqrt{${a}^2 + ${h}^2} = ${root(a * a + h * h)}$ cm, iar $EG = AC = ${surd(a, 1, 2)}$ cm. Deci $P_{BEG} = ${P}$ cm.`),
    verify: () => {
      const [A, B] = square(a), C = square(a)[2], E: P3 = [0, 0, h], G: P3 = [a, a, h]
      return close(h, k * (H - h)) && close(perimeter([B, E, G]), 2 * c * Math.sqrt(m) + a * Math.SQRT2) && close(perimeter([A, B, [a, 0, h], E]), 2 * (a + h)) && close(dist(A, C), a * Math.SQRT2)
    },
    noFig: true,
  }
}

/** p. 133, ex. 3 c */
export function cmPyramidEdge(rng: Rng): Made {
  const b = int(rng, 2, 12), a = b + int(rng, 1, 12)
  // AA' over 0,75 (AB − A'B'), so that the pyramid exists (VA > AB/√2)
  const u = (a - b) / gcd(a, a - b), e = u * (Math.floor((0.75 * (a - b)) / u) + int(rng, 1, 4))
  const VA = (e * a) / (a - b)
  return {
    text: `Piramida patrulateră $VABCD$ din figură este secționată cu un plan $\\alpha$ paralel cu planul bazei, care determină secțiunea $A'B'C'D'$. Dacă $AB = ${a}$ cm, $A'B' = ${b}$ cm și $AA' = ${e}$ cm, aflați lungimea muchiei $VA$.`,
    solution: lines("Cum $\\alpha \\parallel (ABC)$, avem $A'B' \\parallel AB$, deci $\\triangle VA'B' \\sim \\triangle VAB$.", `$\\frac{VA'}{VA} = \\frac{A'B'}{AB} = \\frac{${b}}{${a}}$, adică $\\frac{VA - ${e}}{VA} = ${frac(b, a)}$.`, `Rezultă $VA = ${VA}$ cm.`),
    verify: () => close((VA - e) / VA, b / a),
    fig: cutPyramid(),
  }
}

/** p. 133, ex. 4 */
export function cmParallelThree(rng: Rng): Made {
  const [p, n] = pick(rng, [[2, 7], [1, 3], [2, 5], [3, 5], [3, 4], [1, 4], [3, 8], [4, 7], [2, 3], [5, 8]])
  const yes = rng() < 0.5
  const s = int(rng, 1, 3)
  // VE/VB and VF/VC as [VE, VB]; in the "no" case one of the three differs
  const wrong: [number, number] = [p + 1, n + 1]
  const which = yes ? 0 : int(rng, 1, 2)
  const e: [number, number] = which === 1 ? wrong : [p, n]
  const f: [number, number] = which === 2 ? wrong : [p, n]
  const same = (x: [number, number]) => x[0] * n === p * x[1]
  return {
    text: `Pe muchiile $VA$, $VB$ și $VC$ ale piramidei triunghiulare $VABC$ se consideră punctele $D$, $E$, respectiv $F$, astfel încât $\\frac{VD}{VA} = ${frac(p, n)}$, $\\frac{VE}{EB} = ${frac(e[0], e[1] - e[0])}$ și $\\frac{CF}{FV} = \\frac{${(f[1] - f[0]) * s}}{${f[0] * s}}$. Sunt paralele planele $(DEF)$ și $(ABC)$? Justificați.`,
    solution: lines(`Calculăm $\\frac{VE}{VB} = ${frac(e[0], e[1])}$ și $\\frac{VF}{VC} = ${frac(f[0], f[1])}$; $\\frac{VD}{VA} = ${frac(p, n)}$.`, yes ? 'Cele trei rapoarte sunt egale. Din reciproca teoremei lui Thales, $DE \\parallel AB$ și $EF \\parallel BC$, deci $(DEF) \\parallel (ABC)$: **da**.' : `Raportul $${same(e) ? '\\frac{VF}{VC}' : '\\frac{VE}{VB}'}$ diferă de $\\frac{VD}{VA}$, deci ${same(e) ? '$DF$ nu este paralelă cu $AC$' : '$DE$ nu este paralelă cu $AB$'}. Planele nu sunt paralele: **nu**.`),
    verify: () => {
      const V: P3 = [1, 1, 6], A: P3 = [0, 0, 0], B: P3 = [7, 0, 0], C: P3 = [2, 5, 0]
      const D = along3(V, A, p / n), E = along3(V, B, e[0] / e[1]), F = along3(V, C, f[0] / f[1])
      const nz = cross(sub(E, D), sub(F, D))
      return close(Math.hypot(nz[0], nz[1]) / norm(nz), 0) === yes
    },
    noFig: true,
  }
}

/** p. 134, ex. 5 */
export function cmAreaRatio(rng: Rng): Made {
  let p = 1, n = 2
  do { n = int(rng, 3, 12); p = int(rng, 1, n - 1) } while (gcd(p, n) !== 1)
  return {
    text: lines(`Pe muchia $VA$ a piramidei $VABC$ se consideră punctul $D$, astfel încât $\\frac{VD}{VA} = ${frac(p, n)}$. Prin $D$ se construiește planul paralel cu $(ABC)$, care taie muchiile $VB$ și $VC$ în punctele $E$, respectiv $F$.`, 'Calculați raportul perimetrelor și raportul ariilor triunghiurilor $DEF$ și $ABC$.'),
    solution: lines(`$DE \\parallel AB$, $EF \\parallel BC$, $DF \\parallel AC$, deci $\\triangle DEF \\sim \\triangle ABC$, cu raportul de asemănare $\\frac{VD}{VA} = ${frac(p, n)}$.`, `$\\frac{P_{DEF}}{P_{ABC}} = ${frac(p, n)}$, iar $\\frac{\\mathcal{A}_{DEF}}{\\mathcal{A}_{ABC}} = ${frac(p * p, n * n)}$.`),
    verify: () => {
      const V: P3 = [1, 1, 6], base: P3[] = [[0, 0, 0], [7, 0, 0], [2, 5, 0]]
      const cut = base.map((q) => along3(V, q, p / n))
      return close(perimeter(cut) / perimeter(base), p / n) && close(triArea(cut[0], cut[1], cut[2]) / triArea(base[0], base[1], base[2]), (p * p) / (n * n))
    },
    noFig: true,
  }
}

/** p. 134, ex. 6 */
export function cmMidSection(rng: Rng): Made {
  const [p, n] = pick(rng, [[1, 2], [1, 2], [1, 3], [2, 3], [1, 4], [3, 4]])
  const a = n * int(rng, 2, 16)
  const s = (a * p) / n
  const where = p * 2 === n ? 'Prin mijlocul $M$ al muchiei $VD$' : `Prin punctul $M$ al muchiei $VD$, cu $\\frac{VM}{VD} = ${frac(p, n)}$,`
  return {
    text: `Fie piramida patrulateră regulată $VABCD$, cu $AB = ${a}$ cm. ${where} se construiește un plan $\\alpha$ paralel cu planul bazei. Calculați aria secțiunii determinate de planul $\\alpha$ în piramidă.`,
    solution: lines(`Secțiunea este un pătrat asemenea cu baza, cu raportul de asemănare $\\frac{VM}{VD} = ${frac(p, n)}$.`, `Latura lui este $${frac(p, n)} \\cdot ${a} = ${s}$ cm, deci aria este $${s * s}$ cm².`),
    verify: () => {
      const V: P3 = [a / 2, a / 2, a]
      const cut = square(a).map((q) => along3(V, q, p / n))
      return close(dist(cut[0], cut[1]) * dist(cut[1], cut[2]), s * s) && cut.every((q) => close(q[2], cut[0][2]))
    },
    noFig: true,
  }
}

/** p. 134, ex. 7 */
export function cmCylinderCut(rng: Rng): Made {
  const k = int(rng, 2, 9), g = (k + 1) * int(rng, 1, 7), R = int(rng, 2, 12)
  const AM = g / (k + 1)
  return {
    text: lines(`Un cilindru circular drept cu raza de $${R}$ cm și generatoarea $AA' = ${g}$ cm se secționează cu un plan paralel cu planul bazelor, care trece prin punctul $M \\in (AA')$. Aria laterală a cilindrului cu generatoarea $A'M$ este de $${k}$ ori mai mare decât aria laterală a cilindrului cu generatoarea $AM$.`, "a) Determinați raportul $\\frac{AM}{A'M}$.", 'b) Aflați $AM$.'),
    solution: lines(`a) Cei doi cilindri au aceeași rază: $2\\pi R \\cdot A'M = ${k} \\cdot 2\\pi R \\cdot AM$, deci $\\frac{AM}{A'M} = ${frac(1, k)}$.`, `b) $AM + A'M = ${g}$ și $A'M = ${k}AM$, deci $AM = ${AM}$ cm.`),
    verify: () => close(2 * Math.PI * R * (g - AM), k * 2 * Math.PI * R * AM),
    noFig: true,
  }
}

/** p. 134, ex. 8, with the angle CAB given so that the answers vary */
export function cmCylinderAngles(rng: Rng): Made {
  const t = int(rng, 15, 75)
  return {
    text: lines(`Un cilindru circular drept se secționează cu un plan paralel cu planul bazelor. $AA'$, $BB'$ și $CC'$ sunt generatoare, punctele $A$, $B$, $C$ sunt pe cercul unei baze, $AB$ este diametru al acestui cerc și $\\angle CAB = ${t}^\\circ$. Planul taie $AA'$, $BB'$, $CC'$ în $A''$, $B''$, $C''$. Calculați:`, "a) $\\angle(AC, B''C'')$; b) $\\angle(B'C', A''C'')$; c) $\\angle(AC, A''B'')$."),
    solution: lines("Secțiunile paralele dau $A''B'' \\parallel AB$, $B''C'' \\parallel BC \\parallel B'C'$ și $A''C'' \\parallel AC$. $AB$ este diametru, deci $\\angle ACB = 90^\\circ$.", "a) $\\angle(AC, B''C'') = \\angle(AC, BC) = 90^\\circ$.", "b) $\\angle(B'C', A''C'') = \\angle(BC, AC) = 90^\\circ$.", `c) $\\angle(AC, A''B'') = \\angle(AC, AB) = ${t}^\\circ$.`),
    verify: () => {
      // C on the circle, seen from the centre at twice the angle CAB
      const A = onRing(5, 180), B = onRing(5, 0), C = onRing(5, 2 * t), up: P3 = [0, 0, 3]
      const lift = (q: P3): P3 => [q[0], q[1], q[2] + up[2]]
      return close(angle(sub(C, A), sub(lift(C), lift(B))), 90) && close(angle(sub(C, A), sub(lift(B), lift(A))), t)
    },
    noFig: true,
  }
}

/** p. 134, ex. 9 */
export function cmConeSection(rng: Rng): Made {
  const alpha = pick(rng, [90, 120, 144, 180, 216, 240])
  const u = 360 / gcd(alpha, 360), G = u * int(rng, 1, Math.max(2, Math.floor(30 / u)))
  const R = (alpha * G) / 360
  return {
    text: lines(`Un con circular drept are $R = ${R}$ cm și $G = ${G}$ cm.`, 'a) Aflați aria bazei conului.', 'b) Aflați aria secțiunii paralele cu planul bazei care trece prin mijlocul unei generatoare.', 'c) Determinați unghiul sectorului de cerc obținut prin desfășurarea suprafeței laterale a conului.'),
    solution: lines(`a) $\\mathcal{A}_b = ${pi(R * R)}$ cm².`, `b) Secțiunea are raza $\\frac{R}{2} = ${frac(R, 2)}$ cm, deci aria $${pi(R * R, 4)}$ cm².`, `c) $\\alpha = 360^\\circ \\cdot \\frac{${R}}{${G}} = ${alpha}^\\circ$.`),
    verify: () => {
      const rim: P3 = [R, 0, 0], V: P3 = [0, 0, Math.sqrt(G * G - R * R)]
      return close(along3(V, rim, 0.5)[0] ** 2, (R * R) / 4) && close((G * alpha) / 360, R)
    },
    noFig: true,
  }
}

// ================= III.8, Consolidare =================

/** p. 134, ex. 10 */
export function cmRibbon(rng: Rng): Made {
  const r = int(rng, 4, 12), R = r + 2 * int(rng, 1, 3), bow = int(rng, 6, 15)
  const need = Math.PI * (R + r) + bow
  const low = Math.floor(need) - int(rng, 0, 2), high = Math.ceil(need) + int(rng, 0, 2)
  return {
    text: `Un ghiveci are forma unui trunchi de con circular drept cu raza mare de $${R}$ cm și raza mică de $${r}$ cm. Ioana vrea să înfășoare o panglică în jurul lui, la jumătatea generatoarelor, și mai folosește $${bow}$ cm de panglică pentru fundă. Are o panglică roșie de $${low}$ cm și una albastră de $${high}$ cm. Poate folosi oricare dintre ele? Justificați.`,
    solution: lines(`Secțiunea de la jumătatea generatoarelor este un cerc cu raza $\\frac{${R} + ${r}}{2} = ${(R + r) / 2}$ cm (linia mijlocie a trapezului axial).`, `Panglica necesară are cel puțin $2\\pi \\cdot ${(R + r) / 2} + ${bow} = ${R + r}\\pi + ${bow} \\approx ${dec(Math.round(need * 100) / 100)}$ cm.`, `Cum $${low} < ${R + r}\\pi + ${bow} < ${high}$, poate folosi doar panglica albastră.`),
    verify: () => {
      const mid = along3([R, 0, 0], [r, 0, 5], 0.5)
      return 2 * Math.PI * mid[0] + bow > low && 2 * Math.PI * mid[0] + bow < high
    },
    noFig: true,
  }
}

/** p. 134, ex. 11 c, with numbers */
export function cmCubeCut(rng: Rng): Made {
  const a = int(rng, 4, 24), h = int(rng, 1, a - 1)
  return {
    text: `Se consideră cubul $ABCDA'B'C'D'$ cu muchia de $${a}$ cm. Punctele $A''$, $B''$, $C''$ sunt pe muchiile $AA'$, $BB'$, respectiv $CC'$, astfel încât $AA'' = BB'' = CC'' = ${h}$ cm, iar planul $(A''B''C'')$ taie muchia $DD'$ în $D''$. Calculați raportul $\\frac{DD''}{D''D'}$ și aria patrulaterului $A''B''C''D''$.`,
    solution: lines("$ABB''A''$ și $BCC''B''$ sunt dreptunghiuri, deci $A''B'' \\parallel AB$ și $B''C'' \\parallel BC$; de aici $(A''B''C'') \\parallel (ABC)$.", `Rezultă $DD'' = AA'' = ${h}$ cm și $\\frac{DD''}{D''D'} = \\frac{AA''}{A''A'} = ${frac(h, a - h)}$.`, `Secțiunea este un pătrat congruent cu baza: aria este $${a * a}$ cm².`),
    verify: () => {
      const A: P3 = [0, 0, h], B: P3 = [a, 0, h], C: P3 = [a, a, h]
      const n = cross(sub(B, A), sub(C, A))
      // the point of DD' in the plane
      const z = dot(n, sub(A, [0, a, 0])) / n[2]
      return close(z / (a - z), h / (a - h))
    },
    noFig: true,
  }
}

/** p. 134, ex. 12 */
export function cmFrustumDevelopment(rng: Rng): Made {
  const alpha = pick(rng, [90, 120, 144, 180, 216, 240])
  const u = 360 / gcd(alpha, 360), G = u * int(rng, 1, Math.max(2, Math.floor(36 / u)))
  const R = (alpha * G) / 360
  return {
    text: `Trunchiul de con din figură provine din secționarea conului circular drept de vârf $V$, având diametrul bazei $AB$, cu un plan paralel cu planul bazei, care trece prin mijlocul $A'$ al generatoarei $VA$. Unghiul desfășurării conului are măsura de $${alpha}^\\circ$, iar $VA = ${G}$ cm. Calculați razele bazelor și generatoarea trunchiului de con.`,
    solution: lines(`$R = \\frac{\\alpha \\cdot VA}{360} = \\frac{${alpha} \\cdot ${G}}{360} = ${R}$ cm.`, `Conul mic este asemenea cu cel mare, cu raportul $\\frac{VA'}{VA} = \\frac{1}{2}$, deci $r = ${frac(R, 2)}$ cm.`, `Generatoarea trunchiului este $AA' = ${frac(G, 2)}$ cm.`),
    verify: () => {
      const A: P3 = [R, 0, 0], V: P3 = [0, 0, Math.sqrt(G * G - R * R)], M = along3(V, A, 0.5)
      return close((2 * Math.PI * G * alpha) / 360, 2 * Math.PI * R) && close(M[0], R / 2) && close(dist(A, M), G / 2)
    },
    fig: frustumDevelopment(),
  }
}

/** p. 135, ex. 13 */
export function cmHalfDisc(rng: Rng): Made {
  const [n, words] = pick(rng, [[2, 'jumătate'], [3, 'o treime'], [4, 'un sfert'], [5, 'o cincime']] as [number, string][])
  const R = int(rng, 2, 20), G = n * R
  return {
    text: `Un trunchi de con circular drept provine dintr-un con circular drept cu raza bazei de $${R}$ cm, a cărui desfășurare laterală este ${words} dintr-un disc. Planul bazei mici a trunchiului trece prin mijlocul unei generatoare a conului. Calculați raza mică și generatoarea trunchiului de con.`,
    solution: lines(`Unghiul sectorului este $\\frac{360^\\circ}{${n}} = ${360 / n}^\\circ$, deci $\\frac{R}{G} = ${frac(1, n)}$ și $G = ${G}$ cm.`, `Secțiunea la jumătatea generatoarei are $r = \\frac{R}{2} = ${frac(R, 2)}$ cm, iar generatoarea trunchiului este $\\frac{G}{2} = ${frac(G, 2)}$ cm.`),
    verify: () => {
      const A: P3 = [R, 0, 0], V: P3 = [0, 0, Math.sqrt(G * G - R * R)], M = along3(V, A, 0.5)
      return close((2 * Math.PI * G) / n, 2 * Math.PI * R) && close(M[0], R / 2) && close(dist(A, M), G / 2)
    },
    noFig: true,
  }
}

/** p. 135, ex. 14 */
export function cmAnnulus(rng: Rng): Made {
  const n = int(rng, 2, 7), k = n * n - 1
  const G = n * int(rng, 2, 9), g = G / n
  return {
    text: lines(`Secționăm un con circular drept cu un plan paralel cu planul bazei și desfășurăm conul mic și trunchiul obținut. Aria suprafeței laterale a trunchiului de con este de $${k}$ ori mai mare decât aria suprafeței laterale a conului mic, iar generatoarea conului inițial este de $${G}$ cm. Aflați:`, 'a) generatoarea trunchiului de con;', 'b) raportul dintre aria bazei mici și aria bazei mari a trunchiului.'),
    solution: lines(`a) Aria laterală a conului mare este $1 + ${k} = ${n * n}$ arii laterale ale conului mic. Cele două conuri sunt asemenea, deci $\\left(\\frac{G}{g}\\right)^2 = ${n * n}$, $\\frac{G}{g} = ${n}$ și $g = ${g}$ cm.`, `Generatoarea trunchiului este $${G} - ${g} = ${G - g}$ cm.`, `b) Raportul ariilor bazelor este $\\left(\\frac{g}{G}\\right)^2 = ${frac(1, n * n)}$.`),
    verify: () => {
      const R = G / 2, r = R * (g / G)
      return close(Math.PI * R * G - Math.PI * r * g, k * Math.PI * r * g) && close((r * r) / (R * R), 1 / (n * n))
    },
    noFig: true,
  }
}

/** p. 135, ex. 15 */
export function cmEdgeSums(rng: Rng): Made {
  let a = 3, H = 8, k = 2
  do { a = int(rng, 2, 9); H = int(rng, 4, 20); k = pick(rng, [2, 2, 3]) } while (2 * a * (k - 1) >= H)
  const num = 2 * a * (k - 1) + k * H
  return {
    text: `Fie prisma triunghiulară regulată $ABCA'B'C'$, cu $AB = ${a}$ cm și $AA' = ${H}$ cm. Secționăm prisma cu un plan paralel cu planul bazelor, care intersectează muchiile $AA'$, $BB'$ și $CC'$ în punctele $M$, $N$ și $P$. Dacă suma muchiilor prismei $MNPA'B'C'$ este de ${k === 2 ? 'două' : 'trei'} ori mai mică decât suma muchiilor prismei $ABCMNP$, aflați $AM$.`,
    solution: lines(`Fie $AM = x < ${H}$. Suma muchiilor prismei $ABCMNP$ este $6 \\cdot ${a} + 3x$, iar a prismei $MNPA'B'C'$ este $6 \\cdot ${a} + 3(${H} - x)$.`, `$${6 * a} + 3x = ${k} \\cdot (${6 * a + 3 * H} - 3x)$, deci $x = ${frac(num, k + 1)}$ cm.`),
    verify: () => {
      const x = num / (k + 1)
      const sum = (lo: number, hi: number) => perimeter(triangle(a, lo)) * 2 + 3 * (hi - lo)
      return x > 0 && x < H && close(sum(0, x), k * sum(x, H))
    },
    noFig: true,
  }
}

/** p. 135, ex. 16 */
export function cmTriangularFrustum(rng: Rng): Made {
  const m = int(rng, 2, 5), rad = rng() < 0.5
  const v = (m + 1) % 2 === 0 ? int(rng, 1, 6) : 2 * int(rng, 1, 4)
  // A'B' = v or v√3, and AB = (m + 1) times that
  const s2 = (m + 1) ** 2 * v * v * (rad ? 3 : 1)
  const side = surd((m + 1) * v, 1, rad ? 3 : 1), small = surd(v, 1, rad ? 3 : 1)
  return {
    text: `Trunchiul de piramidă triunghiulară regulată $ABCA'B'C'$ provine din piramida $VABC$. Dacă $\\mathcal{A}_{ABC} = ${surd(s2, 4, 3)}$ cm² și $AA' = ${m}VA'$, calculați perimetrul triunghiului $A'B'C'$.`,
    solution: lines(`$\\frac{AB^2\\sqrt{3}}{4} = ${surd(s2, 4, 3)}$, deci $AB = ${side}$ cm.`, `$\\frac{VA'}{VA} = \\frac{VA'}{VA' + ${m}VA'} = ${frac(1, m + 1)}$, deci $A'B' = ${small}$ cm.`, `$P_{A'B'C'} = ${surd(3 * v, 1, rad ? 3 : 1)}$ cm.`),
    verify: () => {
      const a = (m + 1) * v * (rad ? Math.sqrt(3) : 1), base = triangle(a), V: P3 = [a / 2, a / (2 * Math.sqrt(3)), a]
      const cut = base.map((q) => along3(V, q, 1 / (m + 1)))
      return close(triArea(base[0], base[1], base[2]), (s2 * Math.sqrt(3)) / 4) && close(dist(base[0], cut[0]), m * dist(V, cut[0])) && close(perimeter(cut), 3 * v * (rad ? Math.sqrt(3) : 1))
    },
    noFig: true,
  }
}

/** p. 135, ex. 17 */
export function cmFrustumMiddle(rng: Rng): Made {
  const a = int(rng, 2, 20), b = a + 2 * int(rng, 1, 12)
  const c = (a + b) / 2
  return {
    text: `Un trunchi de piramidă patrulateră regulată are aria bazei mici de $${a * a}$ cm² și aria bazei mari de $${b * b}$ cm². Se secționează trunchiul cu un plan paralel cu bazele, care trece prin mijlocul unei muchii laterale. Calculați aria secțiunii.`,
    solution: lines(`Laturile bazelor sunt $\\sqrt{${a * a}} = ${a}$ cm și $\\sqrt{${b * b}} = ${b}$ cm.`, `Latura secțiunii este linia mijlocie a trapezului unei fețe laterale: $\\frac{${a} + ${b}}{2} = ${c}$ cm.`, `Aria secțiunii este $${c * c}$ cm².`),
    verify: () => {
      const lo = square(b), hi = square(a, 7).map((q): P3 => [q[0] + (b - a) / 2, q[1] + (b - a) / 2, q[2]])
      const mid = lo.map((q, i) => along3(q, hi[i], 0.5))
      return close(dist(mid[0], mid[1]) ** 2, c * c)
    },
    noFig: true,
  }
}

/** p. 135, ex. 18 */
export function cmSectionThroughCentre(rng: Rng): Made {
  let half = 8, vm = 6, VA = 10
  do { [half, vm, VA] = rightTriangle(rng, 100, 5) } while (3 * VA * VA <= 4.2 * half * half)
  return {
    text: lines(`O piramidă triunghiulară regulată $VABC$, cu baza $ABC$ de centru $O$, are $AB = ${2 * half}$ cm și $VA = ${VA}$ cm. Fie $M$ mijlocul muchiei $BC$.`, 'a) Calculați $VM$.', 'b) Aflați aria secțiunii determinate în piramidă de planul paralel cu $(VBC)$ care conține punctul $O$.'),
    solution: lines(`a) $VM = \\sqrt{VB^2 - BM^2} = \\sqrt{${VA}^2 - ${half}^2} = ${vm}$ cm.`, `b) $\\mathcal{A}_{VBC} = \\frac{${2 * half} \\cdot ${vm}}{2} = ${half * vm}$ cm². Secțiunea este un triunghi asemenea cu $VBC$, cu raportul $\\frac{AO}{AM} = \\frac{2}{3}$.`, `Aria secțiunii este $\\frac{4}{9} \\cdot ${half * vm} = ${frac(4 * half * vm, 9)}$ cm².`),
    verify: () => {
      const [A, B, C] = [triangle(2 * half)[2], triangle(2 * half)[0], triangle(2 * half)[1]]
      const O: P3 = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, 0]
      const V: P3 = [O[0], O[1], Math.sqrt(VA * VA - dist(O, A) ** 2)]
      const n = cross(sub(B, V), sub(C, V))
      // where the edges from A meet the plane through O parallel to (VBC)
      const cut = [B, C, V].map((q) => along3(A, q, dot(n, sub(O, A)) / dot(n, sub(q, A))))
      return close(dist(V, along3(B, C, 0.5)), vm) && close(triArea(cut[0], cut[1], cut[2]), (4 * half * vm) / 9)
    },
    noFig: true,
  }
}

/** p. 135, ex. 19 */
export function cmFrustumEdges(rng: Rng): Made {
  const [p, q] = pick(rng, [[2, 3], [1, 2], [1, 3], [3, 4], [2, 5], [3, 5]])
  const u = int(rng, 1, 4)
  // the small side is 2t, so that the circumradius is t√2
  const t = p * u, a = 2 * t, b = (a * q) / p
  const VA = q * (Math.floor((b * 0.75) / q) + int(rng, 1, 5))
  const e = (VA * (q - p)) / q
  return {
    text: `Trunchiul de piramidă patrulateră regulată $ABCDA'B'C'D'$ provine din piramida $VABCD$. Raza cercului circumscris bazei mici este de $${surd(t, 1, 2)}$ cm, $VA = ${VA}$ cm, iar raportul dintre aria bazei mici și aria bazei mari este $${frac(p * p, q * q)}$. Calculați suma lungimilor muchiilor trunchiului de piramidă.`,
    solution: lines(`Baza mică este un pătrat cu $A'B' = R\\sqrt{2} = ${a}$ cm. Raportul laturilor este $${frac(p, q)}$, deci $AB = ${b}$ cm.`, `$\\frac{VA'}{VA} = ${frac(p, q)}$, deci $VA' = ${VA - e}$ cm și $AA' = ${e}$ cm.`, `Suma muchiilor: $4 \\cdot ${a} + 4 \\cdot ${b} + 4 \\cdot ${e} = ${4 * (a + b + e)}$ cm.`),
    verify: () => {
      const base = square(b), V: P3 = [b / 2, b / 2, Math.sqrt(VA * VA - (b * b) / 2)]
      const cut = base.map((c) => along3(V, c, p / q))
      return close(dist(cut[0], cut[2]) / 2, t * Math.SQRT2) && close(perimeter(base) + perimeter(cut) + base.reduce((s, c, i) => s + dist(c, cut[i]), 0), 4 * (a + b + e))
    },
    noFig: true,
  }
}

/** p. 135, ex. 20 */
export function cmFrustumRectangle(rng: Rng): Made {
  const a = int(rng, 2, 20)
  // BC, then the angle AMB in the right triangle ABM with BM = BC/2
  const [bc, bm, amb, value] = pick(rng, [
    [`${2 * a}`, `${a}`, 45, a],
    [surd(2 * a, 1, 3), surd(a, 1, 3), 30, a * Math.sqrt(3)],
    [surd(2 * a, 3, 3), surd(a, 3, 3), 60, a / Math.sqrt(3)],
  ] as [string, string, number, number][])
  const between = Math.min(180 - 2 * amb, 2 * amb)
  return {
    text: lines(`Trunchiul de piramidă $ABCDA'B'C'D'$ provine din piramida $VABCD$, a cărei bază este dreptunghiul $ABCD$, cu $AB = ${a}$ cm și $BC = ${bc}$ cm. Fie $M$ mijlocul muchiei $BC$ și $\\{M'\\} = VM \\cap B'C'$.`, "a) Arătați că $A'C' \\parallel AC$.", "b) Calculați $\\angle(AM, D'M')$."),
    solution: lines("a) Planele bazelor sunt paralele și $(VAC)$ le taie după $AC$ și $A'C'$, deci $A'C' \\parallel AC$.", "b) La fel, $(VDM)$ taie bazele după $DM$ și $D'M'$, deci $D'M' \\parallel DM$ și $\\angle(AM, D'M') = \\angle(AM, DM)$.", `$BM = ${bm}$ cm și $AB = ${a}$ cm, deci în $\\triangle ABM$ dreptunghic $\\angle AMB = ${amb}^\\circ$; la fel $\\angle DMC = ${amb}^\\circ$.`, `$\\angle AMD = 180^\\circ - 2 \\cdot ${amb}^\\circ = ${180 - 2 * amb}^\\circ$, deci $\\angle(AM, D'M') = ${between}^\\circ$.`),
    verify: () => {
      const A: P3 = [0, 0, 0], D: P3 = [0, 2 * value, 0], M: P3 = [a, value, 0], V: P3 = [1, 2, 9]
      const [D1, M1] = [D, M].map((q) => along3(V, q, 0.4))
      return close(angle(sub(M, A), sub(M1, D1)), between)
    },
    noFig: true,
  }
}

/** p. 135, ex. 21 */
export function cmFaceCentres(rng: Rng): Made {
  const a = 2 * int(rng, 2, 15), h = int(rng, 3, 30)
  return {
    text: lines(`Se consideră prisma patrulateră regulată $ABCDA'B'C'D'$, cu $AB = ${a}$ cm și $AA' = ${h}$ cm, în care $O_1$, $O_2$, $O_3$ și $O_4$ sunt centrele fețelor laterale $AA'B'B$, $BB'C'C$, $CC'D'D$, respectiv $DD'A'A$.`, 'a) Arătați că $O_1O_2 \\parallel AC$.', 'b) Arătați că $(O_1O_2O_3) \\parallel (ABC)$.', 'c) Calculați aria patrulaterului $O_1O_2O_3O_4$ și raportul dintre aceasta și aria lui $ABCD$.'),
    solution: lines("a) $O_1$ și $O_2$ sunt mijloacele lui $AB'$ și $CB'$, deci $O_1O_2$ este linie mijlocie în $\\triangle AB'C$: $O_1O_2 \\parallel AC$.", 'b) La fel, $O_2O_3 \\parallel BD$. Două drepte concurente din $(O_1O_2O_3)$ sunt paralele cu $(ABC)$, deci planele sunt paralele.', `c) $O_1O_2 = \\frac{AC}{2} = ${surd(a / 2, 1, 2)}$ cm și $O_1O_2O_3O_4$ este pătrat ($AC \\perp BD$), cu aria $${(a * a) / 2}$ cm². Raportul este $\\frac{1}{2}$.`),
    verify: () => {
      const O = square(a, h / 2).map((q, i, s): P3 => along3(q, s[(i + 1) % 4], 0.5))
      return close(dist(O[0], O[1]), (a / 2) * Math.SQRT2) && close(dist(O[0], O[1]) * dist(O[1], O[2]), (a * a) / 2) && norm(cross(sub(O[1], O[0]), [a, a, 0])) === 0
    },
    noFig: true,
  }
}

// ================= III.8, Aprofundare =================

const FACES: [number, number, number][] = [[9, 12, 15], [12, 9, 15], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 36, 39], [7, 24, 25], [24, 18, 30], [20, 21, 29]]

/** pp. 135–136, ex. 22 */
export function cmDiagonalThirds(rng: Rng): Made {
  const [x, y, z] = pick(rng, FACES), k = int(rng, 1, 3)
  const f = (y * k) % 3 === 0 ? 1 : 3
  const a = x * k * f, h = y * k * f, d = z * k * f
  const side = h / 3
  return {
    text: lines(`Fie prisma patrulateră regulată $ABCDA'B'C'D'$, în care $AB = ${a}$ cm și $BB' = ${h}$ cm. Pe segmentul $BC'$ se consideră punctele $M$ și $N$, astfel încât $BM = MN = NC'$. Planele $\\alpha$ și $\\beta$ sunt paralele cu bazele prismei, iar $M \\in \\alpha$ și $N \\in \\beta$. Calculați:`, "a) lungimea segmentului $BC'$;", 'b) suma ariilor fețelor laterale ale paralelipipedului dreptunghic cu bazele formate de intersecțiile prismei cu planele $\\alpha$ și $\\beta$.'),
    solution: lines(`a) $BC' = \\sqrt{${a}^2 + ${h}^2} = ${d}$ cm.`, `b) Proiecțiile pe $BB'$ păstrează rapoartele (Thales), deci distanța dintre $\\alpha$ și $\\beta$ este $\\frac{${h}}{3} = ${side}$ cm.`, `Aria laterală: $4 \\cdot ${a} \\cdot ${side} = ${4 * a * side}$ cm².`),
    verify: () => {
      const B: P3 = [a, 0, 0], C1: P3 = [a, a, h]
      const M = along3(B, C1, 1 / 3), N = along3(B, C1, 2 / 3)
      return close(dist(B, C1), d) && close(4 * a * (N[2] - M[2]), 4 * a * side)
    },
    noFig: true,
  }
}

/** p. 136, ex. 23 */
export function cmFrustumRatio(rng: Rng): Made {
  const k = pick(rng, [2, 2, 3, 4, 5, 9]), alpha = pick(rng, [90, 120, 180, 240])
  const u = 360 / gcd(alpha, 360), G = u * int(rng, 1, Math.max(3, Math.floor(30 / u)))
  const R = (alpha * G) / 360
  const [c, m] = rootParts(k)
  // r = R/√k and g = G − G/√k, with √k = c√m
  const r = surd(R, c * m, m), cut = surd(G, c * m, m)
  const g = m === 1 ? frac(G * (c - 1), c) : `${G} - ${cut}`
  return {
    text: `Raportul dintre aria bazei mari și aria bazei mici a unui trunchi de con circular drept este egal cu $${k}$, generatoarea conului circular drept din care provine trunchiul este de $${G}$ cm, iar unghiul desfășurării laterale a acestui con este de $${alpha}^\\circ$. Aflați razele bazelor și generatoarea trunchiului de con.`,
    solution: lines(`$R = \\frac{G \\cdot ${alpha}}{360} = ${R}$ cm.`, `Din $\\frac{\\pi R^2}{\\pi r^2} = ${k}$ rezultă $\\frac{R}{r} = ${root(k)}$, deci $r = ${r}$ cm.`, `Conul mic are generatoarea $\\frac{G}{${root(k)}} = ${cut}$ cm, deci generatoarea trunchiului este $${g}$ cm.`),
    verify: () => {
      const small = R / Math.sqrt(k)
      const A: P3 = [R, 0, 0], V: P3 = [0, 0, Math.sqrt(G * G - R * R)], M = along3(V, A, small / R)
      return close((R * R) / M[0] ** 2, k) && close((2 * Math.PI * G * alpha) / 360, 2 * Math.PI * R) && close(dist(A, M), G - G / Math.sqrt(k))
    },
    noFig: true,
  }
}

/** p. 136, ex. 24 b, with numbers */
export function cmCoplanar(rng: Rng): Made {
  const x = int(rng, 2, 20), z = int(rng, 2, 20), y = int(rng, 1, x + z - 1)
  const H = Math.max(x, y, z, x + z - y) + int(rng, 1, 5)
  const DQ = x + z - y
  return {
    text: `Fie paralelipipedul dreptunghic $ABCDA'B'C'D'$, cu $AA' = ${H}$ cm, și punctele coplanare $M$, $N$, $P$, $Q$ pe muchiile $AA'$, $BB'$, $CC'$, respectiv $DD'$. Dacă $AM = ${x}$ cm, $BN = ${y}$ cm și $CP = ${z}$ cm, calculați $DQ$.`,
    solution: lines('Fețele opuse sunt paralele, deci planul le taie după drepte paralele: $MNPQ$ este paralelogram, cu diagonalele $MP$ și $NQ$ având același mijloc $L$.', 'Fie $O$ centrul bazei. $OL$ este linie mijlocie în trapezele $ACPM$ și $BDQN$: $AM + CP = 2 \\cdot OL = BN + DQ$.', `$DQ = ${x} + ${z} - ${y} = ${DQ}$ cm.`),
    verify: () => {
      const M: P3 = [0, 0, x], N: P3 = [6, 0, y], P: P3 = [6, 4, z]
      const n = cross(sub(N, M), sub(P, M))
      return close(dot(n, sub(M, [0, 4, 0])) / n[2], DQ) && DQ <= H
    },
    noFig: true,
  }
}

/** p. 136, ex. 25, with numbers */
export function cmCentreDistance(rng: Rng): Made {
  let a = 4, h = 3, p = 1, q = 2, n = 17, c = 1, m = 17
  // only the cases with a small number under the root
  do {
    a = 2 * int(rng, 2, 12)
    h = int(rng, 3, 24)
    ;[p, q] = pick(rng, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]])
    n = (p * p * a * a) / 2 + (q - p) ** 2 * h * h
    ;[c, m] = rootParts(n)
  } while (m > 41)
  const OM = surd(c, q, m)
  return {
    text: `Piramida patrulateră regulată $VABCD$, cu $AB = ${a}$ cm și înălțimea $VO = ${h}$ cm, se secționează cu un plan paralel cu planul bazei, care intersectează muchiile $VA$, $VB$, $VC$ și $VD$ în punctele $M$, $N$, $P$ și $Q$, astfel încât $\\frac{VM}{VA} = ${frac(p, q)}$. Calculați $OM$ și arătați că $OM = ON = OP = OQ$.`,
    solution: lines(`Fie $O'$ centrul secțiunii: $O'M = ${frac(p, q)} \\cdot OA = ${frac(p, q)} \\cdot ${surd(a / 2, 1, 2)} = ${surd((p * a) / 2, q, 2)}$ cm, iar $OO' = VO - VO' = ${frac((q - p) * h, q)}$ cm.`, `$OM = \\sqrt{OO'^2 + O'M^2} = ${OM}$ cm.`, "$MNPQ$ este pătrat cu centrul $O'$, deci $O'M = O'N = O'P = O'Q$. Triunghiurile dreptunghice $OO'M$, $OO'N$, $OO'P$, $OO'Q$ sunt congruente, deci $OM = ON = OP = OQ$."),
    verify: () => {
      const V: P3 = [a / 2, a / 2, h], O: P3 = [a / 2, a / 2, 0]
      return square(a).every((s) => close(dist(O, along3(V, s, p / q)), (c * Math.sqrt(m)) / q))
    },
    noFig: true,
  }
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm16-round', label: '', topic: 'Geometrie', joins: 'viii-round',
    forms: {
      1: [cmConeAngle, cmConeRatio, cmUnrolledRadius, cmSameAreaCylinders, cmSameAreaCones, cmSectorFromDisc],
      2: [cmLargestRadius, cmCutCylinder, cmTwoSheets, cmDiagonalUnrolled, cmIceCream, cmFourAngles, cmSectorArea],
      3: [cmInscribedSheet, cmStair, cmShortPath, cmShortPathBack],
    },
  },
  {
    id: 'viii-cm-parallel-sections', label: 'Secțiuni paralele cu baza. Trunchiuri', topic: 'Geometrie',
    forms: {
      1: [cmPrismCut, cmSquarePrismCut, cmPyramidEdge, cmParallelThree, cmAreaRatio, cmMidSection, cmCylinderCut, cmCylinderAngles, cmConeSection],
      2: [cmRibbon, cmCubeCut, cmFrustumDevelopment, cmHalfDisc, cmAnnulus, cmEdgeSums, cmTriangularFrustum, cmFrustumMiddle, cmSectionThroughCentre, cmFrustumEdges, cmFrustumRectangle, cmFaceCentres],
      3: [cmDiagonalThirds, cmFrustumRatio, cmCoplanar, cmCentreDistance],
    },
  },
]
