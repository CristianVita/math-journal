// Grade VI forms from Mate 2000+ Consolidare (Paralela 45), geometry of part I, unit 1 "Unghiul", photographed by the
// user on 28 November 2026 (`clasa6\Mate2000+ Consolidare (Paralela 45)\Partea I\Geometrie\1 Unghiul`): lessons 1.1 "Recapitulare
// și completări" (pp. 127–128) and 1.2 "Unghiuri opuse la vârf" (pp. 129–131). The geometry of this workbook has no
// stars, so the levels go by content. Every form joins `vi-angles` (generators.ts, through `bookAngles`).
// Skipped: drawing and measuring with the protractor (1.1/1–2, 9–12; 1.2/10), filling in definitions (1.2/2, 4),
// naming angles in a printed figure (1.1/17; 1.2/5, 7, 9, 15) and the proof 1.2/20.
import type { Made } from './generators'
import { onCircle, type Fig, type Pt } from '../models/figure'
import { de, gcd, int, pick, shuffle, type Rng } from './tex'
import type { GradeKind } from './grade6book1'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const show = (tex: string) => `$$${tex}$$`
const L = 'abcdefgh'
const deg = (n: number) => `${n}^\\circ`
const ang = (s: string) => `\\angle ${s}`
/** A measure in minutes written as degrees and minutes: 49°16'. */
const dm = (min: number) => {
  const [d, m] = [Math.floor(min / 60), min % 60]
  return m ? `${d}^\\circ ${m}'` : `${d}^\\circ`
}
/** The kind of an angle by its measure in degrees. */
const kindOf = (a: number) => (a === 0 ? 'nul' : a < 90 ? 'ascuțit' : a === 90 ? 'drept' : a < 180 ? 'obtuz' : 'alungit')
/** px + q, as in the book: 3x + 15, 75 − x. */
const lin = (p: number, q: number) => {
  const px = p === 1 ? 'x' : p === -1 ? '-x' : `${p}x`
  if (p < 0) return `${q} ${px.replace('-', '- ')}`
  return q === 0 ? px : `${px} ${q > 0 ? '+' : '-'} ${Math.abs(q)}`
}

/** Rays from O at the given directions (degrees, counterclockwise from east), with angle arcs and labels. */
function raysFig(dirs: Record<string, number>, o: { base?: boolean; arcs?: string[]; right?: string[]; text?: [number, number, string][] } = {}): Fig {
  const base = o.base ?? Object.values(dirs).every((d) => d >= 0 && d <= 180)
  const quarter = Object.values(dirs).every((d) => d >= 0 && d <= 90)
  const w = quarter ? 200 : 280, h = quarter ? 200 : base ? 160 : 240
  const O: Pt = quarter ? [25, 180] : [140, base ? 135 : 120]
  const R = quarter ? 160 : base ? 115 : 105
  const p: Record<string, Pt> = { O }
  for (const [n, d] of Object.entries(dirs)) p[n] = onCircle(O, R, d)
  const t: NonNullable<Fig['t']> = (o.text ?? []).map(([a, b, s]) => {
    const [x, y] = onCircle(O, quarter ? 95 : 60, (a + b) / 2)
    return { at: [x, y + 4] as Pt, s, size: 11 }
  })
  // the letter O goes in the widest gap between the rays that holds no angle mark, so that no line crosses it
  const ds = [...new Set(Object.values(dirs).map((d) => ((d % 360) + 360) % 360))].sort((a, b) => a - b)
  const marked = [...(o.arcs ?? []), ...(o.right ?? [])].map((s) => [dirs[s[0]], dirs[s[2]]].map((d) => ((d % 360) + 360) % 360))
  const gaps = ds.map((d, i) => [d, i + 1 < ds.length ? ds[i + 1] : ds[0] + 360]).sort((u, v) => (v[1] - v[0]) - (u[1] - u[0]))
  const inside = (m: number, [a, b]: number[]) => (m >= a && m <= b) || (m + 360 >= a && m + 360 <= b)
  const free = gaps.find(([a, b]) => b - a >= 35 && !marked.some(([u, v]) => {
    const lo = Math.min(u, v), hi = Math.max(u, v), mid = hi - lo <= 180 ? (lo + hi) / 2 : (hi + lo + 360) / 2
    return inside(mid % 360, [a, b])
  })) ?? gaps[0]
  const [lx, ly] = onCircle(O, Math.min(40, Math.max(17, 11 / Math.sin((Math.min(free[1] - free[0], 180) * Math.PI) / 360))), (free[0] + free[1]) / 2)
  t.push({ at: [lx, ly + 5], s: 'O', italic: true, size: 14 })
  return { w, h, p, s: Object.keys(dirs).map((n) => `O-${n}`).join(' '), dot: Object.keys(dirs).join(' '), ang: o.arcs, ra: o.right, t, l: { O: '' } }
}

// ================= 1.1 Recapitulare și completări =================

/** Sort angles given in degrees and minutes (some not reduced) into null, straight, acute, right, obtuse (p. 127, ex. 3). */
export function angClassify(rng: Rng): Made {
  const names = 'ABCDEFGH'.split('')
  type Item = { tex: string; min: number; note?: string }
  const acute = (): Item => {
    const d = int(rng, 15, 88)
    if (rng() < 0.4) return { tex: `${d - 1}^\\circ 60'`, min: d * 60, note: `${d - 1}^\\circ 60' = ${deg(d)}` }
    const m = int(rng, 1, 59)
    return { tex: `${d}^\\circ ${m}'`, min: d * 60 + m }
  }
  const right = (): Item => pick(rng, [
    { tex: '90^\\circ', min: 5400 },
    { tex: "89^\\circ 60'", min: 5400, note: "89^\\circ 60' = 90^\\circ" },
    { tex: "88^\\circ 120'", min: 5400, note: "88^\\circ 120' = 90^\\circ" },
  ])
  const obtuse = (): Item => {
    const d = int(rng, 92, 178)
    const m = int(rng, 0, 59)
    return rng() < 0.3 ? { tex: `${d - 1}^\\circ ${m + 60}'`, min: d * 60 + m, note: `${d - 1}^\\circ ${m + 60}' = ${dm(d * 60 + m)}` } : { tex: dm(d * 60 + m), min: d * 60 + m }
  }
  const straight = (): Item => pick(rng, [{ tex: '180^\\circ', min: 10800 }, { tex: "179^\\circ 60'", min: 10800, note: "179^\\circ 60' = 180^\\circ" }])
  const items = shuffle(rng, [{ tex: '0^\\circ', min: 0 }, straight(), acute(), acute(), right(), obtuse(), obtuse()])
  const named = items.map((it, i) => ({ ...it, n: names[i] }))
  const group = (k: string) => named.filter((it) => kindOf(it.min / 60) === k).map((it) => `$${ang(it.n)}$`).join(', ') || 'niciunul'
  const notes = named.filter((it) => it.note).map((it) => `$${it.note}$`)
  return {
    text: `Se consideră unghiurile cu măsurile: ${named.map((it) => `$${ang(it.n)} = ${it.tex}$`).join(', ')}. Precizați care dintre ele sunt unghiuri nule, alungite, ascuțite, drepte și, respectiv, obtuze.`,
    solution: lines(
      notes.length ? `Întâi transformăm minutele care depășesc $60$: ${notes.join('; ')}.` : '',
      'Un unghi nul are $0^\\circ$, unul alungit $180^\\circ$, unul ascuțit sub $90^\\circ$, unul drept $90^\\circ$, iar unul obtuz între $90^\\circ$ și $180^\\circ$.',
      `Unghiuri improprii: nule ${group('nul')}; alungite ${group('alungit')}. Unghiuri proprii: ascuțite ${group('ascuțit')}; drepte ${group('drept')}; obtuze ${group('obtuz')}.`,
    ),
    verify: () => named.filter((it) => kindOf(it.min / 60) === 'drept').length >= 1 && named.length === 7,
  }
}

/** Degrees to minutes and minutes to degrees and minutes (p. 128, ex. 13–14). */
export function angMinutes(rng: Rng): Made {
  const a = int(rng, 3, 40)
  const [b, bm] = [int(rng, 2, 30), int(rng, 1, 59)]
  const c = int(rng, 4, 60) * 60 + int(rng, 1, 59)
  const d = int(rng, 61, 179) * 60 + int(rng, 1, 59)
  return {
    text: `a) Transformați în minute sexagesimale: $${deg(a)}$ și $${b}^\\circ ${bm}'$. b) Transformați în grade și minute sexagesimale: $${c}'$ și $${d}'$.`,
    solution: lines(
      `a) $1^\\circ = 60'$, deci $${deg(a)} = ${a} \\cdot 60' = ${a * 60}'$ și $${b}^\\circ ${bm}' = ${b * 60}' + ${bm}' = ${b * 60 + bm}'$.`,
      `b) Împărțim numărul de minute la $60$: câtul dă gradele, restul dă minutele.`,
      show(`${c}' = ${dm(c)} \\quad (${c} = 60 \\cdot ${Math.floor(c / 60)} + ${c % 60}), \\qquad ${d}' = ${dm(d)} \\quad (${d} = 60 \\cdot ${Math.floor(d / 60)} + ${d % 60})`),
    ),
    verify: () => (b * 60 + bm) % 60 === bm && c % 60 > 0 && d % 60 > 0,
  }
}

/** Decimal degrees to degrees and minutes (p. 128, ex. 16). */
export function angDecimal(rng: Rng): Made {
  const parts: [string, number][] = [['1', 6], ['2', 12], ['3', 18], ['4', 24], ['5', 30], ['6', 36], ['7', 42], ['8', 48], ['9', 54], ['25', 15], ['75', 45], ['15', 9], ['05', 3]]
  const xs = shuffle(rng, parts).slice(0, 4).map(([dec, m]) => ({ d: int(rng, 2, 120), dec, m }))
  const tex = (x: (typeof xs)[number]) => `${x.d}{,}${x.dec}^\\circ`
  return {
    text: `Transformați în grade și minute sexagesimale: ${xs.map((x, i) => `${L[i]}) $${tex(x)}$`).join('; ')}.`,
    solution: lines(
      'Partea zecimală a unui grad se înmulțește cu $60$ ca să obținem minutele:',
      ...xs.map((x, i) => `${L[i]}) $${tex(x)} = ${x.d}^\\circ + 0{,}${x.dec} \\cdot 60' = ${x.d}^\\circ ${x.m}'$`),
    ),
    verify: () => xs.every((x) => Math.abs(Number(`0.${x.dec}`) * 60 - x.m) < 1e-9),
  }
}

/** Sums, differences, products and quotients of angle measures in degrees and minutes (p. 128, ex. 15). */
export function angOps(rng: Rng): Made {
  const m = () => int(rng, 1, 59)
  // a sum that carries, a difference that borrows
  let a1: number, a2: number
  do { a1 = int(rng, 10, 100) * 60 + m(); a2 = int(rng, 10, 70) * 60 + m() } while (a1 % 60 + a2 % 60 < 60)
  let b1: number, b2: number
  do { b1 = int(rng, 60, 170) * 60 + m(); b2 = int(rng, 10, 55) * 60 + m() } while (b1 % 60 >= b2 % 60)
  const k = int(rng, 3, 7)
  let c: number
  do { c = int(rng, 5, 25) * 60 + m() } while ((c % 60) * k < 60)
  const q = int(rng, 3, 6)
  let e: number
  do { e = (int(rng, 10, 40) * 60 + m()) * q } while (Math.floor(e / 60) % q === 0)
  const sum = a1 + a2, dif = b1 - b2
  const eD = Math.floor(e / 60), eR = eD % q
  return {
    text: `Efectuați calculele cu măsuri de unghiuri sexagesimale: a) $${dm(a1)} + ${dm(a2)}$; b) $${dm(b1)} - ${dm(b2)}$; c) $${dm(c)} \\cdot ${k}$; d) $${dm(e)} : ${q}$.`,
    solution: lines(
      `a) $${dm(a1)} + ${dm(a2)} = ${Math.floor(a1 / 60) + Math.floor(a2 / 60)}^\\circ ${a1 % 60 + a2 % 60}' = ${dm(sum)}$ (din $60'$ facem $1^\\circ$).`,
      `b) $${dm(b1)} - ${dm(b2)} = ${Math.floor(b1 / 60) - 1}^\\circ ${b1 % 60 + 60}' - ${dm(b2)} = ${dm(dif)}$ (împrumutăm $1^\\circ = 60'$).`,
      `c) $${dm(c)} \\cdot ${k} = ${Math.floor(c / 60) * k}^\\circ ${(c % 60) * k}' = ${dm(c * k)}$.`,
      `d) $${eD}^\\circ : ${q} = ${Math.floor(eD / q)}^\\circ$ rest $${eR}^\\circ = ${eR * 60}'$, care se adaugă la minute: $${dm(e)} : ${q} = ${Math.floor(eD / q)}^\\circ ${eR * 60 + (e % 60)}' : ${q} = ${dm(e / q)}$.`,
    ),
    verify: () => Number.isInteger(e / q) && dif > 0 && (eR * 60 + (e % 60)) % q === 0,
  }
}

/** A ray inside, then outside, an angle (p. 127, ex. 5). */
export function angInteriorRay(rng: Rng): Made {
  const a = int(rng, 6, 16) * 10 + pick(rng, [0, 0, 5])
  const b = int(rng, 2, Math.min(a - 10, 175 - a) / 5) * 5
  const [E, F] = pick(rng, [['E', 'F'], ['A', 'B'], ['P', 'Q'], ['X', 'Y']])
  return {
    text: `a) Unghiul $${E}O${F}$ are măsura de $${deg(a)}$, iar semidreapta $OM$ este în interiorul lui, astfel încât $${ang(`MO${F}`)} = ${deg(b)}$. Determinați măsura unghiului $${E}OM$. b) Rezolvați aceeași problemă în cazul în care semidreapta $OM$ este situată în exteriorul unghiului $${E}O${F}$.`,
    solution: lines(
      `a) $OM$ este între $O${E}$ și $O${F}$, deci $${ang(`${E}OM`)} + ${ang(`MO${F}`)} = ${ang(`${E}O${F}`)}$:`,
      show(`${ang(`${E}OM`)} = ${deg(a)} - ${deg(b)} = ${deg(a - b)}`),
      `b) Acum $O${F}$ este între $O${E}$ și $OM$, deci $${ang(`${E}OM`)} = ${ang(`${E}O${F}`)} + ${ang(`${F}OM`)} = ${deg(a)} + ${deg(b)} = ${deg(a + b)}$.`,
    ),
    verify: () => a - b > 0 && a + b < 180,
  }
}

/** An angle and a part of it laid off without and with common interior points (p. 127, ex. 6–7; p. 128, ex. 10). */
export function angPartAdded(rng: Rng): Made {
  const a = pick(rng, [90, 90, 60, 120, 150, 100, 80, 140])
  const parts = ([[2, 'jumătate'], [3, 'o treime'], [4, 'un sfert'], [5, 'o cincime'], [6, 'o șesime'], [10, 'o zecime']] as [number, string][])
    .map(([k, w]) => ({ c: a / k, w: `${w} din măsura unghiului $AOB$` }))
  const pcts = [10, 20, 25, 30, 40, 50, 60, 75].map((p) => ({ c: (a * p) / 100, w: `$${p}\\%$ din măsura unghiului $AOB$` }))
  const ok = [...parts, ...pcts].filter((x) => Number.isInteger(x.c) && a + x.c < 180)
  const { c, w } = pick(rng, ok)
  const kind = a === 90 ? 'un unghi drept' : `un unghi cu măsura de $${deg(a)}$`
  return {
    text: `Unghiul $AOB$ este ${kind}, iar măsura unghiului $BOC$ este ${w}. Calculați măsura unghiului $AOC$, știind că: a) unghiurile $AOB$ și $BOC$ nu au puncte interioare comune; b) unghiurile $AOB$ și $BOC$ au puncte interioare comune.`,
    solution: lines(
      show(`${ang('BOC')} = ${deg(c)}`),
      `a) Semidreapta $OB$ este între $OA$ și $OC$: $${ang('AOC')} = ${deg(a)} + ${deg(c)} = ${deg(a + c)}$, unghi ${kindOf(a + c)}.`,
      `b) Semidreapta $OC$ este în interiorul unghiului $AOB$: $${ang('AOC')} = ${deg(a)} - ${deg(c)} = ${deg(a - c)}$, unghi ${kindOf(a - c)}.`,
    ),
    verify: () => c > 0 && c < a && a + c < 180,
  }
}

