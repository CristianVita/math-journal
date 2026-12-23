// Contest geometry for grade VIII, after "Clubul matematicienilor", part I, lesson III.19 "Probleme pentru performanță
// școlară și olimpiade" (pp. 193–196). Only problems 20, 32 and 40 come with a figure in the book, so only they have one.
// Every check rebuilds the configuration in coordinates.
import { PRISM3 } from '../models/data/shapes'
import type { Fig, Pt } from '../models/figure'
import type { Form } from './alg8'
import { solidSketch, spaceSketch } from './figures'
import type { Made } from './generators'
import { frac, int, pick, rightTriangle, root, rootParts, surd, type Rng } from './tex'

const lines = (...l: string[]) => l.join('\n\n')
const show = (tex: string) => `$$${tex}$$`
const close = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))
const dec = (x: number) => String(Math.round(x * 1000) / 1000).replace('.', '{,}')
const sqrtFrac = (p: number, q: number) => {
  const [k, m] = rootParts(p * q)
  return surd(k, q, m)
}
const S2 = Math.SQRT2
const S3 = Math.sqrt(3)
const S6 = Math.sqrt(6)

// ---------- coordinates, for the checks ----------
type P = [number, number, number]
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const times = (a: P, k: number): P => [a[0] * k, a[1] * k, a[2] * k]
const mid = (a: P, b: P): P => times(add(a, b), 0.5)
const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: P, b: P): P => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = (a: P) => Math.sqrt(dot(a, a))
const dist = (a: P, b: P) => len(sub(a, b))
const normal = (a: P, b: P, c: P) => cross(sub(b, a), sub(c, a))
const area = (a: P, b: P, c: P) => len(normal(a, b, c)) / 2
const toLine = (p: P, a: P, b: P) => len(cross(sub(p, a), sub(b, a))) / dist(a, b)
const toPlane = (p: P, a: P, b: P, c: P) => Math.abs(dot(sub(p, a), normal(a, b, c))) / len(normal(a, b, c))
const cosVec = (u: P, v: P) => Math.abs(dot(u, v)) / (len(u) * len(v))
const cosPP = (a1: P, b1: P, c1: P, a2: P, b2: P, c2: P) => cosVec(normal(a1, b1, c1), normal(a2, b2, c2))
const cosDeg = (d: number) => Math.cos((d * Math.PI) / 180)
/** An equilateral triangle of side s in the base plane. */
const triangle = (s: number): [P, P, P] => [[0, 0, 0], [s, 0, 0], [s / 2, (s * S3) / 2, 0]]
/** The point of the circle of radius r at `deg` degrees, at height z. */
const onCircle = (r: number, deg: number, z = 0): P => [r * cosDeg(deg), r * Math.sin((deg * Math.PI) / 180), z]

const TG: Record<number, string> = { 30: '\\frac{\\sqrt{3}}{3}', 45: '1', 60: '\\sqrt{3}' }

// =============== p. 193 ===============

/** 2: a circle, an isosceles inscribed triangle and V above the centre; both positions of the centre. */
function circleTwoCases(rng: Rng): Made {
  const R = 2 * int(rng, 1, 25)
  const s1 = frac(9 * R * R, 8)
  const s2 = surd(R * R, 16, 51)
  return {
    text: `Într-un plan $\\alpha$ se află un cerc de centru $O$ și rază $OA = ${R}$ cm. Pe cerc se iau punctele $B$ și $C$ astfel încât $AB = AC$ și $BC = ${surd(R, 1, 3)}$ cm. Segmentul $OV$ este perpendicular pe planul $\\alpha$ și $AV = BV = CV = ${2 * R}$ cm. Se notează cu $D$ proiecția lui $A$ pe $VB$. Aflați aria triunghiului $ACD$ (centrul $O$ poate fi în interiorul sau în exteriorul triunghiului $ABC$).`,
    solution: lines(
      `$BC = R\\sqrt{3}$, deci $m(\\angle BOC) = 120^\\circ$. $A$ este pe mediatoarea lui $BC$, deci avem două situații.`,
      `**$O$ în interiorul triunghiului:** $ABC$ este echilateral, cu latura $${surd(R, 1, 3)}$ cm. Din triunghiul isoscel $VAB$ obținem $AD = ${surd(R, 4, 39)}$ cm, iar prin simetrie $CD = AD$. Înălțimea din $D$ în triunghiul $ACD$ este $\\sqrt{AD^2 - \\left(\\frac{AC}{2}\\right)^2} = ${surd(3 * R, 4, 3)}$ cm, deci`,
      show(`\\mathcal{A}_{ACD} = ${s1}\\text{ cm}^2`),
      `**$O$ în exteriorul triunghiului:** $AB = AC = ${R}$ cm. Din triunghiul $VAB$: $AD = ${surd(R, 4, 15)}$ cm și $BD = ${frac(R, 4)}$ cm, deci $BD = \\frac{BV}{8}$.`,
      `Proiecția $D'$ a lui $D$ pe $\\alpha$ este pe $OB$, cu $OD' = \\frac{7}{8} \\cdot OB = ${frac(7 * R, 8)}$ cm și $DD' = \\frac{VO}{8} = ${surd(R, 8, 3)}$ cm. Cum $m(\\angle BOC) = 120^\\circ$, rezultă $CD' = ${frac(13 * R, 8)}$ cm și $CD = ${surd(R, 4, 43)}$ cm.`,
      `În triunghiul $ACD$, teorema cosinusului dă $\\cos A = -\\frac{3}{2\\sqrt{15}}$, deci $\\sin A = \\sqrt{\\frac{17}{20}}$ și $\\mathcal{A}_{ACD} = \\frac{AC \\cdot AD \\cdot \\sin A}{2}$:`,
      show(`\\mathcal{A}_{ACD} = ${s2}\\text{ cm}^2`),
    ),
    noFig: true,
    verify: () => {
      const V: P = [0, 0, R * S3]
      const B = onCircle(R, 60), C = onCircle(R, -60)
      const at = (A: P) => {
        const u = sub(V, B)
        const D = add(B, times(u, dot(sub(A, B), u) / dot(u, u)))
        return area(A, C, D)
      }
      return close(dist(V, B), 2 * R) && close(dist(B, C), R * S3) && close(at(onCircle(R, 180)), (9 * R * R) / 8) && close(at(onCircle(R, 0)), (R * R * Math.sqrt(51)) / 16)
    },
  }
}

