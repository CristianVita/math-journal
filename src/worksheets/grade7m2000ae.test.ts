// The grade VII forms of Mate 2000+ part II (grade7m2000ae.ts): the same checks as for the registered generators.
import { describe, expect, it } from 'vitest'
import katex from 'katex'
import { KINDS } from './grade7m2000ae'
import { seeded } from './tex'
import { statementFigure } from './figures'
import { figureSvg } from '../models/figure'

const SEEDS = Array.from({ length: 40 }, (_, i) => i * 7919 + 13)
const LEVELS = [1, 2, 3] as const

/** Every formula in a piece of markdown, $…$ and $$…$$. */
const formulas = (md: string) => [...md.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g)].map((m) => m[1] ?? m[2])

describe('grade VII, cu puisorul: each kind, at each level, in each of its forms', () => {
  for (const k of KINDS) {
    for (const level of LEVELS) {
      k.forms[level].forEach((make, form) => {
        it(`${k.id}, nivel ${level}, forma ${form + 1}`, () => {
          const texts = new Set<string>()
          for (const seed of SEEDS) {
            const m = make(seeded(seed))
            expect(m.text.length, `seed ${seed}`).toBeGreaterThan(10)
            expect(m.solution.length, `seed ${seed}`).toBeGreaterThan(5)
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
          expect(texts.size).toBeGreaterThanOrEqual(5)
        })
      })
    }
  }

  it('300 seeds per form: no throw, verify true, no mathematics outside $…$', () => {
    for (const k of KINDS) for (const level of LEVELS) k.forms[level].forEach((make) => {
      for (let seed = 0; seed < 300; seed++) {
        const m = make(seeded(seed * 104729 + 7))
        expect(m.verify!(), `${make.name} seed ${seed}: ${m.text}`).toBe(true)
        for (const t of [m.text, m.solution]) {
          const plain = t.replace(/\$\$[\s\S]+?\$\$/g, '').replace(/\$[^$\n]+?\$/g, '')
          expect(plain, `${make.name} seed ${seed}`).not.toMatch(/[\\{}^_]/)
        }
      }
    })
  })

  it('every form with a figure draws it, its points defined; the others draw none', () => {
    for (const k of KINDS) for (const level of LEVELS) k.forms[level].forEach((make) => {
      for (const seed of SEEDS.slice(0, 10)) {
        const m = make(seeded(seed))
        const fig = statementFigure(m)
        if (m.noFig) expect(fig, `${make.name}`).toBeUndefined()
        else {
          expect(m.fig, `${make.name} draws its own figure`).toBeDefined()
          expect(() => figureSvg(fig!), `${make.name} seed ${seed}`).not.toThrow()
          for (const q of Object.values(fig!.p)) expect(q.every(Number.isFinite), `${make.name}`).toBe(true)
        }
      }
    })
  })

  // DUMP_OUT=file: one example of each form, for reading
  it.runIf(!!process.env.DUMP_OUT)('dump', async () => {
    const fs = await import('node:fs')
    const out: string[] = []
    for (const k of KINDS) for (const level of LEVELS) k.forms[level].forEach((make, form) => {
      const m = make(seeded(SEEDS[1]))
      out.push(`## ${k.id} nivel ${level}, forma ${form + 1} (${make.name})${m.fig ? ' [figura]' : ''}\n\n${m.text}\n\n**Rezolvare:**\n\n${m.solution}\n`)
    })
    fs.writeFileSync(process.env.DUMP_OUT!, out.join('\n'))
    if (process.env.DUMP_FIGS) {
      const figs = KINDS.flatMap((k) => LEVELS.flatMap((l) => k.forms[l].map((make) => [make.name, make(seeded(SEEDS[1])).fig] as const)))
      fs.writeFileSync(process.env.DUMP_FIGS, `<html><body>${figs.filter(([, f]) => f).map(([n, f]) => `<div style="display:inline-block;margin:8px"><p>${n}</p>${figureSvg(f!)}</div>`).join('')}</body></html>`)
    }
  })

  it('the ids are unique and belong to grade VII, the topics and labels are filled in', () => {
    expect(new Set(KINDS.map((k) => k.id)).size).toBe(KINDS.length)
    for (const k of KINDS) {
      expect(k.id).toMatch(/^vii-m2000-ae-[a-z]+$/)
      expect(k.label.length).toBeGreaterThan(5)
      expect(['Algebră', 'Geometrie']).toContain(k.topic)
    }
    // no form is used twice
    const all = KINDS.flatMap((k) => LEVELS.flatMap((l) => k.forms[l]))
    expect(new Set(all).size).toBe(all.length)
  })
})

describe('the pools behind the forms', () => {
  it('each kind joins the expected host and the forms exist at the expected levels', () => {
    expect(KINDS.map((k) => [k.id, k.joins])).toEqual([['vii-m2000-ae-triangles','vii-right-triangle-solve'], ['vii-m2000-ae-heights','vii-height-leg'], ['vii-m2000-ae-trapezoids','vii-trapezoid'], ['vii-m2000-ae-midline','vii-trapezoid-midline'], ['vii-m2000-ae-rectangle','vii-rectangle'], ['vii-m2000-ae-parallelogram','vii-parallelogram'], ['vii-m2000-ae-rhombus','vii-rhombus'], ['vii-m2000-ae-square','vii-square'], ['vii-m2000-ae-similar','vii-similar-triangles'], ['vii-m2000-ae-thales','vii-thales-book'], ['vii-m2000-ae-circle','vii-inscribed-angle'], ['vii-m2000-ae-problems','vii-eq-problems'], ['vii-m2000-ae-radicals','vii-real-add-sub'], ['vii-m2000-ae-rationalize','vii-rationalize'], ['vii-m2000-ae-roots','vii-square-roots'], ['vii-m2000-ae-data','vii-data']])
    expect(LEVELS.map((l) => KINDS.flatMap((k) => k.forms[l]).length)).toEqual([0, 10, 54])
  })
})
