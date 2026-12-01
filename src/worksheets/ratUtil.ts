// Rational numbers for the grade VI forms of part II of Mate 2000+ (grade6book16.ts and the following ones): exact
// fractions as [numerator, denominator], written as the book does (−3/4 with the minus in front, decimals with a
// comma, periodic decimals with the period in parentheses).
import { gcd } from './tex'

export type Q = [number, number]
export const q = (n: number, d = 1): Q => {
  if (d < 0) { n = -n; d = -d }
  const g = gcd(Math.abs(n), d) || 1
  return [n / g, d / g]
}
export const qAdd = (a: Q, b: Q) => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1])
export const qSub = (a: Q, b: Q) => q(a[0] * b[1] - b[0] * a[1], a[1] * b[1])
export const qMul = (a: Q, b: Q) => q(a[0] * b[0], a[1] * b[1])
export const qDiv = (a: Q, b: Q) => q(a[0] * b[1], a[1] * b[0])
/** a negative exponent is the power of the inverse */
export const qPow = (a: Q, e: number): Q => (e < 0 ? qPow(q(a[1], a[0]), -e) : q(a[0] ** e, a[1] ** e))
export const qVal = (a: Q) => a[0] / a[1]
export const qEq = (a: Q, b: Q) => a[0] === b[0] && a[1] === b[1]
export const qCmp = (a: Q, b: Q) => a[0] * b[1] - b[0] * a[1]

/** −\frac{3}{4}, 5, 0 */
export function qTex(a: Q): string {
  const [n, d] = q(a[0], a[1])
  if (d === 1) return String(n)
  return `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}`
}
/** in parentheses when negative, for after an operator */
export const qPar = (a: Q) => (a[0] < 0 ? `\\left(${qTex(a)}\\right)` : qTex(a))

/** The decimal writing: 2{,}125, 3{,}(6), 1{,}1(6), −0{,}(27). */
export function qDec(a: Q): string {
  let [n, d] = q(a[0], a[1])
  const neg = n < 0
  n = Math.abs(n)
  const int = Math.floor(n / d)
  let r = n % d
  if (r === 0) return `${neg ? '-' : ''}${int}`
  const digits: number[] = []
  const seen = new Map<number, number>()
  while (r !== 0 && !seen.has(r)) {
    seen.set(r, digits.length)
    r *= 10
    digits.push(Math.floor(r / d))
    r %= d
  }
  const s = r === 0 ? digits.join('') : `${digits.slice(0, seen.get(r)).join('')}(${digits.slice(seen.get(r)).join('')})`
  return `${neg ? '-' : ''}${int}{,}${s}`
}
/** A percent with its relation sign: "= 40{,}(6)" when the decimal is short, else "\approx 12{,}82". */
export function pctTex(a: Q): string {
  const exact = qDec(a)
  if (exact.length <= 9) return `= ${exact}`
  return `\\approx ${String(Math.round(qVal(a) * 100) / 100).replace('.', '{,}')}`
}
/** finite, simple periodic or mixed periodic, from the prime factors of the reduced denominator */
export function qKind(a: Q): 'finita' | 'periodica simpla' | 'periodica mixta' {
  let d = q(a[0], a[1])[1]
  let twoFive = false
  while (d % 2 === 0) { d /= 2; twoFive = true }
  while (d % 5 === 0) { d /= 5; twoFive = true }
  if (d === 1) return 'finita'
  return twoFive ? 'periodica mixta' : 'periodica simpla'
}
/** [x], the integer part */
export const qFloor = (a: Q) => Math.floor(a[0] / a[1])