/** Two angles with a common side: the third one in two cases, and its kind (p. 127, ex. 8). */
export function angTwoCases(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 4, 34) * 5, b = int(rng, 4, 34) * 5
    if (a === b || a + b === 360) continue
    const s = a + b <= 180 ? a + b : 360 - a - b
    const d = Math.abs(a - b)
    return {
      text: `Se desenează semidreptele $OA$, $OB$, $OC$, astfel încât $${ang('AOB')} = ${deg(a)}$ și $${ang('BOC')} = ${deg(b)}$. Ce fel de unghi este unghiul $AOC$? Studiați cele două cazuri posibile.`,
      solution: lines(
        a + b <= 180
          ? `Cazul 1: $OA$ și $OC$ sunt de o parte și de alta a semidreptei $OB$. Atunci $${ang('AOC')} = ${deg(a)} + ${deg(b)} = ${deg(s)}$, unghi ${kindOf(s)}.`
          : `Cazul 1: $OA$ și $OC$ sunt de o parte și de alta a semidreptei $OB$. Suma $${deg(a)} + ${deg(b)} = ${deg(a + b)}$ depășește $180^\\circ$, deci $${ang('AOC')} = 360^\\circ - ${deg(a + b)} = ${deg(s)}$, unghi ${kindOf(s)}.`,
        `Cazul 2: $OA$ și $OC$ sunt de aceeași parte a semidreptei $OB$. Atunci $${ang('AOC')} = ${deg(Math.max(a, b))} - ${deg(Math.min(a, b))} = ${deg(d)}$, unghi ${kindOf(d)}.`,
      ),
      verify: () => s > 0 && s <= 180 && d > 0,
    }
  }
}

/** One angle k times another, their sum given against a right or a straight angle (p. 128, ex. 20). */
export function angRatioSum(rng: Rng): Made {
  for (;;) {
    const k = int(rng, 2, 7)
    const base = pick(rng, [180, 180, 90])
    const d = int(rng, 1, 30) * 2
    const s = base - d
    if (s % (k + 1)) continue
    const x = s / (k + 1)
    const times = ['', '', 'două', 'trei', 'patru', 'cinci', 'șase', 'șapte'][k]
    return {
      text: `Măsura unui unghi este de ${times} ori mai mare decât măsura altui unghi. a) Calculați măsurile celor două unghiuri, știind că suma măsurilor lor este mai mică cu $${deg(d)}$ decât măsura unui unghi ${base === 180 ? 'alungit' : 'drept'}. b) Calculați diferența măsurilor celor două unghiuri.`,
      solution: lines(
        `a) Suma măsurilor este $${deg(base)} - ${deg(d)} = ${deg(s)}$. Notăm cu $x$ măsura unghiului mai mic; celălalt are $${k}x$:`,
        show(`x + ${k}x = ${s}^\\circ \\Rightarrow ${k + 1}x = ${s}^\\circ \\Rightarrow x = ${deg(x)}, \\quad ${k}x = ${deg(k * x)}`),
        `b) $${deg(k * x)} - ${deg(x)} = ${deg((k - 1) * x)}$.`,
      ),
      verify: () => x + k * x === base - d,
    }
  }
}

/** Rays inside a right or straight angle, the angles between them as multiples of x (p. 128, ex. 19). */
export function angRaysX(rng: Rng): Made {
  for (;;) {
    const total = pick(rng, [90, 180])
    const cs = shuffle(rng, [1, 2, 3, 4, 5, 6]).slice(0, 4)
    const sum = cs.reduce((a, b) => a + b, 0)
    if (total % sum) continue
    const x = total / sum
    const P = ['A', 'B', 'C', 'D', 'E']
    const at = [0, cs[0], cs[0] + cs[1], cs[0] + cs[1] + cs[2], sum].map((c) => c * x)
    const mx = (c: number) => (c === 1 ? 'x' : `${c}x`)
    const asked = shuffle(rng, [['A', 'C'], ['B', 'D'], ['A', 'D'], ['B', 'E'], ['C', 'E']]).slice(0, 3)
    const val = (u: string, v: string) => at[P.indexOf(v)] - at[P.indexOf(u)]
    const coef = (u: string, v: string) => cs.slice(P.indexOf(u), P.indexOf(v)).reduce((a, b) => a + b, 0)
    const dirs = Object.fromEntries(P.map((n, i) => [n, at[i]]))
    const text = total === 90 ? 'Unghiul $AOE$ este un unghi drept' : 'Punctele $A$, $O$ și $E$ sunt coliniare'
    return {
      text: `${text}, iar semidreptele $OB$, $OC$, $OD$ sunt situate, în această ordine, între $OA$ și $OE$${total === 180 ? ', de aceeași parte a dreptei $AE$' : ''}, astfel încât $${ang('AOB')} = ${mx(cs[0])}^\\circ$, $${ang('BOC')} = ${mx(cs[1])}^\\circ$, $${ang('COD')} = ${mx(cs[2])}^\\circ$ și $${ang('DOE')} = ${mx(cs[3])}^\\circ$. a) Determinați-l pe $x$. b) Scrieți măsurile unghiurilor ${asked.map(([u, v]) => `$${u}O${v}$`).join(', ')}.`,
      solution: lines(
        `a) Unghiurile se adună: $${cs.map(mx).join(' + ')} = ${total}$, adică $${sum}x = ${total}$, deci $x = ${x}$.`,
        `b) ${asked.map(([u, v]) => `$${ang(`${u}O${v}`)} = ${mx(coef(u, v))}^\\circ = ${deg(val(u, v))}$`).join(', ')}.`,
      ),
      fig: raysFig(dirs, { base: true, right: total === 90 ? ['AOE'] : undefined, text: cs.map((c, i) => [at[i], at[i + 1], `${mx(c)}°`] as [number, number, string]) }),
      verify: () => at[4] === total && asked.every(([u, v]) => val(u, v) === coef(u, v) * x),
    }
  }
}

/** Consecutive angles at a point on a line (or in a right angle) measured by consecutive numbers (p. 128, ex. 18). */
export function angConsecutive(rng: Rng): Made {
  const cases = [
    { total: 180, step: 1, k: 3 }, { total: 180, step: 1, k: 5 }, { total: 180, step: 1, k: 8 }, { total: 180, step: 2, k: 3 },
    { total: 180, step: 2, k: 4 }, { total: 180, step: 2, k: 5 }, { total: 180, step: 2, k: 6 }, { total: 90, step: 1, k: 3 },
    { total: 90, step: 1, k: 4 }, { total: 90, step: 1, k: 5 }, { total: 90, step: 2, k: 3 }, { total: 90, step: 2, k: 5 },
  ]
  const { total, step, k } = pick(rng, cases)
  const n = (total - (step * k * (k - 1)) / 2) / k
  const P = ['M', ...'ABCDEFG'.slice(0, k - 1).split(''), 'N']
  const meas = Array.from({ length: k }, (_, i) => n + step * i)
  const at = meas.reduce<number[]>((acc, m) => [...acc, acc[acc.length - 1] + m], [0])
  const pairs: [number, number][] = []
  for (let i = 0; i < k; i++) for (let j = i + 2; j <= k; j++) if (j - i < k) pairs.push([i, j])
  const asked = shuffle(rng, pairs).slice(0, 3).sort((u, v) => u[0] - v[0] || u[1] - v[1])
  const inner = P.slice(1, -1).map((c) => `$O${c}$`).join(', ')
  const word = step === 1 ? 'numere naturale consecutive' : n % 2 ? 'numere naturale impare consecutive' : 'numere naturale pare consecutive'
  const where = total === 180 ? 'Punctele $M$, $O$ și $N$ sunt coliniare, în această ordine. De aceeași parte a dreptei $MN$ se consideră' : 'Unghiul $MON$ este un unghi drept. În interiorul lui se consideră'
  const names = meas.map((_, i) => `${P[i]}O${P[i + 1]}`)
  return {
    text: `${where} semidreptele ${inner}, în această ordine de la $OM$ spre $ON$. Măsurile unghiurilor ${names.map((s) => `$${s}$`).join(', ')} se exprimă, în grade, prin ${word}. Calculați măsurile unghiurilor ${asked.map(([i, j]) => `$${P[i]}O${P[j]}$`).join(', ')}.`,
    solution: lines(
      `Notăm cu $n$ măsura (în grade) a celui mai mic unghi. Unghiurile au, în ordine, $${meas.map((_, i) => (i ? `n + ${step * i}` : 'n')).join(',\\ ')}$, iar suma lor este $${deg(total)}$:`,
      show(`${k}n + ${(step * k * (k - 1)) / 2} = ${total} \\Rightarrow ${k}n = ${total - (step * k * (k - 1)) / 2} \\Rightarrow n = ${n}`),
      `Unghiurile au $${meas.map(deg).join(',\\ ')}$, deci ${asked.map(([i, j]) => `$${ang(`${P[i]}O${P[j]}`)} = ${meas.slice(i, j).join(' + ')} = ${deg(at[j] - at[i])}$`).join(', ')}.`,
    ),
    verify: () => Number.isInteger(n) && n > 0 && at[k] === total,
  }
}

// ================= 1.2 Unghiuri opuse la vârf =================

const LINE_NAMES = [['M', 'N', 'P', 'Q'], ['A', 'B', 'C', 'D'], ['E', 'F', 'G', 'H'], ['R', 'S', 'T', 'U']]

/** Two lines MN and PQ through O, drawn with ∠MOP at the given measure. */
function twoLines([M, N, P, Q]: string[], a: number, arcs: string[] = [], text: [number, number, string][] = []): Fig {
  return raysFig({ [M]: 180, [N]: 0, [P]: 180 + a, [Q]: a }, { base: false, arcs, text })
}

/** Given one of the four angles of two lines, the other three (p. 129, ex. 1; p. 130, ex. 8). */
export function vertGiven(rng: Rng): Made {
  const [M, N, P, Q] = pick(rng, LINE_NAMES)
  const a = int(rng, 15, 165)
  return {
    text: `Dreptele $${M}${N}$ și $${P}${Q}$ sunt concurente în punctul $O$, iar măsura unghiului $${M}O${P}$ este de $${deg(a)}$. a) Calculați măsurile unghiurilor $${M}O${Q}$, $${N}O${Q}$ și $${P}O${N}$. b) Precizați perechile de unghiuri opuse la vârf.`,
    solution: lines(
      `a) $${ang(`${M}O${P}`)}$ și $${ang(`${M}O${Q}`)}$ formează împreună unghiul alungit $${P}O${Q}$: $${ang(`${M}O${Q}`)} = 180^\\circ - ${deg(a)} = ${deg(180 - a)}$.`,
      `Unghiurile opuse la vârf sunt congruente: $${ang(`${N}O${Q}`)} = ${ang(`${M}O${P}`)} = ${deg(a)}$ și $${ang(`${P}O${N}`)} = ${ang(`${M}O${Q}`)} = ${deg(180 - a)}$.`,
      `b) $${M}O${P}$ și $${N}O${Q}$; $${M}O${Q}$ și $${P}O${N}$.`,
    ),
    fig: twoLines([M, N, P, Q], a, [`${P}O${M}`]),
    verify: () => a + (180 - a) === 180,
  }
}

/** Two of the four angles differ by d, or one is k times the other (p. 129, ex. 3; p. 131, ex. 16). */
export function vertDiff(rng: Rng): Made {
  if (rng() < 0.5) {
    const d = int(rng, 2, 60) * 2
    const x = (180 - d) / 2
    return {
      text: `Unul dintre unghiurile care se obțin la intersecția a două drepte concurente are măsura cu $${deg(d)}$ mai mică decât a altuia. Calculați măsurile unghiurilor formate de cele două drepte concurente.`,
      solution: lines(
        'Unghiurile opuse la vârf sunt congruente, deci cele două unghiuri diferite sunt alăturate și formează un unghi alungit:',
        show(`x + (x + ${d}^\\circ) = 180^\\circ \\Rightarrow 2x = ${deg(180 - d)} \\Rightarrow x = ${deg(x)}`),
        `Unghiurile au $${deg(x)}$, $${deg(x + d)}$, $${deg(x)}$ și $${deg(x + d)}$.`,
      ),
      verify: () => Number.isInteger(x) && x > 0,
    }
  }
  const k = pick(rng, [2, 3, 4, 5, 8, 9])
  const x = 180 / (k + 1)
  const times = { 2: 'două', 3: 'trei', 4: 'patru', 5: 'cinci', 8: 'opt', 9: 'nouă' }[k]
  return {
    text: `Două drepte concurente formează patru unghiuri. Măsura unuia dintre ele este de ${times} ori mai mare decât măsura altuia. Calculați măsurile celor patru unghiuri.`,
    solution: lines(
      'Unghiurile opuse la vârf sunt congruente, deci cele două unghiuri sunt alăturate și au suma $180^\\circ$:',
      show(`x + ${k}x = 180^\\circ \\Rightarrow ${k + 1}x = 180^\\circ \\Rightarrow x = ${deg(x)}`),
      `Unghiurile au $${deg(x)}$, $${deg(k * x)}$, $${deg(x)}$ și $${deg(k * x)}$.`,
    ),
    verify: () => Number.isInteger(x) && x * (k + 1) === 180,
  }
}

/** The sum of two, then of three, of the four angles (p. 131, ex. 13, 17). */
export function vertSums(rng: Rng): Made {
  let s2: number
  do s2 = int(rng, 10, 170) * 2; while (s2 === 180)
  const t = int(rng, 91, 175) * 2
  const x = s2 / 2, y = 360 - t
  return {
    text: `Două drepte concurente formează patru unghiuri cu vârful în punctul $O$. Calculați măsura fiecărui unghi, știind că: a) suma măsurilor a două dintre unghiuri este $${deg(s2)}$; b) suma măsurilor a trei dintre unghiuri este $${deg(t)}$.`,
    solution: lines(
      `a) Două unghiuri alăturate au suma $180^\\circ$; cum $${deg(s2)} \\ne 180^\\circ$, cele două unghiuri sunt opuse la vârf, deci congruente: fiecare are $${deg(s2)} : 2 = ${deg(x)}$. Celelalte două au $180^\\circ - ${deg(x)} = ${deg(180 - x)}$.`,
      `b) Suma tuturor celor patru unghiuri este $360^\\circ$, deci al patrulea are $360^\\circ - ${deg(t)} = ${deg(y)}$. Opusul lui are tot $${deg(y)}$, iar celelalte două au $180^\\circ - ${deg(y)} = ${deg(180 - y)}$.`,
    ),
    verify: () => x > 0 && x < 180 && y > 0 && y < 180 && 2 * y + 2 * (180 - y) === 360,
  }
}

