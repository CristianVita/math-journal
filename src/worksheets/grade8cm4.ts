// Clubul matematicienilor VIII, part II, lesson II.1 (operations with real numbers represented by letters),
// pp. 40–48; answers on pp. 211–212. Exersare = level 1, Consolidare = 2, Aprofundare = 3.
// Skipped: proofs (II.1.3 ex. 6, 8) and "șapte stele" (ex. 14–18, p. 48).
// Book: II.1.3 ex. 12 b gives t = 1,04 s; 5,38 = 4,9t² gives t ≈ 1,05 s.
import { de, gcd, int, nonZero, pick, reduce, rootParts, shuffle, surd, type Rng } from './tex'
import type { Made } from './generators'
import { N, lines, near, range, show, type Kind8 } from './alg8'
import { choose, dec } from './grade8cm2'

// ---------- terms: (p/q)·√r·letters ----------

type L = Record<string, number>
/** A term; `s` is another way of writing it in the statement (6/3, √12, 0,(4)). */
interface T { p: number; q: number; r: number; L: L; s?: string }

/** 'a2b' → {a: 2, b: 1} */
const lit = (s: string): L => Object.fromEntries([...s.matchAll(/([a-z])(-?\d+)?/g)].map((m) => [m[1], m[2] ? Number(m[2]) : 1]))
function t(p: number, l: string | L = {}, q = 1, r = 1): T {
  const [k, m] = rootParts(r), [a, b] = reduce(p * k, q)
  return { p: a, q: b, r: a === 0 ? 1 : m, L: typeof l === 'string' ? lit(l) : l }
}
const letters = (l: L) => Object.keys(l).sort().filter((v) => l[v] !== 0).map((v) => (l[v] === 1 ? v : `${v}^{${l[v]}}`)).join('')
function tx(a: T): string {
  if (a.s) return a.s
  const c = surd(a.p, a.q, a.r), v = letters(a.L)
  if (!v || c === '0') return c
  return c === '1' ? v : c === '-1' ? `-${v}` : c + v
}
const join = (l: string[]) => l.filter((s) => s !== '0').reduce((out, s) => (!out ? s : s.startsWith('-') ? `${out} - ${s.slice(1)}` : `${out} + ${s}`), '') || '0'
const sum = (l: T[]) => join(l.map(tx))
const par = (a: T) => (tx(a).startsWith('-') ? `\\left(${tx(a)}\\right)` : tx(a))
const ENV: Record<string, number> = { a: 1.37, b: -2.21, c: 0.83, m: 1.91, n: 1.19, x: 1.73, y: -0.79, z: 2.59 }
const val = (a: T) => Object.entries(a.L).reduce((s, [v, e]) => s * ENV[v] ** e, (a.p / a.q) * Math.sqrt(a.r))
const value = (l: T[]) => l.reduce((s, a) => s + val(a), 0)
function mul(a: T, b: T): T {
  const l: L = { ...a.L }
  for (const [v, e] of Object.entries(b.L)) l[v] = (l[v] ?? 0) + e
  return t(a.p * b.p, l, a.q * b.q, a.r * b.r)
}
const inv = (a: T): T => t(a.q, Object.fromEntries(Object.entries(a.L).map(([v, e]) => [v, -e])), a.p * a.r, a.r)
const div = (a: T, b: T) => mul(a, inv(b))
const power = (a: T, n: number): T => range(1, Math.abs(n)).reduce((s) => mul(s, n < 0 ? inv(a) : a), t(1))
const degree = (a: T) => Object.values(a.L).reduce((s, e) => s + e, 0)
/** x² before xy before y²: the higher power of the first letter comes first. */
const lexical = (a: T, b: T) => [...'abcmnxyz'].reduce((d, v) => d || (b.L[v] ?? 0) - (a.L[v] ?? 0), 0)
/** Like terms added up, written from the highest degree down. */
function col(l: T[]): T[] {
  const m = new Map<string, T>()
  for (const a of l) {
    const key = `${letters(a.L)}|${a.r}`, b = m.get(key)
    m.set(key, b ? t(b.p * a.q + a.p * b.q, a.L, b.q * a.q, a.r) : t(a.p, a.L, a.q, a.r))
  }
  return [...m.values()].filter((a) => a.p !== 0).sort((a, b) => degree(b) - degree(a) || lexical(a, b))
}
const times = (a: T[], b: T[]) => col(a.flatMap((u) => b.map((v) => mul(u, v))))
/** √(k²m) as it is printed before it is simplified, times a coefficient. */
const under = (sign: number, k: number, m: number, l: string): T => ({ ...t(sign * k, l, 1, m), s: `${sign < 0 ? '-' : ''}\\sqrt{${k * k * m}}${letters(lit(l))}` })
const items = (l: string[], end = '') => l.map((s, i) => `${'abcdef'[i]}) ${s}${end}`)
const tasks = (head: string, l: string[]) => lines(head, ...items(l.map((s) => `$${s}$`)))

/** In brackets, so that a sign or a letter after ':' is not read apart from its monomial. */
const wrap = (a: T) => `\\left(${tx(a)}\\right)`

/** A sum with brackets:a group is a number (or a term) times a bracket. */
type Node = T | { k: T; of: Node[] }
const height = (x: Node): number => ('of' in x ? 1 + Math.max(0, ...x.of.map(height)) : 0)
const BR = [['(', ')'], ['[', ']'], ['\\{', '\\}']]
function nodeTex(x: Node): string {
  if (!('of' in x)) return tx(x)
  const c = tx(x.k), [o, e] = BR[Math.min(height(x), 3) - 1]
  return `${c === '1' ? '' : c === '-1' ? '-' : c}\\left${o}${join(x.of.map(nodeTex))}\\right${e}`
}
const flat = (x: Node): T[] => ('of' in x ? x.of.flatMap(flat).map((a) => mul(x.k, a)) : [x])
const group = (k: number | T, ...of: Node[]): Node => ({ k: typeof k === 'number' ? t(k) : k, of })
const sumNodes = (l: Node[]) => join(l.map(nodeTex))
/** Items "expression = result" with a check of the values. */
function compute(head: string, how: string, list: [string, T[], number][]): Made {
  return {
    text: tasks(head, list.map(([s]) => s)),
    solution: lines(how, ...items(list.map(([s, r]) => `$${s} = ${sum(r)}$`))),
    verify: () => list.every(([, r, v]) => near(value(r), v)),
  }
}
const bracketItem = (l: Node[]): [string, T[], number] => [sumNodes(l), col(l.flatMap(flat)), value(l.flatMap(flat))]

const nz = (rng: Rng, k = 9) => nonZero(rng, -k, k)
const LITS = ['x', 'x2', 'ab', 'ab2', 'a2b', 'x2y', 'xyz', 'a3b2', 'x4z', 'a2bc', 'x3y4']
const ratio = (rng: Rng, l: string): T => { const q = pick(rng, [2, 3, 4, 5]); return t(pick(rng, [-1, 1]) * (q * int(rng, 0, 1) + int(rng, 1, q - 1)), l, q) }

// ---------- Exersare ----------

/** p. 41, II.1.1 ex. 1 */
export function cmLitParts(rng: Rng): Made {
  const ls = shuffle(rng, LITS).slice(0, 4)
  const list = shuffle(rng, [t(nz(rng, 30), ls[0]), ratio(rng, ls[1]), t(nz(rng, 5), ls[2], 1, pick(rng, [2, 3, 5, 7])), t(-int(rng, 2, 9), ls[3])])
  return {
    text: tasks('Precizați coeficientul și partea literală pentru fiecare dintre termenii următori:', list.map(tx)),
    solution: lines('Coeficientul este factorul numeric (cu tot cu semn), iar partea literală este formată din litere cu exponenții lor.', ...items(list.map((a) => `coeficientul $${surd(a.p, a.q, a.r)}$, partea literală $${letters(a.L)}$.`))),
    verify: () => list.every((a) => near(val(a), val(t(a.p, {}, a.q, a.r)) * val(t(1, a.L)))),
  }
}

