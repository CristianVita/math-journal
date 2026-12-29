// The visual editor of an exercise (10 December 2026, asked for by the user: fixing a word or a number on the sheet
// during a lesson, without LaTeX). The text is edited in place; each formula is a MathLive box, edited as on a
// calculator. A formula left untouched keeps its LaTeX exactly (only an edited box is read back). "cod" shows the
// raw text, for the rare case the boxes cannot help (a formula KaTeX cannot draw opens there).
import { useEffect, useRef, useState } from 'react'
import { MathfieldElement } from 'mathlive'
import MathText from '../components/MathText'
import { toPieces } from './richText'
import { fieldLatex } from '../components/plainLatex'

MathfieldElement.fontsDirectory = null
MathfieldElement.soundsDirectory = null

const SHORTCUTS = { tg: '\\operatorname{tg}', ctg: '\\operatorname{ctg}', arctg: '\\operatorname{arctg}', arcctg: '\\operatorname{arcctg}' }

/** The symbols of the row under the editor (10 December 2026): shown, LaTeX inserted, name. #? is an empty slot. */
const SYMBOLS: { group: string; items: [string, string, string][] }[] = [
  {
    group: 'Mulțimi',
    items: [
      ['∈', '\\in', 'aparține'], ['∉', '\\notin', 'nu aparține'], ['⊂', '\\subset', 'inclus'], ['⊄', '\\not\\subset', 'nu e inclus'],
      ['∪', '\\cup', 'reuniune'], ['∩', '\\cap', 'intersecție'], ['∖', '\\setminus', 'diferență'], ['∅', '\\emptyset', 'mulțimea vidă'],
      ['ℕ', '\\mathbb{N}', 'numere naturale'], ['ℕ*', '\\mathbb{N}^*', 'naturale fără zero'], ['ℤ', '\\mathbb{Z}', 'numere întregi'],
      ['ℚ', '\\mathbb{Q}', 'numere raționale'], ['ℝ', '\\mathbb{R}', 'numere reale'], ['{ }', '\\{#?\\}', 'acolade'],
      ['|', '\\mid', 'astfel încât'], ['≤', '\\le', 'mai mic sau egal'], ['≥', '\\ge', 'mai mare sau egal'], ['≠', '\\ne', 'diferit'],
    ],
  },
  {
    group: 'Geometrie',
    items: [
      ['△', '\\triangle', 'triunghi'], ['∢', '\\measuredangle', 'unghi'], ['°', '^\\circ', 'grade'], ['∥', '\\parallel', 'paralel'],
      ['⊥', '\\perp', 'perpendicular'], ['≡', '\\equiv', 'congruent'], ['∼', '\\sim', 'asemenea'], ['AB⌢', '\\overset{\\frown}{#?}', 'arc'],
      ['√', '\\sqrt{#?}', 'radical'], ['π', '\\pi', 'pi'],
    ],
  },
]

/** A formula box: a span the page does not edit, holding a math-field; data-tex is the formula's LaTeX. */
function mathBox(tex: string, display: boolean): HTMLSpanElement {
  const box = document.createElement('span')
  box.contentEditable = 'false'
  box.className = 'rich-math' + (display ? ' display' : '')
  box.dataset.tex = tex
  box.dataset.display = display ? '1' : ''
  const mf = new MathfieldElement()
  mf.addEventListener('mount', () => {
    mf.smartFence = true
    mf.smartSuperscript = true
    mf.inlineShortcuts = { ...mf.inlineShortcuts, ...SHORTCUTS }
  }, { once: true })
  mf.addEventListener('input', () => { box.dataset.tex = fieldLatex(mf) })
  // the initial value as the element's content: a value set before it is in the page is lost
  mf.textContent = tex
  box.appendChild(mf)
  return box
}

function build(host: HTMLElement, text: string) {
  host.replaceChildren()
  for (const p of toPieces(text)) host.appendChild(p.kind === 'text' ? document.createTextNode(p.text) : mathBox(p.tex, p.display))
}

/** The editor's content back as the sheet's text. */
function serialize(node: Node): string {
  let out = ''
  node.childNodes.forEach((c) => {
    if (c.nodeType === Node.TEXT_NODE) out += (c.nodeValue ?? '').replace(/ /g, ' ')
    else if (c instanceof HTMLElement) {
      if (c.dataset.tex !== undefined) {
        const tex = c.dataset.tex.trim()
        // two formulas side by side: `$a$$b$` would read as a $$…$$ formula, so a space between them
        if (tex) out += (out.endsWith('$') ? ' ' : '') + (c.dataset.display ? `$$${tex}$$` : `$${tex}$`)
      } else if (c.tagName === 'BR') out += '\n'
      else if (c.tagName === 'DIV' || c.tagName === 'P') out += (out && !out.endsWith('\n') ? '\n' : '') + serialize(c)
      else out += serialize(c)
    }
  })
  return out
}