/** Two of the angles written with x, opposite or adjacent (p. 130, ex. 12; p. 131, ex. 14). */
export function vertExpr(rng: Rng): Made {
  for (;;) {
    const [M, N, P, Q] = pick(rng, LINE_NAMES)
    const x = int(rng, 3, 40)
    const opposite = rng() < 0.5
    const m = int(rng, 20, 160)
    const m2 = opposite ? m : 180 - m
    const [p1, p2] = shuffle(rng, [-1, 1, 2, 3, 4, 5, 6]).slice(0, 2)
    const [q1, q2] = [m - p1 * x, m2 - p2 * x]
    if (m === 90) continue
    const second = opposite ? `${N}O${Q}` : `${M}O${Q}`
    const eq = opposite ? `${lin(p1, q1)} = ${lin(p2, q2)}` : `(${lin(p1, q1)}) + (${lin(p2, q2)}) = 180`
    const a = p1 - (opposite ? p2 : -p2), b = opposite ? q2 - q1 : 180 - q1 - q2
    if (a === 0) continue
    return {
      text: `Dreptele $${M}${N}$ și $${P}${Q}$ sunt concurente în $O$. Măsura unghiului $${M}O${P}$ este egală cu $(${lin(p1, q1)})^\\circ$, iar măsura unghiului $${second}$ este egală cu $(${lin(p2, q2)})^\\circ$. Calculați-l pe $x$ și măsurile unghiurilor $${M}O${P}$, $${M}O${Q}$, $${N}O${Q}$ și $${P}O${N}$.`,
      solution: lines(
        opposite
          ? `Unghiurile $${M}O${P}$ și $${N}O${Q}$ sunt opuse la vârf, deci congruente:`
          : `Unghiurile $${M}O${P}$ și $${M}O${Q}$ sunt alăturate și formează unghiul alungit $${P}O${Q}$:`,
        show(`${eq} \\Rightarrow ${a === 1 ? '' : a === -1 ? '-' : a}x = ${b} \\Rightarrow x = ${x}`),
        `$${ang(`${M}O${P}`)} = ${ang(`${N}O${Q}`)} = ${deg(m)}$, $${ang(`${M}O${Q}`)} = ${ang(`${P}O${N}`)} = 180^\\circ - ${deg(m)} = ${deg(180 - m)}$.`,
      ),
      fig: twoLines([M, N, P, Q], m),
      verify: () => a * x === b && p1 * x + q1 === m && p2 * x + q2 === m2,
    }
  }
}

/** Three lines through one point (p. 130, ex. 6). */
export function vertThreeLines(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 4, 30) * 5, b = int(rng, 4, 30) * 5
    if (a + b >= 170) continue
    const c = 180 - a - b
    const vals: [string, number][] = [['BOC', 180 - a], ['BOE', c], ['BOD', a], ['DOF', b], ['FOA', c], ['DOA', 180 - a]]
    return {
      text: `Dreptele $AB$, $CD$ și $EF$ sunt concurente într-un punct $O$, iar semidreptele $OA$, $OC$, $OE$, $OB$ se succed în această ordine. Măsura unghiului $AOC$ este egală cu $${deg(a)}$, iar măsura unghiului $COE$ este egală cu $${deg(b)}$. a) Scrieți perechile de unghiuri opuse la vârf care s-au format. b) Calculați măsurile unghiurilor ${vals.map(([n]) => `$${n}$`).join(', ')}.`,
      solution: lines(
        'a) $AOC$ și $BOD$; $COE$ și $DOF$; $EOB$ și $FOA$; $AOE$ și $BOF$; $COB$ și $DOA$; $EOD$ și $FOC$.',
        `b) $${ang('BOC')} = 180^\\circ - ${deg(a)} = ${deg(180 - a)}$ (alăturat lui $AOC$), $${ang('BOE')} = 180^\\circ - ${deg(a)} - ${deg(b)} = ${deg(c)}$.`,
        `Prin unghiuri opuse la vârf: $${ang('BOD')} = ${ang('AOC')} = ${deg(a)}$, $${ang('DOF')} = ${ang('COE')} = ${deg(b)}$, $${ang('FOA')} = ${ang('BOE')} = ${deg(c)}$, $${ang('DOA')} = ${ang('BOC')} = ${deg(180 - a)}$.`,
      ),
      fig: raysFig({ A: 0, C: a, E: a + b, B: 180, D: 180 + a, F: 180 + a + b }, { base: false, arcs: ['AOC', 'COE'] }),
      verify: () => vals.every(([, v]) => v > 0 && v < 180) && a + b + c === 180,
    }
  }
}

/** Three lines, one angle k times another, a third one d larger (p. 130, ex. 11). */
export function vertThreeRatio(rng: Rng): Made {
  for (;;) {
    const k = pick(rng, [2, 3, 4])
    const a = int(rng, 3, 20) * 5
    const b = k * a
    if (a + b >= 170) continue
    const d = b - a
    const c = 180 - a - b
    return {
      text: `Dreptele $AB$, $CD$ și $EF$ sunt concurente în $O$, iar semidreptele $OA$, $OC$, $OE$, $OB$, $OD$, $OF$ se succed în această ordine în jurul punctului $O$. Dacă măsura unghiului $DOF$ este de ${['', '', 'două', 'trei', 'patru'][k]} ori mai mare decât măsura unghiului $AOC$ și măsura unghiului $EOC$ este mai mare cu $${deg(d)}$ decât măsura unghiului $BOD$, calculați măsurile unghiurilor $BOD$, $DOF$ și $AOF$.`,
      solution: lines(
        `Unghiurile opuse la vârf sunt congruente: $${ang('BOD')} = ${ang('AOC')}$ și $${ang('DOF')} = ${ang('COE')}$. Notăm $${ang('AOC')} = x$. Atunci $${ang('DOF')} = ${k}x$ și $${ang('EOC')} = x + ${deg(d)}$, deci:`,
        show(`${k}x = x + ${deg(d)} \\Rightarrow ${k === 2 ? `x = ${deg(a)}` : `${k - 1}x = ${deg(d)} \\Rightarrow x = ${deg(a)}`}`),
        `$${ang('BOD')} = ${deg(a)}$, $${ang('DOF')} = ${deg(b)}$, iar $${ang('AOF')} = ${ang('EOB')} = 180^\\circ - ${deg(a)} - ${deg(b)} = ${deg(c)}$.`,
      ),
      fig: raysFig({ A: 0, C: a, E: a + b, B: 180, D: 180 + a, F: 180 + a + b }, { base: false }),
      verify: () => k * a - a === d && c > 0,
    }
  }
}

/** The perpendicular bisector of AB through its midpoint O and a ray splitting the right angle (p. 131, ex. 19). */
export function vertBisectorSplit(rng: Rng): Made {
  const byRatio = rng() < 0.6
  const k = pick(rng, [2, 4, 5, 8, 9])
  const d = int(rng, 1, 40) * 2
  const eoc = byRatio ? 90 / (k + 1) : (90 - d) / 2
  const aoe = 90 - eoc
  const cond = byRatio ? `$${ang('AOE')} = ${k} \\cdot ${ang('EOC')}$` : `$${ang('AOE')} - ${ang('EOC')} = ${deg(d)}$`
  return {
    text: `Punctul $O$ este mijlocul unui segment $AB$, iar dreapta $CD$ este axa de simetrie a segmentului $AB$. a) Dacă punctul $E$ este în interiorul unghiului $AOC$ și ${cond}, calculați măsurile unghiurilor $AOE$ și $COE$. b) Dacă $OF$ este semidreapta opusă semidreptei $OE$, calculați măsurile unghiurilor $BOF$ și $AOF$.`,
    solution: lines(
      'a) Axa de simetrie a unui segment este perpendiculară pe el în mijlocul lui, deci $\\angle AOC = 90^\\circ$, adică $\\angle AOE + \\angle EOC = 90^\\circ$.',
      byRatio
        ? show(`${k} \\cdot ${ang('EOC')} + ${ang('EOC')} = 90^\\circ \\Rightarrow ${ang('EOC')} = 90^\\circ : ${k + 1} = ${deg(eoc)}, \\quad ${ang('AOE')} = ${deg(aoe)}`)
        : show(`2 \\cdot ${ang('EOC')} + ${deg(d)} = 90^\\circ \\Rightarrow ${ang('EOC')} = ${deg(eoc)}, \\quad ${ang('AOE')} = ${deg(aoe)}`),
      `b) $BOF$ și $AOE$ sunt opuse la vârf: $${ang('BOF')} = ${deg(aoe)}$; $AOF$ și $AOE$ formează unghiul alungit $EOF$: $${ang('AOF')} = 180^\\circ - ${deg(aoe)} = ${deg(180 - aoe)}$.`,
    ),
    fig: raysFig({ A: 180, B: 0, C: 90, D: 270, E: 90 + eoc, F: 270 + eoc }, { base: false, right: ['BOC'] }),
    verify: () => Number.isInteger(eoc) && eoc > 0 && aoe > eoc,
  }
}

/** AOC = p·x, BOC = x, BOE = q·x around the vertical angles of AB and CD (p. 131, ex. 18). */
export function vertMultiples(rng: Rng): Made {
  for (;;) {
    const p = pick(rng, [3, 4, 5, 8, 9, 11, 14, 17])
    const q = int(rng, 2, p - 1)
    const x = 180 / (p + 1)
    const doe = 180 - (q + 1) * x
    if (doe <= 0) continue
    return {
      text: `Dreptele $AB$ și $CD$ sunt concurente în $O$, iar măsura în grade a unghiului $BOC$ este egală cu $x$. Punctul $E$ este de aceeași parte a dreptei $AB$ ca punctul $D$, în interiorul unghiului $BOD$. Dacă $${ang('BOE')} = ${q}x$ și $${ang('AOC')} = ${p}x$, calculați măsurile unghiurilor: a) $BOE$; b) $AOC$; c) $DOE$.`,
      solution: lines(
        `Unghiurile $AOC$ și $BOC$ formează unghiul alungit $AOB$: $${p}x + x = 180$, deci $x = ${x}$.`,
        `a) $${ang('BOE')} = ${q} \\cdot ${deg(x)} = ${deg(q * x)}$. b) $${ang('AOC')} = ${p} \\cdot ${deg(x)} = ${deg(p * x)}$.`,
        `c) $BOD$ este opus la vârf cu $AOC$: $${ang('BOD')} = ${deg(p * x)}$, deci $${ang('DOE')} = ${ang('BOD')} - ${ang('BOE')} = ${deg(p * x)} - ${deg(q * x)} = ${deg(doe)}$.`,
      ),
      fig: raysFig({ A: 180, B: 0, C: x, D: 180 + x, E: 360 - q * x }, { base: false }),
      verify: () => (p + 1) * x === 180 && p * x - q * x === doe,
    }
  }
}

// ================= 1.3 Unghiuri formate în jurul unui punct =================

const around = (names: string[], ms: number[], text?: string[]) => {
  const at = ms.reduce<number[]>((acc, m) => [...acc, acc[acc.length - 1] + m], [15])
  return raysFig(Object.fromEntries(names.map((n, i) => [n, at[i]])), { base: false, text: text?.map((s, i) => [at[i], at[i + 1], s] as [number, number, string]) })
}

/** Two of three angles around a point, the third one (p. 133, ex. 2). */
export function aroundTwo(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 8, 34) * 5, b = int(rng, 8, 34) * 5
    const c = 360 - a - b
    if (c <= 10 || c >= 180) continue
    const [M, N, P] = pick(rng, [['M', 'N', 'P'], ['A', 'B', 'C'], ['R', 'S', 'T'], ['E', 'F', 'G']])
    return {
      text: `Unghiurile $${M}O${N}$, $${N}O${P}$ și $${P}O${M}$ sunt unghiuri în jurul punctului $O$, cu $${ang(`${M}O${N}`)} = ${deg(a)}$ și $${ang(`${N}O${P}`)} = ${deg(b)}$. Calculați măsura unghiului $${P}O${M}$ și precizați ce fel de unghi este.`,
      solution: lines(
        'Suma măsurilor unghiurilor în jurul unui punct este $360^\\circ$:',
        show(`${ang(`${P}O${M}`)} = 360^\\circ - ${deg(a)} - ${deg(b)} = ${deg(c)}`),
        `Unghiul $${P}O${M}$ este ${kindOf(c)}.`,
      ),
      fig: around([M, N, P], [a, b, c], [`${a}°`, `${b}°`, '']),
      verify: () => a + b + c === 360,
    }
  }
}

/** Congruent angles around a point (p. 133, ex. 1), or some congruent and one given. */
export function aroundEqual(rng: Rng): Made {
  if (rng() < 0.5) {
    const n = pick(rng, [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45])
    return {
      text: `În jurul unui punct $O$ sunt ${de(n)} unghiuri congruente, fără puncte interioare comune. a) Care este suma măsurilor lor? b) Care este măsura fiecăruia?`,
      solution: lines('a) Unghiurile sunt în jurul punctului $O$, deci suma măsurilor lor este $360^\\circ$.', `b) $360^\\circ : ${n} = ${deg(360 / n)}$.`),
      verify: () => Number.isInteger(360 / n),
    }
  }
  for (;;) {
    const n = int(rng, 2, 6)
    const a = int(rng, 6, 34) * 5
    const x = (360 - a) / n
    if (!Number.isInteger(x) || x >= 180) continue
    return {
      text: `În jurul unui punct $O$ se formează ${n + 1} unghiuri fără puncte interioare comune. Unul dintre ele are măsura de $${deg(a)}$, iar celelalte ${n} sunt congruente. Aflați măsura fiecăruia dintre unghiurile congruente.`,
      solution: lines('Suma măsurilor unghiurilor în jurul unui punct este $360^\\circ$:', show(`${n}x + ${deg(a)} = 360^\\circ \\Rightarrow ${n}x = ${deg(360 - a)} \\Rightarrow x = ${deg(x)}`)),
      verify: () => n * x + a === 360,
    }
  }
}

/** The angles the hands of a clock describe (p. 133, ex. 8). */
export function clockAngle(rng: Rng): Made {
  const m = pick(rng, [5, 10, 12, 15, 20, 25, 30, 35, 40, 45, 50, 55])
  const h = int(rng, 1, 11)
  const hm = int(rng, 1, 59)
  const hourMin = h * 1800 + hm * 30
  return {
    text: `Calculați ce unghi descrie: a) minutarul (limba mare) unui ceas în ${de(m)} minute; b) orarul (limba mică) unui ceas în ${h === 1 ? 'o oră' : `${h} ore`} și ${hm === 1 ? 'un minut' : de(hm) + ' minute'}.`,
    solution: lines(
      `a) Minutarul face o rotație completă, $360^\\circ$, în $60$ de minute, deci $6^\\circ$ pe minut: $${m} \\cdot 6^\\circ = ${deg(6 * m)}$.`,
      `b) Orarul face $360^\\circ$ în $12$ ore, deci $30^\\circ$ pe oră și $30^\\circ : 60 = 30'$ pe minut:`,
      show(`${h} \\cdot 30^\\circ + ${hm} \\cdot 30' = ${deg(30 * h)} + ${hm * 30}' = ${dm(hourMin)}`),
    ),
    // in minutes of arc: 30° an hour = 1800', 30' a minute
    verify: () => 6 * m <= 360 && hourMin === 30 * h * 60 + 30 * hm,
  }
}

