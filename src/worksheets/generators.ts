// Exercises made by the app, for middle school (grades V–VIII, up to the national exam) and high school (grades IX–XII,
// up to the baccalaureate, by profile), each with its worked
// solution in Romanian, written as in Romanian textbooks. Every generator takes a seeded random source and a level
// (1 easy, 2 medium, 3 hard, 4 contest), so the same seed always gives the same exercise.
import { splitParts } from './parts'
import {
  addExact, exact, exactTex, frac, gcd, int, nonZero, paren, pick, poly, reduce, root, rightTriangle, rootParts, shuffle, surd,
  type Exact, type Rng,
} from './tex'
import type { Fig } from '../models/figure'
import * as F from './forms'
import * as H from './hard'
import * as E from './en'
import * as E2 from './en2'
import * as E3 from './en3'
import * as C from './contest'
import * as C2 from './contest2'
import * as C3 from './contest3'
import * as C4 from './contest4'
import * as G8 from './geometry8'
import * as G8b from './geometry8b'
import * as G8c from './geometry8c'
import * as G8d from './geometry8d'
import * as B1 from './bac1'
import * as B2 from './bac2'
import { KINDS as K5 } from './grade5'
import { KINDS as K6 } from './grade6'
import { KINDS as K7 } from './grade7'
import { KINDS as K7P1 } from './grade7puisor1'
import { KINDS as K7P2 } from './grade7puisor2'
import { KINDS as K7P3 } from './grade7puisor3'
import { KINDS as K7P4 } from './grade7puisor4'
import { KINDS as K7P5 } from './grade7puisor5'
import { KINDS as K7P6 } from './grade7puisor6'
import { KINDS as K7P7 } from './grade7puisor7'
import { KINDS as K7P8 } from './grade7puisor8'
import { KINDS as K7P9 } from './grade7puisor9'
import { KINDS as K7P10 } from './grade7puisor10'
import { KINDS as K7P11 } from './grade7puisor11'
import { KINDS as K7P12 } from './grade7puisor12'
import { KINDS as K7P13 } from './grade7puisor13'
import { KINDS as K7P14 } from './grade7puisor14'
import { KINDS as K7P15 } from './grade7puisor15'
import { KINDS as K7P16 } from './grade7puisor16'
import { KINDS as K7P17 } from './grade7puisor17'
import { KINDS as K7P18 } from './grade7puisor18'
import { KINDS as K7P19 } from './grade7puisor19'
import { KINDS as K7P20 } from './grade7puisor20'
import { KINDS as K7P21 } from './grade7puisor21'
import { KINDS as K7P22 } from './grade7puisor22'
import { KINDS as K7P23 } from './grade7puisor23'
import { KINDS as K7P24 } from './grade7puisor24'
import { KINDS as K7P25 } from './grade7puisor25'
import { KINDS as K7P26 } from './grade7puisor26'
import { KINDS as K7P27 } from './grade7puisor27'
import { KINDS as K7P28 } from './grade7puisor28'
import { KINDS as K7P29 } from './grade7puisor29'
import { KINDS as K7P30 } from './grade7puisor30'
import { KINDS as K7P31 } from './grade7puisor31'
import { KINDS as K7P32 } from './grade7puisor32'
import { KINDS as K7P33 } from './grade7puisor33'
import { KINDS as K7P34 } from './grade7puisor34'
import { KINDS as K7P35 } from './grade7puisor35'
import { KINDS as K7P36 } from './grade7puisor36'
import { KINDS as K7MA } from './grade7m2000a'
import { KINDS as K7MB } from './grade7m2000b'
import { KINDS as K7MC } from './grade7m2000c'
import { KINDS as K7MD } from './grade7m2000d'
import { KINDS as K7ME } from './grade7m2000e'
import { KINDS as K7MF } from './grade7m2000f'
import { KINDS as K7MG } from './grade7m2000g'
import { KINDS as K7MH } from './grade7m2000h'
import { KINDS as K7MI } from './grade7m2000i'
import { KINDS as K7MJ } from './grade7m2000j'
import { KINDS as K7MK } from './grade7m2000k'
import { KINDS as K7ML } from './grade7m2000l'
import { KINDS as K7MM } from './grade7m2000m'
import { KINDS as K7MN } from './grade7m2000n'
import { KINDS as K7MO } from './grade7m2000o'
import { KINDS as K7MP } from './grade7m2000p'
import { KINDS as K7MQ } from './grade7m2000q'
import { KINDS as K7MR } from './grade7m2000r'
import { KINDS as K7MS } from './grade7m2000s'
import { KINDS as K7MT } from './grade7m2000t'
import { KINDS as K7MU } from './grade7m2000u'
import { KINDS as K7MV } from './grade7m2000v'
import { KINDS as K7MW } from './grade7m2000w'
import { KINDS as K7MX } from './grade7m2000x'
import { KINDS as K7MY } from './grade7m2000y'
import { KINDS as K7MZ } from './grade7m2000z'
import { KINDS as K7MAA } from './grade7m2000aa'
import { KINDS as K7MAB } from './grade7m2000ab'
import { KINDS as K7MAC } from './grade7m2000ac'
import { KINDS as K7MAD } from './grade7m2000ad'
import { KINDS as K7MAE } from './grade7m2000ae'
import { KINDS as K7MAF } from './grade7m2000af'
import { KINDS as KB1 } from './grade5book1'
import { KINDS as KB2 } from './grade5book2'
import { KINDS as KB3 } from './grade5book3'
import { KINDS as KB4, CONTEST as CB4 } from './grade5book4'
import { KINDS as KP2A, CONTEST as CP2A } from './grade5part2a'
import {
  KINDS as KP2B, CONTEST as CP2B,
  perFracToPeriodic, perClassify, perNthDecimal, geoLinesThroughPairs, geoCollinearLines, geoHowManyPoints,
} from './grade5part2b'
import { KINDS as KP2C, CONTEST as CP2C } from './grade5part2c'
import { KINDS as KP2D, CONTEST as CP2D } from './grade5part2d'
import { KINDS as KP2E, CONTEST as CP2E } from './grade5part2e'
import { KINDS as KP2F, CONTEST as CP2F } from './grade5part2f'
import { KINDS as KPU1, CONTEST as CPU1 } from './grade5puisor1'
import { KINDS as KPU2, CONTEST as CPU2 } from './grade5puisor2'
import { KINDS as KPU3, CONTEST as CPU3 } from './grade5puisor3'
import { KINDS as KPU4, CONTEST as CPU4 } from './grade5puisor4'
import { KINDS as KB5 } from './grade5book5'
import { KINDS as KB5FIG } from './grade5book5Figures'
import { KINDS as K8A } from './grade8puisor1'
import { KINDS as K8B } from './grade8puisor2'
import { KINDS as K8C } from './grade8puisor3'
import { KINDS as K8E } from './geometry8e'
import { KINDS as K8F } from './geometry8f'
import { KINDS as K8G } from './geometry8g'
import { KINDS as KCM1 } from './grade8cm1'
import { KINDS as KCM2 } from './grade8cm2'
import { KINDS as KCM3 } from './grade8cm3'
import { KINDS as KCM4 } from './grade8cm4'
import { KINDS as KCM5 } from './grade8cm5'
import { KINDS as KCM6 } from './grade8cm6'
import { KINDS as KCM7 } from './grade8cm7'
import { KINDS as KCM8 } from './grade8cm8'
import { KINDS as KCM9 } from './grade8cm9'
import { KINDS as KCM10 } from './grade8cm10'
import { KINDS as KCM11 } from './grade8cm11'
import { CONTEST as CCM12 } from './grade8cm12'
import { CONTEST as CCM13 } from './grade8cm13'
import { CONTEST as CCM42 } from './grade8cm42'
import { KINDS as KCM14 } from './grade8cm14'
import { KINDS as KCM15 } from './grade8cm15'
import { KINDS as KCM16 } from './grade8cm16'
import { KINDS as KCM17 } from './grade8cm17'
import { KINDS as KCM18 } from './grade8cm18'
import { KINDS as KCM19 } from './grade8cm19'
import { KINDS as KCM20 } from './grade8cm20'
import { KINDS as KCM21 } from './grade8cm21'
import { KINDS as KCM22 } from './grade8cm22'
import { KINDS as KCM23 } from './grade8cm23'
import { KINDS as KCM24 } from './grade8cm24'
import { KINDS as KCM25 } from './grade8cm25'
import { KINDS as KCM26 } from './grade8cm26'
import { KINDS as KCM27 } from './grade8cm27'
import { KINDS as KCM28 } from './grade8cm28'
import { KINDS as KCM29 } from './grade8cm29'
import { KINDS as KCM30 } from './grade8cm30'
import { KINDS as KCM31 } from './grade8cm31'
import { KINDS as KCM32 } from './grade8cm32'
import { KINDS as KCM33 } from './grade8cm33'
import { KINDS as KCM34 } from './grade8cm34'
import { KINDS as KCM35 } from './grade8cm35'
import { KINDS as KCM36 } from './grade8cm36'
import { KINDS as KCM37 } from './grade8cm37'
import { KINDS as KCM38 } from './grade8cm38'
import { KINDS as KCM39 } from './grade8cm39'
import { KINDS as KCM40 } from './grade8cm40'
import { KINDS as KCM41 } from './grade8cm41'
import { KINDS as KFIG, CONTEST as CFIG } from './grade5drawn'
import { KINDS as K6B1 } from './grade6book1'
import { KINDS as K6B2 } from './grade6book2'
import { KINDS as K6B3 } from './grade6book3'
import { KINDS as K6B4 } from './grade6book4'
import { KINDS as K6B5 } from './grade6book5'
import { KINDS as K6B6 } from './grade6book6'
import { KINDS as K6B7 } from './grade6book7'
import { KINDS as K6B8 } from './grade6book8'
import { KINDS as K6B9 } from './grade6book9'
import { KINDS as K6B10 } from './grade6book10'
import { KINDS as K6B11 } from './grade6book11'
import { KINDS as K6B12 } from './grade6book12'
import { KINDS as K6B13 } from './grade6book13'
import { KINDS as K6B14 } from './grade6book14'
import { KINDS as K6B15 } from './grade6book15'
import { KINDS as K6B16 } from './grade6book16'
import { KINDS as K6B17 } from './grade6book17'
import { KINDS as K6B18 } from './grade6book18'
import { KINDS as K6B19 } from './grade6book19'
import { KINDS as K6B20 } from './grade6book20'
import { KINDS as K6B21 } from './grade6book21'
import { KINDS as K6B22 } from './grade6book22'
import { KINDS as K6B23 } from './grade6book23'
import { CONTEST_TRIANGLE } from './grade6book24'
import { KINDS as K6B25 } from './grade6book25'
import { KINDS as K6B26 } from './grade6book26'

export type Level = 1 | 2 | 3 | 4
export type Grade = 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12
/** The baccalaureate profiles: mate-info, științele naturii, tehnologic, pedagogic. */
export type Profile = 'M1' | 'M2' | 'tehn' | 'ped'
export const PROFILES: Record<Profile, string> = { M1: 'M1 (mate-info)', M2: 'M2 (științele naturii)', tehn: 'tehnologic', ped: 'pedagogic' }

export interface Made {
  /** the statement, markdown with $…$ */
  text: string
  /** the worked solution, markdown with $…$ and $$…$$ */
  solution: string
  /** for the tests: the arithmetic of the exercise holds, independently of how it is written */
  verify?: () => boolean
  /** the figure the statement needs (a number line, angles, a chart…), drawn by the form itself */
  fig?: Fig
  /** a construction reserved for the solution; when `fig` is absent, the statement is text-only */
  solutionFig?: Fig
  /** no figure guessed from the text (it would be wrong or would give the answer away) */
  noFig?: boolean
}

/** One kind of exercise as first written: one form for each level. */
interface Kind {
  id: string
  grade: Grade
  topic: 'Algebră' | 'Geometrie' | 'Analiză'
  label: string
  /** in high school, the baccalaureate profiles whose syllabus has this kind */
  profiles?: Profile[]
  make: (rng: Rng, level: Level) => Made
}

/**
 * A kind of exercise with all its forms: at each level, several different exercises, not only other numbers.
 * `form` picks one of them (0 … forms(level) − 1); without it, one is chosen at random.
 */
export interface Generator extends Omit<Kind, 'make'> {
  /** an old kind whose forms moved into the lesson kinds: kept only so saved sheets still remake their exercises */
  hidden?: boolean
  forms: (level: Level) => number
  make: (rng: Rng, level: Level, form?: number) => Made
}

type Form = (rng: Rng) => Made

/**
 * The forms of a kind at each level: its own, then `more`. With `hard`, the hard level is made of those exercises
 * (as on the national exam), and the kind's own hard exercise goes down to the medium level, beside its own,
 * unless `demote` is false (when it is the medium exercise with larger numbers).
 */
function withForms(kind: Kind, more: Partial<Record<Level, Form[]>> = {}, hard?: Form[], demote = true): Generator {
  const at = (level: Level): Form[] => {
    // the contest level has kinds of its own (`contest`), not harder forms of these
    if (level === 4) return []
    const own: Form[] = level === 3 && hard ? [...hard] : [(rng) => kind.make(rng, level)]
    if (level === 2 && hard && demote) own.push((rng) => kind.make(rng, 3))
    return [...own, ...(more[level] ?? [])]
  }
  return {
    id: kind.id, grade: kind.grade, topic: kind.topic, label: kind.label, profiles: kind.profiles,
    forms: (level) => at(level).length,
    make(rng, level, form) {
      const list = at(level)
      const i = form ?? Math.floor(rng() * list.length)
      return list[((i % list.length) + list.length) % list.length](rng)
    },
  }
}

