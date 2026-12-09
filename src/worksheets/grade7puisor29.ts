// Grade VII geometry after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Geometrie\7 Asemanarea triunghiurilor (p. 81-91)\7.1 …` and `7.2 …`, answers p. 128–129):
// lessons 7.1 (proportional segments, equidistant parallels, p. 81) and 7.2 (Thales' theorem and its converse,
// p. 81–83), together in one new kind, `vii-thales-book`, next to the old `vii-thales` of generators.ts (whose patterns
// are not repeated here: AD, DB, AE → EC; DE from the similarity; "show DE ∥ BC" with equal ratios; the perimeter of ADE;
// the ratio of areas; the triangle midline).
// Levels: 7.1 has no stars; its ex. 1–3 go to level 1 and ex. 4–6 (longer) to level 2. 7.2 by its stars: * ex. 1 b)–e),
// 2, 3 (with ex. 10, the same check) at level 1; ** ex. 4, 5, 6, 7, 8, 9 at level 2; *** ex. 30 and, since the other ***
// exercises (27–29) are proofs, the longest ** computations ex. 17, 18 (asked as a perimeter), 24 (asked as "decide
// whether", sometimes false) and 26 (Pythagoras, as the book's answer needs) at level 3. Ex. 30 uses Pythagoras too
// (the height of the triangle), as its answer (areas 45 and 39 cm²) needs.
// Left out: 7.1 ex. 6 a) and every proof of 7.2 (ex. 11–16, 19–23, 25, 27–29, ex. 18 "AD ⊥ FE"); ex. 1 a) is the old
// `vii-thales` level 1. Ex. 4 keeps the book's variants a), b), c), f) (d), e) are the same computations).
// Figures: every form draws its own, except those where the drawing is the student's task or gives the answer away:
// the sides of a triangle from their ratios (no points named), the points outside [AB] (finding where M and P lie is
// the exercise), and the "decide whether MN ∥ AC" forms (a drawing to scale would show it). No errors found in the
// book's answers (all of ex. 1–10, 17, 18, 26, 30 of 7.2 and ex. 1–6 of 7.1 recomputed).
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { frac, gcd, int, pick, shuffle, type Rng } from './tex'
import { close, lines } from './grade7puisor5'
import { along, foot, meet, plane, type Fig, type Pt } from '../models/figure'

type Pts = Record<string, Pt>
/** a length as the book writes it: 3,5 */
const n = (x: number) => String(Math.round(x * 1e4) / 1e4).replace('.', '{,}')
const T = (s: string) => `\\triangle ${s}`
const P = (s: string) => `\\mathcal{P}_{${s}}`
const cm2 = '\\text{ cm}^2'
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
/** the coefficient in front of a letter: 1 is not written */
const co = (c: number) => (c === 1 ? '' : String(c))
/** $D$, $E$ și $F$ */
const names = (xs: string[]) => xs.map((x) => `$${x}$`).join(', ').replace(/, ([^,]*)$/, ' și $1')
/** a < b written as the book writes ratios: 0,4; 0,75; 0,(3) */
function dec(p: number, q: number): string {
  const g = gcd(p, q), a = p / g, b = q / g
  let d = b
  while (d % 2 === 0) d /= 2
  while (d % 5 === 0) d /= 5
  if (d === 1) return n(a / b)
  if (b === 3) return `${Math.floor(a / 3)}{,}(${(a % 3) * 3})`
  throw new Error(`no decimal for ${p}/${q}`)
}
/** a ratio p/q as a decimal when it ends, otherwise as a fraction */
const ratio = (p: number, q: number) => {
  let d = q / gcd(p, q)
  while (d % 2 === 0) d /= 2
  while (d % 5 === 0) d /= 5
  return d === 1 ? n(p / q) : frac(p, q)
}
/** terminating with at most two decimals */
const twoDec = (x: number) => Math.abs(Math.round(x * 100) - x * 100) < 1e-7

/** a plane figure about 130 px high at most and 210 px wide */
function draw(p: Pts, more: Omit<Fig, 'w' | 'h' | 'p'> = {}): Fig {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return plane(p, Math.round(clamp(20 + 125 / aspect, 120, 210)), more)
}
/** the vertices of a triangle with BC = a, CA = b, AB = c: B and C on the bottom line */
function tri(a: number, b: number, c: number): Pts {
  const x = (c * c - b * b + a * a) / (2 * a)
  return { A: [x, Math.sqrt(Math.max(c * c - x * x, 0))], B: [0, 0], C: [a, 0] }
}
/** a triangle with AB = c, AC = b and the angle A in degrees */
function sas(c: number, b: number, deg: number): Pts {
  const a = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos((deg * Math.PI) / 180))
  return tri(a, b, c)
}
/** three sides that make a triangle which is not too flat */
const fair = (a: number, b: number, c: number) => a + b > 1.3 * c && a + c > 1.3 * b && b + c > 1.3 * a && Math.max(a, b, c) <= 2.5 * Math.min(a, b, c)
/** the parallel through X to UV, cut with the line YZ */
const par = (X: Pt, U: Pt, V: Pt, Y: Pt, Z: Pt): Pt => meet(X, [X[0] + V[0] - U[0], X[1] + V[1] - U[1]], Y, Z)
/** where the bisector of the angle A meets BC */
function bisectorFoot(A: Pt, B: Pt, C: Pt): Pt {
  const [ab, ac] = [dist(A, B), dist(A, C)]
  const dir: Pt = [A[0] + (B[0] - A[0]) / ab + (C[0] - A[0]) / ac, A[1] + (B[1] - A[1]) / ab + (C[1] - A[1]) / ac]
  return meet(A, dir, B, C)
}
const cross = (a: Pt, b: Pt, c: Pt, d: Pt) => (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])
const parallel = (a: Pt, b: Pt, c: Pt, d: Pt) => Math.abs(cross(a, b, c, d)) < 1e-9 * dist(a, b) * dist(c, d)
/** a pleasant triangle, when the statement gives no sides */
const SHAPE = (): Pts => ({ A: [2.2, 4], B: [0, 0], C: [6, 0] })
/** two coprime whole numbers, both at most `hi`, the first one different from the second */
function coprime(rng: Rng, lo: number, hi: number): [number, number] {
  let p: number, q: number
  do { [p, q] = [int(rng, lo, hi), int(rng, lo, hi)] } while (p === q || gcd(p, q) !== 1)
  return [p, q]
}

// ───────────────────────────── level 1 ─────────────────────────────

/** 7.1, p. 81, ex. 1: the sides of a triangle directly proportional to three numbers, from the perimeter */
export function sidesProportional(rng: Rng): Made {
  let p: number, q: number, r: number
  do { [p, q, r] = [int(rng, 2, 12), int(rng, 2, 12), int(rng, 2, 12)] } while (new Set([p, q, r]).size < 3 || p + q + r <= 2 * Math.max(p, q, r) + 1)
  const k = int(rng, 2, 15) + (rng() < 0.3 ? 0.5 : 0)
  const s = p + q + r, per = k * s
  const named = rng() < 0.5
  const [x, y, z] = named ? [p, q, r] : [p, q, r].sort((a, b) => a - b)
  const [u, v, w] = named ? ['AB', 'BC', 'AC'] : ['a', 'b', 'c']
  return {
    text: named
      ? `Laturile $AB$, $BC$ și $AC$ ale triunghiului $ABC$ sunt direct proporționale cu numerele $${x}$, $${y}$ și $${z}$, iar perimetrul triunghiului este de $${n(per)}$ cm. Aflați lungimile laturilor.`
      : `Aflați lungimile laturilor unui triunghi cu perimetrul de $${n(per)}$ cm, știind că sunt direct proporționale cu numerele $${x}$, $${y}$ și $${z}$.`,
    solution: lines(
      named ? '' : 'Notăm laturile cu $a$, $b$, $c$.',
      `Laturile sunt direct proporționale cu $${x}$, $${y}$, $${z}$: $\\frac{${u}}{${x}} = \\frac{${v}}{${y}} = \\frac{${w}}{${z}} = k$, deci $${u} = ${x}k$, $${v} = ${y}k$, $${w} = ${z}k$.`,
      `Perimetrul: $${x}k + ${y}k + ${z}k = ${s}k = ${n(per)}$, deci $k = ${n(per)} : ${s} = ${n(k)}$.`,
      `$${u} = ${x} \\cdot ${n(k)} = ${n(x * k)}$ cm, $${v} = ${y} \\cdot ${n(k)} = ${n(y * k)}$ cm, $${w} = ${z} \\cdot ${n(k)} = ${n(z * k)}$ cm.`,
    ),
    verify: () => {
      const L = [x * k, y * k, z * k]
      return close(L[0] + L[1] + L[2], per) && L.every((l, i) => l < L[(i + 1) % 3] + L[(i + 2) % 3]) && close(L[0] * y, L[1] * x) && close(L[1] * z, L[2] * y)
    },
    noFig: true,
  }
}