/** 4 b: parallel segments from two opposite vertices of a parallelogram; the line common to two planes. */
function parallelogramPlanes(rng: Rng): Made {
  const n = int(rng, 2, 6), a = int(rng, 4, 60)
  return {
    text: `Fie paralelogramul $ABCD$, cu $AB = ${a}$ cm. De aceeași parte a planului $(ABC)$ se construiesc segmentele paralele $AM$ și $CN$, astfel încât $CN = ${n} \\cdot AM$. a) Arătați că planele $(NAB)$ și $(CDM)$ nu sunt paralele. b) Dacă $(ABN) \\cap (CDM) = d$, $BN \\cap d = \\{P\\}$ și $MD \\cap d = \\{Q\\}$, calculați $PQ$.`,
    solution: lines(
      `a) Dacă $(NAB) \\parallel (CDM)$, secțiunile făcute de aceste plane în planul $(AMNC)$ ar fi paralele: $AN \\parallel MC$. Atunci $AMCN$ ar fi paralelogram și $AM = CN$, fals.`,
      `b) $AB \\parallel CD$, iar planele $(ABN)$ și $(CDM)$ conțin câte una dintre aceste drepte, deci $d \\parallel AB \\parallel CD$.`,
      `$AD \\parallel BC$ și $AM \\parallel CN$, deci $(ADM) \\parallel (BCN)$. Segmentele $AB$ și $PQ$ sunt paralele și au capetele în aceste două plane ($A, Q \\in (ADM)$, iar $B, P \\in (BCN)$), deci sunt congruente:`,
      show(`PQ = AB = ${a}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const b: P = [a, 0, 0], e: P = [3, 7, 0], u: P = [1, 2, 5], O: P = [0, 0, 0]
      const C = add(b, e), N = add(C, times(u, n))
      // the point of the line XY that lies in the plane through p, q, r
      const hit = (X: P, Y: P, p: P, q: P, r: P) => {
        const m = normal(p, q, r), dir = sub(Y, X)
        return add(X, times(dir, dot(sub(p, X), m) / dot(dir, m)))
      }
      const Pp = hit(b, N, e, C, u), Q = hit(u, e, O, b, N)
      return close(dist(Pp, Q), a) && len(cross(sub(Pp, Q), b)) < 1e-7
    },
  }
}

/** 5: four perpendiculars on a square, with coplanar ends. */
function coplanarEnds(rng: Rng): Made {
  const s = int(rng, 2, 12)
  const b = int(rng, 3, 20), d = int(rng, 2, 20)
  const c = int(rng, 1, b + d - 1)
  const x = b + d - c
  return {
    text: `Pe planul pătratului $ABCD$, cu $AB = ${s}$ cm, de aceeași parte a planului, se ridică perpendicularele $BB' = ${b}$ cm, $CC' = ${c}$ cm și $DD' = ${d}$ cm. Determinați lungimea segmentului $AA'$, unde $A'$ este pe perpendiculara în $A$ pe planul pătratului, astfel încât $A'$, $B'$, $C'$, $D'$ să fie coplanare.`,
    solution: lines(
      `Fie $O$ centrul pătratului și $M$ punctul comun dreptelor $A'C'$ și $B'D'$ (punctele fiind coplanare). $OM$ este linie mijlocie în trapezele $ACC'A'$ și $BDD'B'$:`,
      show(`OM = \\frac{AA' + CC'}{2} = \\frac{BB' + DD'}{2}`),
      show(`AA' = ${b} + ${d} - ${c} = ${x}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => toPlane([0, 0, x], [s, 0, b], [s, s, c], [0, s, d]) < 1e-9 && x > 0,
  }
}

/** 8: perpendiculars in the vertices of an equilateral triangle inscribed in a circle; the common line of the planes. */
function tangentLine(rng: Rng): Made {
  const r = 4 * int(rng, 1, 10)
  const a = int(rng, 1, 9)
  const k = pick(rng, [2, 4, 4, 7])
  const d = (r * (k + 2)) / (2 * (k - 1))
  const position = d > r ? 'exterioară cercului' : d < r ? 'secantă cercului' : 'tangentă la cerc'
  return {
    text: `Punctele $A$, $B$, $C$ sunt pe un cerc de centru $O$ și rază $${r}$ cm, astfel încât triunghiul $ABC$ este echilateral. Pe planul cercului se ridică, de aceeași parte, perpendicularele $AM = ${k * a}$ cm, $BN = CP = ${a}$ cm. Aflați distanța de la $O$ la dreapta de intersecție a planelor $(ABC)$ și $(MNP)$ și precizați poziția acestei drepte față de cerc.`,
    solution: lines(
      `$BCPN$ este dreptunghi, deci $NP \\parallel BC$ și dreapta $d = (ABC) \\cap (MNP)$ este paralelă cu $BC$. Fie $AE$ diametrul cercului prin $A$, $S$ mijlocul lui $BC$ și $R$ mijlocul lui $NP$.`,
      `Atunci $AE \\perp BC$, deci $AE \\perp d$, iar $d$ trece prin punctul $T$ în care $MR$ taie $AE$. Cum $RS = ${a}$, $RS \\parallel MA$ și $AS = \\frac{3 \\cdot ${r}}{2} = ${(3 * r) / 2}$ cm, din asemănare:`,
      show(`\\frac{TS}{TA} = \\frac{RS}{MA} = \\frac{1}{${k}} \\Rightarrow TS = ${k === 2 ? 'AS' : `\\frac{AS}{${k - 1}}`} = ${frac(3 * r, 2 * (k - 1))}\\text{ cm}`),
      show(`OT = OS + ST = ${r / 2} + ${frac(3 * r, 2 * (k - 1))} = ${frac(r * (k + 2), 2 * (k - 1))}\\text{ cm}`),
      `Raza este $${r}$ cm, deci dreapta $d$ este ${position}.`,
    ),
    noFig: true,
    verify: () => {
      const M = onCircle(r, 0, k * a), N = onCircle(r, 120, a), Q = onCircle(r, 240, a)
      const m = normal(M, N, Q)
      // the trace of the plane (MNP) on z = 0: m·(x, y, 0) = m·M
      return close(Math.abs(dot(m, M)) / Math.hypot(m[0], m[1]), d)
    },
  }
}

// =============== p. 194 ===============

const HERON: [number, number, number, number][] = [[9, 10, 17, 36], [13, 14, 15, 84], [5, 5, 6, 12], [10, 13, 13, 60], [7, 15, 20, 42], [11, 13, 20, 66], [4, 13, 15, 24], [3, 4, 5, 6]]

/** 11: the angle between a triangle and the plane it is projected on. */
function projectedTriangle(rng: Rng): Made {
  const [x, y, z, S0] = pick(rng, HERON)
  const k = int(rng, 1, 4)
  const [a, b, c, S] = [x * k, y * k, z * k, S0 * k * k]
  const deg = pick(rng, [30, 45, 60])
  const proj = deg === 60 ? frac(S, 2) : surd(S, 2, deg === 45 ? 2 : 3)
  const p = (a + b + c) / 2
  return {
    text: `Un triunghi cu laturile de $${a}$ cm, $${b}$ cm și $${c}$ cm se proiectează pe un plan după un triunghi cu aria egală cu $${proj}$ cm². Calculați măsura unghiului format de planul triunghiului cu planul de proiecție.`,
    solution: lines(
      `Semiperimetrul este $p = ${dec(p)}$ cm, iar cu formula lui Heron:`,
      show(`\\mathcal{A} = \\sqrt{p(p - a)(p - b)(p - c)} = \\sqrt{${dec(p)} \\cdot ${dec(p - a)} \\cdot ${dec(p - b)} \\cdot ${dec(p - c)}} = ${S}\\text{ cm}^2`),
      show(`\\cos u = \\frac{\\mathcal{A}_{\\text{proiectie}}}{\\mathcal{A}} = \\frac{${proj}}{${S}} = ${deg === 60 ? '\\frac{1}{2}' : deg === 45 ? '\\frac{\\sqrt{2}}{2}' : '\\frac{\\sqrt{3}}{2}'} \\Rightarrow u = ${deg}^\\circ`),
    ),
    noFig: true,
    verify: () => {
      const u = (b * b + c * c - a * a) / (2 * c)
      const v = Math.sqrt(b * b - u * u)
      const t = (deg * Math.PI) / 180
      const flat: [P, P, P] = [[0, 0, 0], [c, 0, 0], [u, v * Math.cos(t), 0]]
      return close(area([0, 0, 0], [c, 0, 0], [u, v * Math.cos(t), v * Math.sin(t)]), S) && close(area(...flat), S * cosDeg(deg))
    },
  }
}

/** 12: a corner with three equal edges over an equilateral triangle. */
function cornerMidpoints(rng: Rng): Made {
  const a = int(rng, 2, 60)
  return {
    text: `Se consideră un triunghi echilateral $ABC$ de latură $${a}$ cm și, în exteriorul planului său, un punct $S$ astfel încât triunghiurile $SAB$, $SAC$ și $SBC$ sunt isoscele și dreptunghice în $S$. Fie $D$ mijlocul lui $AS$ și $E$ mijlocul lui $BC$. a) Calculați $DE$. b) Aflați cosinusul unghiului dintre $DE$ și $AS$ și măsura unghiului dintre $DE$ și $BC$.`,
    solution: lines(
      `$SA = SB = SC = ${surd(a, 2, 2)}$ cm. Din $SA \\perp SB$ și $SA \\perp SC$ rezultă $SA \\perp (SBC)$, deci $SA \\perp SE$.`,
      `a) $SE = \\frac{BC}{2} = ${frac(a, 2)}$ cm și $SD = ${surd(a, 4, 2)}$ cm, deci`,
      show(`DE = \\sqrt{SD^2 + SE^2} = ${surd(a, 4, 6)}\\text{ cm}`),
      `b) În triunghiul dreptunghic $SDE$:`,
      show(`\\cos(\\angle SDE) = \\frac{SD}{DE} = \\frac{\\sqrt{3}}{3}`),
      `$BC \\perp SE$ și $BC \\perp AE$, deci $BC \\perp (SAE)$, de unde $BC \\perp DE$: unghiul este de $90^\\circ$.`,
    ),
    noFig: true,
    verify: () => {
      const l = a / S2
      const A: P = [l, 0, 0], B: P = [0, l, 0], C: P = [0, 0, l]
      const DE = sub(mid(B, C), mid(A, [0, 0, 0]))
      return close(dist(A, B), a) && close(len(DE), (a * S6) / 4) && close(cosVec(DE, A), S3 / 3) && Math.abs(dot(DE, sub(C, B))) < 1e-7
    },
  }
}

/** 13: a cube from the distance to the midpoint of an edge. */
function cubeDistance(rng: Rng): Made {
  const k = int(rng, 1, 40)
  const l = 2 * k
  return {
    text: `În cubul $ABCDA'B'C'D'$, $M$ este mijlocul muchiei $D'C'$. Știind că $AM = ${3 * k}$ cm, calculați: a) lungimea muchiei cubului; b) distanța dintre dreptele $AC$ și $D'B$.`,
    solution: lines(
      `a) Cu muchia $l$: $AM^2 = AD'^2 + D'M^2 = 2l^2 + \\frac{l^2}{4} = \\frac{9l^2}{4}$, deci $AM = \\frac{3l}{2}$ și $l = ${l}$ cm.`,
      `b) Fie $O$ centrul bazei $ABCD$. $AC \\perp (BDD')$, deci perpendiculara $OQ$ din $O$ pe $BD'$ este perpendiculară și pe $AC$: este perpendiculara comună.`,
      `În triunghiul dreptunghic $D'DB$, cu $DD' = ${l}$, $DB = ${surd(l, 1, 2)}$ și $D'B = ${surd(l, 1, 3)}$:`,
      show(`OQ = OB \\cdot \\frac{DD'}{D'B} = ${surd(k, 1, 2)} \\cdot \\frac{1}{\\sqrt{3}} = ${surd(k, 3, 6)}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], B: P = [l, 0, 0], C: P = [l, l, 0], D1: P = [0, l, l], M: P = [l / 2, l, l]
      const m = cross(sub(C, A), sub(B, D1))
      return close(dist(A, M), 3 * k) && close(Math.abs(dot(sub(B, A), m)) / len(m), (k * S6) / 3)
    },
  }
}

/** 14: a pyramid over a square, its height falling outside the base. */
function outsideHeight(rng: Rng): Made {
  const [s, h, va] = rightTriangle(rng, 100)
  return {
    text: `Fie $VABCD$ o piramidă cu baza pătratul $ABCD$, $VB \\perp BC$, $VD \\perp BD$, $VA = ${va}$ cm și $AB = ${s}$ cm. Calculați: a) înălțimea piramidei; b) distanța de la punctul $C$ la planul $(VAD)$.`,
    solution: lines(
      `a) Fie $VH \\perp (ABC)$. Din reciproca teoremei celor trei perpendiculare, $HB \\perp BC$ și $HD \\perp BD$. Deci $H$ este pe dreapta $AB$, iar din triunghiul $HBD$, dreptunghic în $D$ cu $m(\\angle HBD) = 45^\\circ$, rezultă $HB = 2 \\cdot AB = ${2 * s}$ cm, adică $HA = ${s}$ cm.`,
      show(`VH = \\sqrt{VA^2 - AH^2} = \\sqrt{${va * va} - ${s * s}} = ${h}\\text{ cm}`),
      `b) $BC \\parallel AD$, deci $d(C, (VAD)) = d(B, (VAD))$. $AD \\perp (VAB)$, deci distanța de la $B$ la plan este distanța de la $B$ la dreapta $VA$:`,
      show(`d = \\frac{AB \\cdot VH}{VA} = \\frac{${s} \\cdot ${h}}{${va}} = ${frac(s * h, va)}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], B: P = [s, 0, 0], C: P = [s, s, 0], D: P = [0, s, 0], V: P = [-s, 0, h]
      return Math.abs(dot(sub(V, B), sub(C, B))) < 1e-9 && Math.abs(dot(sub(V, D), sub(B, D))) < 1e-9 && close(dist(V, A), va) && close(toPlane(C, V, A, D), (s * h) / va)
    },
  }
}

