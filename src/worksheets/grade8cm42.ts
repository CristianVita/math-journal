// Contest problems for grade VIII, after "Clubul matematicienilor", part II: the "seven star" problems of lessons I.1 and I.2
// (pp. 20-21, 34-35), lesson I.5 (pp. 67-71) and lesson II.11 (pp. 127-128). None of them has a figure in the book.
// Proofs are turned into versions with concrete numbers. Every check recomputes the answer by substitution, search or coordinates.
import { asc, fr, lines, R, setOf, sgn, show, X, Z, N, fac, type Form } from './alg8'
import type { Made } from './generators'
import { frac, gcd, int, nonZero, paren, pick, poly, reduce, rightTriangle, root, rootParts, shuffle, surd } from './tex'

const close = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))
const made = (text: string, solution: string, verify: () => boolean): Made => ({ text, solution, verify, noFig: true })
const span = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i)
/** (p/q)·v as a term, with p/q written before the letter: 3x, -x, \frac{3x}{4}. */
const term = (p: number, q: number, v: string) => {
  const [n, d] = reduce(p, q)
  if (n === 0) return '0'
  const top = (Math.abs(n) === 1 ? '' : String(Math.abs(n))) + v
  return (n < 0 ? '-' : '') + (d === 1 ? top : fr(top, d))
}
/** (p x + s)/q, simplified. */
const linOver = (p: number, s: number, q: number) => {
  const g = gcd(gcd(p, s), q) || 1
  const k = q < 0 ? -g : g
  const [a, b, c] = [p / k, s / k, q / k]
  if (c === 1) return X([a, b])
  if (a === 0) return frac(b, c)
  return fr(X([a, b]), c)
}

// =====================================================================================================
// Equations and algebra
// =====================================================================================================

const valueFromEquation: Form = (rng) => {
  const r = nonZero(rng, -3, 4)
  const m = pick(rng, [2, 3])
  let p = 0
  do p = nonZero(rng, -7, 7)
  while (gcd(p, m) !== 1)
  const u = int(rng, 2, 4)
  const v = int(rng, 2, 9)
  const w = nonZero(rng, -5, 5)
  const eq = poly([[m, 'a^2'], [-(m * r + p), 'a'], [p * r, '']])
  const E = `${u}a^2 - ${fr(v, 'a')}${sgn(w)}`
  const val = (n: number, d: number) => frac(u * n ** 3 - v * d ** 3 + w * d * d * n, d * d * n)
  const roots = [[r, 1], [p, m]].sort((a, b) => a[0] / a[1] - b[0] / b[1])
  return made(
    `Calculați valorile posibile ale expresiei $E(a) = ${E}$, știind că $${eq} = 0$.`,
    lines(
      `Rezolvăm ecuația $${eq} = 0$: $\\Delta = ${(m * r + p) ** 2 - 4 * m * p * r} = ${Math.abs(m * r - p)}^2$, deci $a \\in ${setOf(roots.map(([n, d]) => frac(n, d)))}$, ambele nenule.`,
      ...roots.map(([n, d]) => `Pentru $a = ${frac(n, d)}$ obținem $E(a) = ${val(n, d)}$.`),
    ),
    () => {
      const b = -(m * r + p)
      const s = Math.sqrt(b * b - 4 * m * p * r)
      const found = [(-b - s) / (2 * m), (-b + s) / (2 * m)].map((a) => u * a * a - v / a + w)
      const told = roots.map(([n, d]) => u * (n / d) ** 2 - v / (n / d) + w)
      return found.every((x) => told.some((y) => close(x, y)))
    },
  )
}

const modulusEquation: Form = (rng) => {
  const t1 = int(rng, 1, 7)
  const m = int(rng, 1, 7)
  let p = 0
  do p = nonZero(rng, -30, 30)
  while (gcd(p, m) !== 1 || p === t1 * m || Math.abs(p) > 6 * m)
  const eq = poly([[m, 'x^2'], [-(m * t1 + p), '|x|'], [p * t1, '']])
  const good = [[t1, 1], ...(p > 0 ? [[p, m]] : [])]
  const sols = good.flatMap(([n, d]) => [[n, d], [-n, d]]).sort((a, b) => a[0] / a[1] - b[0] / b[1])
  return made(
    `Rezolvați în $${R}$ ecuația $${eq} = 0$.`,
    lines(
      `Cum $x^2 = |x|^2$, notăm $|x| = t \\ge 0$ și obținem $${poly([[m, 't^2'], [-(m * t1 + p), 't'], [p * t1, '']])} = 0$, cu soluțiile $t_1 = ${t1}$ și $t_2 = ${frac(p, m)}$.`,
      p > 0 ? `Ambele sunt pozitive, deci $|x| = ${t1}$ sau $|x| = ${frac(p, m)}$.` : `Soluția $t_2 < 0$ nu convine, deci $|x| = ${t1}$.`,
      show(`S = ${setOf(sols.map(([n, d]) => frac(n, d)))}`),
    ),
    () => {
      const f = (x: number) => m * x * x - (m * t1 + p) * Math.abs(x) + p * t1
      const found = new Set<number>()
      for (let d = 1; d <= 7; d++) for (let n = -60; n <= 60; n++) if (Math.abs(f(n / d)) < 1e-9) found.add(Math.round((n / d) * 1e6))
      return found.size === sols.length && sols.every(([n, d]) => found.has(Math.round((n / d) * 1e6)))
    },
  )
}

const quadraticSubstitution: Form = (rng) => {
  for (;;) {
    const p = nonZero(rng, -4, 4)
    const m = int(rng, -5, 5)
    const t1 = m * (m + p)
    const n = int(rng, -5, 5)
    const real = rng() < 0.6
    const t2 = real ? n * (n + p) : -int(rng, Math.floor((p * p) / 4) + 1, 14)
    const q = -(t1 + t2)
    const r = t1 * t2
    if (t1 === t2 || q === 0 || r === 0 || Math.abs(r) > 400) continue
    const inner = X([1, p, 0])
    const eq = `(${inner})(${X([1, p, q])})${sgn(r)} = 0`
    const sols = asc([m, -p - m, ...(real ? [n, -p - n] : [])])
    const back = (t: number) => `$${X([1, p, -t])} = 0$`
    return made(
      `Rezolvați în $${R}$ ecuația $${eq}$.`,
      lines(
        `Notăm $${inner} = t$ și obținem $t(t${sgn(q)})${sgn(r)} = 0$, adică $${X([1, q, r], 't')} = 0$, cu soluțiile $t = ${t1}$ și $t = ${t2}$.`,
        `Pentru $t = ${t1}$: ${back(t1)}, deci $x \\in ${setOf(asc([m, -p - m]))}$.`,
        real ? `Pentru $t = ${t2}$: ${back(t2)}, deci $x \\in ${setOf(asc([n, -p - n]))}$.` : `Pentru $t = ${t2}$: ${back(t2)} are $\\Delta = ${p * p + 4 * t2} < 0$, deci nu are soluții.`,
        show(`S = ${setOf(sols)}`),
      ),
      () => {
        const found = span(-30, 30).filter((x) => (x * x + p * x) * (x * x + p * x + q) + r === 0)
        const noOther = real || p * p + 4 * t2 < 0
        return noOther && found.join() === sols.join()
      },
    )
  }
}

const fourFactors: Form = (rng) => {
  for (;;) {
    const a = int(rng, -5, 3)
    const u = int(rng, 1, 3)
    const v = int(rng, u + 1, 6)
    const [b, c, d] = [a + u, a + v, a + u + v]
    const s = a + d
    const x0 = int(rng, -8, 8)
    const value = (x: number) => (x + a) * (x + b) * (x + c) * (x + d)
    const K = value(x0)
    const y0 = x0 * x0 + s * x0
    const y1 = -(a * d + b * c) - y0
    const D = s * s + 4 * y1
    if (K === 0 || Math.abs(K) > 2000 || y0 === y1 || D === 0 || 2 * x0 === -s || Math.abs(D) > 300) continue
    const eq = `${[a, b, c, d].map(fac).sort((i, j) => Number(j === 'x') - Number(i === 'x')).join('')}${sgn(-K)} = 0`
    const [k, m] = D > 0 ? rootParts(D) : [0, 0]
    const irrational = D > 0 && m !== 1
    const pair = [x0, -s - x0].sort((i, j) => i - j)
    const others: { v: number; t: string }[] = D < 0 ? [] : [-1, 1].map((e) => {
      const v = (-s + e * Math.sqrt(D)) / 2
      if (!irrational) return { v, t: frac(-s + e * k, 2) }
      if (s % 2 === 0 && k % 2 === 0) return { v, t: `${s === 0 ? '' : -s / 2}${e < 0 ? '-' : s === 0 ? '' : '+'}${surd(k / 2, 1, m)}` }
      return { v, t: fr(`${s === 0 ? '' : -s}${e < 0 ? '-' : s === 0 ? '' : '+'}${surd(k, 1, m)}`, 2) }
    })
    const all = [...pair.map((v) => ({ v, t: String(v) })), ...others].sort((i, j) => i.v - j.v)
    const inner = X([1, s, 0])
    return made(
      `Rezolvați în $${R}$ ecuația $${eq}$.`,
      lines(
        `Grupăm factorii doi câte doi: $(x${sgn(a)})(x${sgn(d)}) = ${X([1, s, a * d])}$ și $(x${sgn(b)})(x${sgn(c)}) = ${X([1, s, b * c])}$.`,
        `Notăm $${inner} = t$ și obținem $(t${sgn(a * d)})(t${sgn(b * c)})${sgn(-K)} = 0$, cu soluțiile $t = ${y0}$ și $t = ${y1}$.`,
        `Din $${X([1, s, -y0])} = 0$ rezultă $x \\in ${setOf(pair)}$.`,
        D < 0 ? `Ecuația $${X([1, s, -y1])} = 0$ are $\\Delta = ${D} < 0$, deci nu are soluții.` : `Din $${X([1, s, -y1])} = 0$, cu $\\Delta = ${D}$, rezultă $x \\in ${setOf(others.map((o) => o.t))}$.`,
        show(`S = ${setOf(all.map((o) => o.t))}`),
      ),
      () => {
        const f = (x: number) => value(x) - K
        if (!all.every((o) => Math.abs(f(o.v)) < 1e-6 * (1 + Math.abs(K)))) return false
        let changes = 0
        let last = Math.sign(f(-30.00037))
        for (let i = 1; i <= 120000; i++) {
          const now = Math.sign(f(-30.00037 + i * 0.0005))
          if (now !== 0 && now !== last) {
            changes++
            last = now
          }
        }
        return changes === all.length
      },
    )
  }
}

const telescopingRoots: Form = (rng) => {
  const n = int(rng, 12, 2030)
  const short = rng() < 0.5
  const top = short ? 1 : n
  const term2 = (k: number) => `\\sqrt{1+${fr(1, `${k}^2`)}+${fr(1, `${k + 1}^2`)}}`
  const x = short ? [n * (n + 1) + n - 1, n + 1] : [n, 1]
  return made(
    lines(`Rezolvați în $${R}$ ecuația:`, show(`${fr(3, 2)}+${term2(2)}+${term2(3)}+\\ldots+${term2(n)} = x+${fr(top, n + 1)}.`)),
    lines(
      `Pentru orice $k \\in ${N}^*$ avem $1+${fr(1, 'k^2')}+${fr(1, '(k+1)^2')} = \\left(1+${fr(1, 'k')}-${fr(1, 'k+1')}\\right)^2$.`,
      `Primul termen, $${fr(3, 2)}$, este cel pentru $k = 1$. Membrul stâng devine $\\left(1+1-${fr(1, 2)}\\right)+\\left(1+${fr(1, 2)}-${fr(1, 3)}\\right)+\\ldots+\\left(1+${fr(1, n)}-${fr(1, n + 1)}\\right) = ${n + 1}-${fr(1, n + 1)}$.`,
      `Deci $x = ${n + 1}-${fr(1, n + 1)}-${fr(top, n + 1)} = ${frac(x[0], x[1])}$.`,
    ),
    () => {
      let sum = 0
      for (let k = 1; k <= n; k++) sum += Math.sqrt(1 + 1 / k ** 2 + 1 / (k + 1) ** 2)
      return Math.abs(sum - x[0] / x[1] - top / (n + 1)) < 1e-6
    },
  )
}

