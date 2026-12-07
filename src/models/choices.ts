// The four answers of a generated exercise in subjects I and II (asked for by the user on 7 December 2026: "pune și
// variantele"). The right one is read from the end of the worked solution, only when the solution ends with one number
// (whole, decimal, fraction, k√m, k√m/d, with a unit or degrees) and the statement asks one thing; otherwise the exercise
// stays written. The three wrong ones are the slips a student makes: one more or less, double, the root forgotten, the
// fraction upside down; the place of the right one is drawn first, so that it is not always b) or c). The answers are in
// increasing order, as in many tests.
import { q, qTex, type Q } from '../worksheets/ratUtil'
import { gcd, type Rng } from '../worksheets/tex'

type Val =
  | { k: 'num'; v: number; places: number }
  | { k: 'frac'; f: Q }
  | { k: 'root'; c: number; m: number; d: number }

const UNIT = String.raw`(?:\s*\^\\circ|\\text\{\s?(?:cm|m|km|dm|mm|kg|g|lei|l|ml|ore|minute|ani)\}(?:\^\{?[23]\}?)?|\s?\\%)?`
const NUM = String.raw`-?\d+(?:\{,\}\d+)?`
const FRAC = String.raw`-?\\frac\{\d+\}\{\d+\}`
const ROOT = String.raw`-?\d*\\sqrt\{\d+\}`
const FRACROOT = String.raw`-?\\frac\{\d*\\sqrt\{\d+\}\}\{\d+\}`
const END = new RegExp(String.raw`^(${FRACROOT}|${FRAC}|${ROOT}|${NUM})(${UNIT})$`)