/** 15: the shortest broken line over two planes, and the least sum of squares. */
function shortestPath(rng: Rng): Made {
  const [x, y, c] = rightTriangle(rng, 60)
  const a = Math.min(x, y), b = Math.abs(y - x)
  const sq = (2 * b * b + 3 * a * a) / 2
  return {
    text: `Pătratul $ABCD$, cu $AB = ${a}$ cm, și dreptunghiul $ABEF$, cu $AF = ${b}$ cm, sunt situate în plane diferite. a) Determinați poziția punctului $P \\in (AB)$ astfel încât $FP + PC$ să fie minimă și calculați acest minim. b) Determinați poziția punctului $P \\in (AB)$ astfel încât $FP^2 + PC^2$ să fie minimă și calculați acest minim.`,
    solution: lines(
      `a) Rotim dreptunghiul în jurul lui $AB$ până ajunge în planul pătratului, de cealaltă parte a lui $AB$. Minimul este atins când $F$, $P$, $C$ sunt coliniare:`,
      show(`FP + PC = \\sqrt{AB^2 + (AF + BC)^2} = \\sqrt{${a * a} + ${(a + b) * (a + b)}} = ${c}\\text{ cm}`),
      `Din $\\triangle AFP \\sim \\triangle BCP$: $\\frac{AP}{PB} = \\frac{${b}}{${a}}$, deci $AP = ${frac(a * b, a + b)}$ cm.`,
      `b) Cu $AP = x$: $FP^2 + PC^2 = ${b * b} + x^2 + (${a} - x)^2 + ${a * a}$. Cum $x^2 + (${a} - x)^2 = 2\\left(x - ${frac(a, 2)}\\right)^2 + ${frac(a * a, 2)}$, minimul se atinge când $P$ este mijlocul lui $AB$ și este $${dec(sq)}$ cm².`,
    ),
    noFig: true,
    verify: () => {
      const F: P = [0, 0, b], C: P = [a, a, 0]
      const at = (t: number): P => [t, 0, 0]
      const sum = (t: number) => dist(F, at(t)) + dist(at(t), C)
      const squares = (t: number) => dist(F, at(t)) ** 2 + dist(at(t), C) ** 2
      const t0 = (a * b) / (a + b)
      return close(sum(t0), c) && sum(t0) <= sum(t0 + 0.01) && sum(t0) <= sum(t0 - 0.01) && close(squares(a / 2), sq) && squares(a / 2) < squares(a / 2 + 0.01)
    },
  }
}