/** Angles around a point written with x (p. 133, ex. 4, 6; p. 134, ex. 13 a). */
export function aroundExpr(rng: Rng): Made {
  for (;;) {
    const k = int(rng, 3, 5)
    const x = int(rng, 4, 12) * 5
    const ps = Array.from({ length: k }, () => int(rng, 1, 4))
    const qs = Array.from({ length: k - 1 }, () => int(rng, -4, 6) * 10)
    const last = 360 - ps.reduce((s, p) => s + p * x, 0) - qs.reduce((s, q) => s + q, 0)
    if (Math.abs(last) > 60 || last % 5) continue
    qs.push(last)
    const ms = ps.map((p, i) => p * x + qs[i])
    if (ms.some((m) => m < 10 || m >= 180) || ms.every((m) => m < 90)) continue
    const P = ps.reduce((a, b) => a + b, 0), Q = qs.reduce((a, b) => a + b, 0)
    const names = ['A', 'B', 'C', 'D', 'E'].slice(0, k)
    const nm = (i: number) => `${names[i]}O${names[(i + 1) % k]}`
    const obtuse = ms.map((m, i) => (m > 90 ? nm(i) : '')).filter(Boolean)
    return {
      text: `În jurul unui punct $O$ se consideră ${k === 3 ? 'trei' : k === 4 ? 'patru' : 'cinci'} unghiuri care nu au puncte interioare comune, ${names.map((_, i) => `$${nm(i)}$`).join(', ')}, cu măsurile de ${ps.map((p, i) => (p === 1 && qs[i] === 0 ? '$x^\\circ$' : `$(${lin(p, qs[i])})^\\circ$`)).join(', ')}. a) Calculați măsurile unghiurilor. b) Există printre ele unghiuri obtuze? Numiți-le!`,
      solution: lines(
        'a) Suma măsurilor unghiurilor în jurul unui punct este $360^\\circ$:',
        show(`${ps.map((p, i) => (p === 1 && qs[i] === 0 ? 'x' : `(${lin(p, qs[i])})`)).join(' + ')} = 360 \\Rightarrow ${P}x ${Q >= 0 ? '+' : '-'} ${Math.abs(Q)} = 360 \\Rightarrow ${P}x = ${360 - Q} \\Rightarrow x = ${x}`),
        `Unghiurile au ${ms.map((m, i) => `$${ang(nm(i))} = ${deg(m)}$`).join(', ')}.`,
        `b) ${obtuse.length ? `Da: ${obtuse.map((s) => `$${s}$`).join(', ')}.` : 'Nu.'}`,
      ),
      fig: around(names, ms),
      verify: () => ms.reduce((a, b) => a + b, 0) === 360 && P * x + Q === 360,
    }
  }
}

/** Three angles around a point, two of them multiples of the first (p. 134, ex. 13 b). */
export function aroundRatio(rng: Rng): Made {
  for (;;) {
    const [k, m] = [int(rng, 2, 6), int(rng, 2, 7)]
    const x = 360 / (1 + k + m)
    // with three angles, k ≠ m forces one of 180° or more; the book (4 and 5) has a straight one
    if (!Number.isInteger(x) || m * x > 180 || k * x > 180) continue
    return {
      text: `Unghiurile $O_1$, $O_2$ și $O_3$ sunt unghiuri în jurul punctului $O$. Aflați măsurile celor trei unghiuri, știind că $${ang('O_2')} = ${k} \\cdot ${ang('O_1')}$ și $${ang('O_3')} = ${m} \\cdot ${ang('O_1')}$.`,
      solution: lines(
        `Notăm $${ang('O_1')} = x$. Suma măsurilor unghiurilor în jurul unui punct este $360^\\circ$:`,
        show(`x + ${k}x + ${m}x = 360^\\circ \\Rightarrow ${1 + k + m}x = 360^\\circ \\Rightarrow x = ${deg(x)}`),
        `$${ang('O_1')} = ${deg(x)}$, $${ang('O_2')} = ${deg(k * x)}$, $${ang('O_3')} = ${deg(m * x)}$${k * x === 180 || m * x === 180 ? ' (un unghi alungit)' : ''}.`,
      ),
      verify: () => x * (1 + k + m) === 360,
    }
  }
}

/** A straight angle AOB, C and D on either side, each angle a multiple of its neighbour (p. 134, ex. 17). */
export function aroundStraightSplit(rng: Rng): Made {
  const ks = [2, 3, 4, 5, 8, 9, 11, 14, 17]
  const [p, q] = shuffle(rng, ks).slice(0, 2)
  const c = 180 / (p + 1), d = 180 / (q + 1)
  return {
    text: `Unghiul $AOB$ este un unghi alungit. Se consideră punctele $C$ și $D$ situate de o parte și de alta a dreptei $AB$, astfel încât $${ang('AOC')} = ${p} \\cdot ${ang('BOC')}$ și $${ang('AOD')} = ${q} \\cdot ${ang('BOD')}$. a) Calculați măsurile unghiurilor $AOC$ și $AOD$. b) Calculați măsura unghiului $COD$ care conține semidreapta $OB$.`,
    solution: lines(
      `a) $AOC$ și $BOC$ formează unghiul alungit $AOB$: $${p}x + x = 180^\\circ$, deci $${ang('BOC')} = ${deg(c)}$ și $${ang('AOC')} = ${deg(p * c)}$.`,
      `La fel, $${q}y + y = 180^\\circ$, deci $${ang('BOD')} = ${deg(d)}$ și $${ang('AOD')} = ${deg(q * d)}$.`,
      `b) $${ang('COD')} = ${ang('COB')} + ${ang('BOD')} = ${deg(c)} + ${deg(d)} = ${deg(c + d)}$. Unghiurile $AOC$, $COB$, $BOD$, $DOA$ sunt în jurul punctului $O$: $${p * c} + ${c} + ${d} + ${q * d} = 360$.`,
    ),
    fig: raysFig({ A: 180, B: 0, C: c, D: -d }, { base: false }),
    verify: () => p * c + c + d + q * d === 360,
  }
}

/** Six rays around O, one angle d larger than the next and the rest given (p. 134, ex. 11). */
export function aroundDiff(rng: Rng): Made {
  for (;;) {
    const [a, b, c, e] = [int(rng, 20, 70), int(rng, 30, 100), int(rng, 20, 70), int(rng, 30, 90)]
    const d = int(rng, 2, 25)
    const rest = 360 - (a + b + c + e + d)
    const y = rest / 2
    if (rest % 2 || y < 10 || y + d >= 150) continue
    return {
      text: `Semidreptele $OA$, $OB$, $OC$, $OD$, $OE$, $OF$ se succed în această ordine în jurul punctului $O$. Se știe că $${ang('AOB')} = ${deg(a)}$, $${ang('BOC')} = ${deg(b)}$, $${ang('COD')} = ${deg(c)}$, $${ang('FOA')} = ${deg(e)}$, iar $${ang('DOE')}$ este cu $${deg(d)}$ mai mare decât $${ang('EOF')}$. Fără a folosi raportorul, calculați măsurile unghiurilor $EOF$ și $DOE$.`,
      solution: lines(
        'Unghiurile $AOB$, $BOC$, $COD$, $DOE$, $EOF$, $FOA$ sunt în jurul punctului $O$, deci suma măsurilor lor este $360^\\circ$. Notăm $\\angle EOF = x$:',
        show(`${a} + ${b} + ${c} + (x + ${d}) + x + ${e} = 360 \\Rightarrow 2x = ${360 - a - b - c - d - e} \\Rightarrow x = ${y}`),
        `$${ang('EOF')} = ${deg(y)}$, $${ang('DOE')} = ${deg(y + d)}$.`,
      ),
      fig: around(['A', 'B', 'C', 'D', 'E', 'F'], [a, b, c, y + d, y, e]),
      verify: () => a + b + c + y + d + y + e === 360,
    }
  }
}


/** n angles around a point in arithmetic progression with a given step: every case (p. 134, ex. 14–15). */
export function aroundArithmetic(rng: Rng): Made {
  const d = pick(rng, [10, 12, 15, 20, 24, 30, 40, 5, 6, 8])
  const cases: [number, number][] = []
  for (let n = 3; n * (n - 1) * d / 2 < 360; n++) {
    const a = (360 - (n * (n - 1) * d) / 2) / n
    if (Number.isInteger(a) && a > 0) cases.push([n, a])
  }
  if (cases.length > 4 || !cases.length) return aroundArithmetic(rng)
  return {
    text: `Se consideră $n$ unghiuri în jurul unui punct, unde $n \\in \\mathbb{N}$ și $n \\ge 3$, având măsurile exprimate în grade prin numere naturale nenule. Dacă, începând cu al doilea unghi, fiecare măsură este cu $${deg(d)}$ mai mare decât a unghiului precedent, determinați pe $n$ și măsurile unghiurilor. Analizați toate cazurile posibile.`,
    solution: lines(
      `Dacă primul unghi are $a$ grade, unghiurile au $a,\\ a + ${d},\\ \\ldots,\\ a + ${d}(n - 1)$, iar suma lor este $360$:`,
      show(`na + ${d} \\cdot \\frac{n(n-1)}{2} = 360`),
      `Încercăm $n = 3, 4, \\ldots$ cât timp $${d} \\cdot \\frac{n(n-1)}{2} < 360$ și păstrăm valorile pentru care $a$ este natural nenul:`,
      ...cases.map(([n, a]) => `$n = ${n}$: $a = ${a}$, unghiurile au $${Array.from({ length: n }, (_, i) => a + i * d).map(deg).join(',\\ ')}$.`),
    ),
    verify: () => cases.every(([n, a]) => n * a + (d * n * (n - 1)) / 2 === 360),
  }
}

/** Can k angles around a point have consecutive natural measures? The largest k (p. 133, ex. 9–10). */
export function aroundCount(rng: Rng): Made {
  const ok = (k: number) => {
    const r = 360 - (k * (k - 1)) / 2
    return r > 0 && r % k === 0 ? r / k : 0
  }
  let max = 0
  for (let k = 2; (k * (k - 1)) / 2 < 360; k++) if (ok(k)) max = k
  const [k1, k2] = shuffle(rng, [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20]).slice(0, 2).sort((a, b) => a - b)
  const say = (k: number) => {
    const n = ok(k)
    return n
      ? `Pentru $k = ${k}$: $${k}n + ${(k * (k - 1)) / 2} = 360$, deci $n = ${n}$; se poate, unghiurile au de la $${deg(n)}$ la $${deg(n + k - 1)}$.`
      : `Pentru $k = ${k}$: $${k}n + ${(k * (k - 1)) / 2} = 360$, deci $${k}n = ${360 - (k * (k - 1)) / 2}$, care nu se împarte exact la $${k}$; nu se poate.`
  }
  return {
    text: `a) Analizați dacă putem avea ${k1} unghiuri în jurul unui punct cu măsurile exprimate în grade prin numere naturale consecutive. b) Aceeași problemă pentru ${k2} unghiuri. c) Determinați numărul maxim de unghiuri care pot fi în jurul unui punct și care au măsurile exprimate prin numere naturale nenule consecutive.`,
    solution: lines(
      'Dacă cel mai mic unghi are $n$ grade, $k$ unghiuri consecutive au suma $kn + \\frac{k(k-1)}{2}$, care trebuie să fie $360$.',
      `a) ${say(k1)}`,
      `b) ${say(k2)}`,
      `c) Trebuie $\\frac{k(k-1)}{2} < 360$ și $k$ să dividă $360 - \\frac{k(k-1)}{2}$. Cea mai mare valoare este $k = ${max}$, cu unghiurile de la $${deg(ok(max))}$ la $${deg(ok(max) + max - 1)}$.`,
    ),
    verify: () => ok(max) > 0 && !ok(max + 1),
  }
}

/** Angles around a point with consecutive measures, or consecutive of the same parity (p. 133, ex. 9; p. 134, ex. 14). */
export function aroundConsecutive(rng: Rng): Made {
  const opts: { k: number; step: number }[] = []
  for (const step of [1, 2]) for (let k = 3; k <= 16; k++) {
    const r = 360 - (step * k * (k - 1)) / 2
    if (r > 0 && r % k === 0) opts.push({ k, step })
  }
  const { k, step } = pick(rng, opts)
  const n = (360 - (step * k * (k - 1)) / 2) / k
  const word = step === 1 ? 'numere naturale consecutive' : 'numere naturale consecutive de aceeași paritate'
  return {
    text: `Se consideră ${k === 3 ? 'trei' : de(k)} unghiuri în jurul unui punct, având măsurile exprimate în grade prin ${word}. Calculați măsurile unghiurilor.`,
    solution: lines(
      `Notăm cu $n$ cea mai mică măsură; celelalte sunt $n + ${step}$, $n + ${2 * step}$, …, $n + ${step * (k - 1)}$, iar suma lor este $360$:`,
      show(`${k}n + ${step === 1 ? '' : `${step} \\cdot `}(1 + 2 + \\ldots + ${k - 1}) = 360 \\Rightarrow ${k}n + ${(step * k * (k - 1)) / 2} = 360 \\Rightarrow n = ${n}`),
      `Unghiurile au $${Array.from({ length: k }, (_, i) => n + step * i).map(deg).join(',\\ ')}$.`,
    ),
    verify: () => Number.isInteger(n) && n > 0,
  }
}

// ================= 1.4 Unghiuri suplementare, unghiuri complementare =================

/** Supplements and complements of measures in degrees and minutes (p. 136, ex. 1–2). */
export function compSuppList(rng: Rng): Made {
  const v = () => (rng() < 0.4 ? int(rng, 5, 85) * 60 : int(rng, 5, 85) * 60 + int(rng, 1, 59))
  const s2 = [v(), v() + (rng() < 0.5 ? 5400 : 0)]
  const c = [v(), v()]
  return {
    text: `a) Calculați măsurile suplementelor unghiurilor cu măsurile $${dm(s2[0])}$ și $${dm(s2[1])}$. b) Calculați măsurile complementelor unghiurilor cu măsurile $${dm(c[0])}$ și $${dm(c[1])}$.`,
    solution: lines(
      'a) Suplementul unui unghi are măsura $180^\\circ$ minus măsura unghiului ($180^\\circ = 179^\\circ 60\'$):',
      show(s2.map((x) => `180^\\circ - ${dm(x)} = ${dm(10800 - x)}`).join(',\\qquad ')),
      'b) Complementul are măsura $90^\\circ$ minus măsura unghiului ($90^\\circ = 89^\\circ 60\'$):',
      show(c.map((x) => `90^\\circ - ${dm(x)} = ${dm(5400 - x)}`).join(',\\qquad ')),
    ),
    verify: () => s2.every((x) => x > 0 && x < 10800) && c.every((x) => x > 0 && x < 5400),
  }
}

/** The sum and the difference of the supplement and the complement (p. 136, ex. 3, 9). */
export function compSuppSum(rng: Rng): Made {
  const a = rng() < 0.5 ? int(rng, 5, 85) * 60 : int(rng, 5, 85) * 60 + int(rng, 1, 59)
  const S = 10800 - a, C = 5400 - a
  return {
    text: `Se consideră un unghi cu măsura de $${dm(a)}$. a) Calculați complementul și suplementul lui. b) Calculați suma și diferența dintre suplementul și complementul acestui unghi. Ce observați despre diferență? Este valabilă observația pentru orice unghi ascuțit?`,
    solution: lines(
      `a) Complementul: $90^\\circ - ${dm(a)} = ${dm(C)}$; suplementul: $180^\\circ - ${dm(a)} = ${dm(S)}$.`,
      `b) Suma: $${dm(S)} + ${dm(C)} = ${dm(S + C)}$; diferența: $${dm(S)} - ${dm(C)} = 90^\\circ$.`,
      'Pentru orice unghi ascuțit cu măsura $x$: $(180^\\circ - x) - (90^\\circ - x) = 90^\\circ$, deci diferența este mereu $90^\\circ$.',
    ),
    verify: () => S - C === 5400,
  }
}

