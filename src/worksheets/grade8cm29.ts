// Clubul matematicienilor VIII, part II, lesson I.1 (the quadratic equation), ex. 32–46, pp. 18–20; answers on
// pp. 136–137. Consolidare (32–38) = level 2, Aprofundare (39–46) = 3; "șapte stele" (47–53) are skipped.
// Book typo: p. 136, ex. 40b has x² − 6x − 1 in two places of the answer, the statement is x² − 6x + 1.
import { frac, gcd, int, nonZero, paren, pick, poly, reduce, shuffle, surd, de, type Rng } from './tex'
import type { Made } from './generators'
import { plane } from '../models/figure'
import { X, Z, asc, at, fr, lin, lines, mul, near, setOf, sgn, show, type Kind8 } from './alg8'

const items = (l: string[]) => l.map((t, i) => `${'abcd'[i]}) ${t}`)
/** A decimal as written in Romanian: 34{,}3 */
const dec = (n: number, d = 3) => String(Number(n.toFixed(d))).replace('.', '{,}')
/** The same outside math. */
const txt = (n: number, d = 3) => String(Number(n.toFixed(d))).replace('.', ',')
/** A fraction with its sign, after something: " + \frac{1}{2}". */
const plus = (p: number, q = 1) => {
  const f = frac(p, q)
  return f === '0' ? '' : f.startsWith('-') ? ` - ${f.slice(1)}` : ` + ${f}`
}
/** (x − p/q) */
const factor = (p: number, q: number) => (p === 0 ? 'x' : p % q === 0 ? `(x${plus(-p, q)})` : `\\left(x${plus(-p, q)}\\right)`)
/** (qx − p) with whole coefficients, for the root p/q in lowest terms. */
const whole = (p: number, q: number) => {
  const [n, d] = reduce(p, q)
  return n === 0 ? 'x' : `(${X([d, -n])})`
}

// ---------- level 2: Consolidare ----------

/** p. 18, ex. 32 a */
export function qpSameRoots(rng: Rng): Made {
  const r = nonZero(rng, -7, 7)
  let s = nonZero(rng, -7, 7)
  if (s === r || s === -r) s = Math.abs(r) === 7 ? 1 : Math.abs(r) + 1
  const k = pick(rng, [-5, -4, -3, -2, 2, 3, 4, 5]), c = nonZero(rng, -9, 9)
  const m = -k * (r + s) - c, n = -k * r * s
  const E: number[] = [1, -(r + s), r * s]
  const second = `${poly([[k, 'x^2']])} + (${lin(c, 'm')})x - n = 0`
  return {
    text: `Determinați numerele reale $m$ și $n$ pentru care ecuațiile $${X(E)} = 0$ și $${second}$ au aceleași soluții.`,
    solution: lines(
      `Prima ecuație: $${X(E)} = 0$ are soluțiile $${setOf(asc([r, s]))}$.`,
      `Ecuația a doua are aceleași soluții dacă este prima, înmulțită cu $${k}$:`,
      show(`${poly([[k, 'x^2']])} + (${lin(c, 'm')})x - n = ${k}(${X(E)}) = ${X(E.map((t) => k * t))}`),
      show(`${lin(c, 'm')} = ${-k * (r + s)} \\Rightarrow m = ${m}, \\qquad -n = ${k * r * s} \\Rightarrow n = ${n}`),
    ),
    verify: () => [r, s].every((x) => at(E, x) === 0 && k * x * x + (m + c) * x - n === 0),
    noFig: true,
  }
}

/** p. 18, ex. 32 b */
export function qpCommonRoot(rng: Rng): Made {
  for (;;) {
    const r = nonZero(rng, -6, 6), s = nonZero(rng, -6, 6), a = int(rng, 2, 4), c = nonZero(rng, -6, 6), e = nonZero(rng, -9, 9)
    if (r === s || r * s * a === e) continue
    const E = [1, -(r + s), r * s]
    const ms = [r, s].map((t) => reduce(a * t * t + e - c * t, t))
    const sorted = [...ms].sort((u, v) => u[0] / u[1] - v[0] / v[1])
    return {
      text: `Determinați numerele reale $m$ pentru care ecuațiile $${X(E)} = 0$ și $${a}x^2 - (${lin(c, 'm')})x${sgn(e)} = 0$ au o soluție comună.`,
      solution: lines(
        `Prima ecuație are soluțiile $${setOf(asc([r, s]))}$. Soluția comună este una dintre ele; o înlocuim în a doua ecuație.`,
        ...[r, s].map((t, i) => `$x = ${t}$: $${a * t * t} - ${paren(t)}(${lin(c, 'm')})${sgn(e)} = 0 \\Rightarrow m = ${frac(...ms[i])}$.`),
        `Așadar $m \\in ${setOf(sorted.map((f) => frac(...f)))}$.`,
      ),
      verify: () => [r, s].every((t, i) => near(a * t * t - (ms[i][0] / ms[i][1] + c) * t + e, 0) && at(E, t) === 0),
      noFig: true,
    }
  }
}

