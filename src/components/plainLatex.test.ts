import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { plainLatex } from './plainLatex'

describe('plainLatex', () => {
  it('leaves only commands KaTeX draws', () => {
    for (const tex of ['\\mleft(x\\mright)', '\\sqrt{\\placeholder{}}', '\\operatorname{\\mathrm{tg}}x', '\\mathrm{e}^{x}']) {
      expect(() => katex.renderToString(plainLatex(tex), { throwOnError: true }), tex).not.toThrow()
    }
    expect(plainLatex('\\operatorname{\\mathrm{tg}}x')).toBe('\\operatorname{tg}x')
  })
})