/** p. 41, II.1.1 ex. 2 */
export function cmLitWhich(rng: Rng): Made {
  const k = int(rng, 2, 9), d = int(rng, 2, 9), s = pick(rng, [2, 3, 5, 7]), v = pick(rng, ['x', 'a', 'y', 'b'])
  const written = (p: number, q: number, l: string, c: string): T => ({ ...t(p, l, q), s: c + letters(lit(l)) })
  const pool: T[] = [
    t(k, v), t(k, `${v}2`), t(-k, `${v}2`), written(k * d, d, `${v}3`, `\\frac{${k * d}}{${d}}`), written(k * d, d, 'mn', `\\frac{\\sqrt{${(k * d) ** 2}}}{${d}}`),
    t(1, `${v}2`), t(1, `${v}2`, 1, s), t(d, `${v}2c`), t(k, `${v}2`, k + 1), written(d, d + 1, 'mn', `\\sqrt{\\frac{${d * d}}{${(d + 1) ** 2}}}`), t(1, 'mn', 1, s),
  ]
  const five = () => shuffle(rng, pool).slice(0, 5)
  const row = (l: T[]) => l.map((a, i) => `**${'ABCDE'[i]}.** $${tx(a)}$`).join('  ')
  const answer = (l: T[], ok: (a: T) => boolean) => l.map((a, i) => (ok(a) ? 'ABCDE'[i] : '')).filter(Boolean).join(', ') || 'niciuna'
  const [A, B, C] = [five(), five(), five()]
  const oks = [(a: T) => a.p === k && a.q === 1 && a.r === 1, (a: T) => a.r === 1, (a: T) => letters(a.L) === `${v}^{2}`]
  return {
    text: lines('Indicați variantele corecte (pot fi mai multe, una singură sau niciuna).', `a) Pentru care dintre termeni coeficientul este numărul $${k}$?`, row(A), 'b) Care dintre termeni au coeficientul număr rațional?', row(B), `c) Care dintre termeni au partea literală egală cu $${v}^2$?`, row(C)),
    solution: lines('Simplificăm mai întâi coeficienții scriși ca fracții sau radicali.', `a) ${answer(A, oks[0])}`, `b) ${answer(B, oks[1])}`, `c) ${answer(C, oks[2])}`),
    verify: () => [A, B, C].every((l) => l.length === 5) && pool.every((a) => (a.r === 1) === near(val(a) / val(t(1, a.L)), a.p / a.q)),
  }
}

/** p. 41, II.1.1 ex. 3 a–d */
export function cmLitValue(rng: Rng): Made {
  const s = pick(rng, [2, 3, 5]), points = [t(nz(rng, 3)), t(pick(rng, [-1, 1]), {}, pick(rng, [2, 3])), t(pick(rng, [-1, 1]), {}, 1, s)]
  const list = points.map((x0) => {
    const c = [nz(rng, 4), nz(rng, 5), nz(rng, 7), nz(rng, 7), nz(rng, 9)].slice(x0.r === 1 && x0.q === 1 ? 2 : 0)
    const terms = c.map((k, i) => t(k, { x: c.length - 1 - i }))
    const parts = c.map((k, i) => mul(t(k), power(x0, c.length - 1 - i))), res = col(parts)
    const check = () => near(c.reduce((acc, k) => acc * val(x0) + k, 0), value(res))
    return { task: `$E(x) = ${sum(terms)}$, pentru $x = ${tx(x0)}$`, ans: `$E\\left(${tx(x0)}\\right) = ${join(parts.map(tx))} = ${sum(res)}$`, check }
  })
  return {
    text: lines('Calculați valoarea expresiei algebrice:', ...items(list.map((p) => p.task), ';')).replace(/;$/, '.'),
    solution: lines('Înlocuim litera cu numărul dat și efectuăm calculele.', ...items(list.map((p) => p.ans))),
    verify: () => list.every((p) => p.check()),
  }
}

/** p. 41–42, II.1.1 ex. 3 e, f */
export function cmLitValueMany(rng: Rng): Made {
  const k = int(rng, 2, 7), at = [t(pick(rng, [-1, 1]), {}, 2), t(pick(rng, [-2, -1, 1, 2]), {}, 3), t(pick(rng, [-3, -1, 1, 3]), {}, pick(rng, [2, 4]))]
  const m = [nz(rng, 4), nz(rng, 4)]
  const E = [t(1, 'x2y'), t(1, 'y2z'), t(1, 'xz2'), t(-k, 'xyz')], F = [t(1, 'x2'), t(1, 'y2'), t(-k, 'xy')]
  const sub = (a: T, v: T[]) => ['x', 'y', 'z'].reduce((out, n, i) => mul(out, power(v[i], a.L[n] ?? 0)), t(a.p))
  const w = [t(m[0]), t(m[1]), t(0)], A = col(E.map((a) => sub(a, at))), B = col(F.map((a) => sub(a, w)))
  const num = (a: T, v: T[]) => a.p * val(v[0]) ** (a.L.x ?? 0) * val(v[1]) ** (a.L.y ?? 0) * val(v[2]) ** (a.L.z ?? 0)
  return {
    text: lines('Calculați valoarea expresiei algebrice:', `a) $E(x, y, z) = ${sum(E)}$, pentru $x = ${tx(at[0])}$, $y = ${tx(at[1])}$, $z = ${tx(at[2])}$;`, `b) $F(x, y) = ${sum(F)}$, pentru $x = ${m[0]}$, $y = ${m[1]}$.`),
    solution: lines(`a) $E = ${join(E.map((a) => tx(sub(a, at))))} = ${sum(A)}$`, `b) $F = ${join(F.map((a) => tx(sub(a, w))))} = ${sum(B)}$`),
    verify: () => near(E.reduce((s, a) => s + num(a, at), 0), value(A)) && near(F.reduce((s, a) => s + num(a, w), 0), value(B)),
  }
}

/** p. 42, II.1.1 ex. 4 */
export function cmLitMatch(rng: Rng): Made {
  const all = shuffle(rng, ['a', 'ab2', 'a2b', 'a2b2', 'a3b2', 'a2b3', 'xy', 'x2y', 'xy2', 'x2y2', 'x3y2']).slice(0, 5)
  const left = all.slice(0, 4).map((l) => t(nz(rng), l))
  const right = shuffle(rng, all.map((l, i) => (i === 4 ? t(nz(rng), l) : pick(rng, [ratio(rng, l), t(nz(rng, 5), l, 1, pick(rng, [2, 3, 5, 11]))]))))
  const pairs = left.map((a) => right.findIndex((b) => letters(b.L) === letters(a.L)))
  return {
    text: lines('Asociați fiecărui termen din coloana A termenul din coloana B care este asemenea cu el.', `**A:** ${left.map((a, i) => `${i + 1}. $${tx(a)}$`).join(';  ')}`, `**B:** ${right.map((a, i) => `${'abcde'[i]}. $${tx(a)}$`).join(';  ')}`),
    solution: lines('Termenii asemenea au aceeași parte literală.', pairs.map((j, i) => `$${i + 1} \\to ${'abcde'[j]}$`).join(';  ')),
    verify: () => pairs.every((j, i) => j >= 0 && near(val(right[j]) / val(left[i]), (right[j].p / right[j].q) * Math.sqrt(right[j].r) / left[i].p)),
  }
}

/** p. 42, II.1.1 ex. 5 */
export function cmLitBlank(rng: Rng): Made {
  const [u, v, w] = shuffle(rng, ['a', 'ab', 'a2', 'a2b', 'x', 'x2', 'xy'])
  const s = pick(rng, [2, 3, 5, 7]), m = nz(rng), k = [int(rng, 2, 9), int(rng, 2, 9), int(rng, 2, 9)]
  const A = [t(m, u), t(-1, u, 1, s), t(1, u, 1, s)], B = k.map((c) => t(c, v))
  const C = [t(1, w), t(1, w, int(rng, 2, 3)), t(pick(rng, [-1, 1]), w, int(rng, 4, 7))], goal = t(int(rng, 2, 5), w)
  const a = col(A), b = col(B), c = col([goal, ...C.map((x) => mul(t(-1), x))])
  return {
    text: tasks('Completați spațiul punctat cu termenul potrivit, astfel încât egalitatea să fie adevărată:', [`${sum(A)} - \\ldots = 0`, `${sum(B)} - \\ldots = 0`, `${sum(C)} + \\ldots = ${tx(goal)}`]),
    solution: lines('Reducem termenii asemenea din membrul stâng, apoi aflăm termenul lipsă.', ...items([`$${sum(a)}$`, `$${sum(b)}$`, `$${tx(goal)} - \\left(${sum(col(C))}\\right) = ${sum(c)}$`])),
    verify: () => near(value(A), value(a)) && near(value(B), value(b)) && near(value(C) + value(c), val(goal)),
  }
}

/** p. 42, II.1.1 ex. 6–7 */
export function cmLitReduceShort(rng: Rng): Made {
  const [u, v, w, z] = shuffle(rng, ['x', 'y', 'a', 'm', 'ab2', 'x2', 'a2b', 'abc'])
  const d = pick(rng, [5, 7, 9]), tenths = [int(rng, 11, 39), int(rng, 11, 39)], m = pick(rng, [2, 3, 5]), k = shuffle(rng, [2, 3, 4, 5, 6])
  const decimal = (n: number, l: string): T => ({ ...t(n, l, 10), s: `${dec(n / 10)}${letters(lit(l))}` })
  const list = [
    [t(-int(rng, 1, 9), u, d), t(int(rng, 1, 19), u, d), t(nz(rng), u, d)],
    [decimal(tenths[0], v), decimal(-tenths[1], v)],
    [under(1, k[0], m, w), under(-1, k[1], m, w)],
    [t(nz(rng, 15), z), t(nz(rng, 15), z), t(nz(rng, 15), z)],
  ].map((l): [string, T[], number] => [sum(l), col(l), value(l)])
  return compute('Efectuați, reducând termenii asemenea:', 'Adunăm coeficienții termenilor asemenea (după scoaterea factorilor de sub radicali).', list)
}