/** "metri" after a number: "de metri" for whole numbers from 20 on. */
const metres = (n: number) => (Number.isInteger(Number(n.toFixed(3))) && de(Math.round(n)).endsWith(' de') ? 'de metri' : 'metri')

/** p. 18, ex. 33 */
export function qpBall(rng: Rng): Made {
  const T = int(rng, 4, 12), t1 = int(rng, 1, Math.floor((T - 1) / 2)), t2 = T - t1
  const v = (49 * T) / 10, H = (49 * t1 * t2) / 10, top = (49 * T * T) / 40
  const yes = rng() < 0.4
  const G = yes ? Math.floor(top - int(rng, 1, 3)) : Math.ceil(top) + int(rng, 1, 15)
  const D = v * v - 19.6 * G
  return {
    text: lines(
      `O minge de tenis este propulsată vertical, de la sol, cu o viteză inițială de ${txt(v)} ${metres(v)} pe secundă. Distanța $d$ de la minge la pământ după $t$ secunde este dată de formula $d = -4{,}9t^2 + ${dec(v)}t$ (metri).`,
      ...items([
        `Determinați după câte secunde ajunge mingea la înălțimea de $${dec(H)}$ ${metres(H)}.`,
        'Aflați după câte secunde de la lansare revine mingea la sol.',
        `Stabiliți dacă mingea poate ajunge la $${G}$ ${metres(G)} deasupra solului.`,
      ]),
    ),
    solution: lines(
      `a) $-4{,}9t^2 + ${dec(v)}t = ${dec(H)}$. Împărțim cu $-4{,}9$: $t^2 - ${T}t + ${t1 * t2} = 0$, deci $t = ${t1}$ (în urcare) sau $t = ${t2}$ (în coborâre).`,
      `b) $-4{,}9t^2 + ${dec(v)}t = 0 \\Leftrightarrow -4{,}9t(t - ${T}) = 0$. Cum $t > 0$, mingea revine la sol după $${T}$ secunde.`,
      `c) $4{,}9t^2 - ${dec(v)}t + ${G} = 0$ are $\\Delta = ${dec(v)}^2 - 4 \\cdot 4{,}9 \\cdot ${G} = ${dec(D)}$. ${D > 0 ? `Cum $\\Delta > 0$, ecuația are soluții pozitive: da, mingea ajunge la ${de(G)} metri.` : `Cum $\\Delta < 0$, ecuația nu are soluții reale: nu, mingea nu ajunge la ${de(G)} metri.`}`,
    ),
    verify: () => {
      const d = (t: number) => -4.9 * t * t + v * t
      let max = 0
      for (let i = 0; i <= T * 1000; i++) max = Math.max(max, d(i / 1000))
      return near(d(t1), H) && near(d(t2), H) && near(d(T), 0) && max >= G === yes
    },
    noFig: true,
  }
}

/** p. 18, ex. 34: all lengths in decimetres inside */
export function qpGardenBorder(rng: Rng): Made {
  for (;;) {
    const l = 2 * int(rng, 10, 30), L = l + 2 * int(rng, 4, 20), d = int(rng, 3, 10), h = pick(rng, [5, 7.5, 8, 10])
    const V = ((4 * d * d + 2 * (L + l) * d) * h) / 10
    if (!Number.isInteger(V)) continue
    const Lm = L / 10, lm = l / 10, hm = h / 100, s = (L + l) / 20, p = V / 1000 / (4 * hm)
    const w = 0.55
    const fig = plane(
      { A: [0, 0], B: [Lm, 0], C: [Lm, lm], D: [0, lm], E: [-w, -w], F: [Lm + w, -w], G: [Lm + w, lm + w], H: [-w, lm + w] },
      300,
      {
        s: 'A-B-C-D-A E-F-G-H-E',
        l: { A: '', B: '', C: '', D: '', E: '', F: '', G: '', H: '' },
        t: [{ at: [Lm / 2, lm * 0.86], s: `${txt(Lm)} m` }, { at: [Lm * 0.16, lm / 2], s: `${txt(lm)} m` }],
      },
    )
    return {
      text: `O grădină de flori de formă dreptunghiulară, cu dimensiunile de ${txt(Lm)} m și ${txt(lm)} m, trebuie înconjurată cu o bordură având aceeași lățime pe toate laturile. Pentru bordură s-au comandat ${de(V)} dm³ de ciment. Știind că bordura are ${txt(h)} cm înălțime și că a fost folosit tot cimentul, aflați lățimea bordurii.`,
      solution: lines(
        `Notăm cu $d$ lățimea bordurii, în metri. Bordura are 4 colțuri pătrate de latură $d$ și 4 porțiuni dreptunghiulare de-a lungul laturilor, deci aria ei este $4d^2 + 2 \\cdot (${dec(Lm)} + ${dec(lm)}) \\cdot d$.`,
        `Volumul cimentului este $${V}\\text{ dm}^3 = ${dec(V / 1000)}\\text{ m}^3$, iar înălțimea $${dec(hm)}\\text{ m}$:`,
        show(`(4d^2 + ${dec(4 * s)}d) \\cdot ${dec(hm)} = ${dec(V / 1000)} \\Leftrightarrow d^2 + ${dec(s)}d - ${dec(p)} = 0`),
        `Soluțiile sunt $d = ${dec(d / 10)}$ și $d = -${dec(s + d / 10)}$. Cum $d > 0$, lățimea bordurii este $${dec(d / 10)}\\text{ m} = ${d * 10}\\text{ cm}$.`,
      ),
      verify: () => near(((Lm + d / 5) * (lm + d / 5) - Lm * lm) * hm * 1000, V),
      fig,
    }
  }
}