const lcm = (a: number, b: number) => (a / gcd(a, b)) * b
/** A decimal number with the Romanian comma: 2{,}5 */
const dec = (x: number) => {
  const s = String(Math.round(x * 10000) / 10000)
  return s.replace('.', '{,}')
}
const lines = (...l: string[]) => l.join('\n\n')
const show = (tex: string) => `$$${tex}$$`

// ---------- grade V ----------

const orderOfOps: Kind = {
  id: 'v-ops', grade: 5, topic: 'Algebră', label: 'Ordinea efectuării operațiilor',
  make(rng, level) {
    if (level === 1) {
      const [b, c] = [int(rng, 2, 9), int(rng, 2, 9)]
      const a = int(rng, 5, 40)
      const d = int(rng, 1, a + b * c - 1)
      const r = a + b * c - d
      return {
        text: `Calculați: $${a} + ${b} \\cdot ${c} - ${d}$.`,
        solution: lines('Întâi înmulțirea, apoi adunarea și scăderea, de la stânga la dreapta:', show(`${a} + ${b} \\cdot ${c} - ${d} = ${a} + ${b * c} - ${d} = ${a + b * c} - ${d} = ${r}`)),
        verify: () => r === a + b * c - d && r >= 0,
      }
    }
    if (level === 2) {
      const [a, b, c] = [int(rng, 2, 9), int(rng, 2, 15), int(rng, 2, 15)]
      const e = int(rng, 2, 9)
      const d = e * int(rng, 1, Math.max(1, Math.floor((a * (b + c)) / e)))
      const r = a * (b + c) - d / e
      return {
        text: `Calculați: $${a} \\cdot (${b} + ${c}) - ${d} : ${e}$.`,
        solution: lines('Întâi paranteza, apoi înmulțirea și împărțirea, la final scăderea:', show(`${a} \\cdot (${b} + ${c}) - ${d} : ${e} = ${a} \\cdot ${b + c} - ${d / e} = ${a * (b + c)} - ${d / e} = ${r}`)),
        verify: () => r === a * (b + c) - d / e && r >= 0,
      }
    }
    const [b, c] = [int(rng, 2, 6), int(rng, 6, 12)]
    const d = int(rng, 1, c - 1)
    const e = int(rng, 2, 6)
    const q = int(rng, Math.ceil((b * (c - d) + 1) / e), Math.ceil((b * (c - d) + 1) / e) + 8)
    const a = q * e - b * (c - d)
    const f = int(rng, 2, 9)
    const r = q + f * f
    return {
      text: `Calculați: $\\left[${a} + ${b} \\cdot (${c} - ${d})\\right] : ${e} + ${f}^2$.`,
      solution: lines('Întâi parantezele, de la cea rotundă la cea dreaptă, apoi puterea, apoi împărțirea, la final adunarea:',
        show(`\\left[${a} + ${b} \\cdot ${c - d}\\right] : ${e} + ${f * f} = \\left[${a} + ${b * (c - d)}\\right] : ${e} + ${f * f} = ${a + b * (c - d)} : ${e} + ${f * f} = ${q} + ${f * f} = ${r}`)),
      verify: () => (a + b * (c - d)) / e === q && a > 0,
    }
  },
}

const powersV: Kind = {
  id: 'v-powers', grade: 5, topic: 'Algebră', label: 'Puteri cu exponent natural',
  make(rng, level) {
    if (level === 1) {
      const [a, m, b, n] = [int(rng, 2, 5), int(rng, 2, 3), int(rng, 2, 5), int(rng, 2, 3)]
      const r = a ** m + b ** n
      return {
        text: `Calculați: $${a}^${m} + ${b}^${n}$.`,
        solution: show(`${a}^${m} + ${b}^${n} = ${a ** m} + ${b ** n} = ${r}`),
        verify: () => r === a ** m + b ** n,
      }
    }
    if (level === 2) {
      const a = int(rng, 2, 7)
      const [m, n] = [int(rng, 3, 12), int(rng, 2, 12)]
      const p = int(rng, 1, m + n - 1)
      const k = m + n - p
      return {
        text: `Scrieți ca o singură putere: $${a}^{${m}} \\cdot ${a}^{${n}} : ${a}^{${p}}$.`,
        solution: lines('La înmulțire exponenții se adună, la împărțire se scad:', show(`${a}^{${m}} \\cdot ${a}^{${n}} : ${a}^{${p}} = ${a}^{${m} + ${n} - ${p}} = ${a}^{${k}}`)),
        verify: () => k > 0,
      }
    }
    const a = pick(rng, [2, 3, 5])
    const [m, n] = [int(rng, 2, 5), int(rng, 2, 4)]
    const p = int(rng, 1, 9)
    const q = int(rng, 1, Math.floor((m * n + p - 1) / 2))
    const k = m * n + p - 2 * q
    return {
      text: `Scrieți ca o singură putere: $(${a}^{${m}})^{${n}} \\cdot ${a}^{${p}} : (${a}^{${q}})^2$.`,
      solution: lines('La puterea unei puteri exponenții se înmulțesc:', show(`(${a}^{${m}})^{${n}} \\cdot ${a}^{${p}} : (${a}^{${q}})^2 = ${a}^{${m * n}} \\cdot ${a}^{${p}} : ${a}^{${2 * q}} = ${a}^{${m * n} + ${p} - ${2 * q}} = ${a}^{${k}}`)),
      verify: () => k > 0,
    }
  },
}

const fractionsV: Kind = {
  id: 'v-fractions', grade: 5, topic: 'Algebră', label: 'Adunarea și scăderea fracțiilor',
  make(rng, level) {
    if (level === 1) {
      const n = int(rng, 3, 12)
      const [a, b] = [int(rng, 1, n - 1), int(rng, 1, n - 1)]
      return {
        text: `Calculați: $\\frac{${a}}{${n}} + \\frac{${b}}{${n}}$.`,
        solution: lines('Fracțiile au același numitor: se adună numărătorii.', show(`\\frac{${a}}{${n}} + \\frac{${b}}{${n}} = \\frac{${a + b}}{${n}}${reduce(a + b, n)[1] !== n ? ` = ${frac(a + b, n)}` : ''}`)),
        verify: () => true,
      }
    }
    const pair = () => {
      const d = int(rng, 2, 12)
      return [int(rng, 1, d - 1), d] as const
    }
    const [[a, m], [b, n]] = [pair(), pair()]
    const L = lcm(m, n)
    if (level === 2) {
      const top = a * (L / m) + b * (L / n)
      return {
        text: `Calculați: $\\frac{${a}}{${m}} + \\frac{${b}}{${n}}$.`,
        solution: lines(`Aducem la numitorul comun ${L}:`, show(`\\frac{${a}}{${m}} + \\frac{${b}}{${n}} = \\frac{${a * (L / m)}}{${L}} + \\frac{${b * (L / n)}}{${L}} = \\frac{${top}}{${L}}${reduce(top, L)[1] !== L ? ` = ${frac(top, L)}` : ''}`)),
        verify: () => Math.abs(top / L - (a / m + b / n)) < 1e-9,
      }
    }
    const [c, p] = pair()
    const L3 = lcm(L, p)
    let top = a * (L3 / m) + b * (L3 / n) - c * (L3 / p)
    // the result must not be negative in grade V: then the last fraction is added instead
    const minus = top >= 0
    if (!minus) top = a * (L3 / m) + b * (L3 / n) + c * (L3 / p)
    const op = minus ? '-' : '+'
    return {
      text: `Calculați: $\\frac{${a}}{${m}} + \\frac{${b}}{${n}} ${op} \\frac{${c}}{${p}}$.`,
      solution: lines(`Aducem la numitorul comun ${L3}:`, show(`\\frac{${a * (L3 / m)}}{${L3}} + \\frac{${b * (L3 / n)}}{${L3}} ${op} \\frac{${c * (L3 / p)}}{${L3}} = \\frac{${top}}{${L3}}${reduce(top, L3)[1] !== L3 ? ` = ${frac(top, L3)}` : ''}`)),
      verify: () => Math.abs(top / L3 - (a / m + b / n + (minus ? -1 : 1) * (c / p))) < 1e-9,
    }
  },
}

const decimalsV: Kind = {
  id: 'v-decimals', grade: 5, topic: 'Algebră', label: 'Operații cu fracții zecimale',
  make(rng, level) {
    // in hundredths, so that the arithmetic stays exact
    const num = (lo: number, hi: number, places: number) => int(rng, lo, hi) / 10 ** places
    if (level === 1) {
      const [a, b] = [num(11, 999, 1), num(101, 9999, 2)]
      const r = Math.round((a + b) * 100) / 100
      return { text: `Calculați: $${dec(a)} + ${dec(b)}$.`, solution: show(`${dec(a)} + ${dec(b)} = ${dec(r)}`), verify: () => Math.abs(r - a - b) < 1e-9 }
    }
    if (level === 2) {
      const [a, b] = [num(11, 99, 1), num(2, 99, 1)]
      const r = Math.round(a * b * 100) / 100
      return {
        text: `Calculați: $${dec(a)} \\cdot ${dec(b)}$.`,
        solution: lines('Înmulțim ca pe numere naturale, apoi punem virgula după numărul total de zecimale ale factorilor:', show(`${dec(a)} \\cdot ${dec(b)} = ${dec(r)}`)),
        verify: () => Math.abs(r - a * b) < 1e-9,
      }
    }
    const [a, b] = [num(11, 99, 1), num(11, 99, 1)]
    const c = int(rng, 2, 9)
    const s = Math.round((a + b) * 10) / 10
    const d = num(1, Math.floor(s * c * 10) - 1, 1)
    const r = Math.round((s * c - d) * 100) / 100
    return {
      text: `Calculați: $(${dec(a)} + ${dec(b)}) \\cdot ${c} - ${dec(d)}$.`,
      solution: show(`(${dec(a)} + ${dec(b)}) \\cdot ${c} - ${dec(d)} = ${dec(s)} \\cdot ${c} - ${dec(d)} = ${dec(Math.round(s * c * 10) / 10)} - ${dec(d)} = ${dec(r)}`),
      verify: () => r >= 0 && Math.abs(r - ((a + b) * c - d)) < 1e-9,
    }
  },
}

const rectangleV: Kind = {
  id: 'v-rectangle', grade: 5, topic: 'Geometrie', label: 'Perimetrul și aria dreptunghiului și pătratului',
  make(rng, level) {
    if (level === 1) {
      const [L, l] = [int(rng, 6, 20), int(rng, 2, 5)]
      return {
        text: `Un dreptunghi are lungimea de ${L} cm și lățimea de ${l} cm. Calculați perimetrul dreptunghiului.`,
        solution: show(`P = 2 \\cdot (L + l) = 2 \\cdot (${L} + ${l}) = 2 \\cdot ${L + l} = ${2 * (L + l)}\\text{ cm}`),
        verify: () => true,
      }
    }
    if (level === 2) {
      const a = int(rng, 3, 15)
      return {
        text: `Un pătrat are latura de ${a} cm. Calculați perimetrul și aria pătratului.`,
        solution: lines(show(`P = 4 \\cdot \\ell = 4 \\cdot ${a} = ${4 * a}\\text{ cm}`), show(`\\mathcal{A} = \\ell^2 = ${a}^2 = ${a * a}\\text{ cm}^2`)),
        verify: () => true,
      }
    }
    const l = int(rng, 3, 12)
    const L = l + int(rng, 2, 10)
    const P = 2 * (L + l)
    return {
      text: `Un dreptunghi are perimetrul de ${P} cm și lungimea de ${L} cm. Calculați lățimea și aria dreptunghiului.`,
      solution: lines(show(`L + l = P : 2 = ${P} : 2 = ${P / 2}\\text{ cm}, \\quad l = ${P / 2} - ${L} = ${l}\\text{ cm}`), show(`\\mathcal{A} = L \\cdot l = ${L} \\cdot ${l} = ${L * l}\\text{ cm}^2`)),
      verify: () => P / 2 - L === l,
    }
  },
}

// ---------- grade VI ----------