/** 7.1, p. 81, ex. 2 and 3: a point divides a side in a given ratio */
export function pointOnSide(rng: Rng): Made {
  const v = int(rng, 0, 2)
  let p: number, q: number
  do { [p, q] = [int(rng, 1, 9), v === 0 ? 1 : int(rng, 2, 9)] } while (p === q || gcd(p, q) !== 1)
  const u = rng() < 0.5 ? int(rng, 1, 6) : int(rng, 5, 40) / 10
  const L = (p + q) * u, bd = p * u, dc = q * u
  const cond = v === 0 ? `$BD = ${p} \\cdot DC$` : v === 1 ? `$\\frac{BD}{DC} = \\frac{${p}}{${q}}$` : `$\\frac{BD}{BC} = ${frac(p, p + q)}$`
  // the drawing keeps D away from B and C (1 : 9 would put the letters on top of each other)
  const sh = SHAPE(), D = along(sh.B, sh.C, clamp(p / (p + q), 0.2, 0.8))
  return {
    text: `Pe latura $BC$ a triunghiului $ABC$, cu $BC = ${n(L)}$ cm, se ia punctul $D$ astfel încât ${cond}. Aflați lungimile segmentelor $[BD]$ și $[DC]$.`,
    solution: v === 2
      ? lines(
        `$BD = ${frac(p, p + q)} \\cdot BC = ${frac(p, p + q)} \\cdot ${n(L)} = ${n(bd)}$ cm.`,
        `Cum $D \\in [BC]$: $DC = BC - BD = ${n(L)} - ${n(bd)} = ${n(dc)}$ cm.`,
      )
      : lines(
        `Segmentele $BD$ și $DC$ sunt direct proporționale cu $${p}$ și $${q}$: $BD = ${co(p)}k$, $DC = ${co(q)}k$.`,
        `Cum $D \\in [BC]$: $BD + DC = BC$, deci $${p + q}k = ${n(L)}$ și $k = ${n(u)}$.`,
        `$BD = ${n(bd)}$ cm și $DC = ${n(dc)}$ cm.`,
      ),
    verify: () => close(bd + dc, L) && close(bd * q, dc * p) && close(dist([0, 0], along([0, 0], [L, 0], p / (p + q))), bd),
    fig: draw({ ...sh, D }, { s: 'A-B-C-A', dot: 'D' }),
  }
}

/** 7.2, p. 81, ex. 1 b)–e): Thales' theorem, the unknown segment found from the others in four ways */
export function thalesMissing(rng: Rng): Made {
  let am: number, mb: number, an: number, nc: number
  for (;;) {
    am = int(rng, 2, 12); mb = int(rng, 2, 12)
    const g = gcd(am, mb), a1 = am / g, b1 = mb / g
    if (Math.max(a1, b1) > 8) continue
    const s = int(rng, 1, Math.floor(30 / Math.max(a1, b1)))
    an = a1 * s; nc = b1 * s
    const r = (an + nc) / (am + mb)
    if (r >= 0.45 && r <= 2.2 && an + nc > 2) break
  }
  const ab = am + mb, ac = an + nc
  const v = pick(rng, ['b', 'c', 'd', 'e'] as const)
  const head = `În $${T('ABC')}$ se duce $MN \\parallel BC$, $M \\in [AB]$, $N \\in [AC]$. `
  const text = {
    b: `Aflați $NC$ dacă $AM = ${am}$ cm, $AB = ${ab}$ cm, $AN = ${an}$ cm.`,
    c: `Aflați $AN$ dacă $MB = ${mb}$ cm, $AB = ${ab}$ cm, $NC = ${nc}$ cm.`,
    d: `Aflați $NC$ dacă $AB = ${ab}$ cm, $MB = ${mb}$ cm, $AN = ${an}$ cm.`,
    e: `Aflați $AN$ și $NC$ dacă $MB = ${mb}$ cm, $MA = ${am}$ cm, $AC = ${ac}$ cm.`,
  }[v]
  const thales = 'Din teorema lui Thales ($MN \\parallel BC$): $\\frac{AM}{MB} = \\frac{AN}{NC}$'
  const solution = {
    b: lines(`$MB = AB - AM = ${ab} - ${am} = ${mb}$ cm.`, `${thales}, adică $\\frac{${am}}{${mb}} = \\frac{${an}}{NC}$, deci $NC = \\frac{${mb} \\cdot ${an}}{${am}} = ${nc}$ cm.`),
    c: lines(`$AM = AB - MB = ${ab} - ${mb} = ${am}$ cm.`, `${thales}, adică $\\frac{${am}}{${mb}} = \\frac{AN}{${nc}}$, deci $AN = \\frac{${am} \\cdot ${nc}}{${mb}} = ${an}$ cm.`),
    d: lines(`$AM = AB - MB = ${ab} - ${mb} = ${am}$ cm.`, `${thales}, adică $\\frac{${am}}{${mb}} = \\frac{${an}}{NC}$, deci $NC = \\frac{${mb} \\cdot ${an}}{${am}} = ${nc}$ cm.`),
    e: lines(
      `$AB = AM + MB = ${am} + ${mb} = ${ab}$ cm.`,
      `Din teorema lui Thales ($MN \\parallel BC$): $\\frac{AM}{AB} = \\frac{AN}{AC}$, adică $\\frac{${am}}{${ab}} = \\frac{AN}{${ac}}$, deci $AN = \\frac{${am} \\cdot ${ac}}{${ab}} = ${an}$ cm.`,
      `$NC = AC - AN = ${ac} - ${an} = ${nc}$ cm.`,
    ),
  }[v]
  const p = sas(ab, ac, int(rng, 55, 75))
  const M = along(p.A, p.B, am / ab), N = par(M, p.B, p.C, p.A, p.C)
  return {
    text: head + text,
    solution,
    verify: () => close(dist(p.A, N), an) && close(dist(N, p.C), nc),
    fig: draw({ ...p, M, N }, { s: 'A-B-C-A M-N' }),
  }
}

/** 7.2, p. 81, ex. 2: the bisector theorem */
export function bisectorSegments(rng: Rng): Made {
  let b1: number, c1: number, u: number, w: number, a: number, b: number, c: number
  do {
    [b1, c1] = coprime(rng, 1, 7); w = int(rng, 1, 6); u = int(rng, 1, 10)
    a = (b1 + c1) * u; b = b1 * w; c = c1 * w
  } while (!fair(a, b, c) || Math.max(a, b, c) > 40)
  const p = tri(a, b, c), D = bisectorFoot(p.A, p.B, p.C)
  return {
    text: rng() < 0.5
      ? `Să se afle segmentele $BD$ și $DC$ pe care le determină bisectoarea $AD$ a unghiului $A$ pe latura $BC$ a $${T('ABC')}$, dacă $AB = ${c}$ cm, $AC = ${b}$ cm, $BC = ${a}$ cm.`
      : `În triunghiul $ABC$ cu $AB = ${c}$ cm, $AC = ${b}$ cm și $BC = ${a}$ cm, bisectoarea unghiului $BAC$ intersectează latura $BC$ în $D$. Aflați lungimile segmentelor $BD$ și $DC$.`,
    solution: lines(
      `Din teorema bisectoarei: $\\frac{BD}{DC} = \\frac{AB}{AC} = \\frac{${c}}{${b}}${c === c1 ? '' : ` = ${frac(c, b)}`}$, deci $BD = ${co(c1)}k$, $DC = ${co(b1)}k$.`,
      `Cum $BD + DC = BC$: $${b1 + c1}k = ${a}$, deci $k = ${u}$.`,
      `$BD = ${c1 * u}$ cm și $DC = ${b1 * u}$ cm.`,
    ),
    verify: () => close(dist(p.B, D), c1 * u) && close(dist(D, p.C), b1 * u),
    fig: draw({ ...p, D }, { s: 'A-B-C-A A-D', ang: ['BAD', 'DAC'] }),
  }
}