const nestedRootSum: Form = (rng) => {
  const s = int(rng, 1, 3)
  const m = int(rng, s + 3, 45)
  const [a, b] = [s * s, m * m - 1]
  const t = (k: number) => fr(1, `\\sqrt{${2 * k + 1}+2\\sqrt{${k}\\cdot ${k + 1}}}`)
  return made(
    lines('Calculați suma:', show(`S = ${t(a)}+${t(a + 1)}+\\ldots+${t(b)}.`)),
    lines(
      `Pentru orice $k$ avem $2k+1+2\\sqrt{k(k+1)} = \\left(\\sqrt{k+1}+\\sqrt{k}\\right)^2$.`,
      `Deci fiecare termen este $${fr(1, '\\sqrt{k+1}+\\sqrt{k}')} = \\sqrt{k+1}-\\sqrt{k}$.`,
      `Termenii se reduc în lanț: $S = \\sqrt{${b + 1}}-\\sqrt{${a}} = ${m}-${s} = ${m - s}$.`,
    ),
    () => {
      let sum = 0
      for (let k = a; k <= b; k++) sum += 1 / Math.sqrt(2 * k + 1 + 2 * Math.sqrt(k * (k + 1)))
      return Math.abs(sum - (m - s)) < 1e-7
    },
  )
}

const sumOfSquares: Form = (rng) => {
  const d = pick(rng, [2, 3, 5, 6, 7])
  const p = nonZero(rng, -3, 3)
  const q = int(rng, 2, 4)
  const r = nonZero(rng, -5, 5)
  const cx = -2 * p
  const tail = p * p * d + r * r
  const eq = `x^2 + ${q * q}y^2${sgn(2 * q * r).replace(/(\d+)$/, '$1y')} ${cx < 0 ? '-' : '+'} ${Math.abs(cx) === 1 ? '' : Math.abs(cx)}x\\sqrt{${d}} + ${tail} = 0`
  const [pn, pd] = reduce(-p * r, q)
  return made(
    `Calculați produsul numerelor reale $x$ și $y$, știind că $${eq}$.`,
    lines(
      'Restrângem în două pătrate:',
      show(`\\left(x ${p < 0 ? '+' : '-'} ${surd(Math.abs(p), 1, d)}\\right)^2 + (${q}y${sgn(r)})^2 = 0.`),
      `O sumă de pătrate este nulă numai dacă fiecare este zero: $x = ${surd(p, 1, d)}$ și $y = ${frac(-r, q)}$.`,
      `Deci $x \\cdot y = ${surd(pn, pd, d)}$.`,
    ),
    () => {
      const f = (x: number, y: number) => x * x + q * q * y * y + 2 * q * r * y + cx * x * Math.sqrt(d) + tail
      const [x, y] = [p * Math.sqrt(d), -r / q]
      return Math.abs(f(x, y)) < 1e-9 && f(x + 0.1, y) > 0 && f(x - 0.1, y) > 0 && f(x, y + 0.1) > 0 && f(x, y - 0.1) > 0 && close(x * y, (pn / pd) * Math.sqrt(d))
    },
  )
}

const storeyedFraction: Form = (rng) => {
  for (;;) {
    const a = int(rng, 2, 11)
    const c = int(rng, 1, 9)
    if (c === a * a) continue
    const [p, q] = reduce(a * (a + c), a + 1)
    const [k, m] = rootParts(p * q)
    const x = surd(k, q, m)
    const eq = `${c} + ${fr(`1+${fr('x', a)}`, `1+${fr(`x-${a - 1}`, `${a}-x`)}`)} = x^2`
    return made(
      `Aflați mulțimea soluțiilor ecuației $${eq}$.`,
      lines(
        `Condiție: $x \\ne ${a}$. Numitorul este $1+${fr(`x-${a - 1}`, `${a}-x`)} = ${fr(1, `${a}-x`)}$, care nu se anulează.`,
        `Fracția etajată devine $${fr(`${a}+x`, a)} \\cdot (${a}-x) = ${fr(`${a * a}-x^2`, a)}$.`,
        `Ecuația $${c} + ${fr(`${a * a}-x^2`, a)} = x^2$ se scrie $${a + 1}x^2 = ${a * (a + c)}$, deci $x^2 = ${frac(p, q)}$.`,
        show(`S = ${setOf([`-${x}`, x])}`),
      ),
      () => [-1, 1].every((e) => {
        const v = e * Math.sqrt(p / q)
        return Math.abs(v - a) > 1e-6 && close(c + (1 + v / a) / (1 + (v - (a - 1)) / (a - v)), v * v)
      }),
    )
  }
}

const reversedDigits: Form = (rng) => {
  const a = int(rng, 2, 9)
  const b = int(rng, 1, a - 1)
  const k = a * a - b * b
  const pairs = span(1, 9).flatMap((i) => span(1, 9).filter((j) => i * i - j * j === k).map((j) => [i, j]))
  return made(
    `Determinați numerele naturale $x$ și $y$, cuprinse între $10$ și $100$, știind că $y$ se obține prin inversarea cifrelor lui $x$ și că $x^2 - y^2 = ${99 * k}$.`,
    lines(
      'Fie $x = \\overline{ab}$ și $y = \\overline{ba}$, cu $a$, $b$ cifre.',
      `$x^2 - y^2 = (x-y)(x+y) = 9(a-b) \\cdot 11(a+b) = 99(a^2-b^2)$, deci $a^2 - b^2 = ${k}$, adică $(a-b)(a+b) = ${k}$.`,
      `Cu cifre nenule (altfel $x$ sau $y$ nu ar avea două cifre) obținem: ${pairs.map(([i, j]) => `$x = ${10 * i + j}$, $y = ${10 * j + i}$`).join('; ')}.`,
    ),
    () => {
      const found = span(11, 99).filter((x) => {
        const y = (x % 10) * 10 + Math.floor(x / 10)
        return y > 9 && x * x - y * y === 99 * k
      })
      return found.join() === asc(pairs.map(([i, j]) => 10 * i + j)).join()
    },
  )
}

const integerPairs: Form = (rng) => {
  const k = nonZero(rng, -6, 6)
  const p = int(rng, 2, 15)
  const eq = `x^2y - xy^2 ${poly([[-k, 'xy'], [-p, 'x']]).replace(/^-/, '- ').replace(/^(\d|x)/, '+ $1')} + ${p === 1 ? '' : p}y${sgn(k * p)} = 0`
  const divs = span(-p, p).filter((d) => d !== 0 && p % d === 0)
  const pairs = divs.map((d) => `(${d}, ${p / d})`)
  return made(
    `Rezolvați în $${Z} \\times ${Z}$ ecuația $${eq}$.`,
    lines(
      'Grupăm și scoatem factor comun:',
      show(`xy(x-y${sgn(-k)}) - ${p}(x-y${sgn(-k)}) = 0 \\Rightarrow (x-y${sgn(-k)})(xy-${p}) = 0.`),
      `Din $x-y${sgn(-k)} = 0$ obținem perechile $(t${sgn(k)}, t)$, cu $t \\in ${Z}$.`,
      `Din $xy = ${p}$ obținem perechile $${pairs.join(',\\ ')}$.`,
      `Mulțimea soluțiilor este reuniunea celor două mulțimi.`,
    ),
    () => {
      for (let x = -25; x <= 25; x++) {
        for (let y = -25; y <= 25; y++) {
          const zero = x * x * y - x * y * y - k * x * y - p * x + p * y + k * p === 0
          if (zero !== (x === y + k || divs.some((d) => d === x && p / d === y))) return false
        }
      }
      return true
    },
  )
}

const rangeAndFloor: Form = (rng) => {
  const h = nonZero(rng, -4, 4)
  const w = int(rng, 2, 6)
  const M = int(rng, 1, 3)
  const c = int(rng, 1, 8)
  const den = X([1, -2 * h, h * h + w])
  return made(
    lines(
      `Se consideră expresia $E(x) = ${c} + ${fr(M * w, den)}$.`,
      `a) Arătați că $E(x) \\in (${c}, ${c + M}]$, pentru orice $x \\in ${R}$.`,
      `b) Aflați numerele reale $x$ pentru care partea întreagă a lui $E(x)$ este $${c + M}$.`,
    ),
    lines(
      `a) $${den} = (x${sgn(-h)})^2 + ${w} \\ge ${w} > 0$, deci $0 < ${fr(M * w, den)} \\le ${fr(M * w, w)} = ${M}$. Rezultă $${c} < E(x) \\le ${c + M}$.`,
      `b) $[E(x)] = ${c + M}$ înseamnă $E(x) \\ge ${c + M}$. Cum $E(x) \\le ${c + M}$, avem $E(x) = ${c + M}$, adică $(x${sgn(-h)})^2 = 0$, deci $x = ${h}$.`,
    ),
    () => {
      const E = (x: number) => c + (M * w) / (x * x - 2 * h * x + h * h + w)
      return span(-2000, 2000).every((i) => {
        const x = i / 100
        return E(x) > c && E(x) <= c + M && (Math.floor(E(x)) === c + M) === (i === 100 * h)
      })
    },
  )
}

const minimumRatio: Form = (rng) => {
  const h = nonZero(rng, -5, 5)
  const w = int(rng, 1, 9)
  const u = -int(rng, 1, 12)
  const top = X([1, -2 * h, h * h + u])
  const den = X([1, -2 * h, h * h + w])
  return made(
    `Aflați valoarea minimă a expresiei $E(x) = ${fr(top, den)}$, $x \\in ${R}$, și numărul $x$ pentru care se obține.`,
    lines(
      `Notăm $t = (x${sgn(-h)})^2 \\ge 0$. Atunci $E = ${fr(`t${sgn(u)}`, `t + ${w}`)} = 1 - ${fr(w - u, `t + ${w}`)}$.`,
      `Fracția scăzută este cea mai mare când numitorul este cel mai mic, adică pentru $t = 0$.`,
      `Minimul este $${frac(u, w)}$ și se obține pentru $x = ${h}$.`,
    ),
    () => {
      const E = (x: number) => (x * x - 2 * h * x + h * h + u) / (x * x - 2 * h * x + h * h + w)
      return close(E(h), u / w) && span(-3000, 3000).every((i) => E(i / 100) >= u / w - 1e-12)
    },
  )
}