const fractionsVI: Kind = {
  id: 'vi-fractions', grade: 6, topic: 'Algebră', label: 'Înmulțirea și împărțirea fracțiilor',
  make(rng, level) {
    const f = () => {
      const q = int(rng, 2, 12)
      return [int(rng, 1, 15), q] as const
    }
    const [[a, b], [c, d]] = [f(), f()]
    if (level === 1) {
      return {
        text: `Calculați: $\\frac{${a}}{${b}} \\cdot \\frac{${c}}{${d}}$.`,
        solution: lines('Se înmulțesc numărătorii între ei și numitorii între ei, apoi se simplifică:', show(`\\frac{${a}}{${b}} \\cdot \\frac{${c}}{${d}} = \\frac{${a * c}}{${b * d}}${reduce(a * c, b * d)[1] !== b * d ? ` = ${frac(a * c, b * d)}` : ''}`)),
        verify: () => true,
      }
    }
    if (level === 2) {
      return {
        text: `Calculați: $\\frac{${a}}{${b}} : \\frac{${c}}{${d}}$.`,
        solution: lines('Împărțirea la o fracție înseamnă înmulțirea cu inversa ei:', show(`\\frac{${a}}{${b}} : \\frac{${c}}{${d}} = \\frac{${a}}{${b}} \\cdot \\frac{${d}}{${c}} = \\frac{${a * d}}{${b * c}}${reduce(a * d, b * c)[1] !== b * c ? ` = ${frac(a * d, b * c)}` : ''}`)),
        verify: () => true,
      }
    }
    const [e, g] = f()
    const L = lcm(b, d)
    const top = a * (L / b) + c * (L / d)
    const [sn, sd] = reduce(top, L)
    return {
      text: `Calculați: $\\left(\\frac{${a}}{${b}} + \\frac{${c}}{${d}}\\right) \\cdot \\frac{${e}}{${g}}$.`,
      solution: lines('Întâi paranteza, aducând la numitorul comun, apoi înmulțirea:', show(`\\left(\\frac{${a * (L / b)}}{${L}} + \\frac{${c * (L / d)}}{${L}}\\right) \\cdot \\frac{${e}}{${g}} = ${frac(sn, sd)} \\cdot \\frac{${e}}{${g}} = ${frac(sn * e, sd * g)}`)),
      verify: () => Math.abs((sn * e) / (sd * g) - (a / b + c / d) * (e / g)) < 1e-9,
    }
  },
}

const percents: Kind = {
  id: 'vi-percent', grade: 6, topic: 'Algebră', label: 'Procente',
  make(rng, level) {
    if (level === 1) {
      const p = pick(rng, [5, 10, 15, 20, 25, 30, 40, 50, 60, 75])
      const N = (100 / gcd(p, 100)) * int(rng, 1, 20)
      const r = (p * N) / 100
      return { text: `Calculați ${p}% din ${N}.`, solution: show(`${p}\\% \\text{ din } ${N} = \\frac{${p}}{100} \\cdot ${N} = ${r}`), verify: () => Number.isInteger(r) }
    }
    if (level === 2) {
      const p = pick(rng, [10, 15, 20, 25, 30, 40])
      const up = rng() < 0.5
      const P = (100 / gcd(p, 100)) * int(rng, 2, 30)
      const change = (p * P) / 100
      const r = up ? P + change : P - change
      return {
        text: `Un produs costă ${P} lei. Prețul lui ${up ? 'crește' : 'scade'} cu ${p}%. Cât costă produsul după ${up ? 'scumpire' : 'reducere'}?`,
        solution: lines(show(`${p}\\% \\text{ din } ${P} = \\frac{${p}}{100} \\cdot ${P} = ${change}\\text{ lei}`), show(`${P} ${up ? '+' : '-'} ${change} = ${r}\\text{ lei}`)),
        verify: () => Number.isInteger(change),
      }
    }
    const b = pick(rng, [20, 25, 40, 50, 80, 120, 200, 250, 400, 500])
    const p = pick(rng, [5, 10, 20, 25, 30, 40, 60, 75, 80].filter((x) => Number.isInteger((x * b) / 100)))
    const a = (p * b) / 100
    return {
      text: `Ce procent reprezintă ${a} din ${b}?`,
      solution: show(`\\frac{${a}}{${b}} \\cdot 100\\% = ${p}\\%`),
      verify: () => (a / b) * 100 === p,
    }
  },
}

const proportions: Kind = {
  id: 'vi-proportion', grade: 6, topic: 'Algebră', label: 'Proporții și mărimi direct proporționale',
  make(rng, level) {
    if (level === 1) {
      const [a, c] = [int(rng, 2, 12), int(rng, 2, 12)]
      // x/a = y/c with a whole y: y = x·c/a, so x is a multiple of a / gcd(a, c)
      const xx = (a / gcd(a, c)) * int(rng, 1, 6)
      const y = (xx * c) / a
      return {
        text: `Aflați numărul $x$ din proporția $\\frac{x}{${a}} = \\frac{${y}}{${c}}$.`,
        solution: lines('Produsul mezilor este egal cu produsul extremilor:', show(`x \\cdot ${c} = ${a} \\cdot ${y} \\Rightarrow x = \\frac{${a * y}}{${c}} = ${xx}`)),
        verify: () => xx * c === a * y,
      }
    }
    if (level === 2) {
      const [b, d] = [int(rng, 2, 9), int(rng, 2, 9)]
      const k = int(rng, 1, 6)
      const xa = b * k
      const c = d * k
      const a = int(rng, 1, 9)
      const x = xa - a
      return {
        text: `Aflați numărul $x$ din proporția $\\frac{x + ${a}}{${b}} = \\frac{${c}}{${d}}$.`,
        solution: show(`(x + ${a}) \\cdot ${d} = ${b} \\cdot ${c} \\Rightarrow x + ${a} = \\frac{${b * c}}{${d}} = ${xa} \\Rightarrow x = ${x}`),
        verify: () => (x + a) * d === b * c,
      }
    }
    const parts = [int(rng, 1, 5), int(rng, 2, 6), int(rng, 3, 7)]
    const s = parts[0] + parts[1] + parts[2]
    const k = int(rng, 2, 15)
    const N = s * k
    return {
      text: `Împărțiți numărul ${N} în părți direct proporționale cu numerele ${parts.join(', ')}.`,
      solution: lines(
        show(`\\frac{a}{${parts[0]}} = \\frac{b}{${parts[1]}} = \\frac{c}{${parts[2]}} = k \\Rightarrow a = ${parts[0]}k,\\ b = ${parts[1]}k,\\ c = ${parts[2]}k`),
        show(`${parts[0]}k + ${parts[1]}k + ${parts[2]}k = ${N} \\Rightarrow ${s}k = ${N} \\Rightarrow k = ${k}`),
        show(`a = ${parts[0] * k},\\ b = ${parts[1] * k},\\ c = ${parts[2] * k}`),
      ),
      verify: () => parts.reduce((t, p) => t + p * k, 0) === N,
    }
  },
}

const integers: Kind = {
  id: 'vi-integers', grade: 6, topic: 'Algebră', label: 'Operații cu numere întregi',
  make(rng, level) {
    if (level === 1) {
      const [a, b, c] = [nonZero(rng, -20, 20), nonZero(rng, -20, 20), nonZero(rng, -20, 20)]
      const r = a + b - c
      return {
        text: `Calculați: $${a} + ${paren(b)} - ${paren(c)}$.`,
        solution: show(`${a} + ${paren(b)} - ${paren(c)} = ${poly([[a, ''], [b, ''], [-c, '']])} = ${r}`),
        verify: () => r === a + b - c,
      }
    }
    if (level === 2) {
      const [a, b] = [nonZero(rng, -9, 9), nonZero(rng, -9, 9)]
      const d = nonZero(rng, -6, 6)
      const c = d * nonZero(rng, -8, 8)
      const r = a * b + c / d
      return {
        text: `Calculați: $${a} \\cdot ${paren(b)} + ${paren(c)} : ${paren(d)}$.`,
        solution: show(`${a} \\cdot ${paren(b)} + ${paren(c)} : ${paren(d)} = ${a * b} + ${paren(c / d)} = ${r}`),
        verify: () => r === a * b + c / d,
      }
    }
    const [a, n] = [nonZero(rng, -3, 3), int(rng, 2, 3)]
    const [b, m] = [nonZero(rng, -4, 4), 2]
    const c = nonZero(rng, -15, 15)
    const r = a ** n - b ** m + c
    return {
      text: `Calculați: $(${a})^${n} - (${b})^${m} + ${paren(c)}$.`,
      solution: lines('O putere a unui număr negativ este pozitivă când exponentul e par și negativă când e impar:', show(`(${a})^${n} - (${b})^${m} + ${paren(c)} = ${paren(a ** n)} - ${b ** m} + ${paren(c)} = ${r}`)),
      verify: () => r === a ** n - b ** m + c,
    }
  },
}

const anglesVI: Kind = {
  id: 'vi-angles', grade: 6, topic: 'Geometrie', label: 'Unghiuri: măsuri, opuse la vârf, complement, în triunghi',
  make(rng, level) {
    if (level === 1) {
      const A = int(rng, 30, 90)
      const B = int(rng, 20, 160 - A)
      const C = 180 - A - B
      return {
        text: `În triunghiul $ABC$, $\\angle A = ${A}^\\circ$ și $\\angle B = ${B}^\\circ$. Aflați măsura unghiului $C$.`,
        solution: lines('Suma măsurilor unghiurilor unui triunghi este $180^\\circ$:', show(`\\angle C = 180^\\circ - ${A}^\\circ - ${B}^\\circ = ${C}^\\circ`)),
        verify: () => C > 0,
      }
    }
    if (level === 2) {
      const a = int(rng, 10, 80)
      return {
        text: `Un unghi are măsura de $${a}^\\circ$. Aflați măsura complementului și a suplementului său.`,
        solution: lines(show(`\\text{complementul: } 90^\\circ - ${a}^\\circ = ${90 - a}^\\circ`), show(`\\text{suplementul: } 180^\\circ - ${a}^\\circ = ${180 - a}^\\circ`)),
        verify: () => true,
      }
    }
    const options = [[1, 2, 3], [2, 3, 4], [1, 3, 5], [2, 3, 7], [1, 1, 2], [3, 4, 5], [1, 4, 7], [2, 5, 5], [1, 2, 2], [1, 1, 3], [2, 3, 10], [3, 5, 7], [1, 5, 9], [4, 5, 6], [2, 7, 9], [5, 6, 7], [1, 8, 9], [3, 7, 10], [4, 7, 9], [5, 6, 9], [1, 2, 9], [3, 4, 8], [1, 6, 8]]
    const parts = pick(rng, options.filter((p) => 180 % (p[0] + p[1] + p[2]) === 0))
    const k = 180 / (parts[0] + parts[1] + parts[2])
    return {
      text: `Măsurile unghiurilor unui triunghi sunt direct proporționale cu numerele ${parts.join(', ')}. Aflați măsurile unghiurilor.`,
      solution: lines(
        show(`\\angle A = ${parts[0]}k,\\ \\angle B = ${parts[1]}k,\\ \\angle C = ${parts[2]}k,\\quad ${parts[0] + parts[1] + parts[2]}k = 180^\\circ \\Rightarrow k = ${k}^\\circ`),
        show(`\\angle A = ${parts[0] * k}^\\circ,\\ \\angle B = ${parts[1] * k}^\\circ,\\ \\angle C = ${parts[2] * k}^\\circ`),
      ),
      verify: () => parts.reduce((t, p) => t + p * k, 0) === 180,
    }
  },
}

// ---------- grade VII ----------

const radicals: Kind = {
  id: 'vii-radicals', grade: 7, topic: 'Algebră', label: 'Calcule cu radicali',
  make(rng, level) {
    const b = pick(rng, [2, 3, 5, 6, 7])
    const count = level === 1 ? 2 : 3
    const ks = Array.from({ length: count }, () => int(rng, 2, 6))
    const signs = ks.map((_, i) => (i === 0 || level === 1 ? 1 : rng() < 0.5 ? -1 : 1))
    const coefs = ks.map(() => (level === 3 ? int(rng, 1, 3) : 1))
    const term = (i: number) => (coefs[i] === 1 ? '' : coefs[i]) + `\\sqrt{${ks[i] ** 2 * b}}`
    const simple = (i: number) => (coefs[i] * ks[i] === 1 ? '' : coefs[i] * ks[i]) + `\\sqrt{${b}}`
    const join = (f: (i: number) => string) => ks.map((_, i) => (i === 0 ? '' : signs[i] < 0 ? ' - ' : ' + ') + f(i)).join('')
    const total = ks.reduce((s, k, i) => s + signs[i] * coefs[i] * k, 0)
    return {
      text: `Calculați: $${join(term)}$.`,
      solution: lines(
        'Scoatem factorii de sub radical, apoi adunăm termenii asemenea:',
        ...ks.map((k) => show(`\\sqrt{${k ** 2 * b}} = \\sqrt{${k ** 2} \\cdot ${b}} = ${k}\\sqrt{${b}}`)),
        show(`${join(term)} = ${join(simple)} = ${surd(total, 1, b)}`),
      ),
      verify: () => Math.abs(ks.reduce((s, k, i) => s + signs[i] * coefs[i] * Math.sqrt(k * k * b), 0) - total * Math.sqrt(b)) < 1e-9,
    }
  },
}

