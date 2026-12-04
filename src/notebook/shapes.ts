// Basic figures for the notebook, drawn by dragging from one corner of their box to the opposite one.
import { uid } from '../geometry/engine'
import type { GObj, PointObj } from '../geometry/types'
import { labelMaker } from './solids'
import { linePoints, round } from './useInstruments'

export const SHAPES = [
  { id: 'segment', label: 'Segment' },
  { id: 'triangle', label: 'Triunghi' },
  { id: 'right', label: 'Triunghi dreptunghic' },
  { id: 'equilateral', label: 'Triunghi echilateral' },
  { id: 'square', label: 'Pătrat' },
  { id: 'rectangle', label: 'Dreptunghi' },
  { id: 'parallelogram', label: 'Paralelogram' },
  { id: 'rhombus', label: 'Romb' },
  { id: 'trapezoid', label: 'Trapez isoscel' },
  { id: 'trapezoidAny', label: 'Trapez oarecare' },
  { id: 'rightTrapezoid', label: 'Trapez dreptunghic' },
  { id: 'kite', label: 'Zmeu' },
  { id: 'circle', label: 'Cerc' },
  { id: 'ellipse', label: 'Elipsă' },
] as const

export type ShapeId = (typeof SHAPES)[number]['id']

/** The figure in the box dragged from a to (x, y): its corners in order, or, if it is round, its center and two half-axes. */
export function shapeGeometry(shape: ShapeId, a: number[], x: number, y: number) {
  const [ax, ay] = a
  if (shape === 'segment') return { corners: [[ax, ay], [x, y]] }
  let w = x - ax
  let h = y - ay
  // these keep their proportions: the box follows its longer side, in the direction of the drag
  if (shape === 'square' || shape === 'circle') {
    const side = Math.max(Math.abs(w), Math.abs(h))
    w = (w < 0 ? -1 : 1) * side
    h = (h < 0 ? -1 : 1) * side
  }
  if (shape === 'equilateral') h = (h < 0 ? -1 : 1) * (Math.abs(w) * Math.sqrt(3)) / 2
  const l = Math.min(ax, ax + w)
  const r = Math.max(ax, ax + w)
  const t = Math.min(ay, ay + h)
  const b = Math.max(ay, ay + h)
  const mx = (l + r) / 2
  const my = (t + b) / 2
  const k = (r - l) * 0.25

  if (shape === 'circle' || shape === 'ellipse') return { center: [mx, my], rx: (r - l) / 2, ry: (b - t) / 2 }

  const corners: Record<Exclude<ShapeId, 'segment' | 'circle' | 'ellipse'>, number[][]> = {
    triangle: [[mx, t], [r, b], [l, b]],
    equilateral: [[mx, t], [r, b], [l, b]],
    // the right angle follows the drag: the vertical leg stays where the drag started, the other leg goes towards the
    // mouse, to the left or to the right, up or down (asked for on 11 November 2026)
    right: [[ax, ay], [ax, ay + h], [ax + w, ay + h]],
    square: [[l, t], [r, t], [r, b], [l, b]],
    rectangle: [[l, t], [r, t], [r, b], [l, b]],
    parallelogram: [[l + k, t], [r, t], [r - k, b], [l, b]],
    rhombus: [[mx, t], [r, my], [mx, b], [l, my]],
    trapezoid: [[l + k, t], [r - k, t], [r, b], [l, b]],
    // a trapezoid that is neither isosceles nor right (asked for on 26 November 2026)
    trapezoidAny: [[l + (r - l) * 0.12, t], [r - (r - l) * 0.38, t], [r, b], [l, b]],
    // the same for the right trapezoid: its right angles stay on the side where the drag started
    rightTrapezoid: x < ax ? [[r, t], [l + k, t], [l, b], [r, b]] : [[l, t], [r - k, t], [r, b], [l, b]],
    kite: [[mx, t], [r, t + (b - t) * 0.3], [mx, b], [l, t + (b - t) * 0.3]],
  }
  return { corners: corners[shape] }
}

