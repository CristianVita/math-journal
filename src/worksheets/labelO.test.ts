// The letter O of the angle figures (raysFig, circleFig in grade6book5–10) never sits on a line: the user saw it crossed (30 November 2026).
import { expect, it } from 'vitest'
import { KINDS as K5 } from './grade6book5'
import { KINDS as K7 } from './grade6book7'
import { KINDS as K8 } from './grade6book8'
import { KINDS as K9 } from './grade6book9'
import { KINDS as K10 } from './grade6book10'
import { seeded } from './tex'
import type { Pt } from '../models/figure'
const segDist = (p: Pt, a: Pt, b: Pt) => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)
}
it('the letter O stays clear of the lines', () => {
  const bad: string[] = []
  let n = 0
  for (const K of [...K5, ...K7, ...K8, ...K9, ...K10]) for (const fs of Object.values(K.forms)) for (const f of fs as any[]) {
    for (let s = 1; s <= 60; s++) {
      const fig = f(seeded(s * 7919 + 13)).fig
      const lab = fig?.t?.find((t: any) => t.s === 'O')
      if (!fig || !lab) continue
      n++
      // the centre of the letter: drawn with its baseline 5 px below
      const c: Pt = [lab.at[0], lab.at[1] - 5]
      const segs = (fig.s ?? '').split(/\s+/).filter(Boolean).flatMap((ch: string) => {
        const v = ch.split('-'); return v.slice(1).map((x, i) => [fig.p[v[i]], fig.p[x]] as [Pt, Pt])
      })
      const d = Math.min(...segs.map(([a, b]: [Pt, Pt]) => segDist(c, a, b)))
      if (d < 8) bad.push(`${f.name} seed ${s}: ${d.toFixed(1)}`)
    }
  }
  expect(n).toBeGreaterThan(1000)
  expect(bad).toEqual([])
})