/** Between what values the complement and the supplement lie (p. 137, ex. 16). */
export function compRange(rng: Rng): Made {
  const a = int(rng, 5, 60), b = int(rng, a + 5, 88)
  return {
    text: `Măsura unui unghi este cuprinsă între $${deg(a)}$ și $${deg(b)}$. Precizați între ce valori este cuprinsă măsura: a) complementului său; b) suplementului său.`,
    solution: lines(
      `Din $${a}^\\circ < x < ${b}^\\circ$, scăzând din $90^\\circ$, inegalitățile se întorc:`,
      show(`a)\\ ${90 - b}^\\circ < 90^\\circ - x < ${90 - a}^\\circ, \\qquad b)\\ ${180 - b}^\\circ < 180^\\circ - x < ${180 - a}^\\circ`),
    ),
    verify: () => 90 - b > 0 && 90 - b < 90 - a,
  }
}

/** The complement of the supplement and the supplement of the complement; increase and decrease them (p. 136, ex. 4, 8). */
export function compOfSupp(rng: Rng): Made {
  const a = int(rng, 92, 178), b = int(rng, 3, 87)
  const c = int(rng, 10, 80), dc = int(rng, 1, 9) * 60 + int(rng, 1, 59)
  const sCase = 5400 - c * 60 > dc
  const dec = sCase ? dc : 60 * int(rng, 1, 5)
  return {
    text: `a) Calculați complementul suplementului unghiului cu măsura de $${deg(a)}$. b) Calculați suplementul complementului unghiului cu măsura de $${deg(b)}$. c) Micșorați cu $${dm(dec)}$ măsura complementului unghiului de $${deg(c)}$.`,
    solution: lines(
      `a) Suplementul: $180^\\circ - ${deg(a)} = ${deg(180 - a)}$; complementul acestuia: $90^\\circ - ${deg(180 - a)} = ${deg(a - 90)}$.`,
      `b) Complementul: $90^\\circ - ${deg(b)} = ${deg(90 - b)}$; suplementul acestuia: $180^\\circ - ${deg(90 - b)} = ${deg(90 + b)}$.`,
      `c) Complementul: $90^\\circ - ${deg(c)} = ${deg(90 - c)}$; $${deg(90 - c)} - ${dm(dec)} = ${dm((90 - c) * 60 - dec)}$.`,
    ),
    verify: () => a - 90 > 0 && (90 - c) * 60 - dec > 0,
  }
}

/** Two supplementary or complementary angles, from their difference (p. 137, ex. 12, 13, 19). */
export function compSuppDiff(rng: Rng): Made {
  const supp = rng() < 0.5
  const T = supp ? 10800 : 5400
  if (rng() < 0.6) {
    let d: number
    do d = int(rng, 5, supp ? 150 : 70) * 60 + int(rng, 1, 29) * 2; while (d >= T)
    const small = (T - d) / 2
    return {
      text: `Diferența măsurilor a două unghiuri ${supp ? 'suplementare' : 'complementare'} este $${dm(d)}$. Calculați măsurile celor două unghiuri.`,
      solution: lines(
        `Suma măsurilor este $${supp ? '180' : '90'}^\\circ$. Unghiul mai mic are (suma − diferența) : 2:`,
        show(`(${supp ? '180' : '90'}^\\circ - ${dm(d)}) : 2 = ${dm(T - d)} : 2 = ${dm(small)}, \\qquad ${dm(small)} + ${dm(d)} = ${dm(small + d)}`),
      ),
      verify: () => Number.isInteger(small) && 2 * small + d === T,
    }
  }
  for (;;) {
    const k = int(rng, 2, 4)
    const extra = int(rng, 1, 20) * 60 + int(rng, 0, 59)
    const rest = T - extra
    if (rest <= 0 || rest % (k + 1)) continue
    const x = rest / (k + 1)
    const word = { 2: 'dublul', 3: 'triplul', 4: 'împătritul' }[k]
    return {
      text: `Aflați măsurile a două unghiuri ${supp ? 'suplementare' : 'complementare'}, știind că măsura unuia dintre ele este cu $${dm(extra)}$ mai mare decât ${word} măsurii celuilalt unghi.`,
      solution: lines(
        `Notăm cu $x$ măsura unghiului mai mic; celălalt are $${k}x + ${dm(extra)}$:`,
        show(`x + ${k}x + ${dm(extra)} = ${supp ? 180 : 90}^\\circ \\Rightarrow ${k + 1}x = ${dm(rest)} \\Rightarrow x = ${dm(x)}`),
        `Celălalt unghi are $${dm(T - x)}$.`,
      ),
      verify: () => (k + 1) * x + extra === T,
    }
  }
}

/** An angle that is a part of its complement or supplement, or their ratio given (p. 137, ex. 14, 17, 18). */
export function compSuppRatio(rng: Rng): Made {
  const kind = int(rng, 0, 3)
  if (kind === 0) {
    const supp = rng() < 0.5
    const k = pick(rng, supp ? [2, 3, 4, 5, 8, 9, 11, 14] : [2, 3, 4, 5, 8, 9, 14])
    const T = supp ? 180 : 90
    const x = T / (k + 1)
    if (!Number.isInteger(x)) return compSuppRatio(rng)
    const part = { 2: 'jumătate', 3: 'o treime', 4: 'o pătrime', 5: 'o cincime', 8: 'o optime', 9: 'o nouime', 11: 'a unsprezecea parte', 14: 'a paisprezecea parte' }[k]
    return {
      text: `Calculați măsura unui unghi, știind că este ${part} din ${supp ? 'suplementul' : 'complementul'} său.`,
      solution: show(`x = \\frac{${T}^\\circ - x}{${k}} \\Rightarrow ${k}x = ${T}^\\circ - x \\Rightarrow ${k + 1}x = ${T}^\\circ \\Rightarrow x = ${deg(x)}`),
      verify: () => k * x === T - x,
    }
  }
  if (kind === 1) {
    // only k + 1 dividing 90 gives whole degrees
    const k = pick(rng, [2, 5, 9, 14])
    const x = (90 * k) / (k + 1)
    const word = { 2: 'dublul', 5: 'de cinci ori', 9: 'de nouă ori', 14: 'de paisprezece ori' }[k]
    return {
      text: k === 2 ? `Calculați măsura unui unghi, știind că este ${word} complementului său.` : `Calculați măsura unui unghi, știind că este ${word} mai mare decât complementul său.`,
      solution: show(`x = ${k}(90^\\circ - x) \\Rightarrow ${k + 1}x = ${90 * k}^\\circ \\Rightarrow x = ${deg(x)}`),
      verify: () => Number.isInteger(x),
    }
  }
  if (kind === 2) {
    // (90 − x) : (180 − x) = p : q
    for (;;) {
      const q = int(rng, 3, 9), p = int(rng, 1, q - 1)
      if (2 * p >= q || gcd(p, q) > 1) continue
      const x = (90 * q - 180 * p) / (q - p)
      if (!Number.isInteger(x) || x <= 0) continue
      return {
        text: `Aflați măsura unui unghi, știind că raportul dintre măsura complementului și măsura suplementului său este $\\frac{${p}}{${q}}$.`,
        solution: lines(
          show(`\\frac{90^\\circ - x}{180^\\circ - x} = \\frac{${p}}{${q}} \\Rightarrow ${q}(90^\\circ - x) = ${p}(180^\\circ - x) \\Rightarrow ${90 * q}^\\circ - ${q}x = ${180 * p}^\\circ - ${p === 1 ? '' : p}x`),
          show(`${q - p}x = ${90 * q - 180 * p}^\\circ \\Rightarrow x = ${deg(x)}`),
        ),
        verify: () => q * (90 - x) === p * (180 - x),
      }
    }
  }
  for (;;) {
    const pc = pick(rng, [20, 25, 50, 80, 125, 150, 200, 250, 400])
    const x = (9000 / (100 + pc))
    if (!Number.isInteger(x)) continue
    return {
      text: `Măsura complementului unui unghi reprezintă $${pc}\\%$ din măsura unghiului. Aflați măsura unghiului și măsura suplementului său.`,
      solution: lines(
        show(`90^\\circ - x = \\frac{${pc}}{100} \\cdot x \\Rightarrow 9000 - 100x = ${pc}x \\Rightarrow ${100 + pc}x = 9000 \\Rightarrow x = ${deg(x)}`),
        `Suplementul are $180^\\circ - ${deg(x)} = ${deg(180 - x)}$.`,
      ),
      verify: () => (90 - x) * 100 === pc * x,
    }
  }
}

/** A part of the supplement plus a percent of the complement equals the angle (p. 137, ex. 20). */
export function compSuppMixed(rng: Rng): Made {
  for (;;) {
    const m = int(rng, 2, 9)
    const p = pick(rng, [10, 20, 25, 30, 40, 50, 60, 75])
    const num = 18000 + 90 * p * m, den = 100 + p * m + 100 * m
    if (num % den) continue
    const x = num / den
    if (x <= 0 || x >= 90) continue
    const part = { 2: 'jumătate', 3: 'o treime', 4: 'o pătrime', 5: 'o cincime', 6: 'o șesime', 7: 'o șeptime', 8: 'o optime', 9: 'o nouime' }[m]
    return {
      text: `Determinați măsura unui unghi, știind că suma dintre ${part} din măsura suplementului acelui unghi și $${p}\\%$ din măsura complementului acelui unghi este egală cu măsura unghiului.`,
      solution: lines(
        show(`\\frac{180 - x}{${m}} + \\frac{${p}}{100}(90 - x) = x \\quad \\big| \\cdot ${100 * m}`),
        show(`100(180 - x) + ${p * m}(90 - x) = ${100 * m}x \\Rightarrow 18000 + ${90 * p * m} = ${den}x \\Rightarrow x = ${num} : ${den} = ${x}`),
        `Unghiul are $${deg(x)}$.`,
      ),
      verify: () => Math.abs((180 - x) / m + (p / 100) * (90 - x) - x) < 1e-9,
    }
  }
}

/** Rays in a half-plane, the opposite ray, and the complementary pairs (p. 137, ex. 10). */
export function compSemiplane(rng: Rng): Made {
  for (;;) {
    const b = int(rng, 2, 16) * 5
    const c = b + int(rng, 2, 14) * 5
    const d = c + int(rng, 2, 14) * 5
    if (d >= 175) continue
    const at: Record<string, number> = { A: 0, B: b, C: c, D: d, E: 180 }
    const R = Object.keys(at)
    const angles: [string, number][] = []
    for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) if (!(i === 0 && j === 4)) angles.push([`${R[i]}O${R[j]}`, at[R[j]] - at[R[i]]])
    const pairs: string[] = []
    for (let i = 0; i < angles.length; i++) for (let j = i + 1; j < angles.length; j++) if (angles[i][1] + angles[j][1] === 90) pairs.push(`$${angles[i][0]}$ și $${angles[j][0]}$`)
    if (!pairs.length || pairs.length > 5) continue
    return {
      text: `Se consideră un semiplan limitat de dreapta $AO$. În acest semiplan se construiesc semidreptele $OB$, $OC$ și $OD$, astfel încât $${ang('AOB')} = ${deg(b)}$, $${ang('AOC')} = ${deg(c)}$ și $${ang('AOD')} = ${deg(d)}$. a) Știind că $OE$ este semidreapta opusă semidreptei $OA$, calculați măsura unghiului $DOE$. b) Găsiți perechile de unghiuri complementare din figură.`,
      solution: lines(
        `a) $AOD$ și $DOE$ formează unghiul alungit $AOE$: $${ang('DOE')} = 180^\\circ - ${deg(d)} = ${deg(180 - d)}$.`,
        `b) Măsurile unghiurilor din figură: ${angles.map(([n, v]) => `$${ang(n)} = ${deg(v)}$`).join(', ')}. Perechile cu suma $90^\\circ$: ${pairs.join('; ')}.`,
      ),
      fig: raysFig(at, { base: true }),
      verify: () => pairs.length > 0 && 180 - d > 0,
    }
  }
}

// ================= 1.5 Unghiuri adiacente, bisectoarea unui unghi; Testul 1 (p. 142) =================