/** p. 44, II.1.2 ex. 1 */
export function cmLitFactorTable(rng: Rng): Made {
  const mono = () => t(nz(rng), pick(rng, ['x', 'x2', 'y', 'xy', 'xy2', 'x2y', 'xz']))
  const [a, b, c, d, e, f] = range(1, 6).map(mono)
  return {
    text: tasks('Completați spațiul punctat:', [`${par(a)} \\cdot ${par(b)} = \\ldots`, `${par(c)} \\cdot \\ldots = ${tx(mul(c, d))}`, `\\ldots \\cdot ${par(e)} = ${tx(mul(e, f))}`]),
    solution: lines('Înmulțim coeficienții și adunăm exponenții; factorul necunoscut este câtul dintre produs și factorul cunoscut.', ...items([`$${tx(mul(a, b))}$`, `$${tx(mul(c, d))} : ${par(c)} = ${tx(d)}$`, `$${tx(mul(e, f))} : ${par(e)} = ${tx(f)}$`])),
    verify: () => near(val(mul(a, b)), val(a) * val(b)) && near(val(c) * val(d), val(mul(c, d))) && near(val(mul(e, f)) / val(e), val(f)),
  }
}

/** p. 44, II.1.2 ex. 2 */
export function cmLitDivTable(rng: Rng): Made {
  const divisor = () => pick(rng, [t(nz(rng, 4), 'ab'), ratio(rng, 'a2b'), t(int(rng, 2, 5), 'ac2'), t(int(rng, 2, 4), 'ab2')])
  const quot = () => pick(rng, [ratio(rng, 'b2'), t(nz(rng, 6), 'ac'), t(nz(rng, 4), 'c', 3, 3), t(nz(rng, 5), 'ab')])
  const [a, b, c, d, e, f] = [divisor(), quot(), divisor(), quot(), divisor(), quot()]
  const A = mul(a, b), C = mul(c, d), E = mul(e, f)
  return {
    text: tasks('Completați spațiul punctat (literele reprezintă numere reale nenule):', [`${par(A)} : ${wrap(a)} = \\ldots`, `${par(C)} : \\ldots = ${tx(d)}`, `\\ldots : ${wrap(e)} = ${tx(f)}`]),
    solution: lines('Împărțim coeficienții și scădem exponenții. Împărțitorul este deîmpărțitul împărțit la cât, iar deîmpărțitul este produsul dintre cât și împărțitor.', ...items([`$${tx(b)}$`, `$${par(C)} : ${wrap(d)} = ${tx(c)}$`, `$${par(f)} \\cdot ${par(e)} = ${tx(E)}$`])),
    verify: () => near(val(A) / val(a), val(b)) && near(val(C) / val(c), val(d)) && near(val(E) / val(e), val(f)),
  }
}

/** p. 44, II.1.2 ex. 3 */
export function cmLitProductChoice(rng: Rng): Made {
  const m = () => t(nz(rng, 6), pick(rng, ['x2y', 'xyz', 'x3z2', 'xy2']))
  const a = m(), b = m(), s = pick(rng, [2, 3, 5]), other = t(nz(rng, 3), 'x3yz', 1, s), known = t(-1, 'xy2', 1, s), P = mul(other, known)
  const k = int(rng, 1, 3), f1 = t(1, 'x', 1, 2), f2 = t(-1, 'y', 1, 3), f3 = t(-k * 2, 'yz', 3, 6), f4 = t(1, 'z', 2)
  const res = [mul(a, b), other, mul(mul(f1, f2), mul(f3, f4))]
  const taskTex = [`${par(a)} \\cdot ${par(b)}`, '', `${par(f1)} \\cdot ${par(f2)} \\cdot ${par(f3)} \\cdot ${tx(f4).replace('\\frac{1}{2}z', '0{,}5z')}`]
  const rows = res.map((r) => choose(rng, tx(r), [tx(mul(t(-1), r)), tx(mul(r, t(2))), tx(mul(r, t(1, 'x'))), tx(t(r.p, r.L, r.q)), tx(t(r.p, r.L, r.q, r.r * 2)), tx(mul(r, t(1, 'y'))), tx(mul(r, t(3)))]))
  return {
    text: lines('Alegeți răspunsul corect:', `a) $${taskTex[0]} = \\ldots$`, rows[0][0], `b) Un produs de doi factori este egal cu $${tx(P)}$, iar unul dintre factori este $${tx(known)}$. Celălalt factor este:`, rows[1][0], `c) $${taskTex[2]} = \\ldots$`, rows[2][0]),
    solution: lines('Înmulțim (sau împărțim) coeficienții între ei și literele între ele.', `a) $${tx(res[0])}$: varianta ${rows[0][1]}.`, `b) $${par(P)} : ${par(known)} = ${tx(other)}$: varianta ${rows[1][1]}.`, `c) $${tx(res[2])}$: varianta ${rows[2][1]}.`),
    verify: () => near(val(res[0]), val(a) * val(b)) && near(val(other) * val(known), val(P)) && near(val(res[2]), val(f1) * val(f2) * val(f3) * val(f4)),
  }
}

/** p. 46, II.1.3 ex. 1 */
export function cmLitPowers(rng: Rng): Made {
  const base = shuffle(rng, [t(-int(rng, 2, 4), 'x'), t(-int(rng, 2, 3), 'ax2'), t(int(rng, 2, 9), 'x2y'), t(-1, 'ab2c3'), t(-1, 'xy2', 1, pick(rng, [2, 3, 5])), t(pick(rng, [-2, 2]), 'ab3'), t(2, 'a4b3c', 1, pick(rng, [2, 3]))]).slice(0, 4)
  const ex = base.map((a) => (a.r > 1 ? pick(rng, [2, 4]) : Math.abs(a.p) === 1 ? int(rng, 5, 10) : Math.abs(a.p) > 4 ? 2 : int(rng, 2, 4)))
  const list = base.map((a, i): [string, T[], number] => [`\\left(${tx(a)}\\right)^{${ex[i]}}`, [power(a, ex[i])], val(a) ** ex[i]])
  return compute('Efectuați ridicările la putere:', 'Ridicăm coeficientul la putere și înmulțim exponenții literelor cu exponentul puterii.', list)
}

/** p. 46, II.1.3 ex. 2 */
export function cmLitPowerOps(rng: Rng): Made {
  const m = int(rng, 3, 4), n = 2, k = m * n - 2, j = int(rng, 2, 6)
  const first = `(a^{${m}})^{${n}} : a^{${k}} - a(a - ${j}) - ${j}a`
  const u = t(pick(rng, [2, 3, 5]), 'ab2', pick(rng, [7, 11])), v = t(3, 'a2b-3', pick(rng, [5, 10])), w = div(inv(u), inv(v))
  const d = nz(rng, 4), e = pick(rng, [-4, -3, -2, 2, 3, 4]), top = t(d * e, 'a3b3'), low = t(e, 'a2b2'), z = power(div(top, low), -2)
  const a = ENV.a
  return {
    text: tasks('Știind că $a$ și $b$ sunt numere reale nenule, efectuați:', [first, `\\left(${tx(u)}\\right)^{-1} : \\left(${tx(v)}\\right)^{-1}`, `\\left\\{\\left[${tx(top)} : \\left(${tx(low)}\\right)\\right]^{2}\\right\\}^{-1}`]),
    solution: lines('Folosim regulile de calcul cu puteri; $x^{-1} = \\frac{1}{x}$.', `a) $a^{${m * n}} : a^{${k}} - a^2 + ${j}a - ${j}a = a^2 - a^2 = 0$`, `b) $\\left(${tx(u)}\\right)^{-1} \\cdot \\left(${tx(v)}\\right) = ${tx(w)}$`, `c) $\\left[(${tx(t(d, 'ab'))})^{2}\\right]^{-1} = ${par(z)}$`),
    verify: () => near((a ** m) ** n / a ** k - a * (a - j) - j * a, 0) && near(val(w), val(v) / val(u)) && near(val(z), (val(top) / val(low)) ** -2),
  }
}

// ---------- Consolidare ----------

