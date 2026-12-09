import { describe, expect, it } from 'vitest'
import { ABSORBED, GENERATORS, type Level } from './generators'
import { seeded } from './tex'

// one kind per lesson in grade VII (9 December 2026): the old kinds are hidden, every one of their forms lives on in
// exactly one visible lesson kind, and saved sheets of an old kind still remake the same exercise
describe('the old grade VII kinds folded into the lesson kinds', () => {
  const visible = GENERATORS.filter((g) => g.grade === 7 && !g.hidden)

  it('the old kinds are hidden, the lesson kinds are not', () => {
    expect(ABSORBED.size).toBe(11)
    for (const id of ABSORBED) expect(GENERATORS.find((g) => g.id === id)?.hidden, id).toBe(true)
    expect(visible.some((g) => g.id === 'vii-algebra')).toBe(true)
    expect(visible.filter((g) => ABSORBED.has(g.id))).toHaveLength(0)
  })

  it('every old form is found, with the same statement, in exactly one visible kind', () => {
    for (const id of ABSORBED) {
      const old = GENERATORS.find((g) => g.id === id)!
      for (const l of [1, 2, 3] as Level[]) for (let f = 0; f < old.forms(l); f++) {
        const seed = 4242 + f
        const text = old.make(seeded(seed), l, f).text
        const homes: string[] = []
        for (const g of visible) for (const L of [1, 2, 3] as Level[]) for (let j = 0; j < g.forms(L); j++) {
          if (g.make(seeded(seed), L, j).text === text) homes.push(`${g.id} ${L}/${j}`)
        }
        expect(homes, `${id} ${l}/${f}`).toHaveLength(1)
      }
    }
  })
})