/** The halves of an angle cut by its bisector, and the angle from its half (definition, p. 139). */
export function bisBasic(rng: Rng): Made {
  const a = int(rng, 21, 178)
  const h = int(rng, 10, 85) * 60 + pick(rng, [0, 15, 20, 30, 40, 45])
  return {
    text: `a) Semidreapta $OM$ este bisectoarea unghiului $AOB$, cu $${ang('AOB')} = ${deg(a)}$. Calculați măsurile unghiurilor $AOM$ și $MOB$. b) Semidreapta $ON$ este bisectoarea unghiului $COD$, iar $${ang('CON')} = ${dm(h)}$. Calculați măsura unghiului $COD$.`,
    solution: lines(
      `a) Bisectoarea formează cu laturile unghiului două unghiuri congruente: $${ang('AOM')} = ${ang('MOB')} = ${deg(a)} : 2 = ${dm(a * 30)}$${a % 2 ? ` (restul de $1^\\circ = 60'$ se împarte la $2$)` : ''}.`,
      `b) $${ang('COD')} = 2 \\cdot ${ang('CON')} = 2 \\cdot ${dm(h)} = ${dm(2 * h)}$.`,
    ),
    fig: raysFig({ A: 0, M: a / 2, B: a }, { base: a <= 180, arcs: ['AOM', 'MOB'] }),
    verify: () => a * 30 * 2 === a * 60 && 2 * h < 10800,
  }
}

/** A ray inside an angle: the other angle and the adjacent pairs (p. 139, ex. 4). */
export function bisAdjacent(rng: Rng): Made {
  const a = int(rng, 18, 34) * 5, b = int(rng, 4, a / 5 - 4) * 5
  return {
    text: `Semidreapta $ON$ este în interiorul unghiului $POM$, cu $${ang('POM')} = ${deg(a)}$ și $${ang('MON')} = ${deg(b)}$. a) Calculați măsura unghiului $PON$. b) Numiți unghiurile adiacente din figură.`,
    solution: lines(
      `a) $${ang('PON')} = ${ang('POM')} - ${ang('MON')} = ${deg(a)} - ${deg(b)} = ${deg(a - b)}$.`,
      'b) $MON$ și $NOP$ au vârful comun $O$, latura comună $ON$ și interioarele disjuncte, deci sunt adiacente. $POM$ și $MON$ nu sunt adiacente, pentru că au puncte interioare comune.',
    ),
    fig: raysFig({ M: 0, N: b, P: a }, { base: true, arcs: ['MON', 'NOP'] }),
    verify: () => a - b > 0,
  }
}

/** An angle congruent with its complement or supplement; the supplement of the complement given (p. 142, Testul 1, IV.2). */
export function bisTestCongruent(rng: Rng): Made {
  const s = int(rng, 91, 179)
  const c = int(rng, 1, 89)
  const which = rng() < 0.5
  return {
    text: `Calculați măsura unui unghi care: a) este congruent cu complementul său; b) este congruent cu suplementul său; c) ${which ? `are măsura suplementului complementului său de $${deg(s)}$` : `are măsura complementului suplementului său de $${deg(c)}$`}.`,
    solution: lines(
      'a) $x = 90^\\circ - x \\Rightarrow 2x = 90^\\circ \\Rightarrow x = 45^\\circ$.',
      'b) $x = 180^\\circ - x \\Rightarrow 2x = 180^\\circ \\Rightarrow x = 90^\\circ$.',
      which
        ? `c) $180^\\circ - (90^\\circ - x) = 90^\\circ + x = ${deg(s)} \\Rightarrow x = ${deg(s - 90)}$.`
        : `c) $90^\\circ - (180^\\circ - x) = x - 90^\\circ = ${deg(c)} \\Rightarrow x = ${deg(c + 90)}$.`,
    ),
    verify: () => s - 90 > 0 && c + 90 < 180,
  }
}

/** Two complementary (or supplementary) angles with a common side, not adjacent: the rest and the angle of the bisectors (p. 140, ex. 7). */
export function bisComplementary(rng: Rng): Made {
  const comp = rng() < 0.6
  const T = comp ? 90 : 180
  const a = comp ? int(rng, 48, 85) : int(rng, 95, 170)
  const o = T - a
  const boc = a - o
  const bis = (a - o) / 2
  return {
    text: `Unghiurile $AOB$ și $AOC$ sunt ${comp ? 'complementare' : 'suplementare'} și neadiacente. Dacă măsura unghiului $AOB$ este egală cu $${deg(a)}$, calculați măsura unghiului $BOC$ și măsura unghiului format de bisectoarele unghiurilor $AOB$ și $AOC$.`,
    solution: lines(
      `$${ang('AOC')} = ${T}^\\circ - ${deg(a)} = ${deg(o)}$. Unghiurile au latura comună $OA$ și nu sunt adiacente, deci $OC$ este în interiorul unghiului $AOB$:`,
      show(`${ang('BOC')} = ${deg(a)} - ${deg(o)} = ${deg(boc)}`),
      `Bisectoarele fac cu $OA$ unghiuri de $${deg(a)} : 2 = ${dm(a * 30)}$ și $${deg(o)} : 2 = ${dm(o * 30)}$, de aceeași parte a lui $OA$, deci unghiul dintre ele are $${dm(a * 30)} - ${dm(o * 30)} = ${dm(bis * 60)}$.`,
    ),
    fig: raysFig({ A: 0, C: o, B: a }, { base: true, arcs: ['AOC'] }),
    verify: () => boc > 0 && a / 2 - o / 2 === bis,
  }
}

/** Adjacent complementary or supplementary angles with x, and the angle of their bisectors (p. 140, ex. 8; p. 141, ex. 16). */
export function bisExprAdj(rng: Rng): Made {
  for (;;) {
    const T = pick(rng, [90, 180])
    const x = int(rng, 5, T === 90 ? 25 : 45)
    const [p1, p2] = [int(rng, 1, 3), int(rng, 1, 4)]
    const q1 = int(rng, -15, 20)
    const q2 = T - p1 * x - q1 - p2 * x
    const [m1, m2] = [p1 * x + q1, p2 * x + q2]
    if (m1 <= 5 || m2 <= 5 || Math.abs(q2) > 60 || q1 === 0 || m1 === m2) continue
    return {
      text: `Se consideră două unghiuri adiacente ${T === 90 ? 'complementare' : 'suplementare'} $AOB$ și $BOC$, cu $${ang('AOB')} = (${lin(p1, q1)})^\\circ$ și $${ang('BOC')} = (${lin(p2, q2)})^\\circ$. a) Calculați măsurile unghiurilor $AOB$ și $BOC$. b) Notăm cu $OM$ bisectoarea unghiului $AOB$ și cu $ON$ bisectoarea unghiului $BOC$. Calculați măsura unghiului $MON$. Ce observați?`,
      solution: lines(
        `a) $(${lin(p1, q1)}) + (${lin(p2, q2)}) = ${T} \\Rightarrow ${p1 + p2}x ${q1 + q2 >= 0 ? '+' : '-'} ${Math.abs(q1 + q2)} = ${T} \\Rightarrow x = ${x}$, deci $${ang('AOB')} = ${deg(m1)}$ și $${ang('BOC')} = ${deg(m2)}$.`,
        `b) $${ang('MOB')} = ${dm(m1 * 30)}$ și $${ang('BON')} = ${dm(m2 * 30)}$, iar $OB$ este între $OM$ și $ON$: $${ang('MON')} = ${dm(m1 * 30)} + ${dm(m2 * 30)} = ${deg(T / 2)}$.`,
        `Observăm că $${ang('MON')}$ este jumătate din $${deg(T)}$, oricare ar fi cele două unghiuri.`,
      ),
      fig: raysFig({ A: 0, M: m1 / 2, B: m1, N: m1 + m2 / 2, C: T }, { base: true, arcs: ['AOM', 'MOB', 'BON', 'NOC'] }),
      verify: () => m1 + m2 === T && (m1 + m2) / 2 === T / 2,
    }
  }
}

/** The angle of the bisectors of two angles with a common side, in both cases (p. 140, ex. 13; p. 141, ex. 14). */
export function bisectorsAngle(rng: Rng): Made {
  if (rng() < 0.5) {
    const t = int(rng, 8, 85)
    return {
      text: `Se consideră unghiurile $AOB$ și $COB$, astfel încât măsura unghiului format de bisectoarele lor să fie de $${deg(t)}$. Analizați cazurile posibile și calculați măsura unghiului $AOC$.`,
      solution: lines(
        'Notăm cu $OM$ și $ON$ bisectoarele unghiurilor $AOB$ și $COB$.',
        `Cazul 1: unghiurile sunt adiacente. Atunci $${ang('MON')} = \\frac{${ang('AOB')}}{2} + \\frac{${ang('COB')}}{2} = \\frac{${ang('AOC')}}{2}$, deci $${ang('AOC')} = 2 \\cdot ${deg(t)} = ${deg(2 * t)}$.`,
        `Cazul 2: unghiurile au interioare comune (de exemplu $OC$ în interiorul lui $AOB$). Atunci $${ang('MON')} = \\frac{${ang('AOB')}}{2} - \\frac{${ang('COB')}}{2} = \\frac{${ang('AOC')}}{2}$, deci tot $${ang('AOC')} = ${deg(2 * t)}$.`,
      ),
      verify: () => 2 * t < 180,
    }
  }
  const d = int(rng, 10, 160)
  return {
    text: `Diferența dintre măsurile a două unghiuri neadiacente care au vârful comun și o latură comună este de $${deg(d)}$. Calculați măsura unghiului format de bisectoarele celor două unghiuri.`,
    solution: lines(
      'Fie unghiurile $AOB$ și $AOC$, cu latura comună $OA$ și $OC$ în interiorul lui $AOB$, iar $OM$, $ON$ bisectoarele lor. Bisectoarele sunt de aceeași parte a lui $OA$:',
      show(`${ang('MON')} = \\frac{${ang('AOB')}}{2} - \\frac{${ang('AOC')}}{2} = \\frac{${ang('AOB')} - ${ang('AOC')}}{2} = \\frac{${d}^\\circ}{2} = ${dm(d * 30)}`),
    ),
    verify: () => d * 30 === (d / 2) * 60,
  }
}

/** Adjacent complementary angles and a point Q given by ratios (p. 140, ex. 9). */
export function bisRatios(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 1, 5), b = int(rng, 1, 5), c = pick(rng, [2, 3])
    if (a === b || gcd(a, b) > 1) continue
    const mop = (90 * b) / (a + b)
    const moq = mop / c
    if (!Number.isInteger(mop) || !Number.isInteger(moq)) continue
    const nop = 90 - mop
    const fr = (k: number) => (k === 1 ? '' : `\\frac{1}{${k}} \\cdot `)
    return {
      text: `Unghiurile $MOP$ și $NOP$ sunt adiacente complementare și se consideră un punct $Q$ în semiplanul determinat de dreapta $OP$ care conține punctul $M$, astfel încât $${ang('MOQ')} = \\frac{1}{${c}} \\cdot ${ang('MOP')}$ și $${fr(a)}${ang('NOP')} = ${fr(b)}${ang('MOP')}$. Calculați măsurile unghiurilor $NOP$, $POQ$, $QOM$ și $POM$.`,
      solution: lines(
        `Din a doua relație, $${ang('NOP')} = ${b === 1 ? a : `\\frac{${a}}{${b}}`}${ang('MOP')}$. Unghiurile sunt complementare:`,
        show(`${ang('MOP')} + ${b === 1 ? a : `\\frac{${a}}{${b}}`}${ang('MOP')} = 90^\\circ \\Rightarrow ${b === 1 ? a + b : `\\frac{${a + b}}{${b}}`}${ang('MOP')} = 90^\\circ \\Rightarrow ${ang('MOP')} = ${deg(mop)}`),
        `$${ang('NOP')} = 90^\\circ - ${deg(mop)} = ${deg(nop)}$, $${ang('QOM')} = ${deg(mop)} : ${c} = ${deg(moq)}$, iar $Q$ este în interiorul unghiului $MOP$, deci $${ang('POQ')} = ${deg(mop)} - ${deg(moq)} = ${deg(mop - moq)}$.`,
      ),
      fig: raysFig({ N: 0, P: nop, Q: nop + mop - moq, M: 90 }, { base: true, right: ['NOM'] }),
      verify: () => b * nop === a * mop && mop + nop === 90,
    }
  }
}

/** A ray inside a straight angle and the bisectors of the two parts (p. 140, ex. 11). */
export function bisStraight(rng: Rng): Made {
  const a = int(rng, 15, 82) * 2
  return {
    text: `Unghiul $AOB$ este alungit, iar semidreapta $OM$ este interioară unghiului $AOB$, cu $${ang('AOM')} = ${deg(a)}$. Semidreptele $OC$ și $OD$ sunt bisectoarele unghiurilor $AOM$, respectiv $BOM$. a) Calculați măsurile unghiurilor $AOC$, $MOD$ și $COD$. b) Arătați că unghiul $COD$ este drept oricare ar fi măsura unghiului $AOM$.`,
    solution: lines(
      `a) $${ang('AOC')} = ${ang('COM')} = ${deg(a)} : 2 = ${deg(a / 2)}$; $${ang('BOM')} = 180^\\circ - ${deg(a)} = ${deg(180 - a)}$, deci $${ang('MOD')} = ${ang('DOB')} = ${deg((180 - a) / 2)}$; $${ang('COD')} = ${deg(a / 2)} + ${deg((180 - a) / 2)} = 90^\\circ$.`,
      'b) $\\angle COD = \\frac{\\angle AOM}{2} + \\frac{\\angle MOB}{2} = \\frac{\\angle AOB}{2} = \\frac{180^\\circ}{2} = 90^\\circ$.',
    ),
    fig: raysFig({ A: 180, C: 180 - a / 2, M: 180 - a, D: (180 - a) / 2, B: 0 }, { base: true, right: ['DOC'] }),
    verify: () => a / 2 + (180 - a) / 2 === 90,
  }
}

/** Successive bisectors doubling the angle, then the bisector of the straight angle (p. 140, ex. 10). */
export function bisChain(rng: Rng): Made {
  const x = int(rng, 5, 22)
  const aoe = 8 * x, eof = 180 - aoe, dom = Math.abs(90 - 4 * x)
  return {
    text: `Se consideră unghiurile adiacente $AOB$, $BOC$, $COD$, $DOE$ și $EOF$, astfel încât $OB$ este bisectoarea unghiului $AOC$, $OC$ este bisectoarea unghiului $AOD$, $OD$ este bisectoarea unghiului $AOE$ și $${ang('AOB')} = ${deg(x)}$. a) Calculați măsura unghiului $AOE$. b) Ce măsură trebuie să aibă unghiul $EOF$, astfel încât unghiul $AOF$ să fie un unghi alungit? c) Dacă $OM$ este bisectoarea unghiului alungit $AOF$, calculați măsura unghiului $DOM$.`,
    solution: lines(
      `a) Fiecare bisectoare dublează unghiul: $${ang('AOC')} = 2 \\cdot ${deg(x)} = ${deg(2 * x)}$, $${ang('AOD')} = 2 \\cdot ${deg(2 * x)} = ${deg(4 * x)}$, $${ang('AOE')} = 2 \\cdot ${deg(4 * x)} = ${deg(aoe)}$.`,
      `b) $${ang('EOF')} = 180^\\circ - ${deg(aoe)} = ${deg(eof)}$.`,
      `c) $${ang('AOM')} = 90^\\circ$, iar $${ang('AOD')} = ${deg(4 * x)}$, deci $${ang('DOM')} = ${4 * x > 90 ? `${deg(4 * x)} - 90^\\circ` : `90^\\circ - ${deg(4 * x)}`} = ${deg(dom)}$.`,
    ),
    verify: () => aoe < 180 && dom > 0,
  }
}

/** OC bisects AOB, OD opposite OB, EOC right: OE bisects AOD (p. 141, ex. 15). */
export function bisOpposite(rng: Rng): Made {
  const opts: [string, number][] = [['\\frac{1}{3}', 30], ['\\frac{2}{3}', 60], ['\\frac{1}{2}', 45], ['\\frac{1}{5}', 18], ['\\frac{2}{5}', 36], ['\\frac{3}{5}', 54], ['\\frac{4}{5}', 72], ['\\frac{1}{6}', 15], ['\\frac{5}{6}', 75], ['\\frac{2}{9}', 20], ['\\frac{4}{9}', 40], ['\\frac{5}{9}', 50], ['\\frac{7}{9}', 70], ['\\frac{1}{10}', 9], ['\\frac{3}{10}', 27], ['\\frac{7}{10}', 63]]
  const [f, y] = pick(rng, opts)
  const boc = 90 - y
  return {
    text: `Semidreapta $OC$ este bisectoarea unghiului $AOB$, $OD$ este semidreapta opusă semidreptei $OB$, punctele $A$ și $E$ se află în același semiplan determinat de dreapta $BD$, iar unghiul $EOC$ are $90^\\circ$. Dacă măsura unghiului $DOE$ este egală cu $${f}$ din măsura unui unghi drept: a) calculați măsura unghiului $BOC$; b) arătați că $OE$ este bisectoarea unghiului $AOD$.`,
    solution: lines(
      `$${ang('DOE')} = ${f} \\cdot 90^\\circ = ${deg(y)}$. Unghiurile $DOE$, $EOC$, $COB$ formează unghiul alungit $DOB$.`,
      `a) $${ang('BOC')} = 180^\\circ - 90^\\circ - ${deg(y)} = ${deg(boc)}$.`,
      `b) $${ang('AOC')} = ${ang('BOC')} = ${deg(boc)}$, deci $${ang('AOE')} = 90^\\circ - ${deg(boc)} = ${deg(y)} = ${ang('DOE')}$. Cum $OE$ este în interiorul unghiului $AOD$, $OE$ este bisectoarea lui.`,
    ),
    fig: raysFig({ B: 0, C: boc, A: 2 * boc, E: 180 - y, D: 180 }, { base: true, right: ['COE'] }),
    verify: () => 2 * boc + 2 * y === 180,
  }
}

/** The angle between the bisector and a ray inside, as a half-difference (p. 141, ex. 19 c). */
export function bisSemidiff(rng: Rng): Made {
  const a = int(rng, 20, 85) * 2
  const c = int(rng, 3, a / 2 - 3)
  return {
    text: `Semidreapta $OC$ este bisectoarea unghiului $AOB$, cu $${ang('AOB')} = ${deg(a)}$, iar semidreapta $OM$ este interioară unghiului $BOC$, cu $${ang('COM')} = ${deg(c)}$. a) Calculați măsurile unghiurilor $BOM$ și $AOM$. b) Arătați că $${ang('COM')} = \\frac{${ang('AOM')} - ${ang('BOM')}}{2}$.`,
    solution: lines(
      `a) $${ang('BOC')} = ${ang('AOC')} = ${deg(a / 2)}$. $${ang('BOM')} = ${deg(a / 2)} - ${deg(c)} = ${deg(a / 2 - c)}$, $${ang('AOM')} = ${deg(a / 2)} + ${deg(c)} = ${deg(a / 2 + c)}$.`,
      `b) $\\frac{${deg(a / 2 + c)} - ${deg(a / 2 - c)}}{2} = \\frac{${deg(2 * c)}}{2} = ${deg(c)} = ${ang('COM')}$. În general, $${ang('AOM')} - ${ang('BOM')} = (${ang('AOC')} + ${ang('COM')}) - (${ang('BOC')} - ${ang('COM')}) = 2 \\cdot ${ang('COM')}$.`,
    ),
    fig: raysFig({ B: 0, M: a / 2 - c, C: a / 2, A: a }, { base: true, arcs: ['AOC', 'COB'] }),
    verify: () => (a / 2 + c - (a / 2 - c)) / 2 === c,
  }
}

