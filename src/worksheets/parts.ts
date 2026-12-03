// Sub-points written on one line ("Calculați: a) …; b) …") go one under the other, as in the workbooks
// (asked by the user on 2 December 2026). Only the text outside formulas is looked at, and only a run that starts
// with a) and goes on with b), c)… in order; a mention such as "de la a) și b)" is left alone.

const MARK = /(^|[\s:;,.])([a-j])\)(?=\s)/g

/** The places (in `line`) where the sub-points a), b), c)… of a list begin, or none if it is not such a list. */
function marks(line: string): number[] {
  // the parts outside $…$ and $$…$$
  const outside: [number, number][] = []
  let from = 0
  for (const m of line.matchAll(/\$\$[\s\S]*?\$\$|\$[^$]*\$/g)) {
    outside.push([from, m.index!])
    from = m.index! + m[0].length
  }
  outside.push([from, line.length])
  const found: { at: number; letter: string }[] = []
  for (const [a, b] of outside) {
    const part = line.slice(a, b)
    for (const m of part.matchAll(MARK)) {
      const at = a + m.index! + m[1].length
      const before = line.slice(Math.max(0, at - 12), at).toLowerCase()
      const after = line.slice(at + 3, at + 8).toLowerCase()
      // "de la a)", "punctul b)", "a) și b)", "a), b)": mentions, not sub-points
      if (/(la|punctul|punctele|cazul|subpunctul)\s$/.test(before) || /^(și|sau|,)/.test(after)) continue
      found.push({ at, letter: m[2] })
    }
  }
  const out: number[] = []
  let next = 'a'
  for (const f of found) {
    if (f.letter !== next) continue
    out.push(f.at)
    next = String.fromCharCode(next.charCodeAt(0) + 1)
  }
  return out.length >= 2 ? out : []
}

/** The statement with every sub-point a), b)… on a line of its own. */
export function splitParts(text: string): string {
  return text
    .split('\n')
    .map((line) => {
      const at = marks(line).filter((i) => line.slice(0, i).trim() !== '')
      if (!at.length) return line
      const pieces: string[] = []
      let from = 0
      for (const i of at) {
        pieces.push(line.slice(from, i).trimEnd())
        from = i
      }
      // a question for the whole list after a short last item ("b) *creion*. Câte elemente are fiecare mulțime?")
      const last = line.slice(from), end = last.search(/[.?!] (?=[A-ZĂÂÎȘȚ])/)
      const list = pieces.slice(1).every((p) => /[;,]$/.test(p))
      if (list && end > 0 && end <= 25 && !last.slice(0, end).includes('$$')) {
        pieces.push(last.slice(0, end + 1), last.slice(end + 2))
      } else pieces.push(last)
      return pieces.filter((p) => p.trim() !== '').join('\n\n')
    })
    .join('\n')
}