/** p. 42, II.1.1 ex. 8 */
export function cmLitReduceMany(rng: Rng): Made {
  const s = pick(rng, [2, 3, 5]), k = shuffle(rng, [2, 3, 4, 5, 6])
  const list = [
    shuffle(rng, [t(nz(rng), 'x'), t(nz(rng), 'x'), t(nz(rng), 'x2'), t(nz(rng), 'x2'), t(nz(rng), 'xy'), t(nz(rng), 'xy')]),
    shuffle(rng, [ratio(rng, 'x2'), ratio(rng, 'x2'), ratio(rng, 'y'), ratio(rng, 'y'), ratio(rng, 'x2')]),
    [under(1, k[0], s, 'x'), t(-1, 'x', 1, s), under(-1, k[1], s, 'x'), under(1, k[2], s, 'x'), t(nz(rng), 'xy'), under(1, k[3], 1, 'xy')],
  ].map((l): [string, T[], number] => [sum(l), col(l), value(l)])
  return compute('Reduceți termenii asemenea:', 'Grupăm termenii cu aceeași parte literală și le adunăm coeficienții.', list)
}

/** p. 42, II.1.1 ex. 9 */
export function cmLitBrackets(rng: Rng): Made {
  const two = () => int(rng, 2, 7)
  return compute('Desfaceți parantezele și reduceți termenii asemenea:', 'Semnul (sau factorul) din fața parantezei se înmulțește cu fiecare termen din ea, apoi reducem termenii asemenea.', [
    bracketItem([group(1, t(nz(rng), 'x'), t(nz(rng))), group(1, t(nz(rng), 'x'), t(nz(rng, 15))), group(1, t(nz(rng, 15)), t(nz(rng), 'x'))]),
    bracketItem([group(1, t(nz(rng), 'x'), t(nz(rng), 'y'), t(nz(rng, 4), 'z')), group(-1, t(nz(rng), 'x'), t(nz(rng), 'y'), t(nz(rng, 4), 'z')), group(1, t(nz(rng, 12), 'x'), t(nz(rng), 'y'), t(nz(rng, 4), 'z'))]),
    bracketItem([t(nz(rng, 15), 'x'), group(-two(), t(nz(rng, 4)), t(nz(rng, 4), 'x2')), group(two(), t(nz(rng), 'x2'), t(nz(rng), 'x'), t(nz(rng)))]),
  ])
}

/** p. 43, II.1.1 ex. 10 */
export function cmLitNested(rng: Rng): Made {
  const x = () => t(nz(rng), 'x'), y = () => t(nz(rng), 'y'), c = () => t(nz(rng, 12)), q2 = () => t(nz(rng, 5), 'x2')
  return compute('Efectuați:', 'Desfacem parantezele din interior spre exterior: rotunde, drepte, apoi acolade.', [
    bracketItem([x(), group(-1, y(), group(-1, x(), y(), c())), c(), x()]),
    bracketItem([y(), group(1, x(), group(-1, x(), y(), group(-1, x(), c(), y())))]),
    bracketItem([c(), group(1, x(), group(1, q2(), c()), group(-1, x(), c())), group(-1, c(), q2(), x())]),
  ])
}

/** p. 43, II.1.1 ex. 11 */
export function cmLitPeriodic(rng: Rng): Made {
  const ninths = (l: string): T => {
    const n = int(rng, 0, 3) * 9 + int(rng, 1, 8), sign = pick(rng, [1, -1])
    return { ...t(sign * n, l, 9), s: `${sign < 0 ? '-' : ''}${Math.floor(n / 9)}{,}(${n % 9})${letters(lit(l))}` }
  }
  const tenth = (l: string): T => { const n = pick(rng, [-1, 1]) * (10 * int(rng, 0, 3) + int(rng, 1, 9)); return { ...t(n, l, 10), s: `${dec(n / 10)}${letters(lit(l))}` } }
  return compute('Efectuați, reducând termenii asemenea:', 'Scriem zecimalele ca fracții ($0{,}(a) = \\frac{a}{9}$), desfacem parantezele și reducem termenii asemenea.', [
    bracketItem([group(1, tenth('a'), tenth('b'), tenth('')), group(-1, tenth('a'), tenth('b'), tenth(''))]),
    bracketItem([group(1, ninths('a'), ninths('b')), group(1, ninths('a'), ninths('b')), group(-int(rng, 2, 4), t(int(rng, 1, 5), 'a'), t(-int(rng, 1, 5), 'b'))]),
  ])
}

/** p. 43, II.1.1 ex. 12 */
export function cmLitRadicalBrackets(rng: Rng): Made {
  const s = pick(rng, [2, 3, 5]), r = pick(rng, [2, 3, 5].filter((v) => v !== s)), k = shuffle(rng, [2, 3, 4, 5, 6, 7])
  const f = (sign: number, c: number, m: number): T => under(sign, c, m, '')
  return compute('Efectuați:', 'Scoatem factorii de sub radicali, înmulțim cu fiecare termen din paranteză și reducem termenii asemenea.', [
    bracketItem([
      group(f(1, k[0], s), t(k[1], 'y', 1, s), under(-1, k[2], s, '')),
      group(t(1, {}, 1, s), t(k[3], '', 1, s), under(-1, k[4], s, 'y')),
      group(t(-1, {}, 1, r), t(1, 'y', 1, r), under(-1, k[5], r, '')),
    ]),
    bracketItem([
      group(t(k[0], 'z'), under(1, k[1], s, ''), under(1, k[2], r, '')),
      group(t(-k[3], 'z'), under(1, k[4], r, ''), under(1, k[5], s, '')),
    ]),
    bracketItem([
      group(t(int(rng, 2, 5), 'x2'), under(1, k[5], s, ''), under(-1, k[0], s, '')),
      group(t(nz(rng, 5), 'x2'), under(1, k[1], r, ''), under(-1, k[2], r, '')),
    ]),
  ])
}

/** p. 43, II.1.1 ex. 13 */
export function cmLitRationalize(rng: Rng): Made {
  const [m, n] = shuffle(rng, [2, 3, 5, 7]), v = pick(rng, ['x', 'y', 'z'])
  /** a/√(k²r)·v, with the radical kept in the denominator */
  const over = (r: number, sign = 1): T => {
    const k = int(rng, 1, 4), a = int(rng, 1, 6) * k * r
    return { ...t(sign * a, v, k * r, r), s: `${sign < 0 ? '-' : ''}\\frac{${a}}{\\sqrt{${k * k * r}}}${v}` }
  }
  const root = (r: number): T => under(1, int(rng, 2, 9), r, v)
  return compute('Calculați:', 'Raționalizăm numitorii și scoatem factorii de sub radicali, apoi reducem termenii asemenea.', [
    bracketItem([group(1, over(m), over(n, -1)), group(1, over(m), over(n)), group(-1, over(m), over(n, -1))]),
    bracketItem([group(1, root(m), over(m, -1)), group(1, root(m), over(m)), group(-1, over(m), over(m))]),
  ])
}

/** p. 45, II.1.2 ex. 4 */
export function cmLitMonoChain(rng: Rng): Made {
  const c = () => nz(rng, 4), s = pick(rng, [2, 3, 5]), [s1, s2] = shuffle(rng, [2, 3, 5, 7])
  const rows: [T, string, T, string, T][] = [
    [t(c(), 'a2'), '\\cdot', t(c(), 'ab'), ':', t(c(), 'a2b')],
    [ratio(rng, 'a5b'), ':', ratio(rng, 'a3b2'), '\\cdot', t(c(), 'ab2')],
    [ratio(rng, 'a'), '\\cdot', ratio(rng, 'a2b'), ':', ratio(rng, 'a3b')],
    [t(c(), 'a2', 1, s), '\\cdot', t(c(), 'a3b2'), ':', t(1, 'a4b2', 1, s)],
    [t(1, 'a2', 1, s1 * s2), '\\cdot', t(-1, 'bc', 1, s1), ':', t(-int(rng, 1, 3), 'abc', 1, s2)],
  ]
  const list = shuffle(rng, rows).slice(0, 4).map(([a, o, b, p, d]): [string, T[], number] => [
    `${par(a)} ${o} ${o === ':' ? wrap(b) : par(b)} ${p} ${p === ':' ? wrap(d) : par(d)}`,
    [(p === ':' ? div : mul)((o === ':' ? div : mul)(a, b), d)],
    p === ':' ? (o === ':' ? val(a) / val(b) : val(a) * val(b)) / val(d) : (o === ':' ? val(a) / val(b) : val(a) * val(b)) * val(d),
  ])
  return compute('Știind că $a$, $b$, $c$ sunt numere reale nenule, efectuați:', 'Efectuăm înmulțirile și împărțirile în ordine, de la stânga la dreapta.', list)
}

