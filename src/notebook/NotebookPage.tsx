// Freehand notebook: write with the mouse, a pen tablet or a finger, like with a pen on paper.
// Strokes are kept as points and drawn as SVG outlines (perfect-freehand), so they stay sharp and small to store.
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { getStroke } from 'perfect-freehand'
import { isExtraWindow, saveFile } from '../platform'
import SaveToSession from '../journal/SaveToSession'
import { sheetToScene } from './toScene'
import { rasterize, saveDocx, savePdf, svgElementPicture, today } from '../export/exportDoc'
import GeometryBoard, { SHEET_ORIGIN } from '../geometry/GeometryBoard'
import { dist, resolve } from '../geometry/engine'
import { emptyScene, type GObj, type PointObj, type Scene } from '../geometry/types'
import { usePrompt } from '../components/PromptDialog'
import { onLocalChange, readLocal, writeLocal } from '../db'
import { eraseLine } from './erase'
import { boxOf, inside, rectOf, shifted, straightEnds, takesBox, takesLine, unionOf, type Rect, figureGroup } from './selection'
import { defaultInstruments, InstrumentsLayer, PX_PER_CM, type Bounds, type Instruments } from './instruments'
import { ShapeIcon, SolidIcon, ToolIcon } from '../components/ToolIcon'
import { InstrumentsBar, linePoints, round, useInstruments } from './useInstruments'
import { SHAPES, shapePoints, shapeStrokes, type ShapeId } from './shapes'
import { SOLIDS, solidObjects, solidStrokes, type SolidId } from './solids'
import { fieldLabel, fitCorners, measureShape, SHAPE_FIELDS, solveShape } from './fitShape'
import { clearWaiting, waitingPicture } from './inbox'
import { carried, denText, equationText, factorAt, factorLabel, factorOut, layoutEquation, moveAcross, parseEquation, partAt, partPieces, resolvePart, splitAt, splitFraction, SUP_SCALE, type EqLayout, type Part } from './equation'

type Tool = 'pen' | 'marker' | 'text' | 'eq' | 'shape' | 'geometry' | 'eraser' | 'select'
type Paper = 'grid' | 'lines' | 'blank'

interface Stroke {
  id: string
  tool: 'pen' | 'marker'
  color: string
  size: number
  /** [x, y, pressure] */
  points: number[][]
  /** pressure is real (pen tablet, straight line); otherwise it is simulated from the speed */
  pressure: boolean
}

/** Typed text; (x, y) is the top left corner of its first line. */
interface Note {
  id: string
  tool: 'text'
  color: string
  size: number
  x: number
  y: number
  text: string
  /** an equation whose terms are dragged across the equals sign (`equation.ts`); `text` is the equation */
  eq?: boolean
}

/** A picture put on the page (an exercise sent from a worksheet); (x, y) is its top left corner. */
interface Picture {
  id: string
  tool: 'image'
  x: number
  y: number
  w: number
  h: number
  src: string
}

type Item = Stroke | Note | Picture

/** How far the writing goes, right and down, with a little room: [x, y] in the sheet's pixels. */
const reachOf = (items: Item[]) => items.reduce((m, it) => {
  const pts = it.tool === 'text' ? [[it.x + 40, it.y + it.size * 2]] : it.tool === 'image' ? [[it.x + it.w, it.y + it.h]] : it.points
  return pts.reduce(([x, y], p) => [Math.max(x, p[0] + 20), Math.max(y, p[1] + 20)], m)
}, [0, 0])
/**
 * The sheet's own size: the frame at 100%, larger when zoomed out so that the paper fills the window, and never
 * smaller than the writing (what was written zoomed out stays within reach of the scrollbars at 100%).
 */
const sheetSize = (frame: { w: number; h: number }, zoom: number, reach: number[]) =>
  [Math.max(frame.w / Math.min(zoom, 1), reach[0]), Math.max(frame.h / Math.min(zoom, 1), reach[1])]

interface Notebook {
  paper: Paper
  pages: Item[][]
  /** the constructions on each page, a layer of their own over what is written */
  scenes: Scene[]
  current: number
  tools: Instruments
}

/** What the pointer is doing between pointerdown and pointerup; 'inst' = an instrument has it. */
interface Active { pointerId: number; start: number[]; before: Item[]; sceneBefore?: Scene; mode: 'draw' | 'erase' | 'inst' | 'note' | 'shape' | 'lasso' | 'drag' | 'resize' | 'corner' | 'term'; note?: Note
  /** a picture being enlarged or shrunk by its handle, as it was when pressed */
  pic?: Picture
  /** a part of an equation dragged across its equals sign */
  part?: Part
  /** a corner of a figure being dragged: the figure (its group), which corner, and whether it has moved yet */
  fig?: { group: string; index: number; moved: boolean }
  /** a selection being dragged: the points of figures that go with it, and whether it has moved yet */
  points?: string[]
  moved?: boolean
}

/** The text being typed; id is null for a new one. */
interface NoteEdit { page: number; id: string | null; color: string; size: number; x: number; y: number; text: string; eq?: boolean }

// a window opened with "Fereastră nouă" has a notebook of its own (asked 11 Dec.: one per screen, independent)
const KEY = isExtraWindow() ? 'math-journal:notebook-2' : 'math-journal:notebook'
const PEN_COLORS = [
  { name: 'negru', value: '#111827' },
  { name: 'albastru', value: '#1d4ed8' },
  { name: 'roșu', value: '#dc2626' },
  { name: 'verde', value: '#15803d' },
]
type ColorTool = 'pen' | 'marker' | 'text' | 'eq' | 'shape'
const isColorTool = (t: Tool): t is ColorTool => t === 'pen' || t === 'marker' || t === 'text' || t === 'eq' || t === 'shape'
const COLORS: Record<ColorTool, { name: string; value: string }[]> = {
  pen: PEN_COLORS,
  text: PEN_COLORS,
  eq: PEN_COLORS,
  shape: PEN_COLORS,
  marker: [
    { name: 'galben', value: '#facc15' },
    { name: 'verde', value: '#4ade80' },
    { name: 'roz', value: '#f472b6' },
    { name: 'albastru', value: '#60a5fa' },
  ],
}
const SIZES: Record<Tool, number[]> = { pen: [2, 3.5, 6], marker: [12, 18, 26], text: [16, 22, 32], eq: [18, 24, 34], shape: [2, 3.5, 6], geometry: [2, 3.5, 6], eraser: [8, 16, 30], select: [2, 2, 2] }
const SIZE_LABELS = ['Fin', 'Mediu', 'Gros']
const TEXT_SIZE_LABELS = ['Mic', 'Mediu', 'Mare']
// a font every system has: an exported page is drawn as an image, which cannot use the page's own fonts
const NOTE_FONT = 'Arial, Helvetica, sans-serif'
const NOTE_LINE = 1.3
const PAPERS: { id: Paper; label: string }[] = [
  { id: 'grid', label: 'Matematică' },
  { id: 'lines', label: 'Dictando' },
  { id: 'blank', label: 'Albă' },
]

// what is to be opened as a plane with axes: the drawing of the old board page, or a figure from Trigonometry
export const PLANE_INBOX = 'math-journal:board'

/** A new page that is a plane with axes. */
const newPlane = (): Scene => ({ ...emptyScene(), plane: true })

/** Puts what waits in the inbox on a plane page of its own (in place of the only page, if that one is empty). */
function takeInbox(nb: Notebook): Notebook {
  let waiting: Scene
  try {
    waiting = JSON.parse(readLocal(PLANE_INBOX) || 'null')
  } catch {
    return nb
  }
  if (!waiting?.objects?.length) return nb
  const only = nb.pages.length === 1 && !nb.pages[0].length && !nb.scenes[0].objects.length
  const pages = only ? [[]] : [...nb.pages, []]
  const scenes = [...(only ? [] : nb.scenes), { ...waiting, plane: true }]
  const next = { ...nb, pages, scenes, current: pages.length - 1 }
  // the notebook first, so that the drawing is never in neither place
  writeLocal(KEY, JSON.stringify(next))
  writeLocal(PLANE_INBOX, '')
  return next
}

const newScene = (): Scene => {
  const scene = emptyScene()
  // the paper is the grid here, and the plane does not move
  return { ...scene, view: { ...scene.view, grid: false, axes: false } }
}

const ZOOM_MIN = 0.5
const ZOOM_MAX = 3
const ZOOM_STEP = 1.1

/** Puts a picture sent from a worksheet on a page with nothing on it: the last one if empty, else a new one. */
function takeSent(nb: Notebook): Notebook {
  const sent = waitingPicture()
  if (!sent) return nb
  const last = nb.pages.length - 1
  const empty = !nb.pages[last].length && !nb.scenes[last].objects.length && !nb.scenes[last].plane
  const item: Picture = { id: uid(), tool: 'image', x: 40, y: 48, ...sent }
  const pages = [...(empty ? nb.pages.slice(0, last) : nb.pages), [item]]
  const scenes = empty ? nb.scenes : [...nb.scenes, newScene()]
  const next = { ...nb, pages, scenes, current: pages.length - 1 }
  writeLocal(KEY, JSON.stringify(next))
  clearWaiting()
  return next
}

function load(): Notebook {
  return takeSent(takeInbox(saved()))
}

function saved(): Notebook {
  try {
    const raw = readLocal(KEY)
    if (raw) {
      const saved = JSON.parse(raw)
      // a notebook saved before there were constructions has none
      const scenes = saved.pages.map((_: Item[], i: number) => saved.scenes?.[i] ?? newScene())
      return { ...saved, scenes, tools: { ...defaultInstruments(), ...saved.tools } }
    }
  } catch {
    /* storage unavailable: start empty */
  }
  return { paper: 'grid', pages: [[]], scenes: [newScene()], current: 0, tools: defaultInstruments() }
}

const uid = () => Math.random().toString(36).slice(2, 10)

/** perfect-freehand outline → SVG path (quadratic curves through the midpoints). */
function outlinePath(s: Stroke) {
  const pts = getStroke(s.points, {
    size: s.size,
    thinning: s.tool === 'marker' ? 0 : 0.6,
    smoothing: 0.5,
    streamline: 0.45,
    simulatePressure: !s.pressure,
    last: true,
  })
  if (!pts.length) return ''
  const d: (string | number)[] = ['M', round(pts[0][0]), round(pts[0][1]), 'Q']
  pts.forEach(([x0, y0], i) => {
    const [x1, y1] = pts[(i + 1) % pts.length]
    d.push(round(x0), round(y0), round((x0 + x1) / 2), round((y0 + y1) / 2))
  })
  d.push('Z')
  return d.join(' ')
}

const StrokePath = memo(function StrokePath({ s }: { s: Stroke }) {
  const d = useMemo(() => outlinePath(s), [s])
  return <path d={d} fill={s.color} opacity={s.tool === 'marker' ? 0.4 : 1} />
})

