// The figures of the national evaluation models, drawn as SVG from a short description, as they are in the book:
// thin black lines, dashed hidden edges, italic capital letters at the vertices. The same SVG is shown on the page
// and printed (system fonts only, so that the export draws it as it looks).

export type Pt = [number, number]
type Dir = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw' | 'c'

export interface Fig {
  /** the drawing's size in pixels, as printed */
  w: number
  h: number
  /** the named points; y goes down */
  p: Record<string, Pt>
  /** where the letter goes, when not away from the middle of the figure; '' hides it */
  l?: Partial<Record<string, Dir | ''>>
  /** chains of segments: "A-B-C-A D-E" */
  s?: string
  /** dashed chains, the same way */
  d?: string
  /** small dots at these points: "E O" */
  dot?: string
  /** circles: centre (a point or coordinates), radius */
  c?: { at: string | Pt; r: number; dashed?: boolean }[]
  /** ellipses, for round solids: centre, half-axes; the back half dashed when `back` */
  e?: { at: string | Pt; rx: number; ry: number; back?: boolean; dashed?: boolean }[]
  /** right angles, as "ACB": the mark at C */
  ra?: string[]
  /** angle arcs, as "BAC": an arc at A */
  ang?: string[]
  /** hatched regions, as chains "A-B-C" */
  hatch?: string[]
  /** free paths in the drawing's pixels, for what the rest cannot say (a semicircle, a bar) */
  path?: { d: string; dashed?: boolean; fill?: string; hatch?: boolean }[]
  /** free text: axis names, values */
  t?: { at: Pt; s: string; anchor?: 'start' | 'middle' | 'end'; size?: number; italic?: boolean }[]
  /** coordinate axes with arrows, from the origin's pixel: x from x0 to x1, y from y0 (bottom) to y1 (top) */
  axes?: { o: Pt; x: [number, number]; y: [number, number]; xl?: string; yl?: string }
  /** A separate view of the construction, with its own point labels. */
  detail?: Omit<Fig, 'detail'>
}

const OFF: Record<Exclude<Dir, 'c'>, Pt> = {
  n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0], ne: [0.75, -0.75], nw: [-0.75, -0.75], se: [0.75, 0.75], sw: [-0.75, 0.75],
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