interface Props {
  text: string
  onSave: (text: string) => void
  onCancel: () => void
  /** open on the raw text (a formula that cannot be drawn) */
  startInCode?: boolean
  /** a note under the buttons (the solution that will not follow) */
  note?: string
}

export default function RichEdit({ text, onSave, onCancel, startInCode, note }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const [code, setCode] = useState<string | null>(startInCode ? text : null)
  const visual = code === null
  // the visual editor is built once from the text (and again when coming back from the code)
  const from = useRef(text)
  useEffect(() => {
    if (visual && host.current) build(host.current, from.current)
  }, [visual])

  const current = () => (visual && host.current ? serialize(host.current) : code ?? text)

  const addFormula = () => {
    const h = host.current
    if (!h) return null
    const box = mathBox('', false)
    const sel = window.getSelection()
    const range = sel && sel.rangeCount && h.contains(sel.getRangeAt(0).startContainer) ? sel.getRangeAt(0) : null
    if (range) {
      range.deleteContents()
      range.insertNode(box)
    } else h.appendChild(box)
    const mf = box.firstChild as MathfieldElement
    mf.focus()
    return mf
  }

  /** the formula box the caret was last in (a click on a symbol takes the focus away) */
  const lastField = useRef<MathfieldElement | null>(null)
  const insertSymbol = (latex: string) => {
    const h = host.current
    let mf = lastField.current && h?.contains(lastField.current) ? lastField.current : null
    // the caret in the text: the symbol goes in a new formula there
    if (!mf || document.activeElement !== mf) mf = document.activeElement === h || !mf ? addFormula() : mf
    if (!mf) return
    mf.insert(latex, { focus: true, insertionMode: 'replaceSelection', selectionMode: latex.includes('#?') ? 'placeholder' : 'after' })
    ;(mf.parentElement as HTMLElement).dataset.tex = fieldLatex(mf)
    lastField.current = mf
  }

  return (
    <div className="rich-edit">
      {visual ? (
        <div
          ref={host}
          className="rich-host ws-spaced"
          contentEditable
          suppressContentEditableWarning
          spellCheck={false}
          onFocus={(e) => { if (e.target.tagName === 'MATH-FIELD') lastField.current = e.target as unknown as MathfieldElement }}
          onKeyDown={(e) => {
            if (e.target !== e.currentTarget) return // inside a formula box
            if (e.key === 'Enter') {
              e.preventDefault()
              document.execCommand('insertText', false, '\n')
            } else if (e.key === 'Escape') onCancel()
          }}
          onPaste={(e) => {
            if (e.target !== e.currentTarget) return
            e.preventDefault()
            document.execCommand('insertText', false, e.clipboardData.getData('text/plain'))
          }}
        />
      ) : (
        <>
          <textarea spellCheck={false} rows={Math.min(10, (code ?? '').split('\n').length + 1)} value={code ?? ''} onChange={(e) => setCode(e.target.value)} />
          <MathText text={code ?? ''} className="rich-preview" />
        </>
      )}
      {visual && (
        <div className="rich-symbols">
          {SYMBOLS.map((g) => (
            <span key={g.group} className="rich-sym-group">
              <span className="muted small">{g.group}:</span>
              {g.items.map(([show, latex, name]) => (
                <button key={latex} className="sym" title={name} onMouseDown={(e) => e.preventDefault()} onClick={() => insertSymbol(latex)}>{show}</button>
              ))}
            </span>
          ))}
        </div>
      )}
      <div className="rich-tools">
        {visual && <button className="btn small" onMouseDown={(e) => e.preventDefault()} onClick={addFormula} title="Pune o formulă nouă unde e cursorul">+ Formulă</button>}
        <button className="btn small rich-code" onClick={() => {
          if (visual) setCode(current())
          else { from.current = code ?? ''; setCode(null) }
        }} title={visual ? 'Textul cu formulele scrise în LaTeX' : 'Înapoi la editarea cu formule'}>{visual ? 'cod LaTeX' : 'fără cod LaTeX'}</button>
        <span className="rich-gap" />
        <button className="btn small" onClick={onCancel}>Renunță</button>
        <button className="btn primary small" onClick={() => onSave(current().replace(/[ \t]+$/gm, '').trim())}>Gata</button>
      </div>
      {note && <p className="muted small">{note}</p>}
    </div>
  )
}