const valentineFlowers: Form = (rng) => {
  const n = int(rng, 16, 34)
  const k = int(rng, 2, 5)
  const total = (f: number) => f * (k * (n - f) + (f - 1)) + (n - f) * (k * f + (n - f - 1))
  const half = Math.floor(n / 2)
  const max = total(half)
  const girls = asc([half, n - half])
  return made(
    lines(
      `Într-o clasă sunt $${n}$ ${n >= 20 ? 'de ' : ''}elevi. Fiecare fată oferă fiecărui băiat câte $${k}$ flori și fiecărei alte fete câte o floare, iar fiecare băiat oferă fiecărei fete câte $${k}$ flori și fiecărui alt băiat câte o floare.`,
      'a) Care este numărul maxim de flori care pot fi oferite?',
      'b) Câte fete trebuie să fie în clasă pentru a se oferi acest număr maxim de flori?',
    ),
    lines(
      `Fie $f$ fete și $b = ${n} - f$ băieți. Numărul florilor este $2 \\cdot ${k}fb + f(f-1) + b(b-1)$.`,
      `Cum $f^2 + b^2 = (f+b)^2 - 2fb$, numărul devine $${n * n - n} + ${2 * (k - 1)}f(${n}-f)$.`,
      `a) Produsul $f(${n}-f)$ este maxim când $f$ și $b$ sunt cât mai apropiate: $${half} \\cdot ${n - half} = ${half * (n - half)}$. Numărul maxim este $${max}$.`,
      `b) ${girls.length === 1 ? `În clasă trebuie să fie $${girls[0]}$ fete.` : `În clasă trebuie să fie $${girls[0]}$ sau $${girls[1]}$ fete.`}`,
    ),
    () => {
      const best = Math.max(...span(0, n).map(total))
      return best === max && span(0, n).filter((f) => total(f) === best).join() === girls.join()
    },
  )
}

const fourthPowers: Form = (rng) => {
  const s = int(rng, 2, 25)
  let v = 0
  do v = nonZero(rng, -s, s) / 2
  while (Math.abs(v) > s / 2)
  const minus = rng() < 0.6
  const rhs = (minus ? -8 : 8) * s * v
  const expr = minus ? '(a-b)^4 - (a+b)^4' : '(a+b)^4 - (a-b)^4'
  return made(
    `Determinați valoarea produsului $ab$, știind că numerele reale $a$ și $b$ verifică $a^2 + b^2 = ${s}$ și $${expr} = ${rhs}$.`,
    lines(
      `Scriem diferența de pătrate: $${expr} = \\left[(a${minus ? '-' : '+'}b)^2 - (a${minus ? '+' : '-'}b)^2\\right] \\cdot \\left[(a-b)^2 + (a+b)^2\\right]$.`,
      `Prima paranteză este $${minus ? '-' : ''}4ab$, iar a doua este $2(a^2+b^2) = ${2 * s}$.`,
      `Deci $${minus ? -8 * s : 8 * s}ab = ${rhs}$, de unde $ab = ${frac(2 * v, 2)}$.`,
    ),
    () => {
      const a = (Math.sqrt(s + 2 * v) + Math.sqrt(s - 2 * v)) / 2
      const b = (Math.sqrt(s + 2 * v) - Math.sqrt(s - 2 * v)) / 2
      const got = minus ? (a - b) ** 4 - (a + b) ** 4 : (a + b) ** 4 - (a - b) ** 4
      return close(a * a + b * b, s) && close(got, rhs) && close(a * b, v)
    },
  )
}

const fractionInInterval: Form = (rng) => {
  for (;;) {
    const [p, m, n, k] = [int(rng, 2, 5), int(rng, 2, 7), int(rng, 2, 5), int(rng, 3, 9)]
    const [q, r, s] = [int(rng, 1, 9), int(rng, 1, 6), int(rng, 1, 12)]
    const lo = n * p - m
    const hi = k * p - m
    if (lo <= 0 || hi <= 0 || m === n || m === k || n === k) continue
    const L = n * q - m * r
    const H = k * q + m * s
    const sols = span(0, 60).filter((a) => lo * a > L && hi * a < H)
    if (sols.length < 2 || sols.length > 8) continue
    const A = `${fr(`${p}a - ${q}`, m)} \\in \\left(${fr(`a - ${r}`, n)},\\ ${fr(`a + ${s}`, k)}\\right)`
    return made(
      `Aflați numerele naturale $a$ pentru care are loc relația $${A}$.`,
      lines(
        `Relația înseamnă $${fr(`a - ${r}`, n)} < ${fr(`${p}a - ${q}`, m)} < ${fr(`a + ${s}`, k)}$.`,
        `Prima inegalitate: $${m}(a - ${r}) < ${n}(${p}a - ${q})$, adică $a > ${frac(L, lo)}$.`,
        `A doua inegalitate: $${k}(${p}a - ${q}) < ${m}(a + ${s})$, adică $a < ${frac(H, hi)}$.`,
        `Cum $a \\in ${N}$, obținem $a \\in ${setOf(sols)}$.`,
      ),
      () => span(0, 300).filter((a) => (p * a - q) / m > (a - r) / n + 1e-12 && (p * a - q) / m < (a + s) / k - 1e-12).join() === sols.join(),
    )
  }
}

const expressionWithModuli: Form = (rng) => {
  const p = nonZero(rng, -4, 4)
  const q = nonZero(rng, -6, 6)
  const c = int(rng, 5, 40)
  const E = `(x+y)^2 - 2(${poly([[p, 'x'], [p, 'y'], [1, 'xy']])}) + ${c}`
  const min = c - 2 * p * p
  const val = 2 * (q - p) ** 2 + min
  const mod = `|x${sgn(-q)}| + |y${sgn(-q)}| = 2xy - x^2 - y^2`
  return made(
    lines(
      `Se consideră expresia $E(x, y) = ${E}$, $x, y \\in ${R}$.`,
      'a) Pentru ce valori ale lui $x$ și $y$ este expresia minimă?',
      `b) Calculați $E(x, y)$ pentru numerele care verifică $${mod}$.`,
    ),
    lines(
      `a) Desfacem parantezele: $E(x,y) = (x${sgn(-p)})^2 + (y${sgn(-p)})^2${sgn(min)}$. Minimul este $${min}$ și se obține pentru $x = y = ${p}$.`,
      `b) Relația se scrie $|x${sgn(-q)}| + |y${sgn(-q)}| + (x-y)^2 = 0$. Toți termenii sunt pozitivi sau nuli, deci $x = y = ${q}$.`,
      `$E(${q}, ${q}) = ${val}$.`,
    ),
    () => {
      const e = (x: number, y: number) => (x + y) ** 2 - 2 * (p * x + p * y + x * y) + c
      const grid = span(-12, 12)
      return e(p, p) === min && e(q, q) === val && grid.every((x) => grid.every((y) =>
        e(x, y) >= min && (Math.abs(x - q) + Math.abs(y - q) === 2 * x * y - x * x - y * y) === (x === q && y === q)))
    },
  )
}

const hiddenDifference: Form = (rng) => {
  const d = int(rng, 2, 12)
  let S = 0
  do S = int(rng, 2, 24)
  while (S === d)
  return made(
    `Numerele reale $a$, $b$, $c$ verifică egalitățile $4c^4 - 9a^4 - a^2b^2 + 6a^3b = ${S * d}$ și $2c^2 - 3a^2 + ab = ${d}$. Calculați $2c^2 + 3a^2 - ab$.`,
    lines(
      'Ultimii trei termeni formează un pătrat: $-9a^4 + 6a^3b - a^2b^2 = -(3a^2 - ab)^2$.',
      show(`4c^4 - (3a^2-ab)^2 = (2c^2 - 3a^2 + ab)(2c^2 + 3a^2 - ab) = ${S * d}.`),
      `Prima paranteză este $${d}$, deci $2c^2 + 3a^2 - ab = ${S}$.`,
    ),
    () => {
      const c = Math.sqrt((S + d) / 4)
      const a = 1
      const b = 3 - (S - d) / 2
      return close(4 * c ** 4 - 9 * a ** 4 - a * a * b * b + 6 * a ** 3 * b, S * d) && close(2 * c * c - 3 * a * a + a * b, d) && close(2 * c * c + 3 * a * a - a * b, S)
    },
  )
}

const symmetricSystem: Form = (rng) => {
  const s = nonZero(rng, -30, 30)
  const t = frac(s, 3)
  return made(
    `Aflați numerele reale $x$, $y$, $z$ care verifică egalitățile $x + y + z = ${s}$ și $x^2y^2 + y^2z^2 + z^2x^2 = ${s === 1 ? '' : s === -1 ? '-' : s}xyz$.`,
    lines(
      'Notăm $p = xy$, $q = yz$, $r = zx$. Atunci $pq + qr + rp = xyz(x+y+z)$.',
      `A doua egalitate se scrie $p^2 + q^2 + r^2 = pq + qr + rp$, adică $(p-q)^2 + (q-r)^2 + (r-p)^2 = 0$. Deci $xy = yz = zx$.`,
      `Dacă $xy = yz = zx \\ne 0$, atunci $x = y = z = ${t}$.`,
      `Dacă $xy = yz = zx = 0$, atunci două dintre numere sunt $0$, iar al treilea este $${s}$.`,
      `Soluțiile $(x, y, z)$ sunt $\\left(${t}, ${t}, ${t}\\right)$, $(${s}, 0, 0)$, $(0, ${s}, 0)$ și $(0, 0, ${s})$.`,
    ),
    () => {
      // on the grid of twelfths of s, the solutions are exactly the four told
      const u = s / 12
      const found: string[] = []
      for (let i = -24; i <= 36; i++) {
        for (let j = -24; j <= 36; j++) {
          const [x, y, z] = [i, j, 12 - i - j]
          if (Math.abs((x * x * y * y + y * y * z * z + z * z * x * x) * u ** 4 - s * x * y * z * u ** 3) < 1e-9 * u ** 4) found.push(`${x},${y},${z}`)
        }
      }
      return found.sort().join(';') === ['4,4,4', '12,0,0', '0,12,0', '0,0,12'].sort().join(';')
    },
  )
}

// =====================================================================================================
// Functions
// =====================================================================================================

const injectiveSumProduct: Form = (rng) => {
  const n = int(rng, 101, 2040)
  const set = `\\{0; 1; 2; \\ldots; ${n}\\}`
  const sum = (n * (n + 1)) / 2
  return made(
    lines(
      `Se consideră o funcție $f: ${set} \\to ${set}$ cu proprietatea că $f(x) \\ne f(y)$ pentru orice $x \\ne y$. Calculați:`,
      `a) $f(0) + f(1) + \\ldots + f(${n})$;`,
      `b) $f(0) \\cdot f(1) \\cdot \\ldots \\cdot f(${n})$.`,
    ),
    lines(
      `Domeniul și codomeniul au câte $${n + 1}$ elemente, iar valorile sunt diferite două câte două. Deci funcția ia fiecare valoare din codomeniu exact o dată.`,
      `a) Suma este $0 + 1 + \\ldots + ${n} = ${fr(`${n} \\cdot ${n + 1}`, 2)} = ${sum}$.`,
      'b) Una dintre valori este $0$, deci produsul este $0$.',
    ),
    () => {
      // one such function, a cyclic shift: its values are all different, and one of them is 0
      const values = span(0, n).map((x) => (x + 7) % (n + 1))
      return new Set(values).size === n + 1 && values.reduce((s, y) => s + y, 0) === sum && values.includes(0)
    },
  )
}

