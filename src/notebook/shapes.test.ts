import { describe, expect, it } from 'vitest'
import { keepShape, shapeGeometry } from './shapes'

const corners = (shape: Parameters<typeof shapeGeometry>[0]) => shapeGeometry(shape, [0, 0], 200, 120).corners!
const vec = (a: number[], b: number[]) => [b[0] - a[0], b[1] - a[1]]
const cross = (u: number[], v: number[]) => u[0] * v[1] - u[1] * v[0]
const dot = (u: number[], v: number[]) => u[0] * v[0] + u[1] * v[1]
const len = (u: number[]) => Math.hypot(u[0], u[1])
const parallel = (u: number[], v: number[]) => Math.abs(cross(u, v)) / (len(u) * len(v)) < 1e-9
const perpendicular = (u: number[], v: number[]) => Math.abs(dot(u, v)) / (len(u) * len(v)) < 1e-9
const close = (a: number, b: number) => Math.abs(a - b) < 1e-6

describe('a figure on the board keeps its kind while a corner is dragged', () => {
  it('trapezoids keep their bases parallel, and an isosceles one stays isosceles', () => {
    for (const shape of ['trapezoid', 'trapezoidAny'] as const)
      for (let k = 0; k < 4; k++) {
        const c = keepShape(shape, corners(shape), k, [37 + k * 11, -23 + k * 50])
        expect(parallel(vec(c[0], c[1]), vec(c[3], c[2])), `${shape} ${k}`).toBe(true)
        expect(c[k]).toEqual([37 + k * 11, -23 + k * 50])
        if (shape === 'trapezoid') expect(close(len(vec(c[0], c[3])), len(vec(c[1], c[2]))), `legs ${k}`).toBe(true)
      }
    // any trapezoid: the legs may differ
    const c = keepShape('trapezoidAny', corners('trapezoidAny'), 0, [10, -5])
    expect(close(len(vec(c[0], c[3])), len(vec(c[1], c[2])))).toBe(false)
  })

  it('a right trapezoid keeps its right angles', () => {
    for (let k = 0; k < 4; k++) {
      const c = keepShape('rightTrapezoid', corners('rightTrapezoid'), k, [30 + k * 7, 15 - k * 9])
      expect(parallel(vec(c[0], c[1]), vec(c[3], c[2])), `${k}`).toBe(true)
      expect(perpendicular(vec(c[0], c[3]), vec(c[3], c[2])), `${k}`).toBe(true)
    }
  })

  it('a parallelogram, a rectangle, a square and a rhombus stay so', () => {
    for (let k = 0; k < 4; k++) {
      const p = [250 + k * 13, 160 - k * 21]
      const g = keepShape('parallelogram', corners('parallelogram'), k, p)
      expect(parallel(vec(g[0], g[1]), vec(g[3], g[2])) && parallel(vec(g[0], g[3]), vec(g[1], g[2])), `parallelogram ${k}`).toBe(true)
      const r = keepShape('rectangle', corners('rectangle'), k, p)
      for (let i = 0; i < 4; i++) expect(perpendicular(vec(r[i], r[(i + 1) % 4]), vec(r[(i + 1) % 4], r[(i + 2) % 4])), `rectangle ${k}`).toBe(true)
      const s = keepShape('square', corners('square'), k, p)
      for (let i = 0; i < 4; i++) expect(close(len(vec(s[i], s[(i + 1) % 4])), len(vec(s[0], s[1]))), `square ${k}`).toBe(true)
      expect(perpendicular(vec(s[0], s[1]), vec(s[1], s[2]))).toBe(true)
      const h = keepShape('rhombus', corners('rhombus'), k, p)
      for (let i = 0; i < 4; i++) expect(close(len(vec(h[i], h[(i + 1) % 4])), len(vec(h[0], h[1]))), `rhombus ${k}`).toBe(true)
      expect(h[k]).toEqual(p)
    }
  })

  it('a kite stays symmetric, an equilateral and a right triangle stay so', () => {
    for (let k = 0; k < 4; k++) {
      const c = keepShape('kite', corners('kite'), k, [60 + k * 9, 20 + k * 17])
      expect(close(len(vec(c[0], c[1])), len(vec(c[0], c[3]))) && close(len(vec(c[2], c[1])), len(vec(c[2], c[3]))), `kite ${k}`).toBe(true)
    }
    for (let k = 0; k < 3; k++) {
      const e = keepShape('equilateral', corners('equilateral'), k, [30 + k * 40, 90 - k * 25])
      expect(close(len(vec(e[0], e[1])), len(vec(e[1], e[2]))) && close(len(vec(e[1], e[2])), len(vec(e[2], e[0]))), `equilateral ${k}`).toBe(true)
      const r = keepShape('right', corners('right'), k, [30 + k * 40, 90 - k * 25])
      expect(perpendicular(vec(r[1], r[0]), vec(r[1], r[2])), `right ${k}`).toBe(true)
    }
    // any triangle: only the corner moves
    const t = corners('triangle')
    expect(keepShape('triangle', t, 0, [5, 5])).toEqual([[5, 5], t[1], t[2]])
  })
})
