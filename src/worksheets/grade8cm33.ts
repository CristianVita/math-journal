// Clubul matematicienilor VIII, part II, lesson I.4 (statistics: mean, median, mode, amplitude), pp. 55–62;
// answers on p. 140. Exersare = level 1, Consolidare = 2, Aprofundare = 3. "Șapte stele" (ex. 31–33) are skipped,
// and ex. 23b (the chart is the student's task).
// Book: ex. 11c has more than one answer as printed (one game with 11 shots already makes the set bimodal), so the
// form asks for a single mode, different from the old one.
import { de, frac, int, pick, reduce, shuffle, surd, type Rng } from './tex'
import type { Made } from './generators'
import type { Fig, Pt } from '../models/figure'
import { asc, lines, near, range, show, type Kind8 } from './alg8'
import { barChart, table } from './figures5'

const dec = (x: number) => String(Math.round(x * 1e6) / 1e6).replace('.', '{,}')
const m$ = (x: number) => `$${dec(x)}$`
const sum = (l: number[]) => l.reduce((s, x) => s + x, 0)
const sorted = (l: number[]) => [...l].sort((a, b) => a - b)
const median = (l: number[]) => {
  const s = sorted(l), k = Math.floor(s.length / 2)
  return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2
}
/** The definition, for the checks: at most half of the values are strictly below m and at most half above it. */
const isMedian = (l: number[], m: number) => l.filter((x) => x < m - 1e-9).length <= l.length / 2 && l.filter((x) => x > m + 1e-9).length <= l.length / 2
const count = (l: number[], v: number) => l.filter((x) => x === v).length
const modes = (l: number[]) => {
  const top = Math.max(...l.map((v) => count(l, v)))
  return asc(l.filter((v) => count(l, v) === top))
}
const amplitude = (l: number[]) => Math.max(...l) - Math.min(...l)
/** The list of values that a frequency table stands for. */
const expand = (v: number[], f: number[]) => v.flatMap((x, i) => Array.from({ length: f[i] }, () => x))
/** A sum over n, with the result. */
const meanTex = (l: number[]) => `\\frac{${l.map(dec).join(' + ')}}{${l.length}} = \\frac{${dec(sum(l))}}{${l.length}}`
const distinct = (rng: Rng, n: number, lo: number, hi: number) => shuffle(rng, range(lo, hi)).slice(0, n)
/** n whole numbers from lo to hi whose sum is divisible by n. */
function wholeMean(rng: Rng, n: number, lo: number, hi: number): number[] {
  for (;;) {
    const l = range(1, n).map(() => int(rng, lo, hi))
    if (sum(l) % n === 0) return l
  }
}
/** The four options of a multiple choice question, the right one among them: [line of options, letter]. */
function choice(rng: Rng, right: number, wrong: number[], unit = ''): [string, string] {
  const all = [right]
  for (const w of shuffle(rng, wrong)) if (all.length < 4 && !all.some((x) => near(x, w))) all.push(w)
  for (let k = 1; all.length < 4; k++) if (!all.some((x) => near(x, right + k))) all.push(right + k)
  const opts = shuffle(rng, all)
  return [opts.map((x, i) => `${'ABCD'[i]}) $${dec(x)}$${unit}`).join('; '), 'ABCD'[opts.indexOf(right)]]
}

// ---------- Exersare ----------

/** p. 57, ex. 1a–f */
export function dtMeanList(rng: Rng): Made {
  const l = wholeMean(rng, int(rng, 5, 7), 3, pick(rng, [20, 80, 120]))
  const m = sum(l) / l.length
  return {
    text: `Calculați media setului de date: ${l.join(', ')}.`,
    solution: lines(show(`\\overline{x} = ${meanTex(l)} = ${m}`)),
    noFig: true,
    verify: () => sum(l.map((x) => x - m)) === 0,
  }
}

/** p. 57, ex. 1g–h */
export function dtMeanFractions(rng: Rng): Made {
  const dens = [2, 3, 4, 6]
  const l = range(1, 6).map(() => {
    const d = pick(rng, dens)
    return reduce(int(rng, 1, 3 * d), d)
  })
  const s = sum(l.map(([p, q]) => (p * 12) / q))
  const [p, q] = reduce(s, 72)
  return {
    text: `Calculați media setului de date: $${l.map(([a, b]) => frac(a, b)).join(';\\ ')}$.`,
    solution: lines('Aducem fracțiile la numitorul comun $12$ și adunăm:', show(`S = ${l.map(([a, b]) => `\\frac{${(a * 12) / b}}{12}`).join(' + ')} = \\frac{${s}}{12}`), show(`\\overline{x} = \\frac{S}{6} = ${frac(p, q)}`)),
    noFig: true,
    verify: () => near(sum(l.map(([a, b]) => a / b)) / 6, p / q),
  }
}

/** p. 57, ex. 1i */
export function dtMeanRadicals(rng: Rng): Made {
  const r = pick(rng, [2, 3, 5])
  for (;;) {
    // each value is k·√r, written in one of the ways of the book
    const k = range(1, 5).map(() => int(rng, 1, 6))
    const way = shuffle(rng, [0, 1, 2, 3, 0])
    const terms = k.map((a, i) => {
      if (way[i] === 1) return `\\frac{\\sqrt{${36 * a * a * r}}}{6}`
      if (way[i] === 2) return `\\frac{${a * r * 2}}{\\sqrt{${4 * r}}}`
      if (way[i] === 3) return `\\sqrt{${a * a * r}}`
      return surd(a, 1, r)
    })
    const s = sum(k)
    if (new Set(terms).size < 5) continue
    return {
      text: `Calculați media setului de date: $${terms.join(';\\ ')}$.`,
      solution: lines('Scriem fiecare valoare în forma cea mai simplă:', show(k.map((a, i) => (terms[i] === surd(a, 1, r) ? terms[i] : `${terms[i]} = ${surd(a, 1, r)}`)).join(';\\quad ')), show(`\\overline{x} = \\frac{${k.map((a) => surd(a, 1, r)).join(' + ')}}{5} = ${surd(s, 5, r)}`)),
      noFig: true,
      verify: () => {
        const value = [(a: number) => a * Math.sqrt(r), (a: number) => Math.sqrt(36 * a * a * r) / 6, (a: number) => (a * r * 2) / Math.sqrt(4 * r), (a: number) => Math.sqrt(a * a * r)]
        return near(sum(k.map((a, i) => value[way[i]](a))) / 5, (s / 5) * Math.sqrt(r))
      },
    }
  }
}

/** p. 57, ex. 2 */
export function dtHeights(rng: Rng): Made {
  const h = sorted(distinct(rng, 6, 155, 168))
  const f = h.map(() => int(rng, 1, 7))
  const n = sum(f), s = sum(h.map((x, i) => x * f[i]))
  const cut = Math.floor((s * 100) / n)
  const exact = (s * 100) % n === 0
  return {
    text: lines(`Tabelul arată înălțimile (în cm) ale celor ${de(n)} componenți ai echipei de fotbal a unei școli.`, 'Calculați, cu două zecimale exacte, înălțimea medie a echipei.'),
    solution: lines(show(`\\overline{x} = \\frac{${h.map((x, i) => `${f[i]} \\cdot ${x}`).join(' + ')}}{${f.join(' + ')}}`), show(`\\overline{x} = \\frac{${s}}{${n}} ${exact ? '=' : '\\approx'} ${dec(cut / 100)}\\text{ cm}`)),
    fig: table([['înălțimea (cm)', ...h.map(String)], ['jucători', ...f.map(String)]], { cell: 42, first: 100 }),
    verify: () => {
      const all = expand(h, f)
      const m = sum(all) / all.length
      return m >= cut / 100 - 1e-9 && m < cut / 100 + 0.01
    },
  }
}