const rationalPointOnGraph: Form = (rng) => {
  const d = pick(rng, [2, 3, 5, 6, 7])
  const p = int(rng, 1, 3)
  const a = nonZero(rng, -4, 4)
  const b = -2 * p * a
  const M = a * (d + 3 * p * p)
  const [X0, Y0] = [2 * p, 4 * a * p * p]
  const first = `(\\sqrt{${d}} + ${p})`
  const second = `(\\sqrt{${d}} - ${p})`
  return made(
    `Se consideră funcția $f: ${R} \\to ${R}$, $f(x) = a${first}x + b${second}$, cu $a, b \\in ${Z}$. Știind că punctul $M(\\sqrt{${d}} + ${p};\\ ${M})$ aparține graficului funcției, determinați punctul de pe grafic care are ambele coordonate numere raționale.`,
    lines(
      `Din $f(\\sqrt{${d}} + ${p}) = ${M}$ obținem $a(${d + p * p} + ${2 * p}\\sqrt{${d}}) + b${second} = ${M}$.`,
      `Cum $a$, $b$ sunt întregi, coeficientul lui $\\sqrt{${d}}$ este zero: $${2 * p}a + b = 0$. Rezultă apoi $a = ${a}$ și $b = ${b}$.`,
      `$f(x) = ${a}${first}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}${second}$. Pentru $x$ rațional, $f(x)$ este rațional numai dacă se anulează termenul cu $\\sqrt{${d}}$: $${a}x${sgn(b)} = 0$, deci $x = ${X0}$.`,
      `$f(${X0}) = ${Y0}$, deci punctul este $(${X0};\\ ${Y0})$.`,
    ),
    () => {
      const s = Math.sqrt(d)
      const f = (x: number) => a * (s + p) * x + b * (s - p)
      return close(f(s + p), M) && close(f(X0), Y0)
    },
  )
}

const irrationalFunctions: Form = (rng) => {
  for (;;) {
    const d = pick(rng, [2, 3, 5, 6, 7])
    const s = int(rng, 3, 7)
    const k = int(rng, 1, 3)
    const t = int(rng, k, 9)
    const q = s * t
    const rd = Math.sqrt(d)
    const L = (k * rd - q) / (s - rd)
    if (s * s <= d || q <= k * rd || L > -1 || L < -9) continue
    const set = span(Math.ceil(L - 1e-9), 0)
    const kr = surd(k, 1, d)
    return made(
      lines(
        `Se consideră funcțiile $f, g: ${R} \\to ${R}$, $f(x) = x\\sqrt{${d}} - ${q}$ și $g(x) = ${s}x - ${kr}$.`,
        `a) Determinați elementele mulțimii $A = \\{x \\in ${Z} \\mid f(x) \\le g(x),\\ x \\le 0\\}$.`,
        'b) Determinați numerele raționale $a$ și $b$ astfel încât $f(a) = g(b + 1)$.',
      ),
      lines(
        `a) $x\\sqrt{${d}} - ${q} \\le ${s}x - ${kr} \\Leftrightarrow x(${s} - \\sqrt{${d}}) \\ge ${kr} - ${q}$. Cum $${s} - \\sqrt{${d}} > 0$, rezultă $x \\ge ${fr(`${kr} - ${q}`, `${s} - \\sqrt{${d}}`)}$, număr aproximativ egal cu $${L.toFixed(2).replace('.', '{,}')}$.`,
        `Deci $A = ${setOf(set)}$.`,
        `b) $a\\sqrt{${d}} - ${q} = ${s}(b+1) - ${kr}$. Egalăm părțile raționale și coeficienții lui $\\sqrt{${d}}$: $a = ${-k}$ și $${s}(b+1) = ${-q}$, deci $b = ${-t - 1}$.`,
      ),
      () => span(-60, 0).filter((x) => x * rd - q <= s * x - k * rd + 1e-9).join() === set.join() && close(-k * rd - q, s * -t - k * rd),
    )
  }
}

const reflectedArgument: Form = (rng) => {
  const m = int(rng, 201, 2040)
  const n = m - 2 * int(rng, 1, 6)
  const h = (m + n) / 2
  const top = m + 1
  return made(
    lines(
      `Se consideră funcția liniară $f: ${R} \\to ${R}$ astfel încât $f(${m} - x) = x - f(${n})$, pentru orice $x \\in ${R}$.`,
      'a) Determinați funcția $f$.',
      `b) Calculați $p = f(0) \\cdot f(1) \\cdot \\ldots \\cdot f(${top})$.`,
    ),
    lines(
      `a) Pentru $x = ${m - n}$ obținem $f(${n}) = ${m - n} - f(${n})$, deci $f(${n}) = ${(m - n) / 2}$.`,
      `Atunci $f(${m} - x) = x - ${(m - n) / 2}$. Cu $t = ${m} - x$ obținem $f(t) = ${h} - t$, deci $f(x) = ${h} - x$.`,
      `b) $${h}$ se află între $0$ și $${top}$, iar $f(${h}) = 0$, deci $p = 0$.`,
    ),
    () => {
      const f = (x: number) => h - x
      return [-3, 0, 1.5, 40].every((x) => close(f(m - x), x - f(n))) && h >= 0 && h <= top && f(h) === 0
    },
  )
}

const fixedPointOfFamily: Form = (rng) => {
  for (;;) {
    const a = nonZero(rng, -6, 6)
    const b = nonZero(rng, -6, 6)
    const c = nonZero(rng, -7, 7)
    const x0 = nonZero(rng, -4, 4)
    const d = c + x0 * (a - b)
    if (a === b || d === 0 || c === a || d === b) continue
    const y0 = a * x0 + c
    const top = (k: number, l: number) => X([k, l], 'm')
    const f = `f(x) = ${fr(top(a, b), 'm+1')}x + ${fr(top(c, d), 'm+1')}`
    return made(
      `Fie $m \\in ${R} \\setminus \\{-1\\}$ și funcția $f: ${R} \\to ${R}$, $${f}$. Determinați punctul de pe graficul funcției ale cărui coordonate nu depind de $m$.`,
      lines(
        `Fie $M(x, y)$ punctul căutat: $y(m+1) = (${top(a, b)})x + ${paren(top(c, d))}$ pentru orice $m \\ne -1$.`,
        `Grupăm după $m$: $m(${X([a, c])} - y) + (${X([b, d])} - y) = 0$.`,
        `Egalitatea are loc pentru orice $m$ numai dacă $y = ${X([a, c])}$ și $y = ${X([b, d])}$, deci $x = ${x0}$ și $y = ${y0}$.`,
        `Punctul este $M(${x0};\\ ${y0})$.`,
      ),
      () => [-7, -2.5, 0, 0.4, 3, 19].every((m) => close(((a * m + b) * x0 + c * m + d) / (m + 1), y0)),
    )
  }
}

const shiftedEquation: Form = (rng) => {
  for (;;) {
    const p = int(rng, 1, 7)
    const q = int(rng, 2, 6)
    const r = nonZero(rng, -8, 8)
    if (2 * p === q) continue
    const f = linOver(-2 * r, r * (2 * p - q), 2 * q)
    const area = frac(Math.abs(r) * (2 * p - q) ** 2, 8 * q)
    const rx = term(r, 1, 'x')
    return made(
      lines(
        `Se consideră funcția $f: ${R} \\to ${R}$ astfel încât $f(${p} - ${q}x) = ${rx} - f(${p - q})$, pentru orice $x \\in ${R}$.`,
        'a) Determinați funcția $f$.',
        'b) Aflați aria triunghiului determinat de graficul funcției și axele de coordonate.',
      ),
      lines(
        `a) Pentru $x = 1$ obținem $f(${p - q}) = ${r} - f(${p - q})$, deci $f(${p - q}) = ${frac(r, 2)}$.`,
        `Notăm $t = ${p} - ${q}x$, adică $x = ${fr(`${p} - t`, q)}$. Atunci $f(t) = ${r} \\cdot ${fr(`${p} - t`, q)} ${r < 0 ? '+' : '-'} ${frac(Math.abs(r), 2)}$, deci $f(x) = ${f}$.`,
        `b) Graficul taie $Ox$ în $A\\left(${frac(2 * p - q, 2)}; 0\\right)$ și $Oy$ în $B\\left(0; ${frac(r * (2 * p - q), 2 * q)}\\right)$. Aria este $${fr('OA \\cdot OB', 2)} = ${area}$.`,
      ),
      () => {
        const g = (t: number) => (-2 * r * t + r * (2 * p - q)) / (2 * q)
        const x0 = (2 * p - q) / 2
        return [-2, 0, 0.3, 5].every((x) => close(g(p - q * x), r * x - g(p - q))) && close(g(x0), 0) && close((Math.abs(x0) * Math.abs(g(0))) / 2, (Math.abs(r) * (2 * p - q) ** 2) / (8 * q))
      },
    )
  }
}

const SLOPES = [
  { v: Math.sqrt(3), deg: 60 }, { v: 1, deg: 45 }, { v: Math.sqrt(3) / 3, deg: 30 },
  { v: -Math.sqrt(3), deg: 120 }, { v: -1, deg: 135 }, { v: -Math.sqrt(3) / 3, deg: 150 },
]
/** k·(slope number i)·v: 2x\sqrt{3}, -x, \frac{4\sqrt{3}}{3}. */
const slopeTimes = (i: number, k: number, v = '') => {
  const sign = (i >= 3 ? -1 : 1) * Math.sign(k)
  const kind = i % 3
  const [n, d] = reduce(Math.abs(k), kind === 2 ? 3 : 1)
  const body = `${n === 1 && (v || kind !== 1) ? '' : n}${v}${kind === 1 ? '' : '\\sqrt{3}'}`
  return (sign < 0 ? '-' : '') + (d === 1 ? body : fr(body, d))
}

const angleOfGraphs: Form = (rng) => {
  for (;;) {
    const u = int(rng, 2, 5)
    const v = int(rng, 1, 4)
    const i = int(rng, 0, 5)
    const j = int(rng, 0, 5)
    const c = nonZero(rng, -8, 8)
    if (i === j || u === v) continue
    const [p1, p2] = [u - v, 2 * u - v]
    const diff = Math.abs(SLOPES[i].deg - SLOPES[j].deg)
    const angle = Math.min(diff, 180 - diff)
    const f = `${slopeTimes(i, 1, 'x')}${p1 === 0 ? '' : ` ${(i >= 3) !== p1 < 0 ? '+' : '-'} ${slopeTimes(i % 3, Math.abs(p1))}`}`
    const g = `${slopeTimes(j, 1, 'x')}${sgn(c)}`
    return made(
      lines(
        `Se consideră funcția liniară $f: ${R} \\to ${R}$ care verifică $f(${u}x - ${v}) = ${slopeTimes(i, u, 'x')} - f(${p1}) - f(${p2})$, pentru orice $x \\in ${R}$.`,
        `a) Determinați $f(${p1})$, $f(${p2})$ și funcția $f$.`,
        `b) Aflați măsura unghiului format de reprezentările grafice ale funcțiilor $f$ și $g$, unde $g: ${R} \\to ${R}$, $g(x) = ${g}$.`,
      ),
      lines(
        `a) Pentru $x = 1$: $f(${p1}) = ${slopeTimes(i, u)} - f(${p1}) - f(${p2})$. Pentru $x = 2$: $f(${p2}) = ${slopeTimes(i, 2 * u)} - f(${p1}) - f(${p2})$.`,
        `Din cele două relații: $f(${p1}) = 0$ și $f(${p2}) = ${slopeTimes(i, u)}$. Rezultă $f(x) = ${f}$.`,
        `b) Graficul lui $f$ face cu semiaxa pozitivă $Ox$ un unghi de $${SLOPES[i].deg}^\\circ$, iar graficul lui $g$ un unghi de $${SLOPES[j].deg}^\\circ$ (din tangenta unghiului, egală cu panta).`,
        `Unghiul ascuțit sau drept dintre cele două drepte are $${angle}^\\circ$.`,
      ),
      () => {
        const a = SLOPES[i].v
        const F = (x: number) => a * (x - p1)
        const between = (Math.acos(Math.abs(1 + a * SLOPES[j].v) / Math.sqrt((1 + a * a) * (1 + SLOPES[j].v ** 2))) * 180) / Math.PI
        return [-1, 0, 2, 7].every((x) => close(F(u * x - v), u * a * x - F(p1) - F(p2))) && Math.abs(between - angle) < 1e-5
      },
    )
  }
}

