import { describe, expect, it } from 'vitest'
import { pastedText } from './homeworkText'

describe('pastedText', () => {
  it('drops the code fences and keeps the numbers', () => {
    expect(pastedText('```markdown\r\n5. Calculați $2+2$.\r\n\r\n\r\n\r\na) x\r\n```')).toBe('5. Calculați $2+2$.\n\na) x')
  })
  it('makes the other formula marks into dollars', () => {
    expect(pastedText('Fie \\( x^2 \\) și \\[ y \\]')).toBe('Fie $x^2$ și $$y$$')
  })
})
