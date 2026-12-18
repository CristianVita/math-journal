import { useEffect, useRef, useState } from 'react'
import PhotoText from './PhotoText'

/** The photo as a JPEG small enough to be kept in the database and in every backup. */
async function shrink(file: Blob, max = 1600): Promise<string> {
  const img = await createImageBitmap(file)
  const k = Math.min(1, max / Math.max(img.width, img.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.width * k)
  canvas.height = Math.round(img.height * k)
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff' // a transparent picture would turn black as JPEG
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  img.close()
  return canvas.toDataURL('image/jpeg', 0.75)
}

export default function HomeworkPhotos({ photos, onAdd, onRemove, onText }: {
  photos: string[]
  onAdd: (added: string[]) => void
  onRemove: (index: number) => void
  onText: (text: string) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState<number | null>(null)
  const [error, setError] = useState('')

  const add = async (files: File[]) => {
    const done = await Promise.allSettled(files.map((f) => shrink(f)))
    const added = done.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []))
    if (added.length) onAdd(added)
    setError(added.length < files.length ? 'O poză nu a putut fi citită. Folosește JPG sau PNG.' : '')
  }

  // a picture copied from a chat is pasted with Ctrl+V anywhere on the page
  const latest = useRef(add)
  latest.current = add
  useEffect(() => {
    const paste = (e: ClipboardEvent) => {
      const files = [...(e.clipboardData?.files ?? [])].filter((f) => f.type.startsWith('image/'))
      // text copied from a document may carry a picture of itself; in a text box the text wins
      if (!files.length || (e.clipboardData?.getData('text/plain') && (e.target as HTMLElement).closest?.('textarea, input'))) return
      e.preventDefault()
      latest.current(files)
    }
    window.addEventListener('paste', paste)
    return () => window.removeEventListener('paste', paste)
  }, [])

  return (
    <div className="photos">
      {photos.map((p, i) => (
        <div key={i} className="photo">
          <button className="photo-open" onClick={() => setOpen(i)} title="Deschide"><img src={p} alt={`Poza ${i + 1}`} /></button>
          <button className="photo-remove" onClick={() => onRemove(i)} title="Șterge poza" aria-label={`Șterge poza ${i + 1}`}>×</button>
        </div>
      ))}
      <button className="btn small" onClick={() => input.current?.click()}>+ Poză</button>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { add([...(e.target.files ?? [])]); e.target.value = '' }} />
      {photos.length > 0 && <PhotoText photos={photos} onText={onText} />}
      {error && <span className="muted small">{error}</span>}
      {open !== null && photos[open] && (
        <div className="modal-backdrop photo-view" onClick={() => setOpen(null)} title="Închide">
          <img src={photos[open]} alt={`Poza ${open + 1}`} />
        </div>
      )}
    </div>
  )
}
