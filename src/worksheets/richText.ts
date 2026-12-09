// An exercise's text as pieces of plain text and formulas, for the visual editor on the sheet (10 December 2026):
// the text is edited as text, each formula in a formula box, so that nobody has to write LaTeX during a lesson.

export type Piece = { kind: 'text'; text: string } | { kind: 'math'; tex: string; display: boolean }

/** `$…$` and `$$…$$` taken out of the text; everything else stays text, line breaks included. */
export function toPieces(text: string): Piece[] {
  const out: Piece[] = []
  let at = 0
  for (const m of text.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g)) {
    if (m.index! > at) out.push({ kind: 'text', text: text.slice(at, m.index) })
    out.push(m[1] !== undefined ? { kind: 'math', tex: m[1], display: true } : { kind: 'math', tex: m[2], display: false })
    at = m.index! + m[0].length
  }
  if (at < text.length) out.push({ kind: 'text', text: text.slice(at) })
  return out
}

/** The pieces back as the text kept on the sheet; an emptied formula is dropped. */
export function fromPieces(pieces: Piece[]): string {
  let out = ''
  for (const p of pieces) {
    if (p.kind === 'text') out += p.text
    // two formulas side by side: `$a$$b$` would read as a $$…$$ formula
    else if (p.tex.trim()) out += (out.endsWith('$') ? ' ' : '') + (p.display ? `$$${p.tex}$$` : `$${p.tex}$`)
  }
  return out
}