/** Angles AOB and COD with bisectors OX and OY (p. 141, ex. 20 c). */
export function bisXOY(rng: Rng): Made {
  for (;;) {
    const w = int(rng, 4, 16) * 5, b = int(rng, 10, 34) * 5
    if (b <= w + 10 || (b - w) % 2) continue
    const s = (b - w) / 2
    return {
      text: `Se dă unghiul $XOY$ și, în același semiplan cu el, se consideră unghiurile $AOB$ și $COD$, având ca bisectoare semidreptele $OX$, respectiv $OY$. Semidreptele $OA$ și $OC$ sunt între $OX$ și $OY$, iar $OA$ este interioară unghiului $XOC$. Dacă $${ang('BOD')} = ${deg(b)}$ și $${ang('AOC')} = ${deg(w)}$, calculați suma măsurilor unghiurilor $BOX$ și $DOY$ și măsura unghiului $XOY$.`,
      solution: lines(
        `Din bisectoare: $${ang('BOX')} = ${ang('XOA')}$ și $${ang('DOY')} = ${ang('YOC')}$. Semidreptele sunt, în ordine, $OB$, $OX$, $OA$, $OC$, $OY$, $OD$, deci:`,
        show(`${ang('BOD')} = 2 \\cdot ${ang('BOX')} + ${ang('AOC')} + 2 \\cdot ${ang('DOY')} \\Rightarrow ${ang('BOX')} + ${ang('DOY')} = \\frac{${deg(b)} - ${deg(w)}}{2} = ${deg(s)}`),
        `$${ang('XOY')} = ${ang('XOA')} + ${ang('AOC')} + ${ang('COY')} = ${deg(s)} + ${deg(w)} = ${deg(s + w)}$.`,
      ),
      verify: () => 2 * s + w === b,
    }
  }
}

/** n angles around a point measuring x, 2x, 3x, …, the last one given (p. 142, Testul 1, IV.1). */
export function bisTestSeries(rng: Rng): Made {
  const P = pick(rng, ['O', 'P', 'Q', 'M', 'S'])
  if (rng() < 0.4) {
    // the first angle given: n(n+1)/2 · x = 360
    const [n, x] = pick(rng, [[3, 60], [4, 36], [5, 24], [8, 10], [9, 8], [15, 3], [3, 60], [15, 3]].filter(([k, v]) => (k * (k + 1) * v) / 2 === 360))
    return {
      text: `În jurul unui punct $${P}$ se construiesc $n$ unghiuri astfel: primul are măsura de $${deg(x)}$, al doilea de $${deg(2 * x)}$, al treilea de $${deg(3 * x)}$ și așa mai departe, fiecare având măsura egală cu primul înmulțit cu numărul său de ordine. Determinați numărul $n$ și măsura celui mai mare unghi.`,
      solution: lines(
        show(`${x} + 2 \\cdot ${x} + \\ldots + n \\cdot ${x} = 360 \\Rightarrow ${x} \\cdot \\frac{n(n+1)}{2} = 360 \\Rightarrow n(n+1) = ${720 / x}`),
        `$${720 / x} = ${n} \\cdot ${n + 1}$, deci $n = ${n}$, iar cel mai mare unghi are $${n} \\cdot ${deg(x)} = ${deg(n * x)}$.`,
      ),
      verify: () => (n * (n + 1) * x) / 2 === 360,
    }
  }
  const L = pick(rng, [45, 72, 80, 120, 144])
  const n = 720 / L - 1
  const x = L / n
  return {
    text: `În jurul unui punct $${P}$ se construiesc $n$ unghiuri astfel: primul unghi are măsura egală cu $x^\\circ$, al doilea are măsura egală cu $2x^\\circ$, al treilea cu $3x^\\circ$ și așa mai departe. Se știe că al $n$-lea unghi are măsura egală cu $${deg(L)}$, unde $n, x \\in \\mathbb{N}^*$. a) Determinați numărul unghiurilor construite. b) Calculați măsurile unghiurilor construite în jurul punctului $${P}$.`,
    solution: lines(
      `a) Suma măsurilor este $360^\\circ$: $x + 2x + \\ldots + nx = \\frac{n(n+1)}{2} \\cdot x = 360$. Cum $nx = ${L}$, obținem $\\frac{(n+1) \\cdot ${L}}{2} = 360$, deci $n + 1 = ${720 / L}$ și $n = ${n}$.`,
      `b) $x = ${L} : ${n} = ${x}$, deci unghiurile au $${Array.from({ length: n }, (_, i) => (i + 1) * x).map(deg).join(',\\ ')}$.`,
    ),
    verify: () => Number.isInteger(x) && (x * n * (n + 1)) / 2 === 360,
  }
}

/** Two lines, one angle given, two others with x and y, and the bisectors of two adjacent angles (p. 144, Testul 3, IV.2). */
export function testLinesXY(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 6, 34) * 5
    const p = pick(rng, [2, 3, 4, 5])
    const x = a / p
    const q = pick(rng, [2, 3, 4, 5, 6]), r = int(rng, 1, 6) * 5
    const y = (180 - a - r) / q
    if (!Number.isInteger(x) || !Number.isInteger(y) || y <= 0) continue
    const [k, m] = [pick(rng, [2, 3, 4, 5]), int(rng, 1, 20)]
    return {
      text: `Dreptele $AB$ și $CD$ sunt concurente în punctul $O$ și $${ang('AOC')} = ${deg(a)}$. a) Aflați $x$, știind că $${ang('BOD')} = (${p}x)^\\circ$. b) Calculați $${k}y - ${m}$, știind că $${ang('BOC')} = (${q}y + ${r})^\\circ$. c) Dacă semidreptele $OM$ și $ON$ sunt bisectoarele unghiurilor $AOD$ și $BOD$, aflați măsura unghiului $MON$.`,
      solution: lines(
        `a) $BOD$ și $AOC$ sunt opuse la vârf: $${p}x = ${a}$, deci $x = ${x}$.`,
        `b) $BOC$ și $AOC$ sunt adiacente suplementare: $${q}y + ${r} = 180 - ${a} = ${180 - a}$, deci $${q}y = ${180 - a - r}$, $y = ${y}$ și $${k}y - ${m} = ${k * y - m}$.`,
        `c) $AOD$ și $BOD$ sunt adiacente suplementare, deci $${ang('MON')} = \\frac{${ang('AOD')} + ${ang('BOD')}}{2} = \\frac{180^\\circ}{2} = 90^\\circ$.`,
      ),
      fig: raysFig({ B: 0, C: 180 - a, A: 180, D: 360 - a }, { base: false, arcs: ['COA'] }),
      verify: () => p * x === a && q * y + r + a === 180,
    }
  }
}

/** The bisectors of two adjacent angles form an obtuse angle; the opposite ray of the bisector of AOC (p. 143, Testul 2, IV.1). */
export function testBisReflex(rng: Rng): Made {
  for (;;) {
    const t = int(rng, 92, 170)
    const d = int(rng, 2, 40)
    if (t + d >= 180 || t - d <= 10) continue
    const aoc = 360 - 2 * t
    return {
      text: `Unghiul format de bisectoarele unghiurilor adiacente $AOB$ și $BOC$ este de $${deg(t)}$. a) Determinați măsura unghiului $AOC$. b) Dacă unghiul format de semidreapta opusă bisectoarei unghiului $AOC$ cu semidreapta $OB$ are măsura egală cu $${deg(d)}$, iar $${ang('AOB')} > ${ang('BOC')}$, calculați măsurile unghiurilor $AOB$ și $BOC$.`,
      solution: lines(
        `a) Unghiul bisectoarelor este jumătate din suma unghiurilor adiacente: $${ang('AOB')} + ${ang('BOC')} = 2 \\cdot ${deg(t)} = ${deg(2 * t)}$. Cum suma depășește $180^\\circ$, unghiul $AOC$ (cel care nu conține $OB$) are $360^\\circ - ${deg(2 * t)} = ${deg(aoc)}$.`,
        `b) Semidreapta opusă bisectoarei unghiului $AOC$ împarte în două părți egale unghiul de $${deg(2 * t)}$ care conține $OB$; fiecare parte are $${deg(t)}$. $OB$ este la $${deg(d)}$ de ea, spre $OC$:`,
        show(`${ang('AOB')} = ${deg(t)} + ${deg(d)} = ${deg(t + d)}, \\qquad ${ang('BOC')} = ${deg(t)} - ${deg(d)} = ${deg(t - d)}`),
      ),
      verify: () => t + d + t - d === 2 * t && aoc > 0 && aoc < 180,
    }
  }
}

/** The bisectors of adjacent AOB and AOC form a given angle and AOB : AOC is given (p. 143, Testul 2, IV.2). */
export function testBisRatio(rng: Rng): Made {
  for (;;) {
    const t = int(rng, 30, 89)
    const p = int(rng, 1, 6), q = int(rng, p + 1, 9)
    if (gcd(p, q) > 1 || (2 * t * p) % (p + q)) continue
    const aob = (2 * t * p) / (p + q), aoc = 2 * t - aob
    const toA = 180 - aoc / 2, toB = Math.abs(180 - aob - aoc / 2)
    if (toB === 0) continue
    return {
      text: `Bisectoarele unghiurilor adiacente $AOB$ și $AOC$ formează un unghi cu măsura de $${deg(t)}$ și $\\frac{${ang('AOB')}}{${ang('AOC')}} = \\frac{${p}}{${q}}$. a) Calculați măsura unghiului $BOC$. b) Aflați măsurile unghiurilor formate de bisectoarea unghiului $AOC$ cu semidreptele opuse semidreptelor $OA$, respectiv $OB$.`,
      solution: lines(
        `a) Unghiul bisectoarelor este jumătate din suma unghiurilor: $${ang('AOB')} + ${ang('AOC')} = ${deg(2 * t)}$. Cu $${ang('AOB')} = ${p}k$ și $${ang('AOC')} = ${q}k$: $${p + q}k = ${2 * t}$, deci $${ang('AOB')} = ${deg(aob)}$, $${ang('AOC')} = ${deg(aoc)}$ și $${ang('BOC')} = ${deg(2 * t)}$.`,
        `b) Bisectoarea $OM$ a unghiului $AOC$ face $${dm(aoc * 30)}$ cu $OA$. Cu opusa lui $OA$: $180^\\circ - ${dm(aoc * 30)} = ${dm(toA * 60)}$. Opusa lui $OB$ face $180^\\circ - ${deg(aob)} = ${deg(180 - aob)}$ cu $OA$, de aceeași parte ca $OM$, deci unghiul cu ea are $${dm(toB * 60)}$.`,
      ),
      verify: () => q * aob === p * aoc && aob + aoc === 2 * t,
    }
  }
}

// ================= Testele 1–3 (I–III) și testul de autoevaluare (pp. 142–146) =================
// The fill-ins, multiple choices and arrows asking for a measure, rewritten as plain questions; definitions skipped.

type Item = [string, string]

/** Short questions on complements and supplements (Testul 1, II.1, II.4; Testul 2, I.3–4; Testul 3, I.2–3, II.3). */
export function testQuickComp(rng: Rng): Made {
  const pool: (() => Item)[] = [
    () => {
      const s = int(rng, 4, 32) * 5
      return [`Suma măsurilor complementelor a două unghiuri este egală cu $${deg(s)}$. Cât este suma măsurilor celor două unghiuri?`,
        `$(90^\\circ - x) + (90^\\circ - y) = ${deg(s)}$, deci $x + y = 180^\\circ - ${deg(s)} = ${deg(180 - s)}$.`]
    },
    () => {
      const d = int(rng, 2, 35) * 2
      return [`Unghiurile $M$ și $N$ sunt complementare, iar măsura unghiului $M$ este cu $${deg(d)}$ mai mică decât măsura unghiului $N$. Aflați măsura unghiului $N$.`,
        `$${ang('M')} + ${ang('N')} = 90^\\circ$ și $${ang('N')} - ${ang('M')} = ${deg(d)}$, deci $${ang('N')} = (90^\\circ + ${deg(d)}) : 2 = ${deg((90 + d) / 2)}$.`]
    },
    () => {
      const d = int(rng, 2, 60) * 2
      return [`Unghiurile $A$ și $B$ sunt suplementare, iar măsura unghiului $A$ este cu $${deg(d)}$ mai mare decât măsura unghiului $B$. Aflați măsura unghiului $B$.`,
        `$${ang('A')} + ${ang('B')} = 180^\\circ$ și $${ang('A')} - ${ang('B')} = ${deg(d)}$, deci $${ang('B')} = (180^\\circ - ${deg(d)}) : 2 = ${deg((180 - d) / 2)}$.`]
    },
    () => pick(rng, [
      ['Ce măsură are un unghi congruent cu complementul său?', '$x = 90^\\circ - x$, deci $2x = 90^\\circ$ și $x = 45^\\circ$.'],
      ['Ce măsură are un unghi congruent cu suplementul său?', '$x = 180^\\circ - x$, deci $2x = 180^\\circ$ și $x = 90^\\circ$.'],
    ] as Item[]),
    () => {
      const a = int(rng, 10, 170), comp = a < 90 && rng() < 0.5
      const word = comp ? 'complement' : 'suplement'
      return [`Unghiurile $P$ și $Q$ au același ${word}, iar $${ang('P')} = ${deg(a)}$. Cât este $${ang('Q')}$?`,
        `Două unghiuri care au același ${word} sunt congruente: $${ang('Q')} = ${ang('P')} = ${deg(a)}$.`]
    },
  ]
  const items = shuffle(rng, pool).slice(0, 4).map((f) => f())
  return {
    text: items.map(([q], i) => `${L[i]}) ${q}`).join(' '),
    solution: lines(...items.map(([, s], i) => `${L[i]}) ${s}`)),
    verify: () => items.length === 4,
  }
}