/** 16: a rectangle folded along a diagonal until the halves are perpendicular. */
function foldedRectangle(rng: Rng): Made {
  const [x, y, d] = rightTriangle(rng, 60)
  const a = Math.max(x, y), b = Math.min(x, y)
  const q = a ** 4 + b ** 4
  return {
    text: `Dreptunghiul $ABCD$, cu $DC = ${a}$ cm și $BC = ${b}$ cm, se îndoaie de-a lungul diagonalei $AC$ până când planele $(ABC)$ și $(ADC)$ devin perpendiculare. Calculați lungimea segmentului $BD$ astfel obținut.`,
    solution: lines(
      `$AC = \\sqrt{${a * a} + ${b * b}} = ${d}$ cm. Ducem $BE \\perp AC$ și $DF \\perp AC$: $BE = DF = ${frac(a * b, d)}$ cm, $CE = AF = ${frac(b * b, d)}$ cm, deci $EF = ${frac(a * a - b * b, d)}$ cm.`,
      `Planele sunt perpendiculare și $BE \\perp AC$, deci $BE \\perp (ADC)$, așadar $BE \\perp ED$.`,
      show(`BD^2 = BE^2 + EF^2 + FD^2`),
      show(`BD = ${sqrtFrac(q, d * d)}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const e = (b * b) / d, h = (a * b) / d
      const A: P = [0, 0, 0], C: P = [d, 0, 0], B: P = [d - e, h, 0], D: P = [e, 0, h]
      return close(dist(A, B), a) && close(dist(B, C), b) && close(dist(C, D), a) && close(dist(A, D), b) && close(dist(B, D), Math.sqrt(q) / d)
    },
  }
}

/** 17: angles in a regular triangular prism whose height is a√6/2. */
function prismAngles(rng: Rng): Made {
  const a = 2 * int(rng, 1, 30)
  const h = surd(a, 2, 6)
  return {
    text: `Fie prisma triunghiulară regulată $ABCA'B'C'$, cu $AB = ${a}$ cm, $AA' = ${h}$ cm și $\\{O\\} = BC' \\cap B'C$. Calculați: a) măsura unghiului dintre $AO$ și $A'B'$; b) tangenta unghiului dintre $AO$ și $(BCB')$; c) măsura unghiului dintre planele $(ABC')$ și $(ACB')$.`,
    solution: lines(
      `Fie $M$ mijlocul lui $BC$: $AM = ${surd(a, 2, 3)}$ cm, $MO = \\frac{AA'}{2} = ${surd(a, 4, 6)}$ cm și $AO = \\sqrt{AM^2 + MO^2} = ${surd(3 * a, 4, 2)}$ cm.`,
      `a) $A'B' \\parallel AB$. În triunghiul $ABO$: $BO = \\frac{BC'}{2} = ${surd(a, 4, 10)}$ cm, iar $\\cos(\\angle BAO) = \\frac{AB^2 + AO^2 - BO^2}{2 \\cdot AB \\cdot AO} = \\frac{\\sqrt{2}}{2}$, deci unghiul este de $45^\\circ$.`,
      `b) $AM \\perp (BCB')$, deci unghiul este $\\angle AOM$: $\\operatorname{tg}(\\angle AOM) = \\frac{AM}{MO} = \\sqrt{2}$.`,
      `c) $(ABC') \\cap (ACB') = AO$. Ducem $BT \\perp AO$; prin simetrie $CT \\perp AO$, deci unghiul planelor este dat de $\\angle BTC$. Din aria triunghiului $ABO$: $BT = AB \\cdot \\sin 45^\\circ = ${surd(a, 2, 2)}$ cm $= CT$. Cum $BT^2 + CT^2 = BC^2$, unghiul este de $90^\\circ$.`,
    ),
    noFig: true,
    verify: () => {
      const H = (a * S6) / 2
      const [B, C, A] = triangle(a)
      const up: P = [0, 0, H]
      const O = mid(B, add(C, up))
      const AO = sub(O, A)
      const s = Math.abs(dot(AO, normal(B, C, add(B, up)))) / (len(AO) * len(normal(B, C, add(B, up))))
      return close(cosVec(AO, sub(B, A)), S2 / 2) && close(s / Math.sqrt(1 - s * s), S2) && cosPP(A, B, add(C, up), A, C, add(B, up)) < 1e-9
    },
  }
}

/** 18: a point on the height of a regular quadrilateral pyramid. */
function pointOnHeight(rng: Rng): Made {
  const a = 3 * int(rng, 1, 30)
  return {
    text: `Fie $VABCD$ o piramidă patrulateră regulată, $O$ centrul bazei și $P$ un punct pe înălțimea piramidei, astfel încât $VP = \\frac{VO}{3}$. Se știe că $VO = AB = ${a}$ cm. a) Arătați că raportul dintre aria triunghiului $PBC$ și aria triunghiului $VBC$ aparține intervalului $\\left(\\frac{2}{3}, \\frac{\\sqrt{6}}{3}\\right)$. b) Determinați sinusul unghiului $VPM$, unde $M$ este piciorul perpendicularei din $V$ pe $BC$.`,
    solution: lines(
      `$M$ este mijlocul lui $BC$, $OM = ${frac(a, 2)}$ cm, $PO = ${(2 * a) / 3}$ cm și $PM \\perp BC$.`,
      show(`VM = \\sqrt{VO^2 + OM^2} = ${surd(a, 2, 5)}\\text{ cm}, \\qquad PM = \\sqrt{PO^2 + OM^2} = ${frac(5 * a, 6)}\\text{ cm}`),
      `a) $\\frac{\\mathcal{A}_{PBC}}{\\mathcal{A}_{VBC}} = \\frac{PM}{VM} = \\frac{\\sqrt{5}}{3}$. Cum $2 < \\sqrt{5} < \\sqrt{6}$, raportul aparține intervalului dat.`,
      `b) $\\angle VPM$ și $\\angle OPM$ sunt suplementare, deci`,
      show(`\\sin(\\angle VPM) = \\sin(\\angle OPM) = \\frac{OM}{PM} = \\frac{3}{5}`),
    ),
    noFig: true,
    verify: () => {
      const B: P = [a, 0, 0], C: P = [a, a, 0], V: P = [a / 2, a / 2, a], Pp: P = [a / 2, a / 2, (2 * a) / 3], M = mid(B, C)
      const ratio = area(Pp, B, C) / area(V, B, C)
      const c = cosVec(sub(V, Pp), sub(M, Pp))
      return close(ratio, Math.sqrt(5) / 3) && ratio > 2 / 3 && ratio < S6 / 3 && close(Math.sqrt(1 - c * c), 0.6)
    },
  }
}

// =============== p. 195 ===============

/** 19: the box 2a × a × a. */
function doubleBox(rng: Rng): Made {
  const a = int(rng, 2, 60)
  return {
    text: `Paralelipipedul dreptunghic $ABCDA'B'C'D'$ are $AB = ${2 * a}$ cm și $BC = AA' = ${a}$ cm. Notăm cu $M$, $N$, $P$, $Q$ mijloacele segmentelor $AB$, $CD$, $C'D'$, respectiv $A'B'$. a) Arătați că $D'N \\perp (B'MN)$. b) Determinați măsura unghiului dintre planele $(NQD')$ și $(B'MN)$.`,
    solution: lines(
      `a) $MN \\parallel BC$ și $BC \\perp (DCC')$, deci $MN \\perp D'N$. Se calculează $D'N = ${surd(a, 1, 2)}$, $B'N = ${surd(a, 1, 3)}$ și $B'D' = ${surd(a, 1, 5)}$ (în cm). Cum $D'N^2 + B'N^2 = B'D'^2$, avem $D'N \\perp NB'$, deci $D'N \\perp (B'MN)$.`,
      `b) Planul $(NQD')$ conține dreapta $D'N$, perpendiculară pe $(B'MN)$, deci $(NQD') \\perp (B'MN)$: unghiul este de $90^\\circ$.`,
    ),
    noFig: true,
    verify: () => {
      const M: P = [a, 0, 0], N: P = [a, a, 0], Q: P = [a, 0, a], B1: P = [2 * a, 0, a], D1: P = [0, a, a]
      const u = sub(N, D1)
      return Math.abs(dot(u, sub(M, N))) < 1e-9 && Math.abs(dot(u, sub(B1, N))) < 1e-9 && cosPP(N, Q, D1, B1, M, N) < 1e-9
    },
  }
}

/** 20: a rectangle standing on a diagonal of a quadrilateral; the projection of its top side on the other diagonal. */
function standingRectangle(rng: Rng): Made {
  const n = int(rng, 2, 40)
  const bd = 2 * n
  const deg = pick(rng, [30, 45, 60])
  const res = deg === 60 ? String(n) : surd(n, 1, deg === 45 ? 2 : 3)
  const cosine = deg === 60 ? '\\frac{1}{2}' : deg === 45 ? '\\frac{\\sqrt{2}}{2}' : '\\frac{\\sqrt{3}}{2}'
  const D: P = [3, 5, 0], B: P = [12, 0, 0]
  const points: Record<string, P> = { A: [0, 0, 0], B, C: [15, 6, 0], D, E: [3, 5, 8], F: [12, 0, 8] }
  // O = AC ∩ BD in the drawing
  const t = (B[0] * (D[1] - B[1]) - B[1] * (D[0] - B[0])) / (15 * (D[1] - B[1]) - 6 * (D[0] - B[0]))
  points.O = [15 * t, 6 * t, 0]
  return {
    text: `Patrulaterul convex $ABCD$ și dreptunghiul $BDEF$ sunt situate în plane perpendiculare, ca în figură. Dacă $BD = ${bd}$ cm, $AC \\cap BD = \\{O\\}$ și $m(\\angle AOD) = ${deg}^\\circ$, determinați lungimea proiecției segmentului $EF$ pe dreapta $AC$.`,
    solution: lines(
      `$ED \\perp BD$ și planele sunt perpendiculare, deci $ED \\perp (ABC)$; la fel $FB \\perp (ABC)$.`,
      `Fie $E'$ și $F'$ proiecțiile lui $E$, respectiv $F$, pe $AC$. Din teorema celor trei perpendiculare, $DE' \\perp AC$ și $BF' \\perp AC$, deci $E'F'$ este proiecția lui $BD$ pe $AC$.`,
      show(`E'F' = BD \\cdot \\cos ${deg}^\\circ = ${bd} \\cdot ${cosine} = ${res}\\text{ cm}`),
    ),
    fig: spaceSketch(points, { s: 'A-B-C D-E-F-B', d: 'C-D-A A-C B-D', dot: 'O', l: { O: 's', A: 'w', B: 'se', C: 'e', D: 'w', E: 'nw', F: 'ne' } }),
    verify: () => {
      const dd: P = [0, 0, 0], bb: P = [bd, 0, 0]
      const u: P = [cosDeg(deg), Math.sin((deg * Math.PI) / 180), 0]
      const e: P = [dd[0], 0, 7], f: P = [bb[0], 0, 7]
      return close(Math.abs(dot(sub(f, e), u)), deg === 60 ? n : n * (deg === 45 ? S2 : S3))
    },
  }
}

/** 21: a rectangle, the perpendicular from A on its diagonal, and a segment raised in E. */
function raisedOverRectangle(rng: Rng): Made {
  const k = 4 * int(rng, 1, 10)
  const [p, q] = [3 * k, 4 * k]
  const de0 = (9 * k) / 4, eg = (27 * k) / 20
  const deg = pick(rng, [30, 45, 45, 60])
  const ef = deg === 45 ? dec(eg) : surd(27 * k, deg === 60 ? 20 : 60, 3)
  const efv = eg * (deg === 45 ? 1 : deg === 60 ? S3 : S3 / 3)
  const dA = (48 * k) / Math.sqrt(193)
  return {
    text: `Fie $ABCD$ un dreptunghi cu $AB = ${q}$ cm, $AD = ${p}$ cm și $E \\in DC$ astfel încât $AE \\perp BD$. Pe planul dreptunghiului se ridică perpendiculara în $E$, pe care se ia punctul $F$ astfel încât $EF = ${ef}$ cm. Determinați: a) măsura unghiului format de planele $(FBD)$ și $(ABC)$; b) distanța de la punctul $A$ la planul $(FBE)$.`,
    solution: lines(
      `$BD = ${5 * k}$ cm. $\\triangle ADE \\sim \\triangle BAD$, deci $\\frac{DE}{AD} = \\frac{AD}{AB}$ și $DE = ${dec(de0)}$ cm. Fie $\\{G\\} = AE \\cap BD$: din $\\triangle DGE$, $EG = DE \\cdot \\frac{AD}{BD} = ${dec(eg)}$ cm.`,
      `a) $EG \\perp BD$, deci $FG \\perp BD$ (teorema celor trei perpendiculare). Unghiul planelor este $\\angle FGE$:`,
      show(`\\operatorname{tg}(\\angle FGE) = \\frac{EF}{EG} = ${TG[deg]} \\Rightarrow m(\\angle FGE) = ${deg}^\\circ`),
      `b) $(FBE) \\perp (ABC)$, deci distanța cerută este distanța de la $A$ la dreapta $BE$. $EC = ${q} - ${dec(de0)} = ${dec(q - de0)}$ cm și $BE = ${surd(k, 4, 193)}$ cm. Din aria triunghiului $ABE$:`,
      show(`d(A, (FBE)) = \\frac{AB \\cdot AD}{BE} = ${surd(48 * k, 193, 193)}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], B: P = [q, 0, 0], D: P = [0, p, 0], E: P = [de0, p, 0], F: P = [de0, p, efv]
      return Math.abs(dot(sub(E, A), sub(D, B))) < 1e-7 && close(cosPP(F, B, D, A, B, D), cosDeg(deg)) && close(toPlane(A, F, B, E), dA)
    },
  }
}

/** (m, the smaller CM, the larger CM) with their product 2m²: the prism of side 2m. */
const RIGHT_AT_M: [number, number, number][] = []
for (let m = 1; m <= 12; m++) for (let p = 1; p * p < 2 * m * m; p++) if ((2 * m * m) % p === 0) RIGHT_AT_M.push([m, p, (2 * m * m) / p])

/** 22: a right angle on a lateral edge of a regular triangular prism, and a plane through a base edge. */
function prismRightAngle(rng: Rng): Made {
  const [m, p, q] = pick(rng, RIGHT_AT_M)
  const s = 2 * m, h = p + q
  const n = int(rng, 1, Math.min(h - 1, 3 * m))
  return {
    text: `Fie $ABCA'B'C'$ o prismă triunghiulară regulată, cu $AB = ${s}$ cm și $AA' = ${h}$ cm. a) Dacă $M \\in (CC')$, determinați valoarea maximă a lui $CM$ astfel încât triunghiul $AMB'$ să fie dreptunghic în $M$. b) Dacă $N \\in (BB')$ astfel încât $BN = ${n}$ cm, determinați cosinusul unghiului dintre planele $(ANC)$ și $(ABC)$.`,
    solution: lines(
      `a) Cu $CM = x$: $AM^2 = ${s * s} + x^2$, $MB'^2 = ${s * s} + (${h} - x)^2$, $AB'^2 = ${s * s + h * h}$. Din $AM^2 + MB'^2 = AB'^2$ obținem`,
      show(`x^2 - ${h}x + ${2 * m * m} = 0 \\Leftrightarrow (x - ${p})(x - ${q}) = 0`),
      `Valoarea maximă este $CM = ${q}$ cm.`,
      `b) Fie $T$ mijlocul lui $AC$: $BT \\perp AC$ și $NT \\perp AC$, deci unghiul planelor este $\\angle NTB$. $BT = ${surd(m, 1, 3)}$ cm, $NT = \\sqrt{${3 * m * m} + ${n * n}} = ${root(3 * m * m + n * n)}$ cm.`,
      show(`\\cos(\\angle NTB) = \\frac{BT}{NT} = ${sqrtFrac(3 * m * m, 3 * m * m + n * n)}`),
    ),
    noFig: true,
    verify: () => {
      const [A, B, C] = triangle(s)
      const M = add(C, [0, 0, q]), B1 = add(B, [0, 0, h]), N = add(B, [0, 0, n])
      return Math.abs(dot(sub(A, M), sub(B1, M))) < 1e-7 && q >= p && close(cosPP(A, N, C, A, B, C), (m * S3) / Math.sqrt(3 * m * m + n * n))
    },
  }
}

const ISO: [number, number, number][] = [[5, 12, 13], [3, 4, 5], [8, 15, 17], [7, 24, 25], [12, 5, 13], [4, 3, 5], [15, 8, 17], [9, 12, 15]]

/** 23: a perpendicular in the apex of an isosceles triangle: two distances and a dihedral angle. */
function isoscelesDihedral(rng: Rng): Made {
  const [u0, v0, w0] = pick(rng, ISO)
  const k = int(rng, 1, 4)
  const [u, v, w] = [u0 * k, v0 * k, w0 * k]
  const deg = pick(rng, [30, 45, 60])
  const am = deg === 45 ? String(v) : surd(v, deg === 60 ? 1 : 3, 3)
  const md = deg === 45 ? surd(v, 1, 2) : deg === 60 ? String(2 * v) : surd(2 * v, 3, 3)
  const d = deg === 45 ? surd(v, 2, 2) : deg === 60 ? surd(v, 2, 3) : frac(v, 2)
  return {
    text: `Fie triunghiul isoscel $ABC$, cu $AB = AC = ${w}$ cm, $BC = ${2 * u}$ cm, și $AM \\perp (ABC)$, $AM = ${am}$ cm. Aflați: a) distanța de la punctul $M$ la dreapta $BC$; b) distanța de la punctul $A$ la planul $(MBC)$; c) măsura unghiului diedru format de planele $(MBC)$ și $(ABC)$.`,
    solution: lines(
      `a) Fie $D$ mijlocul lui $BC$: $AD \\perp BC$ și $AD = \\sqrt{${w * w} - ${u * u}} = ${v}$ cm. Din teorema celor trei perpendiculare, $MD \\perp BC$:`,
      show(`d(M, BC) = MD = \\sqrt{AM^2 + AD^2} = ${md}\\text{ cm}`),
      `b) $BC \\perp (MAD)$, deci distanța este înălțimea din $A$ a triunghiului dreptunghic $MAD$:`,
      show(`d(A, (MBC)) = \\frac{AM \\cdot AD}{MD} = ${d}\\text{ cm}`),
      `c) Unghiul diedru este $\\angle MDA$: $\\operatorname{tg}(\\angle MDA) = \\frac{AM}{AD} = ${TG[deg]}$, deci $m(\\angle MDA) = ${deg}^\\circ$.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, v, 0], B: P = [-u, 0, 0], C: P = [u, 0, 0], M: P = [0, v, v * Math.tan((deg * Math.PI) / 180)]
      const mdv = v / cosDeg(deg)
      return close(dist(A, B), w) && close(toLine(M, B, C), mdv) && close(toPlane(A, M, B, C), v * Math.sin((deg * Math.PI) / 180)) && close(cosPP(M, B, C, A, B, C), cosDeg(deg))
    },
  }
}

/** 26: a perpendicular in the midpoint of the long side of a rectangle with sides 2m and m√2. */
function midpointPerpendicular(rng: Rng): Made {
  const m = int(rng, 1, 30)
  const deg = pick(rng, [30, 45, 60])
  const mp = deg === 45 ? surd(m, 1, 3) : String(deg === 60 ? 3 * m : m)
  return {
    text: `Fie $ABCD$ un dreptunghi cu $AB = ${2 * m}$ cm și $BC = ${surd(m, 1, 2)}$ cm și fie $P$ mijlocul laturii $AB$. În $P$ se ridică perpendiculara $PM$ pe planul dreptunghiului, cu $PM = ${mp}$ cm. Determinați: a) măsura unghiului format de dreapta $MC$ cu planul dreptunghiului; b) măsura unghiului format de dreptele $MC$ și $BD$.`,
    solution: lines(
      `a) Proiecția lui $MC$ pe plan este $PC$: $PC = \\sqrt{PB^2 + BC^2} = ${surd(m, 1, 3)}$ cm, deci $\\operatorname{tg}(\\angle MCP) = \\frac{MP}{PC} = ${TG[deg]}$ și unghiul este de $${deg}^\\circ$.`,
      `b) Fie $\\{T\\} = PC \\cap BD$. Din $\\triangle PTB \\sim \\triangle CTD$ (raport $\\frac{1}{2}$): $PT = \\frac{PC}{3} = ${surd(m, 3, 3)}$ cm și $BT = \\frac{BD}{3} = ${surd(m, 3, 6)}$ cm. Cum $PT^2 + BT^2 = PB^2$, avem $PC \\perp BD$.`,
      `Din teorema celor trei perpendiculare (dreapta $BD$ este perpendiculară pe proiecția $PC$), $MC \\perp BD$: unghiul este de $90^\\circ$.`,
    ),
    noFig: true,
    verify: () => {
      const B: P = [2 * m, 0, 0], C: P = [2 * m, m * S2, 0], D: P = [0, m * S2, 0], M: P = [m, 0, m * S3 * Math.tan((deg * Math.PI) / 180)]
      const u = sub(C, M)
      return close(Math.abs(u[2]) / len(u), Math.sin((deg * Math.PI) / 180)) && Math.abs(dot(u, sub(D, B))) < 1e-7
    },
  }
}

/** 27: a rhombus with the angle of 60° and a perpendicular equal to its side. */
function rhombusDistance(rng: Rng): Made {
  const a = 2 * int(rng, 1, 40)
  return {
    text: `Fie rombul $ABCD$, cu $AB = ${a}$ cm și $AC = ${surd(a, 1, 3)}$ cm, $VD \\perp (ABC)$, $VD = ${a}$ cm. Fie $M$ și $N$ mijloacele segmentelor $VD$, respectiv $CD$, și $AC \\cap BD = \\{O\\}$. a) Arătați că $MO \\parallel (VBC)$. b) Arătați că $BN \\perp (VCD)$. c) Determinați $d(A, (BMN))$.`,
    solution: lines(
      `a) $MO$ este linie mijlocie în triunghiul $DVB$, deci $MO \\parallel VB$ și $MO \\parallel (VBC)$.`,
      `b) $AO = ${surd(a, 2, 3)}$ cm, deci $BO = ${frac(a, 2)}$ cm și triunghiul $BCD$ este echilateral. Atunci $BN \\perp CD$, iar $BN \\perp VD$, deci $BN \\perp (VCD)$.`,
      `c) $(BMN) \\perp (VCD)$, deci $d(D, (BMN))$ este înălțimea din $D$ a triunghiului dreptunghic isoscel $MDN$, cu catetele de $${frac(a, 2)}$ cm: $${surd(a, 4, 2)}$ cm. Fie $\\{X\\} = AD \\cap BN$; $D$ este mijlocul lui $AX$, deci`,
      show(`d(A, (BMN)) = 2 \\cdot d(D, (BMN)) = ${surd(a, 2, 2)}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const D: P = [0, 0, 0], B: P = [a, 0, 0], C: P = [a / 2, (a * S3) / 2, 0], A: P = [a / 2, (-a * S3) / 2, 0]
      const M: P = [0, 0, a / 2], N = mid(C, D)
      return close(dist(A, B), a) && close(dist(A, C), a * S3) && close(toPlane(A, B, M, N), (a * S2) / 2)
    },
  }
}