let tablets: [number, number, number, number][] | undefined
/** Width, length, cut (mm) and the percentage of volume lost, when it is whole. */
function tabletList() {
  if (tablets) return tablets
  tablets = []
  for (let w = 50; w <= 120; w += 5) for (let l = w + 20; l <= 220; l += 5) for (let x = 2; x <= 20; x++) {
    const left = (100 * (l - x) * (w - x)) / (l * w)
    if (Number.isInteger(left) && left >= 70 && left <= 95) tablets.push([w, l, x, 100 - left])
  }
  return tablets
}

/** p. 18, ex. 35 */
export function qpChocolate(rng: Rng): Made {
  const [W, Lg, x, p] = pick(rng, tabletList()), g = int(rng, 8, 40)
  const w = W / 10, l = Lg / 10, c = x / 10, prod = (p / 100) * w * l
  return {
    text: `O tabletă de ciocolată are ${txt(w)} cm lățime, ${txt(l)} cm lungime și ${de(g)} milimetri grosime. Firma producătoare decide să micșoreze volumul fiecărei tablete cu ${p}%, păstrând aceeași grosime și reducând lungimea și lățimea cu același număr de milimetri. Care sunt dimensiunile noii tablete?`,
    solution: lines(
      'Notăm cu $x$ numărul de centimetri cu care se reduc lungimea și lățimea. Grosimea nu se schimbă, deci aria feței scade cu același procent:',
      show(`(${dec(l)} - x)(${dec(w)} - x) = ${dec((100 - p) / 100)} \\cdot ${dec(l)} \\cdot ${dec(w)} \\Leftrightarrow x^2 - ${dec(l + w)}x + ${dec(prod, 4)} = 0`),
      `Soluțiile sunt $x = ${dec(c)}$ și $x = ${dec(l + w - c)}$. A doua nu convine (depășește lățimea), deci $x = ${dec(c)}\\text{ cm}$.`,
      `Noua tabletă are $${dec(l - c)}\\text{ cm} \\times ${dec(w - c)}\\text{ cm} \\times ${dec(g / 10)}\\text{ cm}$.`,
    ),
    verify: () => (Lg - x) * (W - x) * 100 === (100 - p) * Lg * W && c < w,
    noFig: true,
  }
}

/** p. 18, ex. 36 */
export function qpScreen(rng: Rng): Made {
  const k = int(rng, 8, 36), d = 5 * k, D = int(rng, 60, 180)
  const A1 = 12 * k * k, A2 = (144 * D * D) / 337
  const wide = pick(rng, [[16, 9], [16, 10]])
  const q = wide[0] === 16 && wide[1] === 9 ? { r: '16:9', u: 16, v: 9, n: 144, m: 337 } : { r: '16:10', u: 8, v: 5, n: 40, m: 89 }
  const area = (q.n * D * D) / q.m
  return {
    text: lines(
      'Ecranul unui televizor este determinat de lungimea diagonalei sale. Formatul unui ecran este raportul dintre lungimea și lățimea lui: 4:3 la ecranele clasice, 16:10 sau 16:9 la cele late.',
      ...items([
        `Calculați aria unui ecran de format 4:3 cu diagonala de ${d} cm.`,
        `Calculați aria unui ecran de format ${q.r} cu diagonala de ${D} cm (rotunjiți la două zecimale).`,
        'Comparați ariile a trei ecrane de format 4:3, 16:10 și 16:9 care au aceeași diagonală.',
      ]),
    ),
    solution: lines(
      `a) Laturile sunt $4x$ și $3x$: $16x^2 + 9x^2 = ${d}^2 \\Rightarrow x = ${k}$. Aria: $${4 * k} \\cdot ${3 * k} = ${A1}\\text{ cm}^2$.`,
      `b) Laturile sunt $${q.u}x$ și $${q.v}x$: $${q.u * q.u + q.v * q.v}x^2 = ${D}^2$. Aria: $${q.u * q.v}x^2 = ${fr(`${q.n} \\cdot ${D * D}`, q.m)} \\approx ${dec(q.n === 144 ? A2 : area, 2)}\\text{ cm}^2$.`,
      `c) Cu diagonala $d$, ariile sunt $${fr(12, 25)}d^2 = 0{,}48d^2$, $${fr(40, 89)}d^2 \\approx 0{,}449d^2$ și $${fr(144, 337)}d^2 \\approx 0{,}427d^2$. Deci ecranul 4:3 are aria cea mai mare, urmat de cel 16:10, apoi de cel 16:9.`,
    ),
    verify: () => (4 * k) ** 2 + (3 * k) ** 2 === d * d && 4 * k * 3 * k === A1
      && near(((q.u * D) / Math.hypot(q.u, q.v)) * ((q.v * D) / Math.hypot(q.u, q.v)), area) && 12 / 25 > 40 / 89 && 40 / 89 > 144 / 337,
    noFig: true,
  }
}