const sumOfShifts: Form = (rng) => {
  const [an, ad, base] = pick(rng, [[1, 1, 1], [-1, 1, 1], [3, 4, 3], [-3, 4, 3], [4, 3, 4], [-4, 3, 4]])
  const b = nonZero(rng, -5, 5) * base
  const q = int(rng, 1, 5)
  const p = q + ad * nonZero(rng, -1, 2)
  if (p === 0) return sumOfShifts(rng)
  const C = (an * (p - q)) / ad + 2 * b
  const a = an / ad
  const ox = Math.abs(b / a)
  const oy = Math.abs(b)
  const k = Math.abs(b) / base
  const perimeter = ad === 1 ? `${2 * oy} + ${surd(oy, 1, 2)}` : String(12 * k)
  const area = frac(Math.abs(b * b * ad), 2 * Math.abs(an))
  const f = `${term(an, ad, 'x')}${sgn(b)}`
  const rhs = `${term(2 * an, ad, 'x')}${sgn(C)}`
  return made(
    lines(
      `Se consideră funcția $f: ${R} \\to ${R}$, $f(x) = ax + b$, care verifică $f(x${sgn(p)}) + f(x - ${q}) = ${rhs}$, pentru orice $x \\in ${R}$.`,
      'a) Determinați funcția $f$.',
      'b) Calculați perimetrul și aria triunghiului format de graficul funcției cu axele de coordonate.',
    ),
    lines(
      `a) Membrul stâng este $2ax + ${p - q === 0 ? '' : `a \\cdot ${paren(p - q)} + `}2b$. Identificând coeficienții: $2a = ${frac(2 * an, ad)}$ și $${p - q === 0 ? '' : `${p - q === 1 ? '' : p - q === -1 ? '-' : p - q}a + `}2b = ${C}$.`,
      `Deci $f(x) = ${f}$.`,
      `b) Graficul taie axele la distanțele $${frac(Math.abs(b * ad), Math.abs(an))}$ (pe $Ox$) și $${oy}$ (pe $Oy$) de origine. Ipotenuza este $${ad === 1 ? surd(oy, 1, 2) : 5 * k}$.`,
      `Perimetrul este $${perimeter}$, iar aria este $${area}$.`,
    ),
    () => {
      const F = (x: number) => a * x + b
      const P = ox + oy + Math.hypot(ox, oy)
      const told = ad === 1 ? 2 * oy + oy * Math.SQRT2 : 12 * k
      return [-2, 0, 1, 9].every((x) => close(F(x + p) + F(x - q), 2 * a * x + C)) && close(F(-b / a), 0) && close(P, told) && close((ox * oy) / 2, Math.abs(b * b * ad) / (2 * Math.abs(an)))
    },
  )
}

const naturalConditions: Form = (rng) => {
  const h = int(rng, 3, 9)
  let g = 0
  do g = int(rng, 2, 9)
  while (g === h)
  const k = int(rng, 1, 9)
  const m = k + int(rng, 0, 9)
  return made(
    lines(
      `Determinați funcția $f: ${N} \\to ${N}$, $f(x) = ax + b$, știind că îndeplinește simultan condițiile:`,
      `a) $f(n + ${h}) \\ge f(n) + ${h}$, oricare ar fi $n \\in ${N}$;`,
      `b) $f(n + ${g}) \\le f(n) + ${g}$, oricare ar fi $n \\in ${N}$;`,
      `c) $f(${k}) = ${m}$.`,
    ),
    lines(
      `Avem $f(n + ${h}) - f(n) = ${h}a$, deci din a) rezultă $${h}a \\ge ${h}$, adică $a \\ge 1$.`,
      `Din b) rezultă $${g}a \\le ${g}$, adică $a \\le 1$. Deci $a = 1$.`,
      `Din c): $${k} + b = ${m}$, deci $b = ${m - k}$ și $f(x) = x${sgn(m - k)}$.`,
    ),
    () => {
      const found: string[] = []
      for (let a = 0; a <= 12; a++) {
        for (let b = 0; b <= 120; b++) {
          const f = (n: number) => a * n + b
          if (f(k) === m && span(0, 20).every((n) => f(n + h) >= f(n) + h && f(n + g) <= f(n) + g)) found.push(`${a},${b}`)
        }
      }
      return found.join(';') === `1,${m - k}`
    },
  )
}

const composedSquare: Form = (rng) => {
  const k = int(rng, 2, 7)
  const j = nonZero(rng, -5, 5)
  const r = (k * k - 1) * j
  const [b1, b2] = [(k - 1) * j, -(k + 1) * j]
  return made(
    `Determinați funcțiile $f: ${R} \\to ${R}$, $f(x) = ax + b$, care verifică $f(f(x)) = ${k * k}x${sgn(r)}$, oricare ar fi $x \\in ${R}$.`,
    lines(
      '$f(f(x)) = a(ax + b) + b = a^2x + ab + b$.',
      `Identificăm coeficienții: $a^2 = ${k * k}$ și $b(a+1) = ${r}$.`,
      `Pentru $a = ${k}$ obținem $b = ${b1}$, iar pentru $a = ${-k}$ obținem $b = ${b2}$.`,
      `Funcțiile sunt $f(x) = ${k}x${sgn(b1)}$ și $f(x) = ${-k}x${sgn(b2)}$.`,
    ),
    () => [[k, b1], [-k, b2]].every(([a, b]) => [-3, 0, 2, 11].every((x) => a * (a * x + b) + b === k * k * x + r)),
  )
}

const composedLinear: Form = (rng) => {
  const p = int(rng, 2, 9)
  const j = nonZero(rng, -6, 6)
  const r = (p - 1) * j
  return made(
    `Determinați funcțiile $f: ${R} \\to ${R}$, $f(x) = ax + b$, care verifică $f(f(x)) = ${p}f(x)${sgn(r)}$, oricare ar fi $x \\in ${R}$.`,
    lines(
      `$f(f(x)) = a^2x + ab + b$, iar $${p}f(x)${sgn(r)} = ${p}ax + ${p}b${sgn(r)}$.`,
      `Din $a^2 = ${p}a$ rezultă $a = 0$ sau $a = ${p}$.`,
      `Pentru $a = 0$: $b = ${p}b${sgn(r)}$, deci $b = ${-j}$. Pentru $a = ${p}$: $${p + 1}b = ${p}b${sgn(r)}$, deci $b = ${r}$.`,
      `Funcțiile sunt $f(x) = ${-j}$ și $f(x) = ${p}x${sgn(r)}$.`,
    ),
    () => {
      const found: string[] = []
      for (let a = -12; a <= 12; a++) {
        for (let b = -60; b <= 60; b++) if ([0, 1].every((x) => a * (a * x + b) + b === p * (a * x + b) + r)) found.push(`${a},${b}`)
      }
      return found.join(';') === `0,${-j};${p},${r}`
    },
  )
}

const pairOfFunctions: Form = (rng) => {
  for (;;) {
    const A = nonZero(rng, -5, 7)
    const B = int(rng, -7, 7)
    const C = nonZero(rng, -3, 3)
    const D = int(rng, -5, 5)
    const p = int(rng, 1, 6)
    const c = int(rng, 1, 5)
    const q = nonZero(rng, -5, 15)
    const d = q - 2 * p + c
    if (A + 4 * C === 0 || A + 2 * C === 0 || d === 0 || Math.abs(d) > 12) continue
    const h1 = [A + 4 * C, A * p + B + 2 * C * q + 2 * D]
    const h2 = [A + 2 * C, A * c + 2 * (B + C * d + D)] // over 2
    const shift = 2 * p - c
    const sub = [2 * (A + 2 * C), (A + 2 * C) * shift + h2[1] / 1] // over 2
    const diff = [h1[0] - sub[0] / 2, h1[1] - sub[1] / 2] // g(2x + q)
    const g = linOver(C, D, 1)
    const f = linOver(A, B, 1)
    return made(
      lines(
        `Determinați funcțiile $f, g: ${R} \\to ${R}$, știind că îndeplinesc simultan condițiile:`,
        `1) $f(x + ${p}) + 2g(2x${sgn(q)}) = ${X(h1)}$, pentru orice $x \\in ${R}$;`,
        `2) $f\\left(${fr(`x + ${c}`, 2)}\\right) + g(x${sgn(d)}) = ${linOver(h2[0], h2[1], 2)}$, pentru orice $x \\in ${R}$.`,
      ),
      lines(
        `În relația 2 înlocuim $x$ cu $2x${sgn(shift)}$: $f(x + ${p}) + g(2x${sgn(q)}) = ${linOver(sub[0], sub[1], 2)}$.`,
        `Scădem din relația 1: $g(2x${sgn(q)}) = ${linOver(2 * diff[0], 2 * diff[1], 2)}$.`,
        `Cu $t = 2x${sgn(q)}$ obținem $g(t) = ${X([C, D], 't')}$.`,
        `Din relația de după înlocuire, $f(x + ${p}) = ${linOver(sub[0] - 2 * diff[0], sub[1] - 2 * diff[1], 2)}$, deci $f(t) = ${X([A, B], 't')}$.`,
        `Așadar $f(x) = ${f}$ și $g(x) = ${g}$.`,
      ),
      () => {
        const F = (t: number) => A * t + B
        const G = (t: number) => C * t + D
        return [-4, 0, 1, 3.5, 12].every((x) =>
          close(F(x + p) + 2 * G(2 * x + q), h1[0] * x + h1[1]) && close(F((x + c) / 2) + G(x + d), (h2[0] * x + h2[1]) / 2)
          && close(G(2 * x + q), diff[0] * x + diff[1]))
      },
    )
  }
}

const piecewiseSymmetric: Form = (rng) => {
  for (;;) {
    const p = int(rng, 2, 4)
    const q = int(rng, 1, p - 1)
    const k = int(rng, 1, 5)
    const h1 = [nonZero(rng, -6, 6), int(rng, -6, 6)]
    const h2 = [nonZero(rng, -6, 6), int(rng, -6, 6)]
    if (h1[0] === h2[0] && h1[1] === h2[1]) continue
    const D = p * p - q * q
    // f(x) = (p·h(x) − q·h(−x)) / D, piece by piece
    const piece = (at: number[], mirror: number[]) => [p * at[0] + q * mirror[0], p * at[1] - q * mirror[1]]
    const pieces = [piece(h1, h2), piece(h1, h1), piece(h2, h1)]
    const tex = pieces.map(([a, b]) => linOver(a, b, D))
    const eq = `${p}f(x) + ${q === 1 ? '' : q}f(-x) = \\begin{cases} ${X(h1)}, & x \\le ${k} \\\\ ${X(h2)}, & x > ${k} \\end{cases}`
    return made(
      lines(`Determinați funcția $f: ${R} \\to ${R}$ știind că, pentru orice $x \\in ${R}$:`, show(eq)),
      lines(
        `Notăm cu $h(x)$ membrul drept. Înlocuind $x$ cu $-x$: $${p}f(-x) + ${q === 1 ? '' : q}f(x) = h(-x)$. Rezolvând sistemul, $f(x) = ${fr(`${p}h(x) - ${q === 1 ? '' : q}h(-x)`, D)}$.`,
        `Cum $h(x)$ și $h(-x)$ își schimbă formula în $${k}$, respectiv în $-${k}$, avem trei cazuri: $x < -${k}$, $-${k} \\le x \\le ${k}$ și $x > ${k}$.`,
        show(`f(x) = \\begin{cases} ${tex[0]}, & x < -${k} \\\\ ${tex[1]}, & -${k} \\le x \\le ${k} \\\\ ${tex[2]}, & x > ${k} \\end{cases}`),
      ),
      () => {
        const f = (x: number) => {
          const [a, b] = pieces[x < -k ? 0 : x <= k ? 1 : 2]
          return (a * x + b) / D
        }
        const h = (x: number) => (x <= k ? h1[0] * x + h1[1] : h2[0] * x + h2[1])
        return [-9, -k - 0.5, -k, -0.5, 0, 0.5, k, k + 0.5, 9].every((x) => close(p * f(x) + q * f(-x), h(x)))
      },
    )
  }
}

