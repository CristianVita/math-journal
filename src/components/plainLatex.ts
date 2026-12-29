// MathLive writes commands of its own (\exponentialE, \differentialD, \mleft) that KaTeX, and
// other programs the LaTeX is pasted into, do not know.
import type { MathfieldElement } from 'mathlive'

export function plainLatex(expanded: string): string {
  return expanded
    .replace(/\\operatorname\{\\mathrm\{(\w+)\}\}/g, '\\operatorname{$1}')
    .replace(/\\mleft(?![a-zA-Z])/g, '\\left')
    .replace(/\\mright(?![a-zA-Z])/g, '\\right')
    .replace(/\\placeholder(\[[^\]]*\])?\{\}/g, '\\square ')
}

/** The formula of the field, in standard LaTeX. */
export const fieldLatex = (mf: MathfieldElement) => plainLatex(mf.getValue('latex-expanded'))