/** p. 57, ex. 3 */
export function dtMeanChoice(rng: Rng): Made {
  const c = pick(rng, [
    { n: 5, lo: 70, hi: 100, unit: ' puncte', say: (v: string) => `La cinci simulări pentru un concurs online, Ioana obține următoarele punctaje: ${v}. Care este punctajul mediu?` },
    { n: 4, lo: 10, hi: 19, unit: ' coșuri', say: (v: string) => `Andrei execută serii de câte 20 de aruncări la coș. În patru serii, numărul aruncărilor reușite a fost: ${v}. Câte coșuri înscrie el, în medie, într-o serie?` },
    { n: 7, lo: 2900, hi: 4800, unit: ' lei', say: (v: string) => `Salariile (în lei) ale angajaților unei firme mici sunt: ${v}. Care este salariul mediu?` },
    { n: 7, lo: 19, hi: 30, unit: ' °C', say: (v: string) => `De luni până duminică, temperatura (în °C) la ora 12 a fost, în ordine: ${v}. Care a fost temperatura medie la prânz?` },
  ])
  const l = wholeMean(rng, c.n, c.lo, c.hi)
  const m = sum(l) / c.n
  const step = c.hi > 1000 ? 12 : 1
  const [opts, letter] = choice(rng, m, [m + step, m - step, m + 2 * step, m - 2 * step, median(l)], c.unit)
  return {
    text: lines(c.say(l.join(', ')), `Alegeți varianta corectă: ${opts}.`),
    solution: lines(show(`\\overline{x} = ${meanTex(l)} = ${m}`), `Răspuns corect: **${letter}**.`),
    noFig: true,
    verify: () => sum(l) === m * c.n,
  }
}

/** p. 58, ex. 4 */
export function dtTwoPlayers(rng: Rng): Made {
  for (;;) {
    const a = range(1, 10).map(() => int(rng, 8, 26)), b = range(1, 8).map(() => int(rng, 8, 24))
    const ma = sum(a) / 10, mb = sum(b) / 8
    if (near(ma, mb) || Math.abs(ma - mb) > 2) continue
    const who = ma > mb ? 'Iulia' : 'Andreea'
    return {
      text: lines(`Iulia a jucat 10 meciuri de baschet și a înscris: ${a.join(', ')} puncte. Andreea a jucat 8 meciuri și a înscris: ${b.join(', ')} puncte.`, 'Pentru meciul decisiv, antrenorul o alege pe fata cu media mai mare de puncte pe meci. Pe cine alege?'),
      solution: lines(show(`\\text{Iulia: } \\frac{${sum(a)}}{10} = ${dec(ma)}`), show(`\\text{Andreea: } \\frac{${sum(b)}}{8} = ${dec(mb)}`), `Va juca **${who}**.`),
      noFig: true,
      verify: () => (sum(a) * 8 > sum(b) * 10 ? who === 'Iulia' : who === 'Andreea'),
    }
  }
}

const medianSteps = (l: number[], show$: (x: number) => string = dec) => {
  const s = sorted(l), n = s.length, k = Math.floor(n / 2)
  return lines(`Ordonăm crescător: $${s.map(show$).join(';\\ ')}$.`, n % 2 ? `Sunt ${de(n)} valori, mediana este a ${k + 1}-a: $m = ${show$(s[k])}$.` : `Sunt ${de(n)} valori, mediana este media celor din mijloc (pozițiile ${k} și ${k + 1}): $m = \\frac{${show$(s[k - 1])} + ${show$(s[k])}}{2} = ${show$((s[k - 1] + s[k]) / 2)}$.`)
}

/** p. 58, ex. 5a–f */
export function dtMedianList(rng: Rng): Made {
  const n = int(rng, 6, 10)
  const l = range(1, n).map(() => int(rng, 1, pick(rng, [20, 70])))
  const med = median(l), a = amplitude(l)
  return {
    text: `Calculați mediana și amplitudinea setului de date: ${l.join(', ')}.`,
    solution: lines(medianSteps(l), `Amplitudinea: $${Math.max(...l)} - ${Math.min(...l)} = ${a}$.`),
    noFig: true,
    verify: () => isMedian(l, med) && l.every((x) => l.every((y) => x - y <= a)),
  }
}

/** p. 58, ex. 5g–h */
export function dtMedianFractions(rng: Rng): Made {
  for (;;) {
    // all values in 24ths
    const l = range(1, pick(rng, [5, 6, 7])).map(() => {
      const d = pick(rng, [2, 3, 4, 6, 8, 12])
      return (int(rng, 1, 2 * d) * 24) / d
    })
    if (new Set(l).size < 4) continue
    const s = sorted(l), n = l.length, k = Math.floor(n / 2)
    const f = (x: number) => frac(x, 24)
    const a = amplitude(l)
    const [mp, mq] = n % 2 ? [s[k], 24] : [s[k - 1] + s[k], 48]
    return {
      text: `Calculați mediana și amplitudinea setului de date: $${l.map(f).join(';\\ ')}$.`,
      solution: lines(`Ordonăm crescător: $${s.map(f).join(';\\ ')}$.`, n % 2 ? `Sunt ${n} valori, mediana este a ${k + 1}-a: $m = ${f(s[k])}$.` : `Sunt ${n} valori, deci $m = \\frac{1}{2}\\left(${f(s[k - 1])} + ${f(s[k])}\\right) = ${frac(mp, mq)}$.`, `Amplitudinea: $${f(s[n - 1])} - ${f(s[0])} = ${f(a)}$.`),
      noFig: true,
      verify: () => isMedian(l.map((x) => x / 24), mp / mq) && near(a / 24, Math.max(...l.map((x) => x / 24)) - Math.min(...l.map((x) => x / 24))),
    }
  }
}

/** p. 58, ex. 5i */
export function dtMedianRadicals(rng: Rng): Made {
  const r = pick(rng, [2, 3])
  for (;;) {
    // each value is (k/12)·√r
    const k = distinct(rng, 8, 1, 30).filter((x) => [1, 2, 3, 4, 6].includes(reduce(x, 12)[1])).slice(0, 4)
    if (k.length < 4) continue
    const terms = k.map((x) => {
      const [p, q] = reduce(x, 12)
      // k√r/q = √(p²r)/q, or p·r/(q·√r)
      if (q === 1) return `\\sqrt{${p * p * r}}`
      if (rng() < 0.5) return `\\frac{\\sqrt{${p * p * r}}}{${q}}`
      const [u, v] = reduce(p * r, q)
      return v === 1 ? `\\frac{${u}}{\\sqrt{${r}}}` : `\\frac{${u}}{${v}\\sqrt{${r}}}`
    })
    const s = sorted(k), mid = s[1] + s[2], a = s[3] - s[0]
    const f = (x: number) => surd(x, 12, r)
    return {
      text: `Calculați mediana și amplitudinea setului de date: $${terms.join(';\\ ')}$.`,
      solution: lines(`Scriem valorile simplificat: $${k.map(f).join(';\\ ')}$.`, `Ordonate crescător: $${s.map(f).join(';\\ ')}$.`, show(`m = \\frac{1}{2}\\left(${f(s[1])} + ${f(s[2])}\\right) = ${surd(mid, 24, r)}`), `Amplitudinea: $${f(s[3])} - ${f(s[0])} = ${f(a)}$.`),
      noFig: true,
      verify: () => {
        const num = terms.map((t) => {
          let m = t.match(/^\\sqrt\{(\d+)\}$/)
          if (m) return Math.sqrt(+m[1])
          m = t.match(/^\\frac\{\\sqrt\{(\d+)\}\}\{(\d+)\}$/)
          if (m) return Math.sqrt(+m[1]) / +m[2]
          m = t.match(/^\\frac\{(\d+)\}\{(\d*)\\sqrt\{(\d+)\}\}$/)!
          return +m[1] / (+(m[2] || 1) * Math.sqrt(+m[3]))
        })
        return isMedian(num, (mid / 24) * Math.sqrt(r)) && near(amplitude(num), (a / 12) * Math.sqrt(r))
      },
    }
  }
}