/** p. 18, ex. 37 */
export function qpVolunteers(rng: Rng): Made {
  const n = int(rng, 12, 60), k = int(rng, 11, 90), T = n * (n + k)
  const [what, who, verb] = pick(rng, [['broșuri', 'voluntari', 'participă la campanie'], ['pliante', 'voluntari', 'participă la campanie'], ['afișe', 'voluntari', 'participă la campanie']] as const)
  return {
    text: `Într-o campanie de informare, ${de(T)} ${what} sunt împărțite în mod egal între ${who}. Numărul de ${what} distribuite de fiecare este cu ${k} mai mare decât numărul voluntarilor. Câți ${who} ${verb}?`,
    solution: lines(
      `Notăm cu $n$ numărul voluntarilor; fiecare distribuie $n + ${k}$ ${what}:`,
      show(`n(n + ${k}) = ${T} \\Leftrightarrow n^2 + ${k}n - ${T} = 0`),
      show(`\\Delta = ${k}^2 + 4 \\cdot ${T} = ${(2 * n + k) ** 2} = ${2 * n + k}^2 \\Rightarrow n = ${fr(`-${k} + ${2 * n + k}`, 2)} = ${n}`),
      `Participă ${de(n)} voluntari (cealaltă soluție este negativă).`,
    ),
    verify: () => {
      const found = Array.from({ length: 500 }, (_, i) => i + 1).filter((v) => T % v === 0 && T / v === v + k)
      return found.length === 1 && found[0] === n
    },
    noFig: true,
  }
}

/** p. 19, ex. 38 */
export function qpSponsors(rng: Rng): Made {
  for (;;) {
    const n = int(rng, 4, 20), m = int(rng, 2, 8), t = int(rng, 1, 12)
    const S = ((n * (n + m)) / gcd(n, m)) * 100 * t
    if (S > 60000 || S < 2000) continue
    const D = S / n - S / (n + m)
    if (!Number.isInteger(D) || D < 50) continue
    return {
      text: `O asociație dorește să reamenajeze un loc de joacă, pentru care este necesară suma de ${de(S)} lei, împărțită în mod egal între sponsorii ei. După o strângere de fonduri s-au adăugat ${m} sponsori noi, iar contribuția fiecărui sponsor a devenit cu ${de(D)} lei mai mică decât cea inițială. Câți sponsori are în final asociația și cât contribuie fiecare?`,
      solution: lines(
        'Notăm cu $n$ numărul inițial de sponsori:',
        show(`${fr(S, `n + ${m}`)} = ${fr(S, 'n')} - ${D}`),
        `Aducem la același numitor: $${S}n = ${S}(n + ${m}) - ${D}n(n + ${m})$, adică $n^2 + ${m}n - ${n * (n + m)} = 0$.`,
        `Soluția pozitivă este $n = ${n}$ (cealaltă este $${-n - m}$). În final sunt $${n + m}$ sponsori, fiecare cu ${de(S / (n + m))} lei.`,
      ),
      verify: () => S / n - S / (n + m) === D && (n * n + m * n) * D === S * m,
      noFig: true,
    }
  }
}

// ---------- level 3: Aprofundare ----------

/** c·x·t written after other terms */
const xt = (c: number) => (c === 0 ? '' : `${c < 0 ? ' - ' : ' + '}${Math.abs(c) === 1 ? '' : Math.abs(c)}`)