/** p. 45, II.1.2 ex. 5 */
export function cmLitMonoSum(rng: Rng): Made {
  /** pairs (dividend : divisor) whose quotient is the given monomial */
  const by = (quot: T, divisor: T): [string, T, number] => [`(${tx(mul(quot, divisor))}) : (${tx(divisor)})`, quot, val(mul(quot, divisor)) / val(divisor)]
  const prod = (a: T, b: T): [string, T, number] => [`${par(a)} \\cdot ${par(b)}`, mul(a, b), val(a) * val(b)]
  const make = (parts: [number, [string, T, number]][]): [string, T[], number] => [
    join(parts.map(([g, [s]]) => (g < 0 ? '-' : '') + s)),
    col(parts.map(([g, [, m]]) => mul(t(g), m))),
    parts.reduce((acc, [g, [, , v]]) => acc + g * v, 0),
  ]
  const c = () => nz(rng, 7), d = () => nz(rng, 5) * 1, sg = () => pick(rng, [1, -1])
  return compute('Efectuați (literele reprezintă numere reale nenule):', 'Calculăm întâi fiecare produs și fiecare cât, apoi reducem termenii asemenea.', [
    make([[1, by(t(c(), 'x3'), t(int(rng, 2, 9), 'x2'))], [sg(), by(t(c(), 'x3'), t(-int(rng, 2, 4), 'x4'))], [1, prod(t(d(), 'x2'), t(-int(rng, 2, 4), 'x'))], [-1, by(t(c(), 'x3'), t(-int(rng, 2, 14), 'x6'))]]),
    make([[1, prod(t(d(), 'x'), t(c(), 'xy3'))], [1, prod(t(d(), 'x2y'), t(c(), 'y2'))], [sg(), by(t(c(), 'x2y3'), t(-int(rng, 2, 14), 'x2y2'))], [1, by(t(c(), 'x2y3'), t(-int(rng, 2, 6), 'x3y'))]]),
    make([[1, by(t(c(), 'xy'), t(int(rng, 2, 15), 'x2y'))], [-1, by(t(c(), 'xy3'), t(-int(rng, 2, 17), 'x4'))], [1, prod(t(d(), 'xy'), t(int(rng, 2, 4), 'y2'))], [sg(), by(t(c(), 'xy'), t(-int(rng, 2, 14), 'x5y5'))]]),
  ])
}

/** A product of polynomials written with brackets, and its reduced form. */
type Fac = T[][]
const facTex = (f: Fac) => f.map((p) => (p.length === 1 ? tx(p[0]) : `(${sum(p)})`)).join('')
const facVal = (f: Fac) => f.reduce((s, p) => s * value(p), 1)
const facOut = (f: Fac) => f.reduce((s, p) => times(s, p), [t(1)])
const combo = (l: [number, Fac][]): [string, T[], number] => [
  join(l.map(([g, f]) => (g < 0 ? '-' : '') + facTex(f))),
  col(l.flatMap(([g, f]) => facOut(f).map((a) => mul(t(g), a)))),
  l.reduce((s, [g, f]) => s + g * facVal(f), 0),
]
const linear = (rng: Rng, v = 'x', k = 3, c = 8) => [t(int(rng, 1, k), v), t(nz(rng, c))]

/** p. 45, II.1.2 ex. 6 */
export function cmLitBinomials(rng: Rng): Made {
  const list = range(1, 4).map((i) => combo([[1, [linear(rng, 'x', i < 3 ? 1 : 5), linear(rng, 'x', i < 3 ? 1 : 8)]]]))
  return compute('Efectuați produsele:', 'Înmulțim fiecare termen din prima paranteză cu fiecare termen din a doua.', list)
}

/** p. 45, II.1.2 ex. 7 */
export function cmLitProductSum(rng: Rng): Made {
  const l = () => linear(rng), q3 = () => [t(int(rng, 1, 2), 'x2'), t(nz(rng, 4), 'x'), t(nz(rng, 5))]
  return compute('Efectuați:', 'Calculăm fiecare produs; minusul din fața unui produs schimbă toate semnele lui.', [
    combo([[1, [l(), l()]], [pick(rng, [1, -1]), [l(), l()]], [-1, [[t(int(rng, 2, 3), 'x')], l()]]]),
    combo([[1, [[t(1, 'x2'), t(nz(rng, 4), 'x')], l()]], [-1, [[t(1, 'x2')], l()]], [1, [l(), [t(nz(rng, 4)), t(1, 'x2')]]], [-1, [[t(int(rng, 2, 9))]]]]),
    combo([[1, [l(), q3()]], [-1, [l(), q3()]]]),
  ])
}

/** p. 45, II.1.2 ex. 8 */
export function cmLitProductLong(rng: Rng): Made {
  const tri = (v: string) => [t(1, `${v}2`), t(nz(rng, 3), v), t(nz(rng, 6))]
  const two = () => [t(int(rng, 1, 6), 'a2b'), t(nz(rng, 8), 'ab2')]
  return compute('Eliminați parantezele, reduceți termenii asemenea și calculați:', 'Înmulțim parantezele termen cu termen, apoi reducem termenii asemenea.', [
    combo([[1, [tri('a'), tri('a')]], [pick(rng, [1, -1]), [tri('a'), tri('a')]]]),
    combo([[1, [two(), two()]], [-1, [two(), two()]]]),
    combo([[1, [linear(rng, 'a', 5, 4), tri('a')]], [-1, [tri('a'), tri('a')]]]),
  ])
}

/** p. 46, II.1.3 ex. 3 */
export function cmLitPowerOrder(rng: Rng): Made {
  const [s, r] = shuffle(rng, [2, 3, 5, 7]), m = int(rng, 2, 4), n = int(rng, 4, 6), k = m + n - 2
  const base = t(1, 'x', 1, s), j = int(rng, 2, 4), big = t(j, 'xy', 1, s), low = t(-1, 'x', 1, s), last = t(-1, 'y', 1, r)
  const u = t(j, 'x', 1, 2), w = t(1, 'x3', 1, 32)
  const b = (a: T, e: number) => `\\left(${tx(a)}\\right)^{${e}}`
  return compute('Calculați, pentru $x, y \\ne 0$:', 'Efectuăm întâi ridicările la putere, apoi înmulțirile și împărțirile, apoi adunările și scăderile.', [
    [`${b(base, m)} \\cdot ${b(base, n)} : ${b(base, k)}`, [power(base, 2)], (val(base) ** m * val(base) ** n) / val(base) ** k],
    [`${b(big, 2)} : ${b(low, 2)} + ${b(last, 2)}`, col([div(power(big, 2), power(low, 2)), power(last, 2)]), val(big) ** 2 / val(low) ** 2 + val(last) ** 2],
    [`${b(u, 2)} - (\\sqrt{32}x^{3}) : (\\sqrt{2}x) + (${-j}x)^{2}`, col([power(u, 2), mul(t(-1), div(w, t(1, 'x', 1, 2))), power(t(-j, 'x'), 2)]), val(u) ** 2 - val(w) / val(t(1, 'x', 1, 2)) + (j * ENV.x) ** 2],
    [`${tx(t(1, 'x', 1, r))} \\cdot ${b(low, 3)} + ${b(t(1, 'x', 1, r), 3)} \\cdot (${tx(t(1, 'x', 1, s))})`, col([mul(t(1, 'x', 1, r), power(low, 3)), mul(power(t(1, 'x', 1, r), 3), t(1, 'x', 1, s))]), val(t(1, 'x', 1, r)) * val(low) ** 3 + val(t(1, 'x', 1, r)) ** 3 * val(t(1, 'x', 1, s))],
  ])
}

/** p. 46, II.1.3 ex. 4 */
export function cmLitPolyDivPower(rng: Rng): Made {
  const k = int(rng, 2, 13), s = pick(rng, [2, 3, 5]), P = [t(nz(rng, 4)), t(nz(rng, 4), 'a'), t(nz(rng, 4), 'a2')], d = t(-k, 'a'), top = times(P, [d])
  const Q = [t(nz(rng, 4), 'a'), t(nz(rng, 4), 'a2')], low = t(-1, 'a', 1, s), cube = power(low, 3), top2 = times(Q, [cube])
  const res = col([...P, ...Q.map((x) => mul(t(-1), x))])
  const first: [string, T[], number] = [`(${sum(top)}) : (${tx(d)}) - (${sum(top2)}) : \\left(${tx(low)}\\right)^{3}`, res, value(top) / val(d) - value(top2) / val(low) ** 3]
  // ((ka√r)⁴ − (ja²)²) : (ma) − n·a⁵b² : (√s·ab)² + (−c·a)³
  const r = pick(rng, [2, 3]), j = int(rng, 2, 3), u = t(j, 'a', 1, r), w = t(int(rng, 1, 3), 'a2', 1, pick(rng, [2, 3, 5])), m = pick(rng, [2, 4]), h = int(rng, 2, 9) * s, c = int(rng, 2, 4)
  const num = col([power(u, 4), mul(t(-1), power(w, 2))]), root = t(1, 'ab', 1, s)
  const second: [string, T[], number] = [
    `\\left[\\left(${tx(u)}\\right)^{4} - \\left(${tx(w)}\\right)^{2}\\right] : (${m}a) - ${h}a^{5}b^{2} : \\left(${tx(root)}\\right)^{2} + (${-c}a)^{3}`,
    col([...num.map((x) => div(x, t(m, 'a'))), mul(t(-1), div(t(h, 'a5b2'), power(root, 2))), power(t(-c, 'a'), 3)]),
    (val(u) ** 4 - val(w) ** 2) / (m * ENV.a) - (h * ENV.a ** 5 * ENV.b ** 2) / val(root) ** 2 + (-c * ENV.a) ** 3,
  ]
  return compute('Fie $a$, $b$ două numere reale nenule. Calculați:', 'Efectuăm puterile, apoi împărțim fiecare termen din paranteză și reducem termenii asemenea.', [first, second])
}