/** the value at the end of the solution, with its unit, or nothing */
export function answerOf(text: string, solution: string): { val: Val; unit: string } | null {
  // one question: no sub-parts, no "and" in the last sentence
  // (the question is the last clause of the last sentence; \b does not work next to "ș")
  if (/(^|\n)\s*[a-h]\)/.test(text)) return null
  const ask = (text.trim().split(/(?<=[.?])\s+/).pop() ?? '').replace(/\$[^$]*\$/g, 'X').split(/,\s/).pop()!
  // "și", or a plural that asks for several numbers: "lungimile catetelor", "măsurile unghiurilor"
  if (/(^|\s)și(\s|$)/.test(ask) || /(^|\s)\S{2,}(ile|ele)(\s|$)/.test(ask)) return null
  const sol = solution.trim()
  if (!sol.endsWith('$')) return null
  const maths = [...sol.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g)]
  const last = maths.pop()
  if (!last || last.index! + last[0].length !== sol.length) return null
  // an equation ends with its set of solutions: x = −7, S = {−7}
  const f = (last[1] ?? last[2]).trim().replace(/,\s*\\quad\s*S\s*=\s*\\\{[^}]*\\\}$/, '')
  if (/\\quad|;|\\Rightarrow\s*$|\\in|\\cup|\\{|\\\{/.test(f) || /,\s/.test(f.replace(/\{,\}/g, ''))) return null
  const tail = f.split('=').pop()!.trim()
  const m = tail.match(END)
  if (!m) return null
  const val = parse(m[1])
  return val ? { val, unit: m[2] } : null
}

function parse(t: string): Val | null {
  const neg = t.startsWith('-') ? -1 : 1
  const b = t.replace(/^-/, '')
  let m = b.match(/^\\frac\{(\d*)\\sqrt\{(\d+)\}\}\{(\d+)\}$/)
  if (m) return { k: 'root', c: neg * (m[1] ? Number(m[1]) : 1), m: Number(m[2]), d: Number(m[3]) }
  m = b.match(/^\\frac\{(\d+)\}\{(\d+)\}$/)
  if (m) return { k: 'frac', f: q(neg * Number(m[1]), Number(m[2])) }
  m = b.match(/^(\d*)\\sqrt\{(\d+)\}$/)
  if (m) return { k: 'root', c: neg * (m[1] ? Number(m[1]) : 1), m: Number(m[2]), d: 1 }
  m = b.match(/^(\d+)(?:\{,\}(\d+))?$/)
  if (m) return { k: 'num', v: neg * Number(`${m[1]}.${m[2] ?? '0'}`), places: m[2]?.length ?? 0 }
  return null
}

// as many decimals as the solution writes (a title of 0,700 stays so, next to 0,701)
const numTex = (v: number, places: number) => {
  const s = v.toFixed(Math.min(places, 4))
  return (/^-0(\.0*)?$/.test(s) ? s.slice(1) : s).replace('.', '{,}')
}
function rootTex(c: number, m: number, d: number): string {
  const g = gcd(Math.abs(c), d)
  const [cc, dd] = [c / g, d / g]
  const r = `${Math.abs(cc) === 1 ? '' : Math.abs(cc)}\\sqrt{${m}}`
  return `${cc < 0 ? '-' : ''}${dd === 1 ? r : `\\frac{${r}}{${dd}}`}`
}
const value = (v: Val) => (v.k === 'num' ? v.v : v.k === 'frac' ? v.f[0] / v.f[1] : (v.c * Math.sqrt(v.m)) / v.d)
const show = (v: Val) => (v.k === 'num' ? numTex(v.v, v.places) : v.k === 'frac' ? qTex(v.f) : rootTex(v.c, v.m, v.d))

/** the slips, most likely first */
function slips(v: Val): Val[] {
  if (v.k === 'num') {
    const s = 10 ** -v.places, x = v.v, n = (y: number, p = v.places): Val => ({ k: 'num', v: y, places: p })
    // the comma moved only where there is one (not 1050° next to 105°, nor 600 cm next to 60 cm)
    const comma = v.places > 0 ? [n(x / 10, v.places + 1), n(x * 10)] : []
    const out = [n(x + s), n(x - s), n(2 * x), n(x + 2 * s), n(x - 2 * s), n(x - 3 * s), ...comma, n(-x), n(x + 10 * s), n(x - 10 * s)]
    if (Number.isInteger(x) && x % 2 === 0) out.splice(2, 0, n(x / 2))
    return x >= 0 ? out.filter((y) => (y as { v: number }).v >= 0) : out
  }
  if (v.k === 'frac') {
    const [a, b] = v.f
    const out: Val[] = [{ k: 'frac', f: q(b, a) }, { k: 'frac', f: q(a + Math.sign(a), b) }, { k: 'frac', f: q(a, b + 1) }, { k: 'frac', f: q(2 * a, b) }, { k: 'frac', f: q(a, 2 * b) }]
    if (Math.abs(a) > 1) out.push({ k: 'frac', f: q(a - Math.sign(a), b) })
    return out
  }
  const { c, m, d } = v, sg = Math.sign(c)
  // the root forgotten: c·m, or c²·m, over d
  const over = (n: number): Val => ({ k: 'frac', f: q(n, d) })
  const out: Val[] = [{ k: 'root', c: c + sg, m, d }, over(c * m), { k: 'root', c: 2 * c, m, d }]
  if (Math.abs(c) > 1) out.push({ k: 'root', c: c - sg, m, d })
  out.push(over(sg * c * c * m), { k: 'root', c, m: m + 1, d })
  if (d > 1) out.push({ k: 'root', c, m, d: 1 })
  return out
}

/** the four answers in increasing order and the place of the right one, or nothing */
export function choicesFor(text: string, solution: string, rng: Rng): { choices: string[]; ans: number } | null {
  const a = answerOf(text, solution)
  if (!a) return null
  const right = show(a.val), v = value(a.val)
  const seen = new Set([right])
  // a digit stays a digit (the last digit of a power)
  const digit = /\bcifr/.test(text) && a.val.k === 'num' && Number.isInteger(v)
  // an angle stays between 0° and 180°
  const angle = a.unit.includes('circ')
  const cands = digit ? [1, -1, 2, -2, 3, -3, 4].map((d): Val => ({ k: 'num', v: v + d, places: 0 })) : slips(a.val)
  const all = cands.filter((s) => {
    const t = show(s)
    if (seen.has(t) || !Number.isFinite(value(s)) || Math.abs(value(s) - v) < 1e-9 || (digit && (value(s) < 0 || value(s) > 9)) || (angle && (value(s) <= 0 || value(s) >= 180))) return false
    seen.add(t)
    return true
  })
  // the place of the right one at random, then as many smaller and larger slips (the likeliest first): always x − 1
  // and x + 1 would leave the right one in the middle
  const lower = all.filter((s) => value(s) < v).slice(0, 4), upper = all.filter((s) => value(s) > v).slice(0, 4)
  const lo = Math.max(0, 3 - upper.length), hi = Math.min(3, lower.length)
  if (lo > hi) return null
  const p = lo + Math.floor(rng() * (hi - lo + 1))
  const take = (xs: Val[], n: number) => { const pool = [...xs], out: Val[] = []; while (out.length < n) out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]); return out }
  const wrong = [...take(lower, p), ...take(upper, 3 - p)]
  const four = [a.val, ...wrong].sort((x, y) => value(x) - value(y))
  return { choices: four.map((v) => `$${show(v)}${a.unit}$`), ans: four.indexOf(a.val) }
}