/** p. 58, ex. 6a–b */
export function dtCircleMedian(rng: Rng): Made {
  for (;;) {
    const l = distinct(rng, 11, 68, 96)
    const m1 = median(l)
    const x = int(rng, 68, 98)
    const l2 = [...l, x], m2 = median(l2)
    if (near(m1, m2) || l.includes(x)) continue
    const [o1, c1] = choice(rng, m1, [m1 + 1, m1 + 3, m1 - 3, m1 - 1])
    const [o2, c2] = choice(rng, m2, [m1, m2 + 1, m2 - 1, m2 + 3])
    return {
      text: lines(`Cei 11 elevi de la cercul de informatică obțin la testul inițial punctajele: ${l.join(', ')}.`, `a) Care este mediana acestui set de date? ${o1}.`, `b) Se mai înscrie un elev, care obține ${de(x)} puncte. Care este mediana celor 12 punctaje? ${o2}.`),
      solution: lines('a) ' + medianSteps(l), `Răspuns: **${c1}**.`, 'b) ' + medianSteps(l2), `Răspuns: **${c2}**.`),
      noFig: true,
      verify: () => isMedian(l, m1) && isMedian(l2, m2),
    }
  }
}

/** p. 58, ex. 6c */
export function dtEqualScores(rng: Rng): Made {
  for (;;) {
    const M = int(rng, 80, 90)
    // six known scores below the four equal ones, two above
    const low = distinct(rng, 6, M - 9, M - 1), y = M + int(rng, 1, 3), high = distinct(rng, 2, y + 1, y + 7)
    const x = 2 * M - Math.max(...low)
    if (x <= M || x >= Math.min(...high)) continue
    const known = shuffle(rng, [...low, ...high])
    const [opts, letter] = choice(rng, x, [M, M - 1, x - 1, x + 1, M - 3])
    return {
      text: lines(`La un test, opt dintre cei 12 elevi ai unui cerc obțin punctajele: ${known.join(', ')}, iar ceilalți patru au punctaje egale. Mediana celor 12 punctaje este ${M}.`, `Ce punctaj au obținut cei patru elevi? ${opts}.`),
      solution: lines(`Fie $x$ punctajul comun. Punctajele cunoscute sub ${M} sunt șase: $${sorted(low).join(';\\ ')}$. Dacă $x > ${M}$, pe pozițiile 6 și 7 sunt $${Math.max(...low)}$ și $x$.`, show(`\\frac{${Math.max(...low)} + x}{2} = ${M} \\Rightarrow x = ${x}`), `Răspuns: **${letter}**.`),
      noFig: true,
      verify: () => {
        const found = range(0, 100).filter((v) => median([...known, v, v, v, v]) === M)
        return found.length === 1 && found[0] === x
      },
    }
  }
}

/** p. 58, ex. 6d */
export function dtConsecutive(rng: Rng): Made {
  const n = pick(rng, [9, 11, 13, 15]), M = int(rng, 50, 92)
  const [opts, letter] = choice(rng, M, [M - 2, M - 1, M + 4, M + 1, M - 5])
  return {
    text: lines(`La un test, ${de(n)} elevi obțin punctaje exprimate prin numere naturale consecutive. După ce se adaugă și punctajul (număr natural) al încă unui elev, mediana celor ${de(n + 1)} punctaje este ${M}.`, `Ce punctaj a obținut ultimul elev? ${opts}.`),
    solution: lines(`Fie punctajele $a, a + 1, \\ldots, a + ${n - 1}$, cu mijlocul $a + ${(n - 1) / 2}$.`, 'Dacă punctajul nou diferă de mijloc, pe pozițiile din mijloc ajung două numere consecutive, iar mediana nu este număr natural.', `Deci punctajul nou este egal cu mijlocul șirului și cu mediana: **${M}** (varianta ${letter}).`),
    noFig: true,
    verify: () => {
      const found = new Set<number>()
      for (let a = 1; a <= 110; a++) for (let x = 0; x <= 130; x++) if (median([...range(a, a + n - 1), x]) === M) found.add(x)
      return found.size === 1 && found.has(M)
    },
  }
}

/** p. 58, ex. 7 */
export function dtRunTime(rng: Rng): Made {
  for (;;) {
    const t = sorted(distinct(rng, 5, 42, 66))
    const x = int(rng, t[1] + 1, t[3] - 1)
    if (x === t[2] || (t[2] + x) % 2 === 0) continue
    const M = (t[2] + x) / 2, given = shuffle(rng, t)
    return {
      text: `Raul se antrenează pentru cursa de 200 m. În primele cinci zile, cei mai buni timpi ai săi au fost: ${given.join(' s, ')} s. Ce timp trebuie să scoată în a șasea zi, astfel încât mediana celor șase timpi să fie ${m$(M)} secunde?`,
      solution: lines(`Timpii ordonați: $${t.join(';\\ ')}$. Cu al șaselea timp, $x$, mediana este media valorilor de pe pozițiile 3 și 4. Pentru $${t[1]} < x < ${t[3]}$, acestea sunt $${t[2]}$ și $x$.`, show(`\\frac{${t[2]} + x}{2} = ${dec(M)} \\Rightarrow x = ${x}\\text{ s}`)),
      noFig: true,
      verify: () => {
        const found = range(1, 100).filter((v) => median([...given, v]) === M)
        return found.length === 1 && found[0] === x
      },
    }
  }
}

/** p. 58, ex. 8 */
export function dtPrices(rng: Rng): Made {
  const p = [19, 29, 39, 49, 69, 99]
  for (;;) {
    const f = p.map(() => 2 * int(rng, 1, 4))
    const all = expand(p, f), n = all.length, s = sum(all)
    if ((s * 100) % n || modes(all).length > 1) continue
    const mean = s / n, med = median(all), mode = modes(all)[0]
    return {
      text: lines(`Prețurile celor mai populare ${de(n)} cărți ale lunii dintr-o librărie sunt date în tabel.`, 'Aflați media, mediana și modul prețurilor.'),
      solution: lines(show(`\\overline{x} = \\frac{${p.map((x, i) => `${f[i]} \\cdot ${x}`).join(' + ')}}{${n}} = \\frac{${s}}{${n}} = ${dec(mean)}\\text{ lei}`), `Sunt ${de(n)} valori; cele din mijloc (pozițiile ${n / 2} și ${n / 2 + 1}) dau mediana: $${dec(med)}$ lei.`, `Modul este prețul cel mai des întâlnit: ${mode} lei.`),
      fig: table([['preț (lei)', ...p.map(String)], ['număr titluri', ...f.map(String)]], { cell: 40, first: 100 }),
      verify: () => near(sum(all.map((x) => x - mean)), 0) && isMedian(all, med) && p.every((x) => x === mode || count(all, x) < count(all, mode)),
    }
  }
}