/** p. 19, ex. 39 a */
export function qpParamInX(rng: Rng): Made {
  const k = pick(rng, [3, 5, 7, 9, 11])
  const a = int(rng, 2, 5), b = int(rng, 1, a - 1), p = int(rng, 1, 6), r = int(rng, 1, 6)
  const s = p + r, u = a * r + b * p, v = p * r
  // x = (k − 3t)/2 and x = t
  const lead = `2x^2 + (t - ${k})x - 3t^2 + ${k}t = 0`
  // (x − at)(x − bt) = sx − ut − v ; roots at + p, bt + r
  const B = `${a + b}t + ${s}`
  const C = poly([[a * b, 't^2'], [u, 't'], [v, '']])
  const sq = `(${poly([[a - b, 't'], [p - r, '']])})^2`
  return {
    text: lines(
      'Scrieți egalitățile următoare ca ecuații de gradul al doilea cu necunoscuta $x$ și determinați $x$ în funcție de $t$:',
      ...items([
        `$(x + t)^2 - ${k}(x - t) = (2t - x)(2t + x) + xt$`,
        `$(x - ${a}t)(x - ${b === 1 ? '' : b}t) = ${s}x - ${u}t - ${v}$`,
      ]),
    ),
    solution: lines(
      `a) După desfacerea parantezelor: $${lead}$.`,
      show(`\\Delta = (t - ${k})^2 - 8(-3t^2 + ${k}t) = 25t^2 - ${10 * k}t + ${k * k} = (5t - ${k})^2`),
      show(`x = ${fr(`${k} - t \\pm (5t - ${k})`, 4)} \\Rightarrow x = t \\ \\text{sau} \\ x = ${fr(`${k} - 3t`, 2)}`),
      `b) $x^2 - (${B})x + ${C} = 0$.`,
      show(`\\Delta = (${B})^2 - 4(${C}) = ${sq}`),
      show(`x = ${poly([[a, 't'], [p, '']])} \\ \\text{sau} \\ x = ${poly([[b, 't'], [r, '']])}`),
    ),
    verify: () => [-2.3, 0.7, 4, 11].every((t) => {
      const e1 = (x: number) => (x + t) ** 2 - k * (x - t) - ((2 * t - x) * (2 * t + x) + x * t)
      const e2 = (x: number) => (x - a * t) * (x - b * t) - (s * x - u * t - v)
      return near(e1(t), 0) && near(e1((k - 3 * t) / 2), 0) && near(e2(a * t + p), 0) && near(e2(b * t + r), 0)
    }),
    noFig: true,
  }
}

/** p. 19, ex. 39 b */
export function qpParamInY(rng: Rng): Made {
  const k = pick(rng, [2, 3, 4, 5, 7, 8])
  const a = int(rng, 2, 5), b = int(rng, 1, 5), c = nonZero(rng, -9, 9)
  if (gcd(gcd(a, b), c) > 1) return qpParamInY(rng)
  // (ax − by + c)² expanded
  const E = poly([[a * a, 'x^2'], [-2 * a * b, 'xy'], [b * b, 'y^2'], [2 * a * c, 'x'], [-2 * b * c, 'y'], [c * c, '']])
  const inner = poly([[a, 'x'], [c, '']])
  const other = fr(`${k} - 2x`, 3)
  return {
    text: lines(
      'Scrieți egalitățile următoare ca ecuații de gradul al doilea cu necunoscuta $y$ și calculați $y$ în funcție de $x$:',
      ...items([`$(x + y)^2 - ${k}(x - y) = (2y - x)(2y + x) + xy$`, `$${E} = 0$`]),
    ),
    solution: lines(
      `a) După desfacerea parantezelor: $3y^2 - (x + ${k})y - 2x^2 + ${k}x = 0$.`,
      show(`\\Delta = (x + ${k})^2 - 12(-2x^2 + ${k}x) = (5x - ${k})^2`),
      show(`y = ${fr(`x + ${k} \\pm (5x - ${k})`, 6)} \\Rightarrow y = x \\ \\text{sau} \\ y = ${other}`),
      `b) $${poly([[b * b, 'y^2']])} - ${2 * b}(${inner})y + (${inner})^2 = 0$, unde $\\Delta = 0$.`,
      show(`(${b === 1 ? '' : b}y - (${inner}))^2 = 0 \\Rightarrow y = ${b === 1 ? inner : fr(inner, b)}`),
    ),
    verify: () => [-3.1, 0.4, 2, 9].every((x) => {
      const e1 = (y: number) => (x + y) ** 2 - k * (x - y) - ((2 * y - x) * (2 * y + x) + x * y)
      const y = (a * x + c) / b
      const e2 = a * a * x * x - 2 * a * b * x * y + b * b * y * y + 2 * a * c * x - 2 * b * c * y + c * c
      return near(e1(x), 0) && near(e1((k - 2 * x) / 3), 0) && Math.abs(e2) < 1e-7
    }),
    noFig: true,
  }
}

