// A search over the kinds of exercises: the list under "Tipul" grew long (asked for on 26 December 2026)
import { useState } from 'react'

const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** The kinds whose name has every word typed, diacritics or not. */
export function findKinds<T extends { label: string }>(kinds: T[], query: string): T[] {
  const words = plain(query).split(/\s+/).filter(Boolean)
  return words.length ? kinds.filter((k) => words.every((w) => plain(k.label).includes(w))) : []
}

export default function KindSearch({ kinds, onPick }: { kinds: { id: string; label: string }[]; onPick: (id: string) => void }) {
  const [query, setQuery] = useState('')
  const found = findKinds(kinds, query)
  const pick = (id: string) => {
    onPick(id)
    setQuery('')
  }
  return (
    <div className="kind-search">
      <input type="search" value={query} placeholder="Caută tipul… (ex. con)" aria-label="Caută tipul"
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && found.length) pick(found[0].id)
          if (e.key === 'Escape') setQuery('')
        }} />
      {!!query.trim() && (
        <div className="kind-found">
          {found.map((k) => <button type="button" key={k.id} onClick={() => pick(k.id)}>{k.label}</button>)}
          {!found.length && <span className="muted small">Niciun tip la clasa și nivelul ales.</span>}
        </div>
      )}
    </div>
  )
}