/** 7.2, p. 81–82, ex. 3 and 10: decide whether MN ∥ AC, from lengths or ratios (sometimes it is not) */
export function reciprocalCheck(rng: Rng): Made {
  let ma: number, mb: number, nb: number, nc: number
  for (;;) {
    ma = int(rng, 2, 12); mb = int(rng, 2, 12)
    if (ma === mb) continue
    const g = gcd(ma, mb), a1 = ma / g, m1 = mb / g
    if (Math.max(a1, m1) > 8) continue
    const s = int(rng, 1, Math.floor(24 / Math.max(a1, m1)))
    nb = m1 * s; nc = a1 * s
    if (rng() < 0.5) nc += pick(rng, [-2, -1, 1, 2])
    if (nc >= 1 && nb >= 1 && nb + nc >= 4) break
  }
  const ab = ma + mb, bc = nb + nc
  const v = int(rng, 0, 3)
  const data = [
    `$MA = ${ma}$ cm, $MB = ${mb}$ cm, $NC = ${nc}$ cm, $NB = ${nb}$ cm`,
    `$AB = ${ab}$ cm, $MA = ${ma}$ cm, $BC = ${bc}$ cm, $BN = ${nb}$ cm`,
    `$AM = ${ma}$ cm, $MB = ${mb}$ cm, $BC = ${bc}$ cm, $NC = ${nc}$ cm`,
    `$MA = ${ma}$ cm, $MB = ${mb}$ cm și $\\frac{BN}{BC} = ${frac(nb, bc)}$`,
  ][v]
  const first = [
    `$AB = MA + MB = ${ab}$ cm, $BC = NB + NC = ${bc}$ cm.`,
    `$MB = AB - MA = ${mb}$ cm.`,
    `$AB = AM + MB = ${ab}$ cm.`,
    `$AB = MA + MB = ${ab}$ cm.`,
  ][v]
  const [r1, r2] = [frac(mb, ab), frac(nb, bc)]
  const yes = r1 === r2
  return {
    text: `Cercetați dacă $AC \\parallel MN$ în $${T('ABC')}$, $M \\in (AB)$, $N \\in (BC)$, știind că ${data}.`,
    solution: lines(
      first,
      `$\\frac{BM}{BA} = \\frac{${mb}}{${ab}}${mb / gcd(mb, ab) === mb ? '' : ` = ${r1}`}$ și $\\frac{BN}{BC} = ${v === 3 ? r2 : `\\frac{${nb}}{${bc}}${nb / gcd(nb, bc) === nb ? '' : ` = ${r2}`}`}$.`,
      yes
        ? 'Rapoartele sunt egale, deci, din reciproca teoremei lui Thales (în $\\triangle ABC$), $MN \\parallel AC$.'
        : 'Rapoartele sunt diferite. Dacă ar fi $MN \\parallel AC$, din teorema lui Thales rapoartele ar fi egale; deci $MN$ nu este paralelă cu $AC$.',
    ),
    verify: () => {
      const B: Pt = [0, 0], C: Pt = [bc, 0], A: Pt = [ab * Math.cos(1.1), ab * Math.sin(1.1)]
      const M = along(B, A, mb / ab), N = along(B, C, nb / bc)
      return parallel(M, N, A, C) === yes && (mb * nc === ma * nb) === yes
    },
    noFig: true,
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** 7.1, p. 81, ex. 4: two points outside [AB], given by ratios, and the distance between them */
export function outsidePoints(rng: Rng): Made {
  let r1: number, s1: number, r2: number, s2: number
  do { s1 = int(rng, 2, 6); r1 = int(rng, 1, s1 - 1); s2 = int(rng, 2, 6); r2 = int(rng, 1, s2 - 1) } while (gcd(r1, s1) !== 1 || gcd(r2, s2) !== 1)
  const d1 = s1 - r1, d2 = s2 - r2, m = (d1 * d2) / gcd(d1, d2)
  let L: number
  do { L = (m * int(rng, 1, 30)) / (rng() < 0.5 ? 1 : 10) } while (L < 3 || L > 30)
  const ma = (L * r1) / d1, pb = (L * r2) / d2, mp = ma + L + pb
  return {
    text: `Pe dreapta $AB$, suport al laturii $[AB]$ a triunghiului $ABC$, se iau punctele $M$ și $P$ astfel încât $M, P \\notin [AB]$, $\\frac{MA}{MB} = \\frac{${r1}}{${s1}}$ și $\\frac{PB}{PA} = \\frac{${r2}}{${s2}}$. Știind că $AB = ${n(L)}$ cm, aflați lungimea lui $[MP]$.`,
    solution: lines(
      `Cum $MA < MB$ și $M \\notin [AB]$, punctul $M$ se află pe prelungirea segmentului $[AB]$ dincolo de $A$, deci $MB = MA + AB$.`,
      `Din $\\frac{MA}{MB} = \\frac{${r1}}{${s1}}$: $MA = ${co(r1)}k$, $MB = ${s1}k$, iar $AB = MB - MA = ${co(d1)}k = ${n(L)}$, deci $k = ${n(L / d1)}$ și $MA = ${n(ma)}$ cm.`,
      `Cum $PB < PA$ și $P \\notin [AB]$, punctul $P$ se află pe prelungirea segmentului $[AB]$ dincolo de $B$, deci $PA = PB + AB$.`,
      `Din $\\frac{PB}{PA} = \\frac{${r2}}{${s2}}$: $PB = ${co(r2)}t$, $PA = ${s2}t$, iar $AB = PA - PB = ${co(d2)}t = ${n(L)}$, deci $t = ${n(L / d2)}$ și $PB = ${n(pb)}$ cm.`,
      `$MP = MA + AB + PB = ${n(ma)} + ${n(L)} + ${n(pb)} = ${n(mp)}$ cm.`,
    ),
    verify: () => {
      const A = 0, B = L, M = A - ma, Pp = B + pb
      return close(Math.abs(M - A) * s1, Math.abs(M - B) * r1) && close(Math.abs(Pp - B) * s2, Math.abs(Pp - A) * r2) && close(Pp - M, mp)
    },
    noFig: true,
  }
}

/** 7.1, p. 81, ex. 5: equal parts on AB, parallels to BC, the segments they cut on AC */
export function equalParts(rng: Rng): Made {
  const k = int(rng, 3, 6)
  const onAB = 'DEFGH'.slice(0, k - 1).split(''), onAC = 'MNPRS'.slice(0, k - 1).split('')
  const u = rng() < 0.5 ? int(rng, 1, 8) : int(rng, 11, 49) / 10
  const ac = k * u
  const seqB = ['A', ...onAB, 'B'], seqC = ['A', ...onAC, 'C']
  const pairs: [number, number][] = []
  for (let i = 0; i < k; i++) for (let j = i + 1; j <= k; j++) if (!(i === 0 && j === k) && !(i === 0 && j === 1)) pairs.push([i, j])
  const asked: [number, number][] = [[0, 1], ...shuffle(rng, pairs).slice(0, k === 3 ? 2 : 3)]
  const seg = ([i, j]: [number, number]) => seqC[i] + seqC[j]
  const sh = SHAPE()
  const ptsB = onAB.map((_, i) => along(sh.A, sh.B, (i + 1) / k))
  const ptsC = ptsB.map((X) => par(X, sh.B, sh.C, sh.A, sh.C))
  const pts: Pts = { ...sh }
  onAB.forEach((x, i) => { pts[x] = ptsB[i]; pts[onAC[i]] = ptsC[i] })
  const eqs = (seq: string[]) => seq.slice(1).map((x, i) => seq[i] + x).join(' = ')
  return {
    text: `Pe latura $AB$ a triunghiului $ABC$ cu $AC = ${n(ac)}$ cm se iau punctele ${names(onAB)} astfel încât $${eqs(seqB)}$. Se duc $${onAB.map((x, i) => x + onAC[i]).join(' \\parallel ')} \\parallel BC$, unde ${names(onAC)} se află pe segmentul $AC$. Aflați lungimile segmentelor ${names(asked.map(seg))}.`,
    solution: lines(
      `Prin $A$ ducem paralela $d$ la $BC$. Dreptele ${names(['d', ...onAB.map((x, i) => x + onAC[i]), 'BC'])} sunt paralele și determină pe secanta $AB$ segmente congruente: $${eqs(seqB)}$.`,
      `Din teorema paralelelor echidistante, ele determină segmente congruente și pe secanta $AC$: $${eqs(seqC)} = \\frac{AC}{${k}} = \\frac{${n(ac)}}{${k}} = ${n(u)}$ cm.`,
      asked.map(([i, j]) => j - i === 1 ? `$${seg([i, j])} = ${n(u)}$ cm` : `$${seg([i, j])} = ${j - i} \\cdot ${n(u)} = ${n((j - i) * u)}$ cm`).join(', ') + '.',
    ),
    verify: () => {
      const at = (i: number) => (i === 0 ? sh.A : i === k ? sh.C : ptsC[i - 1])
      const scale = ac / dist(sh.A, sh.C)
      return asked.every(([i, j]) => close(dist(at(i), at(j)) * scale, (j - i) * u))
    },
    fig: draw(pts, { s: ['A-B-C-A', ...onAB.map((x, i) => `${x}-${onAC[i]}`)].join(' ') }),
  }
}

/** 7.1, p. 81, ex. 6 b): a trapezoid, its leg cut in three equal parts, the parallels to the bases */
export function trapezoidThirds(rng: Rng): Made {
  let ab: number, cd: number
  do { ab = int(rng, 2, 20); cd = int(rng, 4, 40) } while (cd - ab < 3 || (cd - ab) % 3 !== 0 || cd > 5 * ab)
  const mp = (2 * ab + cd) / 3, nr = (ab + 2 * cd) / 3
  const back = rng() < 0.4
  const h = 0.45 * cd, left = 0.35 * (cd - ab)
  const p: Pts = { D: [0, 0], C: [cd, 0], A: [left, h], B: [left + ab, h] }
  const M = along(p.A, p.D, 1 / 3), N = along(p.A, p.D, 2 / 3)
  const Pq = par(M, p.A, p.B, p.B, p.C), R = par(N, p.A, p.B, p.B, p.C)
  const head = 'În trapezul $ABCD$ cu $AB \\parallel CD$ se iau punctele $M$ și $N$ pe latura $AD$ astfel încât $AM = MN = ND$. Se duc $MP \\parallel NR \\parallel AB$, unde $P, R \\in [BC]$. '
  return {
    text: head + (back
      ? `Știind că $MP = ${n(mp)}$ cm și $NR = ${n(nr)}$ cm, aflați lungimile bazelor $AB$ și $CD$.`
      : `Știind că $AB = ${ab}$ cm și $CD = ${cd}$ cm, aflați lungimile segmentelor $MP$ și $NR$.`),
    solution: lines(
      'Dreptele $AB$, $MP$, $NR$, $CD$ sunt paralele și determină pe secanta $AD$ segmente congruente, deci, din teorema paralelelor echidistante, și pe secanta $BC$: $BP = PR = RC$.',
      'Atunci $MP$ este linie mijlocie în trapezul $ABRN$ ($M$, $P$ sunt mijloacele laturilor $AN$, $BR$): $MP = \\frac{AB + NR}{2}$, iar $NR$ este linie mijlocie în trapezul $MPCD$: $NR = \\frac{MP + CD}{2}$.',
      back
        ? `$AB = 2 \\cdot MP - NR = ${n(2 * mp)} - ${n(nr)} = ${ab}$ cm și $CD = 2 \\cdot NR - MP = ${n(2 * nr)} - ${n(mp)} = ${cd}$ cm.`
        : lines(
          `Notăm $MP = x$, $NR = y$: $2x = ${ab} + y$ și $2y = x + ${cd}$.`,
          `Din prima, $y = 2x - ${ab}$; înlocuim: $4x - ${2 * ab} = x + ${cd}$, deci $3x = ${2 * ab + cd}$, $x = ${n(mp)}$.`,
          `$MP = ${n(mp)}$ cm și $NR = 2 \\cdot ${n(mp)} - ${ab} = ${n(nr)}$ cm.`,
        ),
    ),
    verify: () => close(dist(M, Pq), mp) && close(dist(N, R), nr) && close(dist(p.B, Pq), dist(R, p.C)),
    fig: draw({ ...p, M, N, P: Pq, R }, { s: 'A-B-C-D-A M-P N-R' }),
  }
}

/** 7.2, p. 82, ex. 4 a), b), c), f): three parallels AB ∥ FH ∥ DE cut CA and CB in proportional segments */
export function threeParallels(rng: Rng): Made {
  let b: number[], s: number, r: number
  do { b = [int(rng, 1, 5), int(rng, 1, 5), int(rng, 1, 5)]; s = int(rng, 1, 4); r = int(rng, 1, 4) } while (Math.max(s, r) > 2 * Math.min(s, r) || (s === r && rng() < 0.7) || gcd(gcd(b[0], b[1]), b[2]) !== 1)
  const [dc, fd, af] = b.map((x) => x * s), [ec, he, bh] = b.map((x) => x * r)
  const ca = dc + fd + af, cb = ec + he + bh
  const v = pick(rng, ['a', 'b', 'c', 'f'] as const)
  const prop = 'Dreptele paralele $AB$, $FH$, $DE$ determină pe secantele $CA$ și $CB$ segmente proporționale (teorema lui Thales): $\\frac{CD}{CE} = \\frac{DF}{EH} = \\frac{FA}{HB}$'
  const text = {
    a: `Aflați $HE$ și $BH$ dacă $DC = ${dc}$ cm, $FD = ${fd}$ cm, $AF = ${af}$ cm, $EC = ${ec}$ cm.`,
    b: `Aflați $BH$ și $EC$ dacă $AF = ${af}$ cm, $FD = ${fd}$ cm, $DC = ${dc}$ cm, $HE = ${he}$ cm.`,
    c: `Aflați $AF$, $FD$ și $BH$ dacă $AD = ${af + fd}$ cm, $DC = ${dc}$ cm, $EC = ${ec}$ cm, $HE = ${he}$ cm.`,
    f: `Aflați $AF$, $FD$ și $DC$ dacă $AC = ${ca}$ cm, $BH = ${bh}$ cm, $HE = ${he}$ cm, $EC = ${ec}$ cm.`,
  }[v]
  const solution = {
    a: lines(`${prop}, adică $\\frac{${dc}}{${ec}} = \\frac{${fd}}{EH} = \\frac{${af}}{HB}$.`, `$HE = \\frac{${fd} \\cdot ${ec}}{${dc}} = ${he}$ cm și $BH = \\frac{${af} \\cdot ${ec}}{${dc}} = ${bh}$ cm.`),
    b: lines(`${prop}, adică $\\frac{${dc}}{CE} = \\frac{${fd}}{${he}} = \\frac{${af}}{HB}$.`, `$EC = \\frac{${dc} \\cdot ${he}}{${fd}} = ${ec}$ cm și $BH = \\frac{${af} \\cdot ${he}}{${fd}} = ${bh}$ cm.`),
    c: lines(
      `${prop}, adică $\\frac{${dc}}{${ec}} = \\frac{DF}{${he}} = \\frac{FA}{HB}$.`,
      `$FD = \\frac{${dc} \\cdot ${he}}{${ec}} = ${fd}$ cm, $AF = AD - FD = ${af + fd} - ${fd} = ${af}$ cm, iar $BH = \\frac{${af} \\cdot ${ec}}{${dc}} = ${bh}$ cm.`,
    ),
    f: lines(
      `$BC = BH + HE + EC = ${bh} + ${he} + ${ec} = ${cb}$ cm.`,
      `${prop} $= \\frac{CA}{CB} = \\frac{${ca}}{${cb}}${ca / gcd(ca, cb) === ca ? '' : ` = ${frac(ca, cb)}`}$.`,
      `$AF = \\frac{${bh} \\cdot ${ca}}{${cb}} = ${af}$ cm, $FD = \\frac{${he} \\cdot ${ca}}{${cb}} = ${fd}$ cm, $DC = \\frac{${ec} \\cdot ${ca}}{${cb}} = ${dc}$ cm.`,
    ),
  }[v]
  const t = (int(rng, 55, 75) * Math.PI) / 180
  const C: Pt = [0, 0], B: Pt = [cb, 0], A: Pt = [ca * Math.cos(t), ca * Math.sin(t)]
  const D = along(C, A, dc / ca), F = along(C, A, (dc + fd) / ca)
  const E = par(D, A, B, C, B), H = par(F, A, B, C, B)
  return {
    text: `În $${T('ABC')}$ se duc $AB \\parallel FH \\parallel DE$, $F, D \\in [AC]$, $H, E \\in [BC]$. ${text}`,
    solution,
    verify: () => close(dist(C, E), ec) && close(dist(E, H), he) && close(dist(H, B), bh),
    fig: draw({ A, B, C, D, E, F, H }, { s: 'A-B-C-A F-H D-E' }),
  }
}

/** 7.2, p. 82, ex. 5: MN ∥ BC and NP ∥ AB, the parallelogram MNPB */
export function twoParallels(rng: Rng): Made {
  let p: number, q: number, al: number, be: number, ga: number
  do {
    q = int(rng, 3, 6); p = int(rng, 1, q - 1)
    al = int(rng, 1, 8); be = int(rng, 1, 8); ga = int(rng, 1, 8)
  } while (gcd(p, q) !== 1 || !fair(q * al, q * be, q * ga) || q * Math.max(al, be, ga) > 40)
  const [a, b, c] = [q * al, q * be, q * ga]
  const am = p * ga, mb = (q - p) * ga, an = p * be, nc = (q - p) * be, bp = p * al, pc = (q - p) * al
  const v = pick(rng, ['a', 'b', 'c'] as const)
  const text = {
    a: `Aflați $AN$, $NC$, $BP$, $MN$ și $NP$ dacă $AM = ${am}$ cm, $MB = ${mb}$ cm, $AC = ${b}$ cm, $PC = ${pc}$ cm.`,
    b: `Aflați $AM$, $BP$ și $PC$ dacă $MB = ${mb}$ cm, $AN = ${an}$ cm, $AC = ${b}$ cm, $BC = ${a}$ cm.`,
    c: `Aflați $AM$, $MB$ și $BP$ dacă $MN = ${bp}$ cm, $NP = ${mb}$ cm, $PC = ${pc}$ cm.`,
  }[v]
  const parallelogram = '$MNPB$ are laturile opuse paralele ($MN \\parallel BP$, $NP \\parallel MB$), deci este paralelogram'
  const solution = {
    a: lines(
      `Din $MN \\parallel BC$ (teorema lui Thales în $${T('ABC')}$): $\\frac{AM}{AB} = \\frac{AN}{AC}$, cu $AB = ${am} + ${mb} = ${c}$ cm, deci $AN = \\frac{${am} \\cdot ${b}}{${c}} = ${an}$ cm și $NC = ${b} - ${an} = ${nc}$ cm.`,
      `Din $NP \\parallel AB$: $\\frac{CN}{NA} = \\frac{CP}{PB}$, deci $BP = \\frac{${an} \\cdot ${pc}}{${nc}} = ${bp}$ cm.`,
      `${parallelogram}: $MN = BP = ${bp}$ cm și $NP = MB = ${mb}$ cm.`,
    ),
    b: lines(
      `$NC = AC - AN = ${b} - ${an} = ${nc}$ cm.`,
      `Din $MN \\parallel BC$: $\\frac{AM}{MB} = \\frac{AN}{NC}$, deci $AM = \\frac{${mb} \\cdot ${an}}{${nc}} = ${am}$ cm.`,
      `Din $NP \\parallel AB$: $\\frac{CP}{CB} = \\frac{CN}{CA}$, deci $PC = \\frac{${a} \\cdot ${nc}}{${b}} = ${pc}$ cm și $BP = BC - PC = ${a} - ${pc} = ${bp}$ cm.`,
    ),
    c: lines(
      `${parallelogram}: $BP = MN = ${bp}$ cm și $MB = NP = ${mb}$ cm.`,
      `Din $MN \\parallel BC$ și $NP \\parallel AB$ (teorema lui Thales de două ori): $\\frac{AM}{MB} = \\frac{AN}{NC} = \\frac{BP}{PC}$.`,
      `Deci $\\frac{AM}{${mb}} = \\frac{${bp}}{${pc}}$ și $AM = \\frac{${mb} \\cdot ${bp}}{${pc}} = ${am}$ cm.`,
    ),
  }[v]
  const t = tri(a, b, c)
  const M = along(t.A, t.B, am / c), N = par(M, t.B, t.C, t.A, t.C), Pq = par(N, t.A, t.B, t.B, t.C)
  return {
    text: `În triunghiul $ABC$ se dau $MN \\parallel BC$, $NP \\parallel AB$, $M \\in [AB]$, $N \\in [AC]$, $P \\in [BC]$. ${text}`,
    solution,
    verify: () => close(dist(t.A, N), an) && close(dist(N, t.C), nc) && close(dist(t.B, Pq), bp) && close(dist(M, N), bp) && close(dist(N, Pq), mb) && close(dist(Pq, t.C), pc),
    fig: draw({ ...t, M, N, P: Pq }, { s: 'A-B-C-A M-N-P' }),
  }
}

/** ratios that end, for the statements with a decimal ratio */
const DECIMALS: [number, number][] = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [3, 10], [7, 10]]

/** 7.2, p. 82, ex. 7: M and N beyond B and C, on the half-lines AB and AC, MN ∥ BC */
export function beyondVertex(rng: Rng): Made {
  const v = pick(rng, ['a', 'b', 'c', 'd'] as const)
  let ab: number, bm: number, ac: number, cn: number, text: string, solution: string
  const thales = 'Cum $MN \\parallel BC$, din teorema lui Thales în $\\triangle AMN$'
  if (v === 'a' || v === 'b') {
    let c1: number, m1: number
    do { ab = int(rng, 3, 15); bm = int(rng, 2, 12); c1 = ab / gcd(ab, bm); m1 = bm / gcd(ab, bm) } while (Math.max(c1, m1) > 8)
    const w = int(rng, 1, Math.max(1, Math.floor(20 / c1)))
    ac = c1 * w; cn = m1 * w
    if (ac < 2) { ac *= 3; cn *= 3 }
    const am = ab + bm, an = ac + cn
    if (v === 'a') {
      text = `Aflați $CN$ dacă $AB = ${ab}$ cm, $BM = ${bm}$ cm, $AC = ${ac}$ cm.`
      solution = `${thales}: $\\frac{AB}{BM} = \\frac{AC}{CN}$, adică $\\frac{${ab}}{${bm}} = \\frac{${ac}}{CN}$, deci $CN = \\frac{${bm} \\cdot ${ac}}{${ab}} = ${cn}$ cm.`
    } else {
      text = `Aflați $AC$ dacă $AB = ${ab}$ cm, $BM = ${bm}$ cm, $AN = ${an}$ cm.`
      solution = lines(`$AM = AB + BM = ${ab} + ${bm} = ${am}$ cm.`, `${thales}: $\\frac{AB}{AM} = \\frac{AC}{AN}$, adică $\\frac{${ab}}{${am}} = \\frac{AC}{${an}}$, deci $AC = \\frac{${ab} \\cdot ${an}}{${am}} = ${ac}$ cm.`)
    }
  } else if (v === 'c') {
    const [p, q] = pick(rng, DECIMALS)
    const an = int(rng, 6, 40)
    ac = (an * p) / q; cn = an - ac
    ab = clamp(ac * (0.7 + 0.6 * rng()), 2, 60); bm = (ab * (q - p)) / p
    text = `Aflați $AC$ dacă $\\frac{AB}{AM} = ${dec(p, q)}$ și $AN = ${an}$ cm.`
    solution = `${thales}: $\\frac{AC}{AN} = \\frac{AB}{AM} = ${dec(p, q)}$, deci $AC = ${dec(p, q)} \\cdot ${an} = ${n(ac)}$ cm.`
  } else {
    const [p, q] = pick(rng, DECIMALS.filter(([x, y]) => 2 * x < y))
    const w = int(rng, 1, Math.max(1, Math.floor(30 / (q - p))))
    ab = (q - p) * w; bm = p * w
    ac = ab * (0.7 + 0.6 * rng()); cn = (ac * p) / (q - p)
    text = `Aflați $MB$ dacă $\\frac{CN}{AN} = ${dec(p, q)}$ și $AB = ${ab}$ cm.`
    solution = lines(
      `${thales}: $\\frac{BM}{AM} = \\frac{CN}{AN} = ${dec(p, q)} = ${frac(p, q)}$.`,
      `Deci $BM = ${co(p)}k$, $AM = ${q}k$ și $AB = AM - BM = ${co(q - p)}k = ${ab}$, de unde $k = ${w}$ și $MB = ${p * w}$ cm.`,
    )
  }
  const t = sas(ab, ac, int(rng, 50, 70))
  const M = along(t.A, t.B, (ab + bm) / ab), N = par(M, t.B, t.C, t.A, t.C)
  const want = { a: cn, b: ac, c: ac, d: bm }[v]
  return {
    text: `Fie $${T('ABC')}$ și $M \\in (AB$, $B \\in [AM]$, $N \\in (AC$, $C \\in [AN]$, cu $MN \\parallel BC$. ${text}`,
    solution,
    verify: () => close({ a: dist(t.C, N), b: dist(t.A, t.C), c: dist(t.A, t.C), d: dist(t.B, M) }[v], want) && close(dist(t.C, N), cn),
    fig: draw({ ...t, M, N }, { s: 'A-M-N-A B-C' }),
  }
}

/** 7.2, p. 82, ex. 8: B between A and M and between C and N, MN ∥ AC */
export function crossedVertex(rng: Rng): Made {
  const v = pick(rng, ['a', 'b', 'c'] as const)
  let ab: number, bm: number, bc: number, nb: number, text: string, solution: string
  const thales = 'Dreptele $AM$ și $CN$ se intersectează în $B$, iar $MN \\parallel AC$, deci paralela $MN$ determină pe ele segmente proporționale (teorema lui Thales): $\\frac{BM}{BA} = \\frac{BN}{BC}$'
  if (v !== 'c') {
    let c1: number, m1: number
    do { ab = int(rng, 3, 15); bm = int(rng, 2, 12); c1 = ab / gcd(ab, bm); m1 = bm / gcd(ab, bm) } while (Math.max(c1, m1) > 8 || bm >= ab * 1.2)
    const w = int(rng, Math.ceil(3 / c1), Math.max(Math.ceil(3 / c1), Math.floor(24 / c1)))
    bc = c1 * w; nb = m1 * w
    if (v === 'a') {
      text = `Aflați $NB$ dacă $AB = ${ab}$ cm, $BM = ${bm}$ cm, $BC = ${bc}$ cm.`
      solution = `${thales}, adică $\\frac{${bm}}{${ab}} = \\frac{NB}{${bc}}$, deci $NB = \\frac{${bm} \\cdot ${bc}}{${ab}} = ${nb}$ cm.`
    } else {
      const am = ab + bm, ncv = nb + bc
      text = `Aflați $NB$ dacă $AB = ${ab}$ cm, $BM = ${bm}$ cm, $NC = ${ncv}$ cm.`
      solution = lines(
        `${thales}, deci și $\\frac{BN}{NC} = \\frac{BM}{MA}$ (proporții derivate), cu $AM = ${ab} + ${bm} = ${am}$ cm.`,
        `$\\frac{NB}{${ncv}} = \\frac{${bm}}{${am}}$, deci $NB = \\frac{${bm} \\cdot ${ncv}}{${am}} = ${nb}$ cm.`,
      )
    }
  } else {
    const [p, q] = pick(rng, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5]] as [number, number][])
    const w = int(rng, 1, Math.max(1, Math.floor(40 / (p + q))))
    ab = q * w; bm = p * w
    bc = clamp(ab * (0.7 + 0.6 * rng()), 2, 60); nb = (bc * p) / q
    text = `Aflați $AB$ dacă $AM = ${(p + q) * w}$ cm și $\\frac{NB}{BC} = ${dec(p, q)}$.`
    solution = lines(
      `${thales.slice(0, -1)} = ${dec(p, q)} = ${frac(p, q)}$.`,
      `Deci $BM = ${co(p)}k$, $BA = ${q}k$, iar $AM = BA + BM = ${p + q}k = ${(p + q) * w}$, de unde $k = ${w}$ și $AB = ${q * w}$ cm.`,
    )
  }
  const B: Pt = [0, 0], A: Pt = [ab * Math.cos(2.0), ab * Math.sin(2.0)], C: Pt = [bc * Math.cos(0.85), bc * Math.sin(0.85)]
  const M = along(A, B, (ab + bm) / ab), N = par(M, A, C, C, B)
  const want = v === 'c' ? ab : nb
  return {
    text: `Fie $${T('ABC')}$, $M \\in (AB$, $B \\in [AM]$, $N \\in (CB$, $B \\in [NC]$ și $MN \\parallel AC$. ${text}`,
    solution,
    verify: () => close(dist(B, N), nb) && close(v === 'c' ? dist(A, B) : dist(B, N), want) && close(dist(A, M), ab + bm),
    fig: draw({ A, B, C, M, N }, { s: 'A-B-C-A A-M N-M C-N' }),
  }
}