/** A quadratic with the vertex at a simple number: [a, b, c]. */
function vertexPoly(rng: Rng, sign: 1 | -1): [number, number, number] {
  for (;;) {
    const a = pick(rng, [1, 1, 2, 2, 3, 5]), b = nonZero(rng, -20, 20), c = int(rng, -30, 30)
    if (reduce(b, 2 * a)[1] > 5 || (sign > 0 && c === 0)) continue
    return [sign * a, sign * b, c]
  }
}
function extreme(rng: Rng, sign: 1 | -1): Made {
  const many = [vertexPoly(rng, sign), vertexPoly(rng, sign)]
  const [most, ineq, name] = sign > 0 ? ['mică', '\\ge', '\\min'] : ['mare', '\\le', '\\max']
  const data = many.map(([a, b, c]) => ({ a, b, c, x: reduce(-b, 2 * a), m: reduce(4 * a * c - b * b, 4 * a) }))
  return {
    text: lines(
      `Folosind identitatea $ax^2 + bx + c = a\\left(x + ${fr('b', '2a')}\\right)^2 - ${fr('\\Delta', '4a')}$, determinați cea mai ${most} valoare a fiecărei expresii și numărul real $x$ pentru care se obține:`,
      ...items(data.map((d) => `$${X([d.a, d.b, d.c])}$`)),
    ),
    solution: lines(
      ...data.map((d, i) => {
        const inside = `\\left(x${plus(d.b, 2 * d.a)}\\right)^2`
        const k = d.a === 1 ? '' : d.a === -1 ? '-' : String(d.a)
        return `${'ab'[i]}) $${X([d.a, d.b, d.c])} = ${k}${inside}${plus(...d.m)} ${ineq} ${frac(...d.m)}$, deci $${name} = ${frac(...d.m)}$, pentru $x = ${frac(...d.x)}$.`
      }),
    ),
    verify: () => data.every((d) => {
      const f = (x: number) => d.a * x * x + d.b * x + d.c
      const x0 = d.x[0] / d.x[1], m = d.m[0] / d.m[1]
      return near(f(x0), m) && [-9, -1, -0.01, 0.01, 1, 9].every((h) => sign * (f(x0 + h) - m) > 0)
    }),
    noFig: true,
  }
}
/** p. 19, ex. 40 */
export function qpMinimum(rng: Rng): Made {
  return extreme(rng, 1)
}
/** p. 19, ex. 41 */
export function qpMaximum(rng: Rng): Made {
  return extreme(rng, -1)
}

/** One equation with a given solution x1: its text, x1, x2, and the data for checking. */
interface Given { eq: string; x1: string; x2: string; v1: number; v2: number; a: number; b: number; c: number; A: string; B: string; C: string }

/** Whole coefficients: (x − r)(qx − p). */
function wholeGiven(rng: Rng): Given {
  for (;;) {
    const r = nonZero(rng, -5, 5), p = nonZero(rng, -24, 24), q = int(rng, 1, 7)
    if (gcd(p, q) !== 1 || p === r * q) continue
    const [a, b, c] = mul([1, -r], [q, -p])
    return { eq: `${X([a, b, c])} = 0`, x1: String(r), x2: frac(p, q), v1: r, v2: p / q, a, b, c, A: String(a), B: String(b), C: String(c) }
  }
}
/** The same, divided by n: fraction coefficients. */
function fractionGiven(rng: Rng): Given {
  for (;;) {
    const g = wholeGiven(rng), n = pick(rng, [3, 4, 6, 7, 12])
    if (g.a % n === 0 && g.c % n === 0) continue
    const term = (k: number, v: string) => {
      if (k === 0) return ''
      const f = frac(Math.abs(k), n)
      return `${k < 0 ? ' - ' : ' + '}${f === '1' && v ? '' : f}${v}`
    }
    const eq = `${(term(g.a, 'x^2') + term(g.b, 'x') + term(g.c, '')).replace(/^ \+ /, '').replace(/^ - /, '-')} = 0`
    return { ...g, eq, a: g.a / n, b: g.b / n, c: g.c / n, A: frac(g.a, n), B: frac(g.b, n), C: frac(g.c, n) }
  }
}
/** p. 19, ex. 42 b v: √r x² + r(k − 2)/2 x − (rk/2)√r, roots √r and −k√r/2 */
function rootGivenProduct(rng: Rng): Given {
  for (;;) {
    const r = pick(rng, [2, 3, 5, 6, 7]), k = int(rng, 3, 9)
    if ((r * (k - 2)) % 2 || (r * k) % 2) continue
    const b = (r * (k - 2)) / 2, m = (r * k) / 2
    const eq = `\\sqrt{${r}}x^2${xt(b)}x - ${m === 1 ? '' : m}\\sqrt{${r}} = 0`
    const s = Math.sqrt(r)
    return { eq, x1: `\\sqrt{${r}}`, x2: surd(-k, 2, r), v1: s, v2: (-k * s) / 2, a: s, b, c: -m * s, A: `\\sqrt{${r}}`, B: String(b), C: `-${surd(m, 1, r)}` }
  }
}
/** p. 20, ex. 43 b vi: a x² + √r x − r(a − 1), roots −√r and (a − 1)√r/a */
function rootGivenSum(rng: Rng): Given {
  const r = pick(rng, [2, 3, 5, 6, 7]), a = int(rng, 2, 9), c = r * (a - 1), s = Math.sqrt(r)
  return { eq: `${a}x^2 + \\sqrt{${r}}\\,x - ${c} = 0`, x1: `-\\sqrt{${r}}`, x2: surd(a - 1, a, r), v1: -s, v2: ((a - 1) * s) / a, a, b: s, c: -c, A: String(a), B: `\\sqrt{${r}}`, C: String(-c) }
}

