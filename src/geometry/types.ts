// Scene model for the geometry board. Coordinates are world units with y pointing up.
// Objects reference points by id, so dragging a point updates everything built on it.

import type { SolidId } from '../notebook/solids'

export type PointDep =
  | { kind: 'free' }
  | { kind: 'midpoint'; a: string; b: string }
  | { kind: 'intersection'; l1: string; l2: string }
  // point obtained by rotating `from` around `center` by `deg` degrees (counter-clockwise)
  | { kind: 'rotate'; center: string; from: string; deg: number }
  // point at distance `dist` from `center`, in the direction center→toward turned by `deg` degrees
  | { kind: 'polar'; center: string; toward: string; deg: number; dist: number }
  // on the bisector of angle a-v-b, at distance `dist` from the vertex v
  | { kind: 'bisectorPoint'; a: string; v: string; b: string; dist: number }
  // where the bisector from v meets the opposite side [ab] (it divides it in the ratio va : vb)
  | { kind: 'bisectorFoot'; a: string; v: string; b: string }
  // foot of the perpendicular from `point` to `line` (orthogonal projection)
  | { kind: 'foot'; point: string; line: string }
  // at signed distance `dist` from `through`, along `ref` (or perpendicular to it): ends of finite parallels
  | { kind: 'along'; through: string; ref: string; perp: boolean; dist: number }
  // glued to a line / segment / ray: p + t·d of the resolved line (t = 0 at its first point, 1 at the second)
  | { kind: 'onLine'; line: string; t: number }
  // glued to a circle or an arc, at `angle` radians from the centre
  | { kind: 'onCircle'; circle: string; angle: number }
  // a weighted sum of points, the weights adding up to 1: stays true whichever way a solid is seen
  | { kind: 'combo'; parts: [string, number][] }

export interface PointObj {
  id: string
  type: 'point'
  x: number
  y: number
  label: string
  color: string
  dep: PointDep
  hidden?: boolean
  /**
   * a corner of a solid or a figure drawn only as an illustration: neither the point nor its letter is drawn, and
   * new constructions do not catch on it; the cursor still finds it, to show it again
   */
  quiet?: boolean
  /** its coordinates written after its letter: A(2, −3) */
  showCoords?: boolean
  /** a corner of a solid: it shares the group of the solid's edges */
  group?: string
  /** stays where it is: on a sheet the solid is ink, and cannot follow its corners */
  locked?: boolean
  /** which corner of the solid this is, and how close it is to the viewer */
  corner?: number
  depth?: number
  /** where it is on the body, and the corners it shares an edge with */
  at3?: [number, number, number]
  joins?: number[]
  /** the center of a circle of the solid: which two corners, from here, are its two axes */
  rim?: [number, number]
  /** a corner of a figure drawn in the notebook (`SHAPES` in notebook/shapes.ts): which figure, to fit it to data */
  shape?: string
  /** the center of a sphere: which three corners, from here, are its three axes */
  ball?: [number, number, number]
  /** a corner of the section of a solid: the holder of the solid's frame, and which edge it sits on */
  cutOf?: string
  cutKey?: string
}

export type LineKind = 'segment' | 'line' | 'ray'

export type LineDep =
  | { kind: 'twoPoints'; a: string; b: string }
  | { kind: 'perpendicular'; through: string; ref: string }
  | { kind: 'parallel'; through: string; ref: string }
  | { kind: 'bisector'; a: string; v: string; b: string }

export interface LineObj {
  id: string
  type: LineKind
  dep: LineDep
  color: string
  width: number
  dashed?: boolean
  showLength?: boolean
  label?: string
  /** not drawn: an edge of a solid, turned into a line for the tools to build on */
  ghost?: boolean
  /** the polygon this segment is a side of: made from it for a tool, and deleted with it */
  side?: string
  /** false: a segment on a solid keeps its own line, instead of turning dashed where the solid hides it */
  autoDash?: boolean
  /** a segment drawn as a vector, from its first point to its second, with an arrow */
  vector?: boolean
  /** its equation written next to it (a vector: its coordinates, 3i − 2j) */
  showEquation?: boolean
}