/** rotate a figure so that the segment from a to b is horizontal, left to right, with the rest below it */
function level(p: Pts, a: string, b: string): Pts {
  const t = -Math.atan2(p[b][1] - p[a][1], p[b][0] - p[a][0])
  const rot = (q: Pt): Pt => [q[0] * Math.cos(t) - q[1] * Math.sin(t), q[0] * Math.sin(t) + q[1] * Math.cos(t)]
  const r = Object.fromEntries(Object.entries(p).map(([k, q]) => [k, rot(q)])) as Pts
  const others = Object.keys(r).filter((k) => k !== a && k !== b)
  return others.every((k) => r[k][1] <= r[a][1] + 1e-9) ? r : Object.fromEntries(Object.entries(r).map(([k, q]) => [k, [q[0], -q[1]] as Pt]))
}

/** 7.2, p. 82, ex. 6: the diagonals of a trapezoid cut each other in the same ratio */
export function trapezoidDiagonals(rng: Rng): Made {
  const v = pick(rng, ['a', 'b', 'c'] as const)
  const [p, q] = coprime(rng, 1, 6)
  const top = Math.max(1, Math.floor(20 / Math.max(p, q)))
  let w: number, z: number
  do { w = int(rng, 1, top); z = int(rng, 1, top) } while (Math.max(w, z) > 2 * Math.min(w, z))
  const ao = p * w, oc = q * w, ob = p * z, od = q * z
  const text = {
    a: `Aflați $OD$ dacă $AO = ${ao}$ cm, $CO = ${oc}$ cm, $OB = ${ob}$ cm.`,
    b: `Aflați $OB$ și $OD$ dacă $AO = ${ao}$ cm, $AC = ${ao + oc}$ cm și $BD = ${ob + od}$ cm.`,
    c: `Aflați $OB$ și $OD$ dacă $\\frac{OA}{OC} = \\frac{${p}}{${q}}$ și $BD = ${ob + od}$ cm.`,
  }[v]
  const why = lines(
    'Prin $O$ ducem paralela la baze, care taie $AD$ în $E$.',
    'În $\\triangle ADC$, $OE \\parallel DC$, deci (teorema lui Thales) $\\frac{AO}{OC} = \\frac{AE}{ED}$; în $\\triangle DAB$, $OE \\parallel AB$, deci $\\frac{BO}{OD} = \\frac{AE}{ED}$. Așadar $\\frac{AO}{OC} = \\frac{BO}{OD}$.',
  )
  const split = `$\\frac{OB}{OD} = ${frac(p, q)}$, deci $OB = ${co(p)}k$, $OD = ${co(q)}k$ și $OB + OD = BD$: $${p + q}k = ${ob + od}$, $k = ${z}$. Atunci $OB = ${ob}$ cm și $OD = ${od}$ cm.`
  const solution = {
    a: lines(why, `$\\frac{${ao}}{${oc}} = \\frac{${ob}}{OD}$, deci $OD = \\frac{${oc} \\cdot ${ob}}{${ao}} = ${od}$ cm.`),
    b: lines(why, `$OC = AC - AO = ${ao + oc} - ${ao} = ${oc}$ cm, deci $\\frac{AO}{OC} = \\frac{${ao}}{${oc}}${ao === p ? '' : ` = ${frac(p, q)}`}$.`, split),
    c: lines(why, split),
  }[v]
  // the trapezoid from its diagonals: the homothety of centre O and ratio -q/p takes A to C and B to D
  const phi = (int(rng, 55, 80) * Math.PI) / 180
  const O: Pt = [0, 0], A: Pt = [-ao, 0], C: Pt = [oc, 0], B: Pt = [-ob * Math.cos(phi), -ob * Math.sin(phi)], D: Pt = [od * Math.cos(phi), od * Math.sin(phi)]
  const fig = level({ A, B, C, D, O }, 'A', 'B')
  return {
    text: `În trapezul $ABCD$, $AB \\parallel CD$, $O$ este intersecția diagonalelor. ${text}`,
    solution,
    verify: () => {
      const O2 = meet(A, C, B, D)
      return parallel(A, B, C, D) && close(dist(O2, O) + 1, 1) && close(dist(O2, D), od) && close(dist(O2, B), ob)
    },
    fig: draw(fig, { s: 'A-B-C-D-A A-C B-D' }),
  }
}