/** Distance from point p to segment ab. */
function segDist(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax, dy = by - ay
  const len = dx * dx + dy * dy
  const t = len ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len)) : 0
  return Math.hypot(px - ax - t * dx, py - ay - t * dy)
}

let measurer: CanvasRenderingContext2D | null = null

/** Width and height of a text on the sheet. */
function noteBox(text: string, size: number) {
  measurer ??= document.createElement('canvas').getContext('2d')
  const lines = text.split('\n')
  if (measurer) measurer.font = `${size}px ${NOTE_FONT}`
  const w = Math.max(...lines.map((l) => measurer?.measureText(l).width ?? l.length * size * 0.6))
  return { w, h: lines.length * size * NOTE_LINE }
}

const eqLayouts = new Map<string, EqLayout | null>()
/** How an equation is drawn at this size (null if the text is no longer an equation); kept, as it is asked often. */
function eqLayout(text: string, size: number) {
  const key = size + '|' + text
  if (!eqLayouts.has(key)) {
    const e = parseEquation(text)
    measurer ??= document.createElement('canvas').getContext('2d')
    if (measurer) measurer.font = `${size}px ${NOTE_FONT}`
    if (eqLayouts.size > 500) eqLayouts.clear()
    eqLayouts.set(key, e && layoutEquation(e, size, (t) => measurer?.measureText(t).width ?? t.length * size * 0.6))
  }
  return eqLayouts.get(key)!
}

/** Width and height of a text or an equation on the sheet. */
function textBox(n: Note) {
  const l = n.eq ? eqLayout(n.text, n.size) : null
  return l ? { w: l.w, h: l.h } : noteBox(n.text, n.size)
}

function onNote(n: Note, x: number, y: number, r: number) {
  const { w, h } = textBox(n)
  return x >= n.x - r && x <= n.x + w + r && y >= n.y - r && y <= n.y + h + r
}

/** The text at this point, the one on top if they overlap. */
function noteAt(page: Item[], x: number, y: number) {
  for (let i = page.length - 1; i >= 0; i--) {
    const it = page[i]
    if (it.tool === 'text' && onNote(it, x, y, 2)) return it
  }
  return null
}

/** An equation: its texts in Arial and its fraction bars, so that the exported page draws it the same. */
function EqText({ n, l }: { n: Note; l: EqLayout }) {
  return (
    <g fill={n.color} fontFamily={NOTE_FONT} fontSize={n.size}>
      {l.pieces.map((p, i) => (p.kind === 'text'
        ? <text key={i} x={round(n.x + p.x)} y={round(n.y + p.y)} fontSize={p.small ? round(n.size * SUP_SCALE, 1) : undefined} className={p.part ? 'nb-eq-part' : undefined}>{p.text}</text>
        : p.kind === 'radical'
          ? <polyline key={i} points={p.points.map(([x, y]) => round(n.x + x) + ',' + round(n.y + y)).join(' ')} fill="none" stroke={n.color} strokeWidth={Math.max(1.2, n.size / 16)} strokeLinejoin="round" className={p.part ? 'nb-eq-part' : undefined} />
          : <line key={i} x1={round(n.x + p.x1)} x2={round(n.x + p.x2)} y1={round(n.y + p.y)} y2={round(n.y + p.y)} stroke={n.color} strokeWidth={Math.max(1.2, n.size / 16)} />))}
    </g>
  )
}

/** While a term is dragged: where it was, marked, and the term itself under the pointer. */
function TermGhost({ note: n, part, from, x, y }: { note: Note; part: Part; from: number[]; x: number; y: number }) {
  const l = eqLayout(n.text, n.size)
  const e = parseEquation(n.text)
  if (!l || !e) return null
  // the boxes of what moves: its texts, and a root sign with its line
  const pieces = partPieces(l, resolvePart(e, part)).map((p) => {
    if (p.kind === 'text') return { x: p.x, y: p.y - (p.small ? n.size * 0.5 : n.size * 0.8), w: p.w, h: p.small ? n.size * 0.6 : n.size * 1.05 }
    if (p.kind !== 'radical') return null
    const xs = p.points.map((q) => q[0]), ys = p.points.map((q) => q[1])
    return { x: Math.min(...xs), y: Math.min(...ys) - 2, w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) + 4 }
  }).filter((b) => b !== null)
  if (!pieces.length) return null
  const across = !!e.r.length && (part.side === 'l' ? x > n.x + l.eqX : x < n.x + l.eqX)
  // what is carried: as written while on its own side, with the opposite operation once over the equals sign
  // over the denominator of its own fraction: letting go splits the fraction
  const split = splitAt(e, l, n.size, [from[0] - n.x, from[1] - n.y], [x - n.x, y - n.y])
  // in front of a sum it came from: letting go takes the common factor out
  const factor = split ? null : factorAt(e, l, n.size, [from[0] - n.x, from[1] - n.y], [x - n.x, y - n.y])
  const shown = split ? '/ ' + denText(e, split) : factor ? factorLabel(e, factor) : carried(e, part, across)
  measurer ??= document.createElement('canvas').getContext('2d')
  if (measurer) measurer.font = `${n.size}px ${NOTE_FONT}`
  const w = measurer?.measureText(shown).width ?? shown.length * n.size * 0.6
  return (
    <g className="nb-eq-drag">
      {/* the term has left its place: a gap of paper where it was */}
      {pieces.map((b, i) => <rect key={i} className="nb-eq-from" x={n.x + b.x - 2} y={n.y + b.y} width={b.w + 4} height={b.h} rx={3} />)}
      <line className={'nb-eq-sign' + (across ? ' across' : '')} x1={n.x + l.eqX} x2={n.x + l.eqX} y1={n.y - 4} y2={n.y + l.h + 4} />
      <rect className={'nb-eq-carry' + (across || split || factor ? ' across' : '')} x={x - w / 2 - 6} y={y - n.size * 0.55} width={w + 12} height={n.size * 1.2} rx={6} />
      <text x={x - w / 2} y={y + n.size * 0.35} fontFamily={NOTE_FONT} fontSize={n.size} className={'nb-eq-ghost' + (across || split || factor ? ' across' : '')}>{shown}</text>
    </g>
  )
}

const NoteText = memo(function NoteText({ n }: { n: Note }) {
  const l = n.eq ? eqLayout(n.text, n.size) : null
  if (l) return <EqText n={n} l={l} />
  return (
    <text fontFamily={NOTE_FONT} fontSize={n.size} fill={n.color} style={{ whiteSpace: 'pre' }}>
      {n.text.split('\n').map((line, i) => (
        <tspan key={i} x={n.x} y={round(n.y + n.size + i * n.size * NOTE_LINE)}>{line}</tspan>
      ))}
    </text>
  )
})

const PageItem = ({ s }: { s: Item }) => (s.tool === 'text' ? <NoteText n={s} />
  : s.tool === 'image' ? <image href={s.src} x={s.x} y={s.y} width={s.w} height={s.h} />
    : <StrokePath s={s} />)

function touches(s: Item, x: number, y: number, r: number) {
  if (s.tool === 'text') return onNote(s, x, y, r)
  if (s.tool === 'image') return x >= s.x - r && x <= s.x + s.w + r && y >= s.y - r && y <= s.y + s.h + r
  const reach = r + s.size / 2
  const p = s.points
  if (p.length === 1) return Math.hypot(p[0][0] - x, p[0][1] - y) <= reach
  for (let i = 1; i < p.length; i++) if (segDist(x, y, p[i - 1][0], p[i - 1][1], p[i][0], p[i][1]) <= reach) return true
  return false
}

function PaperBackground({ paper }: { paper: Paper }) {
  return (
    <>
      <defs>
        <pattern id="paper-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <rect width="20" height="20" fill="#fff" />
          <path d="M20 0V20H0" fill="none" stroke="#c7d7ee" strokeWidth="1" />
        </pattern>
        <pattern id="paper-lines" width="20" height="32" patternUnits="userSpaceOnUse">
          <rect width="20" height="32" fill="#fff" />
          <path d="M0 31.5H20" stroke="#b9cbe6" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={paper === 'blank' ? '#fff' : `url(#paper-${paper})`} />
      {paper !== 'blank' && <line x1="60" y1="0" x2="60" y2="100%" stroke="#f3a3a3" strokeWidth="1.5" />}
    </>
  )
}

/**
 * One page as a picture for export: the paper and the strokes, without the instruments. It is as wide and as tall
 * as what is on it, whatever the window and its zoom (24 December 2026: writing made zoomed out was cut off).
 */
// what is only there while editing a construction, as on the board's own export
const EDIT_ONLY = '[data-ui], .halo, .halo-pt, .halo-box, .snap-halo, .ghost, .preview'

/** How far right and down the sheet a page's constructions go, in pixels. */
function sceneReach(scene: Scene) {
  const { points } = resolve(scene)
  const far = [0, 0]
  const see = (x: number, y: number) => {
    far[0] = Math.max(far[0], SHEET_ORIGIN.x + x * 40)
    far[1] = Math.max(far[1], SHEET_ORIGIN.y - y * 40)
  }
  for (const o of scene.objects) {
    if (o.type === 'point') { const p = points.get(o.id); if (p) see(p.x, p.y) }
    // the text starts here; a few units are left for what it says
    else if (o.type === 'text') see(o.x + 5, o.y - 0.5)
    else if (o.type === 'path') o.points.forEach(([x, y]) => see(x, y))
    else if (o.type === 'circle' || o.type === 'arc') {
      const c = points.get(o.center)
      const t = points.get(o.through)
      if (c && t) see(c.x + dist(c, t), c.y - dist(c, t))
    }
  }
  return far
}

/** Paint a page's constructions over its picture: they are drawn by the board itself, off-screen, formulas included. */
async function paintScene(ctx: CanvasRenderingContext2D, scene: Scene, width: number, height: number) {
  const { createRoot } = await import('react-dom/client')
  const host = document.createElement('div')
  Object.assign(host.style, { position: 'fixed', left: '-10000px', top: '0', width: width + 'px', height: height + 'px' })
  document.body.appendChild(host)
  const root = createRoot(host)
  try {
    root.render(<GeometryBoard scene={scene} onChange={() => {}} height={height} sheet={{ toolbar: null, active: false, page: 0, onActivate: () => {}, onRemember: () => {} }} />)
    let svg: SVGSVGElement | null = null
    // until it has measured itself
    for (let i = 0; i < 40 && Math.round(svg?.getBoundingClientRect().width ?? 0) !== Math.round(width); i++) {
      await new Promise((r) => setTimeout(r, 25))
      svg = host.querySelector('svg')
    }
    if (!svg) return
    const pic = await svgElementPicture(svg, EDIT_ONLY, '', true)
    const img = new Image()
    await new Promise((ok, fail) => { img.onload = ok; img.onerror = fail; img.src = pic.dataUrl })
    ctx.drawImage(img, 0, 0, width, height)
  } finally {
    root.unmount()
    host.remove()
  }
}