/** p. 46, II.1.3 ex. 5 */
export function cmLitPowerProduct(rng: Rng): Made {
  const v = pick(rng, ['x', 'a', 'y'])
  const list = [1, 2, pick(rng, [3, 4, 5])].map((step) => {
    const count = int(rng, 10, 60), last = 1 + (count - 1) * step, total = (count * (1 + last)) / 2
    return { task: `${v} \\cdot ${v}^{${1 + step}} \\cdot ${v}^{${1 + 2 * step}} \\cdot \\ldots \\cdot ${v}^{${last}}`, step, last, count, total }
  })
  return {
    text: tasks('Calculați, scriind rezultatul sub forma unei puteri:', list.map((p) => p.task)),
    solution: lines('La înmulțirea puterilor cu aceeași bază adunăm exponenții (suma Gauss).', ...items(list.map((p) => `$${v}^{1 + ${1 + p.step} + \\ldots + ${p.last}} = ${v}^{${p.total}}$ (sunt ${de(p.count)} termeni).`))),
    verify: () => list.every((p) => range(0, p.count - 1).reduce((s, i) => s + 1 + i * p.step, 0) === p.total),
  }
}

/** p. 47, II.1.3 ex. 7 */
export function cmLitPowerSum(rng: Rng): Made {
  const p = int(rng, 2, 5), q = pick(rng, [2, 3, 4, 5, 7].filter((x) => x !== p)), r = int(rng, 1, 9), m = int(rng, 1, 5), B = m + r, n = pick(rng, [20, 50, 100, 2010, 2024])
  const g = `(${m} + ${p}a - ${q}b)`, res = B === 2 ? `2 \\cdot (2^{${n}} - 1)` : `\\frac{${B}}{${B - 1}}\\left(${B}^{${n}} - 1\\right)`
  return {
    text: lines(`Știind că $${p}a - ${q}b - ${r} = 0$, calculați suma:`, show(`S = ${g} + ${g}^{2} + ${g}^{3} + \\ldots + ${g}^{${n}}`)),
    solution: lines(`Din condiție, $${p}a - ${q}b = ${r}$, deci fiecare paranteză este egală cu $${B}$: $S = ${B} + ${B}^{2} + \\ldots + ${B}^{${n}}$.`, `Înmulțim cu $${B}$ și scădem suma inițială: $${B === 2 ? '' : B}S - S = ${B}^{${n + 1}} - ${B}$, de unde`, show(`S = ${res}`)),
    verify: () => { let s = 0n, x = 1n; for (let i = 0; i < 12; i++) { x *= BigInt(B); s += x } return s * BigInt(B - 1) === BigInt(B) * (BigInt(B) ** 12n - 1n) },
  }
}

// ---------- Aprofundare ----------

/** p. 43, II.1.1 ex. 14 */
export function cmLitNamedSums(rng: Rng): Made {
  const A = [t(nz(rng), 'x'), t(nz(rng))], B = [t(nz(rng), 'x'), t(nz(rng))], C = [t(nz(rng, 3), 'y'), t(nz(rng, 5), 'x'), t(nz(rng))], D = [t(nz(rng, 5), 'x'), t(nz(rng, 3), 'y'), t(nz(rng))]
  const all = [A, B, C, D]
  const list = shuffle(rng, [['A + B', [1, 1, 0, 0]], ['A + C - B', [1, -1, 1, 0]], ['A - B + C - D', [1, -1, 1, -1]], ['A + D + (C - B)', [1, -1, 1, 1]], ['B - (D - C)', [0, 1, 1, -1]], ['2A - B - D', [2, -1, 0, -1]]] as [string, number[]][]).slice(0, 3)
  const res = list.map(([, k]) => col(all.flatMap((P, i) => P.map((a) => mul(t(k[i]), a)))))
  return {
    text: lines(`Dacă $A = ${sum(A)}$, $B = ${sum(B)}$, $C = ${sum(C)}$ și $D = ${sum(D)}$, calculați:`, ...items(list.map(([s]) => `$${s}$`))),
    solution: lines('Înlocuim fiecare expresie, între paranteze, apoi reducem termenii asemenea.', ...items(list.map(([s], i) => `$${s} = ${sum(res[i])}$`))),
    verify: () => list.every(([, k], i) => near(value(res[i]), all.reduce((s, P, j) => s + k[j] * value(P), 0))),
  }
}

/** p. 43, II.1.1 ex. 15 */
export function cmLitQuadrilateral(rng: Rng): Made {
  // the fourth side comes out equal to the second
  const j = int(rng, 2, 9), k = int(rng, 2, 4), m = int(rng, 1, j), u = m + int(rng, 1, 2)
  const s1 = [t(1, 'a'), t(j, 'b')], d2 = [t(k, 'a'), t(-m, 'b')], s2 = col([...s1, ...d2]), d3 = [t(k, 'a'), t(-u, 'b')]
  const s3 = col([...s2, ...d3.map((x) => mul(t(-1), x))]), s4 = s2
  const P = col([...s1, ...s2, ...s3, ...s4])
  return {
    text: `Perimetrul unui patrulater este egal cu $${sum(P)}$, unde $a > ${u}b > 0$. O latură are lungimea $${sum(s1)}$, a doua este cu $${sum(d2)}$ mai mare decât prima, iar a treia este cu $${sum(d3)}$ mai mică decât a doua. Aflați lungimile celorlalte laturi și precizați care laturi sunt egale.`,
    solution: lines(`A doua latură: $(${sum(s1)}) + (${sum(d2)}) = ${sum(s2)}$.`, `A treia latură: $(${sum(s2)}) - (${sum(d3)}) = ${sum(s3)}$.`, `A patra latură: $${sum(P)} - [(${sum(s1)}) + (${sum(s2)}) + (${sum(s3)})] = ${sum(s4)}$.`, 'Deci a doua și a patra latură au lungimi egale.'),
    verify: () => near(value(P), value(s1) + value(s2) + value(s3) + value(s4)) && near(value(s2) - value(s1), value(d2)) && near(value(s2) - value(s3), value(d3)),
  }
}

/** p. 43, II.1.1 ex. 16 */
export function cmLitRationalPair(rng: Rng): Made {
  const s = pick(rng, [2, 3]), r = pick(rng, [5, 7].filter((v) => v !== s))
  for (;;) {
    const x0 = nz(rng, 5), y0 = nz(rng, 5)
    // |u√r − v√s| taken as it is positive: [sign·u, sign·(−v)] are the coefficients of √r and √s
    const make = () => {
      const u = int(rng, 1, 9), v = int(rng, 1, 9), sg = u * u * r > v * v * s ? 1 : -1
      return { u, v, cr: sg * u, cs: -sg * v, tex: `\\sqrt{\\left(${u === 1 ? `\\sqrt{${r}}` : `\\sqrt{${u * u * r}}`} - \\sqrt{${v * v * s}}\\right)^{2}}`, abs: `${join([surd(sg * u, 1, r), surd(-sg * v, 1, s)])}` }
    }
    const X = make(), Y = make(), Z = make(), det = X.cr * Y.cs - Y.cr * X.cs
    if (det === 0) continue
    // q = X·x + Y·y − Z + c + e√s + f√r rational: the coefficients of √r and √s vanish at (x0, y0)
    const fr = Z.cr - X.cr * x0 - Y.cr * y0, fs = Z.cs - X.cs * x0 - Y.cs * y0, c = int(rng, 1, 9)
    if (fr === 0 || fs === 0 || Math.abs(fr) > 60 || Math.abs(fs) > 60) continue
    const tail = join([String(c), surd(fs, 1, s), surd(fr, 1, r)])
    const q = `${X.tex} \\cdot x + ${Y.tex} \\cdot y - ${Z.tex} + ${tail}`
    const eq = (a: number, b: number, k: number) => `${sum([t(a, 'x'), t(b, 'y')])} = ${k}`
    return {
      text: lines('Determinați numerele raționale $x$ și $y$ pentru care numărul următor este rațional:', show(`q = ${q}`)),
      solution: lines('Folosim $\\sqrt{t^2} = |t|$ și comparăm numerele ca să alegem semnul.', show(`q = (${X.abs})x + (${Y.abs})y - (${Z.abs}) + ${tail}`), `Numărul este rațional când coeficienții lui $\\sqrt{${r}}$ și $\\sqrt{${s}}$ sunt nuli:`, show(`${eq(X.cr, Y.cr, Z.cr - fr)}, \\qquad ${eq(X.cs, Y.cs, Z.cs - fs)}`), `de unde $x = ${x0}$, $y = ${y0}$.`),
      verify: () => {
        const abs = (p: { u: number; v: number }) => Math.abs(p.u * Math.sqrt(r) - p.v * Math.sqrt(s))
        const got = abs(X) * x0 + abs(Y) * y0 - abs(Z) + c + fs * Math.sqrt(s) + fr * Math.sqrt(r)
        return Math.abs(got - Math.round(got)) < 1e-7
      },
    }
  }
}