/** 7.2, p. 82, ex. 9: a parallelogram, the parallels through a point of the diagonal, the small parallelogram APNM */
export function parallelogramPerimeter(rng: Rng): Made {
  const [p, q] = pick(rng, [[1, 3], [1, 2], [1, 4], [2, 3], [1, 5], [3, 4], [2, 5], [3, 5]] as [number, number][])
  const s = p + q
  let al: number, ga: number
  do { al = int(rng, 1, Math.floor(30 / s)); ga = int(rng, 1, Math.floor(30 / s)) } while (al === ga || Math.max(al, ga) > 2 * Math.min(al, ga))
  const a = s * al, c = s * ga, am = q * al, ap = q * ga, per = 2 * (am + ap)
  const asDec = rng() < 0.6
  const cond = asDec ? `$\\frac{NC}{AN} = ${dec(p, q)}$` : `$\\frac{AN}{NC} = ${frac(q, p)}$`
  const th = (int(rng, 55, 70) * Math.PI) / 180
  const A: Pt = [0, 0], B: Pt = [c, 0], D: Pt = [a * Math.cos(th), a * Math.sin(th)], C: Pt = [c + D[0], D[1]]
  const N = along(A, C, q / s), M = par(N, D, C, A, D), Pq = par(N, B, C, A, B)
  return {
    text: `Fie $ABCD$ paralelogram și $M \\in [AD]$, $N \\in [AC]$, $P \\in [AB]$ astfel încât $MN \\parallel DC$, $NP \\parallel BC$, $BC = ${a}$ cm și $DC = ${c}$ cm. Aflați perimetrul patrulaterului $APNM$ dacă ${cond}.`,
    solution: lines(
      `Din ${cond}: $AN = ${co(q)}k$, $NC = ${co(p)}k$, $AC = ${s}k$, deci $\\frac{AN}{AC} = ${frac(q, s)}$.`,
      `În $${T('ACD')}$, $MN \\parallel DC$, deci (teorema lui Thales) $\\frac{AM}{AD} = \\frac{AN}{AC}$: $AM = ${frac(q, s)} \\cdot ${a} = ${am}$ cm ($AD = BC$).`,
      `În $${T('ABC')}$, $NP \\parallel BC$, deci $\\frac{AP}{AB} = \\frac{AN}{AC}$: $AP = ${frac(q, s)} \\cdot ${c} = ${ap}$ cm ($AB = DC$).`,
      `$APNM$ are laturile opuse paralele ($MN \\parallel DC \\parallel AP$, $NP \\parallel BC \\parallel AM$), deci este paralelogram: $${P('APNM')} = 2 \\cdot (AP + AM) = 2 \\cdot (${ap} + ${am}) = ${per}$ cm.`,
    ),
    verify: () => close(2 * (dist(A, M) + dist(A, Pq)), per) && close(dist(N, C) * q, dist(A, N) * p) && close(dist(M, N) + dist(N, Pq) + dist(A, M) + dist(A, Pq), per),
    fig: draw({ A, B, C, D, M, N, P: Pq }, { s: 'A-B-C-D-A A-C M-N-P' }),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** sides b = AC, c = AB of the form b1·s·w, c1·s·w (s = b1 + c1), so that what the bisector cuts is whole */
function bisectorSides(rng: Rng, max = 60): { b1: number; c1: number; w: number; b: number; c: number } {
  let b1: number, c1: number, w: number
  do { [b1, c1] = coprime(rng, 1, 5); w = int(rng, 1, 3) } while ((b1 + c1) * Math.max(b1, c1) * w > max || Math.max(b1, c1) > 2.2 * Math.min(b1, c1))
  const s = b1 + c1
  return { b1, c1, w, b: b1 * s * w, c: c1 * s * w }
}

/** 7.2, p. 83, ex. 17: the bisector AD, the parallel DE to AB, the perimeter of DEC (or, mirrored, of DFB) */
export function bisectorParallelPerimeter(rng: Rng): Made {
  const { b1, c1, w, b, c } = bisectorSides(rng)
  const s = b1 + c1
  let u: number
  do { u = int(rng, 1, Math.floor(60 / s)) } while (!fair(s * u, b, c))
  const a = s * u
  const t = tri(a, b, c), D = bisectorFoot(t.A, t.B, t.C)
  const mirror = rng() < 0.4
  if (!mirror) {
    const dc = b1 * u, ce = b1 * b1 * w, de = b1 * c1 * w
    const E = par(D, t.A, t.B, t.A, t.C)
    return {
      text: `În $${T('ABC')}$ se duce $AD$ bisectoarea unghiului $A$, $D \\in [BC]$, $DE \\parallel AB$, $E \\in [AC]$. Dacă $AB = ${c}$ cm, $AC = ${b}$ cm, $BC = ${a}$ cm, să se afle perimetrul $${T('DEC')}$.`,
      solution: lines(
        `Din teorema bisectoarei: $\\frac{BD}{DC} = \\frac{AB}{AC} = ${frac(c, b)}$, deci $BD = ${co(c1)}k$, $DC = ${co(b1)}k$, iar $${s}k = ${a}$, $k = ${u}$: $DC = ${dc}$ cm.`,
        `Din teorema lui Thales ($DE \\parallel AB$): $\\frac{CE}{CA} = \\frac{CD}{CB} = \\frac{${dc}}{${a}}$, deci $CE = \\frac{${dc} \\cdot ${b}}{${a}} = ${ce}$ cm.`,
        `$\\angle EDA \\equiv \\angle DAB$ (alterne interne, $DE \\parallel AB$) și $\\angle DAB \\equiv \\angle DAE$ ($AD$ bisectoare), deci $${T('ADE')}$ este isoscel: $DE = AE = ${b} - ${ce} = ${de}$ cm.`,
        `$${P('\\triangle DEC')} = DE + EC + DC = ${de} + ${ce} + ${dc} = ${de + ce + dc}$ cm.`,
      ),
      verify: () => close(dist(D, E) + dist(E, t.C) + dist(D, t.C), de + ce + dc),
      fig: draw({ ...t, D, E }, { s: 'A-B-C-A A-D D-E', ang: ['BAD', 'DAC'] }),
    }
  }
  const bd = c1 * u, bf = c1 * c1 * w, df = b1 * c1 * w
  const F = par(D, t.A, t.C, t.A, t.B)
  return {
    text: `În $${T('ABC')}$ se duce $AD$ bisectoarea unghiului $A$, $D \\in [BC]$, $DF \\parallel AC$, $F \\in [AB]$. Dacă $AB = ${c}$ cm, $AC = ${b}$ cm, $BC = ${a}$ cm, să se afle perimetrul $${T('DFB')}$.`,
    solution: lines(
      `Din teorema bisectoarei: $\\frac{BD}{DC} = \\frac{AB}{AC} = ${frac(c, b)}$, deci $BD = ${co(c1)}k$, $DC = ${co(b1)}k$, iar $${s}k = ${a}$, $k = ${u}$: $BD = ${bd}$ cm.`,
      `Din teorema lui Thales ($DF \\parallel AC$): $\\frac{BF}{BA} = \\frac{BD}{BC} = \\frac{${bd}}{${a}}$, deci $BF = \\frac{${bd} \\cdot ${c}}{${a}} = ${bf}$ cm.`,
      `$\\angle FDA \\equiv \\angle DAC$ (alterne interne, $DF \\parallel AC$) și $\\angle DAC \\equiv \\angle DAF$ ($AD$ bisectoare), deci $${T('ADF')}$ este isoscel: $DF = AF = ${c} - ${bf} = ${df}$ cm.`,
      `$${P('\\triangle DFB')} = DF + FB + BD = ${df} + ${bf} + ${bd} = ${df + bf + bd}$ cm.`,
    ),
    verify: () => close(dist(D, F) + dist(F, t.B) + dist(D, t.B), df + bf + bd),
    fig: draw({ ...t, D, F }, { s: 'A-B-C-A A-D D-F', ang: ['BAD', 'DAC'] }),
  }
}

/** 7.2, p. 83, ex. 18, asked as a computation: the bisector and the two parallels make the rhombus AFDE */
export function bisectorRhombus(rng: Rng): Made {
  const { b1, c1, w, b, c } = bisectorSides(rng)
  const s = b1 + c1
  const both = rng() < 0.5
  let a: number
  do { a = both ? s * int(rng, 1, Math.floor(60 / s)) : int(rng, 4, 60) } while (!fair(a, b, c))
  const side = b1 * c1 * w, ce = b1 * b1 * w
  const t = tri(a, b, c), D = bisectorFoot(t.A, t.B, t.C)
  const E = par(D, t.A, t.B, t.A, t.C), F = par(D, t.A, t.C, t.A, t.B)
  return {
    text: `În $${T('ABC')}$, $AD$ este bisectoarea unghiului $A$, $D \\in [BC]$. Se duc $DE \\parallel AB$, $DF \\parallel AC$, $E \\in [AC]$, $F \\in [AB]$. Dacă $AB = ${c}$ cm, $AC = ${b}$ cm, $BC = ${a}$ cm, calculați perimetrul patrulaterului $AFDE$${both ? ' și lungimile segmentelor $BD$ și $DC$' : ''}.`,
    solution: lines(
      '$AFDE$ are laturile opuse paralele, deci este paralelogram. $\\angle ADE \\equiv \\angle DAB$ (alterne interne) și $\\angle DAB \\equiv \\angle DAE$ ($AD$ bisectoare), deci $AE = DE$: paralelogramul $AFDE$ are două laturi consecutive congruente, deci este romb.',
      `Din teorema bisectoarei: $\\frac{BD}{DC} = \\frac{AB}{AC} = \\frac{${c}}{${b}}$, deci $\\frac{CD}{CB} = \\frac{AC}{AB + AC} = \\frac{${b}}{${b + c}} = ${frac(b, b + c)}$.`,
      `Din teorema lui Thales ($DE \\parallel AB$): $\\frac{CE}{CA} = \\frac{CD}{CB} = ${frac(b, b + c)}$, deci $CE = ${frac(b, b + c)} \\cdot ${b} = ${ce}$ cm și $AE = ${b} - ${ce} = ${side}$ cm.`,
      both ? `$DC = ${frac(b, b + c)} \\cdot ${a} = ${(a * b1) / s}$ cm și $BD = ${a} - ${(a * b1) / s} = ${(a * c1) / s}$ cm.` : '',
      `$${P('AFDE')} = 4 \\cdot AE = 4 \\cdot ${side} = ${4 * side}$ cm.`,
    ),
    verify: () => close(dist(t.A, F) + dist(F, D) + dist(D, E) + dist(E, t.A), 4 * side) && close(dist(t.A, E), dist(D, E)) && (!both || close(dist(D, t.C), (a * b1) / s)),
    fig: draw({ ...t, D, E, F }, { s: 'A-B-C-A A-D E-D-F', ang: ['BAD', 'DAC'] }),
  }
}

/** right triangles with whole sides: [a leg, the other leg, the hypotenuse], every multiple up to 60 */
const TRIPLES: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]]
const SCALED: [number, number, number][] = TRIPLES.flatMap(([x, y, z]) => Array.from({ length: Math.floor(60 / z) }, (_, i) => [[x * (i + 1), y * (i + 1), z * (i + 1)], [y * (i + 1), x * (i + 1), z * (i + 1)]] as [number, number, number][]).flat())
/** a right triangle at A with BD the bisector of B: AB, AC, BC, with AD ending in at most two decimals */
const RIGHT_BIS = SCALED.filter(([ab, ac, bc]) => twoDec((ac * ab) / (ab + bc)) && ac <= 48)