/** Each side is a stroke of its own, so the corners stay sharp. Returns the strokes' points, from corner a to corner (x, y). */
export function shapeStrokes(shape: ShapeId, a: number[], x: number, y: number): number[][][] {
  const g = shapeGeometry(shape, a, x, y)
  if (g.center) {
    const { center: [mx, my], rx, ry } = g
    const n = Math.max(24, Math.ceil((Math.PI * 2 * (rx + ry)) / 2 / 4))
    return [Array.from({ length: n + 1 }, (_, i) => {
      const u = (i / n) * Math.PI * 2
      return [round(mx + rx * Math.cos(u)), round(my + ry * Math.sin(u)), 0.5]
    })]
  }
  const c = g.corners
  if (shape === 'segment') return [linePoints(a, x, y)]
  return c.map((p, i) => {
    const q = c[(i + 1) % c.length]
    return linePoints(p, q[0], q[1])
  })
}

/**
 * Real points on a figure of a page, for the constructions: its corners, with letters, or the center of a round one.
 * The figure itself is ink, so they stay where they are; tools build on them as they do on the corners of a solid.
 * `place` turns a position on the sheet into one on the plane of the constructions.
 */
export function shapePoints(
  shape: ShapeId, a: number[], x: number, y: number, objects: GObj[], place: (p: number[]) => number[],
  extra: { color: string; group: string; locked: boolean },
): PointObj[] {
  const g = shapeGeometry(shape, a, x, y)
  const { primed, letter } = labelMaker(objects)
  const point = (at: number[], label: string, corner: number, more: Partial<PointObj>): PointObj => {
    const [px, py] = place(at)
    return { id: uid(), type: 'point', x: px, y: py, label, dep: { kind: 'free' }, corner, shape, ...extra, ...more }
  }
  if (g.center) {
    const [mx, my] = g.center
    const center = point([mx, my], primed('O'), 0, { joins: [], rim: [1, 2] })
    // asked for on 11 November 2026: the circle has a point A for its radius, the ellipse the ends A and B of an axis
    const left = shape === 'ellipse' ? letter() : ''
    const right = letter()
    return [
      center,
      point([mx + g.rx, my], right, 1, { joins: [] }),
      // not shown: it only gives the second axis
      point([mx, my + g.ry], '', 2, { hidden: true, joins: [] }),
      ...(shape === 'ellipse' ? [point([mx - g.rx, my], left, 3, { joins: [] })] : []),
    ]
  }
  const c = g.corners
  return c.map((p, i) => point(p, letter(), i, {
    joins: c.length === 2 ? [1 - i] : [(i + 1) % c.length, (i + c.length - 1) % c.length],
  }))
}

// ---------- a figure that keeps its kind while a corner is dragged (on the board; asked for on 3 December 2026) ----------

type P2 = number[]
const add2 = (a: P2, b: P2) => [a[0] + b[0], a[1] + b[1]]
const sub2 = (a: P2, b: P2) => [a[0] - b[0], a[1] - b[1]]
const mul2 = (a: P2, k: number) => [a[0] * k, a[1] * k]
const dot2 = (a: P2, b: P2) => a[0] * b[0] + a[1] * b[1]
const len2 = (a: P2) => Math.hypot(a[0], a[1])
const unit2 = (a: P2) => { const l = len2(a) || 1; return [a[0] / l, a[1] / l] }
const perp2 = (a: P2) => [-a[1], a[0]]
/** The point of the line through `o` with direction `d` nearest to `p`. */
const project = (p: P2, o: P2, d: P2) => { const u = unit2(d); return add2(o, mul2(u, dot2(sub2(p, o), u))) }
const rotate2 = (p: P2, c: P2, deg: number) => {
  const a = (deg * Math.PI) / 180, v = sub2(p, c)
  return add2(c, [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)])
}
const nearer = (old: P2, ...options: P2[]) => options.reduce((a, b) => (len2(sub2(a, old)) <= len2(sub2(b, old)) ? a : b))

/**
 * The corners of a figure (`shapeGeometry`'s order) after corner `k` was dragged to `p`: the others move as little as
 * they can for it to stay of its kind. A trapezoid keeps its bases parallel (an isosceles one stays isosceles,
 * asked for on 4 December 2026), a right trapezoid its right angles, a parallelogram, rectangle, square, rhombus, kite, equilateral or
 * right triangle stay so. A triangle (any) moves only the corner.
 */
