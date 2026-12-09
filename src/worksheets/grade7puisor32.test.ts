// The grade VII kind of lessons 8.1-8.2 (the height and leg theorems): the same checks as for the registered generators (generators.test.ts).
import { describe, expect, it } from 'vitest'
import katex from 'katex'
import { KINDS } from './grade7puisor32'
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
          expect(texts.size).toBeGreaterThan(5)
        })
      })
    }
  }

  it.each(KINDS.map((k) => k.id))('%s has at least two different forms at every level', (id) => {
    const k = KINDS.find((x) => x.id === id)!
    for (const level of LEVELS) {
      const forms = k.forms[level]
      expect(forms.length, `nivel ${level}`).toBeGreaterThanOrEqual(2)
      const shapes = new Set(forms.map((make) => make(seeded(5)).text.replace(/-?\d+/g, '#')))
      expect(shapes.size, `nivel ${level}`).toBe(forms.length)
    }
  })

  it.each(KINDS.map((k) => k.id))('%s has at least 100 different exercises at every level', (id) => {
    const k = KINDS.find((x) => x.id === id)!
    for (const level of LEVELS) {
      const forms = k.forms[level]
      const texts = new Set(Array.from({ length: 2500 }, (_, s) => forms[s % forms.length](seeded(s * 7919 + 1)).text))
      expect(texts.size, `nivel ${level}`).toBeGreaterThanOrEqual(100)
    }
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
      for (const seed of process.env.DUMP_ALL ? SEEDS.slice(0, 8) : [SEEDS[1]]) {
      const m = make(seeded(seed))
      out.push(`## ${k.id} nivel ${level}, forma ${form + 1} (${make.name})${m.fig ? ' [figura]' : ''}\n\n${m.text}\n\n**Rezolvare:**\n\n${m.solution}\n`)
      }
    })
    fs.writeFileSync(process.env.DUMP_OUT!, out.join('\n'))
    if (process.env.DUMP_FIGS) {
      const seeds = process.env.DUMP_ALL ? SEEDS.slice(0, 8) : [SEEDS[1]]
      const figs = KINDS.flatMap((k) => LEVELS.flatMap((l) => k.forms[l].flatMap((make) => seeds.map((s) => [make.name, make(seeded(s)).fig] as const))))
      fs.writeFileSync(process.env.DUMP_FIGS, `<html><body>${figs.filter(([, f]) => f).map(([n, f]) => `<div style="display:inline-block;margin:8px"><p>${n}</p>${figureSvg(f!)}</div>`).join('')}</body></html>`)
    }
  })

  it('the ids are unique and belong to grade VII, the topics and labels are filled in', () => {
    expect(new Set(KINDS.map((k) => k.id)).size).toBe(KINDS.length)
    for (const k of KINDS) {
      expect(k.id).toMatch(/^vii-[a-z0-9]+(-[a-z0-9]+)*$/)
      expect(k.label.length).toBeGreaterThan(5)
      expect(['Algebră', 'Geometrie']).toContain(k.topic)
    }
    // no form is used twice
    const all = KINDS.flatMap((k) => LEVELS.flatMap((l) => k.forms[l]))
    expect(new Set(all).size).toBe(all.length)
  })
})