/** 28: a square on a side of a parallelogram, in the perpendicular plane. */
function squareOnParallelogram(rng: Rng): Made {
  const deg = pick(rng, [30, 45, 60])
  const s = int(rng, 2, 20), m = int(rng, 2, 15)
  const ad = deg === 45 ? surd(m, 1, 2) : String(2 * m)
  // the distance in the plane from A to the line CD, squared
  const h2 = deg === 60 ? 3 * m * m : m * m
  const height = deg === 60 ? surd(m, 1, 3) : String(m)
  return {
    text: `Paralelogramul $ABCD$ și pătratul $CDMN$ sunt situate în plane perpendiculare. Se știe că $m(\\angle ABC) = ${deg}^\\circ$, $AB = ${s}$ cm și $AD = ${ad}$ cm. Calculați distanța de la punctul $A$ la dreapta $MN$.`,
    solution: lines(
      `Ducem $AE \\perp CD$, $E \\in CD$. Cum $m(\\angle ADC) = ${deg}^\\circ$, avem $AE = AD \\cdot \\sin ${deg}^\\circ = ${height}$ cm.`,
      `Planele sunt perpendiculare, deci $AE \\perp (CDM)$. Fie $EF \\perp MN$, $F \\in MN$: $EF = CD = ${s}$ cm, iar din teorema celor trei perpendiculare $AF \\perp MN$.`,
      show(`d(A, MN) = AF = \\sqrt{AE^2 + EF^2} = \\sqrt{${h2} + ${s * s}} = ${root(h2 + s * s)}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const adv = deg === 45 ? m * S2 : 2 * m
      const D: P = [0, 0, 0], M: P = [0, 0, s], N: P = [s, 0, s]
      const A: P = [adv * cosDeg(deg), adv * Math.sin((deg * Math.PI) / 180), 0]
      return close(dist(A, D), adv) && close(toLine(A, M, N), Math.sqrt(h2 + s * s))
    },
  }
}

/** 29: the tetrahedron with right angles BAC and ABD and AD ⊥ BC, here with the dihedral angle given. */
function tetrahedronDihedral(rng: Rng): Made {
  const m = int(rng, 1, 20)
  const deg = pick(rng, [30, 45, 60])
  const bd = deg === 60 ? surd(m, 2, 7) : deg === 45 ? surd(m, 2, 5) : surd(m, 6, 39)
  const dh = deg === 45 ? frac(m, 2) : surd(m, deg === 60 ? 2 : 6, 3)
  const bdv = m * Math.sqrt(1 + Math.tan((deg * Math.PI) / 180) ** 2 / 4)
  return {
    text: `Fie tetraedrul $ABCD$ în care $m(\\angle BAC) = m(\\angle ABD) = 90^\\circ$, $AD \\perp BC$, $AC = ${3 * m}$ cm și $AB = ${surd(m, 1, 3)}$ cm. Știind că unghiul planelor $(DBC)$ și $(ABC)$ are măsura de $${deg}^\\circ$, calculați $BD$.`,
    solution: lines(
      `Fie $DH \\perp (ABC)$. Din reciproca teoremei celor trei perpendiculare, $AH \\perp BC$ și $BH \\perp AB$, deci $BH \\parallel AC$.`,
      `$BC = ${surd(2 * m, 1, 3)}$ cm; $\\triangle ABH \\sim \\triangle CAB$, deci $BH = \\frac{AB^2}{AC} = ${m}$ cm și $AH = ${2 * m}$ cm.`,
      `Fie $\\{E\\} = AH \\cap BC$: $AE = \\frac{AB \\cdot AC}{BC} = ${frac(3 * m, 2)}$ cm, deci $HE = ${frac(m, 2)}$ cm. Unghiul planelor este $\\angle DEH$:`,
      show(`DH = HE \\cdot \\operatorname{tg} ${deg}^\\circ = ${dh}\\text{ cm}, \\qquad BD = \\sqrt{BH^2 + DH^2} = ${bd}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], B: P = [m * S3, 0, 0], C: P = [0, 3 * m, 0]
      const D: P = [m * S3, m, (m / 2) * Math.tan((deg * Math.PI) / 180)]
      return Math.abs(dot(sub(D, B), sub(A, B))) < 1e-7 && Math.abs(dot(sub(D, A), sub(C, B))) < 1e-7
        && close(cosPP(D, B, C, A, B, C), cosDeg(deg)) && close(dist(B, D), bdv)
    },
  }
}