const linear: Kind = {
  id: 'vii-linear', grade: 7, topic: 'Algebră', label: 'Ecuații de gradul I',
  make(rng, level) {
    const x0 = nonZero(rng, -9, 9)
    if (level === 1) {
      const a = nonZero(rng, -9, 9)
      const b = nonZero(rng, -20, 20)
      const c = a * x0 + b
      return {
        text: `Rezolvați în $\\mathbb{R}$ ecuația $${poly([[a, 'x'], [b, '']])} = ${c}$.`,
        solution: show(`${poly([[a, 'x']])} = ${c} - ${paren(b)} \\Rightarrow ${poly([[a, 'x']])} = ${c - b} \\Rightarrow x = ${frac(c - b, a)}, \\quad S = \\{${x0}\\}`),
        verify: () => a * x0 + b === c,
      }
    }
    if (level === 2) {
      let [a, c] = [nonZero(rng, -9, 9), nonZero(rng, -9, 9)]
      if (a === c) c = a + 1 || 2
      const b = int(rng, -20, 20)
      const d = (a - c) * x0 + b
      return {
        text: `Rezolvați în $\\mathbb{R}$ ecuația $${poly([[a, 'x'], [b, '']])} = ${poly([[c, 'x'], [d, '']])}$.`,
        solution: lines('Trecem termenii cu $x$ în stânga și numerele în dreapta:', show(`${poly([[a, 'x'], [-c, 'x']])} = ${poly([[d, ''], [-b, '']])} \\Rightarrow ${poly([[a - c, 'x']])} = ${d - b} \\Rightarrow x = ${x0}, \\quad S = \\{${x0}\\}`)),
        verify: () => a * x0 + b === c * x0 + d,
      }
    }
    // a(x + b) - c = d(x - e)
    let [a, d] = [nonZero(rng, 2, 6), nonZero(rng, 1, 5)]
    if (a === d) a += 1
    const [b, e] = [nonZero(rng, -9, 9), nonZero(rng, -9, 9)]
    const c = a * (x0 + b) - d * (x0 - e)
    return {
      text: `Rezolvați în $\\mathbb{R}$ ecuația $${a}(${poly([[1, 'x'], [b, '']])}) - ${paren(c)} = ${d === 1 ? '' : d}(${poly([[1, 'x'], [-e, '']])})$.`,
      solution: lines(
        'Desfacem parantezele:',
        show(`${poly([[a, 'x'], [a * b, '']])} - ${paren(c)} = ${poly([[d, 'x'], [-d * e, '']])}`),
        show(`${poly([[a, 'x'], [-d, 'x']])} = ${poly([[-d * e, ''], [-a * b, ''], [c, '']])} \\Rightarrow ${poly([[a - d, 'x']])} = ${-d * e - a * b + c} \\Rightarrow x = ${x0}, \\quad S = \\{${x0}\\}`),
      ),
      verify: () => a * (x0 + b) - c === d * (x0 - e),
    }
  },
}

const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15]]

const pythagoras: Kind = {
  id: 'vii-pythagoras', grade: 7, topic: 'Geometrie', label: 'Teorema lui Pitagora',
  make(rng, level) {
    const [b, c, a] = rightTriangle(rng, 100)
    if (level === 1) {
      return {
        text: `Triunghiul $ABC$ este dreptunghic în $A$, cu $AB = ${b}$ cm și $AC = ${c}$ cm. Calculați lungimea ipotenuzei $BC$.`,
        solution: lines('Din teorema lui Pitagora:', show(`BC^2 = AB^2 + AC^2 = ${b * b} + ${c * c} = ${a * a} \\Rightarrow BC = ${a}\\text{ cm}`)),
        verify: () => b * b + c * c === a * a,
      }
    }
    if (level === 2) {
      return {
        text: `Triunghiul $ABC$ este dreptunghic în $A$, cu $BC = ${a}$ cm și $AB = ${b}$ cm. Calculați lungimea catetei $AC$.`,
        solution: lines('Din teorema lui Pitagora:', show(`AC^2 = BC^2 - AB^2 = ${a * a} - ${b * b} = ${c * c} \\Rightarrow AC = ${c}\\text{ cm}`)),
        verify: () => a * a - b * b === c * c,
      }
    }
    // legs whose hypotenuse is not whole: the answer is a radical
    let [x, y] = [int(rng, 1, 15), int(rng, 2, 20)]
    while (Number.isInteger(Math.sqrt(x * x + y * y))) y += 1
    const n = x * x + y * y
    return {
      text: `Triunghiul $ABC$ este dreptunghic în $A$, cu $AB = ${x}$ cm și $AC = ${y}$ cm. Calculați lungimea ipotenuzei $BC$.`,
      solution: lines('Din teorema lui Pitagora:', show(`BC^2 = ${x * x} + ${y * y} = ${n} \\Rightarrow BC = \\sqrt{${n}}${rootParts(n)[0] > 1 ? ` = ${root(n)}` : ''}\\text{ cm}`)),
      verify: () => !Number.isInteger(Math.sqrt(n)),
    }
  },
}

const areasVII: Kind = {
  id: 'vii-areas', grade: 7, topic: 'Geometrie', label: 'Aria paralelogramului, trapezului și rombului',
  make(rng, level) {
    if (level === 1) {
      const [b, h] = [int(rng, 4, 20), int(rng, 2, 12)]
      return {
        text: `Un paralelogram are o latură de ${b} cm, iar înălțimea corespunzătoare ei are ${h} cm. Calculați aria paralelogramului.`,
        solution: show(`\\mathcal{A} = b \\cdot h = ${b} \\cdot ${h} = ${b * h}\\text{ cm}^2`),
        verify: () => true,
      }
    }
    if (level === 2) {
      const b = int(rng, 3, 12)
      const B = b + int(rng, 2, 10)
      const h = 2 * int(rng, 1, 6)
      return {
        text: `Un trapez are bazele de ${B} cm și ${b} cm, iar înălțimea de ${h} cm. Calculați aria trapezului.`,
        solution: show(`\\mathcal{A} = \\frac{(B + b) \\cdot h}{2} = \\frac{(${B} + ${b}) \\cdot ${h}}{2} = \\frac{${(B + b) * h}}{2} = ${((B + b) * h) / 2}\\text{ cm}^2`),
        verify: () => Number.isInteger(((B + b) * h) / 2),
      }
    }
    // a rhombus whose half-diagonals form a Pythagorean triple: the side is whole too
    const [p, q, r] = pick(rng, TRIPLES)
    const k = pick(rng, [1, 2, 3])
    const [d1, d2] = shuffle(rng, [2 * p * k, 2 * q * k])
    const l = r * k
    return {
      text: `Un romb are diagonalele de ${d1} cm și ${d2} cm. Calculați aria și perimetrul rombului.`,
      solution: lines(
        show(`\\mathcal{A} = \\frac{d_1 \\cdot d_2}{2} = \\frac{${d1} \\cdot ${d2}}{2} = ${(d1 * d2) / 2}\\text{ cm}^2`),
        'Diagonalele rombului sunt perpendiculare și se înjumătățesc; din teorema lui Pitagora:',
        show(`\\ell^2 = ${d1 / 2}^2 + ${d2 / 2}^2 = ${l * l} \\Rightarrow \\ell = ${l}\\text{ cm}, \\quad P = 4\\ell = ${4 * l}\\text{ cm}`),
      ),
      verify: () => (d1 / 2) ** 2 + (d2 / 2) ** 2 === l * l,
    }
  },
}

const thales: Kind = {
  id: 'vii-thales', grade: 7, topic: 'Geometrie', label: 'Teorema lui Thales și asemănarea',
  make(rng, level) {
    const AD = int(rng, 2, 9)
    const DB = int(rng, 2, 9)
    const t = int(rng, 1, 4)
    if (level === 1) {
      // AE a multiple of AD, so that EC is whole
      const AE = AD * t
      const EC = DB * t
      return {
        text: `În triunghiul $ABC$, punctele $D \\in AB$ și $E \\in AC$ sunt astfel încât $DE \\parallel BC$. Știind că $AD = ${AD}$ cm, $DB = ${DB}$ cm și $AE = ${AE}$ cm, aflați lungimea segmentului $EC$.`,
        solution: lines('Din teorema lui Thales:', show(`\\frac{AD}{DB} = \\frac{AE}{EC} \\Rightarrow \\frac{${AD}}{${DB}} = \\frac{${AE}}{EC} \\Rightarrow EC = \\frac{${DB} \\cdot ${AE}}{${AD}} = ${EC}\\text{ cm}`)),
        verify: () => AD * EC === DB * AE,
      }
    }
    const AB = AD + DB
    const BC = AB * t
    const DE = AD * t
    if (level === 2) {
      return {
        text: `În triunghiul $ABC$, $D \\in AB$ și $E \\in AC$, cu $DE \\parallel BC$. Știind că $AD = ${AD}$ cm, $AB = ${AB}$ cm și $BC = ${BC}$ cm, aflați lungimea segmentului $DE$.`,
        solution: lines('Din teorema fundamentală a asemănării, $\\triangle ADE \\sim \\triangle ABC$:', show(`\\frac{AD}{AB} = \\frac{DE}{BC} \\Rightarrow \\frac{${AD}}{${AB}} = \\frac{DE}{${BC}} \\Rightarrow DE = \\frac{${AD} \\cdot ${BC}}{${AB}} = ${DE}\\text{ cm}`)),
        verify: () => AD * BC === DE * AB,
      }
    }
    const AC = AB * int(rng, 1, 3)
    const AE = (AD * AC) / AB
    const P = AB + BC + AC
    return {
      text: `În triunghiul $ABC$, $D \\in AB$ și $E \\in AC$, cu $DE \\parallel BC$. Știind că $AD = ${AD}$ cm, $AB = ${AB}$ cm, $AC = ${AC}$ cm și $BC = ${BC}$ cm, calculați perimetrul triunghiului $ADE$.`,
      solution: lines(
        'Din teorema fundamentală a asemănării, $\\triangle ADE \\sim \\triangle ABC$, cu raportul de asemănare:',
        show(`k = \\frac{AD}{AB} = ${frac(AD, AB)}`),
        show(`AE = k \\cdot AC = ${frac(AE, 1)}\\text{ cm}, \\quad DE = k \\cdot BC = ${DE}\\text{ cm}`),
        show(`P_{ADE} = k \\cdot P_{ABC} = ${frac(AD, AB)} \\cdot ${P} = ${frac(AD * P, AB)}\\text{ cm}`),
      ),
      verify: () => Math.abs(AD + AE + DE - (AD * P) / AB) < 1e-9,
    }
  },
}

/** sin, cos, tg of the special angles of a right triangle, exactly. */
const TRIG: Record<'sin' | 'cos' | 'tg', Record<30 | 45 | 60, Exact>> = {
  sin: { 30: exact(1, 2), 45: exact(1, 2, 2), 60: exact(1, 2, 3) },
  cos: { 30: exact(1, 2, 3), 45: exact(1, 2, 2), 60: exact(1, 2) },
  tg: { 30: exact(1, 3, 3), 45: exact(1, 1), 60: exact(1, 1, 3) },
}
const fn = (f: string) => (f === 'tg' ? '\\operatorname{tg}' : `\\${f}`)

const trigRight: Kind = {
  id: 'vii-trig', grade: 7, topic: 'Geometrie', label: 'Rapoarte trigonometrice în triunghiul dreptunghic',
  make(rng, level) {
    if (level === 1) {
      const [p, q, r] = rightTriangle(rng, 100)
      return {
        text: `Triunghiul $ABC$ este dreptunghic în $A$, cu $AB = ${p}$ cm, $AC = ${q}$ cm și $BC = ${r}$ cm. Calculați $\\sin B$, $\\cos B$ și $\\operatorname{tg} B$.`,
        solution: lines(
          'Pentru unghiul $B$, cateta opusă este $AC$, iar cateta alăturată este $AB$:',
          show(`\\sin B = \\frac{AC}{BC} = ${frac(q, r)}, \\quad \\cos B = \\frac{AB}{BC} = ${frac(p, r)}, \\quad \\operatorname{tg} B = \\frac{AC}{AB} = ${frac(q, p)}`),
        ),
        verify: () => p * p + q * q === r * r,
      }
    }
    if (level === 2) {
      const BC = 2 * int(rng, 2, 20)
      // the angle of 30° at B or at C: the leg opposite it is half the hypotenuse
      const atB = rng() < 0.5
      const [half, other] = atB ? ['AC', 'AB'] : ['AB', 'AC']
      return {
        text: `Triunghiul $ABC$ este dreptunghic în $A$, cu $\\angle ${atB ? 'B' : 'C'} = 30^\\circ$ și $BC = ${BC}$ cm. Calculați lungimile catetelor.`,
        solution: lines(
          'Cateta opusă unghiului de $30^\\circ$ este jumătate din ipotenuză:',
          show(`${half} = \\frac{BC}{2} = ${BC / 2}\\text{ cm}`),
          show(`${other} = BC \\cdot \\cos 30^\\circ = ${BC} \\cdot \\frac{\\sqrt{3}}{2} = ${surd(BC / 2, 1, 3)}\\text{ cm}`),
        ),
        verify: () => Math.abs((BC / 2) ** 2 + 3 * (BC / 2) ** 2 - BC * BC) < 1e-9,
      }
    }
    const terms = shuffle(rng, [
      ['sin', pick(rng, [30, 45, 60] as const)], ['cos', pick(rng, [30, 45, 60] as const)], ['tg', pick(rng, [30, 45, 60] as const)],
    ] as ['sin' | 'cos' | 'tg', 30 | 45 | 60][]).slice(0, 3)
    const coefs = terms.map(() => pick(rng, [1, 2, 3, -1, -2]))
    coefs[0] = Math.abs(coefs[0])
    const expr = terms.map(([f, a], i) => {
      const c = coefs[i]
      const mag = Math.abs(c) === 1 ? '' : Math.abs(c) + ' '
      return (i === 0 ? (c < 0 ? '-' : '') : c < 0 ? ' - ' : ' + ') + mag + `${fn(f)} ${a}^\\circ`
    }).join('')
    const subst = terms.map(([f, a], i) => {
      const c = coefs[i]
      const mag = Math.abs(c) === 1 ? '' : Math.abs(c) + ' \\cdot '
      return (i === 0 ? (c < 0 ? '-' : '') : c < 0 ? ' - ' : ' + ') + mag + exactTex(TRIG[f][a])
    }).join('')
    const total = terms.reduce<Exact>((s, [f, a], i) => addExact(s, TRIG[f][a], coefs[i]), new Map())
    return {
      text: `Calculați: $${expr}$.`,
      solution: show(`${expr} = ${subst} = ${exactTex(total)}`),
      verify: () => true,
    }
  },
}

