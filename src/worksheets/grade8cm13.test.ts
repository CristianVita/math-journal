// The grade VIII forms after Clubul matematicienilor, the chapter tests and sheets: the same checks as for the registered generators.
import { describe, expect, it } from 'vitest'
import katex from 'katex'
import { CONTEST } from './grade8cm13'
const KINDS = CONTEST.map((c) => ({ ...c, joins: undefined as string | undefined, forms: { 1: c.forms, 2: [], 3: [] } }))
import { seeded } from './tex'

const SEEDS = Array.from({ length: 40 }, (_, i) => i * 7919 + 13)
const LEVELS = [1, 2, 3] as const

/** Every formula in a piece of markdown, $…$ and $$…$$. */
const formulas = (md: string) => [...md.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g)].map((m) => m[1] ?? m[2])

import { writeFileSync } from 'node:fs'

describe('grade VIII, Clubul matematicienilor, job cm13: each kind, at each level, in each of its forms', () => {
  for (const k of KINDS) {
    for (const level of LEVELS) {
      k.forms[level].forEach((make, form) => {
        it(`${k.id}, nivel ${level}, forma ${form + 1} (${make.name})`, () => {
          const texts = new Set<string>()
          for (const seed of SEEDS) {
            const m = make(seeded(seed))
            expect(m.text.length, `seed ${seed}`).toBeGreaterThan(10)
            expect(m.solution.length, `seed ${seed}`).toBeGreaterThan(5)
            expect(Boolean(m.fig) || m.noFig === true, `${k.id} ${level}/${form}: fig or noFig`).toBe(true)
            expect(m.verify, `${k.id} ${level}/${form}`).toBeTypeOf('function')
            expect(m.verify!(), `${k.id} ${level}/${form} seed ${seed}: ${m.text}`).toBe(true)
            for (const f of [...formulas(m.text), ...formulas(m.solution)]) {
              expect(() => katex.renderToString(f, { throwOnError: true }), `${k.id} ${level}/${form} seed ${seed}: ${f}`).not.toThrow()
            }
            for (const t of [m.text, m.solution]) expect(t, `${k.id} seed ${seed}`).not.toMatch(/undefined|NaN|Infinity(?!\})|\[object/)
            for (const t of [m.text, m.solution]) {
              for (const f of formulas(t)) expect(f, `${k.id} ${level}/${form}`).not.toMatch(/(^|[^\\a-zA-Z])(mathbb|frac|sqrt|cdot|Rightarrow|qquad|circ|pm)\b/)
              for (const f of formulas(t)) expect(f, `${k.id} ${level}/${form}`).not.toMatch(/\\text\{[^}]*[ăâîșțĂÂÎȘȚ]/)
              expect(t, `${k.id} ${level}/${form}`).not.toMatch(/\bde(cifre|pagini|termeni|lei|ani|picioare|ori)\b/)
              expect((t.replace(/\$\$[\s\S]+?\$\$/g, '').match(/\$/g) ?? []).length % 2, `${k.id} ${level}/${form}: unmatched $`).toBe(0)
            }
            texts.add(m.text)
          }
          // the same seed gives the same exercise
          const [once, again] = [make(seeded(SEEDS[3])), make(seeded(SEEDS[3]))]
          expect(once.text).toBe(again.text)
          expect(once.solution).toBe(again.solution)
          // and different seeds give different numbers, most of the time
          expect(texts.size).toBeGreaterThan(5)
        })
      })
    }
  }

  it('the ids are unique and belong to grade VIII, the topics and labels are filled in', () => {
    expect(new Set(KINDS.map((k) => k.id)).size).toBe(KINDS.length)
    for (const k of KINDS) {
      expect(k.id).toMatch(/^viii-[a-z0-9]+(-[a-z0-9]+)*$/)
      expect(k.joins ? k.label === '' : k.label.length > 0).toBe(true)
      expect(['Algebră', 'Geometrie']).toContain(k.topic)
    }
    // no form is used twice
    const all = KINDS.flatMap((k) => LEVELS.flatMap((l) => k.forms[l]))
    expect(new Set(all).size).toBe(all.length)
  })
})

it('dump', () => {
  if (!process.env.DUMP_OUT) return
  writeFileSync(process.env.DUMP_OUT, KINDS.flatMap((k) => LEVELS.flatMap((l) => k.forms[l].map((f) => { const m = f(seeded(5)); return `## ${l} ${f.name}\n${m.text}\n--\n${m.solution}\n` }))).join('\n'))
})