export function keepShape(shape: string, c: P2[], k: number, p: P2): P2[] {
  const n = c.length
  const out = c.map((q) => [...q])
  out[k] = p
  const at = (i: number) => (i + n) % n
  switch (shape) {
    case 'trapezoid': {
      // isosceles: the other base stays, the mate is p mirrored in its perpendicular bisector (the axis of symmetry)
      const mate = k ^ 1, o1 = k < 2 ? 3 : 0, o2 = k < 2 ? 2 : 1
      const u = unit2(sub2(c[o2], c[o1])), m = mul2(add2(c[o1], c[o2]), 0.5)
      out[mate] = sub2(p, mul2(u, 2 * dot2(sub2(p, m), u)))
      break
    }
    case 'trapezoidAny': {
      // the other corner of the same base follows, on the parallel to the other base through p
      const mate = k ^ 1, o1 = k < 2 ? 3 : 0, o2 = k < 2 ? 2 : 1
      out[mate] = project(c[mate], p, sub2(c[o2], c[o1]))
      break
    }
    case 'rightTrapezoid': {
      // the leg 0–3 is perpendicular to both bases
      if (k === 1) out[1] = project(p, c[0], perp2(sub2(c[3], c[0])))
      else if (k === 2) out[2] = project(p, c[3], perp2(sub2(c[0], c[3])))
      else {
        const other = k === 0 ? 3 : 0, base = unit2(perp2(sub2(p, c[other])))
        const [a, d] = k === 0 ? [p, c[3]] : [c[0], p]
        out[1] = add2(a, mul2(base, dot2(sub2(c[1], c[0]), base)))
        out[2] = add2(d, mul2(base, dot2(sub2(c[2], c[3]), base)))
      }
      break
    }
    case 'parallelogram':
      // the corner before it follows, so that three corners stay where they were
      out[at(k - 1)] = add2(p, sub2(c[at(k + 2)], c[at(k + 1)]))
      break
    case 'rectangle': {
      const o = c[at(k + 2)], u = unit2(sub2(c[at(k + 1)], c[k])), w = perp2(u)
      out[at(k + 1)] = add2(p, mul2(u, dot2(sub2(o, p), u)))
      out[at(k + 3)] = add2(p, mul2(w, dot2(sub2(o, p), w)))
      break
    }
    case 'square':
    case 'rhombus': {
      // the opposite corner stays; the other diagonal, perpendicular through the middle, keeps its length (a square: equal)
      const o = c[at(k + 2)], m = mul2(add2(p, o), 0.5), half = sub2(p, m)
      const len = shape === 'square' ? len2(half) : len2(sub2(c[at(k + 1)], mul2(add2(c[k], o), 0.5)))
      const d = mul2(unit2(perp2(half)), len)
      const b = nearer(c[at(k + 1)], add2(m, d), sub2(m, d))
      out[at(k + 1)] = b
      out[at(k + 3)] = sub2(mul2(m, 2), b)
      break
    }
    case 'kite': {
      // symmetric about the diagonal 0–2
      const reflect = (q: P2, a: P2, b: P2) => sub2(mul2(project(q, a, sub2(b, a)), 2), q)
      if (k === 1) out[3] = reflect(p, c[0], c[2])
      else if (k === 3) out[1] = reflect(p, c[0], c[2])
      else out[3] = reflect(c[1], out[0], out[2])
      break
    }
    case 'equilateral': {
      const next = c[at(k + 1)]
      out[at(k + 2)] = nearer(c[at(k + 2)], rotate2(p, next, 60), rotate2(p, next, -60))
      break
    }
    case 'right': {
      // the right angle is at corner 1
      if (k === 1) {
        // on the circle whose diameter is the hypotenuse
        const m = mul2(add2(c[0], c[2]), 0.5), r = len2(sub2(c[0], m))
        out[1] = add2(m, mul2(unit2(sub2(p, m)), r))
      } else out[k] = project(p, c[1], perp2(sub2(c[2 - k], c[1])))
      break
    }
  }
  return out
}