// ---------- grade VIII ----------

const inequality: Kind = {
  id: 'viii-inequality', grade: 8, topic: 'Algebră', label: 'Inecuații de gradul I',
  make(rng, level) {
    const x0 = int(rng, -9, 9)
    const a = level === 1 ? nonZero(rng, 1, 9) : nonZero(rng, -9, 9)
    const b = nonZero(rng, -20, 20)
    const rel = pick(rng, ['<', '\\le', '>', '\\ge'] as const)
    const flip: Record<string, string> = { '<': '>', '\\le': '\\ge', '>': '<', '\\ge': '\\le' }
    const final = a < 0 ? flip[rel] : rel
    const interval = { '<': `(-\\infty, ${x0})`, '\\le': `(-\\infty, ${x0}]`, '>': `(${x0}, +\\infty)`, '\\ge': `[${x0}, +\\infty)` }[final]!
    if (level < 3) {
      const c = a * x0 + b
      return {
        text: `Rezolvați în $\\mathbb{R}$ inecuația $${poly([[a, 'x'], [b, '']])} ${rel} ${c}$.`,
        solution: lines(
          show(`${poly([[a, 'x']])} ${rel} ${c - b}`),
          a < 0 ? `Împărțim la ${a}, un număr negativ, deci sensul inegalității se schimbă:` : `Împărțim la ${a}:`,
          show(`x ${final} ${x0} \\Rightarrow S = ${interval}`),
        ),
        verify: () => a * x0 + b === c,
      }
    }
    // with the unknown on both sides: a·x + b ? cc·x + d, where a - cc = k is not 0
    const k = nonZero(rng, -6, 6)
    const cc = a - k
    const d = k * x0 + b
    const final3 = k < 0 ? flip[rel] : rel
    const interval3 = { '<': `(-\\infty, ${x0})`, '\\le': `(-\\infty, ${x0}]`, '>': `(${x0}, +\\infty)`, '\\ge': `[${x0}, +\\infty)` }[final3]!
    return {
      text: `Rezolvați în $\\mathbb{R}$ inecuația $${poly([[a, 'x'], [b, '']])} ${rel} ${poly([[cc, 'x'], [d, '']])}$.`,
      solution: lines(
        show(`${poly([[a, 'x'], [-cc, 'x']])} ${rel} ${poly([[d, ''], [-b, '']])} \\Rightarrow ${poly([[k, 'x']])} ${rel} ${d - b}`),
        k < 0 ? `Împărțim la ${k}, un număr negativ, deci sensul inegalității se schimbă:` : `Împărțim la ${k}:`,
        show(`x ${final3} ${x0} \\Rightarrow S = ${interval3}`),
      ),
      verify: () => k * x0 === d - b && a - cc === k,
    }
  },
}

const system: Kind = {
  id: 'viii-system', grade: 8, topic: 'Algebră', label: 'Sisteme de ecuații',
  make(rng, level) {
    const [x0, y0] = [int(rng, -6, 6), int(rng, -6, 6)]
    let a1: number, b1: number, a2: number, b2: number
    do {
      a1 = level === 1 ? 1 : nonZero(rng, -5, 5)
      b1 = nonZero(rng, -5, 5)
      a2 = nonZero(rng, -5, 5)
      b2 = level === 1 ? -b1 : nonZero(rng, -5, 5)
    } while (a1 * b2 - a2 * b1 === 0)
    const [c1, c2] = [a1 * x0 + b1 * y0, a2 * x0 + b2 * y0]
    const eq = (a: number, b: number, c: number) => `${poly([[a, 'x'], [b, 'y']])} = ${c}`
    // reduction: make the coefficients of x opposite
    const [m1, m2] = [a2, -a1]
    const B = m1 * b1 + m2 * b2
    const C = m1 * c1 + m2 * c2
    return {
      text: `Rezolvați sistemul de ecuații: $\\begin{cases} ${eq(a1, b1, c1)} \\\\ ${eq(a2, b2, c2)} \\end{cases}$`,
      solution: lines(
        `Prin metoda reducerii: înmulțim prima ecuație cu ${paren(m1)} și a doua cu ${paren(m2)}, apoi le adunăm, ca să dispară $x$:`,
        show(`${poly([[B, 'y']])} = ${C} \\Rightarrow y = ${y0}`),
        'Înlocuim în prima ecuație:',
        show(`${poly([[a1, 'x']])} ${b1 * y0 < 0 ? '-' : '+'} ${Math.abs(b1 * y0)} = ${c1} \\Rightarrow x = ${x0}`),
        show(`S = \\{(${x0}, ${y0})\\}`),
      ),
      verify: () => B * y0 === C && a1 * x0 + b1 * y0 === c1 && a2 * x0 + b2 * y0 === c2,
    }
  },
}

const factoring: Kind = {
  id: 'viii-factoring', grade: 8, topic: 'Algebră', label: 'Descompunerea în factori',
  make(rng, level) {
    if (level === 1) {
      const a = int(rng, 2, 12)
      if (rng() < 0.5) {
        return {
          text: `Descompuneți în factori: $x^2 - ${a * a}$.`,
          solution: lines('Formula diferenței de pătrate, $a^2 - b^2 = (a - b)(a + b)$:', show(`x^2 - ${a * a} = x^2 - ${a}^2 = (x - ${a})(x + ${a})`)),
          verify: () => true,
        }
      }
      const k = int(rng, 2, 9)
      return {
        text: `Descompuneți în factori: $${poly([[k, 'x^2'], [k * a, 'x']])}$.`,
        solution: lines('Dăm factor comun:', show(`${poly([[k, 'x^2'], [k * a, 'x']])} = ${k}x(x + ${a})`)),
        verify: () => true,
      }
    }
    if (level === 2) {
      const r1 = nonZero(rng, -9, 9)
      let r2 = nonZero(rng, -9, 9)
      if (r2 === -r1) r2 += 1
      const s = r1 + r2
      const p = r1 * r2
      return {
        text: `Descompuneți în factori: $${poly([[1, 'x^2'], [s, 'x'], [p, '']])}$.`,
        solution: lines(
          `Căutăm două numere cu suma ${s} și produsul ${p}: acestea sunt ${r1} și ${r2}. Descompunem termenul din mijloc:`,
          show(`${poly([[1, 'x^2'], [r1, 'x'], [r2, 'x'], [p, '']])} = x(${poly([[1, 'x'], [r1, '']])}) ${r2 < 0 ? '-' : '+'} ${Math.abs(r2)}(${poly([[1, 'x'], [r1, '']])}) = (${poly([[1, 'x'], [r1, '']])})(${poly([[1, 'x'], [r2, '']])})`),
        ),
        verify: () => r1 + r2 === s && r1 * r2 === p,
      }
    }
    const [a, b] = [int(rng, 2, 5), int(rng, 1, 7)]
    const sign = rng() < 0.5 ? 1 : -1
    return {
      text: `Descompuneți în factori: $${poly([[a * a, 'x^2'], [sign * 2 * a * b, 'x'], [b * b, '']])}$.`,
      solution: lines(
        `Formula pătratului unui binom, $a^2 ${sign < 0 ? '-' : '+'} 2ab + b^2 = (a ${sign < 0 ? '-' : '+'} b)^2$:`,
        show(`${poly([[a * a, 'x^2'], [sign * 2 * a * b, 'x'], [b * b, '']])} = (${a}x)^2 ${sign < 0 ? '-' : '+'} 2 \\cdot ${a}x \\cdot ${b} + ${b}^2 = (${poly([[a, 'x'], [sign * b, '']])})^2`),
      ),
      verify: () => true,
    }
  },
}

const quadratic: Kind = {
  id: 'viii-quadratic', grade: 8, topic: 'Algebră', label: 'Ecuații de gradul II (prin descompunere)',
  make(rng, level) {
    if (level === 1) {
      const a = int(rng, 1, 12)
      return {
        text: `Rezolvați în $\\mathbb{R}$ ecuația $x^2 = ${a * a}$.`,
        solution: show(`x^2 = ${a * a} \\Rightarrow x = \\pm\\sqrt{${a * a}} = \\pm ${a}, \\quad S = \\{-${a}, ${a}\\}`),
        verify: () => true,
      }
    }
    if (level === 2) {
      const k = int(rng, 1, 5)
      const r = nonZero(rng, -9, 9)
      return {
        text: `Rezolvați în $\\mathbb{R}$ ecuația $${poly([[k, 'x^2'], [-k * r, 'x']])} = 0$.`,
        solution: lines('Dăm factor comun și folosim faptul că un produs este zero doar dacă unul dintre factori este zero:',
          show(`${k === 1 ? '' : k}x(x ${r < 0 ? '+' : '-'} ${Math.abs(r)}) = 0 \\Rightarrow x = 0 \\text{ sau } x = ${r}, \\quad S = \\{${[0, r].sort((u, v) => u - v).join(', ')}\\}`)),
        verify: () => k * r * r - k * r * r === 0,
      }
    }
    const r1 = nonZero(rng, -9, 9)
    let r2 = nonZero(rng, -9, 9)
    if (r2 === r1) r2 = r1 === 9 ? r1 - 1 : r1 + 1
    const [s, p] = [-(r1 + r2), r1 * r2]
    return {
      text: `Rezolvați în $\\mathbb{R}$ ecuația $${poly([[1, 'x^2'], [s, 'x'], [p, '']])} = 0$.`,
      solution: lines(
        `Descompunem în factori: căutăm două numere cu suma ${-s} și produsul ${p}, adică ${r1} și ${r2}.`,
        show(`(${poly([[1, 'x'], [-r1, '']])})(${poly([[1, 'x'], [-r2, '']])}) = 0 \\Rightarrow x = ${r1} \\text{ sau } x = ${r2}, \\quad S = \\{${[r1, r2].sort((u, v) => u - v).join(', ')}\\}`),
      ),
      verify: () => r1 * r1 + s * r1 + p === 0 && r2 * r2 + s * r2 + p === 0,
    }
  },
}

const solidsVIII: Kind = {
  id: 'viii-solids', grade: 8, topic: 'Geometrie', label: 'Arii și volume ale corpurilor',
  make(rng, level) {
    if (level === 1) {
      const l = int(rng, 2, 25)
      return {
        text: `Un cub are muchia de ${l} cm. Calculați aria totală și volumul cubului.`,
        solution: lines(show(`\\mathcal{A}_t = 6\\ell^2 = 6 \\cdot ${l * l} = ${6 * l * l}\\text{ cm}^2`), show(`V = \\ell^3 = ${l}^3 = ${l ** 3}\\text{ cm}^3`)),
        verify: () => true,
      }
    }
    if (level === 2) {
      const [L, l, h] = [int(rng, 3, 12), int(rng, 2, 8), int(rng, 2, 10)]
      const d2 = L * L + l * l + h * h
      return {
        text: `Un paralelipiped dreptunghic are dimensiunile $L = ${L}$ cm, $\\ell = ${l}$ cm și $h = ${h}$ cm. Calculați volumul și lungimea diagonalei.`,
        solution: lines(show(`V = L \\cdot \\ell \\cdot h = ${L} \\cdot ${l} \\cdot ${h} = ${L * l * h}\\text{ cm}^3`), show(`d = \\sqrt{L^2 + \\ell^2 + h^2} = \\sqrt{${L * L} + ${l * l} + ${h * h}} = \\sqrt{${d2}}${rootParts(d2)[0] > 1 ? ` = ${root(d2)}` : ''}\\text{ cm}`)),
        verify: () => true,
      }
    }
    // a regular square pyramid whose height, half side and apothem form a Pythagorean triple
    const [p0, q0, r0] = pick(rng, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]])
    const m = pick(rng, [1, 2, 3])
    const [p, q, r] = [p0 * m, q0 * m, r0 * m]
    const [half, h, ap] = rng() < 0.5 ? [p, q, r] : [q, p, r]
    const l = 2 * half
    return {
      text: `O piramidă patrulateră regulată are latura bazei de ${l} cm și înălțimea de ${h} cm. Calculați apotema piramidei și volumul ei.`,
      solution: lines(
        'Apotema bazei este jumătate din latură; înălțimea, apotema bazei și apotema piramidei formează un triunghi dreptunghic:',
        show(`a_p^2 = h^2 + \\left(\\frac{\\ell}{2}\\right)^2 = ${h * h} + ${half * half} = ${ap * ap} \\Rightarrow a_p = ${ap}\\text{ cm}`),
        show(`V = \\frac{\\mathcal{A}_b \\cdot h}{3} = \\frac{${l}^2 \\cdot ${h}}{3} = \\frac{${l * l * h}}{3} = ${frac(l * l * h, 3)}\\text{ cm}^3`),
      ),
      verify: () => h * h + half * half === ap * ap,
    }
  },
}