// =============== p. 196 ===============

/** 30: the line from A' through a point inside the cube down to the base plane. */
function cubePiercing(rng: Rng): Made {
  const k = int(rng, 1, 40)
  const l = 4 * k
  return {
    text: `În cubul $ABCDA'B'C'D'$, $M$, $S$ și $T$ sunt mijloacele segmentelor $CC'$, $BM$, respectiv $AS$. Dacă $A'T \\cap (ABC) = \\{P\\}$ și $PT = ${surd(k, 14, 69)}$ cm, determinați lungimea segmentului $AB$.`,
    solution: lines(
      `Fie $l = AB$. Proiecțiile punctelor pe $(ABC)$ dau distanțele lor la bază: $d(M) = \\frac{l}{2}$, $d(S) = \\frac{l}{4}$, $d(T) = \\frac{l}{8}$, iar $d(A') = l$.`,
      `Din asemănare: $\\frac{PT}{PA'} = \\frac{d(T)}{d(A')} = \\frac{1}{8}$, deci $PT = \\frac{A'T}{7}$.`,
      `Fie $T_1$ proiecția lui $T$ pe $(ABC)$. $S$ se proiectează în mijlocul lui $BN$, unde $N$ este mijlocul lui $BC$, iar $T_1$ este la mijlocul segmentului de la $A$ la această proiecție: $T_1$ este la $\\frac{l}{2}$ de $AD$ și la $\\frac{l}{4}$ de $AB$, deci $AT_1^2 = \\frac{5l^2}{16}$.`,
      show(`A'T = \\sqrt{AT_1^2 + \\left(l - \\frac{l}{8}\\right)^2} = \\sqrt{\\frac{20l^2}{64} + \\frac{49l^2}{64}} = \\frac{l\\sqrt{69}}{8}`),
      `Atunci $PT = \\frac{l\\sqrt{69}}{56} = ${surd(k, 14, 69)}$, de unde $AB = ${l}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A1: P = [0, 0, l], M: P = [l, l, l / 2], S = mid([l, 0, 0], M), T = mid([0, 0, 0], S)
      const Pp = add(A1, times(sub(T, A1), l / (l - T[2])))
      return Math.abs(Pp[2]) < 1e-9 && close(dist(Pp, T), (k * Math.sqrt(69)) / 14)
    },
  }
}

/** 32: the plane through a base edge and a point of the opposite lateral edge. */
function prismMidEdge(rng: Rng): Made {
  const a = 2 * int(rng, 1, 30)
  const deg = pick(rng, [30, 30, 45, 60])
  const aa = deg === 30 ? String(a) : deg === 45 ? surd(a, 1, 3) : String(3 * a)
  const hv = deg === 30 ? a : deg === 45 ? a * S3 : 3 * a
  const half = deg === 30 ? frac(a, 2) : deg === 45 ? surd(a, 2, 3) : frac(3 * a, 2)
  const y = (a * S3) / 2
  const fig: Fig = solidSketch(
    { A: [0, y, 0], B: [a / 2, 0, 0], C: [a, y, 0], "A'": [0, y, a], "B'": [a / 2, 0, a], "C'": [a, y, a], M: [a, y, a / 2] },
    PRISM3, 170, { seg: 'A-M B-M', dot: 'M', l: { M: 'e' } },
  )
  const what = deg === 30 ? `care are toate muchiile de $${a}$ cm` : `cu $AB = ${a}$ cm și $AA' = ${aa}$ cm`
  return {
    text: `În figură este reprezentată o prismă triunghiulară regulată $ABCA'B'C'$, ${what}. Punctul $M$ este mijlocul muchiei $CC'$. Calculați măsura unghiului dintre planele $(MAB)$ și $(ABC)$.`,
    solution: lines(
      `Fie $T$ mijlocul lui $AB$: $CT \\perp AB$, iar din teorema celor trei perpendiculare $MT \\perp AB$. Unghiul planelor este $\\angle MTC$.`,
      show(`CT = ${surd(a, 2, 3)}\\text{ cm}, \\qquad CM = ${half}\\text{ cm}`),
      show(`\\operatorname{tg}(\\angle MTC) = \\frac{CM}{CT} = ${TG[deg]} \\Rightarrow m(\\angle MTC) = ${deg}^\\circ`),
    ),
    fig,
    verify: () => {
      const [A, B, C] = triangle(a)
      return close(cosPP(add(C, [0, 0, hv / 2]), A, B, A, B, C), cosDeg(deg))
    },
  }
}

/** 33: the prism with side 2m and height m√3. */
function prismPlanes(rng: Rng): Made {
  const m = int(rng, 1, 40)
  return {
    text: `Se dă prisma triunghiulară regulată $ABCA'B'C'$, în care $AB = ${2 * m}$ cm și $AA' = ${surd(m, 1, 3)}$ cm. a) Calculați distanța de la punctul $B$ la planul $(AB'C')$. b) Arătați că planele $(AB'C')$ și $(A'BC)$ sunt perpendiculare.`,
    solution: lines(
      `Fie $D$ și $D'$ mijloacele lui $BC$, respectiv $B'C'$. $AD = ${surd(m, 1, 3)}$ cm $= AA'$, deci $AA'D'D$ este pătrat.`,
      `a) $BC \\parallel B'C'$, deci $BC \\parallel (AB'C')$ și $d(B, (AB'C')) = d(D, (AB'C'))$. $B'C' \\perp (AA'D')$, deci distanța este distanța de la $D$ la diagonala $AD'$:`,
      show(`d(B, (AB'C')) = \\frac{AD \\sqrt{2}}{2} = ${surd(m, 2, 6)}\\text{ cm}`),
      `b) Dreapta comună a celor două plane este paralelă cu $BC$, deci perpendiculară pe $(AA'D')$. Unghiul planelor este dat de dreptele $AD'$ și $A'D$, diagonale ale pătratului, care sunt perpendiculare.`,
    ),
    noFig: true,
    verify: () => {
      const [B, C, A] = triangle(2 * m)
      const up: P = [0, 0, m * S3]
      return close(toPlane(B, A, add(B, up), add(C, up)), (m * S6) / 2) && cosPP(A, add(B, up), add(C, up), add(A, up), B, C) < 1e-9
    },
  }
}

/** (u, v): AB = 3u and MD = v√6, with a single positive root. */
const INSIDE_TETRA: [number, number][] = []
for (let u = 2; u <= 12; u++) for (let v = 1; 4 * v < 3 * u; v++) INSIDE_TETRA.push([u, v])

/** 34: a point inside a regular tetrahedron, equally far from three vertices. */
function tetrahedronPoint(rng: Rng): Made {
  const [u, v] = pick(rng, INSIDE_TETRA)
  const a = 3 * u
  const ma2 = 6 * (u - v) ** 2 + 3 * u * u
  return {
    text: `Fie $ABCD$ un tetraedru regulat și $M$ un punct în interiorul său, astfel încât $MA = MB = MC = ${root(ma2)}$ cm și $MD = ${surd(v, 1, 6)}$ cm. Calculați $AB$.`,
    solution: lines(
      `$MA = MB = MC$, deci $M$ se află pe înălțimea $DO$ a tetraedrului. Cu $AB = a$: $OA = \\frac{a\\sqrt{3}}{3}$, $DO = \\frac{a\\sqrt{6}}{3}$ și $OM = DO - MD$.`,
      `Teorema lui Pitagora în triunghiul $AOM$:`,
      show(`\\left(\\frac{a\\sqrt{6}}{3} - ${surd(v, 1, 6)}\\right)^2 + \\frac{a^2}{3} = ${ma2}`),
      show(`a^2 - ${4 * v}a - ${ma2 - 6 * v * v} = 0 \\Leftrightarrow (a - ${a})(a + ${a - 4 * v}) = 0`),
      `Cum $a > 0$, rezultă $AB = ${a}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const [A, B, C] = triangle(a)
      const O = times(add(add(A, B), C), 1 / 3)
      const D = add(O, [0, 0, (a * S6) / 3])
      const M = sub(D, [0, 0, v * S6])
      return close(dist(D, A), a) && M[2] > 0 && close(dist(M, A), Math.sqrt(ma2)) && close(dist(M, B), dist(M, C))
    },
  }
}

/** 35: a regular frustum whose apothem is the arithmetic mean of the base sides. */
function meanFrustum(rng: Rng): Made {
  const k = int(rng, 1, 5), p = int(rng, 2, 6), q = int(rng, 1, p - 1)
  const L = k * p * p, l = k * q * q, h = k * p * q
  const ap = (L + l) / 2
  return {
    text: `Un trunchi de piramidă patrulateră regulată are laturile bazelor de $${L}$ cm și $${l}$ cm, iar apotema lui este media aritmetică a acestora. Arătați că înălțimea trunchiului este media geometrică a laturilor bazelor și calculați-o.`,
    solution: lines(
      `Apotema este $a_t = \\frac{${L} + ${l}}{2} = ${dec(ap)}$ cm. În trapezul format de înălțime, apotemă și apotemele bazelor:`,
      show(`h^2 = a_t^2 - \\left(\\frac{L - l}{2}\\right)^2 = \\left(\\frac{L + l}{2}\\right)^2 - \\left(\\frac{L - l}{2}\\right)^2 = L \\cdot l`),
      show(`h = \\sqrt{${L} \\cdot ${l}} = ${h}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => close(dist([L / 2, 0, 0], [l / 2, 0, h]), ap) && h * h === L * l,
  }
}

/** 36 b: the smaller frustum cut out by the lines from the centres of the bases to the vertices. */
function crossedCentres(rng: Rng): Made {
  const p = int(rng, 2, 7), q = int(rng, 1, p - 1), k = int(rng, 1, 4)
  const L = k * p * (p + q), l = k * q * (p + q), x = k * p * q
  return {
    text: `Fie $ABCDA'B'C'D'$ un trunchi de piramidă patrulateră regulată cu $AB = ${L}$ cm și $A'B' = ${l}$ cm, $O$ centrul bazei mari și $O'$ centrul bazei mici. Fie $O'A \\cap OA' = \\{M\\}$, $O'B \\cap OB' = \\{N\\}$, $O'C \\cap OC' = \\{P\\}$ și $O'D \\cap OD' = \\{Q\\}$. a) Calculați $MN$. b) Arătați că $A'B' < 2 \\cdot MN < AB$.`,
    solution: lines(
      `În trapezul $AOO'A'$, cu $AO \\parallel A'O'$: $\\frac{OM}{MA'} = \\frac{OA}{O'A'} = \\frac{AB}{A'B'}$, deci $\\frac{OM}{OA'} = \\frac{AB}{AB + A'B'}$. La fel pe $OB'$, deci $MN \\parallel A'B'$ și`,
      show(`MN = \\frac{AB \\cdot A'B'}{AB + A'B'} = \\frac{${L} \\cdot ${l}}{${L + l}} = ${x}\\text{ cm}`),
      `b) $2 \\cdot MN = ${2 * x}$ și $${l} < ${2 * x} < ${L}$. În general, din $A'B' < AB$ rezultă $\\frac{AB}{AB + A'B'} > \\frac{1}{2}$ și $\\frac{A'B'}{AB + A'B'} < \\frac{1}{2}$.`,
    ),
    noFig: true,
    verify: () => {
      const h = 10, t = L / (L + l)
      // M and N: on OA' and OB', and also on AO' and BO'
      const M = times([-l / 2, -l / 2, h], t), N = times([l / 2, -l / 2, h], t)
      return toLine(M, [-L / 2, -L / 2, 0], [0, 0, h]) < 1e-7 && toLine(N, [L / 2, -L / 2, 0], [0, 0, h]) < 1e-7 && close(dist(M, N), x) && l < 2 * x && 2 * x < L
    },
  }
}

/** 37 b: the two points of the axis where three planes meet, in a triangular frustum. */
function frustumPoints(rng: Rng): Made {
  const n = int(rng, 2, 4)
  const l = 3 * int(rng, 1, 6), L = n * l
  const h = (2 * n + 1) * (n + 2) * int(rng, 1, n === 4 ? 2 : 4)
  const zP = (h * n) / (n + 2), zQ = (h * 2 * n) / (2 * n + 1)
  return {
    text: `Se consideră trunchiul de piramidă triunghiulară regulată $ABCA'B'C'$, în care $G$ și $G'$ sunt centrele de greutate ale bazelor $ABC$, respectiv $A'B'C'$, $AB = ${L}$ cm, $A'B' = ${l}$ cm și $GG' = ${h}$ cm. Planele $(ABC')$, $(BCA')$, $(CAB')$ au în comun un punct $P$, iar planele $(A'B'C)$, $(B'C'A)$, $(C'A'B)$ au în comun un punct $P'$, ambele pe $GG'$. Calculați $PP'$.`,
    solution: lines(
      `Fie $T$ și $T'$ mijloacele lui $AB$, respectiv $A'B'$. În trapezul $TGG'T'$ avem $GT \\parallel G'T'$ și $\\frac{GT}{G'T'} = ${n}$, iar $G'C' = 2 \\cdot G'T'$.`,
      `$P$ este intersecția lui $TC'$ cu $GG'$: $\\frac{GP}{PG'} = \\frac{GT}{G'C'} = ${frac(n, 2)}$, deci $GP = ${zP}$ cm.`,
      `$P'$ este intersecția lui $T'C$ cu $GG'$: $\\frac{GP'}{P'G'} = \\frac{GC}{G'T'} = ${2 * n}$, deci $GP' = ${zQ}$ cm.`,
      show(`PP' = ${zQ} - ${zP} = ${zQ - zP}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const R = L / S3, r = l / S3
      const A = onCircle(R, 0), B = onCircle(R, 120), C = onCircle(R, 240), C1 = onCircle(r, 240, h)
      const A1 = onCircle(r, 0, h), B1 = onCircle(r, 120, h)
      const onAxis = (a: P, b: P, c: P) => {
        const m = normal(a, b, c)
        return dot(m, a) / m[2]
      }
      return close(onAxis(A, B, C1), zP) && close(onAxis(A1, B1, C), zQ)
    },
  }
}

/** 38: half of a regular hexagon in the base of a cone (the book's answers need AB = BC = CD). */
function coneHexagon(rng: Rng): Made {
  const R = int(rng, 2, 60)
  return {
    text: `Punctele $A$, $B$, $C$, $D$ sunt, în această ordine, pe cercul bazei unui con circular drept de vârf $V$ și rază $${R}$ cm, astfel încât $AD$ este diametru, $AB = BC = CD$, iar triunghiurile $VAC$ și $VBD$ sunt echilaterale. Calculați: a) $\\cos(\\angle((VBD), (ABC)))$; b) $\\cos(\\angle((VAB), (VCD)))$.`,
    solution: lines(
      `$AB = BC = CD = ${R}$ cm, $AC = BD = ${surd(R, 1, 3)}$ cm, deci generatoarea este $${surd(R, 1, 3)}$ cm, iar $VO = ${surd(R, 1, 2)}$ cm.`,
      `a) Fie $E$ mijlocul lui $BD$: $OE = ${frac(R, 2)}$ cm și $VE = ${frac(3 * R, 2)}$ cm, iar unghiul planelor este $\\angle VEO$: $\\cos(\\angle VEO) = \\frac{OE}{VE} = \\frac{1}{3}$.`,
      `b) Fie $\\{S\\} = AB \\cap CD$: triunghiul $ASD$ este echilateral, cu latura $${2 * R}$ cm, iar $(VAB) \\cap (VCD) = VS$. $VS = \\sqrt{VO^2 + OS^2} = ${surd(R, 1, 5)}$ cm. Ducem $BT \\perp VS$ și, prin simetrie, $CT \\perp VS$.`,
      `$VB = ${surd(R, 1, 3)}$, $SB = ${R}$ cm: în triunghiul $VBS$ se obține $BT^2 = ${frac(11 * R * R, 20)}$, iar $BC = ${R}$ cm. Cu teorema cosinusului în triunghiul $BTC$:`,
      show(`\\cos(\\angle((VAB), (VCD))) = \\left|\\frac{2 \\cdot BT^2 - BC^2}{2 \\cdot BT^2}\\right| = \\frac{1}{11}`),
    ),
    noFig: true,
    verify: () => {
      const A = onCircle(R, 180), B = onCircle(R, 120), C = onCircle(R, 60), D = onCircle(R, 0), V: P = [0, 0, R * S2]
      return close(dist(V, A), dist(A, C)) && close(dist(V, B), dist(B, D)) && close(cosPP(V, B, D, A, B, C), 1 / 3) && close(cosPP(V, A, B, V, C, D), 1 / 11)
    },
  }
}

/** 39: a square with two vertices on each base circle of a cylinder. */
function squareInCylinder(rng: Rng): Made {
  const R = int(rng, 3, 20)
  const h = int(rng, 2, Math.floor(R * 1.4))
  const s2 = (h * h + 4 * R * R) / 2
  const oblique = sqrtFrac(h * h + 4 * R * R, 2)
  return {
    text: `Se consideră un cilindru circular drept cu raza $R = ${R}$ cm și înălțimea $h = ${h}$ cm. În cilindru este înscris un pătrat cu două vârfuri pe cercul unei baze și două pe cercul celeilalte baze. Determinați lungimea laturii pătratului (analizați toate situațiile).`,
    solution: lines(
      `Fie $AB$ latura cu vârfurile pe o bază și $CD$ cea de pe cealaltă bază.`,
      `**I.** Planul pătratului este paralel cu axa: $BC$ este generatoare, deci latura este $h = ${h}$ cm.`,
      `**II.** Planul pătratului este oblic: coardele $AB$ și $CD$ sunt de o parte și de alta a axei, la distanța $d$ de centrele bazelor. Atunci $l^2 = h^2 + (2d)^2$ și $d^2 = R^2 - \\frac{l^2}{4}$, deci`,
      show(`l^2 = h^2 + 4R^2 - l^2 \\Rightarrow l = \\sqrt{\\frac{h^2 + 4R^2}{2}} = ${oblique}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const l = Math.sqrt(s2)
      const d = Math.sqrt(R * R - s2 / 4)
      const A: P = [d, -l / 2, 0], B: P = [d, l / 2, 0], C: P = [-d, l / 2, h], D: P = [-d, -l / 2, h]
      const upright = Math.sqrt(R * R - (h * h) / 4)
      return close(Math.hypot(A[0], A[1]), R) && close(dist(A, B), l) && close(dist(B, C), l) && Math.abs(dot(sub(B, A), sub(C, B))) < 1e-7
        && close(dist(C, D), l) && close(Math.hypot(upright, h / 2), R)
    },
  }
}

