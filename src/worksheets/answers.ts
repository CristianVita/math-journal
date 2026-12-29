// The answer alone, out of a solution written as free text, for the teacher's sheet of answers (asked for on 28 December 2026)

/** The start of a part: "a)", "**a)**" or a formula opening with "a)". */
const LETTER = /^(?:\*\*|\$\$\\text\{)?([a-h])\)/
/** A paragraph that comes after the answer and only comments on it. */
const AFTERWORD = /^(Verificare|Verificăm|Observa[țt]ie|Altfel|Altă metodă)/
const isDisplay = (p: string) => p.startsWith('$$') && p.endsWith('$$')

/** The conclusion of one part: its last paragraph; formulas set on their own lines, one after another, stay together. */
function conclusion(paragraphs: string[]): string[] {
  let end = paragraphs.length
  while (end > 1 && AFTERWORD.test(paragraphs[end - 1])) end--
  let from = end - 1
  if (isDisplay(paragraphs[from])) while (from > 0 && isDisplay(paragraphs[from - 1])) from--
  return paragraphs.slice(from, end)
}

const lettersAsked = (question: string) => [...question.matchAll(/(?:^|\n)\s*([a-h])\)/g)].map((m) => m[1])
const named = (text: string, letter: string) => new RegExp(`(^|[\\n{*.;] ?)${letter}\\)`).test(text)

/** The whole solution when a part of the question would be left without its answer. */
export function shortAnswer(solution: string, question = ''): string {
  const paragraphs = solution.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  if (!paragraphs.length) return ''
  // the parts, each with the paragraphs up to the next letter; what comes before the first one is the preparation
  const parts: { letter: string; body: string[] }[] = []
  for (const p of paragraphs) {
    const letter = LETTER.exec(p)?.[1]
    if (letter && !parts.some((x) => x.letter === letter)) parts.push({ letter, body: [p] })
    else parts[parts.length - 1]?.body.push(p)
  }
  const out = !parts.length ? conclusion(paragraphs).join('\n\n') : parts.map(({ letter, body }) => {
    // a formula marked with the letter holds the answer itself; what follows it only explains
    const marked = body[0].startsWith('$$\\text{')
    const picked = marked ? body.slice(0, body.findIndex((p) => !isDisplay(p)) >>> 0) : conclusion(body)
    if (picked[0] === body[0]) return picked.join('\n\n')
    return [isDisplay(picked[0]) ? `${letter})\n\n${picked[0]}` : `${letter}) ${picked[0]}`, ...picked.slice(1)].join('\n\n')
  }).join('\n\n')
  return lettersAsked(question).every((l) => named(out, l)) ? out : solution.trim()
}
