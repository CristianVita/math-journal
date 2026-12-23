// A page of the notebook as a drawing of a session: the constructions as they are, the ink and the typed text
// turned into objects of the board (1 unit = 40 px of the sheet, as for the constructions).
import { SHEET_ORIGIN } from '../geometry/GeometryBoard'
import type { GObj, Scene } from '../geometry/types'

const PX = 40

export type PageInk =
  | { id: string; tool: 'pen' | 'marker'; color: string; size: number; points: number[][] }
  | { id: string; tool: 'text'; color: string; size: number; x: number; y: number; text: string }

const toWorld = (x: number, y: number): [number, number] => [(x - SHEET_ORIGIN.x) / PX, (SHEET_ORIGIN.y - y) / PX]

export function sheetToScene(items: PageInk[], scene: Scene): Scene {
  const ink: GObj[] = items.flatMap((it): GObj[] => {
    if (it.tool !== 'text') {
      // the highlighter stays see-through
      const color = it.tool === 'marker' ? it.color + '66' : it.color
      return [{ id: it.id, type: 'path', points: it.points.map(([x, y]) => toWorld(x, y)), color, width: it.size }]
    }
    // a text of the board is one line, placed by its baseline
    return it.text.split('\n').map((text, i) => {
      const [x, y] = toWorld(it.x, it.y + it.size + 2 + i * it.size * 1.3)
      return { id: `${it.id}-${i}`, type: 'text', x, y, text, color: it.color, size: it.size }
    })
  })
  // the view in the middle of what there is
  const xs: number[] = []
  const ys: number[] = []
  for (const o of [...ink, ...scene.objects]) {
    if (o.type === 'path') o.points.forEach(([x, y]) => { xs.push(x); ys.push(y) })
    else if (o.type === 'text' || o.type === 'point') { xs.push(o.x); ys.push(o.y) }
  }
  const mid = (a: number[]) => (a.length ? (a.reduce((m, v) => Math.min(m, v), Infinity) + a.reduce((m, v) => Math.max(m, v), -Infinity)) / 2 : 0)
  // the ink first, under the constructions, as on the page
  return { objects: [...ink, ...scene.objects], view: { ...scene.view, cx: mid(xs), cy: mid(ys), scale: PX } }
}