/** "A'" is written A′, as in the book. */
/** A point's name as SVG text: primes as ′ and ″, the digits as an index (A1 → A₁). */
const letter = (name: string) =>
  esc(name.replace(/''/g, '″').replace(/'/g, '′')).replace(/(\d+)/g, '<tspan font-size="10" dy="3">$1</tspan>')

function chains(spec: string | undefined, fig: Fig): Pt[][] {
  if (!spec) return []
  return spec.trim().split(/\s+/).map((chain) => chain.split('-').map((n) => {
    const q = fig.p[n]
    if (!q) throw new Error(`Figura nu are punctul ${n}`)
    return q
  }))
}

const at = (fig: Fig, a: string | Pt): Pt => (typeof a === 'string' ? fig.p[a] : a)

/** Every point name a figure uses, so that a test can check they are all defined. */
export function namesUsed(fig: Fig): string[] {
  const out: string[] = []
  for (const spec of [fig.s, fig.d, fig.dot, ...(fig.hatch ?? [])]) if (spec) out.push(...spec.trim().split(/[\s-]+/))
  for (const a of [...(fig.ra ?? []), ...(fig.ang ?? [])]) out.push(...splitAngle(a))
  for (const c of [...(fig.c ?? []), ...(fig.e ?? [])]) if (typeof c.at === 'string') out.push(c.at)
  return out.filter(Boolean)
}

/** "ACB" or "A'C'B" into its three point names (a name is a letter with its primes or digits). */
function splitAngle(a: string): string[] {
  return a.match(/[A-Za-z][′'0-9]*/g) ?? []
}

const fmt = (n: number) => Number(n.toFixed(1))
const line = (pts: Pt[]) => pts.map((q, i) => `${i ? 'L' : 'M'}${fmt(q[0])} ${fmt(q[1])}`).join(' ')

/** left, top, right, bottom of what is drawn */
type Box = [number, number, number, number]

function figureBody(fig: Fig, box?: Box): string {
  const parts: string[] = []
  const stroke = 'stroke="#111" stroke-width="1.3" fill="none" stroke-linejoin="round"'
  const dash = 'stroke-dasharray="5 4"'
  let hatchUsed = false

  for (const h of fig.hatch ?? []) {
    for (const pts of chains(h, fig)) parts.push(`<path d="${line(pts)} Z" fill="url(#hatch)" stroke="none"/>`)
    hatchUsed = true
  }
  for (const p of fig.path ?? []) {
    if (p.hatch) hatchUsed = true
    const fill = p.hatch ? 'url(#hatch)' : p.fill ?? 'none'
    parts.push(`<path d="${p.d}" stroke="#111" stroke-width="1.3" fill="${fill}" fill-rule="evenodd" ${p.dashed ? dash : ''}/>`)
  }
  if (fig.axes) {
    const { o, x, y } = fig.axes
    parts.push(`<path d="M${x[0]} ${o[1]} L${x[1]} ${o[1]} M${o[0]} ${y[0]} L${o[0]} ${y[1]}" stroke="#111" stroke-width="1" fill="none"/>`)
    parts.push(`<path d="M${x[1]} ${o[1]} l-7 -3.5 l0 7 Z M${o[0]} ${y[1]} l-3.5 7 l7 0 Z" fill="#111"/>`)
    if (fig.axes.xl) parts.push(`<text x="${x[1] - 2}" y="${o[1] + 15}" text-anchor="end" font-style="italic" font-size="13">${esc(fig.axes.xl)}</text>`)
    if (fig.axes.yl) parts.push(`<text x="${o[0] + 7}" y="${y[1] + 9}" font-style="italic" font-size="13">${esc(fig.axes.yl)}</text>`)
  }
  for (const pts of chains(fig.s, fig)) parts.push(`<path d="${line(pts)}" ${stroke}/>`)
  for (const pts of chains(fig.d, fig)) parts.push(`<path d="${line(pts)}" ${stroke} ${dash}/>`)
  for (const c of fig.c ?? []) {
    const [cx, cy] = at(fig, c.at)
    parts.push(`<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${c.r}" ${stroke} ${c.dashed ? dash : ''}/>`)
  }
  for (const e of fig.e ?? []) {
    const [cx, cy] = at(fig, e.at)
    if (e.back) {
      parts.push(`<path d="M${fmt(cx - e.rx)} ${fmt(cy)} A${e.rx} ${e.ry} 0 0 0 ${fmt(cx + e.rx)} ${fmt(cy)}" ${stroke}/>`)
      parts.push(`<path d="M${fmt(cx - e.rx)} ${fmt(cy)} A${e.rx} ${e.ry} 0 0 1 ${fmt(cx + e.rx)} ${fmt(cy)}" ${stroke} ${dash}/>`)
    } else parts.push(`<ellipse cx="${fmt(cx)}" cy="${fmt(cy)}" rx="${e.rx}" ry="${e.ry}" ${stroke} ${e.dashed ? dash : ""}/>`)
  }
  for (const a of fig.ra ?? []) {
    const [p1, v, p2] = splitAngle(a).map((n) => fig.p[n])
    const u = unit(p1, v)
    const w = unit(p2, v)
    const k = 8
    const q1: Pt = [v[0] + u[0] * k, v[1] + u[1] * k]
    const q2: Pt = [v[0] + w[0] * k, v[1] + w[1] * k]
    const q: Pt = [q1[0] + w[0] * k, q1[1] + w[1] * k]
    parts.push(`<path d="${line([q1, q, q2])}" stroke="#111" stroke-width="1" fill="none"/>`)
  }
  for (const a of fig.ang ?? []) {
    const [p1, v, p2] = splitAngle(a).map((n) => fig.p[n])
    const r = 14
    const u = unit(p1, v)
    const w = unit(p2, v)
    const a1: Pt = [v[0] + u[0] * r, v[1] + u[1] * r]
    const a2: Pt = [v[0] + w[0] * r, v[1] + w[1] * r]
    const sweep = u[0] * w[1] - u[1] * w[0] > 0 ? 1 : 0
    parts.push(`<path d="M${fmt(a1[0])} ${fmt(a1[1])} A${r} ${r} 0 0 ${sweep} ${fmt(a2[0])} ${fmt(a2[1])}" stroke="#111" stroke-width="1" fill="none"/>`)
  }
  for (const name of (fig.dot ?? '').split(/\s+/).filter(Boolean)) {
    const [x, y] = fig.p[name]
    parts.push(`<circle cx="${fmt(x)}" cy="${fmt(y)}" r="2" fill="#111"/>`)
  }

  // the letters: away from the middle of the figure, unless told where; a letter that would sit on a line, a circle,
  // a point or another letter turns round its point to the nearest free place (26 November 2026, asked for)
  const names = Object.keys(fig.p)
  const mid: Pt = names.length ? [names.reduce((s, n) => s + fig.p[n][0], 0) / names.length, names.reduce((s, n) => s + fig.p[n][1], 0) / names.length] : [0, 0]
  const lines: [Pt, Pt][] = []
  for (const pts of [...chains(fig.s, fig), ...chains(fig.d, fig)]) for (let i = 1; i < pts.length; i++) lines.push([pts[i - 1], pts[i]])
  if (fig.axes) {
    const { o, x, y } = fig.axes
    lines.push([[x[0], o[1]], [x[1], o[1]]], [[o[0], y[0]], [o[0], y[1]]])
  }
  const rings = (fig.c ?? []).map((c) => ({ o: at(fig, c.at), r: c.r }))
  const ovals = (fig.e ?? []).map((e) => ({ o: at(fig, e.at), rx: e.rx, ry: e.ry }))
  const placed: Pt[] = []
  const dots = names.filter((n) => fig.l?.[n] !== '').map((n) => fig.p[n])
  /** how much a letter centred at q is in the way (0: free) */
  const clash = (q: Pt, own: Pt) => {
    const R = 7.5
    let bad = 0
    for (const [a, b] of lines) bad += Math.max(0, R - distToSegment(q, a, b)) ** 2
    for (const { o, r } of rings) bad += Math.max(0, R - Math.abs(Math.hypot(q[0] - o[0], q[1] - o[1]) - r)) ** 2
    // an ellipse: the distance measured along the line from its centre (near enough for a letter)
    for (const { o, rx, ry } of ovals) {
      const dx = q[0] - o[0], dy = q[1] - o[1], t = Math.hypot(dx / rx, dy / ry)
      bad += Math.max(0, R - (t ? (Math.abs(t - 1) * Math.hypot(dx, dy)) / t : ry)) ** 2
    }
    for (const d of dots) if (d !== own) bad += Math.max(0, R + 1 - Math.hypot(q[0] - d[0], q[1] - d[1])) ** 2
    for (const p of placed) bad += Math.max(0, 2 * R - Math.hypot(q[0] - p[0], q[1] - p[1])) ** 2
    return bad
  }
  /** the directions in which lines and curves leave a point */
  const raysAt = (p: Pt) => {
    const rays: number[] = []
    const add = (dx: number, dy: number) => rays.push((Math.atan2(dy, dx) + 2 * Math.PI) % (2 * Math.PI))
    for (const [a, b] of lines) {
      if (distToSegment(p, a, b) > 1) continue
      for (const [x, y] of [a, b]) if (Math.hypot(x - p[0], y - p[1]) > 1) add(x - p[0], y - p[1])
    }
    for (const { o, rx, ry } of [...rings.map((c) => ({ o: c.o, rx: c.r, ry: c.r })), ...ovals]) {
      const dx = p[0] - o[0], dy = p[1] - o[1]
      if (Math.abs(Math.hypot(dx / rx, dy / ry) - 1) * Math.min(rx, ry) > 1) continue
      add(-dy / (ry * ry), dx / (rx * rx))
      add(dy / (ry * ry), -dx / (rx * rx))
    }
    return rays.sort((a, b) => a - b)
  }
  /** 0 in a half-plane free of lines; more, the narrower the angle between the two lines around a direction */
  const hemmed = (rays: number[], o: Pt) => {
    if (!rays.length) return 0
    const t = (Math.atan2(o[1], o[0]) + 2 * Math.PI) % (2 * Math.PI)
    const i = rays.findIndex((r) => r > t)
    const above = i < 0 ? rays[0] + 2 * Math.PI : rays[i]
    const below = i < 0 ? rays[rays.length - 1] : i === 0 ? rays[rays.length - 1] - 2 * Math.PI : rays[i - 1]
    const wide = Math.min(above - below, Math.PI)
    // and off the middle of its angle, towards one of the two lines
    const near = Math.max(0, Math.min(wide / 2, 0.8) - Math.min(above - t, t - below))
    return (1 - wide / Math.PI) * 3 + near * 2
  }
  for (const name of names) {
    const want = fig.l?.[name]
    if (want === '') continue
    const own = fig.p[name]
    const [x, y] = own
    let off: Pt
    if (want === 'c') off = [0, 0]
    else {
      // a place asked for by the figure is only the one tried first: where it would sit on something, the letter
      // goes to the nearest free place, like the others
      const dx = x - mid[0]
      const dy = y - mid[1]
      const len = Math.hypot(dx, dy) || 1
      off = want ? OFF[want] : [dx / len, dy / len]
      const away = off
      const rays = raysAt(own)
      // free: it sits on nothing and is not squeezed between two lines
      const free = (o: Pt, k: number) => clash([x + o[0] * k, y + o[1] * k], own) <= 6 && hemmed(rays, o) <= 1.5
      const search = (extra: (o: Pt) => number) => {
        const score = (o: Pt, k: number) =>
          clash([x + o[0] * k, y + o[1] * k], own) * 4 + extra(o) - (o[0] * away[0] + o[1] * away[1]) - (k - 10) * 0.1
        let best = { o: off, k: 10, s: score(off, 10) }
        if (best.s > -1 + 1e-9) {
          for (const k of [10, 13]) {
            for (let i = 0; i < 24; i++) {
              const o: Pt = [Math.cos((i * Math.PI) / 12), Math.sin((i * Math.PI) / 12)]
              const s = score(o, k)
              if (s < best.s) best = { o, k, s }
            }
          }
        }
        return best
      }
      // first the nearest place to the one meant; only if that one is not free, one in the widest angle at the point
      let best = want ? { o: off, k: 10 } : search(() => 0)
      if (!free(best.o, best.k)) best = search((o) => hemmed(rays, o))
      off = [best.o[0] * (best.k / 10), best.o[1] * (best.k / 10)]
    }
    const lx = x + off[0] * 10
    const ly = y + off[1] * 10 + 5
    placed.push([lx, ly - 5])
    if (box) {
      const hw = 5.5 * name.length
      box[0] = Math.min(box[0], lx - hw)
      box[1] = Math.min(box[1], ly - 13)
      box[2] = Math.max(box[2], lx + hw)
      box[3] = Math.max(box[3], ly + 4)
    }
    parts.push(`<text x="${fmt(lx)}" y="${fmt(ly)}" text-anchor="middle" font-style="italic" font-size="14">${letter(name)}</text>`)
  }
  for (const t of fig.t ?? []) {
    parts.push(`<text x="${t.at[0]}" y="${t.at[1]}" text-anchor="${t.anchor ?? 'middle'}" font-size="${t.size ?? 12}"${t.italic ? ' font-style="italic"' : ''}>${esc(t.s)}</text>`)
  }

  const defs = hatchUsed
    ? '<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#111" stroke-width="0.9"/></pattern></defs>'
    : ''
  return defs + parts.join('')
}

export function figureSvg(fig: Fig): string {
  // a margin all round, wide enough for the letters, so that a letter by the edge is never cut
  // (the C of a triangle was cut on the worksheets, 1 December 2026)
  const pad = 10
  const { detail } = fig
  const height = Math.max(fig.h, detail?.h ?? 0)
  const draw = (f: Fig) => {
    const b: Box = [0, 0, f.w, f.h]
    const svg = figureBody(f, b)
    const dy = (height - f.h) / 2
    return { svg, dy, l: Math.max(pad, 2 - b[0]), r: Math.max(pad, b[2] - f.w + 2), t: Math.max(pad, 2 - b[1] - dy), b: Math.max(pad, b[3] - f.h + 2 - dy) }
  }
  const m = draw(fig)
  const d = detail ? draw(detail) : undefined
  const top = Math.ceil(Math.max(m.t, d?.t ?? 0))
  const bottom = Math.ceil(Math.max(m.b, d?.b ?? 0))
  const left = Math.ceil(m.l)
  const width = Math.ceil(left + fig.w + m.r + (d && detail ? d.l + detail.w + d.r : 0))
  const body = d && detail
    ? `<g transform="translate(0 ${m.dy})">${m.svg}</g><g transform="translate(${fmt(fig.w + m.r + d.l)} ${d.dy})">${d.svg}</g>`
    : m.svg
  return `<svg xmlns="http://www.w3.org/2000/svg" class="en-fig" width="${width}" height="${height + top + bottom}" viewBox="${-left} ${-top} ${width} ${height + top + bottom}" font-family="'Times New Roman', Times, serif" fill="#111">${body}</svg>`
}

// ---------- helpers for writing the figures ----------
/** The point at `t` of the way from a to b. */
export const along = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
export const mid = (a: Pt, b: Pt): Pt => along(a, b, 0.5)
/** The point on a circle at `deg` degrees, counted as in mathematics (up is 90°). */
export const onCircle = (c: Pt, r: number, deg: number): Pt => [c[0] + r * Math.cos((deg * Math.PI) / 180), c[1] - r * Math.sin((deg * Math.PI) / 180)]
/** Where line ab meets line cd. */
export function meet(a: Pt, b: Pt, c: Pt, d: Pt): Pt {
  const den = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0])
  const t = ((a[0] - c[0]) * (c[1] - d[1]) - (a[1] - c[1]) * (c[0] - d[0])) / den
  return along(a, b, t)
}
/** The foot of the perpendicular from p to line ab. */
export function foot(p: Pt, a: Pt, b: Pt): Pt {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  return along(a, b, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))
}

/**
 * A flat figure from its points as in mathematics (y up, any unit), scaled to `w` pixels wide with room for the
 * letters. Circle radii and text positions in `more` are in the same units and are scaled with it.
 */
export function plane(pts: Record<string, Pt>, w: number, more: Omit<Fig, 'w' | 'h' | 'p'> = {}): Fig {
  const m = 10
  const all = [...Object.values(pts), ...(more.c ?? []).flatMap((c) => {
    const [x, y] = typeof c.at === 'string' ? pts[c.at] : c.at
    return [[x - c.r, y - c.r], [x + c.r, y + c.r]] as Pt[]
  })]
  const xs = all.map((q) => q[0])
  const ys = all.map((q) => q[1])
  const x0 = Math.min(...xs)
  const top = Math.max(...ys)
  const k = (w - 2 * m) / (Math.max(...xs) - x0)
  const map = (q: Pt): Pt => [m + (q[0] - x0) * k, m + (top - q[1]) * k]
  const h = Math.ceil((top - Math.min(...ys)) * k + 2 * m)
  return {
    ...more, w, h,
    p: Object.fromEntries(Object.entries(pts).map(([n, q]) => [n, map(q)])),
    c: more.c?.map((c) => ({ ...c, at: typeof c.at === 'string' ? c.at : map(c.at), r: c.r * k })),
    t: more.t?.map((t) => ({ ...t, at: map(t.at) })),
  }
}

// ---------- solids, from their points in space ----------
export type P3 = [number, number, number]
export const mid3 = (a: P3, b: P3): P3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
export const along3 = (a: P3, b: P3, t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
/** The foot of the perpendicular from p to line ab, in space. */
export function foot3(p: P3, a: P3, b: P3): P3 {
  const d = sub(b, a)
  return along3(a, b, dot(sub(p, a), d) / dot(d, d))
}
const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

/**
 * A convex solid drawn as in the book (cabinet projection: x to the right, y into the page at 45°, halved, z up),
 * `w` pixels wide. `faces` are its faces as chains "A-B-C-D A-B-B'-A'"; an edge is dashed when both its faces turn
 * away from the eye. The points that are not vertices (midpoints, feet) are placed too; their segments go in `s`/`d`.
 */
export function solid(p3: Record<string, P3>, faces: string, w: number, opt: Omit<Fig, 'w' | 'h' | 'p'> & { seg?: string } = {}, depth = 0.5): Fig {
  const { seg, ...more } = opt
  const c = Math.cos(Math.PI / 4) * depth
  const flat = (q: P3): Pt => [q[0] + q[1] * c, q[2] + q[1] * c]
  const view: P3 = [-c, 1, -c] // the direction that the projection flattens, into the page
  const fs = faces.trim().split(/\s+/).map((f) => f.split('-'))
  const verts = [...new Set(fs.flat())]
  const centre = verts.reduce<P3>((m, n) => [m[0] + p3[n][0] / verts.length, m[1] + p3[n][1] / verts.length, m[2] + p3[n][2] / verts.length], [0, 0, 0])
  const seen = new Map<string, boolean>()
  const shown: { n: P3; at: P3 }[] = []
  for (const f of fs) {
    let n = cross(sub(p3[f[1]], p3[f[0]]), sub(p3[f[2]], p3[f[0]]))
    if (dot(n, sub(p3[f[0]], centre)) < 0) n = [-n[0], -n[1], -n[2]]
    const visible = dot(n, view) < -1e-9
    if (visible) shown.push({ n, at: p3[f[0]] })
    f.forEach((a, i) => {
      const b = f[(i + 1) % f.length]
      const key = [a, b].sort().join('-')
      seen.set(key, (seen.get(key) ?? false) || visible)
    })
  }
  const flatPts = Object.fromEntries(Object.entries(p3).map(([k, q]) => [k, flat(q)]))
  const xs = Object.values(flatPts).map((q) => q[0])
  const ys = Object.values(flatPts).map((q) => q[1])
  const m = 8 // room for the letters by the edge
  const k = (w - 2 * m) / (Math.max(...xs) - Math.min(...xs))
  const x0 = Math.min(...xs)
  const top = Math.max(...ys)
  const p = Object.fromEntries(Object.entries(flatPts).map(([n, q]) => [n, [m + (q[0] - x0) * k, m + (top - q[1]) * k] as Pt]))
  const h = Math.ceil((top - Math.min(...ys)) * k + 2 * m)
  const edges = (vis: boolean) => [...seen].filter(([, v]) => v === vis).map(([e]) => e).join(' ')
  // the other segments: seen when both ends lie on one face that the eye sees, dashed otherwise (inside, or behind)
  const onFace = (q: P3, f: { n: P3; at: P3 }) => Math.abs(dot(f.n, sub(q, f.at))) <= 1e-6 * Math.sqrt(dot(f.n, f.n)) * (1 + Math.sqrt(dot(q, q)))
  const segs = (seg ?? '').trim().split(/\s+/).filter(Boolean)
  const segSeen = (sg: string) => {
    const [a, b] = sg.split('-').map((n) => p3[n])
    return shown.some((f) => onFace(a, f) && onFace(b, f))
  }
  const join = (...xs: (string | undefined)[]) => xs.filter(Boolean).join(' ')
  return {
    ...more, w, h, p,
    s: join(edges(true), segs.filter(segSeen).join(' '), more.s),
    d: join(edges(false), segs.filter((sg) => !segSeen(sg)).join(' '), more.d),
  }
}

function distToSegment(q: Pt, a: Pt, b: Pt): number {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy)
}

function unit(p: Pt, v: Pt): Pt {
  const dx = p[0] - v[0]
  const dy = p[1] - v[1]
  const len = Math.hypot(dx, dy) || 1
  return [dx / len, dy / len]
}