/** p. 45, II.1.2 ex. 9 */
export function cmLitSquareRect(rng: Rng): Made {
  const k = int(rng, 1, 6), m = int(rng, 1, 5), p = int(rng, 2, 6), h = int(rng, 1, 5)
  const side = [t(k, 'a2'), t(k * m, 'ab')], per = col(side.map((x) => mul(t(4), x))), area = times(side, side)
  const len = [t(1, 'a2'), t(h, 'ab')], wid = t(p, 'ab'), A = times(len, [wid]), P = col([...len, wid].map((x) => mul(t(2), x)))
  return {
    text: lines(`a) Calculați aria unui pătrat care are perimetrul egal cu $${4 * k}a(${join(['a', tx(t(m, 'b'))])})$, unde $a, b > 0$.`, `b) Aria unui dreptunghi este $${p === 1 ? '' : p}a^{2}b(${join(['a', tx(t(h, 'b'))])})$, unde $a, b > 0$, iar lungimea dreptunghiului este $a(${join(['a', tx(t(h, 'b'))])})$. Aflați perimetrul dreptunghiului.`),
    solution: lines(`a) Latura pătratului este $l = ${k === 1 ? '' : k}a(${join(['a', tx(t(m, 'b'))])}) = ${sum(side)}$, deci aria este $l^2 = ${sum(area)}$.`, `b) Lățimea este aria împărțită la lungime: $${tx(wid)}$. Perimetrul: $2(${sum(len)} + ${tx(wid)}) = ${sum(P)}$.`),
    verify: () => near(4 * value(side), value(per)) && near(value(area), value(side) ** 2) && near(value(A) / value(len), val(wid)) && near(value(P), 2 * (value(len) + val(wid))),
  }
}

/** p. 45, II.1.2 ex. 10–11 */
export function cmLitAreas(rng: Rng): Made {
  const k = 2 * int(rng, 1, 4), p = int(rng, 2, 5), q = int(rng, 2, 5)
  const base = times([t(k, 'ab')], [t(p), t(q, 'a')]), h = times([t(1, 'b')], [t(p), t(-q, 'a')])
  const tri = times(base, h).map((a) => div(a, t(2)))
  const [m, n, j] = [int(rng, 1, 5), int(rng, 1, 5), int(rng, 1, 4)]
  const big = [t(2 * m, 'a'), t(j, 'c')], small = [t(2 * n, 'b'), t(j, 'c')], high = [t(m, 'a'), t(n, 'b'), t(j, 'c')], trap = times(col([...big, ...small]).map((a) => div(a, t(2))), high)
  return {
    text: lines(`a) Calculați aria unui triunghi care are baza egală cu $${k}ab(${p} + ${q}a)$ și înălțimea corespunzătoare egală cu $b(${p} - ${q}a)$, unde $0 < a < ${surd(p, q, 1)}$ și $b > 0$.`, `b) Un trapez are baza mare $${sum(big)}$, baza mică $${sum(small)}$ și înălțimea $${sum(high)}$, unde $a, b, c > 0$. Exprimați aria trapezului în funcție de $a$, $b$ și $c$.`),
    solution: lines(`a) $\\mathcal{A} = \\frac{${k}ab(${p} + ${q}a) \\cdot b(${p} - ${q}a)}{2} = ${k / 2 === 1 ? '' : k / 2}ab^{2}(${p} + ${q}a)(${p} - ${q}a) = ${sum(tri)}$`, `b) $\\mathcal{A} = \\frac{(B + b) \\cdot h}{2} = (${sum(col([...big, ...small]).map((a) => div(a, t(2))))})(${sum(high)}) = ${sum(trap)}$`),
    verify: () => near(value(tri), (value(base) * value(h)) / 2) && near(value(trap), ((value(big) + value(small)) * value(high)) / 2),
  }
}

/** p. 45, II.1.2 ex. 12 */
export function cmLitIsosceles(rng: Rng): Made {
  const u = int(rng, 2, 5), v = int(rng, 1, 9), w = int(rng, u, 6), z = int(rng, 1, 9)
  // base ux + v, equal sides wx − z
  const P = `${u + 2 * w}x${v - 2 * z === 0 ? '' : v > 2 * z ? ` + ${v - 2 * z}` : ` - ${2 * z - v}`}`, side = `${w === 1 ? '' : w}x - ${z}`
  const min = Math.floor((v + 2 * z) / (2 * w - u)) + 1
  return {
    text: `Un triunghi isoscel are perimetrul egal cu $${P}$, iar baza egală cu $${u}x + ${v}$, unde $x \\in ${N}^*$. a) Exprimați lungimile celorlalte laturi ale triunghiului. b) Aflați cel mai mic număr natural $x$ pentru care triunghiul există.`,
    solution: lines(`a) Laturile egale: $\\frac{${P} - (${u}x + ${v})}{2} = ${side}$.`, `b) Baza trebuie să fie mai mică decât suma celorlalte două laturi: $${u}x + ${v} < ${2 * w}x - ${2 * z}$, adică $${2 * w - u === 1 ? '' : 2 * w - u}x > ${v + 2 * z}$. Cel mai mic număr natural este $x = ${min}$.`),
    verify: () => { const ok = (x: number) => u * x + v < 2 * (w * x - z); return ok(min) && !ok(min - 1) && u * min + v + 2 * (w * min - z) === (u + 2 * w) * min + v - 2 * z },
  }
}

/** p. 47, II.1.3 ex. 9 */
export function cmLitMinusOne(rng: Rng): Made {
  const k = shuffle(rng, range(2, 9)).slice(0, 2), e = int(rng, 0, 3), [u, v] = pick(rng, [['x', 'y'], ['a', 'b']]), d = int(rng, 2, 3)
  const exp = (i: number) => (i === 0 ? '2n' : `2n + ${i}`)
  const list = [[k[0], u], [k[1], v], [k[1], v], [k[0], u]] as [number, string][]
  const first = list.map(([c, l], i) => `(-1)^{${exp(e + i)}} \\cdot ${c}${l}`).join(' + ')
  const second = `(-1)^{n} \\cdot ${u}^{${d}} \\cdot (-1)^{n+1} \\cdot ${k[0]}${v} - (-1)^{n+1} \\cdot ${u}^{${d}} \\cdot (-1)^{n+2} \\cdot ${k[1]}${v}`
  const diff = k[1] - k[0], res = `${diff === 1 ? '' : diff === -1 ? '-' : diff}${u}^{${d}}${v}`
  return {
    text: tasks(`Calculați, pentru $n \\in ${N}$:`, [first, second]),
    solution: lines('$(-1)$ la putere pară este $1$, iar la putere impară este $-1$; doi exponenți consecutivi au parități diferite.', `a) Semnele alternează, iar termenii se reduc doi câte doi: rezultatul este $0$.`, `b) $(-1)^{2n+1} \\cdot ${k[0]}${u}^{${d}}${v} - (-1)^{2n+3} \\cdot ${k[1]}${u}^{${d}}${v} = -${k[0]}${u}^{${d}}${v} + ${k[1]}${u}^{${d}}${v} = ${res}$`),
    verify: () => [0, 1, 2, 3].every((n) => list.reduce((s, [c, l], i) => s + (-1) ** (2 * n + e + i) * c * ENV[l], 0) < 1e-9 && near((-1) ** n * (-1) ** (n + 1) * k[0] * ENV[u] ** d * ENV[v] - (-1) ** (n + 1) * (-1) ** (n + 2) * k[1] * ENV[u] ** d * ENV[v], diff * ENV[u] ** d * ENV[v])),
  }
}