/** 7.2, p. 83, ex. 26: the right triangle, the bisector BD, DM ⊥ BC, the perimeter of DMC (Pythagoras) */
export function rightBisector(rng: Rng): Made {
  const [ab, ac, bc] = pick(rng, RIGHT_BIS)
  const ad = (ac * ab) / (ab + bc), dc = ac - ad, mc = bc - ab, per = ad + mc + dc
  const more = rng() < 0.5
  const A: Pt = [0, 0], B: Pt = [0, ab], C: Pt = [ac, 0]
  const D = bisectorFoot(B, A, C), M = foot(D, B, C)
  return {
    text: `În $${T('ABC')}$ dreptunghic în $A$ se duce $BD$ bisectoarea unghiului $ABC$, $D \\in [AC]$, și $DM \\perp BC$, $M \\in [BC]$. Dacă $AB = ${ab}$ cm și $AC = ${ac}$ cm, ${more ? 'aflați lungimile segmentelor $AD$ și $DC$ și calculați' : 'calculați'} $${P('\\triangle DMC')}$.`,
    solution: lines(
      `Din teorema lui Pitagora în $${T('ABC')}$: $BC^2 = AB^2 + AC^2 = ${ab * ab} + ${ac * ac} = ${bc * bc}$, deci $BC = ${bc}$ cm.`,
      `Din teorema bisectoarei: $\\frac{AD}{DC} = \\frac{BA}{BC} = ${frac(ab, bc)}$, deci $\\frac{AD}{AC} = \\frac{BA}{BA + BC} = ${frac(ab, ab + bc)}$ și $AD = \\frac{${ab} \\cdot ${ac}}{${ab + bc}} = ${n(ad)}$ cm, $DC = ${ac} - ${n(ad)} = ${n(dc)}$ cm.`,
      `$${T('ABD')} \\equiv ${T('MBD')}$ (cazul I.U.: ipotenuza $BD$ comună, $\\angle ABD \\equiv \\angle MBD$), deci $BM = AB = ${ab}$ cm și $DM = AD = ${n(ad)}$ cm.`,
      `$MC = BC - BM = ${bc} - ${ab} = ${mc}$ cm, iar $${P('\\triangle DMC')} = DM + MC + DC = ${n(ad)} + ${mc} + ${n(dc)} = ${n(per)}$ cm.`,
    ),
    verify: () => close(dist(D, M) + dist(M, C) + dist(D, C), per) && close(dist(A, D), ad) && close(dist(B, C), bc),
    fig: draw({ A, B, C, D, M }, { s: 'A-B-C-A B-D-M', ra: ['BAC', 'DMC'] }),
  }
}