/** A kind made only of forms: the expressions of grade VIII, as subject II of the national exam asks them. */
const expressions: Kind = {
  id: 'viii-expressions', grade: 8, topic: 'Algebră', label: 'Calcul cu expresii și rapoarte algebrice',
  make: (rng, level) => H.expressions(rng, level as 1 | 2 | 3),
}

// grade6book3.ts & grade6book4.ts (29 November 2026): Mate 2000+ Consolidare, grade VI, chapters 3 and 4, added after
// the forms of these two kinds (they are not made with fromKinds)
function bookProportion(id: string, l: 1 | 2 | 3): Form[] {
  return [...K6B3, ...K6B4, ...K6B5, ...K6B9, ...K6B10, ...K6B12, ...K6B13, ...K6B14, ...K6B25, ...K6B26].filter((k) => k.joins === id).flatMap((k) => k.forms[l])
}

export const GENERATORS: Generator[] = [
  withForms(orderOfOps, { 1: [F.opsParens, F.opsTwoProducts], 2: [F.opsSquare], 3: [F.opsBraces] }),
  withForms(powersV, { 1: [F.powersCompare], 2: [F.powersSameBase], 3: [F.powersLastDigit] }),
  withForms(fractionsV, { 1: [F.fractionSimplify], 2: [F.fractionCompare], 3: [F.fractionProblem] }),
  withForms(decimalsV, { 1: [F.decimalsSubtract], 2: [F.decimalsDivide], 3: [F.decimalsProblem] }),
  withForms(rectangleV, { 1: [F.squarePerimeterToArea], 2: [F.rectangleArea], 3: [F.samePerimeter] }),

  withForms(fractionsVI, { 1: [F.fractionOfNumber], 2: [F.fractionSquare], 3: [F.fractionMixed] }),
  withForms(percents, { 1: [F.fractionOfNumber, ...bookProportion('vi-percent', 1)], 2: [F.percentWhole, ...bookProportion('vi-percent', 2)], 3: [F.percentTwice, ...bookProportion('vi-percent', 3)] }),
  withForms(proportions, { 1: [F.proportionCross, ...bookProportion('vi-proportion', 1)], 2: [F.proportionInverse, ...bookProportion('vi-proportion', 2)], 3: [F.proportionInverseSplit, ...bookProportion('vi-proportion', 3)] }),
  withForms(integers, { 1: [F.integersAbs, ...bookProportion('vi-integers', 1)], 2: [F.integersEquation, ...bookProportion('vi-integers', 2)], 3: [F.integersSigns, ...bookProportion('vi-integers', 3)] }),
  withForms(anglesVI, { 1: [F.anglesIsosceles, ...bookProportion('vi-angles', 1)], 2: [F.anglesVertical, ...bookProportion('vi-angles', 2)], 3: [F.anglesExterior, ...bookProportion('vi-angles', 3)] }),

  withForms(radicals, { 1: [F.radicalsProduct], 2: [F.radicalsRationalize] }, [H.radicalsHard, F.radicalsCompare]),
  withForms(linear, { 1: [F.linearProblem] }, [H.linearHard, F.linearFractionsSum]),
  withForms(pythagoras, { 1: [F.equilateralHeight], 2: [F.rectangleDiagonal] }, [H.metricHard, F.isoscelesHeight]),
  withForms(areasVII, { 1: [F.squareDiagonal], 2: [F.parallelogram30] }, [H.trapezoidHard, F.rhombusFromSide]),
  withForms(thales, { 1: [F.midline], 2: [F.thalesFind], 3: [F.similarArea] }),
  withForms(trigRight, { 1: [F.trig45] }, [H.trigHard, F.trigTangent]),

  withForms(inequality, { 1: [F.inequalityNatural], 2: [F.inequalityParens] }, [H.inequalityHard, F.inequalityExtreme, E.absoluteInequality]),
  withForms(system, { 1: [F.systemSum], 2: [F.systemSubstitution, F.systemProblem, E3.squaresSystem] }, [H.systemHard, F.systemParens], false),
  withForms(factoring, { 1: [F.factoringCommonNumber], 2: [F.factoringGrouping] }, [(rng) => H.factoringHard(rng, 0), (rng) => H.factoringHard(rng, 1), (rng) => H.factoringHard(rng, 2), E2.factoringCubeSquare]),
  withForms(quadratic, { 1: [F.quadraticRadical], 2: [F.quadraticSquare] }, [H.quadraticHard, F.quadraticCommon]),
  withForms(expressions, { 1: [F.expressionProduct, E3.squareEquationLinear], 2: [F.expressionDivisible, E.reciprocalIdentity], 3: [F.expressionMinimum, E.rationalToX, E2.absoluteConstant] }),
  withForms(solidsVIII, { 1: [F.cuboidEasy, F.cubeFromVolume, E3.cubeFromEdgesSum, E3.tetrahedronFromArea, E3.cuboidIntegerDiagonal, E3.pyramidEqualEdgesLateral, G8c.prismEdgesSum], 2: [F.prismTriangle, F.cylinder, F.cone, E2.cubeAngles, E3.prismFromDiagonal, G8b.cubeFromFaceDiagonal, G8b.cuboidFromFaceDiagonals, G8b.prismSquareAreas, G8b.prismFromAngle, G8b.coneFromAngle, G8c.prismHeightFromBase, G8c.squarePrismFromDiagonals, G8c.cylinderFromLateral] }, [H.pyramidHard, F.cubeHard, F.cuboidHard, F.coneHard, E3.coneRatioVolume, E3.trirectangularPyramid]),
  // the chapters of geometry in space beyond areas and volumes, asked for on 10 November 2026
  fromForms('viii-space', 'Distanțe și unghiuri în spațiu (perpendicularitate)', 'Geometrie', {
    1: [G8.perpendicularPlane, G8.cubeDistances, G8b.perpendicularOnSquare, G8b.perpendicularAtCircumcenter, G8c.projectionRatio, G8c.squareDistancesToLines, G8c.rectangleDistancesToLines], 2: [G8.threePerpendiculars, G8.lateralEdgeAngle, G8b.perpendicularOnEquilateral, G8b.pyramidFromHeight, G8b.regularTriangularFromAreas, G8b.pyramidAngles, G8c.projectionParallelSide, G8c.projectedTriangleArea, G8c.heronThreePerp, G8c.prismEdgeDistance, G8c.cubeDistanceTable, G8c.rectangleBecomesSquare, G8c.rhombusPerpendicular, G8c.squareFromDistances, G8c.squareDistanceToPlane], 3: [G8.dihedralPyramid, G8.distanceToFace, G8.cubeToPlane, G8b.equidistantPoint, G8c.twoPerpendicularsSegment, G8c.parallelogramFootAtC],
  }),
  fromForms('viii-frustums', 'Trunchiuri, sfera, secțiuni paralele cu baza', 'Geometrie', {
    1: [G8.sphereFromRadius, G8.sectionArea, G8b.sectionRatio, G8b.frustumConeGeneratrix, G8b.frustumTrapezoid, G8d.quadFrustumTable, G8d.coneFrustumTable, G8d.sphereFromVolume, G8d.hexFrustum], 2: [G8.frustumCone, G8.frustumPyramid, G8.sphereFromArea, G8c.cuboidProportionalSection, G8c.frustumOriginalApothem, G8c.frustumTriangularBase, G8d.pyramidCutFrustum, G8d.coneCut, G8d.sphereSection, G8d.sphereZone, G8d.hexPyrMidCut], 3: [G8.coneLiquid, G8.sphereInCylinder, G8.frustumFromCut, G8d.frustumSphere, G8d.coneCutRatio],
  }),
  // after chapter 6 of the same workbook, areas and volumes (11 November 2026); levels by the stars of the book
  fromForms('viii-cuboid', 'Paralelipipedul dreptunghic și cubul', 'Geometrie', {
    1: [G8d.cuboidBasic, G8d.cubeTable],
    2: [G8d.cuboidFromSection, G8d.cuboidProportional, G8d.cuboidFromDiagonal, G8d.cubeFromSectionArea, G8d.cubeMidpointEdge, G8d.cubeEquivalent, G8d.waterCubeToCuboid],
    3: [G8d.cuboidDiag45, G8d.cuboidDihedral60, G8d.aquariumCubes, G8d.cubeFromDistance, G8d.boxFlip, G8d.poolTiles],
  }),
  fromForms('viii-prisms', 'Prisme regulate: patrulateră, triunghiulară, hexagonală', 'Geometrie', {
    1: [G8d.squarePrismBasic, G8d.triPrismBasic, G8d.hexPrismBasic, G8d.triPrismBaseHeight],
    2: [G8d.squarePrismFromV, G8d.squarePrismFromAt, G8d.squarePrismAbAl, G8d.squarePrism60, G8d.triPrism30, G8d.triPrismCircumradius, G8d.hexPrismFromAl, G8d.hexPrismAD, G8d.waterPrisms],
    3: [G8d.squarePrism30Plane, G8d.squarePrismSectionDist, G8d.triPrismAlV, G8d.triPrismM45, G8d.hexPrismAE, G8d.hexPrismAD45, G8d.cheese, G8d.trailer],
  }),
  fromForms('viii-pyramids', 'Piramide regulate și tetraedrul', 'Geometrie', {
    1: [G8d.quadPyrTable, G8d.triPyrBasic, G8d.hexPyrBasic],
    2: [G8d.quadPyrFromEdgeAp, G8d.quadPyrRightApex, G8d.quadPyrAlAb, G8d.quadPyr60, G8d.quadPyrAngle30, G8d.triPyrAlAb, G8d.triPyrFace60, G8d.triPyrRightFaces, G8d.tetraFromV, G8d.hexPyrVAh, G8d.hexPyr60],
    3: [G8d.quadPyrDihedral45, G8d.tetraDistances, G8d.triPyr30edge, G8d.hexPyr45, G8d.pyramidWaterToPrism, G8d.tent],
  }),
  fromForms('viii-round', 'Cilindrul și conul', 'Geometrie', {
    1: [G8d.cylinderFromV, G8d.cylinderBasic, G8d.cylinderFromAl, G8d.coneTable, G8d.coneFromAt],
    2: [G8d.cylinderVAl, G8d.cylinderSectionV, G8d.cylinderSquareSection, G8d.cylinderProportional, G8d.coneFromAbV, G8d.coneFromAlAt, G8d.cone45, G8d.coneEquilateral, G8d.cylConeEquivalent, G8d.coneIntoCylinder],
    3: [G8d.cylinderDevelopment45, G8d.cylinder45Diag, G8d.cylinderPerimeter, G8d.cone90, G8d.coneSemicircle],
  }),
  // after lessons 5.14–5.17 photographed by the user (11 November 2026); the level follows the stars of the book:
  // one star easy, two medium, three hard (the tests after the lessons, which have no stars, are hard)
  fromForms('viii-dihedral', 'Unghiul dreptei cu planul, unghiul diedru, plane perpendiculare', 'Geometrie', {
    1: [G8c.perpendicularIsoscelesSine, G8c.dihedralEquilateral, G8c.prismDihedral, G8c.footAtVertex, G8c.dihedralIsosceles, G8c.dihedralTriangularPyramid, G8c.cubeDihedral, G8c.isoscelesVertexPerp, G8c.circumcenterDihedral, G8c.rectCenterDihedral, G8c.squareCornerPerpendicular],
    2: [G8c.prismMedianAngle, G8c.prismSideAngle, G8c.cubeLinePlane, G8c.cuboidDiagonalAngles, G8c.pyramidLineAngles, G8c.equilateralTilted, G8c.equilateralLineThenDihedral, G8c.foldedSquare],
    3: [G8c.triangularPyramidAll, G8c.trapezoid60],
  }),
  // after lesson pages on geometry in space photographed by the user (10 November 2026); levels by the stars of the book
  fromForms('viii-elements', 'Corpuri: elemente, desfășurări, drumul cel mai scurt', 'Geometrie', {
    1: [G8b.elementsPyramid, G8b.cylinderAxialSection], 2: [G8b.coneDevelopment, G8b.shortestPathCuboid], 3: [G8b.elementsPrism, G8b.shortestPathPyramid],
  }),
  // after the recap tests for the national exam photographed by the user
  // after the recap tests of a workbook the user photographed (10 November 2026)
  fromForms('viii-data', 'Organizarea datelor: medii, procente, diagrame', 'Algebră', {
    1: [E3.meanFromTable, E3.countAtLeast], 2: [E3.percentFromPie, E3.meanOfSubset], 3: [E3.promotionPercent, E3.meanAfterNew],
  }),
  fromForms('viii-numbers', 'Puteri, divizibilitate, numere scrise cu cifre', 'Algebră', {
    1: [E.digitDivisible, F.powersLastDigit], 2: [E.powerSumThree, E.powerSumFour, E2.periodicDecimals, E3.powerProductSquare], 3: [E.digitsDifferenceRoot, E.digitsSumRoot, E2.divisorSet, E3.gcdDifferenceSquares, E3.geometricSumDivisible],
  }),
  fromForms('viii-problems', 'Probleme (procente, părți din rest, sisteme)', 'Algebră', {
    1: [E.percentGroup, F.linearProblem], 2: [E.threeDays, E.averageProblem, E2.classSwap, E2.clothSystem, E3.meanArithGeom, E3.contestPoints], 3: [E.candies, E.journeyDifference, E2.tickets, E2.percentPossible, E3.candiesShortfall],
  }),
  fromForms('viii-function', 'Funcția liniară', 'Algebră', {
    1: [E.pointOnGraph, E.valuesSum, E3.pointWithRatio], 2: [E.axesTriangle, E.throughTwoPoints, E3.parameterOnGraph, E3.sumOfValuesSquare, E3.shiftEquation], 3: [E.circumRadius, E.distanceFromOrigin, E3.distancePointToLine],
  }),
  fromForms('viii-radicals', 'Radicali: raționalizare, conjugată, medii', 'Algebră', {
    1: [E.rationalizeSimple, E.squareOfSum, E3.conjugateProportion], 2: [E.telescoping, E.conjugateNatural, E3.geometricMeanConjugates], 3: [E.conjugateMeans, E.rationalEquality, E3.nestedRadicalMean],
  }),
]