const valueInItsDefinition: Form = (rng) => {
  const k = nonZero(rng, -6, 7)
  const p = nonZero(rng, -6, 6)
  const n = int(rng, 101, 2040)
  const kx = term(k, 1, 'x')
  return made(
    `Se consideră funcția $f: ${R} \\to ${R}$ care verifică $f(x) = ${kx} - f(${p})$, pentru orice $x \\in ${R}$. Calculați $f(${-n}) + f(${n})$.`,
    lines(
      `Pentru $x = ${p}$ obținem $f(${p}) = ${k * p} - f(${p})$, deci $f(${p}) = ${frac(k * p, 2)}$.`,
      `Atunci $f(x) = ${kx} ${k * p < 0 ? '+' : '-'} ${frac(Math.abs(k * p), 2)}$.`,
      `$f(${-n}) + f(${n}) = -2 \\cdot ${paren(frac(k * p, 2))} = ${-k * p}$.`,
    ),
    () => {
      const f = (x: number) => k * x - (k * p) / 2
      return close(f(3), 3 * k - f(p)) && close(f(-n) + f(n), -k * p)
    },
  )
}

const squeezedFunction: Form = (rng) => {
  const p = int(rng, 1, 9)
  let q = 0
  do q = int(rng, -6, 9)
  while (q === p)
  const mid = `x${sgn(q)}`
  return made(
    `Determinați funcția $f: ${R} \\to ${R}$ care verifică $f(x + ${p}) \\le ${mid} \\le f(x) + ${p}$, pentru orice $x \\in ${R}$.`,
    lines(
      `În prima inegalitate înlocuim $x$ cu $x - ${p}$: $f(x) \\le x${sgn(q - p)}$, pentru orice $x$.`,
      `Din a doua inegalitate: $f(x) \\ge x${sgn(q - p)}$, pentru orice $x$.`,
      `Deci $f(x) = x${sgn(q - p)}$ (și se verifică ambele inegalități, cu egalitate).`,
    ),
    () => [-8, -1.5, 0, 2, 13].every((x) => close(x + p + q - p, x + q) && close(x + q - p + p, x + q)),
  )
}

const shortestBrokenLine: Form = (rng) => {
  for (;;) {
    const x1 = int(rng, 1, 9)
    const x2 = int(rng, 1, 9)
    const y1 = int(rng, -8, 12)
    const y2 = int(rng, -8, 12)
    const top = y1 * x2 + y2 * x1
    if (y1 === y2 || x1 === x2 || top % (x1 + x2) !== 0) continue
    const y = top / (x1 + x2)
    const min = root((x1 + x2) ** 2 + (y1 - y2) ** 2)
    const slope = frac(y1 - y2, x1 + x2)
    return made(
      `Se dau punctele $A(${x1};\\ ${y1})$ și $B(${x2};\\ ${y2})$. Determinați ordonata punctului $M \\in Oy$ pentru care suma $MA + MB$ este minimă și calculați această sumă.`,
      lines(
        `Fie $B'(${-x2};\\ ${y2})$ simetricul lui $B$ față de $Oy$. Atunci $MB = MB'$, deci $MA + MB = MA + MB' \\ge AB'$, cu egalitate când $M \\in AB'$.`,
        `Dreapta $AB'$ are panta $${slope}$, deci ordonata ei în $x = 0$ este $${y2} + ${paren(slope)} \\cdot ${x2} = ${y}$.`,
        `Ordonata lui $M$ este $${y}$, iar suma minimă este $AB' = ${min}$.`,
      ),
      () => {
        const s = (m: number) => Math.hypot(x1, y1 - m) + Math.hypot(x2, y2 - m)
        return close(s(y), Math.hypot(x1 + x2, y1 - y2)) && s(y) < s(y + 0.01) && s(y) < s(y - 0.01)
      },
    )
  }
}

const iteratedFunction: Form = (rng) => {
  const k = int(rng, 1, 9)
  const t = int(rng, Math.ceil(100 / k), Math.floor(2400 / k))
  const n = t * k
  return made(
    `Funcția $f: ${N} \\to ${N}$, cu $f(0) = ${k}$, verifică relația $f(f(n)) = f(n) + ${k}$, pentru orice $n \\in ${N}$. Calculați $f(${n})$.`,
    lines(
      `Pentru $n = 0$: $f(${k}) = f(f(0)) = f(0) + ${k} = ${2 * k}$.`,
      `Pentru $n = ${k}$: $f(${2 * k}) = f(f(${k})) = f(${k}) + ${k} = ${3 * k}$.`,
      `Prin repetare, $f(m \\cdot ${k}) = (m + 1) \\cdot ${k}$, pentru orice $m \\in ${N}$.`,
      `Cum $${n} = ${t} \\cdot ${k}$, obținem $f(${n}) = ${n + k}$.`,
    ),
    () => {
      let at = 0
      let value = k
      while (at < n) {
        at = value
        value = at + k
      }
      return at === n && value === n + k
    },
  )
}

const countBySum: Form = (rng) => {
  const u = int(rng, 1, 4)
  const v = int(rng, u + 1, 9)
  const values = [0, u, v]
  const sums = values.flatMap((a) => values.flatMap((b) => values.map((c) => a + b + c)))
  const count = (test: (s: number) => boolean) => sums.filter(test).length
  const reached = asc(sums)
  const [s1, s2] = shuffle(rng, reached.filter((s) => s > 0)).slice(0, 2).sort((a, b) => a - b)
  let s3 = int(rng, 1, 3 * v - 1)
  while (reached.includes(s3) && rng() < 0.7) s3 = int(rng, 1, 3 * v - 1)
  const T = pick(rng, [u + v, v, 2 * u])
  const asks = [s1, s2, s3]
  const counts = asks.map((s) => count((x) => x === s))
  const above = count((x) => x > T)
  const kinds = values.flatMap((a, i) => values.slice(i).flatMap((b, j) => values.slice(i + j).map((c) => [a, b, c])))
  const orders = (l: number[]) => [6, 3, 1][new Set(l).size === 3 ? 0 : new Set(l).size === 2 ? 1 : 2]
  const explain = (s: number) => {
    const ok = kinds.filter((l) => l[0] + l[1] + l[2] === s)
    return ok.length ? `valorile ${ok.map((l) => `$\\{${l.join(', ')}\\}$ (${orders(l) === 1 ? 'o funcție' : `${orders(l)} funcții`})`).join(' și ')}` : 'nu există nicio alegere a valorilor'
  }
  return made(
    lines(
      `Determinați numărul funcțiilor $f: \\{a; b; c\\} \\to \\{0; ${u}; ${v}\\}$ care au proprietatea:`,
      `a) $f(a) + f(b) + f(c) = ${asks[0]}$;`,
      `b) $f(a) + f(b) + f(c) = ${asks[1]}$;`,
      `c) $f(a) + f(b) + f(c) = ${asks[2]}$;`,
      `d) $f(a) + f(b) + f(c) > ${T}$.`,
    ),
    lines(
      'Alegem mai întâi cele trei valori, apoi numărăm în câte moduri se pot împărți elementelor $a$, $b$, $c$.',
      ...asks.map((s, i) => `${'abc'[i]}) suma $${s}$: ${explain(s)}; în total $${counts[i]}$.`),
      `d) Din cele $3^3 = 27$ de funcții le scădem pe cele cu suma cel mult $${T}$ (în număr de $${27 - above}$). Rămân $${above}$.`,
    ),
    () => {
      const found = [0, 0, 0, 0]
      for (let code = 0; code < 27; code++) {
        const s = values[code % 3] + values[Math.floor(code / 3) % 3] + values[Math.floor(code / 9)]
        asks.forEach((a, i) => { if (s === a) found[i]++ })
        if (s > T) found[3]++
      }
      const told = asks.map((s) => kinds.filter((l) => l[0] + l[1] + l[2] === s).reduce((n, l) => n + orders(l), 0))
      return found.join() === [...counts, above].join() && told.join() === counts.join()
    },
  )
}

const cardinalsFromCount: Form = (rng) => {
  const [base, exp] = pick(rng, [[2, 6], [2, 8], [2, 9], [2, 10], [2, 12], [3, 4], [3, 6], [3, 8], [5, 4], [5, 6], [6, 4], [7, 4], [4, 5], [4, 6], [8, 4], [9, 5], [10, 4], [2, 4]])
  const total = base ** exp
  const pairs: [number, number][] = []
  for (let n = 1; n <= 24; n++) {
    const m = Math.round(total ** (1 / n))
    if (m > 1 && m ** n === total) pairs.push([n, m])
  }
  const power = `${base}^{${exp}}`
  return made(
    `Se consideră mulțimile finite $A$ și $B$, fiecare cu cel puțin două elemente. Știind că numărul funcțiilor definite pe $A$ cu valori în $B$ este $${power}$, determinați toate valorile posibile pentru numerele de elemente ale mulțimilor $A$ și $B$.`,
    lines(
      `Dacă $A$ are $n$ elemente și $B$ are $m$ elemente, există $m^n$ funcții. Deci $m^n = ${power} = ${total}$.`,
      `Scriem $${total}$ ca putere cu exponent cel puțin $2$ (cardinalul lui $A$):`,
      `${pairs.filter(([n]) => n >= 2).map(([n, m]) => `$\\text{card}\\,A = ${n}$, $\\text{card}\\,B = ${m}$`).join('; ')}.`,
    ),
    () => {
      const found: string[] = []
      for (let n = 2; n <= 24; n++) for (let m = 2; m * m <= total; m++) if (m ** n === total) found.push(`${n},${m}`)
      return found.join(';') === pairs.filter(([n]) => n >= 2).map((l) => l.join()).join(';')
    },
  )
}

// =====================================================================================================
// Geometry
// =====================================================================================================

type P = [number, number, number]
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const times = (a: P, k: number): P => [a[0] * k, a[1] * k, a[2] * k]
const mid = (a: P, b: P): P => times(add(a, b), 0.5)
const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: P, b: P): P => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = (a: P) => Math.sqrt(dot(a, a))
const dist = (a: P, b: P) => len(sub(a, b))
const area = (a: P, b: P, c: P) => len(cross(sub(b, a), sub(c, a))) / 2
const volume = (a: P, b: P, c: P, d: P) => Math.abs(dot(cross(sub(b, a), sub(c, a)), sub(d, a))) / 6
const toPlane = (p: P, a: P, b: P, c: P) => {
  const n = cross(sub(b, a), sub(c, a))
  return Math.abs(dot(sub(p, a), n)) / len(n)
}
/** The regular square pyramid with all eight edges a: A, B, C, D, V. */
const equalPyramid = (a: number): P[] => [[0, 0, 0], [a, 0, 0], [a, a, 0], [0, a, 0], [a / 2, a / 2, a / Math.SQRT2]]