function vieta(rng: Rng, sum: boolean): Made {
  const g = [wholeGiven(rng), fractionGiven(rng), sum ? rootGivenSum(rng) : rootGivenProduct(rng)]
  const rel = sum ? 'x_1 + x_2 = -\\frac{b}{a}' : 'x_1 \\cdot x_2 = \\frac{c}{a}'
  return {
    text: lines(
      `Dacă $x_1$ și $x_2$ sunt soluțiile ecuației $ax^2 + bx + c = 0$, $a \\ne 0$, atunci $${rel}$. Pentru fiecare ecuație de mai jos, verificați că numărul $x_1$ indicat este soluție și determinați $x_2$ folosind această relație.`,
      ...items(g.map((e) => `$${e.eq}$, $x_1 = ${e.x1}$`)),
    ),
    solution: lines(
      'Înlocuind $x = x_1$ în membrul stâng obținem $0$, deci $x_1$ este soluție.',
      ...g.map((e, i) => {
        const step = sum
          ? `x_2 = -${fr('b', 'a')} - x_1 = -${fr(e.B, e.A)} - ${paren(e.x1)}`
          : `x_2 = ${fr('c', 'a')} : x_1 = ${fr(e.C, e.A)} : ${paren(e.x1)}`
        return `${'abc'[i]}) $${step} = ${e.x2}$.`
      }),
    ),
    verify: () => g.every((e) => [e.v1, e.v2].every((x) => Math.abs(e.a * x * x + e.b * x + e.c) < 1e-8) && !near(e.v1, e.v2)),
    noFig: true,
  }
}
/** p. 19, ex. 42 */
export function qpProductRoot(rng: Rng): Made {
  return vieta(rng, false)
}
/** p. 20, ex. 43 */
export function qpSumRoot(rng: Rng): Made {
  return vieta(rng, true)
}

/** p. 20, ex. 44 */
export function qpFactorByRoots(rng: Rng): Made {
  const two = (): [number, number] => {
    for (;;) {
      const r = nonZero(rng, -14, 14), s = nonZero(rng, -14, 14)
      if (r !== s && r !== -s) return [r, s]
    }
  }
  const [r1, s1] = two(), [r2, s2] = two()
  let p = 1, q = 2, p2 = 1, q2 = 1
  for (;;) {
    p = nonZero(rng, -9, 9); q = int(rng, 2, 4); p2 = nonZero(rng, -5, 5); q2 = int(rng, 1, 4)
    if (gcd(p, q) === 1 && gcd(p2, q2) === 1 && p * q2 !== p2 * q) break
  }
  const k = q * q2 * pick(rng, [1, 2])
  const list = [
    { a: 1, roots: [[r1, 1], [s1, 1]] },
    { a: -1, roots: [[r2, 1], [s2, 1]] },
    { a: k, roots: [[p, q], [p2, q2]] },
  ].map((e) => {
    const [[u, v], [w, z]] = e.roots
    const P = [e.a, (-e.a * (u * z + w * v)) / (v * z), (e.a * u * w) / (v * z)]
    const roots = [...e.roots].sort((m, n) => m[0] / m[1] - n[0] / n[1])
    const head = e.a === 1 ? '' : e.a === -1 ? '-' : String(e.a)
    return { ...e, P, roots, answer: `${head}${roots.map(([m, n]) => factor(m, n)).join('')}` }
  })
  return {
    text: lines(
      'Folosind egalitatea $ax^2 + bx + c = a(x - x_1)(x - x_2)$, unde $x_1$, $x_2$ sunt soluțiile ecuației $ax^2 + bx + c = 0$, descompuneți în factori expresiile:',
      ...items(list.map((e) => `$${X(e.P)}$`)),
    ),
    solution: lines(...list.map((e, i) => `${'abc'[i]}) $x_1 = ${frac(e.roots[0][0], e.roots[0][1])}$, $x_2 = ${frac(e.roots[1][0], e.roots[1][1])}$, deci $${X(e.P)} = ${e.answer}$.`)),
    verify: () => list.every((e) => e.P.every(Number.isInteger) && [-3.3, 0.9, 7].every((x) => near(at(e.P, x), e.roots.reduce((t, [u, v]) => t * (x - u / v), e.a)))),
    noFig: true,
  }
}