// ---------- Consolidare ----------

/** p. 59, ex. 9a */
export function dtAddForMedian(rng: Rng): Made {
  for (;;) {
    const [a, b, c] = sorted(distinct(rng, 3, 30, 70))
    const M = int(rng, a + 1, b - 1 > a ? b - 1 : a + 1), x = 2 * M - b
    if (b - a < 4 || x <= a || x >= b || 2 * M === a + b) continue
    return {
      text: `Adăugați un număr la setul de date $${shuffle(rng, [a, b, c]).join(';\\ ')}$ astfel încât mediana să devină ${M}.`,
      solution: lines(`Cu patru valori, mediana este media celor două din mijloc. Pentru $${a} < x < ${b}$ acestea sunt $x$ și $${b}$:`, show(`\\frac{x + ${b}}{2} = ${M} \\Rightarrow x = ${x}`)),
      noFig: true,
      verify: () => {
        const found = range(-100, 200).filter((v) => median([a, b, c, v]) === M)
        return found.length === 1 && found[0] === x
      },
    }
  }
}

/** p. 59, ex. 9b */
export function dtRemoveForMode(rng: Rng): Made {
  const v = distinct(rng, 6, 40, 80)
  const [keep, drop] = v
  const l = shuffle(rng, [...v, keep, drop])
  return {
    text: `Eliminați un număr din setul de date $${l.join(';\\ ')}$ astfel încât setul să aibă un singur mod, egal cu ${keep}.`,
    solution: lines(`Valorile $${keep}$ și $${drop}$ apar de câte două ori, celelalte o dată.`, `Eliminăm o valoare egală cu **${drop}**: rămâne singurul mod $${keep}$.`),
    noFig: true,
    verify: () => {
      const good = asc(l.filter((_, i) => {
        const r = l.filter((_, j) => j !== i)
        return modes(r).length === 1 && modes(r)[0] === keep
      }))
      return good.length === 1 && good[0] === drop
    },
  }
}

/** p. 59, ex. 10 */
export function dtConsecutiveMean(rng: Rng): Made {
  const n = pick(rng, [6, 8, 10, 12, 14]), a = int(rng, 3, 60)
  const m = a + (n - 1) / 2, big = a + n - 1
  return {
    text: `Media unui set de ${de(n)} numere naturale consecutive este ${m$(m)}. Determinați cel mai mare număr din set.`,
    solution: lines('Media numerelor consecutive este media dintre primul și ultimul. Fie $a$ primul număr:', show(`\\frac{a + (a + ${n - 1})}{2} = ${dec(m)} \\Rightarrow a = ${a}`), `Cel mai mare număr este $${a} + ${n - 1} = ${big}$.`),
    noFig: true,
    verify: () => near(sum(range(big - n + 1, big)) / n, m),
  }
}

/** p. 59, ex. 11 */
export function dtShots(rng: Rng): Made {
  for (;;) {
    const [lo, lo2, mid, up, up2, top] = sorted(distinct(rng, 6, 3, 18))
    // the mode appears three times, another value twice; the median is the mode
    const l = [lo, lo2, mid, mid, mid, up, up, up2, top]
    const s = sum(l)
    if (s % 9 || median(l) !== mid || up - mid < 2) continue
    const m = s / 9, given = shuffle(rng, l)
    return {
      text: lines(`Numărul șuturilor la poartă ale unei echipe de fotbal în primele nouă etape a fost: ${given.join(', ')}.`, 'a) Calculați media, mediana și modul.', 'b) Câte șuturi ar trebui să aibă echipa în etapa a zecea pentru ca: i) media să rămână aceeași; ii) mediana să rămână aceeași?', 'c) Câte șuturi ar trebui să aibă în etapele a zecea și a unsprezecea pentru ca setul să aibă un singur mod, diferit de cel de după nouă etape?'),
      solution: lines(`a) Media: $\\frac{${s}}{9} = ${m}$. Ordonate: $${l.join(';\\ ')}$, deci mediana este $${mid}$, iar modul este $${mid}$.`, `b) i) Exact cât media: $${m}$ șuturi. ii) Orice număr natural $x \\le ${mid}$ (pozițiile 5 și 6 sunt atunci ocupate de $${mid}$).`, `c) Valoarea $${mid}$ apare de 3 ori, iar $${up}$ de 2 ori. Trebuie ca în ambele etape să fie câte $${up}$ șuturi, ca $${up}$ să apară de 4 ori.`),
      noFig: true,
      verify: () => {
        const keepMean = range(0, 60).filter((x) => near((s + x) / 10, m))
        const keepMedian = range(0, 60).filter((x) => median([...l, x]) === mid)
        const pairs = range(0, 40).flatMap((x) => range(x, 40).map((y) => [x, y])).filter(([x, y]) => {
          const t = modes([...l, x, y])
          return t.length === 1 && t[0] !== mid
        })
        return keepMean.length === 1 && keepMean[0] === m && keepMedian.join() === range(0, mid).join() && pairs.length === 1 && pairs[0][0] === up && pairs[0][1] === up
      },
    }
  }
}

/** p. 59, ex. 12 */
export function dtOrders(rng: Rng): Made {
  const target = 5 * int(rng, 8, 18)
  const d = range(1, 3).map(() => target + int(rng, -9, 6))
  const rest = 5 * target - sum(d)
  return {
    text: `Un restaurant își propune, pentru săptămâna lucrătoare (5 zile), o medie de ${de(target)} comenzi pe zi. Luni s-au primit ${de(d[0])} comenzi, marți ${d[1]}, iar miercuri ${d[2]}. Câte comenzi trebuie să primească în total în ultimele două zile pentru a atinge ținta?`,
    solution: lines(show(`5 \\cdot ${target} = ${5 * target}`), show(`${5 * target} - (${d.join(' + ')}) = ${rest}`), `Sunt necesare ${de(rest)} comenzi.`),
    noFig: true,
    verify: () => (sum(d) + rest) / 5 === target,
  }
}

/** p. 59, ex. 13 */
export function dtMissingTest(rng: Rng): Made {
  for (;;) {
    const m = int(rng, 28, 37), known = range(1, 5).map(() => int(rng, 25, 40))
    const x = 6 * m - sum(known)
    if (x < 20 || x > 40) continue
    return {
      text: `Elena are, la șase teste, un punctaj mediu de ${de(m)} puncte din 40 posibile. Ea găsește numai cinci dintre teste, cu punctajele ${known.join(', ')}. Ce punctaj a obținut la testul lipsă?`,
      solution: lines(show(`\\text{Suma celor 6 punctaje: } 6 \\cdot ${m} = ${6 * m}`), show(`x = ${6 * m} - ${sum(known)} = ${x}`)),
      noFig: true,
      verify: () => (sum(known) + x) / 6 === m,
    }
  }
}

/** p. 59, ex. 14 */
export function dtChangeThree(rng: Rng): Made {
  for (;;) {
    const s = int(rng, 40, 100)
    const a = int(rng, 10, 60), b = int(rng, 5, 30) + 0.5, c = int(rng, 20, 120) + 0.5
    const total = s + a - b + c
    if (s % 3 === 0 || total % 3) continue
    const whole = Math.floor(s / 3), rep = s % 3 === 1 ? 3 : 6
    return {
      text: `Media aritmetică a trei numere este $${whole}{,}(${rep})$. Dacă primul număr se mărește cu ${de(a)}, al doilea se micșorează cu ${m$(b)}, iar al treilea se mărește cu ${m$(c)}, cât devine media aritmetică a celor trei numere?`,
      solution: lines(show(`S = 3 \\cdot ${whole}{,}(${rep}) = 3 \\cdot \\frac{${s}}{3} = ${s}`), show(`S' = ${s} + ${a} - ${dec(b)} + ${dec(c)} = ${dec(total)}`), show(`m' = \\frac{${dec(total)}}{3} = ${dec(total / 3)}`)),
      noFig: true,
      verify: () => near((whole + rep / 9) * 3 + a - b + c, total),
    }
  }
}