export interface CircleObj {
  id: string
  type: 'circle'
  center: string
  through: string
  color: string
  width: number
  showRadius?: boolean
  /** its equation, (x − a)² + (y − b)² = r², written above it */
  showEquation?: boolean
}

/** Arc from `through` counter-clockwise to the direction of `to`, on the circle of center `center` through `through`. */
export interface ArcObj {
  id: string
  type: 'arc'
  center: string
  through: string
  to: string
  color: string
  width: number
  /** a circular sector: its two radii are segments of their own, this only adds the color inside */
  sector?: boolean
  filled?: boolean
  showRadius?: boolean
  /** the measure of the arc stays written, not only while it is drawn */
  showMeasure?: boolean
}

export interface PolygonObj {
  id: string
  type: 'polygon'
  points: string[]
  /** a figure from the row of figures (`SHAPES`): dragging a corner keeps it of its kind (`keepShape`) */
  shape?: string
  color: string
  fill: string
  width: number
}

export interface AngleObj {
  id: string
  type: 'angle'
  a: string
  v: string
  b: string
  color: string
  showValue: boolean
  // mark the angle as a right angle (square) when it is ~90°
  rightMark: boolean
}

/**
 * Angle between two lines already on the board. The vertex is their intersection; s1 / s2 (±1)
 * pick which of the four angles is shown: the one between the parts the user clicked.
 */
export interface LineAngleObj {
  id: string
  type: 'lineAngle'
  l1: string
  l2: string
  s1: 1 | -1
  s2: 1 | -1
  color: string
  showValue: boolean
  rightMark: boolean
}

export interface TextObj {
  id: string
  type: 'text'
  x: number
  y: number
  text: string // LaTeX allowed between $...$
  color: string
  size: number
}

/** How a solid is seen. The body has its middle at the first point of the path that holds this. */
export interface SolidFrame {
  solid: SolidId
  w: number
  h: number
  yaw: number
  pitch: number
  /** a plane parallel to the base cuts the body here: 0 at the base, 1 at the top */
  cut?: number
  /**
   * other bodies that belong to this one: glued to a face of it (a pyramid on a prism) or drawn inside it (a sphere in
   * a cube). Each is placed in this body's model coordinates: rotated by `rot` (a 3 × 3 matrix, row by row), then moved
   * by `at`. They turn, move and go away together with it.
   */
  parts?: SolidPart[]
}

export interface SolidPart {
  solid: SolidId
  w: number
  h: number
  rot: number[]
  at: [number, number, number]
  /** inside the body, seen through it: its own hidden lines, and no faces in common */
  inside?: boolean
}

export interface PathObj {
  id: string
  type: 'path'
  points: [number, number][]
  color: string
  width: number
  dashed?: boolean
  /** the edges of a solid share a group: they move and go away together */
  group?: string
  /** an edge of a solid: how close each of its points is to the viewer */
  depth?: number[]
  /**
   * Not drawn: its three points are the origin and the axes of the view of a solid.
   * Being a path, it is moved, turned and scaled along with the edges.
   */
  frame?: SolidFrame
}

export interface FunctionObj {
  id: string
  type: 'function'
  expr: string // in x, ex: "2*sin(x) + 1"
  color: string
  width: number
}

export type GObj = PointObj | LineObj | CircleObj | ArcObj | PolygonObj | AngleObj | LineAngleObj | TextObj | PathObj | FunctionObj

export interface View {
  cx: number // world coordinates at the canvas centre
  cy: number
  scale: number // pixels per unit
  grid: boolean
  axes: boolean
  snap: boolean
  angleUnit: 'deg' | 'rad'
}

export interface Scene {
  objects: GObj[]
  view: View
  /** a page of the notebook that is a plane with axes, moved and zoomed, and not a sheet of paper */
  plane?: boolean
}

export const emptyScene = (): Scene => ({
  objects: [],
  view: { cx: 0, cy: 0, scale: 40, grid: true, axes: true, snap: true, angleUnit: 'deg' },
})

export const isLinear = (o: GObj): o is LineObj => o.type === 'segment' || o.type === 'line' || o.type === 'ray'