/** triangles made of two right triangles with a common leg h: [AB, AC, BH, HC, h], the areas of ABD and ACD ending */
const SPLIT: [number, number, number, number, number][] = (() => {
  const out: [number, number, number, number, number][] = []
  for (const [x1, h, c] of SCALED) for (const [x2, h2, b] of SCALED) {
    if (h !== h2 || b === c || x1 + x2 > 60 || !fair(x1 + x2, b, c)) continue
    const S = ((x1 + x2) * h) / 2
    if (twoDec((S * c) / (b + c)) && twoDec(((x1 + x2) * c) / (b + c))) out.push([c, b, x1, x2, h])
  }
  return out
})()

/** 7.2, p. 83, ex. 30: the areas cut by the bisector AD, from the three sides (the height by Pythagoras) */
export function bisectorAreas(rng: Rng): Made {
  const [c, b, x, y, h] = pick(rng, SPLIT)
  const a = x + y, S = (a * h) / 2, bd = (a * c) / (b + c), s1 = (S * c) / (b + c), s2 = S - s1
  const t = tri(a, b, c), D = bisectorFoot(t.A, t.B, t.C)
  const area = (p: Pt, q: Pt, r: Pt) => Math.abs(cross(p, q, p, r)) / 2
  return {
    text: `În triunghiul $ABC$ se cunosc $AB = ${c}$ cm, $AC = ${b}$ cm și $BC = ${a}$ cm. Să se afle aria $${T('ABD')}$ și aria $${T('ACD')}$, unde $AD$ este bisectoarea unghiului $A$, $D \\in [BC]$.`,
    solution: lines(
      `Ducem înălțimea $AH$, $H \\in BC$, și notăm $BH = x$, $HC = ${a} - x$.`,
      `Din teorema lui Pitagora în $${T('ABH')}$ și $${T('ACH')}$: $AH^2 = ${c}^2 - x^2 = ${b}^2 - (${a} - x)^2$, adică $${c * c} - x^2 = ${b * b} - ${a * a} + ${2 * a}x - x^2$, deci $${2 * a}x = ${c * c - b * b + a * a}$ și $x = ${x}$ cm.`,
      `$AH^2 = ${c * c} - ${x * x} = ${h * h}$, $AH = ${h}$ cm, iar $\\mathcal{A}_{\\triangle ABC} = \\frac{BC \\cdot AH}{2} = \\frac{${a} \\cdot ${h}}{2} = ${n(S)}${cm2}$.`,
      `Din teorema bisectoarei: $\\frac{BD}{DC} = \\frac{AB}{AC} = ${frac(c, b)}$, deci $BD = \\frac{${c}}{${b + c}} \\cdot ${a} = ${n(bd)}$ cm.`,
      `Triunghiurile $ABD$ și $ACD$ au aceeași înălțime $AH$: $\\mathcal{A}_{\\triangle ABD} = \\frac{BD \\cdot AH}{2} = \\frac{${n(bd)} \\cdot ${h}}{2} = ${n(s1)}${cm2}$, $\\mathcal{A}_{\\triangle ACD} = ${n(S)} - ${n(s1)} = ${n(s2)}${cm2}$.`,
    ),
    verify: () => close(area(t.A, t.B, D), s1) && close(area(t.A, t.C, D), s2) && close(t.A[1], h),
    fig: draw({ ...t, D }, { s: 'A-B-C-A A-D', ang: ['BAD', 'DAC'] }),
  }
}