/** p. 59, ex. 15 */
export function dtFourNumbers(rng: Rng): Made {
  for (;;) {
    const x = int(rng, 8, 50), d = 2 * int(rng, 3, 15)
    const l = [x, x + d, 2 * x, x + d / 2]
    if (sum(l) % 4) continue
    const m = sum(l) / 4
    return {
      text: `Media aritmetică a patru numere este ${m}. Determinați numerele, știind că al doilea este cu ${d} mai mare decât primul, al treilea este dublul primului, iar al patrulea este egal cu media aritmetică a primelor două.`,
      solution: lines(`Fie $x$ primul număr. Celelalte sunt $x + ${d}$, $2x$ și $x + ${d / 2}$.`, show(`x + (x + ${d}) + 2x + (x + ${d / 2}) = 4 \\cdot ${m}`), show(`5x + ${(3 * d) / 2} = ${4 * m} \\Rightarrow x = ${x}`), `Numerele sunt: $${l.join(';\\ ')}$.`),
      noFig: true,
      verify: () => sum(l) / 4 === m && l[1] - l[0] === d && l[2] === 2 * l[0] && l[3] === (l[0] + l[1]) / 2,
    }
  }
}

/** p. 59, ex. 16 */
export function dtTwoLots(rng: Rng): Made {
  for (;;) {
    const a = pick(rng, [10, 12, 15, 20]), b = pick(rng, [24, 25, 30, 36, 40])
    const m1 = int(rng, 400, 520), m2 = int(rng, 400, 520)
    const s = a * m1 + b * m2
    if (m1 === m2 || s % (a + b)) continue
    const m = s / (a + b) / 10
    return {
      text: `La un control de calitate se evaluează ${de(a)} produse dintr-un lot, care obțin o medie de ${m$(m1 / 10)} puncte, și ${de(b)} produse identice din alt lot, cu o medie de ${m$(m2 / 10)} puncte. Care este media tuturor celor ${de(a + b)} produse evaluate?`,
      solution: lines(show(`\\overline{x} = \\frac{${a} \\cdot ${dec(m1 / 10)} + ${b} \\cdot ${dec(m2 / 10)}}{${a + b}} = \\frac{${dec(s / 10)}}{${a + b}} = ${dec(m)}`)),
      noFig: true,
      verify: () => near(sum(expand([m1 / 10, m2 / 10], [a, b])) / (a + b), m),
    }
  }
}

const DAYS = ['Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă', 'Duminică']

/** p. 59, ex. 17 */
export function dtCinema(rng: Rng): Made {
  for (;;) {
    const v = DAYS.map(() => 10 * int(rng, 1, 6))
    const n = sum(v)
    if (n !== 200 && n !== 250 && n !== 300) continue
    const thu = reduce(v[3], n), pl = int(rng, 12, 18), pw = pl + pick(rng, [4, 5, 7])
    const money = sum(v.slice(0, 5)) * pl + (v[5] + v[6]) * pw
    const pct = (v[1] * 100) / n, mean = Math.round((n * 100) / 7) / 100
    return {
      text: lines('Diagrama arată biletele vândute într-o săptămână de un cinematograf.', 'a) Aflați numărul total al biletelor vândute.', 'b) Ce procent din total reprezintă biletele vândute marți (rotunjit la sutimi, dacă e cazul)?', 'c) Calculați numărul mediu de bilete vândute zilnic (rotunjit la sutimi).', 'd) Care este probabilitatea ca un bilet ales la întâmplare să fi fost vândut joi?', `e) Ce sumă s-a încasat, dacă de luni până vineri un bilet costă ${de(pl)} lei, iar sâmbătă și duminică ${de(pw)} lei?`),
      solution: lines(`a) $${v.join(' + ')} = ${n}$.`, `b) $\\frac{${v[1]}}{${n}} \\cdot 100\\% ${near(pct, Math.round(pct * 100) / 100) ? '=' : '\\approx'} ${dec(Math.round(pct * 100) / 100)}\\%$.`, `c) $\\frac{${n}}{7} \\approx ${dec(mean)}$.`, `d) $p = \\frac{${v[3]}}{${n}} = ${frac(...thu)}$.`, `e) $${sum(v.slice(0, 5))} \\cdot ${pl} + ${v[5] + v[6]} \\cdot ${pw} = ${money}$ lei.`),
      fig: barChart(DAYS, v, 10, { w: 440 }),
      verify: () => money === sum(v.map((x, i) => x * (i < 5 ? pl : pw))) && near(thu[0] / thu[1], v[3] / n) && Math.abs(mean - n / 7) < 0.005,
    }
  }
}

/** p. 60, ex. 18a */
export function dtPairMeans(rng: Rng): Made {
  for (;;) {
    const v = distinct(rng, 3, 10, 99)
    const [a, b, c] = v
    if ((a + b) % 2 || (a + c) % 2) continue
    const m = sorted([(a + b) / 2, (a + c) / 2, (b + c) / 2])
    const s = sum(m), found = sorted(m.map((x) => s - 2 * x))
    return {
      text: `Determinați un set de trei numere, știind că mediile aritmetice ale lor, luate câte două, sunt ${m[0]}, ${m[1]} și ${m[2]}.`,
      solution: lines(`Fie numerele $a, b, c$. Avem $a + b = ${2 * m[0]}$, $a + c = ${2 * m[1]}$, $b + c = ${2 * m[2]}$. Adunând: $2(a + b + c) = ${2 * s}$, deci $a + b + c = ${s}$.`, `Scăzând pe rând cele trei sume obținem numerele $${found.join(';\\ ')}$.`),
      noFig: true,
      verify: () => {
        const [x, y, z] = found
        return sorted([(x + y) / 2, (x + z) / 2, (y + z) / 2]).join() === m.join()
      },
    }
  }
}

/** p. 60, ex. 18b */
export function dtTripleMeans(rng: Rng): Made {
  for (;;) {
    const v = sorted(distinct(rng, 4, 12, 90))
    const s = sum(v)
    if (v.some((x) => (s - x) % 3) || s % 4) continue
    const means = sorted(v.map((x) => (s - x) / 3))
    const t = sum(means)
    const mean = t / 4, med = (v[1] + v[2]) / 2, a = v[3] - v[0]
    return {
      text: `Mediile aritmetice ale câte trei numere dintr-un set de patru numere sunt ${means.join(', ')}. Aflați media, mediana și amplitudinea setului.`,
      solution: lines(`Fiecare număr apare în trei dintre cele patru sume, deci $3S = 3(${means.join(' + ')})$, adică $S = ${t}$.`, `Fiecare număr este $S - 3m_i$: numerele sunt $${v.join(';\\ ')}$.`, `Media: $\\frac{${t}}{4} = ${dec(mean)}$. Mediana: $\\frac{${v[1]} + ${v[2]}}{2} = ${dec(med)}$. Amplitudinea: $${v[3]} - ${v[0]} = ${a}$.`),
      noFig: true,
      verify: () => sorted(v.map((_, i) => sum(v.filter((_, j) => j !== i)) / 3)).join() === means.join() && isMedian(v, med) && near(mean * 4, sum(v)),
    }
  }
}

