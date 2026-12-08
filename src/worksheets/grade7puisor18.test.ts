// The grade VII kind of lesson 5.3: the same checks as for the registered generators (generators.test.ts).
import { describe, expect, it } from 'vitest'
import katex from 'katex'
import { KINDS } from './grade7puisor18'
import { writeFileSync } from 'node:fs'
import { statementFigure } from './figures'
import { figureSvg, namesUsed } from '../models/figure'
import { seeded } from './tex'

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

describe('grade VII, cu puisorul, lesson 5.3: the figures', () => {
  for (const k of KINDS) {
    for (const level of LEVELS) {
      k.forms[level].forEach((make, form) => {
        it(`${k.id}, nivel ${level}, forma ${form + 1}: the figure is whole and inside its size`, () => {
          for (const seed of SEEDS.slice(0, 10)) {
            const m = make(seeded(seed))
            const fig = statementFigure(m)
            if (m.noFig) { expect(fig).toBeUndefined(); continue }
            expect(fig, `${level}/${form}: ${m.text}`).toBeDefined()
            for (const nm of namesUsed(fig!)) expect(fig!.p[nm], `${nm}: ${m.text}`).toBeDefined()
            for (const [nm, [x, y]] of Object.entries(fig!.p)) {
              expect(Number.isFinite(x) && Number.isFinite(y), nm).toBe(true)
              expect(x).toBeGreaterThanOrEqual(-0.5); expect(x).toBeLessThanOrEqual(fig!.w + 0.5)
              expect(y).toBeGreaterThanOrEqual(-0.5); expect(y).toBeLessThanOrEqual(fig!.h + 0.5)
            }
            // every point named in the figure is named in the statement
            for (const nm of Object.keys(fig!.p)) expect(m.text.includes(nm), nm).toBe(true)
            expect(figureSvg(fig!)).toMatch(/^<svg/)
          }
        })
      })
    }
  }

  it('dumps one example per form when DUMP_OUT is set', () => {
    const out = process.env.DUMP_OUT
    if (!out) return
    const parts: string[] = [], svgs: string[] = []
    for (const k of KINDS) for (const level of LEVELS) k.forms[level].forEach((make, form) => {
      const m = make(seeded(101))
      parts.push(`## nivel ${level}, forma ${form + 1} (${make.name})\n${m.text}\n\n--- rezolvare ---\n${m.solution}\n`)
      const fig = statementFigure(m)
      svgs.push(`<h3>${level}/${form + 1} ${make.name}</h3>${fig ? figureSvg(fig) : '(fără figură)'}`)
    })
    writeFileSync(out, parts.join('\n'))
    writeFileSync(out.replace(/\.\w+$/, '') + '.html', `<!doctype html><meta charset="utf-8"><body>${svgs.join('\n')}</body>`)
  })
})