/** A kind of grade VIII made only of forms, at least two at each level. */
function fromForms(id: string, label: string, topic: Kind['topic'], forms: Record<1 | 2 | 3, Form[]>): Generator {
  // a lesson of a book may have no exercise at a level: the page does not offer the kind there
  const at = (level: Level): Form[] => (level === 4 ? [] : forms[level])
  return {
    id, grade: 8, topic, label,
    forms: (level) => at(level).length,
    make(rng, level, form) {
      const list = at(level)
      const i = form ?? Math.floor(rng() * list.length)
      return list[((i % list.length) + list.length) % list.length](rng)
    },
  }
}

/**
 * A kind of the contest level only, as in the school competitions of each grade: at the other levels it has no forms,
 * so the page does not offer it there.
 */
function contest(id: string, grade: Grade, label: string, list: Form[], topic: Generator['topic'] = 'Algebră'): Generator {
  return {
    id, grade, topic, label,
    forms: (level) => (level === 4 ? list.length : 0),
    make(rng, _level, form) {
      const i = form ?? Math.floor(rng() * list.length)
      return list[((i % list.length) + list.length) % list.length](rng)
    },
  }
}

GENERATORS.push(
  contest('v-contest-numbers', 5, 'Sume, cifre, împărțirea cu rest', [C.arithmeticSum, C.bookPages, C.quotientIsRemainder, C2.factorialZeros, C2.digitsRemainder, C2.sequenceDouble]),
  contest('v-contest-reasoning', 5, 'Probleme de raționament', [C.legsDifference, C.agesThen, C.moneyBackwards]),
  contest('v-contest-olympiad', 5, 'Puteri, resturi, câturi', [C3.orderPowers, C3.factorialSumDigit, C3.sumRemainders, C3.quotientsSum, C3.largestRemainder]),
  contest('vi-contest-divisibility', 6, 'Divizibilitate, c.m.m.d.c., c.m.m.m.c.', [C.remainders, C.gcdProduct, C.countMultiples, C2.primesParity]),
  contest('vi-contest-fractions', 6, 'Fracții: sume, ireductibile, numere naturale', [C.telescopingFractions, C.irreducible, C.naturalFraction, C2.reducibleFraction, C2.squaresSumBound]),
  contest('vi-contest-olympiad', 6, 'Șiruri, proporții, probleme', [C3.proportionChain, C3.geometricCount, C3.periodicSequence, C3.horseshoes, C3.squareConsecutiveSum]),
  contest('vi-contest-triangle', 6, 'Triunghiul: demonstrații de concurs (Mate 2000+)', CONTEST_TRIANGLE, 'Geometrie'),
  contest('vii-contest-reals', 7, 'Radicali: sume, comparații, radicali dubli', [C.rootTelescoping, C.compareRoots, C.nestedRoot, C2.threeDigitRoot]),
  contest('vii-contest-algebra', 7, 'Ecuații în numere întregi, minime, divizibilitate', [C.integerEquation, C.minimumSquares, C.sumProduct, C2.minMaxQuadratic, C2.linearDivisibility, C2.absoluteTriples]),
  contest('vii-contest-olympiad', 7, 'Resturi, ecuații în întregi, triunghiul din relații', [C3.squaresModulo, C3.equilateralFromRelations, C3.squareTimesAbs, C3.noIntegerSolutions]),
  contest('viii-contest-algebra', 8, 'Pătrate, identități, inegalități, radicali', [C.squaresZero, C.cubesFromSumProduct, C.productOfFour, C2.radicalsRational, C2.productInequality, C2.squaresWithCoefficients, C3.reciprocalPowers, C4.absEquationFraction, C4.minimumXplusK, C4.maxProduct, C4.absMinimum, C4.cubesSumZero, C4.productFourPlusOne]),
  contest('viii-contest-function', 8, 'Funcția liniară', [C4.composeLinear, C4.functionalLinear, C4.twoLinesTriangle, C4.collinearPoints]),
  contest('viii-contest-numbers', 8, 'Ecuații în numere întregi, pătrate perfecte, numere prime', [C.differenceOfSquares, C.squareQuadratic, C.primeSquare, C4.integerPartRoot, C4.symmetricSystem]),
)

// grades V–VII after the syllabus (13 November 2026): kinds made only of forms, from grade5.ts, grade6.ts, grade7.ts
type GradeKinds = { id: string; label: string; topic: Kind['topic']; joins?: string; forms: Record<1 | 2 | 3, Form[]> }[]
// the second grade V workbook ("cu puișorul", pp. 6–116, photographed on 14 November 2026) adds its forms to the kinds
// of the same chapter (`joins`), so that the list of kinds does not show each chapter twice
// the exercises with drawings of all the grade V workbooks (15 November 2026) join the same way, or one of the kinds
// in DRAWN, made only of what joins them
const DRAWN: GradeKinds = [
  { id: 'v-number-line', label: 'Axa numerelor', topic: 'Algebră', forms: { 1: [], 2: [], 3: [] } },
  { id: 'v-fraction-figures', label: 'Fracții pe figuri: părți hașurate', topic: 'Algebră', forms: { 1: [], 2: [], 3: [] } },
  { id: 'v-count-figures', label: 'Numărarea figurilor: segmente, unghiuri, triunghiuri, pătrate', topic: 'Geometrie', forms: { 1: [], 2: [], 3: [] } },
]
// K6B1, K6B2, K6B3, K6B4: grade VI, Mate 2000+ Consolidare, chapters 1–4
// (29 November 2026), joined to vi-sets, vi-gcd-lcm and vi-ratios (K6B3/K6B4 also to vi-percent and vi-proportion, above);
// the new kinds (vi-divisibility, vi-data) are registered with the grade VI kinds below
const PUISOR = [...KPU1, ...KPU2, ...KPU3, ...KPU4, ...KFIG, ...KB5, ...KB5FIG, ...K6B1, ...K6B2.filter((k) => k.joins), ...K6B3, ...K6B4.filter((k) => k.joins === 'vi-ratios'), ...K6B6, ...K6B7, ...K6B8, ...K6B9.filter((k) => k.joins === 'vi-lines-circle'), ...K6B10.filter((k) => ['vi-sets', 'vi-gcd-lcm', 'vi-lines-circle'].includes(k.joins!)), ...K6B15, ...K6B18, ...K6B19, ...K6B20, ...K6B21, ...K6B22, ...K6B23, ...[...K6B25, ...K6B26].filter((k) => !['vi-percent', 'vi-proportion', 'vi-angles', 'vi-integers'].includes(k.joins!))]
export const JOINED = new Set(PUISOR.flatMap((k) => (k.joins ? [k.joins] : [])))
const joinedForms = (id: string, l: 1 | 2 | 3) => PUISOR.filter((k) => k.joins === id).flatMap((k) => k.forms[l])
const fromKinds = (grade: Grade, kinds: GradeKinds) => kinds.map((k) => {
  const at = (l: 1 | 2 | 3) => [...k.forms[l], ...joinedForms(k.id, l)]
  const forms = { 1: at(1), 2: at(2), 3: at(3) }
  return withForms(
    { id: k.id, grade, topic: k.topic, label: k.label, make: (rng, level) => forms[level as 1 | 2 | 3][0](rng) },
    { 1: forms[1].slice(1), 2: forms[2].slice(1), 3: forms[3].slice(1) },
  )
})
GENERATORS.push(...fromKinds(5, K5), ...fromKinds(6, [...K6, ...K6B2.filter((k) => !k.joins), ...K6B4.filter((k) => !k.joins), ...K6B11.filter((k) => !k.joins), ...K6B16.filter((k) => !k.joins), ...K6B17.filter((k) => !k.joins)]), ...fromKinds(7, [...K7, ...K7P1.filter((k) => !k.joins), ...K7P2.filter((k) => !k.joins), ...K7P3.filter((k) => !k.joins), ...K7P4.filter((k) => !k.joins), ...K7P5.filter((k) => !k.joins), ...K7P6.filter((k) => !k.joins), ...K7P7.filter((k) => !k.joins), ...K7P8.filter((k) => !k.joins), ...K7P9.filter((k) => !k.joins), ...K7P10.filter((k) => !k.joins), ...K7P11.filter((k) => !k.joins), ...K7P12.filter((k) => !k.joins), ...K7P13.filter((k) => !k.joins), ...K7P14.filter((k) => !k.joins), ...K7P15.filter((k) => !k.joins), ...K7P16.filter((k) => !k.joins), ...K7P17.filter((k) => !k.joins), ...K7P18.filter((k) => !k.joins), ...K7P19.filter((k) => !k.joins), ...K7P20.filter((k) => !k.joins), ...K7P21.filter((k) => !k.joins), ...K7P22.filter((k) => !k.joins), ...K7P23.filter((k) => !k.joins), ...K7P24.filter((k) => !k.joins), ...K7P25.filter((k) => !k.joins), ...K7P26.filter((k) => !k.joins), ...K7P27.filter((k) => !k.joins), ...K7P28.filter((k) => !k.joins), ...K7P29.filter((k) => !k.joins), ...K7P30.filter((k) => !k.joins), ...K7P31.filter((k) => !k.joins), ...K7P32.filter((k) => !k.joins), ...K7P33.filter((k) => !k.joins), ...K7P34.filter((k) => !k.joins), ...K7P35.filter((k) => !k.joins), ...K7P36.filter((k) => !k.joins)]))
// grade V after the Mate 2000+ Consolidare workbook, part I, photographed by the user (13 November 2026);
// levels by the stars of its sections (Supermate counted as hard)
GENERATORS.push(...fromKinds(5, KB1), ...fromKinds(5, KB2), ...fromKinds(5, KB3))
// the same workbook, pp. 184–206 (fraction tests, recap tests, school contests), photographed on 14 November 2026
GENERATORS.push(...fromKinds(5, KB4), ...CB4.map((k) => contest(k.id, 5, k.label, k.forms)))

// part II of the same workbook (pp. 9–148), photographed on 14 November 2026, read by three agents in turn. Two
// chapters fell to two of them (periodic decimals, pp. 45–46 and 55–56; points and lines, pp. 98–106): each becomes
// one kind, without the forms the second agent wrote again
const merged = (id: string, label: string, a: GradeKinds[number], b: GradeKinds[number], drop: Form[]) => {
  const at = (l: 1 | 2 | 3) => [...a.forms[l], ...b.forms[l].filter((f) => !drop.includes(f))]
  return { id, label, topic: a.topic, forms: { 1: at(1), 2: at(2), 3: at(3) } }
}
const byId = (kinds: GradeKinds, id: string) => kinds.find((k) => k.id === id)!
const periodic = merged('v-decimal-periodic', 'Fracții zecimale periodice', byId(KP2A, 'v-decimal-periodic'), byId(KP2B, 'v-periodic-decimals'), [perFracToPeriodic, perClassify, perNthDecimal])
const pointsLines = merged('v-points-lines', 'Punct, dreaptă, semidreaptă, segment', byId(KP2C, 'v-lines-through-points'), byId(KP2B, 'v-points-lines'), [geoLinesThroughPairs, geoCollinearLines, geoHowManyPoints])
const part2 = [...KP2A, ...KP2B, ...KP2C].filter((k) => !['v-decimal-periodic', 'v-periodic-decimals', 'v-lines-through-points', 'v-points-lines'].includes(k.id))
GENERATORS.push(
  ...fromKinds(5, [...part2, periodic, pointsLines]),
  ...[...CP2A, ...CP2B, ...CP2C].map((k) => contest(k.id, 5, k.label, k.forms)),
)
// pp. 152–220 of part II (units, perimeters, areas, volumes, recap and final tests), photographed on 14 November
// 2026, again three agents; the volume chapter (pp. 175–182) fell to two of them and becomes one kind
const volume = merged('v-volume-units', 'Unități de măsură pentru volum. Volumul cubului și al paralelipipedului', byId(KP2D, 'v-volume-units'), byId(KP2E, 'v-volume-tests'), [])
GENERATORS.push(
  ...fromKinds(5, [...[...KP2D, ...KP2E, ...KP2F].filter((k) => !['v-volume-units', 'v-volume-tests'].includes(k.id)), volume]),
  ...[...CP2D, ...CP2E, ...CP2F].map((k) => contest(k.id, 5, k.label, k.forms)),
)
GENERATORS.push(
  ...fromKinds(5, [...PUISOR.filter((k) => !k.joins), ...DRAWN.filter((k) => JOINED.has(k.id))]),
  ...[...CPU1, ...CPU2, ...CPU3, ...CPU4, ...CFIG].map((k) => contest(k.id, 5, k.label, k.forms)),
)