/** Horizontal bars, one for each name, listed from the top; a vertical grid every 2. */
function sideChart(names: string[], values: number[]): Fig {
  const ox = 56, rh = 22, unit = 30, top = 2 * Math.ceil(Math.max(...values) / 2)
  const w = ox + top * unit + 20, bottom = names.length * rh + 6
  const grid = range(1, top / 2).map((i) => `M${ox + 2 * i * unit} 4 L${ox + 2 * i * unit} ${bottom}`)
  return {
    w, h: bottom + 20, p: {},
    path: [
      { d: grid.join(' '), dashed: true },
      ...values.map((v, i) => ({ d: `M${ox} ${i * rh + 9} h${v * unit} v12 h${-v * unit} Z`, hatch: true })),
      { d: `M${ox} 4 L${ox} ${bottom} L${w - 8} ${bottom}` },
    ],
    t: [
      ...names.map((s, i) => ({ at: [ox - 6, i * rh + 19] as Pt, s, size: 11, anchor: 'end' as const })),
      ...range(0, top / 2).map((i) => ({ at: [ox + 2 * i * unit, bottom + 14] as Pt, s: String(2 * i), size: 11 })),
    ],
  }
}

/** p. 60, ex. 19 */
export function dtGradeBars(rng: Rng): Made {
  const g = [3, 4, 5, 6, 7, 8, 9, 10]
  for (;;) {
    const f = g.map(() => int(rng, 1, 6))
    const n = sum(f), s = sum(g.map((x, i) => x * f[i]))
    if (![20, 25].includes(n) || (s * 100) % n) continue
    const hi = int(rng, 6, 9), lo = int(rng, 4, 5)
    const seven = sum(f.slice(hi - 3)), five = sum(f.slice(lo - 3)), pct = (five * 100) / n
    return {
      text: lines('Diagrama arată notele obținute de elevii unei clase la un test (numărul elevilor pentru fiecare notă).', 'a) Câți elevi are clasa?', `b) Câți elevi au obținut cel puțin nota ${hi}?`, 'c) Calculați media clasei.', `d) Ce procent din elevi au note mai mari sau egale cu ${lo}?`),
      solution: lines(`a) $${f.join(' + ')} = ${n}$ elevi (de la nota 3 la nota 10).`, `b) $${f.slice(hi - 3).join(' + ')} = ${seven}$.`, `c) $\\frac{${g.map((x, i) => `${f[i]} \\cdot ${x}`).join(' + ')}}{${n}} = \\frac{${s}}{${n}} = ${dec(s / n)}$.`, `d) $\\frac{${five}}{${n}} \\cdot 100\\% = ${dec(pct)}\\%$.`),
      fig: sideChart([...g].reverse().map((x) => `Nota ${x}`), [...f].reverse()),
      verify: () => {
        const all = expand(g, f)
        return all.length === n && all.filter((x) => x >= hi).length === seven && near(sum(all) / all.length, s / n) && near((all.filter((x) => x >= lo).length / n) * 100, pct)
      },
    }
  }
}

/** p. 60, ex. 20 */
export function dtGradeList(rng: Rng): Made {
  for (;;) {
    const l = range(1, pick(rng, [20, 24, 25])).map(() => int(rng, 4, 10))
    const n = l.length, s = sum(l)
    if ((s * 100) % n || modes(l).length > 1) continue
    const med = median(l), mode = modes(l)[0]
    return {
      text: lines(`La un test, elevii unei clase a VIII-a au obținut notele: ${l.join(', ')}.`, 'a) Care este media clasei?', 'b) Aflați mediana și modul setului de note.'),
      solution: lines(`Frecvențele: ${asc(l).map((v) => `nota ${v}: ${count(l, v)}`).join('; ')} (în total ${de(n)} elevi).`, `a) $\\overline{x} = \\frac{${s}}{${n}} = ${dec(s / n)}$.`, `b) Cele din mijloc, în ordine crescătoare, dau mediana $${dec(med)}$. Modul (nota cea mai frecventă) este $${mode}$.`),
      noFig: true,
      verify: () => near(sum(l.map((x) => x - s / n)), 0) && isMedian(l, med) && asc(l).every((v) => v === mode || count(l, v) < count(l, mode)),
    }
  }
}

/** p. 60, ex. 21 */
export function dtAddValue(rng: Rng): Made {
  for (;;) {
    const M = int(rng, 6, 12), a = M - int(rng, 2, 4), b = M - int(rng, 1, 2), c = M + int(rng, 1, 3), d = c + int(rng, 1, 3)
    const l = [a, b, M, M, c, d]
    if (b <= a || sum(l) !== 6 * M) continue
    const t = M + int(rng, 1, 3), x = 7 * t - 6 * M
    if (x <= d) continue
    return {
      text: lines(`Un set de date conține valorile $${l.join(';\\ ')}$.`, 'a) Calculați modul, mediana și media setului.', `b) Se adaugă o valoare astfel încât noul set să aibă media ${t}. Arătați că mediana și modul rămân aceleași.`),
      solution: lines(`a) Modul este $${M}$, mediana $\\frac{${M} + ${M}}{2} = ${M}$, media $\\frac{${6 * M}}{6} = ${M}$.`, `b) $\\frac{${6 * M} + x}{7} = ${t} \\Rightarrow x = ${x}$.`, `În setul $${[...l, x].join(';\\ ')}$ valoarea din mijloc (a patra) este $${M}$, iar $${M}$ apare în continuare cel mai des.`),
      noFig: true,
      verify: () => median(l) === M && modes(l).join() === String(M) && sum(l) / 6 === M && (sum(l) + x) / 7 === t && median([...l, x]) === M && modes([...l, x]).join() === String(M),
    }
  }
}

/** p. 60, ex. 22 */
export function dtNewGrade(rng: Rng): Made {
  for (;;) {
    const n = pick(rng, [3, 4, 5]), m = int(rng, 4, 9), g = int(rng, 4, 10)
    const s = n * m + g
    if (g === m || (s * 100) % (n + 1)) continue
    const r = s / (n + 1)
    return {
      text: `Marcel are ${n} note la biologie, cu media ${m}. El mai obține nota ${g}. Ce medie aritmetică vor avea cele ${n + 1} note?`,
      solution: lines(show(`\\text{Suma primelor note: } ${n} \\cdot ${m} = ${n * m}`), show(`\\overline{x} = \\frac{${n * m} + ${g}}{${n + 1}} = ${dec(r)}`)),
      noFig: true,
      verify: () => near(sum([...Array.from({ length: n }, () => m), g]) / (n + 1), r),
    }
  }
}

/** p. 60, ex. 23a, c */
export function dtMessages(rng: Rng): Made {
  const v = range(0, 10)
  for (;;) {
    const f = v.map((i) => 2 * int(rng, 1, i > 8 ? 3 : 8))
    if (sum(f) !== 100 || modes(expand(v, f)).length > 1) continue
    const all = expand(v, f), s = sum(all), med = median(all), mode = modes(all)[0]
    const k = int(rng, 2, 9), atLeast = sum(f.slice(k))
    return {
      text: lines('Tabelul arată numărul de SMS-uri trimise zilnic de 100 de adolescenți.', 'a) Determinați media, mediana și modul acestui set de date.', `b) Ce procent dintre adolescenți trimit cel puțin ${k} SMS-uri pe zi?`),
      solution: lines(`a) Media: $\\frac{${v.map((x) => `${x} \\cdot ${f[x]}`).join(' + ')}}{100} = \\frac{${s}}{100} = ${dec(s / 100)}$.`, `Mediana este media valorilor de pe pozițiile 50 și 51 (folosim frecvențele cumulate): $\\frac{${all[49]} + ${all[50]}}{2} = ${dec(med)}$.`, `Modul (frecvența cea mai mare, ${f[mode]}) este $${mode}$.`, `b) $${f.slice(k).join(' + ')} = ${atLeast}$ adolescenți din 100, adică $${atLeast}\\%$.`),
      fig: table([['SMS-uri', ...v.map(String)], ['adolescenți', ...f.map(String)]], { cell: 32, first: 90 }),
      verify: () => all.filter((x) => x >= k).length === atLeast && all.length === 100 &&isMedian(all, med) && f[mode] === Math.max(...f) && near(sum(all) / 100, s / 100),
    }
  }
}