const cornerPyramid: Form = (rng) => {
  const a = int(rng, 2, 48)
  return made(
    lines(
      `Fie $ABC$ un triunghi dreptunghic isoscel cu $AB = AC = ${a}$ cm. În punctul $C$ se ridică perpendiculara pe planul triunghiului, pe care se ia punctul $S$ astfel încât $SC = ${a}$ cm. Fie $CP \\perp SB$, $P \\in SB$, și $Q$ mijlocul segmentului $SA$.`,
      'a) Calculați aria totală și volumul piramidei $SABC$.',
      'b) Calculați lungimea segmentului $PQ$.',
    ),
    lines(
      `a) $SC \\perp (ABC)$ și $CA \\perp AB$, deci $SA \\perp AB$ (teorema celor trei perpendiculare). $SA = ${surd(a, 1, 2)}$, $BC = ${surd(a, 1, 2)}$.`,
      `Ariile fețelor $ABC$ și $SCA$ sunt câte $${frac(a * a, 2)}$, iar ale fețelor $SCB$ și $SAB$ câte $${surd(a * a, 2, 2)}$. Deci $A_t = ${a * a}\\left(1 + \\sqrt{2}\\right)$ cm².`,
      `$V = ${fr('A_{ABC} \\cdot SC', 3)} = ${frac(a ** 3, 6)}$ cm³.`,
      `b) Din teorema catetei, $SP \\cdot SB = SC^2$ și $SQ \\cdot SA = SC^2$ (înălțimea din $C$ în $\\triangle SCA$ cade în $Q$). Deci $\\triangle SPQ \\sim \\triangle SAB$ și $\\angle SPQ = 90^\\circ$.`,
      `$SP = ${surd(a, 3, 3)}$, $SQ = ${surd(a, 2, 2)}$, deci $PQ = \\sqrt{SQ^2 - SP^2} = ${surd(a, 6, 6)}$ cm.`,
    ),
    () => {
      const [A, B, C, S]: P[] = [[0, 0, 0], [a, 0, 0], [0, a, 0], [0, a, a]]
      const u = sub(B, S)
      const foot = add(S, times(u, dot(sub(C, S), u) / dot(u, u)))
      const total = area(A, B, C) + area(S, A, B) + area(S, B, C) + area(S, C, A)
      return close(total, a * a * (1 + Math.SQRT2)) && close(volume(S, A, B, C), a ** 3 / 6) && close(dist(foot, mid(S, A)), (a * Math.sqrt(6)) / 6)
    },
  )
}

const trapezoidSection: Form = (rng) => {
  const [p, n] = pick(rng, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]])
  const m = int(rng, 1, 6)
  const a = n * m
  const om = p * m
  const [k1, r1] = rootParts(n * n - p * n + p * p)
  const [k2, r2] = rootParts(3 * n * n - 2 * p * n + 3 * p * p)
  const bm = surd(m * k1, 1, r1)
  const h = surd(m * k2, 2, r2)
  const S = surd(m * m * (n + p) * k2, 4, r2)
  const perimeter = r1 === 1 ? String(a + om + 2 * m * k1) : `${a + om} + ${surd(2 * m * k1, 1, r1)}`
  return made(
    lines(
      `Fie $OABCD$ o piramidă patrulateră regulată cu vârful $O$, cu toate muchiile de $${a}$ cm. Un plan care conține muchia $AB$ intersectează muchiile $OC$ și $OD$ în punctele $M$, respectiv $N$, astfel încât $OM = ${om}$ cm.`,
      'a) Stabiliți natura patrulaterului $ABMN$ și calculați perimetrul lui.',
      'b) Calculați aria patrulaterului $ABMN$.',
    ),
    lines(
      `a) $AB \\parallel (OCD)$, deci $MN \\parallel AB$ și $ON = OM = MN = ${om}$. Triunghiurile $AON$ și $BOM$ sunt congruente (L.U.L.), deci $ABMN$ este trapez isoscel.`,
      `În $\\triangle OBM$, cu $\\angle BOM = 60^\\circ$: $BM^2 = OB^2 + OM^2 - OB \\cdot OM$ (se vede din înălțimea din $M$), deci $BM = ${bm}$. Perimetrul este $${perimeter}$ cm.`,
      `b) Înălțimea trapezului este $h = \\sqrt{BM^2 - \\left(${fr('AB - MN', 2)}\\right)^2} = ${h}$.`,
      `Aria este $${fr(`(${a} + ${om}) \\cdot h`, 2)} = ${S}$ cm².`,
    ),
    () => {
      const [A, B, C, D, V] = equalPyramid(a)
      const M = add(V, times(sub(C, V), p / n))
      const Nn = add(V, times(sub(D, V), p / n))
      const P1 = a + dist(B, M) + dist(M, Nn) + dist(Nn, A)
      const S1 = area(A, B, M) + area(A, M, Nn)
      return close(P1, a + om + 2 * m * Math.sqrt(n * n - p * n + p * p)) && close(S1, (m * m * (n + p) * Math.sqrt(3 * n * n - 2 * p * n + 3 * p * p)) / 4)
    },
  )
}

const equidistantSections: Form = (rng) => {
  const a = int(rng, 4, 60)
  return made(
    `Se consideră piramida patrulateră regulată $VABCD$ cu toate muchiile de $${a}$ cm. Calculați ariile secțiunilor determinate în piramidă de planele egal depărtate de punctele $V$, $A$, $B$, $C$ și $D$.`,
    lines(
      'Un astfel de plan separă cele cinci puncte în două grupe, aflate în plane paralele cu el, la aceeași distanță.',
      `Cazul 1: $V$ într-o grupă și $A$, $B$, $C$, $D$ în cealaltă. Planul trece prin mijloacele muchiilor laterale, iar secțiunea este un pătrat de latură $${frac(a, 2)}$, cu aria $${frac(a * a, 4)}$ cm².`,
      `Cazul 2: o muchie a bazei (de exemplu $AB$) într-o grupă și $V$, $C$, $D$ în cealaltă. Planul este paralel cu $(VCD)$ și secțiunea este un trapez isoscel cu bazele $${a}$ și $${frac(a, 2)}$, cu laturile neparalele $${frac(a, 2)}$ și înălțimea $${surd(a, 4, 3)}$.`,
      `Aria lui este $${surd(3 * a * a, 16, 3)}$ cm² (patru plane de acest fel).`,
    ),
    () => {
      const [A, B, C, D, V] = equalPyramid(a)
      const flat = [V, A, B, C, D]
      const one = [mid(V, A), mid(V, B), mid(V, C), mid(V, D)]
      const two = [mid(A, D), mid(B, C), mid(V, B), mid(V, A)]
      const same = (l: P[]) => flat.every((x) => close(toPlane(x, l[0], l[1], l[2]), toPlane(V, l[0], l[1], l[2])))
      const s = (l: P[]) => area(l[0], l[1], l[2]) + area(l[0], l[2], l[3])
      return same(one) && same(two) && close(s(one), (a * a) / 4) && close(s(two), (3 * a * a * Math.sqrt(3)) / 16)
    },
  )
}

const incircleDistance: Form = (rng) => {
  const a = int(rng, 6, 96)
  const [face, side] = pick(rng, [['VBC', 'BC'], ['VCD', 'CD'], ['VAB', 'AB'], ['VAD', 'AD']])
  const diagonal = pick(rng, ['AC', 'BD'])
  return made(
    `Se consideră piramida patrulateră regulată $VABCD$ cu toate muchiile de $${a}$ cm și $\\gamma$ cercul înscris în triunghiul $${face}$. Dacă $P$ este un punct oarecare pe cercul $\\gamma$, iar $N$ un punct oarecare pe diagonala $${diagonal}$ a bazei, determinați lungimea minimă posibilă a segmentului $NP$.`,
    lines(
      `Fie $O$ centrul bazei și $G$ centrul cercului $\\gamma$. Cercul este tangent laturilor în mijloacele lor, iar $OG \\perp (${face})$. Mijlocul lui $${side}$ este la $${frac(a, 2)}$ cm de $O$, deci orice punct $P \\in \\gamma$ are $OP = ${frac(a, 2)}$ cm.`,
      `Dacă $P'$ este proiecția lui $P$ pe $${diagonal}$, atunci $NP \\ge PP' = \\sqrt{OP^2 - OP'^2}$, deci $OP'$ trebuie să fie maxim.`,
      `Proiecția lui $G$ pe $${diagonal}$ este la $${surd(a, 6, 2)}$ cm de $O$ (o treime din jumătatea diagonalei). Raza cercului este $${surd(a, 6, 3)}$ cm, iar cosinusul unghiului dintre $${diagonal}$ și planul $(${face})$ este $\\frac{\\sqrt{6}}{3}$.`,
      `Deci $OP'$ maxim este $${surd(a, 6, 2)} + ${surd(a, 6, 3)} \\cdot \\frac{\\sqrt{6}}{3} = ${surd(a, 3, 2)}$ cm.`,
      `Lungimea minimă este $NP = \\sqrt{${a % 2 ? `\\left(${frac(a, 2)}\\right)` : a / 2}^2 - \\left(${surd(a, 3, 2)}\\right)^2} = ${frac(a, 6)}$ cm.`,
    ),
    () => {
      const [A, B, C, D, V] = equalPyramid(a)
      const named: Record<string, P> = { A, B, C, D, V }
      const [X1, Y1, Z1] = [...face].map((ch) => named[ch])
      const G = times(add(add(X1, Y1), Z1), 1 / 3)
      const e1 = sub(X1, G)
      const u = times(e1, 1 / len(e1))
      const w0 = sub(Y1, Z1)
      const w = times(w0, 1 / len(w0))
      const r = (a * Math.sqrt(3)) / 6
      const [s, t] = [named[diagonal[0]], named[diagonal[1]]]
      const gap = (angle: number) => {
        const P1 = add(G, add(times(u, r * Math.cos(angle)), times(w, r * Math.sin(angle))))
        return len(cross(sub(P1, s), sub(t, s))) / dist(s, t)
      }
      let best = 0
      for (let i = 0; i < 720; i++) if (gap((i * Math.PI) / 360) < gap(best)) best = (i * Math.PI) / 360
      let step = Math.PI / 360
      for (let i = 0; i < 60; i++) {
        step /= 1.6
        for (const c of [best - step, best + step]) if (gap(c) < gap(best)) best = c
      }
      return Math.abs(gap(best) - a / 6) < 1e-6 * a
    },
  )
}

const tetrahedronRatio: Form = (rng) => {
  const sides = [0, 1, 2].map(() => {
    const d = int(rng, 2, 5)
    let n = 1
    do n = int(rng, 1, d - 1)
    while (gcd(n, d) !== 1)
    return [n, d]
  })
  const den = sides.reduce((s, [, d]) => s * d, 1)
  const num = sides.reduce((s, [n]) => s * n, 1)
  const V = den * int(rng, 1, 8)
  const small = (V * num) / den
  const cond = ['VM', 'VN', 'VP'].map((s, i) => `$${fr(s, ['VA', 'VB', 'VC'][i])} = ${frac(sides[i][0], sides[i][1])}$`)
  return made(
    lines(
      `Pe muchiile $VA$, $VB$ și $VC$ ale tetraedrului $VABC$, cu volumul $${V}$ cm³, se consideră punctele $M$, $N$, respectiv $P$, astfel încât ${cond[0]}, ${cond[1]} și ${cond[2]}.`,
      'Calculați volumul tetraedrului $VMNP$ și volumul corpului rămas după îndepărtarea lui.',
    ),
    lines(
      `Înălțimile din $M$ și $A$ pe planul $(VBC)$ au raportul $${fr('VM', 'VA')}$, iar ariile triunghiurilor $VNP$ și $VBC$ au raportul $${fr('VN \\cdot VP', 'VB \\cdot VC')}$.`,
      show(`${fr('V_{VMNP}', 'V_{VABC}')} = ${fr('VM \\cdot VN \\cdot VP', 'VA \\cdot VB \\cdot VC')} = ${frac(num, den)}`),
      `Deci $V_{VMNP} = ${small}$ cm³, iar corpul rămas are volumul $${V} - ${small} = ${V - small}$ cm³.`,
    ),
    () => {
      const [O, A, B, C]: P[] = [[0, 0, 0], [7, 1, 0], [2, 6, 1], [1, 2, 9]]
      const at = [A, B, C].map((x, i) => times(x, sides[i][0] / sides[i][1]))
      return close((volume(O, at[0], at[1], at[2]) / volume(O, A, B, C)) * V, small)
    },
  )
}

