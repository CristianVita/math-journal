// The text of a homework photo, read by the free chat at claude.ai: the user gives it the photo with these
// instructions and pastes the answer back. Text recognition inside the app would not get the formulas right.

export const HOMEWORK_PROMPT = `Transcrie tema din poză, exact cum este scrisă.

Reguli:
- Scrie tot răspunsul într-un singur bloc de cod (între \`\`\` și \`\`\`), ca să se poată copia exact.
- Păstrează numerele exercițiilor și subpunctele. Lasă un rând gol între rânduri diferite.
- Formulele le scrii în LaTeX: $...$ în text și $$...$$ pentru o formulă pe rândul ei.
- Folosește notațiile din manualele românești (\\operatorname{tg}, \\operatorname{ctg}, \\lg), iar virgula zecimală o scrii {,}.
- Nu rezolva nimic și nu adăuga comentarii.
- Unde e un desen, scrie [figura din carte]; unde nu se citește, scrie [ilizibil].`

/** The pasted answer as homework text: code fences dropped, \( \) and \[ \] made $…$. */
export function pastedText(raw: string): string {
  return raw
    .replace(/\r\n?/g, '\n')
    .replace(/^```[a-zA-Z]*[ \t]*$/gm, '')
    .replace(/\\\[([\s\S]+?)\\\]/g, (_, f) => `$$${f.trim()}$$`)
    .replace(/\\\(([\s\S]+?)\\\)/g, (_, f) => `$${f.trim()}$`)
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