/** 7.2, p. 83, ex. 24, asked as "decide whether": the bisector AD and a point E of AC, is DE ∥ AB? (sometimes not) */
export function bisectorReciprocal(rng: Rng): Made {
  let c: number, b: number, e1: number, e2: number
  for (;;) {
    c = int(rng, 4, 30); b = int(rng, 4, 30)
    if (c === b || Math.max(b, c) > 2 * Math.min(b, c)) continue
    // AE/EC = c/b makes DE ∥ AB; otherwise a ratio close to it
    const g = gcd(c, b);[e1, e2] = [c / g, b / g]
    if (rng() < 0.5) { e1 += pick(rng, [-1, 1]); if (e1 < 1 || e1 * b === e2 * c) continue }
    const g2 = gcd(e1, e2); e1 /= g2; e2 /= g2
    if (e1 + e2 <= 40) break
  }
  const lengths = rng() < 0.5 && (b * e1) % (e1 + e2) === 0
  const ae = (b * e1) / (e1 + e2), ec = b - ae
  const cond = lengths ? `$AE = ${n(ae)}$ cm` : `$\\frac{AE}{EC} = ${ratio(e1, e2)}$`
  const yes = frac(e1, e2) === frac(c, b)
  return {
    text: `În $${T('ABC')}$ cu $AB = ${c}$ cm, $AC = ${b}$ cm se duce bisectoarea $AD$, $D \\in [BC]$, și fie $E \\in [AC]$ astfel încât ${cond}. Stabiliți dacă $DE \\parallel AB$.`,
    solution: lines(
      lengths ? `$EC = AC - AE = ${b} - ${n(ae)} = ${n(ec)}$ cm, deci $\\frac{AE}{EC} = \\frac{${n(ae)}}{${n(ec)}} = ${frac(e1, e2)}$.` : `$\\frac{AE}{EC} = ${ratio(e1, e2)}${ratio(e1, e2) === frac(e1, e2) ? '' : ` = ${frac(e1, e2)}`}$.`,
      `Din teorema bisectoarei: $\\frac{BD}{DC} = \\frac{AB}{AC} = \\frac{${c}}{${b}}${c === c / gcd(c, b) ? '' : ` = ${frac(c, b)}`}$.`,
      yes
        ? `Deci $\\frac{BD}{DC} = \\frac{AE}{EC}$ și, din reciproca teoremei lui Thales în $${T('ABC')}$, $DE \\parallel AB$.`
        : `Rapoartele $\\frac{BD}{DC}$ și $\\frac{AE}{EC}$ sunt diferite. Dacă ar fi $DE \\parallel AB$, din teorema lui Thales ar fi egale; deci $DE$ nu este paralelă cu $AB$.`,
    ),
    verify: () => {
      const t = sas(c, b, 70), D = bisectorFoot(t.A, t.B, t.C), E = along(t.A, t.C, e1 / (e1 + e2))
      return parallel(D, E, t.A, t.B) === yes && close(ae + ec, b)
    },
    noFig: true,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-thales-book', label: 'Segmente proporționale, teorema lui Thales și reciproca', topic: 'Geometrie',
    forms: {
      1: [sidesProportional, pointOnSide, thalesMissing, bisectorSegments, reciprocalCheck],
      2: [outsidePoints, equalParts, trapezoidThirds, threeParallels, twoParallels, beyondVertex, crossedVertex, trapezoidDiagonals, parallelogramPerimeter],
      3: [bisectorParallelPerimeter, bisectorRhombus, rightBisector, bisectorAreas, bisectorReciprocal],
    },
  },
]