/** p. 47, II.1.3 ex. 10 */
export function cmLitPairProducts(rng: Rng): Made {
  for (;;) {
    const [x, y, z] = [int(rng, 1, 9), int(rng, 1, 9), int(rng, 1, 9)]
    if (gcd(x, y) === x && gcd(y, z) === z) continue
    const P = (x * y * z) ** 2
    return {
      text: `Fie $x, y, z$ numere naturale astfel încât $xy = ${x * y}$, $yz = ${y * z}$ și $xz = ${x * z}$. a) Calculați $x^2y^2z^2$. b) Calculați $x^2 + y^2 + z^2$.`,
      solution: lines(`a) Înmulțim cele trei relații: $x^2y^2z^2 = ${x * y} \\cdot ${y * z} \\cdot ${x * z} = ${P}$.`, `b) $x^2 = \\frac{x^2y^2z^2}{(yz)^2} = \\frac{${P}}{${(y * z) ** 2}} = ${x * x}$, la fel $y^2 = ${y * y}$ și $z^2 = ${z * z}$. Deci $x^2 + y^2 + z^2 = ${x * x + y * y + z * z}$.`),
      verify: () => x * y * (y * z) * (x * z) === P && P / (y * z) ** 2 === x * x,
    }
  }
}

/** p. 47, II.1.3 ex. 11 */
export function cmLitBox(rng: Rng): Made {
  const l = int(rng, 6, 16), L_ = l + int(rng, 2, 12), x = [0.5, 1, 1.5, 2]
  const V = (v: number) => v * (L_ - 2 * v) * (l - 2 * v), vals = x.map(V)
  const up = vals.every((v, i) => !i || v > vals[i - 1]), down = vals.every((v, i) => !i || v < vals[i - 1])
  const poly3 = join([`4x^3`, `-${2 * (L_ + l)}x^2`, `${L_ * l}x`])
  const truth = (b: boolean) => (b ? 'adevărată' : 'falsă')
  return {
    text: lines(`O bucată dreptunghiulară de carton are dimensiunile de ${de(L_)} dm și ${de(l)} dm. Din fiecare colț se taie câte un pătrat de latură $x$ dm, iar din ce rămâne se face, prin îndoire, o cutie în formă de paralelipiped dreptunghic.`, 'a) Exprimați în funcție de $x$ aria cartonului rămas.', 'b) Scrieți o expresie algebrică pentru volumul cutiei.', 'c) Comparați volumele pentru $x = 0{,}5$, $x = 1$, $x = 1{,}5$ și $x = 2$.', 'd) Precizați valoarea de adevăr, pe baza rezultatelor de la c): $P_1$: aria cartonului rămas scade când $x$ crește; $P_2$: volumul cutiei crește când $x$ crește; $P_3$: volumul cutiei scade când $x$ crește.'),
    solution: lines(`a) $\\mathcal{A} = ${L_} \\cdot ${l} - 4x^2 = ${L_ * l} - 4x^2$ (dm²)`, `b) $V = x(${L_} - 2x)(${l} - 2x) = ${poly3}$ (dm³)`, `c) ${x.map((v, i) => `$V(${dec(v)}) = ${dec(vals[i])}$`).join(', ')} (dm³).`, `d) $P_1$ este adevărată, $P_2$ este ${truth(up)}, $P_3$ este ${truth(down)}.`),
    verify: () => x.every((v) => near(V(v), 4 * v ** 3 - 2 * (L_ + l) * v * v + L_ * l * v)),
  }
}

/** p. 47, II.1.3 ex. 12 */
export function cmLitFall(rng: Rng): Made {
  const a = int(rng, 2, 9), tb = pick(rng, [8, 9, 11, 12, 13, 14, 15]), h = 10 * int(rng, 4, 10)
  const d = (49 * tb * tb) / 1000, H = Math.round((d + h / 100) * 1000) / 1000
  return {
    text: lines(`Un obiect în cădere liberă parcurge distanța $d = \\frac{1}{2}gt^2$, unde $g = 9{,}8$ m/s², iar $t$ este timpul în secunde.`, `a) Câți metri parcurge obiectul în primele $${a}$ secunde de cădere?`, `b) Un săritor cade de la înălțimea de $${dec(H)}$ m pe o saltea înaltă de ${de(h)} cm. În câte secunde atinge salteaua?`),
    solution: lines(`a) $d = \\frac{1}{2} \\cdot 9{,}8 \\cdot ${a}^2 = ${dec(4.9 * a * a)}$ m`, `b) Distanța de cădere este $${dec(H)} - ${dec(h / 100)} = ${dec(d)}$ m. Din $4{,}9t^2 = ${dec(d)}$ rezultă $t^2 = ${dec((tb * tb) / 100)}$, deci $t = ${dec(tb / 10)}$ s.`),
    verify: () => near(4.9 * (tb / 10) ** 2, H - h / 100),
  }
}

/** p. 48, II.1.3 ex. 13 */
export function cmLitPizza(rng: Rng): Made {
  for (;;) {
    const [k, m] = pick(rng, [[2, 5], [3, 2], [2, 6], [1, 17], [1, 19], [3, 3]]), D = k * k * m, c = int(rng, 6, 14)
    const d0 = 2 * int(rng, 9, 12), diam = [0, 8, 16, 24].map((x) => d0 + x), r = diam.map((x) => x / 2)
    const E = (x: number) => c + (x * x) / D
    const price = r.map((x) => Math.round(E(x)))
    const u = Math.round((10 * (price[3] - price[0])) / (r[3] - r[0])), w = u * r[0] - 10 * price[0]
    const A = (x: number) => (u * x - w) / 10
    const big = d0 + 2 * int(rng, 16, 19) - 1, R_ = big / 2
    const half = (v: number) => Math.abs((v % 1) - 0.5) < 0.02
    if (w <= 0 || r.some((x) => half(E(x)) || half(A(x))) || half(E(R_)) || r.every((x, i) => Math.round(A(x)) === price[i])) continue
    const eliza = `${c} + \\left(\\frac{r}{${k === 1 ? '' : k}\\sqrt{${m}}}\\right)^{2}`
    return {
      text: lines(`O pizzerie vinde pizza în patru mărimi: diametrul de ${de(diam[0])} cm costă ${de(price[0])} lei, de ${de(diam[1])} cm costă ${de(price[1])} lei, de ${de(diam[2])} cm costă ${de(price[2])} lei, iar de ${de(diam[3])} cm costă ${de(price[3])} lei.`, `Andrei propune pentru preț, în funcție de raza $r$ (în cm), formula $P = \\frac{${u}r - ${w}}{10}$, iar Eliza formula $P = ${eliza}$, rezultatul fiind rotunjit la un număr întreg.`, 'a) Verificați care formulă dă mai bine prețurile.', `b) Estimați, cu acea formulă, prețul unei pizza cu diametrul de ${de(big)} cm.`),
      solution: lines(`a) Razele sunt $${r.join('; ')}$ cm. Andrei: $${r.map((x) => dec(A(x))).join('; ')}$, adică $${r.map((x) => Math.round(A(x))).join('; ')}$ lei.`, `Eliza: $${r.map((x) => dec(E(x))).join('; ')}$, adică $${price.join('; ')}$ lei. Formula Elizei dă exact prețurile.`, `b) $r = ${dec(R_)}$ cm, $P = ${c} + \\frac{${dec(R_ * R_)}}{${D}}$, rotunjit la $${Math.round(E(R_))}$ lei.`),
      verify: () => r.every((x, i) => Math.round(c + (x / (k * Math.sqrt(m))) ** 2) === price[i]),
    }
  }
}

export const KINDS: Kind8[] = [
  { id: 'viii-cm-literal', joins: 'viii-literal', label: '', topic: 'Algebră', forms: {
    1: [cmLitParts, cmLitWhich, cmLitValue, cmLitValueMany, cmLitMatch, cmLitBlank, cmLitReduceShort, cmLitFactorTable, cmLitDivTable, cmLitProductChoice, cmLitPowers, cmLitPowerOps],
    2: [cmLitReduceMany, cmLitBrackets, cmLitNested, cmLitPeriodic, cmLitRadicalBrackets, cmLitRationalize, cmLitMonoChain, cmLitMonoSum, cmLitBinomials, cmLitProductSum, cmLitProductLong, cmLitPowerOrder, cmLitPolyDivPower, cmLitPowerProduct, cmLitPowerSum],
    3: [cmLitNamedSums, cmLitQuadrilateral, cmLitRationalPair, cmLitSquareRect, cmLitAreas, cmLitIsosceles, cmLitMinusOne, cmLitPairProducts, cmLitBox, cmLitFall, cmLitPizza],
  } },
]