/** A cube standing on the base of a cone, its upper vertices on the lateral surface; `tall` is h / R. */
function cubeInConeFigure(tall: number): Fig {
  const rx = 80, ry = 22, m = 16
  const H = rx * Math.min(2, Math.max(1.3, tall))
  const k = 1 / (1 + tall / S2) // the side of the cube over the height of the cone
  const base = m + H, top = base - k * H
  const rho = 1 - k
  const at = (deg: number, y: number): Pt => [m + rx + rho * rx * cosDeg(deg), y + rho * ry * Math.sin((deg * Math.PI) / 180)]
  const p: Record<string, Pt> = {
    V: [m + rx, m], O: [m + rx, base], "O'": [m + rx, top], L: [m, base], R: [m + 2 * rx, base],
    A: at(150, base), B: at(60, base), C: at(330, base), D: at(240, base),
    "A'": at(150, top), "B'": at(60, top), "C'": at(330, top), "D'": at(240, top),
  }
  return {
    w: 2 * (m + rx), h: Math.ceil(base + ry + m), p,
    l: { V: 'n', O: 'e', "O'": '', L: '', R: '', A: 'sw', B: 's', C: 'se', D: 'n', "A'": 'w', "B'": 's', "C'": 'e', "D'": 'n' },
    e: [{ at: 'O', rx, ry, back: true }, { at: "O'", rx: rho * rx, ry: rho * ry }],
    s: "L-V-R A'-B'-C'-D'-A' A-A' B-B' C-C' A-B-C",
    d: "C-D-A D-D' V-O", dot: 'O',
  }
}

