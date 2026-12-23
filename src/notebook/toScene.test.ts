import { expect, it } from 'vitest'
import { emptyScene } from '../geometry/types'
import { sheetToScene } from './toScene'
import { figureGroup } from './selection'

it('ink and text become objects of the board, the view in their middle', () => {
  const s = sheetToScene([
    { id: 'a', tool: 'pen', color: '#000000', size: 3, points: [[400, 300], [480, 260]] },
    { id: 'b', tool: 'marker', color: '#facc15', size: 18, points: [[400, 300]] },
    { id: 'c', tool: 'text', color: '#000000', size: 20, x: 400, y: 300, text: 'unu\ndoi' },
  ], emptyScene())
  expect(s.objects[0]).toMatchObject({ type: 'path', points: [[0, 0], [2, 1]], width: 3 })
  expect(s.objects[1]).toMatchObject({ color: '#facc1566' })
  expect(s.objects.slice(2).map((o) => o.type === 'text' && o.text)).toEqual(['unu', 'doi'])
  expect(s.view.cx).toBeCloseTo(1)
})

it('finds the figure a stroke is a side or the circle of', () => {
  const corners = [{ group: 'g', at: [0, 0] }, { group: 'g', at: [100, 0] }, { group: 'c', at: [300, 300] }]
  expect(figureGroup([[1, 0], [50, 0], [99, 1]], corners)).toBe('g')
  expect(figureGroup([[350, 300], [300, 350], [250, 300], [300, 250], [350, 300]], corners)).toBe('c')
  expect(figureGroup([[0, 0], [50, 50]], corners)).toBeNull()
})