/** p. 60, ex. 24 */
export function dtSalaries(rng: Rng): Made {
  for (;;) {
    const boss = 100 * int(rng, 90, 150)
    const rest = range(1, 9).map(() => 200 * int(rng, 15, 24))
    const l = sorted([boss, ...rest]).reverse()
    const mean = sum(l) / 10, med = median(l)
    if (mean - med < 500) continue
    return {
      text: lines(`Angajații unei firme au următoarele salarii lunare (în lei): ${l.join(', ')}.`, 'Calculați media și mediana salariilor. Care dintre ele descrie mai bine salariul obișnuit din firmă? Justificați.'),
      solution: lines(`Media: $\\frac{${sum(l)}}{10} = ${dec(mean)}$ lei. Mediana: $\\frac{${l[4]} + ${l[5]}}{2} = ${dec(med)}$ lei.`, `**Mediana**: media este ridicată mult de salariul de ${de(boss)} lei, iar ${de(l.filter((x) => x < mean).length)} din cei 10 angajați câștigă sub medie.`),
      noFig: true,
      verify: () => isMedian(l, med) && near(mean * 10, sum(l)) && mean > med,
    }
  }
}

/** p. 60, ex. 25 */
export function dtParking(rng: Rng): Made {
  const names = ['L', 'Ma', 'Mi', 'J', 'V', 'S', 'D']
  const full = ['luni', 'marți', 'miercuri', 'joi', 'vineri', 'sâmbătă', 'duminică']
  const v = names.map(() => 10 * int(rng, 1, 5))
  const n = sum(v)
  const k = 10 * int(rng, 5, Math.floor(n / 10) - 1)
  const cum = v.map((_, i) => sum(v.slice(0, i + 1)))
  const day = cum.findIndex((c) => c >= k)
  const mean = Math.round(n / 7)
  return {
    text: lines('Diagrama arată câte autoturisme au intrat într-o parcare în fiecare zi a unei săptămâni (de luni, L, până duminică, D).', `a) În ce zi a intrat în parcare a ${k}-a mașină?`, 'b) Calculați, rotunjit la cel mai apropiat întreg, câte mașini au intrat în medie pe zi.'),
    solution: lines(`a) Numărăm cumulat: ${cum.map((c, i) => `${names[i]}: ${c}`).join('; ')}. A ${k}-a mașină a intrat **${full[day]}**.`, `b) $\\frac{${n}}{7} \\approx ${mean}$ mașini.`),
    fig: barChart(names, v, 10, { w: 340 }),
    verify: () => {
      const order = expand(range(0, 6), v)
      return order[k - 1] === day && Math.abs(n / 7 - mean) <= 0.5
    },
  }
}

// ---------- Aprofundare ----------

/** p. 61, ex. 26 */
export function dtCandy(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 2, 8), b = 10 - a, p = int(rng, 60, 120), q = int(rng, 60, 120)
    if (p === q) continue
    const s = a * p + b * q, r = s / 100
    return {
      text: `O vânzătoare a amestecat din greșeală ${a} kg de bomboane de ${m$(p / 10)} lei/kg cu ${b} kg de bomboane de ${m$(q / 10)} lei/kg. Cu ce preț trebuie să vândă un kilogram de amestec, ca să încaseze în total aceeași sumă ca în cazul în care le-ar fi vândut separat?`,
      solution: lines(show(`\\overline{p} = \\frac{${a} \\cdot ${dec(p / 10)} + ${b} \\cdot ${dec(q / 10)}}{${a} + ${b}} = \\frac{${dec(s / 10)}}{10} = ${dec(r)}\\text{ lei/kg}`)),
      noFig: true,
      verify: () => near(r * (a + b), a * (p / 10) + b * (q / 10)),
    }
  }
}

/** p. 61, ex. 27a */
export function dtDecimalGrades(rng: Rng): Made {
  for (;;) {
    const base = distinct(rng, 4, 50, 99)
    const l = shuffle(rng, [...base, base[0]])
    const s = sum(l)
    if (s % 5) continue
    const g = l.map((x) => x / 10), mean = s / 50, med = median(l) / 10, mode = base[0] / 10
    return {
      text: `Cinci elevi au obținut la testul de geografie notele: ${g.map(m$).join('; ')}. Aflați media, mediana, modul și amplitudinea notelor.`,
      solution: lines(`Media: $\\frac{${g.map(dec).join(' + ')}}{5} = \\frac{${dec(s / 10)}}{5} = ${dec(mean)}$.`, medianSteps(g), `Modul: $${dec(mode)}$. Amplitudinea: $${dec(Math.max(...g))} - ${dec(Math.min(...g))} = ${dec(amplitude(l) / 10)}$.`),
      noFig: true,
      verify: () => near(sum(g) / 5, mean) && isMedian(g, med) && count(g, mode) === 2 && near(Math.max(...g) - Math.min(...g), amplitude(l) / 10),
    }
  }
}

/** p. 61, ex. 27b */
export function dtAges(rng: Rng): Made {
  for (;;) {
    const l = distinct(rng, 8, 24, 58)
    const s = sum(l), mean = s / 8, med = median(l)
    if (s % 4 || near(mean, med)) continue
    return {
      text: `Într-un birou lucrează opt angajați, cu vârstele de ${l.slice(0, 7).join(', ')} și ${de(l[7])} ani. Comparați vârsta medie cu mediana vârstelor.`,
      solution: lines(`Media: $\\frac{${s}}{8} = ${dec(mean)}$.`, medianSteps(l), `Media este **mai ${mean < med ? 'mică' : 'mare'}** decât mediana: $${dec(mean)} ${mean < med ? '<' : '>'} ${dec(med)}$.`),
      noFig: true,
      verify: () => isMedian(l, med) && near(mean * 8, sum(l)),
    }
  }
}

/** p. 61, ex. 28 */
export function dtBaskets(rng: Rng): Made {
  const v = range(1, 9)
  for (;;) {
    const f = v.map((k) => (k === 1 ? 0 : int(rng, 1, 4)))
    const x = int(rng, 2, 9)
    f[5] = x
    const n = sum(f), s = sum(v.map((k, i) => k * f[i]))
    const good = sum(f.slice(4))
    if ((s * 10) % n || (good * 100) % n) continue
    const mean = s / n, pct = (good * 100) / n
    const known = n - x, knownSum = s - 6 * x
    if (near(mean, 6)) continue
    return {
      text: lines('Tabelul arată câte coșuri au înscris, din 9 aruncări, participanții la selecția echipei de baschet a școlii.', `a) Aflați $x$, știind că media numărului de coșuri înscrise a fost ${m$(mean)}.`, 'b) Ce procent dintre jucători au rezultate satisfăcătoare (cel puțin 5 coșuri înscrise)?'),
      solution: lines(`a) Sunt $${known} + x$ jucători și $${knownSum} + 6x$ coșuri:`, show(`\\frac{${knownSum} + 6x}{${known} + x} = ${dec(mean)} \\Rightarrow x = ${x}`), `b) $\\frac{${good}}{${n}} \\cdot 100\\% = ${dec(pct)}\\%$.`),
      fig: table([['coșuri înscrise', ...v.map(String)], ['număr jucători', ...f.map((c, i) => (i === 5 ? 'x' : String(c)))]], { cell: 32, first: 110 }),
      verify: () => {
        const found = range(0, 200).filter((t) => near((knownSum + 6 * t) / (known + t), mean))
        const all = expand(v, f)
        return found.length === 1 && found[0] === x && near((all.filter((k) => k >= 5).length / all.length) * 100, pct)
      },
    }
  }
}