async function pagePicture(strokes: Item[], scene: Scene, paper: Paper, title: string) {
  const { renderToStaticMarkup } = await import('react-dom/server')
  let [right, bottom] = sceneReach(scene)
  for (const s of strokes) {
    if (s.tool === 'text') {
      const box = textBox(s)
      right = Math.max(right, s.x + box.w)
      bottom = Math.max(bottom, s.y + box.h)
    } else if (s.tool === 'image') {
      right = Math.max(right, s.x + s.w)
      bottom = Math.max(bottom, s.y + s.h)
    } else for (const [x, y] of s.points) {
      right = Math.max(right, x + s.size)
      bottom = Math.max(bottom, y + s.size)
    }
  }
  // room around the writing; a page with a few words is not blown up to fill the paper
  const width = Math.max(1000, Math.ceil(right + 40))
  const height = Math.max(600, Math.ceil(bottom + 40))
  const markup = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" width={width} height={height}>
      <PaperBackground paper={paper} />
      {strokes.map((s) => <PageItem key={s.id} s={s} />)}
    </svg>,
  )
  return rasterize(markup, width, height, title, scene.objects.length ? (ctx) => paintScene(ctx, scene, width, height) : undefined)
}

/** A plane page as a picture, as the whole figure fits: it is drawn by the board itself, off-screen. */
async function planePicture(scene: Scene, width: number, height: number, title: string) {
  const { createRoot } = await import('react-dom/client')
  const host = document.createElement('div')
  Object.assign(host.style, { position: 'fixed', left: '-10000px', top: '0', width: width + 'px', height: height + 'px' })
  document.body.appendChild(host)
  const root = createRoot(host)
  try {
    root.render(<GeometryBoard scene={scene} onChange={() => {}} height={height} readOnly />)
    let svg: SVGSVGElement | null = null
    // until it has measured itself
    for (let i = 0; i < 40 && Math.round(svg?.getBoundingClientRect().width ?? 0) !== Math.round(width); i++) {
      await new Promise((r) => setTimeout(r, 25))
      svg = host.querySelector('svg')
    }
    return await svgElementPicture(svg!, EDIT_ONLY, title)
  } finally {
    root.unmount()
    host.remove()
  }
}

