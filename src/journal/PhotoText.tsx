import { useState } from 'react'
import { isDesktop } from '../platform'
import { HOMEWORK_PROMPT, pastedText } from './homeworkText'

/** The clipboard takes pictures only as PNG. The promise is handed over at once, while the click still counts. */
function copyPhoto(src: string) {
  const png = new Promise<Blob>((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      canvas.getContext('2d')!.drawImage(img, 0, 0)
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('png'))), 'image/png')
    }
    img.onerror = reject
    img.src = src
  })
  return navigator.clipboard.write([new ClipboardItem({ 'image/png': png })])
}

export default function PhotoText({ photos, onText }: { photos: string[]; onText: (text: string) => void }) {
  const [open, setOpen] = useState(false)
  const [done, setDone] = useState('')
  const [failed, setFailed] = useState('')
  const [answer, setAnswer] = useState('')

  const copy = (what: string, task: () => Promise<void>) =>
    task().then(
      () => { setDone(what); setFailed('') },
      () => { setDone(''); setFailed(what) },
    )

  if (!open) return <button className="btn small" onClick={() => setOpen(true)}>Text din poză</button>
  const text = pastedText(answer)
  return (
    <div className="card photo-text">
      <ol>
        <li>
          În claude.ai ({isDesktop() ? 'în browser' : <a href="https://claude.ai/new" target="_blank" rel="noreferrer">deschide</a>}) pune poza:{' '}
          {photos.map((p, i) => (
            <button key={i} className="btn small" onClick={() => copy(`photo${i}`, async () => copyPhoto(p))}>
              {done === `photo${i}` ? '✓ Copiată' : photos.length > 1 ? `Copiază poza ${i + 1}` : 'Copiază poza'}
            </button>
          ))}{' '}
          apoi Ctrl+V.
          {failed.startsWith('photo') && <span className="muted small"> Poza nu s-a putut copia; atașează fișierul original.</span>}
        </li>
        <li>
          Lipește și instrucțiunile:{' '}
          <button className="btn small" onClick={() => copy('prompt', async () => navigator.clipboard.writeText(HOMEWORK_PROMPT))}>{done === 'prompt' ? '✓ Copiate' : 'Copiază instrucțiunile'}</button>
          {failed === 'prompt' && <textarea readOnly rows={4} value={HOMEWORK_PROMPT} onFocus={(e) => e.target.select()} />}
        </li>
        <li>Copiază răspunsul și lipește-l aici:</li>
      </ol>
      <textarea rows={3} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Răspunsul de la claude.ai" />
      <div className="actions">
        <button className="btn" onClick={() => setOpen(false)}>Închide</button>
        <button className="btn primary" disabled={!text} onClick={() => { onText(text); setAnswer(''); setOpen(false) }}>Pune în temă</button>
      </div>
    </div>
  )
}