/** 40: the edge of a cube inscribed in a cone. */
function cubeInCone(rng: Rng): Made {
  const book = rng() < 0.5
  let g: string, R: string, h: string, side: string, sidev: number, Rv: number, hv: number, work: string
  if (book) {
    const m = int(rng, 1, 12)
    ;[Rv, hv, sidev] = [m * S3, 3 * m, 3 * m * (S6 - 2)]
    ;[g, R, h] = [surd(2 * m, 1, 3), surd(m, 1, 3), String(3 * m)]
    side = `${3 * m === 1 ? '' : 3 * m}(\\sqrt{6} - 2)`
    work = `\\frac{l\\sqrt{2}}{2} = ${R} \\cdot \\frac{${h} - l}{${h}} \\Rightarrow l = \\frac{${surd(6 * m, 1, 3)}}{3\\sqrt{2} + 2\\sqrt{3}} = ${side}`
  } else {
    const n = int(rng, 1, 8), k = pick(rng, [1, 2, 4, 6])
    ;[Rv, hv, sidev] = [n * S2, k * n, (2 * k * n) / (k + 2)]
    ;[g, R, h] = [surd(n, 1, rootParts(k * k + 2)[1]), surd(n, 1, 2), String(k * n)]
    const [c, r] = rootParts(k * k + 2)
    g = surd(n * c, 1, r)
    side = frac(2 * k * n, k + 2)
    work = `\\frac{l\\sqrt{2}}{2} = ${R} \\cdot \\frac{${h} - l}{${h}} \\Rightarrow ${h} \\cdot l = ${2 * n} \\cdot (${h} - l) \\Rightarrow l = ${side}`
  }
  return {
    text: `Se consideră un con circular drept de vârf $V$, cu generatoarea $g = ${g}$ cm și raza $R = ${R}$ cm. În acest con se înscrie un cub $ABCDA'B'C'D'$, ca în figură, astfel încât fața $ABCD$ să fie pe baza conului, iar vârfurile $A'$, $B'$, $C'$, $D'$ pe suprafața laterală a conului. Determinați lungimea laturii cubului.`,
    solution: lines(
      `Înălțimea conului: $h = \\sqrt{g^2 - R^2} = ${h}$ cm.`,
      `Fața $A'B'C'D'$ este înscrisă în secțiunea paralelă cu baza, de rază $r = \\frac{l\\sqrt{2}}{2}$, aflată la distanța $${h} - l$ de vârf. Din asemănare, $\\frac{r}{R} = \\frac{h - l}{h}$:`,
      show(work),
      `Latura cubului este $${side}$ cm.`,
    ),
    fig: cubeInConeFigure(hv / Rv),
    verify: () => {
      const g2 = Rv * Rv + hv * hv
      const corner: P = [(sidev * S2) / 2, 0, sidev]
      return close(dist([0, 0, hv], [Rv, 0, 0]) ** 2, g2) && toLine(corner, [0, 0, hv], [Rv, 0, 0]) < 1e-7 && close(dist(corner, [0, (sidev * S2) / 2, sidev]), sidev)
    },
  }
}

export const CONTEST: { id: string; label: string; topic: 'Algebră' | 'Geometrie'; forms: Form[] }[] = [{
  id: 'viii-cm13-contest-geometry',
  label: 'Concurs (Clubul matematicienilor): geometrie',
  topic: 'Geometrie',
  forms: [
    circleTwoCases, parallelogramPlanes, coplanarEnds, tangentLine, projectedTriangle, cornerMidpoints, cubeDistance, outsideHeight,
    shortestPath, foldedRectangle, prismAngles, pointOnHeight, doubleBox, standingRectangle, raisedOverRectangle, prismRightAngle,
    isoscelesDihedral, midpointPerpendicular, rhombusDistance, squareOnParallelogram, tetrahedronDihedral, cubePiercing, prismMidEdge,
    prismPlanes, tetrahedronPoint, meanFrustum, crossedCentres, frustumPoints, coneHexagon, squareInCylinder, cubeInCone,
  ],
}]