/** p. 61, ex. 29 */
export function dtSixPupils(rng: Rng): Made {
  const names = ['Maria', 'Ioana', 'Anda', 'Cristi', 'Sorin', 'Vali']
  for (;;) {
    const l = names.map(() => int(rng, 4, 10))
    const s = sum(l), odd = l.filter((x) => x % 2), y = int(rng, l[0] + 1, 10)
    const t = s - l[0] + y
    if (l[0] >= 10 || s % 3 || odd.length < 2 || (sum(odd) * 100) % odd.length || t % 3) continue
    const mean = s / 6, oddMean = sum(odd) / odd.length, target = t / 6
    return {
      text: lines('Tabelul arată notele obținute de șase elevi la un test.', 'a) Determinați media aritmetică a notelor.', 'b) Determinați media aritmetică a notelor impare.', `c) Ce notă ar fi trebuit să obțină Maria pentru ca media celor șase elevi să fie ${m$(target)}?`),
      solution: lines(`a) $\\frac{${l.join(' + ')}}{6} = \\frac{${s}}{6} = ${dec(mean)}$.`, `b) $\\frac{${odd.join(' + ')}}{${odd.length}} = ${dec(oddMean)}$.`, `c) Ceilalți au în total $${s - l[0]}$ puncte, deci nota Mariei este $6 \\cdot ${dec(target)} - ${s - l[0]} = ${y}$.`),
      fig: table([['prenume', ...names], ['nota', ...l.map(String)]], { cell: 54, first: 70 }),
      verify: () => {
        const found = range(1, 10).filter((g) => near(sum([g, ...l.slice(1)]) / 6, target))
        return found.length === 1 && found[0] === y && near(sum(l) / 6, mean)
      },
    }
  }
}

const FILLS = ['url(#hatch)', '#111', '#fff', '#999']
const COMPANIES = ['A', 'B', 'C', 'D']

/** Four bars side by side over each value, one for each company, with a legend above. */
function groupChart(names: string[], data: number[][]): Fig {
  const ox = 34, gap = 68, bw = 13, unit = 11, top = 2 * Math.ceil(Math.max(...data.flat()) / 2)
  const oy = 34 + top * unit, w = ox + gap * names.length + 8
  const Y = (v: number) => oy - v * unit
  const bar = (x: number, y: number, width: number, height: number, i: number) => ({ d: `M${x} ${y} h${width} v${height} h${-width} Z`, ...(i === 0 ? { hatch: true } : { fill: FILLS[i] }) })
  return {
    w, h: oy + 34, p: {},
    path: [
      { d: range(1, top / 2).map((i) => `M${ox} ${Y(2 * i)} L${w - 4} ${Y(2 * i)}`).join(' '), dashed: true },
      ...data.flatMap((company, i) => company.map((v, j) => bar(ox + gap * j + 8 + i * bw, Y(v), bw, v * unit, i))),
      ...data.map((_, i) => bar(ox + i * 100 + 10, 4, 14, 10, i)),
      { d: `M${ox} ${oy} L${w - 4} ${oy} M${ox} ${oy} L${ox} 24` },
    ],
    t: [
      ...range(0, top / 2).map((i) => ({ at: [ox - 5, Y(2 * i) + 4] as Pt, s: String(2 * i), size: 10, anchor: 'end' as const })),
      ...names.map((s, j) => ({ at: [ox + gap * j + 8 + 2 * bw, oy + 15] as Pt, s, size: 11 })),
      ...data.map((_, i) => ({ at: [ox + i * 100 + 30, 13] as Pt, s: `Compania ${COMPANIES[i]}`, size: 10, anchor: 'start' as const })),
      { at: [w / 2, oy + 30] as Pt, s: 'număr de drajeuri/cutie (pe verticală: număr de cutii)', size: 10 },
    ],
  }
}

/** p. 61–62, ex. 30 */
export function dtDragees(rng: Rng): Made {
  const v = range(47, 53)
  const box = (): number[] => {
    for (;;) {
      const f = v.map(() => int(rng, 2, 12))
      if (sum(f) === 40) return f
    }
  }
  const data = COMPANIES.map(box)
  const s = data.map((f) => sum(f.map((c, i) => c * v[i])))
  const who = int(rng, 0, 3), from = int(rng, 49, 52), k = sum(data[who].slice(from - 47)), pct = k * 2.5
  return {
    text: lines('Patru companii, A, B, C și D, vând cutii cu aproximativ 50 de drajeuri. Din fiecare companie s-au verificat câte 40 de cutii, iar rezultatele sunt date în graficul alăturat.', 'a) Pentru fiecare companie, scrieți câte cutii conțin 47, 48, …, 53 de drajeuri.', 'b) Calculați numărul mediu de drajeuri dintr-o cutie pentru fiecare companie.', `c) Ce procent dintre cutiile companiei ${COMPANIES[who]} conțin cel puțin ${from} de drajeuri?`),
    solution: lines('a) Citim din grafic numărul cutiilor cu 47, 48, …, 53 de drajeuri (totalul este 40 la fiecare):', ...data.map((f, i) => `${COMPANIES[i]}: ${f.join(', ')}.`), 'b)', ...data.map((f, i) => `${COMPANIES[i]}: $\\frac{${f.map((c, j) => `${c} \\cdot ${v[j]}`).join(' + ')}}{40} = \\frac{${s[i]}}{40} = ${dec(s[i] / 40)}$.`), `c) $\\frac{${k}}{40} \\cdot 100\\% = ${dec(pct)}\\%$.`),
    fig: groupChart(v.map(String), data),
    verify: () => near((expand(v, data[who]).filter((x) => x >= from).length / 40) * 100, pct) && data.every((f, i) => {
      const all = expand(v, f)
      return all.length === 40 && near(sum(all) / 40, s[i] / 40)
    }),
  }
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm33-data', joins: 'viii-data', label: '', topic: 'Algebră',
    forms: {
      1: [dtMeanList, dtMeanFractions, dtMeanRadicals, dtHeights, dtMeanChoice, dtTwoPlayers, dtMedianList, dtMedianFractions, dtMedianRadicals, dtCircleMedian, dtEqualScores, dtConsecutive, dtRunTime, dtPrices],
      2: [dtAddForMedian, dtRemoveForMode, dtConsecutiveMean, dtShots, dtOrders, dtMissingTest, dtChangeThree, dtFourNumbers, dtTwoLots, dtCinema, dtPairMeans, dtTripleMeans, dtGradeBars, dtGradeList, dtAddValue, dtNewGrade, dtMessages, dtSalaries, dtParking],
      3: [dtCandy, dtDecimalGrades, dtAges, dtBaskets, dtSixPupils, dtDragees],
    },
  },
]