/** Short questions on adjacent angles and bisectors (Testul 1, II.3; Testul 2, II.1–4; Testul 3, II.1, II.4; autoevaluare I.3, II.1, II.4). */
export function testQuickAdj(rng: Rng): Made {
  const pool: (() => Item)[] = [
    () => {
      let s: number
      do s = int(rng, 6, 66) * 5; while (s === 180)
      const r = s < 180 ? s : 360 - s
      return [`Unghiurile $MON$ și $NOP$ sunt adiacente, iar $${ang('MON')} + ${ang('NOP')} = ${deg(s)}$. Ce măsură are unghiul $MOP$ și ce fel de unghi este?`,
        s < 180 ? `Suma este sub $180^\\circ$, deci $${ang('MOP')} = ${deg(s)}$, unghi ${kindOf(s)}.` : `Suma depășește $180^\\circ$, deci unghiul $MOP$ (cel propriu) are $360^\\circ - ${deg(s)} = ${deg(r)}$, unghi ${kindOf(r)}.`]
    },
    () => {
      const a = int(rng, 10, 60), m = int(rng, 10, 85)
      return [`Unghiurile $MON$ și $MOP$ sunt adiacente, $${ang('MON')} = ${deg(a)}$ și $${ang('NOP')} = ${deg(a + m)}$. Aflați măsura complementului unghiului $MOP$.`,
        `$${ang('MOP')} = ${ang('NOP')} - ${ang('MON')} = ${deg(m)}$, iar complementul lui are $90^\\circ - ${deg(m)} = ${deg(90 - m)}$.`]
    },
    () => {
      const a = int(rng, 30, 170)
      let b: number
      do b = int(rng, 10, 160); while (Math.abs(a - b) < 10)
      return [`Unghiurile $MON$ și $NOP$ nu sunt adiacente, $${ang('MON')} = ${deg(a)}$ și $${ang('NOP')} = ${deg(b)}$. Aflați măsura unghiului $MOP$.`,
        `Semidreptele $OM$ și $OP$ sunt de aceeași parte a lui $ON$, deci $${ang('MOP')} = ${deg(Math.max(a, b))} - ${deg(Math.min(a, b))} = ${deg(Math.abs(a - b))}$.`]
    },
    () => {
      if (rng() < 0.5) {
        const t = int(rng, 20, 89) * 2 + 1
        return [`Semidreapta $OM$ este bisectoarea unghiului $AOB$, iar $${ang('AOB')} = ${deg(t)}$. Aflați măsura unghiului $AOM$.`,
          `$${ang('AOM')} = ${deg(t)} : 2 = ${dm(t * 30)}$.`]
      }
      const h = int(rng, 15, 89) * 60 + int(rng, 31, 59)
      return [`Semidreapta $OM$ este bisectoarea unghiului $AOB$, iar $${ang('AOM')} = ${dm(h)}$. Aflați măsura unghiului $AOB$.`,
        `$${ang('AOB')} = 2 \\cdot ${dm(h)} = ${2 * Math.floor(h / 60)}^\\circ ${2 * (h % 60)}' = ${dm(2 * h)}$.`]
    },
    () => {
      let t: number, d: number
      do { t = int(rng, 8, 34) * 5; d = int(rng, 1, 12) * 5 } while ((t + d) % 2 || d >= t)
      return [`$${ang('AOB')} = ${deg(t)}$, iar semidreapta $OC$ este în interiorul lui, astfel încât $${ang('AOC')} = ${ang('BOC')} + ${deg(d)}$. Aflați $${ang('AOC')}$.`,
        `$${ang('AOC')} + ${ang('BOC')} = ${deg(t)}$, deci $${ang('AOC')} = (${deg(t)} + ${deg(d)}) : 2 = ${deg((t + d) / 2)}$.`]
    },
    () => {
      const t = pick(rng, [90, 90, 60, 80, 100, 120, 140, 160])
      const what = t === 90 ? 'un unghi drept $AOB$' : `un unghi $AOB$ de $${deg(t)}$`
      return [`Se desenează ${what} și bisectoarea lui $OC$, apoi bisectoarea $OM$ a unghiului $AOC$ și bisectoarea $ON$ a unghiului $COB$. Aflați măsura unghiului $MON$.`,
        `$${ang('MON')} = ${ang('MOC')} + ${ang('CON')} = \\frac{${ang('AOC')}}{2} + \\frac{${ang('COB')}}{2} = \\frac{${ang('AOB')}}{2} = ${deg(t / 2)}$.`]
    },
    () => {
      const a = int(rng, 4, 16) * 5
      let b: number
      do b = int(rng, 3, 15) * 5; while (b === a)
      return [`$${ang('AOB')} = ${deg(a)}$, $${ang('BOC')} = ${deg(b)}$ și $${ang('AOC')} = x^\\circ$. Pentru ce valoare a lui $x$ unghiurile $AOB$ și $BOC$ sunt adiacente? Dar dacă nu sunt adiacente?`,
        `Adiacente: $OB$ este între $OA$ și $OC$, deci $x = ${a} + ${b} = ${a + b}$. Neadiacente: $OA$ și $OC$ sunt de aceeași parte a lui $OB$, deci $x = ${Math.abs(a - b)}$.`]
    },
  ]
  const items = shuffle(rng, pool).slice(0, 4).map((f) => f())
  return {
    text: items.map(([q], i) => `${L[i]}) ${q}`).join(' '),
    solution: lines(...items.map(([, s], i) => `${L[i]}) ${s}`)),
    verify: () => items.length === 4,
  }
}

/** Three concurrent lines: two angles with x and one a multiple of the next (Testul 1, III), or two angles given (autoevaluare, III). */
export function testThreeLinesX(rng: Rng): Made {
  if (rng() < 0.35) {
    for (;;) {
      const a = int(rng, 3, 20) * 5, b = int(rng, 4, 24) * 5
      if (a + b > 160) continue
      return {
        text: `Dreptele $MQ$, $NR$ și $SP$ sunt concurente în punctul $O$, semidreptele $OP$, $ON$, $OM$, $OS$ se succed în această ordine, $${ang('SOM')} = ${deg(a)}$ și $${ang('PON')} = ${deg(b)}$. Calculați măsurile unghiurilor $POQ$, $ROQ$, $ROS$ și $QOS$.`,
        solution: lines(
          `$${ang('POQ')} = ${ang('SOM')} = ${deg(a)}$ și $${ang('ROS')} = ${ang('PON')} = ${deg(b)}$ (opuse la vârf).`,
          `$${ang('QOS')} = 180^\\circ - ${ang('POQ')} = ${deg(180 - a)}$ (unghiul $POS$ e alungit).`,
          `Unghiul $NOR$ e alungit: $${ang('NOP')} + ${ang('POQ')} + ${ang('QOR')} = 180^\\circ$, deci $${ang('ROQ')} = 180^\\circ - ${deg(b)} - ${deg(a)} = ${deg(180 - a - b)}$.`,
        ),
        fig: raysFig({ P: 0, N: b, M: 180 - a, S: 180, R: 180 + b, Q: 360 - a }, { base: false, arcs: ['SOM', 'PON'] }),
        verify: () => a + b + (180 - a - b) === 180 && 180 - a - b >= 20,
      }
    }
  }
  for (;;) {
    const a = int(rng, 2, 10) * 5, k = int(rng, 2, 6)
    const f = 180 - a - k * a
    const x = int(rng, 2, 20), q1 = int(rng, 1, 3), p = int(rng, 2, 5)
    const s1 = a - q1 * x, r = f - p * x
    if (f < 25 || k * a < 25 || s1 <= 0 || r <= 0) continue
    const [q, s] = [k * q1, k * s1]
    const c = p + q1 + q, free = r + s1 + s
    return {
      text: `Dreptele $AB$, $CD$ și $EF$ sunt concurente în punctul $O$, iar semidreptele $OF$, $OA$, $OC$, $OE$ se succed în această ordine. Știind că $${ang('FOA')} = (${lin(p, r)})^\\circ$, $${ang('COE')} = (${lin(q, s)})^\\circ$ și $${ang('COE')} = ${k} \\cdot ${ang('AOC')}$, calculați măsurile unghiurilor $AOC$, $BOE$, $DOF$ și $DOE$.`,
      solution: lines(
        `Din $${ang('COE')} = ${k} \\cdot ${ang('AOC')}$: $${ang('AOC')} = (${lin(q, s)}) : ${k} = (${lin(q1, s1)})^\\circ$.`,
        `Unghiul $EOF$ este alungit: $${ang('FOA')} + ${ang('AOC')} + ${ang('COE')} = 180^\\circ$.`,
        show(`${lin(p, r)} + ${lin(q1, s1)} + ${lin(q, s)} = 180 \\Rightarrow ${c}x = ${180 - free} \\Rightarrow x = ${x}`),
        `$${ang('FOA')} = ${deg(f)}$, $${ang('AOC')} = ${deg(a)}$, $${ang('COE')} = ${deg(k * a)}$.`,
        `Opuse la vârf: $${ang('BOE')} = ${ang('FOA')} = ${deg(f)}$, $${ang('DOF')} = ${ang('COE')} = ${deg(k * a)}$, $${ang('DOE')} = ${ang('COF')} = ${deg(f)} + ${deg(a)} = ${deg(f + a)}$.`,
      ),
      fig: raysFig({ F: 90, A: 90 - f, C: 90 - f - a, E: 270, B: 270 - f, D: 270 - f - a }, { base: false, arcs: ['FOA', 'COE'] }),
      verify: () => p * x + r === f && q1 * x + s1 === a && q * x + s === k * a && c * x + free === 180,
    }
  }
}

/** Four angles around O, the bisector of AOD and the opposite ray of OA (Testul 2, III). */
export function testAroundBisector(rng: Rng): Made {
  for (;;) {
    const b = pick(rng, [90, 90, ...Array.from({ length: 17 }, (_, i) => 40 + 5 * i)])
    const c = int(rng, (b + 20) / 5, 34) * 5
    const d = int(rng, 10, 80) * 2
    if (b + d <= 185 || c + d > 340 || c + 20 > 180 || d % 2) continue
    return {
      text: `Unghiurile $AOB$, $BOC$, $COD$ și $DOA$ sunt unghiuri în jurul punctului $O$. Semidreapta $OM$ este bisectoarea unghiului $AOD$, iar semidreptele $OA$ și $ON$ sunt semidrepte opuse. Dacă $${ang('AOB')} = ${deg(b)}$, $${ang('AOC')} = ${deg(c)}$ și $${ang('AOD')} = ${deg(d)}$, calculați măsurile unghiurilor $BOC$, $BOD$, $MON$ și $DON$.`,
      solution: lines(
        `$OB$ este în interiorul unghiului $AOC$: $${ang('BOC')} = ${deg(c)} - ${deg(b)} = ${deg(c - b)}$.`,
        `Unghiurile în jurul lui $O$: $${ang('BOD')} = 360^\\circ - ${ang('AOB')} - ${ang('AOD')} = 360^\\circ - ${deg(b)} - ${deg(d)} = ${deg(360 - b - d)}$.`,
        `$${ang('AOM')} = ${deg(d)} : 2 = ${deg(d / 2)}$, iar unghiul $AON$ e alungit: $${ang('MON')} = 180^\\circ - ${deg(d / 2)} = ${deg(180 - d / 2)}$ și $${ang('DON')} = 180^\\circ - ${deg(d)} = ${deg(180 - d)}$.`,
      ),
      fig: raysFig({ A: 0, B: b, C: c, N: 180, D: 360 - d, M: 360 - d / 2 }, { base: false, right: b === 90 ? ['AOB'] : [] }),
      verify: () => 360 - b - d > 0 && 360 - b - d < 180 && c - b >= 20 && c < 180,
    }
  }
}

/** Four angles around O, the sum of AOB, AOC, COD, DOA given (Testul 3, III). */
export function testAroundSum(rng: Rng): Made {
  for (;;) {
    const b = int(rng, 2, 12) * 5, d = int(rng, 6, 30) * 5
    const c = int(rng, 4, 34) * 5
    const e = 360 - c - d
    if (b + d >= 175 || c - b < 20 || e >= 180 || e < 30) continue
    const S = 360 + b
    return {
      text: `Semidreptele $OA$, $OB$, $OC$ și $OD$ se succed în această ordine în jurul punctului $O$. Dacă $${ang('AOC')} = ${deg(c)}$, $${ang('COD')} = ${deg(e)}$ și suma măsurilor unghiurilor $AOB$, $AOC$, $COD$ și $DOA$ este egală cu $${deg(S)}$, calculați măsurile unghiurilor $AOB$, $BOC$, $BOD$ și $AOD$.`,
      solution: lines(
        `Unghiurile $AOB$, $BOC$, $COD$, $DOA$ sunt în jurul lui $O$, deci suma lor e $360^\\circ$. Cum $${ang('AOC')} = ${ang('AOB')} + ${ang('BOC')}$, suma dată este $${ang('AOB')} + 360^\\circ$:`,
        show(`${ang('AOB')} = ${S}^\\circ - 360^\\circ = ${deg(b)}`),
        `$${ang('BOC')} = ${deg(c)} - ${deg(b)} = ${deg(c - b)}$, $${ang('AOD')} = 360^\\circ - ${deg(c)} - ${deg(e)} = ${deg(d)}$, $${ang('BOD')} = ${ang('BOA')} + ${ang('AOD')} = ${deg(b + d)}$.`,
      ),
      fig: raysFig({ A: 0, B: b, C: c, D: 360 - d }, { base: false }),
      verify: () => b + (c - b) + e + d === 360 && b + d < 180,
    }
  }
}

/** A, O, B collinear, C and D on the same side, the bisectors of AOC and BOD (autoevaluare, IV). */
export function autoBisLine(rng: Rng): Made {
  for (;;) {
    const c = int(rng, 10, 70) * 2
    const dB = int(rng, 2, 16) * 5
    const m = 180 - c - dB
    if (m < 20) continue
    const t = 90 + c / 2
    return {
      text: `Punctele $A$, $O$, $B$ sunt coliniare, în această ordine, iar punctele $C$ și $D$ sunt de aceeași parte a dreptei $AB$, astfel încât semidreptele $OA$, $OC$, $OD$, $OB$ se succed în această ordine. $OE$ este bisectoarea unghiului $AOC$, $OF$ este bisectoarea unghiului $BOD$, iar măsura unghiului determinat de cele două bisectoare este de $${deg(t)}$. a) Calculați măsura unghiului $COD$. b) Dacă $${ang('AOC')} = ${deg(m)}$, aflați măsura unghiului $BOD$.`,
      solution: lines(
        `a) $${ang('AOC')} + ${ang('COD')} + ${ang('DOB')} = 180^\\circ$ (unghiul $AOB$ e alungit), deci $\\frac{${ang('AOC')}}{2} + \\frac{${ang('DOB')}}{2} = 90^\\circ - \\frac{${ang('COD')}}{2}$.`,
        show(`${ang('EOF')} = \\frac{${ang('AOC')}}{2} + ${ang('COD')} + \\frac{${ang('DOB')}}{2} = 90^\\circ + \\frac{${ang('COD')}}{2} = ${deg(t)} \\Rightarrow ${ang('COD')} = 2 \\cdot ${deg(t - 90)} = ${deg(c)}`),
        `b) $${ang('BOD')} = 180^\\circ - ${deg(m)} - ${deg(c)} = ${deg(dB)}$.`,
      ),
      fig: raysFig({ A: 180, E: 180 - m / 2, C: 180 - m, D: dB, F: dB / 2, B: 0 }, { arcs: ['EOF'] }),
      verify: () => m + c + dB === 180 && (180 - m / 2) - dB / 2 === t,
    }
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vi-book-angles', label: 'Unghiuri: măsuri, unghiuri opuse la vârf (Mate 2000+)', topic: 'Geometrie', joins: 'vi-angles',
    forms: {
      1: [angClassify, angMinutes, angDecimal, angInteriorRay, vertGiven, vertDiff],
      2: [angOps, angPartAdded, angTwoCases, angRatioSum, angRaysX, vertSums, vertExpr, vertThreeLines],
      3: [angConsecutive, vertThreeRatio, vertBisectorSplit, vertMultiples],
    },
  },
  {
    id: 'vi-book-angles2', label: 'Unghiuri în jurul unui punct, complement și suplement (Mate 2000+)', topic: 'Geometrie', joins: 'vi-angles',
    forms: {
      1: [aroundTwo, aroundEqual, clockAngle, compSuppList, compSuppSum, compRange],
      2: [aroundExpr, aroundRatio, aroundStraightSplit, compOfSupp, compSuppDiff, compSuppRatio],
      3: [aroundDiff, aroundArithmetic, aroundCount, aroundConsecutive, compSuppMixed, compSemiplane],
    },
  },
  {
    id: 'vi-book-angles3', label: 'Unghiuri adiacente, bisectoarea (Mate 2000+)', topic: 'Geometrie', joins: 'vi-angles',
    forms: {
      1: [bisBasic, bisAdjacent, bisTestCongruent, testQuickComp, testQuickAdj],
      2: [bisComplementary, bisExprAdj, bisectorsAngle, bisRatios, bisStraight, testLinesXY, testThreeLinesX, testAroundBisector, testAroundSum, autoBisLine],
      3: [bisChain, bisOpposite, bisSemidiff, bisXOY, bisTestSeries, testBisReflex, testBisRatio],
    },
  },
]