export default function NotebookPage() {
  const [nb, setNb] = useState<Notebook>(load)
  const [tool, setTool] = useState<Tool>('pen')
  const [colors, setColors] = useState({ pen: COLORS.pen[0].value, marker: COLORS.marker[0].value, text: COLORS.text[0].value, eq: COLORS.eq[0].value, shape: COLORS.shape[0].value })
  const [sizeIdx, setSizeIdx] = useState<Record<Tool, number>>({ pen: 1, marker: 1, text: 1, eq: 1, shape: 1, geometry: 1, eraser: 1, select: 1 })
  const [drawing, setDrawing] = useState<Stroke | null>(null)
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null)
  // undo / redo: snapshots of one page's strokes (strokes are never mutated, so this is cheap)
  const [past, setPast] = useState<{ page: number; strokes: Item[]; scene: Scene }[]>([])
  const [future, setFuture] = useState<{ page: number; strokes: Item[]; scene: Scene }[]>([])
  // the row the construction tools go in
  const [geometryBar, setGeometryBar] = useState<HTMLElement | null>(null)
  const [shape, setShape] = useState<ShapeId | SolidId>('rectangle')
  const [draft, setDraft] = useState<Stroke[]>([])
  // the Segment figure also goes with two clicks, as Segment does on the board: where the first click was
  const segFrom = useRef<number[] | null>(null)
  useEffect(() => {
    // another tool or figure: a segment begun with one click is dropped
    segFrom.current = null
    setDraft([])
  }, [tool, shape])
  const [editing, setEditing] = useState<NoteEdit | null>(null)
  const [overNote, setOverNote] = useState(false)
  // a part of an equation being dragged, and where the pointer is
  const [termDrag, setTermDrag] = useState<{ note: Note; part: Part; from: number[]; x: number; y: number } | null>(null)
  const noteInput = useRef<HTMLTextAreaElement>(null)
  // opened on click, not on press: on a touch screen the events after the press would take the focus away again
  const toOpen = useRef<NoteEdit | null>(null)
  const dropEdit = useRef(false)
  const [busy, setBusy] = useState(false)
  const [saving, setSaving] = useState(false)
  const planeRef = useRef<HTMLDivElement>(null)
  // in-app dialog: window.confirm may return at once without showing anything inside the app's webview
  const { ask, confirm: confirmDialog, dialog } = usePrompt()
  const svgRef = useRef<SVGSVGElement>(null)
  // size of the sheet on screen, so the instruments' handles stay where they can be grabbed
  const [bounds, setBounds] = useState<Bounds>()
  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    // hidden under a plane page, it measures nothing: the last size stays
    const ro = new ResizeObserver(([e]) => { if (e.contentRect.width) setBounds({ w: e.contentRect.width, h: e.contentRect.height }) })
    ro.observe(svg)
    return () => ro.disconnect()
  }, [])
  const active = useRef<Active | null>(null)

  // zoom: the sheet keeps its own coordinates and is only shown larger or smaller, so nothing drawn or exported changes
  const [zoom, setZoom] = useState(1)
  const zoomNow = useRef(1)
  const wrapRef = useRef<HTMLDivElement>(null)
  // the size the sheet has at 100%: that of its frame, with or without scrollbars
  const [frame, setFrame] = useState<{ w: number; h: number } | null>(null)
  // how far the writing on this page goes (set below, once the page is known)
  const reachNow = useRef<number[]>([0, 0])
  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const ro = new ResizeObserver(() => { if (wrap.offsetWidth) setFrame({ w: wrap.offsetWidth, h: wrap.offsetHeight }) })
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [])
  /**
   * The new zoom, keeping in place the point under the pointer (without one, the middle of what is visible).
   * It is set on the page right away, without drawing anything anew: the sheet is only scaled. React, and with it
   * the constructions, learns of it once the wheel stops (`settleZoom`), so that a turn of the wheel stays light.
   */
  const applyZoom = (next: number, clientX?: number, clientY?: number) => {
    const wrap = wrapRef.current
    const sizer = wrap?.firstElementChild as HTMLElement | null | undefined
    const page = sizer?.firstElementChild as HTMLElement | null | undefined
    const z = Math.round(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, next)) * 1000) / 1000
    if (!wrap || !sizer || !page || !frame || z === zoomNow.current) return false
    const r = wrap.getBoundingClientRect()
    const ax = clientX === undefined ? wrap.clientWidth / 2 : clientX - r.left
    const ay = clientY === undefined ? wrap.clientHeight / 2 : clientY - r.top
    const k = z / zoomNow.current
    const x = (wrap.scrollLeft + ax) * k - ax
    const y = (wrap.scrollTop + ay) * k - ay
    const [pw, ph] = sheetSize(frame, z, reachNow.current)
    sizer.style.width = pw * z + 'px'
    sizer.style.height = ph * z + 'px'
    page.style.width = pw + 'px'
    page.style.height = ph + 'px'
    page.style.transform = `scale(${z})`
    wrap.scrollLeft = x
    wrap.scrollTop = y
    zoomNow.current = z
    syncFloating()
    return true
  }
  const settleTimer = useRef(0)
  const settleZoom = () => {
    window.clearTimeout(settleTimer.current)
    settleTimer.current = 0
    wrapRef.current?.classList.remove('zooming')
    setZoom(zoomNow.current)
  }
  const zoomTo = (next: number, clientX?: number, clientY?: number) => {
    if (applyZoom(next, clientX, clientY)) settleZoom()
  }
  // the turns of the wheel that came since the last frame, added up
  const wheel = useRef<{ dy: number; x: number; y: number; frame: number } | null>(null)
  // what floats above the sheet (the status of the tools, the inspector) stays in the visible part, at its usual size
  const syncFloating = () => {
    const wrap = wrapRef.current
    const page = wrap?.firstElementChild?.firstElementChild as HTMLElement | null | undefined
    if (!wrap || !page) return
    const z = zoomNow.current
    page.style.setProperty('--sheet-zoom', String(z))
    page.style.setProperty('--sheet-left', wrap.scrollLeft / z + 'px')
    page.style.setProperty('--sheet-top', wrap.scrollTop / z + 'px')
    page.style.setProperty('--sheet-right', Math.min(0, (wrap.scrollLeft + wrap.clientWidth) / z - page.offsetWidth) + 'px')
  }
  useLayoutEffect(() => syncFloating(), [zoom, frame])
  // the latest functions, for the listeners added once
  const zoomFns = useRef({ applyZoom, settleZoom })
  zoomFns.current = { applyZoom, settleZoom }
  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const onWheel = (e: WheelEvent) => {
      // not passive: it must not scroll the page, nor zoom the whole window with Ctrl
      e.preventDefault()
      // a notch of a mouse wheel is about 100 (3 lines); a touchpad sends many small ones
      const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * 300 : e.deltaY
      if (wheel.current) {
        wheel.current.dy += dy
        wheel.current.x = e.clientX
        wheel.current.y = e.clientY
        return
      }
      wrap.classList.add('zooming')
      wheel.current = {
        dy, x: e.clientX, y: e.clientY,
        // all the turns of one frame make a single change
        frame: requestAnimationFrame(() => {
          const w = wheel.current!
          wheel.current = null
          // one notch: the old 10%, a touchpad: in proportion; never more than three notches at once
          const step = Math.max(-300, Math.min(300, w.dy))
          zoomFns.current.applyZoom(zoomNow.current * Math.pow(ZOOM_STEP, -step / 100), w.x, w.y)
          window.clearTimeout(settleTimer.current)
          settleTimer.current = window.setTimeout(() => zoomFns.current.settleZoom(), 180)
        }),
      }
    }
    // a click or a stroke during the wheel: everything learns the zoom first
    const onDown = () => {
      if (settleTimer.current) flushSync(() => zoomFns.current.settleZoom())
    }
    wrap.addEventListener('wheel', onWheel, { passive: false })
    wrap.addEventListener('pointerdown', onDown, { capture: true })
    return () => {
      wrap.removeEventListener('wheel', onWheel)
      wrap.removeEventListener('pointerdown', onDown, { capture: true })
      if (wheel.current) cancelAnimationFrame(wheel.current.frame)
      window.clearTimeout(settleTimer.current)
    }
  }, [])

  const strokes = nb.pages[nb.current]
  const reach = useMemo(() => reachOf(strokes), [strokes])
  reachNow.current = reach
  const scene = nb.scenes[nb.current]
  const plane = !!scene.plane
  const addPlane = () => setNb((n) => ({ ...n, pages: [...n.pages, []], scenes: [...n.scenes, newPlane()], current: n.pages.length }))
  const blankPage = !strokes.length && !scene.objects.length
  // the edge of a solid drawn as ink breaks the lines behind it only where it was not rubbed out;
  // 7 px reaches over the gap between two dashes of a hidden edge
  const inkNear = useMemo(() => (x: number, y: number) => strokes.some((s) => s.tool !== 'text' && s.tool !== 'image'
    && s.points.some((p, i) => i > 0 ? segDist(x, y, s.points[i - 1][0], s.points[i - 1][1], p[0], p[1]) <= 7 : Math.hypot(p[0] - x, p[1] - y) <= 7)), [strokes])
  const size = SIZES[tool][sizeIdx[tool]]
  const drawsOn = tool === 'pen' || tool === 'marker'
  // with a figure or the text tool the compass still draws; the eraser only moves the instruments
  const instDraw = drawsOn || (tool === 'eraser' || tool === 'select' ? false : 'compass')
  // the Select tool (22 November 2026): a rectangle takes the writing in it, which is then dragged anywhere
  const [selected, setSelected] = useState<string[]>([])
  const [marquee, setMarquee] = useState<Rect | null>(null)
  useEffect(() => setSelected([]), [tool, nb.current])
  const itemBox = (s: Item): Rect | null => {
    if (s.tool === 'text') {
      const b = textBox(s)
      return { x0: s.x, y0: s.y, x1: s.x + b.w, y1: s.y + b.h }
    }
    if (s.tool === 'image') return { x0: s.x, y0: s.y, x1: s.x + s.w, y1: s.y + s.h }
    return unionOf([boxOf(s.points)], s.size / 2)
  }
  // the free drawing of the Constructions row is writing too (the user writes whole pages with it): the Cursor takes
  // it as well, converted to the sheet's pixels
  const toPx = ([wx, wy]: [number, number]) => [SHEET_ORIGIN.x + wx * PX_PER_CM, SHEET_ORIGIN.y - wy * PX_PER_CM]
  const freeInk = (o: GObj): o is Extract<GObj, { type: 'path' }> => o.type === 'path' && !o.group && !o.frame
  const selBox = useMemo(() => unionOf([
    ...strokes.filter((s) => selected.includes(s.id)).map(itemBox),
    ...scene.objects.filter((o) => freeInk(o) && selected.includes(o.id)).map((o) => freeInk(o) ? unionOf([boxOf(o.points.map(toPx))], o.width) : null),
  ], 6), [strokes, scene.objects, selected])
  const moveScene = (before: Scene, dx: number, dy: number, points: string[] = []): Scene => ({
    ...before,
    objects: before.objects.map((o) => {
      if (freeInk(o) && selected.includes(o.id)) return { ...o, points: o.points.map(([x, y]) => [x + dx / PX_PER_CM, y - dy / PX_PER_CM] as [number, number]) }
      return o.type === 'point' && points.includes(o.id) ? { ...o, x: o.x + dx / PX_PER_CM, y: o.y - dy / PX_PER_CM } : o
    }),
  })
  const moveItem = (s: Item, dx: number, dy: number): Item =>
    s.tool === 'text' || s.tool === 'image' ? { ...s, x: round(s.x + dx), y: round(s.y + dy) } : { ...s, points: shifted(s.points, dx, dy).map((p) => p.map((v) => round(v, 2))) }
  const newStroke = (points: number[][], pressure: boolean): Stroke =>
    ({ id: uid(), tool: tool as Stroke['tool'], color: colors[tool as Stroke['tool']], size, points, pressure })

  // ---------- the figures of a page fitted to the data, and their letters (26 November 2026, asked for by the user) ----------
  const toWorld = (p: number[]): [number, number] => [(p[0] - SHEET_ORIGIN.x) / PX_PER_CM, (SHEET_ORIGIN.y - p[1]) / PX_PER_CM]
  /** The corners of a figure drawn with Figuri, in order (A, B, C…). */
  const figureCorners = (objects: GObj[], group: string) => objects
    .filter((o): o is PointObj => o.type === 'point' && o.group === group && o.corner !== undefined && !o.hidden)
    .sort((a, b) => a.corner! - b.corner!)
  /** The points of the figures of a page, in the sheet's pixels. */
  const figurePoints = (objects: GObj[]) => objects.flatMap((o) => (o.type === 'point' && o.group && !o.at3 ? [{ group: o.group, at: toPx([o.x, o.y]) }] : []))
  /** The lines and texts to move when (x, y) is pressed: the whole figure, or the one line or text there. */
  const grabAt = (x: number, y: number): string[] => {
    const hit = [...strokes].reverse().find((s) => (s.tool === 'text' || s.tool === 'image'
      ? inside(itemBox(s)!, x, y)
      : s.points.some((p, i) => segDist(x, y, ...((s.points[i - 1] ?? p).slice(0, 2) as [number, number]), p[0], p[1]) <= Math.max(7, s.size))))
    if (!hit) return []
    const corners = figurePoints(scene.objects)
    const group = hit.tool !== 'text' && hit.tool !== 'image' ? figureGroup(hit.points, corners) : null
    return group ? strokes.filter((s) => s.tool !== 'text' && s.tool !== 'image' && figureGroup(s.points, corners) === group).map((s) => s.id) : [hit.id]
  }
  /** The points of the figures whose lines are all taken: they go with the ink. */
  const figurePointsOf = (ids: string[]) => {
    const corners = figurePoints(scene.objects)
    const taken = new Map<string, boolean>()
    for (const s of strokes) {
      const group = s.tool !== 'text' && s.tool !== 'image' ? figureGroup(s.points, corners) : null
      if (group) taken.set(group, (taken.get(group) ?? true) && ids.includes(s.id))
    }
    return scene.objects.flatMap((o) => (o.type === 'point' && o.group && taken.get(o.group) ? [o.id] : []))
  }
  /** A corner of a figure at (x, y) on the sheet; not a solid's, a circle's or the ends of a ruler line. */
  const cornerAt = (x: number, y: number): PointObj | null => {
    const hit = scene.objects.find((o): o is PointObj => o.type === 'point' && !!o.group && !!o.locked && !o.hidden && !o.at3
      && o.corner !== undefined && Math.hypot(toPx([o.x, o.y])[0] - x, toPx([o.x, o.y])[1] - y) <= 10)
    if (!hit || scene.objects.some((o) => o.type === 'point' && o.group === hit.group && (o.rim || o.ball))) return null
    return hit
  }
  /**
   * The figure with its corners at `next` (on the sheet): its sides, which are ink, drawn again, and its points moved,
   * with all that is built on them. Null when its sides are no longer on the page as they were drawn.
   */
  const reshape = (group: string, next: number[][], page: Item[], before: Scene): { page: Item[]; scene: Scene } | null => {
    const pts = figureCorners(before.objects, group)
    const old = pts.map((p) => toPx([p.x, p.y]))
    const n = pts.length
    const near = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 3
    const redrawn = new Map<string, number[][]>()
    for (let i = 0; i < (n === 2 ? 1 : n); i++) {
      const [p, q] = [old[i], old[(i + 1) % n]]
      const side = page.find((it): it is Stroke => it.tool !== 'text' && it.tool !== 'image' && !redrawn.has(it.id) && it.points.length > 1
        && ((near(it.points[0], p) && near(it.points[it.points.length - 1], q)) || (near(it.points[0], q) && near(it.points[it.points.length - 1], p))))
      if (!side) return null
      const to = next[(i + 1) % n]
      redrawn.set(side.id, linePoints(next[i], to[0], to[1]))
    }
    const moved = new Map(pts.map((p, i) => [p.id, toWorld(next[i])]))
    return {
      page: page.map((it) => (it.tool !== 'text' && it.tool !== 'image' && redrawn.has(it.id) ? { ...it, points: redrawn.get(it.id)! } : it)),
      scene: { ...before, objects: before.objects.map((o) => (o.type === 'point' && moved.has(o.id) ? { ...o, x: moved.get(o.id)![0], y: moved.get(o.id)![1] } : o)) },
    }
  }
  const showReshaped = (r: { page: Item[]; scene: Scene }) => setNb((n) => ({
    ...n,
    pages: n.pages.map((p, i) => (i === n.current ? r.page : p)),
    scenes: n.scenes.map((sc, i) => (i === n.current ? r.scene : sc)),
  }))
  // the panel of a figure: its letters and, for the figures that have them, its data
  const [figEdit, setFigEdit] = useState<{ group: string; values: string[]; error?: string } | null>(null)
  useEffect(() => setFigEdit(null), [nb.current])
  const numText = (x: number) => String(x).replace('.', ',')
  const openFigure = (pts: PointObj[]) => {
    const shape = pts[0]?.shape as ShapeId | undefined
    const values = shape && SHAPE_FIELDS[shape] ? measureShape(shape, pts.map((q) => toPx([q.x, q.y])), PX_PER_CM) : []
    setFigEdit({ group: pts[0].group!, values: values.map(numText) })
  }
  const renameCorner = (id: string, label: string) => setNb((n) => ({
    ...n,
    scenes: n.scenes.map((sc, i) => (i === n.current ? { ...sc, objects: sc.objects.map((o) => (o.id === id && o.type === 'point' ? { ...o, label } : o)) } : sc)),
  }))
  const fitFigure = () => {
    if (!figEdit) return
    const pts = figureCorners(scene.objects, figEdit.group)
    const shape = pts[0]?.shape as ShapeId | undefined
    if (!shape) return
    const solved = solveShape(shape, figEdit.values.map((v) => Number(v.replace(',', '.').trim())))
    if (typeof solved === 'string') return setFigEdit({ ...figEdit, error: solved })
    const r = reshape(figEdit.group, fitCorners(solved, pts.map((q) => toPx([q.x, q.y]))), strokes, scene)
    if (!r) return setFigEdit({ ...figEdit, error: 'Nu mai găsesc laturile figurii pe pagină (au fost mutate sau șterse cu radiera).' })
    remember(nb.current, strokes, scene)
    showReshaped(r)
    setFigEdit({ ...figEdit, error: undefined })
  }

  const instStroke = ({ points, thin }: { points: number[][]; thin?: boolean }): Stroke =>
    ({ id: uid(), tool: 'pen', color: colors.pen, size: thin ? 1.5 : SIZES.pen[sizeIdx.pen], points, pressure: true })

  /**
   * A straight line drawn with the ruler, the set square or the protractor stays ink, but its two ends go on the
   * constructions layer as hidden joined points, as the corners of a figure do: the Constructions tools (the angle
   * between two lines, the perpendicular…) then find it as a side (23 November 2026, asked for by the user).
   */
  const addLineSides = (lines: number[][][]) => {
    const toWorld = (p: number[]): [number, number] => [(p[0] - SHEET_ORIGIN.x) / PX_PER_CM, (SHEET_ORIGIN.y - p[1]) / PX_PER_CM]
    const points: GObj[] = []
    for (const pts of lines) {
      const ends = straightEnds(pts)
      if (!ends) continue
      const [a, b] = ends
      const group = uid()
      ;[a, b].forEach((p, i) => {
        const [x, y] = toWorld(p)
        points.push({ id: uid(), type: 'point', x, y, label: '', color: colors.pen, dep: { kind: 'free' }, hidden: true, locked: true, group, corner: i, joins: [1 - i] })
      })
    }
    if (points.length) setNb((n) => ({ ...n, scenes: n.scenes.map((s, i) => (i === n.current ? { ...s, objects: [...s.objects, ...points] } : s)) }))
  }

  const inst = useInstruments({
    tools: nb.tools,
    setTools: (update) => setNb((n) => ({ ...n, tools: update(n.tools) })),
    bounds,
    onStrokeStart: (first) => setDrawing(drawsOn ? newStroke([first], true) : instStroke({ points: [first] })),
    onStrokeChange: (points) => setDrawing((d) => d && { ...d, points }),
    onStrokes: (list) => {
      remember(nb.current, strokes)
      setPage(nb.current, [...strokes, ...list.map(instStroke)])
      addLineSides(list.map((s) => s.points))
    },
    // an instrument just taken out is meant for drawing, as on the board
    onShown: () => { if (!drawsOn) setTool('pen') },
  })

  const saveNotebook = (data: Notebook) => writeLocal(KEY, JSON.stringify(data))

  useEffect(() => {
    const t = setTimeout(() => saveNotebook(nb), 400)
    return () => clearTimeout(t)
  }, [nb])

  // leaving the page before that delay is over must not lose the last change
  const latest = useRef(nb)
  latest.current = nb
  useEffect(() => () => saveNotebook(latest.current), [])
  // another window wrote the notebook: take its version
  useEffect(() => onLocalChange(KEY, () => setNb(load())), [])

  const typing = editing !== null
  useEffect(() => {
    const el = noteInput.current
    if (!typing || !el) return
    el.focus()
    el.setSelectionRange(el.value.length, el.value.length)
  }, [typing])

  const setPage = (page: number, next: Item[]) =>
    setNb((n) => ({ ...n, pages: n.pages.map((p, i) => (i === page ? next : p)) }))

  /** Record the page as it was, before a change, so it can be undone. */
  const remember = (page: number, before: Item[], sceneBefore = nb.scenes[page]) => {
    setPast((p) => [...p.slice(-99), { page, strokes: before, scene: sceneBefore }])
    setFuture([])
  }

  /** The text box lost the focus: keep what was typed, unless Esc was pressed. */
  const finishEdit = () => {
    const ed = editing
    setEditing(null)
    if (!ed || dropEdit.current) {
      dropEdit.current = false
      return
    }
    const page = nb.pages[ed.page]
    const old = page.find((s): s is Note => s.tool === 'text' && s.id === ed.id)
    // an equation is written back in its own way ("7x+3=0" → "7x + 3 = 0"); one that is no longer an equation stays as text
    const parsed = ed.eq ? parseEquation(ed.text) : null
    const text = parsed ? equationText(parsed) : ed.text.trimEnd()
    if (ed.eq && !parsed && text.trim()) void ask('Nu am recunoscut o ecuație sau o expresie, așa că rândul rămâne text obișnuit. Scrie, de exemplu: 7x + 3 = 0, sqrt6, x/2 = 3, (x + y)/2 = 3√2 (radicalul: √2, rad2 sau sqrt(2)), 2x − 4 = 3x + 1.', '', true)
    if (old ? old.text === text && !!old.eq === !!parsed : !text.trim()) return
    remember(ed.page, page)
    if (!text.trim()) return setPage(ed.page, page.filter((s) => s !== old))
    const note: Note = { id: ed.id ?? uid(), tool: 'text', color: ed.color, size: ed.size, x: ed.x, y: ed.y, text, ...(parsed ? { eq: true } : {}) }
    setPage(ed.page, old ? page.map((s) => (s === old ? note : s)) : [...page, note])
  }

  const undo = () => {
    const last = past[past.length - 1]
    if (!last) return
    setPast(past.slice(0, -1))
    setFuture((f) => [...f, { page: last.page, strokes: nb.pages[last.page], scene: nb.scenes[last.page] }])
    setNb((n) => ({
      ...n,
      current: last.page,
      pages: n.pages.map((p, i) => (i === last.page ? last.strokes : p)),
      scenes: n.scenes.map((s, i) => (i === last.page ? last.scene : s)),
    }))
  }

  const redo = () => {
    const next = future[future.length - 1]
    if (!next) return
    setFuture(future.slice(0, -1))
    setPast((p) => [...p, { page: next.page, strokes: nb.pages[next.page], scene: nb.scenes[next.page] }])
    setNb((n) => ({
      ...n,
      current: next.page,
      pages: n.pages.map((p, i) => (i === next.page ? next.strokes : p)),
      scenes: n.scenes.map((s, i) => (i === next.page ? next.scene : s)),
    }))
  }

  const clearPage = () => {
    if (blankPage) return
    remember(nb.current, strokes)
    setNb((n) => ({
      ...n,
      pages: n.pages.map((p, i) => (i === n.current ? [] : p)),
      scenes: n.scenes.map((s, i) => (i === n.current ? newScene() : s)),
    }))
  }

  const addPage = () => setNb((n) => ({ ...n, pages: [...n.pages, []], scenes: [...n.scenes, newScene()], current: n.pages.length }))

  const clearAll = async () => {
    if (!(await confirmDialog('Golești tot caietul? Se șterg toate paginile și nu se mai poate anula.', 'Golește tot'))) return
    setPast([])
    setFuture([])
    setNb((n) => ({ ...n, pages: [[]], scenes: [newScene()], current: 0 }))
  }

  const deletePage = async () => {
    if (nb.pages.length < 2) return clearPage()
    if (!blankPage && !(await confirmDialog('Ștergi pagina cu tot ce e scris pe ea?', 'Șterge pagina'))) return
    // page numbers in the undo history would point to the wrong pages after this
    setPast([])
    setFuture([])
    setNb((n) => ({
      ...n,
      pages: n.pages.filter((_, i) => i !== n.current),
      scenes: n.scenes.filter((_, i) => i !== n.current),
      current: Math.max(0, n.current - 1),
    }))
  }

  /** The tool and colour before the last change from the keyboard, for X. */
  const lastPick = useRef<{ tool: Tool; color?: string } | null>(null)
  const pickColor = (to: ColorTool, color: string) => {
    if (to === tool && colors[to] === color) return
    lastPick.current = { tool, color: isColorTool(tool) ? colors[tool] : undefined }
    setTool(to)
    setColors((c) => ({ ...c, [to]: color }))
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // a plane page has the keys of the board
      if (plane) return
      // also while typing: otherwise Ctrl with + or - would zoom the whole window
      if (e.ctrlKey || e.metaKey) {
        const change = e.key === '+' || e.key === '=' ? ZOOM_STEP : e.key === '-' ? 1 / ZOOM_STEP : e.key === '0' ? 0 : null
        if (change !== null) {
          e.preventDefault()
          zoomTo(change ? zoomNow.current * change : 1)
          return
        }
      }
      if (['INPUT', 'TEXTAREA', 'SELECT', 'MATH-FIELD'].includes((e.target as HTMLElement).tagName)) return
      const k = e.key.toLowerCase()
      if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo() }
      else if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); redo() }
      else if (e.ctrlKey || e.metaKey || e.altKey) return
      // colours from the keyboard (10 December 2026): 1–4, from the top row or the numeric keypad, for the tool in
      // hand (the pen from the eraser, the cursor or the constructions); Shift + 1–4 the highlighter; X goes back
      const digit = /^(?:Digit|Numpad)([1-4])$/.exec(e.code)
      // in the constructions, 1–8 and X are the board's own colours (GeometryBoard); Shift + 1–4 still the highlighter
      if (tool === 'geometry' && !e.shiftKey && (/^(?:Digit|Numpad)[1-8]$/.test(e.code) || k === 'x')) return
      if (digit) {
        e.preventDefault()
        const to: ColorTool = e.shiftKey ? 'marker' : isColorTool(tool) ? tool : 'pen'
        pickColor(to, COLORS[to][Number(digit[1]) - 1].value)
      }
      else if (k === 'x') {
        const back = lastPick.current
        if (!back) return
        lastPick.current = { tool, color: isColorTool(tool) ? colors[tool] : undefined }
        setTool(back.tool)
        if (back.color && isColorTool(back.tool)) setColors((c) => ({ ...c, [back.tool]: back.color }))
      }
      else if (k === 'p') setTool('pen')
      else if (k === 'm') setTool('marker')
      else if (k === 't') setTool('text')
      else if (k === 'q') setTool('eq')
      else if (k === 'f') setTool('shape')
      else if (k === 'e') setTool('eraser')
      else if (k === 's') setTool('select')
      else if (k === 'escape') setSelected([])
      else if ((k === 'delete' || k === 'backspace') && tool === 'select' && selected.length) {
        e.preventDefault()
        remember(nb.current, strokes)
        setNb((n) => ({
          ...n,
          pages: n.pages.map((p, i) => (i === n.current ? p.filter((s) => !selected.includes(s.id)) : p)),
          scenes: n.scenes.map((sc, i) => (i === n.current ? { ...sc, objects: sc.objects.filter((o) => !selected.includes(o.id)) } : sc)),
        }))
        setSelected([])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const pointAt = (e: { clientX: number; clientY: number; pressure: number; pointerType: string }) => {
    const r = svgRef.current!.getBoundingClientRect()
    return [round((e.clientX - r.left) / zoomNow.current), round((e.clientY - r.top) / zoomNow.current), e.pointerType === 'pen' ? round(e.pressure || 0.5, 2) : 0.5]
  }

  // where the eraser was at the last event: it erases along the way from there, however fast it moves
  const eraserWas = useRef<number[] | null>(null)
  /** The eraser takes away only what it passes over: a line is cut there, a text goes whole. */
  const eraseAt = (x: number, y: number) => {
    const from = eraserWas.current ?? [x, y]
    eraserWas.current = [x, y]
    setNb((n) => {
      const page = n.pages[n.current]
      let changed = false
      const kept = page.flatMap((s): Item[] => {
        // a picture stays under what is rubbed out on it; the Cursor moves or deletes it
        if (s.tool === 'image') return [s]
        if (s.tool === 'text') {
          if (!touches(s, x, y, size)) return [s]
          changed = true
          return []
        }
        const pieces = eraseLine(s.points, s.size, from, [x, y], size)
        if (!pieces) return [s]
        changed = true
        return pieces.map((points, i) => ({ ...s, id: i ? uid() : s.id + '-' + uid(), points }))
      })
      // the free drawing of the Constructions row (12 November 2026: the user wrote a whole page with it, and the
      // eraser could not touch it): cut the same way; edges of solids (group) and views (frame) stay
      const scene = n.scenes[n.current]
      let sceneChanged = false
      const toPx = ([wx, wy]: [number, number]) => [SHEET_ORIGIN.x + wx * PX_PER_CM, SHEET_ORIGIN.y - wy * PX_PER_CM]
      const toWorld = (p: number[]): [number, number] => [(p[0] - SHEET_ORIGIN.x) / PX_PER_CM, (SHEET_ORIGIN.y - p[1]) / PX_PER_CM]
      const objects = scene.objects.flatMap((o): GObj[] => {
        if (o.type !== 'path' || o.group || o.frame) return [o]
        const pieces = eraseLine(o.points.map(toPx), o.width, from, [x, y], size)
        if (!pieces) return [o]
        sceneChanged = true
        return pieces.map((pts, i) => ({ ...o, id: i ? uid() : o.id + '-' + uid(), points: pts.map(toWorld) }))
      })
      if (!changed && !sceneChanged) return n
      return {
        ...n,
        pages: changed ? n.pages.map((p, i) => (i === n.current ? kept : p)) : n.pages,
        scenes: sceneChanged ? n.scenes.map((sc, i) => (i === n.current ? { ...sc, objects } : sc)) : n.scenes,
      }
    })
  }

  // a picture selected alone has a handle in its bottom right corner, to make it larger or smaller
  const sizable = tool === 'select' && selected.length === 1 ? strokes.find((s): s is Picture => s.id === selected[0] && s.tool === 'image') : undefined
  const onHandle = (x: number, y: number) => !!sizable && Math.hypot(sizable.x + sizable.w - x, sizable.y + sizable.h - y) <= 16

  const onPointerDown = (e: React.PointerEvent<Element>) => {
    toOpen.current = null
    // a press outside the text box only ends the typing: the box loses the focus right after this
    if (typing || active.current || (e.pointerType === 'mouse' && e.button !== 0)) return
    try {
      // keep receiving moves when the pen leaves the sheet mid-stroke (also a press handed over by the
      // constructions layer: the sheet takes the pointer from it)
      svgRef.current?.setPointerCapture(e.pointerId)
    } catch {
      /* pointer already gone: draw without capture */
    }
    const p = pointAt(e)
    const base = { pointerId: e.pointerId, start: p, before: strokes }
    if (inst.down(e.pointerId, p, instDraw, size / 2 + 1)) {
      active.current = { ...base, mode: 'inst' }
    } else if (tool === 'text') {
      active.current = { ...base, mode: 'note', note: noteAt(strokes, p[0], p[1]) ?? undefined }
    } else if (tool === 'eq') {
      // a press on a term of an equation drags it; anywhere else on it, it moves the line or (a click) edits it
      const n = noteAt(strokes, p[0], p[1])
      const l = n?.eq ? eqLayout(n.text, n.size) : null
      const hit = n && l ? partAt(l, n.size, p[0] - n.x, p[1] - n.y) : null
      if (n && hit) {
        active.current = { ...base, mode: 'term', note: n, part: hit.part }
        setTermDrag({ note: n, part: hit.part, from: [p[0], p[1]], x: p[0], y: p[1] })
      } else active.current = { ...base, mode: 'note', note: n ?? undefined }
    } else if (tool === 'shape') {
      // the second click of a segment: it ends where this press lets go
      active.current = { ...base, start: (shape === 'segment' && segFrom.current) || p, mode: 'shape' }
      segFrom.current = null
    } else if (tool === 'select') {
      // a press on a corner of a figure: a click opens its panel, a drag changes its shape; on the selection it drags
      // the selection; anywhere else it starts a new rectangle
      const corner = cornerAt(p[0], p[1])
      if (onHandle(p[0], p[1])) active.current = { ...base, mode: 'resize', pic: sizable }
      else if (corner) {
        const index = figureCorners(nb.scenes[nb.current].objects, corner.group!).findIndex((q) => q.id === corner.id)
        active.current = { ...base, sceneBefore: nb.scenes[nb.current], mode: 'corner', fig: { group: corner.group!, index, moved: false } }
      } else if (selBox && inside(selBox, p[0], p[1])) active.current = { ...base, sceneBefore: nb.scenes[nb.current], mode: 'drag', points: figurePointsOf(selected) }
      else {
        const grabbed = grabAt(p[0], p[1])
        setSelected(grabbed)
        if (grabbed.length) active.current = { ...base, sceneBefore: nb.scenes[nb.current], mode: 'drag', points: figurePointsOf(grabbed) }
        else {
          active.current = { ...base, mode: 'lasso' }
          setMarquee(rectOf(p, p))
        }
      }
    } else if (tool === 'eraser') {
      active.current = { ...base, sceneBefore: nb.scenes[nb.current], mode: 'erase' }
      eraserWas.current = null
      eraseAt(p[0], p[1])
    } else {
      active.current = { ...base, mode: 'draw' }
      setDrawing(newStroke([p], e.pointerType === 'pen'))
    }
  }

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const [px, py] = pointAt(e)
    const a = active.current
    if (!a) inst.hoverAt(px, py, instDraw)
    if (!a && segFrom.current && tool === 'shape' && shape === 'segment') {
      return setDraft(shapeStrokes('segment', segFrom.current, px, py).map((points) =>
        ({ id: uid(), tool: 'pen', color: colors.shape, size, points, pressure: true })))
    }
    if (tool === 'text' || tool === 'eq') setOverNote(!!noteAt(strokes, px, py))
    // over an instrument the eraser moves it, so it does not show the eraser circle
    if (tool === 'eraser') setCursor(!a && inst.hover ? null : { x: px, y: py })
    if (!a || a.pointerId !== e.pointerId) return
    if (a.mode === 'inst') return inst.move(e.pointerId, px, py, e.shiftKey)
    if (a.mode === 'lasso') return setMarquee(rectOf(a.start, [px, py]))
    if (a.mode === 'corner' && a.fig && a.sceneBefore) {
      // a slip of the hand while clicking is not a move
      if (!a.fig.moved && Math.hypot(px - a.start[0], py - a.start[1]) < 4) return
      a.fig.moved = true
      const next = figureCorners(a.sceneBefore.objects, a.fig.group).map((q) => toPx([q.x, q.y]))
      next[a.fig.index] = [round(px), round(py)]
      const r = reshape(a.fig.group, next, a.before, a.sceneBefore)
      if (r) showReshaped(r)
      return
    }
    if (a.mode === 'resize' && a.pic) {
      const pic = a.pic
      // how far along its diagonal the pointer is: the proportions stay
      const along = ((px - pic.x) * pic.w + (py - pic.y) * pic.h) / (pic.w * pic.w + pic.h * pic.h)
      const k = Math.min(2400, Math.max(160, pic.w * along)) / pic.w
      return setPage(nb.current, a.before.map((s) => (s === pic ? { ...pic, w: round(pic.w * k), h: round(pic.h * k) } : s)))
    }
    if (a.mode === 'drag') {
      const [dx, dy] = [px - a.start[0], py - a.start[1]]
      // a slip of the hand while clicking is not a move
      if (!a.moved && Math.hypot(dx, dy) < 3) return
      a.moved = true
      const sb = a.sceneBefore
      return setNb((n) => ({
        ...n,
        pages: n.pages.map((p, i) => (i === n.current ? a.before.map((s) => (selected.includes(s.id) ? moveItem(s, dx, dy) : s)) : p)),
        scenes: sb ? n.scenes.map((sc, i) => (i === n.current ? moveScene(sb, dx, dy, a.points) : sc)) : n.scenes,
      }))
    }
    if (a.mode === 'shape') {
      const solid = SOLIDS.find((f) => f.id === shape)
      const strokes = solid ? solidStrokes(solid.id, a.start[0], a.start[1], px, py) : shapeStrokes(shape as ShapeId, a.start, px, py)
      return setDraft(strokes.map((points) =>
        ({ id: uid(), tool: 'pen', color: colors.shape, size, points, pressure: true })))
    }
    if (a.mode === 'term') return setTermDrag((d) => d && { ...d, x: px, y: py })
    if (a.mode === 'note') {
      const n = a.note
      // a slip of the hand while clicking is not a move
      if (!n || (nb.pages[nb.current] === a.before && Math.hypot(px - a.start[0], py - a.start[1]) < 4)) return
      const moved = { ...n, x: round(Math.max(0, n.x + px - a.start[0])), y: round(Math.max(0, n.y + py - a.start[1])) }
      return setPage(nb.current, a.before.map((s) => (s === n ? moved : s)))
    }

    // coalesced events: all the positions the mouse passed through since the last frame, for smooth curves
    const events = e.nativeEvent.getCoalescedEvents?.() ?? []
    const pts = (events.length ? events : [e.nativeEvent]).map(pointAt)
    if (a.mode === 'erase') return pts.forEach(([x, y]) => eraseAt(x, y))
    setDrawing((d) => {
      if (!d) return d
      const [x, y] = pts[pts.length - 1]
      // Shift held: a straight line from where the stroke started
      if (e.shiftKey) return { ...d, points: linePoints(a.start, x, y), pressure: true }
      return { ...d, points: [...d.points, ...pts] }
    })
  }

  const onPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    const a = active.current
    if (!a || a.pointerId !== e.pointerId) return
    active.current = null
    const marks = inst.up(e.pointerId)
    // the pointer may have left the instrument during the drag: don't keep its cursor until the next move
    const [ux, uy] = pointAt(e)
    inst.hoverAt(ux, uy, instDraw)
    if (a.mode === 'corner') {
      if (a.fig?.moved) {
        if (nb.pages[nb.current] !== a.before) remember(nb.current, a.before, a.sceneBefore)
      } else if (a.fig) openFigure(figureCorners(nb.scenes[nb.current].objects, a.fig.group))
      return
    }
    if (a.mode === 'shape') {
      // a click without a drag on Segment is its first point: the segment follows the mouse until the next click
      if (shape === 'segment' && e.type === 'pointerup' && Math.hypot(ux - a.start[0], uy - a.start[1]) < 4) {
        segFrom.current = a.start
        return
      }
      setDraft([])
      // a click without a drag leaves nothing behind
      if (e.type === 'pointerup' && Math.hypot(ux - a.start[0], uy - a.start[1]) >= 4) {
        remember(nb.current, a.before)
        const wx = (px: number) => (px - SHEET_ORIGIN.x) / PX_PER_CM
        const wy = (py: number) => (SHEET_ORIGIN.y - py) / PX_PER_CM
        const solid = SOLIDS.find((f) => f.id === shape)
        // a solid is not ink: it lives on the constructions layer, as on the board, so that it can be turned in
        // space, its hidden edges stay right, and lines behind it are broken; Șterge takes it away, not the eraser
        const added = solid
          ? solidObjects(solid.id, wx(a.start[0]), wy(a.start[1]), wx(ux), wy(uy), scene.objects, { color: colors.shape, group: uid() })
          // a figure is ink; its corners go on the constructions layer, to build on with Construcții
          : shapePoints(shape as ShapeId, a.start, ux, uy, scene.objects, ([px, py]) => [wx(px), wy(py)], { color: colors.shape, group: uid(), locked: true })
        // drawn to where the pointer let go, not to where the last move left the preview
        if (!solid) setPage(nb.current, [...a.before, ...shapeStrokes(shape as ShapeId, a.start, ux, uy).map((points): Stroke =>
          ({ id: uid(), tool: 'pen', color: colors.shape, size, points, pressure: true }))])
        setNb((n) => ({ ...n, scenes: n.scenes.map((s, i) => (i === n.current ? { ...s, objects: [...s.objects, ...added] } : s)) }))
        // its letters and data, to fit it to the problem right away (round figures have nothing to fit)
        const corners = added.filter((o): o is PointObj => o.type === 'point' && !o.hidden)
        if (!solid && shape !== 'circle' && shape !== 'ellipse' && corners.length) openFigure(corners)
      }
      return
    }
    if (a.mode === 'lasso') {
      const r = rectOf(a.start, [ux, uy])
      setMarquee(null)
      setSelected(strokes.filter((s) => {
        if (s.tool === 'text' || s.tool === 'image') {
          const b = itemBox(s)
          return !!b && takesBox(r, b)
        }
        return takesLine(r, s.points)
      }).map((s) => s.id).concat(scene.objects.filter((o) => freeInk(o) && takesLine(r, o.points.map(toPx))).map((o) => o.id)))
      return
    }
    if (a.mode === 'resize') {
      if (nb.pages[nb.current] !== a.before) remember(nb.current, a.before)
      return
    }
    if (a.mode === 'drag') {
      if (nb.pages[nb.current] !== a.before || nb.scenes[nb.current] !== a.sceneBefore) remember(nb.current, a.before, a.sceneBefore)
      return
    }
    if (a.mode === 'term' && a.note && a.part) {
      setTermDrag(null)
      const n = a.note
      // a click on a term edits the line, as a click on a text does
      if (Math.hypot(ux - a.start[0], uy - a.start[1]) < 4) {
        if (e.type === 'pointerup') toOpen.current = { page: nb.current, id: n.id, color: n.color, size: n.size, x: n.x, y: n.y, text: n.text, eq: true }
        return
      }
      const l = eqLayout(n.text, n.size)
      const before = parseEquation(n.text)
      if (!l || !before || e.type !== 'pointerup') return
      // a term of a sum over a fraction bar let go under it: the fraction is split
      const split = splitAt(before, l, n.size, [a.start[0] - n.x, a.start[1] - n.y], [ux - n.x, uy - n.y])
      // or let go in front of its sum: the common factor comes out
      const factor = split ? null : factorAt(before, l, n.size, [a.start[0] - n.x, a.start[1] - n.y], [ux - n.x, uy - n.y])
      if (!split && !factor) {
        // an expression has nowhere to send a term: the drag moves the line, as it does elsewhere on it
        if (!before.r.length) {
          const moved = { ...n, x: round(Math.max(0, n.x + ux - a.start[0])), y: round(Math.max(0, n.y + uy - a.start[1])) }
          remember(nb.current, a.before)
          return setPage(nb.current, a.before.map((s) => (s === n ? moved : s)))
        }
        // else, dropped on its own side: nothing happens
        if (a.part.side === 'l' ? ux <= n.x + l.eqX : ux >= n.x + l.eqX) return
      }
      const after = split ? splitFraction(before, split)! : factor ? factorOut(before, factor)! : moveAcross(before, a.part)
      if (typeof after === 'string') return void ask(after, '', true)
      // the new line under it, as on paper, with the equals signs one under the other
      const text = equationText(after)
      const nl = eqLayout(text, n.size)
      const x = Math.max(0, n.x + l.eqX - (nl?.eqX ?? l.eqX)), w = nl?.w ?? l.w, h = nl?.h ?? l.h
      // under it, or lower if something is already written there
      let y = n.y + l.h + n.size * 0.45
      for (let k = 0; k < 50; k++) {
        const hit = a.before.filter((s) => s !== n).map(itemBox).find((b) => b && b.x0 < x + w && b.x1 > x && b.y0 < y + h && b.y1 > y)
        if (!hit) break
        y = hit.y1 + n.size * 0.45
      }
      const next: Note = { id: uid(), tool: 'text', color: n.color, size: n.size, x: round(x), y: round(y), text, eq: true }
      remember(nb.current, a.before)
      setPage(nb.current, [...a.before, next])
      return
    }
    if (a.mode === 'note') {
      if (nb.pages[nb.current] !== a.before) remember(nb.current, a.before)
      else if (e.type === 'pointerup') {
        const n = a.note
        const eq = tool === 'eq'
        toOpen.current = n
          ? { page: nb.current, id: n.id, color: n.color, size: n.size, x: n.x, y: n.y, text: n.text, eq: n.eq }
          : { page: nb.current, id: null, color: colors[eq ? 'eq' : 'text'], size, x: ux, y: round(Math.max(0, uy - size * NOTE_LINE / 2)), text: '', eq }
      }
      return
    }
    if (a.mode === 'erase') {
      // one undo step brings back what the eraser took, from the page and from the constructions
      if (nb.pages[nb.current] !== a.before || nb.scenes[nb.current] !== a.sceneBefore) remember(nb.current, a.before, a.sceneBefore)
      return
    }
    if (drawing) {
      remember(nb.current, a.before)
      setPage(nb.current, [...a.before, drawing, ...marks.map(instStroke)])
      // a line along an instrument (or Shift held): the tools of Constructions can use it
      if (a.mode === 'inst' || e.shiftKey || marks.length) addLineSides([drawing.points, ...marks.map((m) => m.points)])
    }
    setDrawing(null)
  }

  const exportAs = async (kind: 'pdf' | 'docx' | 'png') => {
    // for a plane not on screen: the size of the sheet at 100%, whatever the zoom
    const sheet = bounds ?? { w: 1200, h: 800 }
    const far = reachOf(nb.pages.flat())
    const width = Math.min(sheet.w, Math.max(frame?.w ?? sheet.w, far[0]))
    const height = Math.min(sheet.h, Math.max(frame?.h ?? sheet.h, far[1]))
    const pages = kind === 'png' ? [nb.current] : nb.pages.map((_, i) => i).filter((i) => nb.pages[i].length || nb.scenes[i].objects.length)
    setBusy(true)
    try {
      const pictures = []
      for (const i of pages) {
        const title = `Pagina ${i + 1}`
        // the plane on screen goes as it is seen, with its zoom and position
        const shown = i === nb.current ? planeRef.current?.querySelector<SVGSVGElement>('.board-canvas svg') : null
        pictures.push(shown ? await svgElementPicture(shown, EDIT_ONLY, title)
          : nb.scenes[i].plane ? await planePicture(nb.scenes[i], width, height, title)
          : await pagePicture(nb.pages[i], nb.scenes[i], nb.paper, title))
      }
      const name = `caiet-${today()}`
      if (kind === 'png') await saveFile(`${name}-pagina-${nb.current + 1}.png`, pictures[0].blob)
      else if (kind === 'pdf') await savePdf(pictures, name + '.pdf')
      else await saveDocx(pictures, name + '.docx', `Caiet – ${new Date().toLocaleDateString('ro-RO')}`)
    } catch (err) {
      await ask('Exportul nu a reușit: ' + (err as Error).message, '', true)
    } finally {
      setBusy(false)
    }
  }

  const empty = nb.pages.every((p, i) => !p.length && !nb.scenes[i].objects.length)
  const editBox = editing && noteBox(editing.text, editing.size)

  const pageNav = (
    <span className="notebook-pages">
      <button className="btn small" disabled={nb.current === 0} onClick={() => setNb({ ...nb, current: nb.current - 1 })} title="Pagina anterioară">◀</button>
      <span>Pagina {nb.current + 1} / {nb.pages.length}</span>
      <button className="btn small" disabled={nb.current === nb.pages.length - 1} onClick={() => setNb({ ...nb, current: nb.current + 1 })} title="Pagina următoare">▶</button>
      <button className="btn small" onClick={addPage}>+ Pagină</button>
      <button className="btn small" onClick={addPlane} title="Pagină nouă cu axe: grafice, coordonate, plan care se mută și se mărește">+ Plan cu axe</button>
      <button className="btn small danger" onClick={deletePage} title="Șterge pagina">🗑</button>
    </span>
  )

  return (
    <div className="page notebook-page">
      <div className="page-head">
        <div>
          <h1>Caiet</h1>
          <div className="muted">Scrie liber cu mouse-ul, cu creionul tabletei sau cu degetul. Shift ținut apăsat = linie dreaptă.</div>
        </div>
        <div className="actions">
          <span className="muted">{busy ? 'Se exportă…' : 'Exportă:'}</span>
          <button className="btn" onClick={() => exportAs('pdf')} disabled={empty || busy} title="Toate paginile scrise, câte una pe o foaie A4">📄 PDF</button>
          <button className="btn" onClick={() => exportAs('docx')} disabled={empty || busy} title="Document Word cu toate paginile scrise">📝 Word</button>
          <button className="btn" onClick={() => exportAs('png')} disabled={blankPage || busy} title="Pagina curentă ca imagine PNG">🖼️ Imagine</button>
          <button className="btn primary" onClick={() => setSaving(true)} disabled={blankPage} title="Pune pagina curentă ca desen într-o ședință">Salvează în jurnal</button>
        </div>
      </div>

      {plane && (
        <div className="notebook notebook-plane" ref={planeRef}>
          <div className="board-toolbar notebook-toolbar">{pageNav}</div>
          <GeometryBoard
            key={`${nb.current}/${nb.pages.length}`}
            scene={scene}
            height="calc(100vh - 300px)"
            instruments
            onChange={(next) => setNb((n) => ({ ...n, scenes: n.scenes.map((s, i) => (i === n.current ? { ...next, plane: true } : s)) }))}
          />
        </div>
      )}
      <div className="notebook" style={plane ? { display: 'none' } : undefined}>
        <div className="board-toolbar notebook-toolbar">
          <div className="seg">
            <button className={tool === 'pen' ? 'active' : ''} onClick={() => setTool('pen')} title="Pix (P)"><ToolIcon name="pen" />Pix</button>
            <button className={tool === 'marker' ? 'active' : ''} onClick={() => setTool('marker')} title="Evidențiator (M)"><ToolIcon name="marker" />Evidențiator</button>
            <button className={tool === 'text' ? 'active' : ''} onClick={() => setTool('text')} title="Text (T): clic pe foaie și scrii; clic pe un text ca să-l modifici, trage de el ca să-l muți"><ToolIcon name="text" />Text</button>
            <button className={tool === 'eq' ? 'active' : ''} onClick={() => setTool('eq')} title="Ecuație (Q): clic pe foaie și scrii ecuația, de exemplu 7x + 3 = 0. Trage un termen peste semnul egal: trece de partea cealaltă cu operația opusă, pe rândul de dedesubt. Clic pe ecuație ca s-o modifici."><ToolIcon name="equation" />Ecuație</button>
            <button className={tool === 'eraser' ? 'active' : ''} onClick={() => setTool('eraser')} title="Radieră (E): șterge doar porțiunea pe care treci, și din desenul liber de la Construcții; un text atins se șterge tot"><ToolIcon name="eraser" />Radieră</button>
            <button className={tool === 'select' ? 'active' : ''} onClick={() => setTool('select')} title="Cursor (S): trage un dreptunghi în jurul scrisului, apoi trage de selecție ca s-o muți; Delete o șterge, Esc renunță"><ToolIcon name="move" />Cursor</button>
          </div>
          {tool !== 'eraser' && tool !== 'geometry' && tool !== 'select' && (
            <div className="swatches">
              {COLORS[tool].map((c, i) => (
                <button
                  key={c.value}
                  className={'swatch' + (colors[tool] === c.value ? ' active' : '')}
                  style={{ background: c.value }}
                  title={`${c.name} (${tool === 'marker' ? `${i + 1} sau Shift + ${i + 1}` : i + 1}; X: culoarea de dinainte)`}
                  aria-label={c.name}
                  onClick={() => setColors({ ...colors, [tool]: c.value })}
                />
              ))}
            </div>
          )}
          {tool !== 'geometry' && <div className="seg">
            {(tool === 'text' || tool === 'eq' ? TEXT_SIZE_LABELS : SIZE_LABELS).map((l, i) => (
              <button key={l} className={sizeIdx[tool] === i ? 'active' : ''} onClick={() => setSizeIdx({ ...sizeIdx, [tool]: i })}>{l}</button>
            ))}
          </div>}
          <span className="toolbar-sep" />
          <button className="btn small" onClick={undo} disabled={!past.length} title="Anulează (Ctrl+Z)">↶ Anulează</button>
          <button className="btn small" onClick={redo} disabled={!future.length} title="Refă (Ctrl+Y)">↷ Refă</button>
          <button className="btn small" onClick={clearPage} disabled={blankPage} title="Șterge tot de pe pagina curentă (se poate anula)">🧹 Golește pagina</button>
          <button className="btn small danger" onClick={clearAll} disabled={empty && nb.pages.length === 1} title="Șterge toate paginile caietului">Golește tot caietul</button>
          <span className="toolbar-sep" />
          <select value={nb.paper} onChange={(e) => setNb({ ...nb, paper: e.target.value as Paper })} title="Tipul foii">
            {PAPERS.map((p) => <option key={p.id} value={p.id}>Foaie: {p.label}</option>)}
          </select>
          <span className="notebook-zoom-ctl">
            <button className="btn small" disabled={zoom <= ZOOM_MIN} onClick={() => zoomTo(zoom / ZOOM_STEP)} title="Micșorează (Ctrl și -, sau rotița mouse-ului)" aria-label="Micșorează">−</button>
            <button className="btn small" onClick={() => zoomTo(1)} title="Înapoi la 100% (Ctrl+0)">{Math.round(zoom * 100)}%</button>
            <button className="btn small" disabled={zoom >= ZOOM_MAX} onClick={() => zoomTo(zoom * ZOOM_STEP)} title="Mărește (Ctrl și +, sau rotița mouse-ului)" aria-label="Mărește">+</button>
          </span>
          {pageNav}
        </div>

        <div className="board-toolbar notebook-toolbar shapes-bar">
          <span className="muted">Figuri:</span>
          {SHAPES.map((f) => (
            <button
              key={f.id}
              className={'btn small icon' + (tool === 'shape' && shape === f.id ? ' active' : '')}
              title={f.label + ': trage cu mouse-ul de la un colț la cel opus'}
              aria-label={f.label}
              onClick={() => { setShape(f.id); setTool('shape') }}
            >
              <ShapeIcon shape={f.id} />
            </button>
          ))}
        </div>

        <div className="board-toolbar notebook-toolbar shapes-bar">
          <span className="muted">Corpuri:</span>
          {SOLIDS.map((f) => (
            <button
              key={f.id}
              className={'btn small icon' + (tool === 'shape' && shape === f.id ? ' active' : '')}
              title={f.label + ': trage cu mouse-ul de la un colț la cel opus'}
              aria-label={f.label}
              onClick={() => { setShape(f.id); setTool('shape') }}
            >
              <SolidIcon solid={f.id} />
            </button>
          ))}
        </div>

        <div ref={setGeometryBar} />

        <InstrumentsBar inst={inst} />

        {figEdit && (() => {
          const pts = figureCorners(scene.objects, figEdit.group)
          if (!pts.length) return null
          const shape = pts[0].shape as ShapeId | undefined
          const fields = (shape && SHAPE_FIELDS[shape]) || []
          const letters = pts.map((p) => p.label)
          return (
            // over the top of the sheet, so that the page does not jump when it opens
            <div className="nb-figure-anchor"><div className="nb-figure-bar">
              <b>{SHAPES.find((x) => x.id === shape)?.label ?? 'Figura'} {letters.join('')}</b>
              <span className="muted">Literele:</span>
              {pts.map((p) => (
                <input key={p.id} className="nb-fig-letter" value={p.label} maxLength={3} aria-label={'Litera vârfului ' + (p.corner! + 1)}
                  onChange={(e) => renameCorner(p.id, e.target.value)} />
              ))}
              {fields.length > 0 && (
                <>
                  <span className="muted">Datele:</span>
                  {fields.map((f, i) => (
                    <label key={i} className="nb-fig-field">{fieldLabel(f, letters)} =
                      <input inputMode="decimal" value={figEdit.values[i] ?? ''}
                        onChange={(e) => setFigEdit({ ...figEdit, values: figEdit.values.map((v, j) => (j === i ? e.target.value : v)), error: undefined })}
                        onKeyDown={(e) => { if (e.key === 'Enter') fitFigure() }} />
                    </label>
                  ))}
                  <button className="btn small primary" onClick={fitFigure} title="Desenează figura din nou cu aceste date, în proporție, în același loc">Potrivește figura</button>
                </>
              )}
              <span className="muted">{fields.length ? 'sau trage de vârfuri cu Cursorul' : 'Trage de vârfuri cu Cursorul ca să-i schimbi forma.'}</span>
              {figEdit.error && <span className="nb-fig-error">{figEdit.error}</span>}
              <button className="btn small" onClick={() => setFigEdit(null)}>Închide</button>
            </div></div>
          )
        })()}

        <div className="notebook-sheet-wrap" ref={wrapRef} onScroll={syncFloating}>
        {(() => {
          const [pw, ph] = frame ? sheetSize(frame, zoom, reach) : [0, 0]
          return (
        <div style={frame ? { width: pw * zoom, height: ph * zoom } : { height: '100%' }}>
        <div className="notebook-page" style={frame ? { width: pw, height: ph, transform: `scale(${zoom})` } : { height: '100%' }}>
        <svg
          ref={svgRef}
          className={'notebook-sheet tool-' + tool + ((tool === 'text' || tool === 'eq') && overNote ? ' over-note' : '') + (inst.hover ? ' over-' + inst.hover : '')}
          onClick={() => {
            if (toOpen.current) setEditing(toOpen.current)
            toOpen.current = null
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={() => { setCursor(null); inst.setHover(null) }}
        >
          <PaperBackground paper={nb.paper} />
          {strokes.map((s) => s.id !== editing?.id && <PageItem key={s.id} s={s} />)}
          {drawing && <StrokePath s={drawing} />}
          {termDrag && <TermGhost {...termDrag} />}
          {draft.map((d) => <StrokePath key={d.id} s={d} />)}
          {marquee && <rect className="nb-marquee" x={marquee.x0} y={marquee.y0} width={marquee.x1 - marquee.x0} height={marquee.y1 - marquee.y0} />}
          {tool === 'select' && selBox && <rect className="nb-selection" x={selBox.x0} y={selBox.y0} width={selBox.x1 - selBox.x0} height={selBox.y1 - selBox.y0} />}
          {sizable && <rect className="nb-resize" x={sizable.x + sizable.w - 8} y={sizable.y + sizable.h - 8} width={16} height={16} rx={3} />}
          {tool === 'eraser' && cursor && (
            <circle className="eraser-cursor" cx={cursor.x} cy={cursor.y} r={size} fill="rgba(255,255,255,.6)" stroke="#6b7280" strokeDasharray="3 3" />
          )}
        </svg>
        {!plane && <div className={'sheet-constructions' + (tool === 'geometry' || tool === 'select' ? ' active' : '')}>
          <GeometryBoard
            scene={scene}
            height="100%"
            onChange={(next) => setNb((n) => ({ ...n, scenes: n.scenes.map((s, i) => (i === n.current ? next : s)) }))}
            sheet={{
              toolbar: geometryBar,
              // the Cursor works on the constructions too: one Cursor on the page (27 November 2026)
              active: tool === 'geometry' || tool === 'select',
              cursor: tool === 'select',
              renames: tool !== 'eraser',
              toPage: (e, empty) => {
                if (!empty) {
                  const [x, y] = pointAt(e)
                  if (!inst.hits(x, y, instDraw) && !cornerAt(x, y) && !onHandle(x, y) && !(selBox && inside(selBox, x, y))) return false
                }
                onPointerDown(e)
                return true
              },
              onCursor: () => setTool('select'),
              page: nb.current,
              onActivate: () => setTool('geometry'),
              onRemember: (before) => remember(nb.current, strokes, before),
              zoom,
              inkNear,
            }}
          />
        </div>}
        {/* the instruments lie over the constructions too, as they would over the page; they are reached by where the pointer is, not through this layer */}
        <svg className="sheet-instruments" aria-hidden>
          <InstrumentsLayer tools={nb.tools} bounds={bounds} />
          {inst.hint && <text className="nb-hint" x={inst.hint.x} y={inst.hint.y}>{inst.hint.text}</text>}
        </svg>
        {editing && editBox && (
          <textarea
            ref={noteInput}
            className="nb-note-input"
            wrap="off"
            spellCheck={false}
            placeholder="Scrie aici…"
            value={editing.text}
            style={{
              left: editing.x,
              top: editing.y,
              color: editing.color,
              fontFamily: NOTE_FONT,
              fontSize: editing.size,
              lineHeight: NOTE_LINE,
              width: Math.max(editBox.w, editing.size * 6) + editing.size,
              height: Math.max(editBox.h, editing.size * NOTE_LINE),
            }}
            onChange={(e) => setEditing({ ...editing, text: e.target.value })}
            onBlur={finishEdit}
            onKeyDown={(e) => {
              if (e.key === 'Escape') dropEdit.current = true
              // Enter puts the line on the page; Shift+Enter starts a new one
              if (e.key === 'Escape' || (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing)) {
                e.preventDefault()
                e.currentTarget.blur()
              }
            }}
          />
        )}
        </div>
        </div>
          )
        })()}
        </div>
      </div>
      {saving && <SaveToSession scene={plane ? scene : sheetToScene(strokes.filter((s) => s.tool !== 'image'), scene)} onClose={() => setSaving(false)} />}
      {dialog}
    </div>
  )
}