const equidistantOnEdge: Form = (rng) => {
  const s = int(rng, 2, 9)
  const t = int(rng, 2, 9)
  if (s === t || gcd(s, t) !== 1) return equidistantOnEdge(rng)
  const k = 3 * int(rng, 1, 4)
  const [S1, S2] = [s * k, t * k]
  const unit = int(rng, 1, 6)
  const L = (s + t) * unit
  return made(
    `În tetraedrul $ABCD$, triunghiul $ABC$ are aria $${S1}$ cm², triunghiul $DBC$ are aria $${S2}$ cm², iar $AD = ${L}$ cm. Punctul $M$ de pe muchia $AD$ este egal depărtat de planele $(ABC)$ și $(DBC)$. Calculați lungimea segmentului $AM$.`,
    lines(
      `Fie $d$ distanța comună. Volumele tetraedrelor $MABC$ și $MDBC$ sunt $${fr(`${S1} \\cdot d`, 3)}$ și $${fr(`${S2} \\cdot d`, 3)}$.`,
      `Aceleași volume se raportează ca $AM$ și $MD$ (tetraedrele au baze în aceleași plane și vârful pe $AD$), deci $${fr('AM', 'MD')} = ${fr(S1, S2)} = ${frac(s, t)}$.`,
      `Din $AM + MD = ${L}$ obținem $AM = ${s * unit}$ cm.`,
    ),
    () => {
      // B and C on Ox, the two faces in perpendicular planes, AD slanted to the given length
      const c = (2 * Math.hypot(S1, S2)) / L + 1
      const [h1, h2] = [(2 * S1) / c, (2 * S2) / c]
      const x = Math.sqrt(L * L - h1 * h1 - h2 * h2)
      const [B, C, A, D]: P[] = [[0, 0, 0], [c, 0, 0], [0, h1, 0], [x, 0, h2]]
      const M = add(A, times(sub(D, A), (s * unit) / L))
      return close(dist(A, D), L) && close(area(A, B, C), S1) && close(area(D, B, C), S2) && close(toPlane(M, A, B, C), toPlane(M, D, B, C))
    },
  )
}

const doubleConeSphere: Form = (rng) => {
  const [r, h, g] = rightTriangle(rng, 65)
  const d = frac(r * h, g)
  const ratio = frac(2 * r * h * h, g ** 3)
  return made(
    lines(
      `Un corp este format din două conuri circulare drepte congruente, cu aceeași bază, de rază $${r}$ cm, și cu vârfurile de o parte și de alta a bazei. Înălțimea fiecărui con este de $${h}$ cm. Fie $O$ centrul bazei și $d$ distanța de la $O$ la o generatoare.`,
      'a) Calculați $d$.',
      'b) Calculați raportul dintre volumul sferei $S(O, d)$ și volumul corpului și arătați că este egal cu raportul dintre aria sferei și aria corpului.',
    ),
    lines(
      `a) Generatoarea are $g = \\sqrt{${r}^2 + ${h}^2} = ${g}$ cm, iar $d$ este înălțimea din $O$ a triunghiului dreptunghic cu catetele $${r}$ și $${h}$: $d = ${d}$ cm.`,
      `b) $V_s = ${fr('4\\pi d^3', 3)}$ și $V_c = 2 \\cdot ${fr(`\\pi \\cdot ${r}^2 \\cdot ${h}`, 3)}$, deci $${fr('V_s', 'V_c')} = ${ratio}$.`,
      `$A_s = 4\\pi d^2$ și $A_c = 2\\pi \\cdot ${r} \\cdot ${g}$, deci $${fr('A_s', 'A_c')} = ${fr(`2d^2`, `${r} \\cdot ${g}`)} = ${ratio}$.`,
    ),
    () => {
      const dd = len(cross([-r, 0, 0], [-r, 0, h])) / Math.hypot(r, h)
      const vol = ((4 / 3) * dd ** 3) / ((2 * r * r * h) / 3)
      const surface = (4 * dd * dd) / (2 * r * g)
      return close(dd, (r * h) / g) && close(vol, (2 * r * h * h) / g ** 3) && close(surface, vol)
    },
  )
}

const frustumAroundSphere: Form = (rng) => {
  const m = int(rng, 2, 6)
  const n = int(rng, 1, m - 1)
  const k = int(rng, 1, gcd(m, n) === 1 ? 4 : 1)
  const [R1, R2, r] = [k * m * m, k * n * n, k * m * n]
  const S = R1 * R1 + R1 * R2 + R2 * R2
  const ratio = frac(2 * r * r, S)
  return made(
    lines(
      `Secțiunea axială a unui trunchi de con circular drept este un trapez isoscel circumscriptibil. Razele bazelor trunchiului sunt de $${R1}$ cm și $${R2}$ cm.`,
      'a) Calculați raza cercului înscris în secțiunea axială.',
      'b) Calculați raportul dintre volumul sferei cu această rază și volumul trunchiului și comparați-l cu raportul dintre aria sferei și aria totală a trunchiului.',
    ),
    lines(
      `a) Bazele trapezului sunt diametrele, $${2 * R1}$ cm și $${2 * R2}$ cm. Trapezul este circumscriptibil, deci $2g = ${2 * R1} + ${2 * R2}$ și $g = ${R1 + R2}$ cm. Înălțimea: $h = \\sqrt{g^2 - (${R1} - ${R2})^2} = ${2 * r}$ cm, deci raza este $R = ${fr('h', 2)} = ${r}$ cm.`,
      `b) $V_t = ${fr(`\\pi \\cdot ${2 * r}`, 3)}(${R1}^2 + ${R1} \\cdot ${R2} + ${R2}^2) = ${frac(2 * r * S, 3)}\\pi$ cm³ și $V_s = ${frac(4 * r ** 3, 3)}\\pi$ cm³, deci $${fr('V_s', 'V_t')} = ${ratio}$.`,
      `$A_t = \\pi(${R1}^2 + ${R2}^2) + \\pi \\cdot ${R1 + R2} \\cdot ${R1 + R2} = ${2 * S}\\pi$ cm² și $A_s = ${4 * r * r}\\pi$ cm², deci $${fr('A_s', 'A_t')} = ${ratio}$. Cele două rapoarte sunt egale.`,
    ),
    () => {
      const toSide = Math.abs((R2 - R1) * (r - 0) - 2 * r * (0 - R1)) / Math.hypot(R2 - R1, 2 * r)
      const g = Math.hypot(R1 - R2, 2 * r)
      const total = R1 * R1 + R2 * R2 + (R1 + R2) * g
      const vol = (4 * r ** 3) / (2 * r * S)
      return close(toSide, r) && close((4 * r * r) / total, vol) && close(vol, (2 * r * r) / S)
    },
  )
}

const prismAroundSphere: Form = (rng) => {
  const [a, b, c] = rightTriangle(rng, 100)
  const r = (a + b - c) / 2
  const base = (a * b) / 2
  const h = 2 * r
  const A = 2 * base + (a + b + c) * h
  const V = base * h
  return made(
    lines(
      `O prismă dreaptă are ca bază un triunghi dreptunghic cu catetele de $${a}$ cm și $${b}$ cm. Toate fețele prismei sunt tangente la o sferă.`,
      'a) Calculați raza sferei și înălțimea prismei.',
      'b) Calculați raportul dintre volumul sferei și volumul prismei și comparați-l cu raportul dintre aria sferei și aria totală a prismei.',
    ),
    lines(
      `a) Raza sferei este raza cercului înscris în bază: ipotenuza este $${c}$ cm și $R = ${fr(`${a} + ${b} - ${c}`, 2)} = ${r}$ cm. Înălțimea este $h = 2R = ${h}$ cm.`,
      `b) $V_p = ${base} \\cdot ${h} = ${V}$ cm³ și $V_s = ${frac(4 * r ** 3, 3)}\\pi$ cm³, deci $${fr('V_s', 'V_p')} = ${frac(4 * r ** 3, 3 * V)}\\pi$.`,
      `$A_p = 2 \\cdot ${base} + (${a} + ${b} + ${c}) \\cdot ${h} = ${A}$ cm² și $A_s = ${4 * r * r}\\pi$ cm², deci $${fr('A_s', 'A_p')} = ${frac(4 * r * r, A)}\\pi$.`,
      'Cele două rapoarte sunt egale.',
    ),
    () => {
      const O: P = [r, r, r]
      const [C0, A0, B0]: P[] = [[0, 0, 0], [a, 0, 0], [0, b, 0]]
      const up: P = [0, 0, h]
      const faces: [P, P, P][] = [[C0, A0, B0], [add(C0, up), add(A0, up), add(B0, up)], [C0, A0, add(C0, up)], [C0, B0, add(C0, up)], [A0, B0, add(A0, up)]]
      return faces.every((f) => close(toPlane(O, ...f), r)) && close((4 * r ** 3) / 3 / V, (4 * r * r) / A)
    },
  )
}

export const CONTEST: { id: string; label: string; topic: 'Algebră' | 'Geometrie'; forms: Form[] }[] = [
  {
    id: 'viii-cm42-contest-algebra',
    label: 'Concurs (Clubul matematicienilor II): ecuații și calcul algebric',
    topic: 'Algebră',
    forms: [
      valueFromEquation, modulusEquation, quadraticSubstitution, fourFactors, telescopingRoots, nestedRootSum, sumOfSquares,
      storeyedFraction, reversedDigits, integerPairs, rangeAndFloor, minimumRatio, valentineFlowers, fourthPowers,
      fractionInInterval, expressionWithModuli, hiddenDifference, symmetricSystem,
    ],
  },
  {
    id: 'viii-cm42-contest-functions',
    label: 'Concurs (Clubul matematicienilor II): funcții',
    topic: 'Algebră',
    forms: [
      injectiveSumProduct, rationalPointOnGraph, irrationalFunctions, reflectedArgument, fixedPointOfFamily, shiftedEquation,
      angleOfGraphs, sumOfShifts, naturalConditions, composedSquare, composedLinear, pairOfFunctions, piecewiseSymmetric,
      valueInItsDefinition, squeezedFunction, shortestBrokenLine, iteratedFunction, countBySum, cardinalsFromCount,
    ],
  },
  {
    id: 'viii-cm42-contest-solids',
    label: 'Concurs (Clubul matematicienilor II): piramide și sferă',
    topic: 'Geometrie',
    forms: [
      cornerPyramid, trapezoidSection, equidistantSections, incircleDistance, tetrahedronRatio, equidistantOnEdge,
      doubleConeSphere, frustumAroundSphere, prismAroundSphere,
    ],
  },
]