// grade VIII algebra after the workbook "cu puișorul" (pp. 9–55), photographed on 25 November 2026: new kinds, and forms
// added after those of the existing kinds (so that the forms on saved sheets keep their numbers)
/** Where each of these forms ended up: its kind, level and number (for the tests of the workbook, `tests8.ts`). */
export const FORM8 = new Map<Form, { gen: string; level: Level; form: number }>()
// geometry8e.ts (27 November 2026): what the tests of chapter 5 of the same workbook ask, joined to the geometry kinds;
// geometry8f.ts (28 November 2026): the same for chapter 6; geometry8g.ts (28 November 2026): lessons 5.1, 5.5–5.8
// grade8cm1.ts (22 December 2026): Clubul matematicienilor VIII, part I, joined after all the forms above
for (const k of [...K8A, ...K8B, ...K8C, ...K8E, ...K8F, ...K8G, ...KCM1, ...KCM2, ...KCM3, ...KCM4, ...KCM5, ...KCM6, ...KCM7, ...KCM8, ...KCM9, ...KCM10, ...KCM11,
  ...KCM14, ...KCM15, ...KCM16, ...KCM17, ...KCM18, ...KCM19, ...KCM20, ...KCM21, ...KCM22, ...KCM23, ...KCM24, ...KCM25, ...KCM26, ...KCM27,
  // part II (24 December 2026)
  ...KCM28, ...KCM29, ...KCM30, ...KCM31, ...KCM32, ...KCM33, ...KCM34, ...KCM35, ...KCM36, ...KCM37, ...KCM38, ...KCM39, ...KCM40, ...KCM41]) {
  const i = k.joins ? GENERATORS.findIndex((g) => g.id === k.joins) : -1
  const g = i < 0 ? null : GENERATORS[i]
  for (const l of [1, 2, 3] as const) k.forms[l].forEach((f, n) => FORM8.set(f, { gen: g?.id ?? k.id, level: l, form: (g?.forms(l) ?? 0) + n }))
  if (!g) {
    GENERATORS.push(fromForms(k.id, k.label, k.topic, k.forms))
    continue
  }
  const more = (l: Level): Form[] => (l === 4 ? [] : k.forms[l])
  GENERATORS[i] = {
    ...g,
    forms: (l) => g.forms(l) + more(l).length,
    make(rng, l, form) {
      const own = g.forms(l), n = own + more(l).length
      const f = (((form ?? Math.floor(rng() * n)) % n) + n) % n
      return f < own ? g.make(rng, l, f) : more(l)[f - own](rng)
    },
  }
}

// Clubul matematicienilor VIII, the lessons "Probleme pentru performanță școlară și olimpiade"
GENERATORS.push(...[...CCM12, ...CCM13, ...CCM42].map((k) => contest(k.id, 8, k.label, k.forms, k.topic)))

// ---------- high school, for the baccalaureate (from 12 November 2026) ----------

/** A high-school kind made only of forms, at least two at each level, for the given profiles. */
function bac(id: string, grade: Grade, profiles: Profile[], topic: Kind['topic'], label: string, forms: Record<1 | 2 | 3, Form[]>): Generator {
  return withForms(
    { id, grade, topic, label, profiles, make: (rng, level) => forms[level as 1 | 2 | 3][0](rng) },
    { 1: forms[1].slice(1), 2: forms[2].slice(1), 3: forms[3].slice(1) },
  )
}

// subject I of the M1 exam: six short exercises, from the syllabus of grades IX and X
GENERATORS.push(
  bac('ix-progressions', 9, ['M1'], 'Algebră', 'Progresii aritmetice și geometrice', B1.progressions),
  bac('ix-quadratic', 9, ['M1'], 'Algebră', 'Funcția de gradul al II-lea', B1.quadratic),
  bac('ix-trig', 9, ['M1'], 'Geometrie', 'Trigonometrie și aplicații în geometrie', B1.trig),
  bac('x-numbers', 10, ['M1'], 'Algebră', 'Puteri, radicali, logaritmi, numere complexe', B1.numbers),
  bac('x-equations', 10, ['M1'], 'Algebră', 'Ecuații exponențiale, logaritmice, iraționale', B1.equations),
  bac('x-combinatorics', 10, ['M1'], 'Algebră', 'Combinatorică și probabilități', B1.combinatorics),
  bac('x-analytic', 10, ['M1'], 'Geometrie', 'Vectori și geometrie analitică', B1.analytic),
)

// subject II of the M1 exam: matrices and systems (grade XI), laws of composition and polynomials (grade XII)
GENERATORS.push(
  bac('xi-matrices', 11, ['M1'], 'Algebră', 'Matrice, determinanți, sisteme de ecuații liniare', B2.matrices),
  bac('xii-laws', 12, ['M1'], 'Algebră', 'Legi de compoziție', B2.laws),
  bac('xii-polynomials', 12, ['M1'], 'Algebră', 'Polinoame', B2.polynomials),
)

// One kind per lesson in grade VII (9 December 2026, asked for by the user): the forms of the old kinds, written before
// the workbook, go to the end of the lesson kind they belong to, at the level their difficulty matches there. The old
// kinds stay registered but hidden, so saved sheets and the E.N. model slots still make the same exercises.
// [old kind, old level, old form, new level]
type Moved = [string, Level, number, Level]
const ABSORB: Record<string, Moved[]> = {
  'vii-square-roots': [['vii-real-numbers', 1, 1, 1], ['vii-real-numbers', 1, 2, 1]],
  'vii-abs-order': [['vii-real-numbers', 1, 0, 1], ['vii-real-numbers', 2, 0, 2], ['vii-real-numbers', 2, 1, 2], ['vii-real-numbers', 3, 0, 3]],
  'vii-factor-root': [['vii-radicals', 3, 1, 2]],
  'vii-real-add-sub': [['vii-radicals', 1, 0, 1], ['vii-radicals', 2, 0, 1], ['vii-radicals', 2, 1, 2]],
  'vii-real-mul-div': [['vii-radicals', 1, 1, 1], ['vii-radicals', 3, 0, 2]],
  'vii-rationalize': [['vii-radicals', 2, 2, 1]],
  'vii-weighted-mean': [['vii-real-numbers', 2, 2, 1], ['vii-real-numbers', 3, 2, 2]],
  'vii-geometric-mean': [['vii-real-numbers', 1, 3, 1], ['vii-real-numbers', 3, 1, 3]],
  'vii-square-equation': [['vii-equations', 1, 0, 1], ['vii-equations', 2, 0, 2], ['vii-equations', 2, 1, 2]],
  'vii-linear-eq': [['vii-linear', 1, 0, 1], ['vii-linear', 2, 0, 1], ['vii-linear', 2, 1, 2], ['vii-linear', 3, 1, 2], ['vii-linear', 3, 0, 3], ['vii-equations', 2, 2, 2], ['vii-equations', 3, 2, 3]],
  'vii-linear-system': [['vii-equations', 1, 2, 1], ['vii-equations', 2, 3, 2]],
  'vii-eq-problems': [['vii-linear', 1, 1, 1], ['vii-equations', 1, 1, 1], ['vii-equations', 3, 0, 2], ['vii-equations', 3, 1, 2], ['vii-equations', 3, 3, 2]],
  'vii-parallelogram': [['vii-quadrilaterals', 1, 0, 1], ['vii-quadrilaterals', 2, 0, 1], ['vii-quadrilaterals', 3, 2, 3]],
  'vii-midline-centroid': [['vii-thales', 1, 1, 1]],
  'vii-rectangle': [['vii-quadrilaterals', 1, 2, 1]],
  'vii-rhombus': [['vii-quadrilaterals', 2, 1, 1], ['vii-quadrilaterals', 2, 3, 3]],
  'vii-trapezoid': [['vii-quadrilaterals', 3, 0, 2]],
  'vii-trapezoid-midline': [['vii-quadrilaterals', 1, 1, 1], ['vii-quadrilaterals', 2, 2, 1], ['vii-quadrilaterals', 3, 1, 1]],
  'vii-quad-areas': [['vii-areas', 1, 0, 1], ['vii-areas', 1, 1, 1], ['vii-areas', 2, 0, 1], ['vii-areas', 2, 1, 2], ['vii-areas', 2, 2, 2], ['vii-areas', 3, 0, 3], ['vii-areas', 3, 1, 3]],
  'vii-inscribed-angle': [['vii-circle', 1, 0, 1], ['vii-circle', 1, 2, 1], ['vii-circle', 2, 1, 2], ['vii-circle', 3, 1, 3], ['vii-circle', 3, 3, 3]],
  'vii-tangents': [['vii-circle', 2, 0, 2], ['vii-circle', 3, 2, 2]],
  'vii-circle-length-area': [['vii-circle', 1, 1, 1], ['vii-circle', 2, 2, 2]],
  'vii-polygon-elements': [['vii-circle', 2, 3, 1], ['vii-circle', 3, 0, 2]],
  'vii-thales-book': [['vii-thales', 1, 0, 1], ['vii-thales', 2, 1, 2]],
  'vii-similar-triangles': [['vii-thales', 2, 0, 1], ['vii-thales', 3, 0, 2], ['vii-thales', 3, 1, 2]],
  'vii-height-leg': [['vii-metric', 1, 0, 1], ['vii-metric', 1, 1, 1], ['vii-metric', 2, 0, 2], ['vii-metric', 2, 1, 2], ['vii-metric', 2, 2, 2], ['vii-metric', 3, 0, 2], ['vii-metric', 3, 1, 3], ['vii-metric', 3, 2, 2], ['vii-pythagoras', 3, 0, 2]],
  'vii-pythagoras-book': [['vii-pythagoras', 1, 0, 1], ['vii-pythagoras', 1, 1, 1], ['vii-pythagoras', 2, 0, 1], ['vii-pythagoras', 2, 1, 2], ['vii-pythagoras', 2, 2, 2], ['vii-pythagoras', 3, 1, 2]],
  'vii-trig-book': [['vii-trig', 1, 0, 1], ['vii-trig', 2, 1, 1], ['vii-trig', 3, 1, 2]],
  'vii-right-triangle-solve': [['vii-trig', 1, 1, 1], ['vii-trig', 2, 0, 1], ['vii-trig', 3, 0, 2], ['vii-metric', 1, 2, 1]],
}
/** The old kinds whose forms all moved: hidden from the page, the chapters and "Încă unul la fel". */
export const ABSORBED = new Set(Object.values(ABSORB).flatMap((l) => l.map((m) => m[0])))
for (const [target, moved] of Object.entries(ABSORB)) {
  const i = GENERATORS.findIndex((g) => g.id === target)
  const t = GENERATORS[i]
  const extra = (l: Level): Form[] => moved.filter((m) => m[3] === l).map(([id, ol, of]) => {
    const g = GENERATORS.find((x) => x.id === id)!
    return (rng) => g.make(rng, ol, of)
  })
  GENERATORS[i] = {
    ...t,
    forms: (l) => t.forms(l) + extra(l).length,
    make(rng, l, form) {
      const n = t.forms(l)
      const more = extra(l)
      const total = n + more.length
      const j = (((form ?? Math.floor(rng() * total)) % total) + total) % total
      return j < n ? t.make(rng, l, j) : more[j - n](rng)
    },
  }
}
for (const g of GENERATORS) if (ABSORBED.has(g.id)) g.hidden = true

// grade VII, Mate 2000+ Consolidare (18 December 2026): its forms go after everything the lesson kinds already make
// (their own forms and the absorbed ones), so the forms on saved sheets keep their numbers
for (const k of [...K7MA, ...K7MB, ...K7MC, ...K7MD, ...K7ME, ...K7MF, ...K7MG, ...K7MH, ...K7MI, ...K7MJ, ...K7MK, ...K7ML, ...K7MM, ...K7MN, ...K7MO, ...K7MP, ...K7MQ, ...K7MR, ...K7MS, ...K7MT, ...K7MU, ...K7MV, ...K7MW, ...K7MX, ...K7MY, ...K7MZ, ...K7MAA, ...K7MAB, ...K7MAC, ...K7MAD, ...K7MAE, ...K7MAF]) {
  const i = GENERATORS.findIndex((g) => g.id === k.joins)
  const g = GENERATORS[i]
  const more = (l: Level): Form[] => (l === 4 ? [] : k.forms[l])
  GENERATORS[i] = {
    ...g,
    forms: (l) => g.forms(l) + more(l).length,
    make(rng, l, form) {
      const own = g.forms(l), n = own + more(l).length
      const f = (((form ?? Math.floor(rng() * n)) % n) + n) % n
      return f < own ? g.make(rng, l, f) : more(l)[f - own](rng)
    },
  }
}

// every statement with its sub-points a), b), c)… one under the other (2 December 2026, `parts.ts`)
GENERATORS.forEach((g, i) => {
  GENERATORS[i] = { ...g, make: (rng, level, form) => { const m = g.make(rng, level, form); return { ...m, text: splitParts(m.text) } } }
})

export const LEVELS: Record<Level, string> = { 1: 'ușor', 2: 'mediu', 3: 'greu', 4: 'concurs' }