/** p. 20, ex. 45 */
export function qpIntegerFactors(rng: Rng): Made {
  const one = (square: boolean) => {
    for (;;) {
      const a = int(rng, 2, 8), b = nonZero(rng, -9, 9)
      const c = square ? a : int(rng, 1, 6), d = square ? b : nonZero(rng, -9, 9)
      if (gcd(a, b) !== 1 || gcd(c, d) !== 1 || (!square && a * d === b * c)) continue
      return { a, b, c, d, P: mul([a, b], [c, d]) }
    }
  }
  const list = shuffle(rng, [one(false), one(false), one(rng() < 0.3)])
  return {
    text: lines(`Descompuneți în factori de forma $ax + b$, cu $a, b \\in ${Z}$, expresiile:`, ...items(list.map((e) => `$${X(e.P)}$`))),
    solution: lines(
      'Aflăm soluțiile ecuației atașate, apoi aducem parantezele la numitor comun și simplificăm cu $a$.',
      ...list.map((e, i) => {
        const same = e.a === e.c && e.b === e.d
        const roots = same ? `x_1 = x_2 = ${frac(-e.b, e.a)}` : `x_1 = ${frac(-e.b, e.a)}, \\ x_2 = ${frac(-e.d, e.c)}`
        const answer = same ? `${whole(-e.b, e.a)}^2` : `${whole(-e.b, e.a)}${whole(-e.d, e.c)}`
        return `${'abc'[i]}) $${roots}$, deci $${X(e.P)} = ${answer}$.`
      }),
    ),
    verify: () => list.every((e) => e.P[0] === e.a * e.c && [-4, 1.5, 6].every((x) => near(at(e.P, x), (e.a * x + e.b) * (e.c * x + e.d)))),
    noFig: true,
  }
}

/** p. 20, ex. 46 */
export function qpWriteEquation(rng: Rng): Made {
  const frc = (dmin: number): [number, number] => {
    for (;;) {
      const p = nonZero(rng, -7, 7), q = int(rng, dmin, 6)
      if (gcd(p, q) === 1) return [p, q]
    }
  }
  const r = nonZero(rng, -9, 9)
  let s = nonZero(rng, -9, 9)
  if (s === r) s = r === 9 ? 1 : r + 1 || 1
  const u = frc(2)
  let v = frc(2)
  while (v[0] / v[1] === u[0] / u[1]) v = frc(2)
  const single = frc(rng() < 0.5 ? 1 : 2)
  const sets: [number, number][][] = [
    [[r, 1], [s, 1]],
    [u, v],
    [single],
  ]
  for (const set of sets) set.sort((m, n) => m[0] / m[1] - n[0] / n[1])
  const eqs = sets.map((set) => {
    const [[a, b], [c, d]] = set.length === 2 ? set : [set[0], set[0]]
    return mul([b, -a], [d, -c])
  })
  const b0 = int(rng, -3, 3), c0 = Math.floor((b0 * b0) / 4) + int(rng, 1, 6)
  return {
    text: lines(
      'Scrieți, pentru fiecare caz, o ecuație de forma $ax^2 + bx + c = 0$, cu coeficienți întregi, care să aibă mulțimea soluțiilor indicată.',
      ...items([...sets.map((set) => `$S = ${setOf(set.map((f) => frac(...f)))}$`), '$S = \\varnothing$']),
    ),
    solution: lines(
      'Pentru soluțiile $x_1$, $x_2$ scriem produsul $(x - x_1)(x - x_2) = 0$ și eliminăm numitorii (răspunsul nu este unic).',
      ...sets.map((set, i) => {
        const product = set.length === 2 ? set.map((f) => whole(...f)).join('') : `${whole(...set[0])}^2`
        return `${'abc'[i]}) $${product} = 0$, adică $${X(eqs[i])} = 0$.`
      }),
      `d) Alegem o ecuație cu $\\Delta < 0$, de exemplu $${X([1, b0, c0])} = 0$ ($\\Delta = ${b0 * b0 - 4 * c0}$).`,
    ),
    verify: () => sets.every((set, i) => set.every(([p, q]) => near(at(eqs[i], p / q), 0)) && eqs[i].every(Number.isInteger)) && b0 * b0 - 4 * c0 < 0,
    noFig: true,
  }
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm29-quadratic', joins: 'viii-quadratic', label: '', topic: 'Algebră',
    forms: {
      1: [],
      2: [qpSameRoots, qpCommonRoot, qpBall, qpGardenBorder, qpChocolate, qpScreen, qpVolunteers, qpSponsors],
      3: [qpParamInX, qpParamInY, qpMinimum, qpMaximum, qpProductRoot, qpSumRoot, qpFactorByRoots, qpIntegerFactors, qpWriteEquation],
    },
  },
]
